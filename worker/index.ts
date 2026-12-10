/**
 * Worker do site: serve os arquivos estáticos (dist) e a API das "Artes disponíveis".
 *
 *   GET    /api/disponiveis         lista pública das artes (mais novas primeiro)
 *   GET    /img/d/<nome>            imagem de uma arte (vinda do KV)
 *   GET    /api/painel/check        confere a senha do painel
 *   POST   /api/disponiveis         sobe uma arte (corpo = imagem webp/jpeg/png)  [senha]
 *   DELETE /api/disponiveis/<nome>  apaga uma arte                                [senha]
 *
 * Armazenamento: Workers KV (plano grátis, sem cartão).
 *   "index"       → JSON com os nomes, na ordem do site
 *   "img:<nome>"  → bytes da imagem (metadata.type = content-type)
 * A senha fica só no secret PAINEL_SENHA da Cloudflare (nunca no código).
 * Na primeira vez (sem "index"), o KV é preenchido com as artes de public/disponiveis-base/.
 */

interface KV {
  get(key: string, type: "json"): Promise<unknown>;
  getWithMetadata<M>(key: string, type: "arrayBuffer"): Promise<{ value: ArrayBuffer | null; metadata: M | null }>;
  put(key: string, value: string | ArrayBuffer, opts?: { metadata?: unknown }): Promise<void>;
  delete(key: string): Promise<void>;
}
interface Env {
  ASSETS: { fetch(req: Request | string): Promise<Response> };
  ARTES?: KV;
  PAINEL_SENHA?: string;
}
interface Ctx {
  waitUntil(p: Promise<unknown>): void;
}

const INDEX = "index";
const MAX_BYTES = 5 * 1024 * 1024;
const MAX_ITEMS = 60;
const NAME_RE = /^[0-9]{13}-[a-z0-9]{6}\.(webp|jpg|png)$/;

const json = (data: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra } });

function newName(ext: string, now = Date.now()) {
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => "abcdefghijklmnopqrstuvwxyz0123456789"[b % 36]).join("");
  return `${now}-${rand}.${ext}`;
}

/** Identifica o formato pelos primeiros bytes (não confia no que o navegador diz). */
function sniff(buf: ArrayBuffer): { ext: string; type: string } | null {
  const b = new Uint8Array(buf.slice(0, 12));
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return { ext: "webp", type: "image/webp" };
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: "jpg", type: "image/jpeg" };
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { ext: "png", type: "image/png" };
  return null;
}

async function sameSecret(a: string, b: string) {
  const enc = new TextEncoder();
  const [ha, hb] = await Promise.all([crypto.subtle.digest("SHA-256", enc.encode(a)), crypto.subtle.digest("SHA-256", enc.encode(b))]);
  const x = new Uint8Array(ha), y = new Uint8Array(hb);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

async function authorized(req: Request, env: Env) {
  const senha = env.PAINEL_SENHA;
  if (!senha || senha.length < 8) return false;
  const h = req.headers.get("authorization") ?? "";
  const ok = await sameSecret(h.startsWith("Bearer ") ? h.slice(7) : "", senha);
  if (!ok) await new Promise((r) => setTimeout(r, 800)); // freia tentativas de adivinhar a senha
  return ok;
}

const toItems = (names: string[]) => names.map((name) => ({ name, src: `/img/d/${name}` }));

/** Lê a lista; na primeira vez copia as artes iniciais (public/disponiveis-base) para o KV. */
async function getIndex(env: Env, origin: string): Promise<string[]> {
  const kv = env.ARTES!;
  const idx = await kv.get(INDEX, "json");
  if (Array.isArray(idx)) return idx.filter((n): n is string => typeof n === "string" && NAME_RE.test(n));

  const names: string[] = [];
  const manifest = await env.ASSETS.fetch(new Request(`${origin}/disponiveis-base/manifest.json`));
  if (manifest.ok) {
    const files = (await manifest.json()) as string[];
    const base = Date.now();
    for (let i = 0; i < files.length; i++) {
      const r = await env.ASSETS.fetch(new Request(`${origin}/disponiveis-base/${files[i]}`));
      if (!r.ok) continue;
      const buf = await r.arrayBuffer();
      const kind = sniff(buf);
      if (!kind) continue;
      const name = newName(kind.ext, base + i);
      await kv.put(`img:${name}`, buf, { metadata: { type: kind.type } });
      names.push(name);
    }
  }
  await kv.put(INDEX, JSON.stringify(names));
  return names;
}

async function api(req: Request, env: Env, url: URL): Promise<Response> {
  const kv = env.ARTES;
  if (!kv) return json({ error: "O armazenamento ainda não foi configurado na Cloudflare." }, 503);

  if (url.pathname === "/api/painel/check" && req.method === "GET") {
    return (await authorized(req, env)) ? json({ ok: true }) : json({ error: "senha incorreta" }, 401);
  }

  if (url.pathname === "/api/disponiveis") {
    if (req.method === "GET") {
      return json(toItems(await getIndex(env, url.origin)), 200, { "cache-control": "public, max-age=30" });
    }
    if (req.method === "POST") {
      if (!(await authorized(req, env))) return json({ error: "senha incorreta" }, 401);
      if (Number(req.headers.get("content-length") ?? "0") > MAX_BYTES) return json({ error: "imagem muito grande (máx. 5 MB)" }, 413);
      const buf = await req.arrayBuffer();
      if (buf.byteLength === 0 || buf.byteLength > MAX_BYTES) return json({ error: "imagem vazia ou muito grande" }, 413);
      const kind = sniff(buf);
      if (!kind) return json({ error: "formato não aceito (use foto JPG, PNG ou WEBP)" }, 415);
      const names = await getIndex(env, url.origin);
      if (names.length >= MAX_ITEMS) return json({ error: `limite de ${MAX_ITEMS} artes — apague alguma antes` }, 409);
      const name = newName(kind.ext);
      await kv.put(`img:${name}`, buf, { metadata: { type: kind.type } });
      const next = [name, ...names];
      await kv.put(INDEX, JSON.stringify(next));
      return json(toItems(next), 201);
    }
    return json({ error: "método não permitido" }, 405);
  }

  const del = url.pathname.match(/^\/api\/disponiveis\/([^/]+)$/);
  if (del && req.method === "DELETE") {
    if (!(await authorized(req, env))) return json({ error: "senha incorreta" }, 401);
    const name = decodeURIComponent(del[1]);
    if (!NAME_RE.test(name)) return json({ error: "nome inválido" }, 400);
    const next = (await getIndex(env, url.origin)).filter((n) => n !== name);
    await kv.put(INDEX, JSON.stringify(next));
    await kv.delete(`img:${name}`);
    return json(toItems(next));
  }

  return json({ error: "não encontrado" }, 404);
}

async function image(req: Request, env: Env, ctx: Ctx, name: string): Promise<Response> {
  if (!env.ARTES || !NAME_RE.test(name)) return new Response("Not found", { status: 404 });
  const cache = (caches as unknown as { default: Cache }).default;
  const hit = await cache.match(req);
  if (hit) return hit;
  const { value, metadata } = await env.ARTES.getWithMetadata<{ type?: string }>(`img:${name}`, "arrayBuffer");
  if (!value) return new Response("Not found", { status: 404 });
  const res = new Response(value, {
    headers: {
      "content-type": metadata?.type ?? "application/octet-stream",
      "cache-control": "public, max-age=31536000, immutable",
      "x-content-type-options": "nosniff",
    },
  });
  ctx.waitUntil(cache.put(req, res.clone())); // guarda na borda: menos leituras do KV
  return res;
}

export default {
  async fetch(req: Request, env: Env, ctx: Ctx): Promise<Response> {
    const url = new URL(req.url);
    try {
      if (url.pathname.startsWith("/api/")) return await api(req, env, url);
      if (url.pathname.startsWith("/img/d/") && req.method === "GET") return await image(req, env, ctx, decodeURIComponent(url.pathname.slice(7)));
    } catch (e) {
      console.error(e);
      return json({ error: "erro interno" }, 500);
    }
    return env.ASSETS.fetch(req);
  },
};

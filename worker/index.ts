/**
 * Worker do site: serve os arquivos estáticos (dist) e a API das "Artes disponíveis".
 *
 *   GET    /api/disponiveis         lista pública das artes (mais novas primeiro)
 *   GET    /img/d/<nome>            imagem de uma arte (vinda do R2)
 *   GET    /api/painel/check        confere a senha do painel
 *   POST   /api/disponiveis         sobe uma arte (corpo = imagem webp/jpeg/png)  [senha]
 *   DELETE /api/disponiveis/<nome>  apaga uma arte                                [senha]
 *
 * A senha fica só no secret PAINEL_SENHA da Cloudflare (nunca no código).
 * Na primeira vez que o bucket estiver vazio, ele é preenchido com as artes de public/disponiveis-base/.
 */

interface R2Object {
  key: string;
  uploaded: Date;
  httpMetadata?: { contentType?: string };
}
interface R2ObjectBody extends R2Object {
  body: ReadableStream;
}
interface R2Bucket {
  get(key: string): Promise<R2ObjectBody | null>;
  head(key: string): Promise<R2Object | null>;
  put(key: string, value: ArrayBuffer | ReadableStream, opts?: { httpMetadata?: { contentType?: string } }): Promise<R2Object>;
  delete(key: string): Promise<void>;
  list(opts?: { prefix?: string; limit?: number; cursor?: string }): Promise<{ objects: R2Object[]; truncated: boolean; cursor?: string }>;
}
interface Env {
  ASSETS: { fetch(req: Request | string): Promise<Response> };
  FOTOS?: R2Bucket;
  PAINEL_SENHA?: string;
}

const PREFIX = "disponiveis/";
const INIT_MARK = "_init";
const MAX_BYTES = 8 * 1024 * 1024;
const MAX_ITEMS = 60;
const NAME_RE = /^[0-9]{13}-[a-z0-9]{6}\.(webp|jpg|png)$/;

const json = (data: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra } });

/** Nome que ordena as mais novas primeiro (ordem alfabética do R2). */
function newName(ext: string, now = Date.now()) {
  const rev = String(9_999_999_999_999 - now).padStart(13, "0");
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => "abcdefghijklmnopqrstuvwxyz0123456789"[b % 36]).join("");
  return `${rev}-${rand}.${ext}`;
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
  const given = h.startsWith("Bearer ") ? h.slice(7) : "";
  const ok = await sameSecret(given, senha);
  if (!ok) await new Promise((r) => setTimeout(r, 800)); // freia tentativas de adivinhar a senha
  return ok;
}

async function listAll(bucket: R2Bucket) {
  const out: R2Object[] = [];
  let cursor: string | undefined;
  do {
    const page = await bucket.list({ prefix: PREFIX, cursor, limit: 1000 });
    out.push(...page.objects);
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
  return out.filter((o) => NAME_RE.test(o.key.slice(PREFIX.length))).sort((a, b) => (a.key < b.key ? -1 : 1));
}

/** Primeira execução: copia as artes iniciais (public/disponiveis-base) para o R2. */
async function seedOnce(env: Env, origin: string) {
  const bucket = env.FOTOS!;
  if (await bucket.head(PREFIX + INIT_MARK)) return;
  // marca antes de copiar, para duas visitas simultâneas não duplicarem as artes
  await bucket.put(PREFIX + INIT_MARK, new TextEncoder().encode(new Date().toISOString()).buffer as ArrayBuffer);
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
      await bucket.put(PREFIX + newName(kind.ext, base - i * 1000), buf, { httpMetadata: { contentType: kind.type } });
    }
  }
}

async function api(req: Request, env: Env, url: URL): Promise<Response> {
  const bucket = env.FOTOS;
  if (!bucket) return json({ error: "armazenamento não configurado" }, 503);

  if (url.pathname === "/api/painel/check" && req.method === "GET") {
    return (await authorized(req, env)) ? json({ ok: true }) : json({ error: "senha incorreta" }, 401);
  }

  if (url.pathname === "/api/disponiveis") {
    if (req.method === "GET") {
      await seedOnce(env, url.origin);
      const items = (await listAll(bucket)).map((o) => {
        const name = o.key.slice(PREFIX.length);
        return { name, src: `/img/d/${name}` };
      });
      return json(items, 200, { "cache-control": "public, max-age=30" });
    }
    if (req.method === "POST") {
      if (!(await authorized(req, env))) return json({ error: "senha incorreta" }, 401);
      const len = Number(req.headers.get("content-length") ?? "0");
      if (len > MAX_BYTES) return json({ error: "imagem muito grande (máx. 8 MB)" }, 413);
      const buf = await req.arrayBuffer();
      if (buf.byteLength === 0 || buf.byteLength > MAX_BYTES) return json({ error: "imagem vazia ou muito grande" }, 413);
      const kind = sniff(buf);
      if (!kind) return json({ error: "formato não aceito (use foto JPG, PNG ou WEBP)" }, 415);
      await seedOnce(env, url.origin);
      if ((await listAll(bucket)).length >= MAX_ITEMS) return json({ error: `limite de ${MAX_ITEMS} artes — apague alguma antes` }, 409);
      const name = newName(kind.ext);
      await bucket.put(PREFIX + name, buf, { httpMetadata: { contentType: kind.type } });
      return json({ name, src: `/img/d/${name}` }, 201);
    }
    return json({ error: "método não permitido" }, 405);
  }

  const del = url.pathname.match(/^\/api\/disponiveis\/([^/]+)$/);
  if (del && req.method === "DELETE") {
    if (!(await authorized(req, env))) return json({ error: "senha incorreta" }, 401);
    const name = decodeURIComponent(del[1]);
    if (!NAME_RE.test(name)) return json({ error: "nome inválido" }, 400);
    await bucket.delete(PREFIX + name);
    return json({ ok: true });
  }

  return json({ error: "não encontrado" }, 404);
}

async function image(env: Env, name: string): Promise<Response> {
  if (!env.FOTOS || !NAME_RE.test(name)) return new Response("Not found", { status: 404 });
  const obj = await env.FOTOS.get(PREFIX + name);
  if (!obj) return new Response("Not found", { status: 404 });
  return new Response(obj.body, {
    headers: {
      "content-type": obj.httpMetadata?.contentType ?? "application/octet-stream",
      "cache-control": "public, max-age=31536000, immutable",
      "x-content-type-options": "nosniff",
    },
  });
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    try {
      if (url.pathname.startsWith("/api/")) return await api(req, env, url);
      if (url.pathname.startsWith("/img/d/")) return await image(env, decodeURIComponent(url.pathname.slice(7)));
    } catch (e) {
      console.error(e);
      return json({ error: "erro interno" }, 500);
    }
    return env.ASSETS.fetch(req);
  },
};

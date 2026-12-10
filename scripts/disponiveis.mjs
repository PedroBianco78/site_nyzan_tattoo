// Prepara as "Artes disponíveis" antes do build.
// Lê as imagens de artes-disponiveis/ (do jeito que vieram do celular) e gera versões leves em
// src/assets/disponiveis/ (pasta gerada, fora do git): no máximo 1100x1600, webp, sem dados de localização.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const SRC = "artes-disponiveis";
const OUT = "src/assets/disponiveis";
const OK = /\.(jpe?g|png|webp|avif|gif|tiff?)$/i;

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const files = fs.existsSync(SRC) ? fs.readdirSync(SRC).filter((f) => !f.startsWith(".") && f.toLowerCase() !== "readme.md") : [];
// mais novas primeiro: fotos do celular têm número crescente (IMG_0718, IMG_0792…)
files.sort((a, b) => b.localeCompare(a, "pt-BR", { numeric: true, sensitivity: "base" }));

let n = 0;
for (const f of files) {
  if (!OK.test(f)) {
    console.warn(`[disponiveis] ignorado (formato não suportado — envie JPG ou PNG): ${f}`);
    continue;
  }
  n++;
  const out = path.join(OUT, `${String(n).padStart(3, "0")}.webp`);
  try {
    await sharp(path.join(SRC, f)).rotate().resize({ width: 1100, height: 1600, fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toFile(out);
  } catch (e) {
    n--;
    console.warn(`[disponiveis] não consegui abrir ${f}: ${e.message}`);
  }
}
console.log(`[disponiveis] ${n} arte(s) prontas`);

// El formato del vídeo: vertical (1080 × 1920, lo de siempre) u horizontal (1920 × 1080, para presentaciones), según
// "formato" en el guion.json del proyecto que se pasa a la herramienta. Lo comparten las herramientas y el kit; los
// hilos del render lo heredan por CODEART_FORMATO.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");

function detectar() {
  if (process.env.CODEART_FORMATO) return process.env.CODEART_FORMATO;
  for (const a of process.argv.slice(2)) {
    if (a.startsWith("--")) continue;
    for (const c of [resolve(a), join(RAIZ, "videos", a), join(RAIZ, a)]) {
      const f = join(c, "guion.json");
      if (existsSync(f)) { try { return JSON.parse(readFileSync(f, "utf8")).formato === "horizontal" ? "horizontal" : "vertical"; } catch { return "vertical"; } }
    }
  }
  return "vertical";
}

export const FORMATO = detectar();
process.env.CODEART_FORMATO = FORMATO;
export const HORIZONTAL = FORMATO === "horizontal";
export const ANCHO = HORIZONTAL ? 1920 : 1080, ALTO = HORIZONTAL ? 1080 : 1920;

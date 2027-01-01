// Dentro del músculo (final de la escena 2 y toda la 3): el haz de fibras, que primero se ve entero, de frente, y luego se abre como
// una flor para recibir a la bola; y el techo oscuro para los subtítulos.
import * as k from "#kit";
import { haz } from "#piezas/fibras.js";
import { golpe } from "./mundo.js";

const { mez, suave, tramo } = k, { max, min, sin } = Math;
export const CENTRO = [540, 990];                     // dónde queda el corazón de la flor: ahí se queda ella
const pon = (abre) => { const u = suave(tramo(abre, 0, 0.62)); return { abre, x: mez(516, 449, u), y: mez(1028, 1150, u) }; };
const HOJAS = {}; const hoja = (abre) => (HOJAS[abre] ??= (() => { const l = k.lienzo(1080, 1920), c = l.getContext("2d"); haz(c, { t: 1, ...pon(abre) }); return k.fijar(l); })());
// abre: 0 el cable cerrado · 1 la flor. e: tamaño. late: cuándo se contrae [segundos]. hondo: 0…1, lo que se oscurece detrás de ella
export function musculo(g, t, { abre = 1, e = 1, late = [], gira = 0, hondo = 0.5, calor = 0, techo = 0.72 } = {}) {
  let c = 0; for (const q of late) c += golpe(t, q, 2.1, 5); const E = e * (1 - 0.055 * c) * 1.06, [x, y] = CENTRO;
  g.save(); g.fillStyle = "#14050B"; g.fillRect(-60, -60, 1200, 2040); g.save(); g.translate(x, y); g.rotate(gira + 0.006 * sin(t * 1.3)); g.scale(E * (1 + 0.02 * c), E); g.translate(-x, -y);
  if (abre > 0 && abre < 1) haz(g, { t: 1, ...pon(abre) }); else g.drawImage(hoja(abre), 0, 0); g.restore();
  if (c > 0) { g.globalCompositeOperation = "screen"; const q = g.createRadialGradient(x, y, 0, x, y, 900); q.addColorStop(0, `rgba(255,96,60,${0.42 * min(1, max(0, c))})`); q.addColorStop(1, "rgba(255,60,40,0)"); g.fillStyle = q; g.fillRect(-60, -60, 1200, 2040); g.globalCompositeOperation = "source-over"; }
  if (hondo > 0) { const q = g.createRadialGradient(x, y, 60, x, y, 820); q.addColorStop(0, `rgba(30,2,10,${0.85 * hondo})`); q.addColorStop(0.5, `rgba(26,2,10,${0.62 * hondo})`); q.addColorStop(1, `rgba(16,2,8,${0.5 * hondo})`); g.fillStyle = q; g.fillRect(-60, -60, 1200, 2040); }
  if (calor > 0) { g.globalCompositeOperation = "screen"; const q = g.createRadialGradient(x, y, 0, x, y, 1100); q.addColorStop(0, `rgba(255,160,40,${0.6 * calor})`); q.addColorStop(0.5, `rgba(214,84,16,${0.34 * calor})`); q.addColorStop(1, `rgba(120,30,6,${0.2 * calor})`); g.fillStyle = q; g.fillRect(-60, -60, 1200, 2040); g.globalCompositeOperation = "source-over"; }
  if (techo > 0) { const q = g.createLinearGradient(0, 0, 0, 820); for (const [u, a] of [[0, 1.15], [0.5, 1], [0.64, 0.66], [0.82, 0.2], [1, 0]]) q.addColorStop(u, `rgba(20,3,10,${min(0.95, a * techo)})`); g.fillStyle = q; g.fillRect(-60, -60, 1200, 880); }
  g.restore();
}

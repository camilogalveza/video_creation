// Una neurona con cara (pieza): un nervio de los que avisan. Tranquila es lima y sus ramas se mecen; asustada se eriza como un gato y se
// pone roja.
//   import { neurona } from "#piezas/neurona.js";
//   const n = neurona(g, { x, y, r: 150, t, eriza: 0…1, roja: 0…1, cara: "normal", mira, semilla, cola: [[x, y], …] });
// (x, y): el centro del cuerpo; r: su radio. cola: por dónde baja el axón (puntos de la pantalla). Devuelve { puntas: [[x, y], …] }.
import { Path2D } from "@napi-rs/canvas";
import * as k from "#kit";
import { cara as rostro } from "#piezas/bichos.js";
import { PAL, suaviza, tubo, volumen } from "#piezas/pintura.js";

const { sin, cos, PI, max } = Math, hex = (a, b, u) => "#" + [1, 3, 5].map((i) => Math.round(k.mez(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), u)).toString(16).padStart(2, "0")).join("");
export function neurona(g, { x = 540, y = 960, r = 150, t = 0, eriza = 0, roja = 0, cara = "normal", mira = [0, 0], semilla = 1, cola, ramas = 9, brillo = 1 } = {}) {
  const P = PAL.lima.map((c, i) => hex(c, PAL.dolor[i], roja)), q = k.azar(semilla * 31 + 7), tb = eriza * sin(t * 70 + semilla) * 3, puntas = [], rg = (h) => `${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)}`, cx = x + tb, cy = y - eriza * r * 0.1;
  k.brillo(g, cx, cy, r * 3.1, rg(P[1]), 0.34 * brillo); k.brillo(g, cx, cy, r * 1.9, rg(P[1]), 0.4 * brillo);
  // el axón, con sus cuentas
  if (cola) { const C = tubo(g, [[cx, cy + r * 0.5], ...cola], [r * 0.34, r * 0.19, r * 0.17], P, { hondo: r * 0.16 }); for (let i = 0; i < 5; i++) { const a = 0.24 + i * 0.17, n = Math.floor(a * (C.length - 1)), m = Math.min(C.length - 1, n + 3); tubo(g, [[C[n].x, C[n].y], [C[m].x, C[m].y]], [r * 0.25, r * 0.25], [P[0], hex(P[1], "#FFFFFF", 0.35), P[2]], { hondo: r * 0.14, n: 6 }); } const u = (t * 1.5) % 1, c = C[Math.floor((1 - u) * (C.length - 1))]; k.brillo(g, c.x, c.y, r * 0.7, "255,255,230", 0.8 * (0.4 + 0.6 * roja)); }
  // las ramas: de atrás hacia delante
  for (let i = 0; i < ramas; i++) {
    const a = -PI * (1.14 - 1.28 * (i / (ramas - 1))) + (q() - 0.5) * 0.14, L = r * (1.05 + 0.5 * q()) * (1 + 0.28 * eriza), m = sin(t * 1.7 + i * 1.9 + semilla) * 0.16 * (1 - eriza) + (i % 2 ? 1 : -1) * 0.5 * (1 - eriza), ju = eriza * 0.035 * sin(t * 84 + i * 2), p = (d, o) => [cx + cos(a + o + ju) * d, cy + sin(a + o + ju) * d * 0.96], A = p(r * 0.72, 0), B = p(r + L * 0.45, m * 0.35), C = p(r + L, m), s = i % 2 ? 1 : -1;
    tubo(g, [A, B, C], [r * 0.25, r * 0.12, r * 0.045 * (1 - 0.4 * eriza)], P, { hondo: r * 0.1, n: 18 }); const D = p(r + L * 0.86, m + s * (0.32 + 0.1 * eriza)); tubo(g, [B, p(r + L * 0.62, m * 0.6 + s * 0.2), D], [r * 0.1, r * 0.07, r * 0.03], P, { hondo: r * 0.07, n: 12 }); puntas.push(C, D);
    if (eriza < 0.9) for (const z of [C, D]) { g.fillStyle = P[0]; g.beginPath(); g.arc(z[0], z[1], r * 0.075 * (1 - eriza), 0, 2 * PI); g.fill(); }
    if (eriza > 0.05) { const c = suaviza([A, B, C], 14); g.lineCap = "round"; for (let j = 2; j < 14; j++) { const w = c[j], l = eriza * r * (0.16 + 0.12 * sin(j * 5 + i)) * (1 - 0.4 * w.u); g.strokeStyle = P[j % 2]; g.lineWidth = r * 0.028; for (const z of [-1, 1]) { g.beginPath(); g.moveTo(w.x, w.y); g.lineTo(w.x + w.nx * z * (l + r * 0.08) + cos(a) * l * 0.5, w.y + w.ny * z * (l + r * 0.08) + sin(a) * l * 0.5); g.stroke(); } } } }
  // el pelo del cuerpo, de punta
  if (eriza > 0.02) { for (let i = 0; i < 74; i++) { const a = (i / 74) * 2 * PI + q() * 0.06, l = r * (0.2 + 0.24 * q()) * eriza * (1 + 0.14 * sin(t * 60 + i)), c = cos(a), s = sin(a), w = 0.045; g.fillStyle = P[i % 2]; g.beginPath(); g.moveTo(cx + cos(a - w) * r * 0.97, cy + sin(a - w) * r * 0.97); g.lineTo(cx + c * (r + l), cy + s * (r + l)); g.lineTo(cx + cos(a + w) * r * 0.97, cy + sin(a + w) * r * 0.97); g.fill(); } }
  const b = new Path2D(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * 2 * PI, R = r * (1 + 0.035 * sin(a * 3 + semilla + t * 1.1) + 0.02 * sin(a * 5 - t)); i ? b.lineTo(cx + cos(a) * R, cy + sin(a) * R) : b.moveTo(cx + cos(a) * R, cy + sin(a) * R); } b.closePath(); volumen(g, b, P, { caja: [cx - r, cy - r, cx + r, cy + r], hondo: r * 0.5, brillo: 1 });
  rostro(g, { x: cx, y: cy - r * 0.1, e: r / 104, cara, mira, t, semilla, pal: P }); return { puntas, x: cx, y: cy };
}

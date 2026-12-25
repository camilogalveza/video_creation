// Un árbol grande y frondoso (pieza), dibujado una vez y guardado. Origen: el pie del tronco; mide unos 750 de ancho y 980
// de alto. Para que crezca, se escala desde el pie:
//   import { arbolGrande } from "#piezas/arbol.js";
//   g.save(); g.translate(x, y); g.scale(u, u); arbolGrande(g); g.restore();
import * as k from "#kit";
import { arbolito } from "./bogota.js";

const { mez: mz } = k;
// el árbol (origen: el pie del tronco)
const AW = 1000, AH = 1020;
function hacerArbol() {
  const l = k.lienzo(AW * 1.2, AH * 1.2), g = l.getContext("2d"), r = k.azar(46); g.scale(1.2, 1.2); g.translate(AW / 2, AH - 40);
  const rama = (x0, y0, cx, cy, x1, y1, w0, w1) => { const N = 26; for (const [dx, col, e] of [[0, "#3a2418", 1], [-0.16, "#7a5236", 0.66], [-0.3, "#a57850", 0.22]]) { g.fillStyle = col; g.beginPath(); const L = [], R = []; for (let i = 0; i <= N; i++) { const u = i / N, m = 1 - u, x = m * m * x0 + 2 * m * u * cx + u * u * x1, y = m * m * y0 + 2 * m * u * cy + u * u * y1, tx = 2 * m * (cx - x0) + 2 * u * (x1 - cx), ty = 2 * m * (cy - y0) + 2 * u * (y1 - cy), q = Math.hypot(tx, ty) || 1, w = mz(w0, w1, u) / 2, nx = -ty / q, ny = tx / q, s = -dx * w * (nx < 0 ? 1 : -1); L.push([x + nx * (w * e) + (nx < 0 ? s : -s) * 0 + dx * w, y + ny * w * e]); R.push([x - nx * (w * e) + dx * w, y - ny * w * e]); } for (const p of L) g.lineTo(...p); for (const p of R.reverse()) g.lineTo(...p); g.closePath(); g.fill(); } };
  rama(0, 24, -14, -200, 6, -430, 118, 66); rama(-8, -260, -60, -380, -250, -490, 58, 20); rama(6, -300, 90, -400, 260, -520, 56, 20); rama(4, -400, -10, -520, -70, -680, 58, 18); rama(4, -400, 50, -520, 110, -680, 50, 18);
  g.fillStyle = "#3a2418"; for (const [a, b] of [[-104, 30], [-60, 38], [70, 36], [112, 28]]) { g.beginPath(); g.moveTo(-50, -40); g.quadraticCurveTo(a * 0.7, 0, a, b); g.lineTo(a * 0.4, b); g.lineTo(50, -40); g.fill(); }
  const LOB = [[-270, -520, 165], [270, -540, 170], [-150, -680, 190], [150, -700, 195], [0, -790, 165], [0, -580, 185], [-350, -600, 110], [350, -630, 110]], h = [];
  for (let i = 0; i < 1500; i++) { const [x, y, s] = LOB[(r() * LOB.length) | 0], a = r() * 6.28, d = Math.sqrt(r()) * s; h.push([x + Math.cos(a) * d, y + Math.sin(a) * d * 0.82, 15 + r() * 19]); }
  h.sort((a, b) => (b[1] - a[1]) + 0); const VE = ["#1d5a34", "#256b3a", "#2f8042", "#439a47", "#63b64c", "#8dcc58"];
  for (const [x, y, s] of h) { const luz = Math.max(0, Math.min(5, Math.round(2.6 - (y + 640) / 85 - x / 190 + (r() - 0.5) * 1.6))); arbolito(g, x, y, s, VE[luz]); }
  return k.fijar(l);
}
let AR;
export function arbolGrande(g) { AR ??= hacerArbol(); g.drawImage(AR, -AW / 2, -(AH - 40), AW, AH); }

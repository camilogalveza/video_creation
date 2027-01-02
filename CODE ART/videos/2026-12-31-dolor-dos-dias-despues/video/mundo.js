// Lo que comparten los planos de este video: los resortes, el relámpago del dolor y el sitio de la escalera.
import * as k from "#kit";

const { mez, suave, tramo } = k, { cos, exp, sin } = Math, TAU = 6.2832;
export const lim = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
// llega(t, t0): de 0 a 1 desde t0, pasándose y volviendo. golpe(t, t0): un empujón que arranca en 0, oscila y se apaga. late: salta a 1 y se apaga.
export const llega = (t, t0, fre = 3, freno = 8) => { const u = t - t0; return u <= 0 ? 0 : 1 - exp(-u * freno) * cos(u * fre * TAU); };
export const golpe = (t, t0, fre = 3, freno = 5) => { const u = t - t0; return u <= 0 ? 0 : exp(-u * freno) * sin(u * fre * TAU); };
export const late = (t, t0, freno = 4) => (t < t0 ? 0 : exp(-(t - t0) * freno));
// mezcla dos colores #RRGGBB y devuelve otro #RRGGBB (k.mezColor no se puede anidar)
export const tono = (a, b, u) => "#" + [1, 3, 5].map((i) => Math.round(mez(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), lim(u))).toString(16).padStart(2, "0")).join("");
// Un relámpago que recorre unos puntos, del primero al último. u: hasta dónde ha llegado (0 a 1); al: cuánto se ve.
export function rayo(g, pts, { u = 1, al = 1, t = 0, ancho = 9, salto = 30, semilla = 1, ramas = 3, color = "255,92,36" } = {}) {
  if (u <= 0 || al <= 0.01) return; const r = k.azar(semilla * 97 + Math.floor(t * 20)), L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const T = L[L.length - 1], en = (d) => { let i = 1; while (i < L.length - 1 && L[i] < d) i++; const w = (d - L[i - 1]) / (L[i] - L[i - 1] || 1), a = pts[i - 1], b = pts[i], dx = (b[0] - a[0]) / (L[i] - L[i - 1] || 1), dy = (b[1] - a[1]) / (L[i] - L[i - 1] || 1); return [mez(a[0], b[0], w), mez(a[1], b[1], w), dx, dy]; };
  const n = Math.max(5, Math.round(T / 46)), q = []; for (let i = 0; i <= n; i++) { const d = (T * u * i) / n, [x, y, dx, dy] = en(d), o = i && i < n ? (r() * 2 - 1) * salto : 0; q.push([x - dy * o, y + dx * o]); }
  const R = []; for (let j = 0; j < ramas; j++) { const i = 1 + Math.floor(r() * (n - 1)), a = r() * TAU, l = salto * (1.4 + 1.8 * r()); R.push([q[i], [q[i][0] + Math.cos(a) * l * 0.5 + 8, q[i][1] + Math.sin(a) * l * 0.5 - 8], [q[i][0] + Math.cos(a) * l, q[i][1] + Math.sin(a) * l]]); }
  g.save(); g.lineJoin = "round"; g.lineCap = "round"; g.globalCompositeOperation = "screen"; const tira = (q) => { g.beginPath(); q.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  for (const w of [9, 7.4, 6, 4.8, 3.8, 2.9]) { g.strokeStyle = `rgba(${color},${0.11 * al})`; g.lineWidth = ancho * w * 0.9; tira(q); } for (const [w, c, a] of [[2.2, color, 0.9], [1.2, "255,196,110", 1], [0.55, "255,252,236", 1]]) { g.strokeStyle = `rgba(${c},${a * al})`; g.lineWidth = ancho * w; tira(q); g.lineWidth = ancho * w * 0.5; R.forEach(tira); }
  g.restore();
}
export { mez, suave, tramo };

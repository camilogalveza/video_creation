// Lo que comparten los planos del refresco. Los dibujos viven en piezas/ (cada una dice arriba cómo se usa); aquí queda el ritmo (cómo llega, rebota y
// se apaga algo), el velo oscuro de arriba, para los subtítulos, y un camino por unos puntos.
import * as k from "#kit";
export { almuerzo, cosa, cuencoGomitas, fonda, pincha, vasoAgua } from "#piezas/almuerzo.js";
export { cuchara, destello, grano, terron } from "#piezas/azucar.js";
export { parpadeo } from "#piezas/bichos.js";
export { comedor, copete, gafas, mesa, MESA, platoVacio, reloj, SILLA } from "#piezas/comedor.js";
export { espuma, espumaAcida, gotitas, refresco } from "#piezas/refresco.js";

const { mez } = k, { PI, cos, exp, hypot, max, min, sin } = Math, TAU = PI * 2;
export const lim = (v, a = 0, b = 1) => max(a, min(b, v));
export const llega = (t, t0, fre = 7, freno = 6) => (t <= t0 ? 0 : 1 - exp(-freno * (t - t0)) * cos(fre * (t - t0)));
export const golpe = (t, t0, fre = 7, freno = 7) => (t <= t0 ? 0 : exp(-freno * (t - t0)) * sin(fre * TAU * 0.5 * (t - t0)));
export const late = (t, t0, v = 6) => (t < t0 ? 0 : exp(-v * (t - t0)));
export const velo = (g, c = "14,4,7", a = 0.9, hasta = 620) => { const d = g.createLinearGradient(0, 0, 0, hasta); d.addColorStop(0, `rgba(${c},${a})`); d.addColorStop(0.74, `rgba(${c},${a * 0.68})`); d.addColorStop(1, `rgba(${c},0)`); g.fillStyle = d; g.fillRect(0, 0, 1080, hasta); };

// Un camino suave por unos puntos: { largo, en(s) → [x, y, dx, dy] } con s en píxeles; salida(s, d): el punto a d px hacia su derecha
export function camino(P, n = 18) {
  const q = (i) => P[max(0, min(P.length - 1, i))], L = []; for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < n; j++) { const u = j / n, a = q(i - 1), b = q(i), c = q(i + 1), d = q(i + 2), f = (m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * u + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * u * u + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * u ** 3); L.push([f(0), f(1)]); } L.push(P[P.length - 1]);
  const D = [0]; for (let i = 1; i < L.length; i++) D.push(D[i - 1] + hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); const largo = D[D.length - 1];
  const en = (s) => { const S = max(0, min(largo - 0.01, s)); let a = 0, b = D.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (D[m] <= S) a = m; else b = m; } const u = (S - D[a]) / (D[b] - D[a] || 1), dx = L[b][0] - L[a][0], dy = L[b][1] - L[a][1], h = hypot(dx, dy) || 1; return [mez(L[a][0], L[b][0], u), mez(L[a][1], L[b][1], u), dx / h, dy / h]; };
  return { largo, en, salida: (s, d) => { const [x, y, dx, dy] = en(s); return [x - dy * d, y + dx * d]; } };
}

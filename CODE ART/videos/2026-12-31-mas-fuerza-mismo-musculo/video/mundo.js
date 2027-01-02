// Lo que comparten los planos de este video: el gimnasio, los resortes, la señal lima del cable (con y sin estática) y el entrenador.
import * as k from "#kit";

const { mez, suave, tramo } = k, { abs, cos, exp, floor, hypot, max, min, sin, PI } = Math, TAU = 6.2832;
export { gymBorroso } from "#piezas/sala.js";
export const lim = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
// llega(t, t0): de 0 a 1 desde t0, pasándose y volviendo. golpe(t, t0): un empujón que arranca en 0, oscila y se apaga. late: salta a 1 y se apaga.
export const llega = (t, t0, fre = 3, freno = 8) => { const u = t - t0; return u <= 0 ? 0 : 1 - exp(-u * freno) * cos(u * fre * TAU); };
export const golpe = (t, t0, fre = 3, freno = 5) => { const u = t - t0; return u <= 0 ? 0 : exp(-u * freno) * sin(u * fre * TAU); };
export const late = (t, t0, freno = 4) => (t < t0 ? 0 : exp(-(t - t0) * freno));
export const tono = (a, b, u) => "#" + [1, 3, 5].map((i) => Math.round(mez(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), lim(u))).toString(16).padStart(2, "0")).join("");

// Un camino por puntos de la pantalla: en(u) da el punto a esa parte del largo (0 a 1), con su dirección.
export function camino(pts) {
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const T = L[L.length - 1] || 1;
  return { largo: T, en(u) { const d = lim(u) * T; let i = 1; while (i < L.length - 1 && L[i] < d) i++; const w = (d - L[i - 1]) / (L[i] - L[i - 1] || 1), a = pts[i - 1], b = pts[i], l = L[i] - L[i - 1] || 1; return [mez(a[0], b[0], w), mez(a[1], b[1], w), (b[0] - a[0]) / l, (b[1] - a[1]) / l]; } };
}
export const curva = (pts, n = 40) => { const P = pts.length, q = (i) => pts[max(0, min(P - 1, i))], C = []; for (let i = 0; i <= n; i++) { const s = (i / n) * (P - 1), j = min(P - 2, floor(s)), u = s - j, a = q(j - 1), b = q(j), c = q(j + 1), d = q(j + 2), f = (m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * u + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * u * u + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * u * u * u); C.push([f(0), f(1)]); } return C; };
// El cable negro con su alma lima. pts: por dónde va; luz: cuánto brilla por dentro.
export function cable(g, pts, { ancho = 26, luz = 0.2 } = {}) {
  const tira = () => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); }; g.save(); g.lineCap = g.lineJoin = "round";
  for (const [w, c] of [[1.5, "rgba(0,0,0,0.4)"], [1, "#0B1512"], [0.72, "#1E3029"], [0.34, "#3C5A48"]]) { g.strokeStyle = c; g.lineWidth = ancho * w; tira(); }
  g.globalCompositeOperation = "screen"; for (const [w, a] of [[2.4, 0.12], [1.3, 0.22], [0.3, 0.9]]) { g.strokeStyle = `rgba(200,255,62,${a * luz})`; g.lineWidth = ancho * w; tira(); } g.restore();
}
// La orden que corre por el cable, de u0 a u1 (partes del largo). limpia: 0, toda estática y a pedazos; 1, una onda pareja y brillante.
export function orden(g, pts, u0, u1, { limpia = 1, t = 0, al = 1, alto = 34, ancho = 9 } = {}) {
  const a = lim(u0), b = lim(u1); if (b <= a || al <= 0.01) return; const C = camino(pts), n = max(6, Math.round(((b - a) * C.largo) / 9)), r = k.azar(floor(t * 24) * 7 + 3), q = []; let hueco = 0;
  for (let i = 0; i <= n; i++) { const u = mez(a, b, i / n), [x, y, dx, dy] = C.en(u), s = u * C.largo, env = Math.sqrt(max(0, sin((PI * i) / n))), lisa = sin(s * 0.06 - t * 26) * alto, sucia = (r() * 2 - 1) * alto * 1.9, o = mez(sucia, lisa, limpia) * env; if (hueco > 0) hueco--; else if (r() < 0.05 * (1 - limpia)) hueco = 2 + floor(r() * 7); q.push(hueco > 0 ? null : [x - dy * o, y + dx * o]); }
  g.save(); g.globalCompositeOperation = "screen"; g.lineCap = g.lineJoin = "round"; const tira = () => { g.beginPath(); let ab = false; for (const p of q) { if (!p) { ab = false; continue; } ab ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); ab = true; } g.stroke(); }, v = al * mez(0.62, 1, limpia);
  for (const w of [8, 6, 4.4, 3.2, 2.2]) { g.strokeStyle = `rgba(190,255,50,${0.1 * v})`; g.lineWidth = ancho * w; tira(); } for (const [w, c, x] of [[1.5, mez(0, 1, limpia) > 0.5 ? "200,255,62" : "170,214,60", 0.95], [0.6, "252,255,226", mez(0.5, 1, limpia)]]) { g.strokeStyle = `rgba(${c},${x * v})`; g.lineWidth = ancho * w; tira(); }
  if (limpia < 0.9) for (let i = 0; i < 9; i++) { const p = q[floor(r() * q.length)]; if (!p) continue; g.fillStyle = `rgba(220,255,140,${0.9 * v * (1 - limpia)})`; g.fillRect(p[0] + (r() * 2 - 1) * alto * 2.4, p[1] + (r() * 2 - 1) * alto * 2.4, 5, 5); } g.restore();
}
// La chispa: la bolita de luz lima que lleva la orden.
export function chispa(g, x, y, r, t, al = 1) { k.brillo(g, x, y, r * 5, "190,255,50", 0.34 * al); k.brillo(g, x, y, r * 2.4, "214,255,110", 0.7 * al); k.brillo(g, x, y, r * 1.1, "255,255,236", al); g.save(); g.globalCompositeOperation = "screen"; g.lineCap = "round"; const q = k.azar(floor(t * 30) + 5); for (let i = 0; i < 5; i++) { const a = q() * TAU, l = r * (1.2 + 1.6 * q()); g.strokeStyle = `rgba(230,255,150,${0.85 * al})`; g.lineWidth = r * 0.16; g.beginPath(); g.moveTo(x + cos(a) * r * 0.5, y + sin(a) * r * 0.5); g.lineTo(x + cos(a + 0.5) * l * 0.7, y + sin(a + 0.5) * l * 0.7); g.lineTo(x + cos(a) * l, y + sin(a) * l); g.stroke(); } g.restore(); }
// La gorra y el silbato del cerebro, que es el entrenador: para `delante` de bicho("cerebro").
export function gorra(g) {
  g.save(); g.translate(0, -262); g.rotate(-0.05); let d = g.createLinearGradient(-90, -60, 90, 30); d.addColorStop(0, "#F4FFC9"); d.addColorStop(0.3, "#C8FF3E"); d.addColorStop(1, "#5E8F0E"); g.fillStyle = d; g.beginPath(); g.moveTo(-92, 16); g.bezierCurveTo(-96, -66, 96, -66, 92, 16); g.quadraticCurveTo(0, 36, -92, 16); g.fill(); g.strokeStyle = "rgba(40,70,0,0.45)"; g.lineWidth = 3; for (const s of [-1, 0, 1]) { g.beginPath(); g.moveTo(s * 4, -46); g.quadraticCurveTo(s * 46, -30, s * 44, 24); g.stroke(); } g.fillStyle = "#4F7A0E"; g.beginPath(); g.arc(0, -47, 8, 0, TAU); g.fill();
  d = g.createLinearGradient(0, 8, 0, 48); d.addColorStop(0, "#E9FFA6"); d.addColorStop(0.4, "#A9E42A"); d.addColorStop(1, "#3F660A"); g.fillStyle = d; g.beginPath(); g.moveTo(-70, 20); g.quadraticCurveTo(10, 44, 92, 16); g.bezierCurveTo(140, 22, 158, 40, 150, 48); g.bezierCurveTo(90, 66, -20, 60, -70, 20); g.fill(); g.restore();
}
export function silbato(g, t = 0) { const q = 0.08 * sin(t * 3); g.save(); g.strokeStyle = "#12251A"; g.lineWidth = 6; g.lineCap = "round"; g.beginPath(); g.moveTo(-78, -98); g.quadraticCurveTo(-30, -56, 0, -52); g.quadraticCurveTo(30, -56, 78, -98); g.stroke(); g.translate(0, -50); g.rotate(q); const d = g.createLinearGradient(0, -4, 0, 34); d.addColorStop(0, "#FFFFFF"); d.addColorStop(0.5, "#B8C4CC"); d.addColorStop(1, "#4D5A64"); g.fillStyle = d; g.beginPath(); g.arc(0, 18, 17, 0, TAU); g.fill(); k.redondo(g, 0, 2, 40, 15, 4); g.fill(); g.fillStyle = "#1A2320"; g.beginPath(); g.arc(0, 18, 6, 0, TAU); g.fill(); g.restore(); }
// El micrófono del entrenador, para `enManoD` con el brazo de codo afuera (la bola queda hacia la boca). De su cola sale el cable.
export function micro(g) {
  g.save(); g.rotate(0.72); let d = g.createLinearGradient(0, -14, 0, 14); d.addColorStop(0, "#2A3B34"); d.addColorStop(0.5, "#0E1814"); d.addColorStop(1, "#4D6459"); g.fillStyle = d; g.beginPath(); g.moveTo(-62, -8); g.lineTo(30, -15); g.lineTo(30, 15); g.lineTo(-62, 8); g.closePath(); g.fill(); g.fillStyle = "#C8FF3E"; k.redondo(g, 24, -19, 13, 38, 5); g.fill();
  d = g.createRadialGradient(66, 12, 3, 58, 0, 34); d.addColorStop(0, "#FFFFFF"); d.addColorStop(0.4, "#B9C5C9"); d.addColorStop(1, "#3F4C52"); g.fillStyle = d; g.beginPath(); g.arc(58, 0, 29, 0, TAU); g.fill(); g.save(); g.beginPath(); g.arc(58, 0, 29, 0, TAU); g.clip(); g.strokeStyle = "rgba(20,30,34,0.45)"; g.lineWidth = 2.6; for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(58 + i * 10 - 30, -30); g.lineTo(58 + i * 10 + 30, 30); g.moveTo(58 + i * 10 + 30, -30); g.lineTo(58 + i * 10 - 30, 30); g.stroke(); } g.restore(); g.restore();
}
// La bocina del estadio, colgada del cable. empuja: -1 a 1, la membrana; luz: 0 a 1, los aros lima.
export function bocina(g, x, y, e = 1, { empuja = 0, luz = 0.4, ang = 0 } = {}) {
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(e, e); g.strokeStyle = "#16211C"; g.lineWidth = 20; g.beginPath(); g.moveTo(-64, -104); g.quadraticCurveTo(0, -196, 64, -104); g.stroke(); g.strokeStyle = "#5C7568"; g.lineWidth = 6; g.beginPath(); g.moveTo(-68, -108); g.quadraticCurveTo(-4, -200, 58, -112); g.stroke();
  let d = g.createLinearGradient(-176, -112, 176, 112); d.addColorStop(0, "#5E7A6C"); d.addColorStop(0.35, "#25372F"); d.addColorStop(1, "#09120F"); g.fillStyle = d; k.redondo(g, -184, -112, 368, 224, 46); g.fill(); g.save(); k.redondo(g, -184, -112, 368, 224, 46); g.clip(); g.strokeStyle = "rgba(214,255,120,0.75)"; g.lineWidth = 7; k.redondo(g, -188, -116, 372, 228, 48); g.stroke(); g.restore();
  for (const s of [-1, 1]) { const cx = s * 86, r = 78; d = g.createLinearGradient(cx - r, -r, cx + r, r); d.addColorStop(0, "#D5DFDA"); d.addColorStop(0.5, "#6F827A"); d.addColorStop(1, "#1C2925"); g.fillStyle = d; g.beginPath(); g.arc(cx, 0, r, 0, TAU); g.fill(); const c = r * 0.84 * (1 + 0.03 * empuja); d = g.createRadialGradient(cx, 0, 6, cx, 0, c); d.addColorStop(0, "#0A100E"); d.addColorStop(0.55, "#1B2823"); d.addColorStop(0.9, "#33473E"); d.addColorStop(1, "#0B1210"); g.fillStyle = d; g.beginPath(); g.arc(cx, 0, c, 0, TAU); g.fill();
    g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 3; for (const q of [0.5, 0.66]) { g.beginPath(); g.arc(cx, 0, c * q, 0, TAU); g.stroke(); } const w = 27 * (1 + 0.3 * empuja); d = g.createRadialGradient(cx - 9, -10, 2, cx, 0, w); d.addColorStop(0, "#A9BDB2"); d.addColorStop(0.5, "#40564B"); d.addColorStop(1, "#111B17"); g.fillStyle = d; g.beginPath(); g.arc(cx, 0, w, 0, TAU); g.fill();
    g.save(); g.globalCompositeOperation = "screen"; for (const [l, a] of [[26, 0.12], [14, 0.25], [5, 0.95]]) { g.strokeStyle = `rgba(200,255,62,${a * (0.25 + 0.75 * luz)})`; g.lineWidth = l; g.beginPath(); g.arc(cx, 0, r - 5, 0, TAU); g.stroke(); } g.restore(); }
  g.restore();
}
// Un aro de sonido. limpia: 1, entero y parejo; 0, roto y a saltos.
export function aro(g, x, y, r, { limpia = 1, al = 1, t = 0, a0 = 0.1, a1 = 3.04, ancho = 15, aplana = 1 } = {}) {
  if (al <= 0.01 || r < 4) return; const n = 64, q = k.azar(floor(t * 20) * 5 + Math.round(r / 40)), P = []; let hueco = 0; for (let i = 0; i <= n; i++) { const a = mez(a0, a1, i / n), s = r + (1 - limpia) * (q() * 2 - 1) * min(0.12 * r, 34); if (hueco > 0) hueco--; else if (q() < 0.13 * (1 - limpia)) hueco = 4 + floor(q() * 7); P.push(hueco > 0 ? null : [x + cos(a) * s, y + sin(a) * s * aplana]); }
  g.save(); g.globalCompositeOperation = "screen"; g.lineCap = g.lineJoin = "round"; for (const [w, c, a] of [[3, "190,255,50", 0.12], [1.9, "190,255,50", 0.2], [1, "200,255,62", 0.75], [0.4, "250,255,220", 1]]) { g.strokeStyle = `rgba(${c},${a * al * mez(0.75, 1, limpia)})`; g.lineWidth = ancho * w; g.beginPath(); let ab = false; for (const p of P) { if (!p) { ab = false; continue; } ab ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); ab = true; } g.stroke(); } g.restore();
}
export { mez, suave, tramo };

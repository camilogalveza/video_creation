// Lo que comparten los planos de este video: el gimnasio desenfocado (lo que ve una cámara enfocada en el brazo) y los resortes.
import * as k from "#kit";
import { _dev, pintaCascaron } from "#piezas/gym.js";

const { mez, suave, tramo } = k, { cos, exp, sin } = Math, TAU = 6.2832;
export const lim = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
// llega(t, t0): de 0 a 1 desde t0, pasándose y volviendo. golpe(t, t0): un empujón que arranca en 0, oscila y se apaga.
export const llega = (t, t0, fre = 3, freno = 8) => { const u = t - t0; return u <= 0 ? 0 : 1 - exp(-u * freno) * cos(u * fre * TAU); };
export const golpe = (t, t0, fre = 3, freno = 5) => { const u = t - t0; return u <= 0 ? 0 : exp(-u * freno) * sin(u * fre * TAU); };

const encendida = (z, pares) => (z > 9 ? pares > 0 : z > 5 ? pares > 1 : pares > 2), PARES = (n, h) => { const w = _dev.LAMP.map((l) => (encendida(l[2], n) ? 1 : 0)), e = { lamp: n ? w : 0, neon: n ? 1 : 0, calle: 1, h }; return { ...e, on: e }; };
// El gimnasio: la sala de piezas/gym.js con sus lámparas, un rack y el mancuernero, en basto y desenfocado de una vez.
// pares: cuántos pares de lámparas quedan encendidos (3, todos), de delante a atrás. fino: menos desenfocada, para cuando se camina por ella.
const SALAS = new Map();
export function sala(pares = 3, fino = false) {
  const id = pares + (fino ? "f" : ""); if (SALAS.has(id)) return SALAS.get(id); const { cascaron, LAMP, HORAS, P } = _dev, l = cascaron(), a = l.getContext("2d").getImageData(0, 0, l.width, l.height), c0 = pintaCascaron(a, PARES(pares, HORAS.noche));
  const c = k.lienzo(1760, 2120), g = c.getContext("2d"); g.fillStyle = "#16305F"; g.fillRect(0, 0, 1760, 2120); g.drawImage(c0, 0, 0); g.save(); g.translate(340, 60);
  const linea = (q, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); q.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); };
  // el mancuernero del fondo, con tres baldas
  for (const y of [0.35, 0.8, 1.25]) { linea([P(-0.1, y, 10), P(2.45, y, 10)], "#0E1716", 16); for (let i = 0; i < 9; i++) { const [x, yy] = P(0.06 + i * 0.28, y + 0.13, 10); g.fillStyle = "#070B0B"; g.fillRect(x - 15, yy - 15, 30, 30); g.fillStyle = i % 3 ? "#39443F" : "#B9EF3A"; g.fillRect(x - 15, yy - 15, 30, 7); } }
  // el rack, con su barra y sus discos
  for (const x of [-1.75, -0.55]) for (const z of [6.2, 7.4]) linea([P(x, 0, z), P(x, 2.5, z)], "#0A1110", 120 / z * 1.5); linea([P(-1.75, 2.5, 6.2), P(-0.55, 2.5, 6.2)], "#0A1110", 26); linea([P(-2.15, 1.35, 6.1), P(-0.15, 1.35, 6.1)], "#AEB9BD", 9);
  for (const x of [-2.0, -1.9, -0.4, -0.3]) { const [X, Y] = P(x, 1.35, 6.1); g.fillStyle = x === -1.9 || x === -0.4 ? "#B9EF3A" : "#0B1110"; g.beginPath(); g.ellipse(X, Y, 17, 92, 0, 0, TAU); g.fill(); }
  // la banca
  { const [x, y] = P(1.35, 0.45, 5.2), [x2] = P(2.35, 0.45, 5.2); g.fillStyle = "#101A19"; g.fillRect(x, y - 18, x2 - x, 40); g.fillRect(x + 26, y, 20, 130); g.fillRect(x2 - 46, y, 20, 130); }
  // las lámparas: el cable, la campana y su boca encendida
  for (const [x, y, z] of LAMP) { const [X, Y] = P(x, y, z), e = 1500 / z, prende = encendida(z, pares); linea([P(x, 4.5, z), [X, Y - 0.2 * e]], "#050808", 5); g.fillStyle = "#101716"; g.beginPath(); g.moveTo(X - 0.06 * e, Y - 0.22 * e); g.lineTo(X + 0.06 * e, Y - 0.22 * e); g.lineTo(X + 0.27 * e, Y); g.lineTo(X - 0.27 * e, Y); g.fill(); g.fillStyle = prende ? "#FFF3D2" : "#1C2321"; g.beginPath(); g.ellipse(X, Y, 0.26 * e, 0.05 * e, 0, 0, TAU); g.fill(); }
  g.restore();
  // desenfocado: abajo y arriba tres veces
  let b = c; for (const n of fino ? [3, 5] : [14, 20]) { const s = k.lienzo(1760 / n | 0, 2120 / n | 0), q = s.getContext("2d"); q.imageSmoothingQuality = "high"; q.drawImage(b, 0, 0, s.width, s.height); const d = k.lienzo(880, 1060), h = d.getContext("2d"); h.imageSmoothingQuality = "high"; h.drawImage(s, 0, 0, 880, 1060); b = d; }
  k.fijar(b); SALAS.set(id, b); return b;
}
const LUCES = (() => { const r = k.azar(23); return Array.from({ length: 13 }, (_, i) => ({ x: 30 + r() * 1020, y: 560 + r() * 560, r: 26 + 52 * r() * r(), c: i % 4 === 0 ? "190,255,60" : i % 4 === 1 ? "90,170,255" : "255,170,70", a: 0.1 + 0.16 * r(), f: r() * 6 })); })();
// x, y: cuánto se corre la cámara; z: su zoom; luz: 0 a 1,3
export function gymBorroso(g, t, { x = 0, y = 0, z = 1, luz = 1 } = {}) {
  g.fillStyle = "#07100F"; g.fillRect(0, 0, 1080, 1920); g.save(); g.translate(540, 960); g.scale(z * 1.08, z * 1.08); g.translate(-540 - x, -960 - y); g.imageSmoothingQuality = "high"; g.drawImage(sala(), -340, -60, 1760, 2120); g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.85 * luz; g.drawImage(sala(), -340, -60, 1760, 2120); g.globalAlpha = 1;
  // las luces, como las ve un lente: discos con el borde más vivo
  g.globalCompositeOperation = "screen"; const disco = (X, Y, r, c, a) => { const d = g.createRadialGradient(X, Y, r * 0.2, X, Y, r); d.addColorStop(0, `rgba(${c},${a * 0.75})`); d.addColorStop(0.84, `rgba(${c},${a})`); d.addColorStop(0.94, `rgba(${c},${a * 1.4})`); d.addColorStop(1, `rgba(${c},0)`); g.fillStyle = d; g.beginPath(); g.arc(X, Y, r, 0, TAU); g.fill(); };
  for (const [X, Y, Z] of _dev.LAMP) { const [a, b] = _dev.P(X, Y, Z), r = 620 / Z; k.brillo(g, a, b, r * 4.2, "255,176,84", 0.5 * luz); disco(a, b, r, "255,190,104", 0.66 * luz); }
  for (const q of LUCES) disco(q.x + x * 0.4, q.y, q.r, q.c, q.a * luz * (0.85 + 0.15 * sin(t * 1.7 + q.f)));
  g.restore(); const d = g.createLinearGradient(0, 0, 0, 1920); d.addColorStop(0, "rgba(3,10,10,0.9)"); d.addColorStop(0.25, "rgba(3,10,10,0.6)"); d.addColorStop(0.38, "rgba(3,10,10,0)"); d.addColorStop(0.72, "rgba(3,10,10,0.05)"); d.addColorStop(1, "rgba(3,10,10,0.72)"); g.fillStyle = d; g.fillRect(0, 0, 1080, 1920);
}
export { mez, suave, tramo };

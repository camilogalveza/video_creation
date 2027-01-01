// La obra: el músculo por dentro, con sus obreros, sus andamios, sus ladrillos (la proteína) y sus focos. La usan los planos 3, 4 y 5.
import * as k from "#kit";
import { bicho, ladrillo, palita, POSES, sello } from "#piezas/bichos.js";
import { cables } from "#piezas/fibras.js";
import { lim } from "./mundo.js";

const { mez, suave, tramo } = k, { sin, cos, PI, hypot, atan2 } = Math;
// un palo del andamio, de (a, b) a (c, d), de ancho w: redondo, con su sombra y su filo lima
export function palo(g, a, b, c, d, w, osc = 0) {
  const l = hypot(c - a, d - b) || 1, nx = -(d - b) / l, ny = (c - a) / l, s = nx > 0 || (nx === 0 && ny < 0) ? -1 : 1, h = w / 2, q = g.createLinearGradient(a + nx * h * s, b + ny * h * s, a - nx * h * s, b - ny * h * s), m = (x) => k.mezColor(x, "#1A070C", osc);
  q.addColorStop(0, m("#FFF6DA")); q.addColorStop(0.35, m("#E3CFA0")); q.addColorStop(0.8, m("#7A5A34")); q.addColorStop(0.9, m("#4A3018")); q.addColorStop(1, m("#C8FF3E")); g.strokeStyle = q; g.lineWidth = w; g.lineCap = "butt"; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke();
}
// un andamio de dos patas: x, su ancho, del suelo (y0) a la tabla (y1)
export function andamio(g, x, an, y0, y1, e = 1, osc = 0) {
  palo(g, x + 10 * e, y0, x + an - 10 * e, y1 + 20 * e, 9 * e, osc + 0.25); palo(g, x + an - 10 * e, y0, x + 10 * e, y1 + 20 * e, 9 * e, osc + 0.2); palo(g, x, y0, x, y1 - 16 * e, 15 * e, osc); palo(g, x + an, y0, x + an, y1 - 16 * e, 15 * e, osc); palo(g, x - 26 * e, y1 + 9 * e, x + an + 26 * e, y1 + 9 * e, 18 * e, osc);
}
// un foco de obra: cuelga en (x, y), mira hacia ang y alumbra (on, 0 a 1) un cono de largo l
export function foco(g, x, y, ang, on, l = 1150, e = 1) {
  g.save(); g.translate(x, y); g.rotate(ang);
  if (on > 0.01) { g.save(); g.globalCompositeOperation = "screen"; const d = g.createLinearGradient(0, 0, l, 0); d.addColorStop(0, `rgba(255,238,190,${0.62 * on})`); d.addColorStop(0.35, `rgba(255,214,140,${0.24 * on})`); d.addColorStop(1, "rgba(255,200,120,0)"); g.fillStyle = d; for (const q of [0.3, 0.42, 0.54]) { g.globalAlpha = 0.42; g.beginPath(); g.moveTo(20 * e, -26 * e); g.lineTo(l, -l * q); g.lineTo(l, l * q); g.lineTo(20 * e, 26 * e); g.fill(); } g.restore(); }
  g.scale(e, e); g.fillStyle = "#1B2523"; k.redondo(g, -46, -40, 62, 80, 12); g.fill(); g.fillStyle = "#2F3D39"; k.redondo(g, -46, -40, 62, 16, 8); g.fill(); g.fillStyle = "#C8FF3E"; g.fillRect(-46, 32, 62, 5); const c = k.mezColor("#5A4A2C", "#FFFBE8", lim(on)); g.fillStyle = c; g.beginPath(); g.ellipse(18, 0, 11, 34, 0, 0, 6.2832); g.fill();
  g.restore(); if (on > 0.01) k.brillo(g, x + 18 * cos(ang) * e, y + 18 * sin(ang) * e, 210 * e, "255,232,170", 0.85 * on);
}
// una ventana redonda por la que pasa el tiempo: u son días (0, medianoche; 0,5, mediodía)
export function ventana(g, x, y, r, u) {
  const dia = suave(tramo(-cos(u * 2 * PI), -0.25, 0.55)), ocaso = Math.max(0, 1 - Math.abs(-cos(u * 2 * PI) - 0.05) / 0.5); g.save(); g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.clip(); const d = g.createLinearGradient(0, y - r, 0, y + r); d.addColorStop(0, k.mezColor("#0B1640", "#4FA8F5", dia)); d.addColorStop(1, ocaso > 0.01 ? `rgb(${mez(mez(38, 190, dia), 255, ocaso) | 0},${mez(mez(58, 226, dia), 150, ocaso) | 0},${mez(mez(120, 255, dia), 92, ocaso) | 0})` : k.mezColor("#263A78", "#BEE2FF", dia)); g.fillStyle = d; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  const rz = k.azar(5); if (dia < 0.9) for (let i = 0; i < 22; i++) { g.fillStyle = `rgba(255,255,255,${(1 - dia) * (0.4 + 0.6 * rz())})`; g.beginPath(); g.arc(x + (rz() * 2 - 1) * r, y + (rz() * 2 - 1.1) * r * 0.8, 1.5 + 2 * rz(), 0, 6.2832); g.fill(); }
  const a = u * 2 * PI + PI / 2, sx = x + cos(a) * r * 0.62, sy = y + r * 0.34 + sin(a) * r * 0.86, lx = x - cos(a) * r * 0.62, ly = y + r * 0.34 - sin(a) * r * 0.86; k.brillo(g, sx, sy, r * 0.95, "255,220,120", 0.9 * dia + 0.3 * ocaso); g.fillStyle = "#FFF3B8"; g.beginPath(); g.arc(sx, sy, r * 0.21, 0, 6.2832); g.fill(); k.brillo(g, lx, ly, r * 0.6, "190,210,255", 0.5 * (1 - dia)); g.fillStyle = "#F2F5FF"; g.beginPath(); g.arc(lx, ly, r * 0.18, 0, 6.2832); g.fill(); g.fillStyle = "rgba(150,168,220,0.55)"; for (const [p, q, s] of [[-0.05, -0.03, 0.045], [0.06, 0.05, 0.035], [0.03, -0.08, 0.025]]) { g.beginPath(); g.arc(lx + p * r, ly + q * r, s * r, 0, 6.2832); g.fill(); }
  g.restore(); const f = g.createLinearGradient(x - r, y - r, x + r, y + r); f.addColorStop(0, "#FF9C8C"); f.addColorStop(0.5, "#B5303A"); f.addColorStop(1, "#4A0E18"); g.strokeStyle = f; g.lineWidth = r * 0.16; g.beginPath(); g.arc(x, y, r * 1.05, 0, 6.2832); g.stroke(); g.strokeStyle = "rgba(210,255,110,0.75)"; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r * 1.12, -0.9, 1.1); g.stroke();
}
export const HILOS = (o = {}) => [{ y: 706, r: 56, lejos: 0.82, cae: 30, ph: 0.1 }, { y: 940, r: 82, lejos: 0.45, cae: -24, ph: 0.5 }, { y: 1500, r: 186, lejos: 0.14, cae: 16, ph: 0.3 }].map((h, i) => ({ ...h, ...(typeof o === "function" ? o(i, h) : o) }));
export { bicho, cables, ladrillo, palita, POSES, sello };

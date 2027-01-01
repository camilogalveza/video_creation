// La comida (pieza): un plato servido visto desde la silla, con huevos y frijoles, y el tenedor con su bocado.
//   import { plato, bocado, tenedorGrande } from "#piezas/comida.js";
//   plato(g, { x: 540, y: 1230, e: 1, falta: 0 });      (x, y): el centro del plato; e = 1: 880 px de ancho. falta: 1, ya no está el huevo de delante
//   tenedorGrande(g, { x, y, ang, e });                 (x, y): las puntas; ang: hacia dónde sale el mango
//   bocado(g, x, y, e, ang);                            el huevo de delante, entero, ya en el aire (en el plato está en x - 148·e, y + 62·e)
import * as k from "#kit";
import { Path2D } from "@napi-rs/canvas";

const { mez } = k, { sin, cos, PI, hypot } = Math, TAU = PI * 2;
const blob = (r, n, am, rz, ach = 1) => { const q = Array.from({ length: n }, () => 1 + (rz() - 0.5) * am), P = []; for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU, u = (i / 48) * n, j = Math.floor(u), f = k.suave(u - j), m = mez(q[j % n], q[(j + 1) % n], f) * r; P.push([cos(a) * m, sin(a) * m * ach]); } const p = new Path2D(); P.forEach(([x, y], i) => { const [a, b] = P[(i + 1) % 48], X = (x + a) / 2, Y = (y + b) / 2; i ? p.quadraticCurveTo(x, y, X, Y) : p.moveTo(X, Y); }); { const [x, y] = P[0], [a, b] = P[1]; p.quadraticCurveTo(x, y, (x + a) / 2, (y + b) / 2); } p.closePath(); return p; };
function yema(g, x, y, r, ach = 0.72) {
  g.save(); g.translate(x, y); g.scale(1, ach); g.fillStyle = "rgba(190,110,10,0.35)"; g.beginPath(); g.ellipse(r * 0.1, r * 0.22, r * 1.1, r * 1.02, 0, 0, TAU); g.fill(); let d = g.createRadialGradient(-r * 0.3, -r * 0.42, r * 0.06, 0, 0, r * 1.06); d.addColorStop(0, "#FFF0A0"); d.addColorStop(0.24, "#FFCB3A"); d.addColorStop(0.66, "#FF9E14"); d.addColorStop(0.92, "#D96A04"); d.addColorStop(1, "#F2A22A"); g.fillStyle = d; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
  g.fillStyle = "rgba(255,255,255,0.92)"; g.beginPath(); g.ellipse(-r * 0.36, -r * 0.44, r * 0.2, r * 0.13, -0.6, 0, TAU); g.fill(); g.fillStyle = "rgba(255,255,255,0.5)"; g.beginPath(); g.arc(-r * 0.05, -r * 0.62, r * 0.06, 0, TAU); g.fill(); g.strokeStyle = "rgba(255,240,170,0.6)"; g.lineWidth = r * 0.06; g.beginPath(); g.arc(0, 0, r * 0.88, 0.15, 1.5); g.stroke(); g.restore();
}
function huevo(g, x, y, r, sem, yx = 0, yy = 0) {
  const rz = k.azar(sem), p = blob(r, 9, 0.42, rz, 0.56); g.save(); g.translate(x, y); g.save(); g.translate(8, 15); g.fillStyle = "rgba(60,30,10,0.38)"; g.fill(p); g.restore();
  g.save(); g.translate(0, 9); g.fillStyle = "#C9A878"; g.fill(p); g.restore(); const d = g.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r * 1.15); d.addColorStop(0, "#FFFFFF"); d.addColorStop(0.55, "#FFF9EC"); d.addColorStop(0.86, "#F1DFBE"); d.addColorStop(1, "#D3A566"); g.fillStyle = d; g.fill(p); g.save(); g.clip(p);
  for (let i = 0; i < 9; i++) { const a = rz() * TAU, m = r * (0.52 + 0.36 * rz()), X = cos(a) * m, Y = sin(a) * m * 0.56, s = r * (0.05 + 0.07 * rz()); g.fillStyle = "rgba(190,150,100,0.25)"; g.beginPath(); g.ellipse(X + 2, Y + 3, s, s * 0.62, 0, 0, TAU); g.fill(); g.fillStyle = "rgba(255,255,255,0.75)"; g.beginPath(); g.ellipse(X, Y, s, s * 0.6, 0, 0, TAU); g.fill(); }
  g.strokeStyle = "rgba(158,98,36,0.55)"; g.lineWidth = 7; g.stroke(p); g.restore(); yema(g, yx, yy - r * 0.05, r * 0.36); g.restore();
}
function frijol(g, x, y, e, a, tono) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(e, e); const d = g.createRadialGradient(-7, -6, 1, 0, 0, 20); d.addColorStop(0, tono[0]); d.addColorStop(0.45, tono[1]); d.addColorStop(1, tono[2]); g.fillStyle = d; g.beginPath(); g.moveTo(-19, 1); g.bezierCurveTo(-20, -13, -5, -14, 1, -9); g.bezierCurveTo(6, -14, 20, -12, 19, 1); g.bezierCurveTo(18, 14, -18, 14, -19, 1); g.fill(); g.fillStyle = "rgba(255,255,255,0.6)"; g.beginPath(); g.ellipse(-9, -6, 4.6, 2.1, -0.4, 0, TAU); g.fill(); g.restore();
}
const LAMINAS = new Map();
function servido(falta) {
  const id = falta ? 1 : 0; if (LAMINAS.has(id)) return LAMINAS.get(id); const c = k.lienzo(1000, 640), g = c.getContext("2d"); g.translate(500, 330);
  const el = (rx, ry, y, f) => { g.fillStyle = f; g.beginPath(); g.ellipse(0, y, rx, ry, 0, 0, TAU); g.fill(); }, li = (a, b, ...q) => { const d = g.createLinearGradient(a[0], a[1], b[0], b[1]); q.forEach(([p, col]) => d.addColorStop(p, col)); return d; };
  // el plato: el canto, el ala y el hondo
  el(440, 232, 26, li([-440, 0], [440, 0], [0, "#8E9C98"], [0.4, "#5A6865"], [1, "#22302D"])); el(440, 232, 0, li([-380, -200], [380, 220], [0, "#FFFFFF"], [0.45, "#F1EFE4"], [1, "#B9BFB4"])); g.strokeStyle = "#8FBF1E"; g.lineWidth = 7; g.beginPath(); g.ellipse(0, 0, 414, 215, 0, 0, TAU); g.stroke(); el(330, 166, 6, li([-300, -140], [300, 170], [0, "#B8BCB0"], [0.35, "#E4E3D7"], [1, "#FFFFFF"])); el(322, 158, 12, li([-300, -140], [300, 170], [0, "#D9DACF"], [0.5, "#F2F0E6"], [1, "#FBFAF3"]));
  // las tortillas, detrás
  for (const [x, y, a, s] of [[-130, -112, -0.16, 3], [-40, -128, 0.1, 8]]) { g.save(); g.translate(x, y); g.rotate(a); const rz = k.azar(s); g.fillStyle = "rgba(60,30,10,0.3)"; g.beginPath(); g.ellipse(6, 12, 172, 62, 0, 0, TAU); g.fill(); g.fillStyle = "#B98343"; g.beginPath(); g.ellipse(0, 7, 170, 60, 0, 0, TAU); g.fill(); g.fillStyle = li([-150, -50], [150, 60], [0, "#FFE9B8"], [0.5, "#F3CD84"], [1, "#D29A4E"]); g.beginPath(); g.ellipse(0, 0, 170, 60, 0, 0, TAU); g.fill(); for (let i = 0; i < 22; i++) { const q = rz() * TAU, m = Math.sqrt(rz()) * 0.9; g.fillStyle = `rgba(140,78,24,${0.14 + 0.34 * rz()})`; g.beginPath(); g.ellipse(cos(q) * 170 * m, sin(q) * 60 * m, 5 + 15 * rz(), 3 + 6 * rz(), rz(), 0, TAU); g.fill(); } g.restore(); }
  // los frijoles, en montón, con su caldo
  { const rz = k.azar(17); g.save(); g.fillStyle = "rgba(52,18,12,0.85)"; g.fill((() => { const p = new Path2D(); p.addPath(blob(176, 8, 0.24, k.azar(4), 0.6), { a: 1, b: 0, c: 0, d: 1, e: 158, f: 14 }); return p; })()); const F = Array.from({ length: 150 }, () => { const a = rz() * TAU, m = Math.sqrt(rz()), x = 160 + cos(a) * 156 * m, z = sin(a) * 88 * m; return [x, z + 8 - 54 * (1 - m * m), z, a * 3 + rz(), 0.92 + 0.3 * rz(), rz()]; }).sort((a, b) => a[2] - b[2]); for (const [x, y, , a, e, q] of F) { g.fillStyle = "rgba(20,4,4,0.4)"; g.beginPath(); g.ellipse(x + 3, y + 7, 18 * e, 9 * e, 0, 0, TAU); g.fill(); frijol(g, x, y, e, a, q > 0.5 ? ["#B5584A", "#6A1F1E", "#2C0A0C"] : ["#9C4638", "#561615", "#240709"]); } g.restore(); }
  huevo(g, -52, -34, 142, 6, 6, -8); if (!falta) huevo(g, -148, 62, 158, 12, -14, 2); else for (const [x, y, a, b, r] of [[-166, 70, 54, 15, -0.2], [-96, 92, 24, 8, 0.3], [-214, 48, 12, 5, 0]]) { g.fillStyle = "#F7A51C"; g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); g.fillStyle = "rgba(255,242,180,0.85)"; g.beginPath(); g.ellipse(x - a * 0.3, y - b * 0.3, a * 0.34, b * 0.26, r, 0, TAU); g.fill(); }
  // cilantro
  { const rz = k.azar(31); for (let i = 0; i < 26; i++) { const x = -230 + 460 * rz(), y = -60 + 150 * rz(), s = 4 + 5 * rz(); g.fillStyle = rz() > 0.5 ? "#4F9E2C" : "#2F7420"; g.save(); g.translate(x, y); g.rotate(rz() * TAU); g.beginPath(); g.ellipse(0, 0, s, s * 0.5, 0, 0, TAU); g.ellipse(s * 0.8, s * 0.5, s * 0.8, s * 0.45, 0.9, 0, TAU); g.fill(); g.restore(); } }
  // la luz: arriba a la izquierda, y el filo lima del ala
  g.globalCompositeOperation = "source-atop"; const d = g.createLinearGradient(-420, -220, 420, 240); d.addColorStop(0, "rgba(255,246,214,0.16)"); d.addColorStop(0.5, "rgba(0,0,0,0)"); d.addColorStop(1, "rgba(18,26,40,0.42)"); g.fillStyle = d; g.fillRect(-500, -330, 1000, 640); g.globalCompositeOperation = "source-over"; g.strokeStyle = "rgba(214,255,120,0.85)"; g.lineWidth = 3.5; g.beginPath(); g.ellipse(0, 0, 438, 230, 0, -0.75, 0.75); g.stroke();
  k.fijar(c); LAMINAS.set(id, c); return c;
}
export function plato(g, { x = 540, y = 1230, e = 1, falta = 0, al = 1 } = {}) { g.save(); g.globalAlpha *= al; g.translate(x, y); g.scale(e, e); g.fillStyle = "rgba(0,0,0,0.5)"; for (const q of [1, 1.05, 1.1]) { g.globalAlpha = al * 0.4; g.beginPath(); g.ellipse(22, 44, 436 * q, 226 * q, 0, 0, TAU); g.fill(); } g.globalAlpha = al; g.drawImage(servido(falta > 0.5), -500, -330); g.restore(); }
export function bocado(g, x, y, e = 1, ang = 0) { g.save(); g.translate(x, y); g.rotate(ang); g.scale(e, e); huevo(g, 0, 0, 158, 12, -14, 2); g.restore(); }
// el tenedor de verdad: cuatro dientes curvos, cuello y mango con su brillo
export function tenedorGrande(g, { x = 540, y = 900, ang = -0.9, e = 1 } = {}) {
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(e, e); const d = g.createLinearGradient(0, -34, 0, 34); d.addColorStop(0, "#FFFFFF"); d.addColorStop(0.3, "#DCE4E8"); d.addColorStop(0.62, "#7F8E97"); d.addColorStop(0.86, "#38454C"); d.addColorStop(1, "#C8FF3E"); g.fillStyle = d;
  for (const q of [-25.5, -8.5, 8.5, 25.5]) { g.beginPath(); g.moveTo(0, q * 0.96); g.quadraticCurveTo(50, q - 5, 128, q - 5.4); g.lineTo(128, q + 5.4); g.quadraticCurveTo(50, q + 5, 0, q * 0.96 + 1.6); g.fill(); }
  g.beginPath(); g.moveTo(122, -31); g.bezierCurveTo(176, -32, 206, -14, 250, -9); g.lineTo(430, -11); g.bezierCurveTo(560, -15, 700, -20, 760, -18); g.quadraticCurveTo(790, 0, 760, 18); g.bezierCurveTo(700, 20, 560, 15, 430, 11); g.lineTo(250, 9); g.bezierCurveTo(206, 14, 176, 32, 122, 31); g.closePath(); g.fill(); g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 3; g.beginPath(); g.moveTo(150, -20); g.quadraticCurveTo(210, -6, 260, -4); g.lineTo(740, -9); g.stroke(); g.restore();
}

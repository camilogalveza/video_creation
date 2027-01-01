// La insulina (pieza): una llave verde lima, enorme, que abre las puertas de un músculo para que entre el azúcar.
//   import { cerradura, dentroMusculo, llave, pared, PARED, puerta } from "#piezas/insulina.js";
//   dentroMusculo(g); pared(g, t); for (const y of PARED.puertas) puerta(g, y, 0);
//   cerradura(g, { dentro: (g) => llave(g, { x: 644, y: PARED.cerradura, giro: 0 }) });
// En ese orden, sobre un fondoDentro de sangre. La pared está de pie en x = PARED.x y mide PARED.ancho: a la izquierda, afuera; a la derecha, el
// músculo por dentro. Tiene cuatro puertas (PARED.puertas, la altura de sus centros) y la cerradura, entre ellas.
//   llave(g, { x, y, e: 1, giro: 0, brillo: 1 });   (x, y): la punta; mide 750 px y el ojo queda a la izquierda · giro: sobre su eje (PI, media vuelta)
//   puerta(g, y, ab);                               se abate hacia afuera, como un puente levadizo; ab: 0 cerrada a 1 abajo
//   pared(g, t, { luz: (d) => 0 });                 luz: 0 a 1 según lo lejos (d, en px) que quede de la cerradura: el brillo lima al girar la llave
//   cerradura(g, { dentro });                       dentro(g): lo que se mete en ella; lo que pasa de la cerradura no se ve
import { Path2D } from "@napi-rs/canvas";
import * as k from "#kit";
import { PAL, volumen } from "#piezas/pintura.js";

const { lienzo, fijar } = k, { PI, abs, cos, max, min, sign, sin } = Math, TAU = PI * 2, unaVez = (f) => { let c; return () => (c ||= f()); };
export const PARED = { x: 600, ancho: 132, puertas: [900, 1290, 680, 1510], cerradura: 1090 };
const { x: MX, ancho: MW, puertas: PY, cerradura: LY } = PARED, AL = 92; // AL: media altura de una puerta

export function llave(g, { x = 644, y = LY, e = 1, giro = 0, brillo = 1 } = {}) {
  const c = cos(giro), s = (abs(c) < 0.2 ? 0.2 * (sign(c) || 1) : c); g.save(); g.translate(x, y); g.scale(e, e); const P = ["#F7FFD0", "#BDF22E", "#4C7A0C"];
  k.brillo(g, -330, 0, 560, "200,255,62", 0.34 * brillo); const di = new Path2D(`M-150 ${14 * s}L-150 ${112 * s}L-122 ${112 * s}L-122 ${78 * s}L-96 ${78 * s}L-96 ${128 * s}L-52 ${128 * s}L-52 ${92 * s}L-28 ${92 * s}L-28 ${14 * s}Z`); volumen(g, di, P, { caja: [-150, min(14 * s, 128 * s), -28, max(14 * s, 128 * s)], hondo: 14, brillo: 0 });
  const as = new Path2D(); as.roundRect(-440, -27, 440, 54, 20); volumen(g, as, P, { caja: [-440, -27, 0, 27], hondo: 20, brillo: 0.4 }); g.fillStyle = "rgba(255,255,255,0.8)"; k.redondo(g, -420, -17, 390, 9, 4); g.fill(); for (const q of [-432, -396, -186]) { const an = new Path2D(); an.roundRect(q - 15, -41, 30, 82, 12); volumen(g, an, P, { caja: [q - 15, -41, q + 15, 41], hondo: 12, brillo: 0.3 }); }
  g.save(); g.translate(-560, 0); g.scale(1, s); const oj = new Path2D("M120 0C160 -70 110 -150 30 -138C10 -190 -90 -190 -110 -130C-190 -120 -210 -30 -150 0C-210 30 -190 120 -110 130C-90 190 10 190 30 138C110 150 160 70 120 0ZM44 0C64 34 40 66 4 56C-10 86 -56 84 -64 50C-98 44 -104 10 -84 0C-104 -10 -98 -44 -64 -50C-56 -84 -10 -86 4 -56C40 -66 64 -34 44 0Z"); volumen(g, oj, P, { caja: [-190, -180, 150, 180], hondo: 46, brillo: 0.9 }); g.restore(); g.restore();
}
const BOLITA = unaVez(() => { const c = lienzo(96, 96), g = c.getContext("2d"), d = g.createRadialGradient(36, 32, 4, 48, 48, 44); d.addColorStop(0, "#FFF1E4"); d.addColorStop(0.4, "#FFB49C"); d.addColorStop(0.8, "#D9564E"); d.addColorStop(1, "#7E1C26"); g.fillStyle = d; g.beginPath(); g.arc(48, 48, 44, 0, TAU); g.fill(); g.fillStyle = "rgba(255,255,255,0.85)"; g.beginPath(); g.ellipse(34, 28, 10, 6, -0.6, 0, TAU); g.fill(); return fijar(c); });
export function pared(g, t, { luz } = {}) { // sus tramos, entre las puertas
  const C = [...PY].sort((a, b) => a - b), T = []; let y = -200; for (const c of C) { T.push([y, c - AL]); y = c + AL; } T.push([y, 2200]);
  for (const [a, b] of T) { const d = g.createLinearGradient(MX, 0, MX + MW, 0); d.addColorStop(0, "#FF9C88"); d.addColorStop(0.3, "#E2564E"); d.addColorStop(0.7, "#B83038"); d.addColorStop(1, "#7A1420"); g.fillStyle = d; k.redondo(g, MX, a, MW, b - a, 30); g.fill(); g.save(); k.redondo(g, MX, a, MW, b - a, 30); g.clip(); g.strokeStyle = "rgba(255,214,196,0.35)"; g.lineWidth = 6; for (let q = a - 40; q < b + 40; q += 31) { g.beginPath(); g.moveTo(MX + 26, q); g.quadraticCurveTo(MX + MW / 2, q + 15 + 5 * sin(t * 3 + q), MX + MW - 26, q + 6); g.stroke(); } const w = abs((a + b) / 2 - LY); if (luz) { g.globalCompositeOperation = "screen"; g.fillStyle = `rgba(200,255,62,${0.5 * luz(w)})`; g.fillRect(MX - 10, a, MW + 20, b - a); } g.restore();
    for (let q = a + 22; q < b - 10; q += 45) for (const x of [MX + 2, MX + MW - 2]) { const s = 27 + 2.5 * sin(t * 4 + q * 0.05 + x); g.drawImage(BOLITA(), x - s, q - s + 4, 2 * s, 2 * s); } }
}
export function puerta(g, y, ab = 0) {
  g.save(); g.translate(MX + 8, y + AL - 6); g.rotate(-ab * (PI / 2 + 0.12)); const p = new Path2D(); p.roundRect(-4, -2 * AL + 10, 34, 2 * AL - 8, 9); volumen(g, p, ["#FFE3B0", "#F0A64A", "#7E420F"], { caja: [-4, -2 * AL + 10, 30, 0], hondo: 16, brillo: 0.4 }); g.fillStyle = "#5E3210"; for (const q of [-42, -138]) { k.redondo(g, -7, q - 8, 40, 16, 5); g.fill(); } g.fillStyle = "#C8FF3E"; g.beginPath(); g.arc(-4, -90, 9, 0, TAU); g.fill(); g.restore(); g.fillStyle = "#3A1A0C"; g.beginPath(); g.arc(MX + 10, y + AL - 8, 13, 0, TAU); g.fill(); g.fillStyle = "#F6C98A"; g.beginPath(); g.arc(MX + 8, y + AL - 10, 6, 0, TAU); g.fill();
}
// el músculo por dentro: sus fibras, de arriba abajo
export function dentroMusculo(g) {
  g.save(); g.beginPath(); g.rect(MX + MW / 2, -300, 1400, 2700); g.clip(); const d = g.createLinearGradient(MX, 0, MX + 760, 0); d.addColorStop(0, "#7E1A22"); d.addColorStop(0.5, "#B53A38"); d.addColorStop(1, "#4E0C16"); g.fillStyle = d; g.fillRect(MX, -300, 1400, 2700); for (let i = 0; i < 9; i++) { const x = MX + 120 + i * 92, w = g.createLinearGradient(x, 0, x + 92, 0); w.addColorStop(0, "rgba(60,6,14,0.5)"); w.addColorStop(0.35, "rgba(255,150,130,0.28)"); w.addColorStop(1, "rgba(60,6,14,0.45)"); g.fillStyle = w; g.fillRect(x, -300, 93, 2700); } const so = g.createLinearGradient(0, 1500, 0, 1800); so.addColorStop(0, "rgba(40,4,10,0)"); so.addColorStop(1, "rgba(40,4,10,0.9)"); g.fillStyle = so; g.fillRect(MX, 1480, 1400, 900); g.restore();
}
export function cerradura(g, { dentro } = {}) {
  const ce = new Path2D(); ce.roundRect(MX - 52, LY - 78, 104, 156, 22); volumen(g, ce, PAL.metal, { caja: [MX - 52, LY - 78, MX + 52, LY + 78], hondo: 30 }); g.fillStyle = "#0C1216"; k.redondo(g, MX - 54, LY - 34, 62, 68, 12); g.fill();
  if (dentro) { g.save(); g.beginPath(); g.rect(-2000, 0, 2000 + MX - 6, 2400); g.clip(); dentro(g); g.restore(); }
  g.strokeStyle = "#E6EEF3"; g.lineWidth = 7; k.redondo(g, MX - 52, LY - 78, 104, 156, 22); g.stroke();
}

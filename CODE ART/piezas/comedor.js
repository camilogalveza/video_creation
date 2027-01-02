// El comedor del Hambre (pieza): el estómago como un restaurante, con sus pliegues de telón y su foco, y el Hambre sentado a su mesa.
//   import { comedor, copete, gafas, mesa, MESA, platoVacio, reloj, SILLA } from "#piezas/comedor.js";
//   comedor(g, t); bicho(g, "hambre", { ...SILLA, t, cara: "aburrido", manoD: [128, -84], punoD: 1, enManoD: (g) => { g.rotate(-1.35); tenedor(g); } });
//   mesa(g); platoVacio(g);
// En ese orden: el fondo; el Hambre (bicho y tenedor son de bichos.js), en su SILLA; y delante la mesa, con lo que haya encima a la altura MESA. Girado
// así, el tenedor cabe entero en la imagen: con la mano más afuera o sin girarlo, se sale.
//   comedor(g, t, { luz: 1, foco: 540 });    el fondo entero; foco: a qué x apunta la luz
//   mesa(g, { x: 540, y: MESA, e: 1 });      la mesa redonda con su mantel a cuadros; e = 1: 1040 px de ancho
//   platoVacio(g, x, y, e, al);              visto desde enfrente
//   reloj(g, u);                             de pulsera, para enManoI o enManoD: en la muñeca; u: las vueltas que lleva el minutero
// Para «encima», en las medidas del Hambre:
//   gafas(g, al);                            sus lentes: de 0, arriba y sin verse, a 1, puestos
//   copete(g, t, al);                        la espuma que le queda en la cabeza después de la ola
import { Path2D } from "@napi-rs/canvas";
import * as k from "#kit";
import { fondoDentro, sombraSuelo } from "#piezas/pintura.js";
import { espuma } from "#piezas/refresco.js";

const { suave, tramo, azar, lienzo, fijar } = k, { PI, abs, cos, floor, max, min, sin } = Math, TAU = PI * 2;
const unaVez = (f) => { let c; return () => (c ||= f()); };
export const SILLA = { x: 540, y: 1432, e: 2.2, semilla: 1 }; // dónde se sienta el Hambre

const TELON = unaVez(() => {
  const c = lienzo(1200, 2040), g = c.getContext("2d"); g.translate(60, 60); fondoDentro(g, 0, { color: "estomago", foco: [540, 900], fuerza: 1, motas: 0 });
  for (const l of [-1, 1]) for (let i = 5; i >= 0; i--) { const x = 540 + l * (290 + i * 92 - 20), w = 78, r = azar(i * 7 + (l > 0 ? 3 : 40)), on = 26 + 22 * r(), f = r() * 6, P = [], Q = []; for (let y = -80; y <= 1560; y += 40) { const a = on * sin(y / 210 + f) * tramo(y, -80, 600) + l * 90 * suave(tramo(y, 1000, 1560)) * (1 - i / 8) - l * 120 * suave(tramo(y, 420, -80)); P.push([x + a - w, y]); Q.unshift([x + a + w, y]); } const p = new Path2D(); [...P, ...Q].forEach(([a, b], j) => (j ? p.lineTo(a, b) : p.moveTo(a, b))); p.closePath(); const s = 0.25 + 0.11 * i, d = g.createLinearGradient(x - w, 0, x + w, 0); d.addColorStop(0, k.mezColor("#F7A596", "#1B0609", s + 0.18)); d.addColorStop(0.3, k.mezColor("#FFC4B2", "#1B0609", s)); d.addColorStop(0.62, k.mezColor("#D26A62", "#1B0609", s + 0.05)); d.addColorStop(1, k.mezColor("#6E2028", "#120406", s + 0.1)); g.fillStyle = d; g.fill(p); }
  const s = g.createLinearGradient(0, 1380, 0, 1980); s.addColorStop(0, "#A4483F"); s.addColorStop(0.25, "#7C2D2D"); s.addColorStop(1, "#2A0A0E"); g.fillStyle = s; g.beginPath(); g.moveTo(-60, 1470); g.bezierCurveTo(240, 1400, 820, 1400, 1140, 1470); g.lineTo(1140, 1990); g.lineTo(-60, 1990); g.fill(); g.strokeStyle = "rgba(255,190,170,0.35)"; g.lineWidth = 7; g.beginPath(); g.moveTo(-60, 1472); g.bezierCurveTo(240, 1402, 820, 1402, 1140, 1472); g.stroke(); return fijar(c);
});
export function comedor(g, t, { luz = 1, foco = 540 } = {}) {
  g.drawImage(TELON(), -60, -60); g.save(); g.globalCompositeOperation = "screen"; const d = g.createLinearGradient(0, 120, 0, 1500); d.addColorStop(0, `rgba(255,206,140,${0.3 * luz})`); d.addColorStop(1, `rgba(255,170,110,${0.07 * luz})`); g.fillStyle = d; g.beginPath(); g.moveTo(foco - 70, -60); g.lineTo(foco + 70, -60); g.lineTo(foco + 560, 1520); g.lineTo(foco - 560, 1520); g.fill(); g.restore(); k.brillo(g, foco, 1120, 760, "255,190,130", 0.34 * luz);
}
const MANTEL = unaVez(() => { // la mesa redonda con su mantel a cuadros
  const c = lienzo(1160, 640), g = c.getContext("2d"); g.translate(580, 130); const cu = (x, y) => ((floor(x) + floor(y)) % 2 ? 0 : 1), falda = new Path2D("M-520 0C-520 60 -540 190 -556 330C-500 372 -452 318 -396 352C-330 392 -290 338 -226 366C-150 398 -96 350 -30 372C50 398 110 346 180 370C250 392 300 334 372 358C440 380 500 326 556 334C540 190 520 60 520 0Z");
  g.save(); g.clip(falda); for (let i = -14; i < 14; i++) for (let j = -1; j < 7; j++) { const a = (i / 13) * 1.5, x0 = 540 * sin(a), x1 = 540 * sin(((i + 1) / 13) * 1.5), q = (i + j) & 1; g.fillStyle = q ? "#F7EEDC" : j & 1 ? "#E2564C" : "#C93A36"; g.beginPath(); const y = (x, h) => 112 * Math.sqrt(max(0, 1 - (x / 560) ** 2)) + h * 62 - 20; g.moveTo(x0, y(x0, j)); g.lineTo(x1 + 1, y(x1, j)); g.lineTo(x1 * 1.03 + 1, y(x1, j + 1) + 1); g.lineTo(x0 * 1.03, y(x0, j + 1) + 1); g.fill(); }
  for (let i = -6; i <= 6; i++) { const x = 90 * i + 20, d = g.createLinearGradient(x - 44, 0, x + 44, 0); d.addColorStop(0, "rgba(40,6,10,0)"); d.addColorStop(0.5, "rgba(40,6,10,0.3)"); d.addColorStop(0.62, "rgba(255,255,255,0.16)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.fillRect(x - 44, 90 - abs(i) * 9, 88, 320); } const s = g.createLinearGradient(0, 100, 0, 400); s.addColorStop(0, "rgba(30,4,8,0.05)"); s.addColorStop(1, "rgba(30,4,8,0.6)"); g.fillStyle = s; g.fillRect(-580, 0, 1160, 420); g.restore();
  g.save(); g.beginPath(); g.ellipse(0, 0, 520, 112, 0, 0, TAU); g.clip(); for (let i = -9; i < 9; i++) for (let j = -5; j < 5; j++) { const q = (i + j) & 1; g.fillStyle = q ? "#FFF8EA" : j & 1 ? "#EE655A" : "#DB4740"; const X = (i_, j_) => i_ * 62 * (1 + j_ * 0.05), Y = (j_) => j_ * 26 * (1 + j_ * 0.03); g.beginPath(); g.moveTo(X(i, j), Y(j)); g.lineTo(X(i + 1, j) + 1, Y(j)); g.lineTo(X(i + 1, j + 1) + 1, Y(j + 1) + 1); g.lineTo(X(i, j + 1), Y(j + 1) + 1); g.fill(); } const q = g.createRadialGradient(-120, -50, 20, 0, 0, 540); q.addColorStop(0, "rgba(255,240,200,0.5)"); q.addColorStop(0.5, "rgba(255,220,180,0.05)"); q.addColorStop(1, "rgba(60,8,12,0.5)"); g.fillStyle = q; g.fillRect(-540, -130, 1080, 260); g.restore();
  g.strokeStyle = "rgba(255,246,225,0.9)"; g.lineWidth = 5; g.beginPath(); g.ellipse(0, 0, 518, 111, 0, 0.1, PI - 0.1); g.stroke(); return fijar(c);
});
export const MESA = 1352; // la altura de la mesa (su centro)
export function platoVacio(g, x = 540, y = MESA - 2, e = 1, al = 1) { g.save(); g.globalAlpha *= al; g.translate(x, y); g.scale(e, e); g.fillStyle = "rgba(60,10,12,0.4)"; g.beginPath(); g.ellipse(10, 16, 226, 52, 0, 0, TAU); g.fill(); const d = g.createLinearGradient(-200, -50, 200, 50); d.addColorStop(0, "#FFFFFF"); d.addColorStop(0.6, "#EDF1EF"); d.addColorStop(1, "#A9B7B7"); g.fillStyle = "#93A3A4"; g.beginPath(); g.ellipse(0, 9, 216, 48, 0, 0, TAU); g.fill(); g.fillStyle = d; g.beginPath(); g.ellipse(0, 0, 216, 48, 0, 0, TAU); g.fill(); g.strokeStyle = "rgba(190,235,70,0.95)"; g.lineWidth = 5; g.beginPath(); g.ellipse(0, 0, 192, 41, 0, 0, TAU); g.stroke(); const i = g.createLinearGradient(-130, -30, 130, 30); i.addColorStop(0, "#B9C6C5"); i.addColorStop(0.5, "#EEF3F1"); i.addColorStop(1, "#FFFFFF"); g.fillStyle = i; g.beginPath(); g.ellipse(0, 3, 142, 29, 0, 0, TAU); g.fill(); g.restore(); }
export function mesa(g, { x = 540, y = MESA, e = 1 } = {}) { sombraSuelo(g, x, y + 330 * e, 560 * e, 80 * e, 0.6); g.save(); g.translate(x, y); g.scale(e, e); g.drawImage(MANTEL(), -580, -130); g.restore(); }
// el reloj de pulsera (para enManoI / enManoD del Hambre: origen en la palma, el brazo viene de -x); u: qué hora marca
export function reloj(g, u = 0) { g.save(); g.translate(-40, 0); g.fillStyle = "#3B1D10"; k.redondo(g, -13, -19, 26, 38, 6); g.fill(); g.fillStyle = "#8A96A0"; g.beginPath(); g.arc(0, 0, 25, 0, TAU); g.fill(); g.fillStyle = "#F4F8FA"; g.beginPath(); g.arc(-1, -1, 21, 0, TAU); g.fill(); g.fillStyle = "#FFFFFF"; g.beginPath(); g.arc(-2, -2, 17, 0, TAU); g.fill(); g.strokeStyle = "#1A222A"; g.lineCap = "round"; g.lineWidth = 3.6; for (const [a, l] of [[u * TAU, 13], [u * TAU / 12 - 1.2, 8.5]]) { g.beginPath(); g.moveTo(0, 0); g.lineTo(sin(a) * l, -cos(a) * l); g.stroke(); } g.strokeStyle = "rgba(210,255,120,0.9)"; g.lineWidth = 2.4; g.beginPath(); g.arc(0, 0, 24, -0.7, 0.9); g.stroke(); g.restore(); }
// los lentes
export function gafas(g, al = 1) {
  const y = -222 - 190 * (1 - al), r = 47, C = 55; g.save(); g.globalAlpha *= min(1, al * 4); g.translate(0, y); g.rotate(0.12 * (1 - al)); g.lineCap = "round"; for (const [w, c] of [[13, "#10231B"], [8, "#C8FF3E"]]) { g.strokeStyle = c; g.lineWidth = w; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * (C + r), -6); g.lineTo(s * (C + r + 30), -20); g.stroke(); } g.beginPath(); g.moveTo(-13, -20); g.quadraticCurveTo(0, -33, 13, -20); g.stroke(); }
  for (const s of [-1, 1]) { const d = g.createLinearGradient(s * C - r, -r, s * C + r, r); d.addColorStop(0, "rgba(214,244,255,0.46)"); d.addColorStop(0.4, "rgba(180,228,255,0.1)"); d.addColorStop(1, "rgba(120,196,255,0.3)"); g.fillStyle = d; g.beginPath(); g.arc(s * C, 0, r, 0, TAU); g.fill(); g.strokeStyle = "#10231B"; g.lineWidth = 14; g.stroke(); g.strokeStyle = "#C8FF3E"; g.lineWidth = 8.5; g.stroke(); g.save(); g.beginPath(); g.arc(s * C, 0, r - 5, 0, TAU); g.clip(); g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 8; for (const q of [-20, -4]) { g.beginPath(); g.moveTo(s * C - 46 + q, 14); g.lineTo(s * C - 8 + q, -46); g.stroke(); } g.restore(); } g.restore();
}
// la espuma en la cabeza
export function copete(g, t, al = 1) { for (const [i, [x, y, r]] of [[-58, -322, 30], [-16, -346, 40], [34, -338, 34], [70, -312, 24], [0, -376, 24]].entries()) espuma(g, x, y + 4 * sin(t * 5 + i), r, t, i, al); }

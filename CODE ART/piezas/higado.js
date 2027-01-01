// El hígado (pieza): cobrizo y glotón, con su cara y sus brazos; se va dorando con la grasa que fabrica. Y su fábrica, con la banda transportadora.
//   import { banda, brazoHigado, fabricaFondo, gota, higado } from "#piezas/higado.js";
//   fabricaFondo(g, t); higado(g, { x: 520, y: 1122, e: 1.1, t, cara: "contento", mira: [0, 0] }); banda(g, 300 * t);
// (x, y): su centro; e = 1: 680 px de ancho · cara y mira: como en bichos.js · oro: 0 cobrizo a 1 dorado · man: 0 a 1, las gotas de grasa que le van
// saliendo · ap: cuánto se aplasta (0,03 con cada golpe) · ang: inclinado
//   brazoHigado(g, hombro, mano, lado, { puno: 1, oro: 0, L: 330, r: 52, cosa: (g, ang) => {…} });
// hombro y mano: [x, y] en la pantalla. Con e = 1,1, sus hombros están en [x - 286, y + 62] y [x + 292, y - 6] · lado: -1 el de la izquierda, 1 el de la
// derecha · puno: 1 cerrado, 0 abierto · L: el largo; r: la mano · cosa: lo que lleva, dibujado en el origen
//   fabricaFondo(g, t, oro);                el fondo entero, con sus tubos y su vapor
//   banda(g, s, y);                         de lado a lado; s: los px que ha corrido; y: su cara de arriba (1352). Lo que lleva va encima, en y
//   gota(g, x, y, r, { ap, al, ang });      una gota dorada ya pintada, para cientos (una sola y grande: gotaGrasa, de celulas.js)
import { Path2D } from "@napi-rs/canvas";
import * as k from "#kit";
import { _ as miembro, cara as rostro } from "#piezas/bichos.js";
import { gotaGrasa } from "#piezas/celulas.js";
import { fondoDentro, tubo, volumen } from "#piezas/pintura.js";

const { mez } = k, { PI, abs, atan2, cos, max, min, sin } = Math, TAU = PI * 2, lim = (v, a = 0, b = 1) => max(a, min(b, v));

const uno = (f) => { let c; return () => (c ??= k.fijar(f())); };

// ---------------------------------------------------------------- el hígado
const FORMA = new Path2D("M-306 44C-352 -118 -276 -262 -124 -272C-22 -279 42 -238 132 -228C244 -214 322 -176 328 -98C332 -32 264 22 192 60C122 98 98 152 60 198C10 250 -120 264 -202 224C-272 188 -288 112 -306 44Z");
const COBRE = ["#F4A274", "#BC5434", "#50180F"], ORO = ["#FFF0B0", "#FFC02E", "#A85A08"];
const cuerpo = (pal, oro) => uno(() => { const c = k.lienzo(920, 780), g = c.getContext("2d"); g.translate(460, 410); g.scale(1.3, 1.3);
  const ve = new Path2D("M96 70C128 62 158 84 160 122C162 166 140 206 108 204C78 202 70 168 78 134C82 112 80 78 96 70Z"); volumen(g, ve, ["#E4F58C", "#86AE2C", "#33500E"], { caja: [70, 62, 162, 206], hondo: 26, brillo: 0.9 });
  volumen(g, FORMA, pal, { caja: [-345, -279, 332, 262], hondo: 96, brillo: 0.9, dentro: (g) => { const r = k.azar(5); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${oro ? "255,246,190" : "255,190,140"},${0.05 + 0.09 * r()})`; g.beginPath(); g.ellipse(-330 + 660 * r(), -270 + 530 * r(), 5 + 13 * r(), 4 + 9 * r(), r() * 3, 0, TAU); g.fill(); } g.lineCap = "round"; for (const [w, a, o] of [[22, 0.28, 0], [8, 0.3, -7]]) { g.strokeStyle = o ? `rgba(255,214,170,${a})` : `rgba(70,16,8,${a})`; g.lineWidth = w; g.beginPath(); g.moveTo(140 + o, -236); g.bezierCurveTo(118 + o, -150, 150 + o, -60, 176 + o, 60); g.stroke(); } } });
  g.globalCompositeOperation = "screen"; g.fillStyle = "rgba(255,255,255,0.6)"; g.beginPath(); g.ellipse(-222, -176, 20, 58, 0.7, 0, TAU); g.fill(); g.beginPath(); g.ellipse(-268, -98, 10, 20, 0.35, 0, TAU); g.fill(); return c; });
const COB = cuerpo(COBRE, false), DOR = cuerpo(ORO, true);
const GOTA = uno(() => { const c = k.lienzo(240, 240), g = c.getContext("2d"); gotaGrasa(g, { x: 120, y: 132, r: 70, t: 0.4, punta: 0.35, meneo: 0.2, halo: 0.35 }); return c; });
export const gota = (g, x, y, r, { ap = 0, al = 1, ang = 0 } = {}) => { const q = r * 1.72; g.save(); g.globalAlpha *= al; g.translate(x, y); g.rotate(ang); g.scale(1 + ap * 0.7, 1 - ap); g.drawImage(GOTA(), -q, -q * 1.1, 2 * q, 2 * q); g.restore(); };
const MANCHAS = Array.from({ length: 24 }, (_, i) => { const r = k.azar(i * 7 + 1), a = i * 2.4, d = 0.34 + 0.56 * r(); return [-20 + 285 * d * cos(a), -18 + 205 * d * sin(a), 13 + 17 * r()]; }).filter(([x, y]) => !(abs(x + 50) < 150 && y > -150 && y < 82));
export function higado(g, { x = 540, y = 1100, e = 1, t = 0, oro = 0, cara = "contento", mira = [0, 0], ap = 0, man = 0, ang = 0 }) { // el cuerpo con su cara; oro: 0 a 1
  g.save(); g.translate(x, y + 250 * e); g.rotate(ang); g.scale(e * (1 + ap * 0.6), e * (1 - ap)); g.translate(0, -250); k.brillo(g, -20, -20, 480, oro > 0.05 ? "255,190,60" : "255,140,90", 0.22 + 0.4 * oro); const q = (c, a) => { g.save(); g.globalAlpha *= a; g.drawImage(c, -460 / 1.3, -410 / 1.3, 920 / 1.3, 780 / 1.3); g.restore(); }; q(COB(), 1); if (oro > 0) q(DOR(), min(1, oro));
  for (const [i, [a, b, r]] of MANCHAS.entries()) { const s = lim(man * (MANCHAS.length + 3) - i, 0, 1); if (s > 0) gota(g, a, b, r * s * (1 + 0.5 * sin(s * PI)), { al: 0.95 }); }
  rostro(g, { x: -50, y: -58, e: 2.1, cara, mira, t, semilla: 3, pal: oro > 0.5 ? ["#FFE9A8", "#E89A1C", "#7A3E06"] : COBRE }); g.restore(); }
const hex = (a, b, u) => "#" + [1, 3, 5].map((i) => Math.round(mez(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), u)).toString(16).padStart(2, "0")).join("");
export const brazoHigado = (g, a, b, lado, { puno = 1, oro = 0, L = 400, r = 46, cosa, dobla = 1 } = {}) => { const P = oro > 0.02 ? COBRE.map((c, i) => hex(c, ORO[i], min(1, oro))) : COBRE, q = miembro.codo(a, b, L, -lado * dobla), an = atan2(b[1] - q[1], b[0] - q[0]); miembro.manguera(g, a, q, b, 56, 44, P); if (cosa) { g.save(); g.translate(...b); cosa(g, an); g.restore(); } miembro.mano(g, b[0], b[1], r, an, puno, lado, P); };

// ---------------------------------------------------------------- la fábrica
const TUBOS = uno(() => { const c = k.lienzo(1240, 1600), g = c.getContext("2d"); g.translate(80, 0); const P = ["#8A3A26", "#4E1A12", "#1C0806"]; for (const [pts, r] of [[[[-60, 620], [150, 620], [210, 690], [210, 1500]], 44], [[[1140, 560], [960, 560], [890, 640], [890, 1500]], 52], [[[-60, 900], [60, 900], [96, 950], [96, 1500]], 32], [[[1140, 860], [1030, 860], [990, 910], [990, 1500]], 34]]) { tubo(g, pts, pts.map(() => r), P); for (const [x, y] of pts.slice(1, 3)) { g.fillStyle = "rgba(255,170,110,0.28)"; g.beginPath(); g.arc(x, y, r * 1.18, 0, TAU); g.fill(); g.fillStyle = "rgba(40,10,6,0.55)"; g.beginPath(); g.arc(x, y, r * 0.86, 0, TAU); g.fill(); } } return c; });
export function fabricaFondo(g, t, oro = 0) { fondoDentro(g, t, { color: "higado", foco: [540, 1000], fuerza: 1 }); g.save(); g.globalAlpha = 0.85; g.drawImage(TUBOS(), -80, 0); g.restore(); k.brillo(g, 540, 1040, 760, oro > 0.02 ? "255,190,70" : "255,150,90", 0.26 + 0.34 * oro); g.save(); g.globalCompositeOperation = "screen"; const r = k.azar(3); for (let i = 0; i < 10; i++) { const w = (t * (0.3 + 0.3 * r()) + r()) % 1; k.brillo(g, (i % 2 ? 210 : 890) + 90 * (r() - 0.5) + 30 * sin(w * 5 + i), 640 - 260 * w, 40 + 110 * w, "255,210,170", 0.13 * sin(w * PI)); } g.restore(); }
const PLACA = uno(() => { const c = k.lienzo(1240, 240), g = c.getContext("2d"), d = g.createLinearGradient(0, 30, 0, 210); d.addColorStop(0, "#7E8C96"); d.addColorStop(0.14, "#46535C"); d.addColorStop(0.8, "#1E272C"); d.addColorStop(1, "#0C1114"); g.fillStyle = d; g.fillRect(0, 30, 1240, 180); g.fillStyle = "#C8FF3E"; g.fillRect(0, 60, 1240, 7); g.fillStyle = "rgba(0,0,0,0.5)"; g.fillRect(0, 67, 1240, 6); return c; });
export function banda(g, s = 0, BY = 1352) {
  const d = g.createLinearGradient(0, BY - 40, 0, BY + 42); d.addColorStop(0, "#141B1F"); d.addColorStop(0.5, "#3A464D"); d.addColorStop(1, "#222B30"); g.fillStyle = d; g.fillRect(-120, BY - 40, 1320, 84); g.lineWidth = 7; for (let i = -2; i < 18; i++) { const x = ((s % 75) + 75) % 75 + i * 75; g.strokeStyle = "rgba(8,12,14,0.85)"; g.beginPath(); g.moveTo(x + 24, BY - 40); g.lineTo(x - 10, BY + 44); g.stroke(); g.strokeStyle = "rgba(190,214,224,0.16)"; g.beginPath(); g.moveTo(x + 31, BY - 40); g.lineTo(x - 3, BY + 44); g.stroke(); }
  g.drawImage(PLACA(), -80, BY + 10); for (let i = 0; i < 8; i++) { const x = 30 + i * 146, y = BY + 150; g.save(); g.translate(x, y); g.rotate(s / 42); g.fillStyle = "#0A0F12"; g.beginPath(); g.arc(0, 0, 46, 0, TAU); g.fill(); const o = g.createRadialGradient(-12, -14, 4, 0, 0, 42); o.addColorStop(0, "#DCE6EC"); o.addColorStop(0.5, "#8797A2"); o.addColorStop(1, "#37434B"); g.fillStyle = o; g.beginPath(); g.arc(0, 0, 38, 0, TAU); g.fill(); g.fillStyle = "#1C252A"; for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(22 * cos(j * PI / 2), 22 * sin(j * PI / 2), 6.5, 0, TAU); g.fill(); } g.fillStyle = "#C8FF3E"; g.beginPath(); g.arc(0, 0, 8, 0, TAU); g.fill(); g.restore(); } }

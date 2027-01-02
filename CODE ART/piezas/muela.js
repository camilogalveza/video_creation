// La boca por dentro (pieza): una muela enorme, su encía, la lengua y el paladar de fondo; y la olla donde las bacterias cocinan el ácido.
//   import { encia, interiorBoca, MARFIL, muela, olla } from "#piezas/muela.js";
//   interiorBoca(g); muela(g, { x: 540, y: 1330 }); olla(g, 545, 978, 1.02, t, 1, { hierve: 0.3 }); encia(g, 1600);
// En ese orden; detrás de la muela van las vecinas y las bacterias que se asoman por el filo (bicho(g, "bacteria", …), de bichos.js, en y = 900 a 940).
//   interiorBoca(g);                         el fondo entero: el paladar y la lengua
//   muela(g, { x, y, e: 1, voltea: false, sombra: 0 });   (x, y): su centro; e = 1: 800 px de ancho; su filo, 350 px más arriba · sombra: 0,4 en las vecinas,
//                                            en x = 540 ± 800 · la cara, encima: cara(g, { x: 540, y: 1322, e: 2.05, pal: MARFIL, … }), de bichos.js
//   encia(g, y);                             la encía que la abraza, a todo lo ancho
//   olla(g, x, y, e, t, i, { col: 0, hierve: 0, sal: 0 });   (x, y): el pie; 250 px de ancho · col: de 0, azúcar rosada, a 1, ácido violeta · hierve: 0 a 1 ·
//                                            sal: 0 a 1, se derrama · i: una distinta para cada olla
import { Path2D } from "@napi-rs/canvas";
import * as k from "#kit";
import { PAL, volumen } from "#piezas/pintura.js";
import { espumaAcida } from "#piezas/refresco.js";

const { lienzo, fijar } = k, { PI, min, sin } = Math, TAU = PI * 2, unaVez = (f) => { let c; return () => (c ||= f()); };
export const MARFIL = ["#FFE0D8", "#E9A9A4", "#8A4048"]; // los colores de la cara de la muela

const CORONA = new Path2D("M-384 -196C-404 -292 -330 -352 -236 -334C-176 -322 -150 -290 -104 -292C-58 -294 -30 -346 42 -350C112 -354 142 -304 186 -302C232 -300 262 -338 318 -320C392 -296 404 -236 388 -160C372 -60 350 60 330 190C316 290 300 360 250 400L-250 400C-300 360 -318 290 -332 190C-350 60 -368 -80 -384 -196Z");
const MUELA = unaVez(() => { const c = lienzo(960, 900), g = c.getContext("2d"); g.translate(480, 420);
  volumen(g, CORONA, ["#FFFFFF", "#F1F5F2", "#8FA6AC"], { caja: [-400, -354, 400, 400], hondo: 120, brillo: 0.9, dentro: (g) => { for (const [x, y, rx, ry, a] of [[-160, -250, 130, 60, 0.12], [120, -262, 120, 54, 0.12]]) k.brillo(g, x, y, rx * 1.6, "150,120,90", a); const s = g.createLinearGradient(0, 120, 0, 400); s.addColorStop(0, "rgba(255,190,180,0)"); s.addColorStop(1, "rgba(232,120,120,0.55)"); g.fillStyle = s; g.fillRect(-420, 100, 840, 320); } });
  g.save(); g.clip(CORONA); g.lineCap = "round"; for (const [p, w] of [[[-118, -286, -96, -236, -124, -196], 10], [[176, -298, 190, -250, 166, -206], 9]]) { g.strokeStyle = "rgba(120,140,148,0.5)"; g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo(...p.slice(2)); g.stroke(); } g.fillStyle = "rgba(255,255,255,0.95)"; g.beginPath(); g.ellipse(-292, -190, 24, 88, 0.16, 0, TAU); g.fill(); g.beginPath(); g.ellipse(-282, -56, 15, 26, 0.1, 0, TAU); g.fill(); g.restore(); return fijar(c); });
const FONDO = unaVez(() => { const c = lienzo(1200, 2040), g = c.getContext("2d"); g.translate(60, 60); const d = g.createRadialGradient(560, 900, 60, 560, 960, 1150); d.addColorStop(0, "#D8666A"); d.addColorStop(0.4, "#8E2C38"); d.addColorStop(0.75, "#4A101C"); d.addColorStop(1, "#1C0509"); g.fillStyle = d; g.fillRect(-60, -60, 1200, 2040);
  for (let i = 0; i < 7; i++) { g.strokeStyle = `rgba(255,170,160,${0.16 - 0.015 * i})`; g.lineWidth = 16; g.beginPath(); g.ellipse(540, 980, 330 + i * 92, 520 + i * 80, 0, PI * 1.12, PI * 1.88); g.stroke(); g.strokeStyle = `rgba(40,4,12,${0.3 - 0.03 * i})`; g.beginPath(); g.ellipse(540, 1000, 330 + i * 92, 520 + i * 80, 0, PI * 1.12, PI * 1.88); g.stroke(); }
  const le = new Path2D("M-120 1500C-60 1060 160 900 400 930C470 940 520 968 560 968C600 968 660 940 730 930C960 900 1150 1080 1200 1500L1200 2000L-120 2000Z"); volumen(g, le, ["#FFA39A", "#DB5F63", "#701826"], { caja: [-120, 900, 1200, 2000], hondo: 130, contraluz: "255,180,150", brillo: 0.6 }); g.save(); g.clip(le); const r = k.azar(8); for (let i = 0; i < 260; i++) { const x = -60 + 1220 * r(), y = 940 + 560 * r(); g.fillStyle = `rgba(255,214,200,${0.1 + 0.16 * r()})`; g.beginPath(); g.arc(x, y, 3 + 6 * r(), 0, TAU); g.fill(); } g.restore(); return fijar(c); });
const ENCIA = unaVez(() => { const c = lienzo(1300, 620), g = c.getContext("2d"); g.translate(110, 60); const p = new Path2D("M-120 120C-60 40 10 20 60 60C120 110 130 -10 180 -20C300 60 420 84 540 84C660 84 780 60 900 -20C950 -10 960 110 1020 60C1070 20 1140 40 1200 120L1200 560L-120 560Z"); volumen(g, p, ["#FFB4A8", "#E8787A", "#7E2030"], { caja: [-120, -20, 1200, 560], hondo: 90, brillo: 0.5, contraluz: "255,190,170" }); return fijar(c); });
export function interiorBoca(g) { g.drawImage(FONDO(), -60, -60); }
export function muela(g, { x = 540, y = 1330, e = 1, voltea = false, sombra = 0 } = {}) { if (e === 1 && !voltea && !sombra) return void g.drawImage(MUELA(), x - 480, y - 420); g.save(); g.translate(x, y); g.scale(voltea ? -e : e, e); g.drawImage(MUELA(), -480, -420); if (sombra > 0) { g.fillStyle = `rgba(50,8,16,${sombra})`; g.fill(CORONA); } g.restore(); }
export function encia(g, y = 1600) { g.drawImage(ENCIA(), -110, y - 60); }
export function olla(g, x, y, e = 1, t = 0, i = 0, { col = 0, hierve: h = 0, sal = 0 } = {}) {
  g.save(); g.translate(x, y); g.scale(e, e); k.brillo(g, 0, 6, 130, "255,150,60", 0.4 + 0.3 * h); g.fillStyle = "#141B18"; for (const q of [-52, 0, 52]) { g.beginPath(); g.moveTo(q - 11, -24); g.lineTo(q + 11, -24); g.lineTo(q + 7, 14); g.lineTo(q - 7, 14); g.fill(); }
  const p = new Path2D("M-96 -132C-112 -70 -96 -22 -56 -12L56 -12C96 -22 112 -70 96 -132Z"); volumen(g, p, PAL.goma, { caja: [-108, -132, 108, -12], hondo: 30, brillo: 0.9 }); const C = [k.mezRgb("255,190,214", "170,96,255", col), k.mezRgb("226,120,160", "92,36,178", col)];
  for (const q of [-1, 1]) { g.strokeStyle = "#1B2420"; g.lineWidth = 11; g.beginPath(); g.arc(q * 104, -98, 20, q > 0 ? -1.5 : 1.6, q > 0 ? 1.6 : 4.7); g.stroke(); } g.fillStyle = "#0E1512"; g.beginPath(); g.ellipse(0, -132, 104, 24, 0, 0, TAU); g.fill(); g.strokeStyle = "#8FA39A"; g.lineWidth = 7; g.beginPath(); g.ellipse(0, -132, 102, 23, 0, 0, TAU); g.stroke();
  const d = g.createLinearGradient(-80, 0, 80, 0); d.addColorStop(0, `rgb(${C[0]})`); d.addColorStop(1, `rgb(${C[1]})`); g.fillStyle = d; g.beginPath(); g.ellipse(0, -130, 92, 17, 0, 0, TAU); g.fill(); k.brillo(g, 0, -150, 150, C[0], 0.25 + 0.5 * h);
  const q = k.azar(i * 9 + 2); for (let j = 0; j < 9; j++) { const w = (t * (1.1 + 0.9 * q()) * (0.6 + h) + q()) % 1, bx = (q() * 2 - 1) * 74, r = (7 + 17 * q()) * (0.4 + 0.9 * h) * sin(min(1, w * 1.25) * PI * 0.5) * (w > 0.86 ? 0 : 1), by = -134 - 40 * w * h - r * 0.4; if (r < 1) continue; const o = g.createRadialGradient(bx - r * 0.3, by - r * 0.35, r * 0.1, bx, by, r); o.addColorStop(0, "#FFFFFF"); o.addColorStop(0.35, `rgba(${C[0]},0.95)`); o.addColorStop(1, `rgba(${C[1]},0.95)`); g.fillStyle = o; g.beginPath(); g.arc(bx, by, r, 0, TAU); g.fill(); }
  if (sal > 0) for (let j = 0; j < 9; j++) { const a = (j / 8) * 2 - 1; espumaAcida(g, a * 92, -138 - 46 * sal * (1 - a * a) + 8 * sin(t * 9 + j), (30 + 24 * (1 - a * a)) * sal, t, j); } g.restore();
}

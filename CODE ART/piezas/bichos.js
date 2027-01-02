// «Los de adentro» (pieza): los bichitos que viven dentro del cuerpo en los videos de Código Fit (marca/codigo-fit/estilo.md).
// Tipos: "fibra" (coral, el músculo), "obrero" (turquesa, construye), "acido" (violeta, con sombrero), "hambre" (naranja y
// peludo, con servilleta), "bacteria" (con gorro de chef), "cerebro". Miden unos 300 px de alto con e = 1.
//   import { bicho, sello, POSES, parpadeo, ladrillo, maleta, tenedor, megafono, libreta, palita } from "#piezas/bichos.js";
//   bicho(g, "fibra", { x, y, e: 1.4, t, semilla: 2, cara: "esfuerzo", ...POSES.jala(u) });
// (x, y) es el suelo, entre los pies. cara: un nombre de CARAS, o ["normal", "sorpresa", u] para pasar de una a otra, o un
// objeto con lo que cambie. mira: [-1…1, -1…1]. manoI, manoD, pieI, pieD: [x, y] desde el suelo entre los pies (I es la de la
// izquierda de la pantalla), sin escalar; punoI, punoD: 1 cerrada. inclina (radianes), aplasta (-0,3 estirado a 0,3
// aplastado), sube (px: salto), voltea (true: mira al otro lado), luz (0 a 1: la señal lima que lo enciende), largo (de los
// brazos). Solo en sello: apaga (0 a 1: más oscuro, para los de atrás). detras(g), delante(g): cosas que lleva, en sus medidas; enManoI(g), enManoD(g): en la mano
// (origen en la palma, girado con el brazo). Los brazos que van hacia fuera pasan por detrás del cuerpo y los demás por delante;
// atrasI, atrasD (true o false) mandan sobre eso. solo: "manos" pinta solo las manos (pinta el bicho, luego la cuerda que agarra y
// luego las manos encima). Parpadean solos si se les da t; para que parpadeen en un momento exacto, cara: { de: "contento", cierra: parpadeo(t, 3.2, 7.5) }.
// sello(tipo, op, alto): el bicho ya pintado en un lienzo, guardado, para multitudes: { c, w, h, ox, oy } (ox, oy: dónde pisa).
import { Path2D } from "@napi-rs/canvas";
import * as k from "#kit";
import { PAL, rgb, volumen } from "#piezas/pintura.js";

const NARANJA = ["#FFCB94", "#FF8D2E", "#8A3406"], VERDE = ["#D8FFE6", "#5CC59B", "#12543F"];
const TIPOS = {
  fibra:    { pal: PAL.musculo, ojos: [0, -268, 1.0], hombro: [84, -222], cadera: [34, -62], brazo: [31, 24, 150], pierna: [27, 22], mano: 25 },
  obrero:   { pal: PAL.proteina, ojos: [0, -178, 0.92], hombro: [74, -150], cadera: [32, -58], brazo: [22, 19, 128], pierna: [24, 21], mano: 23 },
  acido:    { pal: PAL.acido, ojos: [0, -172, 1.0], hombro: [82, -124], cadera: [32, -50], brazo: [18, 15, 138], pierna: [18, 15], mano: 21 },
  hambre:   { pal: NARANJA, ojos: [0, -222, 1.14], hombro: [116, -160], cadera: [46, -56], brazo: [24, 20, 142], pierna: [28, 25], mano: 25 },
  bacteria: { pal: VERDE, ojos: [0, -176, 0.9], hombro: [60, -126], cadera: [26, -50], brazo: [14, 12, 112], pierna: [14, 12], mano: 18 },
  cerebro:  { pal: PAL.cerebro, ojos: [0, -150, 1.02], hombro: [122, -130], cadera: [44, -62], brazo: [18, 15, 150], pierna: [19, 16], mano: 22 },
};

// ---------------------------------------------------------------- caras
// abre (ojos 0 a 1,25), parpado (0 a 1: a media asta), cejas (-1 preocupadas, 1 furiosas), alza (cejas arriba), sonrisa (-1 a
// 1), boca (0 a 1: abierta), dientes (0 a 1: apretados), ancho (de la boca), rubor
const N = { abre: 1, parpado: 0, cejas: 0, alza: 0, sonrisa: 0.5, boca: 0, dientes: 0, ancho: 1, rubor: 0.5, lengua: 0.6 };
export const CARAS = {
  normal: N, contento: { ...N, sonrisa: 1, boca: 0.55, ancho: 1.1, alza: 0.35, rubor: 0.9 }, esfuerzo: { ...N, abre: 0.62, cejas: 0.9, sonrisa: -0.2, dientes: 1, boca: 0.42, ancho: 1.15, rubor: 1 },
  sorpresa: { ...N, abre: 1.22, alza: 1, sonrisa: -0.1, boca: 0.75, ancho: 0.55, rubor: 0.3 }, duda: { ...N, parpado: 0.18, cejas: -0.35, alza: 0.5, sonrisa: -0.35, ancho: 0.7 },
  aburrido: { ...N, parpado: 0.56, cejas: -0.1, sonrisa: -0.3, ancho: 0.75, rubor: 0.2 }, sospecha: { ...N, parpado: 0.48, cejas: 0.35, sonrisa: 0.35, ancho: 0.7, rubor: 0 },
  grito: { ...N, abre: 0.9, cejas: 0.5, alza: 0.4, sonrisa: 0.2, boca: 1, ancho: 1.1, lengua: 1, rubor: 0.9 }, bostezo: { ...N, abre: 0.12, cejas: -0.5, alza: 0.7, sonrisa: 0, boca: 0.95, ancho: 0.62, lengua: 1 },
  dormido: { ...N, abre: 0, sonrisa: 0.25, ancho: 0.5 }, ay: { ...N, abre: 1.1, cejas: -1, alza: 0.6, sonrisa: -0.7, dientes: 1, boca: 0.3, ancho: 1, rubor: 0.2 }, triste: { ...N, parpado: 0.25, cejas: -0.9, sonrisa: -0.7, ancho: 0.7 },
  orgullo: { ...N, abre: 0.0, sonrisa: 1, ancho: 1.1, alza: 0.4, rubor: 1 },
};
const unaCara = (c) => { if (!c) return N; if (typeof c === "string") return CARAS[c] || N; if (Array.isArray(c)) { const a = unaCara(c[0]), b = unaCara(c[1]), u = Math.max(0, Math.min(1, c[2])), r = {}; for (const q in N) r[q] = k.mez(a[q], b[q], u); return r; } return { ...unaCara(c.de), ...c }; };

function ojo(g, x, y, r, lado, c, mira, pal) {
  const ab = Math.max(0, c.abre), rx = r * (0.9 + 0.1 * Math.min(1.2, ab)), ry = r * 1.16 * Math.min(1.22, 0.06 + 0.94 * ab), osc = k.mezColor(pal[2], "#08060A", 0.45);
  g.save(); g.translate(x, y);
  if (ab < 0.1) { g.strokeStyle = osc; g.lineWidth = r * 0.17; g.lineCap = "round"; g.beginPath(); const arr = c.sonrisa > 0.6 ? 1 : -1; g.arc(0, arr * r * 0.35, r * 0.82, arr > 0 ? Math.PI * 1.17 : Math.PI * 0.17, arr > 0 ? Math.PI * 1.83 : Math.PI * 0.83); g.stroke(); g.restore(); return; }
  g.fillStyle = osc; g.globalAlpha *= 0.45; g.beginPath(); g.ellipse(r * 0.03, r * 0.07, rx * 1.09, ry * 1.07, 0, 0, 6.28); g.fill(); g.globalAlpha /= 0.45;
  const e = new Path2D(); e.ellipse(0, 0, rx, ry, 0, 0, 6.2); e.closePath();
  const b = g.createRadialGradient(-rx * 0.3, -ry * 0.35, 0, 0, 0, Math.max(rx, ry) * 1.15); b.addColorStop(0, "#FFFFFF"); b.addColorStop(0.62, "#F3F4F0"); b.addColorStop(1, "#AFB6B8"); g.fillStyle = b; g.fill(e);
  g.save(); g.clip(e);
  const px = mira[0] * rx * 0.42 - lado * rx * 0.1, py = mira[1] * ry * 0.4, pr = r * 0.6;
  g.fillStyle = k.mezColor(pal[1], pal[2], 0.72); g.beginPath(); g.arc(px, py, pr, 0, 6.28); g.fill();
  g.fillStyle = "#0B0A0E"; g.beginPath(); g.arc(px, py, pr * 0.84, 0, 6.28); g.fill();
  g.globalCompositeOperation = "screen"; const lu = g.createRadialGradient(px + pr * 0.25, py + pr * 0.5, 0, px + pr * 0.25, py + pr * 0.5, pr * 0.8); lu.addColorStop(0, `rgba(${rgb(pal, 1)},0.6)`); lu.addColorStop(1, `rgba(${rgb(pal, 1)},0)`); g.fillStyle = lu; g.beginPath(); g.arc(px, py, pr * 0.84, 0, 6.28); g.fill(); g.globalCompositeOperation = "source-over";
  g.fillStyle = "#FFFFFF"; g.beginPath(); g.arc(px - pr * 0.32, py - pr * 0.36, pr * 0.29, 0, 6.28); g.fill(); g.globalAlpha *= 0.85; g.beginPath(); g.arc(px + pr * 0.34, py + pr * 0.3, pr * 0.12, 0, 6.28); g.fill(); g.globalAlpha /= 0.85;
  // párpado de arriba y su sombra
  const baja = -ry * 1.25 + c.parpado * ry * 1.5 + Math.max(0, c.cejas) * ry * 0.42, gi = lado * (c.cejas * -0.34);
  g.save(); g.rotate(gi); g.fillStyle = `rgba(${rgb(pal, 2)},0.35)`; g.fillRect(-rx * 2, -ry * 4, rx * 4, ry * 4 + baja + r * 0.16); const pa = g.createLinearGradient(0, baja - r, 0, baja); pa.addColorStop(0, pal[1]); pa.addColorStop(1, k.mezColor(pal[1], pal[0], 0.3)); g.fillStyle = pa; g.fillRect(-rx * 2, -ry * 4, rx * 4, ry * 4 + baja); g.fillStyle = osc; g.fillRect(-rx * 2, baja - r * 0.05, rx * 4, r * 0.1); g.restore();
  g.restore(); g.restore();
}
function ceja(g, x, y, r, lado, c, pal) {
  g.save(); g.translate(x + lado * r * 0.06, y - r * (1.46 + 0.5 * c.alza - 0.34 * Math.max(0, c.cejas))); g.rotate(-lado * (c.cejas * 0.5 - 0.06 - 0.06 * c.alza)); g.scale(lado, 1);
  const p = new Path2D(); p.moveTo(-r * 0.6, -r * 0.02); p.quadraticCurveTo(r * 0.02, -r * 0.42, r * 0.72, r * 0.1); p.quadraticCurveTo(r * 0.06, -r * 0.1, -r * 0.56, r * 0.18); p.closePath();
  g.fillStyle = k.mezColor(pal[2], "#0A0608", 0.35); g.strokeStyle = g.fillStyle; g.lineWidth = r * 0.1; g.lineJoin = "round"; g.fill(p); g.stroke(p); g.restore();
}
function boca(g, x, y, r, c, pal) {
  const w = r * 0.92 * c.ancho, osc = k.mezColor(pal[2], "#12050A", 0.55), cur = c.sonrisa * r * 0.42, h = c.boca * r * 1.35;
  g.save(); g.translate(x, y); g.lineCap = "round"; g.lineJoin = "round";
  if (c.boca < 0.06 && c.dientes < 0.2) { g.strokeStyle = osc; g.lineWidth = r * 0.16; g.beginPath(); g.moveTo(-w, -cur * 0.5); g.quadraticCurveTo(0, cur * 1.5, w, -cur * 0.5); g.stroke(); g.restore(); return; }
  const p = new Path2D(), ar = -cur * 0.45; p.moveTo(-w, ar); p.bezierCurveTo(-w * 0.55, ar + cur * 0.5 - h * 0.1 * (1 - c.sonrisa), w * 0.55, ar + cur * 0.5 - h * 0.1 * (1 - c.sonrisa), w, ar); p.bezierCurveTo(w * 1.08, ar + h * 0.72, w * 0.6, ar + h + cur * 0.6, 0, ar + h + cur * 0.6); p.bezierCurveTo(-w * 0.6, ar + h + cur * 0.6, -w * 1.08, ar + h * 0.72, -w, ar); p.closePath();
  g.fillStyle = "#3A0712"; g.fill(p); g.save(); g.clip(p);
  const so = g.createLinearGradient(0, ar - r * 0.1, 0, ar + h + cur); so.addColorStop(0, "rgba(12,0,4,0.85)"); so.addColorStop(1, "rgba(12,0,4,0)"); g.fillStyle = so; g.fillRect(-w * 1.5, ar - r, w * 3, h + r * 3);
  if (c.dientes > 0.05) { g.globalAlpha *= c.dientes; const d = g.createLinearGradient(0, ar, 0, ar + h + cur); d.addColorStop(0, "#FFFFFF"); d.addColorStop(1, "#C9CFCB"); g.fillStyle = d; g.fillRect(-w * 1.5, ar - r, w * 3, h + r * 3); g.strokeStyle = "rgba(60,30,40,0.55)"; g.lineWidth = r * 0.055; g.beginPath(); for (let i = -2; i <= 2; i++) { g.moveTo(i * w * 0.36, ar - r); g.lineTo(i * w * 0.34, ar + h + r); } g.moveTo(-w * 1.2, ar + (h + cur) * 0.55); g.quadraticCurveTo(0, ar + (h + cur) * 0.75, w * 1.2, ar + (h + cur) * 0.55); g.stroke(); }
  else { g.fillStyle = "#FF7F8E"; g.beginPath(); g.ellipse(0, ar + h + cur * 0.6 + r * 0.16 - r * 0.24 * c.lengua, w * 0.62, r * 0.42, 0, 0, 6.28); g.fill(); g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.ellipse(-w * 0.16, ar + h + cur * 0.6 - r * 0.3 * c.lengua, w * 0.2, r * 0.07, 0, 0, 6.28); g.fill(); if (c.boca > 0.3 && c.ancho > 0.6) { g.fillStyle = "#FFFDF6"; g.beginPath(); g.ellipse(0, ar + cur * 0.3 - h * 0.02, w * 0.72, r * 0.2, 0, 0, 6.28); g.fill(); } }
  g.restore(); g.strokeStyle = osc; g.lineWidth = r * 0.1; g.stroke(p); g.restore();
}
function rostro(g, T, c, mira, t, semilla, pal, solo) {
  const [x, y, s] = T.ojos, r = 33 * s, sep = 39 * s, mx = mira[0] * 9 * s, my = mira[1] * 6 * s;
  let q = c; if (t !== undefined && c.abre > 0.2) { const ciclo = 2.6 + ((semilla * 0.77) % 1.9), u = ((t + semilla * 1.37) % ciclo) / ciclo * ciclo; const p = u < 0.15 ? Math.abs(u / 0.075 - 1) : 1; q = { ...c, abre: c.abre * p }; } if (c.cierra > 0) q = { ...q, abre: q.abre * (1 - c.cierra) };
  if (solo !== "ojos" && c.rubor > 0) for (const l of [-1, 1]) k.brillo(g, x + mx + l * sep * 1.42, y + my + r * 1.05, r * 2.1, k.mezRgb(rgb(pal, 0), "255,90,110", 0.6), 0.5 * c.rubor);
  if (solo !== "boca") { for (const l of [-1, 1]) ojo(g, x + mx + l * sep, y + my, r, l, q, mira, pal); for (const l of [-1, 1]) ceja(g, x + mx + l * sep, y + my, r, l, c, pal); }
  if (solo !== "ojos") boca(g, x + mx * 1.1, y + my + r * 1.78, r, c, pal);
}

// Solo la cara, para ponérsela a otra cosa (un músculo, una alarma): (x, y) entre los ojos; e = 1: los ojos miden 33 de radio.
export function cara(g, { x = 0, y = 0, e = 1, cara: c, mira = [0, 0], t, semilla = 0, pal = PAL.musculo, solo } = {}) { rostro(g, { ojos: [x, y, e] }, unaCara(c), mira, t, semilla, pal, solo); }

// ---------------------------------------------------------------- cuerpos (pintados una vez en un lienzo)
const R = 2.2, CAJA = [-230, -420, 460, 470], guardados = new Map();
const camino = (pts, p = new Path2D()) => { const n = pts.length, q = (i) => pts[(i + n) % n]; p.moveTo(...pts[0]); for (let i = 0; i < n; i++) { const a = q(i - 1), b = q(i), c = q(i + 1), d = q(i + 2); p.bezierCurveTo(b[0] + (c[0] - a[0]) / 5.4, b[1] + (c[1] - a[1]) / 5.4, c[0] - (d[0] - b[0]) / 5.4, c[1] - (d[1] - b[1]) / 5.4, c[0], c[1]); } p.closePath(); return p; };
const lados = (m) => m.concat(m.slice(1, -1).reverse().map(([x, y]) => [-x, y]));   // de la mitad derecha (de arriba a abajo) a la figura
const linea = (g, pts) => { g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) { const m = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]; g.quadraticCurveTo(...pts[i], ...m); } g.lineTo(...pts[pts.length - 1]); g.stroke(); };
const PINTA = {
  fibra(g, pal) {
    const a = k.azar(5);                                                    // los cabitos deshilachados de arriba: es un hilo
    for (const [x, d, l] of [[-36, -34, 20], [-26, -18, 40], [-12, -14, 30], [-4, 2, 52], [10, 12, 34], [20, 26, 46], [34, 40, 24]]) { g.lineCap = "round"; for (const [c, w, o] of [[pal[2], 12, 0], [pal[1], 8.5, -0.8], [pal[0], 3, -2]]) { g.strokeStyle = c; g.lineWidth = w; linea(g, [[x + o, -326], [x + d * 0.2 + o, -350 - l * 0.35], [x + d * 0.75 + o, -350 - l * 0.8], [x + d * 1.35 + o, -350 - l * 0.72 + Math.abs(d) * 0.1]]); } }
    const f = camino(lados([[0, -352], [54, -338], [80, -296], [88, -250], [104, -210], [98, -164], [74, -120], [64, -84], [44, -58], [0, -50]]));
    volumen(g, f, pal, { caja: [-106, -352, 106, -50], hondo: 46, dentro: (g) => {
      for (let i = -9; i <= 9; i++) { const x = i * 11; g.strokeStyle = i % 2 ? `rgba(${rgb(pal, 2)},0.42)` : `rgba(${rgb(pal, 0)},0.36)`; g.lineWidth = i % 2 ? 2.6 : 2; linea(g, [[x * 0.72, -356], [x * 0.9 + a() * 3, -290], [x * 1.12, -212], [x * 0.84 + a() * 3, -130], [x * 0.6, -44]]); }
      const pe = (s) => { const q = g.createRadialGradient(s * 40, -196, 4, s * 40, -186, 52); q.addColorStop(0, `rgba(${rgb(pal, 0)},0.75)`); q.addColorStop(1, `rgba(${rgb(pal, 0)},0)`); g.fillStyle = q; g.fillRect(-120, -260, 240, 130); }; pe(-1); pe(1);
      g.strokeStyle = `rgba(${rgb(pal, 2)},0.6)`; g.lineWidth = 5; g.lineCap = "round"; linea(g, [[-62, -166], [-36, -152], [-8, -160], [0, -172], [8, -160], [36, -152], [62, -166]]);
      // la banda de la frente
      g.fillStyle = "#F7F1DE"; g.beginPath(); g.moveTo(-110, -328); g.quadraticCurveTo(0, -306, 110, -328); g.lineTo(110, -302); g.quadraticCurveTo(0, -280, -110, -302); g.fill(); g.strokeStyle = "#C8FF3E"; g.lineWidth = 5; g.beginPath(); g.moveTo(-110, -315); g.quadraticCurveTo(0, -293, 110, -315); g.stroke();
    } });
  },
  obrero(g, pal) {
    const f = camino(lados([[0, -246], [52, -238], [80, -200], [86, -146], [80, -92], [54, -58], [0, -50]]));
    volumen(g, f, pal, { caja: [-88, -246, 88, -50], hondo: 42, dentro: (g) => {
      for (const s of [-1, 1]) { g.strokeStyle = "rgba(6,50,46,0.35)"; g.lineWidth = 25; linea(g, [[s * 44, -262], [s * 50, -160], [s * 40, -40]]); g.strokeStyle = "#D9FF7A"; g.lineWidth = 17; linea(g, [[s * 43, -262], [s * 49, -160], [s * 39, -40]]); g.strokeStyle = "rgba(255,255,255,0.7)"; g.lineWidth = 4; linea(g, [[s * 43 - 4, -262], [s * 49 - 4, -160], [s * 39 - 4, -40]]); }
      g.fillStyle = "rgba(6,50,46,0.35)"; g.fillRect(-100, -99, 200, 27); g.fillStyle = "#D9FF7A"; g.fillRect(-100, -97, 200, 18); g.fillStyle = "rgba(255,255,255,0.7)"; g.fillRect(-100, -94, 200, 4);
      // la cara, limpia
      const q = g.createRadialGradient(0, -178, 20, 0, -178, 78); q.addColorStop(0, pal[1]); q.addColorStop(0.8, pal[1]); q.addColorStop(1, `rgba(${rgb(pal, 1)},0)`); g.fillStyle = q; g.fillRect(-90, -262, 180, 170);
    } });
  },
  acido(g, pal) {
    const f = camino([[10, -300], [26, -262], [62, -210], [92, -150], [88, -92], [54, -52], [0, -42], [-54, -52], [-88, -92], [-92, -148], [-66, -204], [-26, -252]]);
    volumen(g, f, pal, { caja: [-94, -300, 94, -42], hondo: 52, alContra: 1, dentro: (g) => {
      const a = k.azar(21); g.globalCompositeOperation = "screen"; for (let i = 0; i < 26; i++) { const x = -74 + a() * 148, y = -60 - a() * 200, r = 2 + a() * a() * 13; g.strokeStyle = `rgba(${rgb(pal, 0)},0.5)`; g.lineWidth = 1.6; g.beginPath(); g.arc(x, y, r, 0, 6.28); g.stroke(); g.fillStyle = `rgba(${rgb(pal, 0)},0.16)`; g.fill(); g.fillStyle = "rgba(255,255,255,0.7)"; g.beginPath(); g.arc(x - r * 0.35, y - r * 0.4, r * 0.22, 0, 6.28); g.fill(); }
      const q = g.createRadialGradient(30, -84, 4, 26, -92, 80); q.addColorStop(0, `rgba(${rgb(pal, 0)},0.55)`); q.addColorStop(1, `rgba(${rgb(pal, 0)},0)`); g.fillStyle = q; g.fillRect(-100, -200, 220, 180);
    } });
  },
  hambre(g, pal) {
    const cy = -162, pelo = (n, r0, r1, cs, se, al) => { const a = k.azar(se); g.lineCap = "round"; for (let i = 0; i < n; i++) { const an = a() * 6.283, d = r0 + (r1 - r0) * Math.sqrt(a()), rx = 1.02, ry = 0.94, x = Math.cos(an) * d * rx, y = cy + Math.sin(an) * d * ry, l = 15 + a() * 15, va = an * 0.72 + Math.PI * 0.14 + (a() - 0.5) * 0.7, luz = Math.max(0, -Math.cos(an - 0.9)) * 0.0 + (Math.cos(an) * -0.6 + Math.sin(an) * -0.8) * (d / 124); const c = k.mezColor(luz > 0 ? pal[1] : pal[1], luz > 0 ? pal[0] : pal[2], Math.min(0.85, Math.abs(luz) * 0.7 + a() * 0.2)); g.strokeStyle = c; g.globalAlpha = al; g.lineWidth = 3 + a() * 3.4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(va) * l * 0.6, y + Math.sin(va) * l * 0.6, x + Math.cos(va + 0.5) * l, y + Math.sin(va + 0.5) * l); g.stroke(); } g.globalAlpha = 1; };
    for (const s of [-1, 1]) volumen(g, camino([[s * 62, -262], [s * 74, -306], [s * 104, -324], [s * 112, -288], [s * 98, -244]]), pal, { caja: [Math.min(s * 62, s * 112), -324, Math.max(s * 62, s * 112), -244], hondo: 14 });
    pelo(420, 112, 122, pal, 3, 1);
    const f = new Path2D(); f.ellipse(0, cy, 124, 114, 0, 0, 6.2); f.closePath(); volumen(g, f, pal, { caja: [-124, cy - 114, 124, cy + 114], hondo: 54, brillo: 0.5 });
    pelo(1500, 0, 118, pal, 9, 0.5); pelo(260, 106, 120, pal, 14, 0.9);
    const q = g.createRadialGradient(-44, cy - 62, 4, -40, cy - 56, 92); q.addColorStop(0, "rgba(255,240,215,0.34)"); q.addColorStop(1, "rgba(255,240,215,0)"); g.fillStyle = q; g.fillRect(-140, cy - 150, 240, 220);
    // el filo de contraluz, en los pelitos de la derecha
    const a = k.azar(8); g.strokeStyle = "rgba(214,255,130,0.6)"; g.lineWidth = 2; for (let i = 0; i < 34; i++) { const an = -1.0 + a() * 2.1, d = 118 + a() * 8; g.beginPath(); g.moveTo(Math.cos(an) * d * 1.02, cy + Math.sin(an) * d * 0.94); g.lineTo(Math.cos(an + 0.05) * (d + 8), cy + Math.sin(an + 0.05) * (d + 8) * 0.94); g.stroke(); }
  },
  bacteria(g, pal) {
    const a = k.azar(4), f = new Path2D(); f.roundRect(-64, -248, 128, 202, 62);
    g.lineCap = "round"; for (const l of [-1, 1]) for (let i = 0; i < 13; i++) { const u = i / 12, an = (u - 0.5) * 2.7, y = u < 0.2 ? -186 - Math.cos(u * 5 * 1.3) * 52 : u > 0.8 ? -108 + Math.cos((1 - u) * 5 * 1.3) * 52 : -186 + ((u - 0.2) / 0.6) * 78, x = u < 0.2 ? Math.sin(u * 5 * 1.57) * 60 : u > 0.8 ? Math.sin((1 - u) * 5 * 1.57) * 60 : 61, lg = 13 + a() * 5; g.strokeStyle = k.mezColor(pal[1], i % 2 ? pal[0] : pal[2], 0.3); g.lineWidth = 4.4; g.beginPath(); g.moveTo(l * (x - 4), y); g.quadraticCurveTo(l * (x + lg * 0.6), y + Math.sin(an) * 4 - 3, l * (x + lg * Math.cos(an * 0.6)), y + Math.sin(an) * lg * 0.8); g.stroke(); }
    volumen(g, f, pal, { caja: [-64, -248, 64, -46], hondo: 34, dentro: (g) => { g.strokeStyle = `rgba(${rgb(pal, 0)},0.5)`; g.lineWidth = 5; g.lineCap = "round"; linea(g, [[-30, -74], [-10, -96], [14, -72], [32, -92], [20, -112], [-6, -104], [-34, -112], [-38, -92]]); g.lineWidth = 3; g.strokeStyle = `rgba(${rgb(pal, 0)},0.6)`; g.stroke(new Path2D(f)); for (let i = 0; i < 22; i++) { g.fillStyle = `rgba(${rgb(pal, 2)},0.3)`; g.beginPath(); g.arc(-52 + a() * 104, -232 + a() * 176, 2 + a() * 3, 0, 6.28); g.fill(); } } });
  },
  cerebro(g, pal) {
    const a = k.azar(12), bulto = []; for (let i = 0; i < 26; i++) { const an = -Math.PI / 2 + (i / 26) * 6.283, s = Math.sin(an), c = Math.cos(an); bulto.push([c * (138 + 7 * Math.sin(i * 2.9)) * (s > 0.5 ? 0.9 : 1), -172 + s * (s > 0 ? 112 : 122) * (1 + 0.035 * Math.cos(i * 2.1)) + (Math.abs(c) < 0.13 && s < 0 ? 10 : 0)]); }
    const f = camino(bulto);
    volumen(g, f, pal, { caja: [-146, -300, 146, -56], hondo: 50, dentro: (g) => {
      const surco = (pts) => { g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = `rgba(${rgb(pal, 0)},0.5)`; g.lineWidth = 11; linea(g, pts.map(([x, y]) => [x + 5, y + 6])); g.strokeStyle = `rgba(${rgb(pal, 2)},0.85)`; g.lineWidth = 8; linea(g, pts); g.strokeStyle = "rgba(50,8,60,0.55)"; g.lineWidth = 3.4; linea(g, pts.map(([x, y]) => [x - 0.6, y - 1])); };
      const M = [[[18, -292], [30, -270], [18, -250], [38, -232], [26, -212]], [[56, -296], [50, -270], [74, -262], [62, -236], [84, -226]], [[92, -282], [86, -258], [108, -250], [98, -226], [122, -214]], [[146, -240], [124, -236], [126, -200], [148, -192]], [[142, -168], [112, -172], [104, -148], [128, -136], [116, -112]], [[92, -198], [110, -186], [92, -178]], [[146, -120], [126, -96], [104, -96], [96, -70]], [[58, -206], [48, -222]], [[84, -88], [76, -64], [56, -76], [44, -56]]];
      for (const s of [-1, 1]) for (const p of M) surco(p.map(([x, y]) => [s * x + (s < 0 ? (a() - 0.5) * 9 : 0), y + (s < 0 ? (a() - 0.5) * 12 : 0)]));
      surco([[0, -310], [3, -270], [-3, -236], [2, -214]]);
      const q = g.createRadialGradient(0, -138, 20, 0, -138, 92); q.addColorStop(0, pal[1]); q.addColorStop(0.7, `rgba(${rgb(pal, 1)},0.96)`); q.addColorStop(1, `rgba(${rgb(pal, 1)},0)`); g.fillStyle = q; g.beginPath(); g.ellipse(0, -136, 92, 70, 0, 0, 6.28); g.fill();
    } });
  },
};
function cuerpo(tipo) { let c = guardados.get(tipo); if (!c) { c = k.lienzo(CAJA[2] * R, CAJA[3] * R); const g = c.getContext("2d"); g.scale(R, R); g.translate(-CAJA[0], -CAJA[1]); PINTA[tipo](g, TIPOS[tipo].pal); k.fijar(c); guardados.set(tipo, c); } return c; }

// ---------------------------------------------------------------- lo que llevan puesto (encima de la cara)
const PUESTO = {
  obrero(g) { // el casco
    g.save(); g.translate(0, -234); g.rotate(-0.05); const v = new Path2D(); v.moveTo(-83, 12); v.bezierCurveTo(-87, -74, -44, -98, 0, -98); v.bezierCurveTo(44, -98, 87, -74, 83, 12); v.quadraticCurveTo(0, 30, -83, 12); v.closePath();
    const d = g.createRadialGradient(-30, -68, 6, 0, -30, 112); d.addColorStop(0, "#FFFFFF"); d.addColorStop(0.45, "#F4EBD2"); d.addColorStop(1, "#8E7E58"); g.fillStyle = d; g.fill(v); g.save(); g.clip(v); g.strokeStyle = "rgba(120,100,60,0.5)"; g.lineWidth = 22; linea(g, [[3, 14], [3, -60], [3, -108]]); g.strokeStyle = "#FFF9E8"; g.lineWidth = 15; linea(g, [[0, 14], [0, -60], [0, -108]]); g.strokeStyle = "rgba(200,255,62,0.9)"; g.lineWidth = 9; g.beginPath(); g.moveTo(-96, -10); g.quadraticCurveTo(0, 8, 96, -10); g.stroke(); g.strokeStyle = "rgba(215,255,130,0.85)"; g.lineWidth = 5; g.beginPath(); g.moveTo(80, 4); g.bezierCurveTo(84, -72, 44, -96, 8, -97); g.stroke(); g.restore();
    const a = new Path2D(); a.moveTo(-98, 6); a.quadraticCurveTo(0, 26, 98, 6); a.quadraticCurveTo(108, 12, 98, 19); a.quadraticCurveTo(0, 42, -98, 19); a.quadraticCurveTo(-108, 12, -98, 6); a.closePath(); const e = g.createLinearGradient(-98, 0, 98, 0); e.addColorStop(0, "#FFFDF4"); e.addColorStop(0.6, "#E6D8B2"); e.addColorStop(1, "#A8946A"); g.fillStyle = e; g.fill(a); g.restore();
  },
  acido(g) { // el sombrero
    g.save(); g.translate(0, -226); g.rotate(-0.1); const c = new Path2D(); c.moveTo(-54, 4); c.bezierCurveTo(-60, -52, -52, -84, -30, -84); c.bezierCurveTo(-14, -84, -8, -74, 2, -74); c.bezierCurveTo(12, -74, 20, -86, 34, -82); c.bezierCurveTo(54, -76, 58, -44, 54, 4); c.closePath();
    const d = g.createLinearGradient(-56, -60, 58, 0); d.addColorStop(0, "#6B5A86"); d.addColorStop(0.5, "#3B2C57"); d.addColorStop(1, "#1C1230"); g.fillStyle = d; g.fill(c); g.save(); g.clip(c); g.fillStyle = "#17101F"; g.beginPath(); g.moveTo(-70, -22); g.quadraticCurveTo(0, -6, 70, -22); g.lineTo(70, 10); g.lineTo(-70, 10); g.fill(); g.strokeStyle = "rgba(215,255,130,0.75)"; g.lineWidth = 4; g.beginPath(); g.moveTo(54, 4); g.bezierCurveTo(58, -44, 54, -76, 34, -82); g.stroke(); g.restore();
    const a = new Path2D(); a.ellipse(0, 6, 106, 21, 0, 0, 6.2); a.closePath(); const e = g.createLinearGradient(-106, -10, 106, 20); e.addColorStop(0, "#7E6C9C"); e.addColorStop(0.5, "#40305E"); e.addColorStop(1, "#1E1433"); g.fillStyle = e; g.fill(a); g.strokeStyle = "rgba(215,255,130,0.5)"; g.lineWidth = 2.4; g.beginPath(); g.ellipse(0, 6, 105, 20, 0, -0.7, 0.5); g.stroke();
    g.fillStyle = "#17101F"; g.beginPath(); g.moveTo(-55, -16); g.quadraticCurveTo(0, 2, 55, -16); g.lineTo(54, 1); g.quadraticCurveTo(0, 15, -54, 1); g.closePath(); g.fill(); g.restore();
  },
  hambre(g) { // la servilleta, debajo de la boca
    const p = new Path2D(); p.moveTo(-96, -130); p.quadraticCurveTo(0, -92, 96, -130); p.quadraticCurveTo(70, -84, 34, -58); p.quadraticCurveTo(8, -40, 0, -36); p.quadraticCurveTo(-10, -42, -36, -60); p.quadraticCurveTo(-72, -86, -96, -130); p.closePath();
    const d = g.createLinearGradient(-90, -130, 70, -40); d.addColorStop(0, "#FFFFFF"); d.addColorStop(0.6, "#F0EBDD"); d.addColorStop(1, "#B9AE95"); g.fillStyle = d; g.fill(p); g.save(); g.clip(p); g.strokeStyle = "rgba(235,90,80,0.55)"; g.lineWidth = 7; for (let i = -6; i < 7; i++) { g.beginPath(); g.moveTo(i * 26, -150); g.lineTo(i * 26 + 40, -20); g.stroke(); g.beginPath(); g.moveTo(-120, -60 + i * 22); g.lineTo(120, -84 + i * 22); g.stroke(); } g.strokeStyle = "rgba(90,70,40,0.28)"; g.lineWidth = 12; linea(g, [[-60, -130], [-30, -90], [-8, -40]]); linea(g, [[56, -128], [34, -92], [10, -50]]); g.restore();
    for (const s of [-1, 1]) { g.fillStyle = "#FBF7EC"; g.beginPath(); g.ellipse(s * 100, -134, 13, 8, s * 0.9, 0, 6.28); g.fill(); }
  },
  bacteria(g) { // el gorro de chef
    g.save(); g.translate(0, -232); g.rotate(0.07); const n = new Path2D(); n.moveTo(-44, -18); n.bezierCurveTo(-90, -36, -72, -94, -34, -82); n.bezierCurveTo(-26, -112, 26, -112, 32, -84); n.bezierCurveTo(76, -94, 88, -36, 44, -18); n.closePath();
    const d = g.createRadialGradient(-26, -76, 4, 0, -50, 92); d.addColorStop(0, "#FFFFFF"); d.addColorStop(0.55, "#F2F0E8"); d.addColorStop(1, "#A9AFA6"); g.fillStyle = d; g.fill(n); g.strokeStyle = "rgba(110,120,110,0.35)"; g.lineWidth = 4; linea(g, [[-24, -22], [-30, -50], [-24, -70]]); linea(g, [[4, -22], [4, -56], [8, -78]]); linea(g, [[28, -22], [34, -48], [30, -66]]);
    const b = g.createLinearGradient(-48, 0, 48, 0); b.addColorStop(0, "#FFFFFF"); b.addColorStop(0.6, "#E9E7DC"); b.addColorStop(1, "#A3A99F"); g.fillStyle = b; k.redondo(g, -48, -26, 96, 34, 8); g.fill(); g.strokeStyle = "rgba(210,255,120,0.8)"; g.lineWidth = 3; g.beginPath(); g.moveTo(47, -20); g.lineTo(47, 2); g.stroke(); g.restore();
  },
};

// ---------------------------------------------------------------- brazos, piernas, manos y pies
// Un miembro de manguera: largo fijo, se dobla solo. dobla: hacia qué lado sale el codo (1 o -1).
const codo = (a, b, L, dobla) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, h = Math.sqrt(Math.max(0, (L * L - d * d) / 4)) * 1.15; return [(a[0] + b[0]) / 2 + (dy / d) * h * dobla, (a[1] + b[1]) / 2 - (dx / d) * h * dobla]; };
function manguera(g, a, c, b, w0, w1, pal) {
  const n = 16, P = []; for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u; P.push([v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], v * v * a[1] + 2 * v * u * c[1] + u * u * b[1], k.mez(w0, w1, u) * (1 + 0.1 * Math.sin(u * 3.14))]); }
  const cinta = (f, ox, oy, puntas = true) => { const p = new Path2D(), L = [], D = []; for (let i = 0; i <= n; i++) { const q = P[i], m = P[Math.max(0, i - 1)], s = P[Math.min(n, i + 1)], tx = s[0] - m[0], ty = s[1] - m[1], l = Math.hypot(tx, ty) || 1, w = (q[2] / 2) * f; L.push([q[0] - (ty / l) * w + ox, q[1] + (tx / l) * w + oy]); D.push([q[0] + (ty / l) * w + ox, q[1] - (tx / l) * w + oy]); } L.forEach((q) => p.lineTo(...q)); for (let i = n; i >= 0; i--) p.lineTo(...D[i]); p.closePath(); g.fill(p); if (puntas) for (const q of [P[0], P[n]]) { g.beginPath(); g.arc(q[0] + ox, q[1] + oy, (q[2] / 2) * f, 0, 6.2832); g.fill(); } };
  const w = (w0 + w1) / 2;
  g.fillStyle = "#C5F05E"; cinta(1, w * 0.045, 0); g.fillStyle = k.mezColor(pal[1], pal[2], 0.72); cinta(1, -w * 0.03, 0); g.fillStyle = k.mezColor(pal[1], pal[2], 0.25); cinta(0.8, -w * 0.09, -w * 0.07); g.fillStyle = pal[1]; cinta(0.6, -w * 0.12, -w * 0.1); g.globalAlpha *= 0.55; g.fillStyle = pal[0]; cinta(0.22, -w * 0.2, -w * 0.18, false); g.globalAlpha /= 0.55;
}
function mano(g, x, y, r, ang, puno, lado, pal, guante) {
  const [L, M, S] = guante || pal; g.save(); g.translate(x, y); g.rotate(ang); g.scale(1, lado);
  const d = g.createRadialGradient(-r * 0.2, -r * 0.35, r * 0.1, r * 0.3, 0, r * 2.3); d.addColorStop(0, L); d.addColorStop(0.4, M); d.addColorStop(1, k.mezColor(M, S, 0.5));
  const dedo = (a0, l, w) => { g.save(); g.rotate(a0); const f = new Path2D(); f.roundRect(0, -w / 2, l, w, w / 2); g.strokeStyle = S; g.lineWidth = r * 0.16; g.stroke(f); g.fill(f); g.restore(); };
  g.fillStyle = d;
  if (puno < 0.5) { dedo(-1.12, r * 1.62, r * 0.66); dedo(-0.36, r * 2.12, r * 0.64); dedo(0.06, r * 2.2, r * 0.64); dedo(0.47, r * 1.98, r * 0.6); const pa = new Path2D(); pa.ellipse(r * 0.36, 0, r * 0.98, r * 0.92, 0, 0, 6.2); pa.closePath(); g.fill(pa); }
  else { const f = new Path2D(); f.ellipse(r * 0.5, 0, r * 1.12, r * 1.05, 0, 0, 6.2); f.closePath(); g.strokeStyle = S; g.lineWidth = r * 0.14; g.stroke(f); g.fill(f); g.lineWidth = r * 0.13; g.lineCap = "round"; g.globalAlpha *= 0.7; for (const q of [-0.36, 0.1, 0.52]) { g.beginPath(); g.moveTo(r * 0.72, q * r); g.lineTo(r * 1.46, q * r * 0.92); g.stroke(); } g.globalAlpha /= 0.7; dedo(-1.0, r * 1.2, r * 0.6); }
  g.restore();
}
const ZAPATO = { fibra: ["#FFFFFF", "#F1EBDB", "#8C8468"], obrero: ["#8C7350", "#5B4526", "#271A0B"], acido: ["#6B5A86", "#33264C", "#140C22"], bacteria: null, cerebro: null, hambre: null };
function pie(g, x, y, r, mira, pal, z, ang = 0) {
  const [L, M, S] = z || [pal[0], pal[1], pal[2]]; g.save(); g.translate(x, y); g.rotate(ang); g.scale(mira, 1);
  const f = new Path2D(); f.moveTo(-r * 0.82, 0); f.bezierCurveTo(-r * 1.0, -r * 1.05, -r * 0.1, -r * 1.3, r * 0.3, -r * 0.98); f.bezierCurveTo(r * 0.8, -r * 0.86, r * 1.72, -r * 0.8, r * 1.66, 0); f.closePath();
  const d = g.createLinearGradient(0, -r * 1.2, 0, 0); d.addColorStop(0, L); d.addColorStop(0.45, M); d.addColorStop(1, S); g.fillStyle = d; g.fill(f);
  if (z) { g.fillStyle = z === ZAPATO.fibra ? "#C8FF3E" : k.mezColor(S, "#000000", 0.4); k.redondo(g, -r * 0.92, -r * 0.24, r * 2.66, r * 0.3, r * 0.14); g.fill(); }
  g.restore();
}

// ---------------------------------------------------------------- el bicho
export function bicho(g, tipo, op = {}) {
  const T = TIPOS[tipo], pal = T.pal, e = op.e ?? 1, se = op.semilla ?? 0, t = op.t, c = unaCara(op.cara), vivo = t === undefined ? 0 : Math.sin(t * 2.3 + se * 1.7);
  const ap = (op.aplasta ?? 0) + vivo * 0.012, sx = 1 + ap * 0.8, sy = 1 - ap, inc = op.inclina ?? 0, mira = op.mira || [0, 0];
  g.save(); g.translate(op.x, op.y - (op.sube ?? 0) * e); g.scale(e * (op.voltea ? -1 : 1), e);
  if (op.detras && !op.solo) { g.save(); op.detras(g); g.restore(); }
  const pivote = (p) => { const x = p[0] * sx, y = p[1] * sy, a = Math.cos(inc), b = Math.sin(inc); return [x * a - (y + 50) * b, x * b + (y + 50) * a - 50]; };   // un punto del cuerpo, con su inclinación
  const [hx, hy] = T.hombro, [cx, cy] = T.cadera, [b0, b1, bl] = T.brazo, [p0, p1] = T.pierna, largo = op.largo ?? bl;
  const pI = op.pieI || [-cx * 1.2, 0], pD = op.pieD || [cx * 1.2, 0], cI = pivote([-cx, cy]), cD = pivote([cx, cy]), hI = pivote([-hx, hy]), hD = pivote([hx, hy]);
  const mI = op.manoI || [-hx - 44, hy + 92], mD = op.manoD || [hx + 44, hy + 92], tope = (h, m) => { const d = Math.hypot(m[0] - h[0], m[1] - h[1]), L = largo * 1.12; return d > L ? [h[0] + ((m[0] - h[0]) * L) / d, h[1] + ((m[1] - h[1]) * L) / d] : m; };
  const brazo = (h, m0, lado, puno, cosa) => { const m = tope(h, m0), q = codo(h, m, largo, op[lado < 0 ? "codoI" : "codoD"] ?? -lado), an = Math.atan2(m[1] - q[1], m[0] - q[0]); if (op.solo !== "manos") manguera(g, h, q, m, b0, b1, pal); if (cosa) { g.save(); g.translate(...m); g.rotate(an); cosa(g); g.restore(); } mano(g, m[0], m[1], T.mano, an, puno ?? 0, lado, pal, op.guantes); };
  const pierna = (a, p, lado) => { const L = Math.max(62, Math.hypot(p[0] - a[0], p[1] - a[1]) * 1.02), to = [p[0], p[1] - T.pierna[1] * 0.6], q = codo(a, to, L, op.rodilla ?? -1); manguera(g, a, q, to, p0, p1, pal); pie(g, p[0], p[1], T.mano * (tipo === "fibra" ? 1.05 : 0.95), op.pies ? op.pies : lado, pal, ZAPATO[tipo], lado < 0 ? op.giraPieI : op.giraPieD); };
  if (op.solo === "manos") { brazo(hI, mI, -1, op.punoI, op.enManoI); brazo(hD, mD, 1, op.punoD, op.enManoD); g.restore(); return; }
  const aI = op.atrasI ?? mI[0] < -hx * 1.02, aD = op.atrasD ?? mD[0] > hx * 1.02;
  if (aI) brazo(hI, mI, -1, op.punoI, op.enManoI); if (aD) brazo(hD, mD, 1, op.punoD, op.enManoD);
  pierna(cI, pI, -1); pierna(cD, pD, 1);
  g.save(); g.translate(0, -50); g.rotate(inc); g.scale(sx, sy); g.translate(0, 50);
  g.drawImage(cuerpo(tipo), CAJA[0], CAJA[1], CAJA[2], CAJA[3]);
  if (op.luz) { g.save(); g.globalCompositeOperation = "screen"; g.globalAlpha *= Math.min(1, op.luz); g.drawImage(encendido(tipo), CAJA[0], CAJA[1], CAJA[2], CAJA[3]); g.restore(); }
  if (tipo === "hambre") PUESTO.hambre(g);
  rostro(g, T, c, [op.voltea ? -mira[0] : mira[0], mira[1]], t, se, pal);
  if (PUESTO[tipo] && tipo !== "hambre" && op.sinPuesto !== true) { g.save(); if (op.gorro) { g.translate(op.gorro[0] || 0, op.gorro[1] || 0); if (op.gorro[2]) { g.translate(0, -230); g.rotate(op.gorro[2]); g.translate(0, 230); } } PUESTO[tipo](g); g.restore(); }
  if (op.encima) op.encima(g); g.restore();
  if (!aI) brazo(hI, mI, -1, op.punoI, op.enManoI); if (!aD) brazo(hD, mD, 1, op.punoD, op.enManoD);
  if (op.delante) { g.save(); op.delante(g); g.restore(); }
  g.restore();
}
function encendido(tipo) { const q = tipo + "+luz"; let c = guardados.get(q); if (!c) { const o = cuerpo(tipo); c = k.lienzo(o.width, o.height); const g = c.getContext("2d"); g.drawImage(o, 0, 0); g.globalCompositeOperation = "source-in"; const r = g.createRadialGradient(o.width * 0.45, o.height * 0.5, 10, o.width * 0.5, o.height * 0.55, o.height * 0.5); r.addColorStop(0, "rgba(210,255,90,0.95)"); r.addColorStop(1, "rgba(130,210,30,0.55)"); g.fillStyle = r; g.fillRect(0, 0, o.width, o.height); k.fijar(c); guardados.set(q, c); } return c; }

// Un bicho ya pintado, para repetirlo muchas veces. alto: px del bicho en la pantalla (guárdalo un poco más grande de lo que se verá).
const sellos = new Map();
export function sello(tipo, op = {}, alto = 300) {
  const q = tipo + alto + JSON.stringify(op, (kk, v) => (typeof v === "function" ? v.toString() : v)); let s = sellos.get(q); if (s) return s;
  const e = alto / 300, w = 620 * e, h = 560 * e, c = k.lienzo(w, h), g = c.getContext("2d"); bicho(g, tipo, { ...op, x: w / 2, y: h - 60 * e, e }); if (op.apaga) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-atop"; g.fillStyle = `rgba(${op.niebla || "12,3,8"},${op.apaga})`; g.fillRect(0, 0, w, h); } k.fijar(c); s = { c, w, h, ox: w / 2, oy: h - 60 * e }; sellos.set(q, s); return s;
}

// ---------------------------------------------------------------- posturas (se mezclan con lo que se le pase a bicho)
export const POSES = {
  quieto: () => ({}),
  // jala de una cuerda que pasa a la altura alto (px) hacia la derecha; u: 0 (agarra) a 1 (jaló, echado atrás)
  jala: (u = 0, alto = 150) => ({ inclina: k.mez(-0.06, -0.42, u), manoI: [k.mez(74, 46, u), -alto], manoD: [k.mez(150, 112, u), -alto], punoI: 1, punoD: 1, pieI: [k.mez(-58, -40, u), 0], pieD: [k.mez(34, 86, u), 0], codoI: 1, codoD: 1, pies: 1, aplasta: 0.05 * u, mira: [0.7, 0.05] }),
  // camina o corre (u: vueltas; una vuelta son dos pasos); hacia la derecha
  camina: (u, brio = 1) => { const f = u * 6.2832, s = Math.sin(f), c = Math.cos(f); return { pieI: [-s * 46 * brio - 4, -Math.max(0, c) * 30 * brio], pieD: [s * 46 * brio + 4, -Math.max(0, -c) * 30 * brio], sube: Math.abs(s) * -5 + 8 * brio * Math.abs(c), inclina: 0.09 * brio, aplasta: -0.05 * Math.abs(c) * brio, pies: 1, mira: [0.7, 0] }; },
  // algo en alto, con las dos manos (u: de la cintura, 0, a sobre la cabeza, 1). Lo cargado, a [0, alto] con alto = -364 en u = 1
  carga: (u = 1) => ({ manoI: [k.mez(-60, -72, u), k.mez(-110, -350, u)], manoD: [k.mez(60, 72, u), k.mez(-110, -350, u)], punoI: 1, punoD: 1, codoI: 1, codoD: -1, largo: k.mez(128, 205, u), atrasI: u > 0.5, atrasD: u > 0.5 }),
  saluda: (t) => ({ manoD: [150, -270 + 10 * Math.sin(t * 9)], codoD: -1 }),
  festeja: (t) => ({ manoI: [-140, -320 + 12 * Math.sin(t * 9)], manoD: [140, -320 - 12 * Math.sin(t * 9)], sube: Math.abs(Math.sin(t * 7)) * 40, aplasta: 0.1 * Math.cos(t * 14), cara: "contento" }),
  escucha: (lado = 1) => ({ [lado > 0 ? "manoD" : "manoI"]: [lado * 104, -262], [lado > 0 ? "codoD" : "codoI"]: -lado, inclina: lado * 0.14, cara: "duda", mira: [lado * 0.4, -0.5] }),
};

// ---------------------------------------------------------------- cosas que llevan
export function ladrillo(g, x, y, e = 1, ang = 0, pal = PAL.proteina) {   // 92 × 46, con cara de arriba; (x, y): el centro
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(e, e); const w = 46, h = 21, d = 13; g.lineJoin = "round";
  g.fillStyle = k.mezColor(pal[1], pal[0], 0.55); g.beginPath(); g.moveTo(-w, -h); g.lineTo(-w + d, -h - d); g.lineTo(w + d, -h - d); g.lineTo(w, -h); g.fill();
  g.fillStyle = k.mezColor(pal[1], pal[2], 0.62); g.beginPath(); g.moveTo(w, -h); g.lineTo(w + d, -h - d); g.lineTo(w + d, h - d); g.lineTo(w, h); g.fill();
  const f = g.createLinearGradient(-w, -h, w, h); f.addColorStop(0, k.mezColor(pal[1], pal[0], 0.25)); f.addColorStop(1, k.mezColor(pal[1], pal[2], 0.3)); g.fillStyle = f; g.fillRect(-w, -h, w * 2, h * 2);
  g.fillStyle = `rgba(${rgb(pal, 2)},0.28)`; for (const q of [-25, 0, 25]) { g.beginPath(); g.ellipse(q, 0, 8, 9, 0, 0, 6.28); g.fill(); } g.fillStyle = `rgba(${rgb(pal, 0)},0.35)`; for (const q of [-25, 0, 25]) { g.beginPath(); g.ellipse(q + 1.5, 2.5, 6, 6.5, 0, 0, 6.28); g.fill(); }
  g.strokeStyle = "rgba(255,255,255,0.55)"; g.lineWidth = 2; g.beginPath(); g.moveTo(-w, h); g.lineTo(-w, -h); g.lineTo(w, -h); g.stroke(); g.strokeStyle = "rgba(210,255,120,0.7)"; g.beginPath(); g.moveTo(w + d, -h - d); g.lineTo(w + d, h - d); g.stroke(); g.restore();
}
export function palita(g) { // la paleta de albañil, para enManoD (sale hacia +x)
  g.fillStyle = "#7A4B22"; k.redondo(g, -12, -7, 44, 14, 7); g.fill(); g.strokeStyle = "#8C98A2"; g.lineWidth = 7; g.beginPath(); g.moveTo(30, 0); g.lineTo(52, 0); g.stroke(); const d = g.createLinearGradient(50, -26, 120, 26); d.addColorStop(0, "#F7FBFD"); d.addColorStop(0.5, "#B4C0CA"); d.addColorStop(1, "#5B6873"); g.fillStyle = d; g.beginPath(); g.moveTo(50, -27); g.quadraticCurveTo(96, -20, 124, 0); g.quadraticCurveTo(96, 20, 50, 27); g.closePath(); g.fill();
}
export function maleta(g, x, y, e = 1, ang = 0) { // (x, y): el asa
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(e, e); g.strokeStyle = "#2A1A10"; g.lineWidth = 9; g.beginPath(); g.moveTo(-24, 20); g.bezierCurveTo(-24, -10, 24, -10, 24, 20); g.stroke(); const d = g.createLinearGradient(-70, 16, 70, 116); d.addColorStop(0, "#B77A45"); d.addColorStop(0.5, "#7C4A24"); d.addColorStop(1, "#3C200D"); g.fillStyle = d; k.redondo(g, -72, 17, 144, 98, 15); g.fill(); g.fillStyle = "rgba(40,18,6,0.5)"; g.fillRect(-72, 48, 144, 6); g.fillStyle = "#D9B36A"; for (const q of [-40, 40]) { k.redondo(g, q - 9, 42, 18, 20, 4); g.fill(); } g.fillStyle = "rgba(30,12,4,0.45)"; for (const [a, b] of [[-72, 17], [50, 17], [-72, 93], [50, 93]]) { k.redondo(g, a, b, 22, 22, 7); g.fill(); } g.fillStyle = "#A565FF"; g.save(); g.translate(22, 84); g.rotate(-0.2); g.fillRect(-16, -11, 32, 22); g.restore(); g.fillStyle = "#FFF6E3"; g.beginPath(); g.arc(-28, 84, 12, 0, 6.28); g.fill(); g.strokeStyle = "rgba(214,255,130,0.8)"; g.lineWidth = 3; g.beginPath(); g.moveTo(71, 30); g.lineTo(71, 102); g.stroke(); g.restore();
}
export function tenedor(g) { // para enManoD (sale hacia +x)
  const d = g.createLinearGradient(0, -12, 0, 12); d.addColorStop(0, "#FFFFFF"); d.addColorStop(0.5, "#B9C4CD"); d.addColorStop(1, "#5E6B76"); g.strokeStyle = d; g.lineCap = "round"; g.lineWidth = 10; g.beginPath(); g.moveTo(-34, 0); g.lineTo(84, 0); g.stroke(); g.fillStyle = d; g.beginPath(); g.moveTo(80, -6); g.quadraticCurveTo(92, -23, 106, -23); g.lineTo(106, 23); g.quadraticCurveTo(92, 23, 80, 6); g.fill(); g.lineWidth = 6.5; for (const q of [-19.5, -6.5, 6.5, 19.5]) { g.beginPath(); g.moveTo(102, q); g.lineTo(146, q * 1.02); g.stroke(); }
}
export function megafono(g) { // para enManoD (la boca hacia +x); en la cara del cerebro queda a la altura de la boca
  const d = g.createLinearGradient(0, -60, 0, 60); d.addColorStop(0, "#FFFFFF"); d.addColorStop(0.45, "#F1E9D4"); d.addColorStop(1, "#8D7F5C"); g.fillStyle = d; g.beginPath(); g.moveTo(-26, -17); g.lineTo(92, -60); g.lineTo(92, 60); g.lineTo(-26, 17); g.closePath(); g.fill(); g.fillStyle = "#C8FF3E"; g.beginPath(); g.moveTo(60, -49); g.lineTo(78, -55); g.lineTo(78, 55); g.lineTo(60, 49); g.closePath(); g.fill(); const b = g.createRadialGradient(92, 0, 4, 92, 0, 60); b.addColorStop(0, "#1A130A"); b.addColorStop(0.7, "#5B4E33"); b.addColorStop(1, "#CDBE97"); g.fillStyle = b; g.beginPath(); g.ellipse(92, 0, 17, 60, 0, 0, 6.28); g.fill(); g.fillStyle = "#3E4A44"; k.redondo(g, -40, -19, 20, 38, 7); g.fill();
}
export function libreta(g, x, y, e = 1, ang = 0, rayas = 3) { // una libreta de comandas; rayas: lo que lleva apuntado
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(e, e); g.fillStyle = "#3A2B52"; k.redondo(g, -46, -62, 92, 124, 9); g.fill(); const d = g.createLinearGradient(-40, -50, 40, 60); d.addColorStop(0, "#FFFFFF"); d.addColorStop(1, "#DDD6C3"); g.fillStyle = d; k.redondo(g, -40, -48, 80, 104, 5); g.fill(); g.strokeStyle = "#8C98A2"; g.lineWidth = 4; for (let i = -3; i <= 3; i++) { g.beginPath(); g.arc(i * 11, -56, 6, 2.6, 6.8); g.stroke(); } g.strokeStyle = "#5B1F6B"; g.lineWidth = 5; g.lineCap = "round"; for (let i = 0; i < Math.floor(rayas); i++) { const q = Math.floor(i / 5), r = i % 5; g.beginPath(); if (r < 4) { g.moveTo(-28 + r * 12, -28 + q * 28); g.lineTo(-30 + r * 12, -8 + q * 28); } else { g.moveTo(-36, -12 + q * 28); g.lineTo(16, -26 + q * 28); } g.stroke(); } g.restore();
}
// Los miembros sueltos, para darle brazos a otro personaje (como el hígado, de higado.js): manguera(g, hombro, codo(hombro, mano, largo, dobla), mano, ancho0, ancho1, pal) y mano(g, x, y, r, ang, puno, lado, pal)
export const _ = { codo, manguera, mano };
// parpadear a propósito, en esos segundos: 0 abiertos, 1 cerrados
export const parpadeo = (t, ...T) => T.reduce((a, q) => Math.max(a, k.suave(k.tramo(t, q, q + 0.05)) * (1 - k.suave(k.tramo(t, q + 0.08, q + 0.15)))), 0);

// «Y donde hay árboles, pasa al revés: su sombra enfría el suelo casi dos grados.»
// Una plaza que arde bajo el sol. Crece un árbol enorme y su sombra se derrama por el suelo, que pasa del rojo al azul.
import * as k from "#kit";
import { v } from "#voz";
import { sombraSubtitulos } from "#piezas/subtitulos.js";
import { cerros, arbolito, nube } from "../mundo.js";
import { senoraHoy } from "./02-calle.js";

const { suave: su, tramo: tr, mez: mz } = k;
const f = v.frase(8), T0 = f.inicio;
export const desde = (w) => w.frase(8).inicio;
export const crece = [f.t("donde") + 0.05, f.t("pasa") + 0.35], Tsom = f.t("sombra"), Tenf = f.t("enfría"), Tdos = f.t("dos");
const TX = 520, TY = 1440, HZ = 1130;

// el suelo de la plaza, con baldosas en perspectiva
function hacerSuelo(calor) {
  const l = k.lienzo(1300, 900), g = l.getContext("2d"), r = k.azar(44), VX = 650, H = 0;
  const m = g.createLinearGradient(0, 0, 0, 900); if (calor) { m.addColorStop(0, "#ffb765"); m.addColorStop(0.5, "#f4622a"); m.addColorStop(1, "#c62a12"); } else { m.addColorStop(0, "#9fd2e6"); m.addColorStop(0.5, "#4b9fc4"); m.addColorStop(1, "#23628f"); } g.fillStyle = m; g.fillRect(0, 0, 1300, 900);
  const fy = (d) => H + 900 / d, D = []; for (let d = 1; d < 26; d *= 1.17) D.push(d);
  for (let i = 0; i < D.length - 1; i++) for (let j = -26; j < 26; j++) { const d0 = D[i], d1 = D[i + 1], w = 230, a = VX + (j * w) / d0, b = VX + ((j + 1) * w) / d0, c = VX + ((j + 1) * w) / d1, e = VX + (j * w) / d1; if (b < -40 || a > 1340) continue; g.fillStyle = `rgba(${r() > 0.5 ? "255,240,200" : "50,0,20"},${0.05 + r() * 0.13})`; g.beginPath(); g.moveTo(a, fy(d0)); g.lineTo(b, fy(d0)); g.lineTo(c, fy(d1)); g.lineTo(e, fy(d1)); g.fill(); g.strokeStyle = calor ? "rgba(110,20,10,0.35)" : "rgba(10,40,80,0.35)"; g.lineWidth = 4 / d0 + 1; g.stroke(); }
  return k.fijar(l);
}
// el fondo: casas de ladrillo bajas, lejos
function hacerFondo() {
  const l = k.lienzo(1300, 420), g = l.getContext("2d"), r = k.azar(45); const C = ["#b5583a", "#c46a48", "#d3b48c", "#a64b32", "#cfc6b6"];
  for (let x = -10; x < 1300;) { const w = 80 + r() * 90, h = 110 + r() * 190, y = 420 - h, col = C[(r() * 5) | 0], m = g.createLinearGradient(x, 0, x + w, 0); m.addColorStop(0, k.mezColor(col, "#ffffff", 0.16)); m.addColorStop(1, k.mezColor(col, "#2a1420", 0.3)); g.fillStyle = m; g.fillRect(x, y, w, h); g.fillStyle = "#8f3a26"; g.fillRect(x - 4, y - 9, w + 8, 12); for (let yy = y + 18; yy < 400; yy += 40) for (let xx = x + 12; xx < x + w - 20; xx += 30) { g.fillStyle = r() > 0.8 ? "#ffe0a0" : "#3d5c78"; g.fillRect(xx, yy, 17, 24); } x += w + 3; }
  return k.fijar(l);
}
// el árbol (origen: el pie del tronco)
const AW = 1000, AH = 1020;
function hacerArbol() {
  const l = k.lienzo(AW * 1.2, AH * 1.2), g = l.getContext("2d"), r = k.azar(46); g.scale(1.2, 1.2); g.translate(AW / 2, AH - 40);
  const rama = (x0, y0, cx, cy, x1, y1, w0, w1) => { const N = 26; for (const [dx, col, e] of [[0, "#3a2418", 1], [-0.16, "#7a5236", 0.66], [-0.3, "#a57850", 0.22]]) { g.fillStyle = col; g.beginPath(); const L = [], R = []; for (let i = 0; i <= N; i++) { const u = i / N, m = 1 - u, x = m * m * x0 + 2 * m * u * cx + u * u * x1, y = m * m * y0 + 2 * m * u * cy + u * u * y1, tx = 2 * m * (cx - x0) + 2 * u * (x1 - cx), ty = 2 * m * (cy - y0) + 2 * u * (y1 - cy), q = Math.hypot(tx, ty) || 1, w = mz(w0, w1, u) / 2, nx = -ty / q, ny = tx / q, s = -dx * w * (nx < 0 ? 1 : -1); L.push([x + nx * (w * e) + (nx < 0 ? s : -s) * 0 + dx * w, y + ny * w * e]); R.push([x - nx * (w * e) + dx * w, y - ny * w * e]); } for (const p of L) g.lineTo(...p); for (const p of R.reverse()) g.lineTo(...p); g.closePath(); g.fill(); } };
  rama(0, 24, -14, -200, 6, -430, 118, 66); rama(-8, -260, -60, -380, -250, -490, 58, 20); rama(6, -300, 90, -400, 260, -520, 56, 20); rama(4, -400, -10, -520, -70, -680, 58, 18); rama(4, -400, 50, -520, 110, -680, 50, 18);
  g.fillStyle = "#3a2418"; for (const [a, b] of [[-104, 30], [-60, 38], [70, 36], [112, 28]]) { g.beginPath(); g.moveTo(-50, -40); g.quadraticCurveTo(a * 0.7, 0, a, b); g.lineTo(a * 0.4, b); g.lineTo(50, -40); g.fill(); }
  const LOB = [[-270, -520, 165], [270, -540, 170], [-150, -680, 190], [150, -700, 195], [0, -790, 165], [0, -580, 185], [-350, -600, 110], [350, -630, 110]], h = [];
  for (let i = 0; i < 1500; i++) { const [x, y, s] = LOB[(r() * LOB.length) | 0], a = r() * 6.28, d = Math.sqrt(r()) * s; h.push([x + Math.cos(a) * d, y + Math.sin(a) * d * 0.82, 15 + r() * 19]); }
  h.sort((a, b) => (b[1] - a[1]) + 0); const VE = ["#1d5a34", "#256b3a", "#2f8042", "#439a47", "#63b64c", "#8dcc58"];
  for (const [x, y, s] of h) { const luz = Math.max(0, Math.min(5, Math.round(2.6 - (y + 640) / 85 - x / 190 + (r() - 0.5) * 1.6))); arbolito(g, x, y, s, VE[luz]); }
  return k.fijar(l);
}
let SC, SF, FO, AR, MASC;
const ondas = (() => { const r = k.azar(47), a = []; for (let i = 0; i < 60; i++) a.push({ x: 20 + r() * 1040, y: HZ + 60 + r() * 640, t0: T0 - 1 + r() * 6, f: r() * 6 }); return a; })();
const hojas = (() => { const r = k.azar(48); return Array.from({ length: 16 }, () => ({ x: TX - 360 + r() * 720, y: 780 + r() * 260, t0: crece[1] - 0.3 + r() * 3.4, f: r() * 6, s: 12 + r() * 8, c: r() > 0.5 ? "#8dcc58" : "#c9d85a" })); })();

export function dibuja(g, t) {
  SC ??= hacerSuelo(true); SF ??= hacerSuelo(false); FO ??= hacerFondo(); AR ??= hacerArbol();
  const cr = tr(t, ...crece), ar = cr <= 0 ? 0 : k.entra(cr) + 0.05 * Math.sin(Math.PI * tr(t, crece[1] - 0.35, crece[1] + 0.25)), so = su(tr(t, Tsom - 0.25, Tenf + 0.45)), z = 1 + 0.13 * su(tr(t, Tsom - 0.3, Tdos)), fr = su(tr(t, Tenf - 0.1, Tdos + 0.2));
  const c = g.createLinearGradient(0, 0, 0, HZ); c.addColorStop(0, "#1f78cc"); c.addColorStop(0.6, "#7cc6ee"); c.addColorStop(1, "#ffe6b0"); g.fillStyle = c; g.fillRect(0, 0, 1080, 1920);
  g.save(); g.translate(540, 1500); g.scale(z, z); g.translate(-540, -1500 - 30 * (z - 1) * 8);
  for (let i = 0; i < 4; i++) nube(g, i, ((i * 390 + t * 24) % 1600) - 240, 660 + (i % 2) * 130, 620, 0.6);
  const sx = 870, sy = 715; k.brillo(g, sx, sy, 1200, "255,196,90", 0.8); { const s = g.createRadialGradient(sx, sy, 0, sx, sy, 92); s.addColorStop(0, "#fffbe6"); s.addColorStop(0.7, "#ffe27a"); s.addColorStop(1, "#ffb52e"); g.fillStyle = s; g.beginPath(); g.arc(sx, sy, 92, 0, 6.2832); g.fill(); }
  g.save(); g.translate(230, HZ - 20); g.scale(0.62, 0.62); cerros(g); g.restore();
  g.drawImage(FO, -110, HZ - 330, 1300, 345);
  g.drawImage(SC, -110, HZ, 1300, 900);
  g.fillStyle = `rgba(255,220,150,${0.10 + 0.05 * Math.sin(t * 5)})`; g.fillRect(-110, HZ, 1300, 900);
  // la sombra: el mismo suelo, azul y fresco, recortado con la forma de la copa y con sus motas de sol
  if (so > 0 || ar > 0.2) {
    const crecida = Math.max(0.0, so), l = (MASC ??= k.lienzo(1300, 900)), m = l.getContext("2d");
    m.globalCompositeOperation = "source-over"; m.clearRect(0, 0, 1300, 900);
    const cx = TX + 110 - 40, cy = TY - HZ + 45, r = k.azar(49); m.fillStyle = "#fff"; m.filter = "none";
    const s = mz(0.18, 1, crecida); for (let i = 0; i < 30; i++) { const a = (i / 30) * 6.28, q = 0.72 + r() * 0.1; m.beginPath(); m.ellipse(cx + Math.cos(a) * 400 * q * s, cy + 40 * s + Math.sin(a) * 140 * q * s, 130 * s, 52 * s, 0, 0, 6.28); m.fill(); } m.beginPath(); m.ellipse(cx, cy + 40 * s, 330 * s, 112 * s, 0, 0, 6.28); m.fill();
    m.globalCompositeOperation = "destination-out"; for (let i = 0; i < 44; i++) { const a = r() * 6.28, q = Math.sqrt(r()) * 0.95, e = 5 + r() * 10; m.fillStyle = `rgba(0,0,0,${0.35 + 0.3 * Math.sin(t * 2 + i)})`; m.beginPath(); m.ellipse(cx + Math.cos(a) * 420 * q * s, cy + 40 * s + Math.sin(a) * 150 * q * s, e * 1.8, e * 0.7, 0, 0, 6.28); m.fill(); }
    m.globalCompositeOperation = "source-in"; m.drawImage(SF, 0, 0);
    // primero es solo sombra; en «enfría» se vuelve azul
    g.save(); g.globalAlpha = tr(ar, 0.2, 0.6) * mz(0.45, 0.97, Math.max(fr, so * 0.6)); g.drawImage(l, -110, HZ); g.restore();
    k.brillo(g, cx - 110, HZ + cy + 40, 1000, "70,190,255", 0.35 * fr);
  }
  // el calor que sube del suelo, menos donde ya hay sombra
  g.save(); g.globalCompositeOperation = "lighter"; g.lineCap = "round";
  for (const o of ondas) { const u = (t - o.t0) / 1.3; if (u < 0 || u > 1) continue; const e = 0.45 + (o.y - HZ) / 700, d = Math.hypot((o.x - TX + 40) / 470, (o.y - TY - 85) / 190), a = Math.sin(Math.PI * u) * (d < 1.05 ? 1 - so : 1); if (a < 0.02) continue; for (const [lw, col] of [[14, `rgba(255,120,40,${0.35 * a})`], [5, `rgba(255,232,170,${0.8 * a})`]]) { g.strokeStyle = col; g.lineWidth = lw * e; g.beginPath(); for (let i = 0; i <= 22; i++) g.lineTo(o.x + Math.sin(i * 0.4 + o.f - t * 7) * 15 * e, o.y - 90 * u - i * 9.5 * e); g.stroke(); } }
  g.restore();
  // alguien que llega a la sombra y se queda
  const lle = tr(t, Tsom - 0.5, Tdos + 0.1), px = mz(1210, 760, 1 - Math.pow(1 - lle, 1.6)), an = lle < 1 && lle > 0 ? 1 : 0;
  const mujer = () => { if (lle > 0) senoraHoy(g, px, TY + 95, 0.98, an ? t * 9 * (1 - 0.0 * lle) : 0); };
  // el árbol, que se mece
  if (ar > 0) { g.save(); g.translate(TX, TY); g.rotate(0.012 * Math.sin(t * 1.9)); g.scale(0.86 * ar * (0.8 + 0.2 * ar), 0.84 * ar); g.drawImage(AR, -AW / 2, -AH + 40, AW, AH); g.restore(); }
  mujer();
  for (const h of hojas) { const u = t - h.t0; if (u < 0) continue; const y = h.y + 170 * u, x = h.x + Math.sin(u * 2.4 + h.f) * 46; if (y > TY + 120) continue; g.save(); g.translate(x, y); g.rotate(Math.sin(u * 3 + h.f) * 1.1); g.fillStyle = h.c; g.beginPath(); g.ellipse(0, 0, h.s, h.s * 0.45, 0, 0, 6.28); g.fill(); g.restore(); }
  g.restore();
  const ve = g.createLinearGradient(0, 0, 0, 540); ve.addColorStop(0, "rgba(10,40,90,0.35)"); ve.addColorStop(0.75, "rgba(10,40,90,0.32)"); ve.addColorStop(1, "rgba(10,40,90,0)"); g.fillStyle = ve; g.fillRect(0, 0, 1080, 540);
  const u = su(tr(t, Tdos - 0.55, Tdos + 0.25));
  if (u > 0) { k.pastilla(g, 330, 1500, "−" + k.fmt(1.8 * u, 1), "°C", "150,225,255", tr(u, 0, 0.25), 130); k.etiqueta(g, 205, 1606, "en el suelo", "255,255,255", tr(u, 0, 0.25), 50); }
  sombraSubtitulos(g, t);
}

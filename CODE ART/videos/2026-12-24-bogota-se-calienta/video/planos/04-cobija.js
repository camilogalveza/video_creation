// «Una parte viene de todo el planeta: los gases que quemamos lo envuelven como una cobija.»
// La Tierra entera; le salen chimeneas que la rodean de humo, y el humo se vuelve una cobija de lana que la arropa.
import * as k from "#kit";
import { v } from "#voz";
import { sombraSubtitulos } from "#piezas/subtitulos.js";

const { suave: su, tramo: tr, mez: mz } = k;
const f = v.frase(5), T0 = f.inicio;
export const desde = (w) => w.frase(5).inicio;
export const Tgases = f.t("gases"), Tquema = f.t("quemamos"), arropa = [f.t("envuelven") + 0.05, f.t("cobija") + 0.22];
const R = 365, estrellas = k.cielo(91, 900);

// ---------------------------------------------------------------- la Tierra, con América de frente
const TIERRAS = [
  [[-78,8],[-72,12],[-62,10.5],[-51,4],[-50,0],[-44,-2.5],[-35,-6],[-39,-13],[-39,-18],[-42,-23],[-48,-26],[-53,-33],[-57,-36],[-62,-39],[-65,-43],[-66,-48],[-69,-52],[-72,-54],[-75,-50],[-73,-42],[-73,-36],[-71,-30],[-70,-20],[-76,-14],[-80,-6],[-80,-2],[-78,2]],
  [[-77,8],[-83,10],[-83,15],[-88,16],[-87,21],[-91,19],[-95,18],[-97,22],[-97,27],[-90,29.5],[-84,30],[-81,25.5],[-80,31],[-75,36],[-70,42],[-65,44],[-60,47],[-66,50],[-56,52],[-62,58],[-70,62],[-78,60],[-82,55],[-92,57],[-95,61],[-85,68],[-100,69],[-125,70],[-156,71],[-166,67],[-160,60],[-150,60],[-135,58],[-128,51],[-124,46],[-124,40],[-118,34],[-112,27],[-105,20],[-98,16],[-93,15],[-87,13],[-83,8]],
  [[-45,60],[-53,66],[-58,75],[-65,78],[-35,83],[-20,78],[-23,70],[-38,65]],
  [[-17,15],[-16,22],[-10,30],[-6,35],[10,37],[20,32],[32,31],[43,12],[50,11],[40,-4],[40,-15],[33,-27],[20,-35],[14,-22],[12,-6],[9,4],[-5,5],[-13,9]],
  [[-9,37],[-9,43],[-1,44],[-4,48],[5,53],[10,57],[20,55],[30,60],[40,60],[40,45],[25,37],[15,40],[3,42],[0,38]],
  [[-84,22],[-80,23],[-75,20],[-78,20]], [[-74,19],[-70,20],[-68,18.5],[-72,18]],
];
const rad = Math.PI / 180;
function punto(lon, lat, lon0, lat0) {
  const a = (lon - lon0) * rad, b = lat * rad, c = lat0 * rad;
  let x = Math.cos(b) * Math.sin(a), y = Math.cos(c) * Math.sin(b) - Math.sin(c) * Math.cos(b) * Math.cos(a);
  const z = Math.sin(c) * Math.sin(b) + Math.cos(c) * Math.cos(b) * Math.cos(a);
  if (z < 0) { const l = Math.hypot(x, y) || 1; x /= l; y /= l; }
  return [x, -y, z];
}
const relieve = k.ruido(512, 33, 7, 4, "manchas");
let NUB;
function nubesTierra() { const l = k.lienzo(1600, 800), g = l.getContext("2d"), r = k.azar(71); for (let i = 0; i < 46; i++) { const x = r() * 1600, y = 60 + r() * 680, w = 60 + r() * 120; for (let j = 0; j < 14; j++) { const a = x + (r() - 0.5) * w * 2.4, b = y + (r() - 0.5) * 26 + Math.sin(a * 0.02) * 10, s = 10 + r() * 24; for (const o of [0, -1600, 1600]) { const c = g.createRadialGradient(a + o, b, 0, a + o, b, s); c.addColorStop(0, "rgba(255,255,255,0.5)"); c.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = c; g.fillRect(a + o - s, b - s, 2 * s, 2 * s); } } } return k.fijar(l); }
function tierra(g, lon0, calor) {
  k.brillo(g, 0, 0, R * 3.1, k.mezRgb("80,160,255", "255,130,50", calor), 0.55);
  g.save(); g.beginPath(); g.arc(0, 0, R, 0, 6.2832); g.clip();
  const m = g.createRadialGradient(-R * 0.35, -R * 0.4, R * 0.1, 0, 0, R * 1.05); m.addColorStop(0, "#43a8f0"); m.addColorStop(0.55, "#1764b8"); m.addColorStop(1, "#08265c"); g.fillStyle = m; g.fillRect(-R, -R, 2 * R, 2 * R);
  for (const [i, T] of TIERRAS.entries()) {
    const ps = T.map(([a, b]) => punto(a, b, lon0, 6)); if (ps.every((p) => p[2] < 0)) continue;
    const camino = () => { g.beginPath(); ps.forEach((p, j) => { const q = ps[(j + 1) % ps.length], mx = ((p[0] + q[0]) / 2) * R, my = ((p[1] + q[1]) / 2) * R; if (!j) g.moveTo(mx, my); else g.quadraticCurveTo(p[0] * R, p[1] * R, mx, my); }); const p = ps[0], q = ps[1]; g.quadraticCurveTo(p[0] * R, p[1] * R, ((p[0] + q[0]) / 2) * R, ((p[1] + q[1]) / 2) * R); g.closePath(); };
    camino(); g.strokeStyle = "rgba(130,215,255,0.45)"; g.lineWidth = 11; g.stroke();
    const c = g.createLinearGradient(0, -R, 0, R); if (i === 2) { c.addColorStop(0, "#ffffff"); c.addColorStop(1, "#dfeaf2"); } else { c.addColorStop(0, "#dfe6dc"); c.addColorStop(0.2, "#6f9a5a"); c.addColorStop(0.42, "#c0a765"); c.addColorStop(0.5, "#3f8f45"); c.addColorStop(0.66, "#3a8a40"); c.addColorStop(0.85, "#b39a5e"); c.addColorStop(1, "#8fa07a"); }
    g.fillStyle = c; g.fill(); g.save(); g.clip(); g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.45; g.drawImage(relieve, -R, -R, 2 * R, 2 * R); g.restore();
  }
  NUB ??= nubesTierra(); const o = ((lon0 * 9 + 20000) % 1600); g.globalAlpha = 0.6; g.drawImage(NUB, -o, -R, 1600, 2 * R); g.drawImage(NUB, 1600 - o, -R, 1600, 2 * R); g.globalAlpha = 1;
  const s = g.createRadialGradient(-R * 0.4, -R * 0.45, R * 0.3, -R * 0.15, -R * 0.15, R * 1.25); s.addColorStop(0, "rgba(255,255,255,0.12)"); s.addColorStop(0.5, "rgba(0,0,0,0)"); s.addColorStop(1, "rgba(0,4,24,0.75)"); g.fillStyle = s; g.fillRect(-R, -R, 2 * R, 2 * R);
  const b = g.createRadialGradient(0, 0, R * 0.9, 0, 0, R); b.addColorStop(0, "rgba(150,215,255,0)"); b.addColorStop(1, "rgba(170,225,255,0.7)"); g.fillStyle = b; g.fillRect(-R, -R, 2 * R, 2 * R);
  if (calor > 0) { g.globalCompositeOperation = "lighter"; g.fillStyle = `rgba(255,90,20,${0.22 * calor})`; g.fillRect(-R, -R, 2 * R, 2 * R); }
  g.restore();
}

// ---------------------------------------------------------------- las chimeneas, en el borde del planeta
export const FAB = [-152, -118, -84, -50, -20].map((a, i) => ({ a: a * rad, t: Tgases - 0.35 + i * 0.13, i }));
function fabrica(g, e, i) {
  g.save(); g.scale(e, e);
  const cuerpo = (x, y, w, h, a, b) => { const c = g.createLinearGradient(x, 0, x + w, 0); c.addColorStop(0, a); c.addColorStop(1, b); g.fillStyle = c; g.fillRect(x, y, w, h); };
  for (const [x, h] of i % 2 ? [[-34, 118], [6, 92]] : [[-10, 96], [28, 124]]) { cuerpo(x, -h, 24, h, "#e2dcd2", "#756f74"); g.fillStyle = "#d8402f"; g.fillRect(x, -h + 10, 24, 13); g.fillRect(x, -h + 38, 24, 13); g.fillStyle = "#2a2630"; g.fillRect(x - 3, -h - 5, 30, 8); }
  cuerpo(-62, -46, 124, 58, "#b9674a", "#5d2f2c"); g.fillStyle = "#863f35"; for (let j = 0; j < 4; j++) { g.beginPath(); g.moveTo(-62 + j * 31, -46); g.lineTo(-62 + j * 31, -66); g.lineTo(-31 + j * 31, -46); g.fill(); }
  g.fillStyle = "#ffd880"; for (let j = 0; j < 4; j++) g.fillRect(-52 + j * 29, -32, 16, 14);
  g.restore();
}
// el humo: sale de las chimeneas, sube y se va corriendo alrededor
const PUF = {};
function puf(tono) { return (PUF[tono] ??= (() => { const l = k.lienzo(200, 200), g = l.getContext("2d"), r = k.azar(6); for (let i = 0; i < 30; i++) { const a = r() * 6.28, d = r() * 48, x = 100 + Math.cos(a) * d, y = 100 + Math.sin(a) * d, s = 24 + r() * 26, c = g.createRadialGradient(x - s * 0.25, y - s * 0.3, 0, x, y, s); c.addColorStop(0, `rgba(${tono},0.42)`); c.addColorStop(1, `rgba(${tono},0)`); g.fillStyle = c; g.fillRect(0, 0, 200, 200); } return k.fijar(l); })()); }
const humo = (() => { const r = k.azar(17), h = []; for (let i = 0; i < 330; i++) { const q = FAB[i % 5]; h.push({ q, t0: q.t + 0.25 + r() * 1.75, s: 80 + r() * 120, al: 78 + r() * 85, d: (r() > 0.5 ? 1 : -1) * (0.25 + r() * 1.15), w: r() * 6.28, y: r(), lado: r() > 0.5 ? 1 : 0 }); } return h; })();

// ---------------------------------------------------------------- la cobija de lana
// Una tela tejida que cubre todo el planeta y se cierra a su alrededor hasta dejar solo una abertura, como un bebé arropado.
const Q = R * 1.15, C = 520;
const contorno = (g) => { g.beginPath(); for (let i = 0; i <= 120; i++) { const a = (i / 120) * 2 * Math.PI, q = Q * (1 + 0.012 * Math.sin(a * 5 + 1) + 0.009 * Math.sin(a * 9)); g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); };
let TELA;
function hacerTela() {
  const l = k.lienzo(C * 2, C * 2), g = l.getContext("2d"); g.translate(C, C);
  contorno(g); g.save(); g.clip(); g.fillStyle = "#a9401d"; g.fillRect(-C, -C, 2 * C, 2 * C);
  const FR = ["#e8662a", "#e8662a", "#f08a35", "#f08a35", "#fbe3b4", "#c23a22", "#c23a22", "#c23a22", "#fbe3b4", "#f08a35", "#f08a35", "#e8662a"];
  // dos paños que se cruzan delante: las hileras de cada uno van en diagonal, curvadas con la esfera
  const pano = (ang) => { g.save(); g.rotate(ang);
    for (let i = 0; i < 74; i++) { const y0 = -Q * 1.1 + i * 13.5, col = FR[i % FR.length]; for (let j = -34; j <= 34; j++) { const u = j / 34, x = Math.sin(u * 1.5) * Q * 1.12, y = y0 + 70 * (1 - u * u), w = Math.max(5, Math.cos(u * 1.5) * Q * 0.05); g.strokeStyle = k.mezColor(col, "#4a120a", 0.10 + 0.34 * u * u + ((j + i) % 2) * 0.05); g.lineWidth = Math.max(4, w * 0.4); g.lineCap = "round"; g.beginPath(); g.moveTo(x - w * 0.42, y - 7); g.lineTo(x, y + 7); g.lineTo(x + w * 0.42, y - 7); g.stroke(); } }
    g.restore(); };
  pano(-0.5);
  const cruce = () => { g.beginPath(); g.moveTo(-250, -40); g.bezierCurveTo(-190, 170, 20, 260, 190, 470); g.lineTo(700, 600); g.lineTo(700, -700); g.lineTo(-700, -700); g.lineTo(-700, -361); g.closePath(); };
  g.save(); g.shadowColor = "rgba(40,0,0,0.85)"; g.shadowBlur = 38; g.shadowOffsetX = -12; g.shadowOffsetY = 14; cruce(); g.fillStyle = "#a9401d"; g.fill(); g.restore();
  g.save(); cruce(); g.clip(); pano(0.62); g.restore();
  g.lineCap = "round"; g.strokeStyle = "#fbe3b4"; g.lineWidth = 15; g.beginPath(); g.moveTo(-250, -40); g.bezierCurveTo(-190, 170, 20, 260, 190, 470); g.stroke(); g.strokeStyle = "#c23a22"; g.lineWidth = 5; g.stroke();
  for (let i = 4; i < 40; i++) { const u = i / 40, m = 1 - u, x = m ** 3 * -250 + 3 * m * m * u * -190 + 3 * m * u * u * 20 + u ** 3 * 190, y = m ** 3 * -40 + 3 * m * m * u * 170 + 3 * m * u * u * 260 + u ** 3 * 470; g.strokeStyle = "#fbe3b4"; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - 14, y + 16, x - 17 + ((i * 7) % 9), y + 36); g.stroke(); }
  for (const [a, b, c, d] of [[120, 150, 210, 330], [210, 90, 330, 210], [-250, 160, -150, 320], [-300, 40, -330, 170], [250, -120, 360, -60], [-120, 200, -40, 370]]) { g.strokeStyle = "rgba(60,5,5,0.26)"; g.lineWidth = 24; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + c) / 2 + 24, (b + d) / 2, c, d); g.stroke(); g.strokeStyle = "rgba(255,230,185,0.17)"; g.lineWidth = 14; g.beginPath(); g.moveTo(a - 20, b); g.quadraticCurveTo((a + c) / 2 + 2, (b + d) / 2, c - 18, d); g.stroke(); }
  const s = g.createRadialGradient(-Q * 0.4, -Q * 0.4, Q * 0.2, -Q * 0.1, -Q * 0.1, Q * 1.2); s.addColorStop(0, "rgba(255,240,200,0.25)"); s.addColorStop(0.5, "rgba(0,0,0,0)"); s.addColorStop(1, "rgba(40,0,14,0.75)"); g.fillStyle = s; g.fillRect(-C, -C, 2 * C, 2 * C);
  g.restore(); return k.fijar(l);
}
// u: de 0 (abierta del todo) a 1 (cerrada, solo asoma la cara del planeta)
function cobija(g, u, al) {
  TELA ??= hacerTela();
  const ox = mz(0, -18, u), oy = mz(-120, -82, u), rx = mz(Q * 1.35, R * 0.70, u), ry = mz(Q * 1.35, R * 0.63, u);
  const boca = (d, inv) => { for (let i = 0; i <= 90; i++) { const a = ((inv ? -i : i) / 90) * 2 * Math.PI, q = 1 + 0.018 * Math.sin(a * 6 + 1) + 0.012 * Math.sin(a * 11), x = ox + Math.cos(a) * (rx * q + d), y = oy + Math.sin(a) * (ry * q + d); if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.closePath(); };
  g.save(); g.globalAlpha *= al;
  g.save(); g.beginPath(); g.rect(-C, -C, 2 * C, 2 * C); boca(0, true); g.clip("evenodd"); g.drawImage(TELA, -C, -C); g.restore();
  // la sombra que hace sobre el planeta y el borde enrollado, solo dentro de la tela
  g.save(); contorno(g); g.clip();
  g.save(); g.beginPath(); boca(0); g.clip(); for (const [w, a] of [[90, 0.14], [58, 0.2], [30, 0.3]]) { g.strokeStyle = `rgba(20,0,20,${a})`; g.lineWidth = w; g.beginPath(); boca(0); g.stroke(); } g.restore();
  for (const [d, w, c] of [[14, 50, "rgba(60,5,5,0.45)"], [8, 42, "#c23a22"], [2, 27, "#e8662a"], [-3, 9, "rgba(255,232,190,0.65)"]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); boca(d); g.stroke(); }
  g.strokeStyle = "rgba(90,15,10,0.5)"; g.lineWidth = 3.5; for (let i = 0; i < 120; i++) { const a = (i / 120) * 6.2832, c = Math.cos(a), q = Math.sin(a), cc = Math.cos(a + 0.03), qq = Math.sin(a + 0.03); g.beginPath(); g.moveTo(ox + c * (rx - 10), oy + q * (ry - 10)); g.lineTo(ox + cc * (rx + 26), oy + qq * (ry + 26)); g.stroke(); }
  g.restore(); g.restore();
}

export function dibuja(g, t) {
  const cam = k.mira([0, 0, 40], [Math.sin(t * 0.05) * 6, 0, 0]); k.fondo(g, cam); k.estrellas(g, cam, null, estrellas);
  const acerca = su(tr(t, T0 - 0.3, f.t("planeta") + 0.4)), ar = tr(t, ...arropa), cie = su(ar), calor = su(tr(t, arropa[0] + 0.3, arropa[1] + 0.2));
  const apr = 1 - 0.035 * Math.sin(Math.PI * tr(t, arropa[1] - 0.05, arropa[1] + 0.3));
  g.save(); g.translate(540, 1010 + 20 * acerca); const e = mz(0.78, 1.12, acerca); g.scale(e, e);
  const lon0 = -112 + 40 * su(tr(t, T0 - 1.2, Tquema + 0.6)) + 1.6 * (t - T0);
  // el humo de detrás, las chimeneas, la Tierra, el humo de delante
  const pinta = (lado) => {
    for (const h of humo) {
      if (h.lado !== lado) continue; const u = t - h.t0; if (u < 0) continue;
      const w = k.entra(tr(u, 0, 1.5)), a = h.q.a + h.d * w * 1.15, rr = R + 100 + (h.al - 50) * w * 0.75 + 7 * Math.sin(t * 2 + h.w);
      const baja = su(tr(ar, 0.15 + 0.3 * h.y, 0.6 + 0.3 * h.y)), x = Math.cos(a) * rr, y = Math.sin(a) * rr;
      const s = h.s * (0.35 + 0.9 * w), al = 0.5 * tr(u, 0, 0.25) * (1 - baja), c = su(tr(t, Tquema + 0.2, arropa[0] + 0.3));
      if (al < 0.01) continue; g.save(); g.globalAlpha *= al * (1 - c); if (c < 1) g.drawImage(puf(h.y > 0.5 ? "150,142,146" : "104,96,104"), x - s, y - s, 2 * s, 2 * s); g.restore();
      if (c > 0) { g.save(); g.globalAlpha *= al * c; g.drawImage(puf(h.y > 0.5 ? "250,160,86" : "214,92,40"), x - s, y - s, 2 * s, 2 * s); g.restore(); }
    }
  };
  pinta(0);
  for (const q of FAB) { const u = tr(t, q.t, q.t + 0.4); if (u <= 0) continue; const s = k.entra(u) * (1 + 0.18 * Math.sin(Math.PI * u)); g.save(); g.rotate(q.a + Math.PI / 2); g.translate(0, -R + 6); fabrica(g, s * 1.05, q.i); g.restore(); }
  tierra(g, lon0, calor); pinta(1);
  if (cie > 0) { g.save(); g.rotate(0.35 * (1 - cie)); g.scale(apr, apr); cobija(g, cie, tr(cie, 0.02, 0.3)); g.restore(); k.brillo(g, 0, 120, R * 3.6, "255,130,50", 0.28 * calor); }
  g.restore();
  const ve = g.createLinearGradient(0, 0, 0, 600), va = 0.5 * su(tr(t, Tgases, Tquema)); ve.addColorStop(0, `rgba(8,8,24,${va})`); ve.addColorStop(0.75, `rgba(8,8,24,${va})`); ve.addColorStop(1, "rgba(8,8,24,0)"); g.fillStyle = ve; g.fillRect(0, 0, 1080, 600);
  sombraSubtitulos(g, t);
}

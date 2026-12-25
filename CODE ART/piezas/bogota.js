// Bogotá dibujada (pieza): la ciudad con sus torres, el trozo de montaña que la sostiene, la ladera, los cerros con
// Monserrate, las nubes y el cielo. Todo cabe en una escena o por separado:
//   import { ciudad, repisa, montana, cerros, nube, cieloBogota, arbolito } from "#piezas/bogota.js";
//   cieloBogota(g, u)          el cielo entero; u: 0 frío y gris, 1 soleado
//   g.save(); g.translate(x, y); ciudad(g, calido); g.restore();     origen: el centro de su suelo; calido de 0 a 1
//   repisa(g)                  el trozo de montaña bajo la ciudad (mismo origen)
//   cerros(g)                  los cerros, con Monserrate cerca de x = 60; origen: su base
//   montana(g), huella(g, d)   la ladera entera (su línea, `ladera(x)`) y la marca que deja la repisa al bajar d
//   nube(g, i, x, y, ancho, alfa)
import * as k from "#kit";

export const PEND = 0.62, MEDIA = 640;          // la pendiente de la ladera y media anchura de la repisa
// La ladera: y (hacia abajo) de su línea en x.
export const ladera = (x) => PEND * (x + MEDIA);

// ---------------------------------------------------------------- la ciudad (origen: el centro de su suelo)
const SC = 1.5, CW = 1360, CH = 720, SUELO = 640;
function edificio(g, r, x, w, h, col, o = {}) {
  const y = SUELO - h, lado = Math.min(w * 0.28, 22);
  // la cara de sombra, a la derecha
  g.fillStyle = k.mezColor(col, "#10131c", 0.55);
  g.beginPath(); g.moveTo(x + w, y); g.lineTo(x + w + lado, y + lado * 0.45); g.lineTo(x + w + lado, SUELO); g.lineTo(x + w, SUELO); g.fill();
  const b = g.createLinearGradient(x, 0, x + w, 0);
  b.addColorStop(0, k.mezColor(col, "#ffffff", 0.22)); b.addColorStop(1, k.mezColor(col, "#10131c", 0.16));
  g.fillStyle = b; g.fillRect(x, y, w, h);
  if (o.costillas) {
    for (let i = 0; i < o.costillas; i++) { g.fillStyle = i % 2 ? "rgba(20,26,40,0.62)" : "rgba(255,255,255,0.30)"; g.fillRect(x + (w * (i + 0.15)) / o.costillas, y + 12, (w * 0.7) / o.costillas, h); }
  } else {
    const pw = o.pw || 9, ph = o.ph || 12;
    for (let yy = y + 8; yy < SUELO - 8; yy += ph) for (let xx = x + 5; xx < x + w - pw + 2; xx += pw) {
      const q = r();
      g.fillStyle = q > 0.9 ? "rgba(255,226,160,0.95)" : q > 0.55 ? "rgba(30,42,62,0.85)" : "rgba(52,70,96,0.8)";
      g.fillRect(xx, yy, pw * 0.62, ph * 0.55);
    }
  }
  g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(x, y, w, 2);
  if (!o.liso && w > 26) { g.fillStyle = k.mezColor(col, "#10131c", 0.35); g.fillRect(x + w * 0.3, y - 8, w * 0.32, 8); }
}
export function arbolito(g, x, y, s, col = "#2f6b3c") {
  g.fillStyle = k.mezColor(col, "#06120c", 0.55); g.beginPath(); g.arc(x + s * 0.12, y + s * 0.12, s, 0, 6.2); g.fill();
  g.fillStyle = col; g.beginPath(); g.arc(x, y, s * 0.9, 0, 6.2); g.fill();
  g.fillStyle = k.mezColor(col, "#e8f0a0", 0.35); g.beginPath(); g.arc(x - s * 0.28, y - s * 0.32, s * 0.45, 0, 6.2); g.fill();
}
const LADRILLO = ["#b5583a", "#a64b32", "#c46a48", "#9c4a36"], CLARO = ["#c9c3b8", "#aeb4bd", "#d9d2c4", "#8f9aa8"];
function hacerCiudad(tono) {
  const l = k.lienzo(CW * SC, CH * SC), g = l.getContext("2d"), r = k.azar(77);
  g.scale(SC, SC);
  // la fila de atrás, velada por el aire
  for (let x = 40; x < 1290;) { const w = 34 + r() * 40, borde = Math.min(1, Math.min(x - 20, 1330 - x) / 260); edificio(g, r, x, w, 90 + (70 + r() * 150) * borde, r() > 0.5 ? CLARO[(r() * 4) | 0] : LADRILLO[(r() * 4) | 0]); x += w + 6; }
  g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(150,175,205,0.42)"; g.fillRect(0, 0, CW, CH); g.globalCompositeOperation = "source-over";
  // las torres que se reconocen: Bacatá, Colpatria y las Torres del Parque
  edificio(g, r, 268, 74, 395, "#5f8fb5", { pw: 8, ph: 9 }); edificio(g, r, 342, 56, 300, "#6f9dc0", { pw: 8, ph: 9 });
  edificio(g, r, 905, 88, 440, "#dcdad2", { costillas: 11 });
  g.fillStyle = "#c7c4ba"; g.fillRect(918, SUELO - 456, 62, 16); g.fillStyle = "#e33"; g.fillRect(947, SUELO - 500, 3, 44);
  for (const [bx, n, h0] of [[520, 8, 250], [655, 7, 205], [772, 6, 170]])
    for (let i = 0; i < n; i++) edificio(g, r, bx + i * 15, 16, h0 - i * i * 3.2, LADRILLO[i % 2], { pw: 8, ph: 10, liso: true });
  // la fila de en medio
  for (let x = 20; x < 1310;) { const w = 40 + r() * 52, borde = Math.min(1, Math.min(x, 1330 - x) / 200); edificio(g, r, x, w, 60 + (30 + r() * 90) * borde, r() > 0.35 ? LADRILLO[(r() * 4) | 0] : CLARO[(r() * 4) | 0], { pw: 11, ph: 14 }); x += w + 8; }
  // casas de teja y árboles, delante
  for (let x = 12; x < 1300;) {
    const w = 46 + r() * 34, h = 30 + r() * 22, y = SUELO - h;
    g.fillStyle = ["#efe6d2", "#e4c79a", "#d9dfe2", "#e8b9a0"][(r() * 4) | 0]; g.fillRect(x, y, w, h);
    g.fillStyle = "rgba(20,20,40,0.25)"; g.fillRect(x + w * 0.72, y, w * 0.28, h);
    g.fillStyle = "#a8452c"; g.beginPath(); g.moveTo(x - 5, y + 2); g.lineTo(x + w * 0.2, y - 17); g.lineTo(x + w * 0.85, y - 17); g.lineTo(x + w + 5, y + 2); g.fill();
    g.fillStyle = "#33405a"; for (let i = 0; i < 3; i++) g.fillRect(x + 8 + i * (w / 3.4), y + 10, 8, 11);
    x += w + 5;
    if (r() > 0.45) { arbolito(g, x + 8, SUELO - 14, 13 + r() * 7); x += 18; }
  }
  // la luz: fría o cálida, desde la izquierda
  g.globalCompositeOperation = "source-atop";
  const c = g.createLinearGradient(0, 0, CW, CH);
  if (tono === "frio") { c.addColorStop(0, "rgba(120,160,215,0.50)"); c.addColorStop(1, "rgba(40,70,125,0.62)"); }
  else { c.addColorStop(0, "rgba(255,190,90,0.34)"); c.addColorStop(1, "rgba(190,70,40,0.20)"); }
  g.fillStyle = c; g.fillRect(0, 0, CW, CH);
  return k.fijar(l);
}
let CF, CC;
export function ciudad(g, calido) {
  CF ??= hacerCiudad("frio"); CC ??= hacerCiudad("calido");
  g.drawImage(CF, -CW * 0.47, -SUELO * 0.94, CW * 0.94, CH * 0.94);
  if (calido > 0) { g.save(); g.globalAlpha *= calido; g.drawImage(CC, -CW * 0.47, -SUELO * 0.94, CW * 0.94, CH * 0.94); g.restore(); }
}

// ---------------------------------------------------------------- la repisa: el trozo de montaña que baja con la ciudad
let REP;
const PROF = PEND * 2 * MEDIA;
function hacerRepisa() {
  const l = k.lienzo(1400, 940), g = l.getContext("2d"), r = k.azar(5);
  g.translate(700, 40);
  g.beginPath(); g.moveTo(-MEDIA - 20, -4); g.lineTo(MEDIA + 14, -4);
  let y = 0; while (y < PROF - 60) { y += 40 + r() * 50; g.lineTo(MEDIA + 8 - r() * 46 - y * 0.05, Math.min(y, PROF + 6)); }
  for (let x = MEDIA - 70; x > -MEDIA; x -= 46) g.lineTo(x, ladera(x) + 16 + r() * 20);
  g.closePath(); g.save(); g.clip();
  const c = g.createLinearGradient(0, 0, 0, PROF);
  c.addColorStop(0, "#8a5a34"); c.addColorStop(0.12, "#6f4429"); c.addColorStop(0.4, "#59483f"); c.addColorStop(1, "#2c2a2e");
  g.fillStyle = c; g.fillRect(-700, -40, 1400, 940);
  // estratos y piedras
  for (let i = 0; i < 13; i++) { g.strokeStyle = i % 2 ? "rgba(255,210,150,0.12)" : "rgba(0,0,0,0.22)"; g.lineWidth = 5 + r() * 12; g.beginPath(); const y0 = 50 + i * 58; for (let x = -700; x <= 700; x += 40) g.lineTo(x, y0 + Math.sin(x * 0.006 + i) * 16 + r() * 7); g.stroke(); }
  for (let i = 0; i < 90; i++) { const x = -600 + r() * 1230, yy = 30 + r() * 740, s = 6 + r() * 20; g.fillStyle = "rgba(0,0,0,0.3)"; g.beginPath(); g.ellipse(x + 3, yy + 4, s, s * 0.7, r(), 0, 6.2); g.fill(); g.fillStyle = `rgba(${150 + r() * 40},${125 + r() * 30},105,0.6)`; g.beginPath(); g.ellipse(x, yy, s, s * 0.68, r(), 0, 6.2); g.fill(); }
  g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.5; g.drawImage(k.manchas, -700, -40, 1400, 940); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
  const s = g.createLinearGradient(-600, 0, 660, 0); s.addColorStop(0, "rgba(255,200,130,0.14)"); s.addColorStop(1, "rgba(0,0,20,0.45)"); g.fillStyle = s; g.fillRect(-700, -40, 1400, 940);
  g.restore();
  // el pasto del borde, que cuelga
  g.fillStyle = "#3f7a3c"; g.beginPath(); g.moveTo(-MEDIA - 24, -6); g.lineTo(MEDIA + 18, -6);
  for (let x = MEDIA + 18; x > -MEDIA - 24; x -= 11) g.lineTo(x, 12 + r() * 20);
  g.fill(); g.fillStyle = "#86b85a"; g.fillRect(-MEDIA - 20, -7, 2 * MEDIA + 36, 5);
  return k.fijar(l);
}
export function repisa(g) { REP ??= hacerRepisa(); g.drawImage(REP, -700, -40); }

// ---------------------------------------------------------------- la ladera entera, con su bosque
let LAD; const LX = -1900, LY = -900, LW = 4400, LH = 4000, LS = 0.6;
function hacerLadera() {
  const l = k.lienzo(LW * LS, LH * LS), g = l.getContext("2d"), r = k.azar(31);
  g.scale(LS, LS); g.translate(-LX, -LY);
  g.beginPath(); g.moveTo(LX, LY + LH); for (let x = LX; x <= LX + LW; x += 40) g.lineTo(x, ladera(x) + Math.sin(x * 0.011) * (Math.abs(x) > MEDIA ? 14 : 0)); g.lineTo(LX + LW, LY + LH); g.closePath();
  const c = g.createLinearGradient(0, -400, 500, 2200); c.addColorStop(0, "#3d6b52"); c.addColorStop(0.45, "#3b7a3a"); c.addColorStop(1, "#6f9a34"); g.fillStyle = c; g.fill();
  const a = []; for (let i = 0; i < 9000; i++) { const x = LX + r() * LW, y = ladera(x) + 6 + Math.pow(r(), 1.2) * 2700; if (y < LY + LH) a.push([x, y, 13 + r() * 17, r()]); }
  a.sort((p, q) => p[1] - q[1]);
  for (const [x, y, s, q] of a) { const u = k.tramo(y, 0, 1900); arbolito(g, x, y, s * (0.8 + 0.5 * u), k.mezColor(q > 0.5 ? "#2c5f45" : "#35704a", q > 0.5 ? "#5e8f2c" : "#87a83a", u)); }
  return k.fijar(l);
}
// La huella: la tierra al descubierto que deja la repisa al bajar d (solo donde ya no la tapa ella).
export function huella(g, d) {
  if (d < 4) return;
  const r = k.azar(8), x1 = Math.min(MEDIA, d - MEDIA + 60), alto = [];
  for (let x = -MEDIA - 20; x <= MEDIA + 60; x += 30) alto.push(46 + r() * 40);
  g.beginPath(); g.moveTo(-MEDIA - 20, ladera(-MEDIA - 20) - 2); g.lineTo(x1, ladera(x1) - 2);
  for (let i = Math.floor((x1 + MEDIA + 20) / 30); i >= 0; i--) { const x = -MEDIA - 20 + i * 30; g.lineTo(x, ladera(x) + alto[i] * Math.min(1, (x1 - x) / 60 + 0.2)); }
  g.closePath(); g.fillStyle = "#8a5632"; g.fill(); g.strokeStyle = "rgba(50,25,12,0.5)"; g.lineWidth = 8; g.stroke();
}
export function montana(g) { LAD ??= hacerLadera(); g.drawImage(LAD, LX, LY, LW, LH); }

// ---------------------------------------------------------------- los cerros de detrás, con Monserrate
let CER; const EW = 3600, EH = 2600;
const cima = (x) => { const m = 530 * Math.exp(-Math.pow((x - 60) / 330, 2)) + 400 * Math.exp(-Math.pow((x - 820) / 420, 2)) + 430 * Math.exp(-Math.pow((x + 860) / 460, 2)); return -m - 40 - 14 * Math.sin(x * 0.021) - 9 * Math.sin(x * 0.053); };
function hacerCerros() {
  const l = k.lienzo(EW * 0.7, EH * 0.7), g = l.getContext("2d"), r = k.azar(9);
  g.scale(0.7, 0.7); g.translate(EW / 2, 1100);
  g.beginPath(); g.moveTo(-EW / 2, 1500); for (let x = -EW / 2; x <= EW / 2; x += 8) g.lineTo(x, cima(x)); g.lineTo(EW / 2, 1500); g.closePath();
  g.save(); g.clip();
  const c = g.createLinearGradient(0, -800, 0, 700); c.addColorStop(0, "#3f7058"); c.addColorStop(0.5, "#2f5f4a"); c.addColorStop(1, "#5d8a80"); g.fillStyle = c; g.fillRect(-EW / 2, -1100, EW, EH);
  const a = []; for (let i = 0; i < 9500; i++) { const x = -EW / 2 + r() * EW; a.push([x, cima(x) + 4 + r() * 900, 8 + r() * 10, r()]); }
  a.sort((p, q) => p[1] - q[1]);
  for (const [x, y, s, q] of a) { const luz = Math.max(0, Math.min(1, 0.5 + (cima(x - 60) - cima(x + 60)) / 260)); arbolito(g, x, y, s, k.mezColor("#1f4a42", q > 0.5 ? "#4f8a56" : "#447a50", luz)); }
  // el aire los azula hacia abajo
  const v = g.createLinearGradient(0, -700, 0, 200); v.addColorStop(0, "rgba(150,185,210,0.12)"); v.addColorStop(1, "rgba(170,200,220,0.55)"); g.fillStyle = v; g.fillRect(-EW / 2, -1100, EW, EH);
  g.restore();
  // la iglesia de Monserrate, blanca
  g.save(); g.translate(60, cima(60) + 8); g.scale(1.25, 1.25);
  const caja = (x, y, w, h) => { const b = g.createLinearGradient(x, 0, x + w, 0); b.addColorStop(0, "#ffffff"); b.addColorStop(1, "#bcc6d4"); g.fillStyle = b; g.fillRect(x, y, w, h); };
  caja(-62, -34, 92, 36); g.fillStyle = "#a34a33"; g.beginPath(); g.moveTo(-68, -33); g.lineTo(-54, -47); g.lineTo(28, -47); g.lineTo(34, -33); g.fill();
  caja(18, -78, 30, 80); g.fillStyle = "#e9edf2"; g.beginPath(); g.moveTo(15, -77); g.lineTo(33, -108); g.lineTo(51, -77); g.fill();
  g.fillStyle = "#39465c"; g.fillRect(28, -66, 10, 16); g.fillRect(28, -20, 11, 22); for (let i = 0; i < 4; i++) g.fillRect(-52 + i * 17, -24, 7, 13);
  g.fillStyle = "#39465c"; g.fillRect(32, -124, 2.5, 18); g.fillRect(28, -119, 10, 2.5);
  g.restore();
  return k.fijar(l);
}
export function cerros(g) { CER ??= hacerCerros(); g.drawImage(CER, -EW / 2, -1100, EW, EH); }

// ---------------------------------------------------------------- la niebla
const nubes = [];
function hacerNube(sem) {
  const l = k.lienzo(512, 320), g = l.getContext("2d"), r = k.azar(sem);
  for (let i = 0; i < 70; i++) {
    const a = r() * 6.28, d = Math.pow(r(), 0.7), x = 256 + Math.cos(a) * d * 165, y = 170 + Math.sin(a) * d * 72, s = 34 + r() * 52;
    const c = g.createRadialGradient(x, y - s * 0.2, 0, x, y, s); c.addColorStop(0, "rgba(255,255,255,0.20)"); c.addColorStop(1, "rgba(235,243,255,0)");
    g.fillStyle = c; g.fillRect(x - s, y - s, 2 * s, 2 * s);
  }
  return k.fijar(l);
}
export function nube(g, i, x, y, w, al) {
  if (al <= 0.003) return;
  if (!nubes.length) for (let j = 0; j < 4; j++) nubes.push(hacerNube(40 + j));
  g.save(); g.globalAlpha *= Math.min(1, al); g.drawImage(nubes[i % 4], x - w / 2, y - w * 0.31, w, w * 0.62); g.restore();
}

// El cielo de Bogotá: de gris azulado y helado (0) a cálido y despejado (1).
export function cieloBogota(g, u) {
  const c = g.createLinearGradient(0, 0, 0, 1500);
  c.addColorStop(0, k.mezColor("#4f6d94", "#1f6fc4", u)); c.addColorStop(0.55, k.mezColor("#8fa9c6", "#7fc0ea", u)); c.addColorStop(1, k.mezColor("#c3d2e2", "#ffdf9e", u));
  g.fillStyle = c; g.fillRect(0, 0, 1080, 1920);
}

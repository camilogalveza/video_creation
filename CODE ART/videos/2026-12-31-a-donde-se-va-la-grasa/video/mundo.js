// Lo que comparten los planos de este video: la bola de oro (el personaje: la grasa que busca por dónde salir), los resortes
// con que se mueve todo, el cuarto de la balanza (frases 1 y 7) y la caída al mar de globos (fin de la escena 1, principio de la 2).
import * as k from "#kit";
import { v } from "#voz";
import { bola, burbuja, celulaGrasa, resplandor, tejidoGraso } from "#piezas/celulas.js";

const { mez, suave, tramo } = k, { PI, abs, cos, exp, hypot, max, min, sin } = Math, TAU = 6.2832;
export const lim = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);

// ---------------------------------------------------------------- resortes
// Todo lo que pesa se pasa de largo y vuelve. fre: vueltas por segundo; freno: lo rápido que se apaga.
//   llega(t, t0): de 0 a 1 desde t0, pasándose. golpe(t, t0): un empujón que arranca en 0, oscila y se apaga.
export const llega = (t, t0, fre = 3, freno = 8) => { const u = t - t0; return u <= 0 ? 0 : 1 - exp(-u * freno) * cos(u * fre * TAU); };
export const golpe = (t, t0, fre = 3, freno = 5) => { const u = t - t0; return u <= 0 ? 0 : exp(-u * freno) * sin(u * fre * TAU); };

// ---------------------------------------------------------------- la bola de oro
// Los ojos, en el marco de la bola (un círculo de radio r en el origen). mira: [x, y] de −1 a 1; abre: 0 cerrados, 1, 1,2 de susto;
// parpado: 0 a 1, a media asta; cejas: −1 pena, 1 empeño; aprieta: 0 a 1, los cierra con fuerza (> <); rie: 0 a 1, de gusto (^ ^);
// giro: un ángulo: cada pupila da vueltas por su lado (mareo).
export function ojos(g, r, { mira = [0, 0], abre = 1, parpado = 0, cejas = 0, aprieta = 0, rie = 0, giro } = {}) {
  const R = r * 0.285, sep = r * 0.325, X = mira[0] * r * 0.19, Y = -r * 0.06 + mira[1] * r * 0.24;
  for (const l of [-1, 1]) {
    const x = X + l * sep * (1 - 0.1 * abs(mira[0])), e = R * (1 + 0.07 * l * mira[0]), a = abre * (1 - aprieta) * (1 - rie), mx = giro === undefined ? mira[0] : 0.85 * cos(giro * l), my = giro === undefined ? mira[1] : 0.85 * sin(giro * l);
    g.save(); g.translate(x, Y);
    if (a < 0.16) {
      g.strokeStyle = "#3A1703"; g.lineWidth = r * 0.075; g.lineCap = g.lineJoin = "round"; g.beginPath();
      if (aprieta > 0.5) { g.moveTo(l * e * 0.7, -e * 0.62); g.lineTo(-l * e * 0.62, 0); g.lineTo(l * e * 0.7, e * 0.55); }
      else if (rie > 0.5) { g.moveTo(-e * 0.85, e * 0.34); g.quadraticCurveTo(0, -e * 1.15, e * 0.85, e * 0.34); }
      else { g.moveTo(-e * 0.8, 0); g.quadraticCurveTo(0, e * 0.5, e * 0.8, 0); }
      g.stroke(); g.restore(); continue;
    }
    const rx = e * (0.94 + 0.06 * a), ry = e * 1.2 * a;
    g.fillStyle = "rgba(92,38,2,0.42)"; g.beginPath(); g.ellipse(r * 0.012, r * 0.025, rx * 1.12, ry * 1.1, 0, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, TAU); const b = g.createRadialGradient(-rx * 0.3, -ry * 0.4, 0, 0, 0, max(rx, ry) * 1.1); b.addColorStop(0, "#FFFFFF"); b.addColorStop(0.66, "#FFFBEF"); b.addColorStop(1, "#D9B98A"); g.fillStyle = b; g.fill(); g.clip();
    const p = e * 0.62, px = mx * rx * 0.42 - l * rx * 0.08, py = my * ry * 0.42;
    g.fillStyle = "#6B2E05"; g.beginPath(); g.arc(px, py, p, 0, TAU); g.fill(); g.fillStyle = "#160802"; g.beginPath(); g.arc(px, py, p * 0.8, 0, TAU); g.fill();
    const c = g.createRadialGradient(px + p * 0.2, py + p * 0.5, 0, px + p * 0.2, py + p * 0.5, p * 0.7); c.addColorStop(0, "rgba(255,166,40,0.75)"); c.addColorStop(1, "rgba(255,150,30,0)"); g.fillStyle = c; g.beginPath(); g.arc(px, py, p * 0.8, 0, TAU); g.fill();
    g.fillStyle = "#FFFFFF"; g.beginPath(); g.arc(px - p * 0.32, py - p * 0.36, p * 0.3, 0, TAU); g.fill(); g.beginPath(); g.arc(px + p * 0.34, py + p * 0.3, p * 0.13, 0, TAU); g.fill();
    // el párpado: la misma piel dorada
    const baja = -ry * 1.2 + ry * (1.45 * parpado + 0.5 * max(0, cejas) + 0.3 * max(0, -cejas));
    if (baja > -ry * 1.15) { g.save(); g.rotate(l * (cejas > 0 ? 0.36 : 0.42) * cejas * -1); const q = g.createLinearGradient(0, baja - e * 0.9, 0, baja); q.addColorStop(0, "#FFC843"); q.addColorStop(0.8, "#F49E16"); q.addColorStop(1, "#8F4604"); g.fillStyle = "rgba(70,26,0,0.3)"; g.fillRect(-rx * 2, -ry * 3, rx * 4, ry * 3 + baja + r * 0.035); g.fillStyle = q; g.fillRect(-rx * 2, -ry * 3, rx * 4, ry * 3 + baja); g.restore(); }
    g.restore();
  }
}
// La bola: r, su radio; ang, sx, sy: aplastada o estirada hacia una dirección; cara: lo de los ojos, o false; halo: su luz.
export function oro(g, { x = 0, y = 0, r = 60, ang = 0, sx = 1, sy = 1, cara = {}, halo = 1, al = 1, t = 0 } = {}) {
  if (al <= 0.003 || r < 1) return;
  g.save(); g.globalAlpha *= al; resplandor(g, x, y, r * 2.9, 0.62 * halo, "255,160,30"); bola(g, x, y, r, "grasa", 1, sx, sy, ang);
  g.translate(x, y); g.rotate(ang); g.scale(sx, sy); g.rotate(-ang);
  for (const [a, b, c, f] of [[-0.5, 0.46, 0.1, 0], [0.42, 0.6, 0.13, 2], [0.02, 0.72, 0.07, 4], [0.66, -0.3, 0.07, 1]]) burbuja(g, (a + 0.03 * sin(t * 5 + f)) * r, (b + 0.04 * sin(t * 6 + f * 2)) * r, c * r, { al: 0.85, tono: "dentro" });
  if (cara) ojos(g, r, cara); g.restore();
}
// Su estela: por dónde venía. P: puntos [x, y] del más viejo al de ahora; r: el ancho al final.
export function estela(g, P, r, al = 1) {
  const n = P.length - 1; if (n < 2 || al <= 0.003) return; let L = 0; for (let i = 1; i <= n; i++) L += hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (L < r * 0.5) return;
  g.save(); g.lineCap = g.lineJoin = "round"; g.globalAlpha *= al * lim((L - r * 0.5) / (r * 1.5));
  for (const [q, c] of [[1, "rgba(255,150,20,0.10)"], [0.72, "rgba(255,184,31,0.16)"], [0.36, "rgba(255,232,150,0.22)"]]) { g.strokeStyle = c; for (let i = 1; i <= n; i++) { g.lineWidth = max(1, 2 * r * q * Math.pow(i / n, 0.8)); g.beginPath(); g.moveTo(...P[i - 1]); g.lineTo(...P[i]); g.stroke(); } }
  g.restore();
}

// Un rastro ancho y liso, de luz de oro, para cuando va grande. P, igual que en estela.
export function rastro(g, P, r, al = 1) {
  const n = P.length - 1, q = (i) => P[max(0, min(n, i))], S = []; if (n < 2 || al <= 0.003) return; for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) { const u = j / 6, [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)], f = (m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * u + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * u * u + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * u * u * u); S.push([f(0), f(1)]); } S.push([...P[n]]);
  const N = S.length - 1, A = [], B = []; for (let i = 0; i <= N; i++) { const a = S[max(0, i - 1)], b = S[min(N, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, w = Math.pow(i / N, 0.75); A.push([S[i][0], S[i][1], (-(b[1] - a[1]) / l) * w, ((b[0] - a[0]) / l) * w]); } B.push(...A.slice().reverse());
  g.save(); g.globalCompositeOperation = "screen"; g.globalAlpha *= al; for (const [f, c, o] of [[1, "255,140,20", 0.26], [0.7, "255,176,46", 0.34], [0.34, "255,232,160", 0.5]]) { const d = g.createLinearGradient(...P[0], ...P[n]); d.addColorStop(0, `rgba(${c},0)`); d.addColorStop(0.45, `rgba(${c},${o * 0.4})`); d.addColorStop(1, `rgba(${c},${o})`); g.fillStyle = d; g.beginPath(); for (const [x, y, a, b] of A) g.lineTo(x + a * r * f, y + b * r * f); for (const [x, y, a, b] of B) g.lineTo(x - a * r * f, y - b * r * f); g.closePath(); g.fill(); } g.restore();
}

// ---------------------------------------------------------------- el cuarto de la balanza
// Una cocina de noche, desenfocada: azulejos verde azulado, una lámpara cálida a la izquierda y la ventana azul a la derecha.
// cam: { s, x, y } (el punto del mundo que queda en el centro de la imagen, y la escala). oro: cuánta luz da lo dorado (0 a 1).
export const ponCam = (g, c) => { g.translate(540, 960); g.scale(c.s, c.s); g.translate(-c.x, -c.y); };
const MESA = 1462; // dónde empieza la mesa, en el mundo de la balanza (que apoya en y = 1640)
let PARED, LUZ;
const pared = () => (PARED ??= (() => {
  const E = 0.5, W = 1800, H = 2200, l = k.lienzo(W * E, H * E), g = l.getContext("2d"), r = k.azar(41); g.scale(E, E);
  const f = g.createLinearGradient(0, 0, 0, H); f.addColorStop(0, "#04100f"); f.addColorStop(1, "#0a2a28"); g.fillStyle = f; g.fillRect(0, 0, W, H); g.filter = "blur(3.5px)";
  for (let j = 0; j < 17; j++) for (let i = 0; i < 14; i++) { const x = i * 134 - 20, y = j * 134 - 10, b = r(); k.redondo(g, x + 3, y + 3, 128, 128, 12); const q = g.createLinearGradient(x, y, x + 110, y + 134); q.addColorStop(0, k.mezColor("#1f7d74", "#33a294", b)); q.addColorStop(0.45, k.mezColor("#0f5350", "#176661", b)); q.addColorStop(1, k.mezColor("#08302f", "#0c403d", b)); g.fillStyle = q; g.fill(); g.fillStyle = `rgba(190,255,240,${0.05 + 0.2 * b * b})`; g.beginPath(); g.moveTo(x + 14, y + 12); g.lineTo(x + 84, y + 12); g.lineTo(x + 14, y + 74); g.closePath(); g.fill(); }
  // la ventana, con la noche fuera
  g.filter = "blur(9px)"; k.redondo(g, 1180, 250, 560, 900, 26); g.fillStyle = "#06222a"; g.fill(); for (const [x, y] of [[1206, 276], [1470, 276], [1206, 714], [1470, 714]]) { const q = g.createLinearGradient(x, y, x, y + 410); q.addColorStop(0, "#1a3f86"); q.addColorStop(1, "#2f6fb0"); g.fillStyle = q; g.fillRect(x, y, 244, 410); }
  g.filter = "blur(4px)"; for (let i = 0; i < 26; i++) { const x = 1220 + r() * 480, y = 800 + r() * 300, q = 7 + r() * 15; g.fillStyle = ["rgba(255,205,120,0.75)", "rgba(255,160,90,0.7)", "rgba(190,225,255,0.6)"][(r() * 3) | 0]; g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); }
  g.filter = "none"; g.globalCompositeOperation = "screen"; const a = g.createRadialGradient(210, 560, 0, 210, 560, 1150); a.addColorStop(0, "rgba(255,176,92,0.62)"); a.addColorStop(0.3, "rgba(240,130,52,0.3)"); a.addColorStop(1, "rgba(160,70,20,0)"); g.fillStyle = a; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = "source-over"; const s = g.createLinearGradient(0, 0, 0, 900); s.addColorStop(0, "rgba(2,12,12,0.86)"); s.addColorStop(0.55, "rgba(2,12,12,0.6)"); s.addColorStop(1, "rgba(2,12,12,0)"); g.fillStyle = s; g.fillRect(0, 0, W, 900);
  return k.fijar(l);
})());
const luzOro = () => (LUZ ??= (() => { const l = k.lienzo(640), g = l.getContext("2d"); g.filter = "blur(7px)"; g.drawImage(k.tenir(k.ruido(512, 83, 7, 2, "luz"), "rgb(255,176,56)"), 0, 0, 640, 640); g.globalCompositeOperation = "lighter"; g.drawImage(k.tenir(k.ruido(512, 83, 7, 2, "luz"), "rgb(255,150,40)"), 0, 0, 640, 640); g.filter = "none"; g.globalCompositeOperation = "destination-in"; const q = g.createRadialGradient(320, 320, 40, 320, 320, 316); q.addColorStop(0, "rgba(0,0,0,1)"); q.addColorStop(0.5, "rgba(0,0,0,0.75)"); q.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = q; g.fillRect(0, 0, 640, 640); return k.fijar(l); })());
export function cuarto(g, cam, { t = 0, oro: L = 1, mece = 0 } = {}) {
  const p = 0.55, s = 1 + (cam.s - 1.3) * p; g.save(); g.translate(540, 960); g.scale(s, s); g.translate(-(cam.x - 540) * p, -(cam.y - 800) * p);
  g.drawImage(pared(), -900, -1120, 1800, 2200);
  // la luz que atraviesa lo dorado y baila en la pared
  if (L > 0.01) { resplandor(g, 0, 60, 980, 0.75 * L, "255,150,30"); g.save(); g.globalCompositeOperation = "screen"; g.globalAlpha *= 0.8 * L; k.girado(g, luzOro(), 90 * mece, 60 + 20 * sin(t * 1.7), 1750, 0.3 + 0.06 * sin(t * 1.1) + 0.14 * mece); g.restore(); }
  g.restore();
  // la mesa: pulida, recoge la luz dorada
  g.save(); ponCam(g, cam); const m = g.createLinearGradient(0, MESA, 0, MESA + 560); m.addColorStop(0, "#0c2f2d"); m.addColorStop(0.12, "#0a2422"); m.addColorStop(1, "#040d0d"); g.fillStyle = m; g.fillRect(-900, MESA, 2900, 1200); g.fillStyle = "rgba(190,255,236,0.3)"; g.fillRect(-900, MESA, 2900, 3);
  g.beginPath(); g.rect(-900, MESA, 2900, 1200); g.clip(); g.translate(540, 1660); g.scale(1, 0.3); resplandor(g, 0, 0, 950, 0.16 + 0.75 * L, "255,164,50"); resplandor(g, -760, -200, 620, 0.4, "255,150,80"); g.restore();
  // motas en el aire
  const r = k.azar(7); for (let i = 0; i < 26; i++) { const z = 0.3 + r() * r() * 1.4, x = (r() * 1400 + 30 * sin(t * 0.7 + i)) % 1300 - 110, y = ((r() * 2100 - t * 22 * z) % 2100 + 2100) % 2100 - 90; k.brillo(g, x, y, 10 + 60 * z, "255,190,90", (0.1 + 0.3 * L) * (0.5 + 0.5 * sin(t * 1.9 + i * 2)) / (0.6 + z)); }
  // los bordes, más oscuros
  const q = g.createRadialGradient(540, 980, 560, 540, 960, 1230); q.addColorStop(0, "rgba(2,8,8,0)"); q.addColorStop(1, "rgba(2,8,8,0.78)"); g.fillStyle = q; g.fillRect(0, 0, 1080, 1920);
}

// ---------------------------------------------------------------- la caída al mar de globos
// Al atravesar la piel se ve, chiquito y muy abajo, un mar de globos dorados; se cae hacia él. escala de la caída en cada segundo:
// la usan el final de la escena 1 y el principio de la 2, para que el paso de una a otra no se note.
const T2 = v.frase(2).fin;
export const Tpiel = T2 + 0.3;                          // cuándo se atraviesa la piel
export const POR_E = 0.036;                             // escala del mar por cada unidad de escala del cuerpo de vidrio
export const caida = k.curva([[T2 - 0.06, Math.log(1.36 * POR_E)], [T2 + 0.06, Math.log(1.47 * POR_E)], [T2 + 0.18, Math.log(3 * POR_E)], [T2 + 0.3, Math.log(8.5 * POR_E)], [T2 + 0.42, Math.log(15 * POR_E)], [T2 + 0.68, Math.log(18.5 * POR_E)], [v.frase(3).t("globos"), Math.log(1.22)]], 0, 0.3);
const TROZO = k.fijar(k.lienzo(1080, 1920));
// Alrededor del tejido vivo, más globos con su misma trama (352 × 296), cada uno una foto: así no hay costuras.
let FOTOS; const fotos = () => (FOTOS ??= Array.from({ length: 6 }, (_, i) => { const l = k.lienzo(330), c = l.getContext("2d"); celulaGrasa(c, { x: 165, y: 165, r: 148, t: 1.7 * i, semilla: i + 3 }); return k.fijar(l); }));
const LEJOS = (() => {
  const z = k.azar(110), suyo = {}; for (let f = -1; f < 8; f++) for (let i = -1; i < 4; i++) { const x = 30 + i * 352 + (f & 1 ? 176 : 0) + (z() - 0.5) * 96, y = 20 + f * 296 + (z() - 0.5) * 84, r = 212 * (0.92 + 0.2 * z()); z(); z(); suyo[`${f},${i}`] = { x, y, r }; }   // los sitios de tejidoGraso (semilla 1)
  const r = k.azar(57), L = []; for (let f = -11; f < 19; f++) for (let i = -12; i < 16; i++) { const q = suyo[`${f},${i}`] || { x: 30 + i * 352 + (f & 1 ? 176 : 0) + (r() - 0.5) * 130, y: 20 + f * 296 + (r() - 0.5) * 110, r: 212 * (0.84 + 0.36 * r()) }; if (q.x < 230 || q.x > 850 || q.y < 230 || q.y > 1690) L.push({ x: q.x - 540, y: q.y - 960, r: q.r, n: (r() * 6) | 0, k: suyo[`${f},${i}`] ? r() * 0.3 : r() }); } return L.sort((a, b) => a.k - b.k);
})();
let SOMBRA; const sombra = () => (SOMBRA ??= (() => { const l = k.lienzo(128), c = l.getContext("2d"), q = c.createRadialGradient(64, 64, 30, 64, 64, 64); q.addColorStop(0, "rgba(36,12,0,0.75)"); q.addColorStop(0.5, "rgba(36,12,0,0.34)"); q.addColorStop(1, "rgba(36,12,0,0)"); c.fillStyle = q; c.fillRect(0, 0, 128, 128); return k.fijar(l); })());
const ORLA = 130; function borde(c) { c.globalCompositeOperation = "destination-in"; for (const [x0, y0, x1, y1] of [[0, 0, ORLA, 0], [1080, 0, 1080 - ORLA, 0], [0, 0, 0, ORLA], [0, 1920, 0, 1920 - ORLA]]) { const q = c.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, "rgba(0,0,0,0)"); q.addColorStop(1, "rgba(0,0,0,1)"); c.fillStyle = q; c.fillRect(0, 0, 1080, 1920); } c.globalCompositeOperation = "source-over"; }
// Globos sueltos más arriba, que pasan de largo junto a la cámara al caer.
const SUELTOS = (() => { const r = k.azar(91); return Array.from({ length: 13 }, (_, i) => { const a = i * 2.4 + r() * 0.7, d = 430 + 480 * r(); return { x: cos(a) * d * 0.85, y: sin(a) * d * 1.3, h: 0.5 + 1.9 * ((i * 0.618) % 1), r: 110 + 90 * r() }; }).sort((a, b) => a.h - b.h); })();
// El mar visto desde la altura que toque: en el centro, el mismo tejido de la escena 2, vivo.
export function marDeGlobos(g, t, { escala = exp(caida(t)), x = 540, y = 960, op = {}, sueltos = 1 } = {}) {
  g.save(); g.fillStyle = "#3a1a03"; g.fillRect(-300, -300, 1680, 2520); g.translate(x, y); g.scale(escala, escala); const lejos = escala < 1.3, F = fotos();
  if (lejos) for (const c of LEJOS) { const R = c.r * 1.115; if (abs(c.x) - R > 700 / escala || abs(c.y) - R > 1080 / escala) continue; g.drawImage(F[c.n], c.x - R, c.y - R, R * 2, R * 2); }
  const c = TROZO.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, 1080, 1920); tejidoGraso(c, { t, vena: false, velo: 0, ...op }); if (lejos) borde(c); g.drawImage(TROZO, -540, -960); g.restore();
  // hondo: la luz está en el centro y los bordes se pierden
  const q = g.createRadialGradient(x, y, 160, x, y, 1080); q.addColorStop(0, "rgba(255,200,90,0.16)"); q.addColorStop(0.35, "rgba(70,26,0,0.06)"); q.addColorStop(1, "rgba(34,12,0,0.86)"); g.fillStyle = q; g.fillRect(-300, -300, 1680, 2520);
  if (sueltos) for (const s of SUELTOS) { const d = 1 / escala - s.h * 0.8; if (d < 0.1 || d > 2.6) continue; const R = s.r / d, X = x + s.x / d, Y = y + s.y / d; if (X < -R || X > 1080 + R || Y < -R || Y > 1920 + R) continue; const al = lim((2.6 - d) * 3) * lim((d - 0.1) * 8) * sueltos; g.save(); g.globalAlpha *= al; g.drawImage(sombra(), X - R * 1.3, Y - R * 1.2, R * 3, R * 3); g.restore(); bola(g, X, Y, R, "grasa", al); }
}

// ---------------------------------------------------------------- la bola, hecha gas
// Después del fogonazo: la misma, pero ahora es una burbuja dorada, transparente y temblorosa, con los mismos ojos. Se usa como oro().
export function gas(g, { x = 0, y = 0, r = 60, ang = 0, sx = 1, sy = 1, cara = {}, halo = 1, al = 1, t = 0 } = {}) {
  if (al <= 0.003 || r < 1) return; const b = 0.035 * sin(t * 9), p = 0.02 * sin(t * 6.3 + 1);
  g.save(); g.globalAlpha *= al; resplandor(g, x, y, r * 2.5, 0.75 * halo, "255,170,40"); g.translate(x, y); g.rotate(ang); g.scale(sx * (1 + b), sy * (1 - b)); g.rotate(p - ang);
  let d = g.createRadialGradient(-r * 0.12, -r * 0.16, r * 0.1, 0, 0, r); d.addColorStop(0, "rgba(255,226,140,0.3)"); d.addColorStop(0.55, "rgba(255,190,60,0.38)"); d.addColorStop(0.82, "rgba(255,168,30,0.62)"); d.addColorStop(0.94, "rgba(255,214,110,0.95)"); d.addColorStop(1, "rgba(255,244,200,0.9)"); g.fillStyle = d; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
  burbuja(g, 0, 0, r, { al: 0.9 }); for (const [a, c, e, f] of [[-0.42, 0.56, 0.12, 0], [0.3, 0.68, 0.16, 2], [0.66, 0.34, 0.09, 4]]) burbuja(g, (a + 0.05 * sin(t * 4 + f)) * r, (c - 0.06 * ((t * 0.9 + f) % 1)) * r, e * r, { al: 0.9 });
  if (cara) ojos(g, r, cara); g.restore();
}
// La sombra cálida de arriba en las escenas de oro: ahí van los subtítulos. hondo: 1, cuando el oro lo baña todo.
export function techo(g, al = 1, hondo = 0) { if (al <= 0) return; const q = g.createLinearGradient(0, 0, 0, 980); for (const [u, a, b] of [[0, 0.8, 0.94], [0.4, 0.66, 0.89], [0.51, 0.52, 0.8], [0.62, 0.3, 0.52], [0.74, 0.12, 0.24], [0.87, 0.03, 0.07], [1, 0, 0]]) q.addColorStop(u, `rgba(30,10,0,${mez(a, b, hondo) * al})`); g.fillStyle = q; g.fillRect(-40, -40, 1160, 1020); }

// ---------------------------------------------------------------- donde vive la bola: un globo de grasa, y ella dentro, en su aceite
const F3 = v.frase(3), T3 = F3.inicio - 0.04, Tglo = F3.t("globos");
// lo que mide en pantalla mientras caemos hacia él
export const radioCasa = (t) => (t < T3 ? 165 * (exp(caida(t)) / exp(caida(T3))) ** 1.15 : 455 / (1 + 1.758 * (1 - tramo(t, T3, Tglo))));
// lo que se inclina la superficie del aceite (lo mismo que hace celulaGrasa con semilla 1)
export const inclina = (t, mece = 1) => mece * (0.13 * sin(t * 2.3 + 2.399) + 0.05 * sin(t * 3.9 + 4.798));
// b: la bola, en radios del globo: x, y (desde el centro), r, sx, sy, ang, cara
export function casa(g, { x = 540, y = 1000, r = 430, t = 0, lleno = 1, hunde = 0, mece = 1, sx = 1, sy = 1, al = 1, b = {}, encima } = {}) {
  if (al <= 0.003 || r < 3) return; g.save(); g.globalAlpha *= al; g.drawImage(sombra(), x - r * 1.3, y - r * 1.15, r * 2.85, r * 2.85); g.translate(x, y); g.scale(sx, sy); g.translate(-x, -y);
  const c = celulaGrasa(g, { x, y, r: r / (0.29 + 0.71 * lleno ** 0.75), lleno, hunde, mece, t, semilla: 1 }), q = (b.r ?? 0.4) * r, X = x + (b.x ?? 0) * r, Y = y + (b.y ?? 0.06) * r;
  g.save(); g.clip(c.contorno); dentroDe(g, { ...b, x: X, y: Y, r: q, t }); encima?.(g, { x, y, r, nivel: (u) => y + r * (mez(-0.18, -0.66, lleno) + hunde * 0.12 + inclina(t, mece) * u) }); g.restore();
  g.restore();
}
// Mientras caemos: ella, tan tranquila en su globo, hasta que nos ve venir
export function caeCasa(g, t, { b = {}, ...o } = {}) { const u = tramo(t, T3, Tglo), R = radioCasa(t); casa(g, { x: 540 + 30 * sin(t * 2.1) * (1 - u), y: 985 + 25 * u + 16 * sin(t * 1.7) * (1 - u), r: R, t, al: tramo(t, Tpiel + 0.06, Tpiel + 0.2), b: { x: 0.07 * sin(t * 1.9), y: 0.1 + 0.05 * sin(t * 2.7), ang: 0.3, sx: 1 + 0.03 * sin(t * 5), sy: 1 - 0.03 * sin(t * 5), cara: { mira: [0.5 * sin(t * 1.3 + 2), 0.1], abre: 1, parpado: 0.3 }, ...b }, ...o }); }
// la bola metida en aceite: una sombra de oro oscuro la separa, y el aceite la tiñe por debajo
export function dentroDe(g, { x, y, r, t = 0, sx = 1, sy = 1, ang = 0, cara = {}, al = 1 }) {
  g.save(); g.globalAlpha *= al; const S = g.createRadialGradient(x, y + r * 0.1, r * 0.7, x, y + r * 0.1, r * 1.5); S.addColorStop(0, "rgba(120,48,0,0.62)"); S.addColorStop(0.45, "rgba(130,56,0,0.3)"); S.addColorStop(1, "rgba(140,60,0,0)"); g.fillStyle = S; g.fillRect(x - r * 1.6, y - r * 1.5, r * 3.2, r * 3.2);
  oro(g, { x, y, r, t, sx, sy, ang, cara: false, halo: 0 }); g.translate(x, y); g.rotate(ang); g.scale(sx, sy); g.rotate(-ang); g.lineWidth = r * 0.035; g.strokeStyle = "rgba(255,244,196,0.75)"; g.beginPath(); g.arc(0, 0, r * 0.985, 0, TAU); g.stroke(); if (cara) ojos(g, r, cara); g.restore();
}

export { mez, suave, tramo };

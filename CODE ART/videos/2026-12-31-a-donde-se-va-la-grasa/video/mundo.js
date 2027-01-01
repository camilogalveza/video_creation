// Lo que comparten los planos de este video: la bola de oro (el personaje: la grasa que busca por dónde salir), los resortes
// con que se mueve todo, el cuarto de la balanza (frases 1 y 7) y la caída al mar de globos (fin de la escena 1, principio de la 2).
import * as k from "#kit";
import { v } from "#voz";
import { bola, burbuja, resplandor, tejidoGraso } from "#piezas/celulas.js";

const { mez, suave, tramo } = k, { abs, cos, exp, hypot, max, min, sin } = Math, TAU = 6.2832;
export const lim = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);

// ---------------------------------------------------------------- resortes
// Todo lo que pesa se pasa de largo y vuelve. fre: vueltas por segundo; freno: lo rápido que se apaga.
//   llega(t, t0): de 0 a 1 desde t0, pasándose. golpe(t, t0): un empujón que arranca en 0, oscila y se apaga.
export const llega = (t, t0, fre = 3, freno = 8) => { const u = t - t0; return u <= 0 ? 0 : 1 - exp(-u * freno) * cos(u * fre * TAU); };
export const golpe = (t, t0, fre = 3, freno = 5) => { const u = t - t0; return u <= 0 ? 0 : exp(-u * freno) * sin(u * fre * TAU); };

// ---------------------------------------------------------------- la bola de oro
// Los ojos, en el marco de la bola (un círculo de radio r en el origen). mira: [x, y] de −1 a 1; abre: 0 cerrados, 1, 1,2 de susto;
// parpado: 0 a 1, a media asta; cejas: −1 pena, 1 empeño; aprieta: 0 a 1, los cierra con fuerza (> <).
function ojos(g, r, { mira = [0, 0], abre = 1, parpado = 0, cejas = 0, aprieta = 0, guina = 0 } = {}) {
  const R = r * 0.285, sep = r * 0.325, X = mira[0] * r * 0.24, Y = -r * 0.06 + mira[1] * r * 0.26;
  for (const l of [-1, 1]) {
    const x = X + l * sep * (1 - 0.1 * abs(mira[0])), e = R * (1 + 0.07 * l * mira[0]), a = abre * (1 - aprieta);
    g.save(); g.translate(x, Y);
    if (a < 0.16) {
      g.strokeStyle = "#3A1703"; g.lineWidth = r * 0.075; g.lineCap = g.lineJoin = "round"; g.beginPath();
      if (aprieta > 0.5) { g.moveTo(l * e * 0.7, -e * 0.62); g.lineTo(-l * e * 0.62, 0); g.lineTo(l * e * 0.7, e * 0.55); }
      else { g.moveTo(-e * 0.8, 0); g.quadraticCurveTo(0, e * 0.5, e * 0.8, 0); }
      g.stroke(); g.restore(); continue;
    }
    const rx = e * (0.94 + 0.06 * a), ry = e * 1.2 * a;
    g.fillStyle = "rgba(92,38,2,0.42)"; g.beginPath(); g.ellipse(r * 0.012, r * 0.025, rx * 1.12, ry * 1.1, 0, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, TAU); const b = g.createRadialGradient(-rx * 0.3, -ry * 0.4, 0, 0, 0, max(rx, ry) * 1.1); b.addColorStop(0, "#FFFFFF"); b.addColorStop(0.66, "#FFFBEF"); b.addColorStop(1, "#D9B98A"); g.fillStyle = b; g.fill(); g.clip();
    const p = e * 0.62, px = mira[0] * rx * 0.42 - l * rx * 0.08, py = mira[1] * ry * 0.42;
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

// ---------------------------------------------------------------- el cuarto de la balanza
// Una cocina de noche, desenfocada: azulejos verde azulado, una lámpara cálida a la izquierda y la ventana azul a la derecha.
// cam: { s, x, y } (el punto del mundo que queda en el centro de la imagen, y la escala). oro: cuánta luz da lo dorado (0 a 1).
export const ponCam = (g, c) => { g.translate(540, 960); g.scale(c.s, c.s); g.translate(-c.x, -c.y); };
const MESA = 1462; // dónde empieza la mesa, en el mundo de la balanza (que apoya en y = 1640)
let PARED, LUZ;
const pared = () => (PARED ??= (() => {
  const E = 0.5, W = 1800, H = 2200, l = k.lienzo(W * E, H * E), g = l.getContext("2d"), r = k.azar(41); g.scale(E, E);
  const f = g.createLinearGradient(0, 0, 0, H); f.addColorStop(0, "#04100f"); f.addColorStop(1, "#0a2a28"); g.fillStyle = f; g.fillRect(0, 0, W, H); g.filter = "blur(5px)";
  for (let j = 0; j < 15; j++) for (let i = -1; i < 12; i++) { const x = i * 176 + (j & 1 ? 88 : 0), y = j * 150, b = r(); k.redondo(g, x + 6, y + 6, 164, 138, 20); const q = g.createLinearGradient(x, y, x + 120, y + 150); q.addColorStop(0, k.mezColor("#19605a", "#2a8076", b)); q.addColorStop(0.5, k.mezColor("#0f4643", "#155450", b)); q.addColorStop(1, "#092f2e"); g.fillStyle = q; g.fill(); g.strokeStyle = `rgba(170,255,235,${0.1 + 0.16 * b})`; g.lineWidth = 5; g.beginPath(); g.moveTo(x + 24, y + 12); g.lineTo(x + 150, y + 12); g.stroke(); }
  // la ventana, con la noche fuera
  g.filter = "blur(9px)"; k.redondo(g, 1180, 250, 560, 900, 26); g.fillStyle = "#06222a"; g.fill(); for (const [x, y] of [[1206, 276], [1470, 276], [1206, 714], [1470, 714]]) { const q = g.createLinearGradient(x, y, x, y + 410); q.addColorStop(0, "#1a3f86"); q.addColorStop(1, "#2f6fb0"); g.fillStyle = q; g.fillRect(x, y, 244, 410); }
  g.filter = "blur(4px)"; for (let i = 0; i < 26; i++) { const x = 1220 + r() * 480, y = 800 + r() * 300, q = 7 + r() * 15; g.fillStyle = ["rgba(255,205,120,0.75)", "rgba(255,160,90,0.7)", "rgba(190,225,255,0.6)"][(r() * 3) | 0]; g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); }
  g.filter = "none"; g.globalCompositeOperation = "screen"; const a = g.createRadialGradient(210, 560, 0, 210, 560, 1150); a.addColorStop(0, "rgba(255,176,92,0.62)"); a.addColorStop(0.3, "rgba(240,130,52,0.3)"); a.addColorStop(1, "rgba(160,70,20,0)"); g.fillStyle = a; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = "source-over"; const s = g.createLinearGradient(0, 0, 0, 900); s.addColorStop(0, "rgba(2,12,12,0.86)"); s.addColorStop(0.55, "rgba(2,12,12,0.6)"); s.addColorStop(1, "rgba(2,12,12,0)"); g.fillStyle = s; g.fillRect(0, 0, W, 900);
  return k.fijar(l);
})());
const luzOro = () => (LUZ ??= k.tenir(k.ruido(512, 83, 6, 3, "luz"), "rgb(255,180,60)"));
export function cuarto(g, cam, { t = 0, oro: L = 1, mece = 0 } = {}) {
  const p = 0.55, s = 1 + (cam.s - 1.3) * p; g.save(); g.translate(540, 960); g.scale(s, s); g.translate(-(cam.x - 540) * p, -(cam.y - 800) * p);
  g.drawImage(pared(), -900, -1120, 1800, 2200);
  // la luz que atraviesa lo dorado y baila en la pared
  if (L > 0.01) { resplandor(g, 0, 60, 980, 0.75 * L, "255,150,30"); g.save(); g.globalCompositeOperation = "screen"; g.globalAlpha *= 0.4 * L; g.beginPath(); g.arc(0, 40, 760, 0, TAU); g.clip(); k.girado(g, luzOro(), 90 * mece, 30 + 20 * sin(t * 1.7), 1900, 0.3 + 0.05 * sin(t * 1.1) + 0.12 * mece); g.restore(); const q = g.createRadialGradient(0, 40, 300, 0, 40, 790); q.addColorStop(0, "rgba(4,22,20,0)"); q.addColorStop(1, `rgba(4,22,20,${0.5 * L})`); g.fillStyle = q; g.beginPath(); g.arc(0, 40, 800, 0, TAU); g.fill(); }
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
export const Tpiel = v.frase(2).fin + 0.38;             // cuándo se atraviesa la piel
export const caida = k.claves([[Tpiel - 0.2, Math.log(0.16)], [Tpiel + 0.05, Math.log(0.42)], [Tpiel + 0.45, Math.log(0.62)], [v.frase(3).t("globos"), Math.log(1.5)]]);
const MAR = k.fijar(k.lienzo(1080, 1920));
// El mar visto desde la altura que toque: un solo dibujo del tejido, repetido en espejo para que llene la imagen.
export function marDeGlobos(g, t, { escala = exp(caida(t)), x = 540, y = 960, gira = 0, op = {} } = {}) {
  const c = MAR.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; tejidoGraso(c, { t, vena: false, velo: 0, ...op });
  g.save(); g.translate(x, y); g.rotate(gira); g.scale(escala, escala); const nx = Math.ceil(0.5 + 620 / escala / 1080), ny = Math.ceil(0.5 + 1120 / escala / 1920) - 0;
  for (let j = -ny; j <= ny; j++) for (let i = -nx; i <= nx; i++) { if (hypot(max(0, abs(i) - 0.5) * 1080, max(0, abs(j) - 0.5) * 1920) * escala > 1180) continue; g.save(); g.translate(i * 1080, j * 1920); g.scale(i & 1 ? -1.002 : 1.002, j & 1 ? -1.002 : 1.002); g.drawImage(MAR, -540, -960); g.restore(); }
  g.restore();
}
export { mez, suave, tramo };

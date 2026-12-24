// «Envíaselo a ese amigo que todavía sale con chaqueta, por si acaso.»
// El amigo, con chaqueta gruesa, gorro y bufanda, sudando al sol frente a la ciudad. En «por si acaso» abre el paraguas...
// y llega la niebla del primer segundo: el video vuelve a empezar.
import * as k from "#kit";
import { v } from "#voz";
import { sombraSubtitulos } from "#piezas/subtitulos.js";
import { ciudad, cerros, nube, cieloBogota } from "../mundo.js";

const { suave: su, tramo: tr, mez: mz } = k;
const f = v.frase(10), T0 = f.inicio;
export const desde = (w) => w.frase(10).inicio;
export const Tcha = f.t("chaqueta"), abre = [f.t("por") - 0.02, f.t("por") + 0.34], niebla = [f.t("acaso") + 0.1, 48.4];
const gotas = (() => { const r = k.azar(92); return Array.from({ length: 26 }, (_, i) => ({ l: i % 2 ? 1 : -1, t0: T0 + 0.2 + i * 0.105, a: r(), s: 8 + r() * 6 })); })();
const jir = (() => { const r = k.azar(3); return Array.from({ length: 34 }, (_, i) => ({ a: r() * 6.28, d: 0.25 + r() * 0.9, z: r(), i, s: 0.7 + r() * 0.8 })); })();

function paraguas(g, u) {                                   // origen: la mano; u: 0 cerrado, 1 abierto
  g.fillStyle = "#3a2a22"; k.redondo(g, -9, -40, 18, 110, 9); g.fill(); g.fillStyle = "#c9ced6"; g.fillRect(-5, -760, 10, 730);
  const W = mz(46, 500, u), H = mz(400, 215, u), y0 = -760, base = y0 + H, N = 6, C = ["#ffcf33", "#2f6fd0", "#e0362c"];
  for (let i = 0; i < N; i++) { const a = mz(-1, 1, i / N), b = mz(-1, 1, (i + 1) / N), sx = (q) => Math.sin(q * 1.5708) * W; g.beginPath(); g.moveTo(0, y0); g.quadraticCurveTo(sx(a) * 0.86, y0 + H * 0.1, sx(a), base); g.quadraticCurveTo((sx(a) + sx(b)) / 2, base - 34 * u, sx(b), base); g.quadraticCurveTo(sx(b) * 0.86, y0 + H * 0.1, 0, y0); const m = g.createLinearGradient(-W, 0, W, 0), c = C[i % 3]; m.addColorStop(0, k.mezColor(c, "#ffffff", 0.22)); m.addColorStop(1, k.mezColor(c, "#0a0a28", 0.42)); g.fillStyle = m; g.fill(); g.strokeStyle = "rgba(20,10,30,0.4)"; g.lineWidth = 4; g.stroke(); }
  g.fillStyle = "#c9ced6"; g.fillRect(-4, y0 - 34, 8, 40);
}
function amigo(g, t) {                                      // origen: el centro del cuello
  const resp = Math.sin(t * 4.2) * 5;
  // la chaqueta acolchada
  const cuerpo = () => { g.beginPath(); g.moveTo(-108, -6); g.bezierCurveTo(-250, 20, -352, 90, -372, 260 + resp); g.lineTo(-410, 900); g.lineTo(410, 900); g.lineTo(372, 260 + resp); g.bezierCurveTo(352, 90, 250, 20, 108, -6); g.closePath(); };
  cuerpo(); const m = g.createLinearGradient(-380, 0, 380, 0); m.addColorStop(0, "#3f7fd6"); m.addColorStop(0.45, "#2358ab"); m.addColorStop(1, "#102a5e"); g.fillStyle = m; g.fill(); g.save(); cuerpo(); g.clip();
  for (let i = 0; i < 9; i++) { const y = 96 + i * 92 + resp * 0.5; g.strokeStyle = "rgba(5,14,46,0.5)"; g.lineWidth = 9; g.beginPath(); g.moveTo(-430, y + 26); g.quadraticCurveTo(-200, y + 52, 0, y + 20); g.quadraticCurveTo(200, y + 52, 430, y + 26); g.stroke(); g.strokeStyle = "rgba(190,220,255,0.24)"; g.lineWidth = 15; g.beginPath(); g.moveTo(-430, y + 46); g.quadraticCurveTo(-200, y + 72, 0, y + 40); g.quadraticCurveTo(200, y + 72, 430, y + 46); g.stroke(); }
  for (const s of [-1, 1]) { g.strokeStyle = "rgba(5,14,46,0.55)"; g.lineWidth = 12; g.beginPath(); g.moveTo(s * 236, 200); g.quadraticCurveTo(s * 262, 420, s * 250, 900); g.stroke(); }
  g.restore(); g.fillStyle = "#0c1c42"; g.fillRect(-8, 60, 16, 840); g.fillStyle = "#cfd6e0"; for (let y = 70; y < 900; y += 17) g.fillRect(-6 + ((y / 17) % 2) * 5, y, 7, 8);
  // la cabeza
  const p = g.createRadialGradient(-45, -190, 20, 0, -150, 190); p.addColorStop(0, "#f0b88e"); p.addColorStop(0.7, "#d08d62"); p.addColorStop(1, "#96573a"); g.fillStyle = "#b8744e"; g.fillRect(-52, -70, 104, 90);
  for (const s of [-1, 1]) { g.fillStyle = "#c27d56"; g.beginPath(); g.ellipse(s * 132, -148, 25, 36, 0, 0, 6.28); g.fill(); }
  g.fillStyle = p; g.beginPath(); g.moveTo(-132, -200); g.bezierCurveTo(-140, -70, -84, -14, 0, -14); g.bezierCurveTo(84, -14, 140, -70, 132, -200); g.bezierCurveTo(120, -300, -120, -300, -132, -200); g.fill();
  for (const s of [-1, 1]) { const q = g.createRadialGradient(s * 82, -104, 0, s * 82, -104, 46); q.addColorStop(0, "rgba(255,70,50,0.6)"); q.addColorStop(1, "rgba(255,70,50,0)"); g.fillStyle = q; g.fillRect(s * 82 - 46, -150, 92, 92); }
  // los ojos miran al sol y vuelven; parpadea
  const mirar = 9 * Math.sin((t - T0) * 1.7), par = Math.max(k.pulso(t, T0 + 0.8, 0.06), k.pulso(t, T0 + 2.35, 0.06), k.pulso(t, T0 + 3.3, 0.06)), sus = tr(t, abre[0], abre[1]);
  for (const s of [-1, 1]) { g.save(); g.translate(s * 53, -160); g.scale(1, 1 - 0.9 * par); g.fillStyle = "#fff"; g.beginPath(); g.ellipse(0, 0, 25, 27, 0, 0, 6.28); g.fill(); g.fillStyle = "#2c1a14"; g.beginPath(); g.arc(mirar * (1 - sus), 3 - 11 * sus, 13.5, 0, 6.28); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(mirar * (1 - sus) - 4, -2 - 11 * sus, 4.5, 0, 6.28); g.fill(); g.restore(); g.strokeStyle = "#33201a"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); g.moveTo(s * 28, -207 - 8 * (1 - sus)); g.quadraticCurveTo(s * 55, -219, s * 84, -200 + 7 * (1 - sus)); g.stroke(); }
  g.strokeStyle = "rgba(120,60,36,0.75)"; g.lineWidth = 9; g.beginPath(); g.moveTo(4, -140); g.quadraticCurveTo(22, -110, -4, -106); g.stroke();
  // la boca: apretada de calor; sonríe con el paraguas
  g.strokeStyle = "#6d2b22"; g.lineWidth = 10; g.beginPath(); g.moveTo(-36, -70); if (sus < 0.5) { g.quadraticCurveTo(-18, -82, 0, -70); g.quadraticCurveTo(18, -58, 36, -70); } else g.quadraticCurveTo(0, -70 + 36 * (sus - 0.3), 36, -70); g.stroke();
  // la bufanda
  const b = g.createLinearGradient(-150, 0, 150, 0); b.addColorStop(0, "#f05a3c"); b.addColorStop(1, "#8f1f1c"); g.fillStyle = b; g.save(); g.translate(76, 20); g.rotate(-0.1); k.redondo(g, -44, 0, 92, 270, 18); g.fill(); g.fillStyle = "#ffe0a8"; for (const y of [176, 214]) g.fillRect(-44, y, 92, 16); g.restore(); g.fillStyle = b; k.redondo(g, -154, -46, 308, 92, 44); g.fill(); g.strokeStyle = "rgba(90,10,10,0.4)"; g.lineWidth = 6; for (let x = -120; x < 140; x += 34) { g.beginPath(); g.moveTo(x, -38); g.quadraticCurveTo(x + 12, 0, x - 4, 38); g.stroke(); }
  // el gorro de lana, con orejeras
  const c = g.createLinearGradient(-150, 0, 150, 0); c.addColorStop(0, "#f7ead0"); c.addColorStop(1, "#b08d63"); g.fillStyle = c;
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 146, -232); g.quadraticCurveTo(s * 170, -130, s * 128, -88); g.quadraticCurveTo(s * 98, -120, s * 112, -232); g.fill(); }
  g.beginPath(); g.moveTo(-148, -222); g.bezierCurveTo(-154, -390, -50, -418, 0, -418); g.bezierCurveTo(50, -418, 154, -390, 148, -222); g.closePath(); g.fill(); g.save(); g.clip(); for (const [y, w, q] of [[-300, 24, "#c23a22"], [-340, 10, "#2358ab"]]) { g.strokeStyle = q; g.lineWidth = w; g.beginPath(); g.moveTo(-170, y + 14); for (let i = 0; i <= 20; i++) g.lineTo(-170 + i * 17, y + (i % 2 ? -10 : 10)); g.stroke(); } g.restore();
  g.fillStyle = "#e4cfa6"; k.redondo(g, -156, -256, 312, 48, 22); g.fill(); g.strokeStyle = "rgba(110,75,40,0.45)"; g.lineWidth = 5; for (let x = -138; x < 150; x += 21) { g.beginPath(); g.moveTo(x, -250); g.lineTo(x, -214); g.stroke(); } g.fillStyle = "#c23a22"; { const q = k.azar(5); for (let i = 0; i < 40; i++) { const a = q() * 6.28, d = q() * 38; g.fillStyle = q() > 0.5 ? "#d8482c" : "#a92c1d"; g.beginPath(); g.arc(Math.cos(a) * d, -430 + Math.sin(a) * d, 13, 0, 6.28); g.fill(); } }
  // el sudor
  const seco = 1 - tr(t, niebla[0], niebla[0] + 0.3);
  for (const q of gotas) { const u = (t - q.t0) / 0.75; if (u < 0 || u > 1) continue; const x = q.l * mz(104 + q.a * 14, 150 + q.a * 90, u), y = -196 + q.a * 50 - 60 * u + 230 * u * u; g.fillStyle = `rgba(150,220,255,${0.95 * seco * (1 - u * u)})`; g.beginPath(); g.moveTo(x, y - q.s * 2); g.quadraticCurveTo(x + q.s * 1.3, y + q.s * 0.4, x, y + q.s); g.quadraticCurveTo(x - q.s * 1.3, y + q.s * 0.4, x, y - q.s * 2); g.fill(); }
}

export function dibuja(g, t) {
  const ni = su(tr(t, ...niebla)), z = 1 + 0.05 * su(tr(t, T0 - 0.3, abre[0])), en = k.entra(tr(t, T0 - 0.25, T0 + 0.4));
  cieloBogota(g, 1 - 0.85 * ni);
  k.brillo(g, 850, 660, 1300, "255,196,96", 0.85 * (1 - ni)); if (ni < 1) { g.save(); g.globalAlpha = 1 - ni; const s = g.createRadialGradient(850, 660, 0, 850, 660, 96); s.addColorStop(0, "#fffbe6"); s.addColorStop(0.7, "#ffe27a"); s.addColorStop(1, "#ffb52e"); g.fillStyle = s; g.beginPath(); g.arc(850, 660, 96, 0, 6.2832); g.fill(); g.restore(); }
  for (let i = 0; i < 5; i++) nube(g, i, ((i * 350 + t * 26) % 1700) - 280, 660 + (i % 2) * 110, 620, 0.5);
  g.save(); g.translate(540, 1200); g.scale(z, z); g.translate(-540, -1200);
  g.save(); g.translate(300, 1330); g.scale(1.05, 1.05); cerros(g); g.restore();
  g.save(); g.translate(540, 1500); g.scale(1.25, 1.25); ciudad(g, 1 - 0.9 * ni); g.restore();
  // el mirador: un muro bajo de piedra
  const m = g.createLinearGradient(0, 1490, 0, 1920); m.addColorStop(0, "#e2c9a4"); m.addColorStop(1, "#8d6f58"); g.fillStyle = m; g.fillRect(-60, 1490, 1200, 500); g.fillStyle = "#f5e3c4"; g.fillRect(-60, 1478, 1200, 26); const r = k.azar(6); for (let y = 0; y < 5; y++) for (let x = -1; x < 9; x++) { g.fillStyle = `rgba(${r() > 0.5 ? "255,240,210" : "70,40,30"},${0.06 + r() * 0.12})`; g.fillRect(x * 150 + (y % 2) * 70, 1508 + y * 86, 144, 80); }
  g.save(); g.translate(500, 1190 + 700 * (1 - en)); g.scale(0.98, 0.98);
  // el brazo levantado con el paraguas sale por la derecha
  const sube = k.entra(tr(t, abre[0] - 0.55, abre[0] - 0.1)), ab = k.entra(tr(t, ...abre)), reb = ab + 0.07 * Math.sin(Math.PI * tr(t, abre[1] - 0.12, abre[1] + 0.2)), hx = 330, hy = mz(900, 175, sube);
  if (sube > 0) { g.save(); g.translate(hx, hy); g.rotate(mz(0.22, -0.42, ab)); paraguas(g, reb); g.restore(); }
  amigo(g, t);
  if (sube > 0) { g.lineCap = "round"; const br = 620 * (1 - sube), manga = (dx, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(286 + dx, 196 + br * 0.4); g.quadraticCurveTo(500 + dx, 560 + br, hx + 12 + dx, hy + 104); g.stroke(); };
    manga(0, 146, "#0c1f4c"); manga(-3, 132, "#1d4c98"); manga(-34, 26, "rgba(150,195,255,0.26)"); g.lineCap = "butt"; g.strokeStyle = "rgba(5,14,46,0.45)"; g.lineWidth = 9; for (const [x, y, a] of [[352, 306, 0.5], [398, 392, 0.2], [392, 330 + 40, -0.5]]) { g.save(); g.translate(x, y + br * 0.8); g.rotate(a - 0.5); g.beginPath(); g.moveTo(-60, 0); g.quadraticCurveTo(0, 16, 60, 0); g.stroke(); g.restore(); } g.lineCap = "round"; g.fillStyle = "#8f1f1c"; k.redondo(g, hx - 50, hy - 40, 104, 98, 42); g.fill(); g.fillStyle = "#e0503a"; for (let i = 0; i < 4; i++) { k.redondo(g, hx - 54, hy - 36 + i * 22, 88, 25, 12); g.fill(); } }
  g.restore(); g.restore();
  // la niebla helada del principio
  if (ni > 0) { g.fillStyle = `rgba(150,180,215,${0.42 * ni})`; g.fillRect(0, 0, 1080, 1920); for (const j of jir) { const q = (((j.z + (t - 48.48) * 0.55) % 1) + 1) % 1, e = 0.35 + 2.4 * q * q; nube(g, j.i, 540 + Math.cos(j.a) * j.d * 700 * e, 1120 + Math.sin(j.a) * j.d * 800 * e, 860 * j.s * e, 0.95 * Math.sin(Math.PI * q) * ni); } }
  const ve = g.createLinearGradient(0, 0, 0, 620), a = 0.34 + 0.24 * ni; ve.addColorStop(0, `rgba(20,46,92,${a})`); ve.addColorStop(0.7, `rgba(20,46,92,${a - 0.04})`); ve.addColorStop(1, "rgba(20,46,92,0)"); g.fillStyle = ve; g.fillRect(0, 0, 1080, 620);
  sombraSubtitulos(g, t);
}

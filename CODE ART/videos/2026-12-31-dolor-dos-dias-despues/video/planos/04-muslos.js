// «Subir cuesta y bajar es facilísimo. ¿Y qué muslo dolió después? ¡El que bajaba!» (11,58-17,50)
// Los dos muslos por dentro, de frente, con su cara. El de la cinta celeste empuja hacia arriba: aprieta los dientes, suda, echa vapor. El
// de la naranja baja el cuerpo silbando, con gafas de sol. Pasan dos días por la ventana, redobla el tambor, se miran… y se enciende el
// naranja. El celeste baila.
import { Path2D } from "@napi-rs/canvas";
import * as k from "#kit";
import { v } from "#voz";
import { cara } from "#piezas/bichos.js";
import { persona, pisaFrente, POSES } from "#piezas/persona.js";
import { volumen } from "#piezas/pintura.js";
import { CELESTE, LOOK, NARANJA } from "../laboratorio.js";
import { golpe, late, lim, llega, rayo, tono } from "../mundo.js";

const { mez, suave, tramo } = k, { abs, cos, exp, max, min, sin, PI } = Math, F = v.frase(4), T0 = F.inicio - 0.02, Tcu = F.t("cuesta"), Tbj = F.t("bajar"), Tfa = F.t("facilísimo"), Ty = F.t("Y", 2), Tmu = F.t("muslo"), Tdo = F.t("dolió"), Tde = F.t("después"), Tel = F.t("El"), Tba = F.t("bajaba"), FIN = v.frase(5).inicio - 0.02;
export const desde = () => T0;
export const aprieta = Tcu - 0.1, gafas = Tbj + 0.06, silba = Tfa + 0.02, dias = Ty - 0.02, redoble = [Ty + 0.06, Tel], enciende = Tba - 0.02, corte = FIN;

// el muslo por dentro, de frente. Medidas: y por el hueso, de la cadera (0) a la rodilla (355); x hacia fuera
const P = (s) => new Path2D(s), FUERA = P("M -71 -6 C -88 80 -90 180 -84 240 C -76 284 -56 316 -48 352 L 47 352 C 56 318 78 286 90 250 C 100 170 98 80 80 -6 Z");
const QUAD = P("M -8 26 C -44 40 -66 96 -68 160 C -70 204 -72 236 -64 264 C -58 288 -40 300 -24 304 L -15 336 L 15 336 L 22 300 C 40 288 56 262 62 222 C 70 168 64 88 40 46 C 28 26 8 20 -8 26 Z");
function muslo(g, M, s, e, { luz = 0, color = "255,90,40", pal, c, mira, t, semilla, gafa = 0, gafaY = 0, gafaX = 0, foco = 0, tiembla = 0, mirada }) {
  g.save(); g.translate(M.x, M.y); g.rotate(M.ang); g.scale(s * e, e);
  // el vidrio: oscuro, con el filo encendido
  { const q = g.createLinearGradient(0, -6, 0, 352); q.addColorStop(0, "rgba(6,20,24,0)"); q.addColorStop(0.12, "rgba(6,20,24,0.9)"); q.addColorStop(0.9, "rgba(6,20,24,0.9)"); q.addColorStop(1, "rgba(6,20,24,0.35)"); g.fillStyle = q; g.fill(FUERA); } let d = g.createLinearGradient(-90, 0, 80, 0); d.addColorStop(0, "rgba(120,220,230,0.34)"); d.addColorStop(0.16, "rgba(120,220,230,0.04)"); d.addColorStop(0.84, "rgba(120,220,230,0.04)"); d.addColorStop(1, "rgba(210,255,120,0.3)"); g.fillStyle = d; g.fill(FUERA); for (const [w, al] of [[10, 0.14], [3, 0.8]]) { d = g.createLinearGradient(0, 0, 0, 352); d.addColorStop(0, "rgba(160,236,242,0)"); d.addColorStop(0.16, "rgba(160,236,242,0)"); d.addColorStop(0.4, `rgba(165,238,244,${al})`); d.addColorStop(0.92, `rgba(165,238,244,${al})`); d.addColorStop(1, "rgba(160,236,242,0)"); g.strokeStyle = d; g.lineWidth = w; g.stroke(FUERA); }
  // el hueso, apenas, y la rodilla
  g.fillStyle = "rgba(232,213,174,0.5)"; g.beginPath(); g.ellipse(0, 350, 25, 22, 0, 0, 6.2832); g.fill();
  g.save(); g.scale(1 + 0.05 * tiembla, 1 - 0.03 * tiembla); if (luz > 0.02) for (const [r, a] of [[210, 0.5], [130, 0.6]]) k.brillo(g, 0, 170, r, color, a * luz);
  volumen(g, QUAD, ["#FF9A86", tono("#E2403C", "#FF5A2A", luz), tono("#6E0F1B", "#A81608", luz)], { caja: [-72, 22, 66, 336], hondo: 34, brillo: 0.5, dentro: (g) => {
    g.lineCap = "round"; for (let i = -9; i <= 9; i++) { const x = i * 7.6; g.strokeStyle = i % 2 ? "rgba(90,8,20,0.3)" : "rgba(255,190,170,0.22)"; g.lineWidth = i % 2 ? 2.4 : 1.8; g.beginPath(); g.moveTo(x * 0.28, 24); g.bezierCurveTo(x * 1.1, 90, x * 1.16, 220, x * 0.3, 312); g.stroke(); }
    g.strokeStyle = "rgba(80,6,18,0.4)"; g.lineWidth = 4; for (const [a, b] of [[-26, -34], [26, 32]]) { g.beginPath(); g.moveTo(a * 0.5, 50); g.bezierCurveTo(b * 1.1, 130, b * 1.05, 220, a * 0.55, 292); g.stroke(); }
    d = g.createLinearGradient(0, 284, 0, 340); d.addColorStop(0, "rgba(255,240,214,0)"); d.addColorStop(0.5, "rgba(255,240,214,0.85)"); d.addColorStop(1, "rgba(236,214,176,1)"); g.fillStyle = d; g.beginPath(); g.moveTo(-26, 340); g.quadraticCurveTo(-12, 300, 0, 276); g.quadraticCurveTo(12, 300, 26, 340); g.fill(); } });
  // la cinta de la frente, del color de su media
  g.save(); g.clip(QUAD); const B = P("M -76 80 Q 0 98 76 80 L 76 106 Q 0 124 -76 106 Z"); d = g.createLinearGradient(-66, 0, 66, 0); d.addColorStop(0, pal[0]); d.addColorStop(0.35, pal[1]); d.addColorStop(1, pal[2]); g.fillStyle = "rgba(60,4,14,0.4)"; g.save(); g.translate(0, 5); g.fill(B); g.restore(); g.fillStyle = d; g.fill(B); g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 3; g.beginPath(); g.moveTo(-76, 88); g.quadraticCurveTo(0, 106, 76, 88); g.stroke(); g.restore();
  g.scale(s, 1); g.scale(0.76, 0.76); cara(g, { x: 0, y: 212, e: 0.98, cara: c, mira, t, semilla });
  if (gafa > 0) { g.save(); g.globalAlpha *= lim(gafa * 3); g.translate(gafaX, 210 + gafaY); g.rotate(gafaY * 0.004 + gafaX * 0.012); for (const q of [-1, 1]) { g.fillStyle = "#14161C"; k.redondo(g, q * 40 - 37, -28, 74, 56, 20); g.fill(); d = g.createLinearGradient(q * 40 - 30, -26, q * 40 + 30, 26); d.addColorStop(0, "#5A4A7C"); d.addColorStop(0.5, "#FF8D4A"); d.addColorStop(1, "#FFD37A"); g.fillStyle = d; k.redondo(g, q * 40 - 31, -22, 62, 44, 15); g.fill(); g.fillStyle = "rgba(255,255,255,0.5)"; g.beginPath(); g.moveTo(q * 40 - 20, 14); g.lineTo(q * 40 - 4, -18); g.lineTo(q * 40 + 6, -18); g.lineTo(q * 40 - 10, 14); g.fill(); } g.strokeStyle = "#14161C"; g.lineWidth = 8; g.beginPath(); g.moveTo(-6, -12); g.quadraticCurveTo(0, -20, 6, -12); g.moveTo(-76, -14); g.lineTo(-96, -20); g.moveTo(76, -14); g.lineTo(96, -20); g.stroke(); g.restore(); }
  g.restore();
  if (foco) { const so = 0.66 * Math.max(0, -foco), q = g.createLinearGradient(0, -6, 0, 352); q.addColorStop(0, "rgba(3,10,14,0)"); q.addColorStop(0.2, `rgba(3,10,14,${so})`); q.addColorStop(0.72, `rgba(3,10,14,${so})`); q.addColorStop(0.97, "rgba(3,10,14,0)"); g.fillStyle = q; g.fill(FUERA); if (foco > 0) { g.save(); g.clip(FUERA); g.globalCompositeOperation = "screen"; k.brillo(g, 0, 170, 190, pal === CELESTE ? "130,225,255" : "255,180,100", 0.5 * foco); g.restore(); } }
  g.restore();
}
function gota(g, x, y, r, al = 1) { g.save(); g.globalAlpha *= al; const d = g.createLinearGradient(x - r, y - r, x + r, y + r); d.addColorStop(0, "#EAF6FF"); d.addColorStop(0.5, "#79B9FF"); d.addColorStop(1, "#2460C0"); g.fillStyle = d; g.beginPath(); g.moveTo(x, y - r * 1.9); g.quadraticCurveTo(x + r * 1.1, y - r * 0.2, x + r, y + r * 0.25); g.arc(x, y + r * 0.25, r, 0, PI); g.quadraticCurveTo(x - r * 1.1, y - r * 0.2, x, y - r * 1.9); g.fill(); g.fillStyle = "rgba(255,255,255,0.9)"; g.beginPath(); g.ellipse(x - r * 0.35, y, r * 0.18, r * 0.36, 0.3, 0, 6.2832); g.fill(); g.restore(); }
function nota(g, x, y, e, al, ang) { g.save(); g.translate(x, y); g.rotate(ang); g.scale(e, e); g.globalAlpha *= al; g.fillStyle = g.strokeStyle = "#FFE3BE"; g.lineWidth = 6; g.lineCap = "round"; g.beginPath(); g.ellipse(0, 20, 13, 10, -0.4, 0, 6.2832); g.fill(); g.beginPath(); g.moveTo(11, 18); g.lineTo(11, -28); g.quadraticCurveTo(24, -22, 28, -6); g.stroke(); g.restore(); }
// la ventana: dos días enteros pasan por detrás. u: 0 a 2 (días)
function cielo(g, t, u) {
  const dia = 0.5 + 0.5 * cos(u * 2 * PI), X0 = -20, Y0 = 560, W = 1120, H = 640; let d = g.createLinearGradient(0, Y0, 0, Y0 + H); d.addColorStop(0, k.mezColor("#0A1030", "#3E93C4", dia)); d.addColorStop(0.7, k.mezColor("#1C2A66", "#A9DDE8", dia)); d.addColorStop(1, k.mezColor("#33407C", "#FFE2B0", dia)); g.fillStyle = d; g.fillRect(X0, Y0, W, H);
  if (dia < 0.6) { const r = k.azar(5); for (let i = 0; i < 46; i++) { const x = r() * 1080, y = Y0 + r() * H * 0.8, s = 1.5 + 2.6 * r(); g.fillStyle = `rgba(255,255,255,${(0.6 - dia) * 1.4 * (0.5 + 0.5 * sin(t * 3 + i))})`; g.beginPath(); g.arc(x, y, s, 0, 6.2832); g.fill(); } }
  for (const [f, luna] of [[0, 0], [0.5, 1]]) { const q = (((u + 0.5 - f) % 1) + 1) % 1, a = PI * (q * 1.9 - 0.45), x = 540 - 560 * cos(a), y = Y0 + H * 0.98 - 520 * sin(a); if (sin(a) < -0.2) continue; k.brillo(g, x, y, luna ? 170 : 300, luna ? "200,215,255" : "255,214,120", 0.75); g.fillStyle = luna ? "#F3F4FF" : "#FFE9A6"; g.beginPath(); g.arc(x, y, luna ? 50 : 66, 0, 6.2832); g.fill(); if (luna) { g.fillStyle = "rgba(160,172,214,0.55)"; for (const [a1, b1, r1] of [[-14, -12, 11], [16, 8, 14], [-8, 20, 8]]) { g.beginPath(); g.arc(x + a1, y + b1, r1, 0, 6.2832); g.fill(); } } }
  // los cerros y el marco
  g.fillStyle = k.mezColor("#0C1634", "#3F7C62", dia); g.beginPath(); g.moveTo(-20, 1200); g.lineTo(-20, 1080); g.quadraticCurveTo(160, 960, 330, 1070); g.quadraticCurveTo(520, 1150, 700, 1040); g.quadraticCurveTo(900, 930, 1100, 1060); g.lineTo(1100, 1200); g.fill();
  return dia;
}
export function dibuja(g, t) {
  const u = 2 * suave(tramo(t, dias, Tde + 0.1)), pasa = suave(tramo(t, dias - 0.06, dias + 0.1)) * (1 - suave(tramo(t, Tde + 0.02, Tde + 0.26))), ap = suave(tramo(t, T0, aprieta + 0.12)) * (1 - suave(tramo(t, Tbj - 0.14, Tbj + 0.1))), ba = suave(tramo(t, Tbj - 0.06, Tbj + 0.16)) * (1 - suave(tramo(t, Ty - 0.1, Ty + 0.08))), du = max(0, t - enciende), on = t > enciende ? 1 - 0.3 * exp(-du * 3) * (0.5 + 0.5 * sin(du * 40)) : 0, fiesta = suave(tramo(t, enciende + 0.26, enciende + 0.5)), rd = suave(tramo(t, redoble[0], redoble[0] + 0.2)) * (1 - suave(tramo(t, Tel - 0.06, Tel + 0.06))), lado = Math.floor((t - redoble[0]) * mez(3, 7.5, tramo(t, redoble[0], Tel))) % 2;
  const E = 2.16, temblor = ap * sin(t * 70) * 3.5, sacude = 20 * golpe(t, enciende, 8, 5), sube = -58 * suave(tramo(t, T0, Tcu + 0.28)) + 92 * suave(tramo(t, Tbj, Tfa + 0.3)) - 34 * suave(tramo(t, Ty - 0.1, Ty + 0.2)), z = k.claves([[T0, 1.1], [Tcu, 1], [Ty - 0.1, 1], [Tel, 1.13], [enciende - 0.02, 1.13], [enciende + 0.12, 1.24], [FIN - 0.3, 1.2], [FIN, 1.34]])(t), fx = mez(540, 640, suave(tramo(t, enciende - 0.1, enciende + 0.16)));
  g.save(); g.translate(540 + sacude, 1040 + sacude * 0.5); g.scale(z, z); g.translate(-fx, -1040);
  // el cuarto: la pared con su ventana grande
  let d = g.createLinearGradient(0, 300, 0, 1920); d.addColorStop(0, "#0E2328"); d.addColorStop(0.5, "#1C454B"); d.addColorStop(1, "#16373B"); g.fillStyle = d; g.fillRect(-300, -200, 1700, 2400); const dia = cielo(g, t, u); g.fillStyle = `rgba(6,16,26,${0.62 - 0.5 * pasa})`; g.fillRect(-300, 540, 1700, 680); d = g.createLinearGradient(0, 540, 0, 574); d.addColorStop(0, "#DDB27C"); d.addColorStop(1, "#7A4E28"); g.fillStyle = d; g.fillRect(-300, 540, 1700, 26); g.fillStyle = "#9A6A3A"; g.fillRect(-300, 1196, 1700, 34); g.fillStyle = "#E3BC88"; g.fillRect(-300, 1196, 1700, 8); for (const x of [176, 904]) { g.fillStyle = "#8A5C30"; g.fillRect(x - 11, 560, 22, 640); g.fillStyle = "rgba(255,226,170,0.6)"; g.fillRect(x - 11, 560, 5, 640); }
  g.fillStyle = `rgba(8,14,44,${0.5 * (1 - dia) * pasa})`; g.fillRect(-300, 1200, 1700, 900);
  // los focos del redoble, que dudan entre los dos
  const HX = 540, HY = 672 + sube + temblor * 0.4, xs = [HX - 152, HX + 152]; if (rd > 0) for (const i of [0, 1]) k.brillo(g, xs[i], HY + 380, 430, i ? "255,170,90" : "130,225,255", (lado === i ? 0.75 : 0.12) * rd);
  if (on > 0) k.brillo(g, xs[1], HY + 380, 620, "255,80,30", 0.85 * on);
  // las piernas
  const fl = [0.16 + 0.12 * ap, 0.16 + 0.1 * ba], baila = fiesta * sin(du * 15), baila2 = fiesta * abs(sin(du * 15)), p = { ...POSES.frente.dePie(), cadera: -2.4 * ba + 2 * ap + 3 * baila, torso: 0, brazos: [{ h: 150, c: 176, mano: "puno" }, { h: 150, c: 176, mano: "puno" }] }, pies = (HY0) => 745 - 55 - (HY0 - 672) / E * 0; p.piernas = [pisaFrente(p, 0, [-74 + 16 * baila, 686 - 26 * ap * 0 - sube / E - 26 * baila2], { fuera: fl[0] + 0.16 * baila2 }), pisaFrente(p, 1, [74, 686 - sube / E], { fuera: fl[1] })];
  const r = persona(g, { x: HX + temblor, y: HY, e: E, t, pose: p, look: LOOK, vida: 0 }), RX = suave(tramo(t, T0 + 0.02, T0 + 0.24)), mira0 = ap > 0.5 ? [0, -0.5] : rd > 0.3 ? [0.9, 0.1] : ba > 0.5 ? [1, 0.2] : on ? [0.9, 0] : [0.5, 0.2], mira1 = rd > 0.3 ? [-0.9, 0.1] : on ? [0, 0] : [-0.2, -0.3];
  const marca = (i) => { const C = r.caderas[i], K = r.rodilla[i]; return { x: C.x, y: C.y, ang: -Math.atan2(K.x - C.x, K.y - C.y), l: Math.hypot(K.x - C.x, K.y - C.y) }; }; g.save(); g.globalAlpha *= RX;
  const c0 = on > 0 ? ["sorpresa", "contento", fiesta] : rd > 0.3 ? "ay" : t > Ty ? "duda" : t > Tbj + 0.1 ? ["esfuerzo", { de: "aburrido", cejas: 0.5 }, suave(tramo(t, Tbj + 0.1, Tbj + 0.4))] : ["esfuerzo", { de: "esfuerzo", abre: 0.3, cejas: 1 }, ap], c1 = du > 0.34 ? ["grito", { de: "ay", abre: 0.55, boca: 0.45, rubor: 1 }, lim((du - 0.34) * 6)] : on > 0 ? ["sorpresa", { de: "grito", cejas: -1, abre: 1.05, sonrisa: -0.75, boca: 0.85, ancho: 1, alza: 0.7, lengua: 0.6 }, lim(du * 7)] : rd > 0.3 ? "ay" : ba > 0.3 ? { de: "contento", boca: 0.4, ancho: 0.34, sonrisa: 0, parpado: 0.35 } : t > Ty ? "duda" : "normal";
  const gy = -260 * (1 - llega(t, gafas, 2.6, 8)) * (t < gafas + 1 ? 1 : 1), cae = t > enciende ? du : 0;
  muslo(g, marca(0), -1, E * min(1.02, marca(0).l / (355 * E)), { pal: CELESTE, c: c0, mira: mira0, t, semilla: 1, luz: 0.55 * ap, color: "120,225,255", tiembla: ap * (1 + sin(t * 50)) * 0.7, foco: rd * (lado === 0 ? 1 : -1) });
  muslo(g, marca(1), 1, E * min(1.02, marca(1).l / (355 * E)), { pal: NARANJA, c: c1, mira: mira1, t, semilla: 4, luz: on, tiembla: on * (0.8 + 0.8 * sin(t * 44)), gafa: t > gafas && cae < 0.5 ? 1 : 0, gafaY: gy - (cae ? 1250 * cae - 3300 * cae * cae : 0), gafaX: 560 * cae, foco: rd * (lado === 1 ? 1 : -1) });
  g.restore();
  // «cuesta»: gotas que saltan y vapor por las orejas
  const A = { x: xs[0], y: HY + 330 }; if (t > aprieta - 0.05 && t < Ty) for (let i = 0; i < 9; i++) { const w = ((t - aprieta) * 1.25 + i * 0.29) % 1, s = i % 2 ? 1 : -1, al = lim(ap * 1.5 + 0.35 * (1 - tramo(t, Tfa, Ty))) * (1 - w) ** 0.6; gota(g, A.x + s * (110 + 190 * w + 12 * (i % 3)), A.y - 120 - 150 * sin(w * PI) + 260 * w * w + 26 * (i % 4), 15 + 4 * (i % 3), al); }
  if (ap > 0.02) for (let i = 0; i < 6; i++) { const w = ((t - aprieta) * 1.9 + i / 6 + 2) % 1, s = i % 2 ? 1 : -1; k.brillo(g, A.x + s * (130 + 190 * w), A.y - 150 - 90 * w, 46 + 70 * w, "235,246,248", 0.6 * ap * (1 - w) * tramo(w, 0, 0.1)); }
  // «facilísimo»: silba
  if (t > silba - 0.1 && t < Ty + 0.1) for (let i = 0; i < 4; i++) { const w = ((t - silba + 0.1) * 0.95 + i * 0.26) % 1; if (t - silba + 0.1 < i * 0.16) continue; nota(g, xs[1] + 90 + 130 * w + 24 * sin(w * 9 + i), HY + 420 - 330 * w, 2, sin(PI * w) * (1 - tramo(t, Ty - 0.05, Ty + 0.1)), 0.25 * sin(w * 8)); }
  // el relámpago que lo enciende
  if (on > 0) { const C = r.caderas[1], K = r.rodilla[1]; for (const [q, sem] of [[-1, 3], [1, 7]]) rayo(g, [[K.x + q * 60, K.y + 40], [K.x + q * 132, mez(K.y, C.y, 0.45)], [C.x + q * 96, C.y + 30]], { u: lim(du * 9), al: 0.9 * (0.35 + 0.65 * exp(-((du * 1.9) % 1) * 3)), t, ancho: 9, salto: 30, semilla: sem, ramas: 4 }); }
  g.restore();
  if (on > 0) { const b = late(t, enciende, 5); g.fillStyle = `rgba(255,120,60,${0.5 * b})`; g.fillRect(0, 0, 1080, 1920); }
  d = g.createLinearGradient(0, 0, 0, 720); d.addColorStop(0, "#04090B"); d.addColorStop(0.66, "rgba(4,10,12,0.97)"); d.addColorStop(0.78, "rgba(4,10,12,0.72)"); d.addColorStop(0.9, "rgba(4,10,12,0.24)"); d.addColorStop(1, "rgba(4,10,12,0)"); g.fillStyle = d; g.fillRect(0, 0, 1080, 720);
}

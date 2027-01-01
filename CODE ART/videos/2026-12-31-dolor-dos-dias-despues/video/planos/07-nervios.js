// «Cuando suena, tus nervios quedan tan sensibles…» (28,62-31,40)
// En «suena» la alarma abre la boca y todo el taller vibra en rojo. Los nervios, que se mecían tranquilos, se erizan como un gato y se
// ponen rojos. Baja flotando una pluma: en «sensibles» apenas los roza… y salta el chispazo.
import * as k from "#kit";
import { v } from "#voz";
import { neurona } from "#piezas/neurona.js";
import { fondoDentro } from "#piezas/pintura.js";
import { golpe, late, lim, rayo } from "../mundo.js";
import { dibuja as taller } from "./06-taller.js";

const { mez, suave, tramo } = k, { abs, cos, exp, floor, max, min, sin, PI } = Math, F = v.frase(7), T0 = F.inicio - 0.02, Tsu = F.t("suena"), Tne = F.t("nervios"), Tse = F.t("sensibles"), FIN = F.t("duele") - 0.04;
export const desde = () => T0;
export const entrada = "sigue";
export const suena = Tsu - 0.02, corte = Tne - 0.1, eriza = Tne + 0.1, roza = Tse + 0.06;

function pluma(g, x, y, ang, e) { // blanca, con su raquis
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(e, e); const d = g.createLinearGradient(-30, -60, 30, 60); d.addColorStop(0, "#FFFFFF"); d.addColorStop(0.6, "#EAF2F4"); d.addColorStop(1, "#A9BEC6"); g.fillStyle = d; g.beginPath(); g.moveTo(0, -112); g.bezierCurveTo(44, -84, 46, 10, 10, 66); g.lineTo(4, 70); g.lineTo(-4, 70); g.bezierCurveTo(-46, 30, -48, -70, 0, -112); g.fill(); g.strokeStyle = "rgba(120,150,164,0.55)"; g.lineWidth = 2.4; for (let i = 0; i < 13; i++) { const q = -92 + i * 12.5, w = 34 * sin(PI * lim((i + 1.5) / 15)); g.beginPath(); g.moveTo(0, q + 12); g.quadraticCurveTo(w * 0.5, q + 2, w, q - 8); g.moveTo(0, q + 12); g.quadraticCurveTo(-w * 0.5, q + 2, -w, q - 8); g.stroke(); } g.fillStyle = "#FFF6E3"; for (const [a, b, r] of [[18, 52, 9], [-20, 44, 8], [-8, 62, 7]]) { g.beginPath(); g.arc(a, b, r, 0, 2 * PI); g.fill(); } g.strokeStyle = "#8FA4AE"; g.lineWidth = 4.5; g.lineCap = "round"; g.beginPath(); g.moveTo(0, -96); g.quadraticCurveTo(5, 0, 0, 104); g.stroke(); g.restore();
}
export function dibuja(g, t) {
  if (t < corte) { // la alarma
    const on = t > suena ? 1 : 0, dt = t - suena, coge = suave(tramo(t, T0, suena)), q = 12 * on * sin(t * 88), z = 1 + 0.06 * coge + 0.05 * on * (0.5 + 0.5 * sin(dt * 19)); g.save(); g.translate(540 + q, 1060 + q * 0.6); g.scale(z, z); g.translate(-540, -1060); taller(g, t, on ? { suena: lim(dt * 14), cara: { de: "grito", sonrisa: -0.1, cejas: 0.3 } } : { suena: 0, cara: ["sorpresa", { de: "sorpresa", abre: 1.25, boca: 0.2, ancho: 0.4 }, coge] }); g.restore();
    if (on) { const p = 0.5 + 0.5 * cos(dt * 24); g.fillStyle = `rgba(255,50,20,${0.1 + 0.2 * p})`; g.fillRect(0, 480, 1080, 1440); const d = g.createLinearGradient(0, 0, 0, 620); d.addColorStop(0, "rgba(20,2,6,0.85)"); d.addColorStop(0.75, "rgba(20,2,6,0.55)"); d.addColorStop(1, "rgba(20,2,6,0)"); g.fillStyle = d; g.fillRect(0, 0, 1080, 620); } return; }
  const er = (i) => lim(1 - exp(-max(0, t - eriza - i * 0.07) * 15) * cos(max(0, t - eriza - i * 0.07) * 30)), ro = (i) => suave(tramo(t, eriza + 0.04 + i * 0.07, eriza + 0.42 + i * 0.07)), zap = t > roza ? exp(-(t - roza) * 2.2) : 0, tim = suave(tramo(t, corte, corte + 0.05)), la = 0.5 + 0.5 * sin(t * 22), sac = 26 * golpe(t, roza, 9, 5) + 5 * sin(t * 90) * (t > eriza ? 0.6 : 0.25), z = k.claves([[corte, 1.18], [corte + 0.3, 1], [Tse - 0.2, 1.04], [roza, 1.06], [roza + 0.14, 1.2], [FIN, 1.24]])(t);
  g.save(); g.translate(540 + sac, 1020 + sac * 0.6); g.scale(z, z); g.translate(-540, -1020); fondoDentro(g, t, { color: ro(1) > 0.5 ? "sangre" : "dentro", foco: [540, 980], fuerza: 0.8 }); if (ro(0) > 0 && ro(0) < 1) { g.fillStyle = `rgba(90,8,18,${0.55 * ro(0) * (ro(1) > 0.5 ? 0 : 1)})`; g.fillRect(-200, -200, 1500, 2400); }
  // las ondas del timbre que llegan desde la izquierda
  g.save(); g.globalCompositeOperation = "screen"; g.lineCap = "round"; for (let i = 0; i < 4; i++) { const u = (t * 1.7 + i / 4) % 1, R = 180 + 1250 * u; g.strokeStyle = `rgba(255,96,50,${0.5 * sin(PI * u)})`; g.lineWidth = 26 - 14 * u; g.beginPath(); g.arc(-170, 1000, R, -0.62, 0.62); g.stroke(); } g.restore();
  const cA = (i) => (t > roza ? { de: "grito", sonrisa: -0.6, abre: 1.15, cejas: -0.9 } : er(i) > 0.5 ? ["sorpresa", { de: "ay", abre: 1.2 }, suave(tramo(t, eriza + 0.3, Tse))] : ["contento", "dormido", 0.25]), mp = t > eriza + 0.2 && t < roza ? [0.1, -1] : t < eriza ? [-0.8, 0] : [0, 0];
  for (const [i, x, y, r] of [[1, 190, 1420, 92], [2, 896, 1370, 98]]) neurona(g, { x, y, r, t, eriza: er(i), roja: ro(i), cara: cA(i), mira: mp, semilla: 3 + i * 2, ramas: 7, cola: [[x + (i < 2 ? 40 : -50), y + 260], [x + (i < 2 ? 130 : -150), 1980]], brillo: 0.7 });
  const N = neurona(g, { x: 548, y: 1140, r: 168, t, eriza: er(0), roja: ro(0), cara: cA(0), mira: mp, semilla: 2, cola: [[560, 1480], [524, 1720], [540, 2040]], brillo: 1 + zap });
  // la pluma cae meciéndose hasta rozar la rama de arriba
  const uf = tramo(t, corte + 0.02, roza), top = [566, 1140 - 168 * 2.36], mec = sin(uf * 9.5) * (1 - uf) * 210, px = top[0] + mec + 10, py = mez(560, top[1] - 62, uf ** 0.9) - 20 * abs(sin(uf * 9.5)) * (1 - uf); if (t < roza) pluma(g, px, py, 0.9 * cos(uf * 9.5) * (1 - 0.5 * uf) + 0.5, 1.05); else { const w = t - roza; pluma(g, px + 420 * w, py - 560 * w + 300 * w * w, 1 + 9 * w, 1.05); }
  if (zap > 0) { const u = lim((t - roza) * 9); for (let i = 0; i < 5; i++) { const a = -PI / 2 + (i - 2) * 0.62; rayo(g, [[top[0], top[1] - 6], [top[0] + cos(a) * 250, top[1] + sin(a) * 90], [top[0] + cos(a) * 520, top[1] + sin(a) * 120 + 120]], { u, al: zap * (0.5 + 0.5 * abs(sin(t * 31 + i))), t, ancho: 10, salto: 44, semilla: i + 3, ramas: 4 }); rayo(g, [[top[0], top[1] + 20], [548 + (i - 2) * 50, 1010], [548 + (i - 2) * 130, 1370]], { u, al: zap, t, ancho: 7, salto: 40, semilla: i + 11, ramas: 2 }); } k.brillo(g, top[0], top[1], 420, "255,220,170", 0.9 * zap); }
  g.restore(); const b = late(t, roza, 9); if (b > 0.02) { g.fillStyle = `rgba(255,150,90,${0.55 * b})`; g.fillRect(0, 0, 1080, 1920); } const w0 = late(t, corte, 14); if (w0 > 0.02) { g.fillStyle = `rgba(255,70,30,${0.7 * w0})`; g.fillRect(0, 0, 1080, 1920); }
  const d = g.createLinearGradient(0, 0, 0, 620); d.addColorStop(0, "rgba(10,4,6,0.9)"); d.addColorStop(0.75, "rgba(10,4,6,0.6)"); d.addColorStop(1, "rgba(10,4,6,0)"); g.fillStyle = d; g.fillRect(0, 0, 1080, 620);
}

// «Te dijeron que es ácido láctico, pero a las dos horas ya se fue.» (3,26-6,86)
// Dentro del muslo, a oscuras: dos ojos. En «láctico» se prende un foco de interrogatorio y es él, el sospechoso de siempre: la gota
// violeta con su sombrero, sudando frío. En «dos horas» el reloj da dos vueltas; él mira la hora, agarra su maleta y se va silbando.
import * as k from "#kit";
import { v } from "#voz";
import { bicho, maleta, POSES } from "#piezas/bichos.js";
import { fondoDentro, sombraSuelo } from "#piezas/pintura.js";
import { golpe, lim, llega } from "../mundo.js";

const { mez, suave, tramo } = k, { abs, cos, exp, sin, PI } = Math, F = v.frase(2), T0 = F.inicio - 0.02, Tac = F.t("ácido"), Tla = F.t("láctico"), Tpe = F.t("pero"), Tdo = F.t("dos"), Tho = F.t("horas"), Tfu = F.t("fue"), FIN = v.frase(3).inicio - 0.02;
export const desde = () => T0;
export const ojos = T0 + 0.2, foco = Tla - 0.03, gira = Tdo - 0.1, agarra = Tho + 0.02, seva = Tho + 0.2, pasos = [0, 1, 2, 3].map((i) => seva + 0.1 + i * 0.19);

const SUELO = 1500, SIL = new Map();
function reloj(g, x, y, r, t, on) {
  const q = llega(t, Tpe - 0.06, 2.4, 7), h = 2 * suave(tramo(t, gira, Tho + 0.2)), Y = y - 460 * (1 - q); if (q <= 0) return; g.save(); g.translate(x, Y); g.rotate(0.05 * golpe(t, Tpe, 2, 3)); g.fillStyle = "rgba(0,0,0,0.35)"; g.beginPath(); g.arc(10, 16, r * 1.05, 0, 6.2832); g.fill(); let d = g.createLinearGradient(-r, -r, r, r); d.addColorStop(0, "#F4F8FB"); d.addColorStop(0.5, "#A9B6C2"); d.addColorStop(1, "#3A4652"); g.fillStyle = d; g.beginPath(); g.arc(0, 0, r, 0, 6.2832); g.fill(); d = g.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r * 0.9); d.addColorStop(0, "#FFFDF4"); d.addColorStop(0.7, "#F1E6CC"); d.addColorStop(1, "#BFAE88"); g.fillStyle = d; g.beginPath(); g.arc(0, 0, r * 0.86, 0, 6.2832); g.fill();
  // lo que ya ha pasado, en violeta
  if (h > 0) { g.fillStyle = "rgba(165,101,255,0.34)"; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r * 0.84, -PI / 2, -PI / 2 + min(h, 1) * 6.2832); g.fill(); if (h > 1) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r * 0.84, -PI / 2, -PI / 2 + (h - 1) * 6.2832); g.fill(); } }
  g.strokeStyle = "#2A2430"; for (let i = 0; i < 12; i++) { g.save(); g.rotate((i * PI) / 6); g.lineWidth = i % 3 ? r * 0.025 : r * 0.055; g.beginPath(); g.moveTo(0, -r * 0.78); g.lineTo(0, -r * (i % 3 ? 0.7 : 0.64)); g.stroke(); g.restore(); } g.lineCap = "round"; const ma = h * 6.2832, ho = (3 + h) * PI / 6; for (const [a, l, w, c] of [[ho, 0.42, 0.075, "#2A2430"], [ma, 0.66, 0.05, "#7C35E8"]]) { g.save(); g.rotate(a); g.strokeStyle = c; g.lineWidth = r * w; g.beginPath(); g.moveTo(0, r * 0.1); g.lineTo(0, -r * l); g.stroke(); g.restore(); } g.fillStyle = "#2A2430"; g.beginPath(); g.arc(0, 0, r * 0.07, 0, 6.2832); g.fill(); g.fillStyle = "rgba(255,255,255,0.2)"; g.beginPath(); g.ellipse(-r * 0.28, -r * 0.42, r * 0.4, r * 0.2, -0.6, 0, 6.2832); g.fill(); g.restore();
}
const min = Math.min;
// el suelo y el foco de interrogatorio, que cae en fx
export function cuarto(g, on, fx, x0 = 540) {
  // el suelo: fibras en penumbra, y el charco de luz del foco
  let d = g.createLinearGradient(0, SUELO - 60, 0, 1960); d.addColorStop(0, "rgba(70,14,30,0)"); d.addColorStop(0.16, `rgba(92,20,40,${0.5 + 0.3 * on})`); d.addColorStop(1, "rgba(24,5,14,0.95)"); g.fillStyle = d; g.fillRect(-100, SUELO - 60, 1300, 600); g.strokeStyle = `rgba(255,150,130,${0.05 + 0.07 * on})`; g.lineWidth = 3; for (let i = 0; i < 9; i++) { const y = SUELO + 6 + i * i * 6; g.beginPath(); g.moveTo(-100, y); g.bezierCurveTo(300, y + 10, 700, y - 10, 1200, y + 4); g.stroke(); }
  if (on > 0) { const cae = 560; g.save(); g.globalCompositeOperation = "screen"; for (const [w, a] of [[1, 0.13], [0.8, 0.13], [0.6, 0.12]]) { d = g.createLinearGradient(0, -100, 0, SUELO + 60); d.addColorStop(0, `rgba(255,244,214,${a * 2.4 * on})`); d.addColorStop(1, `rgba(255,236,190,${a * on})`); g.fillStyle = d; g.beginPath(); g.moveTo(x0 - 26, -120); g.lineTo(x0 + 26, -120); g.lineTo(fx + cae * w * 0.86, SUELO + 40); g.lineTo(fx - cae * w * 0.86, SUELO + 40); g.fill(); } g.restore(); g.save(); g.translate(fx, SUELO + 24); g.scale(1, 0.2); k.brillo(g, 0, 0, 620, "255,226,180", 0.75 * on); g.restore(); }
}
export function dibuja(g, t) {
  const on = t < foco ? 0 : 1 - 0.55 * exp(-(t - foco) * 9) * (0.5 + 0.5 * cos((t - foco) * 60)), va = tramo(t, seva, FIN), X = 500 + 30 * sin(t * 1.3) * (1 - on) + 880 * va ** 1.5, e = 2.35, entra = tramo(t, T0, T0 + 0.5);
  g.save(); g.translate(540, 1000); const z = 1.12 - 0.1 * suave(entra) + 0.03 * golpe(t, foco, 4, 7); g.scale(z, z); g.translate(-540, -1000); fondoDentro(g, t, { color: "musculo", foco: [540, 1100], fuerza: 0.28 + 0.3 * on }); g.fillStyle = `rgba(8,2,12,${0.55 - 0.25 * on})`; g.fillRect(-100, -100, 1300, 2200);
  cuarto(g, on, mez(540, 620, suave(va)));
  reloj(g, 806, 764, 168, t);
  // él
  const mi = t < foco ? [0.7 * sin(t * 5), 0] : t < Tpe + 0.1 ? [-0.1 + 0.5 * sin((t - foco) * 11) * exp(-(t - foco) * 2), 0.15] : t < agarra ? [0.85, -0.75] : [0.9, 0.05], sus = llega(t, foco, 3.2, 6), hombros = suave(tramo(t, Tpe + 0.3, Tpe + 0.5)) * (1 - suave(tramo(t, agarra - 0.12, agarra))), con = suave(tramo(t, agarra - 0.04, agarra + 0.16)), u = (t - seva) / 0.76, anda = va > 0 ? POSES.camina(u, 1.1) : {};
  const op = { x: X, y: SUELO, e, t, semilla: 3, mira: mi, cara: t < foco ? "sospecha" : t < Tpe ? ["sospecha", "ay", lim(sus)] : t < agarra ? ["ay", "duda", suave(tramo(t, Tpe, Tpe + 0.3))] : { de: "contento", boca: 0.42, ancho: 0.34, sonrisa: 0, parpado: 0.35, abre: 0.85 }, sube: 34 * golpe(t, foco, 2.2, 7) * (t > foco ? 1 : 0), aplasta: -0.14 * golpe(t, foco, 3, 6), manoI: [mez(-112, -150, hombros), mez(-60, -150, hombros)], manoD: con > 0 ? [mez(112, 122, con), mez(-60, -74, con)] : [mez(112, 150, hombros), mez(-60, -150, hombros)], punoD: con, ...anda };
  if (va > 0) { op.manoI = [-96 + 26 * sin(u * 6.28), -70]; op.manoD = [118 + 6 * sin(u * 6.28), -78]; }
  sombraSuelo(g, X, SUELO + 8, 230, 34, 0.5 * (0.3 + 0.7 * on)); g.save(); if (on < 1 && t < foco) { // solo los ojos en la oscuridad: el cuerpo, casi negro
    bicho(g, "acido", op); g.restore(); const d = g.createRadialGradient(X, SUELO - 172 * e, 60, X, SUELO - 172 * e, 430); d.addColorStop(0, `rgba(8,2,14,${0.08 + 0.3 * (1 - suave(tramo(t, ojos, ojos + 0.2)))})`); d.addColorStop(0.45, "rgba(8,2,14,0.62)"); d.addColorStop(1, "rgba(8,2,14,0.94)"); g.fillStyle = d; g.fillRect(-100, 400, 1300, 1560);
  } else { bicho(g, "acido", op); g.restore(); if (con > 0) maleta(g, X + op.manoD[0] * e, SUELO + op.manoD[1] * e + 4 - 12 * abs(sin(u * 6.28)) * lim(va * 9), 1.9 * mez(0.5, 1, con), 0.1 * sin(u * 6.28) * lim(va * 9)); }
  // gotitas de sudor frío, y las notas de su silbido
  if (t > foco && t < agarra) for (let i = 0; i < 4; i++) { const q = ((t - foco) * 1.5 + i * 0.27) % 1, s = i % 2 ? 1 : -1, x = X + s * (150 + 90 * q), y = SUELO - 400 - 60 * sin(q * PI) + 130 * q * q; g.fillStyle = `rgba(207,233,255,${0.95 * (1 - q)})`; g.beginPath(); g.moveTo(x, y - 20); g.quadraticCurveTo(x + 15, y + 4, x, y + 13); g.quadraticCurveTo(x - 15, y + 4, x, y - 20); g.fill(); }
  if (va > 0) for (let i = 0; i < 3; i++) { const q = ((t - seva) * 1.5 + i * 0.34) % 1, x = X - 40 - 190 * q, y = SUELO - 440 - 190 * q + 22 * sin(q * 9 + i), al = sin(PI * q); g.save(); g.translate(x, y); g.rotate(0.2 * sin(q * 7)); g.scale(1.5, 1.5); g.globalAlpha = al; g.fillStyle = g.strokeStyle = "#E3CCFF"; g.lineWidth = 6; g.lineCap = "round"; g.beginPath(); g.ellipse(0, 20, 13, 10, -0.4, 0, 6.2832); g.fill(); g.beginPath(); g.moveTo(11, 18); g.lineTo(11, -28); g.quadraticCurveTo(24, -22, 28, -6); g.stroke(); g.restore(); }
  g.restore(); const w = 1 - suave(tramo(t, T0, T0 + 0.22)); if (w > 0) { g.fillStyle = `rgba(66,10,18,${w})`; g.fillRect(0, 0, 1080, 1920); }
  const d = g.createLinearGradient(0, 0, 0, 600); d.addColorStop(0, "rgba(10,3,12,0.8)"); d.addColorStop(0.72, "rgba(10,3,12,0.5)"); d.addColorStop(1, "rgba(10,3,12,0)"); g.fillStyle = d; g.fillRect(0, 0, 1080, 600);
}

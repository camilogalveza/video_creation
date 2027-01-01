// «Con las mismas calorías en gomitas, la gente comió menos después; en refresco, no.» (31,62-36,86)
// Una mesa partida por la luz: a un lado, un cuenco de gomitas; al otro, la lata. Son iguales («=»). Llega el mismo almuerzo a los dos: el de
// las gomitas aparta el plato a la mitad; el del refresco lo deja brillando.
import * as k from "#kit";
import { v } from "#voz";
import { lata } from "#piezas/casa.js";
import { tenedorGrande } from "#piezas/comida.js";
import { almuerzo, cuencoGomitas, destello, golpe, late, lim, llega, velo } from "../mundo.js";

const { mez, suave, tramo } = k, { PI, abs, cos, exp, floor, max, min, sin } = Math, TAU = PI * 2, F = v.frase(8), T0 = F.inicio - 0.02, Tmi = F.t("mismas"), Tca = F.t("calorías"), Tgo = F.t("gomitas"), Tla = F.t("la"), Tco = F.t("comió"), Tme = F.t("menos"), Tde = F.t("después"), Ten = F.t("en", 2), Tre = F.t("refresco"), Tno = F.t("no"), FIN = v.frase(9).inicio - 0.02;
export const desde = () => T0;
export const caen = [T0 + 0.15, T0 + 0.33], igual = Tca + 0.02, saltan = Tgo + 0.02, llegan = [Tla + 0.02, Tla + 0.14], come1 = [Tco + 0.02, Tco + 0.24], aparta = Tme + 0.08, come2 = Array.from({ length: 6 }, (_, i) => Tre + 0.02 + i * 0.145), limpio = Tno + 0.04;

const fijo = (w, h, f) => { let c; return () => { if (c) return c; c = k.lienzo(w, h); f(c.getContext("2d")); return k.fijar(c); }; };
const tela = (a, b, c) => fijo(900, 2100, (g) => { const d = g.createRadialGradient(450, 900, 60, 450, 1000, 1150); d.addColorStop(0, a); d.addColorStop(0.6, b); d.addColorStop(1, c); g.fillStyle = d; g.fillRect(0, 0, 900, 2100); g.globalAlpha = 0.07; for (let y = 0; y < 2100; y += 14) { g.fillStyle = y % 28 ? "#FFFFFF" : "#000000"; g.fillRect(0, y, 900, 3); } for (let x = 0; x < 900; x += 14) { g.fillStyle = x % 28 ? "#FFFFFF" : "#000000"; g.fillRect(x, 0, 3, 2100); } g.globalAlpha = 1; g.strokeStyle = "rgba(255,255,255,0.14)"; g.lineWidth = 5; g.setLineDash([26, 20]); for (const q of [60, 840]) { g.beginPath(); g.moveTo(q, 0); g.lineTo(q, 2100); g.stroke(); } });
const IZQ = tela("#2C8F86", "#14544F", "#062220"), DER = tela("#A03A38", "#5C1B1F", "#22080B");
function bocadoDe(g, x, y, t, T, lado) { // el tenedor baja, pincha y se va
  const u = tramo(t, T - 0.13, T + 0.14); if (u <= 0 || u >= 1) return; const b = u < 0.48 ? suave(u / 0.48) : 1 - suave((u - 0.48) / 0.52); g.save(); g.shadowColor = "rgba(0,0,0,0.45)"; g.shadowBlur = 20; g.shadowOffsetX = 14; g.shadowOffsetY = 20; tenedorGrande(g, { x: mez(x + lado * 130, x, b), y: mez(y + 620, y, b), ang: PI / 2 - lado * 0.28, e: 0.72 }); g.restore();
}
export function dibuja(g, t) {
  const fo = suave(tramo(t, Ten - 0.12, Ten + 0.12)), ini = suave(tramo(t, Tla - 0.1, Tla + 0.1)), lz = [mez(1, 1, ini) - 0.56 * fo, mez(1, 0.44, ini) + 0.56 * fo], sac = caen.reduce((a, T) => a + 10 * golpe(t, T, 8, 9), 0) + llegan.reduce((a, T) => a + 7 * golpe(t, T + 0.1, 8, 9), 0) + come2.reduce((a, T) => a + 3.5 * golpe(t, T, 11, 14), 0), sx = k.claves([[T0, 540], [Tla - 0.1, 540], [Tla + 0.12, 566], [Ten - 0.12, 572], [Ten + 0.12, 512], [FIN, 506]])(t), z = k.claves([[T0, 1.03], [Tla, 1.0], [Ten, 1.03], [limpio, 1.03], [limpio + 0.1, 1.08], [FIN, 1.1]])(t);
  g.save(); g.translate(540, 1000 + sac); g.scale(z, z); g.translate(-540, -1000); const abre = suave(0.35 + 0.65 * tramo(t, T0, T0 + 0.15));
  g.save(); g.beginPath(); g.rect(-200, -200, sx + 200, 2400); g.clip(); g.drawImage(IZQ(), -330 - 300 * (1 - abre), -60); g.restore(); g.save(); g.beginPath(); g.rect(sx, -200, 1400, 2400); g.clip(); g.drawImage(DER(), 510 + 300 * (1 - abre), -60); g.restore();
  // dos focos de luz
  g.save(); g.globalCompositeOperation = "screen"; for (const [i, x] of [270, 810].entries()) { g.save(); g.beginPath(); g.rect(i ? sx : -200, -200, i ? 1400 : sx + 200, 2400); g.clip(); g.translate(x, 980); g.scale(0.56, 1); const d = g.createRadialGradient(0, 0, 30, 0, 0, 760); d.addColorStop(0, `rgba(255,240,206,${0.36 * lz[i]})`); d.addColorStop(0.6, `rgba(255,240,206,${0.13 * lz[i]})`); d.addColorStop(1, "rgba(255,240,206,0)"); g.fillStyle = d; g.fillRect(-800, -800, 1600, 1600); g.restore(); } g.restore();
  // el cuenco y la lata
  const c0 = tramo(t, caen[0] - 0.16, caen[0]), c1 = tramo(t, caen[1] - 0.16, caen[1]), lat = t > caen[0] ? 0.07 * golpe(t, caen[0], 7, 8) : 0;
  const gr = 1 - suave(tramo(t, Tla - 0.12, Tla + 0.14)), e0 = mez(0.78, 0.86, gr), e1 = mez(0.4, 0.62, gr), X0 = mez(272, 262, gr), Y0 = mez(772, 1010, gr), X1 = mez(812, 836, gr), Y1 = mez(896, 1216, gr), YG = mez(760, 1230, gr);
  if (c0 > 0) { g.save(); g.translate(X0, Y0 - 900 * (1 - c0 * c0)); g.scale(1 + lat, 1 - lat); cuencoGomitas(g, { x: 0, y: 0, e: e0, t, salta: max(0, golpe(t, saltan, 3.2, 3.4)) * 0.9 + 0.35 * max(0, golpe(t, caen[0], 4, 6)) }); g.restore(); }
  if (c1 > 0) { const q = 0.06 * golpe(t, caen[1], 7, 8); g.save(); g.fillStyle = "rgba(0,0,0,0.4)"; g.beginPath(); g.ellipse(X1 + 14, Y1 - 6, 290 * e1 * c1, 75 * e1 * c1, 0, 0, TAU); g.fill(); g.translate(X1, Y1 - 900 * (1 - c1 * c1)); g.scale(1 + q, 1 - q); lata(g, { x: 0, y: 0, e: e1, ang: 0.03 * golpe(t, caen[1], 5, 5), abierta: 1, frio: 1, t, ancla: "base", sombra: false }); g.restore(); }
  // las mismas calorías: «=»
  const ig = llega(t, igual, 9, 8) * (1 - suave(tramo(t, Tla - 0.1, Tla + 0.06))); if (ig > 0.01) { k.brillo(g, 566, YG, 250, "200,255,62", 0.5 + 0.6 * late(t, igual, 5)); g.save(); g.translate(566, YG); g.scale(ig, ig); g.fillStyle = "#10241A"; g.beginPath(); g.arc(0, 0, 84, 0, TAU); g.fill(); g.strokeStyle = "#C8FF3E"; g.lineWidth = 8; g.stroke(); g.fillStyle = "#E9FFB0"; for (const q of [-21, 21]) { k.redondo(g, -40, q - 10, 80, 20, 10); g.fill(); } g.restore(); }
  // el mismo almuerzo, dos veces
  const PY = 1186, ap = suave(tramo(t, aparta, aparta + 0.34)), pl = llegan.map((T) => suave(tramo(t, T - 0.12, T + 0.14))), C1 = lim(tramo(t, come1[0] - 0.02, come1[0] + 0.1) * 0.155 + tramo(t, come1[1] - 0.02, come1[1] + 0.1) * 0.155), C2 = come2.reduce((a, T) => a + tramo(t, T - 0.02, T + 0.1) / come2.length, 0);
  if (pl[0] > 0) almuerzo(g, { x: 272 + 10 * ap, y: PY + 900 * (1 - pl[0]) - 64 * ap, e: 0.58, come: C1, turno: [11, 3, 8, 10, 6, 4, 2, 9, 7, 5, 0, 1, 12], t, vapor: 1 - 0.7 * ap }); if (pl[1] > 0) almuerzo(g, { x: 812, y: PY + 900 * (1 - pl[1]) + 5 * sin(t * 60) * (t > come2[0] - 0.1 && t < limpio ? 1 : 0), e: 0.58 * (1 + 0.05 * late(t, limpio, 6)), come: C2, t, vapor: 1 - 0.9 * tramo(t, come2[0], limpio) });
  for (const [i, T] of come1.entries()) bocadoDe(g, 272 + [60, -50][i], PY + [26, -60][i], t, T, 1); for (const [i, T] of come2.entries()) bocadoDe(g, 812 + [60, -60, 20, -90, 110, 0][i], PY + [26, -70, 66, 20, -30, 40][i], t, T, i % 2 ? -1 : 1);
  // «ya no quiero más»: el tenedor, cruzado en el plato
  if (ap > 0) { g.save(); g.shadowColor = "rgba(0,0,0,0.4)"; g.shadowBlur = 14; g.shadowOffsetX = 8; g.shadowOffsetY = 12; tenedorGrande(g, { x: mez(150, 232, ap), y: mez(1700, PY + 20, ap), ang: 0.92, e: 0.62 }); g.restore(); }
  if (t > limpio) { const u = t - limpio; for (const [x, y, r, d] of [[894, PY - 78, 130, 0], [686, PY + 44, 92, 0.12], [836, PY + 26, 70, 0.24]]) { const w = u - d; if (w > 0) destello(g, x, y, r * (0.55 + 0.45 * abs(sin(w * 7))) * min(1, w * 9), 1); } k.brillo(g, 812, PY, 380, "255,250,230", 0.34 * late(t, limpio, 6)); }
  // lo que queda en penumbra
  for (const [i, x0, x1] of [[0, -200, sx], [1, sx, 1400]]) if (lz[i] < 0.99) { g.fillStyle = `rgba(4,8,10,${0.62 * (1 - lz[i])})`; g.fillRect(x0, -200, x1 - x0, 2400); }
  g.strokeStyle = "rgba(0,0,0,0.5)"; g.lineWidth = 14; g.beginPath(); g.moveTo(sx, -200); g.lineTo(sx, 2200); g.stroke(); g.strokeStyle = "rgba(255,246,224,0.5)"; g.lineWidth = 4; g.beginPath(); g.moveTo(sx - 2, -200); g.lineTo(sx - 2, 2200); g.stroke(); g.restore();
  // el letrero del dato
  const le = suave(tramo(t, Tla + 0.1, Tla + 0.35)); if (le > 0) { g.save(); g.globalAlpha *= le; g.font = "600 34px Figtree"; g.textAlign = "center"; g.textBaseline = "middle"; const w = 470; g.fillStyle = "rgba(6,16,14,0.78)"; k.redondo(g, 540 - w / 2, 1408, w, 62, 31); g.fill(); g.fillStyle = "#F3EBD6"; g.fillText("experimento con 15 personas", 540, 1441); g.restore(); } velo(g, "6,10,12", 0.94, 640);
}

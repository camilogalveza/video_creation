// «Es normal, se apaga sola, y la próxima vez suena más bajito.» (37,60-41,90)
// La alarma todavía suena, pero ya sin ganas; un obrero le da unas palmaditas. En «se apaga» se vuelve lima, bosteza y se duerme, y los
// nervios, detrás, se aflojan. Otro día, la misma escalera: él baja tan tranquilo y en el muslo una alarmita hace «ding».
import * as k from "#kit";
import { v } from "#voz";
import { alarma } from "#piezas/alarma.js";
import { bicho } from "#piezas/bichos.js";
import { escalera } from "#piezas/escalera.js";
import { neurona } from "#piezas/neurona.js";
import { CARAS, mezCara, persona, pisaFrente, POSES } from "#piezas/persona.js";
import { fondoDentro, sombraSuelo } from "#piezas/pintura.js";
import { golpe, late, lim, llega } from "../mundo.js";

const { mez, suave, tramo } = k, { abs, cos, exp, floor, max, min, sin, PI } = Math, F = v.frase(9), T0 = F.inicio - 0.02, Tno = F.t("normal"), Tap = F.t("apaga"), Tso = F.t("sola"), Tpr = F.t("próxima"), Tsu = F.t("suena"), Tba = F.t("bajito"), FIN = v.frase(10).inicio - 0.02;
export const desde = () => T0;
export const palmadas = [Tno + 0.02, Tno + 0.24], apaga = Tap + 0.02, duerme = Tso + 0.16, corte = Tpr - 0.16, ding = [Tsu + 0.02, Tba + 0.02];
const RIT = 0.47, pasoEn = (t) => max(0, (t - corte + 0.3) / RIT); export const pisadas = [0, 1, 2, 3, 4].map((i) => corte - 0.3 + (i + 1) * RIT);

export function dibuja(g, t) { t < corte ? calma(g, t) : otroDia(g, t); const d = g.createLinearGradient(0, 0, 0, 640); d.addColorStop(0, "rgba(6,12,12,0.94)"); d.addColorStop(0.74, "rgba(6,12,12,0.68)"); d.addColorStop(1, "rgba(6,12,12,0)"); g.fillStyle = d; g.fillRect(0, 0, 1080, 640); }
function calma(g, t) {
  const pz = suave(tramo(t, apaga, apaga + 0.34)), dz = suave(tramo(t, duerme - 0.06, duerme + 0.2)), bos = suave(tramo(t, apaga + 0.08, apaga + 0.26)) * (1 - dz), pa = palmadas.reduce((a, T) => a + exp(-(((t - T) * 11) ** 2)), 0), z = k.claves([[T0, 1.12], [apaga, 1], [corte, 1.1]])(t), r1 = 1 - suave(tramo(t, apaga + 0.1, apaga + 0.5)), SU = 1500;
  g.save(); g.translate(540, 1100); g.scale(z, z); g.translate(-540, -1100); fondoDentro(g, t, { color: pz > 0.5 ? "dentro" : "musculo", foco: [540, 1040], fuerza: 0.8 }); if (pz > 0 && pz < 1) { g.fillStyle = `rgba(12,40,30,${0.9 * (pz < 0.5 ? pz * 2 : 2 - pz * 2)})`; g.fillRect(-100, -100, 1300, 2200); }
  const ner = r1 > 0.5 ? ["ay", "sorpresa", 0.3] : ["contento", "dormido", 1 - r1]; neurona(g, { x: 176, y: 880, r: 88, t, eriza: r1 * 0.9, roja: r1, cara: ner, mira: [0.6, 0.5], semilla: 5, ramas: 7, cola: [[150, 1200], [70, 1640]], brillo: 0.6 }); neurona(g, { x: 912, y: 850, r: 94, t, eriza: r1 * 0.9, roja: r1, cara: ner, mira: [-0.6, 0.5], semilla: 7, ramas: 7, cola: [[950, 1200], [1030, 1640]], brillo: 0.6 });
  let d = g.createLinearGradient(0, SU - 30, 0, 1960); d.addColorStop(0, "#9A5E34"); d.addColorStop(0.2, "#5E351D"); d.addColorStop(1, "#1C0D07"); g.fillStyle = d; g.fillRect(-100, SU - 30, 1300, 700); g.fillStyle = "rgba(255,220,160,0.35)"; g.fillRect(-100, SU - 30, 1300, 5);
  sombraSuelo(g, 540, SU + 10, 330, 40, 0.55); const su = (0.42 + 0.2 * sin(t * 6)) * (1 - suave(tramo(t, apaga - 0.06, apaga + 0.14)));
  alarma(g, { x: 540, y: SU + 6, e: 1.92 * (1 - 0.03 * pa), t, suena: su, paz: pz, cara: dz > 0 ? ["bostezo", "dormido", dz] : bos > 0 ? ["duda", "bostezo", bos] : ["ay", "duda", suave(tramo(t, palmadas[0], palmadas[1]))], mira: [0.6, -0.4], luz: 0.3 + 0.5 * late(t, apaga, 3), inclina: 0.035 * dz * sin(t * 2.2) + 0.05 * dz });
  // el obrero que la calma
  const se = suave(tramo(t, apaga + 0.1, apaga + 0.5)); sombraSuelo(g, 918, SU + 104, 170, 26, 0.5); bicho(g, "obrero", { x: 918, y: SU + 102, e: 1.5, t, semilla: 2, cara: se > 0.4 ? ["contento", "orgullo", lim((se - 0.4) * 3)] : "contento", mira: [-0.8, -0.5], inclina: -0.08, manoI: [mez(-104, -92, pa), mez(-252 + 40 * se, -214, pa) + 90 * se], manoD: [100, -90], codoI: -1, largo: 150 });
  // chispitas al volverse lima, y los zetas
  for (let i = 0; i < 12; i++) { const w = t - apaga, a = i * 0.5236 + 0.2, R = 330 + 260 * (1 - exp(-w * 5)); if (w > 0 && w < 0.7) k.brillo(g, 540 + cos(a) * R, 1150 + sin(a) * R, 46 * (1 - w), "220,255,120", 0.9 * (1 - w / 0.7)); }
  if (dz > 0) for (let i = 0; i < 3; i++) { const w = ((t - duerme) * 0.9 + 1 - i * 0.33), q = w - floor(w); if (t - duerme < i * 0.22) continue; g.save(); g.translate(690 + 130 * q + 20 * sin(q * 8), 860 - 250 * q); g.rotate(0.14 * sin(q * 6)); const e = 0.7 + 1.1 * q; g.scale(e, e); g.globalAlpha *= sin(PI * q); g.strokeStyle = "#EDFFB0"; g.lineWidth = 13; g.lineJoin = g.lineCap = "round"; g.beginPath(); g.moveTo(-24, -26); g.lineTo(24, -26); g.lineTo(-24, 26); g.lineTo(24, 26); g.stroke(); g.restore(); }
  g.restore();
}
// bajar sin dolor, con los dos pies alternándose. P: por qué escalón va
export function bajaFacil(g, t, P, { x = 560, y = 1214, E = 0.94, suelo = 1640, cara, luces } = {}) {
  const n = floor(P), u = P - n, S = escalera({ x: 540, y: suelo, m: 745, paso: P }), w = suave(tramo(u, 0.16, 0.94)), pl = n % 2 ? 1 : 0, lx = [-0.05, 0.16], pos = (i) => { const q = i === pl ? n : mez(n - 1, n + 1, w), al = i === pl ? 0 : 0.17 * sin(PI * w), [a, b] = S.p(lx[i], al, q - n); return [a, b - 52 * E]; }, hx = x + (pl ? 12 : -12) * cos(u * PI), hy = y - 50 + 44 * u + 12 * sin(u * PI * 2), fig = ([a, b]) => [(a - hx) / E, (b - hy) / E], s = (pl ? 1 : -1) * cos(u * PI);
  const p = { ...POSES.frente.dePie(), cadera: 2.5 * s, torso: -1.5 * s, cabeza: 2 * s, hombros: [-4 * s, 4 * s] }; p.piernas = [0, 1].map((i) => pisaFrente(p, i, fig(pos(i)), { fuera: 0.16, pie: i ? -5 : 5, cae: i === pl ? 0 : 0.7 * sin(PI * w) })); p.brazos = [-s, s].map((q) => ({ h: 15 + 5 * q, c: 4 + 20 * q, lc: 0.94 - 0.1 * q, mano: "relajada", m: 0 }));
  S.pinta(g, { t, luz: 1.5 }); for (const i of [0, 1]) { const [a, b] = pos(i); g.fillStyle = `rgba(6,12,14,${i === pl ? 0.35 : 0.14})`; g.beginPath(); g.ellipse(a, b + 52, 92, 15, 0, 0, 2 * PI); g.fill(); } return { r: persona(g, { x: hx, y: hy, e: E, t, cara, pose: p, luces }), S };
}
function otroDia(g, t) {
  const P = pasoEn(t), mir = suave(tramo(t, ding[0] + 0.04, ding[0] + 0.2)) * (1 - suave(tramo(t, ding[1] + 0.36, ding[1] + 0.56))), z = k.claves([[corte, 1], [Tsu - 0.1, 1.02], [Tsu + 0.3, 1.1], [FIN, 1.12]])(t), ac = suave(tramo(t, Tsu - 0.1, Tsu + 0.3)), fx = mez(540, 570, ac);
  g.save(); g.translate(540, 560); g.scale(z, z); g.translate(-fx, -560); const c = mezCara({ ...CARAS.feliz, mira: [0, 0.1] }, { ...CARAS.picaro, mira: [0.3, 1] }, mir), dn = ding.reduce((a, T) => max(a, late(t, T, 3.4)), 0), { r } = bajaFacil(g, t, P, { cara: c });
  // en el muslo, la alarmita
  const m = r.muslo[1], ap = llega(t, Tsu - 0.14, 2.6, 9), x = m.x + 46, y = m.y + 20; if (ap > 0) { const R = 150 * ap; k.brillo(g, x, y, R * 2.3, "200,255,62", 0.42 + 0.3 * dn); g.save(); g.beginPath(); g.arc(x, y, R, 0, 2 * PI); g.clip(); const d = g.createRadialGradient(x - 30, y - 40, 10, x, y, R); d.addColorStop(0, "#1E4A3C"); d.addColorStop(1, "#071711"); g.fillStyle = d; g.fillRect(x - R, y - R, 2 * R, 2 * R); g.restore(); g.strokeStyle = "rgba(210,255,140,0.95)"; g.lineWidth = 6; g.beginPath(); g.arc(x, y, R, 0, 2 * PI); g.stroke(); g.strokeStyle = "rgba(200,255,62,0.25)"; g.lineWidth = 18; g.beginPath(); g.arc(x, y, R + 6, 0, 2 * PI); g.stroke();
    alarma(g, { x, y: y + 110 * ap, e: 0.59 * ap, t, paz: 0.55, suena: 0.5 * dn, cara: dn > 0.2 ? "sorpresa" : "contento", mira: [0, -0.5] });
    for (const T of ding) { const w = t - T; if (w < 0 || w > 0.7) continue; g.save(); g.translate(x + 150 + 70 * w, y - 130 - 190 * w); g.rotate(0.3 * sin(w * 9)); g.globalAlpha *= 1 - w / 0.7; g.fillStyle = g.strokeStyle = "#EDFFB0"; g.lineWidth = 7; g.lineCap = "round"; g.scale(1.5, 1.5); g.beginPath(); g.ellipse(0, 20, 12, 9, -0.4, 0, 2 * PI); g.fill(); g.beginPath(); g.moveTo(10, 18); g.lineTo(10, -24); g.quadraticCurveTo(22, -18, 26, -4); g.stroke(); g.restore(); } }
  g.restore(); const w0 = 1 - suave(tramo(t, corte, corte + 0.14)); if (w0 > 0) { g.fillStyle = `rgba(255,232,180,${0.8 * w0})`; g.fillRect(0, 0, 1080, 1920); }
}

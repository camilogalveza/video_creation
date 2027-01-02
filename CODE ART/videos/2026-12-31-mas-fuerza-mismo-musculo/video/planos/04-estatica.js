// «Al principio se oye mal: unas jalan, otras preguntan «¿qué dijo?», y la barra tiembla.» (15,98-22,06)
// La orden sale de la bocina hecha pedazos. Las de la izquierda jalan; a la derecha, dos se quedan con la mano en la oreja: «¿qué dijo?».
// Cuando por fin entienden jalan tarde, y afuera la barra da tirones, cada lado por su cuenta.
import * as k from "#kit";
import { v } from "#voz";
import { bicho, POSES } from "#piezas/bichos.js";
import { CARAS, mezCara } from "#piezas/persona.js";
import { fondoDentro, sombraSuelo } from "#piezas/pintura.js";
import { aro, bocina, cable, golpe, gymBorroso, late, lim, orden } from "../mundo.js";
import { conBarra, nervio } from "./01-hook.js";
import { estadio, reflectores, soga } from "./03-estadio.js";

const { mez, suave, tramo } = k, { abs, exp, floor, max, min, sin } = Math, F = v.frase(5), T0 = F.inicio - 0.02, Tpr = F.t("principio"), Toy = F.t("oye"), Tma = F.t("mal"), Tun = F.t("unas"), Tja = F.t("jalan"), Tot = F.t("otras"), Tpg = F.t("preguntan"), Tqu = F.t("qué"), Tdi = F.t("dijo"), Ty = F.t("y"), Tba = F.t("barra"), Tti = F.t("tiembla"), FIN = v.frase(6).inicio - 0.02;
export const desde = () => T0;
export const rafagas = [T0 + 0.04, Tpr + 0.1, Toy, Tma + 0.02, Tun - 0.12, Tot + 0.02, Tpg + 0.18], jalones = [Tja - 0.04, Tja + 0.44, Tpg - 0.1, Tpg + 0.42], tarde = Tdi + 0.36, corte = Ty - 0.02, tirones = [Ty + 0.06, Tba + 0.02, Tti - 0.04, Tti + 0.24, Tti + 0.48, Tti + 0.7];

const tir = (t, T) => (t < T ? 0 : t < T + 0.15 ? suave((t - T) / 0.15) : 1 - 0.8 * suave(tramo(t, T + 0.15, T + 0.46)));
// La primera fila, las protagonistas: siempre las mismas cinco. pon(i) da lo que hace cada una (i de -2 a 2); tensa y jalada, la cuerda.
export const E1 = 1.62, Y1 = 1560, X1 = (i) => 540 + 372 * i;
export function primera(g, t, pon, { tensa = 1 } = {}) {
  for (let i = -2; i <= 2; i++) sombraSuelo(g, X1(i), Y1 + 6, 150, 26, 0.5); const dib = (i, o) => { const q = pon(i); bicho(g, "fibra", { x: X1(i) + (q.dx ?? 0), y: Y1, e: E1, semilla: i + 2, ...q, ...o }); }; for (let i = -2; i <= 2; i++) dib(i, { t: t + i });
  soga(g, -500, 1600, Y1, E1, tensa, t); g.save(); g.beginPath(); g.rect(-600, Y1 - 150 * E1 - 66, 2300, 132); g.clip(); for (let i = -2; i <= 2; i++) dib(i, { solo: "manos" }); g.restore();
}
// una mano en la oreja (o: 0 a 1) y la otra en la cuerda; lado: qué oreja
export function oye(P, o, lado, x = 122) {
  const q = { ...P }, c = lado > 0 ? "manoD" : "manoI", d = lado > 0 ? "manoI" : "manoD", r = lado > 0 ? [-108, -150] : [132, -150]; q[c] = [mez(P[c][0], lado * x, o), mez(P[c][1], -250, o)]; q[d] = [mez(P[d][0], r[0], o), -150]; q[lado > 0 ? "punoD" : "punoI"] = 1 - o; q[lado > 0 ? "codoD" : "codoI"] = o > 0.5 ? -lado : 1; if (o > 0.5) q[lado > 0 ? "codoI" : "codoD"] = -lado; q[lado > 0 ? "atrasD" : "atrasI"] = o > 0.5; q.inclina = mez(P.inclina, -lado * 0.13, o); q.dx = -lado * 8 * o; return q;
}
export const BOC = [540, 742], BE = 1.35;
// la bocina y sus aros. T: cuándo sale cada uno; limpia(T): 0 estática, 1 clara
export function suena(g, t, T, limpia, { vel = 1500, hasta = 1150 } = {}) {
  cable(g, [[760, -300], [700, 120], [600, 420], [540, BOC[1] - 205]], { ancho: 34, luz: 0.3 + 0.7 * T.reduce((a, q) => max(a, late(t, q, 4)), 0) }); let em = 0, lu = 0; for (const q of T) { const u = t - q, L = limpia(q); if (u < 0 || u > 0.9) continue; em += exp(-u * 7) * (L > 0.7 ? sin(u * 60) : 2 * k.azar(floor(t * 40))() - 1); lu = max(lu, exp(-u * 4)); }
  bocina(g, BOC[0] + 9 * em * (1 - limpia(t)), BOC[1] + 5 * em, BE, { empuja: lim(em, -1, 1), luz: 0.15 + 0.85 * lu, ang: 0.02 * em });
  for (const q of T) for (let i = 0; i < 3; i++) { const r = 190 + vel * (t - q - i * 0.07), L = limpia(q); if (t > q + i * 0.07 && r < hasta) aro(g, BOC[0], BOC[1], r, { limpia: L, t: t + i, al: (1 - r / hasta) * (1 - 0.2 * i), ancho: mez(11, 17, L), a0: 0.16, a1: 2.98 }); }
}
export function dibuja(g, t) {
  if (t >= corte) return afuera(g, t);
  const A = jalones.reduce((a, T) => max(a, tir(t, T)), 0), Z = suave(tramo(t, tarde, tarde + 0.14)), susto = rafagas.reduce((a, T) => max(a, late(t, T + 0.1, 7)), 0), sac = jalones.reduce((a, T) => a + 9 * golpe(t, T + 0.1, 7, 8), 0) + 16 * golpe(t, tarde + 0.08, 7, 7);
  const cx = k.claves([[T0, 540], [Tma + 0.3, 540], [Tun + 0.1, 262], [Tot - 0.06, 250], [Tpg - 0.02, 726], [Tqu - 0.12, 726], [Tqu + 0.04, 726], [corte, 726]])(t), cy = k.claves([[T0, 1100], [Tma + 0.3, 1100], [Tun + 0.1, 1260], [Tot - 0.06, 1260], [Tpg - 0.02, 1230], [Tqu - 0.12, 1230], [Tqu + 0.04, 1215], [corte, 1215]])(t), z = k.claves([[T0, 1.12], [Tma + 0.3, 1.0], [Tun + 0.1, 1.5], [Tot - 0.06, 1.55], [Tpg - 0.02, 1.16], [Tqu - 0.12, 1.18], [Tqu + 0.04, 1.3], [corte, 1.34]])(t);
  fondoDentro(g, t, { color: "musculo", foco: [540, 760], fuerza: 0.9 }); g.save(); g.translate(540, 1060 + sac); g.scale(z, z); g.translate(-cx, -cy); reflectores(g); estadio(g, t, { filas: 14, tensa: 0.4, jala: (d, i, f) => ((i * 5 + f * 3) % 7 < 4 ? max(A * 0.9, 0) : Z * 0.8), cara: (m, i, f) => ((i * 5 + f * 3) % 7 < 4 ? "esfuerzo" : "duda") });
  g.save(); g.fillStyle = "rgba(20,4,8,0.34)"; g.fillRect(-500, 600, 2200, 1500); g.restore();
  const oreja = (i, T) => suave(tramo(t, T, T + 0.2)) * (1 - suave(tramo(t, tarde - 0.14, tarde))), oI = [0, 0, oreja(0, Toy + 0.14), oreja(1, Tma + 0.14), 0];
  primera(g, t, (i) => { const jalan = i < 0 || i === 2, u = jalan ? A : Z * (0.75 + 0.25 * sin(t * 30)), P = POSES.jala(u), o = oI[i + 2], lado = i === 0 ? -1 : 1, habla = !jalan && i === 0 && t > Tqu - 0.02 && t < Tdi + 0.34 ? 0.45 + 0.5 * abs(sin((t - Tqu) * 13)) : 0;
    const arriba = t < Tun - 0.2, c = susto > 0.55 && t < Tun ? "ay" : jalan ? (A > 0.12 || t > Tja - 0.1 ? "esfuerzo" : "duda") : Z > 0.02 ? ["sorpresa", "esfuerzo", suave(tramo(t, tarde + 0.1, tarde + 0.26))] : habla ? { de: "duda", boca: habla, sonrisa: -0.1 } : "duda", q = { ...(o > 0 ? oye(P, o, lado) : P), cara: c, mira: arriba ? [-0.25 * i, -0.8] : jalan ? [0.5, 0.1] : t < Tpg ? [0.2 * lado, -0.7] : [-0.85 * lado, 0.05] };
    q.aplasta = (q.aplasta ?? 0) + 0.07 * golpe(t, tarde, 5, 7) * (jalan ? 0 : 1); return q; }, { tensa: lim(0.15 + 0.5 * A) });
  suena(g, t, rafagas, () => 0.02, { hasta: 760, vel: 1250 }); g.restore(); velo(g);
}
export const velo = (g) => { const d = g.createLinearGradient(0, 0, 0, 640); d.addColorStop(0, "rgba(12,3,8,0.94)"); d.addColorStop(0.74, "rgba(12,3,8,0.66)"); d.addColorStop(1, "rgba(12,3,8,0)"); g.fillStyle = d; g.fillRect(0, 0, 1080, 640); };
// afuera: la barra, a tirones
function afuera(g, t) {
  const f = suave(tramo(t, Tti - 0.1, Tti + 0.1)), temb = (4 + 7 * f) * sin(t * 63) + 3 * f * sin(t * 41), I = tirones.reduce((a, T, i) => a + (i % 2 ? 0.17 : -0.04) * tir(t, T), 0), D = tirones.reduce((a, T, i) => a + (i % 2 ? -0.04 : 0.17) * tir(t, T), 0), sac = tirones.reduce((a, T) => a + 7 * golpe(t, T + 0.06, 8, 8), 0), z = k.claves([[corte, 1.2], [Tti, 1.28], [FIN, 1.36]])(t);
  gymBorroso(g, t, { x: 0, y: -sac * 0.3, z: 1.1 }); g.save(); g.translate(540, 1060 + sac); g.scale(z, z); g.translate(-540, -1090); const c = mezCara({ ...CARAS.esfuerzo, mira: [0.6 * sin(t * 9), 0.3] }, { ...CARAS.esfuerzo, ojos: [0.95, 0.2], boca: 1.3, mira: [0.3, 0.5] }, f), r = conBarra(g, t, { up: [0.42 + I + 0.02 * sin(t * 27), 0.42 + D + 0.02 * sin(t * 31 + 2)], temb, cara: c, suena: 0.5 + 0.5 * f, baja: 20 });
  g.fillStyle = "rgba(3,9,9,0.3)"; g.fillRect(-900, -900, 2900, 3800); for (const i of [0, 1]) { const N = nervio(r, i), u = ((t - corte) * 2.1 + i * 0.3) % 1; orden(g, N, max(0, u - 0.34), min(1, u + 0.06), { limpia: 0.04, t: t + i * 3, alto: 15, ancho: 7, al: 0.95 }); orden(g, N, max(0, u + 0.5 - 0.2), min(1, u + 0.56), { limpia: 0, t: t + i * 5, alto: 12, ancho: 6, al: 0.7 }); } g.restore();
  const d = g.createLinearGradient(0, 0, 0, 620); d.addColorStop(0, "rgba(4,10,10,0.85)"); d.addColorStop(0.74, "rgba(4,10,10,0.6)"); d.addColorStop(1, "rgba(4,10,10,0)"); g.fillStyle = d; g.fillRect(0, 0, 1080, 620);
  const ap = suave(tramo(t, FIN - 0.16, FIN - 0.01)); if (ap > 0) { g.fillStyle = `rgba(2,6,12,${0.93 * ap})`; g.fillRect(0, 0, 1080, 1920); } // se apaga el gimnasio: mañana más
}

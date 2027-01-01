// «Con cada entrenamiento se oye más claro, y el mismo equipo jala más fuerte.» (22,06-27,02)
// Día tras día sube la misma barra, y a cada repetición la orden que le baja por dentro pierde un poco de estática, hasta que en «claro»
// queda limpia. La bocina suena entera: las mismas de antes se miran, agarran y jalan todas a la vez. Afuera, la barra sale volando.
import * as k from "#kit";
import { v } from "#voz";
import { POSES } from "#piezas/bichos.js";
import { CARAS, mezCara } from "#piezas/persona.js";
import { fondoDentro } from "#piezas/pintura.js";
import { golpe, gymBorroso, late, lim, orden } from "../mundo.js";
import { conBarra, nervio } from "./01-hook.js";
import { estadio, reflectores } from "./03-estadio.js";
import { oye, primera, suena, velo } from "./04-estatica.js";

const { mez, suave, tramo } = k, { abs, exp, max, min, sin } = Math, F = v.frase(6), T0 = F.inicio - 0.02, Tca = F.t("cada"), Ten = F.t("entrenamiento"), Toy = F.t("oye"), Tmas = F.t("más"), Tcl = F.t("claro"), Ty = F.t("y"), Tmi = F.t("mismo"), Teq = F.t("equipo"), Tja = F.t("jala"), Tmas2 = F.t("más", 2), Tfu = F.t("fuerte"), FIN = v.frase(7).inicio - 0.02;
export const desde = () => T0;
export const reps = [Tca, Ten + 0.18, Ten + 0.58, Toy + 0.14, Tcl + 0.02], adentro = Ty - 0.04, suenan = [Ty + 0.06, Tmi + 0.02, Teq + 0.02, Tja - 0.06, Tmas2 - 0.04, Tfu - 0.04], jala = Tja + 0.02, mas = Tmas2, fuerte = Tfu, vuela = Tfu + 0.1;

const LIMPIA = [0.05, 0.28, 0.52, 0.78, 1], nivel = (t) => reps.reduce((a, T, i) => mez(a, LIMPIA[i], suave(tramo(t, T - 0.06, T + 0.08))), 0.02);
export function dibuja(g, t) { if (t < adentro) return dias(g, t); if (t < vuela) return equipo(g, t); arriba(g, t); }
const oscuro = (g, a = 0.85) => { const d = g.createLinearGradient(0, 0, 0, 620); d.addColorStop(0, `rgba(4,10,10,${a})`); d.addColorStop(0.74, `rgba(4,10,10,${a * 0.7})`); d.addColorStop(1, "rgba(4,10,10,0)"); g.fillStyle = d; g.fillRect(0, 0, 1080, 620); };
// un día por repetición: la luz del gimnasio cambia, la barra sube cada vez más fácil y la señal se limpia
function dias(g, t) {
  const L = nivel(t), up = lim(0.34 + reps.reduce((a, T, i) => max(a, 0.66 * (i === 4 ? suave(tramo(t, T - 0.14, T + 0.02)) : suave(tramo(t, T - 0.14, T + 0.02)) * (1 - suave(tramo(t, T + 0.08, (reps[i + 1] ?? 99) - 0.14))))), 0)), n = reps.filter((T) => t >= T - 0.14).length, dia = suave(tramo(t, (reps[n - 1] ?? 0) - 0.14, (reps[n - 1] ?? 0) + 0.02)), de = (q) => [1, 0.35, 1.1, 0.35, 1.25, 1.25][max(0, q)], luz = mez(de(n - 1), de(n), dia), noche = lim((1 - luz) / 0.65), temb = 8 * (1 - L) ** 1.3 * sin(t * 62), z = k.claves([[T0, 1.24], [reps[0], 1.17], [adentro, 1.3]])(t), gol = reps.reduce((a, T) => a + 8 * golpe(t, T, 7, 8), 0);
  gymBorroso(g, t, { y: -gol * 0.3, z: 1.08, luz }); g.save(); g.translate(540, 1060 + gol); g.scale(z, z); g.translate(-540, -1090); const c = mezCara(CARAS.esfuerzo, { ...CARAS.sonrisaGrande, mira: [0, 0.05] }, suave(tramo(L, 0.3, 0.95))), r = conBarra(g, t, { up, temb, cara: c, baja: 26 * (1 - up) * (1 - L), suena: 0.5 * (1 - L) });
  g.fillStyle = `rgba(3,8,20,${0.34 + 0.24 * noche - 0.14 * L * (1 - noche)})`; g.fillRect(-900, -900, 2900, 3800); const claro = late(t, reps[4], 1.6);
  for (const i of [0, 1]) { const N = nervio(r, i); if (L > 0.02) { const u = (t * 1.9 + 0.1) % 1; for (const q of [u, u + 0.5]) { const b = q % 1; orden(g, N, max(0, b - 0.42), min(1, b + 0.04), { limpia: L, t: t + i * 3, alto: mez(15, 9, L), ancho: mez(6, 10, L), al: mez(0.75, 1, L) }); } } if (L > 0.9) orden(g, N, 0, 1, { limpia: 1, t, alto: 5, ancho: 9, al: 0.8 * suave(tramo(t, reps[4] - 0.02, reps[4] + 0.08)) }); }
  k.brillo(g, r.cabeza.x, r.cabeza.y - 110, 330, "190,255,50", (0.16 + 0.4 * L) * (0.75 + 0.25 * sin(t * 12)) + 0.4 * claro); k.brillo(g, r.cuello.x, r.cuello.y - 40, 120, "220,255,120", 0.3 * L + 0.4 * claro); g.restore(); oscuro(g); const ap = 1 - suave(tramo(t, T0 + 0.03, T0 + 0.2)); if (ap > 0) { g.fillStyle = `rgba(2,6,12,${0.93 * ap})`; g.fillRect(0, 0, 1080, 1920); } // y al día siguiente se enciende otra vez
}
// las mismas de antes, ahora sí
function equipo(g, t) {
  const U = 0.6 * suave(tramo(t, jala - 0.04, jala + 0.16)) + 0.2 * suave(tramo(t, mas - 0.02, mas + 0.14)) + 0.6 * suave(tramo(t, fuerte - 0.06, fuerte + 0.03)) - 0.12 * golpe(t, jala + 0.12, 4, 8), sac = 16 * golpe(t, jala + 0.08, 7, 7) + 20 * golpe(t, fuerte, 8, 6), ya = suave(tramo(t, suenan[0] + 0.08, suenan[0] + 0.22)), ag = suave(tramo(t, Tmi - 0.02, Tmi + 0.2));
  const z = k.claves([[adentro, 1.02], [Teq, 1.1], [jala, 1.12], [mas, 1.18], [fuerte, 1.34], [vuela, 1.4]])(t), cy = k.claves([[adentro, 1100], [jala, 1120], [fuerte, 1190], [vuela, 1200]])(t);
  fondoDentro(g, t, { color: "musculo", foco: [540, 760], fuerza: 1 }); const ro = 0.07 * suave(tramo(t, fuerte - 0.05, fuerte + 0.06)); g.save(); g.translate(540, 1060 + sac); g.rotate(-ro); g.scale(z, z); g.translate(-540, -cy); reflectores(g); estadio(g, t, { filas: 14, jala: (d) => min(1, U), cara: (m) => (U > 0.3 ? (m === 1 ? "grito" : "esfuerzo") : "contento") }); g.fillStyle = "rgba(20,4,8,0.3)"; g.fillRect(-500, 600, 2200, 1500);
  primera(g, t, (i) => { const P = POSES.jala(lim(U, 0, 1.4)), o = i === 0 || i === 1 ? 1 - ag : 0, lado = i === 0 ? -1 : 1, q = { ...(o > 0 ? oye(P, o, lado) : P), luz: 0.08 * ya, cara: U > 0.25 ? (i % 2 ? "grito" : "esfuerzo") : ["sorpresa", "contento", suave(tramo(t, Tmi - 0.1, Tmi + 0.14))], mira: U > 0.25 ? [0.6, 0.05] : t < Tmi - 0.06 ? [-0.25 * i, -0.8] : [i <= 0 ? 0.7 : -0.7, 0] };
    q.sube = 20 * abs(sin((t - suenan[0]) * 9)) * late(t, suenan[0] + 0.1, 5); return q; }, { tensa: lim(0.3 + 0.9 * suave(tramo(t, Tmi, jala))) });
  const ten = suave(tramo(t, jala, jala + 0.2)) * (0.5 + 0.5 * suave(tramo(t, fuerte - 0.05, fuerte + 0.03))); g.save(); g.globalCompositeOperation = "screen"; g.lineCap = "round"; for (const [w, a] of [[60, 0.1], [34, 0.16], [12, 0.5], [4, 1]]) { g.strokeStyle = `rgba(214,255,110,${a * ten})`; g.lineWidth = w; g.beginPath(); g.moveTo(-500, 1560 - 243); g.lineTo(1600, 1560 - 243); g.stroke(); } const q = k.azar(9); for (let i = 0; i < 26; i++) { const T = i % 2 ? fuerte - 0.03 : jala + 0.04, w = (t - T) * (1.6 + q()), x = -80 + 1240 * q(), d = -(60 + 190 * q()); if (w > 0 && w < 1) k.brillo(g, x + d * w, 1556 - 90 * sin(w * 2.6) * q(), 30 + 46 * w, "255,206,170", 0.5 * (1 - w)); } g.restore();
  suena(g, t, suenan, () => 1); g.restore(); velo(g); const w = suave(tramo(t, vuela - 0.07, vuela)); if (w > 0) { g.fillStyle = `rgba(226,255,150,${0.85 * w})`; g.fillRect(0, 0, 1080, 1920); velo(g); }
}
// y la barra se le va de las manos
function arriba(g, t) {
  const u = t - vuela, V = 90 + 9000 * u * u + 1500 * u, ab = suave(tramo(u, 0.02, 0.18)), sac = 22 * golpe(t, vuela, 8, 7), m = suave(tramo(u, 0.34, 0.46)), z = k.claves([[vuela, 1.34], [vuela + 0.2, 1.16], [FIN, 1.22]])(t); let c = mezCara(CARAS.sonrisaGrande, { ...CARAS.sorpresa, mira: [0, -1] }, suave(tramo(u, 0, 0.1))); c = mezCara(c, { ...CARAS.sonrisaGrande, mira: [0, 0], ojos: [1.15, 1.15] }, m);
  gymBorroso(g, t, { y: -40 * ab, z: 1.1, luz: 1.2 }); g.save(); g.translate(540, 1060 + sac); g.scale(z, z); g.translate(-540, -1090); const r = conBarra(g, t, { up: 1, cara: c, vuela: max(1, V), abre: ab, cabeza: -3 * (1 - m) }); for (let i = 0; i < 14; i++) { const a = k.azar(i + 3), x = 540 + (a() * 2 - 1) * 420, w = u * 2.6 - 0.15 * a(); if (w > 0 && w < 1) { g.save(); g.globalCompositeOperation = "screen"; g.strokeStyle = `rgba(226,255,170,${0.8 * (1 - w)})`; g.lineWidth = 9; g.lineCap = "round"; const y = 1180 - 900 * w - 200 * a(); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 190 * (1 - w)); g.stroke(); g.restore(); } }
  for (const i of [0, 1]) { const N = nervio(r, i); orden(g, N, 0, 1, { limpia: 1, t, alto: 6, ancho: 9, al: 0.9 * late(t, vuela, 3) }); } g.restore(); oscuro(g); const w = 1 - suave(tramo(u, 0, 0.1)); if (w > 0) { g.fillStyle = `rgba(226,255,150,${0.85 * w})`; g.fillRect(0, 0, 1080, 1920); oscuro(g, 0.7); }
}

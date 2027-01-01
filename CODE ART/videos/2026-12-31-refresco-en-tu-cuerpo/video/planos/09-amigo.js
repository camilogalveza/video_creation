// «Envíaselo a ese amigo que dice que un almuerzo sin refresco no es almuerzo.» (40,98-45,76)
// El almuerzo más rico del mundo, humeando, y el amigo de brazos cruzados: ni lo mira. Le ponen la lata: se le ilumina la cara, la abraza como
// a un bebé… y nos la acerca hasta que la anilla llena la pantalla: es la lata del principio (bucle).
import * as k from "#kit";
import { v } from "#voz";
import { lata } from "#piezas/casa.js";
import { alcanzaFrente, CARAS, LOOKS, mezCara, mezPose, persona, POSES } from "#piezas/persona.js";
import { almuerzo, destello, fonda, golpe, late, lim, llega, mesa, velo } from "../mundo.js";
import { dibuja as hook, fondoLata, lataAbre } from "./01-hook.js";

const { mez, suave, tramo } = k, { PI, abs, cos, exp, max, min, sin } = Math, TAU = PI * 2, F = v.frase(10), T0 = F.inicio - 0.02, Tes = F.t("ese"), Tam = F.t("amigo"), Tdi = F.t("dice"), Tal = F.t("almuerzo"), Tsi = F.t("sin"), Tre = F.t("refresco"), Tno = F.t("no"), Ta2 = F.t("almuerzo", 2), DUR = v.duracion;
export const desde = () => T0;
export const bufa = Tam + 0.1, voltea = Tsi - 0.04, desliza = Tre - 0.1, frena = Tre + 0.16, agarra = Tre + 0.42, abraza = Tno - 0.08, acerca = DUR - 0.78;

const PX = 540, PY = 1612, PE = 1.19, MY = 1452;
const br = (S, a, b, o = {}) => [{ ...alcanzaFrente(S, 0, a, { codo: 1, m: 0, mano: "relajada", ...(o.a || {}) }), encima: true }, { ...alcanzaFrente(S, 1, b, { codo: 1, m: 0, mano: "relajada", ...(o.b || {}) }), encima: true }];
function escena(g, t) {
  const cr = { ...POSES.frente.dePie(), torso: 0, hombros: [10 + 9 * late(t, bufa, 3), 10 + 9 * late(t, bufa, 3)], cabeza: mez(-3, -9, suave(tramo(t, voltea, voltea + 0.16))), gira: [mez(0.1, -0.62, suave(tramo(t, voltea, voltea + 0.16))), mez(0.06, -0.1, suave(tramo(t, voltea, voltea + 0.16)))] }; cr.brazos = br(cr, [96, -272], [-92, -236], { a: { mano: "dorso" }, b: { mano: "dorso" } });
  const as = { ...POSES.frente.dePie(), torso: 0, cabeza: 4, hombros: [18, 18], gira: [0.42, 0.14] }; as.brazos = br(as, [-196, -336], [186, -214], { a: { mano: "abierta" }, b: { mano: "abierta" } });
  const me = sin(t * 5.4), ab = { ...POSES.frente.dePie(), torso: 2.4 * me, cabeza: 11 + 2 * me, hombros: [22, 22], gira: [0.24, 0.1] }; ab.brazos = br(ab, [92, -318 + 4 * me], [-66, -236 + 4 * me], { a: { mano: "dorso" }, b: { mano: "dorso" } });
  const da = { ...POSES.frente.dePie(), torso: 0, cabeza: 0, hombros: [12, 12], gira: [0, 0.1] }; da.brazos = br(da, [-84, -262], [84, -262], { a: { mano: "puno" }, b: { mano: "puno" } });
  const u1 = suave(tramo(t, frena - 0.14, frena + 0.04)), u2 = suave(tramo(t, agarra - 0.02, abraza)), u3 = suave(tramo(t, acerca - 0.2, acerca + 0.02)), pose = u3 > 0 ? mezPose(ab, da, u3) : u2 > 0 ? mezPose(as, ab, u2) : mezPose(cr, as, u1);
  const enojo = { ...CARAS.serio, mira: [0.05, 0.1], sube: -0.5, infla: 0.35 * late(t, bufa, 2.4) }, hmf = { ...CARAS.serio, ojos: [0.1, 0.1], cejas: [0.5, 0.5], frunce: [0.5, 0.5], sube: -0.7, mira: [-0.8, 0] }, ve = { ...CARAS.sorpresa, mira: [0.95, 0.55] }, feliz = { ...CARAS.sonrisaGrande, mira: [0.9, 0.6] }, amor = { ...CARAS.alivio, sube: 1, boca: 1.2, rubor: 0.9 }, cara = u3 > 0 ? mezCara(amor, { ...CARAS.sonrisaGrande, mira: [0, 0.1] }, u3) : t > agarra ? mezCara(feliz, amor, suave(tramo(t, abraza - 0.1, abraza + 0.1))) : t > frena - 0.14 ? mezCara(mezCara(hmf, ve, u1), feliz, suave(tramo(t, frena + 0.14, frena + 0.26))) : mezCara(enojo, hmf, suave(tramo(t, voltea, voltea + 0.14)));
  // la lata: se desliza por la mesa, sube a los brazos y se queda ahí
  const d1 = 1 - (1 - tramo(t, desliza, frena)) ** 2.4, T = [[mez(1320, 812, d1), MY + 26, 0.03 * sin(t * 30) * (1 - d1), 0.34], [PX + 24 * PE, PY - 330 * PE * 1.07 + 136 + 5 * me, -0.3 + 0.05 * me, 0.35], [PX, 1290, 0, 0.42]], L = u3 > 0 ? T[1].map((a, i) => mez(a, T[2][i], u3)) : u2 > 0 ? T[0].map((a, i) => mez(a, T[1][i], u2) - (i === 1 ? 120 * sin(u2 * PI) : 0)) : T[0], pinta = (g) => lata(g, { x: L[0], y: L[1], e: L[3], ang: L[2], abierta: 0, frio: 1, t, ancla: "base", sombra: false });
  const z = k.claves([[T0, 1.1], [Tal, 1.02], [desliza, 1.0], [abraza, 1.16], [acerca, 1.24]])(t), fy = k.claves([[T0, 1010], [Tal, 1060], [desliza, 1070], [abraza, 1010], [acerca, 1000]])(t); fonda(g, t, { z: 1.04 + 0.1 * (z - 1), luz: 0.95 }); k.brillo(g, 560, 860, 700, "255,214,150", 0.16 + 0.3 * u1);
  g.save(); g.translate(540, 1060 + 9 * golpe(t, frena, 8, 8)); g.scale(z, z); g.translate(-540, -fy);
  const con = t > agarra - 0.02; persona(g, { x: PX, y: PY + 6 * abs(sin(t * 11)) * u1 * (1 - u2), e: PE, t, look: LOOKS.amigo, pose, cara, vida: 0.5, agarra: con ? { izq: pinta } : {} });
  if (t > abraza) for (let i = 0; i < 7; i++) { const w = ((t - abraza) * 0.9 + i * 0.29) % 1, x = PX + 30 + (i % 2 ? 1 : -1) * (176 + 52 * (i % 3)) + 20 * sin(w * 6 + i), y = 1010 - 330 * w + 50 * (i % 3), s = 54 * sin(min(1, w * 1.6) * PI * 0.5) * (1 - 0.7 * w) + 6; if ((t - abraza) * 0.9 + i * 0.29 < 0.29 * i + 0.02) continue; g.save(); g.globalAlpha *= (1 - w) * (1 - u3); g.translate(x, y); g.rotate(0.2 * sin(w * 5 + i)); g.scale(s / 20, s / 20); g.fillStyle = "#FF5A6E"; g.beginPath(); g.moveTo(0, 16); g.bezierCurveTo(-26, -2, -16, -22, 0, -9); g.bezierCurveTo(16, -22, 26, -2, 0, 16); g.fill(); g.fillStyle = "rgba(255,255,255,0.7)"; g.beginPath(); g.ellipse(-8, -8, 3, 2, -0.6, 0, TAU); g.fill(); g.restore(); }
  mesa(g, { y: MY, e: 1.3 }); const al = late(t, Tal, 2); almuerzo(g, { x: mez(540, 400, suave(tramo(t, desliza - 0.1, frena))), y: MY - 4, e: 0.74 * (1 + 0.05 * al * sin((t - Tal) * 20)), t, vapor: 1.5 }); k.brillo(g, 540, MY - 60, 520, "255,226,160", 0.14 + 0.4 * al); for (const [i, [x, y]] of [[330, 1350], [720, 1390], [520, 1300]].entries()) destello(g, x, y, 70 * abs(sin(t * 4 + i * 2)) * (t < desliza ? 1 : 0), 0.8);
  if (!con) { if (t > desliza) { g.fillStyle = "rgba(60,8,10,0.4)"; g.beginPath(); g.ellipse(L[0] + 8, L[1] - 4, 84, 20, 0, 0, TAU); g.fill(); pinta(g); if (t < frena) { g.save(); g.globalCompositeOperation = "screen"; g.lineCap = "round"; for (let i = 0; i < 6; i++) { g.strokeStyle = `rgba(255,236,206,${0.5 * (1 - d1)})`; g.lineWidth = 6; g.beginPath(); g.moveTo(L[0] + 90, L[1] - 40 - i * 44); g.lineTo(L[0] + 250 + 40 * sin(i * 2), L[1] - 40 - i * 44); g.stroke(); } g.restore(); } } if (t > frena) { const w = late(t, frena, 4); k.brillo(g, L[0], L[1] - 160, 330, "255,246,220", 0.8 * w); destello(g, L[0] + 70, L[1] - 280, 130 * w, w); } }
  g.restore();
}
export function dibuja(g, t) {
  const u = tramo(t, acerca, DUR), w = u ** 1.5; if (u < 1) { if (u < 0.86) { g.save(); const zz = 1 + 0.25 * w; g.translate(540, 1000); g.scale(zz, zz); g.translate(-540, -1000); escena(g, min(t, acerca + 0.001)); g.restore(); } }
  if (u > 0) { const a = suave(tramo(u, 0.28, 0.86)); g.save(); g.globalAlpha *= a; fondoLata(g); g.restore(); const z0 = 0.235, z = z0 * (1 / z0) ** suave(u ** 0.9), d = 1 - suave(tramo(u, 0, 0.8)); g.save(); g.globalAlpha *= suave(tramo(u, 0, 0.1)); lataAbre(g, t - DUR, { cerca: z - 1, fondo: false, dx: 0, dy: 40 * d }); g.restore(); velo(g, "3,12,12", 0.8); } else velo(g, "10,16,16", 0.9);
}

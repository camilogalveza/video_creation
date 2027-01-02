// «De cada 10 kilos de grasa que pierdes, más de 8 se van en tu aliento.» (27,8-32,2)
// La balanza del principio con diez cubos de gelatina de oro. La cámara se abre y aparece él, enorme, con los cachetes llenos: sopla
// como a un diente de león y los cubos se vuelven nube, de uno en uno. En «8» ya se fueron ocho; la aguja cae. Lo que queda se
// derrite en un charquito de agua.
import * as k from "#kit";
import { v } from "#voz";
import { CABEZA } from "#piezas/cuerpo-medidas.js";
import { CARAS, mezCara, persona, POSES } from "#piezas/persona.js";
import { aguja, bascula } from "#piezas/bascula.js";
import { aliento, gotaAgua, nube, pilaCubos } from "#piezas/celulas.js";
import { cuarto, ponCam } from "../mundo.js";

const { mez, suave, tramo } = k, F = v.frase(7), T0 = F.inicio, TG = F.t("grasa"), TS = F.t("pierdes") + 0.16, T8 = F.t("8"), TA = F.t("aliento"), FIN = v.frase(8).inicio;
export const desde = () => T0;
// cuándo se va cada cubo: ocho antes de que acabe de decir «8»; el noveno, a medias
export const SEVAN = Array.from({ length: 8 }, (_, i) => mez(TS + 0.05, T8 + 0.16, i / 7));
const quedan = (t) => { let n = 10; for (const s of SEVAN) n -= suave(tramo(t, s, s + 0.2)); return n - 0.4 * suave(tramo(t, T8 + 0.36, T8 + 0.7)); };
export const momentos = { entra: TG, sopla: TS - 0.04, ocho: SEVAN[7], agua: TA - 0.05 };
const W = 158, PLATO_Y = 1000;
let CUBOS; // el sitio de cada cubo, tal como los pone pilaCubos
const MEDIDA = k.lienzo(8, 8);
const sitios = () => (CUBOS ??= pilaCubos(MEDIDA.getContext("2d"), { x: 540, y: PLATO_Y + 6, w: W, quedan: 10, t: 0 }));

export function dibuja(g, t) {
  const ab = suave(tramo(t, TG - 0.12, TS - 0.06)), cam = { s: mez(1.02 + 0.06 * tramo(t, T0, TG), 0.8, ab) + 0.035 * suave(tramo(t, TS, FIN)), x: mez(540, 352, ab), y: mez(842, 800, ab) };
  const sop = suave(tramo(t, TS - 0.05, TS + 0.06)) * (1 - suave(tramo(t, TA + 0.06, TA + 0.26))), lleno = suave(tramo(t, TG, TG + 0.3)) * (1 - suave(tramo(t, TS - 0.05, TS + 0.06))), fin = suave(tramo(t, TA + 0.1, TA + 0.34));
  const q = quedan(t), agua = suave(tramo(t, TA - 0.16, TA + 0.42)), cae = tramo(t, T0 - 0.05, T0 + 0.16), bote = t > T0 + 0.2 ? Math.exp(-(t - T0 - 0.2) * 6) * Math.sin((t - T0 - 0.2) * 22) : 0;
  const kg = t < T0 + 1 ? aguja(t, T0 + 0.18, 1.5, 10) : q * (1 - agua) + 1.6 * agua + (sop > 0.3 ? 0.14 * Math.sin(t * 31) : 0);
  cuarto(g, cam, { t, oro: 0.35 + 0.06 * q + 0.35 * sop, mece: 0.1 * Math.sin(t * 2) });
  { const d = g.createLinearGradient(0, 0, 0, 620); d.addColorStop(0, "rgba(2,10,10,1)"); d.addColorStop(0.3, "rgba(2,10,10,0.9)"); d.addColorStop(1, "rgba(2,10,10,0)"); g.fillStyle = d; g.fillRect(0, 0, 1080, 620); }
  g.save(); ponCam(g, cam); const C = sitios();
  // él: se asoma desde la izquierda, inclinado, con los cachetes llenos… y sopla. El aliento pasa por detrás de los cubos
  const ent = suave(tramo(t, TG - 0.2, TG + 0.3)), e = 3.25, giro = 0.5, fx = mez(-900, -150, ent) - 34 * lleno + 40 * sop, fy = 668 + 12 * sop;
  let c = mezCara({ ...CARAS.picaro, mira: [0.9, 0.2] }, { ...CARAS.resopla, abre: 0.02, infla: 1.8, mira: [0.9, 0.35] }, lleno); c = mezCara(c, { ...CARAS.sopla, infla: 1.1, abre: 0.4, boca: 0.72, ojos: [0.8, 0.8], mira: [0.8, 0.3], cejas: [1, 1] }, sop); c = mezCara(c, { ...CARAS.feliz, mira: [0.9, 0.5], cejas: [1, 1.1] }, fin);
  if (ent > 0) { g.save(); g.translate(fx, fy); g.rotate(giro); const r = persona(g, { x: 0, y: -CABEZA.centro * e, e, pose: { ...POSES.frente.dePie(), gira: [0.98, 0.02], cabeza: -5 - 5 * lleno + 5 * sop, torso: 0, hombros: [14 * lleno, 14 * lleno] }, cara: c, t, vida: 1, aire: lleno }); g.restore();
    const bx = fx + r.boca.x * Math.cos(giro) - r.boca.y * Math.sin(giro), by = fy + r.boca.x * Math.sin(giro) + r.boca.y * Math.cos(giro);
    if (t > TS - 0.03) { const a = t < TA + 0.06 ? Math.min(0.5, 0.05 + ((t - TS) / 0.42) * 0.5) : 0.5 + (t - TA - 0.06) * 0.95; if (a < 1) aliento(g, { x: bx + 10, y: by + 2, dir: -0.17, u: a, fuerza: 0.8, largo: 1400, ancho: 1.55, sube: 0.12, t, semilla: 52 }); } }
  // la balanza, con lo que queda encima
  bascula(g, { x: 540, y: PLATO_Y, kilos: kg, max: 10, hunde: kg + 16 * bote, luz: 0.9, encima: (g) => {
    if (agua > 0) { const rx = 190 * agua, ry = 20 * agua + 4; g.save(); g.translate(0, 2); const d = g.createLinearGradient(-rx, -ry, rx, ry); d.addColorStop(0, "#CFEFFF"); d.addColorStop(0.3, "#63B4FF"); d.addColorStop(0.75, "#2672DC"); d.addColorStop(1, "#8FD0FF"); g.fillStyle = d; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 6.2); g.fill(); g.fillStyle = "rgba(255,255,255,0.85)"; g.beginPath(); g.ellipse(-rx * 0.45, -ry * 0.35, rx * 0.2, ry * 0.18, -0.06, 0, 6.2); g.fill(); g.restore(); }
    g.save(); g.translate(-540, -PLATO_Y - 250 * (1 - cae * cae) - 26 * Math.max(0, bote)); pilaCubos(g, { x: 540, y: PLATO_Y + 6, w: W, quedan: q, t, tiembla: 0.35 + 1.4 * Math.exp(-Math.max(0, t - T0 - 0.2) * 3.4), al: 1 - suave(tramo(agua, 0.1, 0.75)) }); g.restore();
  } });
  if (agua > 0 && agua < 1) for (let i = 0; i < 5; i++) { const a = tramo(t, TA - 0.12 + i * 0.07, TA + 0.2 + i * 0.07); if (a > 0 && a < 1) gotaAgua(g, { x: 410 + i * 62, y: PLATO_Y - 130 + 128 * a * a, r: 15, punta: 1, t: t + i }); }
  // los que se van, hechos nube: salen volando hacia arriba, uno detrás de otro
  SEVAN.forEach((s, i) => { const u = (t - s - 0.04) / 1.2, p = C[9 - i]; if (u > 0 && u < 1) nube(g, { x: p.x + 16, y: p.y - W * 0.5, r: 108 + 12 * (i % 3), u, va: [250 + 90 * (i % 3), -130 - 60 * (i % 4)], t: t + i, semilla: i + 3, chispas: 10 }); });
  g.restore();
}

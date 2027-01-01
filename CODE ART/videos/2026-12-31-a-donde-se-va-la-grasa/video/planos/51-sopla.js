// «Así que la grasa no se suda: se sopla.» (37,4-40,4)
// Su cara a tres cuartos, enorme, con las luces de la ciudad detrás. En «suda» le baja por la sien una gota que es pura agua y
// se le cae del mentón. Toma aire, se le hinchan los cachetes… y en «sopla» suelta un río de oro que cruza la pantalla y lo ilumina.
import * as k from "#kit";
import { v } from "#voz";
import { CABEZA } from "#piezas/cuerpo-medidas.js";
import { CARAS, mezCara, persona, POSES } from "#piezas/persona.js";
import { aliento, gotaAgua } from "#piezas/celulas.js";
import { fondoNoche } from "./50-resopla.js";

const { mez, suave, tramo } = k, F = v.frase(9), T0 = F.inicio, TG = F.t("suda") - 0.34, TC = F.t("suda") + 0.44, TA = F.t("se", 2) - 0.14, TO = F.t("sopla") + 0.02;
export const desde = () => T0;
export const momentos = { gota: TG + 0.1, cae: TC, aire: TA - 0.12, sopla: TO };

const LUCES = (() => { const r = k.azar(12); return Array.from({ length: 16 }, () => [r() * 1180 - 50, 620 + r() * 620, 34 + r() * 62, r() < 0.68 ? "255,196,110" : "150,220,210", r()]); })();
export function dibuja(g, t) {
  const sop = suave(tramo(t, TO - 0.05, TO + 0.12)), toma = suave(tramo(t, TA - 0.12, TO - 0.12)) * (1 - sop), golpe = t > TO ? Math.exp(-(t - TO) * 7) * Math.sin((t - TO) * 40) : 0, luz = suave(tramo(t, TO + 0.05, TO + 0.6));
  const z = mez(1, 1.07, suave(tramo(t, T0, TO))) - 0.15 * suave(tramo(t, TO - 0.16, TO + 0.3)), sigue = 560 * suave(tramo(t, TO + 0.1, F.fin + 0.28));   // en «sopla» la cámara se abre y se va detrás del oro
  g.save(); g.translate(540, 960); g.scale(z, z); g.translate(-540 + golpe * 9 - sigue, -960 + golpe * 5);
  g.save(); g.translate(540 + sigue, 960); g.scale(1.42, 1.42); g.translate(-540, -960); fondoNoche(g, t, 300 + (t - T0) * 40 + sigue * 0.5, 1, "lado"); g.restore();
  // las luces de la ciudad, desenfocadas
  g.save(); g.globalCompositeOperation = "screen"; for (const [x, y, r, c, f] of LUCES) { const X = x - (t - T0) * 14 * (0.5 + f) + sigue * 0.55, a = (0.16 + 0.14 * f) * (0.9 + 0.1 * Math.sin(t * 2 + f * 9)); const d = g.createRadialGradient(X, y, r * 0.2, X, y, r); d.addColorStop(0, `rgba(${c},${a})`); d.addColorStop(0.82, `rgba(${c},${a * 0.95})`); d.addColorStop(0.93, `rgba(${c},${a * 1.35})`); d.addColorStop(1, `rgba(${c},0)`); g.fillStyle = d; g.beginPath(); g.arc(X, y, r, 0, 6.28); g.fill(); } g.restore();
  // él
  const gu = tramo(t, TG, TC - 0.02), e = 3.1, mirada = suave(tramo(t, TG + 0.12, TG + 0.3)) * (1 - suave(tramo(t, TA - 0.1, TA + 0.1)));
  let c = mezCara({ ...CARAS.picaro, gira: [0, 0] }, { ...CARAS.serio, mira: [-0.75, 0.55], cejas: [0.9, 0.3], frunce: [0, 0] }, mirada);
  const AIRE = { ...CARAS.sorpresa, ojos: [1.05, 1.05], abre: 0.5, boca: 0.8, redonda: 0.9, infla: -0.2, cejas: [1.1, 1.1], mira: [0.3, -0.1] }, LLENO = { ...CARAS.resopla, abre: 0.02, infla: 1.7, mira: [0.35, 0] }, SUELTA = { ...CARAS.sopla, ojos: [0.66, 0.66], bajo: [0.5, 0.5], cejas: [1, 1], infla: 1.15, abre: 0.42, boca: 0.72, mira: [0.4, 0.05] };
  c = mezCara(c, AIRE, suave(tramo(t, TA - 0.14, TA + 0.02))); c = mezCara(c, LLENO, suave(tramo(t, TO - 0.24, TO - 0.09))); c = mezCara(c, SUELTA, sop);
  const pose = { ...POSES.frente.dePie(), gira: [mez(0.86, 0.98, sop), mez(0, -0.14, toma) + 0.06 * sop], cabeza: -5 * toma + 3.5 * sop, torso: -2.5 * toma + 3 * sop, hombros: [22 * toma, 22 * toma] };
  const xc = 418 + 14 * sop, yc = 1000 - 14 * toma, r = persona(g, { x: xc, y: yc - CABEZA.centro * e, e, pose, cara: c, t, vida: 1, aire: 0.3 + 1.2 * toma, gota: gu > 0 && gu < 1 ? gu * 0.985 : undefined });
  // la gota, al soltarse del mentón: agua limpia
  const ca = t - TC; if (ca > 0 && ca < 0.7) gotaAgua(g, { x: r.cabeza.x - 96 + ca * 10, y: r.cabeza.y + 268 + 1500 * ca * ca, r: 30, punta: 1, t });
  // el río de oro
  if (t > TO) { const a = Math.min(0.5, (t - TO) / 0.92 * 0.5 + 0.02); g.save(); g.globalCompositeOperation = "screen"; const d = g.createRadialGradient(r.boca.x + 260, r.boca.y, 40, r.boca.x + 200, r.boca.y, 1150); d.addColorStop(0, `rgba(255,170,40,${0.4 * luz})`); d.addColorStop(0.4, `rgba(255,130,16,${0.17 * luz})`); d.addColorStop(1, "rgba(255,120,0,0)"); g.fillStyle = d; g.fillRect(-200, 200, 2200, 1900); g.restore();
    aliento(g, { x: r.boca.x + 12, y: r.boca.y + 2, dir: 0.05, u: a, fuerza: 1, largo: 2000, ancho: 2.1, sube: 0.3, t, semilla: 41 }); }
  g.restore();
}

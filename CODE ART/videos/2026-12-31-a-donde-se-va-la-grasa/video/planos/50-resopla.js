// «Pero respirar rápido solo te marea: sale más grasa cuando mueves los músculos.» (32,2-37,3)
// Su cara, enorme, de frente, en el parque de noche: resopla como una locomotora y cada soplo es vaho blanco, casi sin oro. En
// «marea» los ojos se le vuelven espirales y el mundo se mece y se ve doble. En «sale más» la cámara se aleja y ya está
// trotando; desde «mueves» se le encienden las piernas y cada paso suelta una bocanada de oro enorme, a un lado y al otro.
import * as k from "#kit";
import { v } from "#voz";
import { parque } from "#piezas/parque.js";
import { sombraSuelo } from "#piezas/pintura.js";
import { CABEZA } from "#piezas/cuerpo-medidas.js";
import { CARAS, mezCara, mezPose, persona, POSES, resopla } from "#piezas/persona.js";
import { aliento } from "#piezas/celulas.js";

const { mez, suave, tramo } = k, F = v.frase(8), T0 = F.inicio, TM = F.t("marea"), TS = F.t("sale"), TV = F.t("mueves");
export const desde = () => T0;

// el resoplido: cada vez más deprisa. fase: cuántas bocanadas lleva
const fase = (t) => { const u = t - T0 + 0.24; return u * 2.15 + u * u * 0.42; };
export const SOPLOS = []; for (let t = T0 - 0.4, n = -1; t < TM + 0.1; t += 0.005) { const m = Math.floor(fase(t) - 0.5); if (m > n) { if (n > -1 || t > T0 - 0.35) SOPLOS.push(t); n = m; } }
// el trote: una vuelta son dos pasos; en «mueves» cae un pie
const P = 0.7; export const paso = (t) => (t - TV) / P + 10;
export const PASOS = [0, 1, 2].map((n) => TV + n * P - 0.02).filter((t) => t + 0.5 < v.frase(9).inicio);           // cada vuelta, una bocanada de oro: a un lado y al otro
const AV = (() => { const L = [0]; for (let i = 1; i < 400; i++) L.push(L[i - 1] + 0.02 * 1150 * suave(tramo(i * 0.02, 0.05, 1))); return (t) => { const u = Math.max(0, (t - TS + 0.1) / 0.02), i = Math.min(398, Math.floor(u)); return mez(L[i], L[i + 1], u - i); }; })();

const MINI = k.fijar(k.lienzo(216, 384));
export function fondoNoche(g, t, avance, borroso, vista = "frente", hora = "noche") {  // borroso: 1, como lo ve una cámara enfocada en la cara
  if (borroso < 0.98) parque(g, { t, avance, hora, vista });
  if (borroso > 0.02) { const m = MINI.getContext("2d"); m.setTransform(0.2, 0, 0, 0.2, 0, 0); parque(m, { t, avance, hora, vista }); g.save(); g.globalAlpha *= borroso; g.imageSmoothingQuality = "high"; g.drawImage(MINI, 0, 0, 1080, 1920); g.restore(); }
}

export function dibuja(g, t) {
  const ma = suave(tramo(t, TM - 0.06, TM + 0.14)) * (1 - suave(tramo(t, TS - 0.02, TS + 0.3))), lejos = suave(tramo(t, TS - 0.06, TS + 0.78)), tr = suave(tramo(t, TS - 0.05, TS + 0.4));
  const w = t - TM, vaiven = ma * Math.sin(w * 7.2), vaiven2 = ma * Math.cos(w * 7.2);
  // el mundo: borroso detrás de la cara; en el mareo se mece y se ve doble
  g.save(); g.translate(540, 960); g.rotate(vaiven * 0.06); const z = mez(1.24, 1.02, lejos) + 0.06 * ma; g.scale(z, z); g.translate(-540 + vaiven2 * 20, -960); fondoNoche(g, t, AV(t), 1 - lejos);
  if (ma > 0.02) { g.globalAlpha *= 0.45 * ma; g.translate(64 * ma * Math.cos(w * 4.3), 26 * vaiven); g.rotate(-0.05 * ma); fondoNoche(g, t, AV(t), 1); } g.restore();
  // él
  const e = 3.05 * Math.pow(0.66 / 3.05, lejos), u = paso(t), pisa = tr * Math.max(0, Math.cos(u * 12.566)) ** 6, yc = mez(1005, 628, lejos) + pisa * 5, xc = 540 + vaiven * 34;
  const n = Math.floor((t - TV) / P + 0.3), lado = n % 2 ? -1 : 1, oro = t >= TV - 0.2, q = oro ? (t - TV) / P - n : 0;   // n: la bocanada que toca; q: de −0,3 a 0,7
  let cara = resopla(fase(t)); if (ma > 0) cara = mezCara(cara, CARAS.mareado, ma);
  const ritmo = tramo(q, -0.14, 0.02) * (1 - suave(tramo(q, 0.36, 0.62))), trote = mezCara(mezCara(CARAS.feliz, CARAS.jadea, 0.35), CARAS.sopla, oro ? suave(Math.max(0, ritmo)) : 0); cara = mezCara(cara, trote, suave(tramo(t, TS, TS + 0.35)));
  const giro = oro ? mez(n ? -lado : 0, lado, suave(tramo(q, -0.28, 0.02))) * 0.72 : 0, quieto = { ...POSES.frente.dePie(), gira: [0, 0], cabeza: vaiven * 11, torso: vaiven * 3.2, hombros: [6 * cara.infla, 6 * cara.infla] };
  const pose = mezPose(quieto, { ...POSES.frente.trota(u, { alto: 1.08 }), gira: [giro, 0.02] }, tr), y = yc - CABEZA.centro * e;
  if (lejos > 0.3) sombraSuelo(g, 540, y + 748 * e, 200 * e, 26 * e, 0.6 * tramo(lejos, 0.3, 0.9));
  const en = suave(tramo(t, TV - 0.05, TV + 0.12)), brilla = (i) => en * (0.62 + 0.38 * Math.max(0, Math.sin((u + (i ? 0 : 0.5)) * 6.283)));
  const r = persona(g, { x: xc, y, e, pose, cara, t, vida: lejos, luces: en > 0 ? { muslo: [0.7 * brilla(0), 0.7 * brilla(1)], pantorrilla: [brilla(0), brilla(1)] } : undefined });
  // los soplos de locomotora: vaho blanco con una pizca de oro, a los dos lados
  SOPLOS.forEach((s, i) => { const a = (t - s) / 0.78; if (a <= 0 || a >= 1) return; for (const d of [-1, 1]) aliento(g, { x: r.boca.x + d * 26, y: r.boca.y + 6, dir: d > 0 ? 0.34 : Math.PI - 0.34, u: a, fuerza: 0.2, largo: 560, ancho: 1.7, oro: 0.1, t, al: 0.85 * (1 - lejos), semilla: i * 2 + (d > 0 ? 1 : 2), halo: 0.3 }); });
  // las bocanadas de oro de cada paso
  PASOS.forEach((s, i) => { const a = (t - s) / 0.92; if (a <= 0 || a >= 1) return; const d = i % 2 ? -1 : 1; aliento(g, { x: r.boca.x + d * 5, y: r.boca.y + 3, dir: d > 0 ? 0.2 : Math.PI - 0.2, u: a, fuerza: 0.78, largo: 1180, ancho: 1.3, sube: 0.5, t, semilla: 20 + i }); });
}

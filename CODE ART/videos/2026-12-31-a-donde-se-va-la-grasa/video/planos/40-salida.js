// «¿Y por dónde sale ese gas? No, por ahí no: por tu boca.» (23,0-27,8)
// Él, de lado, con el cuerpo en rayos X: las burbujas de oro, amontonadas en la panza, empiezan a resbalar hacia… atrás. Abre los
// ojos como platos y se tapa con las dos manos. En «No» frenan en seco, dicen que no y se devuelven; suben por el pecho, los
// pulmones se encienden como dos árboles de oro y en «boca» sale una bocanada enorme.
import * as k from "#kit";
import { v } from "#voz";
import { fondoDentro } from "#piezas/pintura.js";
import { CARAS, mezCara, mezPose, persona, POSES, silueta } from "#piezas/persona.js";
import { enRuta, organos, respira, RUTAS, vidrio } from "#piezas/organos.js";
import { aliento, burbujas } from "#piezas/celulas.js";

const { mez, suave, tramo } = k, F = v.frase(6), T0 = F.inicio, TD = F.t("dónde"), TN = F.t("No"), TN2 = F.t("no:") + 0.02, TB = F.t("boca");
export const desde = () => T0;
export const momentos = { resbalan: TD, tapa: TD + 0.84, no: TN, sube: TN2, luz: TN2 + 0.24, boca: TB };
const HOJA = k.fijar(k.lienzo(1080, 1920)), RAD = Math.PI / 180;
// el camino entero: de atrás (0) a la panza (PZ) y de ahí al pecho (1)
const CAMINO = (() => { const a = [], b = []; for (let i = 8; i > 0; i--) { const q = enRuta(RUTAS.lado.pancaAtras, i / 8); a.push([q.x, q.y]); } for (let i = 0; i <= 10; i++) { const q = enRuta(RUTAS.lado.pancaABoca, (i / 10) * 0.66); b.push([q.x, q.y]); } return [...a, ...b]; })(), PZ = 0.3;
// por dónde va el montón (0…1,15): resbala, se frena, tiembla, y sube disparado
const va = k.claves([[T0, PZ], [TD - 0.05, PZ], [TD + 0.3, PZ - 0.06], [TD + 0.7, PZ - 0.15], [TN - 0.16, 0.055], [TN + 0.02, 0.05], [TN + 0.5, 0.085], [TN2, 0.07], [TN2 + 0.2, 0.3], [TN2 + 0.52, 0.86], [TN2 + 0.74, 1.15]]);

export function dibuja(g, t) {
  const tapa = suave(tramo(t, TD + 0.66, TD + 0.9)) * (1 - suave(tramo(t, TN2 + 0.16, TN2 + 0.5))), sop = suave(tramo(t, TB - 0.06, TB + 0.1)), coge = suave(tramo(t, TN2 + 0.34, TB - 0.12)) * (1 - sop), sale = suave(tramo(t, TN2 + 0.62, TB + 0.02));
  const nono = Math.exp(-Math.max(0, t - TN) * 2.2) * Math.sin(Math.max(0, t - TN) * 24) * (t > TN && t < TN2 + 0.2 ? 1 : 0), bum = t > TB ? Math.exp(-(t - TB) * 8) * Math.sin((t - TB) * 44) : 0;
  // la cámara: baja con las burbujas, frena en «no» y sube con ellas; en «boca» deja sitio al oro
  const baja = suave(tramo(t, TD, TN - 0.1)) * (1 - suave(tramo(t, TN2, TN2 + 0.6))), lado = suave(tramo(t, TN2 + 0.3, TB + 0.25)), z = 1 + 0.1 * baja + 0.12 * lado;
  g.save(); g.translate(540 + bum * 8, 960 + bum * 5); g.scale(z, z); g.translate(-540 - 30 * baja + 205 * lado, -960 - 24 * baja + 70 * lado); g.translate(-400 * lado, 0);
  g.save(); g.translate(540 + 400 * lado * 0.7, 960); g.scale(1.3, 1.3); g.translate(-540, -960); fondoDentro(g, t, { color: "dentro", foco: [520, 820] }); g.restore();
  const e = 1.12, x = 545, y = 1385, tiembla = tapa * Math.sin(t * 46) * 0.6;
  let pose = mezPose({ ...POSES.lado.dePie(), cabeza: 6 * suave(tramo(t, T0 + 0.05, T0 + 0.3)) }, POSES.lado.tapaAtras(tiembla), tapa); pose = mezPose(pose, POSES.lado.sopla(0.4), coge); pose = mezPose(pose, POSES.lado.sopla(0.7), sop);
  pose.gira = [mez(pose.gira[0], pose.gira[0] - 0.35, tapa) + nono * 0.5, pose.gira[1]];
  const baba = { ...CARAS.picaro, mira: [0.1, 1], gira: [0, 0], cejas: [0.7, 0.9], sube: 0.1 }, susto = { ...CARAS.sorpresa, mira: [-0.9, 0.5] }, niega = { ...CARAS.preocupado, mira: [0.3, 0.2], ojos: [1.15, 1.15] };
  let c = mezCara(baba, susto, suave(tramo(t, TD + 0.52, TD + 0.68))); c = mezCara(c, niega, suave(tramo(t, TN - 0.06, TN + 0.08))); c = mezCara(c, { ...CARAS.alivio, ojos: [0.9, 0.9], mira: [0.2, 0.7] }, suave(tramo(t, TN2 + 0.1, TN2 + 0.3))); c = mezCara(c, { ...CARAS.resopla, abre: 0.04, infla: 1.6 }, coge); c = mezCara(c, { ...CARAS.sopla, ojos: [0.7, 0.7], infla: 1.1, abre: 0.4, boca: 0.72, cejas: [1, 1] }, sop);
  const op = { x, y, e, vista: "lado", pose, cara: c, t, aire: pose.aire ?? 0.4 };
  // 1. todo él, de vidrio, con lo que lleva dentro. Los órganos siguen la inclinación del tronco
  const giro = ((pose.torso ?? 0) + 0.5 * (pose.curva ?? 0)) * RAD, u = va(t), pulm = suave(tramo(t, TN2 + 0.3, TB - 0.08)), A = 0.13 * (1 - 0.35 * tapa), vivo = 1 - suave(tramo(u, 0.85, 1.12));
  vidrio(g, (q) => silueta(q, op), { velo: 0.62, leche: 1.05, dentro: (q) => {
    q.save(); q.translate(x + (pose.x ?? 0) * e, y + (pose.y ?? 0) * e); q.rotate(giro); q.scale(e, e);
    organos(q, { t, vista: "lado", aire: pose.aire != null ? Math.min(1, pose.aire) : respira(t), esofago: false, costillas: false, pulmones: { luz: pulm, sale } });
    if (vivo > 0) { const s = nono * 9; q.translate(s, 0); burbujas(q, { camino: CAMINO, desde: Math.max(0.005, u - A), hasta: Math.min(0.995, u + A), n: 34, ancho: 74, tam: 1.15, t: t * 1.5, al: vivo }); }
    q.restore(); } });
  // 2. encima, él como es (la cabeza, las manos, las piernas): el tronco se borra, que por ahí se ve lo de dentro
  const h = HOJA.getContext("2d"), M = g.getTransform(); h.setTransform(1, 0, 0, 1, 0, 0); h.clearRect(0, 0, 1080, 1920); h.setTransform(M); const r = persona(h, op);
  // (se borra con la hoja sin mover: este lienzo, al borrar, se come lo de coordenadas negativas)
  const B = M.translate(r.cadera.x, r.cadera.y).rotate(giro / RAD).scale(e, e), en = (a, b) => { const q = B.transformPoint({ x: a, y: b }); return [q.x, q.y]; }; h.save(); h.setTransform(1, 0, 0, 1, 0, 0); h.globalCompositeOperation = "destination-out"; const d = h.createLinearGradient(...en(0, -486), ...en(0, 150)); d.addColorStop(0, "rgba(0,0,0,0)"); d.addColorStop(0.075, "rgba(0,0,0,0.95)"); d.addColorStop(0.8, "rgba(0,0,0,0.95)"); d.addColorStop(1, "rgba(0,0,0,0)"); h.fillStyle = d; h.beginPath(); for (const q of [[-500, -486], [500, -486], [500, 150], [-500, 150]]) h.lineTo(...en(...q)); h.fill(); h.restore();
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(HOJA, 0, 0); g.restore();
  // 3. la bocanada
  if (t > TB - 0.02) { const a = Math.min(0.5, 0.04 + ((t - TB) / 0.7) * 0.5), luz = suave(tramo(t, TB, TB + 0.35)); g.save(); g.globalCompositeOperation = "screen"; const q = g.createRadialGradient(r.boca.x + 220, r.boca.y, 30, r.boca.x + 220, r.boca.y, 900); q.addColorStop(0, `rgba(255,170,40,${0.45 * luz})`); q.addColorStop(1, "rgba(255,130,10,0)"); g.fillStyle = q; g.fillRect(-900, -700, 3600, 3400); g.restore();
    aliento(g, { x: r.boca.x + 5, y: r.boca.y + 1, dir: 0.06, u: a, fuerza: 0.9, largo: 1350, ancho: 1.45, sube: 0.35, t, semilla: 31 }); }
  g.restore();
}

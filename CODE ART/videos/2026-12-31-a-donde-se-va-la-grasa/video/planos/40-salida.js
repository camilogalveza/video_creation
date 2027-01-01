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
import { gas } from "../mundo.js";

const { mez, suave, tramo } = k, F = v.frase(6), T0 = F.inicio, TD = F.t("dónde"), TN = F.t("No"), TN2 = F.t("no", 2) + 0.02, TB = F.t("boca");
export const desde = () => T0;
const CZ = k.claves([[T0, 2.02], [TD + 0.1, 2.12], [TD + 0.42, 1.14], [TN - 0.08, 1.18], [TN + 0.07, 1.29], [TN2 - 0.02, 1.26], [TN2 + 0.5, 1.52], [TB - 0.1, 1.56], [TB + 0.16, 1.44], [TB + 0.86, 1.36]]), CX = k.claves([[TD + 0.1, 556], [TD + 0.42, 548], [TN2, 560], [TB - 0.1, 590], [TB + 0.2, 640]]), CY = k.claves([[TD + 0.1, 1214], [TD + 0.42, 1000], [TN2, 1000], [TN2 + 0.5, 850], [TB - 0.1, 758]]), SX = k.claves([[TN2, 540], [TB - 0.1, 470], [TB + 0.2, 400], [TB + 0.86, 370]]), SY = k.claves([[TD + 0.1, 985], [TD + 0.42, 1000], [TN - 0.08, 1010], [TN + 0.07, 1052], [TN2, 1040], [TN2 + 0.5, 950], [TB - 0.1, 812], [TB + 0.86, 800]]);
export const momentos = { resbalan: TD, tapa: TD + 0.84, no: TN, sube: TN2, luz: TN2 + 0.24, boca: TB };
// funde las miradas, de la primera a la última, cada una con su peso
const mezOjos = (L) => L.reduce((a, [p, b]) => ({ mira: [mez(a.mira[0], b.mira[0], p), mez(a.mira[1], b.mira[1], p)], abre: mez(a.abre, b.abre, p), cejas: mez(a.cejas, b.cejas ?? 0, p) }), { mira: [0, 0], abre: 1, cejas: 0 });
const HOJA = k.fijar(k.lienzo(1080, 1920)), RAD = Math.PI / 180;
// el camino entero: de atrás (0) a la panza (PZ) y de ahí al pecho (1)
const CAMINO = (() => { const a = [], b = []; for (let i = 8; i > 0; i--) { const q = enRuta(RUTAS.lado.pancaAtras, i / 8); a.push([q.x, q.y]); } for (let i = 0; i <= 10; i++) { const q = enRuta(RUTAS.lado.pancaABoca, (i / 10) * 0.66); b.push([q.x, q.y]); } return [...a, ...b]; })(), PZ = 0.3;
// por dónde va el montón (0…1,15): resbala, se frena, tiembla, y sube disparado
const va = k.claves([[T0, PZ], [TD - 0.05, PZ], [TD + 0.3, PZ - 0.06], [TD + 0.7, PZ - 0.15], [TN - 0.16, 0.055], [TN + 0.02, 0.05], [TN + 0.5, 0.085], [TN2, 0.07], [TN2 + 0.2, 0.3], [TN2 + 0.52, 0.86], [TN2 + 0.74, 1.15]]);

export function dibuja(g, t) {
  const tapa = suave(tramo(t, TD + 0.66, TD + 0.9)) * (1 - suave(tramo(t, TN2 + 0.16, TN2 + 0.5))), sop = suave(tramo(t, TB - 0.06, TB + 0.1)), coge = suave(tramo(t, TN2 + 0.34, TB - 0.12)) * (1 - sop), sale = suave(tramo(t, TN2 + 0.62, TB + 0.02));
  const nono = Math.sin(Math.max(0, t - TN) * 17) * suave(tramo(t, TN, TN + 0.05)) * (1 - suave(tramo(t, TN2 - 0.02, TN2 + 0.14))) * (0.62 + 0.38 * Math.exp(-Math.max(0, t - TN) * 4)), bum = t > TB ? Math.exp(-(t - TB) * 8) * Math.sin((t - TB) * 44) : 0;
  // la cámara: nace pegada a la burbuja, se abre para verle la cara de susto, da un golpe en «No», sube con ella y le deja sitio al oro
  const z = CZ(t), fx = CX(t), fy = CY(t); g.save(); const zf = 1.13 + 0.3 * (z - 1.12); g.translate(540, 960); g.scale(zf, zf); g.translate(-540 - (fx - 545) * 0.2, -960 - (fy - 1000) * 0.18); fondoDentro(g, t, { color: "dentro", foco: [540, 860] }); g.restore();
  g.save(); g.translate(SX(t) + bum * 9, SY(t) + bum * 6); g.scale(z, z); g.translate(-fx, -fy);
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
    if (vivo > 0) { const s = nono * 9; q.translate(s, 0); burbujas(q, { camino: CAMINO, desde: Math.max(0.005, u - A), hasta: Math.min(0.995, u + A), n: 46, ancho: 104, tam: 1.1, t: t * 1.5, al: vivo }); }

    // la burbuja con ojos: va delante del montón; mira hacia atrás, se frena de golpe, niega y sube la primera
    if (vivo > 0) { const B = (w) => { const i = Math.min(0.999, Math.max(0, w)) * (CAMINO.length - 1), n = Math.min(CAMINO.length - 2, i | 0), f = i - n; return [mez(CAMINO[n][0], CAMINO[n + 1][0], f), mez(CAMINO[n][1], CAMINO[n + 1][1], f)]; }, ido = suave(tramo(t, TD - 0.05, TD + 0.3)) * (1 - suave(tramo(t, TN2 - 0.05, TN2 + 0.12))), su = suave(tramo(t, TN2, TN2 + 0.16)), w = u - 0.03 * ido + 0.05 * su, [bx, by] = B(w), corre = suave(tramo(t, TN2 + 0.1, TN2 + 0.3));
      const cara = mezOjos([[1, { mira: [0.1, -0.2], abre: 1 }], [ido * (1 - suave(tramo(t, TN - 0.1, TN))), { mira: [-0.95, 0.35], abre: 1.05 }], [suave(tramo(t, TN - 0.1, TN)), { mira: [0.2 + nono * 1.6, -0.1], abre: 1.2 }], [su, { mira: [0.25, -0.95], abre: 1.1, cejas: 0.35 }]]);
      gas(q, { x: bx + nono * 12, y: by, r: 62 - 12 * corre, ang: -1.45, sx: 1 + 0.3 * corre, sy: 1 - 0.2 * corre, cara, t, al: vivo, halo: 0.8 }); }
    q.restore(); } });
  // 2. encima, él como es (la cabeza, las manos, las piernas): el tronco se borra, que por ahí se ve lo de dentro
  const h = HOJA.getContext("2d"), M = g.getTransform(); h.setTransform(1, 0, 0, 1, 0, 0); h.clearRect(0, 0, 1080, 1920); h.setTransform(M); const r = persona(h, op);
  // (se borra con la hoja sin mover: este lienzo, al borrar, se come lo de coordenadas negativas)
  const B = M.translate(r.cadera.x, r.cadera.y).rotate(giro / RAD).scale(e, e), en = (a, b) => { const q = B.transformPoint({ x: a, y: b }); return [q.x, q.y]; }; h.save(); h.setTransform(1, 0, 0, 1, 0, 0); h.globalCompositeOperation = "destination-out"; const d = h.createLinearGradient(...en(0, -486), ...en(0, 150)); d.addColorStop(0, "rgba(0,0,0,0)"); d.addColorStop(0.075, "rgba(0,0,0,0.95)"); d.addColorStop(0.8, "rgba(0,0,0,0.95)"); d.addColorStop(1, "rgba(0,0,0,0)"); h.fillStyle = d; h.beginPath(); for (const q of [[-500, -486], [500, -486], [500, 150], [-500, 150]]) h.lineTo(...en(...q)); h.fill(); h.restore();
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(HOJA, 0, 0); g.restore();
  // 3. la bocanada
  if (t > TB - 0.02) { const a = Math.min(0.5, 0.04 + ((t - TB) / 0.7) * 0.5), luz = suave(tramo(t, TB, TB + 0.35)); g.save(); g.globalCompositeOperation = "screen"; const q = g.createRadialGradient(r.boca.x + 220, r.boca.y, 30, r.boca.x + 220, r.boca.y, 900); q.addColorStop(0, `rgba(255,170,40,${0.45 * luz})`); q.addColorStop(1, "rgba(255,130,10,0)"); g.fillStyle = q; g.fillRect(-900, -700, 3600, 3400); g.restore();
    aliento(g, { x: r.boca.x + 5, y: r.boca.y + 1, dir: 0.06, u: a, fuerza: 0.9, largo: 1350, ancho: 1.45, sube: 0.35, t, semilla: 31 }); }
  // …y ella, feliz: encontró la salida
  if (t > TB + 0.05) { const p = tramo(t, TB + 0.05, TB + 0.62), q = 1 - (1 - p) ** 3, flo = Math.sin((t - TB) * 7) * 9 * p, R = mez(20, 96, q); gas(g, { x: mez(r.boca.x + 14, r.boca.x + 300, q), y: mez(r.boca.y, r.boca.y + 34, q) + flo, r: R, ang: 0.1, sx: 1 + 0.5 * (1 - p), sy: 1 - 0.28 * (1 - p), cara: p < 0.35 ? { aprieta: 1, abre: 1 } : { mira: [mez(0.7, 0, suave(tramo(p, 0.4, 1))), -0.1], abre: 1.12 }, t, halo: 1 }); }
  g.restore();
  // de cerca, lo de arriba se queda en sombra: ahí van los subtítulos
  const som = 1 - suave(tramo(t, TD + 0.26, TD + 0.42)); if (som > 0) { const d = g.createLinearGradient(0, 0, 0, 720); d.addColorStop(0, `rgba(2,13,11,${0.97 * som})`); d.addColorStop(0.64, `rgba(2,13,11,${0.9 * som})`); d.addColorStop(1, "rgba(2,13,11,0)"); g.fillStyle = d; g.fillRect(0, 0, 1080, 720); }
}

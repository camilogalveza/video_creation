// «Llevas dos semanas en el gym y ya levantas más peso, pero tu brazo mide casi lo mismo. Y esa fuerza, ¿de dónde salió?» (0-8,38)
// Fotograma 0: sube una barra que se dobla mientras le caen discos por los lados. En «peso» cae el último, tiembla… y la sube. En
// «pero» la suelta y saca brazo: una cinta métrica entra como un látigo, se le enrosca y aprieta. En «mismo» se mueve una rayita. Por
// dentro del brazo pasa una chispa lima: la sigue con los ojos hasta que se le mete en la cabeza, y detrás vamos nosotros.
import * as k from "#kit";
import { v } from "#voz";
import { alcanzaFrente, CARAS, mezCara, mezPose, persona, POSES } from "#piezas/persona.js";
import { barra, cinta, cintaBrazo } from "#piezas/pesas.js";
import { camino, chispa, curva, golpe, gymBorroso, late, lim, llega } from "../mundo.js";

const { mez, suave, tramo } = k, { abs, atan2, cos, exp, max, min, sin, PI } = Math;
const Tsem = v.t("semanas"), Tgym = v.t("gym"), Tlev = v.t("levantas"), Tpes = v.t("peso"), Tper = v.t("pero"), Tbra = v.t("brazo"), Tmid = v.t("mide"), Tcas = v.t("casi"), Tmis = v.t("mismo"), Tesa = v.t("esa"), Tfue = v.t("fuerza"), Tdon = v.t("dónde"), Tsal = v.t("salió"), FIN = v.frase(3).inicio - 0.02;
export const desde = 0;
export const caen = [Tsem - 0.3, Tgym - 0.02, Tlev + 0.06, Tpes + 0.06], arriba = Tper - 0.16, suelta = Tper + 0.02, latigo = Tbra + 0.06, aprieta = Tmid + 0.04, rayita = Tmis, pasa = Tesa - 0.04, entra = Tsal + 0.06, lanza = FIN - 0.56;

const X = 540, Y = 1610, E = 1.22, EB = 0.74;
// el antebrazo sube en escorzo: P, cuánto (0,24 al frente, 1 arriba del todo); D, lo que se hunde él con cada disco
const sube = k.claves([[-0.3, 0.3], [0, 0.62], [0.3, 1], [caen[0], 0.97], [caen[0] + 0.14, 0.6], [0.94, 0.3], [caen[1], 0.52], [caen[1] + 0.12, 0.34], [1.78, 1], [caen[2], 0.96], [caen[2] + 0.14, 0.56], [2.52, 0.8], [caen[3], 0.8], [caen[3] + 0.14, 0.26], [3.02, 0.3], [arriba, 1], [suelta, 1]]);
const hunde = (t) => caen.reduce((a, q, i) => a + (i === 3 ? 92 : 30) * suave(tramo(t, q, q + 0.1)) * (1 - suave(tramo(t, i === 3 ? 3.02 : q + 0.14, i === 3 ? arriba : q + 0.44))), 0);
const C8 = cos(0.14), C12 = cos(0.21), barraY = (t) => Y + hunde(t) + E * (-431 + 235 * C8 - (215 * sube(t) + 48) * C12);
const dobla = (t) => 0.12 + [0.12, 0.17, 0.22, 0.34].reduce((a, q, i) => a + q * suave(tramo(t, caen[i], caen[i] + 0.08)) + q * 1.3 * golpe(t, caen[i], 5, 6), 0);
const caida = (T, t) => (t < T ? 5200 * (T - t) ** 2 : 26 * abs(sin((t - T) * 22)) * exp(-(t - T) * 14));
// la chispa: de la muñeca a la cabeza
const PASA = k.claves([[pasa, 0], [Tfue + 0.12, 0.34], [Tdon, 0.66], [entra, 1]]);
// él con la barra llena, para otros planos. up: antebrazo (0,24 a 1), o [izquierdo, derecho]; baja: cuánto se hunde; temb: temblor, en px;
// suena: 0 a 1, los discos que brincan; suelta: px que la barra lleva volados hacia arriba (con las manos abiertas)
export function conBarra(g, t, { up = 0.6, baja = 0, temb = 0, cara, dob = 0.97, suena = 0, vuela = 0, abre = 0, cabeza = 0, ang = 0 } = {}) {
  const U = Array.isArray(up) ? up : [up, up], A = { ...POSES.frente.dePie(), torso: 0.24 * temb, cabeza: 0.3 * temb + cabeza, hombros: [6, 6], gira: [0, 0.05], brazos: [0, 1].map((i) => ({ h: 8, c: 192, lc: U[i], mano: "puno", m: 0, biceps: 0.3 + 0.7 * U[i] })) }, D = { ...A, hombros: [14, 14], brazos: [0, 1].map(() => ({ h: 24, c: 182, mano: "abierta", m: 0, biceps: 0.9 })) };
  const Y2 = U.map((u) => Y + baja + E * (-431 + 235 * C8 - (215 * u + 48) * C12)), op = { x: 540 + 0.6 * temb, y: (Y2[0] + Y2[1]) / 2 + temb - vuela, e: EB, dobla: dob * (vuela ? -0.5 : 1), ang: Math.atan2(Y2[1] - Y2[0], 470) + 0.004 * temb + ang, izq: [25, 20, 20, 10, 10], seguro: 0, sube: (l, i) => i * 9 * suena * abs(sin(t * 47 + i * 1.3 + l)) };
  const r = persona(g, { x: X, y: Y + baja, e: E, t: t + 1.9, pose: abre ? mezPose(A, D, abre) : A, cara, vida: 0.5, agarra: vuela ? {} : { izq: (h) => barra(h, op) } }); if (vuela) barra(g, op); return r;
}
// el nervio que se ve por dentro, del cuello al codo del brazo i, sobre lo que devuelve persona
export const nervio = (r, i) => { const s = i ? 1 : -1, a = r.hombro[i], b = r.codo[i]; return curva([[r.cuello.x + s * 15, r.cuello.y - 34], [r.cuello.x + s * 40, r.cuello.y + 22], [a.x - s * 24, a.y - 6], [a.x + s * 6, a.y + 30], [mez(a.x, b.x, 0.55), mez(a.y, b.y, 0.55)], [b.x, b.y - 6]], 70); };
export function dibuja(g, t) {
  const T = t < 0 ? t : t, saca = suave(tramo(t, suelta + 0.05, suelta + 0.4)), temb = (suave(tramo(t, caen[3] + 0.06, caen[3] + 0.2)) * (1 - suave(tramo(t, arriba - 0.1, arriba)))) * sin(t * 62), up = sube(t), YP = Y + hunde(t), yb = t > suelta ? barraY(suelta) + 5600 * (t - suelta) ** 2 : barraY(t) + 5 * temb, sac = caen.reduce((a, q, i) => a + golpe(t, q, 8, 9) * (i === 3 ? 20 : 8), 0) + 16 * golpe(t, suelta + 0.42, 9, 8);
  // la pose: las muñecas van a la barra; luego, una a la cintura y la otra saca brazo
  const B = { ...POSES.frente.dePie(), torso: 1.2 * temb, cabeza: 1.5 * temb, hombros: [6, 6], gira: [0, 0.05], brazos: [0, 1].map(() => ({ h: 8, c: 192, lc: up, mano: "puno", m: 0, biceps: 0.3 + 0.7 * up })) };
  const S = { ...POSES.frente.dePie(), torso: -2, cabeza: 4, hombros: [0, 8], gira: [0.5, 0.05] }; S.brazos = [alcanzaFrente(S, 0, [-168, -66], { mano: "puno", m: 0 }), { h: 20 + 1.5 * sin(t * 2.4), c: 150 - 2 * sin(t * 2.4), mano: "puno", m: 0, biceps: 0.7 + 0.3 * sin(t * 2.4) }];
  const pose = mezPose(B, S, saca);
  // la cara: esfuerzo y orgullo; luego mira la cinta, no entiende, y sigue a la chispa
  const u = PASA(t), sig = suave(tramo(t, pasa, pasa + 0.16)), pf = { ...CARAS.sonrisaGrande, mira: [0, 0.15] }, es = { ...CARAS.esfuerzo, mira: [0, 0.3] }; let c = mezCara(pf, es, lim(suave(tramo(t, caen[3] - 0.04, caen[3] + 0.08)) - suave(tramo(t, arriba - 0.1, arriba + 0.04)) + 0.55 * caen.slice(0, 3).reduce((a, q) => a + late(t, q, 6), 0)));
  c = mezCara(c, { ...CARAS.sonrisaGrande, abre: 0.5, mira: [0.8, 0.55] }, saca); c = mezCara(c, { ...CARAS.serio, ojos: [1.1, 1.2], cejas: [0.1, 1.3], frunce: [0.2, -0.3], boca: 0.72, sube: -0.5, mira: [0.9, 0.7] }, suave(tramo(t, Tcas + 0.1, Tcas + 0.34))); c = mezCara(c, { ...c, mira: [0, 0], ojos: [1.15, 1.15] }, suave(tramo(t, Tmis + 0.24, Tmis + 0.4)) * (1 - sig));
  // la cámara
  const cx = k.claves([[suelta, 540], [Tbra + 0.06, 672], [Tcas - 0.02, 700], [Tcas + 0.3, 838], [Tmis + 0.3, 842], [Tmis + 0.58, 676], [pasa + 0.1, 690], [Tdon, 640], [entra, 556], [FIN, 546]])(t), cy = k.claves([[suelta, 1090], [Tbra + 0.06, 1000], [Tcas - 0.02, 1036], [Tcas + 0.3, 1232], [Tmis + 0.3, 1236], [Tmis + 0.58, 1020], [pasa + 0.1, 1030], [Tdon, 960], [entra, 850], [FIN, 780]])(t), z0 = k.claves([[-0.2, 1.06], [suelta, 1], [Tbra + 0.06, 1.42], [Tcas - 0.02, 1.5], [Tcas + 0.3, 3.05], [Tmis + 0.3, 3.2], [Tmis + 0.58, 1.5], [pasa + 0.1, 1.5], [entra, 1.5], [FIN, 1.55]])(t), z = z0 * exp(3.2 * suave(tramo(t, lanza, FIN)) ** 1.6), py = 1040;
  gymBorroso(g, t, { x: (cx - 540) * 0.25, y: -sac * 0.3, z: 1 + 0.16 * (z0 - 1) }); g.save(); g.translate(540, py + sac); g.scale(z, z); g.translate(-cx, -cy);
  const op = { x: 540 + 3 * temb, y: yb, e: EB, dobla: dobla(t) * (t > suelta ? 1 - 0.7 * tramo(t, suelta, suelta + 0.1) : 1), ang: 0.02 * temb + 0.5 * max(0, t - suelta) ** 1.4, izq: [25, 20, 20, 10, 10], sube: (l, i) => (i ? caida(caen[i - 1] + (l > 0 ? 0.03 : 0), t) * EB : 0), gira: (l, i) => (i ? l * 0.7 * max(0, caen[i - 1] - t) : 0), seguro: 0 }, agarra = t < suelta + 0.02 ? { izq: (h) => barra(h, op) } : {};
  const r = persona(g, { x: X, y: YP, e: E, t: T + 1.9, pose, cara: c, agarra, vida: 0.5 }); if (t >= suelta + 0.02 && yb < 2900) barra(g, op);
  // dónde va la cinta: a media altura del brazo, de través
  const a = r.hombro[1], b = r.codo[1], m = r.muneca[1], f = 0.6, bx = mez(a.x, b.x, f), by = mez(a.y, b.y, f), an = atan2(b.y - a.y, b.x - a.x) - PI / 2, en = tramo(t, latigo, aprieta), suel = tramo(t, Tfue + 0.02, Tfue + 0.5);
  if (t > latigo && suel < 1) {
    const ap = llega(t, aprieta, 2.6, 9), R = mez(128, 77, lim(ap, 0, 1.15)) * (1 + 0.5 * suel), puesta = suave(tramo(t, aprieta - 0.1, aprieta + 0.02)), q = 20 * sin(t * 5);
    g.save(); g.globalAlpha *= 1 - suel ** 3; if (suel > 0) { g.translate(0, 900 * suel ** 2 - 260 * suel); }
    if (puesta > 0) { cintaBrazo(g, { x: bx, y: by - 24, r: R, alto: 54, ang: an, medida: 31 + 0.14 * suave(tramo(t, rayita, rayita + 0.2)) + 0.05 * golpe(t, rayita, 4, 5), cm: 37, al: puesta, hondo: 0.22 }); cinta(g, curva([[bx + R * 0.9, by + 14], [bx + R + 54, by + 74 + q * 0.3], [bx + R + 30 + q, by + 190], [bx + R + 96 - q, by + 300 * lim(0.3 + 0.7 * tramo(t, aprieta, aprieta + 0.16))]], 6), { ancho: 40, desde: 34, cm: 37, al: puesta, gira: (w) => cos(w * 3.4 + t * 2) * 0.9 }); }
    if (en > 0 && puesta < 1) { const cola = (w) => { const s = lim(en * 1.5 - w * 0.55), A = curva([[1290, 560], [1010, 900], [860, by + 160], [bx - 110, by + 40], [bx - 70, by - 50], [bx + 90, by - 20]], 30), C = camino(A).en(s); return [C[0], C[1] + 26 * sin(w * 9 - t * 40) * (1 - s)]; }; cinta(g, [0, 0.16, 0.33, 0.5, 0.66, 0.83, 1].map((w) => cola(1 - w)), { ancho: 46, desde: 20, cm: 37, al: 1 - puesta, gira: (w) => cos(w * 5 - t * 30) * 0.5 + 0.5 }); }
    g.restore(); }
  // la chispa: el nervio se enciende por dentro a su paso
  if (sig > 0) { const apa = suave(tramo(t, entra - 0.02, entra + 0.24)); g.fillStyle = `rgba(3,9,9,${0.5 * sig * (1 - 0.7 * apa)})`; g.fillRect(-900, -900, 2900, 3800); const N = curva([[m.x, m.y], [b.x - 4, b.y - 8], [bx, by], [a.x - 10, a.y - 4], [r.cuello.x + 46, r.cuello.y + 30], [r.cuello.x + 26, r.cuello.y - 6], [r.cuello.x + 22, r.cuello.y - 52]], 60), C = camino(N), P = C.en(u), den = suave(tramo(t, entra - 0.08, entra + 0.16)); g.save(); g.globalCompositeOperation = "screen"; g.lineCap = g.lineJoin = "round"; for (const [w, al] of [[54, 0.1], [32, 0.16], [17, 0.3], [8, 0.9], [3.4, 1]]) { g.strokeStyle = w < 4 ? `rgba(250,255,220,${al})` : `rgba(190,255,50,${al})`; g.lineWidth = w; g.globalAlpha = 1 - den; g.beginPath(); for (let i = 0; i <= 40; i++) { const q = C.en(max(0, u - 0.34) + (i / 40) * min(0.34, u)); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); } g.stroke(); } g.restore();
    if (den < 1) chispa(g, P[0], P[1], 30, t, 1 - den); if (den > 0) { const H = r.cabeza, L = 0.8 + 0.2 * sin(t * 30); k.brillo(g, H.x, H.y - 10, 330, "190,255,50", 0.6 * den * L); k.brillo(g, H.x, H.y - 30, 190, "230,255,150", 0.55 * den * L); g.save(); g.globalCompositeOperation = "screen"; g.lineCap = "round"; for (let i = 0; i < 9; i++) { const w = -PI * (0.08 + 0.84 * (i / 8)), q = 176 + 22 * sin(t * 26 + i * 2), l = 46 + 24 * sin(t * 19 + i * 3); g.strokeStyle = `rgba(214,255,110,${0.9 * den})`; g.lineWidth = 9; g.beginPath(); g.moveTo(H.x + cos(w) * q, H.y + sin(w) * q); g.lineTo(H.x + cos(w) * (q + l), H.y + sin(w) * (q + l)); g.stroke(); } g.restore(); } }
  g.restore();
  const d = g.createLinearGradient(0, 0, 0, 620); d.addColorStop(0, "rgba(4,10,10,0.8)"); d.addColorStop(0.72, "rgba(4,10,10,0.55)"); d.addColorStop(1, "rgba(4,10,10,0)"); g.fillStyle = d; g.fillRect(0, 0, 1080, 620); const w0 = suave(tramo(t, FIN - 0.16, FIN)); if (w0 > 0) { g.fillStyle = `rgba(214,255,110,${w0})`; g.fillRect(0, 0, 1080, 1920); }
}

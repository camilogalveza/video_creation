// «¿Y empieza la obra? Al revés: mientras levantas, se frena.» (16,62-21,14)
// La obra, lista: focos, andamios, ladrillos turquesa y los obreros con la paleta en alto. Ponen el primero… y en «Al revés» todo
// pega un salto. Corte afuera: es él, que levanta la pesa, con los obreros dando tumbos dentro del bíceps de vidrio. Corte adentro:
// todo flota en cámara lentísima y el ladrillo se le escapa al obrero de la mano.
import * as k from "#kit";
import { v } from "#voz";
import { brazo } from "#piezas/extremidades.js";
import { golpe, gymBorroso, lim, llega } from "../mundo.js";
import { andamio, bicho, cables, foco, HILOS, ladrillo, palita, POSES, sello } from "../obra.js";

const { mez, suave, tramo } = k, { sin, cos, exp } = Math, C = v.frase(5), FIN = v.frase(6).inicio - 0.02;
const Tobra = C.t("obra"), Trev = C.t("revés"), Tm = C.t("mientras") - 0.03, Tfre = C.t("se", 1) - 0.04;
export const desde = () => C.inicio - 0.02;
// los momentos (los usa sonidos.js)
export const brincan = [C.inicio + 0.16, C.inicio + 0.48], pone = Tobra + 0.02, salta = Trev, afuera = Tm, lenta = Tfre, escapa = C.t("frena") + 0.1, cortes = [Tm, Tfre];

const TAU = k.claves([[Trev, 0], [Trev + 0.16, 0.16], [Trev + 0.44, 0.36], [Tm, 0.43], [Tfre, 0.47], [FIN, 0.62]]), alto = (q, v0 = 1) => Math.max(0, v0 * (980 * q - 1090 * q * q));
const R = k.azar(8), LAD = Array.from({ length: 15 }, (_, i) => ({ x: 700 + (i % 4) * 96 + R() * 10, n: Math.floor(i / 4), vx: -1500 + 2000 * (i + R()) / 15, v0: 0.5 + 1.5 * (((i * 7) % 15) / 15), g: (R() - 0.5) * 5.4 }));
function adentro(g, t, lento) {
  const q = t < Trev ? 0 : TAU(t), sac = t < Trev ? 0 : lento ? 0.12 : exp(-(t - Trev) * 2.2), tens = t < Trev ? 0 : lento ? 1 : llega(t, Trev, 2.4, 5), fl = t < Trev ? 1 : lento ? 0.34 + 0.06 * sin(t * 23) : mez(0.34, 1, exp(-(t - Trev) * 3)) * (0.55 + 0.45 * Math.sign(sin((t - Trev) * 46)));
  const z = lento ? 1.14 + 0.09 * tramo(t, Tfre, FIN) : 1.0 + 0.045 * tramo(t, desde(), Trev), cx = lento ? 470 : 540, cy = lento ? 940 : 1060;
  g.save(); g.translate(540 + sac * 26 * sin(t * 71), 1010 + sac * 34 * sin(t * 83 + 1) - 30 * golpe(t, Trev, 3, 5)); g.rotate(-0.05 * tens + 0.03 * sac * sin(t * 39)); g.scale(z, z); g.translate(-cx, -cy);
  const pre = 1 - suave(tramo(t, desde(), desde() + 1.1)), S = cables(g, { t, hilos: HILOS((i, h) => ({ luz: lim(0.62 * pre), comba: -58 * tens * (1 - 0.3 * i) + 50 * golpe(t, Trev, 3.4, 4) + (lento ? 3 * sin(t * 66 + i) : 0), corre: tens * 46, r: h.r * (1 + 0.1 * tens) })) });
  // los de atrás y los del medio
  const brinca = (i) => (t < Trev ? 40 * Math.max(0, sin((t - brincan[0] - i * 0.03) * 9.8)) * (t > brincan[0] && t < brincan[0] + 0.64 ? 1 : 0) : 0), fila = (s, n, x0, dx, al, osc, j) => { for (let i = 0; i < n; i++) { const x = x0 + i * dx, h = t < Trev ? brinca(i + j) * al / 260 : alto(q, 0.5 + 0.28 * ((i * 7 + j) % 5) / 4) * al / 300, o = sello("obrero", t < Trev ? { cara: "contento", manoD: [128, -236], codoD: -1, punoD: 1, enManoD: palita, semilla: i % 3, apaga: osc } : { cara: i % 2 ? "sorpresa" : "ay", manoD: [140, -250], manoI: [-138, -240], codoI: 1, codoD: -1, pieI: [-62, -16], pieD: [58, -24], semilla: i % 3, apaga: osc }, al), w = o.w, a = t < Trev ? 0 : ((i + j) % 2 ? 1 : -1) * q * (0.7 + 0.3 * (i % 3)); g.save(); g.translate(x - a * 60, s.suelo(x) + 5 - h); g.rotate(a); g.drawImage(o.c, -o.ox, -o.oy, w, o.h); g.restore(); } };
  fila(S[0], 6, 90, 178, 116, 0.5, 0); andamio(g, 640, 250, S[1].suelo(760), S[1].suelo(760) - 190, 0.75, 0.35); fila(S[1], 3, 130, 215, 212, 0.22, 2);
  // los focos
  foco(g, 60, 560, 0.95, fl, 1100, 0.95); foco(g, 1010, 590, 2.3, fl * 0.9, 1000, 0.85);
  const sl = S[2].suelo, caja = (l, i) => { const y = sl(l.x) - 46 - l.n * 66, h = alto(q, l.v0) * 1.0, a = q * l.g; ladrillo(g, l.x + 34 * (l.n % 2) + l.vx * q * 0.5, y - h, 1.45, a); };
  LAD.forEach(caja);
  // el de los ladrillos
  const h2 = alto(q, 0.92), P2 = t < Trev ? POSES.carga(1) : { manoI: [-130, -250], manoD: [126, -236], codoI: 1, codoD: -1, pieI: [-66, -20], pieD: [60, -36] };
  bicho(g, "obrero", { x: 708 + 120 * q, y: sl(700) + 8 - h2 - brinca(1) * 0.9, e: 1.16, t: lento ? t * 0.3 : t, semilla: 2, ...P2, cara: t < Trev ? "contento" : "ay", inclina: q * 1.0, mira: t < Trev ? [-0.4, 0.1] : [-0.3, -0.7], ...(t < Trev ? { detras: (c) => ladrillo(c, 0, -364, 1.35) } : {}) });
  // el maestro: brinca, pone el primero y… se le va
  const baja = suave(tramo(t, pone - 0.22, pone)) * (1 - suave(tramo(t, pone + 0.3, pone + 0.5))), h1 = alto(q, 1.02), X = 356, lad = [mez(190, 196, baja), mez(-150, -24, baja)], pu = t < pone;
  const alc = lento ? suave(tramo(t, Tfre + 0.1, FIN)) : 0, fx = X + 232 + 40 * q + 74 * alc, fy = sl(560) - 40 - alto(q, 0.98) - 210 * tramo(q, 0, 0.3) - 60 * alc;
  const cara = t < pone - 0.3 ? "contento" : t < Trev - 0.16 ? { de: "contento", boca: 0.3 } : t < Trev ? "duda" : lento ? ["sorpresa", "triste", tramo(t, escapa, escapa + 0.3)] : ["sorpresa", "ay", tramo(t, Trev, Trev + 0.3)];
  if (t >= pone && t < Trev) ladrillo(g, X + 232, sl(X + 232) - 34, 1.6);
  if (t >= Trev) ladrillo(g, fx, fy, 1.6, 0.3 + q * 2.2 + alc * 0.7);
  bicho(g, "obrero", { x: X - 40 * q, y: sl(X) + 9 - h1 - brinca(0) * 1.2, e: 1.66, t: lento ? t * 0.35 : t, cara, inclina: t < Trev ? 0.2 * baja : -0.16 - 0.5 * q + 0.14 * alc, mira: t < pone - 0.3 ? [0.1, -0.1] : t < Trev - 0.16 ? [0.7, 0.6] : t < Trev ? [0.2, -0.8] : lento ? [0.95, -0.1] : [0.3, -0.5],
    manoI: t < Trev ? (baja > 0.02 || t > pone - 0.25 ? [-120, -96] : [-142, -250 + 16 * sin(t * 20)]) : [-128, -230 + 14 * sin(t * (lento ? 2 : 20))], codoI: 1,
    manoD: t < pone - 0.26 ? [150, -256 + 18 * sin(t * 20)] : t < Trev ? [mez(150, 176, baja), mez(-250, -62, baja)] : [150 + 26 * alc, -196 - 20 * alc], codoD: -1, punoD: t < Trev ? 1 : 0, enManoD: t < Trev ? palita : undefined, pieI: t < Trev ? undefined : [-66, -10 - 16 * sin(q * 9)], pieD: t < Trev ? undefined : [70, -30 + 16 * sin(q * 9)], ...(t < Trev ? {} : { gorro: [0, -60 * q, -0.5 * q] }) });
  if (t >= Trev) { g.save(); g.translate(X + 60 + 300 * q, sl(X) - 480 - 330 * q); g.rotate(-1.2 - 5 * q); g.scale(1.6, 1.6); palita(g); g.restore(); }
  g.restore();
  // la penumbra de la cámara lenta
  const os = t < Trev ? 0 : lento ? 0.42 : 0.3 * tramo(t, Trev, Trev + 0.3); if (os > 0) { const d = g.createRadialGradient(520, 980, 260, 540, 960, 1150); d.addColorStop(0, `rgba(10,4,26,${os * 0.35})`); d.addColorStop(1, `rgba(6,3,20,${os * 2})`); g.fillStyle = d; g.fillRect(0, 0, 1080, 1920); }
  const d = g.createLinearGradient(0, 0, 0, 620); d.addColorStop(0, "rgba(18,4,8,0.85)"); d.addColorStop(0.7, "rgba(18,4,8,0.6)"); d.addColorStop(1, "rgba(18,4,8,0)"); g.fillStyle = d; g.fillRect(0, 0, 1080, 620);
}
// afuera: el brazo de vidrio sube la pesa y los de adentro dan tumbos
function afueraPlano(g, t) {
  const u = tramo(t, Tm, Tfre), s = k.claves([[0, 0], [0.3, 0.08], [0.72, 1], [1, 0.94]])(u), tb = sin(t * 59) * s, e = 1.5, x = -84, y = 806 + 2 * tb;
  gymBorroso(g, t, { z: 1.04 + 0.05 * u, y: -10 * s });
  brazo(g, { x, y, e, giro: 20 - 2 * s, codo: mez(84, 124, s) + 0.8 * tb, biceps: mez(1.3, 1.86, s), piel: 0, t, tiembla: { fase: t * 6, fuerza: 0.3 * s }, dentro: (c, P) => {
    const { x: bx, y: by } = P.biceps, E = 0.9, K = [[-0.92, 0.1], [0.06, -0.62], [0.92, 0.12], [-0.34, 0.72], [0.5, 0.78]]; k.brillo(c, bx, by, 330, "60,230,205", 0.34);
    K.forEach(([p, q], i) => { const w = (t - Tm) * (i % 2 ? 5 : -4.4), n = s * 0.24, o = sello("obrero", { cara: i % 2 ? "ay" : "sorpresa", manoD: [140, -250], manoI: [-138, -240], codoI: 1, codoD: -1, pieI: [-62, -16], pieD: [58, -24], semilla: i % 3 }, 190), X = bx + (p + n * cos(w + i)) * 150, Y = by + (q + n * sin(w * 1.2 + i)) * 118;
      ladrillo(c, bx + (0.55 * cos(w * 0.7 + i * 2.2) + q * 0.5) * 170, by + (0.6 * sin(w * 0.8 + i * 1.7) - p * 0.5) * 130, 0.85, w * 0.8 + i); c.save(); c.translate(X, Y); c.rotate((i % 2 ? 1 : -1) * (0.25 + 1.5 * s) + 0.5 * sin(w * 0.9) * s); c.drawImage(o.c, -o.ox * E, -o.oy * E + 78, o.w * E, o.h * E); c.restore(); });
  } });
}
export function dibuja(g, t) { if (t >= Tm && t < Tfre) afueraPlano(g, t); else adentro(g, t, t >= Tfre); }

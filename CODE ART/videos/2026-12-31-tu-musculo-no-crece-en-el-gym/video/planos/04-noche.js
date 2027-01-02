// «Los obreros llegan cuando ya te fuiste, y pueden seguir uno o dos días.» (21,14-25,34)
// El gimnasio, al cierre: él se va hacia la puerta y las lámparas se apagan de par en par. Con la última solo queda su silueta… y se le
// enciende el brazo por dentro. Corte: la obra despierta, foco a foco, y los obreros entran en tropel. Por la ventana pasan dos días.
import * as k from "#kit";
import { v } from "#voz";
import { _dev } from "#piezas/gym.js";
import { POSES as P2, silueta } from "#piezas/persona.js";
import { golpe, lim, llega, sala } from "../mundo.js";
import { andamio, bicho, cables, foco, HILOS, ladrillo, palita, POSES, sello, ventana } from "../obra.js";

const { mez, suave, tramo } = k, { sin, cos, exp, floor, max, min } = Math, D = v.frase(6), FIN = v.frase(7).inicio - 0.02;
const Tob = D.t("obreros"), Tlle = D.t("llegan"), Tfu = D.t("fuiste"), Ty = D.t("pueden") - 0.16, Tuno = D.t("uno"), Tdos = D.t("dos");
export const desde = () => D.inicio - 0.02;
// los momentos (los usa sonidos.js)
export const apagan = [Tob + 0.06, Tlle + 0.04, Tfu + 0.02], brilla = Tfu + 0.24, entra = Ty, focos = [Ty + 0.1, Ty + 0.3], corte = Ty;
const PONE = Array.from({ length: 15 }, (_, i) => Ty + 0.5 + i * 0.118);
export const ponen = PONE;

const PASO = 2.1;                                   // pasos por segundo
function gimnasio(g, t) {
  const n = t < apagan[0] ? 3 : t < apagan[1] ? 2 : t < apagan[2] ? 1 : 0, u = tramo(t, desde(), Ty), lanza = suave(tramo(t, Ty - 0.3, Ty)) ** 1.6, e = mez(0.68, 0.5, suave(u)), bote = Math.abs(sin((t - desde()) * PASO * Math.PI)) * 12 * (1 - 0.4 * u), pie = mez(1660, 1392, suave(u)), X = mez(520, 566, u), z = mez(1.0, 1.08, u) * exp(2.1 * lanza), bx = X + 246 * e, by = pie - 965 * e;
  g.fillStyle = "#04080A"; g.fillRect(0, 0, 1080, 1920); g.save(); g.translate(mez(540, 540 - (bx - 540) * (z - 1), 1), mez(960, 960 - (by - 960) * (z - 1), 1)); g.scale(z, z); g.translate(-540, -960);
  // las lámparas: parpadean una vez al apagarse
  const fl = apagan.findIndex((a) => t >= a && t < a + 0.1), im = fl >= 0 && sin((t - apagan[fl]) * 150) > 0 ? 3 - fl : n; g.drawImage(sala(im, true), -340, -60, 1760, 2120); g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.5; g.drawImage(sala(im, true), -340, -60, 1760, 2120); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
  for (const [a, b, c] of _dev.LAMP) { if (!(c > 9 ? im > 0 : c > 5 ? im > 1 : im > 2)) continue; const [x, y] = _dev.P(a, b, c); k.brillo(g, x, y, 1500 / c, "255,190,104", 0.55); }
  // la puerta, abierta: la luz de la calle y su charco en el suelo
  const pu = (x, y) => _dev.P(x, y, 10.9), [x0, y0] = pu(-0.72, 2.5), [x1, y1] = pu(0.78, 0); g.save(); g.globalCompositeOperation = "screen"; const s = g.createLinearGradient(0, y1, 0, 1850); s.addColorStop(0, "rgba(150,205,255,0.62)"); s.addColorStop(1, "rgba(90,150,255,0)"); g.fillStyle = s; g.beginPath(); g.moveTo(x0, y1); g.lineTo(x1, y1); g.lineTo(x1 + 330, 1850); g.lineTo(x0 - 330, 1850); g.fill(); g.restore();
  const d = g.createLinearGradient(0, y0, 0, y1); d.addColorStop(0, "#3E7BC9"); d.addColorStop(0.55, "#A9D4FF"); d.addColorStop(1, "#EAF6FF"); g.fillStyle = "#070C0E"; g.fillRect(x0 - 16, y0 - 16, x1 - x0 + 32, y1 - y0 + 16); g.fillStyle = d; g.fillRect(x0, y0, x1 - x0, y1 - y0); k.brillo(g, (x0 + x1) / 2, (y0 + y1) / 2, 560, "150,205,255", 0.5);
  // él, a contraluz, con la maleta al hombro
  const w = (t - desde()) * PASO * 0.5, q = sin(w * 6.2832), pose = { ...P2.frente.dePie(), cadera: 2.4 * q, torso: -1.4 * q, hombros: [3 * q, -3 * q], cabeza: -1.5 + 1.2 * q, gira: [0, 0] }, op = { x: X, y: pie - 690 * e - bote, e, pose, t, vida: 0 };
  g.fillStyle = "rgba(0,4,10,0.5)"; g.beginPath(); g.ellipse(X, pie + 6, 190 * e, 26 * e, 0, 0, 6.2832); g.fill();
  const figura = (dx, dy, c) => { g.save(); g.translate(dx, dy); g.fillStyle = c; silueta(g, op); g.restore(); }; figura(-5 * e, -3 * e, "#9AD4FF"); figura(6 * e, -3 * e, n ? "#D8FF74" : "#BFE4FF"); figura(0, 0, "#0A1216");
  const mx = X - 205 * e, my = pie - 760 * e - bote; g.save(); g.translate(mx, my); g.rotate(0.05 * q); g.strokeStyle = "#0A1216"; g.lineWidth = 17 * e; g.beginPath(); g.moveTo(70 * e, -330 * e); g.quadraticCurveTo(-10 * e, -160 * e, -60 * e, 10 * e); g.stroke(); g.beginPath(); g.moveTo(120 * e, -330 * e); g.quadraticCurveTo(150 * e, -160 * e, 104 * e, 10 * e); g.stroke(); for (const [dx, c] of [[-5, "#9AD4FF"], [5, "#BFE4FF"], [0, "#101B20"]]) { g.fillStyle = c; k.redondo(g, (-130 + dx) * e, (-6 - (dx ? 3 : 0)) * e, 300 * e, 168 * e, 58 * e); g.fill(); } g.fillStyle = "#C8FF3E"; g.fillRect(-104 * e, 74 * e, 248 * e, 11 * e); g.restore();
  // se enciende por dentro
  const on = t < brilla ? 0 : llega(t, brilla, 3, 6); if (on > 0) { k.brillo(g, bx, by, 330 * e * on, "40,230,200", 0.95); k.brillo(g, bx, by, 130 * e * on, "225,255,160", 0.95); for (let i = 0; i < 7; i++) { const a = i * 0.9 + t * 2, r = (40 + 26 * (i % 3)) * e * on; g.fillStyle = i % 2 ? "#B9FFF0" : "#E6FF9A"; g.beginPath(); g.arc(bx + cos(a) * r * 0.7, by + sin(a) * r * 1.3, 5 * e + 2, 0, 6.2832); g.fill(); } }
  g.restore(); const o = lanza ** 2; if (o > 0) { g.fillStyle = `rgba(20,90,84,${o})`; g.fillRect(0, 0, 1080, 1920); }
}
const DIAS = k.claves([[Ty, 0.02], [Tuno - 0.12, 0.35], [Tuno + 0.12, 0.9], [Tdos - 0.06, 1.3], [Tdos + 0.2, 1.95], [FIN, 2.5]]);
function laObra(g, t) {
  const f1 = suave(tramo(t, focos[0], focos[0] + 0.07)), f2 = suave(tramo(t, focos[1], focos[1] + 0.07)), luz = 0.5 * (f1 + f2), u = DIAS(t), dia = suave(tramo(-cos(u * 6.2832), -0.25, 0.55)), z = 1.0 + 0.055 * tramo(t, Ty, FIN);
  g.save(); g.translate(540, 1010 + 5 * golpe(t, focos[1], 6, 8)); g.scale(z, z); g.translate(-540, -1010);
  cables(g, { t, hilos: [], halo: 0 }); ventana(g, 806, 596, 104, u); const H = HILOS((i) => ({ corre: 0 })), S = cables(g, { t, hilos: H, fondo: false });
  // entran en tropel por los dos lados y se ponen a trabajar
  const tropa = (s, n, al, osc, x0, dx, j) => { for (let i = 0; i < n; i++) { const izq = (i + j) % 2, meta = x0 + i * dx, t0 = Ty + 0.16 + 0.045 * ((i * 3 + j) % 7), dist = izq ? meta + 260 : 1340 - meta, tl = t0 + dist / 1500, lle = t >= tl, x = lle ? meta : izq ? -260 + (t - t0) * 1500 : 1340 - (t - t0) * 1500, fase = floor(max(0, t - t0) * 24) % 8 / 8, gol = floor((t * 3.4 + i * 0.37) * 6) % 6 / 6;
    const o = lle ? sello("obrero", { cara: gol > 0.5 ? "contento" : "normal", manoD: [mez(138, 120, sin(gol * 3.1416)), mez(-236, -60, sin(gol * 3.1416))], codoD: -1, punoD: 1, enManoD: palita, inclina: 0.16 * sin(gol * 3.1416), semilla: i % 2, apaga: osc }, al) : sello("obrero", { ...POSES.camina(fase, 1.5), cara: "contento", manoI: [-70, -170], manoD: [120, -190], voltea: !izq, semilla: i % 2, apaga: osc }, al); g.drawImage(o.c, x - o.ox, s.suelo(min(1120, max(-40, x))) + 5 - o.oy, o.w, o.h); } };
  tropa(S[0], 6, 116, 0.5 - 0.18 * luz, 100, 176, 0); andamio(g, 640, 250, S[1].suelo(760), S[1].suelo(760) - 190, 0.75, 0.3); tropa(S[1], 5, 206, 0.24 - 0.12 * luz, 120, 208, 1);
  foco(g, 60, 560, 0.95, f1, 1100, 0.95); foco(g, 1012, 566, 2.25, f2, 1000, 0.85);
  // la fila de ladrillos sobre el hilo de delante: cada uno cae y encaja
  const sl = S[2].suelo; PONE.forEach((p, i) => { if (t < p - 0.12) return; const c = i % 5, f = floor(i / 5), x = 472 + c * 142 + (f % 2) * 62, y = sl(x) - 31 - f * 62, q = tramo(t, p - 0.12, p), ap = golpe(t, p, 5, 9); ladrillo(g, x, y - 210 * (1 - q * q), 1.5 * (1 + 0.05 * ap), 0.3 * (1 - q)); });
  const ult = PONE.filter((p) => p <= t).length, prox = PONE[min(PONE.length - 1, ult)], gl = lim(1 - (prox - t) / 0.118), dale = t > PONE[0] - 0.1 && t < PONE.at(-1) ? sin(Math.PI * gl) : 0;
  const xh = mez(-330, 262, suave(tramo(t, Ty + 0.12, Ty + 0.56))), anda = t < Ty + 0.56;
  bicho(g, "obrero", { x: xh, y: sl(262) + 9, e: 1.6, t, ...(anda ? POSES.camina((t - Ty) * 3, 1.4) : {}), cara: t > PONE.at(-1) + 0.05 ? "orgullo" : "contento", mira: anda ? [0.7, 0] : t > PONE.at(-1) + 0.05 ? [0, 0] : [0.8, 0.1], inclina: anda ? 0.12 : 0.1 * dale, manoI: anda ? [-110, -190] : [-120, -96], manoD: anda ? [140, -230] : [mez(150, 172, dale), mez(-236, -96, dale)], codoI: 1, codoD: -1, punoD: 1, enManoD: palita, sube: t > PONE.at(-1) ? 46 * Math.abs(sin((t - PONE.at(-1)) * 9)) * exp(-(t - PONE.at(-1)) * 2) : 0 });
  g.restore();
  // la luz del día y de la noche, y lo oscuro antes de los focos
  g.save(); g.globalCompositeOperation = "soft-light"; g.fillStyle = `rgba(255,214,130,${0.42 * dia})`; g.fillRect(0, 0, 1080, 1920); g.fillStyle = `rgba(20,40,130,${0.5 * (1 - dia)})`; g.fillRect(0, 0, 1080, 1920); g.restore(); const ne = 0.86 - 0.44 * f1 - 0.42 * f2; if (ne > 0.01) { g.fillStyle = `rgba(6,10,26,${ne})`; g.fillRect(0, 0, 1080, 1920); }
}
export function dibuja(g, t) {
  if (t < Ty) gimnasio(g, t); else laObra(g, t);
  const d = g.createLinearGradient(0, 0, 0, 600); d.addColorStop(0, "rgba(8,5,12,0.85)"); d.addColorStop(0.7, "rgba(8,5,12,0.55)"); d.addColorStop(1, "rgba(8,5,12,0)"); g.fillStyle = d; g.fillRect(0, 0, 1080, 600);
}

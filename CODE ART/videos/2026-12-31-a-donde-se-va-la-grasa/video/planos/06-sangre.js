// «…sangre, rumbo a tus músculos.»
// Un tobogán rojo. Ella va delante, feliz, mirando adonde va: se ladea en las curvas y en «rumbo» da la vuelta entera por la pared.
// Al fondo aparece la salida, que se agranda hasta tragársenos: un haz de fibras que se contrae. Sale volando y se posa en medio.
import * as k from "#kit";
import { v } from "#voz";
import { globulo, recorrido, resplandor, vaso } from "#piezas/celulas.js";
import { golpe, lim, oro, rastro } from "../mundo.js";
import { CENTRO, musculo } from "../musculo.js";

const { mez, suave, tramo } = k, { PI, abs, atan2, cos, exp, hypot, max, min, sin } = Math, TAU = 6.2832;
const f = v.frase(4), Tsan = f.t("sangre"), Trum = f.t("rumbo"), Tmus = f.t("musculos"), T0 = Tsan - 0.05, Tfin = v.frase(5).inicio - 0.04;
export const desde = () => T0;

// los momentos (los usa sonidos.js)
export const cae = T0, vuelta = Trum, asoma = Tmus - 0.35, sale = Tmus + 0.52, posa = Tmus + 0.82, late = [Tmus + 0.06, Tmus + 0.42, Tmus + 0.8];

const viaje = recorrido(k.curva([[T0 - 0.5, 13], [T0, 12.5], [T0 + 0.35, 6.6], [Trum + 0.1, 6.2], [Tmus, 8.6], [sale, 10.5], [Tfin + 1, 10.5]], 0, 0), T0 - 0.5, Tfin + 0.6), META = viaje(sale) + 0.42, ZB = 1.95;
// por dónde va por la pared del túnel: abajo, ladeándose, y la vuelta entera
const fi = (t) => PI / 2 + 0.8 * sin((t - T0) * 3.3 + 0.4) * (1 - 0.6 * tramo(t, Trum - 0.1, Trum + 0.1)) - TAU * suave(tramo(t, Trum - 0.02, Trum + 0.58)), ro = (t) => 0.5 - 0.1 * tramo(t, Tmus, sale);
const CERCA = Array.from({ length: 7 }, (_, i) => { const r = k.azar(i * 13 + 2); return { a: -0.2 + (PI + 0.4) * r(), r: 0.5 + 0.35 * r(), z: (i + r()) / 7, f: r() * TAU, s: r() }; });

export function dibuja(g, t) {
  const V = viaje(t), z0 = META - V, dentro = t < sale;
  let x, y, r = 168, ang, sx = 1, sy = 1, cara, cola = [];
  const tb = 9 * exp(-(t - T0) * 5) * sin(t * 60);
  if (dentro) {
    g.save(); g.translate(540 + tb, 960); g.rotate(0.06 * sin((t - T0) * 3.3 + 1)); g.translate(-540, -960);
    g.save(); g.translate(540, 960); g.scale(1.13, 1.13); g.translate(-540, -960);
    const a = vaso(g, { t, viaje: V, lleva: [{ tipo: "grasa", cuantos: 11, cerca: 2.7, lejos: 9 }], velo: 0.42 }), en = a.en;
    // la salida, al fondo: el músculo
    const R = (760 / max(0.3, z0)) * 0.98, al = tramo(z0, 11, 8.5); if (al > 0) { const c = en(0, 0, max(0.5, z0)), q = suave(tramo(z0, 2.6, 0.5)), cx = mez(c[0], 540, q), cy = mez(c[1], 960, q); g.save(); g.globalAlpha *= al; resplandor(g, cx, cy, R * 1.7, 0.8, "255,120,70"); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.save(); g.clip(); const m = min(1, R / 500); g.fillStyle = "#22070f"; g.fill(); g.translate(cx, cy); g.scale(m, m); g.translate(-540, -mez(CENTRO[1], 960, q)); musculo(g, t, { abre: 0, e: mez(0.82, 1, min(1, R / 1000)), late, hondo: 0.1, techo: 0.72 * q }); g.restore(); g.globalAlpha *= 1 - 0.7 * tramo(R, 420, 1000); for (const [w, c] of [[0.24, "rgba(70,4,16,0.35)"], [0.15, "rgba(130,12,28,0.5)"], [0.08, "rgba(206,44,52,0.5)"], [0.03, "rgba(255,150,110,0.35)"]]) { g.lineWidth = min(R * w, 420 * w); g.strokeStyle = c; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke(); } g.restore(); }
    const P = (s) => { const q = fi(s), d = ro(s); return en(cos(q) * d, sin(q) * d, max(0.35, ZB - (V - viaje(s)))); }, p = P(t); [x, y] = p;
    // su estela: por donde ha pasado la pared
    for (let i = 9; i >= 0; i--) { const q = P(t - i * 0.022); cola.push([q[0], q[1]]); } rastro(g, cola, r * 0.8, 0.9);
    const b = a.boca, dx = b[0] - x, dy = b[1] - y, l = hypot(dx, dy) || 1, q = P(t - 0.03), vx = x - q[0], vy = y - q[1]; ang = atan2(dy, dx);
    const es = 0.12 + 0.24 * exp(-(t - T0) * 5) + 0.1 * tramo(t, Tmus, sale), bo = 0.05 * sin(t * 17), gus = (t > T0 + 0.32 && t < Trum + 0.02) || (t > Trum + 0.16 && t < Trum + 0.44) ? 1 : 0;
    sx = 1 + es + bo; sy = 1 - es * 0.6 - bo; cara = { mira: [lim((dx / l) * 0.9 + vx * 0.004, -1, 1), lim((dy / l) * 0.9, -1, 1)], abre: t > asoma ? mez(1.05, 1.25, suave(tramo(t, asoma + 0.1, asoma + 0.24))) : 1.12, rie: gus };
    resplandor(g, x, y, r * 2.5, 0.55, "255,150,40"); oro(g, { x, y, r, ang, sx, sy, t, halo: 0.5, cara });
    // glóbulos que pasan rozándonos
    for (const c of CERCA) { const z = ((((c.z * 9 - V) % 9) + 9) % 9) + 0.5; if (z > 1.7 || z > z0) continue; const q = en(cos(c.a) * c.r * 1.05, sin(c.a) * c.r * 1.05, z); if (hypot(q[0] - x, q[1] - y) < r * 1.9) continue; globulo(g, q[0], q[1], 0.17 * q[2], 0.8, c.f + t * 2, lim((z - 0.5) * 3) * 0.95); }
    g.restore(); g.restore();
    // arriba, calma; y el fogonazo rojo con que entramos
    const w = 1 - suave(tramo(t, T0, T0 + 0.16)); if (w > 0) { const c = g.createRadialGradient(540, 960, 60, 540, 960, 1150); c.addColorStop(0, `rgba(214,40,52,${0.75 * w})`); c.addColorStop(0.5, `rgba(140,12,30,${0.85 * w})`); c.addColorStop(1, `rgba(40,2,12,${0.95 * w})`); g.fillStyle = c; g.fillRect(0, 0, 1080, 1920); }
    return;
  }
  posada(g, t);
}
// dónde estaba en la pantalla (x, y, tamaño, postura, giro de la cámara) justo al salir del tubo
let SALIDA; const salida = () => (SALIDA ??= (() => { const a = vaso(k.lienzo(8, 8).getContext("2d"), { t: sale, viaje: viaje(sale), globulos: 1, velo: 0 }), q = fi(sale), d = ro(sale), p = a.en(cos(q) * d, sin(q) * d, ZB), A = 0.06 * sin((sale - T0) * 3.3 + 1), X = (p[0] - 540) * 1.13, Y = (p[1] - 960) * 1.13; return [540 + X * cos(A) - Y * sin(A), 960 + X * sin(A) + Y * cos(A), 168 * 1.13, atan2(a.boca[1] - p[1], a.boca[0] - p[0]) + A, A]; })());
// fuera del tubo: vuela hasta el corazón del haz y se posa. (La escena 3 sigue desde aquí)
export function posada(g, t) {
  const [x0, y0, r0, a0, A] = salida(), fr = 1 - suave(tramo(t, sale, posa + 0.06));
  musculo(g, t, { abre: 0, e: 1.05 + 0.08 * fr, gira: A * fr, late, hondo: mez(0.1, 0.3, tramo(t, sale, posa)) });
  const u = tramo(t, sale, posa), e = 1 - (1 - u) ** 1.6, c = golpe(t, posa, 3, 6), x = mez(x0, CENTRO[0], e), y = mez(y0, CENTRO[1], e) - 190 * sin(PI * e) * (1 - 0.3 * e), r = mez(r0, 118, e), es = 0.22 * (1 - u) + 0.16 * sin(PI * u);
  const izq = suave(tramo(t, posa + 0.05, posa + 0.12)); resplandor(g, x, y, r * 2.6, 0.6, "255,150,40"); oro(g, { x, y, r, t, ang: mez(a0, -PI / 2, suave(u)), sx: 1 + es - 0.3 * c, sy: 1 - es * 0.6 + 0.24 * c, halo: 0.5, cara: { mira: [mez(cos(a0) * 0.9 * (1 - u), -0.85, izq), mez(mez(sin(a0) * 0.9, 0.5, suave(u)), 0.05, izq)], abre: 1.2, aprieta: t > posa - 0.01 && t < posa + 0.07 ? 1 : 0 } });
}

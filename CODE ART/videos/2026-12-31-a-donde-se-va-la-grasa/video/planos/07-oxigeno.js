// «Ahí se junta con el oxígeno que respiras y se…»
// El haz se abre como una flor con ella en medio. Mira alrededor. Llega la primera parejita celeste, curiosa; en «respiras» entra un
// soplo con todas las demás, que le dan vueltas cada vez más deprisa. Las sigue con los ojos, se marea… y aprieta los ojos (> <).
import * as k from "#kit";
import { v } from "#voz";
import { fogonazo, oxigeno, resplandor } from "#piezas/celulas.js";
import { golpe, lim, llega, oro, techo } from "../mundo.js";
import { CENTRO, musculo } from "../musculo.js";
import { late as antes, posa } from "./06-sangre.js";

const { mez, suave, tramo } = k, { PI, atan2, ceil, cos, exp, floor, hypot, max, min, sin } = Math, TAU = 6.2832;
const f = v.frase(5), T0 = f.inicio - 0.04, Tjun = f.t("junta"), Toxi = f.t("oxigeno"), Tres = f.t("respiras"), Tvu = f.t("vuelve");
export const desde = () => T0;
export const entrada = "sigue";

// los momentos (los usa sonidos.js)
export const abre = T0 + 0.05, primera = Toxi - 0.24, soplo = Tres - 0.06, giran = Tres + 0.24, aprieta = Tvu - 0.17, fogon = Tvu - 0.04;
export const late = [Tjun + 0.12, Toxi + 0.1, Tres + 0.02], LATE = [...antes, ...late];

// las parejas de oxígeno: cuándo llega cada una y por qué órbita va
const LLEGA = [primera, Toxi + 0.1, Toxi + 0.26, ...Array.from({ length: 6 }, (_, i) => soplo + 0.05 * i)];
const turnos = (t) => 0.42 * max(0, t - primera) + 1.5 * max(0, t - Tres + 0.05) ** 2.5;
const ORB = (() => { const z = k.azar(44); return LLEGA.map((_, i) => ({ k3: i % 3, a0: ((floor(i / 3) + (i % 3) / 3) / 3) * TAU + z() * 0.3 - 0.9 })); })();
function pareja(i, t, x, y, r) {
  const o = ORB[i], inc = [-0.42, 0.5, 1.32][o.k3], ll = tramo(t, LLEGA[i], LLEGA[i] + 0.55), junto = suave(tramo(t, aprieta + 0.01, fogon + 0.05)), R = mez(1300, r * (1.66 + 0.17 * o.k3), 1 - (1 - ll) ** 2.2) * (1 - 0.42 * junto), an = (s) => o.a0 + turnos(s) * TAU - 1.9 * (1 - ll) ** 2;
  const P = (a) => { const X = cos(a) * R, Y = sin(a) * R * 0.36; return [x + X * cos(inc) - Y * sin(inc), y + X * sin(inc) + Y * cos(inc), sin(a)]; }, a = an(t); return { ll, P, a, p: P(a) };
}

export function dibuja(g, t) {
  const A = suave(tramo(t, abre, abre + 0.62)), j = tramo(t, Tres, Tvu), hincha = llega(t, abre + 0.06, 2.1, 6), ap = suave(tramo(t, aprieta, aprieta + 0.07)), [cx, cy] = CENTRO;
  const tb = 7 * j * j, x = cx + tb * sin(t * 71) + 5 * sin(t * 2.3), y = cy - 20 * golpe(t, abre, 1.6, 4) + tb * sin(t * 83) + 9 * sin(t * 2.9) * hincha, r = mez(118, 200, hincha) * (1 + 0.05 * j * j) * (1 - 0.27 * ap);
  const cz = 1 + 0.05 * suave(tramo(t, T0, Tres)) + 0.1 * j ** 2;
  g.save(); g.translate(540, cy); g.rotate(-0.05 * j * j); g.scale(cz, cz); g.translate(-540, -cy);
  musculo(g, t, { abre: A, e: 1.05 + 0.07 * hincha, late: LATE, hondo: mez(0.3, 0.62, suave(tramo(t, abre + 0.2, Toxi))), calor: 0.5 * j ** 3 });
  // el soplo: aire claro que entra de arriba a la izquierda
  const so = tramo(t, soplo - 0.1, soplo + 0.12) * (1 - tramo(t, soplo + 0.35, soplo + 0.75)); if (so > 0) { g.save(); g.globalCompositeOperation = "screen"; const q = g.createRadialGradient(-60, 420, 0, -60, 420, 1300); q.addColorStop(0, `rgba(150,226,255,${0.5 * so})`); q.addColorStop(0.5, `rgba(90,190,240,${0.2 * so})`); q.addColorStop(1, "rgba(60,160,230,0)"); g.fillStyle = q; g.fillRect(-80, -80, 1240, 2080); g.translate(-60, 430); g.rotate(0.72); const z = k.azar(12); for (let i = 0; i < 26; i++) { const yy = (z() - 0.5) * 760, v = 2400 + 1500 * z(), xx = ((z() * 1500 + (t - soplo) * v) % 1700) - 200, l = 160 + 300 * z(), w = 2 + 5 * z(), c = g.createLinearGradient(xx - l, 0, xx, 0); c.addColorStop(0, "rgba(150,226,255,0)"); c.addColorStop(1, `rgba(214,246,255,${0.5 * so})`); g.fillStyle = c; g.fillRect(xx - l, yy * (1 - xx / 2600), l, w); } g.restore(); }
  const L = LLEGA.map((_, i) => pareja(i, t, x, y, r)), D = [];
  D.push({ z: 0, dibuja: () => {
    resplandor(g, x, y, r * (2.3 + 1.6 * j * j), 0.5 + 0.5 * j * j, j > 0.6 ? "255,176,70" : "255,150,40");
    // a quién mira: a los lados, arriba, a la primera pareja… y luego da vueltas con ellas
    const izq = 1 - suave(tramo(t, abre + 0.1, abre + 0.2)), der = suave(tramo(t, abre + 0.1, abre + 0.2)) * (1 - suave(tramo(t, Tjun + 0.06, Tjun + 0.16))), arr = suave(tramo(t, Tjun + 0.06, Tjun + 0.16)) * (1 - suave(tramo(t, primera + 0.06, primera + 0.16))), si = suave(tramo(t, primera + 0.06, primera + 0.16)), p = L[0].p, dx = p[0] - x, dy = p[1] - y, d = max(r * 0.9, hypot(dx, dy)), mareo = t > giran + 0.14;
    const mira = [lim(-0.85 * izq + 0.85 * der - 0.25 * arr + si * (dx / d), -1, 1), lim(0.05 * izq - 0.1 * der - 0.85 * arr + si * (dy / d), -1, 1)], bal = 0.16 * sin(turnos(t) * TAU * 0.5) * tramo(t, giran, giran + 0.2) * (1 - ap), q = golpe(t, abre, 3, 6) - 0.6 * golpe(t, LLEGA[0] + 0.5, 4, 8), qa = golpe(t, posa, 3, 6);
    g.save(); g.translate(x, y); g.rotate(bal); g.translate(-x, -y); oro(g, { x, y, r, t: t * (1 + j), ang: bal * 2, sx: 1 - 0.16 * q + 0.24 * qa + 0.03 * hincha * sin(t * 6) + 0.05 * j * sin(t * 37), sy: 1 + 0.14 * q - 0.3 * qa - 0.03 * hincha * sin(t * 6) - 0.05 * j * sin(t * 37), halo: 0.3, cara: { mira, abre: mez(1.2, 1.24, si), aprieta: t > aprieta + 0.02 ? 1 : 0, cejas: -0.5 * tramo(t, giran, giran + 0.1), giro: mareo ? turnos(t) * TAU * 0.55 : undefined } }); g.restore();
  } });
  L.forEach((o, i) => { if (o.ll <= 0) return; const s = r * 0.2 * (1 + 0.28 * o.p[2]) * (1 - 0.35 * ap); D.push({ z: ap > 0.3 ? 1 : -o.p[2], dibuja: () => { g.save(); g.globalAlpha *= 1 - tramo(t, fogon - 0.005, fogon + 0.045);
    // su cola: por donde ha venido de verdad
    const Q = []; for (let m = 0; m <= 13; m++) { const c = pareja(i, t - m * 0.0115, x, y, r); if (c.ll <= 0) break; Q.push(c.p); } const n = Q.length - 1; if (n > 2) { let l0 = 0; for (let m = 1; m <= n; m++) l0 += hypot(Q[m][0] - Q[m - 1][0], Q[m][1] - Q[m - 1][1]); const al = lim(l0 / (s * 6) - 0.25); if (al > 0) { const U = [], V = []; for (let m = 0; m <= n; m++) { const c = Q[min(m, n - 1)], d = Q[min(m, n - 1) + 1], l = hypot(c[0] - d[0], c[1] - d[1]) || 1, w = s * 1.25 * (1 - m / n) ** 0.7, nx = ((c[1] - d[1]) / l) * w, ny = ((c[0] - d[0]) / l) * w; U.push([Q[m][0] - nx, Q[m][1] + ny]); V.unshift([Q[m][0] + nx, Q[m][1] - ny]); } const q = g.createLinearGradient(...Q[0].slice(0, 2), ...Q[n].slice(0, 2)); q.addColorStop(0, `rgba(140,230,255,${0.8 * al})`); q.addColorStop(1, "rgba(60,170,240,0)"); g.fillStyle = q; g.beginPath(); for (const c of [...U, ...V]) g.lineTo(c[0], c[1]); g.closePath(); g.fill(); } }
    resplandor(g, o.p[0], o.p[1], s * 2.6, 0.5 * lim(o.ll * 6), "110,214,255"); oxigeno(g, { x: o.p[0], y: o.p[1], r: s, ang: o.a * 1.7 + i, al: min(1, o.ll * 9) }); g.restore();
  } }); });
  k.deLejosACerca(D); g.restore();
  // arriba, calma: por ahí van los subtítulos, y las parejas pasan por detrás de la sombra
  const so2 = suave(tramo(t, Toxi, Tres)), q2 = g.createLinearGradient(0, 0, 0, 640); for (const [u, a] of [[0, 0.88], [0.5, 0.88], [0.72, 0.76], [0.86, 0.3], [1, 0]]) q2.addColorStop(u, `rgba(20,3,10,${a * so2})`); g.fillStyle = q2; g.fillRect(0, 0, 1080, 640);
  const fo = (t - fogon + 0.03) / 0.6; fogonazo(g, { x: cx, y: cy, e: fo, r: 1700 }); techo(g, 0.86 * tramo(fo, 0.02, 0.12), 0.9);
}

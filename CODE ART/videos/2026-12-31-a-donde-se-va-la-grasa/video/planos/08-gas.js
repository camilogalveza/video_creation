// «…vuelve un poco de agua y mucho gas.»
// Del fogonazo sale hecha burbuja: transparente, brillante, con los mismos ojos, abiertos de par en par. Se mira. «Agua»: se le
// escurre una gotita azul, una sola, y la mira caer. Algo tiembla abajo… y en «gas», el géiser: la levanta y lo llena todo.
import * as k from "#kit";
import { v } from "#voz";
import { burbuja, fogonazo, geiser, gotaAgua, resplandor } from "#piezas/celulas.js";
import { gas, golpe, lim, llega, techo } from "../mundo.js";
import { CENTRO, musculo } from "../musculo.js";

const { mez, suave, tramo } = k, { PI, abs, cos, exp, hypot, max, min, sin } = Math, TAU = 6.2832;
const f = v.frase(5), Tvu = f.t("vuelve"), Tun = f.t("un"), Tagu = f.t("agua"), Tmuc = f.t("mucho"), Tgas = f.t("gas"), T0 = Tvu + 0.05, Tfin = v.frase(6).inicio;
export const desde = () => T0;
export const entrada = "sigue";

// los momentos (los usa sonidos.js)
export const nace = T0, gotea = Tagu - 0.14, plic = Tagu + 0.14, tiembla = Tmuc - 0.16, geiserEn = Tgas;

// la espuma: dos capas de burbujas que no se pisan, en una tira que da la vuelta; suben sin parar
const ALTO = 2500, CAPAS = [[150, 44, 104, 3], [120, 54, 158, 8]].map(([n, a, b, s]) => { const z = k.azar(s), L = []; for (let i = 0; i < 12000 && L.length < n; i++) { const r = mez(a, b, z() ** 1.7), x = -60 + 1200 * z(), y = ALTO * z(); if (L.every((q) => { const dy = min(abs(q.y - y), ALTO - abs(q.y - y)); return hypot(q.x - x, dy) > (q.r + r) * (s > 5 ? 0.76 : 0.8); })) L.push({ x, y, r, f: z() * TAU, k: z() }); } return L; });
function espuma(g, t, i, sube, X, Y, R) {
  const frente = 2150 - 2500 * sube; for (const b of CAPAS[i]) { const y = ((((b.y - (t - Tgas) * (i ? 900 : 620) * (0.72 + 0.28 * exp(-(t - Tgas) * 2))) % ALTO) + ALTO) % ALTO) - 260; let x = b.x + 16 * sin(t * 2.4 + b.f), a = lim((y - frente) / 170); if (a <= 0) continue; a = a < 1 ? a * (1 + 0.5 * sin(a * PI)) : 1; let yy = y; const dx = x - X, dy = y - Y, d = hypot(dx, dy) || 1, m = R * 1.04 + b.r * 0.86 - d; if (m > 0) { if (i && d < R * 0.75) continue; x += (dx / d) * m; yy += (dy / d) * m; } const r = b.r * a * (1 + 0.03 * sin(t * 5 + b.f)); burbuja(g, x, yy, r, { al: i ? 1 : 0.85 }); }
}
// las que nacen con ella en el fogonazo: se abren en corona, se quedan flotando y se van para arriba
const CORONA = (() => { const z = k.azar(77); return Array.from({ length: 17 }, (_, i) => ({ a: (i / 17) * TAU + 0.3 * z(), d: 1.55 + 1.15 * z(), r: 13 + 30 * z() ** 1.5, f: z() * TAU, v: 0.6 + 0.8 * z() })); })();
const PRIMERAS = (() => { const z = k.azar(21); return Array.from({ length: 22 }, (_, i) => ({ t0: Tmuc - 0.3 + 0.72 * (i / 22) ** 0.7, x: 540 + (z() - 0.5) * 700, v: 620 + 420 * z(), r: 12 + 34 * z() ** 1.6, f: z() * TAU })); })();

export function dibuja(g, t) {
  const sale = llega(t, T0 - 0.02, 2.5, 6.5), pre = tramo(t, tiembla, Tgas), ge = t - Tgas, bum = ge > 0 ? 1 : 0, G = ge > 0 ? 1 - (1 - min(1, ge / 0.62)) ** 1.9 : 0, [cx, cy] = CENTRO;
  const baja = suave(tramo(t, Tgas - 0.16, Tgas - 0.01)) * (1 - tramo(t, Tgas, Tgas + 0.05)), lanza = ge > 0 ? llega(t, Tgas, 0.85, 3.4) : 0, calma = suave(tramo(t, T0 + 0.1, T0 + 0.6));
  const R = (196 * sale + 46 * lanza) * (1 - 0.05 * baja), x = cx + 14 * sin(t * 1.9) * calma + 26 * sin(ge * 3.4) * bum, y = cy - 52 * calma + 15 * sin(t * 2.6) * calma + 34 * baja - 96 * lanza + 12 * sin(ge * 5) * bum;
  const jx = (5 * pre ** 2 * (1 - bum) + 15 * exp(-max(0, ge) * 6) * bum) * sin(t * 79), jy = (5 * pre ** 2 * (1 - bum) + 18 * exp(-max(0, ge) * 6) * bum) * sin(t * 67), z = mez(1.1, 1, calma) * (1 + 0.03 * pre ** 2 * (1 - bum)) * (1 + 0.09 * exp(-max(0, ge) * 5) * bum);
  g.save(); g.translate(540 + jx, 960 + jy); g.scale(z, z); g.translate(-540, -960);
  musculo(g, t, { abre: 1, e: mez(1.25, 1.12, suave(tramo(t, T0, T0 + 0.7))), hondo: mez(0.1, 0.82, suave(tramo(t, T0 + 0.05, Tun + 0.2))), calor: 0.9 * (1 - suave(tramo(t, T0 + 0.1, T0 + 0.7))) + 0.34 * pre + 1.1 * G, late: [T0] });
  // lo que viene de abajo: primero, una luz y unas pocas burbujas
  if (pre > 0) resplandor(g, 540, 2010, 900, 0.75 * pre ** 1.4, "255,166,40");
  for (const b of PRIMERAS) { const u = t - b.t0; if (u <= 0) continue; const yy = 1960 - b.v * u * (1 + 0.5 * u); if (yy < -60) continue; burbuja(g, b.x + 22 * sin(t * 4 + b.f), yy, b.r, { al: 1 }); }
  if (ge > 0) { geiser(g, { x: 540, y: 1640, u: G, t, n: 230, tam: 1.05, halo: 1 }); espuma(g, t, 0, G, x, y, R); }
  for (const b of CORONA) { const u = t - T0 - 0.02; if (u <= 0 || u > 1.25) continue; const o = 1 - exp(-u * 6), d = 196 * b.d * o; g.save(); g.globalAlpha *= tramo(u, 0, 0.08) * (1 - suave(tramo(u, 0.6, 1.2))); burbuja(g, cx + cos(b.a) * d * 0.95 + 12 * sin(t * 3 + b.f) * o, cy - 50 + sin(b.a) * d - 190 * b.v * u * u, b.r * mez(0.4, 1, o) * (1 + 0.04 * sin(t * 7 + b.f)), { al: 1 }); g.restore(); }
  // la gotita de agua: se le escurre, cae, *plic*, y se aleja dando un saltito
  const gr = suave(tramo(t, gotea - 0.2, gotea)), a0 = 0.95, px = x + cos(a0) * R * 0.93, py = y + sin(a0) * R * 0.93, suelo = 1490;
  let mg = 0; if (gr > 0 && t < plic + 0.75) { const c = tramo(t, gotea, plic), q = tramo(t, plic, plic + 0.6), X = mez(cx + cos(a0) * 196 * 0.93, cx + 150, c) + 250 * q, Y0 = cy - 52 + sin(a0) * 196 * 0.93; const Yc = t < gotea ? py : t < plic ? mez(Y0, suelo, c * c) : suelo - 150 * 4 * q * (1 - q) * (1 - 0.3 * q), rr = (t < gotea ? 54 * gr : 54) * (1 - 0.6 * q); mg = mez(0.75, 1, c); gotaAgua(g, { x: t < gotea ? px : X, y: Yc, r: rr, punta: t < gotea ? 0.25 * gr : t < plic ? lim(0.25 + 2 * c) : 0.1, t, al: 1 - tramo(q, 0.75, 1) }); }
  const pl = tramo(t, plic, plic + 0.5); if (pl > 0 && pl < 1) { const o = 1 - (1 - pl) ** 2; g.save(); g.globalCompositeOperation = "screen"; resplandor(g, cx + 150, suelo + 20, 240, 0.8 * (1 - pl), "70,160,255"); for (const [m, w] of [[1, 11], [0.58, 7]]) { g.lineWidth = w * (1 - pl); g.strokeStyle = `rgba(90,180,255,${1 - pl})`; g.beginPath(); g.ellipse(cx + 150, suelo + 30, 230 * o * m, 56 * o * m, 0, 0, TAU); g.stroke(); } g.restore(); for (let i = 0; i < 6; i++) { const a = -PI * (0.16 + 0.136 * i), d = 120 * o; gotaAgua(g, { x: cx + 150 + cos(a) * d, y: suelo + sin(a) * d * 1.1 + 170 * pl * pl, r: 13 * (1 - pl), punta: 0.4, t }); } }
  // ella
  const yo = suave(tramo(t, T0 + 0.28, T0 + 0.36)), yo2 = suave(tramo(t, T0 + 0.5, T0 + 0.58)), ag = suave(tramo(t, gotea - 0.2, gotea - 0.1)) * (1 - suave(tramo(t, plic + 0.14, plic + 0.24))), ab = suave(tramo(t, tiembla - 0.02, tiembla + 0.08)) * (1 - bum), arr = bum * suave(tramo(t, Tgas + 0.14, Tgas + 0.22)) * (1 - suave(tramo(t, Tgas + 0.42, Tgas + 0.54))), libre = (1 - ag) * (1 - ab);
  const parp = exp(-(((t - plic - 0.2) / 0.035) ** 2)) , q = golpe(t, Tgas, 2.6, 4.5), fl = golpe(t, T0, 2.2, 4);
  if (G > 0) { g.save(); g.globalCompositeOperation = "multiply"; g.fillStyle = `rgba(196,112,30,${0.55 * G})`; g.fillRect(-80, -80, 1240, 2080); g.restore(); const c = g.createRadialGradient(x, y, R * 0.8, x, y, R * 2.1); c.addColorStop(0, `rgba(96,38,0,${0.72 * G})`); c.addColorStop(0.4, `rgba(104,44,0,${0.42 * G})`); c.addColorStop(1, "rgba(110,50,0,0)"); g.fillStyle = c; g.fillRect(x - R * 2.2, y - R * 2.2, R * 4.4, R * 4.4); }
  const mira = [libre * (1 - bum) * (-0.75 * yo * (1 - yo2) + 0.8 * yo2 * (1 - suave(tramo(t, gotea - 0.3, gotea - 0.2)))) + ag * 0.55 + 0.12 * sin(t * 3) * bum, libre * (1 - bum) * 0.75 * yo * (1 - suave(tramo(t, gotea - 0.3, gotea - 0.2))) + ag * mez(0.6, 1, mg) + ab * 0.95 - 0.8 * arr];
  gas(g, { x, y, r: R, t, ang: 0, sx: 1 - 0.2 * q + 0.14 * fl + 0.08 * baja, sy: 1 + 0.24 * q - 0.14 * fl - 0.1 * baja, halo: mez(0.42, 0.9, max(G, 1 - calma)), cara: { mira, abre: 1.26 * (1 - 0.95 * min(1, parp)), cejas: -0.6 * ab, aprieta: t > Tgas - 0.03 && t < Tgas + 0.12 ? 1 : 0 } });
  if (ge > 0) espuma(g, t, 1, G * 0.97, x, y, R);
  g.restore();
  // el oro sube y lo va llenando
  if (G > 0) { g.save(); g.globalCompositeOperation = "screen"; const c = g.createLinearGradient(0, 1920, 0, 300); c.addColorStop(0, `rgba(255,170,40,${0.34 * G})`); c.addColorStop(1, `rgba(255,150,30,${0.05 * G})`); g.fillStyle = c; g.fillRect(0, 0, 1080, 1920); g.restore(); const s = g.createLinearGradient(0, 0, 0, 760), gg = min(1, G * 1.4); s.addColorStop(0, `rgba(30,9,0,${0.86 * gg})`); s.addColorStop(0.5, `rgba(30,9,0,${0.84 * gg})`); s.addColorStop(0.66, `rgba(30,9,0,${0.66 * gg})`); s.addColorStop(0.82, `rgba(30,9,0,${0.22 * gg})`); s.addColorStop(1, "rgba(34,10,0,0)"); g.fillStyle = s; g.fillRect(0, 0, 1080, 760); }
  const fo = (t - Tvu + 0.07) / 0.6; fogonazo(g, { x: cx, y: cy, e: fo, r: 1700 }); techo(g, 0.86 * (1 - tramo(fo, 0.45, 0.95)), 0.9);
}

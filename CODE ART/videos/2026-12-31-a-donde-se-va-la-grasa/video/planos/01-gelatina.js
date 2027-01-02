// «Cuando adelgazas, ¿a dónde se va la grasa?»
// Fotograma 0: una montaña de gelatina de oro recién caída en la balanza, temblando entera. «adelgazas»: cuatro tirones, y la aguja
// se devuelve como loca. «¿a dónde»: se la chupa un punto, *plop*, corona de gotitas; el plato rebota vacío. «grasa»: cae la última
// gota, abre los ojos y mira a un lado y al otro.
import * as k from "#kit";
import { v } from "#voz";
import { bascula } from "#piezas/bascula.js";
import { bola, corona, gelatina, resplandor } from "#piezas/celulas.js";
import { cuarto, golpe, lim, llega, oro, ponCam } from "../mundo.js";

export const desde = 0;
const { mez, suave, tramo } = k, { abs, cos, max, min, sin, sqrt } = Math;
const Tad = v.t("adelgazas"), Tdonde = v.t("donde"), Tgrasa = v.t("grasa");

// Los tirones: cuándo, y de qué tamaño queda. Luego, el plop y la última gota.
export const tirones = [[Tad + 0.03, 0.83], [Tad + 0.22, 0.66], [Tad + 0.42, 0.51], [Tad + 0.61, 0.38]];
export const plop = Tdonde - 0.08, cae = Tgrasa + 0.03;
const KILOS = [10, 7.4, 4.9, 2.7, 1.2, 0];

const tam = (t) => { let s = 1 + 0.035 * golpe(t, Tad - 0.14, 3.4, 2) * (t < tirones[0][0] ? 1 : 0), a = 1; for (const [ti, q] of tirones) { s += (q - a) * llega(t, ti, 4.3, 12); a = q; } return s; };
// gelatina() se encoge con u de 0 a 0,72: aquí, la u que da cada tamaño
const TABLA = Array.from({ length: 201 }, (_, i) => 1 - 0.66 * suave(i / 200));
const uDe = (s) => { if (s >= 1) return 0; let i = 1; while (i < 200 && TABLA[i] > s) i++; return (0.72 * (i - (s - TABLA[i]) / (TABLA[i - 1] - TABLA[i]))) / 200; };
const U = (t) => mez(uDe(min(1, tam(t))), 1, Math.pow(tramo(t, plop - 0.2, plop), 1.5));
const peso = (t, fre, freno) => { let s = KILOS[0]; [...tirones.map((q) => q[0]), plop].forEach((ti, i) => (s += (KILOS[i + 1] - KILOS[i]) * llega(t, ti, fre, freno))); return s; };

const cam = (t) => { const a = suave(tramo(t, 0.3, 1.16)), b = suave(tramo(t, plop + 0.12, cae + 0.1)); return { s: mez(mez(1.43, 1.3, a), 1.95, b), x: 540, y: mez(mez(774, 1000, a), 942, b) }; };

// La última gota: sube con la corona, cae en el plato en «grasa», rebota una vez y busca con los ojos.
const G = 3700, R0 = 64, r2 = 0.22;
function ultima(t) {
  const t0 = plop, T = cae - t0, c = cae + r2; if (t < t0 + 0.02) return null;
  if (t < cae) { const u = t - t0, G = 1500 / (T * T), vy = G * T / 2, y = -(vy * u - G * u * u / 2), vel = vy - G * u, e = lim(1 + abs(vel) / 4200, 1, 1.35); return { x: mez(0, -14, u / T), y: y - R0, sx: 1 / sqrt(e), sy: e, cara: u < 0.13 ? false : vel > 0 ? { mira: [0, -0.8], abre: 1.15 * lim((u - 0.13) * 14) } : { mira: [0, 0.9], abre: 1.2, cejas: -0.6 }, r: R0 * min(1, 0.3 + u * 4) }; }
  // el golpe, el rebote y el asiento
  const bote = t < c ? sin(tramo(t, cae + 0.045, c) * 3.1416) * 42 : 0, ap = t < c ? Math.exp(-(((t - cae - 0.02) / 0.035) ** 2)) * 0.42 - 0.1 * sin(tramo(t, cae + 0.05, c) * 3.1416) : 0, q = 0.26 * golpe(t, c, 4.6, 7) + ap;
  const izq = suave(tramo(t, c + 0.02, c + 0.1)), der = suave(tramo(t, c + 0.2, c + 0.3)), cen = suave(tramo(t, c + 0.39, c + 0.46)), mx = -izq * (1 - der) * 0.95 + der * (1 - cen) * 0.95, sy = 1 - q + 0.05 * der * (1 - cen) + 0.08 * cen;
  return { x: -14 + mx * 9, y: -R0 * sy - bote, sx: 1 / sqrt(max(0.4, sy)), sy, ang: mx * 0.1, cara: { mira: [mx, -0.1 * abs(mx) - 0.25 * cen], abre: t < cae + 0.1 ? 0.1 : 1 + 0.16 * cen, aprieta: t < cae + 0.1 ? 1 : 0, cejas: -0.45 * suave(tramo(t, c + 0.2, c + 0.45)) }, r: R0 };
}

// Las gotitas que salen volando: al caer la gelatina (antes del principio), en cada tirón y, las de la corona, en el plop.
const z = k.azar(19), GOTAS = [];
const suelta = (t0, n, y, vx, vy, r, x0 = 0) => { for (let i = 0; i < n; i++) { const a = z() * 6.283, q = 0.55 + 0.45 * z(); GOTAS.push({ t0: t0 + 0.03 * z(), x: x0 * sin(a), y, vx: sin(a) * vx * q, d: cos(a), vy: vy * (0.6 + 0.4 * z()), r: r * (0.35 + 0.65 * z() * z()) }); } };
suelta(-0.13, 15, -40, 760, 1450, 21, 330); tirones.forEach(([ti, q], i) => suelta(ti + 0.02, 7, -330 * q, 560, 720, 13, 250 * q)); suelta(plop, 26, -70, 640, 1180, 20);
function gotas(g, t, delante) {
  for (const p of GOTAS) { const u = t - p.t0; if (u < 0 || u > 1.3 || p.d > 0 !== delante) continue; const y = p.y - p.vy * u + G * u * u / 2, x = p.x + p.vx * u, vy = -p.vy + G * u, suelo = abs(x) < 335 ? 0 : 640; if (y > suelo + 30 * p.d * (suelo ? 2 : 0.6)) continue; const e = lim(1 + Math.hypot(p.vx, vy) / 3800, 1, 1.5); bola(g, 540 + x, 1000 + y + 20 * p.d, p.r * (1 + 0.25 * p.d) * lim(u * 20), "grasa", 1, e, 1 / sqrt(e), Math.atan2(vy, p.vx)); }
}

export function dibuja(g, t) {
  const c = cam(t), s = tam(t), u = U(t), queda = t < plop ? (1 - u) : 0, L = t < plop ? 0.25 + 0.75 * s : 0.12 + 0.75 * Math.exp(-(t - plop) * 6);
  // el bamboleo: la caída de antes del principio y cada tirón
  const mece = 0.13 * golpe(t, -0.16, 2.3, 2.6) + tirones.reduce((a, [ti], i) => a + (i & 1 ? -1 : 1) * 0.15 * golpe(t, ti, 3.1, 5), 0), bota = 0.15 * golpe(t, -0.2, 2.7, 3.2) + tirones.reduce((a, [ti]) => a + 0.2 * golpe(t, ti, 4.4, 8), 0);
  const ult = ultima(t), pisa = 13 * golpe(t, cae, 4, 7), kg = peso(t, 3.7, 6.5) + 0.35 * golpe(t, -0.1, 4, 4) + 0.1 * sin(t * 47) * lim(1 - t * 2) + 0.55 * golpe(t, cae, 3.4, 5);
  const hunde = 1.7 * peso(t, 3.3, 5) - 24 * golpe(t, plop, 3.3, 4.2) + pisa + 10 * golpe(t, -0.14, 3, 5), cojea = 0.011 * golpe(t, plop, 2.5, 3.2) + 0.007 * tirones.reduce((a, [ti], i) => a + (i & 1 ? 1 : -1) * golpe(t, ti, 4, 7), 0);
  cuarto(g, c, { t, oro: L, mece });
  g.save(); ponCam(g, c); g.translate(540, 1640); g.rotate(cojea); g.translate(-540, -1640);
  bascula(g, { x: 540, y: 1000, kilos: lim(kg, 0, 10.2), max: 10, hunde, luz: 0.55 + 0.45 * L, encima: (g) => {
    if (u < 0.999) { g.save(); g.transform(1, 0, -mece, 1, 0, 0); g.scale(1 / sqrt(1 + bota), 1 + bota); gelatina(g, { x: 0, y: 2, w: 664, h: 585, t: t + 0.35, tiembla: 0.7 + 1.1 * Math.exp(-max(0, t) * 3) + 0.5 * lim(3 * (1 - s)), u, vista: 0.085, luz: 1 + 0.12 * sin(t * 9) * (1 - s) }); g.restore(); }
    if (ult && t > cae - 0.05) { g.save(); const h = lim(-ult.y / 200); g.fillStyle = `rgba(30,16,0,${0.45 * (1 - h)})`; g.beginPath(); g.ellipse(ult.x + 8, 6, R0 * ult.sx * 0.95, 10, 0, 0, 6.28); g.fill(); resplandor(g, ult.x, 4, 150, 0.5, "255,170,40"); g.restore(); oro(g, { ...ult, t }); }
  } });
  // lo dorado alumbra la balanza
  if (L > 0.02) { g.save(); g.translate(540, 1075); g.scale(1, 0.42); resplandor(g, 0, 0, 430, 0.5 * L * (t < plop ? 1 : 0.6), "255,170,40"); g.restore(); }
  gotas(g, t, false);
  if (t > plop) corona(g, { x: 540, y: 926, r: 300, u: (t - plop) / 0.5, n: 19 });
  if (t > plop - 0.04 && t < plop + 0.35) { const q = Math.exp(-abs(t - plop) * 15); resplandor(g, 540, 926, 560, 0.75 * q, "255,190,80"); k.brillo(g, 540, 926, 250 * q + 30, "255,206,100", 0.9 * q); }
  gotas(g, t, true); if (ult && t <= cae - 0.05) oro(g, { ...ult, x: 540 + ult.x, y: 1000 + ult.y, t });
  g.restore();
}

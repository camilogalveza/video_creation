// «Así que Bogotá no bajó de la montaña: fue el calor el que subió hasta ella.»
// La montaña del principio, con la ciudad abajo: vuelve a subir a su sitio, y desde el valle trepa el calor hasta alcanzarla.
import * as k from "#kit";
import { v } from "#voz";
import { sombraSubtitulos } from "#piezas/subtitulos.js";
import { PEND, MEDIA, ladera, ciudad, repisa, montana, huella, cerros, nube, cieloBogota } from "../mundo.js";

const { suave: su, tramo: tr, mez: mz } = k;
const f = v.frase(9), T0 = f.inicio, BAJA = 760;
export const desde = (w) => w.frase(9).inicio;
export const vuelve = [f.t("no") - 0.35, f.t("montaña") + 0.12], trepa = [f.t("fue") - 0.05, f.fin - 0.28];
const cx = k.claves([[T0, 790], [vuelve[0], 760], [vuelve[1], 150], [trepa[0] + 0.45, 470], [trepa[1], 40], [f.fin + 0.2, 30]]);
const cy = k.claves([[T0, 330], [vuelve[0], 320], [vuelve[1], 60], [trepa[0] + 0.45, 330], [trepa[1], 10], [f.fin + 0.2, 0]]);
const cz = k.claves([[T0, 0.8], [vuelve[0], 0.76], [vuelve[1], 0.62], [trepa[0] + 0.45, 0.52], [trepa[1], 0.72], [f.fin + 0.2, 0.74]]);
const r = k.azar(88);
let PUF; const puf = () => (PUF ??= ["255,120,36", "255,176,72", "240,74,24"].map((c) => { const l = k.lienzo(256, 256), g = l.getContext("2d"), q = k.azar(7); for (let i = 0; i < 26; i++) { const a = q() * 6.28, d = q() * 58, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, s = 34 + q() * 32, m = g.createRadialGradient(x, y - s * 0.2, 0, x, y, s); m.addColorStop(0, `rgba(${c},0.24)`); m.addColorStop(1, `rgba(${c},0)`); g.fillStyle = m; g.fillRect(0, 0, 256, 256); } return k.fijar(l); }));
// el calor: bocanadas que nacen en el valle y suben pegadas a la ladera; las primeras llegan a la ciudad
const calor = Array.from({ length: 190 }, (_, i) => ({ d: Math.pow(r(), 0.8) * 1500, y: r(), s: 150 + r() * 210, i, f: r() * 6 }));
const rizos = Array.from({ length: 46 }, () => ({ d: r() * 1300, f: r() * 6, y: r() * 60, s: 0.8 + r() * 0.7 }));
const polvo = Array.from({ length: 40 }, (_, i) => ({ t0: mz(vuelve[0], vuelve[1] - 0.1, i / 40), x: r(), dx: (r() - 0.5) * 120, s: 120 + r() * 170, i }));

export function dibuja(g, t) {
  const X = cx(t), Y = cy(t), Z = cz(t), sub = (q) => su(tr(q, ...vuelve)), dx = BAJA * (1 - sub(t)), dy = dx * PEND, tp = su(tr(t, ...trepa)), llega = su(tr(tp, 0.62, 1));
  const cal = mz(1 - sub(t), 1, llega);
  cieloBogota(g, 0.45 + 0.55 * cal); k.brillo(g, 890, 700, 1300, "255,190,90", 0.35 + 0.3 * cal);
  for (let i = 0; i < 6; i++) nube(g, i, ((i * 310 + t * 26) % 1700) - 250, 640 + (i % 3) * 90, 620, 0.5);
  const mundo = (p, fn) => { g.save(); g.translate(540, 1080); g.scale(mz(1, Z, p), mz(1, Z, p)); g.translate(-X * p, -Y * p); fn(); g.restore(); };
  mundo(0.8, () => cerros(g));
  const frente = mz(1750, -MEDIA - 260, tp);
  // por dónde va el calor: pegado a la ladera y, al llegar, sube por el corte hasta el suelo de la ciudad
  const piso = (x) => mz(dy, ladera(x), su(tr(x, dx + MEDIA - 60, dx + MEDIA + 420))), encima = (x) => 1 - tr(x, dx + MEDIA - 80, dx + MEDIA + 160);                // hasta dónde ha trepado
  const vapor = (delante) => { for (const c of calor) { if ((c.i % 2 === 0) !== delante) continue; const x = frente + c.d, sobre = encima(x), y = piso(x) - c.y * mz(330, delante ? 90 : 520, sobre) + (delante ? 40 * sobre : 0) + 16 * Math.sin(t * 2.2 + c.f), a = tr(tp, 0, 0.08) * tr(c.d, 0, 160) * mz(0.42, delante ? 0.05 : 0.2, sobre); if (a < 0.02) continue; g.save(); g.globalAlpha *= a; g.drawImage(puf()[c.i % 3], x - c.s, y - c.s, 2 * c.s, 2 * c.s); g.restore(); } };
  mundo(1, () => {
    montana(g); huella(g, dx);
    vapor(false);
    g.save(); g.translate(dx, dy); repisa(g); ciudad(g, mz(1 - 0.85 * sub(t), 1, llega)); g.restore();
    for (const p of polvo) { const u = t - p.t0; if (u < 0 || u > 1.1) continue; const d = BAJA * (1 - sub(p.t0)), x = d - MEDIA + p.x * 2 * MEDIA; nube(g, p.i, x + p.dx * u, ladera(x) - 60 * u, p.s * (1 + 1.3 * u), 0.7 * Math.min(1, u * 8) * Math.pow(1 - u / 1.1, 1.4)); }
    vapor(true);
    g.save(); g.globalCompositeOperation = "lighter"; g.lineCap = "round";
    for (const q of rizos) { const x = frente + 60 + q.d; if (x > 2300) continue; const sobre = encima(x), y = piso(x) - 170 * sobre - q.y - ((t * 120 + q.f * 40) % 150), a = tr(tp, 0, 0.1) * tr(q.d, 0, 120) * mz(0.9, 0.34, sobre); for (const [lw, c] of [[17, `rgba(255,90,20,${0.4 * a})`], [7, `rgba(255,220,150,${0.9 * a})`]]) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); for (let i = 0; i <= 22; i++) g.lineTo(x + Math.sin(i * 0.42 + q.f - t * 7) * 20, y - i * 11 * q.s); g.stroke(); } }
    g.restore();
    k.brillo(g, dx, dy - 160, 2300, "255,120,40", 0.2 * llega);
  });
  const ve = g.createLinearGradient(0, 0, 0, 600); ve.addColorStop(0, "rgba(20,44,92,0.4)"); ve.addColorStop(0.75, "rgba(20,44,92,0.3)"); ve.addColorStop(1, "rgba(20,44,92,0)"); g.fillStyle = ve; g.fillRect(0, 0, 1080, 600);
  // la altura vuelve a 2.600 m; lo que cambia es la temperatura
  const px = 540 + (dx + 120 - X) * Z, py = 1080 + (dy + 215 - Y) * Z, a1 = 1 - tr(t, trepa[0] - 0.1, trepa[0] + 0.15), a2 = tr(tp, 0.42, 0.55);
  if (a1 > 0) k.pastilla(g, px, py, k.fmt(Math.round((2400 + 200 * sub(t)) / 5) * 5), "m", k.mezRgb("255,196,90", "190,225,255", sub(t)), a1, 104);
  if (a2 > 0) k.pastilla(g, px, py, llega >= 0.999 ? "14" : k.fmt(mz(12.6, 14, llega), 1), "°C", k.mezRgb("170,215,255", "255,170,80", llega), a2, 112);
  sombraSubtitulos(g, t);
}

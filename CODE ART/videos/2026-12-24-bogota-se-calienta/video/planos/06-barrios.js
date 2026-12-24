// «Por eso hay barrios hasta dos grados más calientes que otros.»
// Bogotá de noche desde el aire, en 3D: unos barrios se encienden en naranja y otros, con árboles, quedan azules y frescos.
import * as k from "#kit";
import { v } from "#voz";
import { sombraSubtitulos } from "#piezas/subtitulos.js";
import { cerros } from "../mundo.js";

const { suave: su, tramo: tr, mez: mz } = k;
const f = v.frase(7), T0 = f.inicio;
export const desde = (w) => w.frase(7).inicio;
export const Tbar = f.t("barrios"), Tdos = f.t("dos"), Totros = f.t("otros");

// los barrios: centro, y cuánto calor guarda cada uno (1, el que más; 0, el más fresco)
const BARRIOS = [[-10, 4, 0.95], [2, 6, 0.06], [13, 3, 0.8], [-3, -7, 1], [9, -9, 0.1], [-14, -9, 0.15], [1, -20, 0.75], [-12, -22, 0.9], [14, -22, 0.55], [22, -8, 0.9], [-24, -2, 0.5], [-24, -18, 0.7], [24, -24, 0.2], [0, -34, 0.3], [-16, -36, 0.6], [16, -36, 0.85], [-9, 17, 0.12], [4, 19, 0.85], [16, 16, 0.3]];
const PASO = 1.72, casas = [], pasto = [];
{ const r = k.azar(83);
  for (let i = -19; i <= 19; i++) for (let j = -25; j <= 14; j++) {
    const x = i * PASO, z = j * PASO, ds = BARRIOS.map(([a, b], n) => [Math.hypot(x - a, z - b), n]).sort((p, q) => p[0] - q[0]);
    if (ds[1][0] - ds[0][0] < 1.25) continue;                 // entre barrio y barrio, una avenida
    const n = ds[0][1], q = BARRIOS[n][2]; if (q < 0.25 && r() < 0.5) { for (let m = 0; m < 3; m++) pasto.push({ x: x + (r() - 0.5) * 1.2, z: z + (r() - 0.5) * 1.2, s: 0.36 + r() * 0.3, n, q }); continue; }
    casas.push({ x, z, n, q, w: 0.62 + r() * 0.12, h: 0.5 + r() * 1.1 + (r() > 0.86 ? 1.6 + r() * 2 : 0), c: r(), luz: [r(), r(), r(), r(), r(), r()] });
  } }
const ondas = (() => { const r = k.azar(29), a = []; const cal = casas.filter((c) => c.q > 0.74 && c.z > -30); for (let i = 0; i < 46; i++) a.push({ c: cal[(r() * cal.length) | 0], t0: Tdos - 0.5 + r() * 1.9, f: r() * 6 }); return a; })();
const NOCHE = ["40,46,96", "50,54,112", "62,58,120"], CAL = ["255,120,30", "255,92,22", "255,160,58"], FRI = ["36,120,190", "48,150,200", "40,104,176"];
const rgb = (s, m = 1) => { const [a, b, c] = s.split(",").map(Number); return `rgb(${Math.min(255, a * m) | 0},${Math.min(255, b * m) | 0},${Math.min(255, c * m) | 0})`; };

const cam = (t) => { const u = su(tr(t, T0 - 0.8, f.fin + 0.5)); return k.mira([mz(-5, 3, u), mz(19, 14.5, u), mz(27, 17, u)], [mz(-1, 0.5, u), 0, mz(-3, -7, u)]); };
export function dibuja(g, t) {
  const c = cam(t), enc = (n) => su(tr(t, Tbar - 0.15 + (n % 5) * 0.09, Tbar + 0.35 + (n % 5) * 0.09)), frio = su(tr(t, Totros - 0.5, Totros + 0.05));
  const cielo = g.createLinearGradient(0, 0, 0, 900); cielo.addColorStop(0, "#070a26"); cielo.addColorStop(1, "#3a2a5e"); g.fillStyle = cielo; g.fillRect(0, 0, 1080, 1920);
  const hz = k.proyecta(c, [0, 0, -46]);
  { const r = k.azar(3); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${0.2 + 0.7 * r()})`; const s = 1.5 + r() * 3; g.fillRect(r() * 1080, r() * 620, s, s); } }
  g.save(); g.translate(hz.x - 60, hz.y + 30); g.scale(0.5, 0.5); cerros(g); g.restore();
  g.fillStyle = "rgba(14,14,54,0.62)"; g.fillRect(0, 0, 1080, hz.y + 60);
  const suelo = g.createLinearGradient(0, hz.y, 0, 1920); suelo.addColorStop(0, "#2c2350"); suelo.addColorStop(1, "#12122e"); g.fillStyle = suelo; g.fillRect(0, hz.y, 1080, 1920);
  const cara = (ps, col) => { g.fillStyle = col; g.beginPath(); for (const p of ps) g.lineTo(p.x, p.y); g.closePath(); g.fill(); };
  const p = (x, y, z) => k.proyecta(c, [x, y, z]);
  // el suelo de cada manzana, con su calor, y las luces de las calles
  const cosas = [];
  for (const q of [...casas, ...pasto]) { const o = p(q.x, 0, q.z); if (!o || o.z < 3 || o.x < -160 || o.x > 1240 || o.y > 2120) continue; cosas.push([o.z, q, o]); }
  cosas.sort((a, b) => b[0] - a[0]);
  for (const [, q] of cosas) { const e = enc(q.n), m = PASO / 2 + 0.02, a = [p(q.x - m, 0, q.z - m), p(q.x + m, 0, q.z - m), p(q.x + m, 0, q.z + m), p(q.x - m, 0, q.z + m)]; if (a.some((s) => !s)) continue; const base = "30,28,66", dest = q.q > 0.4 ? k.mezRgb("120,40,60", "255,84,16", q.q) : "24,86,120"; cara(a, rgb(k.mezRgb(base, dest, e * (q.q > 0.4 ? q.q : 0.75)))); }
  for (const [z, q] of cosas) if (q.h && q.c > 0.55) { const o = p(q.x + PASO / 2, 0.1, q.z + PASO / 2); if (o) { g.fillStyle = "rgba(255,214,140,0.9)"; const s = 95 / z; g.fillRect(o.x - s / 2, o.y - s / 2, s, s); } }
  // los edificios y los árboles, de lejos a cerca
  for (const [z, q, o] of cosas) {
    const e = enc(q.n), al = 1 - 0.55 * tr(z, 30, 62);
    if (!q.h) { const s = k.tamano(q.s, z), y = p(q.x, q.s, q.z).y; g.fillStyle = rgb(k.mezRgb("14,34,48", "14,70,80", e)); g.beginPath(); g.arc(o.x + s * 0.12, y + s * 0.15, s, 0, 6.28); g.fill(); g.fillStyle = rgb(k.mezRgb("28,60,70", "52,178,140", e), 1 + 0.25 * frio); g.beginPath(); g.arc(o.x - s * 0.1, y - s * 0.1, s * 0.8, 0, 6.28); g.fill(); continue; }
    const i = (q.c * 3) | 0, cal = q.q > 0.4, col = k.mezRgb(NOCHE[i], cal ? CAL[i] : FRI[i], e * (cal ? 0.2 + 0.75 * q.q : 0.7)), w = q.w, X = q.x, Z = q.z, h = q.h, m = al * (cal ? 1 : 1 + 0.35 * frio);
    const a = p(X - w, h, Z + w), b = p(X + w, h, Z + w), d = p(X + w, h, Z - w), n = p(X - w, h, Z - w), a0 = p(X - w, 0, Z + w), b0 = p(X + w, 0, Z + w); if (!a || !b || !a0 || !b0) continue;
    if (X > c.p[0]) { const n0 = p(X - w, 0, Z - w); if (n0 && n) cara([n, a, a0, n0], rgb(col, 0.42 * m)); } else { const d0 = p(X + w, 0, Z - w); if (d0 && d) cara([b, d, d0, b0], rgb(col, 0.42 * m)); }
    cara([a, b, b0, a0], rgb(col, 0.66 * m)); cara([a, b, d, n], rgb(col, 1.06 * m));
    if (z < 40) { const fil = Math.max(1, Math.round(h * 1.6)); for (let y = 0; y < fil; y++) for (let x = 0; x < 3; x++) { if (q.luz[(x + y * 2) % 6] < 0.42) continue; const wx = X - w * 0.62 + x * w * 0.62, wy = (h * (y + 0.55)) / fil, s = p(wx, wy, Z + w); if (!s) continue; const tw = k.tamano(0.15, z); g.fillStyle = "rgba(255,226,150,0.95)"; g.fillRect(s.x - tw / 2, s.y - tw * 0.7, tw, tw * 1.3); } }
  }
  // el resplandor de cada barrio
  BARRIOS.forEach(([x, z, q], n) => { const o = p(x, 0.5, z); if (!o || o.z < 6) return; const e = enc(n); if (q > 0.6) k.brillo(g, o.x, o.y, k.tamano(12, o.z), "255,96,24", 0.34 * q * e * (1 + 0.12 * Math.sin(t * 5 + n))); else if (q < 0.25) k.brillo(g, o.x, o.y, k.tamano(11, o.z), "70,190,255", (0.14 + 0.2 * frio) * e); });
  // el calor que sube de los más calientes
  g.save(); g.globalCompositeOperation = "lighter"; g.lineCap = "round";
  for (const w of ondas) { const u = (t - w.t0) / 1.2; if (u < 0 || u > 1) continue; const o = p(w.c.x, w.c.h + 1.6 * u, w.c.z); if (!o) continue; const L = k.tamano(2.4, o.z), an = k.tamano(0.16, o.z), a = Math.sin(Math.PI * u); for (const [lw, col] of [[0.16, `rgba(255,90,20,${0.4 * a})`], [0.065, `rgba(255,215,140,${0.9 * a})`]]) { g.strokeStyle = col; g.lineWidth = k.tamano(lw, o.z); g.beginPath(); for (let i = 0; i <= 20; i++) g.lineTo(o.x + Math.sin(i * 0.42 + w.f - t * 7) * an, o.y - (i / 20) * L); g.stroke(); } }
  g.restore();
  const ve = g.createLinearGradient(0, 0, 0, 620); ve.addColorStop(0, "rgba(8,8,34,0.45)"); ve.addColorStop(0.75, "rgba(8,8,34,0.4)"); ve.addColorStop(1, "rgba(8,8,34,0)"); g.fillStyle = ve; g.fillRect(0, 0, 1080, 620);
  // cuánto más: sobre el barrio más caliente, que es el del centro
  const u = su(tr(t, Tdos - 0.1, f.t("grados") + 0.1)), o = p(-3, 3.2, -7);
  if (u > 0 && o) k.pastilla(g, Math.max(300, Math.min(780, o.x)), o.y - 150, "+" + (u < 0.999 ? k.fmt(2 * u, 1) : "2"), "°C", "255,170,80", tr(u, 0, 0.3), 150);
  sombraSubtitulos(g, t);
}

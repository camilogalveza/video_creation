// «Los ladrillos salen de la proteína que comes, y con ellos engordan los hilos que ya tienes.» (25,34-30,62)
// Un plato con huevos y frijoles: el tenedor pincha un huevo entero, lo levanta y en «proteína» se deshace en ladrillos turquesa, que
// caen. Corte en «y con ellos»: llueven sobre los hilos, encajan, y los hilos engordan uno tras otro hasta quedar apretados.
import * as k from "#kit";
import { v } from "#voz";
import { bocado, plato, tenedorGrande } from "#piezas/comida.js";
import { golpe, lim, llega } from "../mundo.js";
import { bicho, cables, ladrillo, palita, sello } from "../obra.js";

const { mez, suave, tramo } = k, { sin, cos, exp, floor, max, min } = Math, E = v.frase(7), FIN = v.frase(8).inicio - 0.02;
const Tla = E.t("ladrillos"), Tpro = E.t("proteína"), Ty = E.t("con") - 0.18, Ten = E.t("engordan"), Tya = E.t("ya");
export const desde = () => E.inicio - 0.02;
// los momentos (los usa sonidos.js)
export const pincha = Tla + 0.26, revienta = Tpro, cae = Tpro + 0.5, corte = Ty, engorda = [0, 1, 2, 3, 4, 5].map((i) => Ten + [0.5, 0.34, 0.2, 0.08, 0, 0.14][i] * 2.1), listo = Tya;

let MESA;
export function mesa() {
  if (MESA) return MESA; const c = k.lienzo(1080, 1920), g = c.getContext("2d"), rz = k.azar(3); let d = g.createLinearGradient(0, 0, 0, 1000); d.addColorStop(0, "#0A1210"); d.addColorStop(0.55, "#1D2B24"); d.addColorStop(1, "#3A3420"); g.fillStyle = d; g.fillRect(0, 0, 1080, 1920);
  // la cocina, desenfocada: la ventana de la mañana y sus reflejos
  for (const [x, y, w, h, q] of [[90, 470, 300, 430, "255,214,140"], [420, 470, 300, 430, "255,226,168"]]) for (const m of [70, 46, 26, 8]) { g.fillStyle = `rgba(${q},0.1)`; k.redondo(g, x - m, y - m, w + 2 * m, h + 2 * m, m + 10); g.fill(); } for (let i = 0; i < 16; i++) { const x = rz() * 1080, y = 420 + rz() * 480, r = 20 + 50 * rz(), a = 0.05 + 0.1 * rz(); d = g.createRadialGradient(x, y, r * 0.2, x, y, r); const q = i % 3 ? "255,196,110" : "190,255,80"; d.addColorStop(0, `rgba(${q},${a})`); d.addColorStop(0.9, `rgba(${q},${a * 1.5})`); d.addColorStop(1, `rgba(${q},0)`); g.fillStyle = d; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); }
  // la mesa, de madera oscura, hacia el fondo
  g.save(); g.beginPath(); g.rect(0, 930, 1080, 990); g.clip(); d = g.createLinearGradient(0, 930, 0, 1920); d.addColorStop(0, "#8A5B34"); d.addColorStop(0.3, "#6B4023"); d.addColorStop(1, "#2A150A"); g.fillStyle = d; g.fillRect(0, 930, 1080, 990); for (let i = -7; i <= 8; i++) { const a = 540 + i * 92, b = 540 + i * 330, a2 = 540 + (i + 1) * 92, b2 = 540 + (i + 1) * 330; g.fillStyle = `rgba(${i % 2 ? "255,200,140" : "20,8,2"},${0.04 + 0.05 * rz()})`; g.beginPath(); g.moveTo(a, 930); g.lineTo(a2, 930); g.lineTo(b2, 1920); g.lineTo(b, 1920); g.fill(); g.strokeStyle = "rgba(18,7,2,0.75)"; g.lineWidth = 5; g.beginPath(); g.moveTo(a, 930); g.lineTo(b, 1920); g.stroke(); g.strokeStyle = "rgba(255,206,150,0.16)"; g.lineWidth = 2; g.beginPath(); g.moveTo(a + 4, 930); g.lineTo(b + 6, 1920); g.stroke(); for (let n = 0; n < 9; n++) { const q = rz(), p = rz() * 0.5, f = p + 0.2 + 0.4 * rz(); g.strokeStyle = `rgba(30,12,4,${0.1 + 0.16 * rz()})`; g.lineWidth = 1 + 3 * rz(); g.beginPath(); g.moveTo(mez(mez(a, a2, q), mez(b, b2, q), p), 930 + 990 * p); g.lineTo(mez(mez(a, a2, q), mez(b, b2, q), f), 930 + 990 * f); g.stroke(); } }
  d = g.createRadialGradient(320, 1060, 40, 420, 1180, 900); d.addColorStop(0, "rgba(255,220,160,0.34)"); d.addColorStop(0.5, "rgba(255,200,130,0.06)"); d.addColorStop(1, "rgba(10,4,0,0.5)"); g.fillStyle = d; g.fillRect(0, 930, 1080, 990); g.restore(); for (const w of [44, 22, 8]) { g.strokeStyle = "rgba(60,38,20,0.25)"; g.lineWidth = w; g.beginPath(); g.moveTo(0, 930); g.lineTo(1080, 930); g.stroke(); }
  return (MESA = k.fijar(c));
}
const LAD = (() => { const r = k.azar(14); return Array.from({ length: 46 }, (_, i) => { const a = (i / 46) * 6.2832 + r() * 0.5, p = 260 + 980 * r(); return { vx: cos(a) * p, vy: sin(a) * p * 0.8 - 560, e: 0.9 + 1.5 * r() ** 2, g: (r() - 0.5) * 12, a: r() * 6, x: cos(a) * 120 * r(), y: sin(a) * 60 * r() }; }).sort((a, b) => a.e - b.e); })();
function comida(g, t) {
  const u = tramo(t, desde(), Ty), baja = suave(tramo(t, cae + 0.1, Ty)) ** 1.5, z = 1 + 0.09 * suave(tramo(t, desde(), Tpro)) + 0.05 * exp(-max(0, t - Tpro) * 3) * (t > Tpro ? 1 : 0), sac = t > Tpro ? exp(-(t - Tpro) * 7) * 13 : 0;
  g.save(); g.translate(540 + sac * sin(t * 90), 1060 - 1180 * baja + sac * sin(t * 77)); g.scale(z, z); g.translate(-540, -1060); g.drawImage(mesa(), 0, 0); if (baja > 0) { g.fillStyle = "#2A150A"; g.fillRect(0, 1918, 1080, 1700); }
  const PX = 540, PY = 1330, PE = 1.1, hx = PX - 148 * PE, hy = PY + 62 * PE, alza = suave(tramo(t, pincha + 0.05, Tpro - 0.06)), X = mez(hx, 470, alza), Y = mez(hy, 812, alza) + 8 * sin(t * 9) * alza, ang = -0.16 * alza + 0.1 * golpe(t, pincha + 0.1, 3, 4);
  plato(g, { x: PX, y: PY + 5 * golpe(t, pincha, 6, 8), e: PE, falta: t > pincha + 0.06 ? 1 : 0 });
  // el vapor
  g.save(); g.globalCompositeOperation = "screen"; for (let i = 0; i < 3; i++) { const q = (t * 0.45 + i / 3) % 1, x = 620 + i * 90 + 30 * sin(t * 2 + i * 2); g.globalAlpha = 0.13 * sin(q * Math.PI); k.brillo(g, x + 40 * sin(q * 5 + i), 1260 - 420 * q, 90 + 120 * q, "255,244,224", 1); } g.restore();
  const entra = suave(tramo(t, desde(), pincha)), fx = t < pincha ? mez(900, X + 34, entra) : X + 34, fy = t < pincha ? mez(360, Y - 16, entra) : Y - 16;
  if (t > pincha + 0.06 && t < Tpro) { g.save(); g.globalAlpha = 0.34 * (1 - alza); g.fillStyle = "#1A0C04"; g.beginPath(); g.ellipse(X + 20, hy + 20, 150, 60, 0, 0, 6.2832); g.fill(); g.restore(); bocado(g, X, Y, PE * (1 + 0.12 * alza), ang); }
  tenedorGrande(g, { x: fx, y: fy - 40 * golpe(t, Tpro, 2, 4), ang: -0.72 + 0.06 * sin(t * 3), e: 1.06 });
  // en «proteína» se deshace en ladrillos
  if (t >= Tpro) { const q = t - Tpro, f = exp(-q * 9); k.brillo(g, 470, 812, 620 * (0.4 + q * 4), "120,255,232", 0.95 * f); k.brillo(g, 470, 812, 260, "255,255,240", f); for (const l of LAD) { const w = q * (1 - 0.2 * min(1, q)); ladrillo(g, 470 + l.x + l.vx * w, 812 + l.y + l.vy * w + 1500 * q * q, l.e * suave(tramo(q, -0.03, 0.1)), l.a + l.g * q); } }
  g.restore();
}
// los hilos, flacos y luego gordos
const H0 = [[612, 47, 0.72, 22], [770, 54, 0.56, -16], [946, 64, 0.4, 18], [1152, 78, 0.26, -14], [1404, 96, 0.14, 14], [1712, 122, 0.04, -10]].map(([y, r, l, c]) => [y, r * 0.78, l, c]), gordo = (i, t) => (x) => 1 + 1.02 * (() => { const q = (t - engorda[i]) * 1700 - (i % 2 ? 1080 - x : x) * 0.9, w = lim((q + 260) / 380); return q < -260 ? 0 : suave(w) + 0.16 * Math.sin(min(1, max(0, q) / 700) * Math.PI) * (q > 120 ? 1 : suave(w)); })();
const PUESTOS = (() => { const r = k.azar(40), P = []; H0.forEach(([, rr], f) => { const e = rr / 50, n = Math.ceil(1180 / (118 * e)); for (let i = 0; i < n; i++) P.push({ f, x: 30 + (i + 0.5) * 118 * e, e, t: Ty + 0.1 + 0.52 * r(), de: r() }); }); return P; })();
function hilos(g, t) {
  const z = 1.08 - 0.06 * suave(tramo(t, Ty, FIN)), pum = engorda.reduce((a, q) => a + golpe(t, q + 0.16, 5, 9), 0), pulso = (i) => 0.55 * sin(Math.PI * tramo(t, listo + i * 0.05, listo + 0.5 + i * 0.05));
  g.save(); g.translate(540, 1060 + 7 * pum); g.scale(z, z); g.translate(-540, -1060);
  const S = cables(g, { t, hilos: H0.map(([y, r, lejos, cae], i) => ({ y, r, lejos, cae, ph: i * 0.37, bulto: gordo(i, t), luz: lim(pulso(i)) })) });
  const gente = (f, xs, al, osc) => xs.forEach((x, i) => { const s = S[f], gol = floor(((t * 3.2 + i * 0.4 + f * 0.3) % 1) * 6) / 6, ya = t > engorda[f] + 0.1 && t < engorda[f] + 0.75, o = sello("obrero", ya ? { cara: "sorpresa", manoI: [-134, -240], manoD: [134, -240], codoI: 1, codoD: -1, semilla: i % 2, apaga: osc } : { cara: "contento", manoD: [mez(138, 124, sin(gol * 3.1416)), mez(-236, -60, sin(gol * 3.1416))], codoD: -1, punoD: 1, enManoD: palita, inclina: 0.15 * sin(gol * 3.1416), semilla: i % 2, apaga: osc }, al); g.drawImage(o.c, x - o.ox, s.suelo(x) + 5 - o.oy - (ya ? 26 * al / 200 * Math.abs(sin((t - engorda[f]) * 12)) : 0), o.w, o.h); });
  // cada ladrillo cae, encaja sobre su hilo y el hilo se lo queda
  const puestos = (f) => PUESTOS.forEach((p) => { if (p.f !== f || t < p.t - 0.3) return; const s = S[f], q = tramo(t, p.t - 0.3, p.t), b = gordo(f, t)(p.x) - 1, h = lim(b / 0.66); if (h >= 1) return; const y = s.suelo(p.x) - 19 * p.e + 44 * p.e * suave(h); g.save(); g.globalAlpha = 1 - suave(tramo(h, 0.3, 1)); ladrillo(g, p.x, y - (1 - q) * 900 - 10 * golpe(t, p.t, 5, 10), p.e * 1.24 * (1 + 0.2 * (1 - q)), (1 - q) * 3 * (p.de - 0.5)); g.restore(); if (h > 0.05 && h < 1) k.brillo(g, p.x, y, 90 * p.e, "90,255,226", 0.5 * sin(h * Math.PI)); });
  puestos(0); puestos(1); gente(0, [210, 520, 860], 96, 0.42); gente(1, [120, 690, 980], 120, 0.3); puestos(2); gente(2, [400, 800], 152, 0.16); puestos(3); puestos(4);
  const s = S[4], X = 330, dale = t > Ty + 0.34 && t < engorda[4] ? Math.abs(sin((t - Ty) * 11)) : 0, ya = t > engorda[4] + 0.05, fin = t > listo - 0.1, pal = fin ? Math.abs(sin((t - listo) * 12)) * exp(-(t - listo) * 1.6) : 0;
  bicho(g, "obrero", { x: X, y: s.suelo(X) + 8, e: 1.42, t, cara: fin ? "orgullo" : ya ? ["sorpresa", "contento", tramo(t, engorda[4] + 0.35, engorda[4] + 0.6)] : "contento", mira: fin ? [0, 0] : ya ? [0.4, 0.9] : [0.7, 0.3], sube: ya && !fin ? 40 * Math.abs(sin((t - engorda[4]) * 9)) * exp(-(t - engorda[4]) * 3) : 0, aplasta: ya ? 0.12 * golpe(t, engorda[4] + 0.05, 4, 5) : 0, manoI: ya ? [-128, -60 - 190 * (fin ? 0 : exp(-(t - engorda[4]) * 1.5))] : [-118, -96], codoI: ya && !fin ? 1 : undefined, manoD: fin ? [126, mez(-96, -14, pal)] : ya ? [146, -250] : [mez(150, 176, dale), mez(-236, -70, dale)], codoD: -1, punoD: fin ? 0 : 1, enManoD: fin ? undefined : palita });
  bicho(g, "obrero", { x: 812, y: S[4].suelo(812) + 8, e: 1.06, t, semilla: 4, voltea: true, cara: ya ? "contento" : "normal", mira: [-0.5, 0.2], manoD: ya ? [138, -250 + 14 * sin(t * 16)] : [130, -120 - 90 * Math.abs(sin(t * 10))], codoD: -1, punoD: 1, enManoD: palita, manoI: ya ? [-138, -250 - 14 * sin(t * 16)] : undefined, codoI: ya ? 1 : undefined, sube: ya ? 30 * Math.abs(sin((t - engorda[4]) * 8 + 1)) : 0 });
  puestos(5); g.restore();
}
export function dibuja(g, t) {
  if (t < Ty) comida(g, t); else hilos(g, t);
  const d = g.createLinearGradient(0, 0, 0, 600), q = t < Ty ? 0.5 : 0.85; d.addColorStop(0, `rgba(10,6,8,${q})`); d.addColorStop(0.7, `rgba(10,6,8,${q * 0.7})`); d.addColorStop(1, "rgba(10,6,8,0)"); g.fillStyle = d; g.fillRect(0, 0, 1080, 600);
}

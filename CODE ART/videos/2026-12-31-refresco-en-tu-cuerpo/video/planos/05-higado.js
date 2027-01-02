// «Y el hígado se lleva su tajada: con 2 latas diarias, fabrica grasa al doble de velocidad.» (19,62-25,2)
// El hígado, cobrizo y glotón, corta un pastel de azúcar y se lleva su tajada. Luego, su fábrica: cada hoja del calendario son dos latas
// (caen a los lados), y él, a puñetazos, convierte los terrones de la banda en gotas doradas. El letrero pasa de ×1 a ×2: el doble de
// golpes, el doble de gotas… y él se va dorando.
import { Path2D } from "@napi-rs/canvas";
import * as k from "#kit";
import { v } from "#voz";
import { paletaServir, pastel, tajada } from "#piezas/azucar.js";
import { latita, LATITA_ALTO as LH } from "#piezas/casa.js";
import { banda, brazoHigado as brazo, fabricaFondo, gota, higado } from "#piezas/higado.js";
import { hojaCalendario } from "#piezas/mesero.js";
import { volumen } from "#piezas/pintura.js";
import { destello, golpe, grano, late, llega, velo } from "../mundo.js";

const { mez, suave, tramo } = k, { PI, abs, ceil, cos, exp, floor, max, min, sin } = Math, TAU = PI * 2, F = v.frase(6), T0 = F.inicio - 0.02, Thi = F.t("hígado"), Tsu = F.t("su"), Tta = F.t("tajada"), Tcon = F.t("con"), T2 = F.t("2"), Tla = F.t("latas"), Tdi = F.t("diarias"), Tfa = F.t("fabrica"), Tgr = F.t("grasa"), Tdo = F.t("doble"), FIN = v.frase(7).inicio - 0.02;
export const desde = () => T0;
export const corta = Tta + 0.02, alza = Tta + 0.16, muerde = Tta + 0.56, fabrica = Tcon - 0.02, caen = [[T2 + 0.02, -1], [Tla + 0.02, 1], [Tdi + 0.02, -1], [Tdi + 0.09, 1], [Tdi + 0.3, -1], [Tdi + 0.36, 1], [Tdi + 0.56, -1], [Tdi + 0.62, 1]], dias = [T2 + 0.02, Tdi + 0.02, Tdi + 0.3, Tdi + 0.56], dobla = Tdo + 0.02;

const BY = 1352; // la cara de arriba de la banda


function planoA(g, t) {
  const z = k.claves([[T0, 1.22], [corta, 1.3], [alza + 0.3, 1.2], [fabrica, 1.24]])(t), cy = k.claves([[T0, 1120], [corta, 1160], [alza + 0.3, 1080], [fabrica, 1076]])(t), sac = 12 * golpe(t, corta, 8, 8); g.save(); g.translate(540, 1080 + sac); g.scale(z, z); g.translate(-540, -cy); g.save(); g.translate(0, 0); fabricaFondo(g, t, 0); g.restore();
  const HX = 452, HY = 1062, e = 1.16, al = suave(tramo(t, alza, alza + 0.3)), mu = late(t, muerde, 5), co = t < corta ? suave(tramo(t, Tsu - 0.04, corta)) : 1, ab = t > corta ? 1 : 0; higado(g, { x: HX, y: HY + 5 * sin(t * 5), e, t, cara: t < corta - 0.1 ? "contento" : t < corta + 0.1 ? "esfuerzo" : t < muerde - 0.1 ? "contento" : t < muerde + 0.05 ? "grito" : "orgullo", mira: t < alza ? [0.5, 0.9] : [0.95, mez(0.5, -0.05, al)], ap: 0.03 * mu + 0.02 * sin(t * 6), ang: 0.03 * al }); banda(g, 30); pastel(g, 590, BY + 4, 0.84, ab);
  // migas del corte
  if (t > corta) { const r = k.azar(21); for (let i = 0; i < 22; i++) { const u = (t - corta) / (0.45 + 0.3 * r()), a = -PI / 2 + (r() * 2 - 1) * 1.2, d = 60 + 260 * r(); if (u < 1) grano(g, 650 + cos(a) * d * u, BY - 110 + sin(a) * d * u + 300 * u * u, 9 + 10 * r(), u * 8 + i, 1 - u * u); } }
  const izq = [mez(268, 232, al), mez(1250, 1290, al) + 4 * sin(t * 7)]; brazo(g, [HX - 300, HY + 66], izq, -1, { puno: 0, L: 300 }); // la tajada, sobre la pala: corta, sube y se la lleva a la boca
  const q = suave(tramo(t, muerde - 0.2, muerde)), M = al > 0 ? [mez(mez(838, 872, al), 770, q), mez(mez(1216, 968, al), 1196, q) + 6 * sin(t * 6)] : [mez(884, 838, co), mez(930, 1216, co ** 2)], an = al > 0 ? mez(PI + 0.16, PI + 0.04, al) : mez(PI + 0.9, PI + 0.16, co ** 2);
  brazo(g, [HX + 306, HY - 4], M, 1, { puno: 1, L: 330, cosa: (g) => { g.rotate(an); paletaServir(g); if (ab) { g.save(); g.translate(206, 0); g.rotate(-an); g.scale(0.8, 0.8); tajada(g, t > muerde); g.restore(); } } });
  if (t > muerde) { const r = k.azar(9); for (let i = 0; i < 16; i++) { const u = (t - muerde) / (0.4 + 0.3 * r()), a = r() * TAU, d = 50 + 190 * r(); if (u < 1) grano(g, 440 + cos(a) * d * u, 1150 + sin(a) * d * u * 0.8 + 260 * u * u, 8 + 9 * r(), u * 9 + i, 1 - u); } } destello(g, 690, 1000, 90 * late(t, corta, 4), 0.9); g.restore();
}

// ---------------------------------------------------------------- la banda a toda máquina
const D = 196, XA = 312, V1 = 627, V2 = 1306, N = 240, TAB = (() => { const L = []; let s = -400; for (let i = 0; i <= N * (FIN - fabrica + 0.3); i++) { const t = fabrica + i / N; L.push(s); s += mez(V1, V2, suave(tramo(t, dobla - 0.06, dobla + 0.08))) / N; } return L; })(), s_ = (t) => { const f = max(0, (t - fabrica) * N), i = min(TAB.length - 2, floor(f)); return mez(TAB[i], TAB[i + 1], f - i); }, h_ = (t) => (s_(t) - XA) / D;
export const golpes = (() => { const L = []; let m = ceil(h_(fabrica)); for (let t = fabrica; t < FIN; t += 1 / 480) if (h_(t) >= m) { if (m >= 0 && m !== 1) L.push([t, m]); m++; } return L; })(); // [cuándo, número]: par, el puño izquierdo; impar, el derecho
const dosLatas = (g) => { latita(g, -42, 96, 0.78, -0.06); latita(g, 42, 96, 0.78, 0.06); }, ORO = ["#FFF0B0", "#FFC02E", "#A85A08"];
function letrero(g, t) { const y = 650, e = llega(t, Tfa + 0.02, 8, 7), b = suave(tramo(t, dobla - 0.05, dobla + 0.06)), q = 1 + 0.34 * late(t, dobla, 5); if (e <= 0) return; g.save(); g.translate(500, mez(300, y, min(1.04, e))); g.rotate(0.05 * golpe(t, dobla, 5, 4)); g.scale(q, q); g.strokeStyle = "#2A1008"; g.lineWidth = 9; for (const s of [-70, 70]) { g.beginPath(); g.moveTo(s, -70); g.lineTo(s * 0.9, -420); g.stroke(); } const c = Math.cos(b * PI), p = new Path2D(); p.roundRect(-138, -84, 276, 168, 30); volumen(g, p, b > 0.5 ? ORO : ["#6A5A4C", "#3A2A22", "#140A06"], { caja: [-138, -84, 138, 84], hondo: 24, brillo: 0.5 }); g.strokeStyle = b > 0.5 ? "#FFF6CC" : "#B08A5A"; g.lineWidth = 7; k.redondo(g, -126, -72, 252, 144, 22); g.stroke(); g.scale(1, max(0.06, abs(c))); g.fillStyle = b > 0.5 ? "#4A1E04" : "#FFE2B0"; g.font = "800 122px Figtree"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(b > 0.5 ? "×2" : "×1", 0, 8); g.restore(); if (b > 0) k.brillo(g, 500, y, 420, "255,200,80", 0.9 * late(t, dobla, 3) + 0.25); }
const MONTON = (() => { const r = k.azar(77), L = []; for (let f = 0; f < 6; f++) for (let i = 0; i < 9 - (f % 2); i++) L.push([40 + 128 * i + (f % 2) * 64 + 26 * (r() - 0.5), 1900 - f * 62 + 16 * (r() - 0.5) + 30 * abs(i - 4) * 0.12 * f, 66 + 14 * r()]); const O = []; let a = 0; for (let f = 0; f < 6; f++) { const n = 9 - (f % 2), fila = L.slice(a, a + n).map((p, i) => [p, (i * 5) % n]); fila.sort((p, q) => p[1] - q[1]); O.push(...fila.map((p) => p[0])); a += n; } return O; })();
const GOTAS = golpes.flatMap(([T, m], i) => [0, 1, 2].map((j) => ({ T: T + 0.012 * j, x: m % 2 ? XA + 2 * D : XA, i: i * 3 + j })));
function planoB(g, t) {
  const s = s_(t), h = h_(t), oro = k.claves([[Tfa, 0], [dobla, 0.3], [dobla + 0.7, 0.8], [FIN, 0.96]])(t), dob = suave(tramo(t, dobla - 0.05, dobla + 0.1)), sac = golpes.reduce((a, [T]) => a + (t > T && t < T + 0.4 ? mez(7, 10, dob) * golpe(t, T, 9, 12) : 0), 0) + caen.reduce((a, [T]) => a + 6 * golpe(t, T, 9, 11), 0), z = k.claves([[fabrica, 1.0], [Tdi, 1.0], [dobla - 0.05, 1.04], [dobla + 0.1, 1.1], [FIN, 1.13]])(t);
  g.save(); g.translate(540, 1080 + sac); g.scale(z, z); g.translate(-540, -1080 + 20); fabricaFondo(g, t, oro);
  // las dos latas de cada día, a los lados
  for (const l of [-1, 1]) { let n = 0; for (const [T, q] of caen) if (q === l) { const u = tramo(t, T - 0.17, T), y = BY - 24 - LH * n; n++; if (u <= 0) continue; const te = caen.reduce((a, [TT, qq]) => (qq === l && TT >= T ? a + golpe(t, TT, 9, 10) : a), 0); latita(g, 540 + l * 436 + 5 * te * (n % 2 ? 1 : -1), mez(y - 1000, y, u * u), 1, 0.02 * (n % 2 ? 1 : -1) * te, u >= 1 ? 0.07 * late(t, T, 12) : -0.05); if (u >= 1) { const w = late(t, T, 7); k.brillo(g, 540 + l * 436, y, 120, "255,230,200", 0.5 * w); } } }
  // el calendario: cada hoja, dos latas
  const ce = llega(t, fabrica + 0.02, 8, 8), fuera = suave(tramo(t, Tfa - 0.06, Tfa + 0.1)); if (fuera < 1) { g.save(); g.globalAlpha *= 1 - fuera; g.translate(0, -200 * fuera); const X = 500, Y = 672; for (let i = min(dias.length, 4); i >= 0; i--) { if (i < dias.length && t > dias[i]) continue; hojaCalendario(g, X + 3 * i, Y + 4 * i, 0.98 * min(1.04, ce), 0.012 * i, 1, dosLatas); } g.restore(); } for (const [i, T] of dias.entries()) { const u = (t - T) / 0.62; if (u > 0 && u < 1) hojaCalendario(g, 500 + (i % 2 ? 1 : -1) * 420 * u, 672 - 360 * sin(u * 2.2) + 520 * u * u, 0.98 * (1 + 0.2 * u), (i % 2 ? 1 : -1) * 2.6 * u, cos(u * 7), dosLatas); } letrero(g, t);
  // él
  const HX = 520, HY = 1122, e = 1.1, pega = golpes.reduce((a, [T]) => max(a, late(t, T, 14)), 0), espera = 1 - suave(tramo(t, golpes[0][0] - 0.34, golpes[0][0] - 0.16)), ult = caen.reduce((a, [T, l]) => (t > T - 0.1 ? [T, l] : a), [0, 0]);
  const car = t < caen[0][0] ? "contento" : espera > 0.5 ? "sorpresa" : t < dobla - 0.03 ? "esfuerzo" : t < dobla + 0.24 ? "sorpresa" : t < FIN - 0.5 ? ["esfuerzo", "grito", 0.5 + 0.5 * sin(t * 21)] : "ay", mi = espera > 0.5 ? [0.9 * ult[1], -0.5] : t > dobla - 0.03 && t < dobla + 0.24 ? [0, -0.9] : [0.55 * sin(h * PI / 2 + PI / 4), 0.8]; higado(g, { x: HX, y: HY, e, t, oro, man: suave(tramo(t, Tgr, FIN - 0.1)), cara: car, mira: mi, ap: 0.035 * pega + 0.01 * sin(t * 8), ang: 0.03 * sin(h * PI / 2 + PI / 4) * (1 - espera) });
  // sudor
  if (t > dobla) { const r = k.azar(15); for (let i = 0; i < 9; i++) { const w = (t * (1.5 + r()) + r()) % 1, l = i % 2 ? 1 : -1; g.fillStyle = `rgba(190,232,255,${0.9 * (1 - w)})`; const x = HX - 40 + l * (210 + 210 * w), y = 850 - 130 * sin(w * 2.6) + 160 * w * w + 40 * r(); g.save(); g.translate(x, y); g.rotate(l * (0.7 + w)); g.beginPath(); g.moveTo(0, -20); g.quadraticCurveTo(13, 4, 0, 12); g.quadraticCurveTo(-13, 4, 0, -20); g.fill(); g.restore(); } }
  banda(g, s); // los terrones que llegan
  for (let n = floor((s + 140) / D); n >= -1; n--) { const x = s - n * D; if (x > 1240) break; const X = n % 2 ? XA + 2 * D : XA; if (x > X) continue; grano(g, x, BY - 44, 55, 0.05 * sin(n * 3)); }
  // los puños
  const pu = (par) => { const q = (h - par) / 2, f = q - floor(q), al = f < 0.66 ? suave(f / 0.66) : 1 - ((f - 0.66) / 0.34) ** 2.2, X = par ? XA + 2 * D : XA; const ab = [X + (par ? 1 : -1) * 92 * al, BY - 78 - mez(290, 250, dob) * al], ll = [HX + (par ? 196 : -282), 896 + 7 * sin(t * 20 + par)]; return [mez(ab[0], ll[0], espera), mez(ab[1], ll[1], espera)]; };
  for (const [par, l] of [[0, -1], [1, 1]]) brazo(g, [HX + (l < 0 ? -286 : 292), HY + (l < 0 ? 62 : -6)], pu(par), l, { puno: espera > 0.5 ? 0 : 1, oro, L: 330, r: 52 });
  for (const [T, m] of golpes) { const u = (t - T) / 0.26; if (u < 0 || u > 1) continue; const x = m % 2 ? XA + 2 * D : XA; k.brillo(g, x, BY - 50, 190, "255,214,110", 0.85 * (1 - u) ** 2); g.save(); g.globalCompositeOperation = "screen"; g.strokeStyle = `rgba(255,226,140,${1 - u})`; g.lineCap = "round"; for (let j = 0; j < 9; j++) { const a = PI + (j / 8) * PI, r0 = 60 + 90 * u, r1 = r0 + 60 * (1 - u); g.lineWidth = 9 * (1 - u) + 1; g.beginPath(); g.moveTo(x + cos(a) * r0, BY - 30 + sin(a) * r0 * 0.8); g.lineTo(x + cos(a) * r1, BY - 30 + sin(a) * r1 * 0.8); g.stroke(); } g.restore(); }
  g.restore();
  // las gotas doradas saltan hacia nosotros y se amontonan
  const cae = []; for (const G of GOTAS) { const P = MONTON[G.i]; if (!P) continue; const u = (t - G.T) / 0.56; if (u < 0) continue; if (u >= 1) { gota(g, P[0], P[1], P[2], { ap: 0.28 * golpe(t, G.T + 0.56, 6, 8), ang: 0.3 * sin(G.i) }); continue; } cae.push([G, P, u]); } for (const [G, P, u] of cae) gota(g, mez(G.x, P[0], u), mez(1330, P[1], u) - 560 * u * (1 - u) * (1 + 0.3 * sin(G.i * 5)), mez(30, P[2], u), { ap: -0.16 * sin(u * PI), ang: 2 * sin(G.i) * (1 - u) });
}
export function dibuja(g, t) { if (t < fabrica) planoA(g, t); else planoB(g, t); velo(g, "24,7,4", 0.92); }

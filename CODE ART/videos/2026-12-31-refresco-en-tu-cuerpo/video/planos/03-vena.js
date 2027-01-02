// «En media hora, tu sangre está en su punto más dulce.» (12,46-15,78)
// La vena es una montaña rusa: los glóbulos rojos son los flotadores y los terrones van montados. Suben, pasan el letrero de los 10 y el de
// los 20 minutos, cada vez más despacio, hasta la cima: «30 min». Todo brilla. Y por delante, la bajada.
import * as k from "#kit";
import { v } from "#voz";
import { globulo } from "#piezas/celulas.js";
import { fondoDentro } from "#piezas/pintura.js";
import { camino, destello, golpe, grano, late, lim, llega, terron, velo } from "../mundo.js";

const { mez, suave, tramo } = k, { PI, abs, atan2, cos, exp, floor, max, min, sin } = Math, TAU = PI * 2, F = v.frase(4), T0 = F.inicio - 0.02, Tho = F.t("hora"), Tsa = F.t("sangre"), Tpu = F.t("punto"), Tma = F.t("más"), Tdu = F.t("dulce"), FIN = v.frase(5).inicio - 0.02;
export const desde = () => T0;
export const diez = T0 + 0.5, veinte = Tsa + 0.06, cima = Tdu + 0.02, cae = Tdu + 0.52;
const V = camino([[-1500, 1520], [-900, 1510], [-300, 1500], [100, 1470], [500, 1320], [900, 1010], [1300, 640], [1700, 270], [2010, 30], [2230, -70], [2420, -80], [2590, 0], [2730, 250], [2820, 640], [2900, 1100], [2990, 1600], [3060, 2100]]);
const sEn = (X) => { let a = 0, b = V.largo; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (V.en(m)[0] < X) a = m; else b = m; } return a; }, SC = sEn(2330), S10 = sEn(520), S20 = sEn(1230);
const s_ = k.claves([[T0 - 0.2, S10 - 1050], [T0, S10 - 820], [diez, S10 - 40], [veinte, S20 - 30], [Tma, SC - 330], [cima, SC - 20], [cae, SC + 90], [FIN + 0.02, SC + 820]]);
export const clacs = (() => { const L = []; let s0 = s_(T0); for (let t = T0 + 0.05; t < cima; t += 0.01) if (s_(t) - s0 > 150) { s0 = s_(t); L.push(t); } return L; })();

const raya = (g, a, b, d, paso = 26) => { g.beginPath(); for (let s = a; s <= b; s += paso) { const [x, y] = V.salida(s, d); s === a ? g.moveTo(x, y) : g.lineTo(x, y); } };
function letrero(g, s, txt, al, sube = 1, grande = 0) {
  const [x, y] = V.en(s), h = grande ? 470 : 380, w = grande ? 300 : 150, H = grande ? 150 : 104; g.save(); g.globalAlpha *= al; g.translate(x, y + 20); g.scale(1, sube);
  for (const q of grande ? [-1, 1] : [0]) { g.fillStyle = "#2A0A10"; g.fillRect(q * (w - 20) - 13, -h, 26, h + 40); g.fillStyle = "#8C2A34"; g.fillRect(q * (w - 20) - 11, -h, 9, h + 40); }
  g.fillStyle = "rgba(20,2,6,0.5)"; k.redondo(g, -w + 8, -h - H + 20, 2 * w, H, 26); g.fill(); const d = g.createLinearGradient(0, -h - H, 0, -h + 12); d.addColorStop(0, "#1F3A22"); d.addColorStop(1, "#0C1A10"); g.fillStyle = d; k.redondo(g, -w, -h - H + 10, 2 * w, H, 26); g.fill(); g.strokeStyle = "#C8FF3E"; g.lineWidth = 7; g.stroke();
  g.fillStyle = "#F4FFD6"; g.font = `800 ${grande ? 104 : 66}px Figtree`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 0, -h - H / 2 + 14); g.restore();
}
export function dibuja(g, t) {
  const S = s_(t), [hx, hy, hdx, hdy] = V.en(S - 150), arr = tramo(S, S10 - 800, SC), du = suave(tramo(t, cima - 0.12, cima + 0.14)), ba = suave(tramo(t, cae, FIN)), sac = 15 * golpe(t, cima, 6, 6) + 5 * ba * sin(t * 71);
  const z = k.claves([[T0, 1.05], [diez, 0.98], [Tpu, 0.95], [cima, 1.0], [cae, 1.1], [FIN, 1.28]])(t), cx = hx + mez(90, 40, arr) + 60 * ba, cy = hy - 90 + 120 * ba;
  fondoDentro(g, t, { color: "sangre", foco: [620, 1000], fuerza: 0.9 }); k.brillo(g, 620, 1000, 900, "255,190,214", 0.1 + 0.28 * arr * arr + 0.3 * late(t, cima, 2.2));
  // venas lejanas, también con sus lomas
  g.save(); g.lineCap = "round"; for (const [i, [f, y0, w, c, a]] of [[0.16, 760, 60, "120,14,34", 0.55], [0.3, 1150, 92, "150,20,42", 0.6], [0.46, 1600, 120, "110,10,28", 0.7]].entries()) { g.strokeStyle = `rgba(${c},${a})`; g.lineWidth = w; const P = (q) => { g.beginPath(); for (let x = -80; x <= 1180; x += 40) { const X = x + cx * f, y = y0 - (cy - 900) * f * 0.45 + 150 * sin(X / 260 + i * 2) + 60 * sin(X / 97 + i) + q; x < 0 && x === -80 ? g.moveTo(x, y) : g.lineTo(x, y); } }; P(0); g.stroke(); g.strokeStyle = `rgba(255,150,150,${a * 0.22})`; g.lineWidth = w * 0.14; P(-w * 0.28); g.stroke(); } g.restore();
  g.save(); g.translate(540, 1060 + sac); g.scale(z, z); g.translate(-cx, -cy); const a = max(20, S - 1350), b = min(V.largo - 20, S + 1250);
  // los andamios
  g.lineCap = "round"; for (let s = Math.ceil(a / 210) * 210; s < b; s += 210) { const [x, y] = V.salida(s, 90), [x2, y2] = V.salida(s + 210, 90); if (V.en(s)[3] > 0.75) continue; const Y = cy + 1150; for (const [w, c, o] of [[30, "#3A0812", 0], [13, "#8C2030", -6]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x + o, y); g.lineTo(x + o, Y); g.stroke(); } g.lineWidth = 11; g.strokeStyle = "rgba(110,22,38,0.85)"; for (let j = 0; j < 7; j++) { const Ya = max(y, y2) + 60 + j * 260; if (Ya > Y) break; g.beginPath(); g.moveTo(x, Ya); g.lineTo(x2, Ya + 230); g.moveTo(x2, Ya); g.lineTo(x, Ya + 230); g.stroke(); } }
  letrero(g, S10, "10 min", 1, 1); letrero(g, S20, "20 min", 1, 1); letrero(g, SC - 10, "30 min", 1, 1 + 0.05 * golpe(t, cima, 5, 6), 1);
  if (t > cima - 0.3) { const q = llega(t, cima - 0.1, 7, 6), [x, y] = V.en(SC - 10); for (let i = 0; i < 13; i++) { const X = x - 290 + 48.5 * i, on = (i + floor(t * 9)) % 2; k.brillo(g, X, y - 612, 46, on ? "255,250,190" : "200,255,62", 0.9 * q); g.fillStyle = on ? "#FFFCE0" : "#D9FF76"; g.beginPath(); g.arc(X, y - 612, 10 * max(0, q), 0, TAU); g.fill(); } }
  // el canal: por detrás
  g.lineJoin = "round"; g.lineCap = "butt"; for (const [d, w, c] of [[38, 196, "#3E0611"], [30, 172, "#7A1022"], [16, 120, "#9C1A2C"]]) { raya(g, a, b, d); g.strokeStyle = c; g.lineWidth = w; g.stroke(); } raya(g, a, b, -52); g.strokeStyle = "rgba(255,186,180,0.85)"; g.lineWidth = 9; g.stroke();
  // la corriente: cada vez más azúcar
  const q = k.azar(14); for (let i = 0; i < 90; i++) { const f = q(), s = a + ((f * (b - a) + (S * 1.12) + 9000) % (b - a)), d = -14 + 62 * q(), [x, y] = V.salida(s, d), g_ = q(), r = 13 + 15 * q(); if (g_ < 0.34) globulo(g, x, y, 44, 0.5 + 0.3 * sin(t * 3 + i), i + t * 2, 0.9); else if (g_ < 0.34 + 0.66 * (0.25 + 0.75 * arr)) grano(g, x, y - 12, r * (1 + 0.3 * arr), t * 4 + i); }
  // la cima: el estallido de azúcar, por detrás del tren
  if (t > cima - 0.1) { const r = k.azar(33), [x, y] = V.en(SC - 200); for (let i = 0; i < 60; i++) { const u = (t - cima + 0.05) / (0.5 + 0.7 * r()), A = -PI / 2 + (i % 2 ? 1 : -1) * (0.35 + 1.2 * r()), D = (420 + 560 * r()) * (1 - exp(-2.6 * max(0, u))), X = x + cos(A) * D, Y = y - 190 + sin(A) * D * 0.9 + 260 * u * u, s = 10 + 14 * r(); if (u < 0 || u > 1) continue; grano(g, X, Y, s, u * 9 + i, 1 - u * u); if (i % 4 === 0) destello(g, X, Y, 70 * (1 - u), 1 - u); } for (let i = 0; i < 12; i++) { const A = (i / 12) * TAU + t * 0.3; g.save(); g.globalCompositeOperation = "screen"; g.translate(x, y - 60); g.rotate(A); const d = g.createLinearGradient(0, 0, 900, 0); d.addColorStop(0, `rgba(255,226,238,${0.34 * late(t, cima, 1.6)})`); d.addColorStop(1, "rgba(255,226,238,0)"); g.fillStyle = d; g.beginPath(); g.moveTo(120, -14); g.lineTo(900, -70); g.lineTo(900, 70); g.lineTo(120, 14); g.fill(); g.restore(); } }
  // los flotadores, con sus pasajeros
  const N = 7; for (let j = N; j >= 0; j--) { const s = S - 262 * j + (j ? 0 : 0); if (s < a || s > b) continue; const [x, y, dx, dy] = V.en(s), an = atan2(dy, dx), bo = 7 * sin(t * 13 + j * 1.9), ma = (d, l) => [x - dy * d + dx * l, y + dx * d + dy * l], [gx, gy] = ma(4 + bo, 0), [cx_, cy_] = ma(-94 + bo, -10 * arr), al = max(0.16, suave(tramo(t, Tpu - 0.1 * j, cima - 0.05 * j)));
    if (j < N) { const [a1, b1] = V.salida(s - 110, 20), [a2, b2] = V.salida(s - 152, 20); g.strokeStyle = "#F7D9A8"; g.lineWidth = 15; g.lineCap = "round"; g.beginPath(); g.moveTo(a1, b1); g.lineTo(a2, b2); g.stroke(); }
    globulo(g, gx, gy, 138, 0.9, an); terron(g, { x: cx_, y: cy_, e: 0.96, ang: an * 0.86 + 0.05 * sin(t * 9 + j), t, semilla: j * 1.7, brazos: al, cara: t > cae - 0.1 ? "grito" : t > cima - 0.08 ? "contento" : j % 3 === 1 ? ["sorpresa", "contento", arr] : "contento", mira: t > cima - 0.05 && t < cae ? [0.7, 0.5] : [0.6, -0.35 + 0.3 * arr], luz: 0.25 * du });
    if (j % 2 === 0) destello(g, cx_ + 60, cy_ - 80, 46 * (0.6 + 0.4 * sin(t * 8 + j)), 0.5 + 0.5 * arr); }
  // y la pared de delante
  g.lineCap = "butt"; for (const [d, w, c] of [[104, 118, "#4A0714"], [98, 104, "#A81C30"], [84, 66, "#CC3344"], [72, 24, "#E8606A"]]) { raya(g, a, b, d); g.strokeStyle = c; g.lineWidth = w; g.stroke(); } for (let s = Math.ceil(a / 92) * 92; s < b; s += 92) { const p = V.salida(s, 50), m = V.salida(s + 12, 100), f = V.salida(s, 156); g.strokeStyle = "rgba(90,6,22,0.45)"; g.lineWidth = 9; g.beginPath(); g.moveTo(...p); g.quadraticCurveTo(...m, ...f); g.stroke(); } raya(g, a, b, 46); g.strokeStyle = "#FFC9C0"; g.lineWidth = 10; g.stroke(); raya(g, a, b, 160); g.strokeStyle = "rgba(210,255,120,0.5)"; g.lineWidth = 4; g.stroke();
  g.restore();
  if (ba > 0.02) { g.save(); g.globalCompositeOperation = "screen"; const r = k.azar(7); g.lineCap = "round"; for (let i = 0; i < 26; i++) { const x = 1080 * r(), y = ((r() * 2600 - t * 4200) % 2600 + 2600) % 2600 - 300; g.strokeStyle = `rgba(255,214,220,${0.34 * ba})`; g.lineWidth = 3 + 6 * r(); g.beginPath(); g.moveTo(x, y); g.lineTo(x - 30, y + 260); g.stroke(); } g.restore(); }
  velo(g, "20,2,7", 0.92);
}

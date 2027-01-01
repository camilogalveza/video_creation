// «Si gastas más de lo que comes,»
// El globo de oro se queda donde estaba: ahora es el sol, y delante corre él, con un plato en la mano. En «gastas» le sale energía
// lima a chorros; en «comes» se mete UN bocado chiquito. Al final la cámara se le mete en la panza, donde está la grasa.
import * as k from "#kit";
import { v } from "#voz";
import { bola, resplandor } from "#piezas/celulas.js";
import { parque } from "#piezas/parque.js";
import { CARAS, mezCara, persona, POSES, ZANCADA } from "#piezas/persona.js";
import { golpe, lim, llega, oro, techo } from "../mundo.js";

const { mez, suave, tramo } = k, { PI, abs, cos, exp, max, min, sin } = Math, TAU = 6.2832;
const f = v.frase(4), T0 = f.inicio - 0.04, Tgas = f.t("gastas"), Tmas = f.t("más"), Tcom = f.t("comes"), Tse = f.t("desinflan") - 0.2;
export const desde = () => T0;

// los momentos (los usa sonidos.js). pasos: cada pie que pisa
const RITMO = 1.42, E = 0.74, X = 500, Y = 1640 - 745 * E, vuelta = (t) => (t - T0) * RITMO + 0.06;
export const gasta = Tgas, coge = Tcom - 0.34, muerde = Tcom + 0.02, entra = Tse - 0.26;
export const pasos = Array.from({ length: 8 }, (_, i) => T0 + (Math.ceil(vuelta(T0) * 2) / 2 + i / 2 - 0.06) / RITMO).filter((t) => t < entra);

// la cámara: { e, x, y }: pantalla = (x + e · mundo)
const K = { todo: [1, 0, 0], medio: [1.64, 540 - 1.64 * 612, 985 - 1.64 * 815] };
const entre = (A, B, u) => { const e = A[0] * (B[0] / A[0]) ** u, w = (e - A[0]) / (B[0] - A[0]); return [e, mez(A[1], B[1], w), mez(A[2], B[2], w)]; };

// la energía que gasta: lima, a chorros. Detrás, cintas que le salen de todo el cuerpo y ondean; encima, ráfagas y chispas
const CHORROS = (() => { const r = k.azar(17); return Array.from({ length: 54 }, () => ({ y: r(), f: r(), v: 1.3 + 1.1 * r(), l: 0.35 + 0.65 * r(), w: 0.3 + 0.7 * r() ** 2, o: r() * TAU, a: r() })); })();
let LUZ; const luz = () => (LUZ ??= (() => { const l = k.lienzo(128), c = l.getContext("2d"), q = c.createRadialGradient(72, 64, 0, 64, 64, 64); q.addColorStop(0, "rgba(250,255,214,1)"); q.addColorStop(0.16, "rgba(214,255,110,0.95)"); q.addColorStop(0.45, "rgba(140,245,20,0.55)"); q.addColorStop(1, "rgba(90,220,0,0)"); c.fillStyle = q; c.fillRect(0, 0, 128, 128); return k.fijar(l); })());
function cinta(g, t, x0, y0, an, lar, o, q) {
  const N = 16, A = [], B = []; for (let i = 0; i <= N; i++) { const u = i / N, x = x0 - lar * u, y = y0 + (18 + 70 * u) * sin(u * 5.2 - t * 15 + o) * u + 16 * u * sin(t * 9 + o * 2), w = an * (0.35 + 0.65 * sin(PI * min(1, 0.22 + u * 0.78)) ) * (1 - u * 0.55); A.push([x, y - w]); B.unshift([x, y + w]); }
  const d = g.createLinearGradient(x0 - lar, 0, x0, 0); d.addColorStop(0, "rgba(110,235,0,0)"); d.addColorStop(0.45, `rgba(132,245,12,${0.42 * q})`); d.addColorStop(0.86, `rgba(180,255,50,${0.72 * q})`); d.addColorStop(1, `rgba(226,255,130,${0.2 * q})`); g.fillStyle = d; g.beginPath(); for (const p of [...A, ...B]) g.lineTo(p[0], p[1]); g.closePath(); g.fill();
}
function energia(g, t, q, P, detras) {
  if (q <= 0) return; g.save();
  if (detras) { resplandor(g, X - 90, Y - 60, 640, 0.5 * q, "120,255,20"); for (const [dx, dy, an, l, o] of [[44, -470, 30, 620, 0], [22, -360, 52, 860, 1.7], [6, -230, 60, 940, 3.1], [-6, -80, 58, 900, 4.4], [-10, 60, 46, 820, 5.6], [-30, 200, 34, 760, 0.9]]) { cinta(g, t, X + 26 + dx * E * 1.35, Y + dy * E * 1.35, an * (0.5 + 0.5 * q), l * (0.35 + 0.65 * q), o, q); cinta(g, t * 1.1 + 2, X + 26 + dx * E * 1.35, Y + dy * E * 1.35 + 8, an * 0.4, l * 0.8 * (0.35 + 0.65 * q), o + 1, q); } }
  const L0 = luz(); CHORROS.forEach((c, i) => { if ((i % 3 > 0) !== detras) return;
    const s = (c.f + (t - T0) * c.v) % 1, pie = i % 4 === 0, p = pie ? P.pie?.[i % 8 ? 0 : 1] : null, x0 = p ? p.x - 24 : X + 10 + 60 * (1 - c.y) - 50 * sin(c.y * PI), y0 = p ? p.y + 6 : mez(Y - 590 * E * 1.05, Y + 300, c.y), xa = x0 - 980 * s ** 0.85, ya = y0 + 30 * sin(s * 7 + c.o) * s + (pie ? -60 * s * c.a : 0), L = (90 + 200 * c.l) * min(1, s * 5) * (0.4 + 0.6 * q), w = (10 + 17 * c.w) * (1 - s) ** 0.5 * (0.5 + 0.5 * q);
    g.globalAlpha = lim(s * 9) * (1 - s) ** 0.8 * (0.25 + 0.75 * q); g.drawImage(L0, xa - L, ya - w, L * 2, w * 2); });
  g.restore();
}
// el plato, sobre la palma
function plato(h, m, lleva) {
  h.save(); h.translate(m.x, m.y - 12 * m.e); h.rotate(m.ang * 0); h.scale(m.e, m.e); let q = h.createLinearGradient(-95, 0, 95, 0); q.addColorStop(0, "#FFFDF4"); q.addColorStop(0.6, "#EFE2C6"); q.addColorStop(1, "#B99A66");
  h.fillStyle = "rgba(60,26,4,0.35)"; h.beginPath(); h.ellipse(4, 12, 62, 11, 0, 0, TAU); h.fill(); h.fillStyle = q; h.beginPath(); h.moveTo(-98, -6); h.bezierCurveTo(-70, 18, 70, 18, 98, -6); h.closePath(); h.fill(); h.beginPath(); h.ellipse(0, -6, 98, 17, 0, 0, TAU); h.fill(); h.strokeStyle = "rgba(255,255,255,0.9)"; h.lineWidth = 2.5; h.stroke(); q = h.createLinearGradient(0, -18, 0, 6); q.addColorStop(0, "#C9AE7C"); q.addColorStop(1, "#F6ECD6"); h.fillStyle = q; h.beginPath(); h.ellipse(0, -5, 74, 11, 0, 0, TAU); h.fill();
  for (const [x, y, r, c, d] of [[-34, -13, 17, "#7FCB3B", "#2F7C22"], [-10, -15, 15, "#A6DE4F", "#3E8F2A"], [16, -12, 14, "#FF7A4A", "#B5301A"]]) { q = h.createRadialGradient(x - r * 0.3, y - r * 0.4, 0, x, y, r * 1.1); q.addColorStop(0, c); q.addColorStop(1, d); h.fillStyle = q; h.beginPath(); h.ellipse(x, y, r * 1.15, r * 0.8, 0, 0, TAU); h.fill(); }
  if (lleva) bocado(h, 42, -18, 15); h.restore();
}
function bocado(h, x, y, r) { const q = h.createRadialGradient(x - r * 0.35, y - r * 0.4, 0, x, y, r * 1.15); q.addColorStop(0, "#FFF0C2"); q.addColorStop(0.5, "#E9B765"); q.addColorStop(1, "#8A4E17"); h.fillStyle = q; h.beginPath(); h.ellipse(x, y, r * 1.1, r * 0.86, -0.2, 0, TAU); h.fill(); }

export function dibuja(g, t) {
  const u = vuelta(t), come = t < coge + 0.06 ? 0 : t < muerde ? suave(tramo(t, coge + 0.06, muerde - 0.03)) : 1 - 0.3 * suave(tramo(t, muerde + 0.1, muerde + 0.3)), usa = suave(tramo(t, coge - 0.16, coge)), corre = POSES.lado.corre(u, { plato: 1 }), conMano = POSES.lado.corre(u, { plato: 1, come }), pose = { ...conMano, brazos: [mezB(corre.brazos[0], conMano.brazos[0], usa), conMano.brazos[1]] };
  const nam = golpe(t, muerde, 3.6, 8), A = entre(K.todo, K.medio, suave(tramo(t, Tmas - 0.12, Tcom - 0.14))), px = X + 30 * E, py = Y + (pose.y - 176) * E, fin = tramo(t, entra, Tse), B = [8.6, 540 - 8.6 * px, 1005 - 8.6 * py], [e, cx, cy] = fin > 0 ? entre(A, B, fin ** 1.5) : A;
  const q = mez(0.3, 1, suave(tramo(t, Tgas - 0.06, Tgas + 0.1))) * (1 + 0.35 * golpe(t, Tgas, 1.6, 5)) * (1 - 0.58 * suave(tramo(t, Tmas + 0.08, Tcom)));
  g.save(); g.translate(cx + 5 * nam, cy - 12 * nam); g.scale(e, e);
  parque(g, { t, avance: ZANCADA * E * RITMO * (t - T0), hora: "atardecer", vista: "lado" });
  // la hora dorada: todo se tiñe de oro, y detrás de él, el sol, redondo, donde estaba el globo
  g.save(); g.globalCompositeOperation = "multiply"; let d = g.createLinearGradient(0, 0, 0, 1920); d.addColorStop(0, "#7a4a1c"); d.addColorStop(0.35, "#ffc069"); d.addColorStop(1, "#e8943a"); g.fillStyle = d; g.fillRect(-700, -700, 2600, 3300); g.globalCompositeOperation = "screen"; const S = 1 + 0.02 * sin(t * 3); d = g.createRadialGradient(540, 1005, 0, 540, 1005, 900 * S); d.addColorStop(0, "rgba(255,236,160,0.95)"); d.addColorStop(0.3, "rgba(255,206,92,0.92)"); d.addColorStop(0.465, "rgba(255,172,48,0.85)"); d.addColorStop(0.49, "rgba(255,160,44,0.5)"); d.addColorStop(0.75, "rgba(230,110,16,0.2)"); d.addColorStop(1, "rgba(200,80,0,0)"); g.fillStyle = d; g.fillRect(-700, -700, 2600, 3300); g.restore();
  energia(g, t, q, {}, true);
  // la sombra en el camino
  g.fillStyle = "rgba(50,18,2,0.4)"; g.beginPath(); g.ellipse(X + 20, 1652, 200 - 30 * sin(u * TAU * 2), 20, 0, 0, TAU); g.fill();
  const boca = suave(tramo(t, muerde - 0.2, muerde - 0.05)) * (1 - tramo(t, muerde, muerde + 0.05)), masca = suave(tramo(t, muerde + 0.02, muerde + 0.12)); let c = mezCara({ ...CARAS.feliz, ojos: [1, 1], mira: [0.4, 0], gira: [0, 0] }, { ...CARAS.esfuerzo, abre: 0.3 }, 0.55 * suave(tramo(t, Tgas - 0.05, Tgas + 0.1)) * (1 - usa)); c = mezCara(c, { ...CARAS.muerde, mira: [0.6, 0.7], abre: 1.05, boca: 1.05 }, max(boca, 0.5 * usa * (1 - masca))); c = mezCara(c, { ...CARAS.mastica, ojos: [0.3, 0.3], sube: 0.7, infla: 0.9 + 0.35 * sin(t * 24), boca: 0.8 + 0.08 * sin(t * 24) }, masca);
  const P = persona(g, { x: X, y: Y, e: E, vista: "lado", pose, cara: c, t, vida: 0.4, agarra: { lejos: (h, m) => plato(h, m, t < coge + 0.04), } });
  // el bocado, UNO y chiquito, asomando de la mano hacia la boca
  if (t > coge + 0.03 && t < muerde + 0.02) { const M = P.mano[0], dx = P.boca.x - M.x, dy = P.boca.y - M.y, l = Math.hypot(dx, dy) || 1, a = tramo(t, coge + 0.03, coge + 0.1), x = M.x + (dx / l) * min(50 * E, l - 6), y = M.y + (dy / l) * min(50 * E, l - 6); resplandor(g, x, y, 62, 0.8 * a, "255,240,190"); bocado(g, x, y, 23 * E * a); }
  energia(g, t, q, P, false);
  for (const p of P.pie ?? []) { const a = lim((p.y - 1560) / 80); resplandor(g, p.x - 14, p.y + 4, 120, (0.35 + 0.55 * a) * q, "190,255,70"); }
  // las migas del bocado
  const m = tramo(t, muerde, muerde + 0.45); if (m > 0 && m < 1) { const z = k.azar(5); for (let i = 0; i < 7; i++) { const a = -0.9 + 1.6 * z(), w = 110 + 130 * z(), s = m * 0.45; bocado(g, P.boca.x + 12 + cos(a) * w * s * 2, P.boca.y + sin(a) * w * s * 2 + 900 * s * s, (3.5 + 3 * z()) * (1 - m)); } }
  // la panza se enciende: ahí está ella
  const en = suave(tramo(t, entra - 0.16, entra + 0.06)); if (en > 0) { const R = 52; g.save(); resplandor(g, px, py, 200, 0.95 * en, "255,170,40"); g.globalAlpha *= en; let w2 = g.createRadialGradient(px, py, 20, px, py, 84); w2.addColorStop(0, "rgba(120,52,2,0.9)"); w2.addColorStop(0.72, "rgba(150,70,4,0.75)"); w2.addColorStop(0.86, "rgba(255,206,96,0.85)"); w2.addColorStop(1, "rgba(255,190,70,0)"); g.fillStyle = w2; g.beginPath(); g.arc(px, py, 84, 0, TAU); g.fill(); oro(g, { x: px, y: py, r: R * llega(t, entra - 0.16, 3, 9), t, halo: 1.2, cara: { mira: [0.2, -0.2], abre: 1.1 } }); g.restore(); }
  g.restore();
  // se entra en lo dorado
  const w = suave(tramo(t, Tse - 0.09, Tse)); if (w > 0) { const q1 = g.createRadialGradient(540, 1000, 0, 540, 1000, 1200); q1.addColorStop(0, `rgba(255,214,110,${0.9 * w})`); q1.addColorStop(0.5, `rgba(250,166,36,${0.9 * w})`); q1.addColorStop(1, `rgba(120,56,4,${0.9 * w})`); g.fillStyle = q1; g.fillRect(0, 0, 1080, 1920); }
  techo(g, mez(0.9, 1, fin), max(w, 0.6 * suave(fin * 1.6 > 1 ? 1 : fin * 1.6)));
}
const mezB = (a, b, u) => (u <= 0 ? a : u >= 1 ? b : { ...b, h: mez(a.h, b.h, u), c: mez(a.c, b.c, u), ...(b.m === undefined ? {} : { m: mez(a.m ?? 0, b.m, u) }), mano: u < 0.5 ? a.mano : b.mano });

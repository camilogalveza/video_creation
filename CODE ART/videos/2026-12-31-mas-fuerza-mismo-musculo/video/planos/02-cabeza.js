// «Sobre todo, de tu cabeza.» (8,38-10,46)
// Por dentro, la cabeza está a oscuras. La chispa sube por el cable del suelo y en «cabeza» se enciende todo de golpe, como el barrio
// cuando vuelve la luz: las dos ventanas son sus ojos, y en medio, el cerebro, que es el entrenador, con su gorra y su micrófono.
import * as k from "#kit";
import { v } from "#voz";
import { bicho, cara as rostro } from "#piezas/bichos.js";
import { neurona } from "#piezas/neurona.js";
import { PAL, sombraSuelo } from "#piezas/pintura.js";
import { cable, camino, chispa, curva, gorra, gymBorroso, late, lim, llega, micro, silbato } from "../mundo.js";

const { mez, suave, tramo } = k, { abs, cos, exp, max, min, sin, PI } = Math, F = v.frase(3), T0 = F.inicio - 0.02, Ttod = F.t("todo"), Tcab = F.t("cabeza"), FIN = v.frase(4).inicio - 0.02;
export const desde = () => T0;
export const sube = [T0 + 0.1, Tcab - 0.08], abre = Ttod + 0.1, prende = Tcab - 0.02;
export const SU = 1540;

// el cuarto de adentro de la cabeza. luz: 0 a oscuras, 1 encendido; parp: los párpados de las ventanas (0 cerrados)
// atras(g): lo que va pegado a la pared, detrás del suelo; hondo: cuánto baja el suelo
export function cuarto(g, t, luz, parp, { atras, hondo = 900 } = {}) {
  let d = g.createLinearGradient(0, 300, 0, SU); d.addColorStop(0, "#1B0A22"); d.addColorStop(0.5, k.mezColor("#1E0C26", "#7A3274", luz)); d.addColorStop(1, k.mezColor("#170A1E", "#4A1C50", luz)); g.fillStyle = d; g.fillRect(-300, -300, 1700, 2600);
  // los pliegues de la pared
  g.lineCap = "round"; const q = k.azar(12); for (let i = 0; i < 26; i++) { const x = -40 + (i % 6) * 232 + q() * 50, y = 470 + Math.floor(i / 6) * 262 + q() * 60, s = q() < 0.5 ? 1 : -1; for (const [o, c, w, al] of [[9, "20,4,26", 30, 0.34], [0, "232,140,224", 22, 0.1 + 0.16 * luz]]) { g.strokeStyle = `rgba(${c},${al})`; g.lineWidth = w; g.beginPath(); g.moveTo(x, y + o); g.bezierCurveTo(x + 60, y - 74 * s + o, x + 120, y + 74 * s + o, x + 178, y + o); g.bezierCurveTo(x + 210, y - 40 * s + o, x + 190, y - 90 * s + o, x + 140, y - 84 * s + o); g.stroke(); } }
  // las ventanas: sus ojos, por dentro, con el gimnasio afuera
  for (const x of [214, 866]) { const r = 176, y = 790; g.save(); g.beginPath(); g.ellipse(x, y, r, r * max(0.02, parp), 0, 0, 2 * PI); g.clip(); g.translate(x - 540 * 0.42, y - 1000 * 0.42); g.scale(0.42, 0.42); g.fillStyle = "#28452F"; g.fillRect(-200, 300, 1500, 1500); gymBorroso(g, t, { x: (x - 540) * 0.5, z: 1.3, luz: 1.2 }); g.restore(); if (parp > 0.05) k.brillo(g, x, y, r * 1.7, "210,255,170", 0.2 * parp * luz); for (const [w, c] of [[30, "#2A0F30"], [18, k.mezColor("#3A1740", "#B45DAE", luz)], [5, `rgba(255,214,250,${0.2 + 0.5 * luz})`]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(x, y, r + 6, (r + 6) * max(0.03, parp), 0, 0, 2 * PI); g.stroke(); } }
  if (atras) atras(g);
  // el suelo
  d = g.createLinearGradient(0, SU - 40, 0, 1960); d.addColorStop(0, k.mezColor("#2A1030", "#A3509C", luz)); d.addColorStop(0.16, k.mezColor("#1C0A22", "#5B2459", luz)); d.addColorStop(1, "#12061A"); g.fillStyle = d; g.fillRect(-300, SU - 40, 1700, hondo); g.fillStyle = `rgba(255,206,248,${0.12 + 0.4 * luz})`; g.fillRect(-300, SU - 40, 1700, 5);
}
// el entrenador. mic: 0 a 1, el micrófono a la boca
export function entrenador(g, { x = 540, y = SU, e = 2.5, t = 0, cara = "contento", mira, mic = 0, otra = 0, bote = 0, inclina = 0 } = {}) {
  sombraSuelo(g, x, y + 8, 240 * e / 2.5, 36, 0.5); bicho(g, "cerebro", { x, y, e, t, semilla: 2, cara, mira, inclina, sube: bote, manoD: [mez(156, 104, mic), mez(-72, -60, mic)], codoD: 1, punoD: 1, atrasD: false, enManoD: micro, manoI: [mez(-142, -156, otra), mez(-64, -226, otra)], delante: (g) => { gorra(g); silbato(g, t); } });
}
// la cola de su micrófono: de ahí sale el cable
export const cola = (x, y, e, mic) => { const m = [mez(156, 104, mic), mez(-72, -60, mic)], h = [122, -130], dx = m[0] - h[0], dy = m[1] - h[1], d = Math.hypot(dx, dy), q = Math.sqrt((150 * 150 - d * d) / 4) * 1.15, an = Math.atan2(m[1] - ((h[1] + m[1]) / 2 - (dx / d) * q), m[0] - ((h[0] + m[0]) / 2 + (dy / d) * q)) + 0.72; return [x + e * (m[0] - 62 * cos(an)), y + e * (m[1] - 62 * sin(an))]; };
export function dibuja(g, t) {
  const par = [0, 0.07, 0.15].reduce((a, q, i) => (t > prende + q ? 1 - 0.8 * late(t, prende + q, i === 2 ? 99 : 30) * (i < 2 ? 1 : 0) : a), 0), luz = t < prende ? 0 : lim(par), ojo = suave(tramo(t, prende, prende + 0.16)), z = k.claves([[T0, 1.24], [prende - 0.05, 1.1], [prende + 0.12, 1.0], [FIN, 1.06]])(t), L = llega(t, prende + 0.02, 2.6, 7);
  g.save(); g.translate(540, 1180); g.scale(z, z); g.translate(-540, -1180);
  cuarto(g, t, luz, ojo * (1 - 0.95 * exp(-(((t - FIN + 0.5) * 14) ** 2))), { atras: (g) => { for (const [i, x, y, r] of [[0, 96, 1190, 70], [1, 990, 1150, 76]]) { const on = suave(tramo(t, prende + 0.06 + i * 0.07, prende + 0.2 + i * 0.07)); g.save(); g.globalAlpha *= 0.2 + 0.8 * on; neurona(g, { x, y, r, t, cara: on > 0.5 ? "contento" : "dormido", semilla: 3 + i, ramas: 7, brillo: on, cola: [[x + (i ? 20 : -14), y + 190], [x + (i ? -6 : 12), y + 430]] }); g.restore(); } } });
  const L1 = lim(L, 0, 1.06), Q = cola(540, SU, 2.5, L1), K = curva([[300, 2040], [250, 1830], [560, 1706], [880, 1680], [1010, 1580], [Q[0] + 34, Q[1] + 74], Q], 70), u = suave(tramo(t, sube[0], sube[1])); cable(g, K, { ancho: 30, luz: 0.15 + 0.85 * luz }); if (u < 1) { const p = camino(K).en(u); chispa(g, p[0], p[1], 34, t); g.save(); g.globalCompositeOperation = "screen"; k.brillo(g, p[0], p[1] - 80, 420, "190,255,50", 0.3); g.restore(); }
  const bo = ["dormido", "sospecha", suave(tramo(t, abre, abre + 0.2))]; entrenador(g, { t, e: 2.5 * (1 - 0.05 * (1 - L) * (t > prende ? 1 : 0)), cara: t < prende ? bo : ["sorpresa", "contento", suave(tramo(t, prende + 0.14, prende + 0.34))], mic: L1, otra: suave(tramo(t, prende + 0.1, prende + 0.3)), bote: 70 * abs(sin(max(0, t - prende) * 8)) * exp(-max(0, t - prende) * 2.6), mira: t < prende ? [mez(0, 0.1, u), mez(0.9, 0.9, u)] : [0, 0] });
  if (luz < 1) { const p = camino(K).en(u), d = g.createRadialGradient(p[0], p[1] - 60, 60, p[0], p[1] - 60, 760); d.addColorStop(0, "rgba(8,2,12,0)"); d.addColorStop(0.4, `rgba(8,2,12,${0.55 * (1 - luz)})`); d.addColorStop(1, `rgba(8,2,12,${0.9 * (1 - luz)})`); g.fillStyle = d; g.fillRect(-300, -300, 1700, 2600); if (t > abre && t < prende) rostro(g, { x: 540, y: SU - 150 * 2.5, e: 2.55, cara: bo, mira: [0, 0.9], semilla: 2, pal: PAL.cerebro, solo: "ojos" }); }
  for (let i = 0; i < 16; i++) { const w = t - prende, a = i * 0.3927 + 0.1, R = 380 + 420 * (1 - exp(-w * 5)); if (w > 0 && w < 0.6) k.brillo(g, 540 + cos(a) * R, 1120 + sin(a) * R, 60 * (1 - w), "220,255,120", 0.9 * (1 - w / 0.6)); }
  g.restore(); const d = g.createLinearGradient(0, 0, 0, 620); d.addColorStop(0, "rgba(10,3,14,0.9)"); d.addColorStop(0.76, "rgba(10,3,14,0.62)"); d.addColorStop(1, "rgba(10,3,14,0)"); g.fillStyle = d; g.fillRect(0, 0, 1080, 620); const w0 = 1 - suave(tramo(t, T0, T0 + 0.22)); if (w0 > 0) { g.fillStyle = `rgba(214,255,110,${w0})`; g.fillRect(0, 0, 1080, 1920); }
}

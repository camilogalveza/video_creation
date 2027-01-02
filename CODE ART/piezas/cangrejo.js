// Un cangrejo de verdad (pieza), de frente, que camina de lado.
//   import { cangrejo } from "#piezas/cangrejo.js";
//   cangrejo(g, { x, y, e, t, anda: 0…1, mira: [x, y], cara: "contento", pinzas: 0…1, sube: 0 });
// (x, y): el suelo, debajo del cuerpo; e = 1: 430 de ancho. pinzas: 0 abajo, 1 en alto. anda: cuánto mueve las patas.
import { Path2D } from "@napi-rs/canvas";
import * as k from "#kit";
import { cara as rostro } from "#piezas/bichos.js";
import { sombraSuelo, tubo, volumen } from "#piezas/pintura.js";

const { sin, cos, PI, abs } = Math, C = ["#FFC08A", "#F2602B", "#7E1F0C"], V = ["#FFF0D2", "#F6C48C", "#A2602E"];
export function cangrejo(g, { x = 540, y = 1400, e = 1, t = 0, anda = 1, mira = [0, 0], cara = "contento", pinzas = 0.6, sube = 0, sombra = 1 } = {}) {
  const f = t * 17, bo = abs(sin(f)) * 9 * anda + sube; if (sombra) sombraSuelo(g, x, y + 2 * e, 200 * e, 26 * e, 0.5); g.save(); g.translate(x, y - bo * e); g.scale(e, e); g.rotate(0.05 * anda * sin(f));
  // las patas: tres a cada lado, de puntillas
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const q = sin(f + i * 2.1 + (s > 0 ? 1.2 : 0)) * anda, a = [s * (88 - i * 12), -74 + i * 10], b = [s * (178 - i * 24 + 10 * q), -118 + i * 26 - 22 * Math.max(0, q)], c = [s * (212 - i * 40 + 26 * q), bo + 2 - 34 * Math.max(0, q)]; tubo(g, [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 14], b], [15, 14, 12], C, { hondo: 9, n: 10 }); tubo(g, [b, [(b[0] + c[0]) / 2 + s * 12, (b[1] + c[1]) / 2], c], [11, 8, 2.5], C, { hondo: 7, n: 10 }); }
  // las pinzas
  for (const s of [-1, 1]) { const u = pinzas + 0.06 * sin(t * 9 + s), h = [s * 104, -128], co = [s * (190 + 12 * u), k.mez(-110, -190, u)], m = [s * (176 - 6 * u), k.mez(-176, -286, u)]; tubo(g, [h, [(h[0] + co[0]) / 2, h[1] - 16], co], [19, 18, 17], C, { hondo: 11, n: 12 }); tubo(g, [co, [co[0] + s * 8, (co[1] + m[1]) / 2], m], [17, 16, 20], C, { hondo: 11, n: 12 }); g.save(); g.translate(...m); g.rotate(s * k.mez(0.5, -0.12, u)); g.scale(s, 1); const ab = 0.22 + 0.2 * (0.5 + 0.5 * sin(t * 11 + s * 2)); for (const [q, w] of [[-1, 1], [1, 0.74]]) { g.save(); g.rotate(q * ab); const p = new Path2D(); p.moveTo(q * 4, 14); p.bezierCurveTo(q * 64 * w, 8, q * 70 * w, -76, q * 12, -112 * (w < 1 ? 0.9 : 1)); p.bezierCurveTo(q * 20, -70, q * 14, -46, q * -4, -24); p.closePath(); volumen(g, p, C, { caja: q < 0 ? [-70, -112, 10, 14] : [-10, -112, 56, 14], hondo: 18, brillo: 0.9 }); g.restore(); } g.restore(); }
  // el caparazón
  const b = new Path2D("M -134 -98 C -140 -150 -92 -196 0 -198 C 92 -196 140 -150 134 -98 C 128 -58 72 -36 0 -36 C -72 -36 -128 -58 -134 -98 Z"); volumen(g, b, C, { caja: [-136, -198, 136, -36], hondo: 46, brillo: 1, dentro: (g) => { const d = g.createLinearGradient(0, -90, 0, -36); d.addColorStop(0, "rgba(246,196,140,0)"); d.addColorStop(1, "rgba(255,226,176,0.95)"); g.fillStyle = d; g.beginPath(); g.ellipse(0, -34, 118, 40, 0, 0, 2 * PI); g.fill(); g.fillStyle = "rgba(255,210,160,0.55)"; for (const [a, c, r] of [[-82, -140, 9], [-60, -162, 6], [-100, -116, 6], [84, -142, 8], [62, -164, 6], [102, -118, 6]]) { g.beginPath(); g.arc(a, c, r, 0, 2 * PI); g.fill(); } } });
  // los ojos, en sus palitos, y la boca
  for (const s of [-1, 1]) tubo(g, [[s * 34, -176], [s * 40, -206], [s * 42, -230]], [11, 10, 10], C, { hondo: 7, n: 8 });
  rostro(g, { x: 0, y: -240, e: 1.06, cara, mira, t, semilla: 6, pal: C, solo: "ojos" });
  rostro(g, { x: 0, y: -182, e: 1.1, cara, mira: [mira[0] * 0.5, 0], semilla: 6, pal: C, solo: "boca" }); g.restore();
}

// El azúcar (pieza): el terrón con cara, brazos y patas; el cristal suelto, para cientos; la cuchara colmada; un pastel de azúcar con su tajada.
//   import { cuchara, destello, grano, paletaServir, pastel, tajada, terron } from "#piezas/azucar.js";
//   terron(g, { x: 540, y: 960, e: 1, ang: 0, cara: "contento", mira: [0, 0], t, semilla: 0, brazos: 0, patas: 0 });
// (x, y): el centro; e = 1: 150 px de lado · cara y mira: como en bichos.js · brazos: 0 abajo a 1 arriba, de fiesta · patas: 0 a 1, corre ·
// luz: 0 a 1, brilla · aplasta: al caer (0,2) · semilla: una distinta para cada uno, y no se mueven igual
//   grano(g, x, y, r, ang, al);                             un cristal; r: la mitad de su lado (de 8 a 60)
//   cuchara(g, { x, y, e: 1, lado: 1, ang: 0, llena: 1 });  (x, y): el centro de la pala; lado: 1, el mango a la derecha; -1, a la izquierda ·
//                                                           ang: -0,95, volcada · llena: 1 colmada a 0 vacía
//   pastel(g, x, y, e, abierto);                            (x, y): el centro de su base; e = 1: 636 px de plato · abierto: 1, le falta la tajada
//   paletaServir(g); tajada(g, mordida);                    en el origen: la paleta, desde el mango hacia +x, y la tajada, que va sobre ella en
//                                                           (206, 0) a 0,8 · mordida: true, ya le dieron un bocado
//   destello(g, x, y, r, al, "255,255,255");                un destello de cuatro puntas
import { Path2D } from "@napi-rs/canvas";
import * as k from "#kit";
import { cara as rostroDe } from "#piezas/bichos.js";
import { PAL, volumen } from "#piezas/pintura.js";

const { mez, azar, lienzo, fijar } = k, { PI, cos, max, min, sin } = Math, TAU = PI * 2;
const unaVez = (f) => { let c; return () => (c ||= f()); };

const CUBO = unaVez(() => {
  const c = lienzo(420, 420), g = c.getContext("2d"), r = azar(7); g.scale(2, 2); g.translate(97, 116); const w = 75, d = 32; g.lineJoin = "round";
  const lado = (p, f) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = f; g.fill(); g.strokeStyle = f; g.lineWidth = 9; g.stroke(); };
  const li = (x0, y0, x1, y1, ...cs) => { const q = g.createLinearGradient(x0, y0, x1, y1); cs.forEach((x, i) => q.addColorStop(i / (cs.length - 1), x)); return q; };
  lado([[w, -w], [w + d, -w - d], [w + d, w - d], [w, w]], li(w, -w, w + d, w, "#F7A9C6", "#D9769E", "#B24E7C"));
  lado([[-w, -w], [-w + d, -w - d], [w + d, -w - d], [w, -w]], li(-w, -w - d, w, -w, "#FFFFFF", "#FFF1F6", "#FFD9E7"));
  lado([[-w, -w], [w, -w], [w, w], [-w, w]], li(-w, -w, w, w, "#FFFFFF", "#FFEDF4", "#FFC3D9"));
  for (let i = 0; i < 620; i++) { const x = (r() * 2 - 1) * 77, y = (r() * 2 - 1) * 77, s = 1 + r() * 3.4, b = r(); g.fillStyle = b > 0.62 ? `rgba(255,255,255,${0.5 + 0.5 * r()})` : `rgba(226,120,164,${0.1 + 0.22 * r()})`; g.save(); g.translate(x, y); g.rotate(r() * 3); g.fillRect(-s / 2, -s / 2, s, s); g.restore(); }
  for (let i = 0; i < 150; i++) { const u = r(), b = r() * d; g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.9)" : "rgba(232,150,184,0.35)"; g.fillRect(-w + u * 2 * w + b - 1, -w - b - 1, 2.6, 2.6); g.fillStyle = r() > 0.6 ? "rgba(255,225,236,0.7)" : "rgba(140,50,90,0.25)"; g.fillRect(w + b - 1, -w + u * 2 * w - b - 1, 2.6, 2.6); }
  g.strokeStyle = "rgba(255,255,255,0.95)"; g.lineWidth = 3.4; g.lineCap = "round"; g.beginPath(); g.moveTo(-w - 2, w - 6); g.lineTo(-w - 2, -w - 1); g.lineTo(w - 4, -w - 1); g.stroke(); g.strokeStyle = "rgba(214,255,140,0.75)"; g.lineWidth = 3; g.beginPath(); g.moveTo(w + d + 3, -w - d + 6); g.lineTo(w + d + 3, w - d - 4); g.stroke();
  return fijar(c);
});
const GRANO = unaVez(() => { const c = lienzo(64, 64), g = c.getContext("2d"); g.drawImage(CUBO(), 0, 0, 64, 64); return fijar(c); });
export function grano(g, x, y, r = 12, ang = 0, al = 1) { g.save(); g.globalAlpha *= al; g.translate(x, y); g.rotate(ang); g.drawImage(r > 30 ? CUBO() : GRANO(), -r * 1.27, -r * 1.5, r * 2.74, r * 2.74); g.restore(); }
// un destello de cuatro puntas
export function destello(g, x, y, r, al = 1, c = "255,255,255") { if (al <= 0.01 || r < 1) return; g.save(); g.globalCompositeOperation = "screen"; g.translate(x, y); g.fillStyle = `rgba(${c},${al})`; for (const q of [0, 1]) { g.rotate(q * PI / 2); g.beginPath(); g.moveTo(-r, 0); g.quadraticCurveTo(0, -r * 0.1, r, 0); g.quadraticCurveTo(0, r * 0.1, -r, 0); g.fill(); } g.restore(); k.brillo(g, x, y, r * 0.7, c, al * 0.8); }
export function terron(g, { x = 540, y = 960, e = 1, ang = 0, cara = "contento", mira = [0, 0], t = 0, semilla = 0, brazos = 0, patas = 0, luz = 0, aplasta = 0, al = 1 } = {}) {
  const b = brazos; g.save(); g.globalAlpha *= al; g.translate(x, y); g.rotate(ang); g.scale(e * (1 + aplasta * 0.7), e * (1 - aplasta)); g.lineCap = "round"; g.lineJoin = "round";
  const tira = (p) => { g.beginPath(); g.moveTo(...p[0]); g.quadraticCurveTo(...p[1], ...p[2]); }, tubo = (p, w) => { for (const [a, c] of [[w + 5, "#A3436F"], [w, "#F59CBE"], [w * 0.4, "#FFDCE9"]]) { g.lineWidth = a; g.strokeStyle = c; tira(p); g.stroke(); } };
  const ms = [-1, 1].map((l) => { const me = l * (6 * sin(t * 9 + semilla + l)) * b; return [[l * 74, 8], [l * (128 - 8 * b), mez(46, -30, b)], [l * mez(112, 122, b) + me, mez(74, -142, b)]]; });
  if (patas) for (const l of [-1, 1]) { const s = sin(t * 15 + semilla * 2 + (l > 0 ? PI : 0)) * patas; tubo([[l * 32, 72], [l * 36 + 6 * s, 96], [l * 34 + 16 * s, 118 - max(0, s) * 10]], 15); g.fillStyle = "#C9547F"; g.beginPath(); g.ellipse(l * 34 + 16 * s + 6, 120 - max(0, s) * 10, 21, 12, 0, 0, TAU); g.fill(); }
  tubo(ms[0], 14); g.drawImage(CUBO(), -97, -116, 210, 210); tubo(ms[1], 14);
  if (luz > 0) { g.save(); g.globalCompositeOperation = "screen"; g.globalAlpha *= min(1, luz); g.drawImage(CUBO(), -97, -116, 210, 210); g.restore(); }
  for (const [, , [mx, my]] of ms) { g.fillStyle = "#A3436F"; g.beginPath(); g.arc(mx, my, 19, 0, TAU); g.fill(); const q = g.createRadialGradient(mx - 6, my - 7, 1, mx, my, 18); q.addColorStop(0, "#FFE9F1"); q.addColorStop(1, "#F08AB2"); g.fillStyle = q; g.beginPath(); g.arc(mx, my, 16.5, 0, TAU); g.fill(); }
  rostroDe(g, { x: 0, y: -12, e: 0.7, cara, mira, t, semilla, pal: PAL.azucar }); g.restore();
}

// ---------------------------------------------------------------- la cuchara, colmada
const MONTE = unaVez(() => { const c = lienzo(680, 300), g = c.getContext("2d"), r = azar(5); g.scale(2, 2); g.translate(170, 128); const p = new Path2D("M-138 6C-120 -18 -96 -58 -52 -84C-20 -104 22 -106 50 -84C92 -56 116 -20 138 6C90 24 -90 24 -138 6Z"), d = g.createLinearGradient(-90, -100, 90, 20); d.addColorStop(0, "#FFFFFF"); d.addColorStop(0.55, "#FFEAF2"); d.addColorStop(1, "#F0A8C6"); g.fillStyle = d; g.fill(p); g.save(); g.clip(p); for (let i = 0; i < 900; i++) { const x = (r() * 2 - 1) * 140, y = 20 - r() * 126, s = 2 + r() * 6; g.save(); g.translate(x, y); g.rotate(r() * 3); g.fillStyle = r() > 0.45 ? `rgba(255,255,255,${0.6 + 0.4 * r()})` : `rgba(224,128,168,${0.12 + 0.25 * r()})`; g.fillRect(-s / 2, -s / 2, s, s); g.restore(); } g.restore(); for (let i = 0; i < 26; i++) { const u = r() * 2 - 1, x = u * 120, y = -92 * (1 - u * u) ** 0.8 + 4; grano(g, x, y, 7 + 5 * r(), r() * 3); } return fijar(c); });
const PALA = unaVez(() => { const c = lienzo(1600, 420), g = c.getContext("2d"); g.scale(2, 2); g.translate(180, 96); const me = (x0, y0, x1, y1) => { const d = g.createLinearGradient(x0, y0, x1, y1); for (const [u, q] of [[0, "#FFFFFF"], [0.25, "#C9D4DC"], [0.5, "#7C8B97"], [0.68, "#E6EEF3"], [1, "#4E5C68"]]) d.addColorStop(u, q); return d; };
  const mango = new Path2D("M128 -8C190 -26 250 -46 330 -56C430 -66 520 -62 596 -50C614 -46 614 -22 596 -20C520 -26 430 -30 332 -22C262 -14 200 12 130 18Z"); g.fillStyle = me(300, -62, 310, -14); g.fill(mango); g.strokeStyle = "rgba(214,255,140,0.6)"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(598, -20); g.bezierCurveTo(520, -26, 430, -30, 332, -22); g.stroke();
  const b = new Path2D("M-146 0C-140 44 -80 88 0 88C80 88 140 46 146 0Z"); g.fillStyle = me(-60, 0, 40, 92); g.fill(b); g.fillStyle = "rgba(255,255,255,0.75)"; g.beginPath(); g.ellipse(-66, 44, 30, 9, 0.5, 0, TAU); g.fill(); const o = g.createLinearGradient(0, -26, 0, 26); o.addColorStop(0, "#3C4853"); o.addColorStop(1, "#AAB8C3"); g.fillStyle = o; g.beginPath(); g.ellipse(0, 0, 146, 25, 0, 0, TAU); g.fill(); g.strokeStyle = "#F4F9FC"; g.lineWidth = 5; g.beginPath(); g.ellipse(0, 0, 145, 25, 0, 0, TAU); g.stroke(); return fijar(c); });
export function cuchara(g, { x = 540, y = 960, e = 1, lado = 1, ang = 0, llena = 1, al = 1 } = {}) { g.save(); g.globalAlpha *= al; g.translate(x, y); g.scale(lado * e, e); g.rotate(ang); g.drawImage(PALA(), -180, -96, 800, 210); if (llena > 0.02) { g.save(); g.scale(0.55 + 0.45 * llena, llena); g.drawImage(MONTE(), -170, -128, 340, 150); g.restore(); } g.restore(); }

// ---------------------------------------------------------------- el pastel de azúcar y su tajada
const capas = (g, x0, x1, y0, y1) => { for (const [a, b, c] of [[0, 1, "#FFF6FA"], [0.2, 0.34, "#FF9CC2"], [0.55, 0.69, "#FF9CC2"]]) { g.fillStyle = c; g.fillRect(x0, mez(y0, y1, a), x1 - x0, (y1 - y0) * (b - a)); } };
const PASTEL = unaVez(() => { const c = lienzo(760, 520), g = c.getContext("2d"); g.translate(380, 330); const R = 262, r = 62, H = 190, lado = new Path2D(`M${-R} ${-H}L${-R} 0A${R} ${r} 0 0 0 ${R} 0L${R} ${-H}Z`); const z = azar(12);
  volumen(g, new Path2D(`M-318 14A318 72 0 0 0 318 14A318 72 0 0 0 -318 14Z`), "blanco", { caja: [-318, -58, 318, 86], hondo: 18, brillo: 0.2 }); volumen(g, lado, ["#FFFFFF", "#FFE0EC", "#C46A94"], { caja: [-R, -H, R, r], hondo: 60, brillo: 0.3, dentro: (g) => { capas(g, -R, R, -H, r); } });
  for (let i = 0; i < 260; i++) { const x = -R + 2 * R * z(), y = -H + (H + r * Math.sqrt(max(0, 1 - (x / R) ** 2))) * z(); g.fillStyle = z() > 0.5 ? "rgba(255,255,255,0.9)" : "rgba(214,120,160,0.35)"; g.fillRect(x, y, 3 + 3 * z(), 3 + 3 * z()); }
  const top = new Path2D(`M${-R} ${-H}A${R} ${r} 0 0 0 ${R} ${-H}A${R} ${r} 0 0 0 ${-R} ${-H}Z`); volumen(g, top, ["#FFFFFF", "#FFF2F7", "#E6A4C0"], { caja: [-R, -H - r, R, -H + r], hondo: 22, brillo: 0.4 }); for (let i = 0; i < 17; i++) { const a = (i / 17) * TAU, x = R * 0.84 * cos(a), y = -H + r * 0.8 * sin(a); if (a > 0.9 && a < 1.75) continue; grano(g, x, y - 14, 25, i * 1.3); } return fijar(c); });
// el hueco y la tajada: la cuña de adelante, entre dos puntos del borde
const CU = [[150, 51], [-24, 62]], ALTO = 190;
export function pastel(g, x = 540, y = 1356, e = 1, abierto = 0) { g.save(); g.translate(x, y); g.scale(e, e); g.drawImage(PASTEL(), -380, -330); if (abierto > 0) { g.globalAlpha *= abierto; const C = [18, -ALTO], [a, b] = CU, cara = (p, som) => { g.save(); g.beginPath(); g.moveTo(C[0], C[1]); g.lineTo(p[0], p[1] - ALTO); g.lineTo(p[0], p[1]); g.lineTo(C[0], C[1] + ALTO); g.closePath(); g.clip(); for (const [u, w, c] of [[0, 1, som ? "#F4C9DA" : "#FFF0F6"], [0.2, 0.14, som ? "#DE6E9E" : "#FF8DB8"], [0.55, 0.14, som ? "#DE6E9E" : "#FF8DB8"]]) { g.fillStyle = c; g.beginPath(); g.moveTo(C[0], C[1] + ALTO * u); g.lineTo(p[0], p[1] - ALTO + ALTO * u); g.lineTo(p[0], p[1] - ALTO + ALTO * (u + w)); g.lineTo(C[0], C[1] + ALTO * (u + w)); g.fill(); } g.restore(); }; g.fillStyle = "#EEF2F0"; g.beginPath(); g.moveTo(C[0], 0); g.lineTo(a[0], a[1]); g.quadraticCurveTo(60, 74, b[0], b[1]); g.fill(); cara(a, true); cara(b, false); } g.restore(); }
const TAJADA = unaVez(() => { const c = lienzo(420, 380), g = c.getContext("2d"); g.translate(200, 190); const fr = new Path2D("M-170 -60L120 -74L120 96L-170 110Z"); volumen(g, fr, ["#FFFFFF", "#FFEAF2", "#CE7AA0"], { caja: [-170, -74, 120, 110], hondo: 26, brillo: 0.3, dentro: (g) => { g.fillStyle = "#FFF4F8"; g.fillRect(-180, -90, 320, 220); g.fillStyle = "#FF93BC"; for (const y of [-26, 36]) { g.beginPath(); g.moveTo(-170, y); g.lineTo(120, y - 14); g.lineTo(120, y + 12); g.lineTo(-170, y + 26); g.fill(); } const z = azar(4); for (let i = 0; i < 90; i++) { g.fillStyle = z() > 0.5 ? "#FFFFFF" : "rgba(214,120,160,0.35)"; g.fillRect(-170 + 290 * z(), -70 + 176 * z(), 4, 4); } } });
  const la = new Path2D("M120 -74L170 -122L170 46L120 96Z"); volumen(g, la, ["#FFF6FA", "#F7C4D8", "#B65A86"], { caja: [120, -122, 170, 96], hondo: 16, brillo: 0 }); const to = new Path2D("M-170 -60L120 -74L170 -122Q40 -128 -170 -60Z"); volumen(g, to, ["#FFFFFF", "#FFF6FA", "#F0B8CE"], { caja: [-170, -126, 170, -60], hondo: 14, brillo: 0 }); grano(g, 96, -112, 30, 0.4); grano(g, 36, -104, 24, 1.2); return fijar(c); });
export function tajada(g, mordida = false) { g.save(); if (mordida) { g.beginPath(); g.rect(-400, -400, 900, 800); for (const [x, y, r] of [[-176, -66, 50], [-150, 0, 52], [-176, 66, 50]]) { g.moveTo(x + r, y - 86); g.arc(x, y - 86, r, 0, TAU); } g.clip("evenodd"); } g.drawImage(TAJADA(), -200, -300); g.restore(); }
const PALETA = unaVez(() => { const c = lienzo(520, 160), g = c.getContext("2d"); g.translate(150, 80); const h = new Path2D("M60 -14L150 -40C240 -46 320 -20 360 6C320 22 240 34 150 30L60 12Z"); volumen(g, h, "metal", { caja: [60, -46, 360, 34], hondo: 16, brillo: 0.5 }); const m = new Path2D(); m.roundRect(-130, -19, 205, 38, 18); volumen(g, m, ["#F7FFD0", "#BDF22E", "#4C7A0C"], { caja: [-130, -19, 75, 19], hondo: 14, brillo: 0.4 }); return fijar(c); });
export function paletaServir(g) { g.drawImage(PALETA(), -150, -80); }

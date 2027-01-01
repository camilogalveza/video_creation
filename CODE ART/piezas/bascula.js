// La balanza de mercado (pieza): esmalte crema, aro de metal, un reloj grande con aguja y el plato arriba. Lo que se pesa se
// dibuja encima; la aguja cuenta la historia (sin subir a nadie a una báscula).
//   import { bascula, PLATO } from "#piezas/bascula.js";
//   bascula(g, { x: 540, y: 1000, e: 1, kilos: 10, max: 10, hunde: 0, encima: (g) => … });
//     origen (x, y): el centro del borde de arriba del plato, donde apoya lo que se pesa. e 1: unos 760 px de ancho, 640 de alto.
//     kilos: lo que marca la aguja (0 a max); hunde: cuánto baja el plato con el peso (px); luz: 0 a 1, la luz que le da al
//     reloj (por defecto 1); encima(g): se dibuja en el plato, con el mismo origen (detrás del borde de delante del plato).
//   aguja(t, t0, antes, despues): el valor de la aguja que salta de un peso a otro, se pasa y oscila hasta pararse.
import * as k from "#kit";
import { PAL, volumen, sombraSuelo, rgb } from "#piezas/pintura.js";

const { mez: mz } = k;
export const PLATO = { medio: 350, alto: 46 };          // medio ancho del plato y su hondo visible
const RELOJ = { y: 338, r: 214 };                       // el centro del reloj, bajo el plato
const A0 = -2.36, A1 = 2.36;                            // de 0 a max kilos, en radianes desde arriba
const angulo = (v, max) => mz(A0, A1, Math.max(-0.02, Math.min(1.03, v / max)));

export const aguja = (t, t0, antes, despues, rig = 9, fre = 3.1) => { if (t <= t0) return antes; const u = t - t0; return despues + (antes - despues) * Math.exp(-u * rig * 0.55) * Math.cos(u * fre * 6.283 * 0.5) * (1 - 0.0 * u); };

// lo quieto (cuerpo, aro, cara del reloj con números), una vez
const W = 900, H = 820; let CUERPO = new Map();
function hacer(max) {
  const E = 1.5, l = k.lienzo(W * E, H * E), g = l.getContext("2d"); g.scale(E, E); g.translate(W / 2, 90);
  // patas
  for (const s of [-1, 1]) volumen(g, (g) => k.redondo(g, s * 235 - 52, 596, 104, 44, 20), "goma", { caja: [s * 235 - 52, 596, s * 235 + 52, 640], alContra: 0.3 });
  // el cuerpo esmaltado: ancho abajo, hombros redondos
  const cuerpo = (g) => { g.beginPath(); g.moveTo(-122, 74); g.bezierCurveTo(-210, 86, -262, 150, -286, 300); g.bezierCurveTo(-308, 430, -326, 520, -330, 566); g.quadraticCurveTo(-332, 612, -286, 612); g.lineTo(286, 612); g.quadraticCurveTo(332, 612, 330, 566); g.bezierCurveTo(326, 520, 308, 430, 286, 300); g.bezierCurveTo(262, 150, 210, 86, 122, 74); g.closePath(); };
  volumen(g, cuerpo, ["#7BF0D2", "#16A085", "#07453B"], { caja: [-332, 74, 332, 612], hondo: 120, brillo: 0.55, dentro: (g) => {
    g.fillStyle = "rgba(4,40,34,0.55)"; g.fillRect(-340, 588, 680, 30);
    const r = g.createLinearGradient(0, 500, 0, 590); r.addColorStop(0, "rgba(255,255,255,0)"); r.addColorStop(1, "rgba(0,20,16,0.35)"); g.fillStyle = r; g.fillRect(-340, 500, 680, 100);
  } });
  // el cuello que sostiene el plato
  volumen(g, (g) => k.redondo(g, -58, 34, 116, 62, 16), "metal", { caja: [-58, 34, 58, 96], alContra: 0.5 });
  // el aro de metal y su hueco
  const aro = g.createLinearGradient(-240, RELOJ.y - 240, 240, RELOJ.y + 240); for (const [u, c] of [[0, "#ffffff"], [0.22, "#aebac4"], [0.42, "#5d6b76"], [0.55, "#e9eff3"], [0.72, "#7c8a95"], [1, "#2e3943"]]) aro.addColorStop(u, c);
  g.save(); g.shadowColor = "rgba(0,18,14,0.7)"; g.shadowBlur = 40; g.shadowOffsetX = 14; g.shadowOffsetY = 20; g.fillStyle = aro; g.beginPath(); g.arc(0, RELOJ.y, RELOJ.r + 30, 0, 6.2832); g.fill(); g.restore();
  g.strokeStyle = "rgba(255,255,255,0.7)"; g.lineWidth = 3; g.beginPath(); g.arc(0, RELOJ.y, RELOJ.r + 27, 2.6, 5.2); g.stroke(); g.fillStyle = "#1d2a26"; g.beginPath(); g.arc(0, RELOJ.y, RELOJ.r + 6, 0, 6.2832); g.fill();
  // la cara
  const c = g.createRadialGradient(-60, RELOJ.y - 80, 20, 0, RELOJ.y, RELOJ.r); c.addColorStop(0, "#fffaf0"); c.addColorStop(0.75, "#fbeed2"); c.addColorStop(1, "#d9c39a"); g.fillStyle = c; g.beginPath(); g.arc(0, RELOJ.y, RELOJ.r, 0, 6.2832); g.fill();
  // el arco de color y las marcas
  g.lineWidth = 16; g.lineCap = "butt"; for (let i = 0; i < 40; i++) { const a = mz(A0, A1, i / 40), b = mz(A0, A1, (i + 1.04) / 40); g.strokeStyle = `rgb(${k.mezRgb(rgb("lima"), rgb("grasa"), Math.min(1, i / 26))})`; g.beginPath(); g.arc(0, RELOJ.y, RELOJ.r - 20, a - Math.PI / 2, b - Math.PI / 2); g.stroke(); }
  g.fillStyle = PAL.tinta[1]; g.textAlign = "center"; g.textBaseline = "middle"; const paso = max / 10;
  for (let i = 0; i <= 50; i++) { const a = mz(A0, A1, i / 50), gr = i % 5 === 0; g.save(); g.translate(0, RELOJ.y); g.rotate(a); g.fillRect(gr ? -4 : -2, -(RELOJ.r - 8), gr ? 8 : 4, gr ? 34 : 20); g.restore(); }
  for (let i = 0; i <= 10; i++) { const a = mz(A0, A1, i / 10), r = RELOJ.r - 72; g.font = "800 42px Figtree"; g.fillText(String(Math.round(i * paso)), Math.sin(a) * r, RELOJ.y - Math.cos(a) * r + 2); }
  g.font = "800 40px Figtree"; g.fillStyle = "rgba(20,36,28,0.75)"; g.fillText("kg", 0, RELOJ.y + 116);
  const so = g.createRadialGradient(20, RELOJ.y + 26, RELOJ.r * 0.72, 0, RELOJ.y, RELOJ.r); so.addColorStop(0, "rgba(40,24,0,0)"); so.addColorStop(1, "rgba(40,24,0,0.38)"); g.fillStyle = so; g.beginPath(); g.arc(0, RELOJ.y, RELOJ.r, 0, 6.2832); g.fill();
  return k.fijar(l);
}
// el plato: por detrás (el hueco y el borde de atrás) y por delante (la panza de metal)
function platoDetras(g) { const c = g.createLinearGradient(-350, 0, 350, 0); for (const [u, q] of [[0, "#6b7883"], [0.3, "#dfe7ec"], [0.55, "#8b98a3"], [1, "#3b4751"]]) c.addColorStop(u, q); g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, PLATO.medio, 30, 0, 0, 6.28); g.fill(); g.fillStyle = "rgba(14,22,26,0.55)"; g.beginPath(); g.ellipse(0, 5, PLATO.medio - 16, 21, 0, 0, 6.28); g.fill(); }
function platoDelante(g) {
  const f = (g) => { g.beginPath(); g.ellipse(0, 0, PLATO.medio, 30, 0, 0, Math.PI); g.bezierCurveTo(-330, 46, -180, 62, 0, 62); g.bezierCurveTo(180, 62, 330, 46, PLATO.medio, 0); g.closePath(); };
  g.save(); g.beginPath(); g.moveTo(-PLATO.medio, 0); g.bezierCurveTo(-330, 52, -170, 66, 0, 66); g.bezierCurveTo(170, 66, 330, 52, PLATO.medio, 0); g.ellipse(0, 0, PLATO.medio, 30, 0, 0, Math.PI); g.closePath();
  const c = g.createLinearGradient(-350, 0, 350, 30); for (const [u, q] of [[0, "#8d9aa5"], [0.12, "#ffffff"], [0.3, "#b7c3cc"], [0.52, "#6a7782"], [0.66, "#dce5ea"], [0.84, "#77858f"], [1, "#2c3740"]]) c.addColorStop(u, q); g.fillStyle = c; g.fill(); g.clip();
  const s = g.createLinearGradient(0, 20, 0, 66); s.addColorStop(0, "rgba(10,20,24,0)"); s.addColorStop(1, "rgba(10,20,24,0.5)"); g.fillStyle = s; g.fillRect(-360, 0, 720, 70); g.restore();
  g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineWidth = 4; g.beginPath(); g.ellipse(0, 0, PLATO.medio - 1, 29, 0, 0.12, Math.PI - 0.12); g.stroke();
}
export function bascula(g, { x = 540, y = 1000, e = 1, kilos = 0, max = 10, hunde = 0, luz = 1, encima } = {}) {
  if (!CUERPO.has(max)) CUERPO.set(max, hacer(max));
  g.save(); g.translate(x, y); g.scale(e, e);
  sombraSuelo(g, 10, 640, 430, 46, 0.7);
  g.drawImage(CUERPO.get(max), -W / 2, -90, W, H);
  // la aguja, con su sombra
  const a = angulo(kilos, max);
  for (const s of [1, 0]) { g.save(); g.translate(s * 7, RELOJ.y + s * 11); g.rotate(a); g.beginPath(); g.moveTo(-9, 46); g.lineTo(-5, -RELOJ.r + 44); g.lineTo(0, -RELOJ.r + 22); g.lineTo(5, -RELOJ.r + 44); g.lineTo(9, 46); g.closePath(); g.fillStyle = s ? "rgba(40,24,0,0.3)" : PAL.dolor[1]; g.fill(); if (!s) { g.fillStyle = "rgba(90,10,0,0.45)"; g.beginPath(); g.moveTo(0, 46); g.lineTo(0, -RELOJ.r + 22); g.lineTo(5, -RELOJ.r + 44); g.lineTo(9, 46); g.fill(); } g.restore(); }
  volumen(g, (g) => { g.beginPath(); g.arc(0, RELOJ.y, 24, 0, 6.2832); g.closePath(); }, "metal", { caja: [-24, RELOJ.y - 24, 24, RELOJ.y + 24], contraluz: false });
  // el vidrio del reloj
  g.save(); g.beginPath(); g.arc(0, RELOJ.y, RELOJ.r, 0, 6.2832); g.clip(); g.globalCompositeOperation = "screen"; const v = g.createLinearGradient(-180, RELOJ.y - 200, 60, RELOJ.y + 40); v.addColorStop(0, `rgba(255,255,255,${0.5 * luz})`); v.addColorStop(0.5, `rgba(255,255,255,${0.1 * luz})`); v.addColorStop(0.52, "rgba(255,255,255,0)"); g.fillStyle = v; g.beginPath(); g.moveTo(-260, RELOJ.y - 240); g.lineTo(40, RELOJ.y - 240); g.quadraticCurveTo(-60, RELOJ.y - 40, -230, RELOJ.y + 90); g.closePath(); g.fill(); g.restore();
  // el plato, lo que pesa y el borde de delante
  g.translate(0, hunde); platoDetras(g); if (encima) { g.save(); encima(g); g.restore(); } platoDelante(g);
  g.restore();
}

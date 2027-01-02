// El bíceps hecho una bola (pieza), para cuando alguien sale de frente con el brazo doblado: una sola masa de piel que crece encima del
// brazo, como el de Popeye. Se dibuja después de persona(), con lo que ella devuelve:
//   const r = persona(g, …brazos: [{ h: 76, c: 176, mano: "puno" }, …]); bola(g, r, { G: 4, piel: LOOKS.codigo.piel, t, dentro: agua(t) });
// G: 0,4 normal · 2 fuerte · 4 enorme · 7 absurdo. i: 0 el brazo de la izquierda de la pantalla, 1 el de la derecha.
// lado: -1 la saca hacia el otro lado del hueso (de perfil, mirando a la derecha: i: 0, lado: -1).
// dentro(g, H, L): lo que se ve por dentro, recortado: (0, 0) es el centro de la base, H el alto, L media base; y hacia abajo.
// Devuelve { x, y, H, e }: el centro de la bola y su alto, ya en la pantalla.
import { Path2D } from "@napi-rs/canvas";
import * as k from "#kit";

const { mez } = k, { atan2, cos, sin, max } = Math;
export function bola(g, r, { G = 1, piel, t = 0, i = 0, lado, dentro, sombra = 1 } = {}) {
  const P = (p) => [p.x ?? p[0], p.y ?? p[1]], [ax, ay] = P(r.hombro[i]), [bx, by] = P(r.codo[i]), s = lado ?? (i ? -1 : 1), e = r.e ?? 1, L = 78, H = 34 + 15 * G, w = L * (1 + 0.045 * G), a = atan2(ay - by, s * (ax - bx)), X = mez(ax, bx, 0.68), Y = mez(ay, by, 0.68);
  g.save(); g.translate(X, Y); g.scale(s * e, e); g.rotate(a);
  const f = new Path2D(); f.moveTo(-L, 12); f.bezierCurveTo(-w * 1.2, -H * 0.62, -w * 0.72, -H * 1.1, 0, -H * 1.1); f.bezierCurveTo(w * 0.72, -H * 1.1, w * 1.2, -H * 0.62, L, 12); f.bezierCurveTo(L * 0.55, 34, -L * 0.55, 34, -L, 12); f.closePath();
  // la sombra que echa sobre el brazo
  if (sombra) { g.save(); g.translate(4, 9); for (const q of [1.1, 1.06, 1.02]) { g.save(); g.scale(q, q); g.fillStyle = "rgba(50,14,2,0.13)"; g.fill(f); g.restore(); } g.restore(); }
  let d = g.createRadialGradient(-w * 0.36, -H * 0.8, 3, 0, -H * 0.42, max(w, H) * 1.18); d.addColorStop(0, piel[0]); d.addColorStop(0.34, k.mezColor(piel[0], piel[1], 0.62)); d.addColorStop(0.72, piel[1]); d.addColorStop(1, k.mezColor(piel[1], piel[2], 0.62)); g.fillStyle = d; g.fill(f);
  g.save(); g.clip(f);
  if (dentro) { g.save(); dentro(g, H, L); g.restore(); }
  // el borde se vuelve hacia la sombra, y la luz de detrás le hace un filo
  for (const [W, al] of [[46, 0.05], [34, 0.06], [22, 0.08], [12, 0.1]]) { g.strokeStyle = `rgba(70,22,6,${al})`; g.lineWidth = W; g.stroke(f); }
  g.strokeStyle = "rgba(255,238,214,0.5)"; g.lineWidth = 3.4; g.beginPath(); g.moveTo(-w * 0.93, -H * 0.5); g.bezierCurveTo(-w * 0.7, -H * 1.04, -w * 0.3, -H * 1.07, 0, -H * 1.07); g.stroke(); g.strokeStyle = "rgba(210,255,170,0.34)"; g.beginPath(); g.moveTo(w * 0.42, -H * 1.0); g.bezierCurveTo(w * 0.9, -H * 0.82, w * 1.04, -H * 0.4, L * 0.98, 4); g.stroke(); g.restore();
  // el brillo
  g.save(); g.translate(-w * 0.4, -H * 0.8); g.rotate(-0.5); d = g.createRadialGradient(0, 0, 0, 0, 0, 1); d.addColorStop(0, "rgba(255,255,250,0.85)"); d.addColorStop(0.45, "rgba(255,255,250,0.4)"); d.addColorStop(1, "rgba(255,255,250,0)"); g.scale(w * 0.3, H * 0.13); g.fillStyle = d; g.beginPath(); g.arc(0, 0, 1, 0, 6.2832); g.fill(); g.restore();
  g.restore(); const c = cos(a), n = sin(a), ly = -H * 0.52; return { x: X + s * e * (-ly * n), y: Y + e * ly * c, H, e };
}
// Por dentro, agua: se mece (ola, 0 a 1) y tiene burbujas. nivel: 0 vacío, 1 hasta arriba.
export const agua = (t, { nivel = 0.72, ola = 0.5 } = {}) => (g, H, L) => {
  const W = L * 1.7, y0 = 20 - (H * 1.1 + 20) * nivel, pico = (x) => y0 + ola * 7 * Math.sin(x / 26 + t * 9) + ola * 0.12 * x * Math.sin(t * 7); let d = g.createRadialGradient(0, -H * 0.45, 4, 0, -H * 0.4, Math.max(L, H) * 1.1); d.addColorStop(0, "rgba(226,246,255,0.72)"); d.addColorStop(0.7, "rgba(190,228,250,0.42)"); d.addColorStop(1, "rgba(190,228,250,0)"); g.fillStyle = d; g.fillRect(-W, -H * 1.3, 2 * W, H * 1.3 + 50);
  const f = new Path2D(); f.moveTo(-W, 60); for (let x = -W; x <= W; x += 8) f.lineTo(x, pico(x)); f.lineTo(W, 60); f.closePath(); d = g.createLinearGradient(0, y0, 0, 34); d.addColorStop(0, "rgba(110,205,255,0.94)"); d.addColorStop(0.5, "rgba(40,140,232,0.94)"); d.addColorStop(1, "rgba(16,78,176,0.9)"); g.fillStyle = d; g.fill(f); g.strokeStyle = "rgba(240,252,255,0.95)"; g.lineWidth = 4; g.beginPath(); for (let x = -W; x <= W; x += 8) (x === -W ? g.moveTo(x, pico(x)) : g.lineTo(x, pico(x))); g.stroke();
  const r = k.azar(5); for (let i = 0; i < 9; i++) { const x = (r() * 2 - 1) * L * 0.8, u = (r() + t * (0.5 + 0.5 * r())) % 1, R = 2.5 + 4.5 * r(), y = k.mez(24, pico(x) + R, u); g.strokeStyle = "rgba(235,250,255,0.75)"; g.lineWidth = 1.6; g.fillStyle = "rgba(220,244,255,0.25)"; g.beginPath(); g.arc(x, y, R, 0, 6.2832); g.fill(); g.stroke(); }
};
// Rayitas que saltan alrededor de algo que acaba de crecer. u: 0 a 1.
export function rayitas(g, x, y, R, u, { c = "214,255,110", n = 9, al = 1 } = {}) {
  if (u <= 0 || u >= 1) return; const q = 1 - (1 - u) ** 3; g.save(); g.lineCap = "round"; g.globalAlpha *= al * (1 - u ** 2); for (const [w, a] of [[15, 0.25], [7, 1]]) { g.strokeStyle = `rgba(${c},${a})`; g.lineWidth = w; for (let i = 0; i < n; i++) { const b = Math.PI * (1 + (i + 0.5) / n), r0 = R * (1 + 0.5 * q), r1 = r0 + R * 0.34 * (1 - q * 0.7); g.beginPath(); g.moveTo(x + r0 * Math.cos(b), y + r0 * Math.sin(b)); g.lineTo(x + r1 * Math.cos(b), y + r1 * Math.sin(b)); g.stroke(); } } g.restore();
}

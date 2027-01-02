// El refresco por dentro (pieza): una masa de refresco con la forma que quieras, con sus burbujas; su espuma; la misma espuma en ácido; las gotas.
//   import { burbujeo, espuma, espumaAcida, gotitas, refresco } from "#piezas/refresco.js";
//   refresco(g, (g) => { g.beginPath(); …; g.closePath(); }, { t, v: [0, 300], orilla: 1, caja: [0, 0, 1080, 1920], horizontal: true });
// la función dibuja el contorno (una ola, un chorro, lo que hay en un vaso) · v: hacia dónde corre, en px por segundo · orilla: lo grueso del borde
// ámbar (en un chorro delgado, 0,5) · caja: [x0, y0, x1, y1], lo que ocupa: ahí van los colores y las burbujas, así que ajústala · horizontal: los
// colores van de lado a lado; false, de arriba abajo
//   espuma(g, x, y, r, t, i, al);            un copo; i: cuál (cambia su forma y su giro). La orilla de una ola son 20 o 30 en fila
//   espumaAcida(g, x, y, r, t, i, al);       igual, en violeta: el ácido
//   burbujeo(g, t, v, al, caja, e);          solo las burbujas, encima de otra cosa
//   gotitas(g, [[x, y, tamaño], …], t, al, [luz, sombra]);   gotas que resbalan por algo mojado, desde esos puntos (tamaño: de 0,7 a 1,1)
import * as k from "#kit";

const { azar, lienzo, fijar } = k, { PI, cos, sin } = Math, TAU = PI * 2;
const unaVez = (f) => { let c; return () => (c ||= f()); };

const BURB = unaVez(() => { const N = 760, c = lienzo(N, N), g = c.getContext("2d"), r = azar(21); for (let i = 0; i < 250; i++) { const x = r() * N, y = r() * N, s = 2.5 + 19 * r() ** 3.2; for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) { const X = x + dx, Y = y + dy; if (X < -24 || Y < -24 || X > N + 24 || Y > N + 24) continue; const q = g.createRadialGradient(X - s * 0.2, Y - s * 0.25, s * 0.2, X, Y, s); q.addColorStop(0, "rgba(255,214,160,0.05)"); q.addColorStop(0.72, "rgba(255,196,130,0.16)"); q.addColorStop(0.93, "rgba(255,224,180,0.7)"); q.addColorStop(1, "rgba(255,224,180,0)"); g.fillStyle = q; g.beginPath(); g.arc(X, Y, s, 0, TAU); g.fill(); g.fillStyle = "rgba(255,255,255,0.85)"; g.beginPath(); g.arc(X - s * 0.36, Y - s * 0.4, s * 0.17, 0, TAU); g.fill(); } } return fijar(c); });
export function burbujeo(g, t, [vx, vy] = [0, 300], al = 1, [x0, y0, x1, y1] = [0, 0, 1080, 1920], e = 1) { const N = 760 * e, ox = (((vx * t) % N) + N) % N - N, oy = (((vy * t) % N) + N) % N - N; g.save(); g.globalCompositeOperation = "screen"; g.globalAlpha *= al; for (let x = x0 + ox; x < x1; x += N) for (let y = y0 + oy; y < y1; y += N) if (x + N > x0 && y + N > y0) g.drawImage(BURB(), x, y, N, N); g.restore(); }
export function refresco(g, forma, { t = 0, v = [0, 300], orilla = 1, caja = [0, 0, 1080, 1920], al = 1, horizontal = true } = {}) {
  const [x0, y0, x1, y1] = caja; g.save(); g.globalAlpha *= al; const d = horizontal ? g.createLinearGradient(x0, 0, x1, 0) : g.createLinearGradient(0, y0, 0, y1); for (const [u, c] of horizontal ? [[0, "#8E3A12"], [0.16, "#5A1F0A"], [0.45, "#3A1207"], [0.8, "#4A180A"], [1, "#A04A18"]] : [[0, "#A04A18"], [0.16, "#6A260C"], [0.5, "#3E1408"], [1, "#250B04"]]) d.addColorStop(u, c);
  forma(g); g.fillStyle = d; g.fill(); forma(g); g.clip(); g.lineJoin = "round";
  for (const [w, a, c] of [[120, 0.2, "214,104,34"], [64, 0.3, "238,138,60"], [22, 0.55, "255,186,110"]]) { forma(g); g.lineWidth = w * orilla; g.strokeStyle = `rgba(${c},${a})`; g.stroke(); }
  burbujeo(g, t, v, 0.85, caja); burbujeo(g, t + 3, [v[0] * 0.6, v[1] * 0.6], 0.5, caja, 1.7); g.restore();
}
const COPOS = [1, 2, 3, 4].map((s) => unaVez(() => { const c = lienzo(260, 260), g = c.getContext("2d"), r = azar(s * 13); g.translate(130, 130); const L = Array.from({ length: 44 }, () => { const a = r() * TAU, q = 86 * Math.sqrt(r()); return [cos(a) * q, sin(a) * q * 0.94, 14 + 27 * r() ** 1.6 * (1 - q / 150) * 1.5]; }).sort((a, b) => b[2] - a[2]); for (const [x, y, s_] of L) { const q = g.createRadialGradient(x - s_ * 0.3, y - s_ * 0.36, s_ * 0.08, x, y, s_); q.addColorStop(0, "#FFFFFF"); q.addColorStop(0.55, "#FFF0D8"); q.addColorStop(0.86, "#EBC796"); q.addColorStop(0.97, "#C28F58"); q.addColorStop(1, "rgba(150,92,44,0)"); g.fillStyle = q; g.beginPath(); g.arc(x, y, s_, 0, TAU); g.fill(); g.fillStyle = "rgba(255,255,255,0.9)"; g.beginPath(); g.ellipse(x - s_ * 0.38, y - s_ * 0.42, s_ * 0.17, s_ * 0.11, -0.7, 0, TAU); g.fill(); } return fijar(c); }));
export function espuma(g, x, y, r, t = 0, i = 0, al = 1) { if (r < 1 || al <= 0.01) return; g.save(); g.globalAlpha *= al; g.translate(x, y); g.rotate(i * 1.7 + 0.25 * sin(t * 1.3 + i)); const q = r * 1.36 * (1 + 0.04 * sin(t * 7 + i * 2.1)); g.drawImage(COPOS[((i % 4) + 4) % 4](), -q, -q, 2 * q, 2 * q); g.restore(); }

// la misma espuma, en ácido (violeta)
const COPOSV = COPOS.map((f) => unaVez(() => { const c = lienzo(260, 260), g = c.getContext("2d"); g.drawImage(f(), 0, 0); g.globalCompositeOperation = "source-atop"; const d = g.createLinearGradient(40, 30, 220, 240); d.addColorStop(0, "rgba(214,170,255,0.55)"); d.addColorStop(0.5, "rgba(150,84,246,0.72)"); d.addColorStop(1, "rgba(76,28,150,0.86)"); g.fillStyle = d; g.fillRect(0, 0, 260, 260); return fijar(c); }));
export function espumaAcida(g, x, y, r, t = 0, i = 0, al = 1) { if (r < 1 || al <= 0.01) return; g.save(); g.globalAlpha *= al; g.translate(x, y); g.rotate(i * 1.7 + 0.3 * sin(t * 1.5 + i)); const q = r * 1.36 * (1 + 0.05 * sin(t * 8 + i * 2.1)); g.drawImage(COPOSV[((i % 4) + 4) % 4](), -q, -q, 2 * q, 2 * q); g.restore(); }

// gotas que resbalan por algo mojado: pts, de dónde salen
export function gotitas(g, pts, t, al = 1, c = ["#D9813E", "#7A2C0E"]) { if (al <= 0.01) return; g.save(); g.globalAlpha *= al; for (const [i, [x, y, s]] of pts.entries()) { const u = (t * 0.9 + i * 0.37) % 1, Y = y + 190 * u * u * s, r = (7 + 5 * s) * (1 - 0.3 * u); g.fillStyle = c[1]; g.beginPath(); g.moveTo(x, Y - r * 2.1); g.quadraticCurveTo(x + r * 1.15, Y - r * 0.2, x + r * 0.9, Y + r * 0.3); g.arc(x, Y + r * 0.25, r * 0.92, 0, PI); g.quadraticCurveTo(x - r * 1.15, Y - r * 0.2, x, Y - r * 2.1); g.fill(); g.fillStyle = c[0]; g.beginPath(); g.arc(x - r * 0.1, Y + r * 0.2, r * 0.66, 0, TAU); g.fill(); g.fillStyle = "rgba(255,255,255,0.95)"; g.beginPath(); g.arc(x - r * 0.3, Y - r * 0.05, r * 0.22, 0, TAU); g.fill(); } g.restore(); }

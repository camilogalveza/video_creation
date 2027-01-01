// El cuarto del experimento: la pared con sus rayitas de tiza y la ventana por donde pasan los días. Y los colores de cada pierna.
import * as k from "#kit";
import { LOOKS } from "#piezas/persona.js";

const { mez, suave, tramo } = k, { cos, max, min, sin, PI } = Math;
export const CELESTE = ["#D6F7FF", "#4CC9F5", "#12628F"], NARANJA = ["#FFDDB0", "#FF9330", "#96410A"], LOOK = { ...LOOKS.codigo, medias: [CELESTE, NARANJA] };
// una cuenta a mano: grupos de cinco, el quinto cruzado. fijas: las que ya estaban; cuando: a qué segundo se pinta cada una de las demás
export function tiza(g, x, y, col, fijas, cuando, t, { paso = 34, alto = 118, fila = 176, porFila = 2 } = {}) {
  const r = k.azar(x), N = fijas + cuando.length; g.save(); g.lineCap = "round"; for (let i = 0; i < N; i++) { const u = i < fijas ? 1 : suave(tramo(t, cuando[i - fijas] - 0.02, cuando[i - fijas] + 0.1)), G = Math.floor(i / 5), j = i % 5, X = x + (G % porFila) * (paso * 5 + 26), Y = y + Math.floor(G / porFila) * fila, a = r() * 5 - 2.5, b = r() * 6 - 3, c = r() * 8 - 4; if (u <= 0) continue;
    const P = j < 4 ? [[X + j * paso + a, Y + b], [X + j * paso + a + c, Y + alto + b]] : [[X - 16, Y + alto * 0.78 + b], [X + paso * 3 + 18, Y + alto * 0.2 + b]], fin = [mez(P[0][0], P[1][0], u), mez(P[0][1], P[1][1], u)], nuevo = i >= fijas ? Math.exp(-max(0, t - cuando[i - fijas]) * 3) : 0; if (nuevo > 0.03) k.brillo(g, (P[0][0] + fin[0]) / 2, (P[0][1] + fin[1]) / 2, 90, col, 0.5 * nuevo);
    for (const [w, al, d] of [[15, 0.3, 0], [9, 0.75, 1.4], [4, 0.9, -1.2]]) { g.strokeStyle = `rgba(${col},${al})`; g.lineWidth = w; g.beginPath(); g.moveTo(P[0][0] + d, P[0][1]); g.quadraticCurveTo((P[0][0] + fin[0]) / 2 + d + a, (P[0][1] + fin[1]) / 2, fin[0] + d, fin[1]); g.stroke(); } } g.restore();
}
export function sala(g, t, { suelo = 1560, celeste, naranja, luz = 1 } = {}) {
  let d = g.createLinearGradient(0, 400, 0, suelo); d.addColorStop(0, "#0E2328"); d.addColorStop(0.5, "#1C454B"); d.addColorStop(1, "#27595C"); g.fillStyle = d; g.fillRect(-300, -200, 1700, suelo + 200); 
  // una cuadrícula de medir, pintada en la pared
  for (let i = -3; i <= 13; i++) { g.fillStyle = `rgba(190,240,235,${i % 2 ? 0.05 : 0.12})`; g.fillRect(-30 + i * 96, 300, i % 2 ? 2 : 3, suelo - 300); } for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(190,240,235,${i % 2 ? 0.05 : 0.12})`; g.fillRect(-300, suelo - 62 - i * 96, 1700, i % 2 ? 2 : 3); }
  // el foco que cae sobre el cajón
  d = g.createRadialGradient(600, 1000, 60, 600, 1060, 900); d.addColorStop(0, `rgba(255,226,170,${0.34 * luz})`); d.addColorStop(0.5, `rgba(255,214,150,${0.13 * luz})`); d.addColorStop(1, "rgba(255,210,140,0)"); g.fillStyle = d; g.fillRect(-300, 0, 1700, suelo);
  g.fillStyle = "#14343A"; g.fillRect(-300, suelo - 58, 1700, 58); g.fillStyle = "rgba(200,240,235,0.16)"; g.fillRect(-300, suelo - 60, 1700, 4);
  d = g.createLinearGradient(0, suelo, 0, 1990); d.addColorStop(0, "#5B4636"); d.addColorStop(0.25, "#453327"); d.addColorStop(1, "#160F0B"); g.fillStyle = d; g.fillRect(-300, suelo, 1700, 560); g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(-300, suelo, 1700, 7); g.strokeStyle = "rgba(20,10,5,0.4)"; g.lineWidth = 4; for (let i = -5; i <= 9; i++) { g.beginPath(); g.moveTo(540 + (i - 2) * 190, suelo); g.lineTo(540 + (i - 2) * 420, 2000); g.stroke(); }
  g.save(); g.translate(600, suelo + 90); g.scale(1, 0.24); k.brillo(g, 0, 0, 640, "255,214,150", 0.5 * luz); g.restore();
  if (celeste) tiza(g, 78, 724, "150,232,255", celeste[0], celeste[1], t, { porFila: 1 }); if (naranja) tiza(g, 838, 724, "255,176,98", naranja[0], naranja[1], t, { porFila: 1 });
}

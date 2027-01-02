// «En un experimento, una pierna solo subía escalones y la otra solo bajaba.» (6,86-11,58)
// Un cajón enorme y unas piernas, de la cintura abajo (lo demás, en penumbra). La de la media celeste siempre empuja el cuerpo hacia
// arriba; la de la media naranja siempre lo baja. Como una máquina; en la pared, una rayita de tiza por cada subida y cada bajada.
import * as k from "#kit";
import { v } from "#voz";
import { persona, pisa } from "#piezas/persona.js";
import { sombraSuelo } from "#piezas/pintura.js";
import { CELESTE, NARANJA, LOOK, sala } from "../laboratorio.js";
import { golpe, late, lim } from "../mundo.js";

const { mez, suave, tramo } = k, { max, sin } = Math, F = v.frase(3), T0 = F.inicio - 0.02, Tpi = F.t("pierna"), Tsu = F.t("subía"), Tes = F.t("escalones"), Tot = F.t("otra"), Tba = F.t("bajaba"), FIN = v.frase(4).inicio - 0.02;
export const desde = () => T0;
// φ: por dónde va la máquina. Un ciclo: 0 los dos pies en el suelo · 0,18 pisa el celeste · 0,46 arriba · 0,82 abajo · 1
const φ = k.claves([[T0, 0.02], [T0 + 0.55, 0.47], [T0 + 0.62, 0.52], [T0 + 1.08, 0.95], [Tpi - 0.12, 1.03], [Tpi + 0.06, 1.18], [Tsu - 0.06, 1.2], [Tes + 0.02, 1.47], [Tes + 0.12, 1.5], [Tes + 0.42, 2.0], [Tes + 0.72, 2.48], [Tot + 0.1, 2.52], [Tba - 0.1, 2.56], [Tba + 0.44, 2.83], [FIN, 2.97]]);
export const cuando = (q) => { let a = T0, b = FIN; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (φ(m) < q) a = m; else b = m; } return a; };
export const pisa_ = [0.18, 1.18, 2.18].map(cuando), arriba = [0.46, 1.46, 2.46].map(cuando), abajo = [0.82, 1.82, 2.82].map(cuando), sube = [Tsu - 0.06, Tes], baja = [Tba - 0.1, Tba + 0.44];

const E = 1.08, SUELO = 1640, ALTO = 262, XA = 360, XB = 660;   // el cajón: su borde de arriba, a SUELO − ALTO
export function dibuja(g, t) {
  const f = φ(t), n = Math.floor(f), q = f - n, r = (a, b) => suave(tramo(q, a, b)), sub = r(0.16, 0.45), baj = r(0.52, 0.84), h = sub - baj;
  // los pies: el celeste pisa el cajón y luego vuelve atrás; el naranja sube después y baja el último
  const arco = (u, a) => a * sin(Math.PI * u), c1 = r(0.02, 0.17), c2 = r(0.56, 0.8), n1 = r(0.25, 0.46), n2 = r(0.84, 0.97);
  const pc = [mez(mez(XA - 26, XB - 14, c1), XA - 26, c2), ALTO * (c1 - c2) + arco(c1, 46) * (c1 < 1) + arco(c2, 26) * (c2 > 0)], pn = [mez(mez(XA + 34, XB + 62, n1), XA + 34, n2), ALTO * (n1 - n2) + arco(n1, 40) * (n1 < 1) + arco(n2, 40) * (n2 > 0)];
  const hx = mez(XA + 10, XB + 20, suave(lim(0.15 * c1 + 0.85 * sub)) - suave(lim(baj * 0.88 + 0.12 * n2))) + 4, hy = SUELO - 742 * E - ALTO * h + 16 * sin(Math.PI * lim(sub)) * (sub < 1) + 16 * sin(Math.PI * baj) + 2 * sin(t * 3), g1 = 9 * pisa_.reduce((a, T) => a + golpe(t, T, 9, 9), 0) + 6 * abajo.reduce((a, T) => a + golpe(t, T, 9, 9), 0);
  const empuja = tramo(q, 0.17, 0.24) * (1 - tramo(q, 0.44, 0.52)), frena = tramo(q, 0.52, 0.58) * (1 - tramo(q, 0.82, 0.9)), z = k.claves([[T0, 1.12], [T0 + 0.7, 1.02], [Tpi, 1.03], [Tsu, 1.07], [Tes + 0.1, 1.1], [Tes + 0.4, 1.02], [Tot, 1.03], [Tba, 1.07], [FIN, 1.12]])(t);
  g.save(); g.translate(540, 1220 + g1); g.scale(z, z); g.translate(-540, -1220);
  sala(g, t, { suelo: SUELO, celeste: [3, arriba], naranja: [3, abajo] });
  cajon(g, 520, 962, SUELO - ALTO, SUELO + 36);
  sombraSuelo(g, pc[0], SUELO + 4 - (pc[1] > ALTO * 0.8 ? ALTO : 0), 120, 14, 0.5 * (1 - lim((pc[1] % ALTO) / 120))); sombraSuelo(g, pn[0] + 20, SUELO + 2 - (pn[1] > ALTO * 0.8 ? ALTO : 0), 120, 13, 0.45 * (1 - lim((pn[1] % ALTO) / 120)));
  const p = { gira: [1.2, 0], torso: 5 * empuja + 3 * frena, curva: 3, cabeza: -3, brazos: [{ h: 22 + 26 * empuja, c: 138, mano: "puno", m: 0, biceps: 0.4 }, { h: 44 - 20 * empuja, c: 146, mano: "puno", m: 0, biceps: 0.4 }] }, loc = ([x, a]) => [(x - hx) / E, a];
  // pisa() mide desde el suelo de pie: la cadera sube con hy, así que los pies van relativos a ella
  const base = (hy - (SUELO - 745 * E)) / E; p.piernas = [pisa(p, 0, loc(pc)[0], pc[1] / E + base + 55, { pie: 18 * arco(c1, 1) * (c1 < 1) - 10 * frena }), pisa(p, 1, loc(pn)[0], pn[1] / E + base + 55, { pie: 24 * arco(n1, 1) * (n1 < 1) })];
  persona(g, { x: hx, y: hy, e: E, t, vista: "lado", pose: p, look: LOOK, vida: 0, luces: empuja > 0.02 ? { muslo: [0.95 * empuja, 0], pantorrilla: [0.35 * empuja, 0], color: CELESTE[1] } : frena > 0.02 ? { muslo: [0, 0.95 * frena], pantorrilla: [0, 0.35 * frena], color: NARANJA[1] } : undefined });
  // las estelas: hacia arriba cuando empuja la celeste, hacia abajo cuando frena la naranja
  const tira = (al, col, sg, x0) => { if (al < 0.02) return; g.save(); g.globalCompositeOperation = "screen"; for (let i = 0; i < 9; i++) { const u = (t * 2.1 + i * 0.37) % 1, x = x0 + [-200, -152, 190, 236, -250, 284, 148, -106, 330][i], y = mez(1330, 700, sg > 0 ? u : 1 - u), l = 150 + 60 * sin(i * 2.1), a = al * sin(Math.PI * u) * 0.8, w = 8 + 3 * sin(i * 3.3), d = g.createLinearGradient(0, y, 0, y + sg * l); d.addColorStop(0, `rgba(255,255,255,${a})`); d.addColorStop(0.12, `rgba(${col},${a})`); d.addColorStop(1, `rgba(${col},0)`); g.fillStyle = d; g.beginPath(); g.ellipse(x, y + sg * l / 2, w / 2, l / 2, 0, 0, 6.2832); g.fill(); } g.restore(); };
  tira(empuja * (t < Tot ? 1 : 0.6), "120,225,255", 1, hx); tira(frena, "255,170,90", -1, hx);
  g.restore(); tapa(g);
}
// de la cintura para arriba, en penumbra
export function tapa(g) { const d = g.createLinearGradient(0, 0, 0, 690); d.addColorStop(0, "#04090B"); d.addColorStop(0.68, "rgba(4,10,12,0.97)"); d.addColorStop(0.79, "rgba(4,10,12,0.78)"); d.addColorStop(0.9, "rgba(4,10,12,0.3)"); d.addColorStop(1, "rgba(4,10,12,0)"); g.fillStyle = d; g.fillRect(0, 0, 1080, 690); }
function cajon(g, x0, x1, y0, y1) {
  sombraSuelo(g, (x0 + x1) / 2, y1 + 6, (x1 - x0) * 0.62, 34, 0.7); let d = g.createLinearGradient(x0, y0, x1, y1); d.addColorStop(0, "#DDA468"); d.addColorStop(0.45, "#B87B43"); d.addColorStop(1, "#6E4220"); g.fillStyle = d; k.redondo(g, x0, y0, x1 - x0, y1 - y0, 14); g.fill();
  const H = (y1 - y0 - 30) / 3; for (let i = 0; i < 3; i++) { const y = y0 + 30 + i * H; g.fillStyle = "rgba(60,30,10,0.4)"; g.fillRect(x0, y - 2, x1 - x0, 5); g.fillStyle = "rgba(255,230,180,0.28)"; g.fillRect(x0, y + 3, x1 - x0, 3); g.strokeStyle = "rgba(90,48,18,0.3)"; g.lineWidth = 3; for (let j = 0; j < 3; j++) { const q = y + 18 + j * H * 0.27; g.beginPath(); g.moveTo(x0 + 16, q); g.bezierCurveTo(x0 + 140, q + 10 - 7 * j, x1 - 180, q - 10 + 5 * i, x1 - 16, q + 4); g.stroke(); } }
  g.fillStyle = "rgba(40,18,6,0.5)"; g.beginPath(); g.ellipse((x0 + x1) / 2, y0 + 30 + H * 0.52, 62, 17, 0, 0, 6.2832); g.fill(); g.fillStyle = "rgba(255,226,170,0.35)"; g.beginPath(); g.ellipse((x0 + x1) / 2, y0 + 33 + H * 0.52 + 13, 52, 4, 0, 0, 6.2832); g.fill();
  d = g.createLinearGradient(0, y0 - 8, 0, y0 + 24); d.addColorStop(0, "#56645E"); d.addColorStop(0.3, "#27322D"); d.addColorStop(1, "#0B110E"); g.fillStyle = d; k.redondo(g, x0 - 10, y0 - 6, x1 - x0 + 20, 32, 12); g.fill(); g.fillStyle = "rgba(210,255,120,0.5)"; g.fillRect(x1 + 6, y0 + 2, 3, 20); g.fillStyle = "rgba(255,255,255,0.2)"; g.fillRect(x0, y0 - 3, x1 - x0, 3);
  for (const [x, y] of [[x0 + 24, y0 + 52], [x1 - 24, y0 + 52], [x0 + 24, y1 - 24], [x1 - 24, y1 - 24]]) { g.fillStyle = "rgba(40,18,6,0.6)"; g.beginPath(); g.arc(x, y + 2, 9, 0, 6.2832); g.fill(); g.fillStyle = "#D9DEE0"; g.beginPath(); g.arc(x, y, 7, 0, 6.2832); g.fill(); }
}

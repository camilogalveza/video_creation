// «Parece poquito, pero en la montaña cada grado cuenta: bajas, y hace más calor.»
// La cabina del teleférico, con escarcha, arriba entre las nubes. En «bajas» se descuelga hasta la ciudad y todo se calienta.
import * as k from "#kit";
import { v } from "#voz";
import { sombraSubtitulos } from "#piezas/subtitulos.js";
import { PEND, MEDIA, ladera, montana, cerros, ciudad, nube, cieloBogota } from "../mundo.js";

const { suave: su, tramo: tr, mez: mz } = k;
const f = v.frase(4);
export const desde = (w) => w.frase(4).inicio;
const T0 = f.inicio, Tgrado = f.t("grado");
export const baja = [f.t("bajas") - 0.12, f.t("calor") + 0.15];
const X = (t) => -1340 + 190 * (t - T0 < 0 ? 0 : Math.min(t, baja[0]) - T0) + 190 * 0.3 * k.entra(tr(t, baja[0], baja[0] + 0.9)) + 1560 * su(tr(t, ...baja));
const CX = 540, CY = 900;                                 // el centro de la cabina
const hielo = (() => { const r = k.azar(14); return Array.from({ length: 80 }, () => ({ v: (r() * 3) | 0, l: r(), a: r() * 6.28, s: 14 + r() * 34, b: (r() * 4) | 0 })); })();
const gotas = (() => { const r = k.azar(15); return Array.from({ length: 26 }, () => ({ x: -260 + r() * 520, d: r(), s: 5 + r() * 6 })); })();

const motas = (() => { const r = k.azar(19); return Array.from({ length: 90 }, () => ({ x: r(), y: r(), v: 500 + r() * 900, s: 2 + r() * 4 })); })();

function cabina(g, frio, t) {
  // el brazo que cuelga del cable
  g.fillStyle = "#2a2f38"; g.fillRect(-9, -350, 18, 100); g.save(); g.translate(0, -350); g.rotate(Math.atan(PEND)); k.redondo(g, -92, -20, 184, 34, 12); g.fill(); g.fillStyle = "#8b94a1"; for (const x of [-64, -22, 22, 64]) { g.beginPath(); g.arc(x, -18, 15, 0, 6.28); g.fill(); } g.restore();
  g.fillStyle = "#3b414c"; g.beginPath(); g.moveTo(-150, -232); g.lineTo(-20, -290); g.lineTo(20, -290); g.lineTo(150, -232); g.fill();
  // el cuerpo
  const c = g.createLinearGradient(-290, 0, 290, 0); c.addColorStop(0, "#ff7a5c"); c.addColorStop(0.3, "#e0322a"); c.addColorStop(1, "#7d1216"); g.fillStyle = c; k.redondo(g, -290, -240, 580, 480, 64); g.fill();
  g.fillStyle = "rgba(255,255,255,0.35)"; k.redondo(g, -250, -232, 500, 12, 6); g.fill();
  g.fillStyle = "#f6e7c8"; g.fillRect(-290, 98, 580, 26); g.fillStyle = "rgba(0,0,0,0.25)"; k.redondo(g, -262, 200, 524, 34, 17); g.fill();
  // las ventanas y, dentro, la gente a contraluz
  for (const x of [-258, -80, 98]) {
    const w = 160, q = g.createLinearGradient(x, -200, x + w, 70); q.addColorStop(0, k.mezColor("#ffe9b8", "#c4daee", frio)); q.addColorStop(1, k.mezColor("#e8a552", "#5a7ca3", frio)); g.fillStyle = q; k.redondo(g, x, -196, w, 268, 26); g.fill();
    g.save(); k.redondo(g, x, -196, w, 268, 26); g.clip();
    g.fillStyle = "rgba(30,28,48,0.82)"; const px = x + 80 + (x === -80 ? 14 : -6), py = x === -80 ? -84 : -58; g.beginPath(); g.arc(px, py, 33, 0, 6.28); g.fill(); g.beginPath(); g.moveTo(px - 74, 90); g.quadraticCurveTo(px - 66, py + 42, px, py + 36); g.quadraticCurveTo(px + 66, py + 42, px + 74, 90); g.fill();
    if (x === -258) { g.fillRect(px - 48, py - 24, 96, 9); g.fillRect(px - 26, py - 54, 52, 34); }
    // el vidrio empañado
    g.fillStyle = `rgba(226,240,252,${0.42 * frio})`; g.fillRect(x, -196, w, 268);
    g.restore(); g.fillStyle = "rgba(255,255,255,0.28)"; g.beginPath(); g.moveTo(x + 34, -196); g.lineTo(x + 74, -196); g.lineTo(x + 30, 72); g.lineTo(x + 2, 60); g.lineTo(x + 2, -40); g.fill();
    g.strokeStyle = "#4b0c10"; g.lineWidth = 7; k.redondo(g, x, -196, w, 268, 26); g.stroke();
  }
  // la escarcha: agujas de hielo en los bordes de las ventanas y una capa en el techo
  if (frio > 0.01) {
    g.save(); g.globalAlpha *= frio; g.lineCap = "round";
    for (const q of hielo) { const x0 = [-258, -80, 98][q.v], [x, y] = [[x0 + q.l * 160, -196], [x0 + q.l * 160, 72], [x0, -196 + q.l * 268], [x0 + 160, -196 + q.l * 268]][q.b]; g.strokeStyle = "rgba(255,255,255,0.9)"; g.lineWidth = 3; const ang = [1.57, -1.57, 0, 3.14][q.b] + (q.a - 3.14) * 0.22, L = q.s * (0.5 + 0.5 * frio); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(ang) * L, y + Math.sin(ang) * L); for (const s of [-0.7, 0.7]) { g.moveTo(x + Math.cos(ang) * L * 0.5, y + Math.sin(ang) * L * 0.5); g.lineTo(x + Math.cos(ang) * L * 0.5 + Math.cos(ang + s) * L * 0.34, y + Math.sin(ang) * L * 0.5 + Math.sin(ang + s) * L * 0.34); } g.stroke(); }
    const h = g.createLinearGradient(0, -262, 0, -190); h.addColorStop(0, "#ffffff"); h.addColorStop(1, "#cfe3f6"); g.fillStyle = h; g.beginPath(); g.moveTo(-268, -214); g.quadraticCurveTo(-250, -258, -190, -256); g.lineTo(190, -256); g.quadraticCurveTo(250, -258, 268, -214);
    for (let i = 0; i <= 18; i++) { const x = 268 - i * 29.8; g.lineTo(x - 8, -212 + (i % 3) * 5); g.lineTo(x - 15, -190 + ((i * 7) % 5) * 9 * frio); g.lineTo(x - 22, -212); } g.fill(); g.restore();
  }
}

export function dibuja(g, t) {
  const x = X(t), av = su(tr(t, ...baja)), calor = su(tr(t, baja[0], baja[1])), frio = 1 - su(tr(t, baja[0] + 0.15, baja[1] - 0.2));
  cieloBogota(g, calor);
  k.brillo(g, 230, 640, 1300, "255,190,90", 0.6 * calor);
  // los cerros de lejos suben despacio al bajar; la ciudad crece al fondo
  g.save(); g.translate(860 - 40 * av - 9 * (t - T0), 1480 - 200 * av); g.scale(1.1, 1.1); cerros(g); g.restore();
  g.save(); const e = mz(0.62, 1.05, av); g.translate(mz(820, 735, av), mz(1960, 1500, av)); g.scale(e, e); ciudad(g, calor); g.restore();
  for (let i = 0; i < 9; i++) nube(g, i, ((i * 260 + t * 40) % 1800) - 300, 1330 + (i % 3) * 130 - 1500 * av, 980, 0.95 * (1 - tr(av, 0.35, 0.8)));
  // la ladera de cerca, que pasa por debajo del cable
  const pasa = (p, f2) => { g.save(); g.translate(CX - x * p, CY + 560 - ladera(x) * p); f2(); g.restore(); };
  // las torres del cable
  pasa(1, () => {
    for (const tx of [-900, -60, 1430]) { const y = ladera(tx), top = y - 920; g.strokeStyle = k.mezColor("#4c5a6c", "#5f5a58", calor); g.lineWidth = 15; g.beginPath(); g.moveTo(tx - 70, y + 30); g.lineTo(tx - 16, top); g.lineTo(tx + 16, top); g.lineTo(tx + 70, y + 30); g.stroke(); g.lineWidth = 7; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8, b = (i + 1) / 8, w = (q) => 70 - 54 * q, s = i % 2 ? 1 : -1; g.moveTo(tx + s * w(a), mz(y + 30, top, a)); g.lineTo(tx - s * w(b), mz(y + 30, top, b)); } g.stroke(); g.lineWidth = 18; g.beginPath(); g.moveTo(tx - 74, top - 40 * 0); g.lineTo(tx + 74, top); g.stroke(); }
    montana(g);
  });
  // el aire frío azula la ladera de arriba
  if (calor < 1) { g.fillStyle = `rgba(120,160,215,${0.26 * (1 - calor)})`; g.fillRect(0, 0, 1080, 1920); }
  // el cable y la cabina, que se mece al arrancar y al frenar
  const cy = CY - 370; g.strokeStyle = "#1e232c"; g.lineWidth = 9; g.beginPath(); g.moveTo(-20, cy - 560 * PEND); g.lineTo(1100, cy + 560 * PEND); g.stroke(); g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 2; g.beginPath(); g.moveTo(-20, cy - 560 * PEND - 3); g.lineTo(1100, cy + 560 * PEND - 3); g.stroke();
  const vel = (X(t + 0.05) - X(t - 0.05)) / 0.1, ac = (X(t + 0.1) - 2 * X(t) + X(t - 0.1)) / 0.01;
  g.save(); g.translate(CX, cy); g.rotate(0.02 * Math.sin(t * 2.4) + Math.max(-0.12, Math.min(0.12, ac * 0.000022))); g.translate(0, 350); cabina(g, frio, t);
  // el hielo que se derrite, en gotas
  for (const q of gotas) { const u = t - (baja[0] + 0.25 + q.d * 1.2); if (u < 0 || u > 0.7) continue; g.fillStyle = `rgba(210,236,255,${0.9 * (1 - u / 0.7)})`; g.beginPath(); g.ellipse(q.x - vel * 0.05 * u, 235 + 160 * u + 900 * u * u, q.s * 0.7, q.s * 1.5, 0, 0, 6.28); g.fill(); }
  g.restore();
  // jirones de nube por delante, arriba
  for (let i = 0; i < 5; i++) nube(g, i, ((i * 420 + t * 110) % 2000) - 420, 1500 + (i % 2) * 170 - 1900 * av, 1000, 0.75 * (1 - tr(av, 0.2, 0.6)));
  // el viento helado: motas de hielo que cruzan, hasta que empieza a bajar
  const hi = 1 - tr(av, 0.1, 0.45);
  if (hi > 0) { g.strokeStyle = `rgba(240,248,255,${0.8 * hi})`; g.lineCap = "round"; for (const q of motas) { const x2 = 1180 - ((q.x * 1300 + t * q.v) % 1300), y2 = 520 + ((q.y * 1400 + t * q.v * 0.22) % 1400); g.lineWidth = q.s; g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 + q.v * 0.028, y2 - q.v * 0.006); g.stroke(); } }
  const ve = g.createLinearGradient(0, 0, 0, 600); ve.addColorStop(0, `rgba(14,40,80,${0.46 - 0.2 * calor})`); ve.addColorStop(0.75, `rgba(14,40,80,${0.38 - 0.13 * calor})`); ve.addColorStop(1, "rgba(14,34,70,0)"); g.fillStyle = ve; g.fillRect(0, 0, 1080, 600);
  // lo que se baja y lo que se calienta (0,6 °C por cada 100 m)
  const al = su(tr(t, Tgrado - 0.15, Tgrado + 0.15)), m = Math.round((200 * av) / 5) * 5;
  if (al > 0) k.pastilla(g, 540, 1290, "+" + (m ? k.fmt((m * 0.6) / 100, 1) : "0"), "°C", k.mezRgb("170,215,255", "255,170,80", calor), al, 130);
  if (al > 0) k.etiqueta(g, m ? 325 : 345, 1398, m ? `${m} m más abajo` : "arriba del cerro", "255,255,255", al, 54);
  sombraSubtitulos(g, t);
}

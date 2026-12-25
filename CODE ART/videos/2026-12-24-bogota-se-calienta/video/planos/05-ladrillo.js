// «La otra la ponemos en la ciudad: el asfalto y el ladrillo se tragan el sol de día y lo sueltan de noche.»
// Una calle entre edificios de ladrillo con el sol al fondo: la luz entra en el muro y en el asfalto, que se van poniendo
// al rojo. Anochece y todo ese calor sale en ondas.
import * as k from "#kit";
import { v } from "#voz";
import { sombraSubtitulos } from "#piezas/subtitulos.js";
import { ciudad, cerros, nube } from "../mundo.js";

const { suave: su, tramo: tr, mez: mz } = k;
const f = v.frase(6), T0 = f.inicio;
export const desde = (w) => w.frase(6).inicio;
export const Tasf = f.t("asfalto"), Tlad = f.t("ladrillo"), Ttraga = f.t("tragan"), noche = [f.t("día") + 0.12, f.t("sueltan") + 0.25], suelta = f.t("sueltan") - 0.05;
const VX = 640, VY = 1060;
// (d, y0) de un muro: d es la distancia (1, junto a la cámara) y x0 el muro; y0, la altura a distancia 1
const P = (x0, y0, d) => [VX + (x0 - VX) / d, VY + (y0 - VY) / d];
const IZQ = -330, DER = 1500, ALTO = -2300, BASE = 2000, FONDO = 5.2;
const quad = (g, x0, y0, y1, d0, d1) => { const a = P(x0, y0, d0), b = P(x0, y0, d1), c = P(x0, y1, d1), d = P(x0, y1, d0); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.lineTo(...d); g.closePath(); };

const D0 = 0.86, HIL = 60, HB = (BASE - ALTO) / HIL;     // hiladas de ladrillo
const VENT = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) VENT.push([1.22 + i * 0.62 + i * i * 0.06, ALTO + 560 + j * 900]);
function hacer(modo) {                                    // "dia", "calor" o "ventanas"
  const l = k.lienzo(1080, 1920), g = l.getContext("2d"), r = k.azar(52);
  for (const x0 of [IZQ, DER]) {
    if (modo !== "ventanas") {
      const [ax] = P(x0, 0, D0), [bx] = P(x0, 0, FONDO), m = g.createLinearGradient(ax, 0, bx, 0);
      if (modo === "dia") { m.addColorStop(0, x0 === IZQ ? "#8b7a6d" : "#6a5b58"); m.addColorStop(1, "#b7a595"); } else { m.addColorStop(0, "#ff7a1e"); m.addColorStop(1, "#ffc455"); }
      quad(g, x0, ALTO, BASE, D0, FONDO); g.fillStyle = m; g.fill();
      for (let i = 0; i < HIL; i++) {
        let d = D0 - (i % 2) * 0.12;
        while (d < FONDO) {
          const n = d + 0.235, y = ALTO + i * HB, a = Math.max(d, D0) + 0.012, b = Math.min(n, FONDO) - 0.012, q = r();
          if (b > a) { quad(g, x0, y + 5, y + HB - 5, a, b); const u = tr(d, 1, FONDO); const base = q > 0.66 ? "#b4553a" : q > 0.33 ? "#a2462f" : "#c26848"; g.fillStyle = modo === "dia" ? (x0 === IZQ ? k.mezColor(base, "#ffcf9a", 0.08 + 0.26 * u) : k.mezColor(base, "#3a1a26", 0.34 - 0.28 * u)) : k.mezColor(q > 0.5 ? "#e32c0c" : "#f4501a", "#ff9a30", q * 0.5); g.fill(); }
          d = n;
        }
      }
    }
    for (const [d, y] of VENT) {
      const on = r() > 0.42; quad(g, x0, y - 26, y + 446, d - 0.03, d + 0.37); if (modo === "ventanas") { if (!on) continue; } else { g.fillStyle = modo === "dia" ? "#e8dccb" : "#ffb84d"; g.fill(); }
      quad(g, x0, y, y + 420, d, d + 0.34); const a = P(x0, y, d), b = P(x0, y + 420, d), c = g.createLinearGradient(0, a[1], 0, b[1]);
      if (modo === "ventanas") { c.addColorStop(0, "#fff0bd"); c.addColorStop(1, "#ffb648"); } else { c.addColorStop(0, "#a9d6ef"); c.addColorStop(1, "#2f4d6b"); } g.fillStyle = c; g.fill();
      quad(g, x0, y, y + 420, d + 0.155, d + 0.18); g.fillStyle = "#e8dccb"; g.fill();
    }
  }
  if (modo !== "ventanas") {
    // andenes y asfalto
    const piso = (xa, xb, c0, c1) => { const a = P(xa, BASE, D0), b = P(xb, BASE, D0), c = P(xb, BASE, FONDO), d = P(xa, BASE, FONDO), m = g.createLinearGradient(0, d[1], 0, 1920); m.addColorStop(0, c0); m.addColorStop(1, c1); g.fillStyle = m; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.lineTo(...d); g.closePath(); g.fill(); };
    const dia = modo === "dia"; piso(IZQ, DER, dia ? "#d8c6ae" : "#ffb347", dia ? "#a08f80" : "#ff6a1c"); piso(-60, 1240, dia ? "#8d8482" : "#ffb03a", dia ? "#37343a" : "#d92508");
    for (let i = 0; i < 2600; i++) { const d = D0 + Math.pow(r(), 1.6) * (FONDO - D0), [x, y] = P(-50 + r() * 1280, BASE, d), s = 5 / d; g.fillStyle = dia ? `rgba(${r() > 0.5 ? "255,255,255" : "0,0,0"},0.16)` : `rgba(${r() > 0.5 ? "255,220,120" : "120,0,0"},0.3)`; g.fillRect(x, y, s * 1.6, s); }
    for (let d = D0; d < FONDO; d += 0.62) { const a = P(565, BASE, d), b = P(615, BASE, d), c = P(615, BASE, d + 0.3), e = P(565, BASE, d + 0.3); g.fillStyle = dia ? "#ffd84f" : "#fff0b0"; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.lineTo(...e); g.fill(); }
  }
  return k.fijar(l);
}
let DIA, CAL, VEN;
// los rayos: gotas de luz que salen del sol y entran en el muro o en el asfalto
const luces = (() => { const r = k.azar(61), a = []; for (let i = 0; i < 230; i++) { const q = r(), d = 0.95 + Math.pow(r(), 1.5) * 3.2, suelo = q < 0.45; const t1 = suelo ? mz(Tasf - 0.5, noche[0] + 0.05, r()) : mz(Tlad - 0.5, noche[0] + 0.05, r()); a.push({ t1, dur: 0.42 + r() * 0.2, fin: suelo ? P(-40 + r() * 1260, BASE, d) : P(q < 0.8 ? IZQ : DER, ALTO + 1050 + r() * 3100, d), s: 1 / d }); } return a; })();
export const entran = luces.map((l) => l.t1).sort((a, b) => a - b);
// las ondas de calor que salen de noche
const ondas = (() => { const r = k.azar(62), a = []; for (let i = 0; i < 44; i++) { const suelo = i % 2, d = 1 + r() * 2.4; a.push({ t0: suelta - 0.1 + r() * 0.95, p: suelo ? P(30 + r() * 1150, BASE, d) : P(i % 4 ? IZQ : DER, ALTO + 1500 + r() * 2400, d), h: (360 + r() * 260) / Math.sqrt(d), w: 26 / Math.sqrt(d), dx: suelo ? 0 : i % 4 ? 130 : -130, f: r() * 6 }); } return a; })();

export function dibuja(g, t) {
  DIA ??= hacer("dia"); CAL ??= hacer("calor"); VEN ??= hacer("ventanas");
  const n = su(tr(t, ...noche)), z = 1 + 0.07 * su(tr(t, T0 - 0.2, f.fin));
  g.save(); g.translate(VX, VY); g.scale(z, z); g.translate(-VX, -VY);
  const c = g.createLinearGradient(0, 200, 0, 1150); c.addColorStop(0, k.mezColor("#2583d6", "#080c2a", n)); c.addColorStop(0.7, k.mezColor("#8fd2f2", "#1b1d52", n)); c.addColorStop(1, k.mezColor("#ffe3a0", "#5a2a5e", n)); g.fillStyle = c; g.fillRect(-50, -100, 1200, 2100);
  if (n > 0) { const r = k.azar(3); for (let i = 0; i < 110; i++) { g.fillStyle = `rgba(255,255,255,${n * (0.3 + 0.7 * r())})`; const s = 1.5 + r() * 3; g.fillRect(r() * 1080, r() * 900, s, s); } }
  // el sol, que se pone detrás de los cerros
  const sx = 640, alba = su(tr(t, T0 - 0.35, f.t("ciudad") + 0.3)), sy = mz(mz(1190, 690, alba), 1260, su(tr(t, noche[0] - 0.1, noche[1] - 0.1))), lz = 1 - n;
  const sol = () => { k.brillo(g, sx, sy, 900, "255,190,80", 0.85 * lz); const s = g.createRadialGradient(sx, sy, 0, sx, sy, 78); s.addColorStop(0, "#fffbe6"); s.addColorStop(0.7, "#ffe27a"); s.addColorStop(1, "#ffb52e"); g.fillStyle = s; g.beginPath(); g.arc(sx, sy, 78, 0, 6.2832); g.fill(); };
  sol();
  for (let i = 0; i < 3; i++) nube(g, i, ((i * 330 + t * 22) % 1000) + 60, 780 + i * 60, 420, 0.5 * lz);
  g.save(); g.translate(620, 1205); g.scale(0.36, 0.36); cerros(g); g.translate(20, 40); ciudad(g, 1); g.restore();
  if (n > 0) { g.fillStyle = `rgba(14,12,50,${0.62 * n})`; g.fillRect(330, 850, 640, 420); }
  // el muro y la calle, y encima, ellos mismos al rojo
  g.drawImage(DIA, 0, 0);
  if (n > 0) { g.save(); g.globalAlpha = 0.9 * n; g.globalCompositeOperation = "multiply"; g.fillStyle = "#3a3a78"; g.fillRect(-50, -100, 1200, 2100); g.restore(); }
  // amanece: la calle, todavía azul, se va llenando de luz desde el fondo
  if (alba < 1) { g.save(); g.globalCompositeOperation = "multiply"; g.globalAlpha = 1 - alba; const m = g.createRadialGradient(sx, 1150, 60, sx, 1150, 1250); m.addColorStop(0, "#ffd7a0"); m.addColorStop(0.35, "#c08a9c"); m.addColorStop(1, "#4a4f8c"); g.fillStyle = m; g.fillRect(-50, -100, 1200, 2100); g.restore(); }
  const carga = 0.12 * su(tr(t, Tasf - 0.3, Ttraga)) + 0.6 * su(tr(t, Ttraga - 0.1, noche[0] + 0.1)), al = Math.max(0, carga * (1 - 0.22 * su(tr(t, suelta + 0.4, f.fin + 0.4))) + 0.04 * Math.sin(t * 6) * n);
  g.save(); g.globalAlpha = al; g.drawImage(CAL, 0, 0); g.restore();
  if (n > 0) { g.save(); g.globalAlpha = n; g.drawImage(VEN, 0, 0); g.restore(); }
  k.brillo(g, -40, 1100, 1300, "255,90,20", 0.5 * al * (0.4 + n)); k.brillo(g, 640, 1980, 1700, "255,90,20", 0.34 * al * (0.4 + n));
  // la luz que entra
  g.save(); g.globalCompositeOperation = "lighter"; g.lineCap = "round";
  for (const q of luces) {
    const u = (t - (q.t1 - q.dur)) / q.dur; if (u < 0) continue;
    if (u < 1) { const e = u * u, e0 = Math.max(0, u - 0.16) ** 2, x = mz(sx, q.fin[0], e), y = mz(690, q.fin[1], e), x0 = mz(sx, q.fin[0], e0), y0 = mz(690, q.fin[1], e0); g.strokeStyle = `rgba(255,216,110,${0.85 * tr(u, 0, 0.2)})`; g.lineWidth = 3 + 11 * q.s * e; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); g.stroke(); }
    else { const w = (t - q.t1) / 0.4; if (w < 1) k.brillo(g, q.fin[0], q.fin[1], 330 * q.s * (0.5 + w), "255,130,40", 0.9 * (1 - w)); }
  }
  // las ondas que salen: rizos naranjas que suben y se separan del muro
  for (const o of ondas) {
    const u = (t - o.t0) / 1.25; if (u < 0 || u > 1) continue; const a = Math.sin(Math.PI * u) * (1 - tr(t, f.fin - 0.2, f.fin + 0.06)), N = 26;
    for (const [lw, col] of [[15, `rgba(255,90,20,${0.32 * a})`], [6, `rgba(255,205,120,${0.85 * a})`]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (let i = 0; i <= N; i++) { const s = i / N, yy = o.p[1] - 60 - 260 * u - s * o.h * 0.75, xx = o.p[0] + o.dx * u + Math.sin(s * 9 + o.f - t * 7) * o.w; if (i) g.lineTo(xx, yy); else g.moveTo(xx, yy); } g.stroke(); }
  }
  g.restore(); g.restore();
  const ve = g.createLinearGradient(0, 0, 0, 620); ve.addColorStop(0, "rgba(10,20,50,0.5)"); ve.addColorStop(0.75, "rgba(10,20,50,0.42)"); ve.addColorStop(1, "rgba(10,20,50,0)"); g.fillStyle = ve; g.fillRect(0, 0, 1080, 620);
  sombraSubtitulos(g, t);
}

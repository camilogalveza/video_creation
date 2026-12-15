// «Y en el dashboard de promociones se ve cuánto mejora el país.»
// - Corte en «Y»: el monitor; en «dashboard» se enciende el dashboard de promociones (dibujado: el creador no tiene
//   capturas todavía). Sin cifras: solo la tendencia.
// - «promociones»: las barras del ROI suben una a una y la línea del volumen las sigue.
// - «mejora»: la última barra brilla, sale la flecha verde y la cámara se acerca a ella. Reposa antes del corte.
import * as k from "#kit";
import { v } from "#voz";
import { fondo } from "#piezas/celular.js";
import { sombraSubtitulos } from "#piezas/subtitulos.js";
import { monitor } from "../mundo.js";

const f10 = v.frase(10);
export const desde = f10.inicio;
export const entrada = "corte";

const { suave: su, tramo: tr, mez, entra } = k;
const Ti = f10.inicio, Tdas = f10.t("dashboard"), Tpro = f10.t("promociones"), Tmej = f10.t("mejora"), Tfin = f10.fin;
const W = 960, H = 810, MX = 540, MY = 1120;
const ALTO = [0.24, 0.3, 0.28, 0.45, 0.62, 0.86]; // las barras, de menos a más
const VOL = [0.18, 0.22, 0.26, 0.4, 0.55, 0.74];
const CX0 = 110, CPASO = 135, BW = 78, BASE = 700, TOPE = 470; // el gráfico, en coordenadas de la pantalla
const sube = (t, i) => entra(tr(t, Tpro - 0.1 + i * 0.16, Tpro + 0.45 + i * 0.16));

function pantalla(p, t) {
  const enc = su(tr(t, Tdas - 0.15, Tdas + 0.25));
  p.fillStyle = "#0b0f17"; p.fillRect(0, 0, W, H);
  p.save(); p.globalAlpha = enc;
  // la barra de arriba
  p.fillStyle = "#141b28"; p.fillRect(0, 0, W, 96);
  p.fillStyle = "#ffffff"; p.font = "800 40px Figtree"; p.textAlign = "left"; p.textBaseline = "middle";
  p.fillText("Dashboard de promociones", 36, 50);
  k.redondo(p, W - 210, 26, 176, 48, 24); p.fillStyle = "#ffd400"; p.fill();
  p.fillStyle = "#141414"; p.font = "800 26px Figtree"; p.textAlign = "center"; p.fillText("Colombia", W - 122, 51);
  // dos fichas: ROI y volumen, con su flecha
  [["ROI promocional", "255,214,90"], ["Uplift de volumen", "90,220,255"]].forEach(([tx, c], i) => {
    const x = 36 + i * 452, y = 124;
    k.redondo(p, x, y, 432, 120, 18); p.fillStyle = "#141b28"; p.fill();
    p.fillStyle = `rgb(${c})`; p.fillRect(x, y + 20, 6, 80);
    p.fillStyle = "#c9d2e0"; p.font = "700 30px Figtree"; p.textAlign = "left"; p.fillText(tx, x + 30, y + 46);
    const fl = su(tr(t, Tpro + 0.6 + i * 0.2, Tpro + 1.0 + i * 0.2));
    p.save(); p.globalAlpha = enc * fl; p.translate(x + 380, y + 62);
    p.fillStyle = "#3ddc78"; p.beginPath(); p.moveTo(0, -26); p.lineTo(22, 2); p.lineTo(8, 2); p.lineTo(8, 26); p.lineTo(-8, 26); p.lineTo(-8, 2); p.lineTo(-22, 2); p.closePath(); p.fill();
    p.restore();
    // una línea pequeña que sube
    p.strokeStyle = `rgba(${c},0.9)`; p.lineWidth = 4; p.beginPath();
    for (let j = 0; j <= 20; j++) { const u = j / 20, yy = y + 96 - 18 * u * u * sube(t, 5) - 3 * Math.sin(u * 9); j ? p.lineTo(x + 30 + u * 300, yy) : p.moveTo(x + 30, yy); }
    p.stroke();
  });
  // el gráfico
  p.fillStyle = "#8a95a6"; p.font = "700 28px Figtree"; p.textAlign = "left"; p.fillText("ROI por mes", 36, 300);
  p.strokeStyle = "rgba(255,255,255,0.08)"; p.lineWidth = 2;
  for (let j = 0; j < 4; j++) { const yy = BASE - j * 120; p.beginPath(); p.moveTo(40, yy); p.lineTo(W - 40, yy); p.stroke(); }
  const brilla = su(tr(t, Tmej - 0.1, Tmej + 0.3));
  ALTO.forEach((a, i) => {
    const h = a * TOPE * sube(t, i), x = CX0 + i * CPASO;
    const ult = i === ALTO.length - 1;
    if (ult) k.brillo(p, x + BW / 2, BASE - h / 2, 420, "verde", 0.7 * brilla);
    const bg = p.createLinearGradient(0, BASE - h, 0, BASE);
    bg.addColorStop(0, ult ? k.mezColor("#ffd45a", "#6dff9a", brilla) : "#ffd45a"); bg.addColorStop(1, ult ? k.mezColor("#a8740c", "#1f9f4f", brilla) : "#a8740c");
    k.redondo(p, x, BASE - h, BW, h, 12); p.fillStyle = bg; p.fill();
  });
  // la línea del volumen, sobre las barras
  p.strokeStyle = "#5adcff"; p.lineWidth = 6; p.lineJoin = "round"; p.beginPath();
  VOL.forEach((a, i) => { const x = CX0 + i * CPASO + BW / 2, y = BASE - a * TOPE * sube(t, i); i ? p.lineTo(x, y) : p.moveTo(x, y); });
  p.stroke();
  VOL.forEach((a, i) => { const x = CX0 + i * CPASO + BW / 2, y = BASE - a * TOPE * sube(t, i); p.fillStyle = "#0b0f17"; p.beginPath(); p.arc(x, y, 10, 0, Math.PI * 2); p.fill(); p.strokeStyle = "#5adcff"; p.lineWidth = 5; p.stroke(); });
  // la leyenda
  p.font = "700 26px Figtree"; p.textAlign = "left";
  p.fillStyle = "#ffd45a"; p.fillRect(40, 748, 26, 26); p.fillStyle = "#c9d2e0"; p.fillText("ROI", 78, 762);
  p.fillStyle = "#5adcff"; p.fillRect(190, 758, 40, 6); p.fillStyle = "#c9d2e0"; p.fillText("Uplift de volumen", 242, 762);
  p.restore();
  k.brillo(p, W / 2, H / 2, 1100, "cian", 0.4 * k.pulso(t, Tdas, 0.1));
}

export function dibuja(g, t) {
  fondo(g, 540, 1000, 0.25);
  // la cámara: quieta y, en «mejora», se acerca a la última barra
  const ac = su(tr(t, Tmej - 0.1, Tmej + 0.7));
  const bx = MX - W / 2 + CX0 + 5 * CPASO + BW / 2, by = MY - H / 2 + BASE - ALTO[5] * TOPE * 0.5;
  const Z = mez(0.92, 0.96, su(tr(t, Ti, Tmej))) * mez(1, 1.35, ac);
  const fx = mez(MX, bx, ac * 0.6), fy = mez(MY + 40, by, ac * 0.6);
  g.save(); g.translate(540, mez(1000, 1060, ac)); g.scale(Z, Z); g.translate(-fx, -fy);
  monitor(g, MX, MY, W, H, (p) => pantalla(p, t));
  // «mejora»: la flecha verde grande junto a la última barra
  const fl = tr(t, Tmej, Tmej + 0.5);
  if (fl > 0) {
    const e = entra(fl), x = bx + 10, y = mez(by + 120, by - 210, e);
    g.save(); g.globalAlpha = Math.min(1, fl * 3); g.translate(x, y);
    k.brillo(g, 0, 0, 320, "verde", 0.7);
    g.fillStyle = "#3ddc78"; g.beginPath(); g.moveTo(0, -80); g.lineTo(64, -6); g.lineTo(26, -6); g.lineTo(26, 70); g.lineTo(-26, 70); g.lineTo(-26, -6); g.lineTo(-64, -6); g.closePath(); g.fill();
    g.strokeStyle = "rgba(255,255,255,0.6)"; g.lineWidth = 4; g.stroke();
    g.restore();
  }
  g.restore();
  sombraSubtitulos(g, t);
}

export const momentos = { dashboard: Tdas + 0.3, sube: ALTO.map((a, i) => Tpro + 0.2 + i * 0.16), barras: Tpro + 1.3, mejora: Tmej + 0.5, reposo: Tfin };

// «Imagínense si todas nuestras decisiones las tomáramos con datos reales, y no por intuición.»
// - Corte en «Imagínense»: una moneda lanzada al aire (cara o sello: la intuición) sube girando.
// - «datos»: se congela de frente, destello cian; se encoge y se va a la punta de una gráfica que sube (barras y línea),
//   con la flecha verde en «reales».
// - «no por intuición»: otra moneda, gris, cae girando fuera del cuadro.
// - Al final, el nombre del proyecto. Reposa hasta el final.
import * as k from "#kit";
import { v } from "#voz";
import { sombraSubtitulos } from "#piezas/subtitulos.js";
import { boveda, moneda } from "../mundo.js";

const f12 = v.frase(13);
export const desde = f12.inicio;
export const entrada = "corte";
const f14 = v.frase(14), T14 = f14.inicio, Tpar = f14.t("pareto"), Tage = f14.t("agentes"), Tmaz = f14.t("maz");

const { suave: su, tramo: tr, mez, entra } = k;
const Ti = f12.inicio, Tdat = f12.t("datos"), Trea = f12.t("reales"), Tno = f12.t("no"), Tint = f12.t("intuicion"), Tfin = f12.fin;

const X0 = 170, X1 = 880, BASE = 1560, TIP = { x: 880, y: 880 };
const PUNTOS = [0.08, 0.18, 0.15, 0.36, 0.52, 0.7, 1].map((a, i, A) => ({ x: mez(X0, X1, i / (A.length - 1)), y: mez(BASE - 40, TIP.y, a) }));

// dónde va la moneda lanzada: sube con su arco y casi se para arriba
function lanzada(t) {
  const u = tr(t, Ti, Tdat);
  const y = 1850 - 1000 * (1 - Math.pow(1 - Math.min(1, u * 1.25), 2)) + 60 * Math.max(0, u - 0.8) / 0.2 * 0;
  return { x: 540 + 30 * Math.sin(u * 3), y };
}

export function dibuja(g, t) {
  const fr = su(tr(t, Tdat - 0.1, Tdat + 0.6));
  boveda(g, 1100, 0.8, fr);
  // la cuadrícula de datos, que se enciende en «datos»
  if (fr > 0) {
    g.save(); g.globalAlpha = 0.5 * fr; g.strokeStyle = "rgba(90,200,255,0.25)"; g.lineWidth = 2;
    for (let x = 120; x <= 960; x += 84) { g.beginPath(); g.moveTo(x, 760); g.lineTo(x, BASE); g.stroke(); }
    for (let y = BASE; y >= 760; y -= 100) { g.beginPath(); g.moveTo(120, y); g.lineTo(960, y); g.stroke(); }
    g.restore();
  }
  // la gráfica: las barras y la línea crecen de izquierda a derecha
  const ug = tr(t, Tdat + 0.1, Trea + 0.4);
  if (ug > 0) {
    const n = PUNTOS.length;
    PUNTOS.forEach((p, i) => {
      const ui = entra(tr(ug, i / n * 0.8, i / n * 0.8 + 0.3)), h = (BASE - p.y) * ui;
      if (h <= 0) return;
      const bg = g.createLinearGradient(0, BASE - h, 0, BASE); bg.addColorStop(0, i === n - 1 ? "#6dff9a" : "#ffd45a"); bg.addColorStop(1, i === n - 1 ? "#1f9f4f" : "#a8740c");
      k.redondo(g, p.x - 36, BASE - h, 72, h, 12); g.globalAlpha = 0.9; g.fillStyle = bg; g.fill(); g.globalAlpha = 1;
    });
    // la línea
    const L = ug * (n - 1);
    g.save(); g.strokeStyle = "#5adcff"; g.lineWidth = 10; g.lineJoin = "round"; g.lineCap = "round";
    k.brillo(g, mez(X0, X1, ug), mez(BASE - 40, TIP.y, ug), 300, "cian", 0.5);
    g.beginPath(); g.moveTo(PUNTOS[0].x, PUNTOS[0].y);
    for (let i = 1; i <= Math.floor(L); i++) g.lineTo(PUNTOS[i].x, PUNTOS[i].y);
    const f = L - Math.floor(L), i0 = Math.floor(L);
    if (i0 < n - 1) g.lineTo(mez(PUNTOS[i0].x, PUNTOS[i0 + 1].x, f), mez(PUNTOS[i0].y, PUNTOS[i0 + 1].y, f));
    g.stroke(); g.restore();
  }
  // la moneda: lanzada, girando; en «datos» se congela de frente y vuela a la punta de la gráfica
  {
    const p = lanzada(t), congela = tr(t, Tdat - 0.15, Tdat + 0.1), va = su(tr(t, Tdat + 0.25, Trea + 0.35));
    const giro = (t - Ti) * 13 * (1 - congela) + Math.round(((Tdat - Ti) * 13) / Math.PI) * Math.PI * congela;
    const x = mez(p.x, TIP.x, va), y = mez(p.y, TIP.y - 20, va) - Math.sin(va * Math.PI) * 120, r = mez(150, 52, va);
    moneda(g, x, y, r, giro, 0.15 * Math.sin((t - Ti) * 4) * (1 - congela), 0, 0.5 + 0.4 * k.pulso(t, Tdat, 0.15));
    k.fogonazo(g, p.x, p.y, (t - Tdat) / 0.7, 900, "150,230,255");
    // la flecha verde en «reales»
    const ua = tr(t, Trea, Trea + 0.5);
    if (ua > 0) {
      g.save(); g.globalAlpha = Math.min(1, ua * 3); g.translate(TIP.x, TIP.y - 150 - 60 * entra(ua));
      k.brillo(g, 0, 0, 300, "verde", 0.7);
      g.fillStyle = "#3ddc78"; g.beginPath(); g.moveTo(0, -70); g.lineTo(56, -6); g.lineTo(22, -6); g.lineTo(22, 60); g.lineTo(-22, 60); g.lineTo(-22, -6); g.lineTo(-56, -6); g.closePath(); g.fill();
      g.strokeStyle = "rgba(255,255,255,0.6)"; g.lineWidth = 4; g.stroke(); g.restore();
    }
  }
  // «no por intuición»: una moneda gris cae girando y se va
  const uc = tr(t, Tno - 0.1, Tint + 0.9);
  if (uc > 0 && uc < 1) {
    const x = mez(260, 150, uc), y = mez(760, 2100, uc * uc);
    moneda(g, x, y, 95, (t - Tno) * 11, uc * 2, 1, 0);
  }
  // «Esto es PARETO»: la gráfica se apaga detrás y entra el nombre en grande
  const os = su(tr(t, T14 - 0.1, Tpar));
  if (os > 0) { g.fillStyle = `rgba(3,8,16,${0.72 * os})`; g.fillRect(0, 0, 1080, 1920); }
  const up = tr(t, Tpar - 0.08, Tpar + 0.45);
  if (up > 0) {
    const s = mez(1.5, 1, entra(up));
    g.save(); g.globalAlpha = Math.min(1, up * 3); g.translate(540, 1080); g.scale(s, s);
    k.brillo(g, 0, 0, 1100, "255,200,90", 0.55 + 0.35 * k.pulso(t, Tpar + 0.1, 0.2));
    g.font = "900 230px Figtree"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = "rgba(60,30,0,0.6)"; g.fillText("PARETO", 6, 12);
    const tg = g.createLinearGradient(0, -110, 0, 110); tg.addColorStop(0, "#fff6c4"); tg.addColorStop(0.45, "#ffd34d"); tg.addColorStop(1, "#c98a12");
    g.fillStyle = tg; g.fillText("PARETO", 0, 0);
    g.restore();
  }
  const ua = su(tr(t, Tage - 0.1, Tage + 0.3));
  k.pastilla(g, 540, 1290, "Agentes promocionales", "", "150,220,255", ua, 70);
  k.etiqueta(g, 540 - 60, 1385, "MAZ", "150,220,255", su(tr(t, Tmaz - 0.1, Tmaz + 0.2)), 46);
  sombraSubtitulos(g, t);
}

export const momentos = { lanzada: Ti + 0.8, arriba: Tdat - 0.3, datos: Tdat + 0.2, grafica: Trea + 0.4, intuicion: Tint + 0.3, pareto: Tpar + 0.5, final: f14.fin + 0.4 };

// «Ya van dos pilotos productivos. En el de Colombia, el 74 % de la inversión que no funcionaba pasó a promociones que
// sí venden.»
// - Corte en «Ya»: la bóveda. En «dos» y «pilotos» caen dos medallas; en «productivos», la palomita verde.
// - «Colombia»: las medallas se van; entra una caja de vidrio, «Piloto Colombia», llena de monedas grises (la inversión
//   del piloto que no funcionaba). Es el piloto, no el país: el país va en el plano siguiente.
// - «74»: una ola dorada voltea a oro el 74 % de las monedas, de abajo arriba; la cifra corre a 74 %.
// - «promociones que sí venden»: etiquetas verdes sobre el oro. Reposa antes del corte.
import * as k from "#kit";
import { v } from "#voz";
import { sombraSubtitulos } from "#piezas/subtitulos.js";
import { boveda, moneda, etiquetaPromo, rejilla, monedita } from "../mundo.js";

const f = v.frase(11);
export const desde = f.inicio;
export const entrada = "corte";

const { suave: su, tramo: tr, mez, entra } = k;
const Ti = f.inicio, Tdos = f.t("two"), Tpil = f.t("productive"), Tprod = f.t("pilots"), Tcol = f.t("colombias"),
  T74 = f.t("74"), Tinv = f.t("investment"), Tpro = f.t("promotions"), Tven = f.t("sell"), Tfin = f.fin;

// la caja de vidrio
const BX = 330, BY = 90, BW = 620, BH = 700, CXB = BX + BW / 2; // (a pantalla ancha: la caja a la izquierda, la cifra a la derecha)
const MON = rejilla((x, y) => x > BX + 24 && x < BX + BW - 24 && y > BY + 40 && y < BY + BH - 22, 11);
const N74 = Math.round(MON.length * 0.74), NIVEL = MON[N74 - 1].y;

function medalla(g, x, y, s, n, ok, al) {
  if (al <= 0.01) return;
  const A = g.globalAlpha; g.save(); g.globalAlpha = A * al; g.translate(x, y); g.scale(s, s);
  k.brillo(g, 0, 0, 520, ok > 0.5 ? "verde" : "255,200,90", 0.35 + 0.3 * ok);
  for (const l of [-1, 1]) { g.fillStyle = l < 0 ? "#1f6fd1" : "#ffd400"; g.beginPath(); g.moveTo(l * 30, 60); g.lineTo(l * 95, 230); g.lineTo(l * 55, 210); g.lineTo(l * 30, 250); g.lineTo(l * -10, 90); g.closePath(); g.fill(); }
  moneda(g, 0, 0, 130, 0, 0, 0, 0);
  g.fillStyle = "rgba(255,246,200,0.95)"; g.fillRect(-105, -30, 210, 60);
  g.fillStyle = "#3a2204"; g.font = "900 46px Figtree"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(`Pilot ${n}`, 0, 2);
  if (ok > 0) {
    g.save(); g.translate(92, -92); g.scale(ok, ok);
    g.fillStyle = "#1fbf5a"; g.beginPath(); g.arc(0, 0, 48, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#fff"; g.lineWidth = 11; g.lineCap = "round"; g.lineJoin = "round";
    g.beginPath(); g.moveTo(-20, 1); g.lineTo(-6, 16); g.lineTo(21, -14); g.stroke(); g.restore();
  }
  g.restore();
}

export function dibuja(g, t) {
  boveda(g, 560, 0.8);
  // las medallas
  const sale = su(tr(t, Tcol - 0.3, Tcol + 0.2));
  [[760, Tdos], [1160, Tpil]].forEach(([x, tc], i) => {
    const u = tr(t, tc - 0.1, tc + 0.35);
    if (u <= 0 || sale >= 1) return;
    const y = mez(-300, 430, entra(u)) - sale * 800, ok = entra(tr(t, Tprod + i * 0.18, Tprod + i * 0.18 + 0.3));
    medalla(g, x, y, 1.05, i + 1, ok, 1 - sale);
  });
  // la caja del piloto
  const ub = su(tr(t, Tcol - 0.1, Tcol + 0.4));
  if (ub > 0) {
    const Zc = mez(0.85, 1, ub) * mez(1, 1.06, su(tr(t, T74 + 1.2, Tfin)));
    g.save(); g.globalAlpha = ub; g.translate(CXB, 450); g.scale(Zc, Zc); g.translate(-CXB, -450);
    k.brillo(g, CXB, 450, 1100, "255,190,90", 0.3);
    g.save(); g.shadowColor = "rgba(0,0,0,0.6)"; g.shadowBlur = 50; g.shadowOffsetY = 24;
    k.redondo(g, BX, BY, BW, BH, 40); g.fillStyle = "rgba(20,14,10,0.92)"; g.fill(); g.restore();
    g.save(); k.redondo(g, BX, BY, BW, BH, 40); g.clip();
    MON.forEach((m, i) => {
      const ap = entra(tr(t, Tcol + m.d * 0.45, Tcol + m.d * 0.45 + 0.3));
      const oro = i < N74 ? tr(t, T74 + (i / N74) * 1.15, T74 + (i / N74) * 1.15 + 0.3) : 0;
      monedita(g, m, oro, ap);
    });
    // la ola dorada
    const uo = tr(t, T74, T74 + 1.45);
    if (uo > 0 && uo < 1) {
      const yo = mez(MON[0].y + 30, NIVEL - 20, uo);
      g.save(); g.globalCompositeOperation = "lighter";
      const og = g.createLinearGradient(0, yo - 90, 0, yo + 40); og.addColorStop(0, "rgba(255,220,120,0)"); og.addColorStop(0.7, "rgba(255,220,120,0.55)"); og.addColorStop(1, "rgba(255,220,120,0)");
      g.fillStyle = og; g.fillRect(BX, yo - 90, BW, 130); g.restore();
    }
    // el vidrio
    const vg = g.createLinearGradient(BX, BY, BX + BW, BY + BH); vg.addColorStop(0, "rgba(255,255,255,0.16)"); vg.addColorStop(0.3, "rgba(255,255,255,0)"); vg.addColorStop(1, "rgba(255,255,255,0.05)");
    g.fillStyle = vg; g.fillRect(BX, BY, BW, BH);
    g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(BX + 40, BY + 30, 26, BH - 60);
    g.restore();
    k.redondo(g, BX, BY, BW, BH, 40); g.strokeStyle = "rgba(255,226,150,0.95)"; g.lineWidth = 7; g.stroke();
    // la placa
    k.redondo(g, CXB - 230, BY + BH - 6, 460, 84, 22); g.fillStyle = "#2a1a0a"; g.fill(); g.strokeStyle = "rgba(255,226,150,0.95)"; g.lineWidth = 4; g.stroke();
    g.fillStyle = "#ffe29a"; g.font = "900 46px Figtree"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("Colombia pilot", CXB, BY + BH + 37);
    g.restore();
  }
  // «promociones que sí venden»: etiquetas verdes sobre el oro
  const az = k.azar(11);
  for (let i = 0; i < 14; i++) {
    const m = MON[Math.floor(az() * N74 * 0.95)], tc = Tpro - 0.1 + i * 0.08, u = tr(t, tc, tc + 0.3), ang = (az() - 0.5) * 0.6;
    if (u > 0) etiquetaPromo(g, m.x, m.y - 10 - 30 * entra(u), 120 * entra(u), ang, "%", "verde", 1);
  }
  // la cifra
  const n = Math.round(74 * su(tr(t, T74, T74 + 1.4))), al = su(tr(t, T74 - 0.15, T74 + 0.1));
  k.pastilla(g, 1430, 380, `${n} %`, "", "255,214,90", al, 150);
  k.etiqueta(g, 1430 - 380, 500, "of the investment that wasn't working", "255,226,150", al * su(tr(t, Tinv - 0.2, Tinv + 0.1)), 40);
  sombraSubtitulos(g, t);
}

export const momentos = { medallas: Tpil + 0.4, caen: [Tdos + 0.3, Tpil + 0.3], cuenta: T74, productivos: Tprod + 0.6, caja: Tcol + 0.5, cifra: T74 + 1.5, inversion: Tinv + 0.4, venden: Tven + 0.3, reposo: Tfin };

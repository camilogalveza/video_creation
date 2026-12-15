// «Luego arman un resumen de cada regional y se lo mandan por correo al equipo de negocio.»
// - «Luego»: el monitor con el reporte blanco por regional (clip del creador), que baja.
// - «regional»: sale en grande la fila de cifras del reporte (inversión, ROI contra el año pasado, ROI contra L3M).
// - «mandan»: el reporte se dobla en un sobre que sale de la pantalla; «correo»: el sobre se abre y sale el correo
//   (su asunto, el cuerpo real y los tres entregables en grande). Reposa antes del corte.
import * as k from "#kit";
import { v } from "#voz";
import { sombraSubtitulos } from "#piezas/subtitulos.js";
import { monitor, cargar, clip, fondoAncho } from "../mundo.js";
import { loadImage } from "@napi-rs/canvas";
import { readFileSync } from "node:fs";

await cargar("regional");
const img = (n) => loadImage(readFileSync(new URL(`../../datos/${n}`, import.meta.url)));
const KPI = await img("kpi-regional.png"), CUERPO = await img("correo-cuerpo.png");

const f8 = v.frase(8);
export const desde = f8.inicio;
export const entrada = "corte";

const { suave: su, tramo: tr, mez, entra } = k;
const Ti = f8.inicio, Tres = f8.t("summary"), Treg = f8.t("region"), Tman = f8.t("and"), Tco = f8.t("email"),
  Teq = f8.t("business"), Tneg = f8.t("team"), Tfin = f8.fin;
const W = 960, H = 810, MX = 540, MY = 1120;

function pantalla(p, t) {
  const im = clip("regional", (t - Ti) * 1.1), w = W, h = im.height * w / im.width;
  p.fillStyle = "#ffffff"; p.fillRect(0, 0, W, H);
  p.drawImage(im, 0, 0, w, h);
  k.brillo(p, W / 2, H / 2, 1100, "cian", 0.35 * k.pulso(t, Tres, 0.1));
}

// el sobre, centrado en (x, y), de ancho w; abre: de 0 (cerrado) a 1 (la solapa arriba)
function sobre(g, x, y, w, ang, abre, al = 1) {
  if (al <= 0.01) return;
  const h = w * 0.64, A = g.globalAlpha;
  g.save(); g.globalAlpha = A * al; g.translate(x, y); g.rotate(ang);
  k.brillo(g, 0, 0, w * 1.8, "cian", 0.4);
  g.save(); g.shadowColor = "rgba(0,0,0,0.55)"; g.shadowBlur = w * 0.12; g.shadowOffsetY = w * 0.05;
  k.redondo(g, -w / 2, -h / 2, w, h, w * 0.05); g.fillStyle = "#e9eef5"; g.fill(); g.restore();
  const cg = g.createLinearGradient(0, -h / 2, 0, h / 2); cg.addColorStop(0, "#ffffff"); cg.addColorStop(1, "#c9d3e0");
  k.redondo(g, -w / 2, -h / 2, w, h, w * 0.05); g.fillStyle = cg; g.fill();
  g.strokeStyle = "rgba(60,90,140,0.35)"; g.lineWidth = w * 0.012;
  g.beginPath(); g.moveTo(-w / 2, h / 2); g.lineTo(0, h * 0.05); g.lineTo(w / 2, h / 2); g.stroke();
  // la solapa: un triángulo que gira sobre el borde de arriba
  const fy = Math.cos(Math.PI * abre); // 1 cerrada (hacia abajo), -1 abierta (hacia arriba)
  g.beginPath(); g.moveTo(-w / 2, -h / 2); g.lineTo(w / 2, -h / 2); g.lineTo(0, -h / 2 + h * 0.55 * fy); g.closePath();
  g.fillStyle = fy > 0 ? "#dfe6f0" : "#b9c5d6"; g.fill(); g.stroke();
  // el sello: un punto azul con @
  if (fy > 0) {
    g.fillStyle = "#1f6fd1"; g.beginPath(); g.arc(0, -h / 2 + h * 0.5 * fy, w * 0.075, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#fff"; g.font = `800 ${Math.round(w * 0.09)}px Figtree`; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText("@", 0, -h / 2 + h * 0.5 * fy + w * 0.005);
  }
  g.restore();
}

// un entregable, como ficha: icono de color con su tipo y el nombre
function ficha(g, x, y, tipo, nombre, color, al) {
  if (al <= 0.01) return;
  const A = g.globalAlpha; g.save(); g.globalAlpha = A * al;
  g.save(); g.shadowColor = "rgba(0,0,0,0.18)"; g.shadowBlur = 14; g.shadowOffsetY = 5;
  k.redondo(g, x, y, 900, 78, 16); g.fillStyle = "#f4f7fb"; g.fill(); g.restore();
  k.redondo(g, x, y, 900, 78, 16); g.strokeStyle = "rgba(31,111,209,0.25)"; g.lineWidth = 2; g.stroke();
  k.redondo(g, x + 14, y + 12, 104, 54, 10); g.fillStyle = color; g.fill();
  g.fillStyle = "#fff"; g.font = "900 28px Figtree"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(tipo, x + 66, y + 40);
  g.fillStyle = "#1b2433"; g.font = "700 36px Figtree"; g.textAlign = "left"; g.fillText(nombre, x + 140, y + 41);
  g.restore();
}

function correo(g, t, al) {
  if (al <= 0.01) return;
  const u = tr(t, Tco + 0.05, Tco + 0.55), e = entra(u), A = g.globalAlpha;
  const x = 30, y = mez(1250, 640, e), w = 1020, h = 960;
  g.save(); g.globalAlpha = A * al;
  // (a pantalla ancha, el correo entero a 0.82, centrado y por encima de los subtítulos)
  g.translate(960, 470); g.scale(0.82, 0.82); g.translate(-540, -1120);
  k.brillo(g, 540, y + h / 2, 1400, "90,170,255", 0.35);
  g.save(); g.shadowColor = "rgba(0,0,0,0.6)"; g.shadowBlur = 70; g.shadowOffsetY = 30;
  k.redondo(g, x, y, w, h, 30); g.fillStyle = "#ffffff"; g.fill(); g.restore();
  g.save(); k.redondo(g, x, y, w, h, 30); g.clip();
  // la barra de arriba: bandeja de entrada, con su aviso
  g.fillStyle = "#1f6fd1"; g.fillRect(x, y, w, 96);
  g.fillStyle = "#fff"; g.font = "800 40px Figtree"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("Inbox", x + 40, y + 50);
  const b = entra(tr(t, Tco + 0.4, Tco + 0.7));
  if (b > 0) {
    g.save(); g.translate(x + w - 70, y + 48); g.scale(b, b);
    g.fillStyle = "#ff3b3b"; g.beginPath(); g.arc(0, 0, 28, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#fff"; g.font = "900 34px Figtree"; g.textAlign = "center"; g.fillText("1", 0, 2); g.restore();
  }
  // el asunto, en grande (el del correo real)
  g.fillStyle = "#6a7587"; g.font = "700 30px Figtree"; g.textAlign = "left"; g.fillText("To: business team · CO Norte", x + 40, y + 140);
  g.fillStyle = "#121a26"; g.font = "800 46px Figtree";
  g.fillText("Promotional performance report", x + 40, y + 205);
  g.fillText("Colombia CO Norte · 12/2026", x + 40, y + 262);
  g.fillStyle = "rgba(20,30,50,0.12)"; g.fillRect(x + 40, y + 305, w - 80, 3);
  // el cuerpo real
  const sw = CUERPO.width - 14, cw = w - 80, ch = CUERPO.height * cw / sw;
  g.drawImage(CUERPO, 0, 0, sw, CUERPO.height, x + 40, y + 325, cw, ch);
  // los tres entregables, en grande
  g.fillStyle = "#121a26"; g.font = "800 36px Figtree"; g.fillText("Deliverables", x + 40, y + 610);
  const F = [["HTML", "Management report", "#e0662b"], ["XLSX", "Final recommendations", "#1e8f4e"], ["HTML", "Recommendations summary", "#e0662b"]];
  F.forEach(([tp, nm, c], i) => {
    const ui = entra(tr(t, Teq + i * 0.14, Teq + i * 0.14 + 0.35));
    ficha(g, x + 60 + (1 - ui) * 120, y + 650 + i * 96, tp, nm, c, ui);
  });
  g.restore();
  g.restore();
}

export function dibuja(g, t) {
  fondoAncho(g, 960, 450, 0.25);
  // el monitor con el reporte; se aleja y se apaga cuando sale el sobre
  const ap = su(tr(t, Tman, Tco + 0.4));
  const Z = mez(0.9, 0.97, su(tr(t, Ti, Tman))) * mez(1, 0.8, ap);
  g.save(); g.globalAlpha = 1 - 0.75 * ap;
  g.save(); g.translate(960, 450); g.scale(Z * 0.85, Z * 0.85); g.translate(-MX, -MY - 40);
  monitor(g, MX, MY, W, H, (p) => {
    pantalla(p, t);
    // el reporte se dobla: la pantalla se queda en blanco que se encoge hacia el centro
    const d = su(tr(t, Tman - 0.15, Tman + 0.3));
    if (d > 0) { p.fillStyle = `rgba(17,19,24,${d})`; p.fillRect(0, 0, W, H); }
  });
  g.restore();
  g.restore();
  // «regional»: la fila de cifras del reporte, en grande
  const uk = tr(t, Treg - 0.1, Treg + 0.3), salk = 1 - su(tr(t, Tman - 0.2, Tman + 0.1));
  if (uk > 0 && salk > 0) {
    const s = mez(0.5, 1, entra(uk)), w = 1000, h = KPI.height * w / KPI.width;
    g.save(); g.globalAlpha = Math.min(1, uk * 3) * salk; g.translate(960, 420); g.scale(s, s);
    k.brillo(g, 0, 0, w * 1.3, "255,214,90", 0.3);
    g.save(); g.shadowColor = "rgba(0,0,0,0.7)"; g.shadowBlur = 60; g.shadowOffsetY = 24;
    k.redondo(g, -w / 2 - 14, -h / 2 - 14, w + 28, h + 28, 22); g.fillStyle = "#ffffff"; g.fill(); g.restore();
    g.drawImage(KPI, -w / 2, -h / 2, w, h);
    k.redondo(g, -w / 2 - 14, -h / 2 - 14, w + 28, h + 28, 22); g.strokeStyle = "rgba(255,214,90,0.9)"; g.lineWidth = 5; g.stroke();
    g.restore();
  }
  // «mandan»: el sobre sale de la pantalla, vuela hacia arriba y se abre en «correo»
  const us = tr(t, Tman - 0.05, Tco + 0.05);
  const fueraS = 1 - su(tr(t, Tco + 0.3, Tco + 0.6));
  if (us > 0 && fueraS > 0) {
    const e = su(us), x = 960 + Math.sin(e * Math.PI) * 220, y = mez(440, 470, e) - Math.sin(e * Math.PI) * 220;
    sobre(g, x, y, mez(120, 520, e), mez(0.4, 0, e), su(tr(t, Tco - 0.05, Tco + 0.25)), Math.min(1, us * 4) * fueraS);
  }
  // el correo
  correo(g, t, su(tr(t, Tco + 0.05, Tco + 0.3)));
  sombraSubtitulos(g, t);
}

export const momentos = { reporte: Ti + 0.4, cifras: Treg + 0.3, sobre: Tman + 0.2, correo: Tco + 0.6, entregables: Tneg + 0.3, fichas: [0, 1, 2].map((i) => Teq + i * 0.14 + 0.2), reposo: Tfin };

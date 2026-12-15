// «… buscan otra de la misma estrategia que ya funcionó con clientes que compran parecido.»
// - «buscan»: el monitor; el agente entra en la pantalla con la etiqueta roja. En la pantalla, el agente selector
//   corriendo (clip del creador, acelerado).
// - «estrategia»: el Excel con las recomendaciones corre por la pantalla.
// - «funcionó»: el resumen de recomendaciones; salen en grande sus dos tarjetas: 201 promociones con recomendación y
//   el ROI de hoy contra el esperado (−11,01 → 0,39). Reposa antes del corte.
import * as k from "#kit";
import { v } from "#voz";
import { fondo } from "#piezas/celular.js";
import { agente, monitor, cargar, clip, etiquetaPromo } from "../mundo.js";
import { loadImage } from "@napi-rs/canvas";
import { readFileSync } from "node:fs";

await cargar("recomendacion", "excel", "resumen");
const KPI201 = await loadImage(readFileSync(new URL("../../datos/kpi-201.png", import.meta.url)));
const KPIROI = await loadImage(readFileSync(new URL("../../datos/kpi-roi.png", import.meta.url)));

const f7 = v.frase(7);
export const desde = f7.t("buscan");
export const entrada = "corte";

const { suave: su, tramo: tr, mez, entra } = k;
const Tb = f7.t("buscan"), Test = f7.t("estrategia"), Tfun = f7.t("funciono"), Tcli = f7.t("clientes"), Tfin = f7.fin;
const W = 960, H = 810, MX = 540, MY = 1120;

function pantalla(p, t) {
  if (t < Test) { // el agente selector, acelerado
    const im = clip("recomendacion", (t - Tb) * 4);
    p.drawImage(im, 0, 0, W, H);
    p.save(); p.beginPath(); p.rect(0, 40, W, 60); p.clip(); p.filter = "blur(7px)"; p.drawImage(im, 0, 0, W, H); p.restore();
  } else if (t < Tfun) { // el Excel
    const im = clip("excel", (t - Test) * 2.2), h = H, w = im.width * h / im.height;
    p.drawImage(im, 0, 0, w, h);
  } else { // el resumen
    const im = clip("resumen", t - Tfun), w = W, h = im.height * w / im.width;
    p.fillStyle = "#0d0d0f"; p.fillRect(0, 0, W, H);
    p.drawImage(im, 0, (H - h) / 2, w, h);
  }
  // un destello al cambiar lo que se ve
  k.brillo(p, W / 2, H / 2, 1100, "cian", 0.45 * (k.pulso(t, Test, 0.08) + k.pulso(t, Tfun, 0.08)));
}

function tarjeta(g, img, cx, cy, w, u, al) {
  if (al <= 0.01) return;
  const h = w * img.height / img.width, s = mez(0.4, 1, entra(u)), A = g.globalAlpha;
  g.save(); g.globalAlpha = A * al; g.translate(cx, cy); g.scale(s, s);
  k.brillo(g, 0, 0, w * 1.4, "255,214,90", 0.3);
  g.save(); g.shadowColor = "rgba(0,0,0,0.75)"; g.shadowBlur = 60; g.shadowOffsetY = 24;
  k.redondo(g, -w / 2, -h / 2, w, h, 24); g.fillStyle = "#121214"; g.fill(); g.restore();
  g.save(); k.redondo(g, -w / 2, -h / 2, w, h, 24); g.clip(); g.drawImage(img, -w / 2, -h / 2, w, h); g.restore();
  k.redondo(g, -w / 2, -h / 2, w, h, 24); g.strokeStyle = "rgba(255,214,90,0.85)"; g.lineWidth = 4; g.stroke();
  g.restore();
}

export function dibuja(g, t) {
  fondo(g, 540, 1000, 0.25);
  const Z = mez(0.88, 0.95, su(tr(t, Tb, Tfin)));
  g.save(); g.translate(540, 1000); g.scale(Z, Z); g.translate(-MX, -MY - 40);
  monitor(g, MX, MY, W, H, (p) => pantalla(p, t));
  // el agente con la etiqueta roja entra en la pantalla
  const u = tr(t, Tb - 0.05, Tb + 0.7);
  if (u < 1) {
    const e = entra(u), x = mez(860, MX, e), y = mez(1500, MY, e), s = mez(1, 0.08, Math.pow(u, 2));
    etiquetaPromo(g, x, y + 170 * s, 260 * s, -0.15, "%", "rojo", 1 - tr(u, 0.8, 1));
    agente(g, x, y, 210 * s, t, -0.3 * (1 - u), 1 - tr(u, 0.8, 1));
  }
  g.restore();
  // «funcionó»: las dos tarjetas del resumen, en grande
  const u1 = tr(t, Tfun + 0.15, Tfun + 0.5), u2 = tr(t, Tcli - 0.05, Tcli + 0.3);
  tarjeta(g, KPI201, 540, 760, 900, u1, Math.min(1, u1 * 3));
  tarjeta(g, KPIROI, 540, 1040, 900, u2, Math.min(1, u2 * 3));
  // «compran parecido»: el 0,39 se enciende y sube una flecha verde a su lado
  const Tcomp = f7.t("compran"), en = su(tr(t, Tcomp - 0.1, Tcomp + 0.4));
  if (en > 0) {
    k.brillo(g, 515, 1078, 420, "255,214,90", 0.55 * en + 0.35 * k.pulso(t, Tcomp + 0.2, 0.2));
    const fy = mez(1150, 1060, entra(tr(t, Tcomp, Tcomp + 0.6)));
    g.save(); g.globalAlpha = en; g.translate(790, fy);
    k.brillo(g, 0, 0, 260, "verde", 0.6);
    g.fillStyle = "#3ddc78"; g.beginPath(); g.moveTo(0, -70); g.lineTo(55, -5); g.lineTo(22, -5); g.lineTo(22, 60); g.lineTo(-22, 60); g.lineTo(-22, -5); g.lineTo(-55, -5); g.closePath(); g.fill();
    g.strokeStyle = "rgba(255,255,255,0.5)"; g.lineWidth = 3; g.stroke();
    g.restore();
  }
}

export const momentos = { entra: Tb + 0.6, excel: Test, resumen: Tfun, tarjeta1: Tfun + 0.15, tarjeta2: Tcli - 0.05, flecha: f7.t("compran") };

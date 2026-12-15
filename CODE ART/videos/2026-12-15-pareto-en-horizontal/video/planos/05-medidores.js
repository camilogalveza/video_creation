// «Miden cada promoción con dos preguntas: ¿subió el volumen? ¿Devolvió la inversión?»
// «A las que no, no las borran: …»
// - «Miden»: una cinta lleva las promociones (etiquetas blancas) de izquierda a derecha.
// - «dos»: bajan dos arcos de medida sobre la cinta. «volumen»: el primero se enciende con su pregunta; «inversión»:
//   el segundo. Cada etiqueta que pasa sale verde (sí funcionó) o roja (no); una de cada cinco, roja.
// - «A las que no»: al final de la cinta, una trampilla tira las rojas a la basura. «borran»: un agente baja volando y
//   atrapa la roja que caía; la sube, brillando. Reposa antes del corte.
import * as k from "#kit";
import { v } from "#voz";
import { etiquetaPromo, agente } from "../mundo.js";
import { sombraSubtitulos } from "#piezas/subtitulos.js";

const f6 = v.frase(6), f7 = v.frase(7);
export const desde = f6.inicio;
export const entrada = "corte";

const { suave: su, tramo: tr, mez, entra } = k;
const T0 = f6.inicio, Tdos = f6.t("two"), Tvol = f6.t("volume"), Tinv = f6.t("investment"), Tque = f7.t("ones"), Tborran = f7.t("deleted"), Tbuscan = f7.t("find");

// La cinta baja de arriba a abajo (vista desde arriba); dos arcos la cruzan; al final, las rojas resbalan por una
// rampa a la papelera, abajo a la derecha.
const CX = 430, AN = 300, VEL = 230, GAP = 250, G1 = 820, G2 = 1150, FIN = 2100, TAM = 200;
const BIN = { x: 860, y: 1700 };
const malo = (n) => n % 5 === 3;
// la cinta se para en «que» («A las que no»), frenando
const tc = (t) => t < Tque ? t : Tque + 0.3 * (1 - Math.exp(-(t - Tque) / 0.3));
const yEtq = (n, t) => -150 - n * GAP + VEL * (tc(t) - T0 + 3.2);
const tLlega = (n) => T0 - 3.2 + (FIN + 150 + n * GAP) / VEL;
// la roja que atrapa el agente: la que se queda parada más abajo del segundo arco
const NR = (() => { let mejor = 3, d = 1e9; for (let n = 0; n < 60; n++) { const y = yEtq(n, Tque + 3); if (malo(n) && y > G2 + 120 && y < 1800 && Math.abs(y - 1450) < d) { d = Math.abs(y - 1450); mejor = n; } } return mejor; })();
// la rampa: de (CX, FIN) a la boca de la papelera
const rampa = (u) => [mez(CX + 40, BIN.x, u), mez(FIN + 20, BIN.y - 150, u)];

function fondo(g) {
  const fg = g.createLinearGradient(0, 0, 0, 1920);
  fg.addColorStop(0, "#07131f"); fg.addColorStop(0.55, "#0d2433"); fg.addColorStop(1, "#050a10");
  g.fillStyle = fg; g.fillRect(0, 0, 1080, 1920);
  g.save(); g.globalCompositeOperation = "lighter";
  const l = g.createRadialGradient(540, 1000, 40, 540, 1000, 900); l.addColorStop(0, "rgba(60,200,255,0.22)"); l.addColorStop(1, "rgba(60,200,255,0)");
  g.fillStyle = l; g.fillRect(0, 0, 1080, 1920); g.restore();
  g.save(); g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.3; g.drawImage(k.manchas, 0, 0, 1080, 1920); g.restore();
}

function cinta(g, t) {
  const x0 = CX - AN / 2;
  g.save(); g.shadowColor = "rgba(0,0,0,0.6)"; g.shadowBlur = 50; g.shadowOffsetX = 20;
  g.fillStyle = "#20262f"; g.fillRect(x0 - 26, -50, AN + 52, FIN + 120); g.restore();
  g.beginPath(); g.rect(x0 - 26, -50, AN + 52, FIN + 120); k.metal(g, x0 - 26, x0 + AN + 26, ["#2a3039", "#6b7380", "#2e343d", "#59616e", "#22272f"]);
  g.fillStyle = "#11151b"; g.fillRect(x0, -50, AN, FIN + 100);
  g.save(); g.beginPath(); g.rect(x0, -50, AN, FIN + 100); g.clip();
  g.strokeStyle = "rgba(255,255,255,0.1)"; g.lineWidth = 4; const d = (VEL * t) % 70;
  for (let y = -50 + d; y < FIN + 60; y += 70) { g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + AN, y); g.stroke(); }
  g.restore();
}

function papelera(g) {
  g.save(); g.shadowColor = "rgba(0,0,0,0.6)"; g.shadowBlur = 30;
  g.beginPath(); g.moveTo(BIN.x - 170, BIN.y - 150); g.lineTo(BIN.x + 170, BIN.y - 150); g.lineTo(BIN.x + 140, BIN.y + 260); g.lineTo(BIN.x - 140, BIN.y + 260); g.closePath();
  g.fillStyle = "#2b1517"; g.fill(); g.restore();
  g.beginPath(); g.moveTo(BIN.x - 170, BIN.y - 150); g.lineTo(BIN.x + 170, BIN.y - 150); g.lineTo(BIN.x + 140, BIN.y + 260); g.lineTo(BIN.x - 140, BIN.y + 260); g.closePath();
  k.metal(g, BIN.x - 170, BIN.x + 170, ["#4a2024", "#a7464c", "#5a2629", "#8e3a40", "#3d1a1d"]);
  g.fillStyle = "#120708"; g.beginPath(); g.ellipse(BIN.x, BIN.y - 150, 170, 40, 0, 0, Math.PI * 2); g.fill();
}

// Un arco de medida que cruza la cinta en y, con su pantalla a la derecha.
function arco(g, y, t, entraA, enc, texto, luz) {
  if (entraA <= 0.01) return;
  const dx = mez(900, 0, entra(entraA)), x0 = CX - AN / 2 - 60 + dx, x1 = CX + AN / 2 + 60 + dx;
  // la cortina de luz sobre la cinta
  g.save(); g.globalCompositeOperation = "lighter";
  const cg = g.createLinearGradient(0, y - 70, 0, y + 70); cg.addColorStop(0, `rgba(${luz},0)`); cg.addColorStop(0.5, `rgba(${luz},${0.12 + 0.4 * enc})`); cg.addColorStop(1, `rgba(${luz},0)`);
  g.fillStyle = cg; g.fillRect(x0 + 40, y - 70, x1 - x0 - 80, 140); g.restore();
  // la viga
  g.save(); g.shadowColor = "rgba(0,0,0,0.55)"; g.shadowBlur = 30; g.shadowOffsetY = 14;
  k.redondo(g, x0, y - 22, x1 - x0, 44, 20); g.fillStyle = "#2a313b"; g.fill(); g.restore();
  k.redondo(g, x0, y - 22, x1 - x0, 44, 20); k.metal(g, x0, x1, ["#39414d", "#a5afbd", "#46505d", "#8b95a3", "#323944"]);
  // la pantalla, a la derecha
  const px = x1 + 10, pw = 1050 - px, ph = 120;
  g.save(); g.shadowColor = "rgba(0,0,0,0.5)"; g.shadowBlur = 30;
  k.redondo(g, px, y - ph / 2, pw, ph, 22); g.fillStyle = "#1b2129"; g.fill(); g.restore();
  k.redondo(g, px, y - ph / 2, pw, ph, 22); k.metal(g, px, px + pw, ["#39414d", "#8b95a3", "#46505d", "#a5afbd", "#323944"]);
  k.redondo(g, px + 12, y - ph / 2 + 12, pw - 24, ph - 24, 14); g.fillStyle = "#061018"; g.fill();
  k.brillo(g, px + pw / 2, y, pw * 1.3, luz, 0.12 + 0.5 * enc);
  g.save(); g.globalAlpha = 0.35 + 0.65 * enc; g.fillStyle = `rgb(${luz})`; g.font = "800 52px Figtree"; g.textAlign = "center"; g.textBaseline = "middle";
  g.shadowColor = `rgba(${luz},0.9)`; g.shadowBlur = 20 * enc; g.fillText(texto, px + pw / 2, y + 2); g.restore();
}

export function dibuja(g, t) {
  fondo(g);
  cinta(g, t);
  const e1 = tr(t, Tdos - 0.25, Tdos + 0.25), e2 = tr(t, Tdos - 0.05, Tdos + 0.45);
  const en1 = su(tr(t, Tvol - 0.2, Tvol + 0.15)), en2 = su(tr(t, Tinv - 0.2, Tinv + 0.15));

  let atrapada = null;
  for (let n = 0; n < 60; n++) {
    let y = yEtq(n, t), x = CX, ang = 0;
    if (y < -150) continue;
    const ok = !malo(n);
    const color = en2 > 0 && y > G2 ? (ok ? "verde" : "rojo") : "gris";
    if (y > 2050) continue;
    if (n === NR && t > Tborran - 0.05) { atrapada = [x, y]; continue; }
    // las rojas, paradas, tiemblan en «no»
    if (!ok && color === "rojo") ang = 0.08 * Math.sin(t * 40) * k.pulso(t, f7.t("didnt") + 0.1, 0.25);
    etiquetaPromo(g, x, y, TAM, ang - Math.PI / 2 * 0, "%", color, 1);
    // la luz del arco que la está midiendo
    for (const [gy, enc, bueno] of [[G1, en1, true], [G2, en2, ok]]) { const d = Math.abs(y - gy); if (enc > 0 && d < 90) k.brillo(g, CX, gy, 520, bueno ? "verde" : "roja", 0.75 * enc * (1 - d / 90)); }
  }

  arco(g, G1, t, e1, en1, "Volume ↑?", "90,220,255");
  arco(g, G2, t, e2, en2, "ROI ↑?", "255,214,90");

  // el agente: baja en «que» y atrapa la roja en «borran»; la sube, ya verde
  const ua = entra(tr(t, Tque - 0.3, Tborran - 0.1)), sube = entra(tr(t, Tborran - 0.05, Tborran + 0.6));
  const cerca = [CX, yEtq(NR, t)];
  const HX = 790, HY = 1640; // adonde la sube
  if (atrapada) {
    const x = mez(atrapada[0], HX, sube), y = mez(atrapada[1], HY, sube);
    k.brillo(g, x, y, 600, "cian", 0.5 * sube);
    etiquetaPromo(g, x, y, mez(TAM, 260, sube), mez(0, -0.15, sube), "%", "rojo", 1);
  }
  if (ua > 0) {
    const tx = atrapada ? mez(atrapada[0], HX, sube) : cerca[0], ty = atrapada ? mez(atrapada[1], HY, sube) : cerca[1];
    const ax = mez(1250, tx, ua), ay = mez(700, ty, ua) - 170 + 10 * Math.sin(t * 5);
    agente(g, ax, ay, 210, t, (1 - ua) * -0.5, 1, -0.5);
  }
  sombraSubtitulos(g, t);
}

export const momentos = { arcos: Tdos, volumen: Tvol, inversion: Tinv, atrapa: Tborran,
  para: Tque };

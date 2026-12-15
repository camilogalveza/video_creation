// «El equipo escoge las que van con su estrategia del mes y las carga en BEES.»
// - Corte en «El»: un celular con las recomendaciones del mes (tarjetas con su marca y su estrategia) y, arriba, la
//   estrategia del mes. El pulgar marca las tres que van con ella («escoge» … «estrategia»).
// - «carga»: el pulgar aprieta «Cargar en BEES»; las tres vuelan al botón.
// - «BEES»: la pantalla se pone amarilla con la palomita: cargadas. Reposa antes del corte.
import * as k from "#kit";
import { v } from "#voz";
import { fondo, telefono, pulgar, gesto, SW, SH } from "#piezas/celular.js";
import { sombraSubtitulos } from "#piezas/subtitulos.js";
import { etiquetaPromo } from "../mundo.js";

const f9 = v.frase(9);
export const desde = f9.inicio;
export const entrada = "corte";

const { suave: su, tramo: tr, mez, entra } = k;
const Ti = f9.inicio, Tesc = f9.t("escoge"), Test = f9.t("estrategia"), Tcar = f9.t("carga"), Tbees = f9.t("bees"), Tfin = f9.fin;

const TARJ = [["Costeña Bacana", "Volumen"], ["Pony Malta", "Trade"], ["Corona", "Volumen"], ["Águila", "Volumen"], ["Poker", "Trade"]];
const Y0 = 220, PASO = 168, TH = 150, BY = 1090, BH = 120;
const cy = (i) => Y0 + i * PASO + TH / 2;
// cuándo marca cada una el pulgar (las de «Volumen»)
const MARCA = { 0: Tesc, 2: Tesc + 0.45, 3: Test - 0.1 };
const TAP = 0.06;
const G = [
  [Ti, { x: 760, y: 1500 }], [Tesc - 0.08, { x: 570, y: cy(0) }], [Tesc + 0.12, { x: 570, y: cy(0) }],
  [MARCA[2] - 0.05, { x: 570, y: cy(2) }], [MARCA[2] + 0.12, { x: 570, y: cy(2) }],
  [MARCA[3] - 0.05, { x: 570, y: cy(3) }], [MARCA[3] + 0.15, { x: 570, y: cy(3) }],
  [Tcar - 0.08, { x: 330, y: BY + BH / 2 }], [Tcar + 0.2, { x: 330, y: BY + BH / 2 }], [Tbees + 0.5, { x: 760, y: 1700 }],
];
const TOQUES = [[MARCA[0], MARCA[0] + 0.12], [MARCA[2], MARCA[2] + 0.12], [MARCA[3], MARCA[3] + 0.12], [Tcar, Tcar + 0.16]];

function pantalla(p, t) {
  p.fillStyle = "#eef1f6"; p.fillRect(0, 0, SW, SH);
  // la cabecera
  p.fillStyle = "#121620"; p.fillRect(0, 0, SW, 200);
  p.fillStyle = "#fff"; p.font = "800 38px Figtree"; p.textAlign = "left"; p.textBaseline = "middle";
  p.fillText("Recomendaciones", 34, 92);
  // la estrategia del mes, que brilla en «estrategia»
  const pe = k.pulso(t, Test + 0.15, 0.25);
  p.save(); k.brillo(p, 200, 150, 320, "255,214,90", 0.5 * pe);
  k.redondo(p, 30, 126, 380, 50, 25); p.fillStyle = `rgba(255,214,0,${0.85 + 0.15 * pe})`; p.fill();
  p.fillStyle = "#141414"; p.font = "800 26px Figtree"; p.fillText("Estrategia del mes: Volumen", 50, 152); p.restore();
  // las tarjetas
  const vuela = tr(t, Tcar + 0.05, Tcar + 0.42);
  TARJ.forEach(([marca, estr], i) => {
    const sel = MARCA[i] !== undefined && t >= MARCA[i] + 0.04, us = sel ? entra(tr(t, MARCA[i] + 0.04, MARCA[i] + 0.3)) : 0;
    let x = 24, y = Y0 + i * PASO, s = 1, al = 1;
    if (sel && vuela > 0) { // vuelan al botón
      const e = su(tr(vuela, i * 0.12, i * 0.12 + 0.7));
      x = mez(x, SW / 2 - 300 * 0.3, e); y = mez(y, BY + BH / 2 - TH * 0.15, e); s = mez(1, 0.3, e); al = 1 - tr(e, 0.75, 1);
    }
    if (al <= 0.01) return;
    p.save(); p.globalAlpha = al; p.translate(x, y); p.scale(s, s);
    p.save(); p.shadowColor = "rgba(20,30,50,0.18)"; p.shadowBlur = 16; p.shadowOffsetY = 6;
    k.redondo(p, 0, 0, SW - 48, TH, 22); p.fillStyle = "#ffffff"; p.fill(); p.restore();
    if (us > 0) { k.redondo(p, 0, 0, SW - 48, TH, 22); p.strokeStyle = `rgba(255,196,0,${us})`; p.lineWidth = 6; p.stroke(); }
    etiquetaPromo(p, 80, TH / 2, 110, -0.12, "%", "verde");
    p.fillStyle = "#121a26"; p.font = "800 36px Figtree"; p.textAlign = "left"; p.textBaseline = "middle";
    p.fillText(marca, 160, TH / 2 - 22);
    p.fillStyle = estr === "Volumen" ? "#1e8f4e" : "#6a7587"; p.font = "700 28px Figtree";
    p.fillText(`Estrategia: ${estr}`, 160, TH / 2 + 24);
    // la casilla
    const cx = SW - 48 - 66, ccy = TH / 2;
    p.beginPath(); p.arc(cx, ccy, 30, 0, Math.PI * 2); p.lineWidth = 4; p.strokeStyle = "#b8c0cc"; p.stroke();
    if (us > 0) {
      p.save(); p.translate(cx, ccy); p.scale(us, us);
      p.beginPath(); p.arc(0, 0, 32, 0, Math.PI * 2); p.fillStyle = "#ffc400"; p.fill();
      p.strokeStyle = "#141414"; p.lineWidth = 7; p.lineCap = "round"; p.lineJoin = "round";
      p.beginPath(); p.moveTo(-13, 1); p.lineTo(-4, 11); p.lineTo(14, -10); p.stroke(); p.restore();
    }
    p.restore();
  });
  // el botón
  const ap = k.pulso(t, Tcar + 0.05, 0.12);
  p.save(); p.translate(SW / 2, BY + BH / 2); p.scale(1 - 0.05 * ap, 1 - 0.05 * ap);
  k.brillo(p, 0, 0, 500, "255,214,90", 0.25 + 0.6 * ap);
  k.redondo(p, -(SW - 60) / 2, -BH / 2, SW - 60, BH, 30); p.fillStyle = "#ffd400"; p.fill();
  p.fillStyle = "#141414"; p.font = "900 40px Figtree"; p.textAlign = "center"; p.textBaseline = "middle"; p.fillText("Cargar en BEES", 0, 2);
  p.restore();
  // «BEES»: cargadas
  const ub = tr(t, Tbees - 0.1, Tbees + 0.25);
  if (ub > 0) {
    p.save(); p.globalAlpha = su(ub);
    p.fillStyle = "#ffd400"; p.fillRect(0, 0, SW, SH);
    p.translate(SW / 2, SH * 0.42);
    const s = entra(tr(t, Tbees, Tbees + 0.45));
    p.save(); p.scale(s, s);
    p.beginPath(); p.arc(0, 0, 150, 0, Math.PI * 2); p.fillStyle = "#141414"; p.fill();
    p.strokeStyle = "#ffd400"; p.lineWidth = 26; p.lineCap = "round"; p.lineJoin = "round";
    p.beginPath(); p.moveTo(-62, 4); p.lineTo(-18, 50); p.lineTo(70, -48); p.stroke(); p.restore();
    p.fillStyle = "#141414"; p.textAlign = "center"; p.textBaseline = "middle";
    p.font = "900 120px Figtree"; p.fillText("BEES", 0, 290);
    p.font = "800 40px Figtree"; p.fillText("3 promociones cargadas", 0, 390);
    p.restore();
  }
}

export function dibuja(g, t) {
  fondo(g, 540, 1150, 0.3);
  k.brillo(g, 540, 1180, 1500, "255,214,90", 0.5 * su(tr(t, Tbees - 0.1, Tbees + 0.3)));
  const esc = mez(0.93, 0.97, su(tr(t, Ti, Tfin)));
  telefono(g, 540, 1200, esc, 0, (p) => pantalla(p, t), 1, (p) => {
    const d = gesto(t, G, TOQUES);
    if (d) pulgar(p, d.x, d.y, -0.45, d.ap);
  });
  sombraSubtitulos(g, t);
}

export const momentos = { celular: Ti + 0.3, toques: [MARCA[0], MARCA[2], MARCA[3]], marca1: MARCA[0] + 0.3, marca3: MARCA[3] + 0.3, carga: Tcar + 0.3, bees: Tbees + 0.4, reposo: Tfin };

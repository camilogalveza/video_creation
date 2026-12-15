// «En el país, el 30 % de las promociones no funciona, y la meta es mejorar un 30 % de ellas.»
// - Corte en «En»: el mapa de Colombia se llena de monedas doradas (las promociones del país).
// - «30»: de arriba abajo, el 30 % de ellas se voltea a gris (no funcionan); la cifra corre a 30 %; en «no funciona»
//   lo gris se tiñe de rojo.
// - «meta»: dentro de lo gris, una raya marca el 30 % de ellas: «META». «mejorar»: esas vuelven a oro.
// - Reposa antes del corte.
import * as k from "#kit";
import { v } from "#voz";
import { sombraSubtitulos } from "#piezas/subtitulos.js";
import { boveda, rejilla, monedita, enPoligono } from "../mundo.js";

const f = v.frase(12);
export const desde = f.inicio;
export const entrada = "corte";

const { suave: su, tramo: tr, mez, entra } = k;
const Ti = f.inicio, Tpais = f.t("pais"), T30 = f.t("30"), Tno = f.t("no"), Tmeta = f.t("meta"), Tmej = f.t("mejorar"), Tfin = f.fin;

// El contorno de Colombia (longitud, latitud), simplificado, desde la frontera con Panamá en el Caribe.
const LL = [[-77.4, 8.6], [-76.8, 8.4], [-76.2, 9.3], [-75.6, 10.5], [-74.8, 11.1], [-74.2, 11.3], [-73.3, 11.3], [-72.2, 11.9],
  [-71.7, 12.45], [-71.1, 12.0], [-71.4, 11.6], [-72.3, 11.1], [-72.9, 10.2], [-73.1, 9.2], [-72.6, 8.6], [-72.4, 7.9],
  [-71.6, 7.0], [-70.1, 7.0], [-69.4, 6.1], [-67.5, 6.2], [-67.8, 5.3], [-67.6, 3.8], [-67.3, 2.0], [-66.9, 1.2],
  [-67.9, 1.8], [-69.9, 1.1], [-69.5, 0.6], [-70.0, -0.2], [-69.4, -1.2], [-69.9, -4.2], [-70.7, -3.8], [-72.9, -2.4],
  [-73.9, -1.2], [-75.3, -0.1], [-77.4, 0.4], [-78.8, 1.4], [-77.9, 2.6], [-77.4, 4.0], [-77.3, 6.6], [-77.9, 7.2]];
const ESC = 60, CY = 1220, LON0 = -72.85, LAT0 = 4.1;
const P = LL.map(([lo, la]) => [540 + (lo - LON0) * ESC, CY - (la - LAT0) * ESC]);
function camino(g) { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); }

const MON = rejilla(enPoligono(P), 30);
const N = MON.length;
let N70 = Math.round(N * 0.7);
while (N70 < N && MON[N70].y > MON[N70 - 1].y - 15) N70++; // lo gris empieza en una fila entera
let NMETA = N70 + Math.round((N - N70) * 0.3);
while (NMETA < N && MON[NMETA].y > MON[NMETA - 1].y - 15) NMETA++; // la meta corta filas enteras
const YGRIS = MON[N70].y, YMETA = MON[NMETA - 1].y; // dónde empieza lo gris y hasta dónde llega la meta

export function dibuja(g, t) {
  boveda(g, 1200, 0.8);
  const um = su(tr(t, Ti, Ti + 0.4));
  // en «meta» la cámara se acerca a lo gris, para que se vea lo que se recupera
  const am = su(tr(t, Tmeta - 0.2, Tmej + 0.4));
  const Z = mez(0.9, 1, um) * mez(1, 1.35, am), fy = mez(CY, YGRIS + 60, am), py = mez(CY, 1300, am);
  g.save(); g.globalAlpha = um; g.translate(540, py); g.scale(Z, Z); g.translate(-540, -fy);
  k.brillo(g, 540, CY, 1300, "255,190,90", 0.3);
  g.save(); g.shadowColor = "rgba(0,0,0,0.6)"; g.shadowBlur = 50; g.shadowOffsetY = 20; camino(g); g.fillStyle = "#1a120c"; g.fill(); g.restore();
  g.save(); camino(g); g.clip();
  MON.forEach((m, i) => {
    const ap = entra(tr(t, Ti + m.d * 0.6, Ti + m.d * 0.6 + 0.3));
    let oro = 1;
    if (i >= N70) {
      const j = (N - 1 - i) / (N - N70); // de arriba abajo
      oro = 1 - tr(t, T30 + j * 0.9, T30 + j * 0.9 + 0.3);
      if (i < NMETA) { const q = (i - N70) / (NMETA - N70); oro = Math.max(oro, tr(t, Tmej + q * 0.6, Tmej + q * 0.6 + 0.3)); }
    }
    if (i >= N70 && i < NMETA && t > Tmej) k.brillo(g, m.x, m.y, 110, "verde", 0.55 * tr(oro, 0.5, 1));
    monedita(g, m, oro, ap);
  });
  // «no funciona»: lo gris se tiñe de rojo (menos lo que se recupera)
  const rojo = su(tr(t, Tno - 0.1, Tno + 0.3));
  if (rojo > 0) {
    const yr = mez(YGRIS + 25, YMETA - 25, su(tr(t, Tmej, Tmej + 0.9)));
    g.fillStyle = `rgba(200,40,30,${0.3 * rojo})`; g.fillRect(0, 0, 1080, yr);
  }
  g.restore();
  // la raya de la meta
  const um2 = su(tr(t, Tmeta - 0.1, Tmeta + 0.3));
  if (um2 > 0) {
    const yl = YMETA - 25;
    g.save(); g.globalAlpha = um * um2; g.setLineDash([18, 12]); g.strokeStyle = "#6dff9a"; g.lineWidth = 6;
    g.beginPath(); g.moveTo(150, yl); g.lineTo(930, yl); g.stroke(); g.setLineDash([]);
    k.redondo(g, 820, yl - 30, 150, 60, 30); g.fillStyle = "#1fbf5a"; g.fill();
    g.fillStyle = "#fff"; g.font = "900 34px Figtree"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("META", 895, yl + 2);
    g.restore();
  }
  camino(g); g.strokeStyle = "rgba(255,226,150,0.95)"; g.lineWidth = 7; g.lineJoin = "round"; g.stroke();
  g.restore();
  // las cifras: primero el 30 % que no funciona; en «meta», la meta
  const c1 = su(tr(t, T30 - 0.15, T30 + 0.1)) * (1 - su(tr(t, Tmeta - 0.2, Tmeta + 0.1)));
  const n = Math.round(30 * su(tr(t, T30, T30 + 0.9)));
  k.pastilla(g, 540, 620, `${n} %`, "", "255,120,100", c1, 150);
  k.etiqueta(g, 540 - 300, 742, "de las promociones no funciona", "255,160,140", c1 * su(tr(t, Tno - 0.2, Tno + 0.1)), 46);
  const c2 = su(tr(t, Tmeta - 0.05, Tmeta + 0.25));
  k.pastilla(g, 540, 620, "Meta: 30 %", "", "110,255,160", c2, 130);
  k.etiqueta(g, 540 - 170, 742, "de ellas, mejoradas", "150,255,180", c2 * su(tr(t, Tmej - 0.1, Tmej + 0.2)), 46);
  sombraSubtitulos(g, t);
}

export const momentos = { mapa: Ti + 0.7, cuenta: T30, gris: T30 + 1.2, rojo: Tno + 0.4, meta: Tmeta + 0.4, mejora: Tmej + 1.0, reposo: Tfin };

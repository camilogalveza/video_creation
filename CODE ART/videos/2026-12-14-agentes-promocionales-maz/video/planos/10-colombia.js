// «Ya van dos pilotos productivos, y en Colombia el 74 % de lo que se perdía hoy está en promociones que sí venden.»
// - Corte en «Ya»: la bóveda. En «dos» caen dos medallas, «Piloto 1» y «Piloto 2»; en «productivos» se les enciende
//   la palomita verde.
// - «Colombia»: las medallas suben y se van; se dibuja el mapa de Colombia, lleno de monedas grises (lo que se perdía).
// - «74»: una ola dorada sube desde abajo y voltea las monedas a oro hasta el 74 % de ellas; la cifra corre a 74 %.
// - «promociones que sí venden»: sobre el oro salen etiquetas verdes de promoción. Reposa antes del corte.
import * as k from "#kit";
import { v } from "#voz";
import { sombraSubtitulos } from "#piezas/subtitulos.js";
import { boveda, moneda, etiquetaPromo } from "../mundo.js";

const f11 = v.frase(11);
export const desde = f11.inicio;
export const entrada = "corte";

const { suave: su, tramo: tr, mez, entra } = k;
const Ti = f11.inicio, Tdos = f11.t("dos"), Tpil = f11.t("pilotos"), Tprod = f11.t("productivos"), Tcol = f11.t("colombia"),
  T74 = f11.t("74"), Tper = f11.t("perdia"), Tpro = f11.t("promociones"), Tven = f11.t("venden"), Tfin = f11.fin;

// ---------------------------------------------------------------- el mapa
// El contorno de Colombia (longitud, latitud), simplificado, desde la frontera con Panamá en el Caribe.
const LL = [[-77.4, 8.6], [-76.8, 8.4], [-76.2, 9.3], [-75.6, 10.5], [-74.8, 11.1], [-74.2, 11.3], [-73.3, 11.3], [-72.2, 11.9],
  [-71.7, 12.45], [-71.1, 12.0], [-71.4, 11.6], [-72.3, 11.1], [-72.9, 10.2], [-73.1, 9.2], [-72.6, 8.6], [-72.4, 7.9],
  [-71.6, 7.0], [-70.1, 7.0], [-69.4, 6.1], [-67.5, 6.2], [-67.8, 5.3], [-67.6, 3.8], [-67.3, 2.0], [-66.9, 1.2],
  [-67.9, 1.8], [-69.9, 1.1], [-69.5, 0.6], [-70.0, -0.2], [-69.4, -1.2], [-69.9, -4.2], [-70.7, -3.8], [-72.9, -2.4],
  [-73.9, -1.2], [-75.3, -0.1], [-77.4, 0.4], [-78.8, 1.4], [-77.9, 2.6], [-77.4, 4.0], [-77.3, 6.6], [-77.9, 7.2]];
const ESC = 60, MAPA_CY = 1200;
const LON0 = -72.85, LAT0 = 4.1; // el centro del mapa
const P = LL.map(([lo, la]) => [540 + (lo - LON0) * ESC, MAPA_CY - (la - LAT0) * ESC]);
function camino(g) { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); }
function dentro(x, y) {
  let d = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) d = !d;
  }
  return d;
}
// las monedas: una rejilla hexagonal dentro del mapa, de abajo arriba; el 74 % de abajo se vuelve oro
const R = 23, DX = 50, DY = 43;
const MON = [];
{
  const az = k.azar(74);
  for (let fy = 0, y = 1900; y > 400; y -= DY, fy++)
    for (let x = 100 + (fy % 2) * DX / 2; x < 1000; x += DX) if (dentro(x, y)) MON.push({ x: x + (az() - 0.5) * 6, y: y + (az() - 0.5) * 6, r: R * (0.9 + az() * 0.2), d: az() });
}
const N74 = Math.round(MON.length * 0.74);
const NIVEL = MON[N74 - 1].y; // hasta dónde llega el oro

// las monedas, dibujadas una vez: gris y dorada (luego solo se escalan en x para voltearlas)
let SPR = null;
function sprites() {
  return SPR ??= [1, 0].map((gris) => {
    const l = k.lienzo(80, 80), c = l.getContext("2d");
    moneda(c, 40, 40, 30, 0, 0, gris, 0);
    return l;
  });
}

// ---------------------------------------------------------------- las medallas de los pilotos
function medalla(g, x, y, s, n, ok, al) {
  if (al <= 0.01) return;
  const A = g.globalAlpha; g.save(); g.globalAlpha = A * al; g.translate(x, y); g.scale(s, s);
  k.brillo(g, 0, 0, 520, ok > 0.5 ? "verde" : "255,200,90", 0.35 + 0.3 * ok);
  // las cintas
  for (const l of [-1, 1]) { g.fillStyle = l < 0 ? "#1f6fd1" : "#ffd400"; g.beginPath(); g.moveTo(l * 30, 60); g.lineTo(l * 95, 230); g.lineTo(l * 55, 210); g.lineTo(l * 30, 250); g.lineTo(l * -10, 90); g.closePath(); g.fill(); }
  moneda(g, 0, 0, 130, 0, 0, 0, 0);
  g.fillStyle = "#5a3204"; g.font = "900 46px Figtree"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "rgba(255,246,200,0.95)"; g.fillRect(-105, -30, 210, 60);
  g.fillStyle = "#3a2204"; g.fillText(`Piloto ${n}`, 0, 2);
  if (ok > 0) {
    g.save(); g.translate(92, -92); g.scale(ok, ok);
    g.fillStyle = "#1fbf5a"; g.beginPath(); g.arc(0, 0, 48, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#fff"; g.lineWidth = 11; g.lineCap = "round"; g.lineJoin = "round";
    g.beginPath(); g.moveTo(-20, 1); g.lineTo(-6, 16); g.lineTo(21, -14); g.stroke(); g.restore();
  }
  g.restore();
}

export function dibuja(g, t) {
  boveda(g, 1150, 0.8);
  // la cámara se acerca despacio mientras se cuenta lo que se recuperó
  const Zc = mez(1, 1.1, su(tr(t, T74 + 1.2, Tfin)));
  g.save(); g.translate(540, 1150); g.scale(Zc, Zc); g.translate(-540, -1150);
  // las medallas
  const sale = su(tr(t, Tcol - 0.25, Tcol + 0.25));
  [[330, Tdos], [750, Tpil]].forEach(([x, tc], i) => {
    const u = tr(t, tc - 0.1, tc + 0.35);
    if (u <= 0 || sale >= 1) return;
    const y = mez(-300, 1050, entra(u)) - sale * 900, ok = entra(tr(t, Tprod + i * 0.18, Tprod + i * 0.18 + 0.3));
    medalla(g, x, y, 1.05, i + 1, ok, 1 - sale);
  });
  // el mapa
  const um = su(tr(t, Tcol - 0.1, Tcol + 0.45));
  if (um > 0) {
    const sp = sprites(), s = mez(0.85, 1, um);
    g.save(); g.globalAlpha = um; g.translate(540, MAPA_CY); g.scale(s, s); g.translate(-540, -MAPA_CY);
    k.brillo(g, 540, MAPA_CY, 1300, "255,190,90", 0.3);
    g.save(); g.shadowColor = "rgba(0,0,0,0.6)"; g.shadowBlur = 50; g.shadowOffsetY = 20; camino(g); g.fillStyle = "#1a120c"; g.fill(); g.restore();
    g.save(); camino(g); g.clip();
    // las monedas: cada una aparece en su momento y la ola dorada las voltea
    MON.forEach((m, i) => {
      const ap = entra(tr(t, Tcol + m.d * 0.5, Tcol + m.d * 0.5 + 0.3));
      if (ap <= 0) return;
      let gira = 0;
      if (i < N74) gira = tr(t, T74 + (i / N74) * 1.15, T74 + (i / N74) * 1.15 + 0.3);
      const sx = Math.abs(Math.cos(gira * Math.PI)), img = gira > 0.5 ? sp[1] : sp[0];
      const r = m.r * ap;
      g.save(); g.translate(m.x, m.y); g.scale(Math.max(0.06, sx), 1);
      g.globalAlpha = um * (gira > 0.5 ? 1 : 0.8);
      g.drawImage(img, -r * 80 / 60, -r * 80 / 60, r * 160 / 60, r * 160 / 60);
      g.restore();
    });
    // «perdía»: lo de arriba (lo que aún se pierde) se tiñe de rojo
    const rojo = su(tr(t, Tper - 0.1, Tper + 0.3)) * (1 - 0.5 * su(tr(t, Tpro, Tven)));
    if (rojo > 0) { g.fillStyle = `rgba(200,40,30,${0.28 * rojo})`; g.fillRect(0, 0, 1080, NIVEL - R); }
    // la ola: una franja de luz que sube con el oro
    const uo = tr(t, T74, T74 + 1.45);
    if (uo > 0 && uo < 1) {
      const yo = mez(MON[0].y + 30, NIVEL - 20, uo);
      g.save(); g.globalCompositeOperation = "lighter";
      const og = g.createLinearGradient(0, yo - 90, 0, yo + 40); og.addColorStop(0, "rgba(255,220,120,0)"); og.addColorStop(0.7, "rgba(255,220,120,0.55)"); og.addColorStop(1, "rgba(255,220,120,0)");
      g.fillStyle = og; g.fillRect(0, yo - 90, 1080, 130); g.restore();
    }
    g.restore();
    // la raya del nivel
    const nv = su(tr(t, T74 + 1.3, T74 + 1.6));
    if (nv > 0) {
      g.save(); g.globalAlpha = um * nv; g.setLineDash([18, 12]); g.strokeStyle = "rgba(255,240,200,0.85)"; g.lineWidth = 4;
      g.beginPath(); g.moveTo(160, NIVEL - R - 4); g.lineTo(940, NIVEL - R - 4); g.stroke(); g.restore();
    }
    camino(g); g.strokeStyle = "rgba(255,226,150,0.95)"; g.lineWidth = 7; g.lineJoin = "round"; g.stroke();
    g.restore();
  }
  // «promociones que sí venden»: etiquetas verdes sobre el oro
  const az = k.azar(11);
  for (let i = 0; i < 18; i++) {
    const m = MON[Math.floor(az() * N74 * 0.95)], tc = Tpro - 0.1 + i * 0.09, u = tr(t, tc, tc + 0.3);
    const ang = (az() - 0.5) * 0.6;
    if (u > 0) etiquetaPromo(g, m.x, m.y - 10 - 30 * entra(u), 120 * entra(u), ang, "%", "verde", 1);
  }
  // la cifra
  const n = Math.round(74 * su(tr(t, T74, T74 + 1.4))), al = su(tr(t, T74 - 0.15, T74 + 0.1));
  g.restore();
  k.pastilla(g, 540, 600, `${n} %`, "", "255,214,90", al, 150);
  k.etiqueta(g, 540 - 300, 722, "de la inversión que se perdía", "255,226,150", al * su(tr(t, Tper - 0.2, Tper + 0.1)), 46);
  sombraSubtitulos(g, t);
}

export const momentos = { medallas: Tpil + 0.4, productivos: Tprod + 0.6, mapa: Tcol + 0.5, cifra: T74 + 1.5, perdia: Tper + 0.4, venden: Tven + 0.3, reposo: Tfin };

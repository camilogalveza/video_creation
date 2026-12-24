// «En los años sesenta, el promedio era de 12,6 grados; hoy ronda los 14.»
// La misma calle del centro, con un termómetro enorme. En «hoy» pasa un bus rojo articulado y, detrás de él, la calle
// ya es la de ahora: el mercurio sube.
import * as k from "#kit";
import { v } from "#voz";
import { sombraSubtitulos } from "#piezas/subtitulos.js";
import { cerros, arbolito, nube } from "../mundo.js";

const { suave: su, tramo: tr, mez: mz } = k;
const f = v.frase(3);
export const desde = (w) => w.frase(3).inicio;
const T0 = f.inicio, Tcifra = f.t("12,6"), Thoy = f.t("hoy"), T14 = f.t("14");
export const pasaBus = [Thoy - 0.42, Thoy + 0.62], sube = [Thoy + 0.3, T14 + 0.3], llega = [Tcifra - 0.7, Tcifra + 0.25];
const ACERA = 1385;

// ---------------------------------------------------------------- las dos calles
function fachada(g, r, x, w, h, col, viejo) {
  const y = ACERA - h, b = g.createLinearGradient(x, 0, x + w, 0);
  b.addColorStop(0, k.mezColor(col, "#ffffff", 0.18)); b.addColorStop(1, k.mezColor(col, "#141826", 0.28));
  g.fillStyle = b; g.fillRect(x, y, w, h);
  if (viejo) {
    // casa republicana: cornisa, balcones con baranda, portón
    g.fillStyle = k.mezColor(col, "#ffffff", 0.45); g.fillRect(x - 8, y - 16, w + 16, 20); g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(x, y + 4, w, 12);
    const n = Math.max(2, Math.round(w / 105)), pisos = Math.floor((h - 190) / 150);
    for (let p = 0; p < pisos; p++) for (let i = 0; i < n; i++) {
      const xx = x + (w * (i + 0.5)) / n - 27, yy = y + 42 + p * 150;
      g.fillStyle = k.mezColor(col, "#ffffff", 0.5); g.fillRect(xx - 8, yy - 8, 70, 104);
      g.fillStyle = r() > 0.7 ? "#e9c57c" : "#31425a"; g.fillRect(xx, yy, 54, 92);
      g.fillStyle = "rgba(255,255,255,0.75)"; g.fillRect(xx + 25, yy, 4, 92); g.fillRect(xx, yy + 32, 54, 4);
      g.fillStyle = "rgba(0,0,0,0.3)"; g.fillRect(xx - 14, yy + 96, 82, 7);
      g.strokeStyle = "#22262e"; g.lineWidth = 3; for (let q = 0; q <= 8; q++) { g.beginPath(); g.moveTo(xx - 10 + q * 9.3, yy + 62); g.lineTo(xx - 10 + q * 9.3, yy + 97); g.stroke(); } g.fillStyle = "#22262e"; g.fillRect(xx - 14, yy + 59, 82, 5);
    }
    g.fillStyle = "#3a2a22"; for (let i = 0; i < n; i++) { const xx = x + (w * (i + 0.5)) / n - 34; g.fillRect(xx, ACERA - 122, 68, 122); g.fillStyle = "rgba(255,220,160,0.35)"; g.fillRect(xx + 6, ACERA - 112, 56, 34); g.fillStyle = "#3a2a22"; }
  } else {
    const pw = 46, ph = 58;
    for (let yy = y + 20; yy < ACERA - 140; yy += ph) for (let xx = x + 12; xx < x + w - 30; xx += pw) {
      const c = g.createLinearGradient(xx, yy, xx + 34, yy + 40), q = r(); c.addColorStop(0, q > 0.82 ? "#ffe2a0" : "#9fd0ee"); c.addColorStop(1, q > 0.82 ? "#e8a850" : "#34587c");
      g.fillStyle = c; g.fillRect(xx, yy, 34, 40); g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(xx, yy + 40, 34, 4);
    }
    const c = g.createLinearGradient(0, ACERA - 118, 0, ACERA); c.addColorStop(0, "#bfe3f3"); c.addColorStop(1, "#3c5a70"); g.fillStyle = c; g.fillRect(x + 10, ACERA - 112, w - 20, 112);
    g.fillStyle = ["#e4572e", "#2e86ab", "#f2b134"][(r() * 3) | 0]; g.fillRect(x + 4, ACERA - 138, w - 8, 30);
    g.fillStyle = "rgba(255,255,255,0.3)"; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x + 40 + i * 70, ACERA - 108); g.lineTo(x + 60 + i * 70, ACERA - 108); g.lineTo(x + 30 + i * 70, ACERA); g.lineTo(x + 10 + i * 70, ACERA); g.fill(); }
  }
}
function suelo(g, r, viejo) {
  g.fillStyle = viejo ? "#8d8f92" : "#c9b9a6"; g.fillRect(-60, ACERA, 1300, 62); g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(-60, ACERA + 56, 1300, 14);
  for (let x = -60; x < 1240; x += 74) { g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(x, ACERA, 3, 56); }
  const c = g.createLinearGradient(0, ACERA + 66, 0, 1920); c.addColorStop(0, viejo ? "#5b6069" : "#5a5558"); c.addColorStop(1, viejo ? "#33383f" : "#37343a"); g.fillStyle = c; g.fillRect(-60, ACERA + 68, 1300, 600);
  if (viejo) { for (let i = 0; i < 620; i++) { const y = ACERA + 74 + Math.pow(r(), 1.2) * 470, s = 9 + (y - ACERA) * 0.05; g.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "0,0,0"},0.09)`; g.beginPath(); g.ellipse(-40 + r() * 1200, y, s, s * 0.45, 0, 0, 6.2); g.fill(); } }
  else for (let x = -40; x < 1200; x += 250) { g.fillStyle = "#f3d35a"; g.beginPath(); g.moveTo(x, 1690); g.lineTo(x + 140, 1690); g.lineTo(x + 130, 1708); g.lineTo(x - 14, 1708); g.fill(); }
}
function hacer(viejo) {
  const l = k.lienzo(1200, 1920), g = l.getContext("2d"), r = k.azar(viejo ? 21 : 64);
  g.translate(60, 0);
  const lista = viejo ? [[-60, 270, 470, "#c9b48c"], [222, 300, 620, "#a9b7ad"], [534, 260, 500, "#c79a86"], [806, 340, 560, "#b9bcc4"]] : [[-60, 230, 720, "#b2573a"], [182, 200, 500, "#d3cdc0"], [394, 250, 800, "#7fa6c0"], [656, 230, 610, "#a84c33"], [898, 250, 760, "#c96f4b"]];
  for (const [x, w, h, c] of lista) fachada(g, r, x, w, h, c, viejo);
  suelo(g, r, viejo);
  if (!viejo) for (const x of [150, 620]) { g.fillStyle = "#5a3d28"; g.fillRect(x - 8, ACERA - 130, 16, 140); for (let i = 0; i < 26; i++) arbolito(g, x + (r() - 0.5) * 130, ACERA - 170 - r() * 110, 26 + r() * 16, "#4c9a3f"); }
  else for (const x of [190, 600]) { g.fillStyle = "#1f242c"; g.fillRect(x - 5, ACERA - 300, 10, 310); g.fillRect(x - 14, ACERA - 14, 28, 20); g.fillStyle = "#ffe9b5"; g.beginPath(); g.arc(x, ACERA - 322, 24, 0, 6.28); g.fill(); g.fillStyle = "#1f242c"; g.fillRect(x - 18, ACERA - 352, 36, 8); }
  g.globalCompositeOperation = "source-atop";
  const c = g.createLinearGradient(0, 500, 0, 1920);
  if (viejo) { c.addColorStop(0, "rgba(110,150,200,0.24)"); c.addColorStop(1, "rgba(50,80,125,0.30)"); } else { c.addColorStop(0, "rgba(255,190,90,0.22)"); c.addColorStop(1, "rgba(255,140,50,0.12)"); }
  g.fillStyle = c; g.fillRect(-60, 0, 1200, 1920);
  return k.fijar(l);
}
let VIEJA, NUEVA;

// ---------------------------------------------------------------- la gente, de espaldas, caminando
function piernas(g, paso, col, y0, zap) {
  for (const s of [-1, 1]) { const a = Math.sin(paso) * s, alza = Math.max(0, a) * 16; g.fillStyle = s < 0 ? k.mezColor(col, "#000000", 0.25) : col; g.beginPath(); g.moveTo(s * 6 - 20, y0); g.lineTo(s * 26 + 8, y0); g.lineTo(s * 24 + 15, -14 - alza); g.lineTo(s * 24 - 15, -14 - alza); g.fill(); g.fillStyle = zap; k.redondo(g, s * 24 - 18, -20 - alza, 36, 20, 8); g.fill(); }
}
function senorRuana(g, x, y, e, paso) {
  g.save(); g.translate(x, y); g.scale(e, e);
  g.fillStyle = "rgba(0,0,0,0.3)"; g.beginPath(); g.ellipse(14, 0, 92, 14, 0, 0, 6.28); g.fill();
  piernas(g, paso, "#2b2f3a", -190, "#15151a"); g.translate(0, -Math.abs(Math.cos(paso)) * 5);
  // la ruana de lana, con sus franjas y pliegues
  const forma = () => { g.beginPath(); g.moveTo(-34, -352); g.quadraticCurveTo(-92, -330, -122, -170); g.quadraticCurveTo(0, -120, 122, -170); g.quadraticCurveTo(92, -330, 34, -352); g.closePath(); };
  const c = g.createLinearGradient(-120, 0, 120, 0); c.addColorStop(0, "#8d6a48"); c.addColorStop(0.4, "#6f4f36"); c.addColorStop(1, "#38281f"); forma(); g.fillStyle = c; g.fill();
  g.save(); forma(); g.clip(); for (const [d, w, q] of [[-26, 14, "#e6d6b4"], [-50, 6, "#e6d6b4"], [-72, 10, "#a33b2c"]]) { g.strokeStyle = q; g.lineWidth = w; g.beginPath(); g.moveTo(-130, -170 + d); g.quadraticCurveTo(0, -120 + d, 130, -170 + d); g.stroke(); }
  g.strokeStyle = "rgba(0,0,0,0.2)"; g.lineWidth = 5; for (const q of [-60, -22, 24, 64]) { g.beginPath(); g.moveTo(q * 0.4, -340); g.lineTo(q * 1.3, -130); g.stroke(); } g.restore();
  g.fillStyle = "#7a3a2c"; k.redondo(g, -34, -372, 68, 30, 14); g.fill();                       // la bufanda
  g.fillStyle = "#b98260"; k.redondo(g, -28, -424, 56, 62, 24); g.fill(); g.fillStyle = "#241c1a"; k.redondo(g, -29, -424, 58, 38, 16); g.fill();
  const h = g.createLinearGradient(-60, 0, 60, 0); h.addColorStop(0, "#4b4f5a"); h.addColorStop(1, "#1d1f27"); g.fillStyle = h; g.beginPath(); g.ellipse(0, -416, 62, 13, 0, 0, 6.28); g.fill(); g.beginPath(); g.moveTo(-36, -418); g.quadraticCurveTo(-36, -474, -12, -466); g.quadraticCurveTo(0, -460, 12, -466); g.quadraticCurveTo(36, -474, 36, -418); g.fill(); g.fillStyle = "#0f1016"; g.fillRect(-36, -430, 72, 10);
  g.restore();
}
export function senoraHoy(g, x, y, e, paso) {
  g.save(); g.translate(x, y); g.scale(e, e);
  g.fillStyle = "rgba(0,0,0,0.3)"; g.beginPath(); g.ellipse(14, 0, 78, 13, 0, 0, 6.28); g.fill();
  piernas(g, paso, "#3b67a8", -200, "#f4f4f4"); g.translate(0, -Math.abs(Math.cos(paso)) * 5);
  for (const s of [-1, 1]) { const a = Math.sin(paso) * s * 10; g.strokeStyle = "#b67a55"; g.lineWidth = 21; g.lineCap = "round"; g.beginPath(); g.moveTo(s * 56, -318); g.quadraticCurveTo(s * 78, -260, s * 70, -208 + a); g.stroke(); }
  const c = g.createLinearGradient(-60, 0, 60, 0); c.addColorStop(0, "#ffd84d"); c.addColorStop(1, "#dd8f1e"); g.fillStyle = c; g.beginPath(); g.moveTo(-28, -352); g.lineTo(-68, -334); g.lineTo(-76, -284); g.lineTo(-50, -280); g.lineTo(-48, -182); g.lineTo(48, -182); g.lineTo(50, -280); g.lineTo(76, -284); g.lineTo(68, -334); g.lineTo(28, -352); g.fill();
  g.fillStyle = "#b67a55"; g.fillRect(-13, -372, 26, 26);
  const p = g.createLinearGradient(-36, 0, 36, 0); p.addColorStop(0, "#5a3524"); p.addColorStop(1, "#28150f"); g.fillStyle = p; g.beginPath(); g.ellipse(0, -402, 36, 42, 0, 0, 6.28); g.fill(); g.beginPath(); g.moveTo(-12, -420); g.quadraticCurveTo(-24 + Math.sin(paso) * 9, -340, Math.sin(paso) * 13, -296); g.quadraticCurveTo(22, -340, 12, -420); g.fill();
  g.fillStyle = "#e4572e"; g.fillRect(-13, -424, 26, 9);
  g.restore();
}

// ---------------------------------------------------------------- el bus rojo articulado
const LARGO = 1500;
function bus(g, x) {
  g.save(); g.translate(x, 1660);
  g.fillStyle = "rgba(0,0,0,0.4)"; g.beginPath(); g.ellipse(LARGO / 2, 6, LARGO / 2 + 20, 26, 0, 0, 6.28); g.fill();
  for (const [a, w, punta] of [[0, 690, false], [760, 740, true]]) {
    const c = g.createLinearGradient(0, -400, 0, 0); c.addColorStop(0, "#ff6a55"); c.addColorStop(0.12, "#e2231a"); c.addColorStop(0.75, "#c3170f"); c.addColorStop(1, "#6d0a07"); g.fillStyle = c;
    k.redondo(g, a, -400, w, 372, punta ? 44 : 22); g.fill();
    const q = g.createLinearGradient(0, -350, 0, -190); q.addColorStop(0, "#cfeaf7"); q.addColorStop(0.5, "#4d7690"); q.addColorStop(1, "#22384a");
    for (let i = 0; i < 5; i++) { g.fillStyle = q; k.redondo(g, a + 26 + i * 130, -350, 112, 158, 10); g.fill(); g.fillStyle = "rgba(255,255,255,0.22)"; g.beginPath(); g.moveTo(a + 60 + i * 130, -350); g.lineTo(a + 90 + i * 130, -350); g.lineTo(a + 56 + i * 130, -192); g.lineTo(a + 28 + i * 130, -192); g.fill(); }
    g.fillStyle = "#ffd23f"; g.fillRect(a + 4, -164, w - 8, 12);
    for (const rx of punta ? [150, 580] : [170, 540]) { g.fillStyle = "#15161a"; g.beginPath(); g.arc(a + rx, -30, 58, 0, 6.28); g.fill(); g.fillStyle = "#8d939c"; g.beginPath(); g.arc(a + rx, -30, 28, 0, 6.28); g.fill(); g.strokeStyle = "#4d525a"; g.lineWidth = 6; for (let j = 0; j < 5; j++) { const an = x / 58 + j * 1.257; g.beginPath(); g.moveTo(a + rx, -30); g.lineTo(a + rx + Math.cos(an) * 26, -30 + Math.sin(an) * 26); g.stroke(); } }
    if (punta) { g.fillStyle = q; k.redondo(g, a + w - 62, -350, 54, 190, 14); g.fill(); k.brillo(g, a + w - 14, -104, 170, "255,240,190", 0.9); }
  }
  g.fillStyle = "#23252b"; g.fillRect(686, -386, 78, 340); g.fillStyle = "#3c4048"; for (let i = 0; i < 5; i++) g.fillRect(692 + i * 15, -386, 7, 340);
  g.restore();
}

// ---------------------------------------------------------------- el termómetro
const TX = 800, Y0 = 1180, Y1 = 610;                      // de 10° a 15°
const yDe = (gr) => mz(Y0, Y1, (gr - 10) / 5);
function termometro(g, gr, u, t) {
  g.save();
  g.fillStyle = "rgba(10,16,28,0.5)"; k.redondo(g, TX - 96, Y1 - 66, 250, 850, 60); g.fill(); g.strokeStyle = "rgba(255,255,255,0.25)"; g.lineWidth = 3; g.stroke();
  const liq = k.mezRgb("70,170,255", "255,84,40", u);
  // el cristal
  const tubo = () => { g.beginPath(); g.arc(TX, Y1 - 8, 42, Math.PI, 0); g.lineTo(TX + 42, Y0 + 30); g.arc(TX, Y0 + 100, 84, -1.04, Math.PI + 1.04); g.closePath(); };
  tubo(); g.fillStyle = "rgba(225,238,250,0.30)"; g.fill();
  // el líquido
  const y = yDe(gr); g.save(); tubo(); g.clip();
  const c = g.createLinearGradient(TX - 40, 0, TX + 40, 0); c.addColorStop(0, `rgba(${k.mezRgb(liq, "255,255,255", 0.4)},1)`); c.addColorStop(0.45, `rgba(${liq},1)`); c.addColorStop(1, `rgba(${k.mezRgb(liq, "20,0,30", 0.45)},1)`);
  g.fillStyle = c; g.fillRect(TX - 26, y, 52, Y0 + 90 - y); g.beginPath(); g.ellipse(TX, y, 26, 9, 0, 0, 6.28); g.fill();
  const b = g.createRadialGradient(TX - 24, Y0 + 74, 5, TX, Y0 + 100, 72); b.addColorStop(0, "#ffffff"); b.addColorStop(0.25, `rgba(${liq},1)`); b.addColorStop(1, `rgba(${k.mezRgb(liq, "20,0,30", 0.45)},1)`); g.fillStyle = b; g.beginPath(); g.arc(TX, Y0 + 100, 70, 0, 6.28); g.fill(); g.restore();
  tubo(); g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineWidth = 6; g.stroke(); k.reflejo(g, TX - 34, Y1 + 6, 9, Y0 - Y1 - 20, 0.6);
  g.font = "800 44px Figtree"; g.textBaseline = "middle"; g.textAlign = "left";
  for (let q = 10; q <= 15; q += 0.5) { const e = q % 1 === 0; g.fillStyle = "rgba(255,255,255,0.9)"; g.fillRect(TX + 50, yDe(q) - 2, e ? 30 : 16, 4); if (e) g.fillText(String(q), TX + 90, yDe(q) + 2); }
  k.brillo(g, TX, y, 260, liq, 0.55 + 0.1 * Math.sin(t * 5)); k.brillo(g, TX, Y0 + 100, 420, liq, 0.35);
  g.restore();
}

const az = k.azar(4), vaho = Array.from({ length: 9 }, (_, i) => i);
export function dibuja(g, t) {
  VIEJA ??= hacer(true); NUEVA ??= hacer(false);
  const xb = mz(-LARGO - 120, 1240, tr(t, ...pasaBus)), borde = xb + LARGO * 0.55;   // detrás del bus, la calle de hoy
  const empuje = 1 + 0.05 * su(tr(t, T0, Thoy)), u = su(tr(t, ...sube));
  const calle = (nueva) => {
    const c = g.createLinearGradient(0, 0, 0, 1000); c.addColorStop(0, nueva ? "#1f6fc4" : "#5d7898"); c.addColorStop(1, nueva ? "#c9ecfb" : "#c0cedd"); g.fillStyle = c; g.fillRect(0, 0, 1080, 1920);
    g.save(); g.translate(330, 1180); g.scale(0.95, 0.95); cerros(g); g.restore();
    if (nueva) k.brillo(g, 120, 640, 1000, "255,196,96", 0.7); else { g.fillStyle = "rgba(150,172,200,0.22)"; g.fillRect(0, 0, 1080, 1920); }
    for (let i = 0; i < 4; i++) nube(g, i, ((i * 420 + t * 30) % 1700) - 300, 560 + (i % 2) * 110, 700, nueva ? 0.35 : 0.5);
    g.drawImage(nueva ? NUEVA : VIEJA, -60, 0);
    if (nueva) senoraHoy(g, 300 + 34 * (t - Thoy), 1640, 1.25, t * 8);
    else {
      senorRuana(g, 270 + 42 * (t - T0), 1640, 1.25, t * 7);
      const hx = 270 + 42 * (t - T0) + 60; for (const i of vaho) { const q = ((t * 0.8 + i / 9) % 1); nube(g, i, hx + 30 + q * 130, 1140 - q * 70, 60 + q * 150, 0.8 * Math.sin(Math.PI * q)); }
      for (let i = 0; i < 6; i++) nube(g, i, ((i * 330 + t * 75) % 1900) - 400, 1500 + (i % 3) * 130, 900, 0.26);
    }
  };
  g.save(); g.translate(540, 1200); g.scale(empuje, empuje); g.translate(-540, -1200);
  if (borde < 1080) calle(false);
  if (borde > 0) {
    g.save(); g.beginPath(); g.rect(-80, 0, borde + 80, 1920); g.clip(); calle(true); g.restore();
    if (borde < 1080) { const c = g.createLinearGradient(borde - 90, 0, borde + 90, 0); c.addColorStop(0, "rgba(255,226,160,0)"); c.addColorStop(0.5, "rgba(255,236,190,0.75)"); c.addColorStop(1, "rgba(255,226,160,0)"); g.fillStyle = c; g.fillRect(borde - 90, 0, 180, 1920); }
  }
  if (xb > -LARGO - 100 && xb < 1200) bus(g, xb);
  g.restore();
  const ve = g.createLinearGradient(0, 0, 0, 640); ve.addColorStop(0, `rgba(14,40,80,${0.42 - 0.3 * u})`); ve.addColorStop(0.7, `rgba(14,40,80,${0.36 - 0.2 * u})`); ve.addColorStop(1, "rgba(14,30,60,0)"); g.fillStyle = ve; g.fillRect(0, 0, 1080, 640);
  // el mercurio: baja hasta 12,6 y se queda; en «hoy» sube a 14
  const gr = mz(mz(10.2, 12.6, su(tr(t, ...llega))), 14, u);
  termometro(g, gr, u, t);
  const al = su(tr(t, Tcifra - 0.2, Tcifra + 0.15));
  if (al > 0) k.pastilla(g, 385, 700, u >= 0.999 ? "14" : k.fmt(gr, 1), "°C", k.mezRgb("170,215,255", "255,170,80", u), al, 150);
  sombraSubtitulos(g, t);
}

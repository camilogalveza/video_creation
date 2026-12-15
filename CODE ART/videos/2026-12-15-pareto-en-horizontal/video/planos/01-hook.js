// «¿Sabías que, de cada cinco dólares que invertimos en promociones, uno se pierde?»
// «Unos agentes de inteligencia artificial ya lo están rescatando.»
// - Fotograma 0: una lluvia de monedas de dólar enormes cae delante de la cámara, girando.
// - «cinco»: cinco monedas caen y se quedan en fila, girando despacio. «promociones»: a cada una le cae su etiqueta.
// - «uno»: la quinta tiembla y su etiqueta se apaga; «pierde»: se abre un desagüe debajo y se la traga, girando y
//   apagándose; la cámara baja con ella.
// - «agentes»: llegan volando tres agentes y se ponen sobre el desagüe; lanzan sus haces cian.
// - «rescatando»: la moneda sale del desagüe, vuelve a ser dorada y sube a su sitio en la fila; el desagüe se cierra.
import * as k from "#kit";
import { v } from "#voz";
import { boveda, moneda, agente, rayoTractor, etiquetaPromo } from "../mundo.js";

export const desde = 0;

const { suave: su, tramo: tr, mez, entra, sale } = k;
const f1 = v.frase(1), f2 = v.frase(2);
const Tcinco = f1.t("five"), Tpromo = f1.t("promotions"), Tuno = f1.t("one"), Tpierde = f1.t("lost");
const Tagentes = f2.t("agents"), Tresc = f2.t("rescuing"), Tfin = f2.fin;

const FILA = 440, R = 150, XS = [300, 630, 960, 1290, 1620];
const DX = 1500, DY = 800; // el desagüe

// La lluvia del principio: todas salen por abajo antes de t = 2,1 (ninguna se desvanece a medias).
const az = k.azar(707);
const LLUVIA = Array.from({ length: 40 }, () => {
  const r = 60 + Math.pow(az(), 1.6) * 200, vel = 900 + r * 6;
  return { x: -60 + az() * 2040, y0: mez(1700 - 2.1 * vel, 1000, az()), r, vel, g0: az() * 6, gv: (az() - 0.5) * 9, inc: (az() - 0.5) * 0.8 };
}).sort((a, b) => a.r - b.r);

// Cuándo cae cada moneda de la fila y dónde está.
const cae = (i) => 0.75 + i * 0.16;
function yFila(t, i) {
  const t0 = cae(i), t1 = t0 + 0.42;
  if (t < t0) return null;
  if (t < t1) return mez(-200, FILA, Math.pow(tr(t, t0, t1), 2));
  const u = t - t1; // un bote que se apaga
  return FILA - 60 * Math.exp(-u * 7) * Math.abs(Math.sin(u * 11));
}

// La quinta moneda: cae al desagüe y vuelve.
function quinta(t) {
  const y0 = yFila(t, 4);
  if (y0 === null) return null;
  const tiembla = tr(t, Tuno - 0.05, Tpierde) * (1 - tr(t, Tpierde, Tpierde + 0.15));
  if (t < Tpierde + 0.05) return { x: XS[4] + 10 * Math.sin(t * 70) * tiembla, y: y0, esc: 1, gris: 0.6 * tr(t, Tuno, Tpierde + 0.05), giro: 0 };
  const tSale = Tresc - 0.25, tLlega = Tresc + 0.75;
  if (t < tSale) { // cae al desagüe, girando, y se hunde
    const u = tr(t, Tpierde + 0.05, Tpierde + 0.7), hunde = su(tr(t, Tpierde + 0.55, Tpierde + 1.0));
    return { x: mez(XS[4], DX, su(u)), y: mez(FILA, DY - 30, u * u) + 40 * hunde, esc: 1 - 0.85 * hunde, gris: mez(0.6, 1, u), giro: 14 * u, oculta: hunde };
  }
  // sale del desagüe y sube a su sitio, dorada otra vez
  const u = tr(t, tSale, tLlega), e = entra(u);
  return { x: mez(DX, XS[4], su(u)), y: mez(DY - 30, FILA, e) - 160 * Math.sin(Math.PI * u), esc: mez(0.15, 1, su(tr(u, 0, 0.5))), gris: 1 - su(tr(u, 0.1, 0.7)), giro: 12 * (1 - e), sube: u };
}

function desague(g, abre, t) {
  if (abre <= 0.01) return;
  const rx = 210 * abre, ry = 70 * abre;
  g.save(); g.translate(DX, DY);
  // el aro de metal
  g.beginPath(); g.ellipse(0, 0, rx + 26, ry + 12, 0, 0, Math.PI * 2);
  const mg = g.createLinearGradient(-rx, 0, rx, 0);
  mg.addColorStop(0, "#3a3430"); mg.addColorStop(0.3, "#9a8f84"); mg.addColorStop(0.55, "#d9cfc4"); mg.addColorStop(1, "#3c3631");
  g.fillStyle = mg; g.fill();
  // el hueco, con un remolino oscuro que gira
  g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  const hg = g.createRadialGradient(0, 0, 0, 0, 0, rx);
  hg.addColorStop(0, "#000000"); hg.addColorStop(0.7, "#0b0503"); hg.addColorStop(1, "#2a160a");
  g.fillStyle = hg; g.fill();
  g.save(); g.clip(); g.scale(1, ry / rx);
  for (let i = 0; i < 7; i++) {
    const a = t * 3.2 + i * 0.9, rr = rx * (0.25 + i * 0.11);
    g.strokeStyle = `rgba(255,150,60,${0.12 - i * 0.012})`; g.lineWidth = 8;
    g.beginPath(); g.arc(0, 0, rr, a, a + 1.9); g.stroke();
  }
  g.restore();
  // los barrotes de la rejilla, por delante, solo en el borde
  g.strokeStyle = "rgba(20,14,10,0.6)"; g.lineWidth = 3;
  g.beginPath(); g.ellipse(0, 0, rx + 8, ry + 3, 0, 0, Math.PI * 2); g.stroke();
  g.restore();
}

export function dibuja(g, t) {
  // la cámara baja con la moneda que cae y sube con la que vuelve
  const baja = 150 * su(tr(t, Tpierde, Tpierde + 0.8)) * (1 - su(tr(t, Tresc - 0.1, Tresc + 0.8)));
  boveda(g, FILA - baja, 1);
  g.save(); g.translate(0, -baja);

  const abre = su(tr(t, Tuno, Tpierde + 0.1)) * (1 - su(tr(t, Tresc + 0.3, Tresc + 0.8)));
  desague(g, abre, t);

  // la fila
  const q = quinta(t);
  for (let i = 0; i < 4; i++) {
    const y = yFila(t, i);
    if (y === null) continue;
    const late = k.pulso(t, Tcinco + 0.1 + i * 0.05, 0.18) + 0.8 * k.pulso(t, Tresc + 0.8, 0.25);
    moneda(g, XS[i], y, R, 0.55 * Math.sin(t * 1.6 + i * 1.1), 0, 0, 0.45 + 0.5 * late);
  }
  if (q && !(q.oculta > 0.98)) {
    const late = 0.8 * k.pulso(t, Tresc + 0.8, 0.25);
    if (q.oculta > 0) { // se hunde: solo se ve lo que queda por encima del borde del desagüe
      g.save(); g.beginPath(); g.rect(0, -400, 1920, DY + 400 - 6); g.clip();
      moneda(g, q.x, q.y, R * q.esc, q.giro, 0.3, q.gris, 0.3); g.restore();
    } else moneda(g, q.x, q.y, R * q.esc, q.giro + 0.55 * Math.sin(t * 1.6 + 4.4), 0, q.gris, 0.45 + 0.5 * late);
  }

  // las etiquetas de promoción
  for (let i = 0; i < 5; i++) {
    const t0 = Tpromo - 0.1 + i * 0.07, u = tr(t, t0, t0 + 0.3);
    if (u <= 0) continue;
    let x = XS[i] + 0.78 * R, y = yFila(t, i) - R, ang = 0.35 + 0.25 * Math.exp(-(t - t0) * 4) * Math.sin((t - t0) * 14);
    let color = "rojo", al = 1;
    if (i === 4) {
      if (!q) continue;
      x = q.x + 0.78 * R * q.esc; y = q.y - R * q.esc;
      color = t > Tuno ? "gris" : "rojo";
      al = 1 - tr(t, Tpierde + 0.05, Tpierde + 0.4);
      if (t > Tresc) { al = su(tr(t, Tresc + 0.6, Tresc + 0.95)); color = "rojo"; x = XS[4] + 0.78 * R; y = yFila(t, 4) - R; }
    }
    etiquetaPromo(g, x, mez(y - 160, y, entra(u)), 185, ang, "%", color, al * Math.min(1, u * 3));
  }

  // los agentes: llegan volando y se ponen sobre el desagüe; lanzan sus haces; suben con la moneda
  const POS = [[1230, 690], [1500, 610], [1770, 690]], DESDE = [[700, -300], [1450, -300], [2250, 400]];
  const llega = (j) => entra(tr(t, Tagentes - 0.1 + j * 0.1, Tagentes + 0.65 + j * 0.1));
  const subeCon = q && q.sube !== undefined ? su(q.sube) : 0;
  for (let j = 0; j < 3; j++) {
    const u = llega(j);
    if (u <= 0) continue;
    const x = mez(DESDE[j][0], POS[j][0], u), y = mez(DESDE[j][1], POS[j][1], u) + 12 * Math.sin(t * 5 + j * 2) - 90 * subeCon;
    const haz = su(tr(t, Tagentes + 0.9, Tagentes + 1.3)) * (1 - su(tr(t, Tresc + 0.5, Tresc + 0.9)));
    if (haz > 0 && q) rayoTractor(g, x, y + 60, q.sube !== undefined ? q.x : DX, q.sube !== undefined ? q.y : DY, 150, haz);
    agente(g, x, y, 170, t, (1 - u) * (j === 0 ? 0.5 : j === 2 ? -0.5 : 0), 1, (DX - x) / 400);
  }
  // el destello al volver a su sitio
  k.brillo(g, XS[4], FILA, 700, "255,200,90", 0.9 * k.pulso(t, Tresc + 0.75, 0.15));

  g.restore();

  // la lluvia del principio, por delante de todo
  if (t < 2.2) for (const m of LLUVIA) {
    const y = m.y0 + m.vel * t;
    if (y < -m.r * 2 || y > 1080 + m.r * 2) continue;
    moneda(g, m.x, y, m.r, m.g0 + m.gv * t, m.inc, 0, 0.3);
  }
}

export const momentos = { cae: [0, 1, 2, 3, 4].map((i) => cae(i) + 0.42), pierde: Tpierde + 0.05, hunde: Tpierde + 0.6, agentes: Tagentes, rescate: Tresc - 0.25, promo: Tpromo, uno: Tuno, vuelve: Tresc + 0.75 };

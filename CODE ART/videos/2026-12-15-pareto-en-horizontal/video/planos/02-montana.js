// «En la zona se crean unos 1.200 millones de promociones al año.» «Nadie puede revisar eso a mano.»
// - «zona»: llueven etiquetas de promoción rojas sin parar y se van amontonando en una montaña; la cifra corre hasta
//   1.200 millones (en «1.200»); la cámara se aleja mientras la montaña crece y llena la pantalla.
// - «Nadie»: entra una lupa que revisa una sola etiqueta, pequeñísima al lado de la montaña.
// - «mano»: una avalancha de etiquetas se le viene encima y la entierra. Reposa antes del corte.
import * as k from "#kit";
import { v } from "#voz";
import { etiquetaPromo } from "../mundo.js";
import { sombraSubtitulos } from "#piezas/subtitulos.js";

export const desde = "zone";
export const entrada = "corte";

const { suave: su, tramo: tr, mez, entra } = k;
const f3 = v.frase(3), f4 = v.frase(4);
const T0 = f3.t("zone"), Tcifra = f3.t("1.2"), Tano = f3.t("year"), Tnadie = f4.t("no"), Tmano = f4.t("hand"), Tfin = f4.fin;

// Las etiquetas, dibujadas una vez (la primera vez que hacen falta: llevan texto).
const TEXTOS = ["%", "2x1", "-20%", "%", "-10%", "3x2", "%", "-15%"];
let SPR = null;
function sprites() {
  return SPR ??= TEXTOS.map((tx) => {
    const l = k.lienzo(200, 140), c = l.getContext("2d");
    etiquetaPromo(c, 100, 66, 150, 0, tx, "rojo", 1);
    return l;
  });
}

// La montaña: cada etiqueta cae en su momento y se queda en su sitio del montón (el montón crece por capas).
const BASE = 1060, CX = 1250;
const altura = (x, f) => 1000 * f * Math.exp(-Math.pow((x - CX) / 700, 2)); // de alto, en el mundo
const az = k.azar(4242);
const N = 1300;
const ETQ = Array.from({ length: N }, (_, i) => {
  const orden = i / N, x = CX + (az() + az() + az() - 1.5) * 1000;
  const cae = mez(T0 - 0.15, Tano + 0.2, Math.pow(orden, 0.85));
  return { x, cae, f: Math.min(1, orden + 0.04), ang: (az() - 0.5) * 1.6, s: az() * 8 | 0, tam: 0.75 + az() * 0.5, dx: (az() - 0.5) * 300, giro: (az() - 0.5) * 8, h: az() };
});
// La avalancha: etiquetas que bajan rodando por la ladera izquierda hasta tapar la lupa.
// la cifra, arriba a la izquierda (la montaña crece a la derecha)
const CXC = 600;
const LX = 420, LY = 640;
const AVAL = Array.from({ length: 160 }, (_, i) => ({ x: LX + (az() - 0.5) * 520, y: LY + 60 + (az() - 0.4) * 300, ang: (az() - 0.5) * 2, s: az() * 8 | 0, tam: 0.8 + az() * 0.6, d: az() * 0.35 }));

// La cámara: se aleja mientras crece el montón (escala del mundo alrededor del pie de la montaña).
const esc = (t) => mez(1.25, 0.72, su(tr(t, T0, Tano + 0.4)));
// en «Nadie», la cámara entra hacia la lupa
const acerca = (t) => mez(1, 1.45, su(tr(t, Tnadie - 0.3, Tnadie + 0.9)));

function fondo(g, t) {
  const fg = g.createLinearGradient(0, 0, 0, 1080);
  fg.addColorStop(0, "#090a24"); fg.addColorStop(0.6, "#1b0f3a"); fg.addColorStop(1, "#2a0d1e");
  g.fillStyle = fg; g.fillRect(0, 0, 1920, 1080);
  g.save(); g.globalCompositeOperation = "lighter";
  const l = g.createRadialGradient(CX, 950, 50, CX, 950, 1200);
  l.addColorStop(0, "rgba(255,70,60,0.35)"); l.addColorStop(1, "rgba(255,70,60,0)");
  g.fillStyle = l; g.fillRect(0, 0, 1920, 1080);
  g.restore();
  g.save(); g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.3; g.drawImage(k.manchas, 0, 0, 1920, 1080); g.restore();
}

function lupa(g, x, y, r, ang) {
  g.save(); g.translate(x, y); g.rotate(ang);
  // el mango
  g.save(); g.translate(0, r * 0.95);
  k.redondo(g, -r * 0.16, 0, r * 0.32, r * 1.3, r * 0.14);
  const mg = g.createLinearGradient(-r * 0.16, 0, r * 0.16, 0); mg.addColorStop(0, "#2a1608"); mg.addColorStop(0.45, "#8a5326"); mg.addColorStop(1, "#2a1608");
  g.fillStyle = mg; g.fill(); g.restore();
  // el aro de metal
  g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.lineWidth = r * 0.16;
  const ag = g.createLinearGradient(-r, -r, r, r); ag.addColorStop(0, "#f4f6f9"); ag.addColorStop(0.5, "#8b939e"); ag.addColorStop(1, "#e2e6eb");
  g.strokeStyle = ag; g.stroke();
  // el cristal: aumenta lo de detrás (una etiqueta) y brilla
  g.save(); g.beginPath(); g.arc(0, 0, r * 0.92, 0, Math.PI * 2); g.clip();
  g.fillStyle = "rgba(190,225,255,0.18)"; g.fillRect(-r, -r, 2 * r, 2 * r);
  g.drawImage(sprites()[0], -r * 0.85, -r * 0.6, r * 1.7, r * 1.19);
  const rf = g.createLinearGradient(-r, -r, r, r); rf.addColorStop(0, "rgba(255,255,255,0.45)"); rf.addColorStop(0.35, "rgba(255,255,255,0)"); rf.addColorStop(1, "rgba(255,255,255,0.1)");
  g.fillStyle = rf; g.fillRect(-r, -r, 2 * r, 2 * r);
  g.restore();
  g.restore();
}

export function dibuja(g, t) {
  fondo(g, t);
  const S = sprites(), E = esc(t), Z = acerca(t);
  g.save(); g.translate(LX, LY); g.scale(Z, Z); g.translate(-LX, -LY + 60 * (Z - 1));
  g.save(); g.translate(CX, BASE); g.scale(E, E); g.translate(-CX, -BASE);
  // las etiquetas: las que ya cayeron, en su sitio; las que caen, por el aire
  for (const e of ETQ) {
    if (t < e.cae - 1.2) continue;
    const yS = BASE - 40 - altura(e.x, e.f) * (0.55 + 0.45 * e.h), u = tr(t, e.cae - 1.2, e.cae);
    const y = mez(-1100, yS, u * u), x = e.x + e.dx * (1 - u), ang = e.ang + e.giro * (1 - u);
    const w = 150 * e.tam;
    g.save(); g.translate(x, y); g.rotate(ang); g.drawImage(S[e.s], -w * 0.666, -w * 0.466, w * 1.333, w * 0.933); g.restore();
  }
  g.restore();

  // la lupa: entra en «Nadie» y revisa una etiqueta, una sola
  const entraL = entra(tr(t, Tnadie - 0.2, Tnadie + 0.4));
  if (entraL > 0) {
    const tapa = su(tr(t, Tmano - 0.15, Tmano + 0.45));
    const x = mez(-200, LX, entraL) + 30 * Math.sin((t - Tnadie) * 4) * (1 - tapa), y = LY + 20 * Math.cos((t - Tnadie) * 5) * (1 - tapa) + 60 * tapa;
    lupa(g, x, y, 140, -0.5);
    // la avalancha encima
    for (const a of AVAL) {
      const u = tr(t, Tmano - 0.4 + a.d, Tmano + 0.1 + a.d);
      if (u <= 0) continue;
      const w = 150 * a.tam, xx = mez(a.x + 500, a.x, entra(u)), yy = mez(a.y - 700, a.y, entra(u)), ang = a.ang + 4 * (1 - u);
      g.save(); g.translate(xx, yy); g.rotate(ang); g.drawImage(S[a.s], -w * 0.666, -w * 0.466, w * 1.333, w * 0.933); g.restore();
    }
  }

  g.restore();

  // la cifra: corre hasta 1.200 millones y se queda
  const al = su(tr(t, T0 + 0.1, T0 + 0.4)) * (1 - su(tr(t, Tnadie - 0.3, Tnadie)));
  const n = Math.round(1200 * su(tr(t, T0 + 0.2, Tcifra + 0.6)));
  if (al > 0) { g.save(); g.globalAlpha = 0.6 * al; const vg = g.createRadialGradient(CXC, 280, 20, CXC, 280, 560); vg.addColorStop(0, "rgba(8,4,20,1)"); vg.addColorStop(1, "rgba(8,4,20,0)"); g.fillStyle = vg; g.fillRect(0, 0, 1300, 700); g.restore(); }
  if (al > 0) { g.save(); g.globalAlpha = 0.85 * al; k.redondo(g, CXC - 300, 200, 600, 160, 44); g.fillStyle = "#0b0718"; g.fill(); g.restore(); }
  k.pastilla(g, CXC, 280, (n / 1000).toFixed(1), "billion", "255,120,100", al, 130);
  k.etiqueta(g, CXC - 150, 380, "promotions a year", "255,150,130", al * su(tr(t, Tano - 0.3, Tano)), 40);
  // una franja oscura abajo, para que los subtítulos se lean sobre las etiquetas
  const fb = g.createLinearGradient(0, 840, 0, 1080); fb.addColorStop(0, "rgba(10,4,18,0)"); fb.addColorStop(1, "rgba(10,4,18,0.75)");
  g.fillStyle = fb; g.fillRect(0, 840, 1920, 240);
  sombraSubtitulos(g, t);
}

export const momentos = { cifra: Tcifra + 0.6, lupa: Tnadie, avalancha: Tmano };

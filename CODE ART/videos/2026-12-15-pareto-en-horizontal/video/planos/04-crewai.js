// «… los agentes se ponen a trabajar dentro de CrewAI, con el gobierno de ASIMOV.»
// - «agentes»: un monitor; dos agentes llegan volando y se meten en la pantalla, donde arranca el flujo (el clip del
//   creador: «crewai run»).
// - «trabajar»: la cámara entra a la línea «crewai run»; «CrewAI»: baja a la caja «Flow Started».
// - «gobierno»: la cámara se aleja; en «ASIMOV» un escudo dorado se enciende sobre el monitor y un anillo de luz lo
//   rodea. Reposa antes del corte.
import * as k from "#kit";
import { v } from "#voz";
import { agente, monitor, escudo, cargar, clip, fondoAncho } from "../mundo.js";
import { loadImage } from "@napi-rs/canvas";
import { readFileSync } from "node:fs";

await cargar("inicio");

const f5 = v.frase(5);
export const desde = f5.t("agents");
export const entrada = "corte";

const { suave: su, tramo: tr, mez, entra } = k;
const Tag = f5.t("agents"), Ttrab = f5.t("work"), Tcrew = f5.t("crewai"), Tgob = f5.t("under"), Tasi = f5.t("asimov"), Tfin = f5.fin;
const W = 960, H = 810, MX = 540, MY = 1110, X0 = MX - W / 2, Y0 = MY - H / 2;

// La cámara: se acerca despacio al monitor mientras trabajan; se aleja en «gobierno» para el escudo.
const cam = (t) => [mez(0.9, 1.0, su(tr(t, Tag, Tgob))) - 0.1 * su(tr(t, Tgob, Tgob + 0.5)), MX, MY + 40];

// Las dos líneas que importan, recortadas del clip en alta resolución, en grande sobre el monitor.
// Las dos cajas de la terminal, redibujadas a resolución completa (las capturas eran pequeñas y se pixelaban al
// ampliarlas): el mismo texto y los mismos colores que la terminal del creador. Se dibujan la primera vez que hacen falta.
const MONO = "JetBrains Mono, DejaVu Sans Mono, monospace";
function lienzoTexto(w, h, dibuja) {
  const l = k.lienzo(w * 2, h * 2), c = l.getContext("2d");
  c.scale(2, 2); c.fillStyle = "#1e1f22"; c.fillRect(0, 0, w, h); c.textBaseline = "middle"; c.textAlign = "left";
  dibuja(c); return l;
}
const trozos = (c, x, y, partes) => { for (const [tx, col] of partes) { c.fillStyle = col; c.fillText(tx, x, y); x += c.measureText(tx).width; } };
let CMDS = null, FLOWS = null;
const CMD = () => CMDS ??= lienzoTexto(900, 140, (c) => {
  c.font = `600 64px ${MONO}`;
  trozos(c, 60, 72, [["insights> ", "#e6e6e6"], ["crewai run", "#d2e06a"]]);
});
const FLOW = () => FLOWS ??= lienzoTexto(940, 190, (c) => {
  c.font = `600 40px ${MONO}`;
  trozos(c, 32, 42, [["Flow Started", "#5aa4f5"]]);
  trozos(c, 32, 95, [["Name: ", "#e6e6e6"], ["PromoInsightsFlow", "#5aa4f5"]]);
  c.font = `600 34px ${MONO}`;
  trozos(c, 32, 148, [["ID: ", "#e6e6e6"], ["7501c68d-75c6-4706-8f09-1514e7036fb6", "#5aa4f5"]]);
});

function recuadro(g, img, cx, cy, w, u, al) {
  if (al <= 0.01) return;
  const h = w * img.height / img.width, s = mez(0.35, 1, entra(u)), A = g.globalAlpha;
  g.save(); g.globalAlpha = A * al; g.translate(cx, cy); g.scale(s, s);
  k.brillo(g, 0, 0, w * 1.5, "cian", 0.35);
  g.save(); g.shadowColor = "rgba(0,0,0,0.7)"; g.shadowBlur = 50; g.shadowOffsetY = 20;
  k.redondo(g, -w / 2 - 24, -h / 2 - 24, w + 48, h + 48, 26); g.fillStyle = "#16181d"; g.fill(); g.restore();
  k.redondo(g, -w / 2 - 24, -h / 2 - 24, w + 48, h + 48, 26); g.strokeStyle = "rgba(120,230,255,0.9)"; g.lineWidth = 4; g.stroke();
  g.drawImage(img, -w / 2, -h / 2, w, h);
  g.restore();
}

export function dibuja(g, t) {
  fondoAncho(g, 960, 470, 0.25);
  const [Z, px, py] = cam(t);
  // (a pantalla ancha, el monitor entero cabe por encima de los subtítulos: todo el mundo a 0.8)
  g.save(); g.translate(960, 440); g.scale(Z * 0.8, Z * 0.8); g.translate(-px, -py);

  // el anillo de ASIMOV, detrás del monitor
  const anillo = su(tr(t, Tasi - 0.2, Tasi + 0.3));
  if (anillo > 0) {
    g.save(); g.globalCompositeOperation = "lighter";
    for (const [w, a] of [[40, 0.12], [14, 0.35], [5, 0.9]]) {
      g.strokeStyle = `rgba(255,210,120,${a * anillo})`; g.lineWidth = w;
      g.beginPath(); g.ellipse(MX, MY + 40, 620 * mez(0.8, 1, anillo), 560 * mez(0.8, 1, anillo), 0, -Math.PI / 2, -Math.PI / 2 + 6.27 * anillo); g.stroke();
    }
    g.restore();
  }

  monitor(g, MX, MY, W, H, (p) => {
    const im = clip("inicio", t - Tag);
    p.drawImage(im, 0, 0, W, H);
    // las rutas con el usuario, borrosas
    p.save(); p.beginPath(); p.rect(0, 96, W, 52); p.rect(0, 700, W, 110); p.clip(); p.filter = "blur(7px)"; p.drawImage(im, 0, 0, W, H); p.restore();
    // el resplandor al entrar los agentes en la pantalla
    k.brillo(p, W / 2, H / 2, 900, "cian", 0.6 * k.pulso(t, Tag + 0.55, 0.12));
  });

  // los dos agentes: llegan volando y se meten en la pantalla (se encogen hacia ella)
  for (const [j, lado] of [[0, -1], [1, 1]]) {
    const u = tr(t, Tag - 0.1 + j * 0.08, Tag + 0.55 + j * 0.08);
    if (u <= 0 || u >= 1) continue;
    const e = entra(u), x = mez(MX + lado * 700, MX + lado * 140, e), y = mez(MY + 700, MY - 40, e), s = mez(260, 20, Math.pow(u, 2.2));
    agente(g, x, y, s, t, lado * 0.4 * (1 - u), 1 - tr(u, 0.85, 1));
  }
  g.restore();

  // «trabajar»: la orden que arranca el flujo; «CrewAI»: el flujo arrancado
  const sale = 1 - su(tr(t, Tgob - 0.25, Tgob + 0.1));
  const uA = tr(t, Ttrab - 0.05, Ttrab + 0.3), uB = tr(t, Tcrew + 0.35, Tcrew + 0.7);
  recuadro(g, CMD(), 960, 300, 900, uA, Math.min(uA * 3, 1) * sale);
  recuadro(g, FLOW(), 960, 570, 940, uB, Math.min(uB * 3, 1) * sale);

  // el escudo de ASIMOV, por encima de todo (en pantalla, fuera del zoom)
  const es = entra(tr(t, Tasi - 0.25, Tasi + 0.25));
  escudo(g, 1620, 380, mez(520, 300, es), es, k.pulso(t, Tasi + 0.3, 0.2));
  k.etiqueta(g, 1620 - 125, 560, "ASIMOV", "255,210,120", su(tr(t, Tasi + 0.1, Tasi + 0.4)), 46);
}

export const momentos = { entran: Tag + 0.55, cmd: Ttrab, flow: Tcrew + 0.35, escudo: Tasi };

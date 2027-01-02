// «Tu grasa vive en células que parecen globos llenos de aceite.»
// Seguimos cayendo. Abajo, entre miles de globos de oro, hay uno con ella dentro, tan tranquila en su aceite. Nos ve venir, abre los
// ojos… y en «globos» caemos encima: se hunde, nos devuelve como una cama elástica y el mar entero se bambolea. En «aceite», se
// mece de lado a lado y mira subir una burbuja.
import * as k from "#kit";
import { v } from "#voz";
import { burbuja, resplandor } from "#piezas/celulas.js";
import { caeCasa, caida, golpe, lim, llega, marDeGlobos, techo } from "../mundo.js";

const { mez, suave, tramo } = k, { PI, abs, cos, exp, max, min, sin } = Math;
const f = v.frase(3), T0 = f.inicio - 0.04, Tcel = f.t("celulas"), Tpar = f.t("parecen"), Tglo = f.t("globos"), Tlle = f.t("llenos"), Tace = f.t("aceite"), Tfin = v.frase(4).inicio - 0.04;
export const desde = () => T0;
export const entrada = "sigue";

// los momentos (los usa sonidos.js)
export const nosVe = Tcel, choca = Tglo, lanza = Tglo + 0.13, recae = Tglo + 0.52, burbujaSube = Tace - 0.2, burbujaPop = Tace + 0.3;

// la piel: se hunde de golpe y se va quedando quieta
const hoyo = k.claves([[Tglo - 0.05, 0], [Tglo + 0.08, 1], [Tglo + 0.26, 0], [Tglo + 0.4, 0.42], [Tglo + 0.55, 0.02], [Tglo + 0.68, 0.16], [Tglo + 0.84, 0]]);

function ella(t) {
  const ve = suave(tramo(t, Tcel, Tcel + 0.12)), susto = suave(tramo(t, Tpar + 0.02, Tpar + 0.16)), b = { ang: 0 };
  if (t < Tglo) {
    const a = 1 - ve, mira = [mez(0.5 * sin(t * 1.3 + 2), mez(mez(-0.85, 0.85, suave(tramo(t, Tcel + 0.24, Tcel + 0.4))), 0, suave(tramo(t, Tpar - 0.08, Tpar + 0.02))) * suave(tramo(t, Tcel + 0.14, Tcel + 0.24)), ve), mez(0.1, -0.12, ve)];
    return { x: 0.07 * sin(t * 1.9), y: 0.1 + 0.05 * sin(t * 2.7) - 0.1 * golpe(t, Tcel, 2.6, 5) + 0.16 * suave(tramo(t, Tglo - 0.28, Tglo - 0.04)), ang: 0.3 * a, sx: 1 + 0.03 * sin(t * 5) + 0.1 * golpe(t, Tcel, 4, 7) + 0.1 * suave(tramo(t, Tglo - 0.28, Tglo - 0.04)), sy: 1 - 0.03 * sin(t * 5) - 0.1 * golpe(t, Tcel, 4, 7) - 0.12 * suave(tramo(t, Tglo - 0.28, Tglo - 0.04)), cara: { mira, abre: mez(1, mez(1.12, 1.24, susto), ve), parpado: 0.3 * a, cejas: -0.8 * susto } };
  }
  // el golpe la aplasta contra el fondo, sale disparada hacia arriba, vuelve a caer en el aceite y se queda meciéndose
  const sube = tramo(t, lanza, recae), y = t < lanza ? mez(0.26, 0.42, suave(tramo(t, Tglo, Tglo + 0.08))) : t < recae ? mez(0.42, 0.06, sube) - 0.72 * 4 * sube * (1 - sube) * (1 - 0.35 * sube) : 0.08 + 0.2 * golpe(t, recae - 0.02, 1.9, 3.2), vy = t > lanza && t < recae ? 1 - 2 * sube : 0;
  const ola = exp(-max(0, t - recae) * 0.9), x = 0.24 * sin((t - recae) * 5.2) * ola * tramo(t, recae, recae + 0.15), plano = (1 - tramo(t, lanza - 0.03, lanza + 0.05)) * tramo(t, Tglo - 0.02, Tglo + 0.05), caeG = golpe(t, recae - 0.02, 3.2, 5.5);
  const sigue = tramo(t, burbujaSube + 0.04, burbujaSube + 0.14) * (1 - tramo(t, burbujaPop + 0.1, burbujaPop + 0.2)), bu = burbu(t), fin = suave(tramo(t, burbujaPop + 0.12, burbujaPop + 0.24)), guino = exp(-(((t - burbujaPop - 0.03) / 0.035) ** 2));
  b.x = x; b.y = y; b.ang = 0.35 * x * 2; b.sx = 1 + 0.2 * plano - 0.16 * abs(vy) + 0.2 * caeG + 0.02 * sin(t * 6); b.sy = 1 - 0.2 * plano + 0.2 * abs(vy) - 0.2 * caeG - 0.02 * sin(t * 6);
  b.cara = { mira: [mez(mez(0.7 * sin((t - recae) * 5.2 + 0.6) * ola, lim((bu.x - x) * 2.2, -1, 1), sigue), 0, fin), mez(mez(t < recae ? -0.7 * vy : 0.1, lim((bu.y - y) * 1.8, -1, 1), sigue), -0.05, fin)], abre: (t < lanza ? 0.1 : mez(1.25, 1.06, tramo(t, recae, recae + 0.3))) * (1 - 0.95 * guino), aprieta: t < lanza + 0.02 ? 1 : 0, rie: t > lanza + 0.1 && t < recae - 0.04 ? 1 : 0, cejas: 0 };
  return b;
}
// la burbuja de «aceite»: sale del fondo, sube meneándose y revienta en la superficie (en radios del globo)
function burbu(t) { const u = tramo(t, burbujaSube, burbujaPop) ** 1.15; return { x: 0.5 - 0.1 * u + 0.05 * sin(t * 13), y: mez(0.7, -0.5, u), u, r: 0.055 + 0.035 * u }; }

export function dibuja(g, t) {
  const B = golpe(t, Tglo - 0.01, 1.5, 2.7), h = hoyo(t), S = 0.2 * golpe(t, Tglo - 0.03, 2.5, 4), tras = tramo(t, Tglo, Tglo + 0.1), flota = suave(tramo(t, Tglo + 0.5, Tfin)), esc = exp(caida(t)) * (1 + 0.15 * B) * (1 + 0.05 * flota), olas = 1 + 3.4 * tras * exp(-max(0, t - Tglo - 0.1) * 1.3);
  const jy = 26 * golpe(t, Tglo, 3.4, 6), jx = 9 * golpe(t, Tglo, 5, 7);
  g.save(); g.translate(540 + jx, 960 + jy); g.rotate(0.11 * sin(PI * tramo(t, T0, Tglo + 0.1)) ** 2 + 0.025 * golpe(t, Tglo, 1.2, 3) + 0.014 * sin((t - Tglo) * 2.2) * tras); g.translate(-540, -960);
  marDeGlobos(g, t, { escala: esc, op: { hunde: h, rebota: [540, 1010], mece: olas } });
  // la onda del golpe, que corre por el mar
  const w = tramo(t, Tglo + 0.02, Tglo + 0.6); if (w > 0 && w < 1) { const e = 1 - (1 - w) ** 1.8, R = 380 + 900 * e, q = g.createRadialGradient(540, 1010, R * 0.72, 540, 1010, R * 1.1), a = (1 - w) ** 1.4; q.addColorStop(0, "rgba(255,214,110,0)"); q.addColorStop(0.55, `rgba(255,226,140,${0.5 * a})`); q.addColorStop(0.72, `rgba(255,240,190,${0.6 * a})`); q.addColorStop(1, "rgba(255,200,90,0)"); g.save(); g.globalCompositeOperation = "screen"; g.fillStyle = q; g.fillRect(-60, -60, 1200, 2040); g.restore(); }
  const k1 = t < Tglo ? 1 : (1 + 0.17 * B) * mez(1, 0.95, flota), bu = burbu(t), pop = tramo(t, burbujaPop, burbujaPop + 0.22);
  resplandor(g, 540, 1010, 760, 0.35 * tras, "255,170,40");
  caeCasa(g, t, { b: ella(t), hunde: h, mece: olas, sx: 1 + S + 0.06 * h, sy: 1 - S - 0.1 * h, ...(t < Tglo ? {} : { r: 455 * k1, x: 540, y: 1010 + 40 * h }), encima: (g, c) => {
    if (bu.u > 0 && pop <= 0) burbuja(g, c.x + bu.x * c.r, c.y + bu.y * c.r, bu.r * c.r, { tono: "dentro", al: min(1, bu.u * 8) });
    if (pop > 0 && pop < 1) { const X = c.x + 0.4 * c.r, Y = c.nivel(0.4); g.save(); g.globalCompositeOperation = "screen"; g.lineWidth = 9 * (1 - pop); g.strokeStyle = `rgba(255,248,210,${0.9 * (1 - pop)})`; g.beginPath(); g.ellipse(X, Y, c.r * (0.08 + 0.2 * pop), c.r * (0.03 + 0.06 * pop), 0, 0, 6.28); g.stroke(); g.restore(); for (let i = 0; i < 6; i++) { const a = -PI / 2 + (i - 2.5) * 0.42, d = c.r * 0.24 * pop; burbuja(g, X + cos(a) * d, Y + sin(a) * d + c.r * 0.2 * pop * pop, c.r * 0.018 * (1 - pop), { tono: "dentro" }); } }
  } });
  g.restore();
  techo(g, 1, 1 - suave(tramo(t, T0 - 0.38, T0 - 0.1)));
}

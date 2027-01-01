// «Así que te tomas un refresco con la comida, y tu hambre cree que fue agua.» (36,86-40,98)
// Otra vez el comedor del Hambre. Cae la lata, cae por fin el almuerzo. El Hambre se pone sus lentes para ver bien qué hay en la lata…
// y ante sus ojos se vuelve un vaso de agua. «Ah, agua.» Y a comérselo todo.
import * as k from "#kit";
import { v } from "#voz";
import { bicho, tenedor } from "#piezas/bichos.js";
import { lata } from "#piezas/casa.js";
import { almuerzo, comedor, destello, gafas, golpe, late, llega, mesa, parpadeo, vasoAgua, velo } from "../mundo.js";

const { mez, suave, tramo } = k, { PI, abs, cos, exp, floor, max, min, sin } = Math, TAU = PI * 2, F = v.frase(9), T0 = F.inicio - 0.02, Tre = F.t("refresco"), Tco = F.t("comida"), Thh = F.t("hambre"), Tcr = F.t("cree"), Tfu = F.t("fue"), Tag = F.t("agua"), FIN = v.frase(10).inicio - 0.02;
export const desde = () => T0;
export const caeLata = Tre + 0.04, caePlato = Tco + 0.04, lentes = Thh + 0.02, mira_ = Tcr, vuelve = Tag + 0.02, come = [Tag + 0.4, Tag + 0.56];

const CX = 838, CYB = 1404, HXX = 452; // la lata y el Hambre
export function dibuja(g, t) {
  const ce = suave(tramo(t, Thh + 0.16, Tcr + 0.16)) * (1 - suave(tramo(t, come[0] - 0.16, come[0] + 0.06))), z = mez(1.02 + 0.04 * tramo(t, T0, Thh), 1.34, ce), fx = mez(540, 600, ce), fy = mez(1120, 1132, ce), sac = 13 * golpe(t, caeLata, 7, 8) + 20 * golpe(t, caePlato, 7, 7) + 8 * golpe(t, come[0], 9, 9) + 8 * golpe(t, come[1], 9, 9);
  g.save(); g.translate(540, 1120 + sac); g.scale(z, z); g.translate(-fx, -fy); comedor(g, t, { foco: 540 });
  const gl = llega(t, lentes - 0.12, 9, 9) * (t > lentes - 0.12 ? 1 : 0), pl = tramo(t, caePlato - 0.17, caePlato), la = tramo(t, caeLata - 0.17, caeLata), ag = tramo(t, vuelve - 0.05, vuelve + 0.13), brinca = 0.9 * max(0, golpe(t, caePlato, 3, 4)) + 0.3 * max(0, golpe(t, caeLata, 4, 6)), ham = t > caePlato ? 1 : 0, par = parpadeo(t, Tcr + 0.12, T0 + 0.28), asi = ag >= 1 && t < come[0] ? sin((t - vuelve) * 21) * 0.07 : 0;
  const cara = t < caeLata - 0.1 ? "aburrido" : t < caePlato - 0.12 ? "duda" : t < caePlato + 0.5 ? ["sorpresa", "contento", suave(tramo(t, caePlato + 0.04, caePlato + 0.2))] : t < vuelve ? "duda" : t < come[0] ? "contento" : ["grito", "contento", abs(sin((t - come[0]) * 19))], mira = t < caeLata - 0.1 ? [0.1, 0.4] : t < caePlato - 0.12 ? [0.9, 0.55] : t < Tcr - 0.2 ? [0.1, 0.95] : t < come[0] ? [1, 0.5] : [0.05, 1];
  const mano = t > caePlato - 0.05 && t < lentes - 0.1 ? suave(tramo(t, caePlato - 0.05, caePlato + 0.08)) * (1 - suave(tramo(t, lentes - 0.24, lentes - 0.12))) : 0, aj = suave(tramo(t, lentes - 0.1, lentes)) * (1 - suave(tramo(t, Tcr + 0.1, Tcr + 0.3))), pin = come.reduce((a, T) => a + suave(tramo(t, T - 0.09, T)) * (1 - suave(tramo(t, T + 0.01, T + 0.13))), 0);
  bicho(g, "hambre", { x: HXX + 46 * ce, y: 1432 - 30 * brinca, e: 2.2, t, semilla: 1, cara: { de: cara, cierra: par }, mira, inclina: 0.07 * ce + asi, manoI: [mez(-148, -40, pin), mez(mez(-122, -262, mano), -96, pin)], punoI: 1, codoI: pin > 0.1 ? -1 : 1, enManoI: (g) => { g.save(); if (pin > 0) g.rotate(0.9 * pin); tenedor(g); g.restore(); }, manoD: [mez(mez(150, 150, mano), 104, aj), mez(mez(-112, -268, mano), -196, aj)], punoD: aj > 0.5 ? 1 : 0, encima: (g) => { if (gl > 0) gafas(g, min(1.06, gl)); } });
  mesa(g, { e: 1.04 });
  if (la > 0) { const x = CX, y = CYB - 900 * (1 - la * la), q = 0.07 * golpe(t, caeLata, 7, 8) + 0.03 * golpe(t, caePlato, 8, 8); g.fillStyle = `rgba(60,8,10,${0.4 * la})`; g.beginPath(); g.ellipse(x + 10, CYB - 4, 88, 22, 0, 0, TAU); g.fill(); const e = 0.36, H = 900 * e;
    if (ag < 1) { g.save(); if (ag > 0) { g.beginPath(); g.rect(x - 300, y - H - 60 + (H + 90) * ag, 600, 900); g.clip(); } g.translate(x, y); g.scale(1 + q, 1 - q); lata(g, { x: 0, y: 0, e, ang: 0.05 * golpe(t, caePlato, 6, 5), abierta: 1, frio: 1, t, ancla: "base", sombra: false }); g.restore(); }
    if (ag > 0) { const po = 1 + 0.12 * late(t, vuelve + 0.1, 6) * sin((t - vuelve) * 20); g.save(); if (ag < 1) { g.beginPath(); g.rect(x - 300, y - H - 260, 600, 200 + (H + 90) * ag); g.clip(); } vasoAgua(g, { x, y: y + 6, e: 0.8 * po }); g.restore(); if (ag < 1) { const yy = y - H - 60 + (H + 90) * ag; k.brillo(g, x, yy, 210, "170,226,255", 1); g.save(); g.globalCompositeOperation = "screen"; g.fillStyle = "#DDF6FF"; k.redondo(g, x - 124, yy - 6, 248, 12, 6); g.fill(); g.restore(); } const r = k.azar(8); for (let i = 0; i < 12; i++) { const u = (t - vuelve - 0.08 * r()) / (0.45 + 0.4 * r()), a = r() * TAU, d = 90 + 170 * r(); if (u > 0 && u < 1) destello(g, x + cos(a) * d * (0.5 + 0.5 * u), y - 170 + sin(a) * d * (0.6 + 0.6 * u), 60 * sin(u * PI), 1, "200,238,255"); } k.brillo(g, x, y - 170, 360, "120,200,255", 0.6 * late(t, vuelve, 3)); } }
  if (pl > 0) { const q = 0.06 * golpe(t, caePlato, 7, 8), ap = suave(tramo(t, come[0] - 0.02, come[1] + 0.1)); g.save(); g.translate(410, 1428 - 1100 * (1 - pl * pl)); g.scale(1 + q, 1 - q); almuerzo(g, { x: 0, y: 0, e: 0.56, t, vapor: 1, sube: max(0, golpe(t, caePlato, 3.4, 4)) * 1.6, come: 0.24 * ap }); g.restore(); if (t > caePlato) k.brillo(g, 410, 1380, 420, "255,226,170", 0.5 * late(t, caePlato, 4)); }
  for (const T of come) { const r = k.azar(T * 100 | 0); for (let i = 0; i < 9; i++) { const u = (t - T) / 0.4, a = -PI / 2 + (r() * 2 - 1) * 1.1, d = 200 * (0.4 + r()); if (u > 0 && u < 1) { g.fillStyle = ["#FFF6E3", "#DB8430", "#7FC040"][i % 3]; g.beginPath(); g.arc(420 + cos(a) * d * u, 1380 + sin(a) * d * u + 260 * u * u, 8 * (1 - u) + 2, 0, TAU); g.fill(); } } }
  g.restore(); velo(g, "24,6,8", 0.88);
}

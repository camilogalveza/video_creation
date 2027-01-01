// «La insulina es la llave: abre tus músculos y el azúcar entra.» (15,78-19,62)
// La pared del músculo, cortada: afuera, los terrones esperan ante las puertas cerradas; adentro, las fibras tienen hambre. Llega la llave,
// verde lima y enorme, entra en la cerradura y gira: las puertas caen una tras otra, clac, clac, clac, y el azúcar entra en tropel.
import * as k from "#kit";
import { v } from "#voz";
import { bicho } from "#piezas/bichos.js";
import { globulo } from "#piezas/celulas.js";
import { cerradura, dentroMusculo, llave, pared, PARED, puerta } from "#piezas/insulina.js";
import { fondoDentro } from "#piezas/pintura.js";
import { destello, golpe, late, lim, llega, terron, velo } from "../mundo.js";

const { mez, suave, tramo } = k, { PI, abs, cos, exp, max, min, sin } = Math, TAU = PI * 2, F = v.frase(5), T0 = F.inicio - 0.02, Tin = F.t("insulina"), Tll = F.t("llave"), Tab = F.t("abre"), Tmu = F.t("músculos"), Taz = F.t("azúcar"), Ten = F.t("entra"), FIN = v.frase(6).inicio - 0.02;
export const desde = () => T0;
export const llegaLlave = Tll + 0.04, gira = Tab + 0.06, puertas = [0.1, 0.2, 0.32, 0.44].map((d) => gira + d), entra = Taz - 0.06;

const { x: MX, ancho: MW, puertas: PY, cerradura: LY } = PARED, AL = 92; // la pared, los centros de las puertas, la cerradura y media puerta
// los que esperan: [puerta, x, y, e] y los que llegan detrás
const ESP = [[0, 470, 860, 0.84], [1, 462, 1330, 0.88], [2, 440, 690, 0.74], [3, 436, 1530, 0.92], [0, 290, 800, 0.8], [1, 268, 1400, 0.95], [2, 240, 640, 0.66], [3, 250, 1600, 0.98], [0, 120, 900, 0.86], [1, 96, 1290, 0.9]], MAS = Array.from({ length: 20 }, (_, i) => { const r = k.azar(i * 17 + 3); return { p: i % 4, T: entra + 0.12 + i * 0.062 + 0.03 * r(), y: 560 + 1100 * r(), e: 0.66 + 0.3 * r(), s: r() * 9 }; });
const DUR = 0.95, sale = (i) => (i < 4 ? puertas[ESP[i][0]] + 0.12 + 0.02 * i : entra - 0.12 + (i - 4) * 0.06), BOCA = [[1222, 968], [922, 1262]]; // las bocas: la fibra de atrás y la de adelante
const LLEGAN = [...ESP.map((a, i) => [sale(i) + DUR - 0.05, a[0] % 2]), ...MAS.map((m) => [m.T + DUR - 0.05, m.p % 2])].sort((a, b) => a[0] - b[0]);
export const comen = LLEGAN.map((a) => a[0]).filter((t, i, L) => t < FIN - 0.05 && (!i || t - L[i - 1] > 0.06));
export function dibuja(g, t) {
  const gi = suave(tramo(t, gira - 0.05, gira + 0.12)), on = t > gira ? 1 : 0, ab = puertas.map((T) => (t < T ? 0 : min(1.06, 1 - exp(-9 * (t - T)) * abs(cos(8 * (t - T)))))), sac = 14 * golpe(t, llegaLlave, 8, 7) + 16 * golpe(t, gira + 0.06, 7, 7) + puertas.reduce((a, T) => a + 6 * golpe(t, T + 0.1, 9, 9), 0);
  const cx = k.claves([[T0, 430], [Tin, 440], [llegaLlave, 500], [gira, 560], [Tmu, 600], [entra, 660], [Ten, 850], [FIN, 900]])(t), z = k.claves([[T0, 1.0], [llegaLlave, 1.04], [gira, 1.1], [Tmu, 1.0], [Ten, 1.06], [FIN, 1.14]])(t);
  fondoDentro(g, t, { color: "sangre", foco: [300, 1000], fuerza: 0.9 }); g.save(); g.translate(540 + sac * 0.6, 1080 + sac * 0.3); g.scale(z, z); g.translate(-cx, -1080);
  const q = k.azar(8); for (let i = 0; i < 9; i++) { const x = -260 + 760 * q(), y = 500 + 1200 * q(), r = 46 + 40 * q(); globulo(g, x + 16 * sin(t * 0.8 + i), y + 20 * cos(t * 0.7 + i), r, 0.5 + 0.4 * sin(i), i + t * 0.3, 0.75); }
  dentroMusculo(g);
  const fel = suave(tramo(t, Ten - 0.1, Ten + 0.15)); k.brillo(g, 1000, 1250, 620, "255,206,170", 0.2 + 0.4 * fel);
  for (const [i, [x, y, e]] of [[1230, 1260, 1.5], [930, 1640, 1.95]].entries()) { const m = LLEGAN.reduce((a, [T, j]) => (j === i ? max(a, t < T ? suave(tramo(t, T - 0.12, T - 0.02)) : late(t, T, 9)) : a), 0), ham = t < gira; bicho(g, "fibra", { x, y, e, t, semilla: i + 2, cara: ham ? ["duda", "triste", i] : [t < Ten - 0.1 ? "sorpresa" : "contento", "grito", min(1, m * 1.3)], mira: ham ? [-0.8, 0.05] : [-0.85, -0.2], manoI: [mez(-96, -150, fel), mez(-120, -230 + 12 * sin(t * 15 + i), fel)], manoD: [mez(96, 140, fel), mez(-116, -250 - 12 * sin(t * 15 + i), fel)], punoI: 0, aplasta: 0.06 * m, sube: 20 * fel * abs(sin(t * 9 + i)), luz: 0.1 * m }); k.brillo(g, x, y - 150 * e, 210 * e, "255,214,226", 0.5 * m); }
  // la luz que sale por las puertas
  g.save(); g.globalCompositeOperation = "screen"; for (const [i, y] of PY.entries()) if (ab[i] > 0) { const l = g.createLinearGradient(MX + 60, 0, MX - 420, 0); l.addColorStop(0, `rgba(255,220,180,${0.55 * ab[i]})`); l.addColorStop(1, "rgba(255,200,160,0)"); g.fillStyle = l; g.beginPath(); g.moveTo(MX + MW, y - AL * 0.9); g.lineTo(MX - 430, y - AL * 2.1); g.lineTo(MX - 430, y + AL * 2.1); g.lineTo(MX + MW, y + AL * 0.9); g.fill(); } g.restore();
  // el azúcar: espera, se asoma, y en tropel
  const va = (x0, y0, p, u) => { const [bx, by] = BOCA[p % 2], X = mez(x0, bx, u), a = suave(lim((X - x0) / max(60, MX - 40 - x0))), w = lim((X - MX - MW + 30) / (bx - MX - MW + 30)); return [X, mez(mez(y0, PY[p] + 6, a), by, suave(w)) - (p % 2 ? 46 : 150) * sin(w * PI) - 14 * abs(sin(X / 46)) * (1 - w), 1 - 0.74 * suave(lim((w - 0.5) / 0.5))]; };
  const TR = []; for (const [i, [p, x, y, e]] of ESP.entries()) { const u = tramo(t, sale(i), sale(i) + DUR); if (u >= 1) continue; const susto = suave(tramo(t, Tin + 0.1, Tin + 0.3)), [X, Y, q] = u > 0 ? va(x, y, p, u ** 1.15) : [x + 12 * max(0, sin(t * 9 + i * 1.7)) * (i < 4 ? 1 : 0), y + 8 * sin(t * 3 + i), 1]; TR.push([X, Y, e * q, u > 0 || t > gira + 0.1 ? 1 : 0.3 + 0.2 * sin(t * 10 + i), u > 0 ? "contento" : t < Tin ? "triste" : t < gira ? ["sorpresa", "contento", 0.3] : "contento", u > 0 ? [0.8, 0] : t < gira ? [mez(0.8, abs(y - LY) < 320 ? -0.3 : 0.1, susto), y < LY ? 0.75 * susto : -0.75 * susto] : [0.8, 0], i, u]); }
  for (const [i, m] of MAS.entries()) { const u = tramo(t, m.T, m.T + DUR); if (u > 0 && u < 1) { const [X, Y, q] = va(-180, m.y, m.p, u); TR.push([X, Y, m.e * q, 1, "contento", [0.8, 0], m.s, u]); } }
  const fuera = TR.filter((a) => a[0] < MX + 20), den = TR.filter((a) => a[0] >= MX + 20), uno = ([X, Y, e, b, c, m, s, u]) => terron(g, { x: X, y: Y, e: e * (u > 0.94 ? max(0.02, 1 - (u - 0.94) * 16) : 1), ang: 0.1 * sin(t * 12 + s), t, semilla: s, brazos: b, cara: c, mira: m, patas: u > 0 ? 1 : 0.15 });
  den.forEach(uno); pared(g, t, { luz: on ? (d) => late(t, gira + d / 1600, 3.4) : null }); for (const [i, y] of PY.entries()) puerta(g, y, ab[i]); fuera.forEach(uno);
  for (const a of TR) if (a[0] > MX - 60 && a[0] < MX + MW + 60) destello(g, a[0], a[1] - 40, 60, 0.6);
  // la cerradura y la llave
  const ll = suave(tramo(t, T0 + 0.02, llegaLlave - 0.08)), me = suave(tramo(t, llegaLlave - 0.08, llegaLlave)), KX = mez(mez(-420, 430, ll), MX + 44, me) + 10 * golpe(t, llegaLlave, 9, 9), KY = LY + 46 * sin(ll * 5.4) * (1 - ll);
  for (let i = 0; i < 8; i++) { const w = i / 8, x = KX - 500 - 60 * i; if (ll < 1) k.brillo(g, x, KY + 30 * sin(t * 9 + i), 150 - 12 * i, "200,255,62", 0.3 * (1 - w) * (1 - me)); }
  cerradura(g, { dentro: (g) => llave(g, { x: KX, y: KY, e: 1, giro: gi * PI, brillo: 0.8 + 0.8 * late(t, gira, 3) }) });
  k.brillo(g, MX, LY, 420, "210,255,90", late(t, llegaLlave, 6) * 0.7 + late(t, gira + 0.06, 3.6)); destello(g, KX - 640, KY - 120, 90 * (0.6 + 0.4 * sin(t * 7)), 0.9);
  g.restore(); velo(g, "20,2,7", 0.92);
}

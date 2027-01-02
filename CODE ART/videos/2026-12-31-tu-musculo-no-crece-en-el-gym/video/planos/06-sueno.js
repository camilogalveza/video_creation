// «Y la obra sigue mientras duermes: en un estudio, una sola noche sin dormir la frenó un 18%.» (30,62-37,24)
// Desde el techo: él duerme y, bajo la cobija, el brazo brilla como una fábrica con la luz prendida: se ven las sombras de los obreros.
// En «una sola noche»… los ojos como platos, el celular en la mano y el reloj que corre hasta el amanecer. Corte en «la frenó»: en la
// obra bostezan, a la pared se le caen ladrillos y baja el letrero: −18 %.
import * as k from "#kit";
import { v } from "#voz";
import { cama, cobija, noche, reloj } from "#piezas/cama.js";
import { CARAS, mezCara, persona, POSES as P2 } from "#piezas/persona.js";
import { golpe, lim, llega } from "../mundo.js";
import { andamio, bicho, cables, foco, HILOS, ladrillo, palita, sello } from "../obra.js";

const { mez, suave, tramo } = k, { sin, cos, exp, floor, max, min, PI } = Math, S = v.frase(8), FIN = v.frase(9).inicio - 0.02;
const Tobra = S.t("obra"), Test = S.t("en") - 0.03, Tsola = S.t("sola"), Tsin = S.t("sin"), Tla = S.t("frenó") - 0.22, Tun = S.t("frenó"), T18 = S.t("18");
export const desde = () => S.inicio - 0.02;
// los momentos (los usa sonidos.js)
export const prende = Tobra - 0.02, martillos = Array.from({ length: 8 }, (_, i) => prende + 0.28 + i * 0.212), abre = Tsola - 0.06, amanece = Tsin + 0.3, corte = [Test, Tla], caen = [Tun + 0.06, Tun + 0.24, Tun + 0.4], letrero = T18 - 0.02;

const DUERME = { ...CARAS.alivio, sube: 0.3, boca: 0.86, cejas: [0.25, 0.25], frunce: [-0.15, -0.15], rubor: 0.5 }, DESPIERTO = { ...CARAS.sorpresa, ojos: [1.32, 1.32], pupila: 0.62, boca: 0.72, abre: 0.06, redonda: 0, sube: -0.25, cejas: [1.1, 1.1], rubor: 0.15 };
let sombras = new Map(); const sombra = (f) => { let s = sombras.get(f); if (!s) { const gol = f / 6, o = sello("obrero", { manoD: [mez(150, 130, sin(gol * PI)), mez(-250, -60, sin(gol * PI))], codoD: -1, punoD: 1, enManoD: palita, inclina: 0.24 * sin(gol * PI) }, 130), c = k.lienzo(o.w, o.h), q = c.getContext("2d"); q.drawImage(o.c, 0, 0); q.globalCompositeOperation = "source-in"; q.fillStyle = "#062A2C"; q.fillRect(0, 0, o.w, o.h); k.fijar(c); s = { ...o, c }; sombras.set(f, s); } return s; };
function dormitorio(g, t) {
  const des = t >= Test, u = des ? tramo(t, Test, Tla) : tramo(t, desde(), Test), ojo = des ? llega(t, abre, 3.4, 9) : 0, alba = des ? suave(tramo(t, Tsin - 0.1, Tla)) * 0.85 : 0, luna = des ? mez(0.2, 1.05, suave(tramo(t, abre, Tla))) : 0.12 + 0.05 * u, aire = 0.5 - 0.5 * cos((t - desde()) * 3.3);
  const w0 = suave(tramo(t, prende, Test)), z = des ? mez(1.27, 1.38, suave(u)) : mez(1, 1.3, w0), cx = des ? mez(646, 620, suave(u)) : mez(540, 560, w0), cy = des ? 870 : mez(960, 1062, w0); g.save(); g.translate(540, des ? 1010 : 960); g.scale(z, z); g.translate(-cx, -cy);
  cama(g, { luna, alba }); const flick = 0.8 + 0.2 * sin(t * 13) * sin(t * 7.7), on = des ? 1 : 0;
  const cel = (h) => { h.save(); h.translate(0, 46); h.rotate(0.1); const d = h.createLinearGradient(-44, -84, 44, 84); d.addColorStop(0, "#5B6A78"); d.addColorStop(0.5, "#26313B"); d.addColorStop(1, "#10171D"); h.fillStyle = "#9CCBFF"; k.redondo(h, -50, -92, 100, 184, 20); h.fill(); h.fillStyle = d; k.redondo(h, -46, -88, 92, 176, 17); h.fill(); h.fillStyle = "#0B1116"; k.redondo(h, -36, -78, 40, 40, 11); h.fill(); h.fillStyle = "#7C93A8"; for (const [a, b] of [[-26, -68], [-10, -52]]) { h.beginPath(); h.arc(a, b, 6, 0, 6.2832); h.fill(); } h.restore(); };
  const pose = { ...P2.frente.dePie(), cabeza: des ? 2 - 3 * ojo : 9, gira: des ? [0.34 * ojo, 0.14 * ojo] : [0.1, 0.05], ...(des ? { brazos: [{ h: 9, c: 4 }, { h: 24, c: 207, mano: "puno" }] } : {}) };
  persona(g, { x: 404, y: 1471, e: 1.12, t, vida: 0, aire: aire * 1.2, pose, cara: des ? mezCara(DUERME, { ...DESPIERTO, mira: [0.62, 0.52 + 0.14 * sin(t * 5)] }, lim(ojo)) : DUERME, ...(des ? { detras: (h) => { h.save(); h.translate(650, 944); h.rotate(0.16); h.scale(1.5, 1.5); cel(h); h.restore(); } } : {}) });
  cobija(g, { aire, y: des ? 1076 : 1050 }); noche(g, { alba });
  // las ojeras y la luz azul en la cara
  if (des) { const a = flick * lim(ojo) * (1 - 0.45 * alba); g.save(); g.globalCompositeOperation = "screen"; g.translate(628, 934); for (let i = -3; i <= 3; i++) { g.save(); g.rotate(0.16 + i * 0.15); g.beginPath(); g.rect(-620, -620, 606, 1240); g.clip(); const d = g.createRadialGradient(0, 0, 40, 0, 0, 560); d.addColorStop(0, `rgba(90,170,255,${0.13 * a})`); d.addColorStop(0.4, `rgba(90,166,255,${0.088 * a})`); d.addColorStop(1, "rgba(60,120,255,0)"); g.fillStyle = d; g.fillRect(-620, -620, 606, 1240); g.restore(); } g.restore(); }
  // el reloj: la noche pasa en un suspiro
  const h = des ? mez(23.6, 30.4, suave(tramo(t, abre, Tla - 0.1))) : 23.2 + 0.1 * u, H = floor(h) % 24, M = floor((h % 1) * 60); reloj(g, des ? 956 : 984, 640, 1, `${H % 12 || 12}:${String(M).padStart(2, "0")}`, 1);
  // el brazo, bajo la cobija: la fábrica
  if (!des || ojo < 1) {
    const p = des ? 0.55 * (1 - lim(ojo)) : t < prende ? 0 : llega(t, prende, 3, 6), X = 610, Y = 1420 - 5 * aire, tb = 0.92 + 0.08 * sin(t * 30) * sin(t * 11); if (p > 0.01) {
      g.save(); g.beginPath(); g.moveTo(-60, 1180 - 6 * aire); g.lineTo(952, 1262 - 6 * aire); g.lineTo(992, 2260); g.lineTo(-60, 2260); g.clip(); k.brillo(g, X, Y, 620, "30,190,176", 0.55 * min(1.1, p) * tb); const d = g.createRadialGradient(X, Y + 20, 20, X, Y + 10, 300); d.addColorStop(0, `rgba(255,250,196,${0.98 * min(1, p)})`); d.addColorStop(0.45, `rgba(240,246,150,${0.9 * min(1, p) * tb})`); d.addColorStop(0.78, `rgba(120,226,160,${0.55 * min(1, p) * tb})`); d.addColorStop(1, "rgba(60,190,170,0)"); g.save(); g.translate(X, Y); g.scale(1.16, 0.86); g.translate(-X, -Y); g.fillStyle = d; g.fillRect(X - 320, Y - 320, 640, 660); g.restore();
      g.beginPath(); g.ellipse(X, Y + 6, 318, 236, 0, 0, 6.2832); g.clip();
      for (const [dx, dy, e, f] of [[-196, 130, 1.5, 0], [198, 128, 1.38, 0.5], [6, 52, 1.0, 0.27]]) { const q = t < prende + 0.2 ? 0 : (((t - prende - 0.2) / 0.424 + f) % 1), o = sombra(floor(q * 6)); g.globalAlpha = 0.82 * min(1, p); g.save(); g.translate(X + dx, Y + dy); g.scale(dx > 100 ? -1 : 1, 1); g.drawImage(o.c, -o.ox * e, -o.oy * e, o.w * e, o.h * e); g.restore(); }
      g.globalAlpha = 0.82 * min(1, p); g.fillStyle = "#062A2C"; for (const [a, b] of [[-62, 104], [2, 104], [66, 104], [-30, 72], [34, 72]]) { k.redondo(g, X + a - 29, Y + b, 58, 28, 4); g.fill(); } g.restore();
    }
  }
  g.restore();
}
const MURO = []; for (let f = 0; f < 3; f++) for (let i = 0; i < (f % 2 ? 5 : 6); i++) MURO.push([f, i]); const HUECOS = [7, 9, 13];   // 3 de 17: un 18 %
function obraCansada(g, t) {
  const fl = 0.5 + 0.1 * sin(t * 19) + 0.1 * sin(t * 31), z = 1.02 + 0.05 * tramo(t, Tla, FIN) + 0.07 * suave(tramo(t, T18 + 0.5, FIN)), pum = golpe(t, letrero + 0.02, 5, 7); g.save(); g.translate(540, 1020 + 10 * pum); g.scale(z, z); g.translate(-540, -1020);
  const H = cables(g, { t, hilos: HILOS() }), duerme = (s, xs, al, osc, j) => xs.forEach((x, i) => { const n = (i + j) % 2, q = ((t * 0.7 + i * 0.37) % 1), o = n ? sello("obrero", { cara: floor(q * 4) % 4 < 2 ? "bostezo" : "aburrido", manoI: floor(q * 4) % 4 < 2 ? [-26, -128] : [-118, -60], inclina: -0.1, semilla: i % 2, apaga: osc }, al) : sello("obrero", { cara: "dormido", inclina: 0.24, manoI: [-90, -40], manoD: [110, -30], aplasta: 0.07, semilla: i % 2, apaga: osc }, al); g.drawImage(o.c, x - o.ox, s.suelo(x) + 5 - o.oy + 3 * sin(t * 2 + i), o.w, o.h); });
  duerme(H[0], [120, 330, 540, 760, 960], 116, 0.5, 0); duerme(H[1], [130, 980], 206, 0.3, 0); foco(g, 60, 560, 0.95, fl * 0.55, 1100, 0.95); foco(g, 1012, 566, 2.25, 0.05, 1000, 0.85);
  const sl = H[2].suelo; MURO.forEach(([f, i], n) => { const x = 418 + i * 124 + (f % 2) * 62, y = sl(x) - 27 - f * 54, h = HUECOS.indexOf(n); if (h < 0) return ladrillo(g, x, y, 1.3); const q = t - caen[h]; if (q < 0) return ladrillo(g, x, y, 1.3, 0.03 * sin(t * 50) * tramo(t, caen[h] - 0.25, caen[h])); const w = min(1, q / 0.1); g.strokeStyle = `rgba(190,255,245,${0.75 * w})`; g.lineWidth = 4; g.setLineDash([12, 9]); g.strokeRect(x - 56, y - 25, 112, 50); g.setLineDash([]); ladrillo(g, x + 190 * q * (h - 0.6), y - 210 * q + 1900 * q * q, 1.3 + 0.9 * q, q * 5 * (h % 2 ? 1 : -1)); });
  const cab = 0.5 - 0.5 * cos((t - Tla) * 3.4); bicho(g, "obrero", { x: 236, y: sl(236) + 9, e: 1.5, t, cara: t < T18 ? ["aburrido", "bostezo", suave(tramo(t, Tla + 0.1, Tla + 0.4)) * (1 - suave(tramo(t, T18 - 0.2, T18)))] : t < T18 + 0.95 ? ["ay", "triste", tramo(t, T18 + 0.35, T18 + 0.7)] : ["triste", "dormido", suave(tramo(t, T18 + 0.95, T18 + 1.3))], inclina: 0.05 + 0.07 * cab + 0.22 * suave(tramo(t, T18 + 1, T18 + 1.45)), mira: t < T18 ? [0.3, 0.3] : [0.55, -0.9], manoD: t < T18 ? [150, -40] : [132, -56], codoD: 1, punoD: 1, enManoD: palita, manoI: t < T18 - 0.15 && t > Tla + 0.1 ? [-20, -132] : [-116, -60], codoI: t < T18 - 0.15 && t > Tla + 0.1 ? 1 : undefined, aplasta: 0.05 + 0.03 * cab });
  // el letrero de la obra, que baja de dos cuerdas
  if (t > letrero - 0.16) { const q = tramo(t, letrero - 0.16, letrero), y = mez(-500, 742, q * q) + 46 * golpe(t, letrero, 2.6, 4.5), a = 0.05 * golpe(t, letrero, 1.7, 2.4); g.save(); g.translate(560, y - 900); g.rotate(a); g.translate(0, 900); for (const s of [-1, 1]) { g.strokeStyle = "#3A2A18"; g.lineWidth = 12; g.beginPath(); g.moveTo(s * 215, -1000); g.lineTo(s * 215, -96); g.stroke(); g.strokeStyle = "#D9B880"; g.lineWidth = 6; g.beginPath(); g.moveTo(s * 215 - 2, -1000); g.lineTo(s * 215 - 2, -96); g.stroke(); }
    g.fillStyle = "rgba(0,0,0,0.45)"; k.redondo(g, -296, -108, 616, 262, 30); g.fill(); k.redondo(g, -308, -126, 616, 262, 30); let d = g.createLinearGradient(-308, -126, 308, 136); d.addColorStop(0, "#E6FF94"); d.addColorStop(0.4, "#C8FF3E"); d.addColorStop(1, "#86BE12"); g.fillStyle = d; g.fill(); k.redondo(g, -288, -106, 576, 222, 18); g.fillStyle = "#0B1A17"; g.fill(); for (const [a, b] of [[-292, -110], [292, -110], [-292, 120], [292, 120]]) { g.fillStyle = "#F3FFD0"; g.beginPath(); g.arc(a * 0.985, b * 0.97, 7, 0, 6.2832); g.fill(); } g.textAlign = "center"; g.textBaseline = "middle"; g.font = "800 190px Figtree"; k.brillo(g, 0, 8, 330, "200,255,62", 0.28); g.fillStyle = "#D6FF62"; g.fillText("−18 %", 0, 14); g.textAlign = "left"; g.restore(); }
  g.restore(); g.save(); g.globalCompositeOperation = "soft-light"; g.fillStyle = `rgba(40,80,220,${0.34 + 0.12 * fl})`; g.fillRect(0, 0, 1080, 1920); g.restore(); const d = g.createRadialGradient(520, 1000, 300, 540, 960, 1150); d.addColorStop(0, "rgba(4,6,30,0.06)"); d.addColorStop(1, "rgba(4,6,30,0.72)"); g.fillStyle = d; g.fillRect(0, 0, 1080, 1920);
}
export function dibuja(g, t) {
  if (t < Tla) dormitorio(g, t); else obraCansada(g, t);
  const d = g.createLinearGradient(0, 0, 0, 600), q = t < Tla ? 0.62 : 0.8; d.addColorStop(0, `rgba(5,7,22,${q})`); d.addColorStop(0.75, `rgba(5,7,22,${q * 0.8})`); d.addColorStop(1, "rgba(5,7,22,0)"); g.fillStyle = d; g.fillRect(0, 0, 1080, 600);
}

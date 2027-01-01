// «¿Qué pasa en tu cuerpo cuando te tomas un refresco? Entran hasta 10 cucharaditas de azúcar, y parte de ti casi ni se entera.» (0-8,14)
// La anilla de una lata helada se levanta y revienta: gas, espuma, y la espuma nos traga. Bajamos con la ola por la garganta, que es un
// tobogán; a los lados, diez cucharas gigantes se vuelcan una tras otra. Abajo, el Hambre mira su reloj: la ola le pasa por encima y nada.
import * as k from "#kit";
import { v } from "#voz";
import { bicho, tenedor } from "#piezas/bichos.js";
import { lata } from "#piezas/casa.js";
import { MESA, comedor, cuchara, destello, espuma, golpe, gotitas, grano, late, lim, llega, mesa, parpadeo, platoVacio, refresco, reloj, velo } from "../mundo.js";

const { mez, suave, tramo } = k, { PI, abs, cos, exp, floor, max, min, sin } = Math, F1 = v.frase(1), F2 = v.frase(2), Tcp = F1.t("cuerpo"), Ttm = F1.t("tomas"), T10 = F2.t("10"), Tcc = F2.t("cucharaditas"), Taz = F2.t("azúcar"), Ty = F2.t("y"), Tpa = F2.t("parte"), Tti = F2.t("ti"), Tca = F2.t("casi"), Ten = F2.t("entera"), FIN = v.frase(3).inicio - 0.02;
export const desde = 0;
export const abre = 0.16, sube = 0.5, traga = Tcp + 0.42, cae = traga + 0.24, vuelcan = Array.from({ length: 10 }, (_, i) => F2.inicio + 0.36 + i * 0.235), llegaAbajo = Ty - 0.02, moja = Tti - 0.02, escurre = Tca + 0.42, mira_ = Ten + 0.12;

export function dibuja(g, t) { if (t < cae) lataAbre(g, t); else if (t < llegaAbajo) garganta(g, t); else estomago(g, t); tapon(g, t); }

// ---------------------------------------------------------------- la lata
const LX = 540;
export function fondoLata(g) {
  const d = g.createRadialGradient(540, 1000, 80, 540, 1000, 1250); d.addColorStop(0, "#2C6A63"); d.addColorStop(0.5, "#123A3A"); d.addColorStop(1, "#051213"); g.fillStyle = d; g.fillRect(0, 0, 1080, 1920); k.brillo(g, 260, 760, 620, "150,255,225", 0.18); k.brillo(g, 880, 1250, 560, "210,255,120", 0.16);
}
export function lataAbre(g, t, { ya = tramo(t, -0.1, abre + 0.03), cerca = 0, fondo = true, dx = 0, dy = 0 } = {}) {
  if (fondo) fondoLata(g); const z = k.claves([[0, 1], [abre, 1.05], [sube, 1.1], [traga, 1.34]])(t) + cerca, sac = 16 * golpe(t, abre, 10, 7), ll = suave(tramo(t, sube - 0.06, traga + 0.02)), cy = 1010;
  g.save(); g.translate(540 + dx, cy + dy); g.scale(z, z); g.translate(-540, -cy + sac); g.rotate(0.004 * sac);
  const L = lata(g, { x: LX, y: 2760, e: 2.34, abierta: ya, t: t + 2, gas: t - abre }); const B = L.boca;
  // la espuma sube por la boca, se derrama por la tapa y viene hacia nosotros
  if (ll > 0) { const r = k.azar(4); for (let i = 0; i < 60; i++) { const a = r() * 6.283, q = Math.sqrt(r()), s = r(), n = suave(lim(ll * 2.1 - 1.05 * (i / 60))), rx = mez(60, 430, ll), ry = mez(18, 190, ll); if (n > 0) espuma(g, B.x + cos(a) * q * rx * n, B.y + sin(a) * q * ry * n - 120 * ll * (1 - q) * n + 10, (34 + 62 * s) * (0.5 + 0.9 * ll) * n, t, i); } }
  const u = t - abre; if (u > 0 && u < 0.5) { const r = k.azar(9); g.save(); g.globalCompositeOperation = "screen"; g.lineCap = "round"; for (let i = 0; i < 46; i++) { const a = -PI / 2 + (r() - 0.5) * 2.3, V = 900 + 1900 * r(), w = u / (0.22 + 0.3 * r()), p = (s) => { const q = max(0, u - s), D = (V * (1 - exp(-3.2 * q))) / 3.2; return [B.x + cos(a) * D, B.y + sin(a) * D + 900 * q * q]; }; if (w < 1) { g.strokeStyle = `rgba(255,236,206,${0.9 * (1 - w)})`; g.lineWidth = 3 + 7 * r(); g.beginPath(); g.moveTo(...p(0)); g.lineTo(...p(0.03)); g.stroke(); } } g.restore(); k.brillo(g, B.x, B.y - 60, 420 * (0.4 + u), "235,255,240", 0.8 * (1 - u / 0.5)); }
  g.restore(); if (fondo) velo(g, "3,12,12", 0.8);
}
// la espuma lo llena todo y detrás viene la ola: nos tragó
const COP = (() => { const r = k.azar(17); return Array.from({ length: 120 }, (_, i) => ({ x: -60 + 1200 * r(), y: -60 + 2040 * r(), r: 120 + 120 * r(), q: r(), i })); })();
function tapon(g, t) {
  const a = tramo(t, sube + 0.16, traga); if (a <= 0 || t >= cae) return; const R = 1560 * suave(tramo(t, traga - 0.22, cae - 0.02)) ** 1.1;
  for (const c of COP) { const d = Math.hypot(c.x - 560, c.y - 1000) / 1150, e = suave(lim(a * 1.9 - 0.9 * d)); if (e > 0.01) espuma(g, c.x, c.y, c.r * e, t, c.i, 1); }
  if (R > 4) { const o = (q) => R * (1 + 0.05 * sin(q * 5 + t * 14) + 0.03 * sin(q * 11 - t * 9)); refresco(g, (g) => { g.beginPath(); for (let i = 0; i <= 60; i++) { const q = (i / 60) * 6.2832; g.lineTo(560 + cos(q) * o(q), 1000 + sin(q) * o(q)); } g.closePath(); }, { t, v: [0, 700], caja: [max(-80, 560 - R), max(-80, 1000 - R), min(1160, 560 + R), min(2000, 1000 + R)] }); for (let i = 0; i < 34; i++) { const q = (i / 34) * 6.2832 + 0.2; espuma(g, 560 + cos(q) * o(q), 1000 + sin(q) * o(q), 60 + 34 * sin(i * 2.3) ** 2 + R * 0.05, t, i); } }
  velo(g, "18,5,4", 0.95 * tramo(t, sube + 0.2, traga - 0.16));
}
// ---------------------------------------------------------------- la garganta: el tobogán
const VEL = 1500, Z = k.claves([[cae - 0.2, -500], [cae + 0.3, 250], [F2.inicio, 250 + VEL * (F2.inicio - cae - 0.3) * 0.72], [llegaAbajo + 0.2, 250 + VEL * (F2.inicio - cae - 0.3) * 0.72 + VEL * (llegaAbajo + 0.2 - F2.inicio)]]);
const eje = (y) => 540 + 96 * sin(y / 430) + 40 * sin(y / 171 + 1), med = (y) => 268 + 16 * sin(y / 120) + 10 * sin(y / 57 + 2);
const frente = (t) => Z(t) + 1180 + 40 * sin(t * 5);
const CUCH = vuelcan.map((T, i) => ({ T, lado: i % 2 ? -1 : 1, y: frente(T) - 320 }));
function garganta(g, t) {
  const C = Z(t), fr = frente(t), y0 = C - 80, y1 = C + 2000; g.fillStyle = "#3B0A12"; g.fillRect(0, 0, 1080, 1920); const z = 1 + 2.7 * (1 - suave(tramo(t, cae - 0.02, cae + 0.5))) ** 1.3; g.save(); g.translate(540, 620); g.scale(z, z); g.translate(-540 - (eje(C + 620) - 540) * (1 - 1 / z), -620); g.translate(0, -C);
  // la carne de las paredes, en anillos
  const A = []; for (let y = y0 - 60; y <= y1 + 60; y += 30) A.push(y);
  for (const l of [-1, 1]) { const d = g.createLinearGradient(l < 0 ? 0 : 1080, 0, 540 + l * 190, 0); d.addColorStop(0, "#4A1018"); d.addColorStop(0.45, "#A83A40"); d.addColorStop(0.86, "#F08C80"); d.addColorStop(1, "#FFC0AC"); g.fillStyle = d; g.beginPath(); g.moveTo(540 + l * 620, y0 - 60); for (const y of A) g.lineTo(eje(y) + l * med(y), y); g.lineTo(540 + l * 620, y1 + 60); g.fill();
    for (let n = floor((y0 - 60) / 118); n * 118 < y1 + 60; n++) { const y = n * 118, b = eje(y) + l * med(y), f = ((n * 37) % 10) / 10; g.strokeStyle = "rgba(70,10,20,0.42)"; g.lineWidth = 15; g.lineCap = "round"; g.beginPath(); g.moveTo(b - l * 4, y); g.quadraticCurveTo(b + l * 130, y - 44 - 20 * f, b + l * (330 + 120 * f), y + 26); g.stroke(); g.strokeStyle = "rgba(255,206,190,0.5)"; g.lineWidth = 7; g.beginPath(); g.moveTo(b - l * 2, y + 15); g.quadraticCurveTo(b + l * 130, y - 28 - 20 * f, b + l * (300 + 120 * f), y + 40); g.stroke(); }
    g.strokeStyle = "rgba(255,232,220,0.85)"; g.lineWidth = 9; g.beginPath(); A.forEach((y, i) => (i ? g.lineTo(eje(y) + l * (med(y) + 5), y) : g.moveTo(eje(y) + l * (med(y) + 5), y))); g.stroke(); }
  // el canal
  const canal = (g) => { g.beginPath(); A.forEach((y, i) => (i ? g.lineTo(eje(y) - med(y), y) : g.moveTo(eje(y) - med(y), y))); [...A].reverse().forEach((y) => g.lineTo(eje(y) + med(y), y)); g.closePath(); };
  canal(g); const d = g.createLinearGradient(260, 0, 820, 0); d.addColorStop(0, "#5E141C"); d.addColorStop(0.3, "#8C2A30"); d.addColorStop(0.6, "#7A2028"); d.addColorStop(1, "#3E0A12"); g.fillStyle = d; g.fill(); g.save(); canal(g); g.clip(); g.lineCap = "round"; for (let n = floor(y0 / 90); n * 90 < y1; n++) { const q = k.azar(n + 900), y = n * 90 + 40 * q(), x = eje(y) + (q() * 2 - 1) * 190, L = 80 + 190 * q(); g.strokeStyle = `rgba(255,190,176,${0.1 + 0.2 * q()})`; g.lineWidth = 5 + 9 * q(); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (eje(y + L) - eje(y)) * 0.4, y + L / 2, x + eje(y + L) - eje(y), y + L); g.stroke(); } g.restore();
  // la ola, con su espuma por delante
  const an = (y) => med(y) - 26 - 10 * sin(y / 64 - t * 9), ola = (g) => { g.beginPath(); const Y = A.filter((y) => y < fr - 130); g.moveTo(eje(Y[0]) - an(Y[0]), Y[0]); for (const y of Y) g.lineTo(eje(y) - an(y), y); const q = Y[Y.length - 1], x = eje(fr - 60); g.bezierCurveTo(eje(q) - an(q), fr - 20, x - 150, fr + 34, x, fr + 30 + 12 * sin(t * 21)); g.bezierCurveTo(x + 150, fr + 34, eje(q) + an(q), fr - 20, eje(q) + an(q), q); for (const y of Y.reverse()) g.lineTo(eje(y) + an(y), y); g.closePath(); };
  refresco(g, ola, { t, v: [0, 620], caja: [200, y0, 900, min(y1, fr + 80)], orilla: 0.9 });
  const gr = k.azar(77), lleva = tramo(t, vuelcan[0] + 0.1, vuelcan[9] + 0.3); for (let i = 0; i < 190 * lleva; i++) { const f = gr(), v2 = 420 + 260 * gr(), P = ((gr() * 2100 + t * v2) % 2100), y = C - 90 + P, s = 9 + 15 * gr(), lad = gr() * 2 - 1; if (y > fr - 60) continue; grano(g, eje(y) + lad * (an(y) - 34), y, s, t * (2 + 3 * f) + i, 0.95); if (i % 11 === 0) destello(g, eje(y) + lad * (an(y) - 34), y, 46 + 20 * sin(t * 11 + i), 0.5 + 0.5 * sin(t * 9 + i * 2)); }
  for (let i = 0; i < 26; i++) { const u = (i / 25) * 2 - 1, x = eje(fr - 30) + u * (an(fr) - 14), y = fr + 24 - 150 * u * u + 16 * sin(t * 17 + i * 1.3); espuma(g, x, y, 54 + 22 * sin(i * 2.4) ** 2, t * 2, i); } for (let i = 0; i < 16; i++) { const q = k.azar(i + 50), w = (t * (1.3 + q()) + q()) % 1, a = (q() * 2 - 1) * 1.25, x = eje(fr) + sin(a) * (120 + 260 * w), y = fr + 30 + 210 * w * cos(a) - 50 + 120 * w * w; g.fillStyle = `rgba(120,46,14,${1 - w})`; g.beginPath(); g.arc(x, y, (16 - 9 * w) * (0.5 + q()), 0, 6.3); g.fill(); g.fillStyle = `rgba(255,220,180,${0.9 * (1 - w)})`; g.beginPath(); g.arc(x - 4, y - 5, 4.4, 0, 6.3); g.fill(); }
  for (const l of [-1, 1]) for (let i = 0; i < 9; i++) { const y = C + ((i * 247 - t * 90 + 3000 * (l + 2)) % 2200) - 100; if (y < fr - 160) espuma(g, eje(y) + l * (an(y) - 4), y, 20 + 12 * sin(i * 3.3) ** 2, t, i); }
  // las diez cucharas: entran, se vuelcan y se quedan atrás
  for (const [i, c] of CUCH.entries()) { if (c.y < C - 500 || c.y > C + 2300) continue; const b = suave(tramo(t, c.T - 0.24, c.T + 0.08)), vu = llega(t, c.T - 0.02, 9, 7), vacia = suave(tramo(t, c.T + 0.02, c.T + 0.26)), x = eje(c.y) + c.lado * mez(520, 300, b), y = c.y; cuchara(g, { x, y, e: 1.12, lado: c.lado, ang: -0.95 * vu + 0.05 * sin(t * 6 + i), llena: 1 - vacia });
    const u = t - c.T; if (u > -0.02 && u < 0.62) { const q = k.azar(i * 31 + 5); for (let j = 0; j < 46; j++) { const w = u - 0.24 * q(), vx = -c.lado * (230 + 240 * q()), x1 = x - c.lado * (118 - 70 * q()), r = 8 + 15 * q() ** 2, gi = q() * 6; if (w < 0 || w > 0.34) continue; grano(g, x1 + vx * w, y + 60 + 120 * w + 2600 * w * w - 60 * q(), r, gi + w * 12, 1 - tramo(w, 0.26, 0.34)); } destello(g, x - c.lado * 130, y + 90, 90 * late(t, c.T, 5), late(t, c.T, 5)); } }
  g.restore();
  g.save(); g.globalCompositeOperation = "screen"; const q = k.azar(3); g.lineCap = "round"; for (let i = 0; i < 12; i++) { const w = (t * (2.2 + q()) + q()) % 1, x = q() < 0.5 ? 20 + 190 * q() : 870 + 190 * q(), y = 2100 - 2500 * w; g.strokeStyle = `rgba(255,220,210,${0.22 * sin(w * PI)})`; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 220); g.stroke(); } g.restore();
  const s = g.createRadialGradient(540, 1040, 480, 540, 1040, 1250); s.addColorStop(0, "rgba(20,2,6,0)"); s.addColorStop(1, "rgba(20,2,6,0.85)"); g.fillStyle = s; g.fillRect(0, 0, 1080, 1920); velo(g, "20,3,7", 0.92);
}
// ---------------------------------------------------------------- el estómago: el Hambre espera la comida
const PELO = [[-96, -286, 1], [-58, -322, 0.7], [-14, -336, 1.1], [46, -328, 0.8], [92, -296, 1], [-132, -226, 0.9], [134, -214, 1.1], [-120, -150, 0.7], [126, -140, 0.8]];
export function hambre(g, t, op = {}) { bicho(g, "hambre", { x: 540, y: 1432, e: 2.2, t, semilla: 1, ...op }); }
function estomago(g, t) {
  const z = k.claves([[llegaAbajo, 1.02], [moja, 1.06], [escurre, 1.08], [Ten, 1.12], [FIN, 1.15]])(t), sac = 14 * golpe(t, moja + 0.24, 6, 5), pasa = tramo(t, moja, escurre + 0.18), mojado = suave(tramo(t, moja + 0.24, moja + 0.3)), asoma = suave(tramo(t, llegaAbajo, llegaAbajo + 0.3));
  g.save(); g.translate(540, 1120); g.scale(z, z); g.translate(-540, -1120 + sac + 50 * (1 - asoma)); comedor(g, t);
  const ve = suave(tramo(t, mira_, mira_ + 0.12)) * (1 - suave(tramo(t, FIN - 0.32, FIN - 0.2))), tap = abs(sin(t * 11)) * (t < moja ? 1 : 0), par = parpadeo(t, mira_ + 0.28);
  hambre(g, t, { cara: { de: ["aburrido", "duda", 0.35 * ve], cierra: par }, mira: [mez(-0.55, 0.05, ve), mez(0.75, 0.05, ve)], manoI: [-62, -112 - 4 * sin(t * 2)], punoI: 1, codoI: -1, enManoI: (g) => reloj(g, 0.12 + t * 0.02), manoD: [152, -128 - 12 * tap], punoD: 1, enManoD: tenedor, aplasta: 0.05 * golpe(t, moja + 0.28, 5, 5), encima: (g) => { for (const [i, [x, y, r]] of [[-58, -322, 30], [-16, -346, 40], [34, -338, 34], [70, -312, 24], [0, -376, 24]].entries()) espuma(g, x, y + 4 * sin(t * 5 + i), r, t, i, mojado); gotitas(g, PELO, t, mojado); } });
  mesa(g); platoVacio(g); if (mojado > 0) { for (const [x, y, r] of [[540, MESA + 2, 128], [250, MESA + 34, 70], [820, MESA + 24, 86]]) { g.save(); g.globalAlpha *= 0.85 * mojado; g.fillStyle = "#4A1A0A"; g.beginPath(); g.ellipse(x, y, r, r * 0.2, 0, 0, 6.3); g.fill(); g.strokeStyle = "rgba(255,196,130,0.8)"; g.lineWidth = 3; g.beginPath(); g.ellipse(x - 2, y - 2, r * 0.93, r * 0.17, 0, 3.3, 5.6); g.stroke(); g.restore(); } for (let i = 0; i < 7; i++) espuma(g, 300 + 84 * i + 20 * sin(i * 5), MESA + 30 + 26 * sin(i * 2.2), 17 + 8 * sin(i * 3) ** 2, t, i, mojado); }
  // la ola le pasa por encima
  if (pasa > 0 && pasa < 1) { const A = suave(tramo(t, moja, moja + 0.26)), B = suave(tramo(t, moja + 0.34, escurre + 0.18)), y1 = mez(-260, 2100, A), y0 = mez(-500, 2200, B), o = (x, y, f) => y + 46 * sin(x / 120 + t * 13 + f) + 26 * sin(x / 47 - t * 17); refresco(g, (g) => { g.beginPath(); g.moveTo(-120, o(-120, y0, 0)); for (let x = -120; x <= 1200; x += 30) g.lineTo(x, o(x, y0, 0)); for (let x = 1200; x >= -120; x -= 30) g.lineTo(x, o(x, y1, 2)); g.closePath(); }, { t, v: [0, 1500], caja: [-120, max(-200, y0 - 90), 1200, min(2050, y1 + 90)], horizontal: false }); for (let i = 0; i < 26; i++) { const x = -60 + 48 * i; espuma(g, x, o(x, y1, 2), 74 + 20 * sin(i * 2.1), t * 2, i); if (B > 0.01) espuma(g, x, o(x, y0, 0), 44 + 18 * sin(i * 1.7), t * 2, i + 3); } const q = k.azar(6); for (let i = 0; i < 70; i++) { const x = 1080 * q(), y = mez(y0, y1, q()), s = 12 + 20 * q(); grano(g, x + 20 * sin(t * 9 + i), y, s, t * 5 + i); } }
  g.restore(); velo(g, "24,6,8", 0.86);
}

// «Antes de que acabes la lata, las bacterias de tus dientes ya lo convierten en ácido.» (8,14-12,46)
// Alguien se la toma de un tirón; en la mejilla se abre una ventana de rayos X y nos metemos por ella: una muela enorme. Del otro lado
// del filo asoman las bacterias cocineras, echan los terrones a la olla, hierve… y se derrama el ácido, violeta, por la frente de la muela.
import * as k from "#kit";
import { v } from "#voz";
import { bicho, cara as rostro } from "#piezas/bichos.js";
import { lata } from "#piezas/casa.js";
import { encia, interiorBoca, MARFIL, muela, olla } from "#piezas/muela.js";
import { alcanza, CARAS, persona, POSES } from "#piezas/persona.js";
import { espuma, fonda, golpe, grano, late, lim, llega, refresco, velo } from "../mundo.js";

const { mez, suave, tramo } = k, { PI, abs, cos, exp, floor, max, min, sin } = Math, TAU = PI * 2, F = v.frase(3), T0 = F.inicio - 0.02, Tac = F.t("acabes"), Tla = F.t("lata"), Tba = F.t("bacterias"), Tdi = F.t("dientes"), Tya = F.t("ya"), Tco = F.t("convierten"), Tai = F.t("ácido"), FIN = v.frase(4).inicio - 0.02;
export const desde = () => T0;
export const tragos = [T0 + 0.1, T0 + 0.38, T0 + 0.66], rayos = Tla - 0.1, entra = Tla + 0.1, dentro = Tba - 0.16, salen = [Tba - 0.1, Tba + 0.06, Tba + 0.22], lanzan = Array.from({ length: 8 }, (_, i) => Tba + 0.5 + i * 0.14), hierve = Tco + 0.02, revienta = Tai + 0.02;

export function dibuja(g, t) { if (t < dentro) bebe(g, t); else boca(g, t); }

// ---------------------------------------------------------------- afuera: se la toma de un tirón
const PX = 470, PY = 2262, PE = 2.24;
function bebe(g, t) {
  const z0 = 1 + 0.05 * tramo(t, T0, Tla), ap = llega(t, rayos, 8, 9), u = tramo(t, entra, dentro), Z = (10 / z0 / max(ap, 0.5)) ** (suave(u) ** 1.15), tr = tragos.reduce((a, T) => a + golpe(t, T, 6, 7), 0), fin = suave(tramo(t, T0, Tla)), C = [PX - 218, 962];
  const c = [mez(C[0], 540, suave(u)), mez(C[1], 960, suave(u))]; g.save(); g.translate(...c); g.scale(Z, Z); g.translate(-540 - (C[0] - 540) * z0, -1000 - (C[1] - 1000) * z0); g.translate(540, 1000); g.scale(z0, z0); g.translate(-540, -1000);
  g.save(); g.translate(540, 960); g.scale(1.5, 1.5); g.translate(-540, -960); fonda(g, t, { luz: 0.92 }); g.restore();
  const cab = mez(-17, -27, fin) - 1.5 * tr, pose = { ...POSES.lado.dePie(), torso: mez(-2, -5, fin), curva: -7, cabeza: cab, gira: [1.2, 0], hombros: [26 + 4 * tr, 0] }; pose.brazos = [alcanza(pose, 0, [mez(66, 58, fin), mez(-541, -551, fin) - 5 * tr], { mano: "puno", m: 0 }), { h: 6, c: 22, mano: "relajada" }];
  const r = persona(g, { x: PX, y: PY, e: PE, vista: "lado", t, vida: 0, pose, cara: { ...CARAS.neutral, boca: 0.35, ojos: [0, 0] }, agarra: { cerca: (h, m) => lata(h, { x: m.x + 2, y: m.y - 4, e: 0.35, ang: mez(-2.02, -2.42, fin), ancla: "centro", abierta: 1, t }) } });
  // el trago, que baja encendido por dentro
  g.save(); g.globalCompositeOperation = "screen"; for (const T of tragos) { const w = tramo(t, T + 0.02, T + 0.5); if (w > 0 && w < 1) { const P = [[r.boca.x - 10, r.boca.y + 10], [r.cuello.x + 30, r.cuello.y - 40], [r.pecho.x - 40, r.pecho.y + 180]], q = w * 2, [a, b] = q < 1 ? [P[0], P[1]] : [P[1], P[2]], f = q % 1, x = mez(a[0], b[0], f), y = mez(a[1], b[1], f), al = sin(w * PI); k.brillo(g, x, y, 170, "255,150,60", 0.75 * al); k.brillo(g, x, y, 70, "255,226,170", 0.8 * al); } } g.restore();
  // la ventana de rayos X
  if (ap > 0) { const W = 58 * ap, H = 101.5 * ap, rr = mez(34, 4, suave(tramo(u, 0.6, 0.95))), caja = (g, d) => { k.redondo(g, C[0] - W - d, C[1] - H - d, 2 * (W + d), 2 * (H + d), max(2, rr * ap + d)); }; g.save(); caja(g, 0); g.clip(); g.translate(...C); g.scale(0.1 * ap, 0.1 * ap); g.translate(-540, -960); boca(g, t); g.restore(); const q = 1 - suave(tramo(u, 0.5, 0.9)); if (q > 0) { for (const [w, a] of [[22, 0.18], [11, 0.4], [4.5, 1]]) { g.strokeStyle = `rgba(206,255,80,${a * q})`; g.lineWidth = w; caja(g, 2); g.stroke(); } k.brillo(g, ...C, 260, "200,255,62", 0.5 * late(t, rayos, 5)); } }
  g.restore(); if (u < 0.5) velo(g, "5,14,14", 0.86 * (1 - 2 * u));
}

// ---------------------------------------------------------------- la boca por dentro
const OX = [250, 545, 832], OY = [1000, 968, 992];
const CHORRO = [[[-150, 60, 52, 190], [-292, 30, 40, 150], [-60, 20, 36, 120]], [[-62, 20, 44, 110], [18, 0, 56, 150], [88, 26, 40, 100]], [[60, 40, 44, 150], [-60, 20, 40, 120], [146, 60, 50, 200]]];
function boca(g, t) {
  const sal = suave(tramo(t, revienta - 0.04, revienta + 0.24)), h = suave(tramo(t, hierve, revienta)), sac = 12 * golpe(t, revienta + 0.02, 7, 6) + 4 * h * sin(t * 47) * (1 - sal), z = k.claves([[T0, 1.0], [dentro, 1.0], [Tdi, 1.1], [hierve, 1.13], [revienta, 1.14], [FIN, 1.16]])(t), cy = k.claves([[T0, 960], [dentro, 920], [Tdi, 880], [FIN, 872]])(t);
  g.save(); g.fillStyle = "#1C0509"; g.fillRect(0, 0, 1080, 1920); g.translate(540, 985); g.scale(z, z); g.translate(-540, -985 + (960 - cy) + sac); interiorBoca(g);
  // el refresco que cae por detrás, con sus terrones
  const cae = 1 - 0.5 * suave(tramo(t, Tya, Tya + 0.5)), q = k.azar(41); refresco(g, (g) => { g.beginPath(); g.moveTo(770, -80); for (let y = -80; y <= 1180; y += 50) g.lineTo(790 - 46 * (1 - cae) * -1 + 12 * sin(y / 70 - t * 14), y); g.lineTo(700, 1420); g.lineTo(1180, 1420); for (let y = 1180; y >= -80; y -= 50) g.lineTo(mez(880, 1010, cae) + 14 * sin(y / 60 - t * 13 + 1), y); g.closePath(); }, { t, v: [0, 1300], caja: [700, -80, 1180, 1420], orilla: 0.6 });
  for (let i = 0; i < 22; i++) { const w = (t * 1.5 + q()) % 1; grano(g, 810 + 160 * q() * cae + 10, -60 + 1260 * w, 14 + 12 * q(), t * 6 + i); } for (let i = 0; i < 9; i++) espuma(g, 740 + 46 * i, 1190 + 16 * sin(t * 13 + i), 44 + 14 * sin(i * 2), t * 2, i);
  for (const l of [-1, 1]) muela(g, { x: 540 + l * 800, e: 0.95, voltea: l < 0, sombra: 0.42 });
  // las cocineras asoman por detrás del filo
  for (let i = 0; i < 3; i++) { const s = llega(t, salen[i], 9, 8); if (s <= 0.001) continue; const re = i === 1 ? 1 : 0, tira = lanzan.reduce((a, T, j) => (j % 3 === i ? max(a, late(t, T - 0.1, 7) * (t > T - 0.1 ? 1 : 0)) : a), 0), fel = sal > 0.3, b = { x: OX[i] + [-20, 6, 14][i], y: OY[i] - 62 + 330 * (1 - s), e: 1.16, t, semilla: i * 2, cara: fel ? "grito" : t < salen[i] + 0.34 ? "sorpresa" : ["contento", h > 0.4 ? "sospecha" : "contento", "contento"][i], mira: t < Tba + 0.5 ? [0, 0.1] : fel ? [0, 0.3] : [[0.5, 0.2], [0, 0.9], [-0.6, 0.3]][i] };
    if (fel) Object.assign(b, { manoI: [-104, -250 + 14 * sin(t * 17 + i)], manoD: [104, -250 - 14 * sin(t * 17 + i)], sube: 22 * abs(sin(t * 13 + i)) }); else if (re) Object.assign(b, { manoD: [40 + 42 * cos(t * 9), -72 + 8 * sin(t * 9)], punoD: 1, manoI: [-92, -60], enManoD: (g) => { g.rotate(PI / 2 - 0.1); g.strokeStyle = "#8A5A2C"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); g.moveTo(-46, 0); g.lineTo(70, 0); g.stroke(); } }); else { const l = i ? -1 : 1; Object.assign(b, { [l > 0 ? "manoD" : "manoI"]: [l * mez(70, 104, tira), mez(-90, -214, tira)], [l > 0 ? "manoI" : "manoD"]: [-l * 98, -70] }); }
    bicho(g, "bacteria", b); }
  muela(g);
  // los terrones, a la olla
  for (const [j, T] of lanzan.entries()) { const i = j % 3, l = i === 2 ? -1 : i === 0 ? 1 : j % 2 ? 1 : -1, w = tramo(t, T - 0.1, T + 0.32); if (w <= 0 || w >= 1) continue; const x0 = i === 1 ? OX[1] + l * 330 : OX[i] + l * 104, y0 = i === 1 ? OY[1] - 170 : OY[i] - 62 - 240, x = mez(x0, OX[i], w), y = mez(y0, OY[i] - 120, w) - 150 * sin(w * PI); grano(g, x, y, 34 * (1 - 0.35 * suave(tramo(w, 0.85, 1))), w * 7 + j); }
  // el ácido se derrama por la frente
  if (sal > 0) { for (let i = 0; i < 3; i++) for (const [j, [dx, dy, w, L]] of CHORRO[i].entries()) { const u = suave(tramo(t, revienta + 0.04 * j + 0.03 * i, revienta + 0.42 + 0.1 * j)) * 0.86 + 0.14 * tramo(t, revienta + 0.4, FIN), x = lim(OX[i] + dx * 0.72, 196, 884), y0 = OY[i] - 6 + dy * 0.2, y1 = y0 + 20 + L * 0.82 * u, a = w * 0.5 * min(1, u * 3); if (a < 2) continue; const d = g.createLinearGradient(x - a, 0, x + a, 0); d.addColorStop(0, "#E0C4FF"); d.addColorStop(0.3, "#A868FF"); d.addColorStop(0.75, "#6E2CCB"); d.addColorStop(1, "#B98CF4"); g.fillStyle = d; g.beginPath(); g.moveTo(x - a * 1.7, y0 - 26); g.quadraticCurveTo(x - a, y0, x - a * 0.86, y1 - a); g.arc(x, y1 - a * 0.9, a * 1.02, PI, 0, true); g.quadraticCurveTo(x + a, y0, x + a * 1.7, y0 - 26); g.fill(); g.fillStyle = "rgba(255,255,255,0.85)"; g.beginPath(); g.ellipse(x - a * 0.4, y1 - a * 1.1, a * 0.16, a * 0.34, 0.2, 0, TAU); g.fill(); } }
  for (let i = 0; i < 3; i++) { const s = llega(t, salen[i] + 0.1, 9, 8), plop = lanzan.reduce((a, T, j) => (j % 3 === i ? a + late(t, T + 0.3, 8) : a), 0); if (s > 0.01) olla(g, OX[i], OY[i] + 10 + 3 * sin(t * 31 + i) * h * (1 - sal), 1.02 * min(1.1, s) * (1 + 0.05 * plop), t, i, { col: suave(tramo(t, hierve - 0.1, hierve + 0.4)), hierve: max(0.25 * tramo(t, lanzan[0], lanzan[3]), h), sal }); }
  // vapor violeta
  if (h > 0) { const r = k.azar(5); g.save(); g.globalCompositeOperation = "screen"; for (let i = 0; i < 26; i++) { const w = (t * (0.7 + 0.5 * r()) + r()) % 1, x = OX[i % 3] + (r() * 2 - 1) * 60 + 60 * sin(w * 4 + i), y = OY[i % 3] - 150 - 330 * w; k.brillo(g, x, y, 60 + 130 * w, "170,100,255", (0.16 * h + 0.24 * sal) * sin(w * PI)); } g.restore(); } k.brillo(g, 540, 900, 700, "170,96,255", 0.5 * late(t, revienta, 3.4));
  // la cara de la muela
  const ca = t < salen[0] + 0.1 ? "contento" : t < hierve ? ["sorpresa", "duda", suave(tramo(t, Tba + 0.5, Tba + 0.8))] : t < revienta ? "duda" : ["sorpresa", "ay", suave(tramo(t, revienta + 0.18, revienta + 0.34))], mi = t < salen[0] ? [0.7, -0.6] : t < revienta ? [[-0.5, 0, 0.5][floor((t - salen[0]) * 2.4) % 3], -0.85] : [0.25 * sin(t * 9), -0.9];
  rostro(g, { x: 540, y: 1322 + 6 * golpe(t, revienta, 5, 6), e: 2.05, cara: ca, mira: mi, t, semilla: 5, pal: MARFIL }); encia(g); g.restore(); velo(g, "22,4,10", 0.92, 640);
}

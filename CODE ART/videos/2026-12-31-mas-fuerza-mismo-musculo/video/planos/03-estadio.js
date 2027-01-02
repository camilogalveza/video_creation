// «Tu bíceps es un equipo de más de 100 mil fibras, y tu cerebro les grita por un cable.» (10,46-15,98)
// La primera fila jala de su cuerda. Nos alejamos y detrás hay otra fila, y otra, y otra, hasta el fondo: un estadio entero de fibras,
// con su bocina colgada de un cable. Subimos por el cable hasta la cabeza: el cerebro grita por el micrófono y el grito, hecho una bola
// de luz, baja corriendo hasta la bocina.
import * as k from "#kit";
import { v } from "#voz";
import { bicho, POSES, sello } from "#piezas/bichos.js";
import { fondoDentro } from "#piezas/pintura.js";
import { bocina, cable, camino, chispa, curva, golpe, late, lim } from "../mundo.js";
import { cola, cuarto, entrenador, SU } from "./02-cabeza.js";

const { mez, suave, tramo } = k, { ceil, cos, exp, floor, max, min, round, sin, PI } = Math, F = v.frase(4), T0 = F.inicio - 0.02, Teq = F.t("equipo"), Tcien = F.t("100"), Ty = F.t("y"), Tce = F.t("cerebro"), Tgr = F.t("grita"), Tun = F.t("un", 2), FIN = v.frase(5).inicio - 0.02;
export const desde = () => T0;
export const jalones = [0, 1, 2, 3, 4].map((i) => T0 + 0.2 + i * 0.62), aleja = Teq, sube = Ty - 0.02, grita = Tgr + 0.02, baja = Tun;

const tiron = (t) => { const u = (((t - T0 - 0.02) / 0.62) % 1 + 1) % 1; return u < 0.3 ? suave(u / 0.3) : 1 - suave((u - 0.3) / 0.7); };
// la cuerda que agarran, de x0 a x1, a la altura de las manos de bichos de tamaño e. tensa: 1, un cable de acero; 0, floja y a tirones
export function soga(g, x0, x1, y, e, tensa = 1, t = 0) {
  const al = (x) => y - 150 * e + (1 - tensa) * e * (15 * sin(x * 0.009 / e + t * 15) + 9 * sin(x * 0.021 / e - t * 23)), pts = []; for (let i = 0; i <= 40; i++) { const x = mez(x0, x1, i / 40); pts.push([x, al(x)]); } g.save(); g.lineCap = "round"; for (const [w, c, o] of [[25, "#4E3315", 3], [19, "#B98F54", 0], [9, "#F2DCA8", -3.5]]) { g.strokeStyle = c; g.lineWidth = w * e; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1] + o * e) : g.moveTo(p[0], p[1] + o * e))); g.stroke(); } g.strokeStyle = "rgba(90,56,20,0.55)"; g.lineWidth = 2.6 * e; for (let x = x0; x < x1; x += 21 * e) { const q = al(x); g.beginPath(); g.moveTo(x, q - 8 * e); g.lineTo(x + 9 * e, q + 8 * e); g.stroke(); } g.restore();
}
export const FILAS = (() => { const q = []; for (let i = 0; i < 17; i++) { const w = (i / 16) ** 1.75; q.push({ e: mez(0.075, 1.32, w), y: mez(742, 1530, (i / 16) ** 1.42), d: 1 - i / 16 }); } return q; })();
// el estadio. jala(d, i, f): cuánto jala cada una (d: 0 la fila de adelante, 1 la del fondo); filas: cuántas se pintan desde el fondo
export function estadio(g, t, { jala = (d) => tiron(t - d * 0.34), filas = 17, tensa = 1, cara = (m) => (m === 1 ? "grito" : "esfuerzo"), suelo = true } = {}) {
  if (suelo) { const d = g.createLinearGradient(0, 742, 0, 1990); d.addColorStop(0, "#2A070C"); d.addColorStop(0.55, "#6B1D1F"); d.addColorStop(0.68, "#8A2C29"); d.addColorStop(1, "#2C090D"); g.fillStyle = d; g.fillRect(-600, 742, 2300, 1500); }
  for (const [f, { e, y, d }] of FILAS.entries()) { if (f >= filas) break; const paso = 236 * e, n = ceil(1500 / paso) + 1, al = f > 12 ? 440 : 220, esc = e / (al / 300), x0 = -210 + (f % 2) * paso * 0.5, ap = round(d * 4) * 0.19, vivas = f > 14, pasos = f > 12 ? 10 : f > 6 ? 12 : 7, q = (i) => (vivas ? jala(d, i, f) : round(jala(d, i, f) * pasos) / pasos); // las de adelante, dibujadas en cada fotograma: jalan sin saltos
    for (let i = 0; i < n; i++) { const m = (i * 7 + f) % 3; if (vivas) { bicho(g, "fibra", { x: x0 + i * paso, y, e, ...POSES.jala(q(i)), cara: cara(m, i, f), semilla: m }); continue; } const s = sello("fibra", { ...POSES.jala(q(i)), cara: cara(m, i, f), semilla: m, apaga: ap }, al); g.drawImage(s.c, x0 + i * paso - s.ox * esc, y - s.oy * esc, s.w * esc, s.h * esc); }
    if (e > 0.16) { soga(g, -240, 1320, y, e, tensa, t + f); for (let i = 0; i < n && e > 0.3; i++) bicho(g, "fibra", { x: x0 + i * paso, y, e, ...POSES.jala(q(i)), solo: "manos" }); if (ap > 0) { g.save(); g.globalAlpha *= ap * 0.9; g.fillStyle = "#14040A"; g.fillRect(-240, y - 178 * e, 1560, 56 * e); g.restore(); } } }
}
export function reflectores(g) { for (const s of [-1, 1]) { const x = 540 + s * 500; g.save(); g.globalCompositeOperation = "screen"; const d = g.createLinearGradient(x, 620, 540 - s * 60, 1300); d.addColorStop(0, "rgba(255,226,170,0.34)"); d.addColorStop(1, "rgba(255,200,140,0)"); g.fillStyle = d; g.beginPath(); g.moveTo(x - 40, 620); g.lineTo(540 - s * 420, 1500); g.lineTo(540 + s * 300, 1500); g.lineTo(x + 40, 660); g.fill(); g.restore(); k.brillo(g, x, 620, 230, "255,236,190", 0.75); g.fillStyle = "#1A0A0C"; k.redondo(g, x - 84, 566, 168, 100, 14); g.fill(); g.fillStyle = "#FFF6DA"; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(x - 50 + (i % 3) * 50, 594 + floor(i / 3) * 44, 17, 0, 2 * PI); g.fill(); } } }

const H = -2300, BOC = [540, 672], EE = 2.35;
export function dibuja(g, t) {
  const cy = H * suave(tramo(t, sube, Tce + 0.3)) * (1 - suave(tramo(t, baja, FIN - 0.06))), z = k.claves([[T0, 1.95], [Teq, 1.8], [Tcien + 0.06, 1.0], [Ty, 1.02], [FIN - 0.1, 1.02], [FIN, 1.1]])(t), fy = k.claves([[T0, 1290], [Teq, 1290], [Tcien + 0.06, 1100], [FIN, 1100]])(t), ab = golpe(t, grita, 7, 6) * 16, gr = t > grita ? 1 : 0, coge = suave(tramo(t, Tce + 0.1, grita - 0.06));
  fondoDentro(g, t, { color: "musculo", foco: [540, 700], fuerza: 0.9 });
  g.save(); g.translate(540, 1100 + ab); g.scale(z, z); g.translate(-540, -fy - cy);
  if (cy > -1900) { reflectores(g); k.brillo(g, 540, 720, 620, "255,120,110", 0.3); estadio(g, t); }
  const Q = cola(520, H + SU, EE, 1), K = curva([Q, [Q[0] + 60, Q[1] + 100], [930, H + SU - 30], [1000, H + SU + 130], [960, H + SU + 420], [800, -330], [890, 60], [700, 330], [540, BOC[1] - 150]], 110), C = camino(K);
  if (cy < -60) { // la cabeza: el mismo cuarto, con el hueco del suelo por donde baja el cable
    g.save(); g.translate(0, H); g.beginPath(); g.rect(-400, -400, 1900, SU + 700); g.clip(); cuarto(g, t, 1, 1 - 0.95 * exp(-(((t - grita) * 13) ** 2)), { hondo: 340 }); let d = g.createLinearGradient(0, SU + 226, 0, SU + 302); d.addColorStop(0, "#F7C6F0"); d.addColorStop(0.1, "#8C4488"); d.addColorStop(1, "#1F0A26"); g.fillStyle = d; g.fillRect(-400, SU + 226, 1900, 74); g.restore();
    d = g.createRadialGradient(1000, H + SU + 126, 6, 1000, H + SU + 126, 74); g.save(); g.translate(1000, H + SU + 126); g.scale(1, 0.36); g.fillStyle = "#12051A"; g.beginPath(); g.arc(0, 0, 66, 0, 2 * PI); g.fill(); g.strokeStyle = "#E9A4E2"; g.lineWidth = 9; g.stroke(); g.restore();
    entrenador(g, { x: 520, y: H + SU, e: EE * (1 + 0.05 * gr * exp(-(t - grita) * 3)), t, mic: 1, otra: 0.15 + 0.85 * gr, inclina: -0.09 * coge * (1 - gr) + 0.07 * gr, cara: gr ? "grito" : ["contento", { de: "grito", boca: 0.3, abre: 0.3 }, coge], mira: [0.5, 0.35] });
    if (gr) for (let i = 0; i < 5; i++) { const w = (t - grita) * 2.4 - i * 0.2; if (w < 0 || w > 1) continue; g.save(); g.globalCompositeOperation = "screen"; g.lineCap = "round"; for (const a of [-2.42, -1.95, -1.2, -0.72]) { const r0 = 440 + 190 * w; g.strokeStyle = `rgba(226,255,150,${0.9 * (1 - w)})`; g.lineWidth = 15; g.beginPath(); g.arc(520, H + SU - 300, r0, a - 0.12, a + 0.12); g.stroke(); } g.restore(); } }
  g.save(); g.beginPath(); g.rect(-3000, -6000, 9000, 9000); if (cy < -60) g.rect(900, H + SU + 132, 220, 168); g.clip("evenodd"); cable(g, K, { ancho: 30, luz: 0.25 + 0.5 * late(t, grita, 1.2) }); const u = t < baja ? 0.2 * suave(tramo(t, grita, baja + 0.1)) : mez(0.2 * suave(tramo(baja, grita, baja + 0.1)), 1, suave(tramo(t, baja, FIN - 0.05)));
  if (t > grita) { const p = C.en(u); g.save(); g.globalCompositeOperation = "screen"; g.lineCap = "round"; for (const [w, a] of [[46, 0.16], [22, 0.5], [9, 1]]) { g.strokeStyle = `rgba(210,255,100,${a})`; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= 16; i++) { const q = C.en(max(0, u - 0.1 + 0.1 * (i / 16))); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); } g.stroke(); } g.restore(); chispa(g, p[0], p[1], 46, t); }
  g.restore();
  if (cy > -1900) bocina(g, BOC[0], BOC[1], 0.95, { luz: 0.25 + 0.75 * suave(tramo(t, FIN - 0.14, FIN - 0.04)), ang: 0.03 * sin(t * 2) });
  g.restore(); const d = g.createLinearGradient(0, 0, 0, 640); d.addColorStop(0, "rgba(12,3,8,0.94)"); d.addColorStop(0.74, "rgba(12,3,8,0.7)"); d.addColorStop(1, "rgba(12,3,8,0)"); g.fillStyle = d; g.fillRect(0, 0, 1080, 640);
}

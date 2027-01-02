// «Es que al bajar, tu músculo frena la caída con menos fibras: cargan de más y se dañan un poquito.» (17,50-23,42)
// Dentro del muslo, las fibras bajan por una escalera lo que pesa: tú, muy cómodo en tu sillón. Al principio se les va; en «frena» la
// cuerda se tensa. En «menos fibras» tres la sueltan y se quedan atrás, descansando. Las dos que quedan se estiran, tiemblan… y en «se
// dañan» a la de adelante se le abre una costurita.
import { Path2D } from "@napi-rs/canvas";
import * as k from "#kit";
import { v } from "#voz";
import { bicho } from "#piezas/bichos.js";
import { CARAS, mezCara, persona } from "#piezas/persona.js";
import { fondoDentro, sombraSuelo, suaviza, volumen } from "#piezas/pintura.js";
import { golpe, late, lim } from "../mundo.js";

const { mez, suave, tramo } = k, { abs, cos, exp, floor, max, min, sin, PI } = Math, F = v.frase(5), T0 = F.inicio - 0.02, Tfr = F.t("frena"), Tca = F.t("caída"), Tme = F.t("menos"), Tfi = F.t("fibras"), Tcg = F.t("cargan"), Tms = F.t("más"), Tda = F.t("dañan"), Tpo = F.t("poquito"), FIN = v.frase(6).inicio - 0.02;
export const desde = () => T0;
// cuántos escalones llevan bajados
const S = k.claves([[T0, 0], [Tfr - 0.06, 3.3], [Tfr + 0.06, 3.62], [Tme - 0.04, 4.0], [Tfi + 0.1, 4.5], [Tcg + 0.06, 5.45], [Tms + 0.1, 5.8], [Tda - 0.03, 6.14], [Tda + 0.05, 6.2], [FIN, 6.24]]);
export const tensa = Tfr, sueltan = [Tme + 0.02, Tme + 0.16, Tfi - 0.06], pesa = [Tcg, Tms], descose = Tda, puntadas = [0, 1, 2].map((i) => Tda + 0.02 + i * 0.09);
export const escalones = (() => { const q = []; for (let n = 1; n < 7; n++) { let a = T0, b = FIN; if (S(b) < n) break; for (let i = 0; i < 34; i++) { const m = (a + b) / 2; S(m) < n ? (a = m) : (b = m); } q.push(a); } return q; })();

const W = 178, H = 84, PEND = H / W, X0 = 40, Y0 = 1030, ANG = Math.atan2(H, W);   // huella, contrahuella y dónde pasa la línea de los filos
const filo = (x) => Y0 + (x - X0) * PEND;
function escalera(g, s) { // de lado, baja hacia la derecha; s: escalones que han pasado
  const u = s - floor(s), P = []; for (let i = -3; i <= 9; i++) { const x = X0 + (i - u) * W, y = Y0 + (i - u) * H; P.push([x, y]); }   // (x, y): la nariz del escalón i; su huella va hacia atrás
  let d = g.createLinearGradient(0, 900, 300, 1920); d.addColorStop(0, "#A8474A"); d.addColorStop(0.35, "#6E2430"); d.addColorStop(1, "#260910"); g.fillStyle = d; g.beginPath(); g.moveTo(P[0][0] - W, 2300); P.forEach(([x, y]) => { g.lineTo(x - W, y); g.lineTo(x, y); }); g.lineTo(P[12][0], 2300); g.fill();
  g.save(); g.globalCompositeOperation = "screen"; P.forEach(([x, y]) => { d = g.createLinearGradient(x - 60, 0, x, 0); d.addColorStop(0, "rgba(255,150,130,0)"); d.addColorStop(1, "rgba(255,150,130,0.2)"); g.fillStyle = d; g.fillRect(x - 60, y + 24, 60, H - 20); g.fillStyle = "rgba(210,255,120,0.22)"; g.fillRect(x - 3, y + 24, 3, H - 22); }); g.restore();
  P.forEach(([x, y], i) => { const g0 = g.createLinearGradient(x, y, x, y + H + 30); g0.addColorStop(0, "rgba(0,0,0,0.42)"); g0.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = g0; g.fillRect(x - W + 4, y + 20, W - 8, 50);
    d = g.createLinearGradient(0, y - 3, 0, y + 24); d.addColorStop(0, "#F7CF98"); d.addColorStop(0.3, "#D0955A"); d.addColorStop(1, "#7C4A22"); g.fillStyle = d; k.redondo(g, x - W - 4, y - 3, W + 24, 25, 9); g.fill(); g.fillStyle = "rgba(255,255,255,0.3)"; g.fillRect(x - W, y, W + 12, 3); });
}
// en qué altura pisa alguien que está en x: la huella sube con la escalera y, al llegar a la nariz, cae a la siguiente
const pisa = (x, s) => { const q = (x - X0) / W + s, i = Math.ceil(q), w = 1 - (i - q), y = (n) => Y0 + (n - s) * H; return mez(y(i), y(i + 1), suave(tramo(w, 0.72, 1)) ** 1.5) - 26 * sin(PI * tramo(w, 0.72, 1)); };

const cA = new Path2D("M -196 -56 C -214 -190 -226 -300 -206 -356 C -192 -392 -128 -394 -110 -356 C -96 -310 -92 -210 -84 -128 L 120 -128 C 138 -128 146 -112 146 -92 L 146 -52 C 146 -40 138 -34 124 -34 L -176 -34 C -190 -34 -195 -42 -196 -56 Z"), cB = new Path2D("M -150 -178 C -150 -214 -120 -226 -86 -224 L 96 -214 C 136 -210 150 -190 148 -166 C 147 -146 136 -136 124 -132 L 128 -44 C 128 -34 120 -28 108 -28 L -128 -28 C -142 -28 -148 -36 -148 -48 Z");
function sillonAtras(g) { g.save(); for (const x of [-150, 110]) { g.fillStyle = "#4A2A16"; g.beginPath(); g.moveTo(x - 12, -40); g.lineTo(x + 14, -40); g.lineTo(x + 8, 0); g.lineTo(x - 6, 0); g.fill(); } volumen(g, cA, ["#FFF3D6", "#E6CD9C", "#7D5F34"], { caja: [-226, -394, 146, -34], hondo: 46, brillo: 0.5 }); g.strokeStyle = "rgba(125,95,52,0.5)"; g.lineWidth = 4; g.beginPath(); g.moveTo(-150, -340); g.bezierCurveTo(-166, -280, -160, -200, -140, -130); g.stroke(); volumen(g, (g) => k.redondo(g, -110, -168, 244, 50, 22), ["#FFF7E2", "#EFD9AC", "#8C6C3E"], { caja: [-110, -168, 134, -118], hondo: 16, brillo: 0.4 }); g.restore(); }
function sillonDelante(g) { volumen(g, cB, ["#FFF6DE", "#EAD2A2", "#7A5C32"], { caja: [-150, -226, 148, -28], hondo: 40, brillo: 0.55 }); g.strokeStyle = "rgba(122,92,50,0.55)"; g.lineWidth = 4; g.beginPath(); g.moveTo(-128, -52); g.bezierCurveTo(-130, -120, -130, -168, -84, -172); g.lineTo(84, -166); g.stroke(); for (const x of [-132, 104]) { g.fillStyle = "#5E371D"; g.beginPath(); g.moveTo(x - 12, -30); g.lineTo(x + 16, -30); g.lineTo(x + 9, 4); g.lineTo(x - 6, 4); g.fill(); } }

// la costurita de la fibra (u: cuánto se abrió). En las medidas del bicho, sobre la barriga
function costura(g, u, t) {
  g.save(); g.translate(-26, -142); g.rotate(0.12); g.lineCap = "round"; const L = 58, a = 27 * u;
  if (u > 0) { g.fillStyle = "#3C0710"; g.beginPath(); g.moveTo(0, -L); g.bezierCurveTo(a * 1.3, -L * 0.4, a * 1.3, L * 0.4, 0, L); g.bezierCurveTo(-a * 1.3, L * 0.4, -a * 1.3, -L * 0.4, 0, -L); g.fill(); const d = g.createRadialGradient(-5, -8, 2, 0, 0, 34); d.addColorStop(0, "#FFFFFF"); d.addColorStop(1, "#E7D9CF"); g.fillStyle = d; for (const [x, y, r] of [[0, -20, 13], [7, 2, 15], [-7, 8, 14], [1, 26, 11], [14, -8, 10], [-13, -6, 9]]) { g.beginPath(); g.arc(x * u * 1.2, y * 0.92, r * u, 0, 2 * PI); g.fill(); } }
  g.strokeStyle = "rgba(90,8,20,0.75)"; g.lineWidth = 4; if (u < 0.1) { g.beginPath(); g.moveTo(0, -L); g.lineTo(0, L); g.stroke(); }
  for (let i = 0; i < 5; i++) { const y = -44 + i * 22, suelta = u > 0 && i > 0 && i < 4; g.strokeStyle = "#FFF1D0"; g.lineWidth = 6; if (!suelta) { g.beginPath(); g.moveTo(-14, y - 5); g.lineTo(14, y + 5); g.stroke(); } else for (const s of [-1, 1]) { const q = a * (1 - ((y / L) ** 2)) + 3; g.beginPath(); g.moveTo(s * (q + 13), y + 3); g.quadraticCurveTo(s * (q + 2), y - 5, s * (q - 8), y - 14 + 5 * sin(t * 16 + i + s)); g.stroke(); } }
  g.restore();
}

const N = [452, 306, 168, 36, -92], E = 1.16, ALTO = 168, CX = 776;   // dónde va cada fibra, su tamaño y a qué altura pasa la cuerda
// los puños de la de adelante, sobre la cuerda (los brazos van por detrás)
function manos(g, o) { g.save(); g.beginPath(); g.rect(o.x + 84 * o.e, 0, 900, 1920); g.clip(); bicho(g, "fibra", { ...o, solo: "manos" }); g.restore(); }
export function dibuja(g, t) {
  const s = S(t), v = (S(t + 0.02) - S(t - 0.02)) / 0.04, du = t - descose, u = t < descose ? 0 : lim(1 - exp(-du * 16) * cos(du * 34)), tira = golpe(t, tensa, 4, 6), carga = suave(tramo(t, Tfi + 0.1, Tms + 0.1)), pes = golpe(t, Tcg, 5, 6) + golpe(t, Tms, 5, 5), corre = lim((v - 1.3) / 1.2), tb = sin(t * 66);
  const ce = suave(tramo(t, descose - 0.16, descose + 0.2)), z = k.claves([[T0, 1.2], [Tfr, 1.0], [Tme, 0.98], [Tcg, 1.06], [descose - 0.14, 1.1], [descose + 0.18, 1.62], [FIN, 1.74]])(t), fx = mez(k.claves([[T0, 640], [Tfr, 540], [Tcg, 560]])(t), 470, ce), fy = mez(k.claves([[T0, 1100], [Tfr, 1060]])(t), 1040, ce);
  g.save(); g.translate(540, 1000); g.scale(1.16 + 0.3 * (z - 1), 1.16 + 0.3 * (z - 1)); g.translate(-540 - 30 * sin(s * 0.5), -1000 - s * 8); fondoDentro(g, t, { color: "musculo", foco: [620, 900], fuerza: 0.75 }); g.restore();
  g.save(); g.translate(540 + 12 * tira + 7 * pes, 1020 + 16 * tira + 12 * pes); g.scale(z, z); g.translate(-fx, -fy);
  escalera(g, s);
  // dónde anda cada fibra
  const F2 = N.map((x0, j) => { const ts = j > 1 ? sueltan[4 - j] : 1e9, libre = t > ts, x = (libre ? x0 - W * (s - S(ts)) : x0) + (libre ? 0 : 10 * tira + 8 * pes), sl = libre ? S(ts) : s; let y = libre ? pisa(x0, S(ts)) - H * (s - S(ts)) : pisa(x, s); return { j, x, y, libre, dt: t - ts }; });
  // la cuerda: del sillón a las manos, a lo largo de la escalera
  const bote = 7 * abs(sin(s * PI)) * lim(v), CY = filo(CX) - bote - 14, an = ANG * 0.86 + 0.02 * sin(s * 6.28) * lim(v) - 0.05 * tira, ata = [CX + cos(an) * -206 - sin(an) * -232, CY + sin(an) * -206 + cos(an) * -232], al = (q) => [q.x + 110 * E, filo(q.x + 110 * E) - ALTO * E - 20];
  const agarran = F2.filter((q) => !q.libre), ult = agarran[agarran.length - 1], cola = [ult.x - 96, filo(ult.x - 90) - ALTO * E + 70], mano = (q) => [q.x + (q.j ? 40 : 116) * E, filo(q.x + (q.j ? 40 : 116)) - ALTO * E - 16 + (tb * 3 + 6 * sin(t * 8 + q.j)) * lim(0.3 + carga)], ptsC = [ata, ...agarran.map(mano), cola, [cola[0] - 46 + 10 * sin(t * 5), cola[1] + 120], [cola[0] - 30 + 22 * sin(t * 5 - 1), cola[1] + 210]];
  const cuerda = () => { const flo = (1 - lim((t - tensa) * 12 + 1)) * 34, C = suaviza(ptsC, 60).map((c, i) => [c.x, c.y + flo * sin(c.u * PI * 5) ** 2]); g.save(); g.lineJoin = g.lineCap = "round"; for (const [w, c, dy] of [[21, "rgba(30,4,8,0.5)", 7], [17, "#8A5A2A", 0], [11, "#D9A55E", -2], [4, "#FFE2A8", -4]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); C.forEach(([x, y], i) => (i ? g.lineTo(x, y + dy) : g.moveTo(x, y + dy))); g.stroke(); } g.strokeStyle = "rgba(90,50,16,0.5)"; g.lineWidth = 3; let D = -((s * 60) % 22); for (let i = 1; i < C.length; i++) { const [a, b] = C[i - 1], [x, y] = C[i], l = Math.hypot(x - a, y - b) || 1; while (D < l) { if (D >= 0) { const w = D / l, px = mez(a, x, w), py = mez(b, y, w), ux = (x - a) / l, uy = (y - b) / l; g.beginPath(); g.moveTo(px - 4 * ux + 7 * uy, py - 4 * uy - 7 * ux); g.lineTo(px + 4 * ux - 7 * uy, py + 4 * uy + 7 * ux); g.stroke(); } D += 22; } D -= l; } g.restore(); };
  // tú, en tu sillón
  g.save(); g.translate(CX, CY); g.rotate(an); sombraSuelo(g, 0, 6, 230, 26, 0.55); g.scale(1.12, 1.12); sillonAtras(g);
  const miedo = lim(1 - tramo(t, tensa + 0.1, tensa + 0.4)) , alz = suave(miedo), cf = mezCara(CARAS.feliz ?? CARAS.neutral, CARAS.sorpresa, alz), pose = { torso: mez(-15, -6, alz) - 4 * tira, curva: mez(-6, 4, alz), cabeza: 8 - 16 * tira, gira: [1.15, mez(-0.1, 0.3, alz)], piernas: [{ h: 84, r: 4, pie: -6 }, { h: 90, r: 14, pie: -10 }], brazos: [{ h: mez(14, 62, alz), c: mez(72, 150, alz), mano: alz > 0.5 ? "abierta" : "apoyada", m: mez(-4, 0, alz) }, { h: mez(-142, 84, alz), lh: mez(0.82, 1, alz), c: mez(74, 168, alz), lc: mez(0.46, 1, alz), mano: alz > 0.5 ? "abierta" : "relajada", m: 0 }] };
  persona(g, { x: -62, y: -168, e: 0.62, t, vista: "lado", pose, cara: { ...cf, ojos: t > tensa + 0.5 ? cf.ojos.map(() => 0.1) : cf.ojos } }); sillonDelante(g); g.restore();
  // las fibras: primero ellas, luego la cuerda, y encima sus manos
  const op = (q) => { const { j, x, y, libre, dt } = q, e = E * (1 - 0.02 * j); if (libre) { const w = suave(tramo(dt, 0, 0.3)); return { x, y, e, t, semilla: j, cara: dt < 0.5 ? ["esfuerzo", "contento", w] : ["contento", "orgullo", lim((dt - 0.5) * 3)], inclina: mez(-0.3, 0.05 * sin(t * 4 + j), w), manoI: [mez(74, -128, w), mez(-ALTO, -60 - 250 * sin(PI * lim(dt * 1.4)) * 0.9, w)], manoD: [mez(150, 124, w), mez(-ALTO, -84 - 240 * sin(PI * lim(dt * 1.4)) * 0.9, w)], sube: 40 * abs(sin(PI * lim(dt * 2.2))), aplasta: 0.08 * sin(dt * 14) * exp(-dt * 4) }; }
    const f = lim(carga + 0.25), ca = j === 0 && u > 0 ? ["esfuerzo", "ay", lim(du * 9)] : corre > 0.3 ? ["sorpresa", "ay", 0.5 + 0.5 * tb * 0] : carga > 0.4 ? { de: "esfuerzo", cejas: 1, abre: j ? 0.5 : 0.42 + 0.1 * tb, boca: 0.55 } : "esfuerzo", m = mano(q), h = [(m[0] - x) / e, (m[1] - y) / e], co = corre * 18 * sin(t * 26 + j * 2); return { x: x + tb * 3.2 * carga, y, e, t, semilla: j, cara: ca, mira: j === 0 && u > 0.2 ? [-0.35, 0.9] : [0.8, 0.3], inclina: mez(-0.16, -0.36, lim(0.5 + 0.5 * carga)) - 0.16 * tira + 0.2 * corre, aplasta: -0.15 * carga - 0.06 * tira * 2 - 0.02 * tb * carga, manoI: [h[0] - (j ? 26 : 16), h[1] - 8], manoD: [h[0] + 46, h[1] + 24], punoI: 1, punoD: 1, codoI: 1, codoD: j ? 1 : -1, largo: j ? undefined : 190, atrasI: !j, atrasD: !j, pies: 1, pieI: [-30 + co, -max(0, co) * 0.8], pieD: [78 - co, -max(0, -co) * 0.8], encima: (g) => costura(g, j === 0 ? u : 0, t) }; };
  const L = F2.map(op); for (let j = 4; j > 0; j--) bicho(g, "fibra", L[j]); cuerda(); for (let j = 4; j > 0; j--) if (!F2[j].libre) bicho(g, "fibra", { ...L[j], solo: "manos" }); bicho(g, "fibra", L[0]); manos(g, L[0]);
  // lo que frena: polvo en los pies, chispas en la cuerda y sudor
  for (const q of agarran) { const k0 = lim(corre + carga * 0.5); if (k0 > 0.05) for (let i = 0; i < 4; i++) { const w = (t * 2.6 + i / 4 + q.j * 0.2) % 1; k.brillo(g, q.x + 90 * E - 130 * w, q.y - 8 - 46 * w, 26 + 50 * w, "255,206,178", 0.4 * k0 * (1 - w)); } }
  if (carga > 0.2) { const m = mano(F2[0]); m[0] -= 20; g.save(); g.globalCompositeOperation = "screen"; g.lineCap = "round"; const r = k.azar(floor(t * 18)); for (let i = 0; i < 10; i++) { const a = r() * 6.28, l = 26 + 90 * r(), w = r(); g.strokeStyle = `rgba(255,${190 + 50 * w},110,${0.9 * carga * (1 - 0.6 * w)})`; g.lineWidth = 5; g.beginPath(); g.moveTo(m[0] + 50 + cos(a) * 24, m[1] + 14 + sin(a) * 24); g.lineTo(m[0] + 50 + cos(a) * (24 + l), m[1] + 14 + sin(a) * (24 + l) + 20 * w); g.stroke(); } g.restore(); }
  // los hilos que saltan
  if (u > 0) { const q = F2[0], ox = q.x - 60, oy = q.y - 190; k.brillo(g, ox + 20, oy, 190, "255,236,200", 0.7 * late(t, descose, 7)); for (const [i, tp] of puntadas.entries()) { const w = t - tp; if (w <= 0 || w > 1.1) continue; const a = -2.3 + i * 0.75, x = ox + cos(a) * 520 * w, y = oy + sin(a) * 560 * w + 900 * w * w; g.save(); g.translate(x, y); g.rotate(w * 13 + i); g.strokeStyle = "#FFF1D0"; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.moveTo(-20, 0); g.quadraticCurveTo(0, -16, 20, 0); g.stroke(); g.restore(); } }
  g.restore();
  const w0 = 1 - suave(tramo(t, T0, T0 + 0.16)); if (w0 > 0) { g.fillStyle = `rgba(255,96,40,${0.75 * w0})`; g.fillRect(0, 0, 1080, 1920); }
  const d = g.createLinearGradient(0, 0, 0, 640); d.addColorStop(0, "rgba(14,3,8,0.9)"); d.addColorStop(0.72, "rgba(14,3,8,0.6)"); d.addColorStop(1, "rgba(14,3,8,0)"); g.fillStyle = d; g.fillRect(0, 0, 1080, 640);
}

// «Envíaselo a ese amigo que entrenó pierna y hoy baja las escaleras como cangrejo.» (41,90-46,88)
// El amigo, de lado, agarrado a la baranda con las dos manos, baja de un escalón en otro con las piernas tiesas. En «cangrejo» uno de
// verdad lo pasa por la izquierda, lo saluda con la pinza y salta a la cámara: detrás de él está otra vez el primer fotograma.
import * as k from "#kit";
import { v } from "#voz";
import { cangrejo } from "#piezas/cangrejo.js";
import { escalera } from "#piezas/escalera.js";
import { alcanza, CARAS, LOOKS, mezCara, persona, pisa } from "#piezas/persona.js";
import { golpe, late, lim, rayo } from "../mundo.js";
import { dibuja as hook } from "./01-hook.js";

const { mez, suave, tramo } = k, { abs, cos, exp, floor, max, min, sin, PI } = Math, F = v.frase(10), T0 = F.inicio - 0.02, Tam = F.t("amigo"), Ten = F.t("entrenó"), Tpi = F.t("pierna"), Tho = F.t("hoy"), Tes = F.t("escaleras"), Tca = F.t("cangrejo"), FIN = v.duracion;
export const desde = () => T0;
export const pasos = [Tam - 0.1, Ten + 0.04, Tho + 0.06, Tes + 0.02], llegaC = Tca - 0.04, saluda = Tca + 0.24, salta = FIN - 0.56, tapa = FIN - 0.3;

const E = 0.8, SUELO = 1700;
export function dibuja(g, t) {
  if (t < tapa) {
    // cada paso: baja el pie de cerca (0 a 0,5) y luego el de lejos (0,5 a 1)
    let P = 0; for (const T of pasos) P += tramo(t, T - 0.24, T + 0.42); const n = floor(P), u = P - n, c1 = suave(tramo(u, 0.02, 0.4)), c2 = suave(tramo(u, 0.55, 0.96)), du = pasos.reduce((a, T) => max(a, late(t, T, 3)), 0), paso = n + suave(tramo(u, 0.2, 0.86)), S = escalera({ x: 540, y: SUELO, m: 745, paso }), tb = sin(t * 55) * (0.5 + 1.2 * du);
    const z = k.claves([[T0, 1.06], [T0 + 0.5, 1.02], [Tca - 0.1, 1], [FIN, 1]])(t), sac = 11 * pasos.reduce((a, T) => a + golpe(t, T, 9, 8), 0); g.save(); g.translate(540 + sac, 1500 + sac * 0.7); g.scale(z, z); g.translate(-540, -1500); S.pinta(g, { t, luz: 1 });
    const pos = (q, al, x) => { const [a, b] = S.p(x, al, q - floor(paso) + 0); return [a, b - 52 * E]; }, A = pos(n + c1, 0.1 * sin(PI * c1), -0.02), B = pos(n + c2, 0.1 * sin(PI * c2), 0.03), hx = 590 + 1.6 * tb, hy = mez(A[1], B[1], 0.5) - 690 * E + mez(36, 62, sin(PI * u)) + 1.5 * tb, p = { torso: 15 + 4 * du, curva: 7, cadera: 4, cabeza: -6 + 5 * du, hombros: [24, 24], gira: [0.72, 0.12] }, loc = ([x, y]) => [(x - hx) / E, (y - hy) / E], pi = (i, q) => { const [x, y] = loc(q); return pisa(p, i, x, 745 - y, { pie: 4 }); };
    p.piernas = [pi(0, A), pi(1, B)]; const r1 = S.baranda(n - floor(paso) + (paso - n) + 0.35), r2 = S.baranda(n - floor(paso) + (paso - n) - 0.5); p.brazos = [alcanza(p, 0, loc([r1[0] - 46, r1[1] - 26]), { mano: "puno", m: 0 }), alcanza(p, 1, loc([r2[0] - 46, r2[1] - 22]), { mano: "puno", m: 0 })];
    const ve = suave(tramo(t, llegaC - 0.06, llegaC + 0.12)), suf = { ...CARAS.esfuerzo, mira: [0.2, 0.4], frunce: [-1, -1], cejas: [0.6, 0.6] }, pre = { ...CARAS.preocupado, mira: [-0.1, 0.9] }, sor = { ...CARAS.sorpresa, mira: [-0.9, 0.7], abre: 1 }; p.gira = [mez(0.72, -0.25, ve), mez(0.12, 0.3, ve)];
    for (const q of [B, A]) { g.fillStyle = "rgba(6,12,14,0.34)"; g.beginPath(); g.ellipse(q[0] + 34, q[1] + 52, 108, 15, 0, 0, 2 * PI); g.fill(); }
    // el cangrejo: viene de arriba por la izquierda, se para a su lado, saluda y salta a la cámara
    const ke = k.claves([[llegaC - 0.7, -9], [llegaC - 0.02, -0.7], [llegaC + 0.16, 0.08], [salta, 0.12]])(t), xk = k.claves([[llegaC - 0.7, -0.3], [llegaC, -0.36], [salta, -0.355]])(t), C = S.p(xk, 0, ke), sj = tramo(t, salta, tapa), ce = (C[2] * 0.6) / 430, CR = () => { if (t < llegaC - 0.7) return; const e = ce * exp(3.1 * sj ** 1.5), bo = 130 * sin(PI * min(1, sj * 1.3)) * (sj < 0.77 ? 1 : 0); cangrejo(g, { x: mez(C[0], 560, suave(sj)), y: mez(C[1], 1100 + 118 * e, suave(sj)) - bo, e, t, anda: t < llegaC + 0.16 ? 1 : 0.15, mira: t > saluda - 0.06 && t < salta ? [0.8, -0.7] : [0, 0], cara: sj > 0 ? "grito" : "contento", pinzas: t > saluda ? 0.7 + 0.3 * sin(t * 22) : 0.45, sombra: sj > 0 ? 0 : 1 }); };
    if (ke < -0.5) CR();
    const r = persona(g, { x: hx, y: hy, e: E, t, vista: "lado", pose: p, look: LOOKS.amigo, cara: mezCara(mezCara(pre, suf, suave(lim(du * 1.8))), sor, ve), luces: du > 0.03 ? { muslo: [0.95 * du, 0.5 * du], pantorrilla: [0.5 * du, 0.3 * du], color: "#FF4A24" } : undefined });
    for (const [i, T] of pasos.entries()) { const w = tramo(t, T, T + 0.1), al = 1 - tramo(t, T + 0.22, T + 0.44); rayo(g, [[r.tobillo[0].x, r.tobillo[0].y], [r.rodilla[0].x, r.rodilla[0].y], [hx, hy], [hx + 30, hy - 150]], { u: w, al, t, ancho: 8, salto: 32, semilla: i + 3, ramas: 4 }); }
    for (let i = 0; i < 4; i++) { const w = (t * 0.9 + i * 0.27) % 1, x = r.cabeza.x - 110 - 40 * w * (i % 2), y = r.cabeza.y - 50 + 190 * w * w - 60 * w; g.fillStyle = `rgba(207,233,255,${0.9 * (1 - w)})`; g.beginPath(); g.moveTo(x, y - 20); g.quadraticCurveTo(x + 14, y + 2, x, y + 13); g.quadraticCurveTo(x - 14, y + 2, x, y - 20); g.fill(); }
    if (ke >= -0.5 && sj <= 0) CR(); g.restore();
    const d = g.createLinearGradient(0, 0, 0, 620); d.addColorStop(0, "rgba(5,13,16,0.6)"); d.addColorStop(0.75, "rgba(5,13,16,0.4)"); d.addColorStop(1, "rgba(5,13,16,0)"); g.fillStyle = d; g.fillRect(0, 0, 1080, 620); if (sj > 0) CR(); return;
  }
  // detrás del cangrejo, otra vez el principio
  hook(g, t - FIN); const s = tramo(t, tapa, FIN - 0.02), e = 14; if (s < 1) cangrejo(g, { x: 560 - 3600 * s ** 1.3, y: 1100 + 118 * e - 500 * s, e, t, anda: 0, cara: "grito", pinzas: 1, sombra: 0 });
}

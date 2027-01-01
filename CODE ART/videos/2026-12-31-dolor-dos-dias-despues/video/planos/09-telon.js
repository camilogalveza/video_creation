// «Así que no es ácido: es la alarma de un músculo en reparación.» (33,50-37,60)
// Otra vez el foco de interrogatorio: el ácido, con las manos en alto. En «no» se sacude; el foco lo suelta y él se seca la frente y se
// va. La luz busca… y cae sobre la alarma, pillada. En «reparación» se abre el telón de músculo: detrás, todo el taller, remendando.
import * as k from "#kit";
import { v } from "#voz";
import { alarma } from "#piezas/alarma.js";
import { bicho, maleta, POSES } from "#piezas/bichos.js";
import { fondoDentro, sombraSuelo } from "#piezas/pintura.js";
import { golpe, late, lim, llega } from "../mundo.js";
import { cuarto } from "./02-acido.js";
import { desde as desdeTaller, dibuja as taller } from "./06-taller.js";

const { mez, suave, tramo } = k, { abs, cos, exp, max, min, sin, PI } = Math, F = v.frase(8), T0 = F.inicio - 0.02, Tno = F.t("no"), Tac = F.t("ácido"), Tal = F.t("alarma"), Tmu = F.t("músculo"), Tre = F.t("reparación"), FIN = v.frase(9).inicio - 0.02;
export const desde = () => T0;
export const niega = Tno, suelta = Tac + 0.34, pilla = Tal - 0.02, telon = Tre - 0.16, corre = [0, 1, 2].map((i) => Tac + 0.66 + i * 0.16);

const SUELO = 1500;
// medio telón de fibras, con sus pliegues. lado: -1 izquierda, 1 derecha; a: abierto de 0 a 1
function media(g, lado, a, t) {
  const W = mez(620, 118, suave(a)), x0 = lado < 0 ? -40 : 1120, n = 9; g.save(); g.shadowColor = "rgba(0,0,0,0.6)"; g.shadowBlur = 40; for (let i = n - 1; i >= 0; i--) { const w = W / n, x = x0 - lado * (i + 0.5) * w, on = 10 * sin(t * 3 + i) * (a > 0 && a < 1 ? 1 : 0.2), d = g.createLinearGradient(x - w * 0.62, 0, x + w * 0.62, 0); d.addColorStop(0, "#5A0F1A"); d.addColorStop(0.34, "#E2484A"); d.addColorStop(0.5, "#FF8E7C"); d.addColorStop(0.68, "#C93238"); d.addColorStop(1, "#4A0A14"); g.fillStyle = d; g.beginPath(); g.moveTo(x - w * 0.62, 380); g.lineTo(x + w * 0.62, 380); g.quadraticCurveTo(x + w * 0.62 + on, 1000, x + w * 0.66 + on * 1.4, SUELO + 24); g.quadraticCurveTo(x, SUELO + 46, x - w * 0.66 + on * 1.4, SUELO + 24); g.quadraticCurveTo(x - w * 0.62 + on, 1000, x - w * 0.62, 380); g.fill(); g.shadowBlur = 0; g.strokeStyle = "rgba(90,8,20,0.28)"; g.lineWidth = 2.5; for (const q of [-0.3, 0, 0.28]) { g.beginPath(); g.moveTo(x + w * q, 380); g.quadraticCurveTo(x + w * q + on, 1000, x + w * q + on * 1.4, SUELO + 24); g.stroke(); } } g.restore();
}
export function dibuja(g, t) {
  const va = tramo(t, Tac + 0.56, Tal + 0.06), ab = suave(tramo(t, telon, telon + 0.62)), nono = sin(max(0, t - Tno) * 24) * suave(tramo(t, Tno - 0.02, Tno + 0.05)) * (1 - suave(tramo(t, Tac - 0.02, Tac + 0.12))), ali = suave(tramo(t, suelta - 0.06, suelta + 0.14)), XA = 500 - 900 * va ** 1.6, e = 2.15;
  const fx = k.claves([[T0, 540], [suelta, 540], [suelta + 0.24, 880], [suelta + 0.5, 250], [pilla - 0.06, 700], [pilla + 0.04, 640], [telon + 0.5, 560]])(t), on = 1 - 0.5 * (1 - lim(abs(t - pilla) * 12)) * (t > pilla ? 1 : 0), z = k.claves([[T0, 1.1], [suelta, 1.04], [pilla - 0.02, 1.02], [pilla + 0.1, 1.14], [telon, 1.1], [telon + 0.5, 1], [FIN, 1.03]])(t);
  g.save(); g.translate(540, 1100); g.scale(z, z); g.translate(-540, -1100); fondoDentro(g, t, { color: "musculo", foco: [540, 1100], fuerza: 0.5 });
  // detrás del telón, el taller entero, cosiendo
  if (ab > 0) { g.save(); g.beginPath(); g.rect(-100, 380, 1300, SUELO + 44 - 380); g.clip(); g.translate(540, 1100); g.scale(0.92, 0.92); g.translate(-560, -1130); taller(g, desdeTaller() + 0.14 + ((t - telon) * 0.86) % 1.0); g.restore(); }
  else { g.fillStyle = "rgba(8,2,12,0.3)"; g.fillRect(-100, -100, 1300, 2200); }
  media(g, -1, ab, t); media(g, 1, ab, t); g.fillStyle = `rgba(10,2,10,${0.5 * (1 - ab)})`; g.fillRect(-100, 300, 1300, SUELO + 50 - 300); cuarto(g, on * (1 - 0.75 * ab), fx);
  // el ácido, inocente
  if (va < 1) { const u = (t - Tac - 0.56) / 0.5, anda = va > 0 ? POSES.camina(u, 1.2) : {}, hi = [[mez(-122, -60, ali), mez(-262, -236, ali)], [mez(122, 120, ali), mez(-262, -96, ali)]]; sombraSuelo(g, XA, SUELO + 8, 210, 32, 0.5); const op = { x: XA + nono * 16, y: SUELO, e, t, semilla: 3, voltea: false, mira: va > 0 ? [-0.9, 0] : [nono * 0.9, -0.1], cara: va > 0 ? "contento" : ali > 0 ? ["ay", { de: "contento", parpado: 0.3, boca: 0.3 }, ali] : "ay", inclina: 0.1 * nono - 0.08 * (va > 0 ? 1 : 0), manoI: hi[0], manoD: hi[1], codoI: ali > 0.5 ? 1 : 1, codoD: -1, sube: 26 * abs(sin(max(0, t - suelta) * 9)) * (ali > 0 && va <= 0 ? 1 : 0), ...anda, pies: va > 0 ? -1 : undefined }; if (va > 0) { op.manoI = [-104, -150 - 130 * (1 - tramo(va, 0.3, 0.7))]; op.manoD = [110, -84]; } bicho(g, "acido", op); if (va > 0) maleta(g, XA + 110 * e, SUELO - 84 * e - 10 * abs(sin(u * 6.28)), 1.7, 0.1 * sin(u * 6.28));
    if (ali > 0 && va <= 0) for (let i = 0; i < 3; i++) { const w = lim((t - suelta) * 2.4 - i * 0.12), x = XA - 150 - 170 * w, y = SUELO - 560 - 90 * sin(w * PI) + 200 * w * w + i * 26; g.fillStyle = `rgba(207,233,255,${0.95 * (1 - w)})`; g.beginPath(); g.moveTo(x, y - 22); g.quadraticCurveTo(x + 15, y + 4, x, y + 14); g.quadraticCurveTo(x - 15, y + 4, x, y - 22); g.fill(); } }
  // la alarma, pillada bajo el foco
  const ve = suave(tramo(t, pilla - 0.1, pilla)); if (t > pilla - 0.1) { const du = t - pilla, AX = mez(640, 548, suave(tramo(t, telon + 0.1, telon + 0.6))), AY = mez(SUELO + 6, 1690, suave(tramo(t, telon + 0.1, telon + 0.6))), ae = mez(1.5, 1.06, suave(tramo(t, telon + 0.1, telon + 0.6))); sombraSuelo(g, AX, AY + 4, 220 * ae, 28, 0.55 * ve); g.save(); g.globalAlpha *= ve; alarma(g, { x: AX, y: AY - 60 * max(0, golpe(t, pilla, 2.4, 6)), e: ae, t, cara: du < 0.5 ? "sorpresa" : ["ay", "contento", ab], mira: ab > 0 ? [0, -0.6] : [0.5 * sin(du * 11) * exp(-du * 1.5), 0.1], suena: 0.35 * late(t, pilla, 4) + 0.25 * (0.5 + 0.5 * sin(t * 9)) * (1 - ab), luz: 0.4 }); g.restore(); }
  g.restore(); const d = g.createLinearGradient(0, 0, 0, 640); d.addColorStop(0, "rgba(12,3,10,0.95)"); d.addColorStop(0.74, "rgba(12,3,10,0.72)"); d.addColorStop(1, "rgba(12,3,10,0)"); g.fillStyle = d; g.fillRect(0, 0, 1080, 640);
}

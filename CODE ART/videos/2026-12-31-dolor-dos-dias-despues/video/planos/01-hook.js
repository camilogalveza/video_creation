// «¿Por qué te duele todo dos días después de entrenar?» (0-3,26)
// Él, abrazado a la baranda, con las piernas de gelatina y un pie buscando el escalón de abajo. En «duele» lo apoya: un relámpago le sube
// por el muslo y le cambia la cara. Otro escalón, otro relámpago. En «entrenar» se mira el muslo… y nos lanzamos adentro.
import * as k from "#kit";
import { v } from "#voz";
import { escalera } from "#piezas/escalera.js";
import { alcanzaFrente, CARAS, mezCara, persona, pisaFrente, POSES } from "#piezas/persona.js";
import { golpe, late, lim, rayo } from "../mundo.js";

const { mez, suave, tramo } = k, { exp, max, sin } = Math, F = v.frase(1), Tdu = F.t("duele"), Ttodo = F.t("todo"), Tdos = F.t("dos"), Tdes = F.t("después"), Tent = F.t("entrenar"), FIN = v.frase(2).inicio - 0.02;
export const desde = 0;
// los momentos (los usa sonidos.js)
export const pisadas = [Tdu + 0.02, Tdes + 0.02], lanza = FIN - 0.5;

export const E = 0.94, X = 660, Y = 1214, SUELO = 1640;
export function dibuja(g, t) {
  const [A, B] = pisadas, za = tramo(t, lanza, FIN), z = exp(2.7 * za ** 1.8) * (1 + 0.05 * tramo(t, 0, 2.6)), d1 = late(t, A, 2.6), d2 = late(t, B, 2.6), duele = max(d1, d2), tb = sin(t * 61) * (0.5 + duele) + 0.5 * sin(t * 47);
  const baja1 = suave(tramo(t, A + 0.2, A + 0.66)), S = escalera({ x: 540, y: SUELO, m: 745, paso: baja1 });
  // dónde pisa cada pie, en la pantalla: el de la derecha tantea el escalón de abajo, lo apoya en A y se queda; el otro baja en B
  const pie = (kk, x, alto = 0) => { const [a, b] = S.p(x, alto, kk); return [a, b - 52 * E]; }, kD = 1 - 0, tienta = k.claves([[0, 0.15], [0.26, 0.055], [0.4, 0.13], [A, 0]])(t), otro = suave(tramo(t, B - 0.42, B)), sube = sin(Math.PI * otro) * 0.12;
  // tras bajar, el escalón de abajo pasa a ser el suyo
  const q = baja1, D = pie(1 - 0, 0.2, tienta), I = pie(mez(0, 1, otro), -0.1, sube);
  const hip = Y + 46 * baja1 * (1 - otro) + 20 * duele + 3 * tb, hx = X + 10 * sin(t * 2.2) + 4 * tb * 0.4, fig = ([a, b]) => [(a - hx) / E, (b - hip) / E], jel = sin(t * 29) * (0.13 + 0.2 * duele) + 0.06 * sin(t * 43);
  const p = { ...POSES.frente.dePie(), torso: 11 + 3 * duele, cabeza: mez(-3, 9, duele) + 0.5 * tb, cadera: 3, hombros: [26 + 14 * duele, 30 + 14 * duele], gira: [mez(-0.2, 0.06, duele), mez(0.5, -0.12, duele)] };
  const mira = suave(tramo(t, Tent - 0.06, Tent + 0.14)); p.gira = [mez(p.gira[0], -0.1, mira), mez(p.gira[1], 0.55, mira)];
  p.piernas = [pisaFrente(p, 0, fig(I), { fuera: 0.5 + jel, pie: 4 }), pisaFrente(p, 1, fig(D), { fuera: 0.34 - jel, pie: -6, cae: 0.7 * lim(tienta * 8) })];
  const h1 = S.baranda(-0.9 + baja1 * 0), h2 = S.baranda(0.15); p.brazos = [alcanzaFrente(p, 0, fig([h1[0] - 52, h1[1] + 8]), { mano: "dorso", codo: -1, m: -20 }), alcanzaFrente(p, 1, fig([h2[0] - 6, h2[1] - 34]), { mano: "dorso", codo: 1, m: 10 })];
  const susto = { ...CARAS.preocupado, mira: [0.3, 0.9], cejas: [0.9, 0.9] }, ay = { ...CARAS.esfuerzo, mira: [0, 0], cejas: [0.5, 0.5], frunce: [-1.1, -1.1], abre: 0.7, boca: 1.25 }, grito = { ...CARAS.sorpresa, abre: 0.95, redonda: 0.35, boca: 1.15, frunce: [-1.1, -1.1], mira: [0, 0] };
  const c = mezCara(mezCara(susto, t < A + 0.3 || t > B ? grito : ay, suave(lim(duele * 1.7))), { ...CARAS.preocupado, mira: [0.1, 1], cejas: [1.1, 0.4] }, mira * (1 - suave(lim(d2 * 1.2))));
  // la cámara: tiembla con cada pisada y al final se lanza al muslo
  const mx = (hx + D[0]) / 2 + 30, my = mez(hip, D[1], 0.36), g1 = 16 * (golpe(t, A, 9, 7) + golpe(t, B, 9, 7)); g.save(); g.translate(mez(540, 540, za), mez(960, 960, za)); g.translate(g1, g1 * 0.7); g.scale(z, z); g.translate(-mez(540, mx, suave(lim(za * 2.4))), -mez(960, my, suave(lim(za * 2.4))));
  S.pinta(g, { t }); const sx = (I[0] + D[0]) / 2; g.fillStyle = "rgba(6,12,14,0.35)"; g.beginPath(); g.ellipse(I[0], I[1] + 52, 92, 16, 0, 0, 6.2832); g.fill(); g.beginPath(); g.ellipse(D[0], D[1] + 52, 96 * (1 - 2 * tienta), 15, 0, 0, 6.2832); g.fill();
  const r = persona(g, { x: hx, y: hip, e: E, t, cara: c, pose: p, gota: undefined, luces: duele > 0.02 ? { muslo: [0.9 * d2, 1.1 * max(d1, 0.5 * d2)], pantorrilla: [0.7 * d2, 0.8 * d1], color: "#FF4A24" } : undefined });
  const pt = (i) => { const T = r.tobillo[i], K = r.rodilla[i], C = r.caderas[i]; return [[T.x, T.y], [K.x, K.y], [mez(K.x, C.x, 0.9), mez(K.y, C.y, 0.9)], [r.panza.x + (i ? 40 : -40), r.panza.y]]; };
  for (const [i, T] of [[1, A], [0, B]]) { const u = tramo(t, T, T + 0.12), al = 1 - tramo(t, T + 0.34, T + 0.62); rayo(g, pt(i), { u, al, t, ancho: 9, salto: 34, semilla: i + 1, ramas: 4 }); }
  // «todo»: también le chispean la cadera y la espalda
  { const u = tramo(t, Ttodo, Ttodo + 0.1), al = 1 - tramo(t, Ttodo + 0.26, Ttodo + 0.5), C = r.caderas, H = r.hombro; rayo(g, [[C[0].x - 60, C[0].y + 30], [r.panza.x - 90, r.panza.y], [H[0].x - 10, H[0].y + 60]], { u, al, t, ancho: 6, salto: 26, semilla: 5, ramas: 3 }); rayo(g, [[C[1].x + 50, C[1].y - 20], [r.panza.x + 100, r.panza.y - 40], [H[1].x, H[1].y + 30]], { u, al, t, ancho: 6, salto: 26, semilla: 8, ramas: 3 }); }
  g.restore();
  // el fogonazo de cada dolor, desde abajo, y la zambullida al rojo del músculo
  for (const d of [d1, d2]) if (d > 0.04) { const q = g.createRadialGradient(620, 1700, 60, 620, 1500, 1300); q.addColorStop(0, `rgba(255,80,30,${0.5 * d ** 2})`); q.addColorStop(1, "rgba(255,60,20,0)"); g.fillStyle = q; g.fillRect(0, 480, 1080, 1440); }
  const w = suave(tramo(t, FIN - 0.2, FIN)); if (w > 0) { g.fillStyle = `rgba(66,10,18,${w})`; g.fillRect(0, 0, 1080, 1920); }
}

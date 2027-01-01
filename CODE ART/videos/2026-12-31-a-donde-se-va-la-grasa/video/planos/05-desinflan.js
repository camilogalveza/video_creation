// «se desinflan: la grasa sale a tu sangre,»
// Dentro de la panza. Los globos se vacían en ola, uno tras otro, y de cada uno sale un hilo de oro hacia la vena. A ella se le
// encoge la casa encima: mira a los lados, la aprietan, toma impulso y se escurre por su hilo hasta la vena. La cámara se tira detrás.
import * as k from "#kit";
import { v } from "#voz";
import { bola, hiloOro, resplandor, tejidoGraso } from "#piezas/celulas.js";
import { dentroDe, golpe, lim, llega, oro, techo } from "../mundo.js";

const { mez, suave, tramo } = k, { PI, abs, atan2, cos, exp, hypot, log, max, min, sin } = Math;
const f = v.frase(4), Tdes = f.t("desinflan"), T0 = Tdes - 0.2, Tla = f.t("la"), Tgra = f.t("grasa"), Tsal = f.t("sale"), Tsan = f.t("sangre");
export const desde = () => T0;

// los momentos (los usa sonidos.js). ola: cuándo se vacía cada tanda de globos
export const ola = [Tdes, Tdes + 0.18, Tdes + 0.36, Tdes + 0.54, Tdes + 0.72], brinca = Tgra, chapuzon = Tgra + 0.34, zambulle = Tsan - 0.3;
const fin = Tsan - 0.05;

const vacia = k.curva([[T0, 0], [Tdes - 0.06, 0.02], [Tdes + 0.28, 0.24], [Tdes + 0.86, 0.68], [Tsal, 1]], 0, 0);
const zoom = k.curva([[T0, log(1.97)], [T0 + 0.1, log(1.9)], [Tdes + 0.5, log(1.14)], [Tgra - 0.05, log(1.2)], [Tsal + 0.05, log(1.34)], [zambulle + 0.06, log(1.75)], [fin, log(9)]], 0, 3);
const VENA = (u, en) => { const p = en(u), q = en(u + 0.01); return [p.x, p.y, atan2(q.y - p.y, q.x - p.x)]; };

export function dibuja(g, t) {
  const e = exp(zoom(t)), d = vacia(t);
  // hay que saber dónde está ella antes de mover la cámara: el globo suyo se encoge hacia la izquierda, medido
  const u0 = suave(tramo(d, 0.22, 0.66)), casa = [mez(521, 431, u0), mez(939, 895, u0)], aire = suave(tramo(t, fin - 0.34, fin)), sigue = suave(tramo(t, Tgra, Tsal)), corre = tramo(t, chapuzon, fin) ** 1.9;
  const fx = mez(mez(521, 536, suave(tramo(t, T0, Tdes + 0.4))), mez(560, 660, corre), sigue), fy = mez(mez(939, 962, suave(tramo(t, T0, Tdes + 0.4))), mez(960, 892, corre), sigue);
  const tb = 3 * golpe(t, chapuzon, 4, 6);
  g.save(); g.translate(540 + tb, mez(1010, 985, suave(tramo(t, T0, Tdes + 0.4))) + 5 * tb); g.rotate(-0.16 * aire); g.scale(e, e); g.translate(-fx, -fy);
  const r = tejidoGraso(g, { t, desinfla: d, velo: 0, mece: 1.2 + 1.6 * tramo(t, Tdes, Tdes + 0.1) * (1 - tramo(t, Tsal, Tsan)) }), H = r.rebote;
  // ella
  const B0 = VENA(0.545, r.enVena), sal = suave(tramo(t, Tgra, chapuzon)) ** 1.25, q0 = min(92, H.r * 0.74); let x = H.x, y = H.y + 0.06 * H.r, q = q0, sx = 1, sy = 1, ang = 0, cara;
  const aprieto = suave(tramo(t, Tdes + 0.3, Tdes + 0.8)) * (1 - suave(tramo(t, Tgra - 0.02, Tgra + 0.08))), toma = suave(tramo(t, Tgra - 0.17, Tgra - 0.02)) * (1 - tramo(t, Tgra, Tgra + 0.05));
  if (t < Tgra) {
    const izq = suave(tramo(t, T0 + 0.1, T0 + 0.18)), der = suave(tramo(t, Tdes + 0.16, Tdes + 0.24)), arr = suave(tramo(t, Tdes + 0.42, Tdes + 0.52)), aba = suave(tramo(t, Tgra - 0.24, Tgra - 0.14));
    x += -14 * toma + 2.2 * sin(t * 47) * aprieto; y += -16 * toma + 2 * sin(t * 53) * aprieto; sx = 1 - 0.1 * aprieto + 0.03 * sin(t * 5) + 0.2 * toma; sy = 1 + 0.08 * aprieto - 0.03 * sin(t * 5) - 0.22 * toma; ang = 0.9 * toma;
    cara = { mira: [mez(mez(mez(0, -0.9, izq), 0.9, der), mez(0, 0.85, aba), arr), mez(mez(-0.05, mez(-0.15, 0.1, der), izq), mez(-0.8, 0.75, aba), arr)], abre: mez(1.12, 1.22, izq), cejas: mez(-0.75 * izq, 0.8, aba) };
  } else if (t < chapuzon) {   // por su hilo, larga y fina
    const C = [H.x + 120, H.y - 34], b = (u) => { const w = 1 - u; return [w * w * H.x + 2 * w * u * C[0] + u * u * B0[0], w * w * H.y + 2 * w * u * C[1] + u * u * B0[1]]; }, p = b(sal), p1 = b(min(1, sal + 0.02)), es = sin(PI * tramo(t, Tgra, chapuzon)) ** 0.7; hiloOro(g, [H.x, H.y], [B0[0], B0[1]], { C, u: 1, ancho: 30 * min(1, es * 2), t, gotas: 3 });
    [x, y] = p; ang = atan2(p1[1] - p[1], p1[0] - p[0] + 1e-6); q = mez(q0, 58, sal); sx = 1 + 0.5 * es; sy = 1 - 0.3 * es; cara = { mira: [cos(ang) * 0.9, sin(ang) * 0.9], abre: 1.15 };
  } else {   // a la vena: la corriente se la lleva
    const u = 0.545 + 0.34 * corre + 0.03 * tramo(t, chapuzon, Tsal), p = VENA(u, r.enVena), c = golpe(t, chapuzon, 3, 5); x = p[0]; y = p[1] - 16 * c * (1 - corre); ang = p[2]; q = 58; sx = 1 + 0.22 * c + 0.5 * corre; sy = 1 - 0.22 * c - 0.2 * corre; cara = { mira: [0.85, -0.6], abre: 1.2, rie: tramo(t, Tsal - 0.06, Tsal) > 0.5 ? 1 : 0 };
  }
  // al caer en la vena, salpica
  const s = tramo(t, chapuzon - 0.02, chapuzon + 0.42); if (s > 0 && s < 1) { const z = k.azar(8), o = 1 - (1 - s) ** 2; g.save(); g.globalCompositeOperation = "screen"; g.lineWidth = 10 * (1 - s); g.strokeStyle = `rgba(255,190,110,${0.8 * (1 - s)})`; g.beginPath(); g.ellipse(B0[0], B0[1], 40 + 110 * o, 26 + 70 * o, B0[2], 0, 6.28); g.stroke(); g.restore(); for (let i = 0; i < 12; i++) { const a = -PI + PI * z(), l = 90 + 120 * z(), R = (5 + 9 * z()) * (1 - s); bola(g, B0[0] + cos(a) * l * o, B0[1] + sin(a) * l * o + 150 * s * s, R, i % 3 ? "grasa" : "sangre"); } }
  if (t < Tgra + 0.02) dentroDe(g, { x, y, r: q, sx, sy, ang, t, cara }); else { resplandor(g, x, y, q * 2.6, 0.7, "255,170,40"); oro(g, { x, y, r: q, sx, sy, ang, t, cara, halo: 0.4 }); }
  g.restore();
  // se entra por lo dorado, y se sale por lo rojo
  const w = 1 - suave(tramo(t, T0, T0 + 0.16)); if (w > 0) { const c = g.createRadialGradient(540, 1000, 0, 540, 1000, 1200); c.addColorStop(0, `rgba(255,214,110,${0.9 * w})`); c.addColorStop(0.5, `rgba(250,166,36,${0.9 * w})`); c.addColorStop(1, `rgba(120,56,4,${0.9 * w})`); g.fillStyle = c; g.fillRect(0, 0, 1080, 1920); }
  const c = suave(tramo(t, fin - 0.13, fin)); if (c > 0) { const a = g.createRadialGradient(540, 960, 60, 540, 960, 1150); a.addColorStop(0, `rgba(214,40,52,${0.75 * c})`); a.addColorStop(0.5, `rgba(140,12,30,${0.85 * c})`); a.addColorStop(1, `rgba(40,2,12,${0.95 * c})`); g.fillStyle = a; g.fillRect(0, 0, 1080, 1920); }
  techo(g, 1 - c, w);
}

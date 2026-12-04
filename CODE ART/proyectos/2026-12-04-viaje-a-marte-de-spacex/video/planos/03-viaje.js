// «Con el tanque lleno, sale disparada: unos seis meses hasta Marte.»
// Otro sitio (corte en «Con»): el espacio entre los planetas. Desde el primer fotograma, la nave grande en diagonal,
// apuntando arriba a la derecha, con el tanque lleno y la Tierra detrás, abajo a la izquierda.
// - «sale disparada»: los motores rugen; las estrellas pasan en estelas; la Tierra se hace pequeña detrás.
// - «unos seis meses»: un contador de días corre hasta 180.
// - «hasta Marte»: Marte crece delante, arriba a la derecha. Antes del corte, todo frena y reposa.
import * as k from "#kit";
import { v } from "#voz";
import { nave, llama, marte, tierraGrande } from "../mundo.js";

export const desde = "con";

const { suave, tramo, mez, entra } = k;
const f4 = v.frase(4);
const T0 = f4.inicio, Tsale = f4.t("sale"), Tdisparada = f4.t("disparada"), Tunos = f4.t("unos"), Tmeses = f4.t("meses"), Tmarte = f4.t("marte");
const Tfin = v.frase(5).inicio;
const ALTO = 720, CX = 420, CY = 1150, MX = 845, MY = 640;
const ANG = Math.atan2(MX - CX, CY - MY);
const DIR = [Math.sin(ANG), Math.cos(ANG), 0]; // hacia dónde va, en el mundo (y hacia arriba)

// lo que ha avanzado la cámara (va con la nave): despacio, a tope desde «disparada» y frena antes del corte
const vel = (t) => 2 + 38 * suave(tramo(t, Tsale - 0.1, Tdisparada + 0.3)) * (1 - suave(tramo(t, Tmarte + 0.1, Tfin - 0.25)));
const pasos = [], DT = 1 / 240;
for (let tt = T0 - 0.1, x = 0; tt <= Tfin + 0.3; tt += DT) { pasos.push(x); x += vel(tt) * DT; }
const avance = (t) => pasos[Math.max(0, Math.min(pasos.length - 1, Math.round((t - T0 + 0.1) / DT)))];
const cielo = k.cielo(21, 2600, [0, 0, 0], 700, 0);
const camEn = (t) => { const a = avance(t), p = [DIR[0] * a, DIR[1] * a, 30]; return k.mira(p, [p[0], p[1], 0]); };

export function dibuja(g, t) {
  const cam = camEn(t);
  k.fondo(g, cam);
  k.estrellas(g, cam, camEn(t - 1 / 60), cielo);
  // la Tierra se queda atrás
  const va = suave(tramo(t, T0, Tunos));
  tierraGrande(g, mez(170, -30, va), mez(1700, 1900, va), mez(300, 40, va), t * 40);
  // Marte, delante, que crece
  const crece = suave(tramo(t, Tunos - 0.4, Tmarte + 0.25));
  if (crece > 0) {
    const r = mez(14, 165, crece);
    g.save(); g.globalAlpha = tramo(t, Tunos - 0.4, Tunos); marte(g, MX, MY, r, t * 0.01, -0.7, 0.5); g.restore();
  }
  // la nave, con la llama que ruge desde «disparada»
  const ruge = suave(tramo(t, Tsale - 0.15, Tdisparada)), calma = 1 - 0.5 * suave(tramo(t, Tmarte + 0.1, Tfin - 0.25));
  const bx = CX - Math.sin(ANG) * ALTO / 2, by = CY + Math.cos(ANG) * ALTO / 2;
  // un leve empujón hacia delante cuando enciende
  const emp = 18 * entra(tramo(t, Tsale - 0.15, Tdisparada)) * (1 - tramo(t, Tdisparada, Tunos));
  const ex = -Math.sin(ANG) * emp, ey = Math.cos(ANG) * emp;
  llama(g, bx + ex, by + ey, mez(120, 620, ruge) * calma, ALTO * 0.18 * 0.8, ANG, t, 1, 0.7 + 0.3 * ruge);
  nave(g, bx + ex, by + ey, ALTO, ANG, { tanque: 1, ventanas: true, t });
  // el contador de días
  const cuenta = suave(tramo(t, Tunos, Tmeses + 0.35)), al = tramo(t, Tunos - 0.1, Tunos + 0.1);
  if (al > 0) k.pastilla(g, 760, 1330, k.fmt(Math.round(180 * cuenta)), "días", "255,210,170", al, 92);
}

// Para el sonido: el encendido y el empujón.
export const momentos = { enciende: Tsale - 0.15, disparada: Tdisparada, marte: Tmarte };

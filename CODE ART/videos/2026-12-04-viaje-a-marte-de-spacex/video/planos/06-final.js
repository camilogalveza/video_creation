// «El viaje a Marte no empieza en Marte: empieza en una gasolinera en el espacio. Envíaselo a ese amigo que dice que
// se iría a Marte mañana mismo.»
// Otro sitio (corte en «El»): un solo viaje de la cámara, de Marte a la órbita de la Tierra.
// - «El viaje a Marte no empieza en Marte»: Marte enorme, que se aleja deprisa entre estelas.
// - «empieza»: la Tierra llega desde el fondo y crece; aparece la nave acoplada a una cisterna, cola con cola.
// - «gasolinera en el espacio»: el combustible pasa, la unión brilla fuerte.
// - El cierre: la cámara se aleja: la Tierra entera abajo, más cisternas subiendo en fila y, a lo lejos, Marte rojo,
//   que brilla en «Marte». Reposa al final.
import * as k from "#kit";
import { v } from "#voz";
import { nave, marte, tierraGrande } from "../mundo.js";

export const desde = (v) => v.frase(9).inicio;

const { suave, tramo, mez } = k;
const f9 = v.frase(9), f10 = v.frase(10);
const T0 = f9.inicio, Tno = f9.t("no"), Tempieza = f9.t("empieza", 2), Tgaso = f9.t("gasolinera"), Tesp = f9.t("espacio");
const Tmarte9 = f9.t("marte", 2), Tenv = f10.inicio, Tmarte = f10.t("marte"), Tfin = f10.fin;

// el viaje de la cámara (para las estelas): rápido entre Marte y la Tierra, quieto al llegar
const vel = (t) => 3 + 45 * suave(tramo(t, T0, T0 + 0.4)) * (1 - suave(tramo(t, Tempieza, Tgaso)));
const pasos = [], DT = 1 / 240;
for (let tt = T0 - 0.1, x = 0; tt <= Tfin + 1; tt += DT) { pasos.push(x); x += vel(tt) * DT; }
const avance = (t) => pasos[Math.max(0, Math.min(pasos.length - 1, Math.round((t - T0 + 0.1) / DT)))];
const cielo = k.cielo(57, 2400, [0, 0, 0], 700, 0);
const camEn = (t) => { const a = avance(t); return k.mira([0, a, 30], [0, a, 0]); };

// la pareja acoplada: aparece al llegar; se hace pequeña en el cierre
const llega = (t) => suave(tramo(t, Tmarte9 - 0.15, Tempieza + 0.3));
const aleja = (t) => suave(tramo(t, Tenv - 0.2, Tmarte - 0.1));
const ALTO = 520;

export function dibuja(g, t) {
  const cam = camEn(t);
  k.fondo(g, cam);
  k.estrellas(g, cam, camEn(t - 1 / 60), cielo);
  // Marte: enorme y alejándose hacia abajo
  const vaM = suave(tramo(t, T0 - 0.1, Tmarte9 + 0.1));
  if (vaM < 1) {
    const r = Math.exp(mez(Math.log(1000), Math.log(36), vaM));
    g.save(); g.globalAlpha = 1 - tramo(t, Tmarte9 - 0.1, Tmarte9 + 0.1);
    marte(g, 540, mez(1700, 1250, vaM), r, t * 0.02, -0.6, -0.6);
    g.restore();
  }
  // la Tierra: llega desde el fondo y crece hasta ser el suelo; en el cierre se aleja un poco (más curva)
  const u = llega(t), al = aleja(t);
  if (u > 0) {
    const R = Math.exp(mez(Math.log(30), Math.log(2600), u)) * mez(1, 0.47, al);
    const arriba = mez(mez(900, 1430, u), 1330, al);
    tierraGrande(g, 540, arriba + R, R, t * 80, tramo(t, Tmarte9 - 0.2, Tmarte9 + 0.15));
  }
  // Marte, lejos, arriba a la derecha (en el cierre)
  const m2 = tramo(t, Tenv, Tenv + 0.6);
  if (m2 > 0) {
    g.save(); g.globalAlpha = m2;
    marte(g, 830, 640, 46, t * 0.02, -1, 0.3);
    g.restore();
    k.brillo(g, 830, 640, 300, "naranja", m2 * (0.35 + 0.65 * k.pulso(t, Tmarte + 0.15, 0.25)));
  }
  // más cisternas subiendo en fila desde la Tierra (en el cierre)
  if (al > 0) {
    for (let i = 0; i < 3; i++) {
      const sube = suave(tramo(t, Tenv + i * 0.5, Tenv + 1.6 + i * 0.5));
      const x = 300 + i * 120, y = mez(1600, 1180 - i * 30, sube), H = 170;
      g.save(); g.globalAlpha = tramo(t, Tenv + i * 0.5, Tenv + i * 0.5 + 0.3);
      nave(g, x, y + H / 2, H, -0.5, { tanque: 1, t });
      g.restore();
    }
  }
  // la nave y su cisterna, acopladas cola con cola
  if (u > 0) {
    const s = mez(0.08, 1, u) * mez(1, 0.47, al), H = ALTO * s;
    const cx = 540, cy = mez(mez(1100, 900, u), 860, al);
    nave(g, cx, cy, H, -Math.PI / 2, { tanque: mez(0.95, 0.3, suave(tramo(t, Tempieza, Tfin))), t });
    nave(g, cx, cy, H, Math.PI / 2, { tanque: mez(0.25, 0.9, suave(tramo(t, Tempieza, Tfin))), ventanas: true, t });
    const pasa = tramo(t, Tempieza, Tempieza + 0.3);
    k.brillo(g, cx, cy, H * (0.9 + 0.08 * Math.sin(t * 20)), "cian", 0.85 * pasa);
    k.brillo(g, cx, cy, H * 1.8, "cian", 0.6 * k.pulso(t, Tgaso + 0.15, 0.3));
    k.brillo(g, cx, cy, H * 0.35, "blanca", 0.8 * pasa);
  }
}

// Para el sonido: el viaje, la llegada, la gasolinera y el último brillo de Marte.
export const momentos = { sale: T0, llega: Tempieza, gasolinera: Tgaso, marte: Tmarte };

// «Despegar le gasta casi todo el combustible, y se queda dando vueltas a la Tierra, casi vacía. Así que suben otras
// naves, una tras otra, a llenarle el tanque.»
// Sigue el hook sin corte: la misma nave, la misma Tierra, el mismo cielo.
// - «Despegar…combustible»: los motores se apagan; la cámara se aleja y la nave se pone horizontal sobre la Tierra.
// - «dando vueltas a la Tierra»: la Tierra gira debajo y una línea de luz (su órbita) la rodea, pasando por la nave.
// - «casi vacía»: el tanque, casi vacío, se enciende en rojo.
// - «suben otras naves»: desde la Tierra sube una nave cisterna y se acopla cola con cola en «naves»; el combustible
//   pasa (brillo azul en la unión) y el tanque sube. En «otra», la segunda; en «llenarle», la tercera. Lleno en
//   «tanque»; la imagen reposa antes del corte.
import * as k from "#kit";
import { v } from "#voz";
import { nave, llama, tierraGrande } from "../mundo.js";
import { centroNave, angNave, tanque as tanqueHook, espacio, camaraEn } from "./01-hook.js";

export const desde = "despegar";
export const entrada = "sigue";

const { suave, tramo, mez, entra } = k;
const f2 = v.frase(2), f3 = v.frase(3);
const Tdespegar0 = v.frase(2).t("despegar"), T0 = Tdespegar0 - 0.04, Tdespegar = f2.t("despegar"), Ttierra = f2.t("tierra"), Tvacia = f2.t("vacia");
const Tnaves = f3.t("naves"), Totra = f3.t("otra"), Tllenarle = f3.t("llenarle"), Ttanque = f3.t("tanque"), Tfin = f3.fin;
const ALTO0 = 900, ALTO1 = 620, ALTO2 = 1150;
const Tasi = f3.t("asi");

// la cámara se aleja: la nave pasa de 900 a 470 px y se pone horizontal; su base queda en (540, 900)
const aleja = (t) => suave(tramo(t, Tdespegar, Ttierra + 0.2));
const acerca = (t) => suave(tramo(t, Tasi - 0.1, Tnaves - 0.25));
const alto = (t) => mez(mez(ALTO0, ALTO1, aleja(t)), ALTO2, acerca(t));
const ang = (t) => mez(angNave(T0), Math.PI / 2, aleja(t));
const [cx0, cy0] = centroNave(T0);
const centro = (t) => [mez(mez(cx0, 540, aleja(t)), 540 + alto(t) / 2, acerca(t)), mez(cy0, 900, aleja(t))];
const base = (t) => { const [cx, cy] = centro(t), a = ang(t), h = alto(t); return [cx - Math.sin(a) * h / 2, cy + Math.cos(a) * h / 2]; };

// las tres cisternas: cada una llega desde abajo, se acopla en su palabra, pasa su combustible y se va
const docks = [Tnaves, Totra, Tllenarle];
const cisternas = docks.map((td, i) => ({ td, sale: i < 2 ? docks[i + 1] - 0.3 : 99 }));
const NIVELES = [0.12, 0.42, 0.72, 1.0];
// el tanque de la nave: baja lo que quedaba; luego sube a cada cisterna
export const tanque = (t) => {
  let n = tanqueHook(Math.min(t, 4.6));
  docks.forEach((td, i) => {
    const fin = i < 2 ? docks[i + 1] - 0.35 : Ttanque + 0.15;
    n = mez(n, NIVELES[i + 1], suave(tramo(t, td + 0.08, fin)));
  });
  return n;
};
function poseCisterna(c, t) {
  const [bx, by] = [540, 900];
  const llega = entra(tramo(t, c.td - 0.75, c.td));
  const va = suave(tramo(t, c.sale, c.sale + 0.8));
  const x = bx - 260 * (1 - llega) - 300 * va, y = by + 1100 * (1 - llega) + 900 * va;
  const a = -Math.PI / 2 - 0.55 * (1 - llega) - 0.5 * va;
  return { x, y, a, al: tramo(t, c.td - 0.75, c.td - 0.55) * (1 - tramo(t, c.sale + 0.1, c.sale + 0.6)), nivel: mez(0.95, 0.12, suave(tramo(t, c.td + 0.08, c.sale === 99 ? Ttanque + 0.15 : c.sale - 0.05))) };
}

export function dibuja(g, t) {
  const a = aleja(t), z = alto(t) / ALTO0;
  espacio(g, camaraEn(T0) + (t - T0) * 260, camaraEn(T0) + (t - T0 - 1 / 60) * 260);
  // la Tierra: se aleja con la cámara (más curva) y gira debajo
  const ac = acerca(t), R = 2600 * mez(mez(1, 0.62, a), 1.2, ac), arribaT = mez(mez(1420, 1330, a), 1560, ac), CXT = 540, CYT = arribaT + R;
  tierraGrande(g, CXT, CYT, R, 60 * T0 + (t - T0) * 420);
  // la órbita: una línea de luz alrededor de la Tierra que pasa por la nave, con un brillo que corre por ella
  const orb = suave(tramo(t, f2.t("queda") - 0.1, Ttierra)) * (1 - 0.6 * suave(tramo(t, Tnaves - 0.8, Tnaves)));
  if (orb > 0) {
    const Ro = CYT - 900;
    g.save(); g.globalCompositeOperation = "lighter";
    g.strokeStyle = `rgba(120,220,255,${0.55 * orb})`; g.lineWidth = 5; g.setLineDash([26, 18]); g.lineDashOffset = -t * 120;
    g.beginPath(); g.arc(CXT, CYT, Ro, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
    g.setLineDash([]);
    for (let i = 0; i < 3; i++) {
      const fr = (t * 0.12 + i / 3) % 1, th = Math.PI * 1.12 + fr * Math.PI * 0.76;
      k.brillo(g, CXT + Ro * Math.cos(th), CYT + Ro * Math.sin(th), 90, "cian", 0.8 * orb * Math.sin(fr * Math.PI));
    }
    g.restore();
  }
  // las cisternas (detrás de la nave) y el brillo del combustible que pasa
  for (const c of cisternas) {
    if (t < c.td - 0.75) continue;
    const p = poseCisterna(c, t);
    if (p.al <= 0.01) continue;
    g.save(); g.globalAlpha = p.al; nave(g, p.x, p.y, ALTO2, p.a, { tanque: p.nivel, t }); g.restore();
    const pasa = tramo(t, c.td, c.td + 0.12) * (1 - tramo(t, c.sale - 0.1, c.sale));
    if (pasa > 0) {
      k.brillo(g, 540, 900, 520 + 60 * Math.sin(t * 20), "cian", 0.9 * pasa);
      k.brillo(g, 540, 900, 200, "blanca", 0.8 * pasa);
    }
    // el golpecito del acople
    k.fogonazo(g, 540, 900, (t - c.td) * 2.2, 420, "150,220,255");
  }
  // la nave
  const [bx, by] = base(t), an = ang(t);
  llama(g, bx, by, 300 * z, ALTO0 * 0.18 * 0.75 * z, an, t, 1, 1 - tramo(t, Tdespegar - 0.1, Tdespegar + 0.35));
  const rojo = 1 - tramo(t, Tnaves, Tnaves + 0.3), aviso = suave(tramo(t, Tvacia - 0.4, Tvacia + 0.1)) * rojo;
  nave(g, bx, by, alto(t), an, { tanque: tanque(t), tanqueRojo: rojo, ventanas: true, t });
  if (aviso > 0) {
    const tx = bx + Math.sin(an) * alto(t) * 0.3, ty = by - Math.cos(an) * alto(t) * 0.3;
    k.brillo(g, tx, ty + 10, 420, "roja", 0.55 * aviso * (0.8 + 0.2 * k.pulso(t, Tvacia + 0.1, 0.25)));
  }
  if (t > Ttanque) k.brillo(g, bx + Math.sin(an) * alto(t) * 0.3, by - Math.cos(an) * alto(t) * 0.3, 520, "cian", 0.6 * k.pulso(t, Ttanque + 0.2, 0.25));
}

// Para el sonido: el apagado de motores, el aviso de vacío, cada acople y el tanque lleno.
export const momentos = { apaga: Tdespegar, vacia: Tvacia, acoples: docks, lleno: Ttanque, fin: Tfin };

// «Al llegar, frena de panza contra el aire de Marte y enciende los motores para aterrizar de pie. Y una vez allí, un
// mensaje a la Tierra tarda hasta veinte minutos en llegar.»
// Otro sitio (corte en «Al»): Marte. Desde el primer fotograma, Marte enorme abajo y la nave cayendo de panza.
// - «frena de panza contra el aire»: la nave, tumbada con la panza negra hacia abajo, envuelta en fuego naranja por
//   delante; el suelo se acerca y el horizonte se aplana; el cielo se vuelve del color del polvo de Marte.
// - «enciende los motores»: se pone de pie y enciende los motores.
// - «aterrizar de pie»: baja despacio, saca las patas y se posa en «pie», levantando una nube de polvo rojo.
// - «Y una vez allí»: en el cielo polvoriento brilla un punto azul: la Tierra.
// - «un mensaje a la Tierra»: una señal de luz sale de la punta de la nave y viaja despacio hacia ella.
// - «tarda hasta veinte minutos»: un contador corre hasta 20 min; la señal llega en «llegar». Reposa antes del corte.
import * as k from "#kit";
import { v } from "#voz";
import { nave, llama } from "../mundo.js";

export const desde = "al";

const { suave, tramo, mez, entra } = k;
const f7 = v.frase(7), f8 = v.frase(8);
const T0 = f7.inicio, Tpanza = f7.t("panza"), Taire = f7.t("aire"), Tenciende = f7.t("enciende"), Tmotores = f7.t("motores"), Tpie = f7.t("pie");
const Talli = f8.t("alli"), Tmensaje = f8.t("mensaje"), Ttarda = f8.t("tarda"), Tminutos = f8.t("minutos"), Tllegar = f8.t("llegar"), Tfin = v.frase(9).inicio;
const ALTO = 640, SUELO = 1290, NX = 650;

// el suelo: un planeta enorme cuyo radio crece al bajar (el horizonte se aplana)
const baja = (t) => suave(tramo(t, T0 - 0.2, Tpie));
const radio = (t) => Math.exp(mez(Math.log(2600), Math.log(60000), baja(t)));
const horizonte = (t) => mez(1560, SUELO - 140, suave(tramo(t, T0 - 0.2, Tmotores)));

// la nave: tumbada (panza abajo) y cayendo; se pone de pie en «enciende…motores»; baja hasta el suelo en «pie»
const pie = (t) => suave(tramo(t, Tenciende - 0.15, Tmotores + 0.15));
const angN = (t) => mez(-Math.PI / 2, 0, pie(t));
const centroN = (t) => {
  const cae = [mez(600, 520, suave(tramo(t, T0, Tenciende))), mez(720, 820, suave(tramo(t, T0, Tenciende)))];
  const posa = suave(tramo(t, Tmotores, Tpie));
  const final = [NX, SUELO - ALTO / 2];
  const arriba = [mez(cae[0], NX, pie(t)), mez(cae[1], SUELO - ALTO / 2 - 330, pie(t))];
  return [mez(arriba[0], final[0], posa), mez(arriba[1], final[1], k.entra(posa))];
};
const baseN = (t) => { const [cx, cy] = centroN(t), a = angN(t); return [cx - Math.sin(a) * ALTO / 2, cy + Math.cos(a) * ALTO / 2]; };

// el tanque: casi vacío al llegar; se llena con el combustible de la fábrica
const tanque = () => 0.1;
// la Tierra, un punto azul en el cielo de Marte, y la señal que va hacia ella
const EX = 170, EY = 590;
const viajeSenal = (t) => tramo(t, Tmensaje, Tllegar + 0.1);

const az = k.azar(71);
const polvo = Array.from({ length: 46 }, () => ({ lado: az() < 0.5 ? -1 : 1, v: 160 + az() * 520, r: 50 + az() * 110, dy: az() * 60 }));
const piedras = Array.from({ length: 16 }, () => ({ x: az() * 1080, y: SUELO + 30 + Math.pow(az(), 1.6) * 560, r: 8 + az() * 22, s: Math.floor(az() * 1000) }));
const motas = Array.from({ length: 70 }, () => ({ a: az() * 6.283, r: 120 + az() * 340, f: az(), s: 4 + az() * 6 }));
const cielo = k.cielo(44, 1200, [0, 0, 0], 600, 0), CAM = k.mira([0, 0, 30], [0, 0, 0]);
const suelo = k.tenir(k.ruido(512, 83, 5, 5, "manchas"), "#c86a3a");

export function dibuja(g, t) {
  // el cielo: el espacio arriba, que se vuelve del color del polvo de Marte al bajar
  k.fondo(g, CAM); k.estrellas(g, CAM, null, cielo, 1 - tramo(t, Taire, Tmotores));
  const polvoso = suave(tramo(t, Taire - 0.3, Tmotores + 0.3));
  if (polvoso > 0) {
    const cg = g.createLinearGradient(0, 0, 0, SUELO);
    cg.addColorStop(0, `rgba(120,62,40,${polvoso})`); cg.addColorStop(0.6, `rgba(205,128,80,${polvoso})`); cg.addColorStop(1, `rgba(238,176,120,${polvoso})`);
    g.fillStyle = cg; g.fillRect(0, 0, 1080, 1920);
  }
  g.save();
  // el suelo de Marte
  const R = radio(t), H = horizonte(t), CY = H + R;
  g.save();
  const halo = g.createRadialGradient(540, CY, R * 0.995, 540, CY, R + 90);
  halo.addColorStop(0, "rgba(255,160,110,0.6)"); halo.addColorStop(1, "rgba(255,160,110,0)");
  g.fillStyle = halo; g.beginPath(); g.arc(540, CY, R + 90, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(540, CY, R, 0, Math.PI * 2); g.clip();
  const sg = g.createLinearGradient(0, H, 0, 1920);
  sg.addColorStop(0, "#e9955c"); sg.addColorStop(0.35, "#b9582d"); sg.addColorStop(1, "#5a2412");
  g.fillStyle = sg; g.fillRect(0, H - 20, 1080, 1960 - H);
  g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.6;
  const esc = mez(1, 3, baja(t));
  g.drawImage(suelo, 540 - 900 * esc, H - 60, 1800 * esc, 1200 * esc * 0.6);
  g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
  // la bruma del horizonte
  const bg = g.createLinearGradient(0, H - 10, 0, H + 160);
  bg.addColorStop(0, "rgba(255,200,150,0.7)"); bg.addColorStop(1, "rgba(255,200,150,0)");
  g.fillStyle = bg; g.fillRect(0, H - 10, 1080, 170);
  g.restore();
  // las piedras, cuando ya está cerca
  const cerca = tramo(t, Tmotores - 0.3, Tmotores + 0.6);
  if (cerca > 0) {
    g.save(); g.globalAlpha = cerca;
    for (const p of piedras) {
      const yy = mez(1960, p.y, suave(cerca));
      g.fillStyle = "rgba(40,12,4,0.35)"; g.beginPath(); g.ellipse(p.x + p.r * 0.3, yy + p.r * 0.45, p.r * 1.1, p.r * 0.3, 0, 0, Math.PI * 2); g.fill();
      k.roca(g, p.x, yy, p.r, 0.3, p.s, -0.6, -0.8);
    }
    g.restore();
  }

  // la Tierra: un punto azul que brilla en el cielo (aparece en «allí»)
  const tierraV = tramo(t, Talli - 0.3, Talli + 0.2);
  if (tierraV > 0) {
    g.save(); g.globalAlpha *= tierraV;
    const hz = 70 * (1 + 0.5 * k.pulso(t, Tllegar + 0.12, 0.2)), hg = g.createRadialGradient(EX, EY, 8, EX, EY, hz);
    hg.addColorStop(0, "rgba(40,120,255,0.85)"); hg.addColorStop(1, "rgba(40,120,255,0)");
    g.fillStyle = hg; g.beginPath(); g.arc(EX, EY, hz, 0, Math.PI * 2); g.fill();
    const tg = g.createRadialGradient(EX - 4, EY - 4, 1, EX, EY, 15);
    tg.addColorStop(0, "#e8f6ff"); tg.addColorStop(0.5, "#6fb6ff"); tg.addColorStop(1, "#2a6fd0");
    g.fillStyle = tg; g.beginPath(); g.arc(EX, EY, 15, 0, Math.PI * 2); g.fill();
    g.restore();
    if (tierraV >= 1) k.etiqueta(g, EX - 70, EY + 34, "la Tierra", "150,200,255", tramo(t, Talli + 0.1, Talli + 0.4), 38);
  }
  // la nave
  const [bx, by] = baseN(t), an = angN(t);
  const plasma = suave(tramo(t, T0 - 0.2, T0 + 0.3)) * (1 - suave(tramo(t, Taire + 0.3, Tenciende)));
  if (plasma > 0) {
    // el fuego de la entrada, bajo la panza
    const [cx, cy] = centroN(t);
    g.save(); g.globalCompositeOperation = "lighter";
    const pg = g.createRadialGradient(cx, cy + 90, 20, cx, cy + 90, ALTO * 0.75);
    pg.addColorStop(0, `rgba(255,230,180,${0.95 * plasma})`); pg.addColorStop(0.3, `rgba(255,120,50,${0.65 * plasma})`); pg.addColorStop(1, "rgba(255,60,20,0)");
    g.fillStyle = pg; g.beginPath(); g.ellipse(cx, cy + 110, ALTO * 0.75, 190, 0, 0, Math.PI * 2); g.fill();
    for (let i = 0; i < 14; i++) {
      const x = cx - ALTO * 0.5 + (ALTO * i) / 13, l = 160 + 120 * Math.sin(i * 2.3 + t * 17);
      g.strokeStyle = `rgba(255,170,90,${0.5 * plasma})`; g.lineWidth = 6;
      g.beginPath(); g.moveTo(x, cy + 70); g.lineTo(x + 40, cy - l); g.stroke();
    }
    g.restore();
  }
  const motor = suave(tramo(t, Tmotores - 0.25, Tmotores + 0.05)) * (1 - suave(tramo(t, Tpie, Tpie + 0.35)));
  llama(g, bx, by, 340 * motor, ALTO * 0.18 * 0.8, an, t, 0, motor);
  nave(g, bx, by, ALTO, an, { tanque: tanque(t), ventanas: true, vacias: true, calor: plasma, patas: suave(tramo(t, Tmotores + 0.2, Tpie - 0.1)), t });
  // el mensaje: sale de la punta de la nave y viaja despacio hasta la Tierra
  const us = viajeSenal(t);
  if (t > Tmensaje - 0.2 && t < Tfin) {
    const PX = NX, PY = SUELO - ALTO + 20;
    const traza = tramo(t, Tmensaje - 0.2, Tmensaje + 0.1) * (1 - tramo(t, Tfin - 0.35, Tfin - 0.1));
    g.save(); g.strokeStyle = `rgba(120,230,255,${0.6 * traza})`; g.lineWidth = 4; g.setLineDash([14, 12]); g.lineDashOffset = -t * 60;
    g.beginPath(); g.moveTo(PX, PY); g.quadraticCurveTo((PX + EX) / 2, Math.min(PY, EY) - 160, EX, EY); g.stroke(); g.restore();
    if (us > 0 && us < 1) {
      const q = 1 - us, x = q * q * PX + 2 * q * us * (PX + EX) / 2 + us * us * EX, y = q * q * PY + 2 * q * us * (Math.min(PY, EY) - 160) + us * us * EY;
      k.brillo(g, x, y, 130, "cian", 1); k.brillo(g, x, y, 50, "blanca", 0.9);
    }
    k.brillo(g, PX, PY, 160, "cian", 0.9 * k.pulso(t, Tmensaje + 0.05, 0.18));
    k.fogonazo(g, EX, EY, (t - Tllegar - 0.1) * 1.6, 260, "150,210,255");
    // los minutos que tarda
    const al = tramo(t, Tmensaje + 0.1, Tmensaje + 0.35) * (1 - tramo(t, Tfin - 0.35, Tfin - 0.1));
    if (al > 0) k.pastilla(g, 330, 1000, String(Math.round(20 * us)), "min", "150,220,255", al, 100);
  }
  // el polvo del aterrizaje
  const u = t - (Tpie - 0.25);
  if (u > 0 && u < 2.2) {
    for (const p of polvo) {
      const d = p.v * (1 - Math.exp(-u * 2)), al = 0.85 * Math.exp(-u * 1.6);
      const x = NX + p.lado * (60 + d), y = SUELO - 20 - p.dy * (1 - Math.exp(-u * 2)), r = p.r * (0.5 + u * 0.8);
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(220,140,90,${al})`); gr.addColorStop(1, "rgba(200,120,80,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
  }
  g.restore();
}

// Para el sonido: el fuego de la entrada, el encendido, el aterrizaje, la Tierra, el mensaje y los minutos.
export const momentos = { entra: T0, enciende: Tmotores - 0.25, aterriza: Tpie - 0.1, tierra: Talli - 0.3, mensaje: Tmensaje, tarda: Ttarda, minutos: Tminutos + 0.3, llega: Tllegar + 0.1 };

// «Al llegar, frena de panza contra el aire de Marte y enciende los motores para aterrizar de pie. ¿Y para volver? El
// combustible lo fabricará allí mismo, con hielo y el aire de Marte.»
// Otro sitio (corte en «Al»): Marte. Desde el primer fotograma, Marte enorme abajo y la nave cayendo de panza.
// - «frena de panza contra el aire»: la nave, tumbada con la panza negra hacia abajo, envuelta en fuego naranja por
//   delante; el suelo se acerca y el horizonte se aplana; el cielo se vuelve del color del polvo de Marte.
// - «enciende los motores»: se pone de pie y enciende los motores.
// - «aterrizar de pie»: baja despacio, saca las patas y se posa en «pie», levantando una nube de polvo rojo.
// - «¿Y para volver?»: la nave de pie, con el tanque casi vacío.
// - «lo fabricará allí mismo»: a su lado se enciende una pequeña fábrica.
// - «con hielo»: del suelo sale un bloque de hielo que brilla y va entrando por un tubo; «y el aire»: el aire rojo
//   entra en remolinos. Del tubo a la nave pasa el combustible azul: el tanque se llena. Reposa antes del corte.
import * as k from "#kit";
import { v } from "#voz";
import { nave, llama } from "../mundo.js";

export const desde = "al";

const { suave, tramo, mez, entra } = k;
const f7 = v.frase(7), f8 = v.frase(8);
const T0 = f7.inicio, Tpanza = f7.t("panza"), Taire = f7.t("aire"), Tenciende = f7.t("enciende"), Tmotores = f7.t("motores"), Tpie = f7.t("pie");
const Tvolver = f8.t("volver"), Tfabricara = f8.t("fabricara"), Thielo = f8.t("hielo"), Taire2 = f8.t("aire"), Tfin = v.frase(9).inicio;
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
const tanque = (t) => mez(0.1, 1, suave(tramo(t, Thielo + 0.3, Tfin - 0.35)));

const az = k.azar(71);
const polvo = Array.from({ length: 46 }, () => ({ lado: az() < 0.5 ? -1 : 1, v: 160 + az() * 520, r: 50 + az() * 110, dy: az() * 60 }));
const piedras = Array.from({ length: 16 }, () => ({ x: az() * 1080, y: SUELO + 30 + Math.pow(az(), 1.6) * 560, r: 8 + az() * 22, s: Math.floor(az() * 1000) }));
const motas = Array.from({ length: 70 }, () => ({ a: az() * 6.283, r: 120 + az() * 340, f: az(), s: 4 + az() * 6 }));
const cielo = k.cielo(44, 1200, [0, 0, 0], 600, 0), CAM = k.mira([0, 0, 30], [0, 0, 0]);
const suelo = k.tenir(k.ruido(512, 83, 5, 5, "manchas"), "#c86a3a");

function fabrica(g, x, y, enc) {
  // una caja de metal con su luz y su tubo hacia la nave
  k.redondo(g, x - 120, y - 120, 240, 130, 18);
  const mg = g.createLinearGradient(x - 120, 0, x + 120, 0);
  mg.addColorStop(0, "#5c626b"); mg.addColorStop(0.45, "#d7dde4"); mg.addColorStop(1, "#4b5058");
  g.fillStyle = mg; g.fill();
  g.fillStyle = "#2a2e35"; k.redondo(g, x - 90, y - 96, 180, 40, 10); g.fill();
  g.fillStyle = `rgba(120,230,255,${0.25 + 0.75 * enc})`; k.redondo(g, x - 82, y - 89, 164 * Math.max(0.05, enc), 26, 8); g.fill();
  if (enc > 0) k.brillo(g, x, y - 76, 320, "cian", 0.6 * enc);
  // la chimenea por donde entra el aire
  g.fillStyle = "#6f7680"; g.fillRect(x + 60, y - 200, 34, 82);
  g.fillStyle = "#30353c"; g.beginPath(); g.ellipse(x + 77, y - 200, 26, 9, 0, 0, Math.PI * 2); g.fill();
  // sombra de contacto
  g.fillStyle = "rgba(40,10,0,0.35)"; g.beginPath(); g.ellipse(x, y + 12, 150, 18, 0, 0, Math.PI * 2); g.fill();
}

export function dibuja(g, t) {
  // el cielo: el espacio arriba, que se vuelve del color del polvo de Marte al bajar
  k.fondo(g, CAM); k.estrellas(g, CAM, null, cielo, 1 - tramo(t, Taire, Tmotores));
  const polvoso = suave(tramo(t, Taire - 0.3, Tmotores + 0.3));
  if (polvoso > 0) {
    const cg = g.createLinearGradient(0, 0, 0, SUELO);
    cg.addColorStop(0, `rgba(120,62,40,${polvoso})`); cg.addColorStop(0.6, `rgba(205,128,80,${polvoso})`); cg.addColorStop(1, `rgba(238,176,120,${polvoso})`);
    g.fillStyle = cg; g.fillRect(0, 0, 1080, 1920);
  }
  // de «volver» a «fabricará», la cámara se acerca a la nave y a la fábrica
  const Z = mez(1, 1.45, suave(tramo(t, Tvolver - 0.3, Tfabricara + 0.2)));
  g.save(); g.translate(540, 1180); g.scale(Z, Z); g.translate(-mez(540, 470, (Z - 1) / 0.45), -mez(1180, 1120, (Z - 1) / 0.45));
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

  // la fábrica (aparece en «fabricará») y el hielo y el aire que entran
  const sale = entra(tramo(t, Tfabricara - 0.5, Tfabricara + 0.1));
  const FX = 300, FY = SUELO + 110;
  if (sale > 0) {
    // el tubo hasta la nave
    g.strokeStyle = "#7c838c"; g.lineWidth = 18; g.lineCap = "round";
    g.beginPath(); g.moveTo(FX + 120, FY - 40); g.quadraticCurveTo(NX - 120, FY + 40, NX - 30, SUELO - 50); g.stroke();
    g.save(); g.translate(0, (1 - sale) * 260); fabrica(g, FX, FY, suave(tramo(t, Tfabricara, Tfabricara + 0.5))); g.restore();
    // el combustible azul que corre por el tubo
    const corre = tramo(t, Thielo + 0.2, Thielo + 0.5) * (1 - tramo(t, Tfin - 0.5, Tfin - 0.3));
    for (let i = 0; i < 8 && corre > 0; i++) {
      const u = (t * 1.6 + i / 8) % 1, q = 1 - u;
      const x = q * q * (FX + 120) + 2 * q * u * (NX - 120) + u * u * (NX - 30), y = q * q * (FY - 40) + 2 * q * u * (FY + 40) + u * u * (SUELO - 50);
      k.brillo(g, x, y, 70, "cian", corre);
    }
  }
  // el hielo: sale del suelo y se va metiendo en la fábrica
  const hielo = entra(tramo(t, Thielo - 0.35, Thielo + 0.1)), entraH = suave(tramo(t, Thielo + 0.3, Taire2 + 0.4));
  if (hielo > 0 && entraH < 1) {
    const hx = mez(215, FX - 110, entraH), hy = mez(FY + 160, FY - 30, entraH) - 130 * hielo * (1 - entraH), s = 1 - 0.85 * entraH;
    g.save(); g.translate(hx, hy); g.rotate(0.2 - 0.3 * entraH); g.scale(1.3 * s, 1.3 * s);
    g.beginPath(); g.moveTo(-90, 40); g.lineTo(-70, -55); g.lineTo(10, -80); g.lineTo(85, -40); g.lineTo(80, 50); g.lineTo(-20, 70); g.closePath();
    const ig = g.createLinearGradient(-90, -80, 85, 70);
    ig.addColorStop(0, "#f4fdff"); ig.addColorStop(0.5, "#a9e6ff"); ig.addColorStop(1, "#4fa6d8");
    g.fillStyle = ig; g.fill();
    g.globalCompositeOperation = "lighter"; g.globalAlpha *= 0.35; g.drawImage(k.causticas, -90, -80, 180, 150);
    g.globalCompositeOperation = "source-over"; g.globalAlpha = 1;
    g.strokeStyle = "rgba(255,255,255,0.8)"; g.lineWidth = 4; g.stroke();
    g.restore();
    k.brillo(g, hx, hy, 260 * s, "cian", 0.7 * hielo);
  }
  // el aire: motas rojizas que giran y entran por la chimenea
  const aire = tramo(t, Taire2 - 0.3, Taire2 + 0.1) * (1 - tramo(t, Tfin - 0.6, Tfin - 0.3));
  if (aire > 0) {
    for (const m of motas) {
      const u = (t * 0.55 + m.f) % 1, r = m.r * (1 - u), a = m.a + u * 5;
      const x = FX + 77 + r * Math.cos(a), y = FY - 205 - 80 * (1 - u) + r * Math.sin(a) * 0.5;
      g.fillStyle = `rgba(255,190,150,${0.75 * aire * Math.sin(u * Math.PI)})`; g.beginPath(); g.arc(x, y, m.s, 0, Math.PI * 2); g.fill();
    }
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

// Para el sonido: el fuego de la entrada, el encendido, el aterrizaje, la fábrica, el hielo y el aire.
export const momentos = { entra: T0, enciende: Tmotores - 0.25, aterriza: Tpie - 0.1, fabrica: Tfabricara, hielo: Thielo - 0.3, aire: Taire2 - 0.2 };

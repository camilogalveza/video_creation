// «¿Sabías que, para llegar a Marte, la nave de SpaceX tiene que llenar el tanque en pleno espacio?»
// - Fotograma 0: Starship ya despegando, enorme, entre fuego y humo, con la torre al lado; la cámara sube más rápido
//   que ella: la torre y el humo se van hacia abajo.
// - «llegar a Marte»: atraviesa las nubes, que pasan hacia abajo; el cielo azul se va oscureciendo.
// - «SpaceX»: el cielo ya es negro y salen las estrellas; la nave (arriba) queda en el centro.
// - «tiene que»: la nave se separa del cohete (fogonazo en el anillo); el cohete cae y se va; la nave enciende sus
//   motores. Por la ventana del tanque se ve el combustible azul bajando todo el rato.
// - «tanque»: el tanque, casi vacío. «pleno espacio»: la Tierra curva entra por abajo y la nave se tumba en órbita.
//   El plano siguiente sigue con la misma nave, sin corte.
import * as k from "#kit";
import { v } from "#voz";
import { nave, cohete, llama, tierraGrande } from "../mundo.js";

export const desde = 0;

const { suave, tramo, mez } = k;
const f1 = v.frase(1);
const Tmarte = f1.t("marte"), Tspacex = f1.t("spacex"), Ttiene = f1.t("tiene"), Ttanque = f1.t("tanque"), Tespacio = f1.t("espacio");
export const Tsepara = Ttiene - 0.05;
const ALTO = 900, Wn = ALTO * 0.18;          // la nave: 900 px de alto
const Hc = Wn * (71 / 9) + Wn * 0.18;        // el cohete, con su anillo

// la base del cohete en pantalla: abajo al empezar; sube la cámara hasta que la nave queda en el centro
const yBase = (t) => mez(1450, 960 + ALTO / 2 + Hc, suave(tramo(t, 0, Tspacex + 0.1)));
const subeCohete = (t) => 140 * t * t;                       // lo que sube el cohete en el mundo (acelera)
const subeCamara = (t) => yBase(t) - 1450 + subeCohete(t);   // lo que sube la cámara (lo de abajo baja en pantalla)

// lo lleno que va el tanque: se vacía desde el despegue hasta «tanque»
export const tanque = (t) => mez(0.95, 0.12, suave(tramo(t, 0.1, Ttanque)));
// la nave, después de separarse: se tumba hacia la derecha y sube un poco, para que entre la Tierra
export const angNave = (t) => 1.2 * suave(tramo(t, Ttanque - 0.2, Tespacio + 0.9));
// gira alrededor de su centro (que baja un poco), no de su base: así la punta no se sale por arriba
export const centroNave = (t) => [540 + 90 * suave(tramo(t, Ttanque - 0.2, Tespacio + 0.9)), 960 + 80 * suave(tramo(t, Ttanque - 0.2, Tespacio + 0.9))];
export const posNave = (t) => { const [cx, cy] = centroNave(t), a = angNave(t); return [cx - Math.sin(a) * ALTO / 2, cy + Math.cos(a) * ALTO / 2]; };

// ---------------------------------------------------------------- el humo, las nubes y el cielo
const az = k.azar(31);
const humo = [];
for (let i = 0; i < 70; i++) {
  const lado = az() < 0.5 ? -1 : 1;
  humo.push({ x: 540 + lado * (60 + Math.pow(az(), 0.7) * 620), y: 1560 + az() * 340, r: 110 + az() * 170, v: 120 + az() * 260, lado, tono: 0.75 + az() * 0.25 });
}
const nubes = [];
for (let i = 0; i < 60; i++) nubes.push({ x: -150 + az() * 1380, y: -1100 + az() * 450, r: 140 + az() * 220, tono: 0.85 + az() * 0.15 });
const cielo3d = k.cielo(9, 1800, [0, 0, 0], 400, 20);

// El espacio de fondo, visto desde una cámara que ha subido C (el plano siguiente lo sigue usando, sin salto).
export function espacio(g, C, Cantes, brillo = 1) {
  const cam = k.mira([0, C * 0.003, 30], [0, C * 0.003, 0]), antes = k.mira([0, Cantes * 0.003, 30], [0, Cantes * 0.003, 0]);
  k.fondo(g, cam);
  k.estrellas(g, cam, antes, cielo3d, brillo);
}
export const camaraEn = (t) => subeCamara(t);

function bola(g, x, y, r, tono, al, luzArriba = true) {
  if (al <= 0.01 || y - r > 1960 || y + r < -40) return;
  const gr = g.createRadialGradient(x - r * 0.25, y - (luzArriba ? r * 0.35 : 0), r * 0.1, x, y, r);
  const c = Math.round(255 * tono), s = Math.round(170 * tono);
  gr.addColorStop(0, `rgba(${c},${c},${Math.min(255, c + 6)},${al})`);
  gr.addColorStop(0.6, `rgba(${Math.round(220 * tono)},${Math.round(222 * tono)},${Math.round(230 * tono)},${al * 0.9})`);
  gr.addColorStop(1, `rgba(${s},${s},${s + 15},0)`);
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
}

function torre(g, yS) {
  // la torre de lanzamiento: celosía oscura, con los brazos
  const x0 = 690, x1 = 830, arriba = yS - 1900;
  g.fillStyle = "#1b1f26"; g.fillRect(x0, arriba, x1 - x0, 1900);
  g.strokeStyle = "rgba(120,130,145,0.6)"; g.lineWidth = 4;
  for (let y = yS; y > arriba; y -= 110) {
    g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y - 110); g.moveTo(x1, y); g.lineTo(x0, y - 110); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke();
  }
  g.fillStyle = "#2b3038"; g.fillRect(x0 - 90, arriba + 260, 100, 26); g.fillRect(x0 - 90, arriba + 330, 100, 26);
  // el suelo y la plataforma
  const sg = g.createLinearGradient(0, yS, 0, yS + 500);
  sg.addColorStop(0, "#3b3a37"); sg.addColorStop(1, "#14130f");
  g.fillStyle = sg; g.fillRect(-20, yS, 1120, 600);
}

export function dibuja(g, t) {
  const C = subeCamara(t), yB = yBase(t);
  // el espacio, debajo de todo
  espacio(g, C, subeCamara(t - 1 / 60), suave(tramo(t, Tmarte + 0.6, Tspacex + 0.4)));
  // el cielo de día, que se va oscureciendo al subir
  const dia = 1 - suave(tramo(t, Tmarte - 0.2, Tspacex + 0.2));
  if (dia > 0) {
    g.save(); g.globalAlpha = dia;
    const cg = g.createLinearGradient(0, 0, 0, 1920);
    cg.addColorStop(0, "#0d3f8f"); cg.addColorStop(0.55, "#3f8fe6"); cg.addColorStop(1, "#a8d8ff");
    g.fillStyle = cg; g.fillRect(0, 0, 1080, 1920);
    g.restore();
  }
  // la Tierra, que entra por abajo al llegar al espacio
  const tierra = tramo(t, Ttanque - 0.4, Tespacio + 1.0);
  if (tierra > 0) {
    const R = 2600, arribaT = mez(2050, 1420, suave(tierra));
    tierraGrande(g, 540, arribaT + R, R, t * 60);
  }
  // las nubes de detrás del cohete
  for (const n of nubes) if (n.x < 300 || n.x > 780) bola(g, n.x, n.y + C, n.r, n.tono, 0.95);

  // el cohete (hasta que se separa, y luego cae y se va hacia abajo)
  const sep = tramo(t, Tsepara, Tsepara + 1.4);
  const yCoh = yB + 900 * sep * sep, angC = -0.12 * sep;
  if (yCoh - Hc < 2000) {
    const ardeC = 1 - tramo(t, Tsepara - 0.05, Tsepara + 0.05);
    llama(g, 540, yCoh + Wn * 0.2, 1000, Wn * 1.15, angC, t, 0, ardeC);
    g.save(); g.globalAlpha = 1 - 0.6 * sep; cohete(g, 540, yCoh, ALTO, angC); g.restore();
  }
  // la nave: encima del cohete hasta separarse; luego sigue sola y se tumba
  const [nx, ny] = t < Tsepara ? [540, yB - Hc] : posNave(t);
  const ang = angNave(t);
  if (t >= Tsepara - 0.1) {
    const enciende = suave(tramo(t, Tsepara - 0.1, Tsepara + 0.25));
    const bx = nx - Math.sin(ang) * -ALTO * 0.05, by = ny + Math.cos(ang) * ALTO * 0.05;
    llama(g, bx, by, mez(520, 300, tramo(t, Ttanque, Tespacio + 0.8)) * enciende, Wn * 0.75, ang, t, 1, enciende);
  }
  nave(g, nx, ny, ALTO, ang, { tanque: tanque(t), tanqueRojo: suave(tramo(t, Ttanque - 0.3, Ttanque + 0.1)), ventanas: true, t });
  // el fogonazo de la separación, en el anillo
  k.fogonazo(g, 540, yB - Hc + 10, t - Tsepara, 700, "255,210,150");

  // el fuego y el humo de la plataforma, y la torre (bajan mientras la cámara sube)
  const yS = 1470 + C;
  if (yS - 1900 < 1960) {
    torre(g, yS);
    for (const h of humo) {
      const sale = h.v * t;
      bola(g, h.x + h.lado * sale * 0.8, h.y + C - sale * 0.15, h.r * (1 + t * 0.5), h.tono * 0.9, 0.95, true);
    }
    k.brillo(g, 540, yS - 60, 2000, "fuego", 1 - tramo(t, 0, 1.4));
    k.brillo(g, 540, yS - 200, 900, "amarilla", 0.8 * (1 - tramo(t, 0, 1.0)));
  }
  // las nubes de delante, que atraviesa
  for (const n of nubes) if (n.x >= 300 && n.x <= 780 && n.r < 260) bola(g, n.x, n.y + C * 1.25 + 300, n.r * 0.75, n.tono, 0.8);
  // un velo arriba para el subtítulo mientras el cielo es claro
  const vg = g.createLinearGradient(0, 0, 0, 700);
  vg.addColorStop(0, `rgba(3,8,20,${0.5 * dia})`); vg.addColorStop(0.5, `rgba(3,8,20,${0.4 * dia})`); vg.addColorStop(1, "rgba(3,8,20,0)");
  g.fillStyle = vg; g.fillRect(0, 0, 1080, 700);
}

// Para el sonido: el despegue (0), la separación y el momento del tanque casi vacío.
export const momentos = { despegue: 0, separa: Tsepara, tanque: Ttanque };

// «Por dentro, tu bíceps es un cable de más de cien mil hilos. Cuando levantas algo que te cuesta, esos hilos se tensan y dan una
// orden: ¡a construir!» (6,94-16,6)
// Salimos de lo oscuro hacia un cable coral gigante, vivo. En «cable» se abre como una flor; en «cien mil» se abre del todo y volamos
// hacia los hilos. Corte: él levanta la pesa con los dientes apretados. Corte: los hilos, flojos, en «tensan» se ponen rígidos de
// golpe y vibran; de ahí salta la orden, lima, de haz en haz, y en «¡a construir!» se enciende todo.
import * as k from "#kit";
import { v } from "#voz";
import { CABEZA } from "#piezas/cuerpo-medidas.js";
import { brazo } from "#piezas/extremidades.js";
import { haz } from "#piezas/fibras.js";
import { CARAS, mezCara, persona, POSES } from "#piezas/persona.js";
import { golpe, gymBorroso, lim, llega } from "../mundo.js";
import { camiseta } from "./01-hook.js";

const { mez, suave, tramo } = k, { exp, sin } = Math, A = v.frase(3), B = v.frase(4);
const Tcable = A.t("cable"), Tcien = A.t("cien"), Thilos = A.t("hilos"), Tlev = B.inicio - 0.02, Tesos = B.t("esos") - 0.02, Tten = B.t("tensan"), Torden = B.t("orden"), Tcons = B.t("construir");
export const desde = () => A.inicio - 0.02;
// los momentos (los usa sonidos.js)
export const abreUno = Tcable - 0.04, abreTodo = Tcien, vuela = Tcien + 0.3, levanta = Tlev, tensa = Tten, orden = Torden - 0.06, todos = Tcons - 0.02, cortes = [Tlev, Tesos];

const ABRE = k.claves([[abreUno - 0.1, 0], [abreUno, -0.0], [abreUno + 0.42, 0.52], [abreUno + 0.6, 0.47], [abreTodo, 0.5], [abreTodo + 0.56, 1]]), R = k.claves([[desde(), 9], [desde() + 0.5, 34], [abreUno - 0.16, 47], [abreUno + 0.02, 44], [abreUno + 0.5, 41], [vuela, 42], [Thilos + 0.5, 100], [Tlev, 112]]);
function cable(g, t) {
  const late = 1 + 0.018 * sin(t * 5.2) * (1 - tramo(t, abreUno - 0.3, abreUno)) - 0.05 * suave(tramo(t, abreUno - 0.18, abreUno - 0.02)) * (1 - tramo(t, abreUno, abreUno + 0.1)), vu = suave(tramo(t, vuela, Tlev));
  haz(g, { abre: lim(ABRE(t)), t, r: R(t) * late, x: 530 + 14 * sin(t * 0.8) + 40 * vu, y: 1010 + 10 * sin(t * 1.1) - 130 * vu, inclina: [mez(0.34, -0.06, suave(tramo(t, desde(), abreTodo + 0.6))) + 0.03 * sin(t), mez(-0.52, -0.3, suave(tramo(t, desde(), abreTodo + 0.6)))] });
  const os = 1 - suave(tramo(t, desde(), desde() + 0.34)); if (os > 0) { g.fillStyle = `rgba(60,8,14,${os})`; g.fillRect(0, 0, 1080, 1920); }
}
// él, apretando los dientes: la pesa sube despacio y le tiembla todo
function esfuerzo(g, t) {
  const u = tramo(t, Tlev, Tesos), s = suave(u), tb = sin(t * 61) * 0.7 + sin(t * 83) * 0.5, z = 1.02 + 0.13 * s, e = 0.62, x = 560 + tb * 1.6, y = 1176 - 22 * s + tb;
  gymBorroso(g, t, { x: -60 + 26 * s, y: 30, z: 1.05 + 0.08 * s, luz: 0.9 });
  g.save(); g.translate(540, 1110); g.scale(z * 0.93, z * 0.93); g.translate(-590, -1042);
  const E = 2.07, hx = x - 254, hy = y - 362 + 10 * s, c = mezCara({ ...CARAS.esfuerzo, mira: [0.7, 0.55] }, { ...CARAS.esfuerzo, ojos: [0.5, 0.5], mira: [0.5, 0.3], cejas: [-0.9, -0.9], frunce: [1, 1] }, suave(tramo(u, 0.3, 0.7)));
  g.save(); g.beginPath(); g.rect(-600, -400, 2200, y + 400 - 52); g.clip(); persona(g, { x: hx, y: hy - CABEZA.centro * E, e: E, t, cara: c, gota: u > 0.12 ? Math.min(0.98, (u - 0.12) * 1.1) : undefined, pose: { ...POSES.frente.dePie(), gira: [0.5 - 0.12 * s + tb * 0.01, 0.16], cabeza: 5 - 7 * s + tb * 0.5 } }); g.restore();
  brazo(g, { x, y, e, giro: 20 - 4 * s, codo: mez(74, 119, k.claves([[0, 0], [0.36, 0.5], [0.52, 0.47], [1, 1]])(u)) + tb * 0.9, biceps: 1.12 + 0.42 * s + 0.02 * tb, piel: 1, t, tiembla: { fase: t * 7, fuerza: 0.12 + 0.16 * s }, pecho: (g) => camiseta(g, x, y, e) });
  g.restore();
}
// los hilos: flojos, tensos, encendidos
const turno = (i) => orden + 0.08 + (i ? 0.1 + 0.085 * ((i * 3) % 6) : 0);           // a qué haz le llega la orden y cuándo (el 0 es el del centro)
function hilos(g, t) {
  const ten = llega(t, tensa - 0.05, 2.6, 6.5), vib = t > tensa ? exp(-(t - tensa) * 1.7) * (1 - 0.0) : 0, tod = suave(tramo(t, todos, todos + 0.14)), pum = golpe(t, todos, 3.4, 4);
  const ola = (i) => (t < orden ? 0 : lim(0.72 * suave(tramo(t, turno(i), turno(i) + 0.16)) * (0.82 + 0.18 * sin(t * 30 + i * 2)) * (1 - tod) + tod * (0.9 + 0.1 * exp(-(t - todos) * 3))));
  const flojo = 1 - lim(ten), x = 540 + 30 * sin(t * 2.1) * flojo + vib * 11 * sin(t * 148), y = 960 + 24 * sin(t * 1.7 + 1) * flojo + vib * 9 * sin(t * 131);
  haz(g, { abre: lim(mez(0.94 + 0.05 * sin(t * 3.1), 0.34, ten), 0, 1), t: t * mez(3.2, 1, lim(ten)), r: mez(40, 47, ten) * (1 + 0.07 * pum + 0.05 * suave(tramo(t, todos, B.fin + 0.2))), x, y, inclina: [mez(-0.1, 0.1, ten), mez(-0.3, -0.34, ten)], luz: ola });
  // la chispa: nace en el centro y corre
  if (t > orden && t < todos + 0.5) { const q = tramo(t, orden, orden + 0.1) * (1 - tramo(t, todos, todos + 0.4)), px = 420, py = 1090; k.brillo(g, px, py, 300 * q, "200,255,62", 0.9 * q); k.brillo(g, px, py, 90 * q, "255,255,225", q); }
  // la orden, al estallar: dos anillos que salen de los hilos
  for (const [d, w, al] of [[0, 20, 0.7], [0.12, 10, 0.5]]) { const q = tramo(t, todos + d, todos + d + 0.7); if (q > 0 && q < 1) { const r = 90 + 1180 * (1 - (1 - q) ** 2); g.save(); g.globalCompositeOperation = "screen"; for (const [m, a] of [[5, 0.12], [2.4, 0.2], [1, 1]]) { g.strokeStyle = `rgba(214,255,110,${al * a * (1 - q)})`; g.lineWidth = w * m * (1 - q * 0.6); g.beginPath(); g.arc(430, 1080, r, 0, 6.2832); g.stroke(); } g.restore(); } }
}
export function dibuja(g, t) {
  if (t < Tlev) cable(g, t); else if (t < Tesos) esfuerzo(g, t); else hilos(g, t);
  // arriba, sombra: ahí van los subtítulos
  if (t < Tlev || t >= Tesos) { const d = g.createLinearGradient(0, 0, 0, 720); d.addColorStop(0, "rgba(20,4,8,0.9)"); d.addColorStop(0.62, "rgba(20,4,8,0.72)"); d.addColorStop(1, "rgba(20,4,8,0)"); g.fillStyle = d; g.fillRect(0, 0, 1080, 720); }
}

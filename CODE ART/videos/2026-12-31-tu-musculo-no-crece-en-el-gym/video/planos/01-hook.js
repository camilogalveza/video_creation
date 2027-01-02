// «Tu músculo no crece en el gym. Ahí solo se infla, como un globo de agua. ¿Entonces cuándo crece?» (0-6,96)
// Fotograma 0: su brazo llena la pantalla a media flexión. Dos subidas y el bíceps se vuelve una bola absurda. En «infla» la piel se
// hace vidrio y por dentro chapotea el agua; en «globo» bota. En «¿Entonces…» se suelta un chorro, el bíceps se desinfla dando
// tumbos y él se asoma a mirarlo. Al final nos lanzamos al bíceps.
import * as k from "#kit";
import { v } from "#voz";
import { CABEZA } from "#piezas/cuerpo-medidas.js";
import { brazo } from "#piezas/extremidades.js";
import { CARAS, mezCara, persona, POSES, simbolo } from "#piezas/persona.js";
import { golpe, gymBorroso, lim, llega } from "../mundo.js";

const { mez, suave, tramo } = k, { exp, sin } = Math;
const Tcrece = v.t("crece"), Tinfla = v.t("infla"), Tglobo = v.t("globo"), Tent = v.t("entonces"), Tcuando = v.t("cuando"), FIN = v.frase(3).inicio - 0.02;
export const desde = 0;
// los momentos (los usa sonidos.js)
export const subidas = [0.42, Tcrece + 0.06], vidrio = Tinfla - 0.06, bota = Tglobo, suelta = Tent + 0.04, asoma = Tent + 0.1, normal = Tcuando + 0.02, lanza = FIN - 0.46;

const flexion = k.claves([[-0.1, 104], [0.13, 92], [subidas[0], 121], [subidas[0] + 0.28, 80], [subidas[1], 127], [subidas[1] + 0.5, 118], [Tinfla, 116], [Tent - 0.06, 112], [Tent + 0.5, 118], [FIN, 114]]);
const tam = (t) => 1.24 + 0.34 * llega(t, subidas[0] - 0.12, 3.2, 7) + 0.68 * llega(t, subidas[1] - 0.14, 3, 5.5) - 0.06 * suave(tramo(t, 1.8, 2.4));
// la camiseta de cerca: el volumen del pecho, tres pliegues que salen de la axila y el símbolo
export function camiseta(g, x, y, e) {
  const X = (a) => x + a * e, Y = (b) => y + b * e; let d = g.createLinearGradient(X(-760), 0, X(-60), 0); d.addColorStop(0, "rgba(40,70,0,0.34)"); d.addColorStop(0.3, "rgba(40,70,0,0)"); d.addColorStop(0.72, "rgba(40,70,0,0)"); d.addColorStop(1, "rgba(30,62,0,0.5)"); g.fillStyle = d; g.fillRect(X(-1400), Y(-700), 1500 * e, 2400 * e);
  d = g.createLinearGradient(0, Y(-200), 0, Y(1150)); d.addColorStop(0, "rgba(246,255,200,0.34)"); d.addColorStop(0.26, "rgba(246,255,200,0)"); d.addColorStop(0.5, "rgba(36,66,0,0.06)"); d.addColorStop(1, "rgba(22,48,0,0.62)"); g.fillStyle = d; g.fillRect(X(-1400), Y(-700), 1500 * e, 2400 * e);
  // los pliegues: anchos y blandos, una sombra con su luz al lado
  g.lineCap = "round"; for (const [a, b, c2, f, w] of [[-120, 214, -430, 322, 54], [-112, 300, -372, 512, 46], [-140, 420, -336, 752, 40]]) for (const [o, col] of [[10, "40,80,0"], [-18, "250,255,222"]]) for (const q of [1, 0.72, 0.46, 0.24]) { g.strokeStyle = `rgba(${col},0.085)`; g.lineWidth = w * q * e; g.beginPath(); g.moveTo(X(a), Y(b + o)); g.quadraticCurveTo(X((a + c2) / 2), Y((b + f) / 2 + 66 + o), X(mez(c2, a, (1 - q) * 0.25)), Y(mez(f, b, (1 - q) * 0.25) + o)); g.stroke(); }
  simbolo(g, X(-420), Y(330), 210 * e, "#12251A");
}
export function dibuja(g, t) {
  const piel = 1 - suave(tramo(t, vidrio, vidrio + 0.24)) * (1 - suave(tramo(t, normal - 0.16, normal + 0.14))), sale = suave(tramo(t, suelta, suelta + 0.07)) * (1 - suave(tramo(t, normal - 0.12, normal + 0.1)));
  const vacio = suave(tramo(t, suelta + 0.04, normal)), b = mez(tam(t), 1, vacio) + 0.16 * golpe(t, suelta + 0.3, 5, 3.4) * (t < normal + 0.5 ? 1 : 0);
  // los botes de la bola: con cada subida, en «globo» y mientras se vacía
  const fuerza = 0.75 * exp(-Math.max(0, t - subidas[1]) * 2.4) * (t > subidas[1] - 0.06 ? 1 : 0) + 0.35 * tramo(t, vidrio, vidrio + 0.2) * (1 - vacio) + 1.05 * exp(-Math.max(0, t - bota) * 2.3) * (t > bota - 0.04 ? suave(tramo(t, bota - 0.04, bota + 0.05)) : 0) + 0.9 * sale;
  const abre = suave(tramo(t, Tent - 0.14, Tent + 0.36)), sacude = golpe(t, subidas[0] - 0.02, 6, 7) * 10 + golpe(t, subidas[1] - 0.02, 6, 6) * 18 + golpe(t, bota, 5, 6) * 10;
  const e = mez(mez(1.13, 1.2, tramo(t, 0, Tent)), 0.6, abre), x = mez(34, 556, abre), y = mez(752, 1184, abre) + sacude * 0.5, z = exp(2.5 * suave(tramo(t, lanza, FIN)) ** 1.5) * (1 + 0.05 * suave(tramo(t, Tcuando, lanza)));
  gymBorroso(g, t, { x: -60 * abre + 20 * sin(t * 0.7), y: 30 * abre - sacude * 0.3, z: 1 + 0.05 * tramo(t, 0, Tent) + 0.3 * (z - 1) * 0.3 });
  const tira = 1 - 0.9 * tramo(t, subidas[1] - 0.1, subidas[1]), A = { x, y, e, giro: 20 + 3 * golpe(t, subidas[1], 4, 5) - 3 * (flexion(t) - 100) / 30, codo: flexion(t) + 1.3 * sin(t * 47) * lim(tramo(t, subidas[1] - 0.2, subidas[1]) - tramo(t, 2.0, 2.3)), biceps: b, piel, t, agua: { nivel: mez(0.66, 0.02, suave(tramo(t, suelta + 0.02, normal - 0.06))), ola: 0.5 + 0.9 * exp(-Math.max(0, t - bota) * 2) * (t > bota ? 1 : 0) + 0.5 * sale }, tiembla: { fase: t * 4.4, fuerza: lim(fuerza, 0, 1.25) }, chorro: sale, pecho: (g) => camiseta(g, x, y, e) };
  // el acercamiento va al bíceps: dónde está, antes de dibujarlo
  const bx = x + 158 * e, by = y + 292 * e; g.save(); g.translate(mez(bx, 540, 1 - 1 / z), mez(by, 980, 1 - 1 / z)); g.scale(z, z); g.translate(-bx, -by);
  // él, detrás del brazo: solo la cabeza y el cuello, que el hombro ya lo pone el brazo
  if (abre > 0) {
    const E = 2, hx = x - 246 - 470 * (1 - abre), hy = y - 350 + 330 * (1 - abre), mira = suave(tramo(t, Tcuando - 0.05, Tcuando + 0.12)), c = mezCara({ ...CARAS.sorpresa, mira: [0.75, 0.9] }, { ...CARAS.preocupado, mira: [0.1, 0], cejas: [1.1, -0.35], boca: 0.8 }, mira);
    g.save(); g.beginPath(); g.rect(-600, -400, 2200, y + 400 - 84 * e); g.clip(); persona(g, { x: hx, y: hy - CABEZA.centro * E, e: E, t, cara: c, pose: { ...POSES.frente.dePie(), gira: [mez(0.7, 0.12, mira), mez(0.45, 0.05, mira)], cabeza: mez(7, -6, mira) } }); g.restore();
  }
  brazo(g, A); g.restore();
  // arriba se hace de noche mientras entramos: ahí van los subtítulos
  const som = suave(tramo(z, 1.12, 1.9)); if (som > 0) { const d = g.createLinearGradient(0, 0, 0, 760); d.addColorStop(0, `rgba(26,5,9,${0.96 * som})`); d.addColorStop(0.62, `rgba(26,5,9,${0.88 * som})`); d.addColorStop(1, "rgba(26,5,9,0)"); g.fillStyle = d; g.fillRect(0, 0, 1080, 760); }
  const q = suave(tramo(t, FIN - 0.16, FIN)); if (q > 0) { g.fillStyle = `rgba(60,8,14,${q})`; g.fillRect(0, 0, 1080, 1920); }
}

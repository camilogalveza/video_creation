// «Envíaselo a ese amigo que se envuelve en plástico para sudar la grasa.» (40,4-44,4)
// El amigo trota muy serio por el parque, al atardecer, envuelto en plástico de cocina como un tamal. En «plástico» le corre el
// brillo de arriba abajo; en «sudar» le saltan gotas de agua por todas partes; en «grasa» se le escapa una nube de oro por la
// boca, con la burbuja de ojos: se miran… y ella se viene encima y lo llena todo: es el oro del primer fotograma.
import * as k from "#kit";
import { v } from "#voz";
import { parque } from "#piezas/parque.js";
import { sombraSuelo } from "#piezas/pintura.js";
import { CABEZA } from "#piezas/cuerpo-medidas.js";
import { CARAS, LOOKS, mezCara, persona, POSES } from "#piezas/persona.js";
import { aliento, gotaAgua, llenaDeOro } from "#piezas/celulas.js";
import { gas } from "../mundo.js";

const { mez, suave, tramo } = k, F = v.frase(10), T0 = F.inicio, TP = F.t("plástico"), TS = F.t("sudar"), TG = F.t("grasa"), FIN = v.duracion, TL = F.fin - 0.02;
export const desde = () => T0;
export const momentos = { brillo: TP, sudor: TS, escapa: TG + 0.02, llena: TL };
const P = 0.72, paso = (t) => (t - T0) / P + 0.12, HOJA = k.fijar(k.lienzo(1080, 1920));
export const PISADAS = []; for (let n = 1; n < 12; n++) { const t = T0 + (n / 2 - 0.12) * P; if (t < FIN - 0.5) PISADAS.push(t); }

// las gotas que le saltan: de la frente, los codos y las rodillas, en cada pisada
const GOTAS = (() => { const r = k.azar(5), L = []; for (let i = 0; i < 110; i++) { const s = r() < 0.5 ? -1 : 1; L.push({ t: TS - 0.22 + (i / 110) * 1.5, de: Math.floor(r() * 4), s, vx: s * (90 + r() * 420), vy: -160 - r() * 520, r: 9 + r() * 13 }); } return L; })();
export function dibuja(g, t) {
  const u = paso(t), cerca = suave(tramo(t, TS - 0.25, TG + 0.05)), llega = suave(tramo(t, T0 - 0.25, T0 + 0.85)), pisa = Math.max(0, Math.cos(u * 12.566)) ** 6;
  const e = mez(0.58, 0.76, llega) * Math.pow(1.72 / 0.76, cerca), yc = mez(mez(690, 668, llega), 905, cerca) + pisa * 6 * e, z = mez(1, 1.22, cerca);
  g.save(); g.translate(540, 1000); g.scale(z, z); g.translate(-540, -1000); parque(g, { t, avance: 500 + (t - T0) * 760, hora: "atardecer", vista: "frente" }); g.restore();
  // la cara: serio, muy serio… hasta que ve la nube
  const ve = suave(tramo(t, TG + 0.14, TG + 0.3)), bufa = Math.max(0, Math.sin((u * 2 + 0.1) * 6.283));
  let c = mezCara(CARAS.serio, { ...CARAS.serio, infla: 0.9, abre: 0.16, redonda: 0.9, boca: 0.7, sube: 0 }, 0.75 * bufa * (1 - ve)); const esc = suave(tramo(t, TG - 0.1, TG + 0.02)) * (1 - ve); c = mezCara(c, { ...CARAS.sopla, cejas: [-0.2, -0.2], frunce: [0.4, 0.4] }, esc);
  c = mezCara(c, { ...CARAS.sorpresa, mira: [0.95, -0.35], abre: 0.28, boca: 0.8 }, ve);
  const pose = { ...POSES.frente.trota(u, { alto: 1.05 }), gira: [0.55 * ve + 0.05 * Math.sin(u * 6.283), 0.03 - 0.12 * ve] }, y = yc - CABEZA.centro * e * LOOKS.amigo.talla + 0;
  const yPie = y; sombraSuelo(g, 540, yPie + 748 * e, 215 * e, 28 * e, 0.6);
  const op = { x: 540, y, e, look: LOOKS.amigo, pose, cara: c, t, vida: 1, envuelto: 1 };
  // el brillo que le corre por el plástico: la figura en una hoja aparte y una banda de luz encima
  const b = tramo(t, TP - 0.02, TP + 0.5); let r;
  if (b > 0 && b < 1) { const h = HOJA.getContext("2d"); h.setTransform(1, 0, 0, 1, 0, 0); h.clearRect(0, 0, 1080, 1920); r = persona(h, op); h.save(); h.globalCompositeOperation = "source-atop"; const yb = mez(r.cabeza.y + 90 * e, y + 260 * e, b); const a = 130 * e, dx = a * 0.315, dy = a * 0.949, d = h.createLinearGradient(540 - dx, yb - dy, 540 + dx, yb + dy); d.addColorStop(0, "rgba(255,255,255,0)"); d.addColorStop(0.42, "rgba(255,255,255,0.25)"); d.addColorStop(0.5, "rgba(255,255,255,0.95)"); d.addColorStop(0.6, "rgba(255,255,255,0.3)"); d.addColorStop(1, "rgba(255,255,255,0)"); h.fillStyle = d; h.beginPath(); h.rect(540 - 176 * e, yb - 250 * e, 352 * e, 500 * e); h.fill(); h.restore(); g.drawImage(HOJA, 0, 0); }
  else r = persona(g, op);
  // suda a chorros: agua clara
  for (const q of GOTAS) { const a = t - q.t; if (a < 0 || a > 0.9) continue; const i = q.s < 0 ? 0 : 1, o = [r.frente, r.codo[i], r.hombro[i], r.rodilla[i]][q.de], f = 0.55 + 0.5 * e; gotaAgua(g, { x: o.x + (q.s * 60 * e) + q.vx * a * f, y: o.y + (q.vy * a + 1500 * a * a) * f, r: q.r * f, punta: 0.8, t: t + q.t, al: Math.min(1, (0.9 - a) * 6) }); }
  // por la boca se le va la grasa: primero soplitos; en «grasa», la nube
  for (let n = 0; n < 5; n++) { const s = T0 + 0.1 + n * P * 0.86, a = (t - s) / 0.74; if (a <= 0 || a >= 1 || s > TG - 0.5) continue; const d = n % 2 ? -1 : 1; aliento(g, { x: r.boca.x + d * 8 * e, y: r.boca.y, dir: d > 0 ? -0.34 : Math.PI + 0.34, u: a, fuerza: 0.3, largo: 430, ancho: 1.15, t, claro: 0.3, semilla: 60 + n, sube: 1.6 }); }
  { const a = (t - TG - 0.02) / 1.25; if (a > 0 && a < 1) aliento(g, { x: r.boca.x + 14 * e, y: r.boca.y, dir: -0.12, u: a, fuerza: 0.8, largo: 1050, ancho: 1.35, sube: 1.3, t, claro: 0.25, semilla: 77 }); }
  // la burbuja: sale con la nube, lo mira a él, nos mira a nosotros y se viene encima. Detrás de ella el oro lo llena todo
  const sale = tramo(t, TG + 0.08, TG + 0.5), q = 1 - (1 - sale) ** 3, viene = tramo(t, TL - 0.02, FIN - 0.22) ** 1.7; if (sale > 0) { const bx = mez(mez(r.boca.x + 10 * e, r.boca.x + 196 * e, q), 540, suave(viene)), by = mez(mez(r.boca.y, r.boca.y - 74 * e, q) + 10 * Math.sin((t - TG) * 6.5) * q, 930, suave(viene)), R = mez(20, 104, q) * Math.exp(1.72 * viene), nos = suave(tramo(t, TG + 0.5, TG + 0.64));
    const ll = tramo(t, TL + 0.08, FIN - 0.14); if (ll > 0) llenaDeOro(g, { x: bx, y: by, u: Math.pow(ll, 0.8), t, semilla: 9 });
    gas(g, { x: bx, y: by, r: R, ang: -0.3, sx: 1 + 0.45 * (1 - sale), sy: 1 - 0.25 * (1 - sale), cara: { mira: [mez(-0.85, 0, nos), mez(0.1, 0, nos)], abre: 1.1 * (1 - suave(tramo(t, FIN - 0.36, FIN - 0.28))) }, t, halo: 1, al: 1 - suave(tramo(t, FIN - 0.24, FIN - 0.07)) }); }
}

// «¿Por qué en Bogotá ya no hace tanto frío como antes? Es como si la ciudad entera se hubiera deslizado...»
// Un solo sitio y una sola cámara: entra entre la niebla, se aleja y baja con la ciudad.
import * as k from "#kit";
import { v } from "#voz";
import { sombraSubtitulos } from "#piezas/subtitulos.js";
import { PEND, MEDIA, ladera, ciudad, repisa, montana, huella, cerros, nube, cieloBogota } from "../mundo.js";

export const desde = 0;
const { suave: su, tramo: tr, mez: mz } = k;
const f1 = v.frase(1), f2 = v.frase(2);
const Tya = f1.t("ya"), Tantes = f1.fin;
export const suelta = f2.t("deslizado"), clava = f2.t("abajo") + 0.12;
const BAJA = 760;
// arranca pesada, corre y se clava
const avance = (t) => { const u = tr(t, suelta, clava); return u < 1 ? Math.pow(u, 2.1) * (1.0) : 1; };

const cx = k.claves([[0, -30], [Tantes, 10], [f2.t("entera") + 0.5, 130], [suelta + 0.5, 190], [clava, 800], [clava + 0.5, 800]]);
const cy = k.claves([[0, -300], [Tantes, -285], [f2.t("entera") + 0.5, 40], [suelta + 0.5, 90], [clava, 330], [clava + 0.5, 330]]);
const cz = k.claves([[0, 1.75], [Tya, 1.15], [Tantes, 1.02], [f2.t("entera") + 0.5, 0.63], [suelta + 0.5, 0.63], [clava, 0.76], [clava + 0.5, 0.78]]);

const r = k.azar(3);
const jirones = Array.from({ length: 34 }, (_, i) => ({ a: r() * 6.28, d: 0.25 + r() * 0.9, z: r(), i, s: 0.7 + r() * 0.8 }));
const rocas = Array.from({ length: 26 }, (_, i) => ({ t0: suelta + 0.25 + r() * (clava - suelta - 0.2), x: r(), vx: 180 + r() * 420, vy: -160 - r() * 380, s: 9 + r() * 24, i, w: (r() - 0.5) * 12 }));
const polvo = Array.from({ length: 70 }, (_, i) => ({ t0: suelta + 0.1 + (i / 70) * (clava - suelta), x: r(), dx: (r() - 0.5) * 120, s: 130 + r() * 190, i }));
const golpe = Array.from({ length: 26 }, (_, i) => ({ x: r(), dx: (r() - 0.2) * 420, dy: -40 - r() * 220, s: 170 + r() * 240, i }));

export function dibuja(g, t) {
  const X = cx(t), Y = cy(t), Z = cz(t), av = avance(t), dx = BAJA * av, dy = dx * PEND;
  const claro = su(tr(t, Tya - 0.1, Tantes)), calor = su(tr(t, suelta, clava));
  cieloBogota(g, 0.12 + 0.55 * claro + 0.33 * calor);
  const mundo = (p, f) => { g.save(); g.translate(540, 1080); g.scale(mz(1, Z, p), mz(1, Z, p)); g.translate(-X * p, -Y * p); f(); g.restore(); };
  // el sol, que gana
  k.brillo(g, 890, 700, 1300, "255,190,90", 0.38 * claro + 0.3 * calor);
  // nubes lejanas, que pasan
  for (let i = 0; i < 6; i++) nube(g, i, ((i * 310 + t * 26) % 1700) - 250, 620 + (i % 3) * 90, 620, 0.55);
  mundo(0.8, () => cerros(g));
  mundo(1, () => {
    montana(g); huella(g, dx);
    // el polvo que deja detrás, sobre la huella
    g.save(); g.translate(dx, dy);
    repisa(g); ciudad(g, 0.55 * claro + 0.45 * calor);
    g.restore();
    for (const p of polvo) {
      const u = t - p.t0; if (u < 0 || u > 1.3) continue;
      const d = BAJA * avance(p.t0), x = d - MEDIA + p.x * 2 * MEDIA, y = ladera(x) - 10;
      g.save(); nube(g, p.i, x + p.dx * u, y - 70 * u, p.s * (1 + 1.5 * u), 0.85 * Math.min(1, u * 8) * Math.pow(1 - u / 1.3, 1.4)); g.restore();
    }
    for (const q of rocas) {
      const u = t - q.t0; if (u < 0) continue;
      const d = BAJA * avance(q.t0), x0 = d - MEDIA * 0.2 + q.x * MEDIA * 1.15, y0 = ladera(x0) - 10;
      const x = x0 + q.vx * u, y = Math.min(y0 + q.vy * u + 1100 * u * u, ladera(x) + 30 + q.x * 160 + 900 * u * u * 0.2);
      const al = 1 - tr(u, 0.7, 1); if (al <= 0) continue;
      g.save(); g.globalAlpha = al; k.roca(g, x, y, q.s, q.w * u, q.i + 1, -0.7, -0.7); g.restore();
    }
    // al clavarse, una oleada de polvo por todo el borde de abajo
    const ug = t - clava + 0.04;
    if (ug > 0) for (const q of golpe) {
      const x = BAJA - MEDIA + q.x * 2 * MEDIA + q.dx * k.entra(tr(ug, 0, 0.8)), y = ladera(BAJA - MEDIA + q.x * 2 * MEDIA) + q.dy * k.entra(tr(ug, 0, 0.8));
      nube(g, q.i, x, y, q.s * (0.6 + 1.3 * k.entra(tr(ug, 0, 0.8))), 0.95 * Math.min(1, ug * 14) * Math.pow(1 - tr(ug, 0, 0.95), 1.2));
    }
  });
  // la niebla helada: jirones que pasan junto a la cámara y se abren en «ya no»
  const nie = 1 - su(tr(t, Tya - 0.25, Tantes - 0.1));
  if (nie > 0) {
    g.fillStyle = `rgba(196,214,236,${0.12 * nie})`; g.fillRect(0, 0, 1080, 1920);
    for (const j of jirones) {
      const z = (j.z + t * 0.55) % 1, e = 0.35 + 2.4 * z * z, al = Math.sin(Math.PI * z);
      nube(g, j.i, 540 + Math.cos(j.a) * j.d * 700 * e, 1120 + Math.sin(j.a) * j.d * 800 * e, 760 * j.s * e, 0.72 * al * nie * mz(0.55, 1, tr(j.d, 0.3, 0.8)));
    }
  }
  // un velo azul frío detrás del subtítulo mientras hay niebla
  const ve = g.createLinearGradient(0, 0, 0, 720);
  ve.addColorStop(0, `rgba(28,52,92,${0.35 + 0.3 * nie})`); ve.addColorStop(0.6, `rgba(28,52,92,${0.12 + 0.46 * nie})`); ve.addColorStop(1, "rgba(28,52,92,0)");
  g.fillStyle = ve; g.fillRect(0, 0, 1080, 720);
  // la altura, que corre con la ciudad
  const sale = su(tr(t, suelta - 0.45, suelta - 0.1));
  if (sale > 0) k.pastilla(g, 540 + (dx + 120 - X) * Z, 1080 + (dy + 215 - Y) * Z, k.fmt(Math.round((2600 - 200 * av) / 5) * 5), "m", k.mezRgb("190,225,255", "255,196,90", av), sale, 104);
  sombraSubtitulos(g, t);
}

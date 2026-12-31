// La pintura de Código Fit (pieza): los colores de la página y cómo se da volumen, para que todo lo que se dibuje parezca
// de la misma mano (mira marca/codigo-fit/estilo.md). La luz viene siempre de arriba a la izquierda; por la derecha, un
// borde fino de contraluz recorta la figura.
//   import { PAL, volumen, tubo, fondoDentro, sombraSuelo, suaviza } from "#piezas/pintura.js";
//   fondoDentro(g, t, { color: "sangre", foco: [540, 980] });            // el fondo de una escena dentro del cuerpo ("dentro", el de siempre)
//   volumen(g, (g) => { g.beginPath(); …; g.closePath(); }, "musculo", { caja: [x0, y0, x1, y1] });   // una forma cerrada
//   volumen(g, new Path2D("M…Z"), "higado", { caja, hondo: 26 });        // también vale un Path2D (una lámina en SVG)
//   tubo(g, [[x, y], …], [r0, r1, …], "piel");                           // un miembro, un nervio, un vaso: grueso variable
//   sombraSuelo(g, x, y, 260, 30);                                       // la sombra donde algo apoya
import { Path2D } from "@napi-rs/canvas";
import * as k from "#kit";

// Los colores significan siempre lo mismo. Cada uno: luz, medio, sombra y su "r,g,b" para los brillos.
export const PAL = {
  lima: ["#EDFFB0", "#C8FF3E", "#4F7A0E"], grasa: ["#FFE38A", "#FFB81F", "#9A4E04"], musculo: ["#FF9A86", "#E2403C", "#6E0F1B"],
  sangre: ["#FF6A74", "#C81E33", "#5A0713"], oxigeno: ["#D6F7FF", "#5FD6FF", "#1677B8"], agua: ["#CFE9FF", "#4A9BFF", "#1B4FA8"],
  proteina: ["#C9FFF3", "#25DDC2", "#0B6F66"], azucar: ["#FFFFFF", "#FFD3E4", "#C96A94"], acido: ["#E3CCFF", "#A565FF", "#4B1E94"],
  dolor: ["#FFC1A3", "#FF4A24", "#8A1605"], hueso: ["#FFF6E3", "#E8D5AE", "#8E7348"], cerebro: ["#FFD0F0", "#D667C9", "#5B1F6B"],
  higado: ["#E58A5C", "#A8452C", "#4A1410"], estomago: ["#FFC2B0", "#EE8A7E", "#8A3038"], pancreas: ["#FFE9B8", "#F0B45C", "#8A5216"],
  intestino: ["#FFC9B8", "#EB8F86", "#8E3A48"], pulmon: ["#FFC4CC", "#EE7F93", "#84304E"], piel: ["#F7C79F", "#D9945F", "#8C4A2B"],
  metal: ["#F4F8FB", "#A9B6C2", "#3A4652"], goma: ["#56645E", "#27322D", "#0B110E"], tinta: ["#2E4A3D", "#14241C", "#07110D"],
  crema: ["#FFFFFF", "#FFF6E3", "#C7B592"], blanco: ["#FFFFFF", "#EEF2F0", "#9FAFB0"],
  dentro: ["#8FE8BC", "#1E7552", "#0E3A2B"], noche: ["#9FC4FF", "#2C4FA3", "#0F1E4D"],     // solo para fondos
};
const aRgb = (h) => `${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)}`;
export const paleta = (p) => (typeof p === "string" ? PAL[p] : p);
export const rgb = (p, i = 1) => aRgb(paleta(p)[i]);          // rgb("lima") → "200,255,62"; i: 0 luz, 1 medio, 2 sombra

const llena = (g, f) => { if (typeof f === "function") { f(g); g.fill(); } else g.fill(f); };
const recorta = (g, f) => { if (typeof f === "function") { f(g); g.clip(); } else g.clip(f); };
// lo de fuera de la forma: no se ve (está recortado), pero su sombra cae dentro, difuminada, por el lado contrario
const fuera = (g, f, [x0, y0, x1, y1], m) => { const r = [x0 - m, y0 - m, x1 - x0 + 2 * m, y1 - y0 + 2 * m]; if (typeof f === "function") { f(g); g.rect(...r); g.fill("evenodd"); } else { const q = new Path2D(f); q.rect(...r); g.fill(q, "evenodd"); } };
// Una sombra (o una luz) por dentro del borde, suave. dx, dy: hacia dónde cae; difu: cuánto se difumina.
function porDentro(g, forma, caja, color, dx, dy, difu) { g.save(); g.shadowColor = color; g.shadowBlur = difu; g.shadowOffsetX = dx; g.shadowOffsetY = dy; g.fillStyle = "#000"; fuera(g, forma, caja, difu * 2 + 40); g.restore(); }

// Una forma cerrada con volumen. op: caja [x0, y0, x1, y1] (obligatoria: lo que ocupa), hondo (px: lo que entra la sombra
// en la forma; por defecto, según el tamaño), contraluz ("r,g,b" o false), alContra, brillo (0 a 1: el reflejo de arriba a
// la izquierda), dentro (g => …: detalles recortados a la forma, entre la base y la sombra), plano (true: base de un solo
// color, para formas muy largas). Las sombras se calculan en píxeles de la pantalla: escala con g.scale lo que quieras.
export function volumen(g, forma, pal, op = {}) {
  const [L, M, S] = paleta(pal), c = op.caja, [x0, y0, x1, y1] = c, w = x1 - x0, h = y1 - y0, tam = Math.min(w, h);
  const e = Math.hypot(g.getTransform().a, g.getTransform().b) || 1;                    // las sombras no se escalan solas
  const H = (op.hondo ?? tam * 0.3) * e, contra = op.contraluz ?? "210,255,120", s = rgb([L, M, S], 2), l = rgb([L, M, S], 0);
  g.save();
  if (op.plano) g.fillStyle = M; else { const b = g.createRadialGradient(x0 + w * 0.3, y0 + h * 0.2, tam * 0.05, x0 + w * 0.42, y0 + h * 0.4, Math.max(w, h) * 0.8); b.addColorStop(0, k.mezColor(M, L, 0.7)); b.addColorStop(0.38, M); b.addColorStop(1, k.mezColor(M, S, 0.75)); g.fillStyle = b; }
  llena(g, forma); recorta(g, forma);
  if (op.dentro) { g.save(); op.dentro(g); g.restore(); }
  porDentro(g, forma, c, `rgba(${s},0.95)`, -H * 0.45, -H * 0.6, H);                     // la sombra propia, abajo a la derecha
  g.globalCompositeOperation = "screen";
  porDentro(g, forma, c, `rgba(${l},0.6)`, H * 0.16, H * 0.22, H * 0.4);                 // la luz que le da arriba a la izquierda
  if (contra) porDentro(g, forma, c, `rgba(${contra},${op.alContra ?? 0.8})`, -Math.max(2, H * 0.07), 0, Math.max(3, H * 0.13)); // el filo de contraluz
  if (op.brillo !== 0) { const r = tam * 0.36, x = x0 + w * 0.3, y = y0 + h * 0.22, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(255,255,255,${0.45 * (op.brillo ?? 1)})`); q.addColorStop(0.5, `rgba(255,255,255,${0.14 * (op.brillo ?? 1)})`); q.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
  g.restore();
}

// Una curva suave por unos puntos: n puntos entre medias, con su dirección. Devuelve [{ x, y, nx, ny, u }].
export function suaviza(pts, n = 28) {
  const P = pts.length, out = [], q = (i) => pts[Math.max(0, Math.min(P - 1, i))];
  for (let i = 0; i <= n; i++) {
    const s = (i / n) * (P - 1), j = Math.min(P - 2, Math.floor(s)), u = s - j, a = q(j - 1), b = q(j), c = q(j + 1), d = q(j + 2), u2 = u * u, u3 = u2 * u;
    const f = (m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * u + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * u2 + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * u3);
    const df = (m) => 0.5 * (c[m] - a[m] + 2 * (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * u + 3 * (3 * b[m] - a[m] - 3 * c[m] + d[m]) * u2);
    const dx = df(0), dy = df(1), l = Math.hypot(dx, dy) || 1;
    out.push({ x: f(0), y: f(1), nx: -dy / l, ny: dx / l, u: i / n });
  }
  return out;
}
const valor = (r, u) => { if (typeof r === "number") return r; if (typeof r === "function") return r(u); const s = u * (r.length - 1), j = Math.min(r.length - 2, Math.floor(s)), v = s - j, e = v * v * (3 - 2 * v); return r.length === 1 ? r[0] : r[j] + (r[j + 1] - r[j]) * e; };

// Un tubo de grueso variable por unos puntos (un brazo, un nervio, un vaso). radios: un número, una lista (a lo largo) o
// f(u). op: puntas ("redondas" o "planas"), n (puntos), y lo de volumen (hondo, contraluz, alContra, dentro).
// Devuelve los puntos de la curva (para poner cosas encima). contornoTubo da solo la forma, para recortar o borrar.
export function contornoTubo(C, R, puntas = "redondas") {
  const p = new Path2D(), n = C.length - 1;
  C.forEach((c, i) => p.lineTo(c.x + c.nx * R[i], c.y + c.ny * R[i]));
  if (puntas !== "planas") p.arc(C[n].x, C[n].y, R[n], Math.atan2(C[n].ny, C[n].nx), Math.atan2(-C[n].ny, -C[n].nx), true);
  for (let i = n; i >= 0; i--) p.lineTo(C[i].x - C[i].nx * R[i], C[i].y - C[i].ny * R[i]);
  if (puntas !== "planas") p.arc(C[0].x, C[0].y, R[0], Math.atan2(-C[0].ny, -C[0].nx), Math.atan2(C[0].ny, C[0].nx), true);
  p.closePath(); return p;
}
export function tubo(g, pts, radios, pal, op = {}) {
  const C = suaviza(pts, op.n ?? 28), R = C.map((c) => Math.max(0.1, valor(radios, c.u))), m = Math.max(...R);
  const xs = C.map((c) => c.x), ys = C.map((c) => c.y), caja = [Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m];
  const forma = contornoTubo(C, R, op.puntas), l = rgb(pal, 0), e = Math.hypot(g.getTransform().a, g.getTransform().b) || 1;
  volumen(g, forma, pal, { caja, plano: true, hondo: m * 1.1, brillo: 0, ...op });
  // el lomo iluminado: una franja suave corrida hacia la luz (se dibuja lejos y solo se ve su sombra difuminada)
  if (op.lomo !== 0) { g.save(); g.clip(forma); g.globalCompositeOperation = "screen"; g.shadowColor = `rgba(${l},${0.6 * (op.lomo ?? 1)})`; g.shadowBlur = m * 0.7 * e; g.shadowOffsetX = 4000; g.fillStyle = "#fff"; g.fill(contornoTubo(C.map((c, i) => ({ ...c, x: c.x - R[i] * 0.26 - 4000 / e, y: c.y - R[i] * 0.34 })), R.map((r) => r * 0.3))); g.restore(); }
  return C;
}

// El fondo de una escena dentro del cuerpo: oscuro y hondo, del color de lo que toca, con un foco de luz, tejido de lejos
// que se mueve despacio, motas a varias distancias y los bordes oscuros. color: un nombre de PAL. foco: de dónde sale la luz.
const MOTAS = (() => { const r = k.azar(77); return Array.from({ length: 46 }, () => ({ x: r(), y: r(), z: 0.25 + r() * r() * 1.5, f: r() * 6.28, v: 0.5 + r() })); })();
export function fondoDentro(g, t, { color = "dentro", foco = [540, 960], fuerza = 1, motas = 1, tejido = 1 } = {}) {
  const [, M, S] = paleta(color), osc = k.mezColor(S, "#040807", 0.6), [fx, fy] = foco;
  g.save(); g.fillStyle = osc; g.fillRect(-60, -60, 1200, 2040);
  const r = g.createRadialGradient(fx, fy, 0, fx, fy, 1250), s = rgb(color, 2), m = rgb([M, M, M]);
  r.addColorStop(0, `rgba(${k.mezRgb(s, m, 0.45)},${0.95 * fuerza})`); r.addColorStop(0.32, `rgba(${s},${0.85 * fuerza})`); r.addColorStop(0.72, `rgba(${s},${0.28 * fuerza})`); r.addColorStop(1, `rgba(${s},0)`);
  g.fillStyle = r; g.fillRect(-60, -60, 1200, 2040);
  if (tejido) { g.globalCompositeOperation = "overlay"; g.globalAlpha *= 0.5 * tejido; k.girado(g, k.manchas, 540 + 40 * Math.sin(t * 0.21), 960 + 50 * Math.cos(t * 0.17), 2700, 0.12 * Math.sin(t * 0.1)); g.globalAlpha *= 0.7; k.girado(g, k.causticas, 540 - 60 * Math.sin(t * 0.16), 960, 3000, 0.4 + t * 0.012); }
  g.restore();
  if (motas) { const c = k.mezRgb(rgb(color, 0), "255,255,255", 0.25); for (const q of MOTAS) { const x = ((q.x * 1300 + Math.sin(t * 0.5 * q.v + q.f) * 40 * q.z) % 1300) - 110, y = ((((q.y * 2200 - t * 26 * q.v * q.z) % 2200) + 2200) % 2200) - 140; k.brillo(g, x, y, 16 + 90 * q.z, c, (0.34 / (0.7 + q.z)) * motas * (0.7 + 0.3 * Math.sin(t * 1.3 * q.v + q.f))); } }
  g.save(); const v = g.createRadialGradient(540, 960, 620, 540, 960, 1240); v.addColorStop(0, "rgba(2,5,4,0)"); v.addColorStop(1, "rgba(2,5,4,0.72)"); g.fillStyle = v; g.fillRect(-60, -60, 1200, 2040); g.restore();
}

// La sombra donde algo apoya: oscura en el centro y difuminada.
export function sombraSuelo(g, x, y, rx, ry, al = 0.55) {
  g.save(); g.translate(x, y); g.scale(1, ry / rx); const s = g.createRadialGradient(0, 0, rx * 0.15, 0, 0, rx); s.addColorStop(0, `rgba(2,6,5,${al})`); s.addColorStop(0.55, `rgba(2,6,5,${al * 0.55})`); s.addColorStop(1, "rgba(2,6,5,0)"); g.fillStyle = s; g.beginPath(); g.arc(0, 0, rx, 0, 6.28); g.fill(); g.restore();
}

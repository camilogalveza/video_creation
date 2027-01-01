// El personaje de Código Fit y sus amigos (pieza). EN OBRAS.
import { DOMMatrix, Path2D, PathOp } from "@napi-rs/canvas";
import * as k from "#kit";
import { PAL } from "#piezas/pintura.js";
import { BRAZO, CABEZA, PIERNA, TORSO } from "#piezas/cuerpo-medidas.js";

const { mez } = k, RAD = Math.PI / 180, suma = (a, b) => [a[0] + b[0], a[1] + b[1]];
let SIL = false; // true mientras se dibuja la silueta: cada forma se rellena con el color que haya y no hay detalles

// ---------------------------------------------------------------- pincel
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const tono = (a, b, u) => { const x = hex(a), y = hex(b); return "#" + x.map((v, i) => Math.max(0, Math.min(255, Math.round(v + (y[i] - v) * u))).toString(16).padStart(2, "0")).join(""); }; // se puede anidar
const A = (h, al) => { const c = hex(h); return `rgba(${c[0]},${c[1]},${c[2]},${Math.max(0, Math.min(1, al)).toFixed(4)})`; };

// Un camino suave por unos puntos [x, y] (o [x, y, r]: r de 0, curva, a 1, esquina).
function camino(pts, cerrado = true, p = new Path2D(), T = 0.36) {
  const n = pts.length, q = (i) => pts[cerrado ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  const asa = (a, b, c, s) => { // el asa de b hacia c (s = 1) o hacia a (s = −1)
    const o = s > 0 ? c : a, l = Math.hypot(o[0] - b[0], o[1] - b[1]) * T, tx = c[0] - a[0], ty = c[1] - a[1], tl = Math.hypot(tx, ty) || 1, r = b[2] || 0;
    return [b[0] + mez((s * tx * l) / tl, (o[0] - b[0]) * T, r), b[1] + mez((s * ty * l) / tl, (o[1] - b[1]) * T, r)];
  };
  p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < (cerrado ? n : n - 1); i++) { const b = q(i), c = q(i + 1), h1 = asa(q(i - 1), b, c, 1), h2 = asa(b, c, q(i + 2), -1); p.bezierCurveTo(h1[0], h1[1], h2[0], h2[1], c[0], c[1]); }
  if (cerrado) p.closePath();
  return p;
}
const espejo = (pts) => pts.concat(pts.slice(1, -1).reverse().map(([x, y, r]) => [-x, y, r])); // de media figura (de arriba a abajo, por la derecha) a la entera

// Un toque de aerógrafo: una mancha suave.
function toque(g, x, y, rx, ry, c, al = 1, ang = 0) {
  if (al <= 0.004 || rx <= 0 || ry <= 0) return;
  g.save(); g.translate(x, y); if (ang) g.rotate(ang); g.scale(rx, ry);
  const r = g.createRadialGradient(0, 0, 0, 0, 0, 1);
  r.addColorStop(0, A(c, al)); r.addColorStop(0.3, A(c, al * 0.78)); r.addColorStop(0.55, A(c, al * 0.4)); r.addColorStop(0.8, A(c, al * 0.1)); r.addColorStop(1, A(c, 0));
  g.fillStyle = r; g.beginPath(); g.arc(0, 0, 1, 0, 6.2832); g.fill(); g.restore();
}
// Un vector de la pantalla, en las unidades de aquí (la luz no gira con lo que se dibuja).
const haciaAqui = (g) => { const T = g.getTransform(), d = T.a * T.d - T.b * T.c || 1, e = Math.sqrt(Math.abs(d)); const f = (x, y) => [((T.d * x - T.c * y) / d) * e, ((T.a * y - T.b * x) / d) * e]; f.e = e; return f; };
// La sombra (o la luz) por dentro del borde, hecha con trazos: W, lo que entra; (dx, dy), hacia dónde se corre.
function filo(g, forma, c, al, W, dx, dy, comp = "source-over") {
  const v = haciaAqui(g), [ox, oy] = v(dx * W, dy * W), n = Math.max(4, Math.min(30, Math.round((W * v.e) / 1.8))), a = 1 - Math.pow(1 - Math.min(0.97, al), 1 / n);
  g.save(); g.clip(forma); g.globalCompositeOperation = comp; g.translate(ox, oy); g.lineJoin = "round"; g.strokeStyle = A(c, a);
  for (let i = 1; i <= n; i++) { g.lineWidth = 2 * W * Math.pow(i / n, 1.35); g.stroke(forma); }
  g.restore();
}
// El contraluz: un filo fino por la derecha de la pantalla, con su resplandor. f: grosor; zona: dónde se deja ver.
function contraluz(g, forma, al = 0.75, f = 1.3, zona) {
  g.save(); if (zona) g.clip(zona);
  filo(g, forma, "#D2FF78", al * 0.3, f * 3.6, -1, 0.02, "screen"); filo(g, forma, "#E4FFA8", al, f, -1, 0.02, "screen"); g.restore();
}
// Una forma cerrada con volumen: la misma luz que `volumen` de pintura.js, mucho más barata en grande.
function pinta(g, forma, [L, M, S], op = {}) {
  if (SIL) { g.fill(forma); return; }
  const [x0, y0, x1, y1] = op.caja ?? forma.getBounds(), w = x1 - x0, h = y1 - y0, tam = Math.min(w, h), v = haciaAqui(g), H = op.hondo ?? tam * 0.3;
  const [lx, ly] = v(-0.2 * w, -0.3 * h), cx = (x0 + x1) / 2 + lx, cy = (y0 + y1) / 2 + ly;
  if (op.plano) g.fillStyle = tono(M, L, op.luz ?? 0.22);
  else { const b = g.createRadialGradient(cx, cy, tam * 0.05, cx, cy, Math.max(w, h) * (op.radio ?? 0.85)); b.addColorStop(0, tono(M, L, op.luz ?? 0.7)); b.addColorStop(0.42, M); b.addColorStop(1, tono(M, S, op.oscuro ?? 0.6)); g.fillStyle = b; }
  g.fill(forma);
  if (op.dentro) { g.save(); g.clip(forma); op.dentro(g); g.restore(); }
  if (op.sombra !== 0) filo(g, forma, S, op.sombra ?? 0.6, H, -0.6, -0.75);
  if (op.claro !== 0) filo(g, forma, L, op.claro ?? 0.35, H * 0.3, 0.6, 0.75, "screen");
  if (op.contra !== 0) contraluz(g, forma, op.contra ?? 0.7, op.filo ?? Math.max(1, tam * 0.012));
}
// Un trazo que se afina en las puntas, por unos puntos: ancho, un número o una función de u (0 a 1). Con color, lo pinta.
const redondea = (u) => Math.sqrt(Math.max(0, u * (2 - u)));   // de 0 a 1 como un cuarto de círculo
const lomo = (ini, fin, p = 1) => (u) => (u < ini ? redondea(u / ini) : Math.pow(Math.max(0, 1 - Math.max(0, u - fin) / (1 - fin)), p)); // sube redondo, se mantiene y se afila
function pincelada(g, pts, ancho, c, n = 24) {
  const P = pts.length, q = (i) => pts[Math.max(0, Math.min(P - 1, i))], C = [], U = [], izq = [], der = [];
  for (let i = 0; i <= n; i++) {
    const v = (1 - Math.cos((Math.PI * i) / n)) / 2, s = v * (P - 1), j = Math.min(P - 2, Math.floor(s)), u = s - j, a = q(j - 1), b = q(j), d = q(j + 1), e = q(j + 2);
    const f = (m) => 0.5 * (2 * b[m] + (d[m] - a[m]) * u + (2 * a[m] - 5 * b[m] + 4 * d[m] - e[m]) * u * u + (3 * b[m] - a[m] - 3 * d[m] + e[m]) * u * u * u);
    C.push([f(0), f(1)]); U.push(v);
  }
  for (let i = 0; i <= n; i++) { const a = C[Math.max(0, i - 1)], b = C[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = (typeof ancho === "function" ? ancho(U[i]) : ancho * Math.sin(Math.PI * U[i])) / 2, nx = (-(b[1] - a[1]) / l) * w, ny = ((b[0] - a[0]) / l) * w; izq.push([C[i][0] + nx, C[i][1] + ny]); der.push([C[i][0] - nx, C[i][1] - ny]); }
  const p = new Path2D(); izq.concat(der.reverse()).forEach((a, i) => (i ? p.lineTo(a[0], a[1]) : p.moveTo(a[0], a[1]))); p.closePath();
  if (c) { g.fillStyle = c; g.fill(p); }
  return p;
}

// ---------------------------------------------------------------- caras
// Todo son números, para poder mezclar. [izq, der] son los lados de la pantalla.
//   ojos: apertura (0 cerrado, 1 normal, 1.3 como platos) · bajo: el párpado de abajo sube (sonrisa, esfuerzo) · mira: [dx, dy] de −1 a 1
//   cejas: suben (+) o bajan (−) · frunce: enfado o esfuerzo (+), pena (−) · arco: más curvas
//   boca: ancho · sube: comisuras (1 sonrisa, −1 pena) · abre · redonda: de sonrisa a «o» · sesgo: sonrisa de lado · juntos: dientes
//   apretados · lengua (1 dentro, 2 fuera) · ondula: boca de mareo · infla: cachetes · rubor · espiral: ojos de mareo · gira: la cabeza
//   [a los lados, abajo] (0 de frente, ±1.3 tres cuartos)
const NEUTRA = { ojos: [1, 1], bajo: [0.12, 0.12], mira: [0, 0], pupila: 1, cejas: [0, 0], frunce: [0, 0], arco: [0, 0], boca: 1, sube: 0.25, abre: 0, redonda: 0, sesgo: 0, juntos: 0, lengua: 1, ondula: 0, infla: 0, rubor: 0.4, espiral: 0, gira: [0, 0] };
const cara = (o) => ({ ...NEUTRA, ...o });
export const CARAS = {
  neutral: cara({}),
  feliz: cara({ sube: 0.8, bajo: [0.3, 0.3], boca: 1.15, cejas: [0.35, 0.15], sesgo: 0.2 }),
  sonrisaGrande: cara({ sube: 1, abre: 0.75, bajo: [0.5, 0.5], boca: 1.3, cejas: [0.5, 0.5], rubor: 0.55 }),
  sorpresa: cara({ ojos: [1.32, 1.32], bajo: [0, 0], pupila: 0.72, cejas: [1.5, 1.5], arco: [0.9, 0.9], boca: 0.95, sube: -0.1, abre: 0.72, redonda: 0.85 }),
  preocupado: cara({ ojos: [1.05, 1.05], bajo: [0.1, 0.1], cejas: [0.55, 0.55], frunce: [-1.25, -1.25], arco: [-0.3, -0.3], boca: 0.86, sube: -0.62, mira: [0.15, 0.3], rubor: 0.25 }),
  sopla: cara({ ojos: [0.82, 0.82], bajo: [0.5, 0.5], cejas: [0.75, 0.75], frunce: [-0.25, -0.25], boca: 0.66, sube: 0, abre: 0.3, redonda: 1, infla: 1, rubor: 0.85 }),
  jadea: cara({ ojos: [0.72, 0.72], bajo: [0.25, 0.25], cejas: [0.35, 0.35], frunce: [-0.95, -0.95], boca: 1.12, sube: 0.1, abre: 0.78, redonda: 0.3, lengua: 2, rubor: 0.95 }),
  mareado: cara({ ojos: [1.15, 1.02], bajo: [0, 0.1], cejas: [0.9, 0.2], frunce: [-0.9, -0.5], boca: 1.05, sube: -0.15, ondula: 1, rubor: 0.55, espiral: 1 }),
  alivio: cara({ ojos: [0, 0], bajo: [0.05, 0.05], cejas: [0.75, 0.75], frunce: [-0.45, -0.45], boca: 1.05, sube: 0.75, rubor: 0.55 }),
  esfuerzo: cara({ ojos: [0.55, 0.42], bajo: [0.85, 0.9], cejas: [-0.55, -0.75], frunce: [1.25, 1.25], boca: 1.2, sube: -0.12, abre: 0.5, juntos: 1, rubor: 0.95 }),
  picaro: cara({ ojos: [0.78, 0.9], bajo: [0.5, 0.35], cejas: [-0.25, 1.15], frunce: [0.35, -0.1], arco: [0, 0.7], boca: 1.1, sube: 0.5, sesgo: -0.95, mira: [0.55, 0], rubor: 0.45 }),
};
const mezTodo = (a, b, u) => (typeof a === "number" ? mez(a, b ?? a, u) : Array.isArray(a) ? a.map((v, i) => mezTodo(v, b?.[i] ?? v, u)) : a && typeof a === "object" ? Object.fromEntries(Object.keys({ ...a, ...b }).map((q) => [q, a[q] === undefined ? b[q] : b?.[q] === undefined ? a[q] : mezTodo(a[q], b[q], u)])) : u < 0.5 ? a : b);
export const mezCara = (a, b, u) => mezTodo(a, b, u);

// ---------------------------------------------------------------- looks
export const LOOKS = {
  codigo: { piel: PAL.piel, pelo: ["#8A5A3C", "#2E1B14", "#120907"], corte: "codigo", iris: ["#D08A44", "#7A431F", "#2B130B"], labios: "#C4614F", camiseta: PAL.lima, franja: PAL.lima, talla: 1 },
  amigo: { piel: ["#D39A6C", "#A0613A", "#522814"], pelo: ["#6A4A3A", "#1E1310", "#0B0605"], corte: "rizos", iris: ["#A8682F", "#55301A", "#1E0D07"], labios: "#9C4A3C", rubor: "#D9482F", barba: 1, ceja: 13.5, nariz: 1.14, pestana: 4, camiseta: ["#DDF4FF", "#6FC6F2", "#1D6596"], franja: ["#FFFFFF", "#DDF4FF", "#6FA9C4"], talla: 1.07 },
};

// ---------------------------------------------------------------- la cabeza de frente
// Coordenadas de la cabeza: el origen es su centro; mide 240 de alto (−120 la coronilla, 120 el mentón).
// giro: la cara es casi un huevo; un punto (x, y) con dz de relieve se mueve en 3D al girar (gx a los lados, gy abajo).
const giro = ([gx, gy]) => {
  const a = gx * 0.42, b = gy * 0.32, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
  const en = (x, y, z) => { const x1 = x * ca + z * sa, z1 = z * ca - x * sa; return [x1, y * cb + z1 * sb]; };   // con su profundidad z
  return Object.assign((x, y, dz = 0) => en(x, y, 92 * Math.sqrt(Math.max(0, 1 - (x / 106) ** 2 - (y / 160) ** 2)) + dz), { en });
};

function ojo(g, P, s, f, look) { // s: −1 el de la izquierda de la pantalla, 1 el de la derecha
  const i = s < 0 ? 0 : 1, a = f.ojos[i], b = f.bajo[i], [mx, my] = f.mira, lej = Math.max(0, s * f.gira[0]), X = 41 - 5 * lej, Y = -5, an = 1 - 0.17 * lej;
  const q = (x, y, dz = 0) => P(s * (X + x * an), Y + y, dz - 11); // x: hacia fuera de la cara; el ojo va hundido
  const us = [0, 0.22, 0.52, 0.8, 1], xs = [-21, -11.5, 2, 14, 21.5];
  const abajo = [4.5, 13, 16.5, 11, -1.5], alzado = [4.5, 0.5, -3, -2.5, -0.5], arriba = [4.5, -12.5, -19.5, -14.5, -1.5];
  const B = abajo.map((v, j) => mez(v, alzado[j], b)), T = arriba.map((v, j) => mez(B[j], v, a));
  const top = xs.map((x, j) => q(x, T[j])), bot = xs.map((x, j) => q(x, B[j]));
  const blanco = camino([[...top[0], 0.7], top[1], top[2], top[3], [...top[4], 0.7], bot[3], bot[2], bot[1]]);
  // el párpado: del pliegue al borde del ojo
  const pl = [2, -17.5, -25.5, -20, -3.5].map((v, j) => v - 1.5 * Math.max(0, a - 1) * 4 + (1 - a) * [0, 2, 4, 3, 0][j]);
  const parp = camino([[...q(-22, 3), 0.7], q(-13, pl[1]), q(2, pl[2]), q(16, pl[3]), [...q(24, -3), 0.7], top[3], top[2], top[1]]);
  const [Lp, Mp, Sp] = look.piel;
  const yp = q(0, pl[2])[1], yq = q(0, mez(B[2], T[2], a))[1], gp = g.createLinearGradient(0, yp, 0, Math.max(yp + 3, yq)); gp.addColorStop(0, A(tono(Mp, Lp, 0.2), a > 0.3 ? 1 : 0.15)); gp.addColorStop(0.45, tono(Mp, Lp, 0.5)); gp.addColorStop(1, tono(Mp, Sp, 0.16)); g.fillStyle = gp; g.fill(parp);
  if (a > 0.05) {
    g.save(); g.clip(blanco);
    const [cx, cy] = q(0, -2), gb = g.createLinearGradient(0, cy - 20, 0, cy + 18); gb.addColorStop(0, "#C9C2C4"); gb.addColorStop(0.4, "#F4F1EE"); gb.addColorStop(1, "#FFFFFF"); g.fillStyle = gb; g.fill(blanco);
    toque(g, ...q(-22, 5), 11, 9, "#E58C7C", 0.55); toque(g, ...q(23, 0), 10, 12, "#B98A80", 0.45);
    // el iris (o la espiral del mareo)
    const esp = f.espiral, gA = g.globalAlpha; g.globalAlpha = gA * (1 - esp);
    const [ix, iy] = q(mx * s * 8 - 0.5 - 1.5 * lej, -1.5 + my * 7, 3), r = 14.2, ap = (1 - 0.14 * Math.abs(mx)) * (1 - 0.2 * lej), [I0, I1, I2] = look.iris;
    g.save(); g.translate(ix, iy); g.scale(ap, 1);
    const gi = g.createRadialGradient(0, 4, 1, 0, 0, r); gi.addColorStop(0, I0); gi.addColorStop(0.45, tono(I0, I1, 0.6)); gi.addColorStop(0.8, I1); gi.addColorStop(1, I2);
    g.fillStyle = gi; g.beginPath(); g.arc(0, 0, r, 0, 6.2832); g.fill();
    g.strokeStyle = A(I0, 0.35); g.lineWidth = 0.7; g.beginPath(); for (let j = 0; j < 26; j++) { const an = (j / 26) * 6.2832, r0 = 8 + (j % 3), r1 = 12.6; g.moveTo(Math.cos(an) * r0, Math.sin(an) * r0); g.lineTo(Math.cos(an) * r1, Math.sin(an) * r1); } g.stroke();
    toque(g, 1, 8, 9, 5, "#FFC27A", 0.55);
    g.fillStyle = "#140A08"; g.beginPath(); g.arc(0, 0, 7 * f.pupila, 0, 6.2832); g.fill();
    g.restore();
    g.globalAlpha = gA;
    // la sombra del párpado sobre el ojo
    g.save(); g.translate(0, 0); const gs = g.createLinearGradient(0, top[2][1] - 1, 0, top[2][1] + 14); gs.addColorStop(0, "rgba(40,16,14,0.62)"); gs.addColorStop(0.5, "rgba(60,24,20,0.22)"); gs.addColorStop(1, "rgba(60,24,20,0)"); g.fillStyle = gs; g.fill(blanco); g.restore();
    // los brillos: siempre arriba a la izquierda
    g.globalAlpha = gA * (1 - esp); g.fillStyle = "rgba(255,255,255,0.97)"; g.beginPath(); g.ellipse(ix - 5, iy - 5.5, 4.4, 5, 0.3, 0, 6.2832); g.fill();
    g.fillStyle = "rgba(255,255,255,0.7)"; g.beginPath(); g.arc(ix + 5.5, iy + 6, 2, 0, 6.2832); g.fill();
    if (esp > 0.01) { g.globalAlpha = gA * esp; g.translate(ix, iy); g.scale(ap, 1); g.rotate(-s * (f.t ?? 0) * 5); g.strokeStyle = look.iris[2]; g.lineWidth = 3; g.lineCap = "round"; g.beginPath(); for (let j = 0; j <= 60; j++) { const an = j * 0.262, r0 = 0.4 + j * 0.27; g.lineTo(Math.cos(an) * r0, Math.sin(an) * r0); } g.stroke(); }
    g.restore();
  }
  // las pestañas: la línea de arriba, gruesa hacia fuera; la de abajo, apenas
  const pe = tono(look.pelo[1], "#1A0C08", 0.4);
  pincelada(g, [q(-20.5, T[0] - 0.5), top[1], top[2], top[3], q(24, mez(B[4], T[4], a) - 1.6)], (u) => (look.pestana ?? 4.3) * lomo(0.5, 0.74, 0.8)(u), pe, 30);
  pincelada(g, [bot[1], bot[2], bot[3], bot[4]], (u) => 2 * lomo(0.6, 0.8)(u), A("#6E3222", 0.6));
  // el pliegue del párpado
  pincelada(g, [q(-15, pl[1] + 1), q(2, pl[2]), q(17, pl[3]), q(26, -7)], 2.3, A(Sp, 0.3 + 0.32 * Math.min(1, a)));
}

function ceja(g, P, s, f, look) {
  const i = s < 0 ? 0 : 1, y0 = -40 - 9 * f.cejas[i], fr = f.frunce[i], ar = f.arco[i], lej = Math.max(0, s * f.gira[0]), q = (x, y) => P(s * (41 - 6 * lej + x * (1 - 0.19 * lej)), y0 + y, 5 - 9 * lej), [L, C, S] = look.pelo, W = look.ceja ?? 11.5;
  const Y = [4 + 7 * fr, -2.5 + 3.5 * fr - 2 * ar, -6 - fr - 5 * ar, -2 - 2.5 * fr - 2 * ar, 6 - 3 * fr], M = [-27, -10, 8, 23, 33].map((x, j) => [x, Y[j]]).map(([x, y]) => q(x - Math.max(0, fr) * 2.5, y));
  const p = pincelada(g, M, (u) => W * lomo(0.16, 0.24, 0.62)(u), null, 30);
  g.fillStyle = tono(C, S, 0.1); g.fill(p);
  // los pelos: nacen abajo y se peinan hacia fuera
  g.save(); g.lineCap = "round"; const r = k.azar(s > 0 ? 21 : 12);
  for (let j = 0; j < 26; j++) { const u = j / 26, x = mez(-26, 19, u), m = Y, v = Math.min(3.999, ((x + 27) / 60) * 4), n = Math.floor(v), y = mez(m[n], m[n + 1], v - n), h = W * 0.5 * (1 - 0.6 * u), a = q(x - Math.max(0, fr) * 2.5, y + h * (0.9 - r() * 1.1)), b = q(x - Math.max(0, fr) * 2.5 + 4 + 5 * u + 2 * r(), y - h * (1.05 - 1.5 * u) + r() * 1.5); g.strokeStyle = r() < 0.38 ? A(L, 0.55) : A(tono(C, S, 0.35), 0.9); g.lineWidth = 0.9 + r() * 0.5; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo((a[0] + b[0]) / 2 - s, (a[1] + b[1]) / 2 - 1.4, ...b); g.stroke(); }
  g.restore();
}

function boca(g, P, f, look) {
  const w = 27 * f.boca * (1 - 0.5 * f.redonda), s = f.sube, h = f.abre * 36, r = f.redonda, Y = 75, q = (x, y, dz = 4) => P(x, Y + y, dz), [Lp, Mp, Sp] = look.piel;
  const yL = -s * 9 + 5 * f.sesgo, yR = -s * 9 - 5 * f.sesgo, yt = s * 5 - h * 0.2, yb = yt + h;
  const L = q(-w, yL), R = q(w, yR);
  if (h < 1.2) {
    const my = (x) => (x < 0 ? mez(yt, yL, Math.pow(-x, 1.7)) : mez(yt, yR, Math.pow(x, 1.7))) + 4 * f.ondula * Math.sin(x * 6.5), eje = (f.ondula > 0.01 ? Array.from({ length: 17 }, (_, j) => j / 8 - 1) : [-1, -0.55, 0, 0.55, 1]).map((x) => q(x * w, my(x))), vol = look.labio ?? 1;
    // los labios: el de arriba en sombra, con su arco; el de abajo con su luz
    const lab = camino([[...q(-w * 0.9, my(-0.9)), 0.8], q(-w * 0.36, my(-0.36) - 5.4 * vol), q(0, yt - 4.2 * vol), q(w * 0.36, my(0.36) - 5.4 * vol), [...q(w * 0.9, my(0.9)), 0.8], q(w * 0.42, my(0.42) + 7 * vol), q(0, yt + 9 * vol), q(-w * 0.42, my(-0.42) + 7 * vol)]);
    toque(g, ...q(1, yt + 17), w * 0.6, 6, Sp, 0.5);
    const [, a0] = q(0, yt - 7), [, a1] = q(0, yt + 10), gl = g.createLinearGradient(0, a0, 0, a1); gl.addColorStop(0, A(look.labios, 0.3)); gl.addColorStop(0.42, A(tono(look.labios, Sp, 0.35), 0.75)); gl.addColorStop(0.5, A(look.labios, 0.7)); gl.addColorStop(1, A(look.labios, 0.28)); g.fillStyle = gl; g.fill(lab);
    toque(g, ...q(-4, yt + 5), w * 0.36, 2.8, "#FFE3D2", 0.6);
    pincelada(g, eje, (u) => 1.2 + 2.2 * Math.sin(Math.PI * u), "#74281F");
    for (const [sg, y] of [[-1, yL], [1, yR]]) { toque(g, ...q(sg * (w + 4), y + 1), 7, 7, Sp, 0.55); pincelada(g, [q(sg * (w - 1.5), y + 1.2), q(sg * (w + 2), y - 0.6), q(sg * (w + 3.6), y - 3.4)], (u) => 2.4 * lomo(0.3, 0.4)(u), "#74281F"); }
    if (s > 0.3) for (const sg of [-1, 1]) pincelada(g, [q(sg * (w + 5), yt - 27), q(sg * (w + 11), yt - 17), q(sg * (w + 11), yt - 6)], 1.8 * s, A(Sp, 0.42 * s));
    return;
  }
  // abierta: de la sonrisa (r = 0) a una «o» (r = 1)
  const cy = yt + h / 2, sonr = [[-w, yL], [-w * 0.58, mez(yL, yt, 0.8)], [0, yt], [w * 0.58, mez(yR, yt, 0.8)], [w, yR], [w * 0.68, mez(yR, yb, 0.74)], [0, yb], [-w * 0.68, mez(yL, yb, 0.74)]];
  const pts = sonr.map(([x, y], i) => { const an = (Math.PI * (4 + i)) / 4; return [mez(x, Math.cos(an) * w, r), mez(y, cy + Math.sin(an) * h * 0.5, r)]; }), esq = 0.75 * (1 - r), vol = (look.labio ?? 1) * (1 + r * Math.max(0.1, 1 - 1.5 * f.abre));
  const hueco = camino(pts.map(([x, y], i) => [...q(x, y), i % 4 ? 0 : esq])), b = hueco.getBounds();
  const gordo = [[-1.2, 0], [-1.5, -5], [0, -4], [1.5, -5], [1.2, 0], [2.4, 4.4], [0, 6.8], [-2.4, 4.4]], lab = camino(pts.map(([x, y], i) => { const an = (Math.PI * (4 + i)) / 4; return [...q(x + vol * mez(gordo[i][0], Math.cos(an) * 4.4, r), y + vol * mez(gordo[i][1], Math.sin(an) * (i > 4 ? 5.6 : 4.2), r), 5 + 9 * r), i % 4 ? 0 : esq]; }));
  toque(g, ...q(0, yb + 12 + 3 * r), w * 0.6 + 7 * r, 6, Sp, 0.45);
  if (r > 0.5) { toque(g, ...q(-3, cy - 13, 10), 17, 9, Lp, 0.5 * r); toque(g, ...q(6, cy + 13, 8), 19, 9, Sp, 0.35 * r); } // el hocico que sobresale al soplar
  const [, l0] = q(0, yt - 5), [, l1] = q(0, yb + 7), gl = g.createLinearGradient(0, l0, 0, l1); gl.addColorStop(0, tono(look.labios, Mp, 0.45)); gl.addColorStop(0.3, tono(look.labios, Sp, 0.25)); gl.addColorStop(0.8, look.labios); gl.addColorStop(1, tono(look.labios, Mp, 0.5)); g.fillStyle = gl; g.fill(lab);
  const gr = g.createLinearGradient(0, b[1], 0, b[3]); gr.addColorStop(0, "#3A0D12"); gr.addColorStop(1, "#7A1F26"); g.fillStyle = gr; g.fill(hueco);
  toque(g, ...q(-w * 0.16, yb + 3.2 * vol, 6), w * 0.42, 2.2 * vol, "#FFE6D8", 0.75);
  if (r > 0.6) for (const x of [-0.75, -0.3, 0.3, 0.75]) { pincelada(g, [q(x * w * 1.15, yt - 2), q(x * w * 1.6, yt - 7)], 1.3, A(Sp, 0.5 * r * Math.max(0, 1 - 1.6 * f.abre))); pincelada(g, [q(x * w * 1.1, yb + 2), q(x * w * 1.5, yb + 8)], 1.3, A(Sp, 0.45 * r * Math.max(0, 1 - 1.6 * f.abre))); }
  g.save(); g.clip(hueco);
  const fuera = Math.max(0, f.lengua - 1), [tx, ty] = q(0, yb + h * 0.06); g.fillStyle = "#E36B66"; g.beginPath(); g.ellipse(tx, ty, w * 0.62, h * 0.42, 0, 0, 6.2832); g.fill(); toque(g, tx - 3, ty - h * 0.2, w * 0.4, h * 0.16, "#FFC1B4", 0.7);
  const dh = mez(Math.min(12.5, 4 + h * 0.3), h + 9, f.juntos), D = camino([[...q(-w * 0.98, yL - 3), 0.6], q(0, yt - 6), [...q(w * 0.98, yR - 3), 0.6], q(w * 0.6, mez(yR, yt, 0.8) + dh * 0.86), q(0, yt + dh), q(-w * 0.6, mez(yL, yt, 0.8) + dh * 0.86)]), ad = Math.max(0, 1 - 1.7 * Math.max(0, r - 0.25)), gA = g.globalAlpha;
  g.globalAlpha = gA * ad; g.fillStyle = "#FFFDF7"; g.fill(D); if (f.juntos > 0.4) g.fill(hueco);
  g.save(); g.clip(f.juntos > 0.4 ? hueco : D); g.strokeStyle = "rgba(130,95,90,0.4)"; g.lineWidth = 0.9; for (const x of [-0.66, -0.42, -0.2, 0, 0.2, 0.42, 0.66]) { const a = q(x * w, yt - 8), c = q(x * w * 0.97, yt + dh + 3); g.beginPath(); g.moveTo(...a); g.lineTo(...c); g.stroke(); }
  if (f.juntos > 0.05) pincelada(g, [q(-w * 1.1, mez(yL, cy, 0.3)), q(-w * 0.5, cy), q(0, cy + 0.8), q(w * 0.5, cy), q(w * 1.1, mez(yR, cy, 0.3))], 2.6, A("#6A2A26", 0.75 * f.juntos)); g.restore();
  g.globalAlpha = gA; const L2 = q(-w, yL), R2 = q(w, yR); toque(g, ...L2, 13, 16, "#3A0D12", 0.75 * (1 - r)); toque(g, ...R2, 13, 16, "#3A0D12", 0.75 * (1 - r)); toque(g, ...q(0, yt - 3), w, 5, "#3A0D12", 0.4);
  g.restore();
  if (fuera > 0.02) { const l = 17 * fuera + 4, T = camino([[...q(-w * 0.44, yb - 7, 6), 0.5], q(-w * 0.52, yb + 1, 8), q(-w * 0.44, yb + l * 0.75, 9), q(0, yb + l, 10), q(w * 0.44, yb + l * 0.75, 9), q(w * 0.52, yb + 1, 8), [...q(w * 0.44, yb - 7, 6), 0.5]]); toque(g, ...q(2, yb + l + 1), w * 0.5, 5, Sp, 0.5); pinta(g, T, ["#FFC2B6", "#EC7A74", "#A63A44"], { hondo: 5, contra: 0, caja: T.getBounds() }); pincelada(g, [q(0, yb - 4, 8), q(0, yb + l * 0.66, 10)], 1.8, "rgba(140,40,50,0.5)"); }
  if (r < 0.5) for (const [sg, y] of [[-1, yL], [1, yR]]) pincelada(g, [q(sg * (w + 1), y - 5), q(sg * (w + 4.5), y - 1), q(sg * (w + 3), y + 4)], 2, A("#7A2C22", 0.7 * (1 - 2 * r)));
}

function nariz(g, P, look) {
  const [L, M, S] = look.piel, q = (x, y, dz) => P(x, y, dz), n = look.nariz ?? 1;
  toque(g, ...q(8, 4, 12), 8, 27, S, 0.34); toque(g, ...q(-3, 0, 14), 5, 27, L, 0.8);
  toque(g, ...q(4, 47, 8), 21 * n, 7, S, 0.65);
  const p = camino([q(-7, 12, 16), q(-11 * n, 25, 14), q(-17 * n, 34, 9), q(-13.5 * n, 41.5, 10), q(-6, 42, 16), q(0, 45.5, 20), q(6, 42, 16), q(13.5 * n, 41.5, 10), q(17 * n, 34, 9), q(11 * n, 25, 14), q(7, 12, 16), q(0, 6, 18)]);
  const [, y0] = q(0, 8, 16), [, y1] = q(0, 45, 16), gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, A(M, 0)); gr.addColorStop(0.5, A(tono(M, L, 0.4), 0.75)); gr.addColorStop(1, tono(M, L, 0.12)); g.fillStyle = gr; g.fill(p);
  g.save(); g.clip(p); toque(g, ...q(16, 32, 10), 14, 22, S, 0.6); toque(g, ...q(1, 48, 16), 21, 9, tono(S, "#7A2A1A", 0.4), 0.75); toque(g, ...q(-1, 31, 20), 14, 12, "#F0583E", 0.26); g.restore();
  toque(g, ...q(-4, 26.5, 22), 7.5, 6, "#FFF6EA", 0.9);
  for (const s of [-1, 1]) {
    pincelada(g, [q(s * 13 * n, 27, 11), q(s * 18.4 * n, 33.5, 8), q(s * 15.5 * n, 41, 9)], 2.2, A(S, s < 0 ? 0.45 : 0.6));
    pincelada(g, [q(s * 4, 42.6, 16), q(s * 7.6 * n, 40.8, 14), q(s * 12 * n, 42.4, 11)], (u) => 3.1 * Math.sin(Math.PI * u), A("#5E2413", 0.72)); // la nariz se mira de frente: el agujero es solo una sombra
  }
}

function oreja(g, s, G, look, al = 1) { // la de cerca se ve más ancha y más adentro; la de lejos se esconde
  const cerca = s !== G.lado, w = cerca ? 1 + 0.42 * G.m : 1 - 0.85 * G.m; if (w < 0.12 || al <= 0) return;
  const [L, M, S] = look.piel;
  g.save(); g.globalAlpha *= al; g.translate(s * (86 - (cerca ? 18 : 2) * G.m), 4); g.scale(s * w, 1);
  const p = camino([[-4, -26], [8, -30], [19, -24], [22, -9], [18, 8], [12, 22], [4, 29], [-4, 24]]);
  pinta(g, p, [tono(L, "#FFB199", 0.3), tono(M, "#E07A55", 0.25), S], { hondo: 9, contra: s > 0 ? 0.8 : 0, claro: 0.5 });
  if (!SIL) {
    pincelada(g, [[0, -20], [9, -23], [15.5, -15], [14.5, -2], [10, 9]], (u) => 3.4 * Math.sin(Math.PI * (0.1 + 0.8 * u)), A(S, 0.6));
    g.fillStyle = A(S, 0.75); g.fill(camino([[0, -8], [6, -11], [9.5, -4], [7, 5], [1, 8]]));
    pincelada(g, [[11, -14], [4, -12], [1, -4]], 2.4, A(L, 0.7)); toque(g, 6, 20, 6, 7, L, 0.45);
  }
  g.restore();
}

// Un mechón: por unos puntos, de la raíz a la punta; ancho, el máximo. masa: lo que ya hay pintado de pelo (su sombra solo
// cae ahí). Devuelve la masa con él dentro.
function mechon(g, pts, ancho, [L, M, S], { luz = 1, sombra = 0.6, cae = [2.6, 3], rayas = 2, raiz = 0.12, masa } = {}) {
  const w = (u) => ancho * (u < 0.34 ? mez(raiz, 1, Math.sin((u / 0.34) * 1.5708)) : Math.pow(Math.max(0, 1 - (u - 0.34) / 0.66), 0.7)), forma = pincelada(g, pts, w);
  if (SIL) { g.fill(forma); return masa; }
  if (sombra && masa) { g.save(); g.clip(masa); g.translate(cae[0], cae[1]); g.fillStyle = A(S, sombra); g.fill(forma); g.restore(); }
  const a = pts[0], b = pts[pts.length - 1], gr = g.createLinearGradient(a[0], a[1], b[0], b[1]);
  gr.addColorStop(0, tono(M, S, 0.7)); gr.addColorStop(0.3, M); gr.addColorStop(0.52, tono(M, L, 0.45 * luz)); gr.addColorStop(0.74, M); gr.addColorStop(1, tono(M, S, 0.6));
  g.fillStyle = gr; g.fill(forma);
  g.save(); g.clip(forma);
  const corre = (j, d) => { const p = pts[Math.max(0, j - 1)], q = pts[Math.min(pts.length - 1, j + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, kk = 1 - 0.8 * (j / (pts.length - 1)); return [pts[j][0] - ((q[1] - p[1]) / l) * d * kk, pts[j][1] + ((q[0] - p[0]) / l) * d * kk]; };
  for (let i = 0; i < rayas; i++) { // las hebras: unas oscuras y unas claras, donde el pelo se dobla
    const o = (i + 0.5) / rayas - 0.5;
    pincelada(g, pts.map((_, j) => corre(j, (o + 0.3 / rayas) * ancho * 0.95)), 1.4, A(S, 0.55), 16);
    pincelada(g, pts.map((_, j) => corre(j, (o - 0.12) * ancho * 0.9)), (u) => ancho * 0.15 * Math.exp(-Math.pow((u - 0.5 - o * 0.1) / 0.19, 2)), A(L, Math.min(1, (0.62 - o * 0.5) * luz)), 18);
    pincelada(g, pts.map((_, j) => corre(j, (o + 0.1) * ancho * 0.9)), (u) => ancho * 0.05 * Math.exp(-Math.pow((u - 0.44) / 0.2, 2)), A(L, Math.min(1, 0.5 * luz)), 18);
  }
  g.restore();
  return masa ? new Path2D(masa).op(forma, PathOp.Union) : forma;
}
// La nuca: lo que asoma por detrás de la oreja de cerca al girar la cabeza. Pelo corto que se borra hacia el cuello.
function nuca(g, G, look, x = 0) {
  if (G.m < 0.03) return;
  const s = -G.lado, e = 15 * G.m + x, [L, M, S] = look.pelo, p = camino([[40, -116], [84 + e * 0.6, -100], [93 + e, -64], [94 + e, -28], [88 + e * 0.8, 2], [76 + e * 0.45, 26], [58 + e * 0.2, 42], [36, 44], [30, -60]].map(([x, y]) => [s * x, y]));
  if (SIL) { g.fill(p); return; }
  g.fillStyle = look.piel[2]; g.fill(p);
  const gr = g.createLinearGradient(0, -80, 0, 44); gr.addColorStop(0, tono(M, S, 0.4)); gr.addColorStop(0.6, tono(M, S, 0.3)); gr.addColorStop(1, A(M, 0.25)); g.fillStyle = gr; g.fill(p);
  g.save(); g.clip(p); const r = k.azar(61); g.lineCap = "round"; for (let i = 0; i < 70; i++) { const y = mez(-100, 34, r()), x = s * (62 + r() * (34 + e)), l = 5 + r() * 5; g.strokeStyle = r() < 0.4 ? A(L, 0.35) : A(S, 0.5); g.lineWidth = 0.8 + r() * 0.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s * 1.6, y + l); g.stroke(); } g.restore();
  if (s > 0) contraluz(g, p, 0.6, 1.2);
}
// El pelo corto de los lados: del nacimiento de la sien a la patilla, que se borra.
function lados(g, G, look, fuera = 0) {
  const [L, M, S] = look.pelo, { P, m } = G;
  for (const s of [-1, 1]) {
    const cerca = s !== G.lado, ext = (cerca ? 9 : -7) * m + fuera, xo = 86 - (cerca ? 18 : 2) * m, q = (x, y, z, r) => { const a = P.en(s * x, y, z); return [s * Math.min(s * a[0], 94 + ext), a[1], r || 0]; };
    if (!cerca && m > 0.75) continue;
    const p = camino([q(56, -96, 40, 0.5), q(70, -76, 42), q(76, -58, 40), q(78, -40, 38), q(79, -20, 36), q(81.5, 0, 29), [s * (xo - 1 - 4 * m), 13, 0.5], [s * (xo + 1.5 - 3 * m), -2], [s * (xo + 4.5), -20], [s * (95.5 + ext), -36], [s * (96 + ext), -60], [s * (91 + ext), -88], [s * 76, -110, 0.4]]);
    if (SIL) { g.fill(p); continue; }
    const gr = g.createLinearGradient(0, -84, 0, 13); gr.addColorStop(0, tono(M, S, 0.35)); gr.addColorStop(0.42, tono(M, S, 0.1)); gr.addColorStop(0.74, A(M, look.barba ? 0.86 : 0.72)); gr.addColorStop(1, A(M, look.barba ? 0.6 : 0)); g.fillStyle = gr; g.fill(p);
    g.save(); g.clip(p); const r = k.azar(s > 0 ? 8 : 3), x0 = Math.abs(P.en(s * 76, -30, 38)[0]); g.lineCap = "round";
    for (let i = 0; i < 90; i++) { const y = mez(-96, 4, r()), x = s * mez(x0 - 2, 96 + ext, r()), l = 5 + r() * 5, al = 1 - 0.8 * k.tramo(y, -30, 6); g.strokeStyle = r() < 0.4 ? A(L, 0.4 * al) : A(S, 0.5 * al); g.lineWidth = 0.7 + r() * 0.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s * (0.4 + r() * 1.4), y + l); g.stroke(); }
    g.restore();
    if (s > 0) contraluz(g, p, 0.55, 1.1, camino([[86, -110, 1], [130, -110, 1], [130, -26, 1], [86, -26, 1]]));
  }
}
// El borde de la cabeza al girar: por el lado de cerca asoma la parte de atrás.
const bordeDe = (G) => (x, y) => { const s = Math.sign(x), c = s === -G.lado; return [x + s * Math.min(1, Math.abs(x) / 60) * (c ? 10 : -3) * G.m, y]; };

const PELOS = {
  // corto a los lados y largo arriba, peinado hacia arriba y a la derecha
  codigo: {
    detras: nuca, lados,
    arriba(g, G, look) {
      const [L, M, S] = look.pelo, { P, m: mm } = G, q = (x, y, z) => P.en(x, y, z), o = bordeDe(G), sc = -G.lado;
      let masa = camino([q(-80, -72, 40), o(-92, -92), o(-85, -121), o(-56, -142), o(-12, -150), o(36, -148), o(72, -134), o(93, -108), o(93, -84), q(78, -76, 42), q(60, -88, 60), q(30, -97, 70), q(0, -99, 72), q(-32, -96, 70), q(-58, -87, 60)]);
      if (!SIL) { // el cuero cabelludo: una sombra de pelo que se borra en la frente
        g.save(); const nac = camino([q(-84, -56, 34), q(-70, -74, 52), q(-40, -87, 66), q(0, -91, 72), q(34, -88, 68), q(66, -77, 54), q(84, -58, 34), q(90, -110, 0), q(0, -140, 0), q(-90, -110, 0)]); g.clip(G.cara); for (const [w, a] of [[7, 0.22], [4, 0.35], [1.5, 0.5]]) { g.strokeStyle = g.fillStyle = A(tono(M, S, 0.3), a); g.lineWidth = w; g.stroke(nac); g.fill(nac); } g.restore();
        g.fillStyle = tono(M, S, 0.5);
      }
      g.fill(masa);
      const pon = (a, w, op) => { masa = mechon(g, a, w, look.pelo, { ...op, masa }); }, m = (a, w, op) => pon(a.map((c, j) => q(c[0], c[1], c[2] ?? [70, 58, 30, 8][j])), w, op), atras = (a, w, op) => pon(a.map(([x, y]) => o(x, y)), w, op);
      // atrás: la coronilla, con algún remolino suelto
      atras([[-34, -138], [-34, -154], [-19, -165]], 11, { luz: 0.7, rayas: 1 }); atras([[2, -146], [10, -160], [28, -165]], 10, { luz: 0.6, rayas: 1 });
      atras([[-64, -92], [-74, -120], [-48, -145], [-12, -156]], 30, { luz: 0.8, raiz: 0.6 }); atras([[-30, -104], [-26, -138], [8, -156], [46, -160]], 32, { luz: 0.8, raiz: 0.6 }); atras([[14, -104], [26, -138], [58, -151], [92, -141]], 32, { luz: 0.7, raiz: 0.6 }); atras([[46, -96], [66, -120], [90, -121], [106, -102]], 27, { luz: 0.6, raiz: 0.6 });
      // el lado de cerca, peinado hacia atrás (solo asoma al girar)
      if (mm > 0.12) for (const [a, b, c, d, w] of [[[40, -108, 30], [48, -138], [72, -140], [94, -118], 28], [[56, -93, 40], [64, -118], [86, -114], [103, -90], 28], [[65, -78, 50], [78, -98], [96, -84], [104, -56], 26]]) pon([q(sc * a[0], a[1], a[2]), ...[b, c, d].map(([x, y]) => o(sc * x, y))], w, { luz: 0.85, raiz: 0.3 });
      // delante: del nacimiento, hacia arriba y a la derecha
      m([[76, -62, 44], [88, -80, 34], [98, -84, 16], [107, -71, 6]], 16, { luz: 0.6 });
      m([[66, -71, 54], [70, -100, 48], [88, -110, 20], [104, -95, 6]], 25, { luz: 0.7 });
      m([[46, -79], [44, -112], [68, -128], [96, -117]], 30, { luz: 0.85 });
      m([[23, -84], [13, -118], [38, -140], [77, -136]], 32, { luz: 0.95 });
      m([[-2, -86], [-20, -118], [4, -144], [48, -148]], 33, { luz: 1.05 });
      m([[-27, -84], [-49, -111], [-31, -140], [10, -150]], 32, { luz: 1.15 });
      m([[-50, -77], [-74, -101], [-63, -129], [-28, -144]], 30, { luz: 1.2 });
      m([[-69, -65, 56], [-88, -85, 44], [-83, -109, 22], [-58, -131, 6]], 22, { luz: 1.1 });
      if (SIL) return;
      pon([q(10, -92, 74), q(-4, -88, 78), q(-15, -76, 80), q(-17, -61, 80)], 8.5, { luz: 0.8, rayas: 1, sombra: 0 }); // un mechón rebelde
      g.save(); g.clip(masa); g.globalCompositeOperation = "screen"; toque(g, ...q(-28, -122, 40), 64, 15, L, 0.4, -0.22); toque(g, ...q(44, -122, 40), 48, 13, L, 0.18, 0.2); g.restore();
      contraluz(g, masa, 0.65, 1.1, camino([[10, -175, 1], [150, -175, 1], [150, -40, 1], [93, -40, 1], [93, -78, 1], [70, -100, 1], [10, -146, 1]]));
    },
  },
  // rizos cortos, muy rapado a los lados
  rizos: {
    detras: (g, G, look) => nuca(g, G, look, -3), lados: (g, G, look) => lados(g, G, look, -3),
    arriba(g, G, look) {
      const [L, M, S] = look.pelo, { P } = G, q = (x, y, z) => P.en(x, y, z), o = bordeDe(G), r = k.azar(19);
      let masa = camino([q(-78, -66, 40), o(-90, -92), o(-80, -120), o(-46, -140), o(0, -146), o(46, -140), o(80, -120), o(90, -92), q(78, -66, 40), q(54, -80, 60), q(0, -87, 72), q(-54, -80, 60)]);
      const bolas = [[-87, -84, 12], [-90, -102, 13], [-80, -120, 14], [-64, -134, 15], [-44, -143, 15], [-22, -149, 15], [2, -151, 16], [26, -149, 15], [48, -142, 15], [67, -131, 15], [82, -116, 14], [90, -98, 13], [87, -82, 11]].map(([x, y, R]) => [...o(x, y), R]).concat([[-70, -71, 46, 9], [-52, -80, 58, 10], [-33, -85, 66, 10], [-13, -88, 70, 10.5], [8, -88, 71, 10.5], [28, -86, 68, 10], [48, -81, 60, 10], [67, -72, 48, 9]].map(([x, y, z, R]) => [...q(x, y, z), R]));
      for (const [x, y, R] of bolas) { const d = new Path2D(); d.arc(x, y, R, 0, 6.2832); masa = masa.op(d, PathOp.Union); }
      if (SIL) { g.fill(masa); return; }
      pinta(g, masa, [tono(M, L, 0.55), M, S], { hondo: 24, contra: 0, claro: 0.25, radio: 0.7 });
      g.save(); g.clip(masa); g.lineCap = "round";
      const rizo = (x, y, R, a) => { const gr = g.createRadialGradient(x - R * 0.35, y - R * 0.4, R * 0.1, x, y, R); gr.addColorStop(0, tono(M, L, 0.62)); gr.addColorStop(0.5, tono(M, L, 0.14)); gr.addColorStop(1, S); g.fillStyle = gr; g.beginPath(); g.arc(x, y, R, 0, 6.2832); g.fill(); g.strokeStyle = A(S, 0.6); g.lineWidth = R * 0.17; g.beginPath(); g.arc(x + R * 0.06, y + R * 0.1, R * 0.42, a, a + 4.4); g.stroke(); g.strokeStyle = A(L, 0.5); g.lineWidth = R * 0.12; g.beginPath(); g.arc(x, y, R * 0.7, 3, 4.9); g.stroke(); };
      for (let i = 0; i < 46; i++) { const fx = ((i * 0.618) % 1) * 2 - 1, [X, Y] = o(fx * 92, mez(-84, -160 + 36 * fx * fx, r())); rizo(X, Y, 8 + r() * 4, r() * 6.28); }
      for (let i = 0; i < 88; i++) { const fx = ((i * 0.618) % 1) * 2 - 1, fy = Math.pow(1 - i / 88, 0.9), [X, Y] = q(fx * 84 + r() * 6 - 3, mez(-79 + 11 * fx * fx, -144 + 26 * fx * fx, fy) + r() * 6 - 3, 72 * (1 - fy) * (1 - fx * fx * 0.6)); rizo(X, Y, 6.4 + r() * 4.2, r() * 6.28); }
      g.globalCompositeOperation = "screen"; toque(g, ...q(-30, -124, 30), 62, 20, L, 0.5, -0.2); g.restore();
      contraluz(g, masa, 0.6, 1.1, camino([[20, -185, 1], [150, -185, 1], [150, -60, 1], [86, -60, 1], [86, -90, 1], [60, -120, 1], [20, -140, 1]]));
    },
  },
};
// La barba corta: sobre la mandíbula, con el bigote; recortada a la cara.
function barba(g, G, look, f, jaw) {
  const { P } = G, [L, M, S] = look.pelo, al = look.barba, r = k.azar(33), q = (x, y, dz = 0) => P(x, y, dz);
  const fuera = [[-96, 0], [-92, 60], [-60, 120], [0, 136 + jaw], [60, 120], [92, 60], [96, 0]], dentro = [[84, 2], [77, 30], [60, 48], [38, 56], [22, 53.5], [8, 51.5], [0, 53], [-8, 51.5], [-22, 53.5], [-38, 56], [-60, 48], [-77, 30], [-84, 2]];
  const w = 27 * f.boca * (1 - 0.5 * f.redonda) + 5, y0 = 75, h = f.abre * 36, hueco = camino([[-w, y0 - 8 * f.sube], [-w * 0.5, y0 - 5.5 - h * 0.2], [0, y0 - 4 - h * 0.2], [w * 0.5, y0 - 5.5 - h * 0.2], [w, y0 - 8 * f.sube], [w * 0.6, y0 + 8 + 4 * f.sube + h * 0.74], [0, y0 + 11 + 4 * f.sube + h * 0.78], [-w * 0.6, y0 + 8 + 4 * f.sube + h * 0.74]].map(([x, y]) => q(x, y, 4)));
  const p = camino([...fuera.map(([x, y]) => [...q(x, y), 0]), ...dentro.map(([x, y]) => q(x, y))]).op(hueco, PathOp.Difference);
  g.save(); g.clip(G.cara);
  
  const gb = g.createLinearGradient(0, -8, 0, 34); gb.addColorStop(0, A(tono(M, S, 0.25), 0)); gb.addColorStop(1, A(tono(M, S, 0.25), 0.76 * al)); g.fillStyle = gb; g.fill(p);
  g.lineCap = "round"; for (let i = 0; i < 90; i++) { const u = r() * (dentro.length - 1.001), j = Math.floor(u), x = mez(dentro[j][0], dentro[j + 1][0], u - j), y = mez(dentro[j][1], dentro[j + 1][1], u - j), [X, Y] = q(x + r() * 2, y - 2.5 + r() * 3); g.strokeStyle = A(M, 0.55 * k.tramo(y, 4, 26)); g.lineWidth = 0.7 + r() * 0.4; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + x * 0.02, Y + 5.5); g.stroke(); }
  g.clip(p);
  toque(g, ...q(-6, 108 + jaw), 26, 11, L, 0.4); toque(g, ...q(-56, 76), 16, 24, L, 0.25);
  g.lineCap = "round"; for (let i = 0; i < 260; i++) { const x = r() * 176 - 88, y = 14 + r() * 112, [X, Y] = q(x, y), d = x * 0.012; g.strokeStyle = r() < 0.35 ? A(L, 0.45) : A(S, 0.6); g.lineWidth = 0.7 + r() * 0.5; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + d * 2, Y + 3, X + d * 3 + r() * 2 - 1, Y + 6); g.stroke(); }
  g.restore();
}

// El cuello de frente, hasta la clavícula (en las coordenadas de la cabeza). ch, jaw: por dónde cae la sombra del mentón.
function cuello(g, look, ch = 0, jaw = 0) {
  const cu = camino([[-47, 30, 1], [47, 30, 1], [47, 100], [49, 126], [58, 148], [92, 176, 1], [-92, 176, 1], [-58, 148], [-49, 126], [-47, 100]].map(([x, y, r]) => [x - (x * ch < 0 ? ch * 0.6 : ch * 0.15) * k.tramo(y, 150, 60), y, r])), [L, M, S] = look.piel;
  pinta(g, cu, look.piel, { hondo: 20, contra: 0.7, claro: 0.2, caja: [-60, 40, 60, 176] }); if (SIL) return;
  g.save(); g.clip(cu); toque(g, 8 + ch, 112 + jaw, 78, 48, S, 0.95); toque(g, 8 + ch, 106 + jaw, 62, 30, tono(S, "#2A0E08", 0.5), 0.75);
  toque(g, -30, 150, 12, 26, L, 0.16, -0.5); toque(g, 24, 152, 7, 24, S, 0.35, 0.5); toque(g, 0, 166, 9, 12, S, 0.3); g.restore();
}

// La cabeza entera, en sus coordenadas. Devuelve dónde quedan la boca, la nariz y los ojos.
const CONTORNO = [[0, -112], [44, -106], [75, -80], [87, -42], [88, -6], [86, 26], [78, 56], [61, 84], [39, 105.5], [18, 117.5], [0, 119.5]], LEJOS = [0, 0, 1, 2, -4, 1, 5, 10, 16, 21, 23], CERCA = [0, 0, 5, 11, 15, 18, 21, 24, 24, 23, 23];
function testa(g, f, look) {
  const P = giro(f.gira), [gx, gy] = f.gira, lado = gx < 0 ? -1 : 1, m = Math.min(1.5, Math.abs(gx)), [L, M, S] = look.piel, jaw = (f.abre * (1 - 0.6 * f.redonda) + Math.max(0, f.redonda - 0.5) * f.abre * 0.8) * 9, pelo = PELOS[look.corte ?? "codigo"];
  const inf = [0, 0, 0, 0, 1, 7, 11, 6, 1, 0, 0].map((v) => v * f.infla), baja = [0, 0, 0, 0, 0, 0, 0, 0.6, 1, 1, 1], G = { P, gx, gy, lado, m };
  const pt = (i, s) => { const [x, y] = CONTORNO[i]; return [s * (x + inf[i]) + lado * m * (i === 0 || i === 10 ? (LEJOS[i] + CERCA[i]) / 2 : s === lado ? LEJOS[i] : CERCA[i]), y + jaw * baja[i] + gy * 4 * k.tramo(y, 0, 120)]; };
  const forma = camino([...CONTORNO.map((_, i) => pt(i, 1)), ...CONTORNO.slice(1, -1).map((_, i) => pt(9 - i, -1))]); G.cara = forma;
  const cerca = k.suave(k.tramo(m, 0.12, 0.45)), puntos = { boca: P(0, 75, 8 + 8 * f.redonda), nariz: P(0, 38, 20), ojos: [P(-41, -5), P(41, -5)], menton: pt(10, 1), frente: P(0, -62) };
  pelo.detras?.(g, G, look);
  oreja(g, -1, G, look); oreja(g, 1, G, look);
  if (SIL) { g.fill(forma); pelo.lados(g, G, look); pelo.arriba(g, G, look); return puntos; }
  const b = g.createRadialGradient(-30 + gx * 8, -34, 8, -22 + gx * 8, -24, 172); b.addColorStop(0, tono(M, L, 0.92)); b.addColorStop(0.25, tono(M, L, 0.66)); b.addColorStop(0.5, tono(M, L, 0.22)); b.addColorStop(0.72, tono(M, S, 0.2)); b.addColorStop(1, tono(M, S, 0.72));
  g.fillStyle = b; g.fill(forma);
  g.save(); g.clip(forma);
  const rojo = look.rubor ?? "#F0583E", cav = tono(S, "#C0603A", 0.4);
  for (const s of [-1, 1]) {
    toque(g, ...P(s * 39, -15, -8), 33, 24, cav, 0.32); toque(g, ...P(s * 19, -20), 12, 17, S, 0.3);
    toque(g, ...P(s * 55, 37 + 4 * f.infla), 38, 29, rojo, 0.5 * f.rubor); toque(g, ...P(s * 57 - 3, 15), 24, 11, L, s < 0 ? 0.6 : 0.35, -s * 0.35); toque(g, ...P(s * 72, 58), 18, 30, S, 0.22 * (1 - f.infla), s * 0.35);
    if (f.infla > 0.02) { const a = f.infla; toque(g, ...P(s * 54 - 5, 50, 12), 27, 23, L, (s < 0 ? 0.75 : 0.5) * a); toque(g, ...P(s * 50 + 4, 84, 6), 30, 13, S, 0.5 * a, -s * 0.4); pincelada(g, [P(s * 29, 52, 4), P(s * 34.5, 66, 4), P(s * 32, 82, 4), P(s * 24, 92, 4)], 2.4, A(S, 0.38 * a)); }
  }
  toque(g, ...P(-3, 107 + jaw), 20, 11, L, 0.55); toque(g, ...P(0, 58), 5, 9, cav, 0.2);
  toque(g, 8 + gx * 24, -78, 84, 26, tono(S, "#3A140C", 0.35), 0.5); // la sombra que echa el pelo
  g.restore();
  filo(g, forma, S, 0.5, 15, -0.6, -0.75); contraluz(g, forma, 0.75, 1.2);
  if (look.barba) barba(g, G, look, f, jaw);
  nariz(g, P, look);
  ojo(g, P, -1, f, look); ojo(g, P, 1, f, look);
  boca(g, P, f, look);
  pelo.lados(g, G, look); oreja(g, -lado, G, look, cerca);
  ceja(g, P, -1, f, look); ceja(g, P, 1, f, look);
  pelo.arriba(g, G, look);
  return puntos;
}

// ---------------------------------------------------------------- el cuerpo: huesos con carne
// Un marco pegado a un hueso que va de a hacia b: f(x, y) → punto; y, a lo largo; x, hacia fuera (v = ±1 dice qué lado es «fuera»).
const marco = (a, b, v = 1) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l; return Object.assign((x, y, r) => [a[0] + ux * y + uy * x * v, a[1] + uy * y - ux * x * v, r || 0], { l }); };
// Un miembro de dos huesos, A → B → C, de un solo contorno: perfiles [[u, fuera, dentro], …] (medio grueso a cada lado). Por
// fuera del doblez, la articulación es redonda (bulto: cuánto asoma); por dentro, un pliegue donde se encuentran las dos carnes.
function miembro(A, B, C, pa, pb, v, bulto = 1) {
  const M = marco(A, B, v), N = marco(B, C, v), d1 = [(B[0] - A[0]) / M.l, (B[1] - A[1]) / M.l], d2 = [(C[0] - B[0]) / N.l, (C[1] - B[1]) / N.l], cz = d1[0] * d2[1] - d1[1] * d2[0], th = Math.atan2(Math.abs(cz), d1[0] * d2[0] + d1[1] * d2[1]), fl = (cz < 0 ? 1 : -1) * v, tg = Math.tan(Math.min(th, 2.7) / 2);
  const lado = (sg) => {
    const w = (q) => (sg > 0 ? q[1] : q[2]), P = [], den = sg === fl && th > 0.06, r = (w(pa[pa.length - 1]) + w(pb[0])) / 2, n1 = [d1[1] * sg * v, -d1[0] * sg * v], n2 = [d2[1] * sg * v, -d2[0] * sg * v], margen = (q) => (den ? w(q) * tg + 7 : th > 0.25 ? r * 0.35 : 6);
    for (const q of pa) if ((1 - q[0]) * M.l > margen(q)) P.push(M(sg * w(q), q[0] * M.l));
    if (den) { const x = n1[0] + n2[0], y = n1[1] + n2[1], l = Math.hypot(x, y) || 1, kk = Math.min(r / Math.max(0.12, Math.cos(th / 2)), Math.min(M.l, N.l) * 0.62); P.push([B[0] + (x / l) * kk, B[1] + (y / l) * kk, k.tramo(th, 0.5, 1.5) * 0.85]); }
    else { const a = Math.atan2(n1[1], n1[0]); let b = Math.atan2(n2[1], n2[0]) - a; b = Math.atan2(Math.sin(b), Math.cos(b)); const n = th > 1.5 ? 4 : th > 0.7 ? 3 : th > 0.25 ? 2 : 1; for (let i = 0; i < n; i++) { const u = n === 1 ? 0.5 : i / (n - 1), q = r * (1 + (bulto - 1) * Math.sin(Math.PI * u) * k.tramo(th, 0.2, 1.4)); P.push([B[0] + Math.cos(a + b * u) * q, B[1] + Math.sin(a + b * u) * q]); } }
    for (const q of pb) if (q[0] * N.l > margen(q)) P.push(N(sg * w(q), q[0] * N.l));
    return P;
  };
  return Object.assign(camino([...lado(1), ...lado(-1).reverse()]), { th, fl, M, N });
}
const disco = (x, y, r) => { const p = new Path2D(); p.arc(x, y, r, 0, 6.2832); return p; };
const une = (...ps) => ps.slice(1).reduce((a, p) => a.op(p, PathOp.Union), new Path2D(ps[0]));
const pol = (p, ang, l) => [p[0] + Math.sin(ang * RAD) * l, p[1] + Math.cos(ang * RAD) * l];   // 0 cuelga hacia abajo, 90 hacia la derecha
// Cinemática inversa: el codo (o la rodilla) para que la punta llegue a T. sg: hacia qué lado dobla.
function ik(S, T, l1, l2, sg) { const dx = T[0] - S[0], dy = T[1] - S[1], d = Math.min(l1 + l2 - 0.5, Math.max(Math.abs(l1 - l2) + 1, Math.hypot(dx, dy))), a = Math.atan2(dx, dy), c = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)), h = (a + sg * c) / RAD, E = pol(S, h, l1); return { h, c: Math.atan2(T[0] - E[0], T[1] - E[1]) / RAD }; }
// Un pliegue de la ropa: blando, oscuro, con su lomo claro al lado de la luz.
function pliegue(g, pts, w, [L, , S], al = 0.5) { for (const [q, a] of [[1, 0.3], [0.6, 0.4], [0.28, 0.5]]) pincelada(g, pts, w * q, A(S, al * a), 14); pincelada(g, pts.map(([x, y]) => [x - w * 0.35, y - w * 0.6]), w * 0.5, A(L, al * 0.5), 14); }

// ---------------------------------------------------------------- las manos
// Coordenadas de la mano: el origen es la muñeca; y, hacia los dedos; x, hacia el pulgar. Cada mano: base (lo que se funde con el
// brazo) y encima (dedos, uñas y pulgar, por delante de lo que agarra).
const dedoW = (w) => (u) => w * (u < 0.05 ? redondea(u / 0.05) : u > 0.7 ? Math.sqrt(Math.max(0, 1 - ((u - 0.7) / 0.3) ** 2)) * 0.96 + 0.001 : 1 - 0.04 * u + 0.025 * Math.sin(u * 11));
const una = (g, x, y, rx, ry, an, al = 0.6) => { g.save(); g.translate(x, y); g.rotate(-an); g.fillStyle = A("#FFE4D4", al); g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 6.2832); g.fill(); g.restore(); };
// El volumen de un dedo ya pintado como parte de la mano: capas que se encogen hacia la luz. W(u), su ancho. De ini a fin (del primer
// punto al segundo) nace de cero, para que la raíz no tenga costura. u: dónde va la uña (0, sin uña).
function dedo(g, pts, W, piel, { ini = 0, fin = 0.9, u = 0.76, lado = 0, suelto } = {}) {
  const [L, M, S] = piel, w = W(0.5), H = haciaAqui(g), [hx, hy] = H(-0.75, -0.66), N = Math.max(4, Math.min(14, Math.round((w * H.e) / 2.6))), [b, c] = pts.slice(-2), lb = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, d = [(c[0] - b[0]) / lb, (c[1] - b[1]) / lb], en = (q) => pts[0].map((v, i) => mez(v, pts[1][i], q)), x0 = en(ini), x1 = en(fin);
  for (let i = 0; i < N; i++) {
    const q = i / (N - 1), m = 1.1 + (w / 2 - 1.1) * 0.84 * q, col = q < 0.4 ? tono(tono(M, S, 0.62), M, q / 0.4) : tono(M, L, ((q - 0.4) / 0.6) * 0.72), o = (m - 1.1) * 0.62; let pinta1 = col;
    if (!suelto) { pinta1 = g.createLinearGradient(...x0, ...x1); pinta1.addColorStop(0, A(col, 0)); pinta1.addColorStop(1, col); }
    pincelada(g, [...pts.slice(0, -1), [c[0] - d[0] * m, c[1] - d[1] * m]].map(([x, y]) => [x + hx * o, y + hy * o]), (v) => Math.max(0, W(v) - 2 * m), pinta1, 22);
  }
  if (u) { const an = Math.atan2(d[0], d[1]), x = mez(b[0], c[0], u) + lado * w * 0.1, y = mez(b[1], c[1], u); una(g, x + 0.3, y + 0.9, w * 0.29, w * 0.35, an, 0.25); una(g, x, y, w * 0.265, w * 0.33, an, 0.6); }
}
const nudillos = (g, N, piel) => { for (const [x, y] of N) toque(g, x - 1, y - 3, 9, 8, piel[0], 0.42); };
const pulgarW = (w) => (u) => w * (u < 0.35 ? 0.86 + 0.14 * redondea(u / 0.35) : u < 0.62 ? 1 - 0.07 * Math.sin((Math.PI / 2) * (u - 0.35) / 0.27) : u < 0.76 ? 0.93 + 0.05 * Math.sin((Math.PI / 2) * (u - 0.62) / 0.14) : Math.sqrt(Math.max(0, 1 - ((u - 0.76) / 0.24) ** 2)) * 0.98 + 0.001);
const pulgar = (g, pts, w, piel, lado) => { if (SIL) pincelada(g, pts, pulgarW(w), g.fillStyle, 30); else dedo(g, pts, pulgarW(w), piel, { ini: 0.25, fin: 1.15, u: 0.68, lado }); };
const PALMA = [[-13, -30], [-18.5, -12], [-21, 6], [-30, 28], [-35, 50], [-29, 64], [0, 71], [26, 65], [34, 50], [30, 28], [21, 6], [18.5, -12], [13, -30]];
const forma1 = (D) => D.map(([w, ...p]) => pincelada(null, p, dedoW(w), null, 26)), yema = (w) => (u) => w * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * u - 1), 4)), 0.5) * (1 + 0.04 * Math.sin(u * 3.1));
const plana = (D, N, P) => ({ largo: 64, base: une(camino(PALMA), ...forma1(D), pincelada(null, P, pulgarW(24), null, 30)), encima(g, piel) { if (!SIL) { nudillos(g, N, piel); for (const [w, ...p] of D) dedo(g, p, dedoW(w), piel); } pulgar(g, P, 24, piel, 1); } });
const MANOS = {
  relajada: () => plana([[18, [-24, 44], [-31, 66], [-27, 84]], [20, [-8, 48], [-13, 76], [-8, 97]], [21, [9, 50], [8, 80], [12, 102]], [20, [25, 46], [28, 73], [28, 92]]], [[-26, 55], [-8, 61], [9, 62], [25, 56]], [[7, 4], [28, 27], [38, 50], [34, 74]]),
  abierta: () => plana([[18, [-25, 46], [-38, 73], [-44, 92]], [20, [-9, 50], [-15, 82], [-18, 105]], [21, [9, 52], [11, 86], [13, 111]], [20, [25, 47], [33, 78], [40, 100]]], [[-27, 57], [-9, 63], [9, 64], [26, 58]], [[6, 4], [32, 25], [52, 42], [64, 60]]),
  // los dedos juntos, para apoyar la mano en algo
  apoyada: () => plana([[18, [-24, 44], [-28, 67], [-23, 86]], [20, [-7, 48], [-9, 77], [-4, 97]], [21, [10, 50], [11, 81], [15, 102]], [20, [26, 46], [30, 74], [32, 93]]], [[-25, 55], [-7, 61], [10, 62], [26, 56]], [[6, 4], [32, 22], [49, 40], [56, 60]]),
  // el puño por el lado de la palma: los dedos cierran por delante de lo que agarra; la barra, a lo largo de x
  puno: () => {
    const D = [[18.5, [-27, 72], [-29, 54], [-26, 34]], [20, [-9, 78], [-10.5, 56], [-9, 30]], [20.5, [10, 79], [9.5, 56], [10, 29]], [19.5, [28, 74], [29, 55], [27, 34]]], P = [[16, 2], [38, 17], [35, 40], [8, 48]], F = D.map(([w, ...p]) => pincelada(null, p, yema(w), null, 26));
    return { largo: 54, base: une(camino([[-13, -30], [-18.5, -12], [-24, 6], [-37, 25], [-40, 52], [-34, 72], [0, 79], [35, 73], [40, 51], [36, 25], [24, 6], [18.5, -12], [13, -30]]), ...F, pincelada(null, P, pulgarW(24), null, 30)), encima(g, piel) {
      F.forEach((f, i) => { if (SIL) { g.fill(f); return; } const [w, a, b, [x, y]] = D[i]; g.fillStyle = tono(piel[1], piel[2], 0.72); g.fill(f); dedo(g, [a, b, [x, y]], yema(w), piel, { suelto: true, u: 0 }); pincelada(g, [[x - w * 0.34, 61], [x, 63], [x + w * 0.34, 61]], 2.2, A(piel[2], 0.35)); una(g, x, y + 5, w * 0.25, w * 0.27, 0, 0.5); });
      if (!SIL) toque(g, 24, 50, 22, 12, piel[2], 0.5); pulgar(g, P, 24, piel, -1);
    } };
  },
  // el puño por fuera (el dorso): lo que agarra queda detrás de la mano
  dorso: () => {
    const D = [[19, [-25, 48], [-30, 66], [-25, 82]], [20.5, [-8, 54], [-10, 75], [-6, 90]], [21, [10, 54], [11, 76], [12, 91]], [20, [27, 48], [30, 68], [28, 83]]], P = [[10, 3], [35, 24], [44, 49], [31, 73]];
    return { largo: 52, detras: true, base: une(camino([[-13, -30], [-18.5, -12], [-23, 8], [-35, 30], [-38, 54], [-32, 69], [0, 77], [31, 71], [38, 52], [32, 26], [23, 6], [18.5, -12], [13, -30]]), ...forma1(D), pincelada(null, P, pulgarW(24), null, 30)), encima(g, piel) {
      if (!SIL) { for (const [w, ...p] of D) dedo(g, p, dedoW(w), piel, { u: 0, fin: 0.9 }); for (const [x, y] of [[-26, 59], [-9, 66], [10, 67], [27, 61]]) { toque(g, x - 1, y - 5, 10, 8, piel[0], 0.5); pincelada(g, [[x - 7, y + 4], [x, y + 7], [x + 7, y + 4]], 3, A(piel[2], 0.25)); } } pulgar(g, P, 24, piel, 1);
    } };
  },
};
const hechas = {}, laMano = (q) => (hechas[q] ??= MANOS[q]());

// Un brazo entero: la piel del hombro a la punta de los dedos, de una pieza. v: hacia dónde es «fuera»; mano: { tipo, pulgar (±1),
// giro (grados), tam, dentro (lo que agarra) }. Devuelve dónde queda la mano.
function brazo(g, S, E, W, v, look, { biceps = 0, mano: m } = {}) {
  const ax = E[0] - S[0], ay = E[1] - S[1], bx = W[0] - E[0], by = W[1] - E[1], cz = ax * by - ay * bx, dob = Math.atan2(Math.abs(cz), ax * bx + ay * by), fl = (cz < 0 ? 1 : -1) * v, B = 24 * k.tramo(dob, 0.5, 2.3) * (1 + 0.7 * biceps), piel = look.piel, [L, , Sm] = piel;
  const pa = [[0.08, 24, 24], [0.18, 38, 37], [0.34, 40, 40], [0.54, 36.5, 39], [0.74, 33.5, 35], [0.9, 32, 32.5], [1, 31.5, 31.5]].map(([u, f, d], i) => { const b = B * [0, 0.12, 0.7, 1, 0.6, 0.15, 0][i], t = B * 0.24 * [0, 0.5, 1, 0.9, 0.4, 0.1, 0][i]; return [u, f + (fl > 0 ? b : t), d + (fl > 0 ? t : b)]; });
  const pb = [[0, 31.5, 31.5], [0.1, 35, 33], [0.24, 38.5, 34], [0.42, 35, 31.5], [0.62, 29.5, 28], [0.8, 25, 24.5], [0.93, 23.5, 23.5], [1.02, 22, 22], [1.06, 16, 16]];
  const H = laMano(m.tipo), a = Math.atan2(bx, by) + (m.giro ?? 0) * RAD, ux = Math.sin(a), uy = Math.cos(a), p = m.pulgar, tam = (m.tam ?? 1) * 1.2, mat = [p * uy * tam, -p * ux * tam, ux * tam, uy * tam, W[0], W[1]];
  const enMano = (fn) => { g.save(); g.transform(...mat); fn(); g.restore(); };
  const forma = miembro(S, E, W, pa, pb, v, 1.06), { M, N } = forma, suelta = new Path2D(H.base).transform(new DOMMatrix(mat)), todo = new Path2D(forma).op(suelta, PathOp.Union);
  if (H.detras && m.dentro) enMano(() => m.dentro(g));
  if (SIL) { g.fill(todo); enMano(() => H.encima(g, piel)); } else {
    pinta(g, todo, piel, { plano: true, luz: 0.26, hondo: 26, sombra: 0.66, claro: 0.3, filo: 1.7, contra: 0.65 });
    g.save(); g.clip(forma); const la = Math.atan2(ay, ax), lb = Math.atan2(by, bx), [lx, ly] = haciaAqui(g)(-8, -9), luz = (P, r, w, an, al) => toque(g, P[0] + lx, P[1] + ly, r, w, L, al, an);
    luz(M(0, M.l * 0.5), M.l * 0.45, 20, la, 0.5); if (N.l > 60) { luz(N(3, N.l * 0.3), N.l * 0.36, 19, lb, 0.5); luz(N(0, N.l * 0.78), N.l * 0.24, 9, lb, 0.35); }
    if (B > 4) { const q = B / 40; toque(g, ...suma(M(fl * (26 + B * 0.55), M.l * 0.48), [lx * 0.5, ly * 0.5]), 50, 21, L, 0.65 * q, la); for (const [w, al] of [[13, 0.2], [7, 0.3], [3, 0.3]]) pincelada(g, [M(fl * 24, M.l * 0.16), M(fl * 6, M.l * 0.46), M(fl * 17, M.l * 0.84)], w, A(Sm, al * q * 1.2)); }
    const ple = k.tramo(dob, 0.35, 1.3); for (const [w, al] of [[9, 0.22], [4, 0.4]]) pincelada(g, [suma(E, [0, 0]), N(fl * 15, 15), N(fl * 36, 9)], w * ple, A(Sm, al));   // el pliegue del codo
    for (const [w, al] of [[10, 0.1], [5, 0.12]]) pincelada(g, [N(-fl * 6, N.l * 0.1), N(-fl * 13, N.l * 0.36), N(-fl * 5, N.l * 0.74)], w, A(Sm, al)); g.restore();
    if (!H.detras && m.dentro) enMano(() => { toque(g, 2, 56, 42, 26, Sm, 0.5); m.dentro(g); });
    enMano(() => H.encima(g, piel));
  }
  return { x: W[0] + ux * H.largo * tam, y: W[1] + uy * H.largo * tam, ang: Math.atan2(-p * ux, p * uy) };
}

// Un antebrazo con su mano, para un primer plano: (x, y) es la muñeca; ang, hacia dónde apuntan los dedos (0 abajo, 90 a la derecha).
export function mano(g, { x = 540, y = 960, e = 3, tipo = "relajada", ang = 0, pulgar: p = 1, look = LOOKS.codigo, dentro } = {}) {
  g.save(); g.translate(x, y); g.scale(e, e); const E = pol([0, 0], ang + 180, BRAZO.antebrazo), S = pol(E, ang + 180, BRAZO.humero), m = brazo(g, S, E, [0, 0], -p, look, { mano: { tipo, pulgar: p, dentro } }); g.restore(); return { x: x + e * m.x, y: y + e * m.y, ang: m.ang };
}

// ---------------------------------------------------------------- la ropa
// El símbolo de la marca: < mancuerna >, de ancho w.
function simbolo(g, x, y, w, c) {
  g.save(); g.translate(x, y); g.scale(w / 850, w / 850); g.strokeStyle = g.fillStyle = c; g.lineWidth = 84; g.lineCap = g.lineJoin = "round";
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 265, -140); g.lineTo(s * 385, 0); g.lineTo(s * 265, 140); g.stroke(); }
  g.rotate(20 * RAD); g.fillRect(-31, -150, 62, 300); for (const s of [-1, 1]) for (const [a, b, c2, d, r] of [[-118, 104, 236, 74, 22], [-80, 194, 160, 62, 20], [-31, 250, 62, 42, 14]]) { k.redondo(g, a, s > 0 ? b : -b - d, c2, d, r); g.fill(); }
  g.restore();
}
// La camiseta de frente. El torso y las mangas comparten el degradado, y el borde (sombra y contraluz) es el de las dos cosas juntas:
// así la manga no es una pieza pegada. T(x, y): del torso a la figura.
const cuerpoTorso = (T, i) => camino(espejo([[0, -452], [28, -459], [59, -487, 0.5], [100, -477 - i * 0.6], [143, -464 - i * 0.6], [179, -450 - i * 0.5], [201, -435 - i * 0.3], [210, -412], [200, -378], [182, -346], [168 + i, -312], [152 + i * 0.5, -250], [139, -192], [140, -120], [145, -50], [149, 8, 0.6], [100, 18], [0, 22]]).map(([x, y, r]) => T(x, y, r)));
const mangaForma = (S, E, v) => { const M = marco(S, E, v), fy = Math.max(0.3, Math.min(1, M.l / BRAZO.humero)), q = (x, y, r) => M(x, y > 0 ? y * fy : y, r); return Object.assign(camino([q(-44, 20), q(-34, 0), q(-14, -12), q(8, -12), q(26, -1), q(38, 20), q(46, 58), q(52, 108, 0.6), q(24, 118), q(-20, 119), q(-50, 108, 0.6), q(-49, 66), q(-47, 40)]), { q, fy, S, E, v }); };
const telaBase = (g, T, [L, M, S]) => { const c = T(-60, -380), b = g.createRadialGradient(c[0], c[1], 20, c[0], c[1], 560); b.addColorStop(0, tono(M, L, 0.62)); b.addColorStop(0.3, tono(M, L, 0.18)); b.addColorStop(0.55, M); b.addColorStop(1, tono(M, S, 0.46)); return b; };
function bordeTela(g, parte, todo, [L, , S]) { g.save(); g.clip(parte); filo(g, todo, S, 0.5, 30, -0.75, -0.35); filo(g, todo, L, 0.3, 9, 0.7, 0.6, "screen"); contraluz(g, todo, 0.6, 1.8); g.restore(); }
function torsoFrente(g, look, aire, T, mangas) {
  const C = look.camiseta, [L, , S] = C, i = 5 * aire, p = cuerpoTorso(T, i), todo = une(p, ...mangas); if (SIL) { g.fill(p); return todo; }
  const to = (x, y, rx, ry, c, al, a) => toque(g, ...T(x, y).slice(0, 2), rx, ry, c, al, a), pl = (w, al, ...pts) => pliegue(g, pts.map(([x, y]) => T(x, y)), w, C, al);
  g.fillStyle = telaBase(g, T, C); g.fill(p); g.save(); g.clip(p);
  // el pecho, el vientre y los costados
  to(-78, -386 - i, 82, 50, L, 0.5); to(70, -384 - i, 62, 42, L, 0.3); to(-88, -312, 84, 22, S, 0.26); to(86, -310, 92, 25, S, 0.36); to(3, -350, 15, 66, S, 0.16); to(-36, -160, 66, 130, L, 0.26); to(132, -160, 62, 190, S, 0.3); to(0, 24, 170, 14, S, 0.35);
  for (const m of mangas) { const an = -Math.atan2(m.E[0] - m.S[0], m.E[1] - m.S[1]); toque(g, ...m.q(-54, 92).slice(0, 2), 20, 64, S, m.v > 0 ? 0.5 : 0.42, an); } // la sombra de la manga
  for (const [x, y, s] of [[-168, -330, 1], [170, -328, -1]]) { pl(15, 0.5, [x, y], [x + 34 * s, y + 14], [x + 76 * s, y + 10]); pl(13, 0.42, [x - 2 * s, y + 16], [x + 32 * s, y + 42], [x + 54 * s, y + 78]); }
  pl(14, 0.42, [-146, -214], [-112, -200], [-74, -211]); pl(16, 0.5, [-142, -176], [-100, -155], [-58, -166]); pl(12, 0.34, [-142, -132], [-112, -112], [-84, -115]); pl(14, 0.46, [150, -224], [112, -205], [84, -212]); pl(16, 0.52, [143, -184], [96, -162], [50, -175]); pl(13, 0.42, [143, -142], [108, -118], [72, -125]); pl(10, 0.3, [144, -96], [120, -78], [94, -83]);
  pl(13, 0.3, [-98, 16], [-86, -24], [-94, -74]); pl(11, 0.26, [38, 20], [48, -16], [38, -60]); pl(13, 0.32, [112, 12], [101, -30], [112, -72]); pl(12, 0.2, [-58, -300], [-84, -248], [-92, -204]); pl(11, 0.2, [30, -262], [12, -216], [22, -170]);
  g.strokeStyle = A(S, 0.4); g.lineWidth = 1.5; g.stroke(camino([[-152, -4], [-100, 6], [0, 10], [100, 6], [152, -4]].map(([x, y]) => T(x, y)), false));
  g.restore(); bordeTela(g, p, todo, C);
  const [sx, sy] = T(74, -386 - i); simbolo(g, sx, sy, 58, A("#14241C", 0.92));
  const c = camino([[-64, -489, 0.6], [-36, -460], [0, -449], [36, -460], [64, -489, 0.6], [53, -494, 0.6], [29, -470], [0, -461], [-29, -470], [-53, -494, 0.6]].map(([x, y, r]) => T(x, y, r))); pinta(g, c, [L, tono(C[1], S, 0.12), S], { hondo: 6, contra: 0, claro: 0.5 });
  return todo;
}
function cuelloAtras(g, look, T) { const p = camino([[-58, -488], [-30, -502], [0, -506], [30, -502], [58, -488], [0, -458]].map(([x, y]) => T(x, y))); if (!SIL) g.fillStyle = tono(look.camiseta[2], "#101A08", 0.45); g.fill(p); }
function manga(g, m, look, T, todo) {
  const C = look.camiseta, [L, , Sm] = C, { q, S, E } = m; if (SIL) { g.fill(m); return; }
  const an = -Math.atan2(E[0] - S[0], E[1] - S[1]), pl = (w, al, ...pts) => pliegue(g, pts.map(([x, y]) => q(x, y)), w, C, al), to = (x, y, ...r) => toque(g, ...q(x, y).slice(0, 2), ...r);
  g.fillStyle = telaBase(g, T, C); g.fill(m); g.save(); g.clip(m);
  to(0, 40, 26, 58, L, 0.34, an); to(-44, 84, 18, 46, Sm, 0.34, an); to(0, 122, 60, 13, Sm, 0.34, an);
  pl(14, 0.42, [-46, 34], [-16, 46], [18, 38]); pl(12, 0.38, [-50, 62], [-14, 77], [26, 67]); pl(10, 0.3, [50, 90], [26, 98], [4, 88]);
  g.strokeStyle = A(Sm, 0.42); g.lineWidth = 1.5; g.stroke(camino([q(56, 97), q(24, 107), q(-20, 108), q(-54, 97)], false));
  g.restore(); bordeTela(g, m, todo, C);
}
function pantalonetaFrente(g, H, K, look) {
  const T = ["#5C8672", "#1F382C", "#08130E"], [L, M, S] = T, lados = [-1, 1].map((s, i) => { const F = marco(H[i], K[i], s), f = Math.max(0.25, Math.min(1, F.l / PIERNA.femur)), c = Math.sqrt(Math.max(0, 1 - f * f)), q = (x, y, r) => F(x * (1 + 0.1 * c), y > 0 ? y * f : y, r); return { s, f, c, q, forma: camino([q(-82, -40, 0.5), q(36, -40, 0.5), q(50, -6), q(61, 34), q(70, 118), q(76, 232, 0.7), q(50, 243 + 50 * c), q(2, 249 + 74 * c), q(-48, 246 + 54 * c), q(-77, 236, 0.7), q(-80, 160), q(-85, 92)]) }; });
  const pelvis = camino([[-120, -60], [120, -60], [138, 10], [118, 84], [0, 108], [-118, 84], [-138, 10]].map(([x, y]) => [x + (H[0][0] + H[1][0]) / 2, y + (H[0][1] + H[1][1]) / 2])), p = une(pelvis, lados[0].forma, lados[1].forma);
  if (SIL) { g.fill(p); return; }
  pinta(g, p, T, { hondo: 34, sombra: 0.6, claro: 0.35, luz: 0.42, oscuro: 0.35, filo: 2.2, contra: 0.75 });
  g.save(); g.clip(p); const cx = (H[0][0] + H[1][0]) / 2, cy = (H[0][1] + H[1][1]) / 2;
  for (const { s, q, c } of lados) {
    const an = -Math.atan2(q(0, 100)[0] - q(0, 0)[0], q(0, 100)[1] - q(0, 0)[1]);
    toque(g, ...q(-8 * s - 10, 130), 30, 110, L, s < 0 ? 0.32 : 0.2, an); toque(g, ...q(-74, 170), 22, 110, S, 0.7, an);
    for (const [w, al, ...pts] of [[12, 0.6, [-84, 74], [-46, 92], [6, 84]], [11, 0.5, [-80, 108], [-40, 134], [2, 136]], [10, 0.42, [70, 60], [40, 76], [14, 70]], [9, 0.4, [-40, 250], [-30, 200], [-36, 150]], [9, 0.36, [36, 250], [30, 206], [38, 160]]]) pliegue(g, pts.map(([x, y]) => q(x, y)), w, T, al);
    const fr = look.franja, b = camino([q(40, -60), q(50, 20), q(60, 110), q(64, 262, 1), q(94, 262, 1), q(90, 110), q(84, 20), q(74, -60)]); g.fillStyle = tono(fr[1], fr[2], s > 0 ? 0.22 : 0.06); g.fill(b); pincelada(g, [q(50, 20), q(60, 130), q(64, 240)], 2, A(S, 0.5)); // la franja
    g.strokeStyle = A(L, 0.35); g.lineWidth = 1.4; g.stroke(camino([q(78, 222), q(50, 233 + 50 * c), q(2, 239 + 74 * c), q(-48, 236 + 54 * c), q(-79, 226)], false));
    filo(g, lados[s < 0 ? 0 : 1].forma, S, 0.4, 14, -0.6, -0.75);
  }
  pincelada(g, [[cx, cy + 10], [cx + 3, cy + 60], [cx, cy + 104]], 5, A(S, 0.7)); g.restore(); contraluz(g, p, 0.6, 2);
}
function piernaFrente(g, H, K, T, s, look) {
  const piel = look.piel, [L, , Sm] = piel, forma = miembro(H, K, T, [[0.45, 66, 60], [0.62, 60, 55], [0.78, 52, 49], [0.92, 46, 44.5], [1, 45, 43.5]], [[0, 45, 43.5], [0.07, 44, 43], [0.17, 48.5, 46], [0.29, 53, 50], [0.43, 48, 48.5], [0.6, 37.5, 39], [0.78, 29, 29.5], [0.94, 26, 26.5], [1.03, 27, 27]], s, 1.02), { N } = forma; if (SIL) { g.fill(forma); return; }
  pinta(g, forma, piel, { plano: true, luz: 0.24, hondo: 32, sombra: 0.68, claro: 0.28, filo: 1.9, contra: 0.65 });
  g.save(); g.clip(forma); const an = Math.atan2(T[1] - K[1], T[0] - K[0]), [lx, ly] = haciaAqui(g)(-11, -10), am = Math.atan2(K[1] - H[1], K[0] - H[0]);
  toque(g, ...suma(pol(K, 0, -90), [lx, ly]), 70, 26, L, 0.45, am); toque(g, K[0] + lx, K[1] + ly * 0.4, 27, 25, L, 0.55); toque(g, ...suma(N(5, N.l * 0.33), [lx, ly]), 88, 24, L, 0.5, an); toque(g, ...suma(N(2, N.l * 0.72), [lx * 0.6, 0]), 66, 9, L, 0.45, an);
  for (const [w, al] of [[13, 0.16], [6, 0.26]]) { pincelada(g, [suma(K, [-27, 14]), suma(K, [-15, 31]), suma(K, [3, 36]), suma(K, [21, 26])], w, A(Sm, al)); pincelada(g, [suma(K, [-31, -14]), suma(K, [-25, -32]), suma(K, [-8, -41])], w * 0.8, A(Sm, al * 0.6)); pincelada(g, [suma(K, [26, -28]), suma(K, [33, -6]), suma(K, [27, 18])], w, A(Sm, al * 0.8)); pincelada(g, [N(-40, N.l * 0.12), N(-25, N.l * 0.34), N(-24, N.l * 0.58)], w, A(Sm, al * 0.8)); pincelada(g, [N(33, N.l * 0.18), N(23, N.l * 0.4), N(13, N.l * 0.64)], w, A(Sm, al * 0.5)); }
  toque(g, ...forma.M(0, 262 * Math.min(1, forma.M.l / PIERNA.femur)).slice(0, 2), 78, 20, Sm, 0.6); g.restore();   // la sombra de la pantaloneta
}
// Media y tenis de frente. Origen: el tobillo; x, hacia fuera. cae: 0 apoyado, 1 colgando (se ve más el empeine).
function pieFrente(g, T, s, look, { ang = 0, cae = 0, tam = 1 } = {}) {
  const B = PAL.blanco, F = look.franja, n = look.camiseta;
  g.save(); g.translate(...T); g.rotate(ang * RAD); g.scale(s * tam, tam);
  const media = camino([[-27, -52, 0.5], [0, -48], [27, -52, 0.5], [29, -24], [32, 10], [-31, 10], [-29, -24]]); pinta(g, media, B, { hondo: 13, sombra: 0.7, luz: 0.5, contra: 0.5, filo: 1.3 });
  if (!SIL) { g.save(); g.clip(media); g.fillStyle = F[1]; g.fill(camino([[-32, -42], [0, -37], [32, -42], [32, -34], [0, -29], [-32, -34]])); g.strokeStyle = A(B[2], 0.5); g.lineWidth = 1; for (let i = -5; i <= 5; i++) { g.beginPath(); g.moveTo(i * 5.4, -50); g.lineTo(i * 5.8, 6); g.stroke(); } toque(g, 2, 2, 34, 12, B[2], 0.7); g.restore(); }
  const y = (v) => v * (1 + 0.42 * cae), suela = camino([[-43, y(40), 0.3], [8, y(33)], [57, y(38), 0.3], [62, y(52)], [56, y(61)], [8, y(64)], [-40, y(60)], [-46, y(50)]]), pala = camino([[-33, -8, 0.4], [-18, -2], [0, 1], [18, -2], [34, -9, 0.4], [41, 10], [52, y(28)], [59, y(44)], [52, y(52)], [8, y(55)], [-36, y(51)], [-43, y(42)], [-40, y(24)], [-36, 8]]);
  pinta(g, suela, [B[0], "#DDE5E2", "#7F9092"], { hondo: 8, contra: 0.6, filo: 1.3 });
  if (!SIL) { g.save(); g.clip(suela); g.strokeStyle = n[1]; g.lineWidth = 4.5; g.stroke(camino([[-50, y(55)], [8, y(59)], [66, y(54)]], false)); g.restore(); }
  pinta(g, pala, B, { hondo: 17, sombra: 0.75, luz: 0.5, contra: 0.65, filo: 1.5 });
  if (!SIL) {
    g.save(); g.clip(pala); const gris = "#8FA0A2";
    pincelada(g, [[-44, y(40)], [-22, y(28)], [8, y(25)], [36, y(28)], [60, y(41)]], 3, A(gris, 0.75)); toque(g, 2, y(40), 34, 10, "#FFFFFF", 0.8);
    g.fillStyle = n[1]; for (const q of [-1, 1]) g.fill(camino(q > 0 ? [[36, 4], [46, y(20)], [57, y(36)], [47, y(36)], [37, y(20)], [30, 8]] : [[-35, 8], [-40, y(22)], [-43, y(37)], [-35, y(36)], [-31, y(20)], [-28, 8]])); // el detalle de la marca
    g.fillStyle = tono(B[1], gris, 0.28); g.fill(camino([[-14, -14], [14, -14], [17, 4], [14, y(23)], [0, y(26)], [-11, y(23)], [-15, 4]])); g.restore();
    for (let i = 0; i < 4; i++) { const v = y(4 + i * 5.8), a = 18 - i * 0.6; pincelada(g, [[-a, v + 1.5], [1, v + 3.4], [a + 2, v + 0.5]], (u) => 5 * lomo(0.1, 0.9)(u), A("#6E8083", 0.6)); pincelada(g, [[-a, v], [1, v + 2], [a + 2, v - 1]], (u) => 4.2 * lomo(0.1, 0.9)(u), "#FFFFFF"); }
    g.fillStyle = "#2A3A35"; g.fill(camino([[-31, -9], [0, -3], [32, -10], [0, 3]])); // el borde del cuello del tenis
  }
  g.restore();
}

// ---------------------------------------------------------------- el personaje de frente
const ESQ = { hombro: [TORSO.hombro.x, TORSO.hombro.y], cadera: [TORSO.cadera.x, TORSO.cadera.y], cuello: TORSO.clavicula.y };
const rota = ([x, y], a) => { const c = Math.cos(a * RAD), s = Math.sin(a * RAD); return [x * c - y * s, x * s + y * c]; };
function deFrente(g, po, f, look, o) {
  const d = [po.x ?? 0, po.y ?? 0], tr = po.torso ?? 0, H = [-1, 1].map((s) => suma(rota([s * ESQ.cadera[0], 0], po.cadera ?? 0), d));
  const Sh = [-1, 1].map((s, i) => suma(rota([s * (ESQ.hombro[0] - 4 * (po.hombros?.[i] ?? 0) / 30), ESQ.hombro[1] - (po.hombros?.[i] ?? 0) - 3 * o.aire], tr), d)), br = po.brazos, pi = po.piernas;
  const E = br.map((b, i) => pol(Sh[i], (i ? 1 : -1) * b.h, BRAZO.humero * (b.lh ?? 1))), W = br.map((b, i) => pol(E[i], (i ? 1 : -1) * b.c, BRAZO.antebrazo * (b.lc ?? 1)));
  const K = pi.map((b, i) => pol(H[i], (i ? 1 : -1) * b.h, PIERNA.femur * (b.lh ?? 1))), T = pi.map((b, i) => pol(K[i], (i ? 1 : -1) * b.r, PIERNA.tibia * (b.lc ?? 1))), M = [];
  const en = (x, y, r) => [...suma(rota([x, y], tr), d), r || 0], Mg = [0, 1].map((i) => mangaForma(Sh[i], E[i], i ? 1 : -1)); let todo;
  const pon = (i) => { const s = i ? 1 : -1, b = br[i]; M[i] = brazo(g, Sh[i], E[i], W[i], s, look, { biceps: b.biceps, mano: { tipo: b.mano ?? "relajada", pulgar: (b.pulgar ?? -1) * s, giro: s * (b.m ?? 0), tam: b.tam, dentro: o.agarra(i) } }); if (!SIL) { const { q, fy } = Mg[i]; g.save(); g.clip(camino([q(-60, 100), q(60, 100), q(60, 150), q(-60, 150)])); toque(g, ...q(4, 122).slice(0, 2), 50, 17, look.piel[2], 0.6, -Math.atan2(E[i][0] - Sh[i][0], E[i][1] - Sh[i][1])); g.restore(); } manga(g, Mg[i], look, en, todo ?? Mg[i]); };
  for (const i of [0, 1]) { piernaFrente(g, H[i], K[i], T[i], i ? 1 : -1, look); pieFrente(g, T[i], i ? 1 : -1, look, { ang: pi[i].pie ?? 0, cae: pi[i].cae ?? 0, tam: pi[i].tam ?? 1 }); }
  pantalonetaFrente(g, H, K, look);
  const cab = suma(rota([0, CABEZA.centro - 2 * o.aire - ((po.hombros?.[0] ?? 0) + (po.hombros?.[1] ?? 0)) * 0.1], tr), d), an = (po.cabeza ?? 0) + tr * 0.4;
  for (const i of [0, 1]) if (br[i].atras) pon(i);
  cuelloAtras(g, look, en);
  g.save(); g.translate(...cab); g.rotate((an * 0.4 + tr * 0.6) * RAD); cuello(g, look, f.gira[0] * 20, f.abre * 8 + f.gira[1] * 6); g.restore();
  todo = torsoFrente(g, look, o.aire, en, Mg.filter((_, i) => !br[i].atras));
  for (const i of [0, 1]) if (!br[i].atras && !br[i].encima) pon(i);
  const cuelloP = suma(rota([0, -520], tr), d); g.save(); g.translate(...cuelloP); g.rotate(an * RAD); g.translate(0, CABEZA.centro + 520); const pc = testa(g, f, look); g.restore();
  for (const i of [0, 1]) if (br[i].encima) pon(i);
  const enCab = ([x, y]) => suma(rota([x, y + CABEZA.centro + 520], an), cuelloP), P2 = (x, y) => en(x, y).slice(0, 2);
  return { cabeza: enCab([0, 0]), boca: enCab(pc.boca), nariz: enCab(pc.nariz), ojos: pc.ojos.map(enCab), frente: enCab(pc.frente), cuello: P2(0, -480), pecho: P2(0, -375), panza: P2(0, -170), cadera: d, caderas: H, hombro: Sh, codo: E, muneca: W, mano: M, rodilla: K, tobillo: T, pie: T.map(([x, y], i) => [x + (i ? 1 : -1) * 8, y + 55]) };
}

// ---------------------------------------------------------------- poses
// De frente, los ángulos se miden desde «colgando», hacia fuera del cuerpo: h hombro o cadera, c antebrazo, r pantorrilla.
// lh, lc: cuánto se ve del hueso cuando apunta hacia ti (1 entero, 0 de punta).
const brazoF = (h, c, o) => ({ h, c, ...o }), piernaF = (h, r, o) => ({ h, r, ...o });
export const POSES = {
  frente: {
    dePie: () => ({ cabeza: -1.5, gira: [0.12, 0], brazos: [brazoF(9, -1), brazoF(11, 2)], piernas: [piernaF(1, -1.5, { pie: 3 }), piernaF(4.5, -1, { pie: -8 })] }),
  },
};
export const mezPose = (a, b, u) => mezTodo(a, b, u);

// ---------------------------------------------------------------- lo que se usa
const parpadea = (t) => { const n = Math.floor(t / 3.1), t0 = n * 3.1 + 1.1 + 1.3 * k.azar(n * 7 + 5)(), u = Math.abs(t - t0) / 0.09; return u > 1 ? 0 : 1 - u * u; };
export function persona(g, { x = 540, y = 1000, e = 1, mira = 1, vista = "frente", pose, cara: f = CARAS.neutral, look = LOOKS.codigo, t = 0, vida = 1, aire, agarra = {}, detras, delante } = {}) {
  const E = e * (look.talla ?? 1), T0 = g.getTransform(), b = vida && !SIL ? 1 - parpadea(t) : 1, resp = aire ?? vida * (0.5 - 0.5 * Math.cos((t * 6.2832) / 3.4)), po = pose ?? POSES[vista].dePie(t);
  const fc = { ...f, t, ojos: f.ojos.map((v) => v * b), gira: [(f.gira[0] + (po.gira?.[0] ?? 0)) * 1, f.gira[1] + (po.gira?.[1] ?? 0)] };
  const en = ([px, py]) => ({ x: x + mira * E * px, y: y + E * py });
  const o = { aire: resp, agarra: (i) => { const fn = agarra[i ? "der" : "izq"]; return fn && !SIL ? (gg) => { const q = gg.getTransform(), m = { x: q.a * 0 + q.c * 54 + q.e, y: q.b * 0 + q.d * 54 + q.f, ang: Math.atan2(q.b, q.a), e: E }; gg.save(); gg.setTransform(T0); const d = T0.a * T0.d - T0.b * T0.c || 1, dx = m.x - T0.e, dy = m.y - T0.f; fn(gg, { ...m, x: (T0.d * dx - T0.c * dy) / d, y: (T0.a * dy - T0.b * dx) / d }); gg.restore(); } : undefined; } };
  detras?.(g);
  g.save(); g.translate(x, y); g.scale(mira * E, E); const r = deFrente(g, po, fc, look, o); g.restore();
  const p = Object.fromEntries(Object.entries(r).map(([q, v]) => [q, Array.isArray(v[0]) ? v.map(en) : Array.isArray(v) ? en(v) : v]));
  p.mano = r.mano.map((m) => ({ ...en([m.x, m.y]), ang: mira * m.ang })); p.e = E;
  delante?.(g, p); return p;
}

export function cabezaFrente(g, { cara: f = CARAS.neutral, look = LOOKS.codigo } = {}) { cuello(g, look, f.gira[0] * 20, f.abre * 8); return testa(g, f, look); }

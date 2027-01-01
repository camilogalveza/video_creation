// El personaje de Código Fit y sus amigos (pieza). EN OBRAS.
import { Path2D, PathOp } from "@napi-rs/canvas";
import * as k from "#kit";
import { PAL } from "#piezas/pintura.js";

const { mez } = k;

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
  const v = haciaAqui(g), [ox, oy] = v(dx * W, dy * W), n = Math.max(3, Math.min(26, Math.round((W * v.e) / 3))), a = 1 - Math.pow(1 - Math.min(0.97, al), 1 / n);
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
  const [x0, y0, x1, y1] = op.caja ?? forma.getBounds(), w = x1 - x0, h = y1 - y0, tam = Math.min(w, h), v = haciaAqui(g), H = op.hondo ?? tam * 0.3;
  const [lx, ly] = v(-0.2 * w, -0.3 * h), cx = (x0 + x1) / 2 + lx, cy = (y0 + y1) / 2 + ly;
  const b = g.createRadialGradient(cx, cy, tam * 0.05, cx, cy, Math.max(w, h) * (op.radio ?? 0.85));
  b.addColorStop(0, tono(M, L, op.luz ?? 0.7)); b.addColorStop(0.42, M); b.addColorStop(1, tono(M, S, op.oscuro ?? 0.6));
  g.fillStyle = b; g.fill(forma);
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
const NEUTRA = { ojos: [1, 1], bajo: [0.12, 0.12], mira: [0, 0], pupila: 1, cejas: [0, 0], frunce: [0, 0], arco: [0, 0], boca: 1, sube: 0.25, abre: 0, redonda: 0, sesgo: 0, dientes: 1, juntos: 0, lengua: 1, infla: 0, rubor: 0.4, gira: [0, 0] };
const cara = (o) => ({ ...NEUTRA, ...o });
export const CARAS = {
  neutral: cara({}),
  feliz: cara({ sube: 0.8, bajo: [0.3, 0.3], boca: 1.15, cejas: [0.35, 0.15], sesgo: 0.2 }),
  sonrisaGrande: cara({ sube: 1, abre: 0.75, bajo: [0.45, 0.45], boca: 1.3, cejas: [0.5, 0.5], rubor: 0.55 }),
};

// ---------------------------------------------------------------- looks
export const LOOKS = {
  codigo: { piel: PAL.piel, pelo: ["#8A5A3C", "#2E1B14", "#120907"], iris: ["#D08A44", "#7A431F", "#2B130B"], labios: "#C4614F" },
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
  const i = s < 0 ? 0 : 1, a = f.ojos[i], b = f.bajo[i], [mx, my] = f.mira, X = 41, Y = -5;
  const q = (x, y, dz = 0) => P(s * (X + x), Y + y, dz); // x: hacia fuera de la cara
  const us = [0, 0.22, 0.52, 0.8, 1], xs = [-21, -11.5, 2, 14, 21.5];
  const abajo = [4.5, 13, 16.5, 11, -1.5], alzado = [4.5, 0.5, -3, -2.5, -0.5], arriba = [4.5, -12.5, -19.5, -14.5, -1.5];
  const B = abajo.map((v, j) => mez(v, alzado[j], b)), T = arriba.map((v, j) => mez(B[j], v, a));
  const top = xs.map((x, j) => q(x, T[j])), bot = xs.map((x, j) => q(x, B[j]));
  const blanco = camino([[...top[0], 0.7], top[1], top[2], top[3], [...top[4], 0.7], bot[3], bot[2], bot[1]]);
  // el párpado: del pliegue al borde del ojo
  const pl = [2, -17.5, -25.5, -20, -3.5].map((v, j) => v - 1.5 * Math.max(0, a - 1) * 4 + (1 - a) * [0, 2, 4, 3, 0][j]);
  const parp = camino([[...q(-22, 3), 0.7], q(-13, pl[1]), q(2, pl[2]), q(16, pl[3]), [...q(24, -3), 0.7], top[3], top[2], top[1]]);
  const [Lp, Mp, Sp] = look.piel;
  g.fillStyle = tono(Mp, Lp, 0.45); g.fill(parp);
  if (a > 0.05) {
    g.save(); g.clip(blanco);
    const [cx, cy] = q(0, -2), gb = g.createLinearGradient(0, cy - 20, 0, cy + 18); gb.addColorStop(0, "#C9C2C4"); gb.addColorStop(0.4, "#F4F1EE"); gb.addColorStop(1, "#FFFFFF"); g.fillStyle = gb; g.fill(blanco);
    toque(g, ...q(-22, 5), 11, 9, "#E58C7C", 0.55); toque(g, ...q(23, 0), 10, 12, "#B98A80", 0.45);
    // el iris
    const [ix, iy] = q(mx * s * 8 - 0.5, -1.5 + my * 7, 3), r = 14.2, ap = 1 - 0.14 * Math.abs(mx), [I0, I1, I2] = look.iris;
    g.save(); g.translate(ix, iy); g.scale(ap, 1);
    const gi = g.createRadialGradient(0, 4, 1, 0, 0, r); gi.addColorStop(0, I0); gi.addColorStop(0.45, tono(I0, I1, 0.6)); gi.addColorStop(0.8, I1); gi.addColorStop(1, I2);
    g.fillStyle = gi; g.beginPath(); g.arc(0, 0, r, 0, 6.2832); g.fill();
    g.strokeStyle = A(I0, 0.35); g.lineWidth = 0.7; g.beginPath(); for (let j = 0; j < 26; j++) { const an = (j / 26) * 6.2832, r0 = 8 + (j % 3), r1 = 12.6; g.moveTo(Math.cos(an) * r0, Math.sin(an) * r0); g.lineTo(Math.cos(an) * r1, Math.sin(an) * r1); } g.stroke();
    toque(g, 1, 8, 9, 5, "#FFC27A", 0.55);
    g.fillStyle = "#140A08"; g.beginPath(); g.arc(0, 0, 7 * f.pupila, 0, 6.2832); g.fill();
    g.restore();
    // la sombra del párpado sobre el ojo
    g.save(); g.translate(0, 0); const gs = g.createLinearGradient(0, top[2][1] - 1, 0, top[2][1] + 14); gs.addColorStop(0, "rgba(40,16,14,0.62)"); gs.addColorStop(0.5, "rgba(60,24,20,0.22)"); gs.addColorStop(1, "rgba(60,24,20,0)"); g.fillStyle = gs; g.fill(blanco); g.restore();
    // los brillos: siempre arriba a la izquierda
    g.fillStyle = "rgba(255,255,255,0.97)"; g.beginPath(); g.ellipse(ix - 5, iy - 5.5, 4.4, 5, 0.3, 0, 6.2832); g.fill();
    g.fillStyle = "rgba(255,255,255,0.7)"; g.beginPath(); g.arc(ix + 5.5, iy + 6, 2, 0, 6.2832); g.fill();
    g.restore();
  }
  // las pestañas: la línea de arriba, gruesa hacia fuera; la de abajo, apenas
  const pe = tono(look.pelo[1], "#1A0C08", 0.4);
  pincelada(g, [q(-20.5, T[0] - 0.5), top[1], top[2], top[3], q(24, mez(B[4], T[4], a) - 1.6)], (u) => (look.pestana ?? 4.3) * lomo(0.5, 0.74, 0.8)(u), pe, 30);
  pincelada(g, [bot[1], bot[2], bot[3], bot[4]], (u) => 2 * lomo(0.6, 0.8)(u), A("#6E3222", 0.6));
  // el pliegue del párpado
  pincelada(g, [q(-15, pl[1] + 1), q(2, pl[2]), q(17, pl[3]), q(26, -7)], 2.3, A(Sp, 0.62));
}

function ceja(g, P, s, f, look) {
  const i = s < 0 ? 0 : 1, y0 = -40 - 9 * f.cejas[i], fr = f.frunce[i], ar = f.arco[i], q = (x, y) => P(s * (41 + x), y0 + y, 5), [L, C, S] = look.pelo, W = look.ceja ?? 11.5;
  const M = [[-27, 4 - 7 * fr], [-10, -2.5 - 3.5 * fr - 2 * ar], [8, -6 + 1 * fr - 5 * ar], [23, -2 + 2.5 * fr - 2 * ar], [33, 6 + 3 * fr]].map(([x, y]) => q(x + fr * 1.5, y));
  const p = pincelada(g, M, (u) => W * lomo(0.16, 0.24, 0.62)(u), null, 30);
  g.fillStyle = tono(C, S, 0.1); g.fill(p);
  // los pelos: nacen abajo y se peinan hacia fuera
  g.save(); g.lineCap = "round"; const r = k.azar(s > 0 ? 21 : 12);
  for (let j = 0; j < 26; j++) { const u = j / 26, x = mez(-26, 19, u), m = [4 - 7 * fr, -2.5 - 3.5 * fr - 2 * ar, -6 + fr - 5 * ar, -2 + 2.5 * fr - 2 * ar, 6 + 3 * fr], v = Math.min(3.999, ((x + 27) / 60) * 4), n = Math.floor(v), y = mez(m[n], m[n + 1], v - n), h = W * 0.5 * (1 - 0.6 * u), a = q(x + fr * 1.5, y + h * (0.9 - r() * 1.1)), b = q(x + fr * 1.5 + 4 + 5 * u + 2 * r(), y - h * (1.05 - 1.5 * u) + r() * 1.5); g.strokeStyle = r() < 0.38 ? A(L, 0.55) : A(tono(C, S, 0.35), 0.9); g.lineWidth = 0.9 + r() * 0.5; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo((a[0] + b[0]) / 2 - s, (a[1] + b[1]) / 2 - 1.4, ...b); g.stroke(); }
  g.restore();
}

function boca(g, P, f, look) {
  const w = 27 * f.boca * (1 - 0.5 * f.redonda), s = f.sube, h = f.abre * 36, r = f.redonda, Y = 75, q = (x, y, dz = 4) => P(x, Y + y, dz), [Lp, Mp, Sp] = look.piel;
  const yL = -s * 9 + 5 * f.sesgo, yR = -s * 9 - 5 * f.sesgo, yt = s * 5 - h * 0.2, yb = yt + h;
  const L = q(-w, yL), R = q(w, yR);
  if (h < 1.2) {
    const my = (x) => (x < 0 ? mez(yt, yL, Math.pow(-x, 1.7)) : mez(yt, yR, Math.pow(x, 1.7))), eje = [-1, -0.55, 0, 0.55, 1].map((x) => q(x * w, my(x))), vol = look.labio ?? 1;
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
  const arr = [[-w * 0.58, mez(yL, yt, 0.8)], [0, yt], [w * 0.58, mez(yR, yt, 0.8)]], aba = [[w * 0.68, mez(yR, yb, 0.74)], [0, yb], [-w * 0.68, mez(yL, yb, 0.74)]];
  const f1 = [[-w, yL, 0.75], ...arr, [w, yR, 0.75], ...aba].map(([x, y, e]) => [...q(x, y), e || 0]);
  const hueco = camino(f1), b = hueco.getBounds();
  // el labio de abajo y su sombra
  toque(g, ...q(0, yb + 13), w * 0.6, 6, Sp, 0.4);
  const vol = look.labio ?? 1, lab = camino([[...q(-w * 1.05, yL - 0.5), 0.6], q(-w * 0.5, mez(yL, yt, 0.72) - 5 * vol), q(0, yt - 3.6 * vol), q(w * 0.5, mez(yR, yt, 0.72) - 5 * vol), [...q(w * 1.05, yR - 0.5), 0.6], q(w * 0.74, mez(yR, yb, 0.76) + 4.2 * vol), q(0, yb + 6.6 * vol), q(-w * 0.74, mez(yL, yb, 0.76) + 4.2 * vol)]);
  const [, l0] = q(0, yt - 5), [, l1] = q(0, yb + 7), gl = g.createLinearGradient(0, l0, 0, l1); gl.addColorStop(0, tono(look.labios, Mp, 0.45)); gl.addColorStop(0.3, tono(look.labios, Sp, 0.25)); gl.addColorStop(0.8, look.labios); gl.addColorStop(1, tono(look.labios, Mp, 0.5)); g.fillStyle = gl; g.fill(lab);
  toque(g, ...q(-5, yb + 2.8), w * 0.42, 2.3, "#FFE6D8", 0.75);
  const gr = g.createLinearGradient(0, b[1], 0, b[3]); gr.addColorStop(0, "#3A0D12"); gr.addColorStop(1, "#7A1F26"); g.fillStyle = gr; g.fill(hueco);
  g.save(); g.clip(hueco);
  const [tx, ty] = q(0, yb + h * 0.06); g.fillStyle = "#E36B66"; g.beginPath(); g.ellipse(tx, ty, w * 0.62, h * 0.42, 0, 0, 6.2832); g.fill(); toque(g, tx - 3, ty - h * 0.2, w * 0.4, h * 0.16, "#FFC1B4", 0.7);
  const dh = Math.min(12.5, 4 + h * 0.3), D = camino([[...q(-w * 0.98, yL - 3), 0.6], q(0, yt - 6), [...q(w * 0.98, yR - 3), 0.6], q(w * 0.6, mez(yR, yt, 0.8) + dh * 0.86), q(0, yt + dh), q(-w * 0.6, mez(yL, yt, 0.8) + dh * 0.86)]);
  g.fillStyle = "#FFFDF7"; g.fill(D); g.save(); g.clip(D); g.strokeStyle = "rgba(150,120,110,0.28)"; g.lineWidth = 0.9; for (const x of [-0.62, -0.38, -0.18, 0, 0.18, 0.38, 0.62]) { const a = q(x * w, yt - 8), c = q(x * w * 0.97, yt + dh + 3); g.beginPath(); g.moveTo(...a); g.lineTo(...c); g.stroke(); } g.restore();
  toque(g, L[0], L[1], 13, 16, "#3A0D12", 0.75); toque(g, R[0], R[1], 13, 16, "#3A0D12", 0.75); toque(g, ...q(0, yt - 3), w, 5, "#3A0D12", 0.4);
  g.restore();
  for (const [sg, y] of [[-1, yL], [1, yR]]) pincelada(g, [q(sg * (w + 1), y - 5), q(sg * (w + 4.5), y - 1), q(sg * (w + 3), y + 4)], (u) => 2 * Math.sin(Math.PI * u), A("#7A2C22", 0.7));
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

function oreja(g, s, gx, look) {
  const [L, M, S] = look.piel, w = 1 - s * gx * 0.55, x0 = s * 86;
  g.save(); g.translate(x0, 4); g.scale(s * Math.max(0.25, w), 1);
  const p = camino([[-4, -26], [8, -30], [19, -24], [22, -9], [18, 8], [12, 22], [4, 29], [-4, 24]]);
  pinta(g, p, [tono(L, "#FFB199", 0.3), tono(M, "#E07A55", 0.25), S], { hondo: 9, contra: s > 0 ? 0.8 : 0, claro: 0.5 });
  pincelada(g, [[0, -20], [9, -23], [15.5, -15], [14.5, -2], [10, 9]], (u) => 3.4 * Math.sin(Math.PI * (0.1 + 0.8 * u)), A(S, 0.6));
  g.fillStyle = A(S, 0.75); g.fill(camino([[0, -8], [6, -11], [9.5, -4], [7, 5], [1, 8]]));
  pincelada(g, [[11, -14], [4, -12], [1, -4]], (u) => 2.4 * Math.sin(Math.PI * u), A(L, 0.7));
  g.restore();
}

// Un mechón: por unos puntos, de la raíz a la punta; ancho, el máximo. masa: lo que ya hay pintado de pelo (su sombra solo
// cae ahí). Devuelve la masa con él dentro.
function mechon(g, pts, ancho, [L, M, S], { luz = 1, sombra = 0.6, cae = [2.6, 3], rayas = 2, raiz = 0.12, masa } = {}) {
  const w = (u) => ancho * (u < 0.34 ? mez(raiz, 1, Math.sin((u / 0.34) * 1.5708)) : Math.pow(Math.max(0, 1 - (u - 0.34) / 0.66), 0.7)), forma = pincelada(g, pts, w);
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
const PELOS = {
  // corto a los lados (se borra hacia la patilla) y largo arriba, peinado hacia arriba y a la derecha
  codigo: {
    lados(g, P, look) {
      const [L, M, S] = look.pelo;
      for (const s of [-1, 1]) {
        const q = (x, y, z, r) => [...P.en(s * x, y, z), r || 0];
        const p = camino([q(56, -96, 40, 0.5), q(70, -76, 42), q(76, -58, 40), q(78, -40, 38), q(79, -20, 36), q(82, 2, 28), q(85.5, 13, 20, 0.6), q(88, -2, 10), q(90, -20, 0), q(95.5, -36, 0), q(96, -60, 0), q(91, -88, 0), q(76, -110, 10, 0.4)]);
        const gr = g.createLinearGradient(0, -84, 0, 13); gr.addColorStop(0, tono(M, S, 0.35)); gr.addColorStop(0.42, tono(M, S, 0.1)); gr.addColorStop(0.74, A(M, 0.72)); gr.addColorStop(1, A(M, 0)); g.fillStyle = gr; g.fill(p);
        g.save(); g.clip(p); const r = k.azar(s > 0 ? 8 : 3); g.lineCap = "round";
        for (let i = 0; i < 90; i++) { const y = mez(-96, 4, r()), [x] = q(76 + r() * 20, y, 18), l = 5 + r() * 5, al = 1 - 0.8 * k.tramo(y, -30, 6); g.strokeStyle = r() < 0.4 ? A(L, 0.4 * al) : A(S, 0.5 * al); g.lineWidth = 0.7 + r() * 0.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s * (0.4 + r() * 1.4), y + l); g.stroke(); }
        g.restore();
        if (s > 0) contraluz(g, p, 0.55, 1.1, camino([[90, -110, 1], [120, -110, 1], [120, -26, 1], [88, -26, 1]]));
      }
    },
    arriba(g, P, look) {
      const [L, M, S] = look.pelo, q = (x, y, z) => P.en(x, y, z);
      let masa = camino([q(-80, -72, 40), q(-92, -92, 10), q(-85, -121, 0), q(-56, -142, 0), q(-12, -150, 0), q(36, -148, 0), q(72, -134, 0), q(93, -108, 0), q(93, -84, 14), q(78, -76, 42), q(60, -88, 60), q(30, -97, 70), q(0, -99, 72), q(-32, -96, 70), q(-58, -87, 60)]);
      // el cuero cabelludo: una sombra de pelo que se borra en la frente
      g.save(); const nac = camino([q(-84, -56, 34), q(-70, -74, 52), q(-40, -87, 66), q(0, -91, 72), q(34, -88, 68), q(66, -77, 54), q(84, -58, 34), q(90, -110, 0), q(0, -140, 0), q(-90, -110, 0)]); g.filter = `blur(${(2.2 * haciaAqui(g).e).toFixed(1)}px)`; g.fillStyle = A(tono(M, S, 0.3), 0.9); g.fill(nac); g.restore();
      g.fillStyle = tono(M, S, 0.5); g.fill(masa);
      const m = (a, w, o) => { masa = mechon(g, a.map((c, j) => q(c[0], c[1], c[2] ?? [70, 58, 30, 8][j])), w, look.pelo, { ...o, masa }); };
      // atrás: la coronilla, con algún remolino suelto
      m([[-34, -138, 0], [-34, -154, -6], [-19, -165, -8]], 11, { luz: 0.7, rayas: 1 }); m([[2, -146, 0], [10, -160, -6], [28, -165, -8]], 10, { luz: 0.6, rayas: 1 });
      m([[-64, -92, 10], [-74, -120, 0], [-48, -145, 0], [-12, -156, 0]], 30, { luz: 0.8, raiz: 0.6 }); m([[-30, -104, 10], [-26, -138, 0], [8, -156, 0], [46, -160, 0]], 32, { luz: 0.8, raiz: 0.6 }); m([[14, -104, 10], [26, -138, 0], [58, -151, 0], [92, -141, 0]], 32, { luz: 0.7, raiz: 0.6 }); m([[46, -96, 10], [66, -120, 0], [90, -121, 0], [106, -102, 0]], 27, { luz: 0.6, raiz: 0.6 });
      // delante: del nacimiento, hacia arriba y a la derecha
      m([[76, -62, 44], [88, -80, 34], [98, -84, 16], [107, -71, 6]], 16, { luz: 0.6 });
      m([[66, -71, 54], [70, -100, 48], [88, -110, 20], [104, -95, 6]], 25, { luz: 0.7 });
      m([[46, -79], [44, -112], [68, -128], [96, -117]], 30, { luz: 0.85 });
      m([[23, -84], [13, -118], [38, -140], [77, -136]], 32, { luz: 0.95 });
      m([[-2, -86], [-20, -118], [4, -144], [48, -148]], 33, { luz: 1.05 });
      m([[-27, -84], [-49, -111], [-31, -140], [10, -150]], 32, { luz: 1.15 });
      m([[-50, -77], [-74, -101], [-63, -129], [-28, -144]], 30, { luz: 1.2 });
      m([[-69, -65, 56], [-88, -85, 44], [-83, -109, 22], [-58, -131, 6]], 22, { luz: 1.1 });
      // un mechón rebelde
      m([[10, -92, 74], [-4, -88, 78], [-15, -76, 80], [-17, -61, 80]], 8.5, { luz: 0.8, rayas: 1, sombra: 0 });
      g.save(); g.clip(masa); g.globalCompositeOperation = "screen"; toque(g, ...q(-28, -122, 40), 64, 15, L, 0.4, -0.22); toque(g, ...q(44, -122, 40), 48, 13, L, 0.18, 0.2); g.restore();
      contraluz(g, masa, 0.65, 1.1, camino([[10, -175, 1], [150, -175, 1], [150, -40, 1], [93, -40, 1], [93, -78, 1], [70, -100, 1], [10, -146, 1]]));
    },
  },
};

export function cabezaFrente(g, { cara: f = CARAS.neutral, look = LOOKS.codigo } = {}) {
  const P = giro(f.gira), [gx, gy] = f.gira, [L, M, S] = look.piel, jaw = f.abre * 8, ch = gx * 9, inf = f.infla * 7, pelo = PELOS[look.corte ?? "codigo"];
  pelo.detras?.(g, P, look);
  // el cuello
  const cu = camino([[-44, 50, 1], [44, 50, 1], [44, 112], [50, 146], [66, 172, 1], [-66, 172, 1], [-50, 146], [-44, 112]]);
  pinta(g, cu, look.piel, { hondo: 20, contra: 0.7, claro: 0.2 });
  g.save(); g.clip(cu); toque(g, 8 + ch, 112 + jaw, 78, 46, S, 0.95); toque(g, 8 + ch, 108 + jaw, 60, 28, tono(S, "#3A140C", 0.5), 0.7); g.restore();
  oreja(g, -1, gx, look); oreja(g, 1, gx, look);
  // la cara
  const forma = camino(espejo([[0, -112], [44, -106], [75, -80], [87, -42], [88, -6], [86 + inf, 26], [78 + inf, 56], [61 + inf * 0.4, 84 + jaw * 0.6], [39, 105.5 + jaw], [18, 117.5 + jaw], [0, 119.5 + jaw]]).map(([x, y]) => [x + ch * k.tramo(y, -20, 110), y + gy * 4 * k.tramo(y, 0, 120)]));
  const b = g.createRadialGradient(-30, -34, 8, -22, -24, 172); b.addColorStop(0, tono(M, L, 0.92)); b.addColorStop(0.25, tono(M, L, 0.66)); b.addColorStop(0.5, tono(M, L, 0.22)); b.addColorStop(0.72, tono(M, S, 0.2)); b.addColorStop(1, tono(M, S, 0.72));
  g.fillStyle = b; g.fill(forma);
  g.save(); g.clip(forma);
  for (const s of [-1, 1]) { toque(g, ...P(s * 39, -15), 33, 24, "#A8512F", 0.32); toque(g, ...P(s * 19, -20), 12, 17, "#8C3F24", 0.3); toque(g, ...P(s * 55, 37), 38, 29, "#F0583E", 0.5 * f.rubor); toque(g, ...P(s * 57 - 3, 15), 24, 11, L, s < 0 ? 0.6 : 0.35, -s * 0.35); toque(g, ...P(s * 72, 58), 18, 30, S, 0.22, s * 0.35); }
  toque(g, ...P(-3, 107 + jaw), 20, 11, L, 0.55); toque(g, ...P(0, 58), 5, 9, "#A8512F", 0.2);
  toque(g, 8, -78, 84, 26, "#7A3218", 0.5); // la sombra que echa el pelo
  g.restore();
  filo(g, forma, S, 0.5, 15, -0.6, -0.75); contraluz(g, forma, 0.75, 1.2);
  nariz(g, P, look);
  ojo(g, P, -1, f, look); ojo(g, P, 1, f, look);
  boca(g, P, f, look);
  pelo.lados(g, P, look);
  ceja(g, P, -1, f, look); ceja(g, P, 1, f, look);
  pelo.arriba(g, P, look);
}

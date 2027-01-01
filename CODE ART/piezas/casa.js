// La lata de refresco sin marca (pieza): aluminio de verdad, con su anilla que se abre, su hielo, sus gotas y su gas.
//   import { lata, latita, LATITA_ALTO } from "#piezas/casa.js";
//   lata(g, { x: 540, y: 1500, e: 1, ang: 0, abierta: 0, frio: 1, t });
// (x, y): el centro de su base (o su centro, con ancla: "centro"); e = 1: 900 de alto · abierta: 0 cerrada a 1 abierta · frio: 0 a 1, las gotas
// gas: segundos desde que se abrió (-1, nada): el «psst» · sombra: 0, sin sombra
//   latita(g, x, y, e, ang, ap);   la misma, pequeña (LATITA_ALTO, 176 px) y ya pintada, para apilar por decenas; (x, y): su base; ap: cuánto se aplasta
import { Path2D } from "@napi-rs/canvas";
import * as k from "#kit";
import { PAL, volumen, tubo, sombraSuelo, suaviza } from "#piezas/pintura.js";

const { mez, tramo, suave, azar, lienzo, fijar, redondo } = k;
const lim = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const paso = (a, b, x) => { const u = lim((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const RAD = Math.PI / 180;

// ---------------------------------------------------------------- el horno: lo que se pinta píxel a píxel, una sola vez
// hornea(w, h, f, aa): f(x, y, o) deja en o el color en luz lineal [r, g, b] y la opacidad o[3]; aa × aa muestras por píxel (un
// número, o una función de x, y: más en los bordes, una en lo liso).
const CURVA = (() => { const c = new Float32Array(4097); for (let i = 0; i <= 4096; i++) { const v = 1 - Math.exp(-(i / 4096) * 6 * 1.15); c[i] = 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055); } return c; })();
const revela = (v) => CURVA[v <= 0 ? 0 : v >= 6 ? 4096 : (v * 682.6667) | 0];
function hornea(w, h, f, aa = 2) {
  const l = lienzo(w, h), W = l.width, H = l.height, c = l.getContext("2d"), im = c.createImageData(W, H), d = im.data, o = [0, 0, 0, 0], cuantas = typeof aa === "function" ? aa : () => aa;
  for (let y = 0, q = 0; y < H; y++) for (let x = 0; x < W; x++, q += 4) {
    const m = cuantas(x, y); let r = 0, v = 0, b = 0, a = 0;
    for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { o[3] = 0; f(x + (i + 0.5) / m, y + (j + 0.5) / m, o); if (o[3] > 0) { r += revela(o[0]) * o[3]; v += revela(o[1]) * o[3]; b += revela(o[2]) * o[3]; a += o[3]; } }
    if (a > 0) { d[q] = r / a; d[q + 1] = v / a; d[q + 2] = b / a; d[q + 3] = (255 * a) / (m * m); }
  }
  c.putImageData(im, 0, 0); l.datos = d; return fijar(l);
}
const lin = (h) => [1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });

// El estudio donde se retratan los objetos de mesa: una ventana grande a la izquierda, una tira de contraluz a la derecha
// (lima, la firma de la página), el techo suave y la mesa cálida abajo. az, el: hacia dónde se mira (grados); b: lo borroso.
const ventana = (x, c, w, s) => paso(c - w - s, c - w + s, x) * (1 - paso(c + w - s, c + w + s, x));
function estudio(az, el, b, o) {
  const cielo = paso(-30, 80, el), suelo = 1 - paso(-60, 5, el);
  const v = (0.05 + 0.27 * cielo) * (1 - 0.85 * ventana(az, -108, 16, 8 + b)) * (1 - 0.8 * ventana(az, 100, 22, 10 + b));
  // la ventana, con su travesaño (cuando el reflejo es nítido se nota; borroso, no)
  const raya = 1 - 0.75 * lim(1 - b / 9) * ventana(az, -52, 1.5, 1.5 + b), key = 4.2 * ventana(az, -58, 20, 2.5 + b) * ventana(el, 18, 78, 14 + b) * raya, rell = 0.17 * ventana(az, 40, 20, 18 + b) * ventana(el, 20, 60, 20), filo = 3.4 * ventana(az, 142, 8, 3 + b * 0.6) * ventana(el, 0, 70, 12);
  o[0] = v * 1.02 + 0.17 * suelo + key + rell + filo * 0.84; o[1] = v + 0.1 * suelo + key * 0.985 + rell * 0.96 + filo; o[2] = v * 0.98 + 0.045 * suelo + key * 0.95 + rell * 0.88 + filo * 0.56;
}

// ---------------------------------------------------------------- la cámara de los objetos de mesa
// Mira un poco desde arriba. Medidas en milímetros: X a la derecha, Y hacia arriba, Z hacia quien mira; el (0, 0, 0) es el
// centro de la base, donde apoya, y cae en el (0, 0) del dibujo. px: píxeles por milímetro.
function ojo(pic, Ym, px, D = 1100) {
  const s = Math.sin(pic * RAD), c = Math.cos(pic * RAD), C = [0, Ym + D * s, D * c], f = px * D;
  const crudo = (X, Y, Z) => { const dy = Y - C[1], dz = Z - C[2], z = -(dy * s + dz * c); return [(f * X) / z, (-f * (dy * c - dz * s)) / z]; };
  const [, y0] = crudo(0, 0, 0);
  return { C, s, c, f, y0, px, D, p: (X, Y, Z) => { const q = crudo(X, Y, Z); return [q[0], q[1] - y0]; }, rayo: (x, y, d) => { const a = x / f, b = -(y + y0) / f; d[0] = a; d[1] = -s + b * c; d[2] = -c - b * s; } };
}
// Dónde toca un rayo un sólido de revolución de perfil r(Y) entre Y0 e Y1. Devuelve el punto en P (y true) o false.
function tornea(C, d, R, Y0, Y1, r, P) {
  const A = d[0] * d[0] + d[2] * d[2], B = C[0] * d[0] + C[2] * d[2], c = C[0] * C[0] + C[2] * C[2] - R * R, D = B * B - A * c;
  if (D < 0) return false;
  const q = Math.sqrt(D); let s = (-B - q) / A, s1 = (-B) / A;
  if (d[1] < 0) s = Math.max(s, (Y1 - C[1]) / d[1]);
  const F = (s) => { const x = C[0] + d[0] * s, y = C[1] + d[1] * s, z = C[2] + d[2] * s; return y < Y0 || y > Y1 ? 1 : Math.hypot(x, z) - r(y); };
  if (F(s) > 1e-3) { const n = 26, h = (s1 - s) / n; let a = s, ok = false; for (let i = 0; i < n; i++) { const b = a + h; if (F(b) <= 0) { let lo = a, hi = b; for (let j = 0; j < 12; j++) { const m = (lo + hi) / 2; if (F(m) <= 0) hi = m; else lo = m; } s = hi; ok = true; break; } a = b; } if (!ok) return false; }
  P[0] = C[0] + d[0] * s; P[1] = C[1] + d[1] * s; P[2] = C[2] + d[2] * s; return true;
}

// ---------------------------------------------------------------- las gotas de agua fría
// Cada gota es una lente: por dentro se ve lo de detrás del revés, oscura arriba a la izquierda y encendida abajo a la
// derecha, con el reflejo de la ventana y su sombra debajo. fondo: la imagen horneada sobre la que van (para la refracción).
// gotas: [{ x, y, rx, ry, s }] en píxeles de esa imagen. Devuelve una capa transparente del mismo tamaño.
function rocio(fondo, gotas) {
  const { datos: D, width: W, height: H } = fondo, C = new Float32Array(W * H * 4), S = new Float32Array(W * H);
  const pon = (x0, y0, x1, y1, f) => { for (let y = Math.max(0, y0 | 0); y < Math.min(H, y1); y++) for (let x = Math.max(0, x0 | 0); x < Math.min(W, x1); x++) f(x, y, y * W + x); };
  for (const q of gotas) { // la sombra, corrida hacia abajo a la derecha
    const cx = q.x + q.rx * 0.22, cy = q.y + q.ry * 0.34, rx = q.rx * 1.16, ry = q.ry * 1.14;
    pon(cx - rx, cy - ry, cx + rx + 1, cy + ry + 1, (x, y, i) => { const d = Math.hypot((x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry); if (d < 1) S[i] = Math.max(S[i], 0.5 * (1 - paso(0.72, 1, d))); });
  }
  for (const q of gotas) {
    const { x: cx, y: cy, rx, ry, s } = q, m = Math.min(rx, ry), iy = lim(Math.round(cy), 0, H - 1); let ix = lim(Math.round(cx), 0, W - 1); while (ix !== W >> 1 && D[(iy * W + ix) * 4 + 3] < 250) ix += ix < W / 2 ? 1 : -1;
    const dentro = (iy * W + ix) * 4, borde = 0.75 / Math.max(1, m), o1 = 0.1 * Math.sin(s * 7), o2 = 0.07 * Math.sin(s * 13), f1 = s * 5, f2 = s * 11;
    pon(cx - rx * 1.25, cy - ry * 1.25, cx + rx * 1.25 + 1, cy + ry * 1.25 + 1, (x, y, i) => {
      const u0 = (x + 0.5 - cx) / rx, v0 = (y + 0.5 - cy) / ry, an = Math.atan2(v0, u0), k0 = 1 + o1 * Math.sin(2 * an + f1) + o2 * Math.sin(3 * an + f2) + (m > 9 ? 0.09 * v0 : 0), u = u0 / k0, v = v0 / k0, r = Math.hypot(u, v);
      const al = 1 - paso(1 - borde, 1 + borde, r); if (al <= 0) return;
      const hacia = (u * 0.55 + v * 0.835) / Math.max(r, 0.001), l = u * 0.55 + v * 0.835;
      // lo de detrás, del revés
      const sx = lim(Math.round(cx - u * rx * 1.5), 0, W - 1), sy = lim(Math.round(cy - v * ry * 1.7), 0, H - 1), j = (sy * W + sx) * 4, hay = D[j + 3] > 250;
      const base = hay ? j : dentro;
      let luz = 0.5 + 0.85 * paso(-0.95, 0.95, l); luz *= 1 - 0.5 * paso(0.7, 1, r) * paso(0.35, -0.7, hacia);
      const media = 0.93 * Math.exp(-Math.pow((r - 0.74) / 0.17, 2)) * paso(0.35, 1, hacia), blanco = m < 3 ? 0.9 * Math.exp(-(Math.pow(u + 0.32, 2) + Math.pow(v + 0.36, 2)) / 0.05) : 0.97 * (1 - paso(0.15, 0.24, Math.max(Math.abs(u * 0.9 + v * 0.35 + 0.42), Math.abs(v * 0.9 - u * 0.35 + 0.3) * 0.72)));
      const orla = 0.22 * paso(0.86, 0.99, r) * paso(-0.2, 0.7, hacia);
      for (let c = 0; c < 3; c++) { const b = D[base + c] * luz, w = b + (mez(D[base + c], 255, 0.62) - b) * media * 0.85; const z = w + (255 - w) * Math.min(1, blanco + orla); C[i * 4 + c] = mez(C[i * 4 + c], z, C[i * 4 + 3] > 0 ? al : 1); }
      C[i * 4 + 3] = Math.max(C[i * 4 + 3], al);
    });
  }
  const l = lienzo(W, H), c = l.getContext("2d"), im = c.createImageData(W, H), d = im.data;
  for (let i = 0; i < W * H; i++) { const a = C[i * 4 + 3], s = S[i] * (1 - a), t = a + s; if (t <= 0) continue; for (let n = 0; n < 3; n++) d[i * 4 + n] = (C[i * 4 + n] * a + (n === 0 ? 26 : 2) * s) / t; d[i * 4 + 3] = 255 * t; }
  c.putImageData(im, 0, 0); return fijar(l);
}
// Reparte gotas sin que se pisen por una pared redonda: [{ a (ángulo), h (altura), r }]. n: cuántas se intentan de cada tamaño.
function reparte(semilla, tamanos, h0, h1, R) {
  const z = azar(semilla), out = [], celda = 6, M = new Map(), id = (a, h) => `${Math.floor((a * R) / celda)},${Math.floor(h / celda)}`;
  for (const [n, r0, r1] of tamanos) for (let i = 0; i < n; i++) {
    const a = mez(-1.62, 1.62, z()), h = mez(h0, h1, z()), r = r0 + (r1 - r0) * Math.pow(z(), 1.7); let ok = true;
    const ci = Math.floor((a * R) / celda), cj = Math.floor(h / celda);
    for (let x = -1; x <= 1 && ok; x++) for (let y = -1; y <= 1 && ok; y++) for (const q of M.get(`${ci + x},${cj + y}`) || []) if (Math.hypot((q.a - a) * R, q.h - h) < (q.r + r) * 1.06) { ok = false; break; }
    if (!ok) continue; const q = { a, h, r, s: z() }; out.push(q); const c = id(a, h); if (!M.has(c)) M.set(c, []); M.get(c).push(q);
  }
  return out;
}

// ---------------------------------------------------------------- la lata
// el perfil de la pared: el fondo redondeado, el cuerpo recto, el cuello que se cierra y el borde
const perfilLata = (Y) => (Y < 12 ? 24.5 + 8.5 * Math.sqrt(Math.max(0, 1 - Math.pow((12 - Y) / 12, 2.2))) : Y < 104 ? 33 : Y < 118 ? 33 - 5.9 * paso(104, 118, Y) : 27.1 + 1.1 * Math.sqrt(Math.max(0, 1 - Math.pow((Y - 120) / 2.2, 2))));
// la tapa: a qué altura está a cada distancia del eje (el borde, el canal, la pestaña y el panel)
const perfilTapa = (r) => (r > 28.2 ? -99 : r > 25.6 ? 120 + 2 * Math.sqrt(Math.max(0, 1 - Math.pow((r - 26.9) / 1.35, 2))) : r > 24.4 ? mez(117.6, 120, paso(24.4, 25.6, r)) : r > 22.6 ? 117.6 + paso(23.6, 22.6, r) : 118.9 + 0.7 * Math.exp(-Math.pow((r - 21.3) / 0.7, 2)));
const ROJO = lin("#D5122B"), ROJO2 = lin("#8E0A1E"), CREMA = lin("#FFF1DA"), ORO = lin("#FFC36A");
// el dibujo: en el ángulo a (radianes, 0 = de frente) y la altura h, cuánto hay de crema, de oro y de rojo oscuro (0 a 1)
function dibujoLata(a, h, b) {
  const c = 50 + 17 * Math.sin(1.35 * a + 0.1) + 2.5 * Math.sin(3.1 * a + 0.6), w = 7.8 + 4.4 * Math.cos(1.5 * a - 0.5), d = Math.abs(h - c) - w, c2 = c - w - 3.2 - 1.3 * Math.sin(1.2 * a + 0.4);
  return [1 - paso(-b, b, d), 1 - paso(-b, b, Math.abs(h - c2) - 0.85), 1 - paso(-b, b, h - c)];
}
// Las que resbalan por una pared fría: ángulo, desfase, lo que tardan (s) y radio (mm). Por su camino no hay gotas grandes.
const RESBALAN = [[-0.62, 0.1, 9, 2.3], [0.42, 0.55, 11, 2.0], [0.05, 0.82, 13, 2.6], [-0.2, 0.33, 10, 1.7], [0.86, 0.7, 12, 2.1]];
const libre = (q, R) => q.r < 0.5 || RESBALAN.every(([a, , , r]) => Math.abs(q.a - a) * R > q.r + r * 0.75);
const LATAS = {}, ANILLA = 24 * RAD, CA = Math.cos(ANILLA), SA = Math.sin(ANILLA); // la boca mira a la derecha y un poco al frente
function lataHecha(px) {
  if (LATAS[px]) return LATAS[px];
  const O = ojo(20, 60, px), top = O.p(0, 122, -28.2)[1], bot = O.p(0, 0, 24.5)[1], m = 14, w = Math.ceil(66 * px * 1.04 + 2 * m), h = Math.ceil(bot - top + 2 * m), ox = w / 2, oy = m - top, C = O.C;
  const d = [0, 0, 0], P = [0, 0, 0], E = [0, 0, 0], E2 = [0, 0, 0], L = [-0.62, 0.46, 0.63], yTapa = O.p(0, 116.5, 28.4)[1] + 2;
  const img = hornea(w, h, (x, y, o) => {
    O.rayo(x - ox, y - oy, d);
    let nx, ny, nz, tapa = false, X, Y, Z;
    if (y - oy < yTapa) { // ¿la tapa? se busca su altura bajo el rayo
      let a = (122.2 - C[1]) / d[1]; const n = 40, dh = (114 - 122.2) / d[1] / n, sube = (s) => C[1] + d[1] * s - perfilTapa(Math.hypot(C[0] + d[0] * s, C[2] + d[2] * s));
      for (let i = 0; i <= n; i++, a += dh) if (sube(a + dh) <= 0) {
        let lo = a, hi = a + dh; for (let j = 0; j < 10; j++) { const q = (lo + hi) / 2; if (sube(q) <= 0) hi = q; else lo = q; }
        X = C[0] + d[0] * hi; Y = C[1] + d[1] * hi; Z = C[2] + d[2] * hi; const q = Math.min(28.14, Math.hypot(X, Z) || 1e-6), dr = (perfilTapa(q + 0.05) - perfilTapa(q - 0.05)) / 0.1, l = Math.hypot(1, dr);
        tapa = Y > (q > 28.1 ? 118.4 : 100); nx = (-dr * X) / q / l; ny = 1 / l; nz = (-dr * Z) / q / l; break;
      }
    }
    if (!tapa) { if (!tornea(C, d, 33, 0, 121, perfilLata, P)) return; [X, Y, Z] = P; const r = Math.hypot(X, Z), dr = (perfilLata(Math.min(120.9, Y + 0.05)) - perfilLata(Math.max(0, Y - 0.05))) / 0.1, l = Math.hypot(1, dr); nx = X / r / l; ny = -dr / l; nz = Z / r / l; }
    const dl = Math.hypot(d[0], d[1], d[2]), vx = -d[0] / dl, vy = -d[1] / dl, vz = -d[2] / dl, nv = Math.max(0.001, nx * vx + ny * vy + nz * vz);
    const rx = 2 * nv * nx - vx, ry = 2 * nv * ny - vy, rz = 2 * nv * nz - vz, az = Math.atan2(rx, rz) / RAD, el = Math.asin(lim(ry, -1, 1)) / RAD;
    const F = 0.065 + 0.935 * Math.pow(1 - nv, 5), nl = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]);
    o[3] = 1;
    if (tapa || Y > 118.3 || Y < 3.2) { // aluminio
      const q = Math.hypot(X, Z), plano = tapa && q < 22.6; estudio(az, el, plano ? 16 : 7, E);
      const v = (plano ? 0.72 + 1.1 * Math.pow(0.5 + 0.5 * Math.cos(2 * (Math.atan2(X, Z) + 0.75)), 3) : 1) * (tapa ? (q > 22.6 && q < 25.6 ? 0.42 : 1) : Y < 3.2 ? 0.5 : 0.35 + 0.6 * paso(118.3, 119.4, Y)), base = 0.2 + 0.5 * nl;
      for (let i = 0; i < 3; i++) o[i] = (E[i] * (0.78 + i * 0.025) + base * (0.36 + i * 0.02)) * v;
      return;
    }
    estudio(az, el, 1.2, E); estudio(az, el, 24, E2);
    const [cr, or, ab] = dibujoLata(Math.atan2(X, Z), Y, 0.09 + 0.05 / Math.max(0.2, nz)), dif = 0.2 + 0.1 * ny + 0.95 * nl;
    const som = mez(0.5, 1, paso(2, 28, Y)) * mez(1, 0.72, paso(100, 118, Y)) * mez(0.62, 1, paso(0.05, 0.5, nv));
    for (let i = 0; i < 3; i++) {
      const al = mez(mez(mez(ROJO[i], ROJO2[i], ab * 0.6), ORO[i], or), CREMA[i], cr);
      o[i] = (al * (dif + 0.14 * cr) * mez(1.1, 1.75, cr) + al * E2[i] * mez(mez(1.0, 0.9, or), 0.35, cr)) * som + (F + 0.014) * E[i] * mez(0.62, 1.12, paso(4, 104, Y));
    }
  }, (x, y) => (y - oy < yTapa + 3 * px || y > h - 20 * px || Math.abs(x - ox) > 29.5 * px ? 2 : 1));
  const pos = (q) => { const c = Math.cos(q.a), a = Math.sin(q.a), r = perfilLata(q.h) + q.r * 0.22, p = O.p(r * a, q.h, r * c); return { x: p[0] + ox, y: p[1] + oy, rx: Math.max(c, 0.42) * q.r * px, ry: q.r * 0.97 * px, s: q.s }; };
  const todas = reparte(7, [[26, 1.9, 3.1], [240, 1.0, 1.9], [950, 0.55, 1.05], [2800, 0.26, 0.5]], 5, 114, 33).filter((q) => libre(q, 33));
  return (LATAS[px] = { img, O, O9: ojo(20, 60, 9), ox, oy, w, h, capas: [[0, 0.52], [0.52, 1.05], [1.05, 9]].map(([a, b]) => rocio(img, todas.filter((q) => q.r >= a && q.r < b).map(pos))) });
}
// La anilla, la boca y lo que sale al abrir, en milímetros y con la misma cámara. u: 0 cerrada, 0,6 arriba del todo, 1 abierta.
function anilla(g, O, u) {
  const Y0 = 119, sube = 74 * suave(tramo(u, 0.05, 0.55)) - 62 * suave(tramo(u, 0.68, 1)), al = (2 + sube) * RAD, ab = suave(tramo(u, 0.3, 0.62)), ca = Math.cos(al), sa = Math.sin(al);
  const plano = (a, b, y = Y0) => O.p(a * CA - b * SA, y, a * SA + b * CA);                                              // a: hacia la boca; b: a lo ancho
  const tab = (a, b, c) => O.p(-CA * ca * a - SA * b + CA * sa * c, Y0 + 1.5 + sa * a + ca * c, -SA * ca * a + CA * b + SA * sa * c); // a: hacia el dedo; c: grueso
  const camino = (f, n = 110) => { const q = new Path2D(); for (let i = 0; i < n; i++) q.lineTo(...f((i / n) * 6.28319)); q.closePath(); return q; };
  const sup = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p);
  // la boca
  const boca = (r, dy = 0, da = 0) => camino((v) => plano(12.4 + da + 8.6 * r * sup(Math.cos(v), 0.9), 11 * r * sup(Math.sin(v), 0.9), Y0 + dy)), B = boca(1), [bx, by] = plano(12.4, 0);
  g.lineJoin = "round"; g.lineCap = "round";
  if (ab > 0) {
    g.save(); g.clip(B); const q = g.createLinearGradient(bx, by - 34, bx, by + 34); q.addColorStop(0, "#3a3f45"); q.addColorStop(0.3, "#17100d"); q.addColorStop(1, "#070302"); g.fillStyle = q; g.fill(B);
    g.fillStyle = "#2b0e06"; g.fill(boca(1.02, -7.5, -1)); g.strokeStyle = "rgba(224,132,58,0.55)"; g.lineWidth = 3; g.stroke(boca(0.96, -7.5, -1));                                            // el refresco, abajo
    const ga = 82 * ab * RAD, F = camino((v) => { const a = 8.6 * (1 + sup(Math.cos(v), 0.9)), b = 10.6 * sup(Math.sin(v), 0.9); return plano(3.8 + a * Math.cos(ga), b, Y0 - a * Math.sin(ga)); }), m = g.createLinearGradient(bx - 90, by, bx + 90, by); // la lengüeta que se hunde
    m.addColorStop(0, k.mezColor("#dfe4e8", "#1c1e21", ab * 0.9)); m.addColorStop(1, k.mezColor("#8e959c", "#090909", ab * 0.9)); g.fillStyle = m; g.fill(F); g.strokeStyle = `rgba(255,255,255,${0.6 * (1 - ab * 0.75)})`; g.lineWidth = 2; g.stroke(F);
    g.restore(); g.strokeStyle = "rgba(20,22,25,0.8)"; g.lineWidth = 3; g.stroke(B); g.save(); g.translate(0, 2.4); g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 1.8; g.stroke(B); g.restore();
  } else { g.strokeStyle = "rgba(40,45,50,0.6)"; g.lineWidth = 2.4; g.stroke(B); g.save(); g.translate(0, 2); g.strokeStyle = "rgba(255,255,255,0.6)"; g.lineWidth = 1.6; g.stroke(B); g.restore(); }
  // la anilla: su sombra en la tapa, el canto, la cara y el agujero del dedo
  const forma = (c, r = 1, corre = 0) => { const q = camino((v) => { const s = sup(Math.cos(v), 0.84), b = sup(Math.sin(v), 0.88); return tab(corre + 5.6 + 11.4 * r * s, 7.7 * r * b * (1 + 0.09 * s), c); }); q.addPath(camino((v) => tab(corre + 10.4 + (4.7 + (1 - r) * 6) * sup(Math.cos(-v), 0.85), (5 + (1 - r) * 6) * sup(Math.sin(-v), 0.85), c))); return q; };
  g.save(); g.fillStyle = `rgba(10,12,14,${0.5 - 0.2 * ab})`; g.filter = "blur(4px)"; const sm = camino((v) => { const a = 5.6 + 11.4 * sup(Math.cos(v), 0.78); return plano(-a * ca - 0.6 + 2 * sa, 7.7 * sup(Math.sin(v), 0.8) + 1.4 + 3 * sa, Y0); }); g.fill(sm); g.restore();
  for (let i = 0; i <= 7; i++) { g.fillStyle = k.mezColor("#4b5157", "#a8afb6", i / 7); g.fill(forma(-0.8 + i * 0.2), "evenodd"); }
  const p0 = tab(-6, -3, 0.8), p1 = tab(17, 3, 0.8), m = g.createLinearGradient(p0[0], p0[1], p1[0], p1[1]), gl = lim(0.35 + sa * 0.55);
  m.addColorStop(0, "#c3c9cf"); m.addColorStop(lim(gl - 0.22), "#9aa1a8"); m.addColorStop(gl, "#ffffff"); m.addColorStop(lim(gl + 0.2), "#aab1b8"); m.addColorStop(1, "#dfe4e8");
  g.fillStyle = m; g.fill(forma(0.8), "evenodd"); g.strokeStyle = "rgba(255,255,255,0.9)"; g.lineWidth = 2.2; g.stroke(forma(0.8));
  g.strokeStyle = "rgba(60,66,72,0.55)"; g.lineWidth = 2; g.stroke(forma(0.8, 0.84));
  const re = camino((v) => tab(2.7 * Math.cos(v), 2.7 * Math.sin(v), 1.3)), rc = tab(0, 0, 1.3), rg = g.createRadialGradient(rc[0] - 7, rc[1] - 4, 1, rc[0], rc[1], 26); rg.addColorStop(0, "#fff"); rg.addColorStop(0.5, "#a9b0b7"); rg.addColorStop(1, "#4c5258"); g.fillStyle = rg; g.fill(re); g.strokeStyle = "rgba(50,55,60,0.6)"; g.lineWidth = 1.6; g.stroke(re);
  return { boca: [bx, by] };
}

// Una gota grande que resbala: lo de detrás del revés (S: la imagen horneada) y encima su sombra y sus brillos.
let GOTA;
const gotaHecha = () => (GOTA ??= hornea(96, 96, (x, y, o) => {
  const u = (x - 48) / 40, v0 = (y - 48) / 44, k0 = 1 + 0.1 * v0, v = v0, r = Math.hypot(u / k0, v), l = u * 0.55 + v * 0.835, h = l / Math.max(r, 0.001); if (r > 1.0) return;
  const osc = 0.62 * (1 - paso(-0.95, 0.35, l)) + 0.45 * paso(0.72, 1, r) * paso(0.35, -0.7, h), cl = 0.75 * Math.exp(-Math.pow((r - 0.76) / 0.15, 2)) * paso(0.35, 1, h) + 0.2 * paso(0.1, 0.9, l), bl = 1 - paso(0.15, 0.24, Math.max(Math.abs(u * 0.9 + v * 0.35 + 0.4), Math.abs(v * 0.9 - u * 0.35 + 0.34) * 0.7)), w = Math.max(cl, bl);
  o[0] = o[1] = o[2] = 6 * w / Math.max(0.001, w + osc * (1 - w)); o[3] = Math.min(1, w + osc * (1 - w)) * (1 - paso(0.96, 1, r));
}, 3));
function gota(g, S, x, y, rx, ry) {
  g.save(); g.fillStyle = "rgba(20,0,2,0.32)"; g.beginPath(); g.ellipse(x + rx * 0.22, y + ry * 0.3, rx * 1.12, ry * 1.1, 0, 0, 6.28); g.fill();
  g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 6.28); g.clip(); if (S) { g.translate(x, y); g.scale(-1.5, -1.6); g.drawImage(S.img, -S.ox - x, -S.oy - y); } g.restore();
  g.drawImage(gotaHecha(), x - rx * 1.2, y - ry * 1.09, rx * 2.4, ry * 2.18);
}
// Las que resbalan por la pared: cada una baja a tirones, limpia su camino y vuelve a empezar.
function resbala(g, S, t, al, pared, h0, h1) {
  for (const [a, f, T, r0] of RESBALAN) {
    const u = ((t / T + f) % 1 + 1) % 1, b = tramo(u, 0.12, 0.8), pasos = b * 5, n = Math.floor(pasos), av = lim((n + suave(suave(tramo(pasos - n, 0.35, 1)))) / 5), h = mez(h0, h1, av), px = S.O.px, A = g.globalAlpha;
    const P = (h, d = 0) => S.O.p((pared(h) + 0.5) * Math.sin(a + d), h, (pared(h) + 0.5) * Math.cos(a + d)), [x, y] = P(h), c = Math.cos(a), r = r0 * (0.8 + 0.35 * av) * suave(tramo(u, 0, 0.1)) * (1 - suave(tramo(u, 0.8, 0.86)));
    const est = al * suave(tramo(u, 0.12, 0.2)) * (1 - suave(tramo(u, 0.84, 1)));
    if (est > 0.01 && av > 0.01) { // el camino limpio, con unas gotitas que se quedan
      g.save(); g.globalAlpha = A * est; const p = new Path2D(), w = r0 * 0.62 * c * px, lado = [[], []]; for (let i = 0; i <= 14; i++) { const q = mez(h0, h, i / 14), [X, Y] = P(q), o = w * (0.75 + 0.25 * Math.sin(q * 0.9 + f * 20)); lado[0].push([X - o, Y]); lado[1].unshift([X + o, Y]); } for (const q of [...lado[0], ...lado[1]]) p.lineTo(...q); p.closePath(); g.clip(p); g.drawImage(S.img, -S.ox, -S.oy); g.globalAlpha *= 0.55; g.drawImage(S.capas[0], -S.ox, -S.oy); g.restore();
    }
    if (r > 0.1 && al > 0.01) { g.save(); g.globalAlpha = A * al; gota(g, S, x, y, r * c * px, r * 1.22 * px); g.restore(); }
  }
}
// El gas que sale al abrir, u segundos después: un chorro de niebla fría y gotitas que saltan.
function psst(g, x, y, u) {
  if (u < 0 || u > 1.6) return; const r = azar(31), A = g.globalAlpha;
  for (let i = 0; i < 46; i++) { const w = u - 0.34 * (i / 46), a = -1.42 + (r() - 0.5) * 0.62, v = 1100 + r() * 1100, gr = r(); if (w <= 0) continue; const d = (v * (1 - Math.exp(-4.6 * w))) / 4.6, s = 16 + (70 + 120 * gr) * (1 - Math.exp(-3.4 * w)), al = 0.3 * Math.exp(-4.4 * w) * tramo(w, 0, 0.03), px = x + Math.cos(a) * d + 26 * w * w, py = y + Math.sin(a) * d - 20 * w, q = g.createRadialGradient(px, py, 0, px, py, s); if (al < 0.004) continue; q.addColorStop(0, `rgba(238,247,250,${al})`); q.addColorStop(0.5, `rgba(238,247,250,${al * 0.42})`); q.addColorStop(1, "rgba(238,247,250,0)"); g.fillStyle = q; g.fillRect(px - s, py - s, 2 * s, 2 * s); }
  g.save(); g.lineCap = "round";
  for (let i = 0; i < 120; i++) { const w = u - r() * 0.26, a = -1.45 + (r() - 0.5) * (0.7 + r() * 0.9), v = 500 + r() * 1500, vida = 0.3 + r() * 0.7, s = 1.4 + r() * r() * 5, c = r(); if (w < 0.004 || w > vida) continue; const P = (w) => { const d = (v * (1 - Math.exp(-2.6 * w))) / 2.6; return [x + Math.cos(a) * d, y + Math.sin(a) * d + 760 * w * w]; }; g.globalAlpha = A * 0.95 * (1 - Math.pow(w / vida, 3)); g.strokeStyle = c < 0.3 ? "#d99a5c" : "#fff8ec"; g.lineWidth = s; g.beginPath(); g.moveTo(...P(Math.max(0, w - 0.016))); g.lineTo(...P(w)); g.stroke(); }
  g.restore();
}

export function lata(g, { x = 540, y = 1500, e = 1, ang = 0, abierta = 0, frio = 1, t = 0, ancla = "base", sombra = ang || ancla === "centro" ? 0 : 1, gas = -1 } = {}) {
  const m = g.getTransform(), S = lataHecha(Math.hypot(m.a, m.b) * e > 1.45 ? 16 : 9), q = (900 / (S.h - 28)) * e, dy = ancla === "centro" ? (-(S.oy + S.O.p(0, 0, 24.5)[1]) / 2 + S.oy) : 0;
  if (sombra > 0) { sombraSuelo(g, x + 60 * e, y + 22 * e, 330 * e, 92 * e, 0.5 * sombra); sombraSuelo(g, x + 8 * e, y + 16 * e, 200 * e, 62 * e, 0.85 * sombra); }
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(q, q); g.translate(0, dy); g.imageSmoothingQuality = "medium";
  g.drawImage(S.img, -S.ox, -S.oy);
  const A = g.globalAlpha; S.capas.forEach((c, i) => { const al = suave(tramo(frio, i * 0.25, i * 0.25 + 0.5)); if (al > 0) { g.globalAlpha = A * al; g.drawImage(c, -S.ox, -S.oy); } }); g.globalAlpha = A;
  if (frio > 0.5) resbala(g, S, t, suave(tramo(frio, 0.5, 1)), perfilLata, 112, 7);
  g.save(); g.scale(S.O.px / 9, S.O.px / 9); const an = anilla(g, S.O9, abierta); if (gas >= 0) psst(g, ...an.boca, gas); g.restore();
  g.restore();
  const F = (p) => { const X = p[0] * q, Y = (p[1] + dy) * q; return { x: x + X * Math.cos(ang) - Y * Math.sin(ang), y: y + X * Math.sin(ang) + Y * Math.cos(ang) }; };
  return { boca: F(an.boca.map((v) => (v * S.O.px) / 9)), labio: F(S.O.p(27 * CA, 121, 27 * SA)), base: F([0, 0]), centro: F([0, -(S.oy + S.O.p(0, 0, 24.5)[1]) / 2 + S.O.p(0, 0, 24.5)[1]]), ancho: 66 * S.O.px * q, alto: 900 * e };
}
// la latita: para apilar
export const LATITA_ALTO = 176;
const LATITA = (() => { let c; return () => { if (c) return c; c = lienzo(330, 500); lata(c.getContext("2d"), { x: 165, y: 480, e: 0.5, abierta: 0, frio: 0.6, t: 1, ancla: "base", sombra: false }); return fijar(c); }; })();
export function latita(g, x, y, e = 1, ang = 0, ap = 0) { g.save(); g.translate(x, y); g.rotate(ang); g.scale(e * (1 + ap), e * (1 - ap)); const q = LATITA_ALTO / 450; g.drawImage(LATITA(), -165 * q, -480 * q, 330 * q, 500 * q); g.restore(); }

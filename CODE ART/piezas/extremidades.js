// El brazo enorme de Código Fit (pieza): llena la pantalla, se dobla con una mancuerna, se hincha y se vuelve de vidrio para ver el músculo y su agua.
//   import { brazo } from "#piezas/extremidades.js";
//   const P = brazo(g, { x: 130, y: 660, e: 1, giro: 20, codo: 105, biceps: 1, piel: 1, t });
// (x, y): el hombro · giro: cuánto sube el brazo, en grados · codo: cuánto se dobla (0 estirado) · biceps, triceps: 1 normal; más, hinchado
// piel: 1 piel, 0 vidrio (rayos X) · agua: lo lleno que está el músculo (false, sin agua) · chorro: 0 a 1, el agua que sale por el codo (como una
// manguera; nudo: 1 se la cierra) · haciaChorro: hacia dónde · mancuerna: false, sin ella · tiembla: el temblor del esfuerzo
// dentro(g, P): lo que se ve por dentro del vidrio, en píxeles de la pantalla · pecho(g, P): lo que lleva la camiseta
// Devuelve en la pantalla { hombro, codo, muneca, puno, biceps: { x, y, ang, largo, alto } }.
import { Path2D, PathOp } from "@napi-rs/canvas";
import * as k from "#kit";
import { PAL } from "#piezas/pintura.js";

const { mez } = k, RAD = Math.PI / 180, VUELTA = Math.PI * 2;
const acota = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), rampa = (v, a, b) => { const u = acota((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const H = 700, L = 505, RC = 91;                        // del hombro al codo, del codo a la muñeca, radio del codo

// ---------------------------------------------------------------- pincel
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const tono = (a, b, u) => { const x = hex(a), y = hex(b); return "#" + x.map((v, i) => Math.round(acota(v + (y[i] - v) * u, 0, 255)).toString(16).padStart(2, "0")).join(""); };
const A = (h, al) => { const c = hex(h); return `rgba(${c[0]},${c[1]},${c[2]},${acota(al).toFixed(4)})`; };
const poli = (pts, p = new Path2D()) => { pts.forEach((q, i) => (i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]))); p.closePath(); return p; };
// Una curva suave por unos puntos, en puntos seguidos (n por tramo).
function suaves(pts, cerrada = false, n = 8) {
  const P = pts.length, q = (i) => pts[cerrada ? (i + P) % P : acota(i, 0, P - 1)], out = [];
  for (let i = 0; i < (cerrada ? P : P - 1); i++) { const a = q(i - 1), b = q(i), c = q(i + 1), d = q(i + 2); for (let j = 0; j < n; j++) { const u = j / n, v = u * u, w = v * u; out.push([0, 1].map((m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * u + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * v + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * w))); } }
  if (!cerrada) out.push(pts[P - 1]); return out;
}
// Un trazo que se afina en las puntas: ancho en el medio w.
function pincel(g, pts, w, c, punta = 0.7) {
  const C = suaves(pts, false, 8), n = C.length - 1, a = [], b = [];
  C.forEach(([x, y], i) => { const p = C[Math.max(0, i - 1)], q = C[Math.min(n, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, r = (w / 2) * Math.pow(Math.sin(Math.PI * acota(i / n, 0.001, 0.999)), punta), nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l; a.push([x + nx * r, y + ny * r]); b.push([x - nx * r, y - ny * r]); });
  const p = poli(a.concat(b.reverse())); if (g) { g.fillStyle = c; g.fill(p); } return p;
}

// ---------------------------------------------------------------- el relieve
// La luz de las formas redondas se calcula punto por punto en una lámina chica (1 de cada P píxeles de la pantalla) y se pone en
// grande, recortada al borde nítido. Cuesta lo mismo de lejos que de cerca.
const LX = -0.5, LY = -0.62, LZ = 0.605, laminas = new Map();
function lamina(n, w, h) { let m = laminas.get(n); if (!m || m.W < w || m.H < h) { const W = Math.max(w, m?.W ?? 0), Hh = Math.max(h, m?.H ?? 0), c = k.lienzo(W, Hh); m = { W, H: Hh, c, g: c.getContext("2d") }; laminas.set(n, m); } return m; }
// La ventana de la pantalla que ocupa una caja de aquí, en puntos de la lámina, y cómo volver de un punto a las medidas de aquí.
function ventana(g, [x0, y0, x1, y1]) {
  const T = g.getTransform(), e = Math.hypot(T.a, T.b) || 1, P = acota(Math.round(e * 4), 2, 4), q = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => [T.a * x + T.c * y + T.e, T.b * x + T.d * y + T.f]), xs = q.map((p) => p[0]), ys = q.map((p) => p[1]), W = g.canvas.width, Hh = g.canvas.height;
  const X0 = Math.max(0, Math.floor(Math.min(...xs) / P) - 1), Y0 = Math.max(0, Math.floor(Math.min(...ys) / P) - 1), X1 = Math.min(Math.ceil(W / P), Math.ceil(Math.max(...xs) / P) + 1), Y1 = Math.min(Math.ceil(Hh / P), Math.ceil(Math.max(...ys) / P) + 1), d = T.a * T.d - T.b * T.c;
  if (X1 <= X0 || Y1 <= Y0) return null;
  const px = (X0 + 0.5) * P - T.e, py = (Y0 + 0.5) * P - T.f;
  return { P, X0, Y0, w: X1 - X0, h: Y1 - Y0, ox: (T.d * px - T.c * py) / d, oy: (T.a * py - T.b * px) / d, ix: (T.d * P) / d, iy: (-T.b * P) / d, jx: (-T.c * P) / d, jy: (T.a * P) / d, ca: T.a / e, sa: T.b / e };
}
function pon(g, m, v, forma, al = 1) {
  if (al <= 0.003) return;
  g.save(); if (forma) g.clip(forma); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha *= al; g.drawImage(m.c, 0, 0, v.w, v.h, v.X0 * v.P, v.Y0 * v.P, v.w * v.P, v.h * v.P); g.restore();
}
// Una escala de 256 colores por unas paradas [[u, "#rrggbb"], …]
const escala = (par) => { const t = new Float32Array(256 * 3); for (let i = 0; i < 256; i++) { const u = i / 255; let j = 0; while (j < par.length - 2 && u > par[j + 1][0]) j++; const [a, x] = par[j], [b, y] = par[j + 1], v = acota((u - a) / (b - a)), p = hex(x), q = hex(y); for (let c = 0; c < 3; c++) t[i * 3 + c] = mez(p[c], q[c], v); } return t; };
const tabla = (claves, a, b, n = 200) => { const f = typeof claves === "function" ? claves : k.curva(claves), v = new Float32Array(n + 2), d = new Float32Array(n + 2), h = (b - a) / n; for (let i = 0; i < n + 2; i++) { v[i] = f(acota(a + i * h, a, b)); d[i] = (f(acota(a + (i + 0.5) * h, a, b)) - f(acota(a + (i - 0.5) * h, a, b))) / h; } return { f: (y) => f(acota(y, a, b)), v, d, a, b, q: n / (b - a) }; };

// La superficie en un punto: su altura Z y hacia dónde mira (Nx, Ny, Nz). Cada pieza se funde con lo que ya hay (q: lo blando de
// la unión) y deja en W cuánto manda ella.
let Nx = 0, Ny = 0, Nz = 1, Z = 0, W = 0;
function funde(z, x, y, n, q) { const h = acota(0.5 + (0.5 * (z - Z)) / q); Nx += (x - Nx) * h; Ny += (y - Ny) * h; Nz += (n - Nz) * h; Z += (z - Z) * h + q * h * (1 - h); W = h; }
// un huevo de semiejes a, b, c en (px, py), a la altura z0
function huevo(px, py, a, b, c, z0, q) {
  const u = px / a, v = py / b, r2 = u * u + v * v; if (r2 > 2.4) { W = 0; return; }
  const n = r2 < 0.985 ? Math.sqrt(1 - r2) : 0.12, z = r2 < 0.985 ? z0 + c * n : z0 + c * (0.12 - (Math.sqrt(r2) - 0.99) * 3), x = u / a, y = v / b, w = n / c, l = 1 / Math.sqrt(x * x + y * y + w * w); funde(z, x * l, y * l, w * l, q);
}
// un tubo de perfiles b (por el lado de −x) y d (por el de +x), en (px, py); m: lo que engorda
function tuboZ(px, py, b, d, m) {
  const f = (acota(py, b.a, b.b) - b.a) * b.q, n = f | 0, u = f - n, B = b.v[n] + (b.v[n + 1] - b.v[n]) * u + m, D = d.v[n] + (d.v[n + 1] - d.v[n]) * u + m, r = (B + D) / 2, V = (px - (D - B) / 2) / r, V2 = V * V, bd = b.d[n] + (b.d[n + 1] - b.d[n]) * u, dd = d.d[n] + (d.d[n + 1] - d.d[n]) * u;
  Tn = V2 < 0.985 ? Math.sqrt(1 - V2) : 0.12; Tz = V2 < 0.985 ? r * Tn : r * (0.12 - (Math.abs(V) - 0.99) * 3); Tx = V; Ty = -(V * (dd - bd) + dd + bd) / 2;
}
let Tx = 0, Ty = 0, Tn = 1, Tz = 0;
function bolaZ(px, py, r) { const r2 = (px * px + py * py) / (r * r); Tn = r2 < 0.985 ? Math.sqrt(1 - r2) : 0.12; Tz = r2 < 0.985 ? r * Tn : r * (0.12 - (Math.sqrt(r2) - 0.99) * 3); Tx = px / r; Ty = py / r; }
const pisa = () => { Nx = Tx; Ny = Ty; Nz = Tn; Z = Tz; };

// ---------------------------------------------------------------- la forma del brazo
// Marco del brazo: origen en el hombro, y hacia el codo, x hacia el bíceps. Marco del antebrazo: origen en el codo, y hacia la
// mano, x hacia el pulgar (el lado que mira al bíceps).
const ATRAS = [[-60, 150], [0, 150], [110, 138], [260, 130], [400, 123], [540, 107], [640, 97], [H, RC]], DELANTE = [[-60, 120], [0, 126], [110, 116], [260, 100], [430, 92], [560, 88], [H, RC]];
const FUERA = [[0, RC], [70, 104], [150, 112], [240, 101], [335, 82], [425, 70], [490, 68], [L + 20, 70]], DENTRO = [[0, RC], [60, 108], [135, 124], [220, 116], [315, 92], [405, 74], [480, 68], [L + 20, 72]];
const MANO = [[-70, L - 40], [-69, L - 6], [-82, L + 30], [-104, L + 72], [-113, L + 124], [-100, L + 176], [-54, L + 204], [10, L + 210], [72, L + 202], [112, L + 176], [142, L + 134], [157, L + 84], [150, L + 38], [124, L - 2], [90, L - 26], [72, L - 52]];

function esqueleto({ codo = 95, biceps = 1, triceps = 1, tiembla }) {
  const fi = codo * RAD, c = acota(codo / 130), s = Math.sin(fi), co = Math.cos(fi), q = biceps, m = Math.max(0, q - 1);
  const J = tiembla ? (typeof tiembla === "number" ? { fase: 0, fuerza: tiembla } : { fase: 0, fuerza: 0, ...tiembla }) : { fase: 0, fuerza: 0 }, w = VUELTA * J.fase, j = J.fuerza, c1 = Math.cos(w), s1 = Math.sin(w);
  // el bíceps: una bola (semiejes: a, a lo largo; b, lo que sale; centro xb, yb), con sus botes de gelatina
  const B = { q, j, x: 46 + 112 * (q - 1) + j * 12 * c1, y: H * (0.5 - 0.045 * c) - 10 * m + j * 20 * s1, a: (222 + 30 * (q - 1)) * (1.07 - 0.13 * c) * (1 + 0.1 * j * c1), b: (128 + 100 * (q - 1)) * (0.84 + 0.2 * c) * (1 - 0.09 * j * c1), m3: 0.05 * j * Math.cos(2 * w + 1), m2: 0.035 * j * s1 };
  const atras = tabla(ATRAS.map(([y, v]) => [y, v + (y > 60 && y < 600 ? (triceps - 1) * 60 * Math.sin((Math.PI * (y - 60)) / 540) : 0) + 9 * (1 - c) * Math.exp(-(((y - 250) / 130) ** 2))]), -60, H), delante = tabla(DELANTE, -60, H), fuera = tabla(FUERA, 0, L + 20), dentro = tabla(DENTRO, 0, L + 20);
  const F = (x, y) => [x * co + y * s, H - x * s + y * co];                    // del antebrazo al brazo
  return { codo, fi, s, co, c, B, atras, delante, fuera, dentro, F, oc: [Math.cos(Math.PI - 0.5 * fi) * 46, H + Math.sin(Math.PI - 0.5 * fi) * 46, 49 + 5 * c] };
}
const radioBola = (B, c, s) => 1 + B.m3 * (4 * c * c * c - 3 * c) + B.m2 * 2 * s * c;   // la bola que tiembla: su borde, según la dirección (c, s)
function contornoBola(B, a0, a1, n = 40) { const out = []; for (let i = 0; i <= n; i++) { const a = mez(a0, a1, i / n), c = Math.cos(a), s = Math.sin(a), r = radioBola(B, c, s); out.push([B.x + B.b * r * c, B.y + B.a * r * s]); } return out; }
const maxSuave = (a, b, q) => { const h = acota(0.5 + (0.5 * (a - b)) / q); return b + (a - b) * h + q * h * (1 - h); };

function siluetas(E) {
  const { B, atras, delante, fuera, dentro, F } = E, U = [], V = [];
  for (let y = -60; y <= H; y += 20) U.push([-atras.f(y), y]);
  const rc = (a) => RC + (5 + 5 * E.c) * Math.exp(-(((a - Math.PI + 0.5 * E.fi) / 0.55) ** 2)); // el radio del codo, con su hueso
  for (let i = 1; i < 24; i++) { const a = Math.PI * (1 - i / 24); U.push([Math.cos(a) * rc(a), H + Math.sin(a) * rc(a)]); }
  // por delante: el brazo y la bola, de abajo arriba. Si la bola es grande, da la vuelta por debajo hasta su cuello
  const corte = (sg) => { let a = Math.PI / 2; for (let i = 0; i < 4; i++) a = Math.acos(acota((delante.f(acota(B.y + sg * B.a * Math.sin(a), -60, H)) - B.x) / B.b, -0.9, 0.9)); return Math.max(a, Math.PI / 2); }, a1 = corte(1), a0 = -corte(-1), yb = B.y + B.a * Math.sin(a1), yt = B.y + B.a * Math.sin(a0);
  for (let y = H; y > yb + 4; y -= 14) U.push([delante.f(y), y]);
  for (const [x, y] of contornoBola(B, a1, a0, 56)) U.push([B.x > 80 ? x : maxSuave(x, delante.f(y), 22), y]);
  for (let y = yt - 4; y > -60; y -= 14) U.push([delante.f(y), y]);
  for (let i = 0; i <= 28; i++) { const a = -Math.PI * (i / 28), b = Math.atan2(Math.sin(a - E.fi), Math.cos(a - E.fi)), r = rc(b < 0 ? b + VUELTA : b); V.push(F(Math.cos(a) * r, Math.sin(a) * r)); }    // el codo, visto desde el antebrazo
  V.reverse(); const izq = [], der = []; for (let y = 16; y < L - 40; y += 20) { izq.push(F(-fuera.f(y), y)); der.push(F(dentro.f(y), y)); }
  const ante = poli([...V.reverse(), ...izq, ...suaves(MANO, false, 6).map(([x, y]) => F(x, y)), ...der.reverse()]);
  return poli(U).op(ante, PathOp.Union);
}

// ---------------------------------------------------------------- la piel, punto por punto
const PIEL = escala([[0, "#5A2716"], [0.16, "#8A4527"], [0.36, "#B96C40"], [0.58, "#DD9762"], [0.8, "#F0B98A"], [1, "#FAD3AC"]]);
const TELA = escala([[0, "#33520A"], [0.2, "#608C14"], [0.4, "#97CF26"], [0.6, "#C0F83A"], [0.8, "#D6FF66"], [1, "#EEFFB8"]]);
// La luz en este marco, y el color de la superficie en un punto. oc: lo tapado (0 a 1); gl: lo que brilla; re: el reflejo ancho
const luzDe = (v) => { const x = LX * v.ca + LY * v.sa, y = -LX * v.sa + LY * v.ca; return { x, y, h: 1 / Math.hypot(x, y, LZ + 1), ca: v.ca, sa: v.sa }; };
let Cr = 0, Cg = 0, Cb = 0;
function pinta(T, l, oc, ancho, gota, bo = 1) {
  const q = 1 / Math.sqrt(Nx * Nx + Ny * Ny + Nz * Nz); Nx *= q; Ny *= q; Nz *= q;
  const d = acota((Nx * l.x + Ny * l.y + Nz * LZ + 0.34) / 1.3) * (1 - oc * 0.72), x = Nx * l.ca - Ny * l.sa, y = Nx * l.sa + Ny * l.ca, f = 1 - Nz, e = Math.max(0, (Nx * l.x + Ny * l.y + Nz * (LZ + 1)) * l.h), e2 = e * e, e4 = e2 * e2, e16 = e4 * e4 * e4 * e4, br = 255 * (ancho * e16 + gota * e16 * e16 * e16) * (1 - oc), b = acota(x * 1.1 + 0.05) * f * f * f * 0.5 * bo, r = acota(y) * f * 0.3, c = ((d * 255) | 0) * 3;
  Cr = T[c] + br + 120 * b + 10 * r; Cg = T[c + 1] + 0.94 * br + 200 * b + 40 * r; Cb = T[c + 2] + 0.86 * br + 90 * b + 34 * r;
}
// Recorre lo que ocupa una forma: f(x, y) deja el color en Cr, Cg, Cb y devuelve lo opaco (0 a 255).
function recorre(nombre, v, forma, f) {
  const m = lamina(nombre, v.w, v.h), c = m.g; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, v.w, v.h); const e = Math.hypot(v.ix, v.jx), d = v.ix * v.jy - v.iy * v.jx;
  c.setTransform(v.jy / d, -v.iy / d, -v.jx / d, v.ix / d, 0.5 + (v.jx * v.oy - v.jy * v.ox) / d, 0.5 + (v.iy * v.ox - v.ix * v.oy) / d); c.fillStyle = c.strokeStyle = "#fff"; c.lineWidth = 5 * e; c.fill(forma); c.stroke(forma);
  const img = c.getImageData(0, 0, v.w, v.h), D = img.data;
  for (let j = 0, o = 0; j < v.h; j++) for (let i = 0; i < v.w; i++, o += 4) if (D[o + 3]) { D[o + 3] = f(v.ox + i * v.ix + j * v.jx, v.oy + i * v.iy + j * v.jy); D[o] = Cr; D[o + 1] = Cg; D[o + 2] = Cb; }
  c.setTransform(1, 0, 0, 1, 0, 0); c.putImageData(img, 0, 0); return m;
}
// El bíceps, fundido con el tubo del brazo. m: lo que engorda (la manga va por fuera)
function bolaBiceps(B, X, Y, m, q) { let px = X - B.x, py = Y - B.y; if (B.j) { const u = px / B.b, w = py / B.a, r = Math.sqrt(u * u + w * w) || 1, rr = radioBola(B, u / r, w / r); px /= rr; py /= rr; } huevo(px, py, B.b + m, B.a + m, Math.min(B.b, 210) * 0.92 + m, 14, q); }
function superficieBrazo(E, l, X, Y) { // deja la superficie puesta y devuelve { oc, wb } en Oc y Wb
  const { B, s, co } = E; if (Y < H) tuboZ(X, Y, E.atras, E.delante, 0); else bolaZ(X, Y - H, RC); pisa();
  huevo(X + 62, Y - 300, 74, 250, 74, 40, 40); if (Y > H - 120) huevo(X - E.oc[0], Y - E.oc[1], E.oc[2], E.oc[2], 46, 30, 40); bolaBiceps(B, X, Y, 0, 46); Wb = W;
  const q = Y - H, fx = X * co - q * s, fy = X * s + q * co, z0 = Z, x0 = Nx, y0 = Ny, n0 = Nz;
  if (fy > 0) { tuboZ(fx, fy, E.fuera, E.dentro, 0); pisa(); huevo(fx - 58, fy - 196, 74, 190, 62, 40, 60); huevo(fx + 46, fy - 170, 66, 170, 62, 42, 50); if (fy > L - 120) { huevo(fx + 2, fy - L - 124, 132, 138, 62, 6, 40); huevo(fx - 92, fy - L - 56, 68, 92, 50, 24, 40); huevo(fx + 62, fy - L - 62, 50, 70, 40, 30, 30); } } else { bolaZ(fx, fy, RC); pisa(); }
  const ux = Nx * co + Ny * s, uy = -Nx * s + Ny * co, dz = Z - z0, h = acota(0.5 + (0.5 * dz) / 12), dt = x0 * ux + y0 * uy + n0 * Nz;
  Oc = 0.85 * Math.exp(-Math.abs(dz) / 46) * acota(1 - dt);
  if (h > 0.4) { const px = (X + l.x * 95 - B.x) / B.b, py = (Y + l.y * 95 - B.y) / B.a; Oc = Math.max(Oc, 0.62 * h * (1 - rampa(px * px + py * py, 0.72, 1.28))); } // la sombra de la bola en el antebrazo
  else if (E.dob) { const u = acota((X - E.dob.x0) * E.dob.q, 0, 62.99), n = u | 0, d = Y - E.dob.y[n] - (E.dob.y[n + 1] - E.dob.y[n]) * (u - n); Oc = Math.max(Oc, 0.8 * Math.exp(-Math.max(0, d) / 24)); } // la de la manga en el bíceps
  if (fy > L - 50 && E.dedos) Oc = Math.max(Oc, E.dedos(fx, fy - L, l)); // la de los dedos en la palma
  Nx = x0 + (ux - x0) * h; Ny = y0 + (uy - y0) * h; Nz = n0 + (Nz - n0) * h; Wb *= 1 - h;
}
let Oc = 0, Wb = 0;
function iluminaPiel(E, v, forma) {
  const l = luzDe(v), tenso = rampa(E.B.q, 1.15, 2.1);
  return recorre("piel", v, forma, (X, Y) => { superficieBrazo(E, l, X, Y); const w = Wb * tenso, r = w * 0.34; pinta(PIEL, l, Oc, 0.1 + 0.14 * w, 0.5 * w); Cr *= 1 + 0.04 * r; Cg *= 1 - 0.17 * r; Cb *= 1 - 0.13 * r; return 255; });
}

// ---------------------------------------------------------------- la camiseta
// La manga cubre el hombro y el arranque del bíceps. Cuando la bola crece, la tela se estira sobre ella y el dobladillo la muerde.
function manga(E, giro) {
  const { B, atras } = E, m = Math.max(0, B.q - 1), M = 15, yf = 244 - 64 * m, ya = 236, borde = (y) => Math.max(E.delante.f(y), Math.abs(y - B.y) < B.a ? B.x + B.b * Math.sqrt(1 - ((y - B.y) / B.a) ** 2) : 0), ma = M - 6 * m;
  const p0 = [-atras.f(ya) - M - 3, ya], p1 = [borde(yf) + ma, yf], baja = 24 + 34 * m, dob = suaves([0, 0.14, 0.32, 0.5, 0.68, 0.86, 1].map((u) => [mez(p0[0], p1[0], u), mez(p0[1], p1[1], u) + baja * Math.sin(Math.PI * u) ** 0.8]), false, 6);
  const h1 = [146 + 50 * m, -84 + 30 * m], arriba = suaves([p1, [mez(p1[0], h1[0], 0.34) + 12 + 2 * m, mez(p1[1], h1[1], 0.34) - 8 * m], [mez(p1[0], h1[0], 0.68) + 9 + 2 * m, mez(p1[1], h1[1], 0.68) - 7 * m], h1, [92 + 8 * m, -162 + 12 * m], [12, -208], [-96, -232]], false, 6);
  const sisa = suaves([[-96, -232], [-150, -150], [-180, -20], [-184, 110], [-176, 206]], false, 6);
  // por delante, hasta dónde llega la tela a cada altura: de ahí sale su relieve
  const xs = (y) => { if (y >= yf) return borde(y) + ma; for (let i = 1; i < arriba.length; i++) if (arriba[i][1] <= y) { const a = arriba[i - 1], b = arriba[i]; return mez(a[0], b[0], acota((y - a[1]) / (b[1] - a[1] || 1))); } return -96; };
  const gi = giro * RAD, ba = (x, y) => [-176 + x * Math.cos(gi) - y * Math.sin(gi), 190 + x * Math.sin(gi) + y * Math.cos(gi)]; // desde la axila, en la dirección de la pantalla
  const torso = poli([...suaves([[12, -190], [-96, -230], [-300, -282], [-620, -340], [-1000, -390]], false, 6), ba(-900, 1700), ...suaves([ba(-120, 1700), ba(-110, 900), ba(-74, 420), ba(-22, 130), [-176, 196], [-120, 120], [0, -60]], false, 6)]);
  const X0 = dob[0][0], X1 = dob[dob.length - 1][0], yd = new Float32Array(65); for (let i = 0, j = 0; i < 65; i++) { const x = mez(X0, X1, Math.min(1, i / 63)); while (j < dob.length - 2 && dob[j + 1][0] < x) j++; yd[i] = mez(dob[j][1], dob[j + 1][1], acota((x - dob[j][0]) / (dob[j + 1][0] - dob[j][0] || 1))); }
  E.dob = { x0: X0, q: 63 / (X1 - X0), y: yd };                                  // la altura del dobladillo, para su sombra en la piel
  return { dob, sisa, torso, m, M, tras: tabla(() => 166, -240, 330, 120), del: tabla(xs, -240, 330, 120), forma: poli([...dob, ...arriba, ...sisa, p0]) };
}
function iluminaTela(E, S, v, forma, nombre) {
  const l = luzDe(v), { B } = E, { m } = S, sueltos = 1 - 0.45 * acota(m / 1.2), suya = nombre === "manga";
  return recorre(nombre, v, forma, (X, Y) => {
    tuboZ(X, Y, S.tras, S.del, 0); pisa(); bolaBiceps(B, X, Y, 12, 90); huevo(X + 560, Y - 420, 430, 900, 190, -20, 60); let oc = 0;
    if (suya) { const a = Math.atan2(X + 90, Y + 360), r = a * 27 + 0.9 * Math.sin(Y * 0.012 + a * 9), h = rampa(Y, -150, 190) * (0.17 * sueltos + 0.07 * m), d = Math.cos(r), e = (d * Math.abs(d)) * h; Nx += e * Math.cos(a); Ny -= e * Math.sin(a); oc = 0.3 * h * 5 * Math.max(0, -Math.sin(r)) ** 3; // los pliegues, en abanico desde el hombro
      const y = 0.16 * sueltos * Math.sin(Y * 0.062 + X * 0.02) * (1 - rampa(X, -150, 10)) * rampa(Y, -20, 80); Ny += y; oc = Math.max(oc, -y * 1.4); }
    pinta(TELA, l, oc, 0.04, 0, 0.5); return 255;
  });
}
const linea = (g, pts, c, w, trazos) => { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(trazos ?? []); g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); };
function costuras(g, S) {
  const { dob, m, sisa, del } = S, sube = (d) => dob.map(([x, y]) => [x, y - d]), OSC = "#3F650A", u = rampa(m, 0.45, 1.15), n = dob.length - 1;
  g.save(); g.clip(S.forma); g.lineCap = g.lineJoin = "round";
  // la costura del hombro y el dobladillo con su doble pespunte, que se abre al estirarse
  linea(g, sisa, A(OSC, 0.45), 5); linea(g, sisa.map(([x, y]) => [x + 5, y]), A("#F6FFD6", 0.5), 3); linea(g, sube(1), A(OSC, 0.5), 7); linea(g, sube(6), A("#F6FFD6", 0.45), 3); linea(g, sube(36), A(OSC, 0.28), 4); linea(g, sube(40), A("#F6FFD6", 0.35), 3);
  const d = 11 + 7 * m; for (const h of [27, 17]) { linea(g, sube(h - 2), A("#F6FFD6", 0.5), 3, [d, 7 + 9 * m]); linea(g, sube(h), A(OSC, 0.8), 3.6 + m, [d, 7 + 9 * m]); }
  // la costura de la manga, del hombro al dobladillo: con la bola se abre y se le ven las puntadas
  const a = [], N = 22; for (let i = 0; i <= N; i++) { const y = mez(-150, dob[Math.round(n * 0.62)][1] - 40, i / N); a.push([mez(-96, del.f(y), 0.66 + 0.05 * Math.sin((i / N) * Math.PI)), y]); }
  const ancho = (i) => 9 * u * Math.sin(Math.PI * rampa(i / N, 0.2, 1.06)) ** 1.5, izq = a.map(([x, y], i) => [x - ancho(i), y]), der = a.map(([x, y], i) => [x + ancho(i), y]);
  linea(g, a.map(([x, y]) => [x - 4, y]), A("#F6FFD6", 0.45), 3); if (u > 0.02) { g.fillStyle = "#B96C40"; g.fill(poli([...izq, ...der.slice().reverse()])); linea(g, izq, A("#5A2716", 0.5 * u), 4); linea(g, der, A("#F6FFD6", 0.7 * u), 3); } linea(g, izq, A(OSC, 0.55), 3);
  if (u > 0.02) for (let i = 4; i < N; i += 1.5) { const j = Math.floor(i), f = i - j, x = mez(a[j][0], a[j + 1][0], f), y = mez(a[j][1], a[j + 1][1], f), w = ancho(j) + 7; linea(g, [[x - w, y - 4], [x + w, y + 4]], A("#2F4D06", 0.35 * u), 5); linea(g, [[x - w, y - 6], [x + w, y + 2]], A("#F2FFC4", u), 3.4); }
  g.restore();
  // los hilos que ya saltaron
  if (u > 0.4) { g.save(); g.lineCap = "round"; for (const [f, dx, dy] of [[0.93, 34, 20], [0.8, 20, 34], [0.985, 30, 2]]) { const [x, y] = dob[Math.round(n * f)], w = (u - 0.4) / 0.6; const c = suaves([[x - 4, y - 18], [x + dx * 0.5 * w, y - 10 + dy * 0.3 * w], [x + dx * 0.6 * w, y + dy * 0.9 * w], [x + dx * w, y + dy * 0.7 * w], [x + dx * 1.05 * w, y + dy * 1.25 * w]], false, 5); linea(g, c, "#7FA81C", 4.4); linea(g, c, "#E4FF8E", 2.4); } g.restore(); }
}

// ---------------------------------------------------------------- el puño y la mancuerna
// Marco de la mano: origen en la muñeca, y hacia los nudillos, x hacia el pulgar. El mango va a lo largo de x, en y = 158.
const MANGO = 158, DEDOS = [[28, [-84, 196], [-89, 158], [-82, 116]], [31, [-30, 210], [-33, 162], [-30, 106]], [32, [31, 214], [30, 164], [31, 102]], [30.5, [88, 202], [91, 160], [86, 110]]].map(([r, ...p]) => ({ r, p, C: suaves(p, false, 6) }));
const PULGAR = suaves([[60, 0], [100, 30], [119, 74], [110, 118], [72, 146], [26, 156]], false, 5), GRUESO = k.curva([40, 39, 37, 35, 35.5, 31].map((v, i) => [i / 5, v]));
// Lo lejos que está un punto de una línea quebrada; en Di y Du, dónde (tramo y su parte); en Dx, Dy, hacia dónde.
let Di = 0, Du = 0, Dx = 0, Dy = 0;
function lejos(C, X, Y) { let m = 1e9; for (let i = 0; i < C.length - 1; i++) { const a = C[i], c = C[i + 1], ex = c[0] - a[0], ey = c[1] - a[1], u = acota(((X - a[0]) * ex + (Y - a[1]) * ey) / (ex * ex + ey * ey)), x = X - a[0] - ex * u, y = Y - a[1] - ey * u, d = x * x + y * y; if (d < m) { m = d; Di = i; Du = u; Dx = x; Dy = y; } } return Math.sqrt(m); }
const sombraDe = (C, r, alto, al) => (X, Y, l) => al * (1 - rampa(lejos(C, X + l.x * alto, Y + l.y * alto) / r, 0.7, 1.45));
const sombraPulgar = sombraDe(PULGAR, 35, 34, 0.75), sombraDedos = (() => { const f = DEDOS.map((d) => sombraDe(d.C, d.r, 26, 0.8)); return (X, Y, l) => Math.max(f[0](X, Y, l), f[1](X, Y, l), f[2](X, Y, l), f[3](X, Y, l), 0.9 * sombraPulgar(X, Y, l)); })();
// Un dedo: un tubo redondo por unos puntos, de radio r (un número o f(u)). nace: el trozo del principio (0 a 1) que se funde con la mano.
function dedo(g, nombre, C, r, { nace = 0, tapa, junta = 0, piel = 1 } = {}) {
  const n = C.length - 1, R = C.map((_, i) => (typeof r === "function" ? r(i / n) : r * (1 + 0.035 * Math.cos((i / n) * 9.4 + 0.4)))), izq = [], der = [], arco = (i, a) => Array.from({ length: 9 }, (_, q) => { const w = a - (Math.PI * (q + 1)) / 10; return [C[i][0] + Math.cos(w) * R[i], C[i][1] + Math.sin(w) * R[i]]; }), dir = (i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(n, i + 1)]; return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  C.forEach(([x, y], i) => { const a = dir(i) + Math.PI / 2, c = Math.cos(a) * R[i], s = Math.sin(a) * R[i]; izq.push([x + c, y + s]); der.push([x - c, y - s]); });
  const forma = poli([...izq, ...arco(n, dir(n) + Math.PI / 2), ...der.reverse(), ...arco(0, dir(0) - Math.PI / 2)]), v = ventana(g, forma.getBounds()); if (!v) return;
  const l = luzDe(v), sup = (X, Y) => { const d = lejos(C, X, Y), rr = R[Di] + (R[Di + 1] - R[Di]) * Du, r2 = (d * d) / (rr * rr); Nx = Dx / rr; Ny = Dy / rr; Nz = r2 < 0.985 ? Math.sqrt(1 - r2) : 0.12; return r2; }, al = () => (nace ? rampa((Di + Du) / n, nace * 0.3, nace) : 1);
  if (piel < 1) { g.save(); g.globalAlpha *= 1 - piel; if (!nace) { g.fillStyle = "rgba(4,20,24,0.3)"; g.fill(forma); } pon(g, recorre(nombre + "V", v, forma, (X, Y) => { sup(X, Y); return cristal(l, 0.9) * al(); }), v, forma); if (!nace) filo(g, forma, l, 2.4); g.restore(); }
  if (piel > 0) pon(g, recorre(nombre, v, forma, (X, Y) => { const r2 = sup(X, Y); pinta(PIEL, l, Math.max(junta * Math.min(1, r2 * r2), tapa ? tapa(X, Y, l) : 0), 0.12, 0.05, 0.5); return 255 * al(); }), v, forma, piel);
}
const una = (g, x, y, a, b, an) => { g.save(); g.translate(x, y); g.rotate(an); const p = new Path2D(); p.ellipse(0, 0, a, b, 0, 0, 6.2832); g.fillStyle = A("#8C4A2B", 0.3); g.save(); g.translate(1.2, 2); g.fill(p); g.restore(); const d = g.createLinearGradient(-a, -b, a, b); d.addColorStop(0, "#FFE9DC"); d.addColorStop(0.5, "#F6C3A6"); d.addColorStop(1, "#DB9470"); g.fillStyle = d; g.fill(p); g.clip(p); g.fillStyle = "rgba(255,255,255,0.5)"; g.beginPath(); g.ellipse(-a * 0.3, -b * 0.25, a * 0.24, b * 0.5, 0, 0, 6.2832); g.fill(); g.restore(); };
function dedos(g, piel) {
  if (piel <= 0) { for (const { r, C } of DEDOS) dedo(g, "dedo", C, r, { piel }); dedo(g, "pulgar", PULGAR, GRUESO, { nace: 0.36, piel }); return; }
  const pl = (x, y, w, al = 0.5) => { pincel(g, [[x - w, y - 3], [x, y + 3], [x + w, y - 3]], 4, A("#7A3A1E", al)); pincel(g, [[x - w * 0.9, y + 3], [x, y + 9], [x + w * 0.9, y + 3]], 3, A("#FFE3CB", al * 0.5)); };
  for (const { r, p, C } of DEDOS) { dedo(g, "dedo", C, r, { junta: 0.7, tapa: sombraPulgar, piel }); g.save(); g.globalAlpha *= piel; pl(p[1][0], p[1][1] + 8, r * 0.62); pl(p[1][0], p[1][1] + 22, r * 0.5, 0.25); una(g, p[2][0], p[2][1] - 8, r * 0.5, r * 0.56, 0); g.restore(); }
  dedo(g, "pulgar", PULGAR, GRUESO, { nace: 0.36, piel }); g.globalAlpha *= piel; g.save(); g.translate(92, 130); g.rotate(-0.72); pl(0, 0, 15, 0.3); g.restore(); g.save(); g.translate(40, 152); g.rotate(1.76); una(g, 0, 0, 17, 21, 0); g.restore();
}
// La mancuerna: vista de lado, con un pelo de perspectiva (se le ve la cara de +x). L: la luz en este marco
function cilindro(g, x0, x1, cy, r, cols, lu, { cara, rx = 0.15, rayas } = {}) {
  const c = new Path2D(); c.ellipse(x0, cy, r * rx, r, 0, Math.PI / 2, Math.PI * 1.5); c.lineTo(x1, cy - r); c.ellipse(x1, cy, r * rx, r, 0, -Math.PI / 2, Math.PI / 2); c.closePath();
  const d = g.createLinearGradient(0, cy - r, 0, cy + r); for (let i = 0; i <= 12; i++) { const v = -0.99 + (1.98 * i) / 12, n = Math.sqrt(1 - v * v), la = acota((v * lu.y + n * LZ + 0.22) / 1.2), e = Math.max(0, (v * lu.y + n * (LZ + 1)) * lu.h) ** 26; d.addColorStop(i / 12, tono(tono(cols[2], cols[1], acota(la * 1.7)), cols[0], acota(la * 1.5 - 0.72) * 0.8 + e * 0.6)); }
  g.fillStyle = d; g.fill(c); if (rayas) { g.save(); g.clip(c); rayas(g); g.restore(); }
  if (cara) { const f = new Path2D(); f.ellipse(x1, cy, r * rx, r, 0, 0, 6.2832); const q = g.createLinearGradient(0, cy - r, 0, cy + r); q.addColorStop(0, tono(cara[1], cara[0], lu.y < 0 ? 0.55 : 0)); q.addColorStop(0.55, cara[1]); q.addColorStop(1, tono(cara[1], cara[2], lu.y < 0 ? 0.6 : 0.1)); g.fillStyle = q; g.fill(f); g.strokeStyle = A(cols[0], 0.5); g.lineWidth = 2; g.stroke(f); }
  return c;
}
const GOMA = ["#8FA39A", "#2B3833", "#0A100D"], CARA = ["#5A6A62", "#232E2A", "#0C1210"], ACERO = ["#FFFFFF", "#A9B6C2", "#333E49"];
function mancuernaDe(g) {
  const v = ventana(g, [-1, -1, 1, 1]) ?? ventana(g, [-4000, -4000, 4000, 4000]), lu = luzDe(v), y = MANGO, lima = (x, r) => (g) => { g.fillStyle = "rgba(200,255,62,0.92)"; g.fillRect(x, y - r, 9, 2 * r); const d = g.createLinearGradient(0, y - r, 0, y + r); d.addColorStop(0, "rgba(8,16,4,0)"); d.addColorStop(0.5, "rgba(8,16,4,0.1)"); d.addColorStop(1, "rgba(8,16,4,0.75)"); g.fillStyle = d; g.fillRect(x, y - r, 9, 2 * r); };
  cilindro(g, -318, -292, y, 48, ACERO, lu, { cara: ACERO }); cilindro(g, -296, -246, y, 100, GOMA, lu, { cara: CARA }); cilindro(g, -250, -176, y, 138, GOMA, lu, { cara: CARA, rayas: lima(-222, 138) });
  cilindro(g, -168, -146, y, 36, ACERO, lu, { cara: ACERO });
  cilindro(g, -146, 160, y, 25, ACERO, lu, { rayas: (g) => { g.strokeStyle = "rgba(30,40,50,0.35)"; g.lineWidth = 2; g.beginPath(); for (let x = -136; x < 150; x += 9) { g.moveTo(x, y - 30); g.lineTo(x + 30, y + 30); g.moveTo(x + 30, y - 30); g.lineTo(x, y + 30); } g.stroke(); } });
  cilindro(g, 150, 172, y, 36, ACERO, lu); cilindro(g, 178, 250, y, 138, GOMA, lu, { cara: CARA, rayas: lima(206, 138) }); cilindro(g, 254, 302, y, 100, GOMA, lu, { cara: CARA }); cilindro(g, 306, 334, y, 48, ACERO, lu, { cara: ACERO });
}

// ---------------------------------------------------------------- el vidrio y el agua
// La luz del vidrio en un punto (encima de lo de dentro): el borde encendido, celeste por la izquierda y lima por la derecha, los
// reflejos largos y un cuerpo lechoso. leche: cuánto cuerpo. Deja el color y devuelve lo opaco (0 a 255).
const banda = (v, a, b, c, d) => rampa(v, a, b) * (1 - rampa(v, c, d)), IZQ = [110, 220, 255], DER = [200, 255, 62], CI = [70, 183, 201], CD = [78, 175, 109];
function cristal(l, leche) {
  const q = 1 / Math.sqrt(Nx * Nx + Ny * Ny + Nz * Nz), a = Nx * q, b = Ny * q, z = Nz * q, x = a * l.ca - b * l.sa, y = a * l.sa + b * l.ca, f = 1 - z, u = rampa(x, -0.5, 0.5), w = rampa(f, 0.4, 0.95);
  const bo = Math.min(1, (0.85 * w * Math.sqrt(w) + 0.16 * f) * acota(0.8 + 0.36 * x - 0.22 * y, 0.4, 1.12)), rx = 2 * z * x, ry = 2 * z * y, cae = banda(ry, -0.95, -0.4, 0.3, 0.9), r = 0.42 * banda(rx, -0.98, -0.8, -0.72, -0.5) * cae + 0.14 * banda(rx, -0.5, -0.3, -0.26, -0.06) * cae + 0.16 * banda(rx, 0.7, 0.83, 0.87, 0.98) * cae + 0.34 * banda(ry, -0.99, -0.82, -0.72, -0.42) * banda(rx, -0.7, -0.2, 0.25, 0.7), d = leche * (0.15 + 0.4 * Math.max(0, -0.5 * x - 0.62 * y + 0.6 * z) ** 1.5);
  const v = (c) => 255 - (255 - (CI[c] + (CD[c] - CI[c]) * u) * d) * (1 - (bo * (IZQ[c] + (DER[c] - IZQ[c]) * u)) / 255) * (1 - r); Cr = v(0); Cg = v(1); Cb = v(2); const M = Math.max(Cr, Cg, Cb, 1), e = 255 / M; Cr *= e; Cg *= e; Cb *= e; return Math.min(255, M);
}
// El filo: una línea nítida por dentro del borde, celeste por la izquierda y lima por la derecha (solo: 1, nada más la derecha).
function filo(g, forma, l, d, solo, al = 1) { const r = new Path2D(); r.rect(-4000, -4000, 8000, 8000); r.addPath(forma); g.save(); g.clip(forma); for (const [c, s, a] of solo ? [["#E8FFB4", -1, al]] : [["#BDEFFF", 1, 0.8 * al], ["#E0FF92", -1, al]]) { const x = s * d, y = 0.4 * d; g.save(); g.globalAlpha *= a; g.fillStyle = c; g.translate(x * l.ca + y * l.sa, -x * l.sa + y * l.ca); g.fill(r, "evenodd"); g.restore(); } g.restore(); }
// El músculo coral de fondo, sencillo: dos husos con sus hilos.
function carne(g, E) {
  const huso = (en, y0, y1, c, w) => { const P = (u, v) => en(c(u) + v * w * Math.pow(Math.sin(Math.PI * acota(u, 0.02, 0.98)), 0.62), mez(y0, y1, u)), a = [], b = [], n = 22; for (let i = 0; i <= n; i++) { a.push(P(i / n, -1)); b.push(P(i / n, 1)); } const f = poli([...a, ...b.reverse()]), p = P(0.5, -1), q = P(0.5, 1), d = g.createLinearGradient(p[0], p[1], q[0], q[1]); d.addColorStop(0, "#7A1420"); d.addColorStop(0.3, "#D8453F"); d.addColorStop(0.55, "#F07A68"); d.addColorStop(1, "#6E0F1B"); g.fillStyle = d; g.fill(f); g.lineCap = "round"; for (let j = -4; j <= 4; j++) { const h = []; for (let i = 1; i < n; i++) h.push(P(i / n, j / 4.8)); linea(g, h, j % 2 ? "rgba(70,6,18,0.5)" : "rgba(255,190,170,0.4)", j % 2 ? 6 : 3.5); } };
  g.save(); g.globalAlpha *= 0.62; huso((x, y) => [x, y], -60, H - 30, (u) => -24 + 10 * Math.sin(3 * u), 84); huso(E.F, 44, L - 30, () => 4, 72); g.restore();
}
// El agua: llena la bola del bíceps como un globo. Su superficie queda siempre horizontal en la pantalla.
const AGUA = { nivel: 0.66, ola: 0.5 };
function agua(g, E, v, t, op) {
  const { nivel, ola } = { ...AGUA, ...op }, { B } = E, k1 = 0.95, al = B.q, ax = v.ca, ay = -v.sa, gx = v.sa, gy = v.ca;       // (ax, ay): la horizontal de la pantalla; (gx, gy): hacia abajo
  const globo = poli(contornoBola({ ...B, a: B.a * k1, b: B.b * k1 }, 0, 6.2832, 72)), h = k1 * Math.hypot(B.b * gx, B.a * gy), w = k1 * Math.hypot(B.b * ax, B.a * ay), s0 = h * (1 - 2 * acota(nivel)), en = (p, q) => [B.x + p * ax + q * gx, B.y + p * ay + q * gy];
  const onda = (p, f) => ola * h * (0.1 * Math.sin((p / w) * 2.6 - t * 7.2 + f) + 0.055 * Math.sin((p / w) * 5.3 + t * 9.1 + f * 1.7) + 0.16 * (p / w) * Math.sin(t * 5.4 + f * 0.4)), N = 30, del = [], tra = [], fondo = 0.13 * Math.sqrt(Math.max(0.05, 1 - (s0 / h) ** 2)) * w;
  for (let i = 0; i <= N; i++) { const p = w * 1.05 * (2 * (i / N) - 1), c = Math.sqrt(Math.max(0, 1 - (p / w) ** 2)); del.push(en(p, s0 + fondo * c * 0.6 + onda(p, 0))); tra.push(en(p, s0 - fondo * c * 0.6 + onda(p, 1.1) * 0.7)); }
  const abajo = [en(w * 1.4, h * 1.5), en(-w * 1.4, h * 1.5)], cuerpo = new Path2D(globo).op(poli([...del, ...abajo]), PathOp.Intersect), cara = new Path2D(globo).op(poli([...tra, ...del.slice().reverse()]), PathOp.Intersect) /* op() cambia el propio camino: sobre copias */, vb = ventana(g, globo.getBounds());
  // el aire del globo y su membrana
  g.save(); g.clip(globo); g.fillStyle = "rgba(120,200,255,0.13)"; g.fill(globo);
  const d = g.createLinearGradient(...en(0, s0 - fondo), ...en(0, s0 + fondo * 1.4)); d.addColorStop(0, "rgba(60,140,240,0.75)"); d.addColorStop(1, "rgba(196,236,255,0.95)"); g.fillStyle = d; g.fill(cara);
  if (vb) pon(g, recorre("agua", vb, cuerpo, (X, Y) => {
    const p = (X - B.x) / B.b, q = (Y - B.y) / B.a, r2 = Math.min(1, p * p + q * q), sx = p * ax + q * ay, sy = p * gx + q * gy, ho = acota((sy * h - s0) / (h - s0 + 1)), foco = acota(0.52 * sx + 0.74 * sy + 0.12) ** 2.4, bor = r2 * r2 * r2;
    const c = Math.sin(X * 0.023 + t * 1.9 + 1.9 * Math.sin(Y * 0.017 - t * 1.3)) + Math.sin(Y * 0.027 - t * 1.6 + 1.7 * Math.sin(X * 0.021 + t * 1.1)), ca = Math.max(0, 1 - Math.abs(c) * 1.5) ** 2 * (0.5 - 0.3 * ho), z = acota(1 - ho * 1.15);
    Cr = 24 + 62 * z + 130 * foco + 190 * ca - 20 * bor; Cg = 96 + 84 * z + 118 * foco + 150 * ca - 42 * bor; Cb = 214 + 40 * z + 41 * foco + 60 * ca - 40 * bor; return 226;
  }), vb, cuerpo);
  // burbujas que suben y se acaban en la superficie
  g.save(); g.clip(cuerpo); const az = k.azar(41); for (let i = 0; i < 20; i++) { const a = az(), b = az(), c = az(), f = az(), u = (t * (0.22 + 0.3 * c) * (1 + ola) + a) % 1, r = (5 + 15 * b * b) * Math.sqrt(al) * Math.max(0.06, rampa(u, 0, 0.12)), q = mez(h * 0.96, s0, u), m = Math.sqrt(Math.max(0, 1 - (q / h) ** 2)) * w * 0.86, [x, y] = en((2 * f - 1) * m + 12 * Math.sin(t * 5 + i * 2), q), e = g.createRadialGradient(x, y, r * 0.55, x, y, r); e.addColorStop(0, "rgba(255,255,255,0.05)"); e.addColorStop(0.8, "rgba(220,244,255,0.5)"); e.addColorStop(1, "rgba(255,255,255,0.85)"); g.fillStyle = e; g.beginPath(); g.arc(x, y, r, 0, 6.28); g.fill(); const [hx, hy] = [x - r * 0.35 * ax - r * 0.4 * gx, y - r * 0.35 * ay - r * 0.4 * gy]; g.fillStyle = "rgba(255,255,255,0.9)"; g.beginPath(); g.arc(hx, hy, r * 0.2, 0, 6.28); g.fill(); } g.restore();
  g.lineJoin = g.lineCap = "round"; linea(g, tra, "rgba(214,242,255,0.5)", 3); linea(g, del, "rgba(255,255,255,0.35)", 12); linea(g, del, "rgba(244,252,255,0.95)", 4.5);
  g.restore();
  // la goma del globo: su orilla y sus brillos de ventana
  g.strokeStyle = "rgba(150,215,255,0.28)"; g.lineWidth = 13; g.stroke(globo); g.strokeStyle = "rgba(206,238,255,0.9)"; g.lineWidth = 3.6; g.stroke(globo);
  const br = (a0, a1, r0, r1, c) => { const o = [], i1 = [], n = 14, gi = Math.atan2(v.sa, v.ca); for (let i = 0; i <= n; i++) { const u = i / n, a = mez(a0, a1, u) - gi, e = Math.sin(Math.PI * u) ** 0.5; o.push([B.x + B.b * Math.cos(a) * mez((r0 + r1) / 2, r1, e), B.y + B.a * Math.sin(a) * mez((r0 + r1) / 2, r1, e)]); i1.push([B.x + B.b * Math.cos(a) * mez((r0 + r1) / 2, r0, e), B.y + B.a * Math.sin(a) * mez((r0 + r1) / 2, r0, e)]); } g.fillStyle = c; g.fill(poli([...o, ...i1.reverse()])); };
  br(0.18, 0.92, 0.84, 0.89, "rgba(255,255,255,0.55)"); br(-0.72, -0.12, 0.75, 0.86, "rgba(255,255,255,0.6)"); br(-0.02, 0.06, 0.78, 0.85, "rgba(255,255,255,0.5)");
}

// ---------------------------------------------------------------- el nudo del globo y el chorro
// Sale de (x, y) hacia el ángulo a (radianes, en la pantalla). En píxeles de la pantalla y con su gravedad.
function chorrito(g, x, y, a, e, f, t) {
  if (f <= 0.01) return; const V = (900 + 900 * f) * Math.sqrt(e), G = 2300, N = 34, dur = 0.9, P = (u, da = 0, kv = 1) => { const s = t - u, an = a + 0.035 * Math.sin(s * 19) + 0.02 * Math.sin(s * 31 + 1) + da, v = V * kv * (0.9 + 0.1 * Math.sin(s * 31)); return [x + Math.cos(an) * v * u, y + Math.sin(an) * v * u + 0.5 * G * u * u]; };
  const C = [], W = []; for (let i = 0; i <= N; i++) { const u = (i / N) * dur; C.push(P(u)); W.push(e * f * (8 + 34 * u) * (1 + 0.2 * Math.sin((t - u) * 40) * rampa(u, 0.05, 0.3)) * (1 - 0.55 * rampa(u, 0.45, dur))); }
  const cinta = (q, dx) => { const o = [], i1 = []; C.forEach(([X, Y], i) => { const p = C[Math.max(0, i - 1)], n = C[Math.min(N, i + 1)], l = Math.hypot(n[0] - p[0], n[1] - p[1]) || 1, nx = -(n[1] - p[1]) / l, ny = (n[0] - p[0]) / l; o.push([X + nx * W[i] * (q + dx), Y + ny * W[i] * (q + dx)]); i1.push([X - nx * W[i] * (q - dx), Y - ny * W[i] * (q - dx)]); }); return poli([...o, ...i1.reverse()]); };
  g.save(); g.fillStyle = "rgba(74,155,255,0.25)"; g.fill(cinta(1.9, 0)); g.fillStyle = "#2F7BE8"; g.fill(cinta(1, 0)); g.fillStyle = "#6CB6FF"; g.fill(cinta(0.66, 0.22)); g.fillStyle = "rgba(240,250,255,0.95)"; g.fill(cinta(0.2, 0.4));
  const r = k.azar(9); for (let i = 0; i < 64; i++) { const p = 0.5 + 0.5 * r(), u = ((t / p + r()) % 1) * p * 1.05, da = (r() - 0.5) * 0.5, kv = 0.7 + 0.5 * r(), z = e * (3 + 11 * r() * r()) * (0.5 + 0.5 * f), [X, Y] = P(u, da, kv), [X2, Y2] = P(u + 0.012, da, kv), an = Math.atan2(Y2 - Y, X2 - X); if (r() > 0.35 + 0.65 * f) continue; g.save(); g.translate(X, Y); g.rotate(an); g.fillStyle = "#3F90F5"; g.beginPath(); g.ellipse(0, 0, z * 1.5, z, 0, 0, 6.28); g.fill(); g.rotate(-an); g.fillStyle = "rgba(235,248,255,0.9)"; g.beginPath(); g.arc(-z * 0.3, -z * 0.34, z * 0.34, 0, 6.28); g.fill(); g.restore(); }
  g.restore(); k.brillo(g, x, y, 190 * e * f, "150,210,255", 0.7 * f);
}
function nudo(g, x, y, a, e, piel, sale, t) { // la boquilla atada del globo: cuello, nudo y labio
  if (sale <= 0.01) return; g.save(); g.translate(x, y); g.rotate(a); g.scale(e * sale * (1 + 0.04 * Math.sin(t * 40)), e * sale); g.lineJoin = "round";
  const tona = (A1, B1) => `rgb(${k.mezRgb(B1, A1, piel)})`, d = g.createLinearGradient(0, -34, 0, 34); d.addColorStop(0, tona("250,196,160", "214,244,255")); d.addColorStop(0.45, tona("214,128,92", "88,168,240")); d.addColorStop(1, tona("120,58,36", "20,70,150"));
  const p = poli([...suaves([[-26, -30], [-10, -24], [10, -15], [22, -11], [34, -17], [52, -30], [60, -27]], false, 6), ...suaves([[60, 27], [52, 30], [34, 17], [22, 11], [10, 15], [-10, 24], [-26, 30]], false, 6)]); g.fillStyle = d; g.fill(p);
  for (const [X, w, h] of [[16, 9, 15], [25, 9, 14]]) { g.fillStyle = tona("196,104,72", "70,150,230"); g.beginPath(); g.ellipse(X, 0, w * 0.62, h, 0.12, 0, 6.28); g.fill(); g.strokeStyle = tona("255,214,184", "224,246,255"); g.lineWidth = 2.4; g.beginPath(); g.ellipse(X - 1, 0, w * 0.5, h * 0.86, 0.12, 3.4, 4.9); g.stroke(); }
  g.fillStyle = tona("232,150,112", "130,200,255"); g.beginPath(); g.ellipse(58, 0, 10, 31, 0, 0, 6.28); g.fill(); g.fillStyle = tona("92,36,24", "12,44,110"); g.beginPath(); g.ellipse(60, 0, 5, 19, 0, 0, 6.28); g.fill(); g.strokeStyle = "rgba(255,255,255,0.6)"; g.lineWidth = 2.6; g.beginPath(); g.ellipse(58, 0, 8.5, 28, 0, 3.5, 5.2); g.stroke(); g.restore();
}

// Detalles de la piel: venas y arrugas, y el borde de contraluz.
function detalles(g, E, forma, l) {
  const { B, F } = E, vena = (pts, w, al) => { pincel(g, pts.map(([x, y]) => [x + 2.5, y + 3.5]), w, A("#7A3A1E", 0.34 * al)); pincel(g, pts, w * 0.9, A("#C98A66", 0.4 * al)); pincel(g, pts.map(([x, y]) => [x - 1.5, y - 2]), w * 0.4, A("#FFE0C4", 0.75 * al)); }, en = (p, q) => [B.x + p * B.b, B.y + q * B.a], m = rampa(B.q, 1.05, 2);
  g.save(); g.clip(forma);
  vena([F(20, 60), F(34, 130), F(16, 205), F(30, 285), F(18, 360)], 9, 0.55 + 0.4 * m); vena([F(16, 205), F(-10, 250), F(-4, 320)], 6, 0.45 + 0.4 * m);
  if (m > 0) { vena([en(-0.3, 0.72), en(-0.02, 0.42), en(0.2, 0.16), en(0.16, -0.16), en(0.36, -0.42)], 6 + 9 * m, m); vena([en(0.2, 0.16), en(0.46, 0.08), en(0.62, -0.12)], 4 + 7 * m, m); vena([en(-0.02, 0.42), en(-0.24, 0.3), en(-0.36, 0.08)], 4 + 5 * m, m * 0.8); }
  const a = Math.PI - 0.5 * E.fi; for (const [d, r, al] of [[-0.3, 62, 0.3], [0.02, 70, 0.34], [0.32, 60, 0.26]]) pincel(g, [-0.3, 0, 0.3].map((q) => [Math.cos(a + d + q * 0.5) * (r + 9 * Math.abs(q)), H + Math.sin(a + d + q * 0.5) * (r + 9 * Math.abs(q))]), 4, A("#7A3A1E", al * (0.4 + 0.6 * E.c))); // las arruguitas del codo
  for (const [y, al] of [[L - 6, 0.34], [L + 8, 0.24]]) pincel(g, [F(-58, y), F(0, y + 8), F(56, y - 4)], 4, A("#7A3A1E", al));
  for (const [x, y] of [F(-52, 150), F(56, 300), [-70, 420]]) { g.fillStyle = A("#5A2716", 0.6); g.beginPath(); g.arc(x, y, 4, 0, 6.28); g.fill(); }
  g.restore(); filo(g, forma, l, 3.4, 1, 0.62);
}

// ================================================================ el brazo
export function brazo(g, { x = 130, y = 660, e = 1, giro = 20, codo = 105, biceps = 1, triceps = 1, piel = 1, mancuerna = true, agua: ag, tiembla, chorro = 0, nudo: nu, haciaChorro = 38, dentro, pecho, t = 0 } = {}) {
  const E = esqueleto({ codo, biceps, triceps, tiembla }), cg = Math.cos(giro * RAD), sg = Math.sin(giro * RAD), aqui = ([X, Y]) => ({ x: x + e * (X * cg + Y * sg), y: y + e * (-X * sg + Y * cg) }), { B, F } = E;
  const fuera = piel < 1 ? 1 - piel : 0, ac = haciaChorro * RAD, c0 = aqui([0, H]), rn = (RC + 22) * e, sale = nu ?? rampa(chorro, 0, 0.12), P = { hombro: aqui([0, 0]), codo: c0, muneca: aqui(F(0, L)), puno: { ...aqui(F(0, L + MANGO)), ang: (90 - giro - codo) * RAD }, biceps: { ...aqui([B.x, B.y]), ang: (90 - giro) * RAD, largo: 2 * B.a * e, alto: 2 * B.b * e } };
  if (sale > 0.01) { const X = c0.x + Math.cos(ac) * rn, Y = c0.y + Math.sin(ac) * rn; chorrito(g, X + Math.cos(ac) * 58 * e, Y + Math.sin(ac) * 58 * e, ac, e, chorro, t); nudo(g, X, Y, ac, e, piel, sale, t); }
  g.save(); g.translate(x, y); g.scale(e, e); g.rotate(-giro * RAD);
  const M = manga(E, giro), forma = siluetas(E), v = ventana(g, forma.getBounds()), vt = ventana(g, M.torso.getBounds()), vm = ventana(g, M.forma.getBounds()); E.dedos = sombraDedos;
  if (vt) pon(g, iluminaTela(E, M, vt, M.torso, "torso"), vt, M.torso);
  if (pecho) { g.save(); g.clip(M.torso); g.rotate(giro * RAD); g.scale(1 / e, 1 / e); g.translate(-x, -y); pecho(g, P); g.restore(); }   // lo que lleve la camiseta: en píxeles de la pantalla, recortado a ella
  if (v && fuera) {
    const l = luzDe(v); g.save(); g.globalAlpha *= Math.min(1, fuera * 1.5);
    for (const [w, a] of [[34, 0.07], [20, 0.1], [9, 0.16]]) { g.strokeStyle = `rgba(150,235,230,${a})`; g.lineWidth = w; g.lineJoin = "round"; g.stroke(forma); }
    g.fillStyle = "rgba(4,17,20,0.66)"; g.fill(forma); g.save(); g.clip(forma); carne(g, E); if (ag !== false) agua(g, E, v, t, ag); g.restore();
    if (dentro) { g.save(); g.clip(forma); g.rotate(giro * RAD); g.scale(1 / e, 1 / e); g.translate(-x, -y); dentro(g, P); g.restore(); }
    pon(g, recorre("vidrio", v, forma, (X, Y) => { superficieBrazo(E, l, X, Y); return cristal(l, 1 - 0.75 * Wb) * (1 - 0.25 * Wb); }), v, forma); filo(g, forma, l, 3.6); g.restore();
  }
  if (v && piel > 0) { pon(g, iluminaPiel(E, v, forma), v, forma, piel); g.save(); g.globalAlpha *= piel; detalles(g, E, forma, luzDe(v)); g.restore(); }
  if (vm) { pon(g, iluminaTela(E, M, vm, M.forma, "manga"), vm, M.forma); costuras(g, M); filo(g, M.forma, luzDe(vm), 3.4, 1, 0.7); }
  g.save(); g.translate(0, H); g.rotate(-codo * RAD); g.translate(0, L); if (mancuerna) mancuernaDe(g); dedos(g, piel); g.restore();
  g.restore(); return P;
}

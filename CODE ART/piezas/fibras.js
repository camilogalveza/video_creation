// (borrador) El mundo dentro del músculo.
import * as k from "#kit";
import { PAL, rgb } from "#piezas/pintura.js";

const { mez, suave, tramo, azar } = k, { sin, cos, tan, asin, sqrt, abs, floor, ceil, min, max, hypot, exp, pow, PI } = Math, VUELTA = PI * 2;
const lim = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const escalon = (x, a, b) => { const u = lim((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const num = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mez3 = (a, b, u) => [mez(a[0], b[0], u), mez(a[1], b[1], u), mez(a[2], b[2], u)];
const porI = (v, i, def) => (v === undefined ? def : typeof v === "function" ? v(i) : Array.isArray(v) ? v[i % v.length] : v);

// ================================================================ las texturas (una vez)
const TU = 512, TV = 256;      // la piel de una fibra: a lo largo × alrededor
// ruido que casa por los bordes: w × h valores de 0 a 1, con ex × ey bultos
function nube(w, h, ex, ey, oct, semilla) {
  const out = new Float32Array(w * h); let amp = 1, tot = 0;
  for (let o = 0; o < oct; o++, ex *= 2, ey *= 2, amp *= 0.5) {
    const r = azar(semilla + o * 101), G = Float32Array.from({ length: ex * ey }, r); tot += amp;
    for (let y = 0; y < h; y++) {
      const fy = (y * ey) / h, y0 = floor(fy), v = fy - y0, m = v * v * v * (v * (v * 6 - 15) + 10), a = (y0 % ey) * ex, b = ((y0 + 1) % ey) * ex;
      for (let x = 0; x < w; x++) { const fx = (x * ex) / w, x0 = floor(fx), u = fx - x0, e = u * u * u * (u * (u * 6 - 15) + 10), c = x0 % ex, d = (x0 + 1) % ex; out[y * w + x] += amp * mez(mez(G[a + c], G[a + d], e), mez(G[b + c], G[b + d], e), m); }
    }
  }
  for (let i = 0; i < out.length; i++) out[i] /= tot;
  return out;
}
let TX;
function texturas() {
  if (TX) return TX;
  // piel: 4 valores por punto: la onda de las estrías, la mancha de color, y hacia dónde se inclina (a lo largo, alrededor)
  const onda = nube(TU, TV, 6, 5, 3, 5), mancha = nube(TU, TV, 5, 12, 3, 9), pliegue = nube(TU, TV, 4, 22, 2, 21), bulto = nube(TU, TV, 11, 7, 2, 44), piel = new Int8Array(TU * TV * 4);
  const alto = pliegue.map((v, i) => v * 0.6 + bulto[i]), At = (x, y) => alto[(y & (TV - 1)) * TU + (x & (TU - 1))], bit = (v) => max(-127, min(127, Math.round(v * 127)));
  for (let y = 0; y < TV; y++) for (let x = 0; x < TU; x++) { const p = y * TU + x; piel[p * 4] = bit(onda[p] * 2 - 1); piel[p * 4 + 1] = bit((mancha[p] - 0.5) * 2.6); piel[p * 4 + 2] = bit((At(x + 2, y) - At(x - 2, y)) * 5); piel[p * 4 + 3] = bit((At(x, y + 1) - At(x, y - 1)) * 5); }
  // el perfil de una estría (un sarcómero): banda oscura ancha, banda clara y, en medio de la clara, la línea fina. 16 niveles
  // de detalle: cuanto más pequeña se ve, más suave (así nunca hace aguas).
  const NIV = 16, PF = new Float32Array(NIV * 256), PD = new Float32Array(NIV * 256), base = new Float32Array(256);
  for (let i = 0; i < 256; i++) { const u = i / 256, a = escalon(u, 0.02, 0.1) * (1 - escalon(u, 0.5, 0.58)), z = exp(-pow((u - 0.79) / 0.028, 2)), h = exp(-pow((u - 0.3) / 0.05, 2)); base[i] = 1 - a * 0.92 - z * 0.75 + h * 0.22 * a; }
  for (let n = 0; n < NIV; n++) { const an = 1 + n * n * 1.05, R = ceil(an * 2); for (let i = 0; i < 256; i++) { let s = 0, w = 0; for (let j = -R; j <= R; j++) { const e = exp(-(j * j) / (2 * an * an)); s += e * base[(i + j + 2560) & 255]; w += e; } PF[n * 256 + i] = s / w; } for (let i = 0; i < 256; i++) PD[n * 256 + i] = (PF[n * 256 + ((i + 2) & 255)] - PF[n * 256 + ((i - 2) & 255)]) * 6; }
  // el corte: los cables finos (miofibrillas) apretados, cada uno con su cúpula, su tono y su altura
  const NC = 512, corte = new Int8Array(NC * NC * 3), n = 24, r = azar(4), P = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) P.push({ x: (i + (j % 2) * 0.5 + (r() - 0.5) * 0.42) / n, y: (j + (r() - 0.5) * 0.42) / n, l: r() });
  for (let y = 0; y < NC; y++) for (let x = 0; x < NC; x++) {
    const u = x / NC, v = y / NC, j0 = floor(v * n), i0 = floor(u * n); let d1 = 9, d2 = 9, q = null, qx = 0, qy = 0;
    for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) { const c = P[((j0 + dj + n) % n) * n + ((i0 + di + n) % n)]; let ex = u - c.x, ey = v - c.y; ex -= Math.round(ex); ey -= Math.round(ey); const d = hypot(ex, ey) * n; if (d < d1) { d2 = d1; d1 = d; q = c; qx = ex * n; qy = ey * n; } else if (d < d2) d2 = d; }
    const b = escalon(d2 - d1, 0.04, 0.42), p = (y * NC + x) * 3; corte[p] = 127 * b * (0.55 + 0.45 * q.l); corte[p + 1] = bit(qx * 1.35 * (0.5 + 0.5 * b)); corte[p + 2] = bit(qy * 1.35 * (0.5 + 0.5 * b));
  }
  const col = Float32Array.from({ length: 256 }, ((r) => () => (r() - 0.5) * 0.3)(azar(8)));
  return (TX = { piel, PF, PD, corte, col, NIV, NC, n });
}

// ================================================================ la luz
// Una bola pintada con la luz de la casa (arriba a la izquierda) y el contraluz por la derecha: el color de cada punto de
// un tubo se busca en ella según hacia dónde mira. Por paleta: 256 × 256 × [luz directa r, g, b, ambiente r, g, b].
const LUZ = k.uni([-0.46, -0.6, 0.66]), MEDIA = k.uni([LUZ[0], LUZ[1], LUZ[2] + 1]);
const bolas = new Map();
function bola(pal, contra = "150,235,255") {
  const id = JSON.stringify(pal) + contra; if (bolas.has(id)) return bolas.get(id);
  const [L, M, S] = (typeof pal === "string" ? PAL[pal] : pal).map(num), C = contra.split(",").map(Number), o = new Uint8ClampedArray(65536 * 6);
  const rampa = [[0, mez3([8, 2, 8], S, 0.25)], [0.16, mez3([8, 2, 8], S, 0.8)], [0.4, mez3(S, M, 0.5)], [0.62, M], [0.86, L], [1, mez3(L, [255, 244, 232], 0.45)]];
  const tono = (u) => { let i = 0; while (i < rampa.length - 2 && u > rampa[i + 1][0]) i++; return mez3(rampa[i][1], rampa[i + 1][1], lim((u - rampa[i][0]) / (rampa[i + 1][0] - rampa[i][0]))); };
  for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) {
    let x = (i - 127.5) / 118, y = (j - 127.5) / 118; const l = hypot(x, y); if (l > 0.999) { x *= 0.999 / l; y *= 0.999 / l; }
    const z = sqrt(max(0, 1 - x * x - y * y)), d = lim((x * LUZ[0] + y * LUZ[1] + z * LUZ[2] + 0.38) / 1.38), c = tono(d), p = (j * 256 + i) * 6;
    const f = pow(1 - z, 2.2), bo = pow(escalon(x * 0.9 + y * 0.42, 0.5, 1), 1.5) * f, am = 0.5 - 0.5 * y, a = mez3(mez3([14, 4, 16], S, 0.5), mez3(S, M, 0.4), am);
    for (let h = 0; h < 3; h++) { o[p + h] = c[h]; o[p + 3 + h] = a[h] * 0.42 + C[h] * bo * 1.1; }
  }
  bolas.set(id, o); return o;
}
// el brillo húmedo: la película de agua que lo cubre todo
let BRI;
const brilloHumedo = () => (BRI ??= Uint8ClampedArray.from({ length: 65536 }, (_, p) => { let x = ((p & 255) - 127.5) / 118, y = ((p >> 8) - 127.5) / 118; const l = hypot(x, y); if (l > 0.999) { x *= 0.999 / l; y *= 0.999 / l; } const z = sqrt(max(0, 1 - x * x - y * y)), h = max(0, x * MEDIA[0] + y * MEDIA[1] + z * MEDIA[2]); return 255 * min(1, 0.95 * pow(h, 110) + 0.2 * pow(h, 18)); }));

// ================================================================ el lienzo con profundidad
const LN = 256, MAXA = 6000, MAXT = 700;
let B;
function mesa(n) {
  if (!B) { B = { n: 0, A: {}, P: {} }; for (const c of ["s", "ax", "ay", "fx", "fy", "tx", "ty", "ph", "luz", "irr", "dan", "nie", "al", "oc", "niv", "paso", "cam", "pu"]) B.A[c] = new Float32Array(MAXA); B.A.o = new Int32Array(MAXA); B.A.m = new Uint8Array(MAXA); for (const c of ["na", "nb", "th", "du", "dz", "ao", "so", "de"]) B.P[c] = new Float32Array(LN * MAXT); }
  if (B.n < n) { B.n = n; B.Z = new Float32Array(n); B.Q = new Int16Array(n); B.S = new Float32Array(n); B.V = new Float32Array(n); }
  return B;
}
// Abre la mesa sobre la parte de la pantalla que ocupa caja (en las coordenadas de g). q: la finura (1 = la del lienzo).
function abre(g, [x0, y0, x1, y1], q) {
  const m = g.getTransform(), W = g.canvas.width, H = g.canvas.height, X = [], Y = [];
  for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) { X.push(m.a * x + m.c * y + m.e); Y.push(m.b * x + m.d * y + m.f); }
  const X0 = max(0, floor(min(...X))), Y0 = max(0, floor(min(...Y))), w = ceil((min(W, max(...X)) - X0) * q), h = ceil((min(H, max(...Y)) - Y0) * q);
  if (w < 2 || h < 2) return null;
  mesa(w * h); B.Z.fill(1e9, 0, w * h); B.Q.fill(-1, 0, w * h);
  const e = hypot(m.a, m.b) * q; return { m, q, e, X0, Y0, w, h, nA: 0, nT: 0, gir: [(m.a * q) / e, (m.b * q) / e, (m.c * q) / e, (m.d * q) / e] };
}
const aX = (L, x, y) => (L.m.a * x + L.m.c * y + L.m.e - L.X0) * L.q, aY = (L, x, y) => (L.m.b * x + L.m.d * y + L.m.f - L.Y0) * L.q;

// Un triángulo con profundidad z y dos valores (s, v) que se reparten por dentro. o ≥ 0: es de un tubo (v busca en su perfil
// cuánto asoma); s0, ds: para cortar lo que pasa del extremo.
function tri(L, a, b, c, q, o, ez, s0, ds) {
  const { w: W, h: H } = L, [x0, y0, z0, u0, v0] = a, [x1, y1, z1, u1, v1] = b, [x2, y2, z2, u2, v2] = c;
  const ex = x1 - x0, ey = y1 - y0, fx = x2 - x0, fy = y2 - y0, det = ex * fy - fx * ey; if (abs(det) < 1e-6) return;
  const i = 1 / det, gx = (p, r) => (p * fy - r * ey) * i, gy = (p, r) => (r * ex - p * fx) * i;
  const zx = gx(z1 - z0, z2 - z0), zy = gy(z1 - z0, z2 - z0), ux = gx(u1 - u0, u2 - u0), uy = gy(u1 - u0, u2 - u0), vx = gx(v1 - v0, v2 - v0), vy = gy(v1 - v0, v2 - v0);
  const { Z, Q, S, V } = B, { dz: PZ, du: PU } = B.P, corta = ds !== undefined;
  for (let y = max(0, ceil(min(y0, y1, y2) - 0.5)), yf = min(H - 1, ceil(max(y0, y1, y2) - 0.5)); y <= yf; y++) {
    const yc = y + 0.5; let xa = 1e9, xb = -1e9, x;
    if (y0 <= yc !== y1 <= yc) { x = x0 + ((yc - y0) * ex) / ey; if (x < xa) xa = x; if (x > xb) xb = x; }
    if (y1 <= yc !== y2 <= yc) { x = x1 + ((yc - y1) * (x2 - x1)) / (y2 - y1); if (x < xa) xa = x; if (x > xb) xb = x; }
    if (y2 <= yc !== y0 <= yc) { x = x2 + ((yc - y2) * (x0 - x2)) / (y0 - y2); if (x < xa) xa = x; if (x > xb) xb = x; }
    const pa = max(0, ceil(xa - 0.5)), pb = min(W - 1, ceil(xb - 0.5) - 1); if (pb < pa) continue;
    const dx = pa + 0.5 - x0, dy = yc - y0; let z = z0 + dx * zx + dy * zy, u = u0 + dx * ux + dy * uy, v = v0 + dx * vx + dy * vy;
    if (o < 0) for (let p = y * W + pa, pf = y * W + pb; p <= pf; p++, z += zx, u += ux, v += vx) { if (z < Z[p]) { Z[p] = z; Q[p] = q; S[p] = u; V[p] = v; } }
    else for (let p = y * W + pa, pf = y * W + pb; p <= pf; p++, z += zx, u += ux, v += vx) {
      const j = o + (v < 0 ? 0 : v > LN - 1 ? LN - 1 : v | 0), zz = z - PZ[j] * ez;
      if (zz < Z[p]) { if (corta && s0 + u * ds + PU[j] < 0) continue; Z[p] = zz; Q[p] = q; S[p] = u; V[p] = v; }
    }
  }
}

// El perfil de un tubo: lo que se ve de su sección, de un borde (0) al otro (LN - 1). rho(θ): el radio en cada dirección (θ = 0
// mira hacia nosotros). vec: los de al lado [{ a, b, r }], que le quitan luz. sf, cf: seno y coseno de lo que se mete hacia
// el fondo. la, lb: hacia dónde está la luz, en el plano de la sección. Devuelve sus bordes.
function perfil(L, rho, vec, sf, cf, la, lb) {
  const o = LN * L.nT++, P = B.P, N = 120, T = [], tf = sf / max(0.2, cf);
  for (let i = 0; i <= N; i++) { const th = mez(-1.72, 1.72, i / N), r = rho(th); T.push([r * sin(th), r * cos(th), th]); }
  let i0 = 0, i1 = N; T.forEach((q, i) => { if (q[0] < T[i0][0]) i0 = i; if (q[0] > T[i1][0]) i1 = i; });
  const nor = T.map((_, i) => { const a = T[max(0, i - 2)], b = T[min(N, i + 2)], x = -(b[1] - a[1]), y = b[0] - a[0], l = hypot(x, y) || 1; return [x / l, y / l]; });
  const a0 = T[i0][0], a1 = T[i1][0], ll = hypot(la, lb) || 1; let i = i0;
  for (let j = 0; j < LN; j++) {
    const a = mez(a0, a1, (j + 0.5) / LN); while (i < i1 - 1 && T[i + 1][0] < a) i++;
    const u = lim((a - T[i][0]) / (T[i + 1][0] - T[i][0] || 1)), b = mez(T[i][1], T[i + 1][1], u); let na = mez(nor[i][0], nor[i + 1][0], u), nb = max(0, mez(nor[i][1], nor[i + 1][1], u)); const l = hypot(na, nb) || 1; na /= l; nb /= l;
    let oc = 0, so = 1;
    for (const q of vec) { const da = q.a - a, db = q.b - b, d = hypot(da, db) || 1, m = (da * na + db * nb) / d; oc += max(0, m + 0.15) * pow(min(1.2, q.r / d), 2) * 0.62; if ((da * la + db * lb) / ll > 0) so *= 1 - 0.75 * escalon(abs(da * lb - db * la) / ll, q.r * 1.15, q.r * 0.45); }
    const p = o + j; P.na[p] = na; P.nb[p] = nb; P.th[p] = mez(T[i][2], T[i + 1][2], u) / VUELTA; P.du[p] = -b * tf; P.dz[p] = b * cf; P.ao[p] = exp(-oc * 1.35); P.so[p] = so; P.de[p] = lim(nb * 2.1 - 0.12);
  }
  return { o, a0, a1 };
}

// Un anillo de un tubo: lo que se apunta en cada paso a lo largo.
const VACIO = { luz: 0, irr: 0, dan: 0, nie: 0, al: 1, oc: 1, ph: 0, pu: 0, cam: 0, paso: 12, niv: 0 };
function apunta(q, an, mat, o) { const A = B.A; for (const c in VACIO) A[c][q] = an[c] ?? VACIO[c]; A.s[q] = an.s; A.m[q] = mat; A.o[q] = o; }
const gira = (L, q, r) => { const G = L.gir, A = B.A, rot = (x, y, u, v) => { A[u][q] = G[0] * x + G[2] * y; A[v][q] = G[1] * x + G[3] * y; }; rot(r.ax, r.ay, "ax", "ay"); rot(r.fx, r.fy, "fx", "fy"); rot(r.tx, r.ty, "tx", "ty"); };
// Un tubo por sus anillos: [{ x, y, z, e (escala), s, ax, ay, fx, fy, tx, ty, … }] en las coordenadas de g.
function tuboR(L, an, pf, mat, corta) {
  const q0 = L.nA, A = B.A; if (q0 + an.length > MAXA) return; L.nA += an.length;
  const P = an.map((r, i) => { const q = q0 + i; apunta(q, r, mat, pf.o); gira(L, q, r); return { X: aX(L, r.x, r.y), Y: aY(L, r.x, r.y), e: r.e * L.e, ax: A.ax[q], ay: A.ay[q], z: r.z * L.e, s: r.s }; });
  for (let i = 0; i < P.length - 1; i++) {
    const p = P[i], n = P[i + 1], v1 = LN - 0.01, pt = (c, a, u, v) => [c.X + c.ax * a * c.e, c.Y + c.ay * a * c.e, c.z, u, v], a = pt(p, pf.a0, 0, 0), b = pt(p, pf.a1, 0, v1), c = pt(n, pf.a0, 1, 0), d = pt(n, pf.a1, 1, v1), ez = (p.e + n.e) / 2, ds = corta && i < corta ? n.s - p.s : undefined;
    tri(L, a, b, c, q0 + i, pf.o, ez, p.s, ds); tri(L, b, d, c, q0 + i, pf.o, ez, p.s, ds);
  }
}
// La cara de un corte: un abanico desde el centro. r: el anillo del extremo.
function caraR(L, r, rho, cf, mat, datos) {
  const q = L.nA++, A = B.A; apunta(q, { ...r, ...datos }, mat, 0); gira(L, q, r);
  const X = aX(L, r.x, r.y), Y = aY(L, r.x, r.y), e = r.e * L.e, N = 44, ax = A.ax[q], ay = A.ay[q], fx = A.fx[q], fy = A.fy[q];
  const V = Array.from({ length: N + 1 }, (_, i) => { const th = (i / N) * VUELTA, R = rho(th), a = R * sin(th), b = R * cos(th); return [X + (ax * a + fx * b) * e, Y + (ay * a + fy * b) * e, r.z * L.e - b * cf * e, sin(th), cos(th)]; });
  for (let i = 0; i < N; i++) tri(L, [X, Y, r.z * L.e, 0, 0], V[i], V[i + 1], q, -1, 0);
}

// Da luz a todo lo que hay en la mesa y lo pone en g.
let IM, LZ, CZ;
function revela(L, g, { bolas: MB, niebla = [30, 8, 14] }) {
  const { w: W, h: H } = L, T = texturas(), BR = brilloHumedo(), { Z, Q, S, V, A, P } = B;
  if (!LZ || LZ.width < W || LZ.height < H) { LZ = k.lienzo(max(W, LZ?.width ?? 0), max(H, LZ?.height ?? 0)); CZ = LZ.getContext("2d"); IM = CZ.createImageData(LZ.width, LZ.height); }
  const an = LZ.width, d = new Uint32Array(IM.data.buffer), [nr, ng, nb0] = niebla, { piel, PF, PD, corte, col, NC } = T, MC = NC - 1;
  const { s: As, ax: Aax, ay: Aay, fx: Afx, fy: Afy, tx: Atx, ty: Aty, ph: Aph, luz: Alu, nie: Ani, al: Aal, oc: Aoc, niv: Ann, paso: Apa, cam: Aca, pu: Apu, o: Ao, m: Am } = A, { na: Pna, nb: Pnb, th: Pth, du: Pdu, ao: Pao, so: Pso, de: Pde } = P;
  for (let y = 0; y < H; y++) for (let x = 0, p = y * W, o = y * an; x < W; x++, p++, o++) {
    const q = Q[p]; if (q < 0) { d[o] = 0; continue; }
    const mat = Am[q], bl = MB[mat], ax = Aax[q], ay = Aay[q], fx = Afx[q], fy = Afy[q], tx = Atx[q], ty = Aty[q]; let r, v, a, al, nie;
    if (mat === 1) { // la cara del corte
      const pp = S[p], qq = V[p], ro = pp * pp + qq * qq, g1 = Aca[q] * 0.34, iu = ((pp * g1 + 0.5 + Aph[q]) * NC) & MC, iv = ((qq * g1 + 0.5 + Aph[q] * 1.7) * NC) & MC, h = (iv * NC + iu) * 3;
      const funda = ro > 0.86 ? min(1, (ro - 0.86) / 0.06) : 0, bisel = ro > 0.9 ? (ro - 0.9) * 10 : 0, c0 = corte[h] / 127;
      const na = (corte[h + 1] / 127) * (1 - funda) + pp * bisel * 0.9, nb = (corte[h + 2] / 127) * (1 - funda) + qq * bisel * 0.9, lo = 1 / sqrt(1 + na * na + nb * nb);
      const nx = (na * ax + nb * fx - tx) * lo, ny = (na * ay + nb * fy - ty) * lo, ix = ((ny * 118 + 127.5) | 0) * 256 + ((nx * 118 + 127.5) | 0), i6 = ix * 6;
      const c = c0 + (0.85 - c0) * funda, sh = Aoc[q], f = (0.16 + 0.95 * c) * (0.74 + 0.3 * (1 - ro)), br = BR[ix] * 0.5 * c;
      r = (bl[i6] * sh + bl[i6 + 3]) * f + br; v = (bl[i6 + 1] * sh + bl[i6 + 4]) * f * (0.7 + 0.3 * c) + br + funda * 22; a = (bl[i6 + 2] * sh + bl[i6 + 5]) * f * (0.75 + 0.25 * c) + br + funda * 20;
      const lu = Alu[q]; if (lu > 0) { const e = lu * (0.35 + 0.65 * c) * (1.05 - ro * 0.5); r = r * (1 - 0.6 * lu) + 200 * e; v = v * (1 - 0.3 * lu) + 255 * e; a = a * (1 - 0.6 * lu) + 70 * e; }
      nie = Ani[q]; al = Aal[q];
    } else {
      const w = S[p], j = Ao[q] + (V[p] | 0), q1 = q + 1, s = As[q] + w * (As[q1] - As[q]) + Pdu[j], th = Pth[j] + Aph[q], na = Pna[j], nb = Pnb[j], de = Pde[j];
      const h = ((((th * TV) | 0) & (TV - 1)) * TU + (((s + 9999) >> 1) & (TU - 1))) * 4, on = piel[h] * 0.00787, ma = piel[h + 1] * 0.00787, bu = piel[h + 2] * 0.00787, bt = piel[h + 3] * 0.00787;
      const ct = th * 72 + on * 1.6 + 99, ci = ct | 0, cf = ct - ci - 0.5, f = s / Apa[q] + on * 1.3 + col[ci & 255] + 999, ni = Ann[q] * 256 + (((f - (f | 0)) * 256) | 0), pd = PD[ni], lz = (PF[ni] - 0.55) * de;
      const oc = Aoc[q] + w * (Aoc[q1] - Aoc[q]), ao = 1 - (1 - Pao[j]) * oc, so = 1 - (1 - Pso[j]) * oc;
      let pu = bu * 0.35 - pd * 0.07 * de + Apu[q], pt = bt * 0.55 + cf * 0.3 * de, n1 = na + pt * nb, n2 = nb - pt * na, nx = n1 * ax + n2 * fx + pu * tx, ny = n1 * ay + n2 * fy + pu * ty;
      if (nx > 1) nx = 1; else if (nx < -1) nx = -1; if (ny > 1) ny = 1; else if (ny < -1) ny = -1;
      const i6 = (((ny * 118 + 127.5) | 0) * 256 + ((nx * 118 + 127.5) | 0)) * 6;
      pu = bu * 0.5 - pd * 0.012; pt = bt * 0.7 + cf * 0.05; n1 = na + pt * nb; n2 = nb - pt * na; nx = n1 * ax + n2 * fx + pu * tx; ny = n1 * ay + n2 * fy + pu * ty;
      if (nx > 1) nx = 1; else if (nx < -1) nx = -1; if (ny > 1) ny = 1; else if (ny < -1) ny = -1;
      const br = BR[((ny * 118 + 127.5) | 0) * 256 + ((nx * 118 + 127.5) | 0)] * so * (0.65 + 0.5 * ma);
      const t0 = ao * (1 + 0.2 * ma) * (1 - (cf > 0.36 || cf < -0.36 ? 0.16 * de : 0)), tr = t0 * (1 + 0.26 * lz), tv = t0 * (1 + 0.85 * lz), ta = t0 * (1 + 0.75 * lz);
      r = (bl[i6] * so + bl[i6 + 3]) * tr + br; v = (bl[i6 + 1] * so + bl[i6 + 4]) * tv + br; a = (bl[i6 + 2] * so + bl[i6 + 5]) * ta + br;
      const lu = Alu[q] + w * (Alu[q1] - Alu[q]); if (lu > 0) { const e = lu * (0.2 + 0.8 * nb * nb) * (0.75 + 0.4 * lz) * (0.45 + 0.55 * ao); r = r * (1 - 0.62 * lu) + 200 * e; v = v * (1 - 0.3 * lu) + 255 * e; a = a * (1 - 0.62 * lu) + 62 * e; }
      nie = Ani[q] + w * (Ani[q1] - Ani[q]); al = Aal[q] + w * (Aal[q1] - Aal[q]);
    }
    r += (nr - r) * nie; v += (ng - v) * nie; a += (nb0 - a) * nie;
    d[o] = ((al * 255) << 24) | ((a > 255 ? 255 : a < 0 ? 0 : a) << 16) | ((v > 255 ? 255 : v < 0 ? 0 : v) << 8) | (r > 255 ? 255 : r < 0 ? 0 : r);
  }
  suavizaBordes(L, d, an);
  CZ.putImageData(IM, 0, 0, 0, 0, W, H);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(LZ, 0, 0, W, H, L.X0, L.Y0, W / L.q, H / L.q); g.restore();
}
// Los bordes entre un tubo y otro (o el aire), sin dientes: donde cambia de golpe la profundidad, se mezcla con lo de al lado.
function suavizaBordes({ w: W, h: H }, d, an) {
  const { Z } = B, D = [];
  for (let y = 1; y < H - 1; y++) for (let x = 1, p = y * W + 1; x < W - 1; x++, p++) { const z = Z[p]; if (abs(z - Z[p + 1]) > 7 || abs(z - Z[p + W]) > 7 || abs(z - Z[p - 1]) > 7 || abs(z - Z[p - W]) > 7) D.push(y * an + x); }
  const N = new Uint32Array(D.length), m = [[0, 4], [1, 2], [-1, 2], [an, 2], [-an, 2], [an + 1, 1], [an - 1, 1], [1 - an, 1], [-1 - an, 1]];
  for (let i = 0; i < D.length; i++) { let r = 0, v = 0, a = 0, al = 0; for (let h = 0; h < 9; h++) { const c = d[D[i] + m[h][0]], u = m[h][1] * (c >>> 24); al += u; r += (c & 255) * u; v += ((c >> 8) & 255) * u; a += ((c >> 16) & 255) * u; } N[i] = al ? ((al >> 4) << 24) | ((a / al) << 16) | ((v / al) << 8) | (r / al) : 0; }
  for (let i = 0; i < D.length; i++) d[D[i]] = N[i];
}

// ================================================================ el haz
// n centros apretados (una colmena redonda), cada uno con su radio; se empujan hasta caber.
function apila(n, radios, apretado, semilla) {
  const r = azar(semilla), R0 = radios.reduce((a, b) => a + b, 0) / n; let mejor;
  for (const [ox, oy] of [[0, 0], [0.5, 0], [0.5, 0.2887]]) { const C = []; for (let j = -5; j <= 5; j++) for (let i = -6; i <= 6; i++) { const x = i + (j & 1) * 0.5 - ox, y = j * 0.866 - oy; C.push([x, y, hypot(x, y)]); } C.sort((a, b) => a[2] - b[2] || a[0] - b[0]); const D = C.slice(0, n), m = D.reduce((s, c) => s + c[2] ** 2, 0); if (!mejor || m < mejor.m) mejor = { m, D }; }
  const P = mejor.D.map(([x, y]) => [x + (r() - 0.5) * 0.2, y + (r() - 0.5) * 0.2]), j = mez(1.0, 0.95, apretado), Q = P.map(([x, y]) => [x * 2 * R0, y * 2 * R0]);
  for (let it = 0; it < 60; it++) { for (const q of Q) { q[0] *= 0.985; q[1] *= 0.985; } for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { const dx = Q[b][0] - Q[a][0], dy = Q[b][1] - Q[a][1], d = hypot(dx, dy) || 1, m = (radios[a] + radios[b]) * j - d; if (m > 0) { const f = (m * 0.5) / d; Q[a][0] -= dx * f; Q[a][1] -= dy * f; Q[b][0] += dx * f; Q[b][1] += dy * f; } } }
  return Q;
}
// La forma de la sección de la fibra i: redonda, y aplastada donde toca con las de al lado.
function seccion(i, C, radios, holgura) {
  const [x, y] = C[i], R = radios[i], cortes = [];
  C.forEach(([a, b], j) => { if (j === i) return; const dx = a - x, dy = b - y, d = hypot(dx, dy); if (d < (R + radios[j]) * 1.35) cortes.push([Math.atan2(dx, dy), (d * d + R * R - radios[j] ** 2) / (2 * d) - holgura]); });
  return (th) => { let s = pow(R * 1.06, -9); for (const [t, h] of cortes) { const c = cos(th - t); if (c > 0.2) s += pow(h / c, -9); } return pow(s, -1 / 9); };
}

export function haz(g, op = {}) {
  const { x = 540, y = 900, ang = 1.05, largo = 1700, fibras: n = 12, r: R0 = 118, t = 0, escorzo = 0.6, giro = 0, semilla = 3, q = 0.8, desfase = 1, curva = 0.25, paso = 13 } = op;
  const az = azar(semilla * 97 + 5), F = Array.from({ length: n }, (_, i) => ({ g: porI(op.grueso, i, 1), luz: porI(op.luz, i, 0), sale: 0, tam: 0.9 + az() * 0.22, f: az() * 7, ph: az(), az: az(), az2: az() }));
  const radios = F.map((f) => R0 * f.tam * f.g), ap = lim((F.reduce((s, f) => s + f.g, 0) / n - 1) / 0.6), C0 = apila(n, radios, ap, semilla), C = C0.map(([a, b]) => [a * cos(giro) - b * sin(giro), a * sin(giro) + b * cos(giro)]), RT = max(...C.map(([a, b], i) => hypot(a, b) + radios[i]));
  const L = abre(g, [x - largo - RT, y - largo - RT, x + largo + RT, y + largo + RT], q); if (!L) return;
  // el eje: se curva despacio
  const NS = 30, foco = 2300, sf0 = escorzo;
  const ss = Array.from({ length: NS + 1 }, (_, i) => -330 + ((largo + 330) * i) / NS);
  const dir = (s) => { const u = max(0, s) / largo, al = ang + curva * u * u, sf = sf0 * (1 - 0.35 * u), cf = sqrt(1 - sf * sf); return { al, sf, cf, ca: cos(al), sa: sin(al) }; };
  const integra = (s) => { const N = 24; let x = 0, y = 0, z = 0; for (let i = 0; i < N; i++) { const d = dir((s * (i + 0.5)) / N), h = s / N; x += d.ca * d.cf * h; y += d.sa * d.cf * h; z += d.sf * h; } return [x, y, z]; };
  const estacion = (s) => { const d = dir(s), [X, Y, Z] = integra(s); return { s, ...d, X, Y, Z }; };
  const E = ss.map(estacion);
  F.forEach((f, i) => { const [a, b] = C[i], ro = hypot(a, b) / RT; f.sale = desfase * (mez(90, -30, ro) + (f.az - 0.5) * 120); });
  const d0 = dir(0), vL = [LUZ[0], LUZ[1], -LUZ[2]], Avec = [-d0.sa, d0.ca, 0], Fvec = [d0.sf * d0.ca, d0.sf * d0.sa, -d0.cf], la = k.pto(vL, Avec), lb = k.pto(vL, Fvec);
  const orden = F.map((_, i) => i).sort((i, j) => C[j][1] - C[i][1]);
  for (const i of orden) {
    const f = F[i], [pa, pb] = C[i], rho = seccion(i, C, radios, 1.6), vec = C.map(([a, b], j) => ({ a: a - pa, b: b - pb, r: radios[j], j })).filter((v) => v.j !== i && hypot(v.a, v.b) < R0 * 5), pf = perfil(L, rho, vec, d0.sf, d0.cf, la, lb);
    const ini = -f.sale, est = [estacion(ini), ...E.filter((e) => e.s > ini + 8)];
    const anillo = (e) => {
      const ab = 1 + 0.07 * exp(-max(0, e.s + 60) / 260), on = 0.05 * R0, a = pa * ab + on * sin(e.s * 0.0046 + f.f), b = pb * ab + on * cos(e.s * 0.0038 + f.f * 1.7), zz = e.Z - b * e.cf, es = foco / (foco + zz);
      return { x: x + (e.X - e.sa * a + e.sf * e.ca * b) * es, y: y + (e.Y + e.ca * a + e.sf * e.sa * b) * es, z: zz, e: es, s: e.s - ini, ax: -e.sa, ay: e.ca, fx: e.sf * e.ca, fy: e.sf * e.sa, tx: e.ca * e.cf, ty: e.sa * e.cf, ph: f.ph, luz: f.luz, paso, niv: lim(Math.round(10 / (paso * es * L.e * 0.2 + 0.6)), 0, 15), nie: lim((e.s - 200) / largo) * 0.75, oc: escalon(e.s, ini - 10, 160), cam: f.g };
    };
    const an = est.map(anillo);
    tuboR(L, an, pf, 0, 6);
    caraR(L, an[0], rho, d0.cf, 1, { cam: f.g, oc: 1 });
  }
  revela(L, g, { bolas: [bola("musculo"), bola("musculo")] });
  return { r: RT };
}
export const _prueba = { bola, texturas, LUZ };

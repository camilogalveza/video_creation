// El mundo dentro del músculo (pieza): los hilos del bíceps en 3D de verdad, con su trama de estrías, su brillo húmedo y la luz
// de la casa (arriba a la izquierda, contraluz por la derecha).
// (cabecera de uso: al final)
import * as k from "#kit";
import { PAL } from "#piezas/pintura.js";

const { mez, suave, tramo, azar } = k, { sin, cos, sqrt, abs, floor, ceil, min, max, hypot, exp, pow, PI, atan2 } = Math, VUELTA = PI * 2;
const lim = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const escalon = (x, a, b) => { const u = lim((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const num = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mez3 = (a, b, u) => [mez(a[0], b[0], u), mez(a[1], b[1], u), mez(a[2], b[2], u)];
const porI = (v, i, def) => (v === undefined ? def : typeof v === "function" ? v(i) : Array.isArray(v) ? (v[i] ?? def) : v);
const uni = k.uni, pto = k.pto, cruz = k.cruz;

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
// Cada punto de la mesa guarda qué anillo de qué hilo se ve (Q), dónde cae entre ese anillo y el siguiente (S), en qué parte
// de su ancho (V) y a qué distancia (Z). Primero se colocan todos los hilos; luego se da luz una sola vez a lo que se ve.
const LN = 256, MAXA = 9000, MAXT = 400, VX = new Float64Array(20);
const CAMPOS = { s: 0, ax: 0, ay: 0, fx: 0, fy: 0, tx: 0, ty: 0, tb: 0, ph: 0, luz: 0, nie: 0, al: 1, oc: 1, est: 1, niv: 0, ip: 0.08, nc: 72, cam: 1, rug: 1, bri: 1 };
let B;
function mesa(n) {
  if (!B) { B = { n: 0, A: {}, PL: new Float32Array(LN * 8 * MAXT) }; for (const c in CAMPOS) B.A[c] = new Float32Array(MAXA); B.A.o = new Int32Array(MAXA); B.A.m = new Uint8Array(MAXA); }
  if (B.n < n) Object.assign(B, { n, Z: new Float32Array(n), Q: new Int16Array(n), S: new Float32Array(n), V: new Float32Array(n), D: new Int32Array(n) });
  return B;
}
// Abre la mesa sobre la parte de la pantalla que ocupa caja (en las coordenadas de g). q: la finura (1 = la del lienzo).
// (cx, cy): el centro de la mirada; f: la distancia de la cámara al plano z = 0 (donde 1 unidad = 1 px).
function abreMesa(g, [x0, y0, x1, y1], q, cx, cy, f) {
  const m = g.getTransform(), W = g.canvas.width, H = g.canvas.height, X = [], Y = [];
  for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) { X.push(m.a * x + m.c * y + m.e); Y.push(m.b * x + m.d * y + m.f); }
  const X0 = max(0, floor(min(...X))), Y0 = max(0, floor(min(...Y))), w = ceil((min(W, max(...X)) - X0) * q), h = ceil((min(H, max(...Y)) - Y0) * q);
  if (w < 2 || h < 2) return null;
  mesa(w * h); B.Z.fill(1e9, 0, w * h); B.Q.fill(-1, 0, w * h);
  const e = hypot(m.a, m.b) * q; return { m, q, e, X0, Y0, w, h, cx, cy, f, nA: 0, nT: 0, gir: [(m.a * q) / e, (m.b * q) / e, (m.c * q) / e, (m.d * q) / e] };
}
// Un trozo plano (3 o 4 vértices en VX: x, y, z, u, v), renglón a renglón. o ≥ 0: es de un hilo: v busca en su perfil cuánto asoma
// (ez); tb ≥ 0: además se corta lo que pasa del extremo.
function pinta(L, n, q, o, ez, s0, ds, tb) {
  const { w: W, h: H } = L, { Z, Q, S, V, PL } = B; let ya = 1e9, yb = -1e9;
  for (let i = 0; i < n; i++) { const y = VX[i * 5 + 1]; if (y < ya) ya = y; if (y > yb) yb = y; }
  for (let y = max(0, ceil(ya - 0.5)), yf = min(H - 1, ceil(yb - 0.5) - 1); y <= yf; y++) {
    const yc = y + 0.5; let xa = 1e9, xb = -1e9, za = 0, zb = 0, ua = 0, ub = 0, va = 0, vb = 0;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      let a = i * 5, b = j * 5; if (VX[a + 1] <= yc === VX[b + 1] <= yc) continue; if (VX[a + 1] > VX[b + 1]) { const c = a; a = b; b = c; }
      const h = (yc - VX[a + 1]) / (VX[b + 1] - VX[a + 1]), x = VX[a] + (VX[b] - VX[a]) * h;
      if (x < xa) { xa = x; za = VX[a + 2] + (VX[b + 2] - VX[a + 2]) * h; ua = VX[a + 3] + (VX[b + 3] - VX[a + 3]) * h; va = VX[a + 4] + (VX[b + 4] - VX[a + 4]) * h; }
      if (x > xb) { xb = x; zb = VX[a + 2] + (VX[b + 2] - VX[a + 2]) * h; ub = VX[a + 3] + (VX[b + 3] - VX[a + 3]) * h; vb = VX[a + 4] + (VX[b + 4] - VX[a + 4]) * h; }
    }
    const pa = max(0, ceil(xa - 0.5)), pb = min(W - 1, ceil(xb - 0.5) - 1); if (pb < pa) continue;
    const i = 1 / (xb - xa), dz = (zb - za) * i, du = (ub - ua) * i, dv = (vb - va) * i, d = pa + 0.5 - xa; let z = za + d * dz, u = ua + d * du, v = va + d * dv;
    if (o < 0) for (let p = y * W + pa, pf = y * W + pb; p <= pf; p++, z += dz, u += du, v += dv) { if (z < Z[p]) { Z[p] = z; Q[p] = q; S[p] = u; V[p] = v; } }
    else if (tb < 0) for (let p = y * W + pa, pf = y * W + pb; p <= pf; p++, z += dz, u += du, v += dv) { const zz = z - PL[o + ((v | 0) << 3) + 3] * ez; if (zz < Z[p]) { Z[p] = zz; Q[p] = q; S[p] = u; V[p] = v; } }
    else for (let p = y * W + pa, pf = y * W + pb; p <= pf; p++, z += dz, u += du, v += dv) { const c = PL[o + ((v | 0) << 3) + 3], zz = z - c * ez; if (zz < Z[p] && s0 + u * ds - c * tb >= 0) { Z[p] = zz; Q[p] = q; S[p] = u; V[p] = v; } }
  }
}

// El perfil de un hilo: lo que se ve de su sección, de un borde (0) al otro (LN - 1), con radio 1. rho(θ): el radio en cada
// dirección (θ = 0 mira hacia nosotros). vec: los de al lado [{ a, b, r }], que le quitan luz. la, lb: hacia dónde está la luz en
// el plano de la sección. De cada punto: normal (a, b), ángulo, cuánto asoma, rincón, sombra y detalle.
const redondo = () => 1;
function perfil(L, rho, vec, la, lb) {
  const o = LN * 8 * L.nT++, PL = B.PL, N = 72, X = [], Y = [], TH = [];
  for (let i = 0; i <= N; i++) { const th = mez(-1.7, 1.7, i / N), r = rho(th); X.push(r * sin(th)); Y.push(r * cos(th)); TH.push(th); }
  let i0 = 0, i1 = N; for (let i = 1; i <= N; i++) { if (X[i] < X[i0]) i0 = i; if (X[i] > X[i1]) i1 = i; }
  const a0 = X[i0], a1 = X[i1], ll = hypot(la, lb) || 1, nx = X.map((_, i) => Y[max(0, i - 1)] - Y[min(N, i + 1)]), ny = X.map((_, i) => X[min(N, i + 1)] - X[max(0, i - 1)]);
  for (let j = 0, i = i0; j < LN; j++) {
    const a = mez(a0, a1, (j + 0.5) / LN); while (i < i1 - 1 && X[i + 1] < a) i++;
    const u = lim((a - X[i]) / (X[i + 1] - X[i] || 1)), b = mez(Y[i], Y[i + 1], u); let na = mez(nx[i], nx[i + 1], u), nb = max(0, mez(ny[i], ny[i + 1], u)); const l = hypot(na, nb) || 1; na /= l; nb /= l;
    let oc = 0, so = 1; for (const q of vec) { const da = q.a - a, db = q.b - b, d = hypot(da, db) || 1, m = (da * na + db * nb) / d; oc += max(0, m + 0.15) * pow(min(1.2, q.r / d), 2) * 0.62; if (da * la + db * lb > 0) so *= 1 - 0.75 * escalon(abs(da * lb - db * la) / ll, q.r * 1.15, q.r * 0.45); }
    PL.set([na, nb, mez(TH[i], TH[i + 1], u) / VUELTA, b, exp(-oc * 1.35), so, lim(nb * 2.1 - 0.12), 0], o + j * 8);
  }
  return { o, a0, a1 };
}

// Un hilo por sus puntos [{ x, y, z, r, s, … }] (el primero, el extremo de cerca; lo demás, lo de CAMPOS). op: u (un vector que
// dice dónde empieza a contar su vuelta), rho y vec (la forma de la sección y los vecinos, medidos desde u), mat, ph, paso (lo que
// mide una estría), corta (su extremo de cerca está cortado) y cara (se ve el corte).
const L3 = [LUZ[0], LUZ[1], -LUZ[2]];
function hilo(L, P, { u = [0, -1, 0], rho = redondo, vec = [], pf, mat = 0, ph = 0, paso = 13, corta, cara, nc }) {
  const n = P.length, q0 = L.nA, A = B.A, G = L.gir; if (q0 + n + 1 > MAXA || L.nT >= MAXT) return;
  L.nA += n; const M = []; let gi = 0;
  for (let i = 0; i < n; i++) {
    const c = P[i], t = uni(k.res([P[min(n - 1, i + 1)].x, P[min(n - 1, i + 1)].y, P[min(n - 1, i + 1)].z], [P[max(0, i - 1)].x, P[max(0, i - 1)].y, P[max(0, i - 1)].z])), v = uni([-c.x, -c.y, -c.z - L.f]), vt = pto(v, t);
    const f = uni([v[0] - vt * t[0], v[1] - vt * t[1], v[2] - vt * t[2]]), a = cruz(t, f), ut = pto(u, t), F0 = uni([u[0] - ut * t[0], u[1] - ut * t[1], u[2] - ut * t[2]]), A0 = cruz(t, F0);
    let d = atan2(pto(f, A0), pto(f, F0)); if (i) { while (d - gi > PI) d -= VUELTA; while (d - gi < -PI) d += VUELTA; } gi = d;
    M.push({ c, t, f, a, A0, F0, d, tan: min(6, -vt / sqrt(max(0.02, 1 - vt * vt))), e: L.f / (L.f + c.z) });
  }
  const m0 = M[0], cd = cos(m0.d), sd = sin(m0.d), rv = (th) => rho(th + m0.d);
  pf ??= perfil(L, rv, vec.map((q) => ({ a: q.a * cd - q.b * sd, b: q.a * sd + q.b * cd, r: q.r })), pto(L3, m0.a), pto(L3, m0.f));
  const rot = (q, x, y, a, b) => { A[a][q] = G[0] * x + G[2] * y; A[b][q] = G[1] * x + G[3] * y; };
  const apunta = (q, m, mt, x, y) => { const c = m.c; for (const h in CAMPOS) A[h][q] = c[h] ?? CAMPOS[h]; A.m[q] = mt; A.o[q] = pf.o; A.tb[q] = m.tan * c.r; A.ph[q] = ph + (m.d - 0) / VUELTA; A.ip[q] = 1 / paso; A.nc[q] = nc ?? max(14, Math.round(c.r * 0.62)); const pp = paso * m.e * L.e * (0.55 + 0.45 * hypot(m.t[0], m.t[1])); A.niv[q] = 256 * lim(Math.round(14 / (pp * 0.2 + 0.6)) - 3, 0, 15); A.est[q] = (c.est ?? 1) * lim((pp - 2.2) / 3); rot(q, x[0], x[1], "ax", "ay"); rot(q, y[0], y[1], "fx", "fy"); rot(q, m.t[0], m.t[1], "tx", "ty"); };
  const pon = (i, x, y, z, a, b) => { const e = L.f / (L.f + z), X = L.cx + x * e, Y = L.cy + y * e, o = i * 5; VX[o] = (L.m.a * X + L.m.c * Y + L.m.e - L.X0) * L.q; VX[o + 1] = (L.m.b * X + L.m.d * Y + L.m.f - L.Y0) * L.q; VX[o + 3] = a; VX[o + 4] = b; VX[o + 2] = z; };
  M.forEach((m, i) => apunta(q0 + i, m, mat, m.a, m.f));
  const lado = (i, m, h, w, v) => { const R = m.c.r * h; pon(i, m.c.x + m.a[0] * R, m.c.y + m.a[1] * R, m.c.z + m.a[2] * R, w, v); VX[i * 5 + 2] = m.c.z; };
  for (let i = 0; i < n - 1; i++) {
    const p = M[i], m = M[i + 1]; if (L.f + p.c.z < 20 || L.f + m.c.z < 20) continue;
    lado(0, p, pf.a0, 0, 0); lado(1, p, pf.a1, 0, LN - 0.01); lado(2, m, pf.a1, 1, LN - 0.01); lado(3, m, pf.a0, 1, 0);
    const tb = p.tan * p.c.r; pinta(L, 4, q0 + i, pf.o, (p.c.r + m.c.r) * 0.5 * max(0, -(p.f[2] + m.f[2]) * 0.5), p.c.s, m.c.s - p.c.s, corta && p.c.s < tb * 1.3 ? tb : -1);
  }
  if (cara && pto(m0.t, [m0.c.x, m0.c.y, m0.c.z + L.f]) > 0) { // el corte: un abanico desde el centro
    const q = L.nA++, N = 30, c = m0.c; apunta(q, m0, 1, m0.A0, m0.F0); A.cam[q] = cara === true ? 1 : cara; A.ph[q] = ph;
    const B3 = (i, th, w) => { const R = w * c.r * rho(th), a = R * sin(th), b = R * cos(th); pon(i, c.x + m0.A0[0] * a + m0.F0[0] * b, c.y + m0.A0[1] * a + m0.F0[1] * b, c.z + m0.A0[2] * a + m0.F0[2] * b, w * sin(th), w * cos(th)); };
    for (let i = 0; i < N; i++) { B3(0, 0, 0); B3(1, (i / N) * VUELTA, 1); B3(2, ((i + 1) / N) * VUELTA, 1); pinta(L, 3, q, -1, 0, 0, 0, -1); }
  }
  return M;
}

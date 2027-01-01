// El mundo dentro del músculo (pieza): los hilos del bíceps en 3D de verdad, con su trama de estrías, su brillo húmedo y la luz
// de la casa (arriba a la izquierda, contraluz por la derecha).
//   import { cables, haz } from "#piezas/fibras.js";
//   haz(g, { x: 530, y: 1010, abre: 0, t });      un cable de fibras de punta: abre, de 0 (cerrado) a 1 (se abre como una flor); luz: 0 a 1, la orden lima
//   const H = cables(g, { t, hilos: [{ y: 900, r: 90, lejos: 0, luz: 0, comba: 0, bulto: (x) => 1 }] });   hilos de lado a lado, para que pase algo encima:
//     H[0].suelo(x) es la y de su borde de arriba. fondo: false, sin el fondo.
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
function bola(pal, contra = "96,206,255") {
  const id = JSON.stringify(pal) + contra; if (bolas.has(id)) return bolas.get(id);
  const [L, M, S] = (typeof pal === "string" ? PAL[pal] : pal).map(num), C = contra.split(",").map(Number), o = new Uint8ClampedArray(65536 * 6);
  const rampa = [[0, mez3([8, 2, 8], S, 0.25)], [0.16, mez3([8, 2, 8], S, 0.8)], [0.4, mez3(S, M, 0.5)], [0.64, M], [0.88, mez3(M, L, 0.62)], [1, mez3(L, [255, 226, 205], 0.18)]];
  const tono = (u) => { let i = 0; while (i < rampa.length - 2 && u > rampa[i + 1][0]) i++; return mez3(rampa[i][1], rampa[i + 1][1], lim((u - rampa[i][0]) / (rampa[i + 1][0] - rampa[i][0]))); };
  for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) {
    let x = (i - 127.5) / 118, y = (j - 127.5) / 118; const l = hypot(x, y); if (l > 0.999) { x *= 0.999 / l; y *= 0.999 / l; }
    const z = sqrt(max(0, 1 - x * x - y * y)), d = lim((x * LUZ[0] + y * LUZ[1] + z * LUZ[2] + 0.38) / 1.38), c = tono(d), p = (j * 256 + i) * 6;
    const f = pow(1 - z, 2.2), bo = pow(escalon(x * 0.94 + y * 0.34, 0.68, 1), 1.5) * f, am = 0.5 - 0.5 * y, a = mez3(mez3([14, 4, 16], S, 0.5), mez3(S, M, 0.4), am);
    for (let h = 0; h < 3; h++) { o[p + h] = c[h] * 0.9; o[p + 3 + h] = a[h] * 0.5 + C[h] * bo * 0.95; }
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
const CAMPOS = { s: 0, ax: 0, ay: 0, fx: 0, fy: 0, tx: 0, ty: 0, tb: 0, ph: 0, luz: 0, nie: 0, al: 1, oc: 1, est: 1, niv: 0, ip: 0.08, nc: 72, cam: 1, rug: 1, bri: 1, inc: 0, basto: 0 };
let B;
function mesa(n) {
  if (!B) { B = { n: 0, A: {}, PL: new Float32Array(LN * 8 * MAXT) }; for (const c in CAMPOS) B.A[c] = new Float32Array(MAXA); B.A.o = new Int32Array(MAXA); B.A.m = new Uint8Array(MAXA); }
  if (B.n < n) Object.assign(B, { n, Z: new Float32Array(n), Q: new Int16Array(n), S: new Float32Array(n), V: new Float32Array(n), D: new Int32Array(n * 2), N: new Uint32Array(n * 2) });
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
    else if (tb === -1e9) for (let p = y * W + pa, pf = y * W + pb; p <= pf; p++, z += dz, u += du, v += dv) { const zz = z - PL[o + ((v | 0) << 3) + 3] * ez; if (zz < Z[p]) { Z[p] = zz; Q[p] = q; S[p] = u; V[p] = v; } }
    else for (let p = y * W + pa, pf = y * W + pb; p <= pf; p++, z += dz, u += du, v += dv) { const c = PL[o + ((v | 0) << 3) + 3], zz = z - c * ez; if (zz < Z[p] && s0 + u * ds - c * tb >= 0) { Z[p] = zz; Q[p] = q; S[p] = u; V[p] = v; } }
  }
}

// El perfil de un hilo: lo que se ve de su sección, de un borde (0) al otro (LN - 1), con radio 1. rho(θ): el radio en cada
// dirección (θ = 0 mira hacia nosotros). vec: los de al lado [{ a, b, r }], que le quitan luz. la, lb: hacia dónde está la luz en
// el plano de la sección. De cada punto: normal (a, b), ángulo, cuánto asoma, rincón, sombra y detalle.
const redondo = () => 1, SX = new Float64Array(61 * 8);
function perfil(L, rho, vec, la, lb) {
  const o = LN * 8 * L.nT++, PL = B.PL, N = 60, ll = hypot(la, lb) || 1; let i0 = 0, i1 = 0;
  for (let i = 0; i <= N; i++) { const th = mez(-1.68, 1.68, i / N), r = rho(th), h = i * 8; SX[h] = r * sin(th); SX[h + 1] = r * cos(th); SX[h + 2] = th / VUELTA; if (SX[h] < SX[i0 * 8]) i0 = i; if (SX[h] > SX[i1 * 8]) i1 = i; }
  for (let i = i0; i <= i1; i++) {
    const h = i * 8, u = max(i0, i - 1) * 8, w = min(i1, i + 1) * 8, a = SX[h], b = SX[h + 1]; let na = SX[u + 1] - SX[w + 1], nb = max(0, SX[w] - SX[u]); const l = hypot(na, nb) || 1; na /= l; nb /= l; if (i === i0) { na = -1; nb = 0; } if (i === i1) { na = 1; nb = 0; }
    let oc = 0, so = 1; for (const q of vec) { const da = q.a - a, db = q.b - b, d = hypot(da, db) || 1, m = (da * na + db * nb) / d, c = min(1.2, q.r / d), w = q.w ?? 1; if (m > -0.15) oc += (m + 0.15) * c * c * 0.62 * w; if (da * la + db * lb > 0) so *= 1 - 0.75 * w * escalon(abs(da * lb - db * la) / ll, q.r * 1.15, q.r * 0.45); }
    SX[h + 3] = na; SX[h + 4] = nb; SX[h + 5] = exp(-oc * 1.35); SX[h + 6] = so;
  }
  const a0 = SX[i0 * 8], a1 = SX[i1 * 8];
  for (let j = 0, i = i0; j < LN; j++) {
    const a = mez(a0, a1, (j + 0.5) / LN); while (i < i1 - 1 && SX[(i + 1) * 8] < a) i++;
    const h = i * 8, u = lim((a - SX[h]) / (SX[h + 8] - SX[h] || 1)), m = (c) => SX[h + c] + (SX[h + 8 + c] - SX[h + c]) * u, na = m(3), nb = m(4), l = hypot(na, nb) || 1, p = o + j * 8;
    PL[p] = na / l; PL[p + 1] = nb / l; PL[p + 2] = m(2); PL[p + 3] = m(1); PL[p + 4] = m(5); PL[p + 5] = m(6); PL[p + 6] = lim((nb / l) * 2.1 - 0.12);
  }
  return { o, a0, a1 };
}

// Un hilo por sus puntos [{ x, y, z, r, s, … }] (el primero, el extremo de cerca; lo demás, lo de CAMPOS). op: u (un vector que
// dice dónde empieza a contar su vuelta), rho y vec (la forma de la sección y los vecinos, medidos desde u), mat, ph, paso (lo que
// mide una estría), corta (su extremo de cerca está cortado) y cara (se ve el corte).
const L3 = [LUZ[0], LUZ[1], -LUZ[2]];
function hilo(L, P, { u = [0, -1, 0], rho = redondo, vec = [], pf, mat = 0, ph = 0, paso = 13, corta, cara, nc }) {
  const n = P.length, q0 = L.nA, A = B.A, G = L.gir; if (q0 + n + 4 > MAXA || L.nT >= MAXT) return;
  L.nA += n; const M = []; let gi = 0;
  for (let i = 0; i < n; i++) {
    const c = P[i], t = uni(k.res([P[min(n - 1, i + 1)].x, P[min(n - 1, i + 1)].y, P[min(n - 1, i + 1)].z], [P[max(0, i - 1)].x, P[max(0, i - 1)].y, P[max(0, i - 1)].z])), v = uni([-c.x, -c.y, -c.z - L.f]), vt = pto(v, t);
    const f = uni([v[0] - vt * t[0], v[1] - vt * t[1], v[2] - vt * t[2]]), a = cruz(t, f), ut = pto(u, t), F0 = uni([u[0] - ut * t[0], u[1] - ut * t[1], u[2] - ut * t[2]]), A0 = cruz(t, F0);
    let d = atan2(pto(f, A0), pto(f, F0)); if (i) { while (d - gi > PI) d -= VUELTA; while (d - gi < -PI) d += VUELTA; } gi = d;
    M.push({ c, t, f, a, A0, F0, d, tan: min(6, -vt / sqrt(max(0.02, 1 - vt * vt))), e: L.f / (L.f + c.z) });
  }
  const m0 = M[0], cd = cos(m0.d), sd = sin(m0.d), rv = (th) => rho(th + m0.d);
  pf ??= perfil(L, rv, vec.map((q) => ({ a: q.a * cd - q.b * sd, b: q.a * sd + q.b * cd, r: q.r, w: q.w })), pto(L3, m0.a), pto(L3, m0.f));
  const rot = (q, x, y, a, b) => { A[a][q] = G[0] * x + G[2] * y; A[b][q] = G[1] * x + G[3] * y; };
  const apunta = (q, m, mt, x, y) => { const c = m.c; for (const h in CAMPOS) A[h][q] = c[h] ?? CAMPOS[h]; A.m[q] = mt; A.o[q] = pf.o; A.tb[q] = m.tan * c.r; A.ph[q] = ph + (m.d - 0) / VUELTA; A.ip[q] = 1 / paso; A.nc[q] = nc ?? max(14, Math.round(c.r * 0.62)); const pp = paso * m.e * L.e * (0.55 + 0.45 * hypot(m.t[0], m.t[1])); A.niv[q] = 256 * lim(Math.round(14 / (pp * 0.2 + 0.6)) - 3, 0, 15); A.est[q] = (c.est ?? 1) * lim((pp - 2.2) / 3); rot(q, x[0], x[1], "ax", "ay"); rot(q, y[0], y[1], "fx", "fy"); rot(q, m.t[0], m.t[1], "tx", "ty"); };
  const pon = (i, x, y, z, a, b) => { const e = L.f / (L.f + z), X = L.cx + x * e, Y = L.cy + y * e, o = i * 5; VX[o] = (L.m.a * X + L.m.c * Y + L.m.e - L.X0) * L.q; VX[o + 1] = (L.m.b * X + L.m.d * Y + L.m.f - L.Y0) * L.q; VX[o + 3] = a; VX[o + 4] = b; VX[o + 2] = z; };
  const lado = (i, m, h, w, v) => { const R = m.c.r * h; pon(i, m.c.x + m.a[0] * R, m.c.y + m.a[1] * R, m.c.z + m.a[2] * R, w, v); VX[i * 5 + 2] = m.c.z; };
  M.forEach((m, i) => apunta(q0 + i, m, mat, m.a, m.f));
  if (corta && m0.tan < 0) { const h = -m0.tan * m0.c.r * 1.05, c = m0.c, m = { ...m0, c: { ...c, x: c.x - m0.t[0] * h, y: c.y - m0.t[1] * h, z: c.z - m0.t[2] * h } }; lado(0, m, pf.a0, 0, 0); lado(1, m, pf.a1, 0, LN - 0.01); lado(2, m0, pf.a1, 1, LN - 0.01); lado(3, m0, pf.a0, 1, 0); const q = q0 + n; L.nA++; apunta(q, m, mat, m.a, m.f); A.s[q] = c.s - h; apunta(q + 1, m0, mat, m0.a, m0.f); L.nA++; pinta(L, 4, q, pf.o, c.r * max(0, -m0.f[2]), c.s - h, h, m0.tan * c.r); }
  for (let i = 0; i < n - 1; i++) {
    const p = M[i], m = M[i + 1]; if (L.f + p.c.z < 20 || L.f + m.c.z < 20) continue;
    lado(0, p, pf.a0, 0, 0); lado(1, p, pf.a1, 0, LN - 0.01); lado(2, m, pf.a1, 1, LN - 0.01); lado(3, m, pf.a0, 1, 0);
    const tb = p.tan * p.c.r; pinta(L, 4, q0 + i, pf.o, (p.c.r + m.c.r) * 0.5 * max(0, -(p.f[2] + m.f[2]) * 0.5), p.c.s, m.c.s - p.c.s, corta && p.c.s < tb * 1.3 ? tb : -1e9);
  }
  if (cara && pto(m0.t, [m0.c.x, m0.c.y, m0.c.z + L.f]) > 0) { // el corte: un abanico desde el centro
    const q = L.nA++, N = 30, c = m0.c; apunta(q, m0, 1, m0.A0, m0.F0); A.cam[q] = cara === true ? 1 : cara; A.ph[q] = ph;
    const B3 = (i, th, w) => { const R = w * c.r * rho(th), a = R * sin(th), b = R * cos(th); pon(i, c.x + m0.A0[0] * a + m0.F0[0] * b, c.y + m0.A0[1] * a + m0.F0[1] * b, c.z + m0.A0[2] * a + m0.F0[2] * b, w * sin(th), w * cos(th)); };
    for (let i = 0; i < N; i++) { B3(0, 0, 0); B3(1, (i / N) * VUELTA, 1); B3(2, ((i + 1) / N) * VUELTA, 1); pinta(L, 3, q, -1, 0, 0, 0, -1e9); }
  }
  return M;
}

// Una funda: un tubo ancho que puede verse casi de frente (con malla, N gajos). Mismos puntos que un hilo; rho: la forma.
let vuelta;
function funda(L, P, { u = [0, -1, 0], rho = redondo, ph = 0, paso = 18, nc = 120, N = 44, dentro = false }) {
  const n = P.length, q0 = L.nA, A = B.A, G = L.gir; if (q0 + n > MAXA) return; L.nA += n;
  const o = LN * 8 * (MAXT - 1); if (vuelta !== B.PL) { vuelta = B.PL; for (let j = 0; j < LN; j++) { const th = (j / (LN - 1)) * VUELTA; vuelta.set([sin(th), cos(th), j / (LN - 1), 0, 1, 1, 0.75, 0], o + j * 8); } }
  const R = P.map((c, i) => {
    const a = P[max(0, i - 1)], b = P[min(n - 1, i + 1)], t = uni([b.x - a.x, b.y - a.y, b.z - a.z]), U = c.u ?? u, ut = pto(U, t), F0 = uni([U[0] - ut * t[0], U[1] - ut * t[1], U[2] - ut * t[2]]), A0 = cruz(t, F0), q = q0 + i, rot = (x, a, b) => { A[a][q] = G[0] * x[0] + G[2] * x[1]; A[b][q] = G[1] * x[0] + G[3] * x[1]; };
    for (const h in CAMPOS) A[h][q] = c[h] ?? CAMPOS[h]; A.m[q] = 2; A.o[q] = o; A.tb[q] = 0; A.ph[q] = ph; A.ip[q] = 1 / paso; A.nc[q] = nc; A.niv[q] = 256 * 6; if (dentro) A.nie[q] = 0.82; rot(A0, "ax", "ay"); rot(F0, "fx", "fy"); rot(t, "tx", "ty");
    return Array.from({ length: N + 1 }, (_, j) => { const th = (j / N) * VUELTA, r = c.r * rho(th), a = r * sin(th), b = r * cos(th), x = c.x + A0[0] * a + F0[0] * b, y = c.y + A0[1] * a + F0[1] * b, z = c.z + A0[2] * a + F0[2] * b, e = L.f / (L.f + z), px = L.cx + x * e, py = L.cy + y * e; return [(L.m.a * px + L.m.c * py + L.m.e - L.X0) * L.q, (L.m.b * px + L.m.d * py + L.m.f - L.Y0) * L.q, z]; });
  });
  for (let i = 0; i < n - 1; i++) { if (L.f + P[i].z < 30) continue; for (let j = 0; j < N; j++) { const a = R[i][j], b = R[i][j + 1], c = R[i + 1][j + 1], d = R[i + 1][j], cara = (c[0] - a[0]) * (d[1] - b[1]) - (c[1] - a[1]) * (d[0] - b[0]); if (dentro ? cara < 0 : cara > 0) continue; [[a, 0, j], [b, 0, j + 1], [c, 1, j + 1], [d, 1, j]].forEach(([p, w, h], m) => { VX[m * 5] = p[0]; VX[m * 5 + 1] = p[1]; VX[m * 5 + 2] = p[2]; VX[m * 5 + 3] = w; VX[m * 5 + 4] = (h / N) * (LN - 1); }); pinta(L, 4, q0 + i, -1, 0, 0, 0, -1e9); } }
}

// Da luz a todo lo que hay en la mesa y lo pone en g. niebla: el color en que se pierde lo lejano (según nie de cada anillo).
// Por renglones, en dos pasadas (así va más rápido): primero, hacia dónde mira cada punto y su trama; después, el color.
let IM, LZ, CZ;
const R1 = new Int32Array(4096), R2 = new Int32Array(4096), T0 = new Float32Array(4096), TL = new Float32Array(4096), TS = new Float32Array(4096), TB = new Float32Array(4096), LU = new Float32Array(4096), LE = new Float32Array(4096), NI = new Float32Array(4096), AL = new Float32Array(4096);
function revela(L, g, { niebla = [24, 5, 11], halo = 0 } = {}) {
  const { w: W, h: H } = L, { piel, PF, PD, corte, col, NC } = texturas(), BR = brilloHumedo(), { Z, Q, S, V, A, PL, D } = B, MB = [bola("musculo"), bola("musculo"), bola(FUNDA)], MC = NC - 1, MU = TU - 1, MV = TV - 1;
  if (!LZ || LZ.width < W || LZ.height < H) { LZ = k.lienzo(max(W, LZ?.width ?? 0), max(H, LZ?.height ?? 0)); CZ = LZ.getContext("2d"); IM = CZ.createImageData(LZ.width, LZ.height); }
  const an = LZ.width, d = new Uint32Array(IM.data.buffer), [nr, ng, na0] = niebla, GW = ceil(W / 16) + 1, GH = ceil(H / 16) + 1, GL = halo ? new Float32Array(GW * GH) : null, salto = 7 / L.e;
  let uq = -1, mat = 0, bl = MB[0], ax = 0, ay = 0, fx = 0, fy = 0, tx = 0, ty = 0, s0 = 0, ds = 0, tb = 0, ph = 0, l0 = 0, dl = 0, n0 = 0, dn = 0, a0 = 1, da = 0, o0 = 1, doc = 0, est = 1, nv = 0, ip = 0, nc = 0, ob = 0, cam = 1, r0 = 1, b0 = 1, db = 0, i0 = 0, di = 0, basto = 0, nD = 0;
  for (let y = 0; y < H; y++) {
    const y0 = y * W, oy = y * an;
    for (let x = 0, p = y0; x < W; x++, p++) { // 1: dónde mira y qué trama tiene
      const q = Q[p]; if (q < 0) { R1[x] = -1; continue; }
      if (q !== uq) {
        uq = q; mat = A.m[q]; ax = A.ax[q]; ay = A.ay[q]; fx = A.fx[q]; fy = A.fy[q]; tx = A.tx[q]; ty = A.ty[q]; s0 = A.s[q]; ds = A.s[q + 1] - s0; tb = A.tb[q]; ph = A.ph[q] + 8; l0 = A.luz[q]; n0 = A.nie[q]; a0 = A.al[q]; o0 = A.oc[q]; est = A.est[q]; nv = A.niv[q]; ip = A.ip[q]; nc = A.nc[q]; ob = A.o[q]; cam = A.cam[q] * 0.34; r0 = A.rug[q]; b0 = A.bri[q]; i0 = A.inc[q]; basto = A.basto[q];
        if (mat === 1) dl = dn = da = doc = db = di = 0; else { dl = A.luz[q + 1] - l0; dn = A.nie[q + 1] - n0; da = A.al[q + 1] - a0; doc = A.oc[q + 1] - o0; db = A.bri[q + 1] - b0; di = A.inc[q + 1] - i0; }
      } else if (basto && x & 1) { R1[x] = -2; continue; }
      const w = S[p]; NI[x] = n0 + w * dn; AL[x] = a0 + w * da;
      if (mat === 1) { // la cara del corte: los cables finos de dentro, con su funda
        const qq = V[p], ro = w * w + qq * qq, h = ((((qq * cam + 0.5 + ph * 1.7) * NC) & MC) * NC + (((w * cam + 0.5 + ph) * NC) & MC)) * 3, fu = ro > 0.84 ? min(1, (ro - 0.84) * 14) : 0, bi = ro > 0.88 ? (ro - 0.88) * 8 : 0, c0 = corte[h] * 0.00787, c = c0 + (0.85 - c0) * fu;
        const na = corte[h + 1] * 0.00787 * (1 - fu) + w * bi * 0.9, nb = corte[h + 2] * 0.00787 * (1 - fu) + qq * bi * 0.9, lo = 118 / sqrt(1 + na * na + nb * nb), ix = (((na * ay + nb * fy - ty) * lo + 127.5) | 0) * 256 + (((na * ax + nb * fx - tx) * lo + 127.5) | 0);
        R1[x] = ix * 6 + 1; R2[x] = ix; T0[x] = (0.16 + 0.95 * c) * (0.74 + 0.3 * (1 - ro)); TL[x] = c; TS[x] = fu; TB[x] = 0.5 * c; LU[x] = l0; LE[x] = (0.35 + 0.65 * c) * (1.05 - ro * 0.5); continue;
      }
      const j = ob + ((V[p] | 0) << 3), na = PL[j], nb = PL[j + 1], d0 = PL[j + 6], de = d0 * est, s = s0 + w * ds - PL[j + 3] * tb, th = PL[j + 2] + ph;
      const h = ((((th * TV) | 0) & MV) * TU + (((s + 9999) >> 1) & MU)) << 2, on = piel[h], ma = piel[h + 1], bu = piel[h + 2] * r0, bt = piel[h + 3] * r0;
      const ct = th * nc + on * 0.0126, ci = ct | 0, cf = ct - ci - 0.5, f = s * ip + on * 0.0102 + col[ci & 255] + 999, ni = nv + (((f - (f | 0)) * 256) | 0), pd = PD[ni] * de, oc = o0 + w * doc, inc = i0 + w * di;
      const Nx = na * ax + nb * fx, Ny = na * ay + nb * fy, Bx = nb * ax - na * fx, By = nb * ay - na * fy, pt = bt * 0.0043 + cf * 0.22 * de, pu = bu * 0.00275 - pd * 0.07 + inc, p2 = bt * 0.0055 + cf * 0.05, u2 = bu * 0.0039 - pd * 0.012 + inc;
      let ix = ((Nx + pt * Bx + pu * tx) * 118 + 127.5) | 0, iy = ((Ny + pt * By + pu * ty) * 118 + 127.5) | 0; ix = ix < 0 ? 0 : ix > 255 ? 255 : ix; iy = iy < 0 ? 0 : iy > 255 ? 255 : iy; R1[x] = (iy * 256 + ix) * 6 + (mat << 20);
      ix = ((Nx + p2 * Bx + u2 * tx) * 118 + 127.5) | 0; iy = ((Ny + p2 * By + u2 * ty) * 118 + 127.5) | 0; ix = ix < 0 ? 0 : ix > 255 ? 255 : ix; iy = iy < 0 ? 0 : iy > 255 ? 255 : iy; R2[x] = iy * 256 + ix;
      const ao = 1 - (1 - PL[j + 4]) * oc, lz = (PF[ni] - 0.55) * de; T0[x] = ao * (1 + 0.0016 * ma) * (cf > 0.36 || cf < -0.36 ? 1 - 0.1 * de : 1); TL[x] = lz; TS[x] = 1 - (1 - PL[j + 5]) * oc; TB[x] = (0.65 + 0.004 * ma) * (b0 + w * db); LU[x] = l0 + w * dl; LE[x] = (0.2 + 0.8 * nb * nb) * (0.75 + 0.4 * lz) * (0.45 + 0.55 * ao);
    }
    for (let x = 0, p = y0, o = oy; x < W; x++, p++, o++) { // 2: el color
      let i6 = R1[x]; if (i6 === -1) { d[o] = 0; continue; } if (i6 === -2) { d[o] = d[o - 1]; } else {
        const so = TS[x], t0 = T0[x], lz = TL[x], lu = LU[x], nie = NI[x]; let r, v, a;
        if ((i6 & 1) === 1 && i6 < 1048576) { i6--; bl = MB[1]; const br = BR[R2[x]] * TB[x]; r = (bl[i6] * 0.8 + bl[i6 + 3] + 78) * t0 + br; v = (bl[i6 + 1] * 0.8 + bl[i6 + 4] + 26) * t0 * (0.7 + 0.3 * lz) + br + so * 22; a = (bl[i6 + 2] * 0.8 + bl[i6 + 5] + 24) * t0 * (0.75 + 0.25 * lz) + br + so * 20; }
        else { bl = MB[i6 >> 20]; i6 &= 1048575; const br = BR[R2[x]] * so * TB[x], l1 = lz * t0; r = (bl[i6] * so + bl[i6 + 3]) * (t0 + 0.26 * l1) + br; v = (bl[i6 + 1] * so + bl[i6 + 4]) * (t0 + 0.72 * l1) + br; a = (bl[i6 + 2] * so + bl[i6 + 5]) * (t0 + 0.62 * l1) + br; }
        if (lu > 0.004) { const l1 = lu > 1 ? 1 : lu, e = lu * LE[x]; r = r * (1 - 0.62 * l1) + 200 * e; v = v * (1 - 0.3 * l1) + 255 * e; a = a * (1 - 0.62 * l1) + 62 * e; if (GL !== null) GL[(y >> 4) * GW + (x >> 4)] += lu; }
        r += (nr - r) * nie; v += (ng - v) * nie; a += (na0 - a) * nie;
        d[o] = ((AL[x] * 255) << 24) | ((a > 255 ? 255 : a < 0 ? 0 : a) << 16) | ((v > 255 ? 255 : v < 0 ? 0 : v) << 8) | (r > 255 ? 255 : r < 0 ? 0 : r);
      }
      const z = Z[p]; if (x < W - 1 && abs(z - Z[p + 1]) > salto) { D[nD++] = o; D[nD++] = o + 1; } if (y < H - 1 && abs(z - Z[p + W]) > salto) { D[nD++] = o; D[nD++] = o + an; }
    }
    // (lo vacío que toca un borde también está en D: así el contorno queda suave por los dos lados)
  }
  // los bordes entre un hilo y otro (o el aire), sin dientes: se mezclan con lo de al lado
  const N = B.N, m = [0, 1, -1, an, -an], tope = an * LZ.height;
  for (let i = 0; i < nD; i++) { const o = D[i]; let r = 0, v = 0, a = 0, al = 0; for (let h = 0; h < 5; h++) { const n = o + m[h]; if (n < 0 || n >= tope) continue; const c = d[n], u = (h ? 1 : 2) * (c >>> 24); al += u; r += (c & 255) * u; v += ((c >> 8) & 255) * u; a += ((c >> 16) & 255) * u; } N[i] = al ? ((al / 6) << 24) | ((a / al) << 16) | ((v / al) << 8) | (r / al) : 0; }
  for (let i = 0; i < nD; i++) d[D[i]] = N[i];
  CZ.putImageData(IM, 0, 0, 0, 0, W, H);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "low"; g.drawImage(LZ, 0, 0, W, H, L.X0, L.Y0, W / L.q, H / L.q);
  if (GL) ponHalo(g, L, GL, GW, GH, halo); g.restore();
}
// El resplandor lima de lo que está encendido: una copia diminuta, difuminada y sumada.
let HL, CH, IH;
function ponHalo(g, L, G, w, h, fuerza) {
  if (!HL) { HL = k.lienzo(80, 130); CH = HL.getContext("2d"); IH = CH.createImageData(80, 130); }
  w = min(w, 80); h = min(h, 130); const GW = ceil(L.w / 16) + 1, F = new Float32Array(w * h); let a = new Float32Array(w * h), b = F; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) a[y * w + x] = G[y * GW + x] / 256;
  for (let n = 0; n < 3; n++) for (const [e, f] of [[1, 0], [0, 1]]) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let i = -2; i <= 2; i++) { const X = x + e * i, Y = y + f * i; if (X >= 0 && X < w && Y >= 0 && Y < h) s += a[Y * w + X]; } b[y * w + x] = s / 5; } const c = a; a = b; b = c; }
  const d = IH.data; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = (y * 80 + x) * 4, v = a[y * w + x]; d[q] = 190; d[q + 1] = 255; d[q + 2] = 70; d[q + 3] = 255 * min(1, v * fuerza); }
  CH.putImageData(IH, 0, 0); g.globalCompositeOperation = "lighter"; g.drawImage(HL, 0, 0, w, h, L.X0, L.Y0, (w * 16) / L.q, (h * 16) / L.q);
}

// ================================================================ los fondos (se pintan una vez)
const guardados = new Map(), guarda = (id, hacer) => { if (!guardados.has(id)) guardados.set(id, k.fijar(hacer())); return guardados.get(id); };
// Un hilo liso y desenfocado, de lado a lado (x: su centro; w: su ancho): sus tonos salen de la misma luz.
function liso(c, x, w, y0, y1, difu, al, oscuro = 0) {
  const b = bola("musculo"), g = c.createLinearGradient(x - w / 2 - difu, 0, x + w / 2 + difu, 0), tot = w + 2 * difu, pon = (px, n, a) => { const i = (127 * 256 + floor(n * 116 + 127.5)) * 6, s = 1 - oscuro; g.addColorStop(lim((px + w / 2 + difu) / tot), `rgba(${floor(min(255, (b[i] + b[i + 3]) * 0.86) * s + 24 * oscuro)},${floor(min(255, (b[i + 1] + b[i + 4]) * 0.86) * s + 5 * oscuro)},${floor(min(255, (b[i + 2] + b[i + 5]) * 0.86) * s + 11 * oscuro)},${a})`); };
  pon(-w / 2 - difu, -0.9, 0); for (let i = 0; i <= 8; i++) { const n = -0.9 + i * 0.225, px = (n / 0.9) * max(0.1, w / 2 - difu); pon(px, n, al); } pon(w / 2 + difu, 0.9, 0);
  c.fillStyle = g; c.fillRect(x - w / 2 - difu, y0, tot, y1 - y0);
}
// Muchos hilos lejanos y borrosos, parados (giro: la inclinación). tono: [centro, medio, borde] del aire.
const fondoHilos = (id, tono, giro, { n = 26, oscuro = 0.55, foco = [0.5, 0.48], semilla = 1, ancho = [14, 60] } = {}) => guarda(id, () => {
  const W = 360, H = 640, l = k.lienzo(W, H), c = l.getContext("2d"), r = azar(semilla), aire = () => { const a = c.createRadialGradient(W * foco[0], H * foco[1], 0, W * foco[0], H * foco[1], H * 0.72); tono.forEach((x, i) => a.addColorStop(i / (tono.length - 1), x)); c.fillStyle = a; c.fillRect(0, 0, W, H); };
  aire(); c.save(); c.translate(W / 2, H / 2); c.rotate(giro);
  for (let i = 0; i < n; i++) { const z = i / n, w = mez(ancho[0], ancho[1], z * z) * (0.7 + 0.6 * r()), x = (r() - 0.5) * 900; c.save(); c.rotate((r() - 0.5) * 0.12); liso(c, x, w, -500, 500, 5 + w * 0.22, mez(0.35, 0.8, z), mez(0.8, oscuro, z)); c.restore(); }
  c.restore(); c.globalAlpha = 0.45; aire(); c.globalAlpha = 1;
  // difuminado: se encoge y se vuelve a estirar
  const s = k.lienzo(90, 160), cs = s.getContext("2d"); cs.imageSmoothingQuality = "high"; cs.drawImage(l, 0, 0, 90, 160); c.imageSmoothingQuality = "high"; c.globalAlpha = 0.8; c.drawImage(s, 0, 0, W, H); return l;
});
const ponFondo = (g, img, x, y, e = 1) => { const w = 1260 * e, h = 2240 * e; g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "low"; g.drawImage(img, x - w / 2, y - h / 2, w, h); g.restore(); };

// ================================================================ 1. el cable
const FUNDA = ["#FFAE9C", "#E85A4E", "#701624"];
// n centros apretados (una colmena redonda), cada uno con su radio; se empujan hasta caber.
function apila(radios, semilla, apretado = 1) {
  const n = radios.length, r = azar(semilla), R0 = radios.reduce((a, b) => a + b, 0) / n; let mejor;
  for (const [ox, oy] of [[0, 0], [0.5, 0], [0.5, 0.2887]]) { const C = []; for (let j = -8; j <= 8; j++) for (let i = -9; i <= 9; i++) { const x = i + (j & 1) * 0.5 - ox, y = j * 0.866 - oy; C.push([x, y, hypot(x, y)]); } C.sort((a, b) => a[2] - b[2] || a[0] - b[0]); const D = C.slice(0, n), m = D.reduce((s, c) => s + c[2] ** 2, 0); if (!mejor || m < mejor.m) mejor = { m, D }; }
  const Q = mejor.D.map(([x, y]) => [(x + (r() - 0.5) * 0.2) * 2 * R0, (y + (r() - 0.5) * 0.2) * 2 * R0]);
  for (let it = 0; it < 60; it++) { for (const q of Q) { q[0] *= 0.985; q[1] *= 0.985; } for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { const dx = Q[b][0] - Q[a][0], dy = Q[b][1] - Q[a][1], s = (radios[a] + radios[b]) * apretado; if (abs(dx) > s || abs(dy) > s) continue; const d = hypot(dx, dy) || 1, m = s - d; if (m > 0) { const f = (m * 0.5) / d; Q[a][0] -= dx * f; Q[a][1] -= dy * f; Q[b][0] += dx * f; Q[b][1] += dy * f; } } }
  return Q;
}
// La forma de la sección de un hilo (radio 1): redonda, y aplastada donde toca con los de al lado (vec, medidos en su radio).
const seccion = (vec, holgura = 0.02) => { const C = vec.filter((q) => hypot(q.a, q.b) < (1 + q.r) * 1.3).map((q) => { const d = hypot(q.a, q.b); return [atan2(q.a, q.b), (d * d + 1 - q.r * q.r) / (2 * d) - holgura]; }); const T = Float32Array.from({ length: 97 }, (_, i) => { const th = ((i % 96) / 96) * VUELTA; let s = pow(1.1, -9); for (const [t, h] of C) { const c = cos(th - t); if (c > 0.2) s += pow(h / c, -9); } return pow(s, -1 / 9); }); return (th) => { let x = (th / VUELTA) % 1; if (x < 0) x += 1; x *= 96; const i = x | 0; return T[i] + (T[i + 1] - T[i]) * (x - i); }; };
// El plano del cable (una vez): los hilos apretados en un disco, repartidos en haces. Medido en radios de hilo.
const planos = new Map();
function planoCable(haces, n, semilla) {
  const id = [haces, n, semilla].join(); if (planos.has(id)) return planos.get(id);
  const r = azar(semilla * 31 + 7), F = Array.from({ length: haces * n }, () => ({ r: 0.9 + r() * 0.2, ph: r(), f: r() * 7, az: r(), az2: r() })), C = apila(F.map((f) => f.r), semilla, 0.97), R = max(...C.map((c) => hypot(...c)));
  let K = Array.from({ length: haces }, (_, i) => (i ? [0.64 * R * cos((i / (haces - 1)) * VUELTA + 0.3), 0.64 * R * sin((i / (haces - 1)) * VUELTA + 0.3)] : [0, 0]));
  for (let it = 0; it < 8; it++) { const S = K.map(() => [0, 0, 0]); C.forEach((c, i) => { let b = 0, m = 1e9; K.forEach((q, j) => { const d = hypot(c[0] - q[0], c[1] - q[1]); if (d < m) { m = d; b = j; } }); F[i].h = b; S[b][0] += c[0]; S[b][1] += c[1]; S[b][2]++; }); K = S.map((s, j) => (s[2] ? [s[0] / s[2], s[1] / s[2]] : K[j])); }
  F.forEach((f, i) => { const q = K[f.h], m = hypot(...q); f.p = [C[i][0] + (q[0] / (m || 1)) * (m > 1 ? 0.2 : 0), C[i][1] + (q[1] / (m || 1)) * (m > 1 ? 0.2 : 0)]; });
  const H = K.map((q, j) => { const m = hypot(...q), e = m > 1 ? [q[0] / m, q[1] / m] : [1, 0], c = [q[0] + e[0] * (m > 1 ? 0.2 : 0), q[1] + e[1] * (m > 1 ? 0.2 : 0)], S = F.filter((f) => f.h === j); return { c, e, m: m > 1 ? 1 : 0, R: max(...S.map((f) => hypot(f.p[0] - c[0], f.p[1] - c[1]) + f.r)), az: r() }; });
  F.forEach((f, i) => { f.vec = F.map((q, j) => ({ a: (q.p[0] - f.p[0]) / f.r, b: (q.p[1] - f.p[1]) / f.r, r: q.r / f.r, j, h: q.h })).filter((q) => q.j !== i && hypot(q.a, q.b) < 3.6); f.suyos = f.vec.filter((q) => q.h === f.h); f.solo = seccion(f.suyos); f.todos = seccion(f.vec); });
  const o = { F, H, R: max(...F.map((f) => hypot(...f.p) + f.r)) }; planos.set(id, o); return o;
}

export function haz(g, op = {}) {
  const { abre = 0, t = 0, haces = 7, fibras = 13, r = 43, grueso = 1, luz = 0, inclina = [0.26, -0.46], semilla = 3, q = 0.67, fondo = true } = op;
  const u1 = suave(tramo(abre, 0, 0.62)), u2 = suave(tramo(abre, 0.42, 1)), x = (op.x ?? 530) - 120 * u1, y = (op.y ?? 1010) + 170 * u1, P = planoCable(haces, fibras, semilla), e = r * grueso, f = 2100, LF = 880;
  if (fondo) ponFondo(g, fondoHilos("cable", ["#A62E36", "#6A1822", "#330A14", "#14050B", "#0A0306"], 0.5, { oscuro: 0.72, foco: [0.5, 0.5], semilla: 9 }), 540 - 18 * abre, 960 + 14 * sin(t * 0.3));
  const L = abreMesa(g, [-60, -60, 1140, 1980], q, x, y, f); if (!L) return;
  const D = uni([inclina[0], inclina[1], 1]), E2 = uni(cruz(cruz(D, [0, -1, 0]), D)), E1 = cruz(D, E2), suma = (o, v, h) => [o[0] + v[0] * h, o[1] + v[1] * h, o[2] + v[2] * h], nie = (z) => lim((z - 200) / 2100) * 0.92;
  // el camino de cada haz: recto en el cable cerrado, un arco hacia fuera al abrirse. l: 0 en el tallo, LF en la punta.
  const haces3 = P.H.map((h) => { const be = max(0.0001, h.m * u1 * (1.12 + 0.16 * (h.az - 0.5))), tw = 0.35 * u1 * h.m, e0 = atan2(h.e[1], h.e[0]); return (l) => { const a = e0 + tw * (l / LF), ca = cos(a), sa = sin(a), er = [E1[0] * ca + E2[0] * sa, E1[1] * ca + E2[1] * sa, E1[2] * ca + E2[2] * sa], et = [-E1[0] * sa + E2[0] * ca, -E1[1] * sa + E2[1] * ca, -E1[2] * sa + E2[2] * ca], an = (be * l) / LF, c = suma(suma(suma([0, 0, 0], D, LF - (LF / be) * sin(an)), er, (h.c[0] * h.e[0] + h.c[1] * h.e[1]) * e + (LF / be) * (1 - cos(an))), et, (h.c[1] * h.e[0] - h.c[0] * h.e[1]) * e); return { c, n: suma([er[0] * cos(an), er[1] * cos(an), er[2] * cos(an)], D, sin(an)), b: et }; }; });
  P.F.forEach((h) => {
    const H = P.H[h.h], cam = haces3[h.h], dx = h.p[0] - H.c[0], dy = h.p[1] - H.c[1], ce = H.e[0], se = H.e[1], or = dx * ce + dy * se, ob = -dx * se + dy * ce, od = hypot(or, ob), L0 = LF + (h.az - 0.5) * (6 + 130 * u2) - od * 3 * u2, N = u1 > 0 ? 20 : 6, fin = u1 > 0 ? 0 : LF * 0.55, pts = [], lu = porI(luz, h.h, 0);
    for (let i = 0; i < N; i++) { const l = mez(L0, fin, i / (N - 1)), m = cam(l), ab = (u2 * pow(tramo(l, LF * 0.3, LF), 1.9) * 250 * (0.25 + 0.75 * min(1, od / H.R))) / max(0.6, od), on = u1 * tramo(l, 100, LF) * 7, a = or * e + or * ab + on * sin(l * 0.011 + h.f + t * 0.9), b = ob * e + ob * ab + on * cos(l * 0.009 + h.f * 2 + t * 0.7), p = suma(suma(m.c, m.n, a), m.b, b), n = nie(p[2]); pts.push({ x: p[0], y: p[1], z: p[2], r: h.r * e, s: L0 - l, nie: n, basto: n > 0.3 ? 1 : 0, oc: mez(1, 0.2 + 0.8 * tramo(l, LF * 0.7, LF * 0.1), u2), luz: lu }); }
    const rho = u1 === 0 ? h.todos : (th) => mez(mez(h.todos(th), h.solo(th), u1), 1, u2), vec = u1 === 0 ? h.vec : u1 === 1 ? h.suyos : h.vec.map((q) => (q.h === h.h ? q : { ...q, w: 1 - u1 }));
    hilo(L, pts, { u: E2, rho, vec, ph: h.ph, paso: 7.6, corta: true, cara: grueso * 0.62 });
  });
  // las fundas, que se van retirando: primero la del cable entero; luego, la de cada haz
  const labio = [[0, 0.975, -1.5], [5, 1.004, -0.7], [16, 1.01, 0]], piel = (pts, c, r, s, inc = 0) => pts.push({ x: c[0], y: c[1], z: c[2], r, s, nie: nie(c[2]), est: 0.1, rug: 1.2, inc });
  const sube = (F, c, e = [1, 0]) => { const T = Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * VUELTA, s = sin(a), o = cos(a); return max(...F.map((h) => { const x = h.p[0] - c[0], y = h.p[1] - c[1]; return (x * e[0] + y * e[1]) * s + (y * e[0] - x * e[1]) * o + h.r; })); }), M = T.reduce((a, b) => a + b, 0) / 48; return { M, rho: (th) => { const x = ((th / VUELTA + 2) % 1) * 48, i = floor(x), u = x - i; return mez(T[i % 48], T[(i + 1) % 48], u) / M; } }; };
  if (u1 > 0) P.H.forEach((H, j) => { const cam = haces3[j], F = (H.F ??= sube(P.F.filter((h) => h.h === j), H.c, H.e)), l0 = LF * mez(mez(0.5, 0.84, u1), 0.34, u2), pts = [], anillo = (l, k1, inc) => { const m = cam(l); piel(pts, m.c, (F.M * e + 262 * u2 * pow(tramo(l, LF * 0.3, LF), 1.9)) * k1, l0 - l, inc); pts.at(-1).u = m.b; }; for (const [s, k1, inc] of labio) anillo(l0 - s, k1, inc); for (let i = 1; i < 11; i++) anillo(l0 * (1 - i / 10), 1.01, 0); funda(L, pts, { rho: F.rho, ph: H.az, nc: 60, N: 30 }); });
  { const F = (P.C ??= sube(P.F, [0, 0])), z0 = mez(64, LF + 30, u1), pts = []; for (const [s, k1, inc] of labio) piel(pts, suma([0, 0, 0], D, z0 + s * 1.6), F.M * e * k1, s * 1.6, inc); for (let i = 1; i < 11; i++) piel(pts, suma([0, 0, 0], D, z0 + i * 230), F.M * e * 1.01, i * 230); const o = { u: E2, rho: F.rho, ph: 0.3, nc: 150 }; funda(L, pts, o); funda(L, pts, { ...o, dentro: true }); }
  revela(L, g, { halo: luz ? 1 : 0 });
}
// ================================================================ 2. hilos de lado a lado: el suelo de la obra
// cables(g, { t, hilos, fondo, q }): hilos gruesos que cruzan la pantalla, para que pase algo encima. De cada uno: y (su centro, en
// la pantalla, en x = 540), r (su radio, en px), lejos (0 delante a 1 al fondo: más oscuro y con niebla), luz (0 a 1: la orden lima),
// cae (px que baja de izquierda a derecha), comba (px que se hunde en el centro), corre (px que avanzan sus estrías), bulto(x) (por
// cuánto se multiplica el radio en x: engorda). Devuelve, por hilo, suelo(x): la y de su borde de arriba, para apoyar cosas.
export function cables(g, { t = 0, hilos = [], q = 0.67, fondo = true, halo } = {}) {
  if (fondo) ponFondo(g, fondoHilos("obra", ["#7A2030", "#4A1020", "#260812", "#12040A"], 1.5, { oscuro: 0.7, foco: [0.5, 0.45], semilla: 21, n: 22 }), 540, 960 + 10 * sin(t * 0.4));
  const eje = (h) => (x) => h.y + ((x - 540) / 1080) * (h.cae ?? 0) + (h.comba ?? 0) * (1 - ((x - 540) / 700) ** 2), ra = (h) => (x) => h.r * (h.bulto ? h.bulto(x) : 1);
  const L = abreMesa(g, [-40, -40, 1120, 1960], q, 540, 960, 2600); let hay = 0;
  if (L) { hilos.forEach((h, j) => { const y = eje(h), r = ra(h), pts = [], n = nie2(h.lejos ?? 0); if (h.luz) hay = 1; for (let i = 0; i <= 18; i++) { const x = -140 + (1360 * i) / 18; pts.push({ x: x - 540, y: y(x) - 960, z: (h.lejos ?? 0) * 60 + j * 0.01, r: r(x), s: x + (h.corre ?? 0), nie: n, oc: 1 - 0.45 * (h.lejos ?? 0), luz: h.luz ?? 0, rug: 1.25 }); } hilo(L, pts, { ph: h.ph ?? (j * 0.37) % 1, paso: h.paso ?? 15 }); }); revela(L, g, { halo: halo ?? (hay ? 1 : 0) }); }
  return hilos.map((h) => { const y = eje(h), r = ra(h); return { suelo: (x) => y(x) - r(x) * 0.97, eje: y, radio: r }; });
}
const nie2 = (l) => lim(l) * 0.7;
export const _prueba = { bola, texturas, LUZ };

// La sala del gimnasio (pieza), en metros y con la luz de sus lámparas calculada punto a punto: la usa `sala.js`, que es la que se importa para un
// fondo desenfocado (`gymBorroso`). Aquí están sus medidas y su luz: `_dev` (el cascarón, las lámparas `LAMP`, las horas del día `HORAS` y la
// proyección `P(x, y, z)` de metros a pantalla) y `pintaCascaron(imagen, luces)`, que la ilumina con las lámparas que le digas.
import { Path2D } from "@napi-rs/canvas";
import * as k from "#kit";
import { PAL, volumen, tubo, sombraSuelo, rgb, suaviza, contornoTubo } from "#piezas/pintura.js";

const { mez, suave, tramo, azar } = k;
const ent = (x, a, b) => Math.max(a, Math.min(b, x));
const esca = (a, b, x) => { const u = ent((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

// ================================================================ la sala
// Un cuarto de verdad, en metros, visto de frente (una sola fuga): la cámara, en (0, OJO, 0), mira hacia el fondo.
const F = 1500, CX = 540, HOR = 1020, OJO = 1.05, X0 = -2.3, X1 = 2.7, YT = 4.5, ZF = 11, ZP = 2.386;
const MX = 340, MY = 60, W = 1760, H = 2120;           // la lámina: la pantalla y lo que sobra por los lados
let ESP = false;                                        // true: se dibuja lo que refleja el piso
const P = (x, y, z) => [CX + (F * x) / z, ESP ? HOR + (F * (y + OJO)) / z : HOR - (F * (y - OJO)) / z];
const poli = (c, q) => { c.beginPath(); for (let i = 0; i < q.length; i++) i ? c.lineTo(q[i][0], q[i][1]) : c.moveTo(q[i][0], q[i][1]); c.closePath(); };

// ---------------------------------------------------------------- las luces
const LAMP = [[-1.25, 3.05, 9.7], [1.25, 3.05, 9.7], [-1.25, 3.05, 6.3], [1.25, 3.05, 6.3], [-1.25, 3.05, 3.5], [1.25, 3.05, 3.5]];
const LP = 26, C1 = Math.cos(0.60), C0 = Math.cos(0.30);     // potencia y borde del cono (fuera, dentro)
const cono = (c) => { if (c <= C1) return 0; const u = ent((c - C1) / (C0 - C1), 0, 1); return u * u * (3 - 2 * u); };
const CALIDA = [1, 0.74, 0.44], LIMA = [0.56, 1, 0.055];
const HORAS = {
  noche: { d: [0.60, -0.68, -0.42], luz: [0.16, 0.42, 1.0], amb: [0.010, 0.022, 0.046], cielo: ["#050b1c", "#0f2550", "#2a4a86"] },
  tarde: { d: [0.74, -0.52, -0.42], luz: [1.0, 0.46, 0.13], amb: [0.030, 0.020, 0.020], cielo: ["#3a2350", "#d8663a", "#ffc46a"] },
};
for (const h of Object.values(HORAS)) h.d = k.uni(h.d);
const VENT = [[3.2, 5.2], [5.7, 7.7], [8.2, 10.2]], VY0 = 1.25, VY1 = 3.7, ARCO = 0.38;   // los ventanales de la pared izquierda
const altoV = (z, v) => { const u = (z - (v[0] + v[1]) / 2) / ((v[1] - v[0]) / 2); return VY1 + ARCO * (1 - u * u); };
const NZ = 3, NY = 5, BAR = 0.026;

// Cuánta luz de la calle llega a un punto: se sigue el rayo hacia atrás hasta la pared y se mira si pasa por un cristal.
function calle(x, y, z, d) {
  const s = (x - X0) / d[0]; if (s <= 0) return 0;
  const yy = y - d[1] * s, zz = z - d[2] * s, w = 0.014 + 0.022 * s;
  if (yy < VY0 - w || yy > VY1 + ARCO + w) return 0;
  for (const v of VENT) {
    if (zz < v[0] - w || zz > v[1] + w) continue;
    const top = altoV(ent(zz, v[0], v[1]), v);
    let a = esca(-w, w, zz - v[0]) * esca(-w, w, v[1] - zz) * esca(-w, w, yy - VY0) * esca(-w, w, top - yy);
    if (a <= 0) return 0;
    const pz = (v[1] - v[0]) / NZ, py = (VY1 - VY0) / (NY - 1), fz = Math.abs(((zz - v[0]) / pz + 0.5) % 1 - 0.5) * pz, fy = Math.abs(((yy - VY0) / py + 0.5) % 1 - 0.5) * py;
    const t = Math.min(1, BAR / w * 1.2); a *= 1 - t * (1 - esca(BAR - w, BAR + w, fz)); a *= 1 - t * (1 - esca(BAR - w, BAR + w, fy));
    return a;
  }
  return 0;
}

// La luz que recibe un punto con su normal. e: { lamp, neon, calle: 0..1, hora }. Deja el resultado en LR, LG, LB.
let LR = 0, LG = 0, LB = 0;
function luzEn(x, y, z, nx, ny, nz, e) {
  const h = e.h; let r = h.amb[0], g = h.amb[1], b = h.amb[2];
  if (e.lamp) {
    let s = 0, reb = 0;
    for (let i = 0; i < LAMP.length; i++) {          // lamp: 1, todas; o una lista con cuánto alumbra cada una
      const L = LAMP[i], w = e.lamp.length ? e.lamp[i] : 1; if (!w) continue;
      const dx = L[0] - x, dy = L[1] - y, dz = L[2] - z, d2 = dx * dx + dy * dy + dz * dz + 0.02, d = Math.sqrt(d2), nl = (nx * dx + ny * dy + nz * dz) / d;
      if (nl > 0) s += w * LP * nl * (cono(dy / d) + 0.045) / d2;
      const bx = L[0] - x, bz = L[2] - z, by = 0.0 - y, q = bx * bx + bz * bz + by * by + 0.9;     // lo que rebota el charco de luz del piso
      reb += w * (0.62 + 0.38 * (nx * bx + ny * by + nz * bz) / Math.sqrt(q)) / q;
    }
    const am = 0.055 + 0.02 * ny + 0.13 * reb;
    r += s * CALIDA[0] + am * 0.95; g += s * CALIDA[1] + am * 0.92; b += s * CALIDA[2] + am * 0.80;
  }
  if (e.neon) {
    // la franja de neón, arriba en la pared del fondo y por la derecha: baña el ladrillo
    const dy = 4.22 - y, dz = ZF - 0.05 - z, d2 = dy * dy + dz * dz + 0.012, n = (ny * dy + nz * dz) / Math.sqrt(d2);
    let q = Math.max(0, n) * 0.34 / Math.sqrt(d2) + 0.030;
    if (nz < -0.5 && z > ZF - 0.3) q = 0.05 + 1.5 * Math.exp(-Math.abs(dy) / 0.42) + 0.34 * Math.exp(-Math.abs(dy) / 1.5);
    const ex = x, ey = 2.35 - y, ez = ZF - 0.1 - z, w2 = ex * ex * 0.55 + ey * ey + ez * ez + 0.5; q += 0.55 * Math.max(0, (nx * -ex + ny * ey + nz * ez) / Math.sqrt(w2) + 0.25) / w2;
    r += q * LIMA[0]; g += q * LIMA[1]; b += q * LIMA[2];
  }
  if (e.calle) {
    const d = h.d, nl = -(nx * d[0] + ny * d[1] + nz * d[2]); let q = 0;
    if (nl > 0) q = 3.4 * nl * calle(x, y, z, d);
    const wx = x - X0 + 0.25, wy = y - 2.5; q += 0.10 * (0.6 - 0.4 * nx) / (0.6 + wx * wx * 0.5 + wy * wy * 0.12);
    q *= e.calle; r += q * h.luz[0]; g += q * h.luz[1]; b += q * h.luz[2];
  }
  LR = r; LG = g; LB = b;
}
// de luz a color de pantalla (la película: las luces altas se redondean, no se queman)
const LIN = Float32Array.from({ length: 256 }, (_, i) => Math.pow(i / 255, 2.2));
const PEL = Float32Array.from({ length: 8192 }, (_, i) => 255 * Math.pow(1 - Math.exp(-(i / 1024) * 1.15), 1 / 2.2));
const pel = (x) => PEL[x >= 7.999 ? 8191 : x <= 0 ? 0 : (x * 1024) | 0];

// ---------------------------------------------------------------- el cascarón: lo que es cada superficie, sin luz
const NEON_Y = 4.22;
function ladrillo(c, cara, u0, u1, v0, v1, az, base) {   // cara(u, v) → punto de la pantalla
  const L = 0.27, A = 0.088, j = 0.007;
  poli(c, [cara(u0, v0), cara(u1, v0), cara(u1, v1), cara(u0, v1)]); c.fillStyle = `rgb(${base.map((q) => Math.round(q * 0.62)).join()})`; c.fill();
  for (let f = 0, v = v0; v < v1; v += A, f++) for (let u = u0 - (f % 2) * L * 0.5; u < u1; u += L) {
    const a = Math.max(u0, u + j), b = Math.min(u1, u + L - j), y0 = v + j, y1 = Math.min(v1, v + A - j); if (b <= a || y1 <= y0) continue;
    const t = 0.86 + az() * 0.26, w = (az() - 0.5) * 7, p = [cara(a, y0), cara(b, y0), cara(b, y1), cara(a, y1)];
    poli(c, p); c.fillStyle = `rgb(${Math.round(base[0] * t + w)},${Math.round(base[1] * t)},${Math.round(base[2] * t - w * 0.5)})`; c.fill();
    c.lineWidth = 1.3; c.strokeStyle = "rgba(255,255,255,0.13)"; c.beginPath(); c.moveTo(...p[3]); c.lineTo(...p[2]); c.stroke();
    c.strokeStyle = "rgba(0,0,0,0.3)"; c.beginPath(); c.moveTo(...p[0]); c.lineTo(...p[1]); c.stroke();
  }
}
function cascaron() {
  const l = k.lienzo(W, H), c = l.getContext("2d"), az = azar(5); c.translate(MX, MY);
  // techo: losa oscura, vigas y ductos
  poli(c, [P(X0, YT, 3), P(X1, YT, 3), P(X1, YT, ZF), P(X0, YT, ZF)]); c.fillStyle = "rgb(40,46,45)"; c.fillRect(-MX, -MY, W, HOR + MY);
  // pared izquierda, derecha y fondo
  ladrillo(c, (u, v) => P(X0, v, u), 3.2, ZF, 0, YT, az, [78, 94, 90]);
  ladrillo(c, (u, v) => P(X1, v, u), 3.2, ZF, 0, YT, az, [78, 94, 90]);
  ladrillo(c, (u, v) => P(u, v, ZF), X0, X1, 0, YT, az, [80, 98, 92]);
  // piso de goma
  poli(c, [P(X0, 0, ZF), P(X1, 0, ZF), P(X1, 0, 1.2), P(X0, 0, 1.2)]); c.save(); c.clip(); c.fillStyle = "rgb(58,63,64)"; c.fillRect(-MX, HOR, W, H);
  for (let i = 0; i < 16000; i++) { const z = 1.3 + Math.pow(az(), 1.6) * 9.6, x = (az() - 0.5) * 5.6 + 0.2, [px, py] = P(x, 0, z), s = (F * 0.0065) / z, q = az(); c.fillStyle = q < 0.1 ? "rgba(170,214,70,0.7)" : q < 0.55 ? "rgba(128,140,140,0.55)" : "rgba(18,22,22,0.6)"; c.beginPath(); c.ellipse(px, py, s * (0.7 + az()), s * (0.25 + az() * 0.3), 0, 0, 6.28); c.fill(); }
  c.strokeStyle = "rgba(8,11,11,0.75)"; c.lineWidth = 2;
  for (let x = -2; x <= 3; x++) { c.beginPath(); c.moveTo(...P(x - 0.5, 0, 1.2)); c.lineTo(...P(x - 0.5, 0, ZF)); c.stroke(); }
  for (let z = 2; z < 11; z++) { c.lineWidth = Math.min(3, 9 / z); c.beginPath(); c.moveTo(...P(X0, 0, z)); c.lineTo(...P(X1, 0, z)); c.stroke(); }
  for (const x of [-0.92, 0.92]) { poli(c, [P(x - 0.022, 0, 1.2), P(x + 0.022, 0, 1.2), P(x + 0.022, 0, ZF), P(x - 0.022, 0, ZF)]); c.fillStyle = "rgb(176,226,60)"; c.fill(); }
  c.restore();
  // los ventanales: el hueco (transparente), el canto del muro y el hierro
  for (const v of VENT) {
    const arco = (x, m = 0) => { const q = [P(x, VY0 + m, v[0] + m)]; for (let i = 0; i <= 12; i++) { const z = mez(v[0] + m, v[1] - m, i / 12); q.push(P(x, altoV(z, v) - m, z)); } q.push(P(x, VY0 + m, v[1] - m)); return q; };
    c.save(); c.globalCompositeOperation = "destination-out"; poli(c, arco(X0)); c.fillStyle = "#000"; c.fill(); c.restore();
    c.save(); poli(c, arco(X0)); c.clip();
    poli(c, [P(X0, VY0, v[1]), P(X0 - 0.22, VY0, v[1]), P(X0 - 0.22, altoV(v[1], v), v[1]), P(X0, altoV(v[1], v), v[1])]); c.fillStyle = "rgb(150,164,160)"; c.fill();
    c.strokeStyle = "rgb(30,36,36)"; const xx = X0 - 0.12;
    for (let i = 0; i <= NZ; i++) { const z = mez(v[0], v[1], i / NZ); c.lineWidth = (F * BAR * 2.6) / z * 0.55; c.beginPath(); c.moveTo(...P(xx, VY0, z)); c.lineTo(...P(xx, altoV(z, v), z)); c.stroke(); }
    for (let j = 0; j <= NY; j++) { const y = VY0 + (j * (VY1 - VY0)) / (NY - 1); c.lineWidth = 3.4; c.beginPath(); c.moveTo(...P(xx, y, v[0])); c.lineTo(...P(xx, y, v[1])); c.stroke(); }
    c.restore();
    poli(c, arco(X0)); c.strokeStyle = "rgb(38,46,45)"; c.lineWidth = 5; c.stroke();
  }
  return l;
}

export const _dev = { cascaron, luzEn, calle, LAMP, HORAS, P };

// La lámina con su luz: para cada punto de la pantalla, qué plano es, su luz y su color. Los planos: 0 piso, 1 techo, 2 izquierda, 3 derecha, 4 fondo.
function planoDe(px, py) {
  const rx = (px - CX) / F, ry = -(py - HOR) / F; let t = ZF, q = 4;
  if (ry < 0 && -OJO / ry < t) { t = -OJO / ry; q = 0; } else if (ry > 0 && (YT - OJO) / ry < t) { t = (YT - OJO) / ry; q = 1; }
  if (rx < 0 && X0 / rx < t) { t = X0 / rx; q = 2; } else if (rx > 0 && X1 / rx < t) { t = X1 / rx; q = 3; }
  return [q, rx * t, OJO + ry * t, t];
}
const NOR = [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, -1]];
const RUIDO = (() => { const r = azar(9); return Float32Array.from({ length: 65536 }, () => r() - 0.5); })();

export function pintaCascaron(alb, e) {
  const D = 4, qw = W / D + 1, qh = H / D + 1, M = new Float32Array(qw * qh * 3), t0 = performance.now();
  for (let j = 0; j < qh; j++) for (let i = 0; i < qw; i++) {
    const [q, x, y, z] = planoDe(i * D - MX, j * D - MY), n = NOR[q]; luzEn(x, y, z, n[0], n[1], n[2], e);
    // las esquinas del cuarto, más oscuras (la luz llega menos)
    const ax = 1 - 0.5 * Math.exp(-Math.min(x - X0, X1 - x) / 0.3), ay = 1 - 0.55 * Math.exp(-y / 0.28), at = 1 - 0.4 * Math.exp(-(YT - y) / 0.3), az = 1 - 0.5 * Math.exp(-(ZF - z) / 0.35);
    const ao = q === 0 ? ax * az : q === 1 ? ax * az : q === 4 ? ax * ay * at : ay * at * az, o = (j * qw + i) * 3;
    M[o] = LR * ao; M[o + 1] = LG * ao; M[o + 2] = LB * ao;
  }
  const t1 = performance.now();
  const l = k.lienzo(W, H), c = l.getContext("2d"), src = alb.data, img = c.createImageData(W, H), out = img.data;
  for (let y = 0; y < H; y++) {
    const fy = y / D, j = fy | 0, v = fy - j; let a = (j * qw) * 3, b = a + qw * 3;
    for (let x = 0; x < W; x++) {
      const o = (y * W + x) * 4, al = src[o + 3]; if (!al) continue;
      const fx = x / D, i = fx | 0, u = fx - i, p = a + i * 3, q = b + i * 3, w0 = (1 - u) * (1 - v), w1 = u * (1 - v), w2 = (1 - u) * v, w3 = u * v, nn = RUIDO[(x * 7 + y * 919 + ((x * y) >> 3)) & 65535];
      out[o] = pel(LIN[src[o]] * (M[p] * w0 + M[p + 3] * w1 + M[q] * w2 + M[q + 3] * w3)) + nn + 0.5;
      out[o + 1] = pel(LIN[src[o + 1]] * (M[p + 1] * w0 + M[p + 4] * w1 + M[q + 1] * w2 + M[q + 4] * w3)) + nn + 0.5;
      out[o + 2] = pel(LIN[src[o + 2]] * (M[p + 2] * w0 + M[p + 5] * w1 + M[q + 2] * w2 + M[q + 5] * w3)) + nn + 0.5;
      out[o + 3] = al;
    }
  }
  c.putImageData(img, 0, 0); 
  return k.fijar(l);
}

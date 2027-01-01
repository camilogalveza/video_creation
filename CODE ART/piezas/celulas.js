// Por dentro del cuerpo: la grasa, la sangre y el aliento. La grasa es SIEMPRE oro (gelatina → globos → gotas → burbujas →
// aliento), el agua azul y el oxígeno celeste. Todo es función de sus datos y de t. Las medidas, en píxeles de un cuadro de
// 1080 × 1920. import { gelatina, tejidoGraso, vaso, transforma, aliento } from "#piezas/celulas.js";
//
// La gelatina. (x, y): el centro de su base.
//   gelatina(g, { x: 540, y: 1400, w: 900, h: 860, t, tiembla: 0.5, u: 0 })      u: 0 entera · 0.72 encogida · 1 sorbida por un punto
//     → { punto (por donde se va), cima, ancho, alto }
//   corona(g, { x, y, u })                         el *plop*: en `punto`, u de 0 a 1 en medio segundo
//   gelatina(g, { cubo: true, x, y, w: 240, t })   un cubo → { cima, ancho, alto }
//   pilaCubos(g, { x: 540, y: 1400, w: 236, quedan: 10, t }) → [{ x, y, w, va }]   diez en pirámide; con quedan: 7.5 van dos y medio
//   nube(g, { x, y, r: 130, u, va: [300, -200], t })   una nubecita que se abre y se deshace (cada cubo que se va, hecho nube)
// Los globos de grasa. (x, y): su centro.
//   tejidoGraso(g, { t, hunde: 0, rebota: [540, 1010], desinfla: 0 })   un mar de globos, a pantalla completa
//     hunde: 0…1, el que queda debajo de `rebota` se hunde · desinfla: 0…1, se vacían en ola y el oro corre a la vena
//     lleno: 1…0.25, o una función por globo · velo: lo que oscurece arriba, para los subtítulos → { globos, rebote, enVena(u) }
//   celulaGrasa(g, { x, y, r: 400, lleno: 1, hunde: 0, t })   uno suelto → { radio, contorno, arriba, abajo }
//   hiloOro(g, [x1, y1], [x2, y2], { u, ancho: 9, t })        un hilo de oro que corre, con sus gotas
// La corriente de la sangre, a pantalla completa (la cámara va montada en ella).
//   vaso(g, { t, vel: 3.2, lleva: [{ tipo: "grasa", cuantos: 15 }], foco: [560, 900] })   tipo: "grasa", "burbuja" u "oxigeno"
//     si la velocidad cambia: const viaje = recorrido((s) => 3 + 5 * …, t0, t1); vaso(g, { t, viaje: viaje(t) })
//     → { boca, en(x, y, z) } (en: dónde cae en pantalla algo que va en la corriente; x, y de −1 a 1, z de 1 a 9)
//   globulo(g, x, y, r, inclinación, ángulo, al)
// De grasa a gas. (x, y): el centro de la gota.
//   transforma(g, { u, t, x: 540, y: 900, r: 240 })   u: 0…0.46 llega el oxígeno y gira · fogonazo · 0.5 cae la gotita de agua ·
//     0.54…1 el géiser. Cada parte se puede llevar aparte, de 0 a 1: junta, destello, agua, gas → { agua: [x, y] }
//   gotaGrasa(g, { x, y, r, punta: 0, t })  oxigeno(g, { x, y, r, ang })  gotaAgua(g, { x, y, r, punta, t })  fogonazo(g, { x, y, e })
//   geiser(g, { x, y, u, t })               sale de (x, y); con u: 1 no para
//   burbujas(g, { x, y, r: 200, n: 26, t })                                    un montoncito
//   burbujas(g, { camino: [[x, y], …], desde: 0.2, hasta: 0.6, n: 30, ancho: 60, t })   una fila que va por un camino
// El aliento. (x, y): los labios; dir: hacia dónde sopla, en radianes (0 a la derecha, Math.PI a la izquierda, −0.5 hacia arriba).
//   aliento(g, { x, y, dir, u, fuerza: 0.5, t })   u: 0 nada · 0.45 llegó lejos · 0.6 deja de salir · 1 se deshizo (0.5 quieta: no para)
//     fuerza: 0.1 un resoplido · 0.5 una bocanada · 1 un río que cruza la pantalla · oro: 0 vaho blanco … 1 oro · claro: 1 de día
//     largo, ancho, sube (cuánto se levanta) → { punta, en(a, lado) } (en: un sitio del chorro, a de 0 a 1)
//   llenaDeOro(g, { x, y, u, t })                  la nube que se viene encima y deja la pantalla del oro de la gelatina
import { Path2D } from "@napi-rs/canvas";
import * as k from "#kit";
import { PAL, rgb, tubo, suaviza, sombraSuelo } from "./pintura.js";

const { azar, mez, suave, tramo } = k, TAU = 6.283185, { sin, cos, sqrt, exp, abs, min, max, hypot, floor, PI } = Math;
const lim = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const hexN = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
// atan2 rápida (error de milésimas): se llama cientos de miles de veces por fotograma
const at2 = (y, x) => { const a = abs(x), b = abs(y), m = a > b ? b / a : a / (b || 1e-9), s = m * m; let r = ((-0.0464964749 * s + 0.15931422) * s - 0.327622764) * s * m + m; if (b > a) r = 1.57079637 - r; if (x < 0) r = 3.14159274 - r; return y < 0 ? -r : r; };

// ---------------------------------------------------------------- pintar píxel a píxel
// Una rampa de luz: de la sombra a la luz, pasando por los colores de un buen pintor. Devuelve tres tablas de 1025.
const rampa = (cs) => { const R = new Float32Array(1025), G = new Float32Array(1025), B = new Float32Array(1025); for (let i = 0; i <= 1024; i++) { const u = i / 1024; let j = 0; while (j < cs.length - 2 && u > cs[j + 1][0]) j++; const a = hexN(cs[j][1]), b = hexN(cs[j + 1][1]), v = lim((u - cs[j][0]) / (cs[j + 1][0] - cs[j][0])); R[i] = mez(a[0], b[0], v); G[i] = mez(a[1], b[1], v); B[i] = mez(a[2], b[2], v); } return { R, G, B }; };
const ORO = rampa([[0, "#2b0e02"], [0.16, "#6b2c03"], [0.34, "#b86206"], [0.52, "#f29a10"], [0.66, "#ffbe2b"], [0.8, "#ffdb6a"], [0.92, "#fff0b0"], [1, "#fffdf0"]]);
// Lienzos pequeños que se reutilizan: se rellenan con números y se dibujan ampliados (lo de dentro es suave; los filos van
// aparte). El lienzo grande no copia lo que se le dibuja hasta acabar el fotograma: por eso van en rueda y no se repiten.
const RUEDA = {};
function bufer(w, h) { const W = Math.ceil(w / 96) * 96, H = Math.ceil(h / 96) * 96, r = (RUEDA[`${W}x${H}`] ??= { n: 0, l: [] }), i = r.n++ % 20, b = (r.l[i] ??= (() => { const l = k.fijar(k.lienzo(W, H)), c = l.getContext("2d"), im = c.createImageData(W, H); return { l, c, im, px: new Uint32Array(im.data.buffer), w: W, h: H }; })()); b.px.fill(0); return b; }
const vuelca = (g, b, w, h, x, y, paso) => { b.c.putImageData(b.im, 0, 0); g.drawImage(b.l, 0, 0, w, h, x, y, w * paso, h * paso); };
// Lima los dientes de los cortes casi verticales: donde el verde salta de un píxel al de al lado, promedia hacia arriba y hacia abajo.
function liman(px, W, w, h, salto = 9) {
  const c = px.slice(), v = (i) => (c[i] >> 8) & 255, D = new Uint8Array(c.length); for (let y = 0; y < h; y++) for (let x = 1, o = y * W + 1; x < w; x++, o++) { if (!c[o] || !c[o - 1]) continue; const d = v(o) - v(o - 1); if (d > salto || d < -salto) { D[o - 1] = D[o] = 1; if (x > 1) D[o - 2] = 1; if (x < w - 1) D[o + 1] = 1; } }
  for (let y = 3; y < h - 3; y++) for (let x = 0, o = y * W; x < w; x++, o++) if (D[o]) { let r = 0, g = 0, b = 0, n = 0; for (let q = -3; q <= 3; q++) { const k = c[o + q * W]; if (!k) continue; const p = 4 - abs(q); r += (k & 255) * p; g += ((k >> 8) & 255) * p; b += ((k >> 16) & 255) * p; n += p; } px[o] = (0xff000000 | (Math.round(b / n) << 16) | (Math.round(g / n) << 8) | Math.round(r / n)) >>> 0; }
}
const escala = (g) => { const m = g.getTransform(); return hypot(m.a, m.b) || 1; };

// Ruido que casa por los bordes (n × n, de 0 a 1): la base de las arrugas y del aliento.
function nubes(n, base, octavas, semilla) {
  const o = new Float32Array(n * n); let amp = 1, tot = 0;
  for (let q = 0, f = base; q < octavas; q++, f *= 2, amp *= 0.52) {
    const r = azar(semilla + q * 101), A = new Float32Array(f * f * 2); for (let i = 0; i < f * f; i++) { const a = r() * TAU; A[i * 2] = cos(a); A[i * 2 + 1] = sin(a); } tot += amp;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const u = (x / n) * f, v = (y / n) * f, xi = u | 0, yi = v | 0, a = u - xi, b = v - yi, x1 = (xi + 1) % f, y1 = (yi + 1) % f, sa = a * a * a * (a * (a * 6 - 15) + 10), sb = b * b * b * (b * (b * 6 - 15) + 10), d = (X, Y, p, w) => { const e = (Y * f + X) * 2; return A[e] * p + A[e + 1] * w; };
      o[y * n + x] += amp * mez(mez(d(xi, yi, a, b), d(x1, yi, a - 1, b), sa), mez(d(xi, y1, a, b - 1), d(x1, y1, a - 1, b - 1), sa), sb);
    }
  }
  for (let i = 0; i < n * n; i++) o[i] = lim(0.5 + (o[i] / tot) * 1.35); return o;
}

// ---------------------------------------------------------------- burbujas
const BURB = {};
function fotoBurbuja(tono) {
  return (BURB[tono] ??= (() => {
    const T = 192, l = k.lienzo(T), g = l.getContext("2d"), im = g.createImageData(T, T), D = im.data, dentro = tono === "dentro", [L, M, S] = (dentro ? ["#FFFCE8", "#FFD452", "#8A3F03"] : PAL[tono]).map(hexN), r0 = T / 2 - 3;
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      const X = (x + 0.5 - T / 2) / r0, Y = (y + 0.5 - T / 2) / r0, r = sqrt(X * X + Y * Y); if (r > 1.03) continue;
      const z = sqrt(max(0, 1 - r * r)), lz = (X + Y) * 0.707, fr = Math.pow(1 - z, 2.6), al0 = lim((1 - r) * r0 + 0.5);
      const luna = exp(-Math.pow((r - 0.8) / 0.11, 2)) * lim(lz * 1.5 - 0.25), brillo = exp(-(Math.pow((X + 0.42) * 0.8 + (Y + 0.48) * 0.6, 2) / 0.014 + Math.pow((Y + 0.48) * 0.8 - (X + 0.42) * 0.6, 2) / 0.05)), chispa = exp(-(Math.pow(X - 0.46, 2) + Math.pow(Y - 0.5, 2)) / 0.004) * 0.8, somb = lim(-lz * 0.8 + 0.1) * (1 - fr);
      const v = dentro ? lim(0.42 + 0.95 * luna + 0.5 * lz - 0.45 * fr * lim(-lz * 1.6)) : lim(0.5 + 0.4 * fr + 0.7 * luna + 0.24 * lz), al = dentro ? lim(0.2 + 0.75 * fr + 0.8 * luna + 0.3 * somb) : lim((tono === "grasa" ? 0.36 : 0.16) + 0.16 * lz + 0.7 * fr + 0.55 * luna + 0.1 * somb), w = lim(brillo + chispa), o = (y * T + x) * 4;
      for (let c = 0; c < 3; c++) { const q = v < 0.5 ? mez(S[c], M[c], v * 2) : mez(M[c], L[c], v * 2 - 1); D[o + c] = mez(q, 255, w * 0.95); }
      D[o + 3] = 255 * al0 * max(al, w);
    }
    g.putImageData(im, 0, 0); return k.fijar(l);
  })());
}
export function burbuja(g, x, y, r, { al = 1, tono = "grasa" } = {}) { if (r < 0.4 || al <= 0.003) return; g.save(); g.globalAlpha *= al; g.drawImage(fotoBurbuja(tono), x - r * 1.03, y - r * 1.03, r * 2.06, r * 2.06); g.restore(); }

// ---------------------------------------------------------------- la gelatina
// el perfil de un molde de dos pisos, blando: [altura, radio]
const PERFIL = (() => { const q = k.curva([[0, 0.97], [0.05, 1], [0.12, 0.995], [0.3, 0.945], [0.42, 0.895], [0.5, 0.825], [0.56, 0.745], [0.62, 0.705], [0.72, 0.68], [0.82, 0.632], [0.89, 0.55], [0.94, 0.44], [0.975, 0.3], [1, 0.3]]); const t = new Float32Array(1026); for (let i = 0; i <= 1025; i++) { const v = min(1, i / 1024); t[i] = v < 0.93 ? q(v) : q(0.93) * sqrt(max(0, 1 - ((v - 0.93) / 0.07) ** 2)) * mez(1, 1, v); } const o = Float32Array.from(t); for (let n = 0; n < 14; n++) for (let i = 40; i < 1023; i++) o[i] = (o[i - 1] + 2 * o[i] + o[i + 1]) / 4; return o; })();
const mezPx = (a, b, u) => { const w = (lim(u) * 256) | 0, v = 256 - w; return (0xff000000 | (((((a >> 16) & 255) * v + ((b >> 16) & 255) * w) >> 8) << 16) | (((((a >> 8) & 255) * v + ((b >> 8) & 255) * w) >> 8) << 8) | (((a & 255) * v + (b & 255) * w) >> 8)) >>> 0; };
const gajosDe = new Map(), GA = 24, GX2 = 1600;
function hacerGajos(n, semilla) { const c = `${n}-${semilla}`; if (gajosDe.has(c)) return gajosDe.get(c); const r = azar(semilla * 31 + 7), f = [r() * TAU, r() * TAU, r() * TAU], N = 2048, L = new Float32Array(N + 1), D = new Float32Array(N + 1); for (let i = 0; i <= N; i++) { const p = (i / N) * TAU, q = (n * (p + 0.07 * sin(2 * p + f[0]) + 0.05 * sin(3 * p + f[1]))) / 2 + f[2]; L[i] = n ? sqrt(cos(q) * cos(q) + 0.05) - 1.0247 : 0; } for (let i = 0; i <= N; i++) D[i] = ((L[(i + 1) % N] - L[(i + N - 1) % N]) * N) / TAU / 2; 
  // qué ángulo se ve en cada sitio del ancho, según lo hondos que sean los gajos: así los pliegues se tapan bien y sin ruido
  const V = Array.from({ length: GA + 1 }, (_, m) => { const am = (0.125 * m) / GA, F = new Float32Array(GX2 + 2).fill(9), Z = new Float32Array(GX2 + 2).fill(-9); let px, pz, pf; for (let i = 0; i <= 8000; i++) { const f = -1.75 + (3.5 * i) / 8000, cf = cos(f), R = 1 + am * lim(cf * 3.333) * L[(((f + TAU) % TAU) * N / TAU) | 0], x = (R * sin(f) + 1.08) * (GX2 / 2.16), z = R * cf; if (i) for (let k = Math.ceil(min(px, x)), k1 = floor(max(px, x)); k <= k1; k++) { const u = abs(x - px) < 1e-6 ? 0 : (k - px) / (x - px), zz = pz + (z - pz) * u; if (k >= 0 && k <= GX2 && zz > Z[k]) { Z[k] = zz; F[k] = pf + (f - pf) * u; } } px = x; pz = z; pf = f; } return { F, Z }; });
  const o = { L, D, N, V }; gajosDe.set(c, o); return o; }

// El cubo: una foto hecha una vez, con la luz entrando, doblándose y saliendo por la cara de atrás que le toque.
const CUBOS = [];
function fotoCubo(n) {
  return (CUBOS[n] ??= (() => {
    const T = 420, l = k.lienzo(T), g = l.getContext("2d"), im = g.createImageData(T, T), D = im.data, ya = 0.42, pi = 0.27, cy = cos(ya), sy = sin(ya), cp = cos(pi), sp = sin(pi), rr = 0.17, U = T / 3.1;
    // de la pantalla al cubo (X derecha, Y arriba, Z hacia quien mira) y la distancia a su superficie
    const gira = (x, y, z) => { const y2 = y * cp + z * sp, z2 = -y * sp + z * cp; return [x * cy - z2 * sy, y2, x * sy + z2 * cy]; }, vuelve = (a) => { const x = a[0] * cy + a[2] * sy, z2 = -a[0] * sy + a[2] * cy; return [x, a[1] * cp - z2 * sp, a[1] * sp + z2 * cp]; };
    const dist = (a) => { const q = [abs(a[0]) - 1 + rr, abs(a[1]) - 1 + rr, abs(a[2]) - 1 + rr]; return hypot(max(q[0], 0), max(q[1], 0), max(q[2], 0)) + min(0, max(q[0], q[1], q[2])) - rr; }, e = 0.012;
    const normal = (a) => { const n = [dist([a[0] + e, a[1], a[2]]) - dist([a[0] - e, a[1], a[2]]), dist([a[0], a[1] + e, a[2]]) - dist([a[0], a[1] - e, a[2]]), dist([a[0], a[1], a[2] + e]) - dist([a[0], a[1], a[2] - e])], m = hypot(...n) || 1; return n.map((v) => v / m); };
    const dir = gira(0, 0, -1), va = (a, d, s) => [a[0] + d[0] * s, a[1] + d[1] * s, a[2] + d[2] * s];
    for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) {
      let p = gira((i + 0.5 - T / 2) / U, (T / 2 - j - 0.5) / U, 2.4), m = 9, s = 0; for (let c = 0; c < 48 && s < 5; c++) { const d = dist(p); if (d < m) m = d; if (d < 0.002) break; p = va(p, dir, max(d, 0.003)); s += max(d, 0.003); }
      const alf = m < 0.0025 ? 1 : lim(1 - m * U); if (alf <= 0) continue;
      const nn = normal(p), N = vuelve(nn), dn = dir[0] * nn[0] + dir[1] * nn[1] + dir[2] * nn[2], kn = 0.74 * -dn - sqrt(1 - 0.5476 * (1 - dn * dn)), T2 = [0, 1, 2].map((c) => 0.74 * dir[c] + kn * nn[c]);
      let q2 = va(p, T2, 0.03), ch = 0; for (let c = 0; c < 40; c++) { const d = -dist(q2); if (d < 0.004) break; q2 = va(q2, T2, d); ch += d; }
      const n2 = normal(q2), c1 = (q2[0] - 0.1) ** 2 + (q2[1] + 0.15) ** 2 + (q2[2] + 0.1) ** 2, arista = [0, 1, 2].filter((c) => abs(q2[c]) > 1 - rr * 1.15).length > 1 ? 1 : 0, fr = 1 - max(0.02, N[2]);
      let v = 0.36 + 0.12 * max(0, -n2[1]) + 0.2 * max(0, n2[0]) - 0.04 * max(0, -n2[0]) + 0.34 * exp(-c1 * 0.9) - 0.1 * arista - 0.05 * ch + 0.18 * N[1] * (nn[1] > 0.7 ? 1 : 0) + 0.3 * fr * fr * fr; if (q2[1] < -0.8 && nn[1] < 0.5) v += 0.08;
      const rx = 2 * N[2] * N[0], ry = 2 * N[2] * N[1], filo = 1 - max(abs(nn[0]), abs(nn[1]), abs(nn[2])), w = lim(0.95 * lim((0.2 - abs(rx + 0.3)) * 7) * lim((0.24 - abs(ry - 0.62)) * 7) + 0.75 * lim(filo * 5 - 0.35) * lim(N[1] * 0.9 - N[0] * 0.75 + 0.1) + 0.12 * (nn[1] > 0.9 ? 1 : 0)), rim = fr ** 3 * max(0, N[0]) * 1.2, qi = (lim(v) * 1024) | 0, o = (j * T + i) * 4;
      D[o] = min(255, mez(ORO.R[qi], 255, w) + rim * 180); D[o + 1] = min(255, mez(ORO.G[qi], 252, w) + rim * 240); D[o + 2] = min(255, mez(ORO.B[qi], 232, w) + rim * 110); D[o + 3] = alf * 255;
    }
    g.putImageData(im, 0, 0); const r = azar(n * 13 + 3); for (let i = 0; i < 9; i++) { const a = gira(0, 0, 0), q = vuelve([(r() - 0.5) * 1.3, (r() - 0.5) * 1.3, 0.3]); burbuja(g, T / 2 + q[0] * U, T / 2 - q[1] * U, 4 + 15 * r() ** 2.5, { al: 0.6 + 0.4 * r(), tono: "dentro" }); }
    return Object.assign(k.fijar(l), { U, cp, sp, ancho: cy + sy });
  })());
}
function cubo(g, { x, y, w, t, tiembla, u, luz, al, semilla }) {
  const f = fotoCubo(semilla % 3), e = (w / (2 * f.ancho)) * (1 - suave(u)), fa = semilla * 1.9, sq = 1 + tiembla * 0.04 * sin(t * 11 + fa), al2 = 2 * e * f.cp, T = (f.width / f.U) * e; if (e < 0.5) return { cima: [x, y], ancho: 0, alto: 0 };
  const suelo = f.sp * e * 1.05;                                                            // lo que baja la cara de abajo por delante de su centro
  g.save(); g.globalAlpha *= al; g.save(); g.globalCompositeOperation = "lighter"; g.translate(x + w * 0.1, y + suelo * 0.5); g.scale(1, 0.24); const q = g.createRadialGradient(0, 0, 0, 0, 0, w * 0.85); q.addColorStop(0, `rgba(255,180,50,${0.5 * luz})`); q.addColorStop(1, "rgba(255,150,20,0)"); g.fillStyle = q; g.beginPath(); g.arc(0, 0, w * 0.85, 0, 6.28); g.fill(); g.restore();
  g.translate(x, y); g.transform(1 / sqrt(sq), 0, -tiembla * (0.09 * sin(t * 8.4 + fa) + 0.03 * sin(t * 14.2 + fa * 2)), sq, 0, 0); g.drawImage(f, -T / 2, -al2 / 2 - T / 2, T, T); g.restore();
  return { cima: [x, y - al2], ancho: w, alto: al2 };
}
// Diez cubos apilados (4, 3, 2 y 1): `quedan` (de 10 a 0, con decimales) dice cuántos hay todavía. Se van de arriba abajo.
// Devuelve el sitio de cada uno: [{ x, y, w, va }] (va: 0 entero, 1 ya se fue), para hacer salir la nube de ahí.
const PILA = [[0, 0], [0, 1], [0, 2], [0, 3], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [3, 0]];
export function pilaCubos(g, { x = 540, y = 1400, w = 236, quedan = 10, t = 0, tiembla = 0.35, luz = 1, al = 1 } = {}) {
  const alto = fotoCubo(0).cp * (w / fotoCubo(0).ancho);
  return PILA.map(([f, i], n) => { const va = lim(n + 1 - quedan), c = { x: x + (i - (3 - f) / 2) * w * 1.01, y: y - f * alto * 0.985, w, va }; if (va < 1) cubo(g, { ...c, y: c.y - va * w * 0.35, w: w * (1 + 0.1 * sin(va * PI)), t: t + n * 0.37, tiembla: tiembla + va * 1.5, u: va, luz: f ? 0 : luz, al: al * (1 - va * va), semilla: n * 2 + f }); return c; });
}

export function gelatina(g, op = {}) { const { x = 540, y = 1400, w = op.cubo ? 240 : 900, t = 0, tiembla = 0.5, u = 0, luz = 1, al = 1, semilla = 1 } = op; return op.cubo ? cubo(g, { x, y, w, t, tiembla, u, luz, al, semilla }) : montana(g, op); }
function montana(g, { x = 540, y = 1400, w = 900, h = 860, t = 0, tiembla = 0.5, u = 0, luz = 1, gajos = 11, vista = 0.13, al = 1, semilla = 1, burbujas = 46 } = {}) {
  const e1 = 1 - 0.66 * suave(tramo(u, 0, 0.72)), v1 = tramo(u, 0.72, 1), eW = e1 * Math.pow(1 - v1, 1.5), eH = e1 * Math.pow(1 - v1, 0.8) * (1 + 0.7 * sin(PI * v1)), punto = [x, y - h * e1 * 0.4]; if (eW < 0.004) return { punto, cima: punto, ancho: 0, alto: 0 };
  const resp = 1 + tiembla * 0.035 * sin(t * 10.1 + 0.6), W = (w / 2) * eW / sqrt(resp), H = h * eH * resp, yb = y - h * e1 * 0.4 * v1, Hh = H / W, E = escala(g);
  const d1 = tiembla * (0.05 * sin(t * 8.2 + 0.5) + 0.018 * sin(t * 13.1)), d2 = tiembla * 0.03 * sin(t * 12.3 + 1.2), on = tiembla * 0.011, G = hacerGajos(gajos, semilla), GN = G.N, esN = GN / TAU;
  const corre = (v) => d1 * v * sqrt(v) + d2 * sin(v * 4.2);                                   // cuánto se va a un lado a cada altura
  const aG = (v) => 0.125 * (1 - v * v * v * v) * (0.3 + 0.7 * lim(v * 9));
  // el contorno, exacto: un lado, el otro y el borde de la base
  const P = new Path2D(), px = (X, v) => x + (X + corre(v)) * W, LADO = 46;
  for (let i = 0; i <= 2 * LADO; i++) { const X = sin((i / LADO - 1) * PI / 2) * 0.9995; let my = -9, mv = 0; for (let n = 12; n <= 128; n++) { const v = n / 128, r = PERFIL[n * 8]; if (r >= abs(X)) { const q = v * Hh + vista * sqrt(r * r - X * X); if (q > my) { my = q; mv = v; } } } if (my > -9) P.lineTo(px(X, mv), yb - my * W); }
  for (let i = 1; i <= 5; i++) { const v = 0.05 * (1 - i / 5); P.lineTo(px(PERFIL[(v * 1024) | 0], v), yb - v * H); }
  for (let i = 1; i < 90; i++) { const f = PI / 2 - (i / 90) * PI, r = PERFIL[0] * (1 + aG(0) * G.L[(((f + TAU) % TAU) * esN) | 0] * lim(cos(f) * 3.3)); P.lineTo(px(r * sin(f), 0), yb + r * cos(f) * vista * W); }
  for (let i = 0; i <= 5; i++) { const v = 0.05 * (i / 5); P.lineTo(px(-PERFIL[(v * 1024) | 0], v), yb - v * H); }
  P.closePath();
  g.save(); g.globalAlpha *= al;
  // la luz dorada que se derrama donde apoya
  g.save(); g.globalCompositeOperation = "lighter"; g.translate(x, yb + vista * W * 0.6); g.scale(1, 0.2); const q0 = g.createRadialGradient(W * 0.12, 0, 0, 0, 0, W * 1.55); q0.addColorStop(0, `rgba(255,190,60,${0.55 * luz * (1 - v1)})`); q0.addColorStop(0.5, `rgba(255,150,20,${0.22 * luz * (1 - v1)})`); q0.addColorStop(1, "rgba(255,140,10,0)"); g.fillStyle = q0; g.beginPath(); g.arc(0, 0, W * 1.55, 0, 6.28); g.fill(); g.restore();
  // lo de dentro, píxel a píxel
  const mg = 0.12, x0 = x - W * (1.02 + mg), y0 = yb - H - 4, an = W * 2 * (1.02 + mg), al2 = H + vista * W * 1.05 + 8, paso = max(2.5 / E, an / 620, al2 / 700), bw = Math.ceil(an / paso), bh = Math.ceil(al2 / paso), B = bufer(bw, bh), px32 = B.px, BW = B.w, { R: oR, G: oG, B: oB } = ORO;
  const tw = t * 15, chica = 0.13 * (1 - eW);
  for (let j = 0; j < bh; j++) {
    const Ys = (yb - (y0 + (j + 0.5) * paso)) / W, v0 = lim(Ys / Hh), dx0 = corre(v0); const alta = Ys > 0.9 * Hh; let Z = 0.5, o = j * BW, fa = 9, xa = 0;
    for (let i = 0; i < bw; i++, o++) {
      const X = (x0 + (i + 0.5) * paso - x) / W - dx0; let v = 0, f = 0, gi = 0, gl = 0, gd = 0, R = 1, a = 0, fuera = 0, xb = 0, TT = null;
      if (alta) { // la tapa: se mira desde un poco arriba, y hay que buscar el primer punto que toca la mirada
        let lo = -1, hi = 1; for (let q = 0.8; q > -0.8; q -= 0.09) { v = (Ys + vista * q) / Hh; if (v < 1) { R = PERFIL[v < 0 ? 0 : (v * 1024) | 0]; if (X * X + q * q <= R * R) { lo = q; hi = q + 0.09; break; } } }
        if (lo === -1) fuera = 1; else for (let n = 0; n < 5; n++) { const q = (lo + hi) / 2; v = (Ys + vista * q) / Hh; R = v < 1 ? PERFIL[(v * 1024) | 0] : 0; if (X * X + q * q <= R * R) lo = q; else hi = q; }
        Z = lo === -1 ? 0.02 : lo; v = lim((Ys + vista * Z) / Hh); if (v > 0.9995) v = 0.9995; f = at2(X, Z); gi = ((f < 0 ? f + TAU : f) * esN) | 0; a = 0; R = max(0.02, PERFIL[(v * 1024) | 0]);
      } else {
        let p = 1, a0 = 0; for (let n = 0; n < 3; n++) {
          v = (Ys + vista * Z) / Hh; v = v < 0 ? 0 : v > 0.9995 ? 0.9995 : v; p = PERFIL[(v * 1024) | 0]; a0 = 0.125 * (1 - v * v * v * v) * (0.3 + 0.7 * (v * 9 > 1 ? 1 : v * 9)); let xs = (X / p + 1.08) * (GX2 / 2.16); fuera = xs <= 60 || xs >= GX2 - 60 ? 1 : 0; xs = xs < 0 ? 0 : xs > GX2 ? GX2 : xs; xb = xs;
          const T = (TT = G.V[(a0 * (GA / 0.125) + 0.5) | 0]), k0 = xs | 0, u = xs - k0; f = T.F[k0]; Z = T.Z[k0]; if (f > 8) { f = X > 0 ? 1.55 : -1.55; Z = 0.02; fuera = 1; } else { const f1 = T.F[k0 + 1]; if (abs(f1 - f) < 0.14) { f += (f1 - f) * u; Z += (T.Z[k0 + 1] - Z) * u; } } if (Z < 0.02) Z = 0.02; a = a0 * (Z > 0.3 ? 1 : Z * 3.333); Z *= p; }
        const gf = (f < 0 ? f + TAU : f) * esN, u = gf - (gf | 0); gi = gf | 0; gl = G.L[gi] + (G.L[gi + 1] - G.L[gi]) * u; gd = G.D[gi] + (G.D[gi + 1] - G.D[gi]) * u; R = p * (1 + a * gl) + on * sin(9 * v * Hh - tw + 2 * f); }
      if (fuera && X * X > R * R * 1.12) { px32[o] = 0; fa = 9; continue; }
      const vi = (v * 1024) | 0, Ry = ((PERFIL[vi + 1] - PERFIL[max(0, vi - 1)]) * 512 / Hh) * (1 + a * gl) + on * 9 * cos(9 * v * Hh - tw + 2 * f), Rf = (PERFIL[vi] * a * gd + 2 * on * cos(9 * v * Hh - tw + 2 * f)) / R, sf = X / R, cf = Z / R;
      let Nx = sf - Rf * cf, Ny = -Ry, Nz = cf + Rf * sf; const nl = 1 / sqrt(Nx * Nx + Ny * Ny + Nz * Nz); Nx *= nl; Ny *= nl; Nz *= nl; if (Nz < 0.02) Nz = 0.02;
      // la luz entra, se dobla y sale por detrás: lo que se ve dentro es la luz de allá
      const kN = 0.75 * Nz - sqrt(1 - 0.5625 * (1 - Nz * Nz)), ch = 2 * Z, X2 = X + kN * Nx * ch * 1.5, Y2 = v * Hh + kN * Ny * ch * 1.5, fb = at2(X2, -Z), lb = G.L[((fb < 0 ? fb + TAU : fb) * esN) | 0];
      const c1 = (X2 - 0.02) * (X2 - 0.02) + (Y2 - 0.36 * Hh) * (Y2 - 0.36 * Hh) * 0.8, c2 = (X2 - 0.52) * (X2 - 0.52) + (Y2 - 0.2 * Hh) * (Y2 - 0.2 * Hh) * 1.3, c3 = (X2 + 0.55) * (X2 + 0.55) + (Y2 - 0.62 * Hh) * (Y2 - 0.62 * Hh);
      const fr = 1 - Nz, f2 = fr * fr, pie = v < 0.07 ? 0.5 + 7 * v : 1, atras = 1 + (v > 0.8 ? max(0, 0.93 - v) * 7.7 : 1) * 0.6 * lb;
      let q = (0.27 + luz * (0.33 * exp(-c1 * 1.6) + 0.3 * exp(-c1 * 8)) + 0.46 * exp(-c2 * 4.2) - 0.12 * exp(-c3 * 4)) * atras * (1 - 0.1 * ch) + 0.1 * max(0, Ny) + 0.22 * f2 + chica; q *= pie; if (q > 0.78) q = 0.78 + 0.17 * (1 - exp((0.78 - q) * 4));
      // las ventanas: reflejos nítidos, arriba a la izquierda y otro tenue abajo a la derecha
      const rx = 2 * Nz * Nx, ry = 2 * Nz * Ny, w1 = lim((0.13 - abs(rx + 0.5)) * 14) * lim((0.24 - abs(ry - 0.56)) * 9), w2 = lim((0.1 - abs(rx - 0.66)) * 9) * lim((0.3 - abs(ry - 0.12)) * 5) * 0.3, vel = 0.2 * lim(1 - abs(rx + 0.45) * 1.6) * lim(1 - abs(ry - 0.5) * 1.5);
      const sp = w1 * 0.92 + w2 + vel, rim = f2 * f2 * (Nx > 0 ? Nx : 0) * 1.1;
      const qi = q > 1 ? 1024 : q < 0 ? 0 : (q * 1024) | 0, s = sp > 1 ? 1 : sp, r = oR[qi] + s * (255 - oR[qi]) + rim * 190, gg = oG[qi] + s * (252 - oG[qi]) + rim * 245, b = oB[qi] + s * (235 - oB[qi]) + rim * 120;
      px32[o] = (0xff000000 | ((b > 255 ? 255 : b) << 16) | ((gg > 255 ? 255 : gg) << 8) | (r > 255 ? 255 : r)) >>> 0;
      // donde un gajo tapa a otro: el corte cae entre dos píxeles; se reparte el color según dónde caiga, y la línea sale lisa
      if (TT && fa < 8 && abs(f - fa) > 0.14 && xb > xa) { let c = xa | 0; const fin = xb | 0; while (c < fin && abs(TT.F[c + 1] - TT.F[c]) < 0.1) c++; const u = lim((c + 0.5 - xa) / (xb - xa)); if (u < 0.5) px32[o - 1] = mezPx(px32[o - 1], px32[o], 0.5 - u); else px32[o] = mezPx(px32[o], px32[o - 1], u - 0.5); } fa = TT ? f : 9; xa = xb;
    }
  }
  liman(px32, BW, bw, bh);
  g.save(); g.clip(P); vuelca(g, B, bw, bh, x0, y0, paso);
  // las burbujas atrapadas
  const rb = azar(semilla * 17 + 5); for (let i = 0; i < burbujas; i++) { const v = 0.06 + 0.84 * rb(), r = PERFIL[(v * 1024) | 0] * 0.86 * (rb() * 2 - 1), s = (0.01 + 0.055 * rb() ** 3) * W, f = rb() * TAU; burbuja(g, px(r + tiembla * 0.006 * sin(t * 9 + f), v), yb - v * H + tiembla * 3 * sin(t * 11 + f), s, { al: 0.55 + 0.45 * rb(), tono: "dentro" }); }
  g.restore();
  // el filo
  g.globalCompositeOperation = "screen"; g.lineWidth = max(1.5, W * 0.006); g.strokeStyle = "rgba(255,226,140,0.5)"; g.stroke(P); g.restore();
  return { punto, cima: [px(0, 1), yb - H], ancho: W * 2, alto: H };
}

// ---------------------------------------------------------------- los globos de grasa
const ND = 96;
let ARR; // las arrugas de la piel: pendientes [x, y] de unos pliegues suaves
const arrugas = () => (ARR ??= (() => { const n = 512, a = nubes(n, 3, 1, 61), b = nubes(n, 2, 1, 88), h = new Float32Array(n * n), o = new Float32Array(n * n * 2); for (let i = 0; i < n * n; i++) { const q = 1 - abs(2 * a[i] - 1) * 1.5; h[i] = (q > 0 ? q * q : 0) * 0.9 + b[i] * 0.6; } for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x; o[i * 2] = (h[y * n + ((x + 4) % n)] - h[y * n + ((x + n - 4) % n)]) * 9; o[i * 2 + 1] = (h[((y + 4) % n) * n + x] - h[((y + n - 4) % n) * n + x]) * 9; } return o; })());

// La forma de un globo: el radio en cada dirección, aplastado contra sus vecinos [{ a (hacia dónde), d (a qué distancia) }].
function formaGlobo(c, vecinos = []) {
  const R = (c.R = new Float32Array(ND * 2 + 2)), Q = (c.pega = new Float32Array(ND * 2 + 2)), vac = 1 - lim(c.lleno), r0 = c.r * (0.29 + 0.71 * Math.pow(lim(c.lleno), 0.75)) * (1 + 0.1 * (c.hunde || 0)), f = c.fase, K = 0.3 * r0, ex = 1 + 0.16 * vac, ey = 1 - 0.24 * vac, me = c.meneo ?? 1; let m = 0;
  for (let i = 0; i < ND; i++) {
    const a = (i / ND) * TAU, sa = sin(a), ca = cos(a); let r = (r0 / sqrt((ca * ca) / (ex * ex) + (sa * sa) / (ey * ey))) * (1 + me * (0.012 * sin(2 * a + c.t * 2.1 + f) + 0.01 * sin(3 * a - c.t * 2.7 + f)) + vac * (0.05 * sa + 0.016 * sin(3 * a + f) + 0.01 * sin(5 * a + 2 * f)) + (c.punta || 0) * 0.55 * Math.pow(max(0, -sa), 11)), q = 0;
    for (const v of vecinos) { const co = cos(a - v.a); if (co < 0.15) continue; const p = v.d / co, h = max(K - abs(r - p), 0) / K; if (p < r + K) q = max(q, lim((r + K - p) / K / 1.3)); r = min(r, p) - h * h * K * 0.25; }
    R[i] = r; Q[i] = q; if (r > m) m = r;
  }
  for (let i = 0; i < ND + 2; i++) { R[ND + i] = R[i % ND]; Q[ND + i] = Q[i % ND]; }
  c.m = m; c.rr = r0; c.camino = new Path2D(); for (let i = 0; i < ND; i++) { const a = (i / ND) * TAU, b = ((i + 1) / ND) * TAU, x = c.x + R[i] * cos(a), y = c.y + R[i] * sin(a), x2 = c.x + R[i + 1] * cos(b), y2 = c.y + R[i + 1] * sin(b); i ? c.camino.quadraticCurveTo(x, y, (x + x2) / 2, (y + y2) / 2) : c.camino.moveTo((x + x2) / 2, (y + y2) / 2); } c.camino.closePath();
  return c;
}
// Lo pinta en el búfer b. suelto: se ve lo de detrás por la parte sin aceite.
function pintaGlobo(b, c, x0, y0, paso, bw, bh, suelto) {
  const W = arrugas(), { R: oR, G: oG, B: oB } = ORO, { R, pega: Q, m, x: cx, y: cy, rr } = c, px = b.px, BW = b.w, i0 = max(0, floor((cx - m - x0) / paso) - 1), i1 = min(bw - 1, Math.ceil((cx + m - x0) / paso) + 1), j0 = max(0, floor((cy - m - y0) / paso) - 1), j1 = min(bh - 1, Math.ceil((cy + m - y0) / paso) + 1);
  const vac = 1 - c.lleno, pl = 0.55 * c.lleno, hu = c.hunde || 0, aw = 0.2 * vac, iR = 1 / rr, luz = c.luz, nivel = c.gota ? -3 : mez(-0.18, -0.66, lim(c.lleno)) + hu * 0.12, inc = c.inc, fo = c.t * 5 + c.fase, am = c.amp, sW = 512 * 0.24, ox = 1400 + c.fase * 81, esN = ND / TAU, osc = c.osc ?? 1, fino = rr / paso / 1.6, bx = 0.77 + 0.03 * sin(c.fase * 5), by = 0.02 + 0.12 * cos(c.fase * 3);
  for (let j = j0; j <= j1; j++) { const dy = y0 + (j + 0.5) * paso - cy, Y = dy * iR; for (let i = i0, o = j * BW + i0; i <= i1; i++, o++) {
    const dx = x0 + (i + 0.5) * paso - cx, d2 = dx * dx + dy * dy; if (d2 > m * m) continue;
    const d = sqrt(d2) + 1e-6, th = (at2(dy, dx) + TAU) * esN, k0 = th | 0, ft = th - k0, Rt = R[k0] * (1 - ft) + R[k0 + 1] * ft; if (d > Rt + paso) continue;
    const rho = min(1, d / Rt), X = dx * iR, ux = dx / d, uy = dy / d, wi = (((Y * sW + ox) & 511) * 512 + ((X * sW + ox) & 511)) * 2, wf = aw * (0.35 + 0.65 * rho);
    const nr = rho * (1 - pl) + rho * rho * rho * pl;
    let Nx = ux * nr + W[wi] * wf, Ny = uy * nr + W[wi + 1] * wf, n2 = Nx * Nx + Ny * Ny; if (n2 > 0.985) { const q = sqrt(0.985 / n2); Nx *= q; Ny *= q; n2 = 0.985; } const Nz = sqrt(1 - n2);
    const kN = 0.72 * Nz - sqrt(1 - 0.5184 * n2), ch = 1.7 * Nz, X2 = X + kN * Nx * ch, Y2 = Y + kN * Ny * ch, fr = 1 - Nz, f2 = fr * fr;
    // el aceite y su superficie, que se mece
    const ys = nivel + inc * X + am * sin(X * 5 + fo), el = 0.17 * sqrt(max(0, 1 - ys * ys - X * X)), de = Y - ys, a1 = X2 - 0.36, e1 = Y2 - 0.42, h1 = X2 + 0.55, v1 = Y2 + 0.15;
    const mA = lim((de - el) * fino + 0.5), mS = lim((de + el) * fino + 0.5), p1 = de - el, aire = 0.43 + 0.3 * max(0, X2 * 0.6 + 0.1) + 0.12 * Y2, sup = 0.7 + 0.16 * X - 0.1 * (p1 + el) / (el + 0.01) * 0.5 + (p1 > -2 * el && p1 < -2 * el + 0.025 ? 0.15 : 0);
    const ace = 0.27 + luz * (0.42 * exp(-(a1 * a1 + e1 * e1) * 2.3) + 0.15 * exp(-(X2 * X2 + Y2 * Y2) * 1.4)) - 0.11 * exp(-(h1 * h1 + v1 * v1) * 2.6) + (p1 < 0.035 ? 0.28 * (1 - p1 / 0.035) : p1 < 0.2 ? -0.08 * (1 - (p1 - 0.035) / 0.165) : 0);
    let q = mez(mez(aire, sup, mS), ace, mA), al = suelto ? mez(0.55, 0.95, mS) : 1;
    // el hoyo del rebote: una sombra suave del mismo oro por el lado de la luz, claridad por el otro, y el brillo que se corre
    let hx = Nx, hy = Ny, hz = Nz; if (hu > 0) { const e = rho * 1.75, h = exp(-e * e), la = ux * 0.55 + uy * 0.8, dn = hu * 1.5 * rho * h; q = max(0.38, q) + hu * (h * (0.62 * rho * la - 0.03) - 0.07 * la * exp(-(((rho - 0.74) / 0.16) ** 2))); hx -= ux * dn; hy -= uy * dn; hz = sqrt(max(0.02, 1 - hx * hx - hy * hy)); }
    q += 0.34 * f2 + 0.1 * f2 * f2; if (suelto) al = min(1, al + f2 * 0.8);
    const pg = Q[k0]; if (rho > 0.74) { const e = (rho - 0.74) * 3.85; q *= 1 - 0.5 * pg * e * e; } q *= osc;
    const rx = 2 * hz * hx, ry = -2 * hz * hy, ra = (ry - rx) * 0.707 - bx, ta = (rx + ry) * 0.707 + by, w1 = lim((0.075 - abs(ra)) * 15) * lim((0.25 - abs(ta)) * 9), w2 = lim((0.06 - abs(ra)) * 17) * lim((0.05 - abs(ta - 0.4)) * 17) * 0.75, ve = 0.17 * lim(1 - abs(ra + 0.1) * 2.2) * lim(1 - abs(ta) * 1.4), w3 = lim((0.12 - abs(rx - 0.6)) * 7) * lim((0.16 - abs(ry + 0.55)) * 6) * 0.3;
    let sp = w1 * 0.9 + w2 + ve + w3; sp = sp > 1 ? osc : sp * osc; const rim = f2 * f2 * max(0, Nx) * 1.5 * (1 - 0.7 * pg) * osc, qi = q > 1 ? 1024 : q < 0 ? 0 : (q * 1024) | 0, r = oR[qi] + sp * (255 - oR[qi]) + rim * 190, gg = oG[qi] + sp * (252 - oG[qi]) + rim * 245, bb = oB[qi] + sp * (236 - oB[qi]) + rim * 120;
    if (suelto) al = min(1, al + sp); const ab = d > Rt - paso ? lim((Rt - d) / paso * 0.5 + 0.5) : 1; if (ab <= 0 || (ab < 0.5 && px[o] >>> 24 > 200)) continue;
    px[o] = ((((suelto ? al : ab) * 255) << 24) | ((bb > 255 ? 255 : bb) << 16) | ((gg > 255 ? 255 : gg) << 8) | (r > 255 ? 255 : r)) >>> 0;
  } }
}
// Lo que va en nítido encima: el núcleo aplastado contra la pared, unas burbujas que suben por el aceite y el filo de la piel.
let NUC; const nucleo = () => (NUC ??= (() => { const l = k.lienzo(128), g = l.getContext("2d"), q = g.createRadialGradient(50, 46, 0, 64, 64, 62); q.addColorStop(0, "rgba(255,210,120,0.85)"); q.addColorStop(0.5, "rgba(216,116,20,0.72)"); q.addColorStop(0.93, "rgba(146,62,4,0.62)"); q.addColorStop(1, "rgba(146,62,4,0)"); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return k.fijar(l); })());
function detalleGlobo(g, c, al = 1, filo = 0.5) {
  const r = c.rr, a = 2.2 + 0.7 * sin(c.fase * 3), re = c.R[((((a + TAU) % TAU) / TAU) * ND) | 0], t = c.t, nr = r * 0.2, ny = nr * mez(0.75, 0.42, lim(c.lleno));
  g.save(); g.globalAlpha *= al; g.save(); g.translate(c.x + cos(a) * (re - ny * 1.35), c.y + sin(a) * (re - ny * 1.35)); g.rotate(a + PI / 2); g.drawImage(nucleo(), -nr, -ny, nr * 2, ny * 2); g.restore();
  const rz = azar((c.fase * 1000) | 0); for (let n = 0; n < 4; n++) { const f = rz(), v = 0.16 + 0.1 * rz(), s = (0.022 + 0.04 * rz() ** 2) * r, bx = (rz() - 0.5) * 1.0, u = (t * v + f) % 1, y0 = sqrt(1 - bx * bx) * 0.75, y1 = mez(-0.18, -0.66, lim(c.lleno)) + c.inc * bx + 0.05; burbuja(g, c.x + (bx + 0.03 * sin(t * 3 + n * 2)) * r, c.y + mez(y0, y1 + 0.04, u) * r, s, { al: min(1, u * 6, (1 - u) * 9) * 0.95, tono: "dentro" }); }
  g.lineWidth = max(1.2, r * 0.008); g.strokeStyle = `rgba(255,236,170,${filo})`; g.stroke(c.camino); g.restore();
}
const vaiven = (t, f, m) => ({ inc: m * (0.13 * sin(t * 2.3 + f) + 0.05 * sin(t * 3.9 + f * 2)), amp: m * 0.02 * (1 + 0.6 * sin(t * 1.7 + f)) });

export function celulaGrasa(g, { x = 540, y = 960, r = 400, lleno = 1, hunde = 0, mece = 1, t = 0, luz = 1, al = 1, semilla = 1 } = {}) {
  const fase = (semilla * 2.399) % TAU, c = formaGlobo({ x, y, r, lleno, hunde, t, luz, fase, ...vaiven(t, fase, mece) }), E = escala(g), an = c.m * 2 + 8, paso = max(2.2 / E, an / 620), n = Math.ceil(an / paso), b = bufer(n, n), x0 = x - an / 2, y0 = y - an / 2;
  pintaGlobo(b, c, x0, y0, paso, n, n, true);
  g.save(); g.globalAlpha *= al; g.save(); g.clip(c.camino); vuelca(g, b, n, n, x0, y0, paso); g.restore(); detalleGlobo(g, c); g.restore();
  return { radio: c.rr, contorno: c.camino, abajo: [x, y + c.R[ND / 4]], arriba: [x, y - c.R[(ND * 3) / 4]] };
}

// Un hilo de oro que corre por una curva de A a B (con su tirón hacia C): u dice hasta dónde ha llegado; por él bajan gotas.
export function hiloOro(g, A, B, { C, u = 1, al = 1, ancho = 9, t = 0, gotas = 4 } = {}) {
  if (al <= 0.01 || u <= 0.01) return; C ??= [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + 60]; const q = (v) => { const a = 1 - v; return [a * a * A[0] + 2 * a * v * C[0] + v * v * B[0], a * a * A[1] + 2 * a * v * C[1] + v * v * B[1]]; }, N = 26, L = [], R = [];
  for (let i = 0; i <= N; i++) { const v = (i / N) * u, a = q(v), b = q(v + 0.01), dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy) || 1, w = ancho * (0.34 + 0.9 * Math.pow(1 - v, 2.5) + 0.16 * sin(v * 22 - t * 13)) * lim((u - v) * 12 + 0.15) * 0.6 * min(1, 0.2 + v * 9); L.push([a[0] - (dy / l) * w, a[1] + (dx / l) * w]); R.push([a[0] + (dy / l) * w, a[1] - (dx / l) * w]); }
  const f = () => { g.beginPath(); for (const p of L) g.lineTo(...p); for (const p of R.reverse()) g.lineTo(...p); g.closePath(); R.reverse(); };
  g.save(); g.globalAlpha *= al; g.lineCap = g.lineJoin = "round"; g.save(); g.globalCompositeOperation = "lighter"; g.strokeStyle = "rgba(255,150,20,0.042)"; for (const w of [4.4, 3.8, 3.2, 2.7, 2.2, 1.8, 1.4, 1, 0.6]) { f(); g.lineWidth = ancho * w; g.stroke(); } g.restore();
  f(); g.fillStyle = "#FFB421"; g.fill(); g.strokeStyle = "#FFF0B4"; g.lineWidth = ancho * 0.24; g.beginPath(); L.forEach((p, i) => g.lineTo(mez(p[0], R[i][0], 0.34), mez(p[1], R[i][1], 0.34))); g.stroke();
  for (let i = 0; i < gotas; i++) { const v = ((t * 0.9 + i / gotas) % 1), p = q(v); if (v < u) gotita(g, p[0], p[1], ancho * (0.95 + 0.25 * sin(i * 5)) * min(1, v * 8), 1); } g.restore();
}

// ---------------------------------------------------------------- bolas con volumen
const BOLAS = {};
// Una bola vista con la luz de la casa. tono: un nombre de PAL. (La de grasa es translúcida, como todo lo dorado.)
function fotoBola(tono) {
  return (BOLAS[tono] ??= (() => {
    const T = 224, l = k.lienzo(T), g = l.getContext("2d"), im = g.createImageData(T, T), D = im.data, oro = tono === "grasa", [L, M, S] = (PAL[tono] ?? PAL.grasa).map(hexN), r0 = T / 2 - 2, rim = tono === "oxigeno" || tono === "agua" ? [235, 250, 255] : [225, 255, 150];
    for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
      const X = (x + 0.5 - T / 2) / r0, Y = (y + 0.5 - T / 2) / r0, r = sqrt(X * X + Y * Y), al = lim((1 - r) * r0 + 0.5); if (al <= 0) continue;
      const z = sqrt(max(0, 1 - r * r)), fr = 1 - z, dl = max(0, -0.5 * X - 0.62 * Y + 0.6 * z), lz = (X * 0.62 + Y * 0.74);
      const v = oro ? 0.3 + 0.42 * exp(-((X - 0.36) ** 2 + (Y - 0.42) ** 2) * 2.2) + 0.14 * dl + 0.36 * fr * fr - 0.1 * exp(-((X + 0.5) ** 2 + (Y + 0.2) ** 2) * 3) : lim(0.1 + 0.8 * Math.pow(dl, 0.85) + 0.3 * lim(lz) * fr);
      const rx = 2 * z * X, ry = 2 * z * Y, w = lim(lim((0.2 - abs(rx + 0.55)) * 8) * lim((0.2 - abs(ry + 0.56)) * 8) * 0.95 + 0.2 * exp(-((rx + 0.5) ** 2 + (ry + 0.5) ** 2) * 3)), ri = fr ** 3 * lim(X * 0.9 + Y * 0.35) * 0.95, o = (y * T + x) * 4, qi = (lim(v) * 1024) | 0;
      for (let c = 0; c < 3; c++) { let q = oro ? [ORO.R, ORO.G, ORO.B][c][qi] : v < 0.5 ? mez(S[c], M[c], v * 2) : mez(M[c], L[c], v * 2 - 1); q = mez(q, rim[c], lim(ri)); D[o + c] = mez(q, 255, w); }
      D[o + 3] = al * 255;
    }
    g.putImageData(im, 0, 0); return k.fijar(l);
  })());
}
export function bola(g, x, y, r, tono = "grasa", al = 1, sx = 1, sy = 1, ang = 0) { if (r < 0.4 || al <= 0.003) return; g.save(); g.globalAlpha *= al; g.translate(x, y); if (ang || sx !== sy) { g.rotate(ang); g.scale(sx, sy); g.rotate(-ang); } const q = r * 224 / 220; g.drawImage(fotoBola(tono), -q, -q, 2 * q, 2 * q); g.restore(); }
const gotita = (g, x, y, r, al = 1) => bola(g, x, y, r, "grasa", al);

// ---------------------------------------------------------------- los glóbulos rojos
// El disco con hoyuelo de verdad (su perfil real), fotografiado una vez en cada inclinación y con la luz en cada sitio. Al
// girar se mezclan las cuatro fotos vecinas: la luz se queda arriba a la izquierda y nada salta.
const GT = 160, GR = GT / 2 - 4, GI = 15, GLZ = 8;
const PG = (() => { const t = new Float32Array(1026); for (let i = 0; i <= 1024; i++) { const r = i / 1024; t[i] = 0.5 * sqrt(1 - r * r) * (0.17 + 2.15 * r * r - 1.12 * r ** 4); } return t; })();
const perfilG = (r) => { if (r >= 1) return 0; const q = r * 1024, i = q | 0; return PG[i] + (PG[i + 1] - PG[i]) * (q - i); }, lejosG = (r, z) => (r >= 1 ? sqrt((r - 1) * (r - 1) + z * z) : abs(z) - perfilG(r));
function geoGlobulo(i) { // normal, borde, grosor y distancia al centro de lo que se ve en cada píxel
  const a = ((i / GI) * PI) / 2, s = sin(a), c = cos(a), G = new Float32Array(GT * GT * 6), cu = (r) => perfilG(r) ** 2;
  for (let y = 0; y < GT; y++) for (let x = 0; x < GT; x++) {
    const X = (x + 0.5 - GT / 2) / GR, Yp = (y + 0.5 - GT / 2) / GR; if (X * X + Yp * Yp > 1.1) continue;
    const f = (q) => { const Y = c * Yp - s * q; return lejosG(sqrt(X * X + Y * Y), s * Yp + c * q); }, lm = min(1.02, 0.42 / max(0.05, c) + (abs(Yp) * s) / max(0.05, c)), paso = 0.045; let q = lm, m = 9, qm = 0, da = false, ant = lm;
    for (; q > -lm; q -= paso) { const d = f(q); if (d < m) { m = d; qm = q; } if (d < 0) { da = true; break; } ant = q; }
    let gr = 0; if (da) { let lo = q, hi = ant; for (let n = 0; n < 8; n++) { const md = (lo + hi) / 2; if (f(md) < 0) lo = md; else hi = md; } qm = hi; for (let e = lo; e > -lm; e -= 0.07) if (f(e) < 0) gr += 0.07; } else for (let e = paso / 2; e > 0.002; e /= 2) { if (f(qm + e) < m) { qm += e; m = f(qm); } else if (f(qm - e) < m) { qm -= e; m = f(qm); } }
    const al = da ? 1 : lim(1 - m * GR); if (al <= 0) continue; const Y = c * Yp - s * qm, Z = s * Yp + c * qm, r = min(0.998, sqrt(X * X + Y * Y)) || 1e-6, dr = -(cu(r + 0.002) - cu(max(0, r - 0.002))) / 0.008, lx = (dr * X) / r, ly = (dr * Y) / r, nl = sqrt(dr * dr + Z * Z) || 1, o = (y * GT + x) * 6;
    G[o] = lx / nl; G[o + 1] = (c * ly + s * Z) / nl; G[o + 2] = (-s * ly + c * Z) / nl; G[o + 3] = al; G[o + 4] = gr; G[o + 5] = r;
  }
  return G;
}
let GLOB; const atlasGlobulos = () => (GLOB ??= (() => {
  const l = k.lienzo(GT * (GLZ + 1), GT * (GI + 1)), g = l.getContext("2d"), im = g.createImageData(l.width, l.height), D = im.data, [S, M, L, B] = ["#4A0410", "#CE1F34", "#FF7E80", "#FFB79E"].map(hexN);
  for (let i = 0; i <= GI; i++) { const G = geoGlobulo(i); for (let j = 0; j <= GLZ; j++) {
    const b = -PI / 2 + (j / GLZ) * PI, lx = 0.68 * cos(b), ly = 0.68 * sin(b), lz = 0.733, hl = hypot(lx, ly, lz + 1);
    for (let o = 0, q = 0; o < GT * GT; o++, q += 6) {
      const al = G[q + 3]; if (!al) continue; const nx = G[q], ny = G[q + 1], nz = G[q + 2], r = G[q + 5], d = max(0, (nx * lx + ny * ly + nz * lz + 0.3) / 1.3), h = max(0, (nx * lx + ny * ly + nz * (lz + 1)) / hl), h2 = h * h, h8 = h2 * h2 * h2 * h2, h32 = h8 * h8 * h8 * h8, sp = min(1, 0.75 * h32 * h32 * h8 + 0.16 * h8 * h2);
      const fr = 1 - max(0, nz), contra = min(1, fr * fr * max(0, -(nx * lx + ny * ly) / 0.68 + 0.15) * 1.1 * tramo(r, 0.72, 0.95)), e = min(1, d * (0.72 + 0.28 * tramo(r, 0.12, 0.62)) * 1.02 + 0.22 * exp(-G[q + 4] * 2.6)), p = ((i * GT + ((o / GT) | 0)) * l.width + j * GT + (o % GT)) * 4;
      for (let c = 0; c < 3; c++) { let v = e < 0.52 ? mez(S[c], M[c], e / 0.52) : mez(M[c], L[c], (e - 0.52) / 0.48); v += (B[c] - v) * contra; D[p + c] = v + (255 - v) * sp; } D[p + 3] = al * 255;
    }
  } }
  g.putImageData(im, 0, 0); return k.fijar(l);
})());
const GALTO = Array.from({ length: 91 }, (_, i) => { const a = (i / 180) * PI; let m = 0; for (let r = 0; r <= 1; r += 0.01) m = max(m, cos(a) * r + sin(a) * perfilG(r)); return m; }), altoG = (a) => { const q = (a * 180) / PI, i = min(89, floor(q)); return mez(GALTO[i], GALTO[i + 1], q - i); };
export function globulo(g, x, y, r, inc = 0.6, ang = 0, al = 1) {
  if (r < 0.6 || al <= 0.003) return; let a = ((inc % PI) + PI) % PI; if (a > PI / 2) { a = PI - a; ang += PI; }
  let b = -2.2 - ang, m = 1; b = Math.atan2(sin(b), cos(b)); if (cos(b) < 0) { m = -1; b = Math.atan2(sin(b), -cos(b)); }
  const fi = (a / (PI / 2)) * GI, i0 = min(GI - 1, floor(fi)), fj = ((b + PI / 2) / PI) * GLZ, j0 = min(GLZ - 1, floor(fj)), chico = r < 15, u = chico ? Math.round(fi - i0) : r < 70 ? tramo(fi - i0, 0.2, 0.8) : fi - i0, v = chico ? Math.round(fj - j0) : tramo(fj - j0, 0.3, 0.7), E = altoG(a), A = g.globalAlpha * al, e = r / GR, AT = atlasGlobulos(); let suma = 0;
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(m, 1);
  for (const [i, j, w] of [[i0, j0, (1 - u) * (1 - v)], [i0 + 1, j0, u * (1 - v)], [i0, j0 + 1, (1 - u) * v], [i0 + 1, j0 + 1, u * v]]) { if (w < 0.02) continue; suma += w; g.globalAlpha = A * min(1, w / suma); const sy = E / altoG(((i / GI) * PI) / 2); g.drawImage(AT, j * GT, i * GT, GT, GT, (-GT / 2) * e, (-GT / 2) * e * sy, GT * e, GT * e * sy); }
  g.restore();
}

// ---------------------------------------------------------------- el tejido: un mar de globos apretados
const TEJ = {};
const RUTA = [[-120, 1560], [180, 1380], [430, 1150], [640, 900], [900, 760], [1220, 640]];
function hacerTejido(semilla) {
  return (TEJ[semilla] ??= (() => {
    const r = azar(semilla * 97 + 13), G = []; for (let f = -1; f < 8; f++) for (let i = -1; i < 4; i++) G.push({ x0: 30 + i * 352 + (f & 1 ? 176 : 0) + (r() - 0.5) * 96, y0: 20 + f * 296 + (r() - 0.5) * 84, r: 212 * (0.92 + 0.2 * r()), fase: r() * TAU, tono: 0.9 + 0.2 * r() });
    for (const a of G) { a.v = []; for (const b of G) { const d = hypot(b.x0 - a.x0, b.y0 - a.y0); if (a !== b && d < 620) a.v.push(b); } a.ve = a.x0 > -215 && a.x0 < 1295 && a.y0 > -215 && a.y0 < 2135; a.orden = lim((a.y0 * 0.9 + a.x0 * 0.35 + 150) / 2450); }
    // lo de atrás: más globos, oscuros y fuera de foco
    const l = k.lienzo(540, 960), g = l.getContext("2d"), q = g.createRadialGradient(290, 470, 20, 270, 480, 640); q.addColorStop(0, "#8a4205"); q.addColorStop(0.55, "#4a1f04"); q.addColorStop(1, "#1a0a03"); g.fillStyle = q; g.fillRect(0, 0, 540, 960); g.scale(0.5, 0.5); g.filter = "blur(7px)"; g.globalAlpha = 0.5;
    for (let f = 0; f < 11; f++) for (let i = 0; i < 6; i++) { const rr = 104 + 30 * r(); bola(g, i * 205 + (f & 1) * 100 + (r() - 0.5) * 60, f * 182 + (r() - 0.5) * 60, rr, "grasa"); } g.filter = "none"; g.globalAlpha = 0.55; g.fillStyle = "#3a1703"; g.fillRect(0, 0, 1080, 1920);
    // y la vena que pasa por detrás
    const f1 = k.lienzo(1080, 1920), h1 = f1.getContext("2d"); h1.drawImage(k.fijar(l), 0, 0, 1080, 1920); const f2 = k.lienzo(1080, 1920), h2 = f2.getContext("2d"); h2.drawImage(l, 0, 0, 1080, 1920); h2.save(); h2.shadowColor = "rgba(30,4,0,0.8)"; h2.shadowBlur = 60; h2.shadowOffsetY = 26; const C = tubo(h2, RUTA, 92, "sangre", { puntas: "planas", contraluz: "255,170,110", n: 60 }); h2.restore();
    for (const c of G) { let m = 1e9; for (const p of C) { const d = hypot(p.x - c.x0, p.y - c.y0); if (d < m) { m = d; c.pc = p; } } c.dv = m; }
    return { G, C, fondo: k.fijar(f2), liso: k.fijar(f1) };
  })());
}
const enRuta = (C, u) => { const s = lim(u) * (C.length - 1), i = min(C.length - 2, floor(s)), f = s - i, a = C[i], b = C[i + 1]; return { x: mez(a.x, b.x, f), y: mez(a.y, b.y, f), nx: a.nx, ny: a.ny, ang: Math.atan2(b.y - a.y, b.x - a.x) }; };

export function tejidoGraso(g, { t = 0, lleno = 1, desinfla = 0, hunde = 0, rebota = [540, 1010], hilos = 1, vena = true, mece = 1, luz = 1, velo = 0.4, semilla = 1 } = {}) {
  const { G, C, fondo, liso } = hacerTejido(semilla); let yo = null, mejor = 1e9; for (const c of G) { const d = hypot(c.x0 - rebota[0], c.y0 - rebota[1]); if (d < mejor) { mejor = d; yo = c; } }
  // cuánto le queda a cada uno, y dónde está (al vaciarse se apartan de la vena y caen un poco)
  for (const c of G) {
    const u = lim((desinfla - c.orden * 0.56) / 0.44), base = typeof lleno === "function" ? lleno(c) : lleno; c.lleno = mez(base, min(base, 0.25), 1 - Math.pow(1 - u, 2.2)) + (u > 0 && u < 1 ? 0.03 * sin(t * 31 + c.fase) * (1 - u) : 0); c.u = u; c.hunde = c === yo ? hunde : 0;
    const vac = lim((1 - c.lleno) / 0.75), em = vac * (vena ? max(0, 128 - c.dv * 0.34) / (c.dv || 1) : 0); let hx = 0, hy = 0; if (hunde && c !== yo) { const dx = c.x0 - yo.x0, dy = c.y0 - yo.y0, d = hypot(dx, dy), q = (hunde * 46 * exp((-d * d) / 300000)) / d; hx = dx * q; hy = dy * q; }
    c.x = c.x0 + (c.x0 - c.pc.x) * em + 5 * mece * sin(t * 0.9 + c.fase) + hx; c.y = c.y0 + (c.y0 - c.pc.y) * em + 16 * vac + 5 * mece * cos(t * 0.8 + c.fase * 2) + hy; c.t = t; c.luz = luz; Object.assign(c, vaiven(t, c.fase, mece * (1 + 1.5 * hunde * (c === yo ? 1 : 0.4)))); c.osc = min(1.08, c.tono * (1.13 - (0.4 * hypot(c.x0 - 560, c.y0 - 960)) / 1200));
  }
  for (const c of G) if (c.ve) formaGlobo(c, c.v.map((b) => { const dx = b.x - c.x, dy = b.y - c.y, d = hypot(dx, dy), ra = c.r * (1 + 0.1 * c.hunde), rb = b.r * (1 + 0.1 * b.hunde); return { a: Math.atan2(dy, dx), d: (d * ra) / (ra + rb) + 1.5 }; }));
  g.drawImage(vena ? fondo : liso, 0, 0);
  // por la vena van glóbulos y, cuando empiezan a vaciarse, gotas de grasa
  if (vena && (desinfla > 0.02 || typeof lleno === "function" || lleno < 0.95)) { const r = azar(5); for (let i = 0; i < 30; i++) { const u = (i / 30 + t * 0.055 + r() * 0.02) % 1, p = enRuta(C, u), o = (r() - 0.5) * 104, q = r(); if (i % 3 === 1) bola(g, p.x + p.nx * o * 0.7, p.y + p.ny * o * 0.7, 21 * lim(desinfla * 3)); else globulo(g, p.x + p.nx * o, p.y + p.ny * o, 24 + 6 * q, t * (1 + q) + i, i * 2.1, 0.95); } }
  // de cada uno que se vacía sale un hilo de oro hacia la vena, por entre los demás
  if (vena && hilos > 0) for (const c of G) { const h = c.u > 0 && c.u < 1 ? hilos * lim(c.u * 7) * lim((1 - c.u) * 4) : 0; if (h < 0.02) continue; const A = [c.x, c.y], B = [c.pc.x + (c.x - c.pc.x) * 0.06, c.pc.y + (c.y - c.pc.y) * 0.06], l = c.dv * 0.28 * sin(c.fase * 7); hiloOro(g, A, B, { C: [(A[0] + B[0]) / 2 - ((B[1] - A[1]) / (c.dv || 1)) * l + 24 * sin(t * 2 + c.fase), (A[1] + B[1]) / 2 + ((B[0] - A[0]) / (c.dv || 1)) * l], u: lim(c.u * 4), al: h, ancho: 15, t: t + c.fase, gotas: 3 }); }
  const paso = 3, bw = 360, bh = 640, b = bufer(bw, bh); for (const c of G) if (c.ve) pintaGlobo(b, c, 0, 0, paso, bw, bh, false);
  vuelca(g, b, bw, bh, 0, 0, paso); for (const c of G) if (c.ve) detalleGlobo(g, c, 1, 0.34 * c.osc);
  if (velo) { const v = g.createLinearGradient(0, 0, 0, 640); v.addColorStop(0, `rgba(24,8,2,${velo * 1.3})`); v.addColorStop(0.6, `rgba(24,8,2,${velo})`); v.addColorStop(1, "rgba(24,8,2,0)"); g.fillStyle = v; g.fillRect(0, 0, 1080, 640); }
  return { globos: G.filter((c) => c.ve).map((c) => ({ x: c.x, y: c.y, r: c.rr, lleno: c.lleno })), rebote: { x: yo.x, y: yo.y, r: yo.rr }, enVena: (u) => enRuta(C, u) };
}

// ---------------------------------------------------------------- el vaso
// La pared: pliegues largos y células alargadas, muy suaves. Guarda pendientes y tono, y copias cada vez más promediadas a lo
// largo (para que lo lejano no parpadee).
const TN = 512; let PARED; const pared = () => (PARED ??= (() => {
  const N = TN, GX = 24, GY = 5, r = azar(4), P = Array.from({ length: GX * GY }, () => [(r() - 0.5) * 0.6, (r() - 0.5) * 0.66, r()]), on = [3, 5, 7, 8, 11, 13, 16].map((f, i) => [f, [1, -1, 0, 2, -1, 1, 0][i], r() * TAU, [1, 0.85, 0.7, 0.5, 0.35, 0.28, 0.2][i]]), h = new Float32Array(N * N), DD = new Float32Array(27); let tt = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const v = (y / N) * GY, u0 = (x / N) * GX, jy = floor(v); let n = 0, A = 0, m = 99;
    for (let b = -1; b <= 1; b++) { const fy = (jy + b + GY) % GY, u = u0 - (fy % 2 ? 0.5 : 0), jx = floor(u); for (let a = -1; a <= 1; a++) { const q = P[fy * GX + ((jx + a + GX) % GX)], dx = jx + a + 0.5 + q[0] - u, dy = jy + b + 0.5 + q[1] - v, d = dx * dx + dy * dy; DD[n * 3] = dx; DD[n * 3 + 1] = dy; DD[n * 3 + 2] = q[2]; if (d < m) { m = d; A = n; } n++; } }
    let suma = 0; for (let i = 0; i < n; i++) if (i !== A) { const ex = DD[i * 3] - DD[A * 3], ey = DD[i * 3 + 1] - DD[A * 3 + 1], l = sqrt(ex * ex + ey * ey); suma += exp((-((DD[A * 3] + DD[i * 3]) * ex + (DD[A * 3 + 1] + DD[i * 3 + 1]) * ey) / 2 / l) * 9); }
    const e = min(1, max(0, -Math.log(suma) / 9) / 0.34), dom = 1 - (1 - e) * (1 - e), yy = (y / N) * TAU, xx = (x / N) * TAU; let o = 0; for (const [a, b, f, q] of on) o += q * sin(a * xx + b * yy + f + 0.5 * sin(yy + f));
    h[y * N + x] = 0.0105 * dom + 0.052 * o; tt[y * N + x] = 0.62 * dom + 0.2 * DD[A * 3 + 2] + 0.18 * (0.5 + 0.5 * sin(yy * 2 + 3 * xx));
  }
  const esc = N / TAU, out = []; let hu = new Float32Array(N * N), hv = new Float32Array(N * N), M = N; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { hu[y * N + x] = (h[y * N + ((x + 1) % N)] - h[y * N + ((x + N - 1) % N)]) * 0.5 * esc; hv[y * N + x] = (h[((y + 1) % N) * N + x] - h[((y + N - 1) % N) * N + x]) * 0.5 * esc; }
  for (let l = 0; l < 7; l++) { const T = new Float32Array(N * M * 4); for (let i = 0; i < N * M; i++) { T[i * 4] = hu[i]; T[i * 4 + 1] = hv[i]; T[i * 4 + 2] = tt[i]; } out.push({ T, M }); const M2 = M >> 1, pro = (s) => { const d = new Float32Array(N * M2); for (let i = 0; i < N * M2; i++) { const x = i % N, y = (i / N) | 0; d[i] = (s[y * 2 * N + x] + s[(y * 2 + 1) * N + x]) / 2; } return d; }; hu = pro(hu); hv = pro(hv); tt = pro(tt); M = M2; }
  return out;
})());
const RV = {}, rampaVaso = (c) => (RV[c] ??= c === "sangre" ? rampa([[0, "#12020a"], [0.14, "#380410"], [0.32, "#760a1d"], [0.5, "#b4172b"], [0.64, "#dd3b3c"], [0.78, "#f9704a"], [0.9, "#ffa75e"], [1, "#ffd08a"]]) : (() => { const [L, M, S] = PAL[c], o = (u) => "#" + hexN(S).map((v) => Math.round(v * u).toString(16).padStart(2, "0")).join(""); return rampa([[0, o(0.15)], [0.2, o(0.5)], [0.42, S], [0.68, M], [0.9, L], [1, L]]); })());
const NZ = 52, ZZ = Float64Array.from({ length: NZ }, (_, i) => 0.42 * Math.pow(26 / 0.42, i / (NZ - 1))), LVL = Uint8Array.from(ZZ, (z) => max(0, min(6, floor(Math.log2(z * z * 0.25))))), [CXZ, CYZ, RRZ, NBZ, ATZ, DXZ, DYZ, DRZ] = Array.from({ length: 8 }, () => new Float64Array(NZ));
const FV = 760, niebla = (z) => 1 - exp(-Math.pow(z / 8, 2));
// El eje del túnel delante de la cámara, a una distancia z (el radio es 1): ondula al avanzar, pasa por el foco y al fondo dobla.
function ejeVaso(viaje, foco, curva) {
  const ax = 2.2 * curva, ay = 1.6 * curva, C = (q) => [ax * sin(q * 0.17 + 0.6), ay * sin(q * 0.13 + 2.2)], c0 = C(viaje), d0 = [ax * 0.17 * cos(viaje * 0.17 + 0.6), ay * 0.13 * cos(viaje * 0.13 + 2.2)], rel = (z) => { const c = C(viaje + z); return [c[0] - c0[0] - z * d0[0], c[1] - c0[1] - z * d0[1]]; }, zA = 7.5, a = rel(zA), g = 2.5 + 0.8 * sin(viaje * 0.06), Dx = (foco[0] - 540) / FV, Dy = (foco[1] - 960) / FV;
  return (z) => { const c = rel(z), q = 0.03 * max(0, z - 5) ** 2; return [Dx * z + c[0] - (z / zA) * a[0] + cos(g) * q, Dy * z + c[1] - (z / zA) * a[1] - sin(g) * q * 0.8]; };
}
function pintaPared(g, s, eje, luz, tonos, boca) {
  const T0 = pared(), paso = 3.375, w = 320, h = 576, bx0 = boca[0] / paso, by0 = boca[1] / paso, k1 = paso / 520, k2 = paso / 150, b = bufer(w, h), px = b.px, BW0 = b.w, { R: rR, G: rG, B: rB } = tonos;
  for (let i = 0; i < NZ; i++) { const z = ZZ[i], c = eje(z), q = s + z; CXZ[i] = c[0]; CYZ[i] = c[1]; RRZ[i] = 1 + 0.07 * sin(0.95 * q) + 0.04 * sin(2.2 * q + 1); NBZ[i] = niebla(z); ATZ[i] = 1 / (1 + 0.05 * Math.pow(max(0, 11 - z), 1.75)); }
  for (let i = 0; i < NZ; i++) { const a = max(0, i - 1), c = min(NZ - 1, i + 1), d = ZZ[c] - ZZ[a]; DXZ[i] = (CXZ[c] - CXZ[a]) / d; DYZ[i] = (CYZ[c] - CYZ[a]) / d; DRZ[i] = (RRZ[c] - RRZ[a]) / d; }
  const corte = (x, y) => { const dx = (x * paso - 540) / FV, dy = (y * paso - 960) / FV; let i = 0; for (; i < NZ; i++) { const a = ZZ[i] * dx - CXZ[i], c = ZZ[i] * dy - CYZ[i]; if (a * a + c * c >= RRZ[i] * RRZ[i]) break; } return i; };
  // por dónde empezar a buscar en cada cuadro de 8 × 8: así cada píxel da solo dos o tres pasos
  const QW = w / 8 + 1, QH = h / 8 + 1, QI = new Uint8Array(QW * QH); for (let y = 0; y < QH; y++) for (let x = 0; x < QW; x++) QI[y * QW + x] = corte(x * 8, y * 8);
  const iw = TN / TAU, Nn = TN - 1, kx = -0.62, ky = -0.7, kz = 0.9;
  for (let y = 0; y < h; y++) { const dy = ((y + 0.5) * paso - 960) / FV, q8 = (y >> 3) * QW; for (let x = 0, o = y * BW0; x < w; x++, o++) {
    const dx = ((x + 0.5) * paso - 540) / FV, c8 = q8 + (x >> 3); let i = min(QI[c8], QI[c8 + 1], QI[c8 + QW], QI[c8 + QW + 1]) - 3, g0 = -1, g1 = -1, pico = -1; if (i < 0) i = 0;
    for (; i < NZ; i++) { const z = ZZ[i], a = z * dx - CXZ[i], c = z * dy - CYZ[i], r = RRZ[i]; g1 = a * a + c * c - r * r; if (g1 >= 0) break; if (g1 < g0 && g0 > pico) pico = g0; g0 = g1; } if (i >= NZ) { i = NZ - 1; g1 = 0; }
    const i0 = i ? i - 1 : 0, q = i ? g0 / (g0 - g1 - 1e-9) : 0, z = ZZ[i0] + (ZZ[i] - ZZ[i0]) * q; let nx = z * dx - (CXZ[i0] + (CXZ[i] - CXZ[i0]) * q), ny = z * dy - (CYZ[i0] + (CYZ[i] - CYZ[i0]) * q); const nl = 1 / sqrt(nx * nx + ny * ny + 1e-9); nx *= nl; ny *= nl;
    const uu = (at2(ny, nx) + TAU) * iw, { T, M } = T0[LVL[i]], vv = (((s + z) / TAU) % 1) * M, ui = uu | 0, vi = vv | 0, fu = uu - ui, fv = vv - vi, u0 = ui & Nn, u1 = (ui + 1) & Nn, v0 = vi * TN, v1 = (vi + 1 === M ? 0 : vi + 1) * TN, w00 = (1 - fu) * (1 - fv), w10 = fu * (1 - fv), w01 = (1 - fu) * fv, w11 = fu * fv, p0 = (v0 + u0) << 2, p1 = (v0 + u1) << 2, p2 = (v1 + u0) << 2, p3 = (v1 + u1) << 2;
    const hu = T[p0] * w00 + T[p1] * w10 + T[p2] * w01 + T[p3] * w11, hv = T[p0 + 1] * w00 + T[p1 + 1] * w10 + T[p2 + 1] * w01 + T[p3 + 1] * w11, tn = T[p0 + 2] * w00 + T[p1 + 2] * w10 + T[p2 + 2] * w01 + T[p3 + 2] * w11;
    let Nx = -nx + hu * ny, Ny = -ny - hu * nx, Nz = nx * DXZ[i] + ny * DYZ[i] + DRZ[i] - hv; const n = 1 / sqrt(Nx * Nx + Ny * Ny + Nz * Nz); Nx *= n; Ny *= n; Nz *= n;
    const X = z * dx, Y = z * dy, lx = kx - X, ly = ky - Y, lz = kz - z, l2 = lx * lx + ly * ly + lz * lz, E1 = max(0, (Nx * lx + Ny * ly + Nz * lz) / sqrt(l2)) / (1 + 0.5 * l2), E2 = max(0, 0.18 + 0.95 * Nz + 0.5 * (Nx * DXZ[i] + Ny * DYZ[i])) * ATZ[i];       // la luz de cerca y la del fondo, rasante
    const vl = 1 / sqrt(dx * dx + dy * dy + 1), dn = (dx * Nx + dy * Ny + Nz) * vl; let sp = max(0, vl - 2 * dn * Nz); sp *= sp; sp *= sp; sp *= sp; const nb = NBZ[i0] + (NBZ[i] - NBZ[i0]) * q; let v = ((0.06 + 0.66 * E1 + 1.2 * E2 * luz) * (0.62 + 0.5 * tn) + sp * 0.2 * ATZ[i] * (0.4 + 0.6 * tn) * luz) * (1 - 0.8 * nb) + nb * (0.72 + 0.2 * tn + 0.25 * Nz) * luz;
    if (pico > -0.14) v += (0.3 - v) * lim((pico + 0.14) * 7.5);                                          // el borde del recodo, sin dientes
    const ex = x - bx0, ey = (y - by0) * 0.86, d2 = ex * ex + ey * ey, f1 = 1 / (1 + d2 * k1 * k1), f2 = 1 / (1 + d2 * k2 * k2), cx = (x - w / 2) * paso, cy = (y - h / 2) * paso, ori = (cx * cx + cy * cy) * 7.2e-7; v += (0.95 - v) * luz * (0.32 * f1 * f1 + 0.56 * f2 * f2); v *= 1 - 0.62 * (ori > 1 ? 1 : ori * ori * (3 - 2 * ori));
    const e = v >= 1 ? 1024 : v <= 0 ? 0 : (v * 1024) | 0; px[o] = (0xff000000 | (rB[e] << 16) | (rG[e] << 8) | rR[e]) >>> 0;
  } }
  vuelca(g, b, w, h, 0, 0, paso);
}
// Una función de viaje a partir de una velocidad que cambia: const viaje = recorrido((t) => 3 + 4 * …, 15, 20); vaso(g, { viaje: viaje(t) }).
export function recorrido(vel, t0 = 0, t1 = 60) { const P = [0], h = 1 / 120; for (let t = t0; t < t1; t += h) P.push(P[P.length - 1] + vel(t + h / 2) * h); return (t) => { const q = max(0, min(P.length - 1.001, (t - t0) / h)), i = floor(q); return P[i] + (P[i + 1] - P[i]) * (q - i); }; }
const CARGA = new Map(); function carga(tipo, n, semilla) { const c = `${tipo}-${n}-${semilla}`; if (!CARGA.has(c)) { const r = azar(semilla * 53 + n + tipo.length * 7); CARGA.set(c, Array.from({ length: n }, (_, i) => ({ a: r() * TAU, r: sqrt(r()) * 0.74, z: (i + r()) / n, q: r() - 0.5, s: r(), f: r() * TAU, g: (r() - 0.5) * 2 }))); } return CARGA.get(c); }
let SOMB; const sombrita = () => (SOMB ??= (() => { const l = k.lienzo(64), g = l.getContext("2d"), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, "rgba(20,0,4,0.85)"); q.addColorStop(0.55, "rgba(20,0,4,0.5)"); q.addColorStop(1, "rgba(20,0,4,0)"); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return k.fijar(l); })());

export function vaso(g, { t = 0, vel = 3.2, viaje = t * vel, globulos = 92, lleva = [], corriente = 0.82, color = "sangre", luz = 1, foco = [560, 900], curva = 1, velo = 0.3, semilla = 1 } = {}) {
  const eje = ejeVaso(viaje, foco, curva), en = (x, y, z) => { const c = eje(z); return [540 + ((c[0] + x) * FV) / z, 960 + ((c[1] + y) * FV) / z, FV / z]; }, L = 13, b0 = en(0, 0, 9); pintaPared(g, viaje, eje, luz, rampaVaso(color), b0);
  const cosas = [], pon = (c, z, f) => { const giro = c.a + viaje * 0.035 + 0.25 * sin(t * 0.7 + c.f), rr = c.r + 0.04 * sin(t * 1.3 + c.f * 2), p = en(cos(giro) * rr, sin(giro) * rr, z), al = tramo(z, 0.5, 1.05) * (1 - 0.88 * niebla(z * 0.92)) * tramo(z, L, L * 0.8); if (al > 0.01 && p[0] > -400 && p[0] < 1480 && p[1] > -400 && p[1] < 2320) cosas.push({ z, dibuja: () => f(p[0], p[1], p[2], al) }); };
  for (const c of carga("globulo", globulos, semilla)) { const z = ((((c.z * L - viaje * (1 - corriente + c.q * 0.34)) % L) + L) % L) + 0.3; pon(c, z, (x, y, e, al) => { const r = e * (0.165 + 0.035 * c.s); if (z < 4) { g.save(); g.globalAlpha *= 0.55 * al * (1 - z / 4); g.drawImage(sombrita(), x - r * 1.35, y - r * 1.2, r * 3.2, r * 3.2); g.restore(); } globulo(g, x, y, r, c.f + t * (0.6 + 1.1 * c.s) * (c.g > 0 ? 1 : -1) + viaje * 0.1, c.a * 2, al); }); }
  // lo que va montado en la corriente corre con nosotros: no se queda atrás
  for (const { tipo, cuantos = 12, tam = 1, al: aq = 1, cerca = 1.7, lejos = 9 } of lleva) for (const c of carga(tipo, cuantos, semilla + 3)) { const z = cerca + (lejos - cerca) * Math.pow(c.z, 1.5) + 0.35 * sin(t * (0.6 + c.s * 0.5) + c.f); pon(c, z, (x, y, e, al) => { const r = e * tam * (0.13 + 0.08 * c.s), A = al * aq; if (tipo === "grasa") { resplandor(g, x, y, r * 2.5, 0.85 * A, "255,160,30"); const q = 0.07 * sin(t * 7 + c.f); bola(g, x, y, r, "grasa", A, 1 + q, 1 - q, c.f + t * 0.4); } else if (tipo === "burbuja") burbuja(g, x, y, r, { al: A }); else if (tipo === "oxigeno") oxigeno(g, { x, y, r: r * 0.62, ang: c.f + t * c.g, al: A }); }); }
  // motas que pasan volando con la pared: dan la velocidad
  for (const c of carga("mota", 46, semilla)) { const z = ((((c.z * L - viaje) % L) + L) % L) + 0.25; pon({ ...c, r: 0.3 + c.r * 0.85 }, z, (x, y, e, al) => resplandor(g, x, y, e * (0.03 + 0.05 * c.s), 0.8 * al, "255,150,120")); }
  k.deLejosACerca(cosas);
  if (velo) { const v = g.createLinearGradient(0, 100, 0, 640); v.addColorStop(0, `rgba(20,2,8,${velo * 1.2})`); v.addColorStop(0.6, `rgba(20,2,8,${velo})`); v.addColorStop(1, "rgba(20,2,8,0)"); g.fillStyle = v; g.fillRect(0, 0, 1080, 640); }
  return { boca: [b0[0], b0[1]], en };
}

// ---------------------------------------------------------------- el oxígeno: dos bolas celestes, siempre de a dos
export function oxigeno(g, { x = 540, y = 960, r = 60, ang = 0, al = 1 } = {}) { const dx = cos(ang) * r * 0.74, dy = sin(ang) * r * 0.74, p = [[x - dx, y - dy], [x + dx, y + dy]]; if (sin(ang * 0.5 + 0.6) < 0) p.reverse(); for (const [a, b] of p) bola(g, a, b, r, "oxigeno", al); }

// ---------------------------------------------------------------- las nubes de oro
// Todo lo que es gas está hecho de copos: bultos de nube calculados una vez (hacia dónde mira cada punto y su espesor) que se
// iluminan al pintarlos; por eso pueden rodar sin que se mueva la luz.
const CT = 176; let COPOS; const copos = () => (COPOS ??= Array.from({ length: 7 }, (_, v) => {
  const r = azar(v * 71 + 9), N = nubes(256, 3, 3, 30 + v), B = [[0, 0, 0.56, 0]], o = new Float32Array(CT * CT * 4), liso = v === 6; let H = new Float32Array(CT * CT);
  for (let i = 0; i < 11; i++) { const a = (i * 0.618 + 0.1 * r()) * TAU, e = 0.24 + 0.17 * r(), d = (0.94 - e) * sqrt(0.25 + 0.75 * r()); B.push([cos(a) * d, sin(a) * d, e, 0.02 + 0.5 * (1 - d) * (0.3 + 0.7 * r())]); }
  for (let y = 0; y < CT; y++) for (let x = 0; x < CT; x++) { const X = ((x + 0.5) / CT) * 2 - 1, Y = ((y + 0.5) / CT) * 2 - 1, R2 = X * X + Y * Y; if (liso) { H[y * CT + x] = R2 < 0.94 ? 0.8 * (1 - R2 / 0.94) ** 1.5 : 0; continue; } let s = 1; for (const [a, b, e, z] of B) { const q = e * e - (X - a) ** 2 - (Y - b) ** 2; if (q > 0) s += exp((z + sqrt(q)) * 11) - 1; } H[y * CT + x] = (Math.log(s) / 11) * (0.8 + 0.4 * N[(y + 30) * 256 + x + 40]); }
  for (let n = 0; n < 3; n++) { const h = new Float32Array(CT * CT); for (let y = 3; y < CT - 3; y++) for (let x = 3; x < CT - 3; x++) { let s = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) s += H[(y + j * 3) * CT + x + i * 3]; h[y * CT + x] = s / 9; } H = h; }
  for (let y = 1; y < CT - 1; y++) for (let x = 1; x < CT - 1; x++) { const i = y * CT + x, a = (H[i - 1] - H[i + 1]) * CT * 0.25, b = (H[i - CT] - H[i + CT]) * CT * 0.25, l = 1 / sqrt(a * a + b * b + 0.6); o[i * 4] = a * l; o[i * 4 + 1] = b * l; o[i * 4 + 2] = 0.775 * l; o[i * 4 + 3] = 1 - exp(-3.4 * max(0, H[i] - 0.015) ** 1.45); }
  return o;
}));
// El color del gas según cuánto oro lleva: 0, vaho blanco azulado; 1, oro.
const GAS = {}; const gas = (oro) => { const n = Math.round(lim(oro) * 12); return (GAS[n] ??= (() => { const v = rampa([[0, "#16303c"], [0.34, "#4f7482"], [0.52, "#93b4bf"], [0.66, "#c3dbe2"], [0.8, "#e6f3f6"], [1, "#ffffff"]]), u = n / 12, m = (c) => v[c].map((q, i) => mez(q, ORO[c][i], u)); return { R: m("R"), G: m("G"), B: m("B") }; })()); };
// Lo que se ve del lienzo, en las coordenadas de ahora (con la cámara puesta).
const aLaVista = (g) => { const m = g.getTransform(), D = m.a * m.d - m.b * m.c || 1, W = g.canvas.width, H = g.canvas.height, P = [[0, 0], [W, 0], [0, H], [W, H]].map(([x, y]) => [(m.d * (x - m.e) - m.c * (y - m.f)) / D, (m.a * (y - m.f) - m.b * (x - m.e)) / D]), X = P.map((p) => p[0]), Y = P.map((p) => p[1]); return [min(...X), min(...Y), max(...X), max(...Y)]; };
let NQ = new Float32Array(0), NA = new Float32Array(0);
// Pinta los copos [{ x, y, r, rl (largo, en la dirección d), d, giro, o (opacidad), q (claridad), v }], de atrás adelante.
function pintaCopos(g, L, { oro = 1, al = 1, claro = 0, detalle = 150000 } = {}) {
  const V = aLaVista(g); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; L = L.filter((c) => { const m = max(c.r, c.rl ?? c.r); return c.o > 0.004 && c.x + m > V[0] && c.x - m < V[2] && c.y + m > V[1] && c.y - m < V[3]; }); if (!L.length) return;
  for (const c of L) { const m = max(c.r, c.rl ?? c.r); x0 = min(x0, c.x - m); y0 = min(y0, c.y - m); x1 = max(x1, c.x + m); y1 = max(y1, c.y + m); } x0 = max(x0, V[0]); y0 = max(y0, V[1]); x1 = min(x1, V[2]); y1 = min(y1, V[3]);
  const paso = max(2 / escala(g), sqrt(((x1 - x0) * (y1 - y0)) / detalle)), w = Math.ceil((x1 - x0) / paso) + 1, h = Math.ceil((y1 - y0) / paso) + 1, n = w * h, K = copos(), T = gas(oro); if (NQ.length < n) { NQ = new Float32Array(n); NA = new Float32Array(n); } const Q = NQ, A = NA; Q.fill(0, 0, n); A.fill(0, 0, n);
  for (const c of L) {
    const k0 = K[c.v % 7], d = c.d ?? 0, rl = (c.rl ?? c.r) / paso, rw = c.r / paso, cD = cos(d), sD = sin(d), cR = cos(c.giro || 0), sR = sin(c.giro || 0), cx = (c.x - x0) / paso, cy = (c.y - y0) / paso, hx = hypot(rl * cD, rw * sD), hy = hypot(rl * sD, rw * cD), i0 = max(0, floor(cx - hx)), i1 = min(w - 1, Math.ceil(cx + hx)), j0 = max(0, floor(cy - hy)), j1 = min(h - 1, Math.ceil(cy + hy)), C2 = CT / 2;
    const m00 = ((cD / rl) * cR - (sD / rw) * sR) * C2, m01 = ((sD / rl) * cR + (cD / rw) * sR) * C2, m10 = (-(cD / rl) * sR - (sD / rw) * cR) * C2, m11 = (-(sD / rl) * sR + (cD / rw) * cR) * C2, le = -0.58 * cD - 0.66 * sD, lf = 0.58 * sD - 0.66 * cD, lx = (le * cR + lf * sR) * 0.4, ly = (-le * sR + lf * cR) * 0.4, lz = 0.48 * 0.4, o = c.o, q0 = c.q ?? 0.56, fino = max(rl, rw) * 2 > CT * 1.15;
    for (let j = j0; j <= j1; j++) { const dy = j + 0.5 - cy; let dx = i0 + 0.5 - cx, kx = m00 * dx + m01 * dy + C2, ky = m10 * dx + m11 * dy + C2, p = j * w + i0; for (let i = i0; i <= i1; i++, p++, kx += m00, ky += m10) {
      if (kx < 1 || ky < 1 || kx >= CT - 1 || ky >= CT - 1) continue; let n4 = ((ky | 0) * CT + (kx | 0)) << 2, e = k0[n4 + 3], q;
      if (fino) { const X = kx - 0.5, Y = ky - 0.5, xi = X | 0, yi = Y | 0, fx = X - xi, fy = Y - yi, a0 = (yi * CT + xi) << 2, a1 = a0 + 4, a2 = a0 + CT * 4, a3 = a2 + 4, w0 = (1 - fx) * (1 - fy), w1 = fx * (1 - fy), w2 = (1 - fx) * fy, w3 = fx * fy; e = k0[a0 + 3] * w0 + k0[a1 + 3] * w1 + k0[a2 + 3] * w2 + k0[a3 + 3] * w3; if (e < 0.004) continue; q = (k0[a0] * w0 + k0[a1] * w1 + k0[a2] * w2 + k0[a3] * w3) * lx + (k0[a0 + 1] * w0 + k0[a1 + 1] * w1 + k0[a2 + 1] * w2 + k0[a3 + 1] * w3) * ly + (k0[a0 + 2] * w0 + k0[a1 + 2] * w1 + k0[a2 + 2] * w2 + k0[a3 + 2] * w3) * lz; }
      else { if (e < 0.004) continue; q = k0[n4] * lx + k0[n4 + 1] * ly + k0[n4 + 2] * lz; } q += q0 + 0.07 * (1 - e); const a = e * o; Q[p] += (q - Q[p]) * a; A[p] += (1 - A[p]) * a;
    } }
  }
  const b = bufer(w, h), px = b.px, { R, G, B } = T; for (let j = 0; j < h; j++) for (let i = 0, p = j * w, o = j * b.w; i < w; i++, p++, o++) { const a = A[p]; if (a < 0.004) continue; let q = Q[p] / a; const tope = mez(0.38 + 0.24 * a + 0.4 * a * a * a, 0.62 + 0.4 * a, claro); if (q > tope) q = tope; const e = q >= 1 ? 1024 : q <= 0 ? 0 : (q * 1024) | 0; px[o] = (((a * 255) << 24) | (B[e] << 16) | (G[e] << 8) | R[e]) >>> 0; }
  g.save(); g.globalAlpha *= al; vuelca(g, b, w, h, x0, y0, paso); g.restore();
}
// Un resplandor de un color, sin centro blanco.
const RESP = {}; export function resplandor(g, x, y, r, al = 1, color = "255,150,24") { if (al <= 0.003 || r < 1) return; const s = (RESP[color] ??= (() => { const l = k.lienzo(128), c = l.getContext("2d"), q = c.createRadialGradient(64, 64, 0, 64, 64, 64); for (let i = 0; i <= 12; i++) { const u = i / 12; q.addColorStop(u, `rgba(${color},${max(0, exp(-u * u * 4.2) - 0.015)})`); } c.fillStyle = q; c.fillRect(0, 0, 128, 128); return k.fijar(l); })()); g.save(); g.globalCompositeOperation = "screen"; g.globalAlpha *= min(1, al); g.drawImage(s, x - r, y - r, r * 2, r * 2); g.restore(); }
// Una chispa de oro: el punto macizo y su halo.
function chispa(g, x, y, r, al) { resplandor(g, x, y, r * 6, 0.8 * al, "255,196,70"); g.save(); g.globalAlpha *= al; g.fillStyle = "#FFEDB0"; g.beginPath(); g.arc(x, y, r, 0, 6.28); g.fill(); g.restore(); }

// La bocanada. u: 0 nada · 0.45 ya llegó lejos · hasta 0.6 sigue saliendo · 1 se deshizo. Con u quieta en 0.5 no para de soplar.
export function aliento(g, { x = 540, y = 960, dir = 0, u = 0.5, fuerza = 0.5, t = 0, oro = 1, largo, ancho = 1, sube = 1, halo = 1, claro = 0, al = 1, semilla = 1 } = {}) {
  const F = lim(fuerza), L = largo ?? 260 + 1950 * F ** 1.3, w0 = (7 + 15 * F) * ancho, tg = (0.14 + 0.11 * F) * ancho, vida = 1.15 + 0.95 * F, cD = cos(dir), sD = sin(dir), fr = tramo(u, 0, 0.45) * 1.12, co = tramo(u, 0.6, 1) * 1.15 - 0.02, W = (s) => w0 + s * tg;
  // dónde va lo que salió hace a (0…1), a un lado l (−1…1)
  const en = (a, l, f) => { const s = L * (1 - Math.pow(1 - a, 1.75)), w = W(s), e = w * (l * 0.74 + 0.34 * tramo(a, 0.05, 0.5) * sin(s * 0.0042 - t * 2.1 + f)); return { s, w, x: x + cD * s - sD * e, y: y + sD * s + cD * e - sube * (0.1 * L * a * a * (1 - 0.55 * F)) }; };
  const vis = (a) => lim((fr - a) * 9) * lim((a - co) * 9) * lim(a * 40), n = Math.round(40 + 60 * F), C = []; if (u <= 0 || u >= 1) return { punta: [x, y] };
  if (halo) for (const a of [0.1, 0.3, 0.55]) { const p = en(a, 0, 0), v = vis(a) * halo * al * oro; resplandor(g, p.x, p.y, p.w * 3.4 + 60, 0.5 * v); }
  for (let i = 0; i < 16; i++) { const a = ((i + ((t / vida) * 32) % 1) / 16) * 0.4, p = en(a, 0, 0); C.push({ x: p.x, y: p.y, r: p.w * 1.05, rl: p.w * 1.1 + L * 0.06, d: dir, v: 6, o: vis(a) * 0.55 * (1 - a / 0.4) * mez(0.3, 1, oro), q: 0.74 - 0.4 * a, k: -0.2 }); }
  for (const c of carga("copo", n, semilla)) { const a = (c.z + t / vida) % 1, v = vis(a); if (v <= 0) continue; const l = (c.r / 0.74) * (c.g > 0 ? 1 : -1), p = en(a, l, 0), es = 1 + 2.2 * (1 - a) ** 6, r = p.w * (0.66 + 0.42 * c.s) * (1 + 0.25 * exp(-(((a - fr + 0.1) / 0.09) ** 2)) * (fr < 1.1 ? 1 : 0)); C.push({ x: p.x, y: p.y, r, rl: r * es, d: dir, giro: c.f + l * (2.2 * a + t * 0.25) * 1.6, v: floor(c.s * 6), o: v * (0.74 - 0.24 * a) * (1 - tramo(a, 0.55, 1)) * mez(0.34, 1, oro), q: 0.45 + 0.1 * (1 - a) ** 2 - 0.085 * l * (0.66 * cD - 0.58 * sD) + 0.07 * c.q - 0.03 * a + 0.1 * exp(-l * l * 5) * (1 - a), k: c.q }); }
  C.sort((a, b) => a.k - b.k); pintaCopos(g, C, { oro, al, claro });
  // las cintas de luz que corren por dentro: son las que dicen hacia dónde va
  g.save(); g.lineJoin = "round"; for (const c of carga("cinta", Math.round(4 + 6 * F), semilla + 2)) { const a0 = ((c.z + (t / vida) * 1.1) % 1.3) - 0.25, l0 = c.g * 0.8, N = 22, P = []; for (let i = 0; i <= N; i++) { const a = a0 + (i / N) * (0.3 + 0.16 * c.s); if (a < 0.005 || a > 0.97) continue; const p = en(a, l0 * tramo(a, 0, 0.4) + 0.42 * tramo(a, 0.02, 0.4) * sin(a * 9 + c.f - t * 1.5), 0), e = sin((i / N) * PI); P.push([p.x, p.y, (1 + p.w * 0.035) * e, vis(a) * (1 - tramo(a, 0.7, 0.95)) * e]); }
    for (let i = 1; i < P.length; i++) { const p = P[i - 1], q = P[i], v = (p[3] + q[3]) * 0.5 * al * oro; if (v < 0.02) continue; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.lineCap = "butt"; g.strokeStyle = `rgba(255,226,130,${0.16 * v})`; g.lineWidth = (p[2] + q[2]) * 2.4; g.stroke(); g.strokeStyle = `rgba(255,250,226,${0.8 * v})`; g.lineWidth = (p[2] + q[2]) * 0.5; g.stroke(); } } g.restore();
  // las chispas y las burbujitas que lleva dentro
  const m = Math.round((30 + 130 * F) * (0.25 + 0.75 * oro)); for (const c of carga("chispa", m, semilla + 1)) { const a = (c.z + (t / vida) * 1.25) % 1, v = vis(a) * (1 - tramo(a, 0.75, 1)) * al; if (v <= 0.02) continue; const p = en(a, c.g * 1.35 + 0.2 * sin(t * 4 + c.f), 0), br = 0.55 + 0.45 * sin(t * 9 * (0.5 + c.s) + c.f); if (c.s > 0.86) burbuja(g, p.x, p.y, (5 + p.w * 0.075) * (0.7 + c.q), { al: v }); else chispa(g, p.x, p.y, (1.3 + 2.6 * c.s * c.s + p.w * 0.006) * (0.7 + 0.5 * br), v * (0.4 + 0.6 * br)); }
  const f = en(min(1, fr), 0, 0); return { punta: [f.x, f.y], en: (a, l = 0) => { const p = en(a, l, 0); return [p.x, p.y, p.w]; } };
}

// Una nubecita suelta (un cubo que se hace nube, el resto de una bocanada). u: 0 recién hecha, apretada · 1 se abrió y ya no está.
export function nube(g, { x = 540, y = 960, r = 130, u = 0.3, va = [0, -160], t = 0, oro = 1, claro = 0, chispas = 12, al = 1, semilla = 1 } = {}) {
  if (u >= 1 || al <= 0) return; const e = 1 - (1 - u) ** 2, X = x + va[0] * e, Y = y + va[1] * e, C = [], o = (1 - tramo(u, 0.35, 1)) * al;
  C.push({ x: X, y: Y, r: r * mez(0.95, 1.7, e), rl: r * mez(1.1, 2.1, e), v: 6, o: 0.7 * mez(0.3, 1, oro), q: 0.56, k: -1 }); for (const c of carga("nube", 9, semilla)) { const d = r * (c.r / 0.74) * mez(0.4, 1.15, e), a = c.a + t * 0.25 * c.g; C.push({ x: X + cos(a) * d * 1.2, y: Y + sin(a) * d * 0.75, r: r * (0.62 + 0.4 * c.s) * mez(0.85, 1.4, e), giro: c.f + t * 0.5 * c.g, v: floor(c.s * 6), o: 0.56 * mez(0.4, 1, oro), q: 0.5 + 0.06 * c.q - 0.06 * sin(a), k: c.q }); }
  C.sort((a, b) => a.k - b.k); if (oro > 0.3) resplandor(g, X, Y, r * 2.6, 0.45 * o); pintaCopos(g, C, { oro, al: o, claro, detalle: 60000 });
  for (const c of carga("chispa", chispas, semilla + 4)) { const d = r * (0.3 + 1.5 * c.s) * mez(0.5, 1.6, e), a = c.a + 0.4 * sin(t + c.f); chispa(g, X + cos(a) * d, Y + sin(a) * d * 0.8 - 30 * e, (1.5 + 2.5 * c.s) * (0.7 + 0.3 * sin(t * 8 + c.f)), min(1, o * 1.6) * oro * (1 - tramo(u, 0.7, 1))); }
}
// La nube que se viene encima y lo llena todo de oro. u: 0 un punto en (x, y) · 1 la pantalla entera, del oro de la gelatina.
export function llenaDeOro(g, { x = 540, y = 960, u = 0.5, t = 0, al = 1, semilla = 1 } = {}) {
  if (u <= 0) return; const C = [], V = aLaVista(g), D = hypot(V[2] - V[0], V[3] - V[1]); resplandor(g, x, y, D * mez(0.15, 1, u), 0.8 * al * min(1, u * 3));
  for (const c of carga("frente", 46, semilla)) { const a = lim(u * 1.5 - c.z * 0.5), z = 1 - 0.86 * a, e = a <= 0 ? 0 : (1 / z - 1) / 6.14, d = (0.1 + 0.9 * c.r / 0.74) * D * 0.6 * e, an = c.a + 0.25 * sin(t * 0.8 + c.f); if (e <= 0.003) continue; C.push({ x: x + cos(an) * d, y: y + sin(an) * d, r: D * (0.03 + 0.3 * e) * (0.75 + 0.6 * c.s), giro: c.f + c.g * (1.4 * a + t * 0.2), v: floor(c.s * 6), o: mez(0.3, 0.58, lim(e * 5)) * lim(a * 8), q: 0.52 + 0.07 * c.q + 0.1 * (1 - c.r / 0.74), k: c.r * 2 + c.q }); }
  C.sort((a, b) => b.k - a.k); const e0 = (1 / (1 - 0.86 * lim(u * 1.5 - 0.1)) - 1) / 6.14; C.unshift({ x, y, r: D * (0.05 + 0.5 * e0), v: 6, o: 0.8, q: 0.58 }); const v = tramo(u, 0.72, 1); if (v > 0) { g.save(); g.globalAlpha *= v * al; g.fillStyle = "#F6A61F"; g.fillRect(V[0], V[1], V[2] - V[0], V[3] - V[1]); g.restore(); } pintaCopos(g, C, { al });
  for (const c of carga("chispa", 60, semilla + 2)) { const a = (c.z + t * 0.5) % 1, d = D * 0.7 * a * a * u; chispa(g, x + cos(c.a) * d, y + sin(c.a) * d, 2 + 7 * a * u, al * lim(a * 5) * (1 - a) * u); }
}

// ---------------------------------------------------------------- gotas, burbujas y el cambio de grasa a gas
// La gota enorme: el mismo oro translúcido, pero líquido: se mece entera. punta: 0 redonda · 1 con pico arriba.
export function gotaGrasa(g, { x = 540, y = 960, r = 260, t = 0, meneo = 1, punta = 0, luz = 1, halo = 1, al = 1, semilla = 1 } = {}) {
  const fase = (semilla * 2.399) % TAU, c = formaGlobo({ x, y, r, lleno: 1, t: t * 1.5, luz, fase, gota: true, meneo: 1.6 * meneo, punta, inc: 0, amp: 0 }), E = escala(g), an = c.m * 2 + 8, paso = max(2 / E, an / 560), n = Math.ceil(an / paso), b = bufer(n, n), x0 = x - an / 2, y0 = y - an / 2; pintaGlobo(b, c, x0, y0, paso, n, n, true);
  g.save(); g.globalAlpha *= al; if (halo) resplandor(g, x, y, r * 2.1, 0.6 * halo); g.save(); g.clip(c.camino); vuelca(g, b, n, n, x0, y0, paso); const z = azar(semilla * 7 + 2); for (let i = 0; i < 9; i++) { const f = z(), bx = (z() - 0.5) * 1.1, s = (0.02 + 0.05 * z() ** 2) * r, v = 0.1 + 0.08 * z(), q = (t * v + f) % 1, yy = sqrt(1 - bx * bx) * 0.8; burbuja(g, x + (bx + 0.03 * sin(t * 2.6 + i)) * r, y + mez(yy, -yy, q) * r, s, { al: min(1, q * 7, (1 - q) * 7), tono: "dentro" }); } g.restore();
  g.lineWidth = max(1.5, r * 0.009); g.strokeStyle = "rgba(255,240,186,0.6)"; g.stroke(c.camino); g.restore(); return { radio: c.rr, contorno: c.camino };
}
// Una gotita de agua, limpia y azul. punta: 1 cayendo · 0 flotando.
export function gotaAgua(g, { x = 540, y = 960, r = 26, punta = 1, t = 0, al = 1 } = {}) {
  if (al <= 0) return; g.save(); g.globalAlpha *= al; resplandor(g, x, y, r * 4.2, 0.75, "90,180,255"); g.translate(x, y); const q = 0.06 * sin(t * 8); g.scale(1 + q, 1 - q); const h = r * (1 + 1.15 * punta), c = g.createRadialGradient(r * 0.25, r * 0.4, 0, 0, 0, r * 1.5); c.addColorStop(0, "#DDF3FF"); c.addColorStop(0.35, "#6CB8FF"); c.addColorStop(0.75, "#2C78E0"); c.addColorStop(1, "#1B4FA8");
  g.beginPath(); g.moveTo(0, -h); g.bezierCurveTo(r * 0.3, -h * 0.72, r, -r * 0.55, r, 0); g.bezierCurveTo(r, r * 0.56, r * 0.56, r, 0, r); g.bezierCurveTo(-r * 0.56, r, -r, r * 0.56, -r, 0); g.bezierCurveTo(-r, -r * 0.55, -r * 0.3, -h * 0.72, 0, -h); g.closePath(); g.fillStyle = c; g.fill(); g.lineWidth = r * 0.07; g.strokeStyle = "rgba(220,245,255,0.7)"; g.stroke();
  g.fillStyle = "rgba(255,255,255,0.92)"; g.beginPath(); g.ellipse(-r * 0.4, -r * 0.3, r * 0.15, r * 0.3, 0.45, 0, 6.28); g.fill(); g.restore();
}
// Un montoncito de burbujas apretadas (colocadas una vez, empujándose).
const MONTON = {}; function monton(n, semilla) { return (MONTON[`${n}-${semilla}`] ??= (() => { const z = azar(semilla * 19 + n), P = Array.from({ length: n }, (_, i) => ({ x: (z() - 0.5) * 2, y: (z() - 0.5) * 2, r: 0.5 + 0.9 * z() ** 2.2, f: z() * TAU, k: z() })); for (let v = 0; v < 140; v++) { for (const p of P) { p.x *= 0.975; p.y *= 0.975; } for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) { const a = P[i], b = P[j], dx = b.x - a.x, dy = b.y - a.y, d = hypot(dx, dy) || 1e-3, q = (a.r + b.r) * 0.9 - d; if (q > 0) { const w = (q / d) * 0.5; a.x -= dx * w; a.y -= dy * w; b.x += dx * w; b.y += dy * w; } } } const m = max(...P.map((p) => hypot(p.x, p.y) + p.r)); for (const p of P) { p.x /= m; p.y /= m; p.r /= m; } return P.sort((a, b) => a.k - b.k); })()); }
// Burbujas sueltas: amontonadas en un círculo, o en fila por un camino [[x, y], …] (la fila ocupa de `desde` a `hasta`, 0…1).
export function burbujas(g, { x = 540, y = 960, r = 200, n = 26, t = 0, camino, desde = 0, hasta = 1, ancho = 60, tam = 1, halo = 1, al = 1, semilla = 1 } = {}) {
  const S = []; if (!camino) { if (halo) resplandor(g, x, y, r * 1.9, 0.55 * halo * al); for (const p of monton(n, semilla)) S.push([x + (p.x + 0.045 * sin(t * 2.1 + p.f)) * r, y + (p.y + 0.055 * sin(t * 1.7 + p.f * 2)) * r, p.r * r * tam * (1 + 0.05 * sin(t * 3 + p.f))]); }
  else { const C = suaviza(camino, 12), L = [0]; for (let i = 1; i < C.length; i++) L.push(L[i - 1] + hypot(C[i].x - C[i - 1].x, C[i].y - C[i - 1].y)); const T = L[L.length - 1], en = (v) => { const s = v * T; let i = 1; while (i < L.length - 1 && L[i] < s) i++; const f = (s - L[i - 1]) / (L[i] - L[i - 1] || 1), a = C[i - 1], b = C[i], l = L[i] - L[i - 1] || 1; return [mez(a.x, b.x, f), mez(a.y, b.y, f), -(b.y - a.y) / l, (b.x - a.x) / l]; };
    for (const c of carga("fila", n, semilla)) { const v = desde + (hasta - desde) * c.z; if (v < 0 || v > 1) continue; const p = en(v), o = (c.g * 0.5 + 0.25 * sin(t * 2.3 + c.f)) * ancho, s = ancho * (0.12 + 0.3 * c.s * c.s) * tam * min(1, v * 14 + 0.2, (1 - v) * 14 + 0.2); S.push([p[0] + p[2] * o, p[1] + p[3] * o, s]); } if (halo) for (let i = 0; i < 6; i++) { const v = desde + ((hasta - desde) * (i + 0.5)) / 6; if (v > 0 && v < 1) { const p = en(v); resplandor(g, p[0], p[1], ancho * 2.4 + (T * abs(hasta - desde)) / 9, 0.28 * halo * al); } } }
  for (const b of S) burbuja(g, b[0], b[1], b[2], { al }); return S;
}
// El géiser: sale de un punto, sube, se abre y llena la pantalla; unas suben y otras se vienen encima. u: hasta dónde llegó.
export function geiser(g, { x = 540, y = 1150, u = 1, t = 0, n = 250, tam = 1, vapor = 1, halo = 1, al = 1, semilla = 1 } = {}) {
  if (u <= 0) return; const S = [], vida = 2.6, fr = u * 1.15, alto = y + 320; if (halo) { resplandor(g, x, y - 260 * u, 760 * min(1, u * 1.6 + 0.2), 0.7 * halo * al); resplandor(g, x, y - 800 * u, 1300 * u, 0.6 * halo * al); }
  if (vapor) { const C = []; for (const c of carga("vapor", 30, semilla)) { const a = (c.z + t / vida) % 1, v = lim((fr - a) * 7) * lim(a * 25) * (1 - tramo(a, 0.5, 1)); if (v > 0) C.push({ x: x + c.g * (20 + 420 * a) + 30 * a * sin(t * 1.6 + c.f), y: y - alto * (1 - (1 - a) ** 1.5), r: (40 + 330 * a) * (0.7 + 0.5 * c.s), d: PI / 2, rl: (40 + 330 * a) * (0.9 + 0.5 * c.s + (1 - a) ** 4), giro: c.f + c.g * (a * 2 + t * 0.3), v: floor(c.s * 6), o: 0.5 * v * vapor, q: 0.5 + 0.12 * (1 - a) + 0.05 * c.q, k: c.q }); } C.sort((a, b) => a.k - b.k); pintaCopos(g, C, { al, detalle: 90000 }); }
  for (const c of carga("geiser", n, semilla)) { const a = (c.z + t / vida) % 1, v = lim((fr - a) * 8) * lim(a * 30) * lim((1 - a) * 6); if (v <= 0.02) continue; const R = (17 + 92 * c.s ** 2.2) * tam, me = 14 * sin(t * 2.2 + c.f);
    if (c.q + 0.5 < 0.6) S.push([x + c.g * (34 + 650 * a ** 1.1) + me, y - alto * (0.72 + 0.5 * ((c.f * 7) % 1)) * (1 - (1 - a) ** 1.5), R * (0.2 + 0.8 * tramo(a, 0, 0.45)), v, a + c.s * 0.4]);
    else { const d = 50 + 1300 * a ** 1.35; S.push([x + cos(c.a) * d * 0.72 + me, y + sin(c.a) * d * (sin(c.a) > 0 ? 0.8 : 1), R * (0.2 + 1.8 * a ** 1.3), v, a * 1.4 + c.s * 0.4]); } }
  S.sort((a, b) => a[4] - b[4]); for (const b of S) burbuja(g, b[0], b[1], b[2], { al: b[3] * al });
}
// El fogonazo cálido. e: 0…1, crece de golpe y se va.
export function fogonazo(g, { x = 540, y = 960, e = 0.3, r = 1500, al = 1 } = {}) {
  if (e <= 0 || e >= 1) return; const f = min(1, e / 0.16) * (1 - tramo(e, 0.24, 0.9)), V = aLaVista(g), R = r * (0.4 + 0.6 * min(1, e / 0.3)), v = tramo(e, 0.25, 0.8), W = V[2] - V[0], H = V[3] - V[1];
  g.save(); g.globalAlpha *= al; g.globalCompositeOperation = "screen"; const q = g.createRadialGradient(x, y, 0, x, y, R), c = (a, b, al2) => `rgba(${[0, 1, 2].map((i) => Math.round(mez(a[i], b[i], v))).join(",")},${al2 * f})`; q.addColorStop(0, c([255, 252, 236], [255, 196, 90], 1)); q.addColorStop(0.22, c([255, 236, 176], [255, 168, 50], 1)); q.addColorStop(0.55, c([255, 186, 70], [230, 110, 16], 0.85)); q.addColorStop(1, c([235, 120, 20], [150, 50, 0], 0.5)); g.fillStyle = q; g.fillRect(V[0], V[1], W, H);
  const d = r * 0.8 * (1 - (1 - e) ** 2.4); for (const [w, a] of [[120, 0.1], [60, 0.16], [16, 0.5]]) { g.lineWidth = w * (1 - e); g.strokeStyle = `rgba(255,222,140,${a * (1 - e) * min(1, e * 8)})`; g.beginPath(); g.arc(x, y, d, 0, 6.28); g.stroke(); } g.restore();
}
// La corona de gotitas: lo que salta cuando algo de oro se va de golpe por un punto (*plop*). u: 0…1.
export function corona(g, { x = 540, y = 1000, r = 330, n = 17, u = 0.3, al = 1, semilla = 1 } = {}) {
  if (u <= 0 || u >= 1) return; const z = azar(semilla * 23 + n), e = 1 - (1 - u) ** 2.6; resplandor(g, x, y, r * 1.5, 0.9 * (1 - u) * al); g.save(); g.globalAlpha *= (1 - u) ** 1.5 * al; for (const [w, a] of [[34, 0.14], [18, 0.22], [5, 0.9]]) { g.lineWidth = w * (1 - u); g.strokeStyle = `rgba(255,212,110,${a})`; g.beginPath(); g.ellipse(x, y, r * 0.72 * e, r * 0.72 * e * 0.9, 0, 0, 6.28); g.stroke(); } g.restore();
  for (let i = 0; i < n; i++) { const a = ((i + 0.7 * (z() - 0.5)) / n) * TAU - PI / 2, d = r * (0.72 + 0.55 * z()) * e, s = r * (0.03 + 0.055 * z()) * (1 - tramo(u, 0.55, 1)) * min(1, u * 9), vx = cos(a), vy = sin(a), es = 1 + 0.9 * (1 - u) ** 3; bola(g, x + vx * d, y + vy * d * 0.9 + r * 0.9 * u * u, s, "grasa", al, es, 1 / sqrt(es), a); }
}
// De grasa a gas. u lleva todo: 0–.46 llega el oxígeno y gira cada vez más rápido · .46 fogonazo · .5 cae UNA gotita de agua y se
// va · .54–1 el géiser llena la pantalla. Cada parte se puede llevar aparte (0…1): junta, destello, agua, gas.
export function transforma(g, { u = 0, t = 0, x = 540, y = 900, r = 240, pares = 9, junta = tramo(u, 0, 0.46), destello = lim((u - 0.44) / 0.2), agua = lim((u - 0.5) / 0.3), gas = lim((u - 0.54) / 0.46), aguaA = [770, 1390], burbujasN = 250, semilla = 1 } = {}) {
  const j = junta, vivo = destello < 0.2, D = [], z = azar(semilla * 41 + pares), cerca = 1 - tramo(j, 0.8, 1);
  if (gas > 0) geiser(g, { x, y: y + 120, u: gas, t, n: burbujasN, semilla });
  if (vivo) { const tb = 1 + 0.014 * j * sin(t * 42), e = (1 - 0.22 * tramo(j, 0.75, 1)) * tb; D.push({ z: 0, dibuja: () => { resplandor(g, x, y, r * (2 + 1.6 * j * j), 0.35 + 0.65 * j * j); gotaGrasa(g, { x, y, r: r * e, t: t * (1 + j), meneo: 0.55 + 0.75 * j, luz: 1 + 0.5 * j * j, halo: 0, semilla }); } }); }
  if (vivo && j > 0) for (let i = 0; i < pares; i++) { const k3 = i % 3, inc = [-0.42, 0.5, 1.35][k3], lle = tramo(j, 0.02 + 0.035 * i, 0.3 + 0.035 * i), R = mez(1350, r * (1.62 + 0.16 * k3), 1 - (1 - lle) ** 2) * (0.12 + 0.88 * cerca), a0 = ((floor(i / 3) + k3 / 3) / Math.ceil(pares / 3)) * TAU + z() * 0.3, an = (q) => a0 + (0.5 * q + 3.4 * q ** 3) * TAU + t * 0.5, P = (a) => { const X = cos(a) * R, Y = sin(a) * R * 0.34; return [x + X * cos(inc) - Y * sin(inc), y + X * sin(inc) + Y * cos(inc), sin(a)]; }, a = an(j), p = P(a), s = r * 0.185 * (1 + 0.28 * p[2]) * (0.6 + 0.4 * cerca), vel = lle * lim(j * j * 1.3);
    D.push({ z: -p[2], dibuja: () => { if (vel > 0.05) { const A = [], B = [], lg = 1.35 * vel; for (let m = 0; m <= 12; m++) { const c = P(a - (m / 12) * lg), d = P(a - (m / 12) * lg - 0.02), l = hypot(c[0] - d[0], c[1] - d[1]) || 1, w = s * 1.15 * (1 - m / 12) ** 0.7; A.push([c[0] - ((c[1] - d[1]) / l) * w, c[1] + ((c[0] - d[0]) / l) * w]); B.unshift([c[0] + ((c[1] - d[1]) / l) * w, c[1] - ((c[0] - d[0]) / l) * w]); } const e = P(a - lg), q = g.createLinearGradient(p[0], p[1], e[0], e[1]); q.addColorStop(0, `rgba(120,222,255,${0.75 * lim(vel * 1.6)})`); q.addColorStop(1, "rgba(60,170,240,0)"); g.fillStyle = q; g.beginPath(); for (const c of [...A, ...B]) g.lineTo(c[0], c[1]); g.closePath(); g.fill(); } oxigeno(g, { x: p[0], y: p[1], r: s, ang: a * 1.7 + i, al: min(1, lle * 9) }); } }); }
  k.deLejosACerca(D); fogonazo(g, { x, y, e: destello });
  let gota; if (agua > 0) { const c = min(1, agua / 0.62), q = c * c, f = tramo(agua, 0.55, 1); gota = [mez(x, aguaA[0], 0.25 * q + 0.75 * f), mez(y + r * 0.25, aguaA[1], min(1, q * 0.9 + 0.1 * f)) + 12 * f * sin(t * 2.4)]; gotaAgua(g, { x: gota[0], y: gota[1], r: 30 * min(1, agua * 7), punta: lim(c * 1.4 - 0.2) * (1 - f), t }); }
  return { agua: gota };
}

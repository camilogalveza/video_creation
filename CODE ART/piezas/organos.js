// El cuerpo de vidrio y lo que lleva dentro (rayos X): la firma de Código Fit. Todo se esculpe al usarlo por primera vez (1 s, más o
// menos) y queda guardado. Todo es función de sus parámetros y de t (en segundos).
//   import { cuerpoVidrio, vidrio, organos, pulmones, corazon, esofago, costillas, respira, RUTAS, enRuta, CAJAS, encuadra } from "#piezas/organos.js";
//
// COORDENADAS DEL CUERPO: las de cuerpo-medidas.js. Origen, el centro de la cadera; y hacia abajo; 1500 de alto (coronilla −755, boca −560,
// hombros ±190,−425, suelo 745). Los órganos, las rutas y las cajas están en ellas: ya caen en su sitio dentro del cuerpo.
//
// EL CUERPO, DE FRENTE Y DE PIE
//   const p = cuerpoVidrio(g, { x: 540, y: 1290, e: 1.5, t, dentro: (g) => organos(g, { t }) });
//     x, y: dónde va la cadera · e: escala (1 = 1500 px de alto) · al: 0 a 1 · dentro(g): lo de dentro, en coordenadas del cuerpo; se recorta
//     solo y queda bajo los reflejos · borde: un color de PAL o "#rrggbb", o [izquierda, derecha] (sin él, celeste y lima)
//     brazo: { lado: −1 (izquierda de la pantalla) o 1, flex: 0 a 1 (sube y saca bíceps), infla: 0 a 1 (el bíceps se hincha de oro; hasta 1,15
//     en un rebote) } · cara: 0 (lisa) a 1, o { al, mira: [x, y] de −1 a 1, animo: 1 sonríe, −1 se apena, abre: 0 a 1 }: ojos y boca de luz
//     Devuelve en pantalla { boca, frente, garganta, pecho, panza, muslo, biceps, codo, mano }, cada uno { x, y } (el brazo, en su pose).
//
// CUALQUIER SILUETA, DE VIDRIO (el personaje en cualquier pose, de lado, un brazo, una taza)
//   vidrio(g, (g) => silueta(g, op), { dentro: (g) => organos(g, { t, vista: "lado" }), cuerpo: { x, y, e, mira: 1 } });
//     mascara(g): rellena la silueta; la pinta donde esté g · dentro(g): va donde esté g o, con cuerpo, en coordenadas del cuerpo (mira: −1,
//     mirando a la izquierda) · partes: [(g) => …], lo que va por delante (un brazo sobre el pecho), para que se le vea el borde · al, borde
//     velo: 0 a 1, cuánto apaga el fondo (0,5) · leche: cuánto cuerpo tiene el vidrio (1)
//
// LO DE DENTRO (en coordenadas del cuerpo; vista: "frente", o "lado" mirando a la derecha)
//   organos(g, { t, aire, vista, pulmones: {…}, corazon: {…}, esofago: {…}, costillas: {…} })   todo en su sitio; false quita uno
//   pulmones(g, { aire: respira(t), luz: 0.7, sale: 0, color: "#FFB81F", t, vista, al })   aire: 0 vacíos, 1 llenos · luz: 0 a 1, los bronquios se
//     encienden del centro a las puntas, como dos árboles · sale: 0 a 1, la luz sube por la tráquea y llega a la boca · color: fijo, no animado
//   corazon(g, { late: 1, ppm: 72, t, vista, al })   late: con cuánta fuerza · esofago(g, { vista, al }) · costillas(g, { aire, al }), con la columna
//
// LOS CAMINOS Y LA CÁMARA
//   const q = enRuta(RUTAS.frente.pancaABoca, u);   u: 0 a 1, a paso parejo; { x, y, ang } en coordenadas del cuerpo, para usar en dentro(g)
//     RUTAS.frente: pancaABrazo (sigue la pose: enRuta(ruta, u, brazo)), pancaAFrente, pancaABoca, pancaAPierna · RUTAS.lado: pancaABoca, pancaAtras
//   g.save(); encuadra(g, CAJAS.pulmones, [90, 520, 900, 800]); pulmones(g, { t }); g.restore();   la cámara en una caja [x, y, ancho, alto]
import { Path2D, PathOp } from "@napi-rs/canvas";
import * as k from "#kit";
import { BRAZO } from "#piezas/cuerpo-medidas.js";
import { PAL, contornoTubo, paleta, rgb, suaviza, tubo, volumen } from "#piezas/pintura.js";

const { mez } = k, F32 = (n) => new Float32Array(n), acota = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), rampa = (v, a, b) => { const u = acota((v - a) / (b - a)); return u * u * (3 - 2 * u); };

// ================================================================ esculpir: de una forma a una lámina con volumen
// Un campo es un Float32Array de w × h. Una forma se infla como un globo (infla), se le suman relieves y se ilumina píxel
// a píxel. Se hace una vez, la primera que se usa, y queda guardado como imagen.
// lo que pinta f(g) en blanco, como campo de 0 a 1
function campo(w, h, f) { const c = k.lienzo(w, h), g = c.getContext("2d"); g.fillStyle = g.strokeStyle = "#fff"; g.lineCap = g.lineJoin = "round"; f(g); return alfas(g, w, h); }
function alfas(g, w, h) { const d = g.getImageData(0, 0, w, h).data, r = F32(w * h); for (let i = 0; i < r.length; i++) r[i] = d[i * 4 + 3] / 255; return r; }
function borroso(f, w, h, r, pasadas = 2) {
  r = Math.round(r); if (r < 1) return f; let a = f, b = F32(w * h); const n = 1 / (2 * r + 1);
  for (let p = 0; p < pasadas; p++) {
    const c = F32(w * h);
    for (let y = 0; y < h; y++) { const o = y * w; let s = 0; for (let x = -r; x <= r; x++) s += a[o + acota(x, 0, w - 1)]; for (let x = 0; x < w; x++) { b[o + x] = s * n; s += a[o + Math.min(w - 1, x + r + 1)] - a[o + Math.max(0, x - r)]; } }
    for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += b[acota(y, 0, h - 1) * w + x]; for (let y = 0; y < h; y++) { c[y * w + x] = s * n; s += b[Math.min(h - 1, y + r + 1) * w + x] - b[Math.max(0, y - r) * w + x]; } }
    a = c;
  }
  return a;
}
// infla(D): D vale 1 dentro y 0 en el borde y en los surcos. Da u (una membrana hinchada, clavada a 0 en los ceros): la
// altura es √u, redonda como un tubo o una almohada. plano: cuánto se aplana lo ancho (0, nada). finas: vueltas del nivel fino.
function infla(D, w, h, plano = 0, finas = 16, medias = 30) {
  const niv = [{ D, w, h }];
  while (Math.min(w, h) > 20) { const W = w >> 1, H = h >> 1, E = F32(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = 2 * y * w + 2 * x; E[y * W + x] = Math.min(D[i], D[i + 1], D[i + w], D[i + w + 1]); } D = E; w = W; h = H; niv.push({ D, w, h }); }
  let U = null, pw = 0, ph = 0;
  for (let n = niv.length - 1; n >= 0; n--) {
    const { D, w, h } = niv[n], s = 2 ** n, V = F32(w * h), c = 2 * s * s, q = 1 / (4 + plano * s * s);
    if (U) for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { if (D[y * w + x] < 0.5) continue; const X = acota((x - 0.5) / 2, 0, pw - 1.001), Y = acota((y - 0.5) / 2, 0, ph - 1.001), a = X | 0, b = Y | 0, u = X - a, v = Y - b, i = b * pw + a; V[y * w + x] = (U[i] * (1 - u) + U[i + 1] * u) * (1 - v) + (U[i + pw] * (1 - u) + U[i + pw + 1] * u) * v; }
    const it = n === niv.length - 1 ? 120 : n === 0 ? finas : medias, om = n === 0 ? 1.35 : 1.6;
    for (let k = 0; k < it * 2; k++) for (let y = 1; y < h - 1; y++) for (let x = 1 + ((y + k) & 1), i = y * w + x; x < w - 1; x += 2, i += 2) if (D[i] >= 0.5) V[i] += om * ((V[i - 1] + V[i + 1] + V[i - w] + V[i + w] + c) * q - V[i]);
    U = V; pw = w; ph = h;
  }
  return U;
}
const raiz = (U, f = 1) => { const r = F32(U.length); for (let i = 0; i < r.length; i++) r[i] = f * Math.sqrt(Math.max(0, U[i])); return r; };
// la pendiente de un campo de alturas, sumada a la que ya haya: P = { x, y }
function pendiente(Z, w, h, f = 1, P = { x: F32(w * h), y: F32(w * h) }) { for (let y = 1; y < h - 1; y++) for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) { P.x[i] += f * 0.5 * (Z[i + 1] - Z[i - 1]); P.y[i] += f * 0.5 * (Z[i + w] - Z[i - w]); } return P; }
// lija: quita los escalones de las uniones
function lija(Z, w, h) { const q = Z.slice(); for (let y = 1; y < h - 1; y++) for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) { const a = q[i - 1], b = q[i + 1], c = q[i - w], d = q[i + w]; if (q[i] > -900 && a > -900 && b > -900 && c > -900 && d > -900) Z[i] = 0.4 * q[i] + 0.15 * (a + b + c + d); } return Z; }
// dos alturas que se funden con una curva de radio q
const funde = (a, z, q) => { if (a < -900) return z; if (z < -900) return a; const d = Math.max(q - Math.abs(a - z), 0) / q; return Math.max(a, z) + d * d * q * 0.25; };

// Una curva cerrada y suave por unos puntos [x, y].
function cerrada(P) { const n = P.length, q = (i) => P[(i + n) % n]; let s = `M${P[0]}`; for (let i = 0; i < n; i++) { const a = q(i - 1), b = q(i), c = q(i + 1), d = q(i + 2); s += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (d[0] - b[0]) / 6} ${c[1] - (d[1] - b[1]) / 6} ${c}`; } return new Path2D(s + "Z"); }
const doble = (P) => [...P, ...P.slice().reverse().filter(([x]) => Math.abs(x) > 0.5).map(([x, y]) => [-x, y])];
const ESPEJO = { a: -1, b: 0, c: 0, d: 1, e: 0, f: 0 };
const une = (...ps) => ps.reduce((a, b) => (a ? a.op(b, PathOp.Union) : new Path2D(b)), null), girada = (p, m) => { const q = new Path2D(); q.addPath(p, m); return q; };

// ================================================================ el cuerpo, de frente
// Coordenadas: las de cuerpo-medidas.js (origen, el centro de la cadera; 1500 px de alto). Media figura, x > 0; la otra, en espejo.
const CUERPO = {
  tronco: cerrada(doble([[0, -532], [44, -532], [49, -518], [56, -505], [68, -494], [88, -484], [114, -476], [148, -469], [182, -462], [204, -446], [210, -412], [200, -375], [189, -345], [180, -312], [171, -280], [160, -247], [148, -214], [139, -184], [138, -152], [145, -114], [154, -72], [161, -30], [164, 10], [158, 50], [128, 78], [70, 72], [22, 60], [0, 52]])),
  cuello: cerrada(doble([[0, -575], [44, -575], [47, -548], [46, -522], [38, -486], [0, -470]])),
  cabeza: cerrada(doble([[0, -757], [25, -754], [48, -745], [68, -729], [83, -706], [91, -678], [92, -650], [91, -622], [88, -597], [82, -573], [71, -550], [53, -530], [28, -517], [0, -513]])),
  oreja: cerrada([[86, -658], [95, -665], [103, -660], [105, -643], [99, -625], [92, -612], [85, -616]]),
  pierna: cerrada([[84, -60], [128, -58], [157, -28], [166, 12], [169, 60], [167, 118], [161, 180], [153, 238], [145, 292], [140, 326], [140, 352], [140, 378], [146, 412], [151, 452], [149, 496], [141, 548], [131, 602], [124, 650], [122, 676], [125, 692], [120, 714], [84, 714], [78, 690], [79, 668], [76, 640], [68, 592], [56, 542], [47, 496], [44, 454], [47, 414], [50, 386], [47, 360], [46, 334], [44, 304], [37, 264], [27, 212], [17, 152], [9, 98], [4, 54], [14, 6], [46, -40]]),
  pie: cerrada([[84, 676], [80, 698], [77, 716], [76, 732], [84, 743], [104, 746], [128, 746], [148, 741], [156, 730], [150, 716], [138, 702], [127, 688], [121, 676]]),
  dedo5: cerrada([[140, 734], [142, 726], [148, 725], [153, 729], [152, 737], [147, 742], [142, 740]]), dedo4: cerrada([[128, 737], [130, 728], [136, 727], [141, 731], [141, 739], [137, 745], [131, 744]]), dedo3: cerrada([[114, 738], [116, 729], [123, 727], [129, 732], [129, 741], [124, 748], [117, 747]]), dedo2: cerrada([[99, 738], [101, 728], [109, 726], [115, 732], [115, 743], [109, 750], [102, 748]]), dedo1: cerrada([[74, 734], [77, 724], [88, 721], [98, 726], [100, 738], [96, 749], [84, 751], [76, 746]]),
};
// Los músculos de delante: sus contornos (media figura). Dan el relieve del vidrio.
const MUSCULOS = {
  pecho: [[[7, -444], [40, -455], [86, -452], [130, -441], [168, -414], [189, -388], [177, -362], [156, -342], [118, -326], [70, -319], [28, -322], [9, -338], [6, -392]]],
  abdomen: [[[5, -318], [26, -316], [46, -300], [52, -286], [28, -282], [6, -283]], [[5, -278], [30, -277], [54, -280], [55, -258], [51, -240], [28, -237], [6, -238]], [[5, -232], [28, -231], [51, -234], [52, -212], [48, -192], [27, -188], [6, -189]], [[5, -183], [26, -182], [47, -186], [47, -150], [41, -110], [28, -62], [14, -24], [6, -22], [5, -100]]],
  cuadriceps: [[[104, -12], [121, 40], [128, 110], [125, 190], [113, 262], [101, 314], [90, 314], [80, 262], [74, 190], [76, 110], [87, 40]], [[136, 20], [155, 62], [161, 118], [157, 180], [149, 242], [139, 298], [126, 324], [110, 318], [118, 264], [130, 192], [134, 112]], [[60, 176], [70, 220], [78, 268], [87, 312], [78, 334], [60, 331], [48, 305], [45, 268], [49, 222]]],
  pantorrilla: [[[60, 392], [66, 420], [73, 466], [75, 518], [70, 562], [59, 545], [50, 505], [46, 460], [49, 418]], [[128, 390], [141, 412], [149, 450], [147, 498], [138, 546], [126, 568], [121, 520], [122, 466], [122, 420]]],
};

// El brazo es paramétrico: un solo tubo que pasa por hombro, codo, muñeca y palma, con su perfil [a lo largo, hacia fuera,
// hacia dentro, cuánto sobresale], el bíceps encima y la mano, que se cierra en puño.
const HOM = [190, -425], LB = BRAZO.humero, LA = BRAZO.antebrazo;
const PERFIL = (() => { const L = [[0, 40, 41, 1], [35, 44, 43, 1], [65, 43, 40, 1], [95, 40, 37, 1], [130, 38, 36, 1], [170, 37, 35.5, 1], [205, 36, 35, 1], [235, 36, 35.5, 1], [265, 38.5, 37, 1], [295, 40.5, 38, 1], [325, 39.5, 37, 1], [358, 35, 33, 1], [390, 29, 28, 0.98], [425, 24, 24, 0.95], [450, 23, 23, 0.9], [470, 25.5, 26, 0.78], [488, 27.5, 27.5, 0.72], [505, 26, 26, 0.68]], c = [1, 2, 3].map((j) => k.curva(L.map((p) => [p[0], p[j]]))); return c.map((q) => Float32Array.from({ length: 507 }, (_, s) => q(Math.min(505, s)))); })();
const enPerfil = (j, s) => { const i = s | 0, T = PERFIL[j]; return T[i] + (T[i + 1] - T[i]) * (s - i); };
// flex: 0, el brazo cuelga; 1, doblado, sacando bíceps. infla: el bíceps se hincha (0 a 1, y un poco más en un rebote).
function poseBrazo({ flex = 0, infla = 0, hombro, codo } = {}) {
  const u = k.suave(acota(flex)), r = Math.PI / 180, dir = (t) => [Math.sin(t), Math.cos(t)], lat = (t) => [Math.cos(t), -Math.sin(t)], mas = (P, s, d, t, l) => [P[0] + s * d[0] + t * l[0], P[1] + s * d[1] + t * l[1]];
  const th = (hombro ?? mez(15, 50, u)) * r, fi = (codo ?? mez(0, 132, u)) * r, ps = 84 * u * u * r, t0 = th - 6 * (1 - u) * r, ca = Math.cos(fi), sa = Math.sin(fi) * Math.sin(ps), V = mas([0, 0], ca, dir(t0), sa, lat(t0)), c = Math.max(0.3, Math.hypot(...V)), t2 = Math.atan2(...V), t3 = t2 - 5 * (1 - u) * r;
  const d1 = dir(th), l1 = lat(th), d2 = dir(t2), d3 = dir(t3), l3 = lat(t3), E = mas(HOM, LB, d1, 0, l1), W = mas(E, LA * c, d2, 0, d2), q = rampa(u, 0.02, 0.6), z = Math.sin(fi) * Math.cos(ps) * 0.55, zm = z * LA, M = (s, t) => mas(W, s, d3, t, l3), g = infla;
  const dedos = [[17.5, 38, 7.4], [6, 50, 8.2], [-6, 54, 8.6], [-18, 46, 8.4]].map(([t, l, r], i) => [M(mez(60, 50, q), t), M(mez(60, 50, q) + l * mez(1, 0.42, q), t * mez(1.02, 1.12, q) + (i === 3 ? 3 * (1 - q) : 0)), r * mez(1, 1.3, q), zm + 2 * i + 9 * q]); dedos.push([M(14, mez(-17, -22, q)), M(mez(60, 54, q), mez(-36, -4, q)), mez(9.2, 10.5, q), zm + mez(8, 20, q)]);
  const bi = { s: mez(124, 116, u), t: mez(-3, 17, u) + 15 * g, a: mez(66, 58, u) + 10 * g, b: mez(26, 32, u) + 25 * g, c: mez(27, 35, u) + 20 * g, z: 9 };
  const B = { u, E, W, zm, mano: 1 + 0.16 * q, K: 2 + 14 * Math.abs(Math.sin(t2 - th)), d1, l1, dedos, bi, B: mas(HOM, bi.s, d1, bi.t, l1), ang: Math.atan2(d1[1], d1[0]), tramos: [[mas(HOM, 12, d1, 0, l1), E, 12, LB, 0, 0], [E, W, LB, LB + LA, 0, zm], [W, M(52, 0), LB + LA, LB + LA + 52, zm, zm]] };
  B.num = Float64Array.from(B.tramos.flatMap(([A, C, s0, s1, z0, z1]) => { const x = C[0] - A[0], y = C[1] - A[1], l = Math.hypot(x, y); return [A[0], A[1], x / l, y / l, l, s0, s1, z0, z1]; })); B.ded = Float64Array.from(dedos.flatMap(([A, C, R, h]) => [A[0], A[1], C[0] - A[0], C[1] - A[1], R, h])); return B;
}
const raizCon = (v) => (v > 0 ? Math.sqrt(v) : -Math.sqrt(-v)); // sigue hacia abajo más allá del borde: las uniones no dejan costura
function alturaBrazo(B, x, y) {
  let z = -1e3; const N = B.num, D = B.ded;
  for (let n = 0; n < 27; n += 9) {   // ax, ay, ux, uy, largo, s0, s1, z0, z1
    const ux = N[n + 2], uy = N[n + 3], X = x - N[n], Y = y - N[n + 1], p = X * ux + Y * uy, f = acota(p / N[n + 4]), q = f * N[n + 4], dx = X - q * ux, dy = Y - q * uy, t = dx * uy - dy * ux, s0 = N[n + 5], s = s0 + (N[n + 6] - s0) * f, m = s > LB + LA ? 1 + (B.mano - 1) * rampa(s, LB + LA, LB + LA + 30) : 1, o = enPerfil(0, s) * m, i = enPerfil(1, s) * m, w = t > 0 ? o : i, v = (dx * dx + dy * dy) / (w * w); if (v > 3.6) continue;
    const suave = s0 < 50 ? acota((1 - rampa(s, 50, 120)) * rampa(-t, 0, 16) + rampa(-p, -14, 22)) : 0, a = 0.5 * (o + i) * enPerfil(2, s) * (suave * (1 - v) + (1 - suave) * raizCon(1 - v)) + N[n + 7] + (N[n + 8] - N[n + 7]) * f; z = funde(z, a, B.K);
  }
  const b = B.bi, dx = x - HOM[0], dy = y - HOM[1], p = (dx * B.d1[0] + dy * B.d1[1] - b.s) / b.a, q = (dx * B.l1[0] + dy * B.l1[1] - b.t) / b.b, r = p * p + q * q; if (r < 3) { const m = rampa(q, -0.1, 0.5); z = funde(z, (b.z + b.c * (1 - r)) * (1 - m) + (b.z + b.c) * raizCon(1 - r) * m, 16); }
  if ((x - N[18] - 60 * N[20]) ** 2 + (y - N[19] - 60 * N[21]) ** 2 < 7000) for (let n = 0; n < 30; n += 6) { const X = x - D[n], Y = y - D[n + 1], ux = D[n + 2], uy = D[n + 3], R = D[n + 4], f = acota((X * ux + Y * uy) / (ux * ux + uy * uy)), d = ((X - f * ux) ** 2 + (Y - f * uy) ** 2) / (R * R); if (d < 2) z = funde(z, D[n + 5] + R * raizCon(1 - d), 5); }
  return z;
}
// su contorno, para recortar
function contornoBrazo(B) { return (B.contorno ??= trazaBrazo(B)); }
function trazaBrazo(B) {
  const ps = []; for (const [A, C, s0, s1] of B.tramos) { const l = Math.hypot(C[0] - A[0], C[1] - A[1]), d = [(C[0] - A[0]) / l, (C[1] - A[1]) / l], P = []; for (let i = 0; i <= 16; i++) { const s = s0 + ((s1 - s0) * i) / 16, m = s > LB + LA ? 1 + (B.mano - 1) * rampa(s, LB + LA, LB + LA + 30) : 1; P.push({ x: A[0] + ((C[0] - A[0]) * i) / 16, y: A[1] + ((C[1] - A[1]) * i) / 16, nx: d[1], ny: -d[0], R: [enPerfil(0, s) * m, enPerfil(1, s) * m] }); } const q = new Path2D(), a = Math.atan2(P[0].ny, P[0].nx), n = P.length - 1; P.forEach((c, i) => q[i ? "lineTo" : "moveTo"](c.x + c.nx * c.R[0], c.y + c.ny * c.R[0])); q.arc(P[n].x, P[n].y, (P[n].R[0] + P[n].R[1]) / 2, a, a + Math.PI); for (let i = n; i >= 0; i--) q.lineTo(P[i].x - P[i].nx * P[i].R[1], P[i].y - P[i].ny * P[i].R[1]); q.arc(P[0].x, P[0].y, (P[0].R[0] + P[0].R[1]) / 2, a + Math.PI, a + 2 * Math.PI); q.closePath(); ps.push(q); }
  const e = new Path2D(); e.ellipse(B.B[0], B.B[1], B.bi.a, B.bi.b, B.ang, 0, 6.283); e.closePath();
  return une(...ps, e, ...B.dedos.map(([A, C, R]) => contornoTubo(suaviza([A, C], 4), [R, R, R, R, R])));
}

const CB = [-350, -802, 350, 792], RES = 1.5, CW = Math.round((CB[2] - CB[0]) * RES), CH = Math.round((CB[3] - CB[1]) * RES); // la caja del cuerpo y sus píxeles por unidad
let TRONCO, SILSIN;
const sinBrazos = () => (SILSIN ??= une(CUERPO.tronco, CUERPO.cuello, CUERPO.cabeza, ...["oreja", "pierna", "pie", "dedo1", "dedo2", "dedo3", "dedo4", "dedo5"].flatMap((n) => [CUERPO[n], girada(CUERPO[n], ESPEJO)])));
const REPOSO = poseBrazo(), siluetas = new Map();
// la silueta entera: con los dos brazos colgando, o con uno en otra pose (B, en el lado L)
function silueta(B, L = 1) { const q = B ? null : "reposo"; if (q && siluetas.has(q)) return siluetas.get(q); const s = une(sinBrazos(), girada(contornoBrazo(L > 0 && B ? B : REPOSO), { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }), girada(contornoBrazo(L < 0 && B ? B : REPOSO), ESPEJO)); if (q) siluetas.set(q, s); return s; }
// las alturas del cuerpo sin brazos: la piel inflada de una pieza, la cabeza y los dedos aparte, y los músculos, apenas
function relieve() {
  return (TRONCO ??= (() => {
    const R = RES, w = CW, h = CH, Z = F32(w * h).fill(-1e3), enCuerpo = (g, f) => { g.scale(R, R); g.translate(-CB[0], -CB[1]); for (const m of [1, -1]) { g.save(); g.scale(m, 1); f(g); g.restore(); } }, pinta = (f) => campo(w, h, (g) => enCuerpo(g, f));
    const A = pinta((g) => { for (const n of ["tronco", "cuello", "pierna", "pie"]) g.fill(CUERPO[n]); }), U = infla(A, w, h, 0.00042 / (R * R)); for (let i = 0; i < Z.length; i++) if (A[i] > 0.02) Z[i] = 0.95 * Math.sqrt(Math.max(0, U[i]));
    const alto = { pecho: 0.13, abdomen: 0.045, cuadriceps: 0.08, pantorrilla: 0.14 }, tz = Object.entries(MUSCULOS).map(([n, l]) => [alto[n], l.map(cerrada)]);
    const M = raiz(infla(pinta((g) => { for (const [, l] of tz) for (const p of l) { g.globalCompositeOperation = "destination-out"; g.lineWidth = 2.4; g.stroke(p); g.globalCompositeOperation = "source-over"; g.fill(p); } }), w, h, 0.0012 / (R * R), 8)), F = pinta((g) => { for (const [a, l] of tz) { g.globalAlpha = a; for (const p of l) g.fill(p); } });
    for (let i = 0; i < M.length; i++) M[i] *= F[i];
    const rel = borroso(M, w, h, 8 * R, 3), hue = borroso(pinta((g) => { g.lineWidth = 7; g.stroke(new Path2D("M16 -464C40 -471 70 -468 104 -464S150 -462 170 -460")); g.globalAlpha = 0.5; g.beginPath(); g.ellipse(94, 350, 20, 25, 0, 0, 6.28); g.fill(); g.globalAlpha = 0.4; g.lineWidth = 7; g.stroke(new Path2D("M66 -512C54 -494 32 -474 13 -464")); g.globalAlpha = 0.7; g.beginPath(); g.arc(83, 682, 7, 0, 6.28); g.arc(120, 690, 7, 0, 6.28); g.fill(); }), w, h, 7 * R);
    for (let i = 0; i < Z.length; i++) if (Z[i] > -900) Z[i] += rel[i] * 1.2 * (((i / w) | 0) / R + CB[1] < 0 ? mez(0.3, 1, rampa(Math.abs((i % w) / R + CB[0]), 14, 100)) : 1) + hue[i] * 6 * R;
    for (const [n, f, base, K] of [["oreja", 0.7, 0, 4], ["cabeza", 1.02, 16, 5], ["dedo5", 1, 26, 4], ["dedo4", 1, 28, 4], ["dedo3", 1, 30, 4], ["dedo2", 1, 32, 4], ["dedo1", 1, 34, 4]]) {
      const b = CUERPO[n].computeTightBounds(), x0 = Math.floor((b[0] - CB[0]) * R) - 3, y0 = Math.floor((b[1] - CB[1]) * R) - 3, W = Math.ceil((b[2] - b[0]) * R) + 6, H = Math.ceil((b[3] - b[1]) * R) + 6, a = campo(W, H, (g) => { g.translate(-x0, -y0); g.scale(R, R); g.translate(-CB[0], -CB[1]); g.fill(CUERPO[n]); }), u = infla(a, W, H);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (a[i] < 0.02) continue; const X = x0 + x, o = (y0 + y) * w, z = f * Math.sqrt(Math.max(0, u[i])) + base * R; if (X < 0 || X >= w || y0 + y >= h) continue; Z[o + X] = funde(Z[o + X], z, K * R); if (n !== "cabeza") Z[o + w - 1 - X] = funde(Z[o + w - 1 - X], z, K * R); }
    }
    return Z;
  })());
}
// El hombro: el pecho y el brazo inflados juntos, en pequeño, para que pasen de uno a otro sin escalón. Da la altura en un punto.
function hombro(B) {
  const s = 1 / 3, x0 = -232, y0 = -530, w = 196, h = 158, U = infla(campo(w, h, (g) => { g.scale(s, s); g.translate(-x0, -y0); g.fill(CUERPO.tronco); g.fill(CUERPO.cuello); g.fill(contornoBrazo(B)); }), w, h, 0.00042 / (s * s), 14, 20);
  return (X, Y) => { const x = (X - x0) * s - 0.5, y = (Y - y0) * s - 0.5, a = x | 0, b = y | 0, u = x - a, v = y - b, i = b * w + a; return (0.95 / s) * Math.sqrt(Math.max(0, (U[i] * (1 - u) + U[i + 1] * u) * (1 - v) + (U[i + w] * (1 - u) + U[i + w + 1] * u) * v)); };
}
// una ventana del cuerpo (x0, y0: su esquina; w × h píxeles, R por unidad) con sus brazos puestos: brazos = [[pose, lado], …]
function ventana(x0, y0, w, h, brazos, sil, R = RES) {
  for (const [B] of brazos) B.hombro ??= hombro(B); const Z0 = relieve(), Z = F32(w * h).fill(-1e3), A = campo(w, h, (g) => { g.scale(R, R); g.translate(-x0, -y0); g.fill(sil); }), q = RES / R, K = 32 * R, al = R / RES;
  for (let y = 0; y < h; y++) {
    const Y = (y + 0.5) / R + y0, sy = (Y - CB[1]) * RES - 0.5, b = sy | 0, v = sy - b;
    for (let x = 0, i = y * w; x < w; x++, i++) {
      if (A[i] <= 0) continue; const X = (x + 0.5) / R + x0, sx = (X - CB[0]) * RES - 0.5, a = sx | 0, u = sx - a; let z = -1e3;
      if (sx >= 0 && sy >= 0 && a < CW - 1 && b < CH - 1) { const j = b * CW + a; if (q === 1) z = Z0[j + (u > 0.5 ? 1 : 0) + (v > 0.5 ? CW : 0)]; else { const p = Z0[j], r = Z0[j + 1], s = Z0[j + CW], t = Z0[j + CW + 1]; z = p > -900 && r > -900 && s > -900 && t > -900 ? (p * (1 - u) + r * u) * (1 - v) + (s * (1 - u) + t * u) * v : Math.max(p, r, s, t); if (z > -900) z *= al; } }
      for (const [B, L] of brazos) if (X * L > 110 && Y < 150) { const c = alturaBrazo(B, X * L, Y); if (c > -900) z = funde(z, c * R, K); const d = Math.hypot(X * L - 192, Y + 412); if (z > -900 && (d < 80 || (d < 190 && z < 26 * R))) { const H = B.hombro(X * L, Y), q = 1 - rampa(d, 110, 190), fuera = 70 * R * Math.max(rampa(d, 50, 80) * rampa(z / R, 11, 26), 1 - rampa(X * L, 110, 138)); z = funde(z, H * R * 0.9 - (1 - q) * 40 * R - fuera, 12 * R); z = mez(z, H * R, (1 - rampa(d, 36, 80)) * rampa(H, 12, 27)); } }
      Z[i] = z;
    }
  }
  return { Z, A };
}

// ================================================================ el vidrio
const tres = (v) => v * Math.sqrt(v), banda = (v, a, b, c, d) => rampa(v, a, b) * (1 - rampa(v, c, d)), IZQ = [110, 220, 255], DER = [200, 255, 62];
// De las alturas, dos capas: el fondo del vidrio (tinta que apaga lo de detrás y su cuerpo lechoso), que va debajo de lo de dentro; y la
// luz (reflejos largos y borde encendido), que va encima. izq, der: el color del borde por cada lado. mate: [y0, y1, v], de y0 hacia
// arriba los reflejos bajan a v. Devuelve { velo, luz }, dos tiras de píxeles; la luz lleva su fuerza en la transparencia.
function cristal(Z, A, w, h, { izq = IZQ, der = DER, velo = 0.5, leche = 1, mate, orilla = true, agua = true } = {}) {
  const V = new Uint8ClampedArray(w * h * 4), L = new Uint8ClampedArray(w * h * 4), ci = izq.map((v, c) => (agua ? v * 0.45 + [20, 84, 86][c] : v * 0.55 + 30)), cd = der.map((v, c) => (agua ? v * 0.28 + [22, 104, 92][c] : v * 0.5 + 30)), tinta = [4, 13, 15], bajo = [ci, cd].map((p, i) => p.map((v, c) => mez((v * 235) / Math.max(...p), [izq, der][i][c], 0.25)));
  for (let Y = 0; Y < h; Y++) {
    const mt = mate ? mez(mate[2], 1, rampa(Y, mate[0], mate[1])) : 1;
    for (let X = 0, i = Y * w; X < w; X++, i++) {
      const a = A[i]; if (a <= 0.004 || (!orilla && (X < 2 || Y < 2 || X > w - 3 || Y > h - 3 || Z[i + 2] < -900 || Z[i - 2] < -900 || Z[i + 2 * w] < -900 || Z[i - 2 * w] < -900))) continue;
      const e = X < w - 1 && Z[i + 1] > -900 ? Z[i + 1] : Z[i], o = X > 0 && Z[i - 1] > -900 ? Z[i - 1] : Z[i], s = Y < h - 1 && Z[i + w] > -900 ? Z[i + w] : Z[i], n = Y > 0 && Z[i - w] > -900 ? Z[i - w] : Z[i];
      const px = 0.5 * (e - o), py = 0.5 * (s - n), z = 1 / Math.sqrt(1 + px * px + py * py), x = -px * z, y = -py * z, f = 1 - z, j = i * 4, u = rampa(x, -0.5, 0.5);
      const d = leche * (0.19 + 0.44 * tres(Math.max(0, -0.5 * x - 0.62 * y + 0.6 * z))), av = acota(velo + 0.3 * rampa(f, 0.1, 0.75)), C = (c) => ci[c] + (cd[c] - ci[c]) * u, am = (Math.max(C(0), C(1), C(2)) * d) / 255, at = av + am - av * am;
      V[j] = (tinta[0] * av * (1 - am) + C(0) * d) / at; V[j + 1] = (tinta[1] * av * (1 - am) + C(1) * d) / at; V[j + 2] = (tinta[2] * av * (1 - am) + C(2) * d) / at; V[j + 3] = 255 * a * at;
      const b = (0.9 * tres(rampa(f, 0.42, 0.95)) + 0.2 * mt * banda(f, 0.2, 0.3, 0.33, 0.45) + 0.16 * f) * acota(0.8 + 0.36 * x - 0.22 * y, 0.4, 1.12);   // el borde: la orilla, el espesor y una segunda línea por dentro
      const rx = 2 * z * x, ry = 2 * z * y, cae = banda(ry, -0.95, -0.45, 0.25, 0.85);                                                                                     // hacia dónde rebota la mirada
      const r = 0.05 * leche + mt * (0.3 * banda(rx, -1, -0.84, -0.76, -0.54) * cae + 0.18 * banda(rx, -0.6, -0.34, -0.34, -0.08) * cae + 0.15 * banda(rx, 0.7, 0.83, 0.87, 0.98) * cae + 0.24 * banda(ry, -1, -0.82, -0.74, -0.35) * banda(rx, -0.75, -0.25, 0.2, 0.65)), nuc = Math.max(0, b - 0.62) * 150, vivo = rampa(b, 0.18, 0.75); let M = 0;
      for (let c = 0; c < 3; c++) { const q0 = bajo[0][c] + (bajo[1][c] - bajo[0][c]) * u, q = q0 + (izq[c] + (der[c] - izq[c]) * u - q0) * vivo, v = Math.min(255, 255 - 255 * (1 - Math.min(1, b) * q / 255) * (1 - r * (c ? 1 : 0.8)) + nuc); L[j + c] = v; if (v > M) M = v; }
      if (M > 0) { const q = 255 / M; L[j] *= q; L[j + 1] *= q; L[j + 2] *= q; L[j + 3] = M * a; }
    }
  }
  return { velo: V, luz: L };
}
// el color se derrama unos píxeles fuera de la silueta, para que al ampliarlo el borde no quede mordido (quien recorta es la silueta)
function derrama(d, w, h) {
  const p = new Uint32Array(d.buffer); for (let v = 0; v < 4; v++) { const q = p.slice(); for (let y = 1; y < h - 1; y++) for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) if (!q[i]) p[i] = q[i - 1] || q[i + 1] || q[i - w] || q[i + w] || q[i - w - 1] || q[i - w + 1] || q[i + w - 1] || q[i + w + 1]; } return d;
}
const aLienzo = (d, w, h, c = k.lienzo(w, h)) => { const g = c.getContext("2d"), i = g.createImageData(w, h); i.data.set(d); g.putImageData(i, 0, 0); return c; };
// lienzos de trabajo, uno por uso: se reutilizan en cada fotograma. nivel: por si hay vidrio dentro del vidrio
const pizarras = new Map(); let nivel = 0;
function pizarra(n, w, h) { n = nivel + n; let c = pizarras.get(n); if (!c || c.width !== w || c.height !== h) pizarras.set(n, (c = k.lienzo(w, h))); const g = c.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.filter = "none"; g.clearRect(0, 0, w, h); return g; }
// los colores del borde: por defecto, celeste por la izquierda y lima por la derecha; borde: un color de PAL, o [izquierda, derecha]
const aLista = (c) => (c in PAL ? rgb(c, 1) : c.startsWith("#") ? rgb([c, c, c]) : c).split(",").map(Number);
const bordes = (b) => (b ? { izq: aLista(Array.isArray(b) ? b[0] : b), der: aLista(Array.isArray(b) ? b[1] : b), agua: false } : { izq: IZQ, der: DER });
// el color del halo: más hondo que el del borde, para que a poca luz no se ensucie
const halo = (c) => c.map((v) => Math.round(v * (v === Math.max(...c) ? 0.95 : 0.8)));
// el resplandor por fuera del borde: la silueta, pequeña y difuminada (x0, y0, w, h: la ventana)
function resplandor(g, sil, [x0, y0, w, h], { izq, der }, al) {
  const q = 0.2, p = pizarra("resplandor", Math.ceil(w * q), Math.ceil(h * q)); p.filter = "blur(3.8px)"; p.scale(q, q); p.translate(-x0, -y0);
  const d = p.createLinearGradient(CB[0], 0, CB[2], 0); d.addColorStop(0.15, `rgb(${halo(izq)})`); d.addColorStop(0.62, `rgb(${halo(der)})`); p.strokeStyle = d; p.lineWidth = 17; p.lineJoin = "round"; p.stroke(sil);
  g.save(); g.globalAlpha *= al; g.drawImage(p.canvas, 0, 0, w * q, h * q, x0, y0, w, h); g.restore();
}
// el filo: una línea nítida por dentro de la silueta, lima por la derecha y celeste por la izquierda. d: su grueso
const claro = (c, u) => `rgb(${c.map((v) => Math.round(v + (255 - v) * u))})`;
function filo(g, sil, d, { izq, der }) { const r = new Path2D(); r.rect(-2000, -2000, 4000, 4000); r.addPath(sil); g.save(); g.clip(sil); for (const [c, s, a] of [[izq, 1, 0.75], [der, -1, 1]]) { g.save(); g.globalAlpha *= a; g.fillStyle = claro(c, 0.42); g.translate(s * d, 0.4 * d); g.fill(r, "evenodd"); g.restore(); } g.restore(); }

// Las capas del cuerpo que no cambian: 0, con los dos brazos colgando; 1 o −1, sin el brazo de ese lado.
const fijas = new Map(), MATE = [(-556 - CB[1]) * RES, (-500 - CB[1]) * RES, 0.3];
function capasFijas(L, borde) {
  const n = L + "|" + (borde ?? ""); if (fijas.has(n)) return fijas.get(n);
  const sil = L ? une(sinBrazos(), L > 0 ? girada(contornoBrazo(REPOSO), ESPEJO) : contornoBrazo(REPOSO)) : silueta(), { Z, A } = ventana(CB[0], CB[1], CW, CH, L ? [[REPOSO, -L]] : [[REPOSO, 1], [REPOSO, -1]], sil), c = cristal(Z, A, CW, CH, { ...bordes(borde), mate: MATE }), luz = aLienzo(c.luz, CW, CH), g = luz.getContext("2d");
  // la cabeza, lisa: un solo brillo blando, arriba a la izquierda, y su rebote
  g.scale(RES, RES); g.translate(-CB[0], -CB[1]); for (const [x, y, a, b, gi, v] of [[-44, -700, 42, 21, -0.72, 0.5], [-58, -642, 9, 34, 0.1, 0.16], [50, -578, 30, 9, -0.75, 0.16]]) { g.save(); g.translate(x, y); g.rotate(gi); g.scale(a, b); const d = g.createRadialGradient(0, 0, 0, 0, 0, 1); d.addColorStop(0, `rgba(235,255,252,${v})`); d.addColorStop(0.45, `rgba(225,255,250,${v * 0.72})`); d.addColorStop(1, "rgba(215,255,250,0)"); g.fillStyle = d; g.fillRect(-1, -1, 2, 2); g.restore(); }
  const velo = k.lienzo(CW, CH), v = velo.getContext("2d"); v.scale(RES, RES); v.translate(-CB[0], -CB[1]); resplandor(v, sil, [CB[0], CB[1], CB[2] - CB[0], CB[3] - CB[1]], bordes(borde), 0.34); v.setTransform(1, 0, 0, 1, 0, 0); v.drawImage(aLienzo(c.velo, CW, CH), 0, 0); const r = { velo: k.fijar(velo), luz: k.fijar(luz) }; fijas.set(n, r); return r;
}
// Una cara apenas insinuada, de luz: dos ojos y la boca. Un número (cuánto se ve) o { al, mira: [x, y] de −1 a 1, animo: 1 sonríe, −1
// se apena, abre: 0 a 1 la boca }. Parpadea sola.
function carita(g, c, t) {
  const { al = 0.75, mira = [0, 0], animo = 1, abre = 0 } = typeof c === "number" ? { al: c } : c, v = 1 - 0.92 * Math.max(0, 1 - Math.abs(((t + 1.3) % 3.7) - 0.09) / 0.09), x = mira[0] * 13, y = mira[1] * 9, l = "170,245,255"; if (al <= 0.003) return;
  g.save(); g.globalAlpha *= al; g.lineCap = "round"; g.fillStyle = g.strokeStyle = "#EFFFFB"; for (const s of [-1, 1]) { k.brillo(g, x + s * 34, y - 638, 62, l, 0.5); g.beginPath(); g.ellipse(x + s * 34 * (1 - 0.1 * Math.abs(mira[0])), y - 638, 7, 11.5 * v, 0, 0, 6.28); g.fill(); }
  g.translate(x * 0.8, y * 0.7 - 566); k.brillo(g, 0, 0, 80, l, 0.28); if (abre > 0.05) { g.beginPath(); g.ellipse(0, 2, 12 - 3 * abre, 12 * abre, 0, 0, 6.28); g.globalAlpha *= 0.85; g.fill(); } else { g.lineWidth = 4.6; g.beginPath(); g.moveTo(-19, -7 * animo); g.quadraticCurveTo(0, 9 * animo, 19, -7 * animo); g.stroke(); } g.restore();
}
// El oro dentro del bíceps: gelatina dorada que lo llena, con sus gotas.
function oroBiceps(g, B, L, u, t) {
  if (u <= 0.01) return; const { a, b } = B.bi, v = Math.min(1, u * 1.6), A = a * 0.93 * mez(0.5, 1, v), H = b * 0.9 * mez(0.35, 1, v), r = k.azar(8);
  g.save(); g.globalAlpha *= v; g.translate(L * B.B[0], B.B[1]); g.save(); g.globalCompositeOperation = "lighter"; k.brillo(g, 0, 0, 5.2 * A, "255,170,30", 0.5); g.restore(); g.scale(L, 1); g.rotate(B.ang);
  const el = (x, y, p, q) => { g.beginPath(); g.ellipse(x, y, p, q, 0, 0, 6.28); }, c = Math.cos(-B.ang), s = Math.sin(-B.ang), lz = [(-0.5 * c * L - 0.62 * s) * A, (-0.5 * s * L * -1 - 0.62 * c) * H];
  let d = g.createRadialGradient(lz[0] * 0.5, lz[1] * 0.5, 0, 0, 0, A * 1.02); d.addColorStop(0, "rgba(255,240,170,0.96)"); d.addColorStop(0.35, "rgba(255,200,52,0.94)"); d.addColorStop(0.75, "rgba(244,150,18,0.92)"); d.addColorStop(1, "rgba(150,74,6,0.9)"); g.fillStyle = d; el(0, 0, A, H); g.fill(); g.save(); g.clip();
  for (let i = 0; i < 20; i++) { const f = r() * 6.28 + 0.35 * Math.sin(t * (0.5 + 0.6 * r()) + i), q = 0.9 * Math.sqrt(r()), z = H * (i < 4 ? 0.15 + 0.1 * r() : 0.03 + 0.055 * r()), x = (A - z) * q * Math.cos(f), y = (H - z) * q * Math.sin(f); d = g.createRadialGradient(x + lz[0] * 0.012 * z, y + lz[1] * 0.012 * z, 0, x, y, z); d.addColorStop(0, "rgba(255,252,220,0.85)"); d.addColorStop(0.5, "rgba(255,222,110,0.5)"); d.addColorStop(0.86, "rgba(255,196,60,0.2)"); d.addColorStop(0.95, "rgba(190,100,10,0.34)"); d.addColorStop(1, "rgba(190,100,10,0)"); g.fillStyle = d; el(x, y, z, z); g.fill(); }
  d = g.createRadialGradient(-lz[0] * 0.75, -lz[1] * 0.75, 0, -lz[0] * 0.6, -lz[1] * 0.6, H * 1.1); d.addColorStop(0, "rgba(255,226,120,0.55)"); d.addColorStop(1, "rgba(255,200,60,0)"); g.fillStyle = d; g.fillRect(-A, -H, 2 * A, 2 * H); g.restore();
  g.translate(lz[0] * 0.66, lz[1] * 0.66); g.rotate(Math.atan2(lz[1], lz[0]) + 1.571); d = g.createRadialGradient(0, 0, 0, 0, 0, 1); d.addColorStop(0, "rgba(255,255,255,0.9)"); d.addColorStop(0.5, "rgba(255,255,255,0.5)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.scale(H * 0.5, H * 0.2); g.fillStyle = d; g.fillRect(-1, -1, 2, 2); g.restore();
}

// El cuerpo de vidrio, de frente y de pie. x, y: el centro de la cadera; e: la escala (1 = 1500 px de alto). dentro(g): lo que
// lleva dentro, en coordenadas del cuerpo, recortado a él y bajo los reflejos. brazo: { lado: −1 (el izquierdo de la pantalla)
// o 1, flex: 0 a 1 (saca bíceps), infla: 0 a 1 (el bíceps se hincha de oro) }. Devuelve los puntos útiles, en pantalla.
let ULT = null;
export function cuerpoVidrio(g, { x = 540, y = 1100, e = 1, al = 1, t = 0, borde, brazo, cara = 0, dentro } = {}) {
  const L = brazo?.lado ?? -1, mueve = brazo && ((brazo.flex ?? 0) > 0.001 || (brazo.infla ?? 0) > 0.001 || brazo.hombro !== undefined || brazo.codo !== undefined), B = mueve ? poseBrazo(brazo) : REPOSO, bo = bordes(borde), W = CB[2] - CB[0], H = CB[3] - CB[1];
  const P = (a, b) => ({ x: x + a * e, y: y + b * e }), puntos = { boca: P(0, -560), frente: P(0, -700), garganta: P(0, -490), pecho: P(0, -370), panza: P(0, -150), muslo: P(95, 170), biceps: P(L * B.B[0], B.B[1]), codo: P(L * B.E[0], B.E[1]), mano: P(L * B.tramos[2][1][0], B.tramos[2][1][1]) }; if (al <= 0.003) return puntos;
  let sil = mueve ? null : silueta(), v = null; const f = capasFijas(mueve ? L : 0, borde);
  if (mueve) {   // el brazo se esculpe en cada pose, en una ventana; la última queda guardada
    const n = JSON.stringify([brazo, borde]); if (ULT?.n !== n) { const R = 0.9, s = silueta(B, L), b = contornoBrazo(B).computeTightBounds(), x0 = Math.floor((L > 0 ? b[0] : -b[2]) - 42), y0 = Math.floor(b[1] - 42), w = Math.ceil((b[2] - b[0] + 84) * R), h = Math.ceil((b[3] - b[1] + 84) * R), z = ventana(x0, y0, w, h, [[B, L]], s, R), c = cristal(lija(lija(z.Z, w, h), w, h), z.A.map((a) => (a > 0 ? 1 : 0)), w, h, { ...bo, orilla: false }); ULT = { n, s, x0, y0, w: w / R, h: h / R, velo: aLienzo(derrama(c.velo, w, h), w, h), luz: aLienzo(derrama(c.luz, w, h), w, h) }; }
    v = ULT; sil = v.s;
  }
  g.save(); g.translate(x, y); g.scale(e, e); g.globalAlpha *= al;
  // la ventana y lo demás se reparten la pantalla por un corte en píxeles enteros: sin costura
  const capa = (n) => { if (!v) return g.drawImage(f[n], CB[0], CB[1], W, H); const T = g.getTransform(), c = [v.x0 + 3, v.y0 + 3, v.x0 + v.w - 3, v.y0 + v.h - 3], a = T.b || T.c ? c : [(Math.round(c[0] * T.a + T.e) - T.e) / T.a, (Math.round(c[1] * T.d + T.f) - T.f) / T.d, (Math.round(c[2] * T.a + T.e) - T.e) / T.a, (Math.round(c[3] * T.d + T.f) - T.f) / T.d]; g.save(); g.beginPath(); g.rect(-3000, -3000, 6000, 6000); g.rect(a[0], a[1], a[2] - a[0], a[3] - a[1]); g.clip("evenodd"); g.drawImage(f[n], CB[0], CB[1], W, H); g.restore(); g.save(); g.beginPath(); g.rect(a[0], a[1], a[2] - a[0], a[3] - a[1]); g.clip(); if (n === "velo") resplandor(g, sil, [v.x0, v.y0, v.w, v.h], bo, 0.34); g.clip(sil); g.drawImage(v[n], v.x0, v.y0, v.w, v.h); g.restore(); };
  capa("velo");
  if (dentro) {   // lo de dentro se pinta aparte, sobre una copia de lo que hay, y se recorta una sola vez
    const p = pizarra("dentro", g.canvas.width, g.canvas.height); p.drawImage(g.canvas, 0, 0); p.setTransform(g.getTransform()); nivel++; dentro(p); nivel--;
    g.save(); g.clip(sil); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(p.canvas, 0, 0); g.restore();
  }
  if (brazo?.infla > 0) { g.save(); g.clip(sil); oroBiceps(g, B, L, brazo.infla, t); g.restore(); }
  if (cara) carita(g, cara, t); capa("luz"); filo(g, sil, acota(2.6 / e, 0.8, 2.6), bo); g.restore(); return puntos;
}

// Cualquier silueta, de vidrio. mascara(g) la rellena (de cualquier color, en la posición en que esté g). partes: otras máscaras
// que van por delante (un brazo sobre el pecho), para que también se les vea el borde. dentro(g): lo que lleva dentro; con
// cuerpo: { x, y, e, mira }, en coordenadas del cuerpo. al: 0 a 1; velo y leche: cuánto oscurece y cuánto cuerpo tiene.
export function vidrio(g, mascara, { al = 1, borde, dentro, cuerpo, partes = [], velo = 0.5, leche = 1 } = {}) {
  if (al <= 0.003) return; const GW = g.canvas.width, GH = g.canvas.height, T = g.getTransform(), bo = bordes(borde), { izq, der } = bo, mide = (p, f, q, x = 0, y = 0) => { p.setTransform(T.a / q, T.b / q, T.c / q, T.d / q, (T.e - x) / q, (T.f - y) / q); p.fillStyle = "#fff"; f(p); p.setTransform(1, 0, 0, 1, 0, 0); };
  // en pequeño, para saber dónde está y cuánto ocupa
  const w8 = Math.ceil(GW / 8), h8 = Math.ceil(GH / 8), p8 = pizarra("m8", w8, h8); mide(p8, mascara, 8); const a8 = alfas(p8, w8, h8); let n = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; for (let i = 0; i < a8.length; i++) if (a8[i] > 0.01) { const x = i % w8, y = (i / w8) | 0; n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (!n) return;
  x0 = Math.max(0, x0 * 8 - 16); y0 = Math.max(0, y0 * 8 - 16); const W = Math.ceil((Math.min(GW, x1 * 8 + 24) - x0) / 64) * 64, H = Math.ceil((Math.min(GH, y1 * 8 + 24) - y0) / 64) * 64, m = pizarra("mascara", W, H); mide(m, mascara, 1, x0, y0);
  // se infla y se ilumina a menos resolución, según lo que ocupe
  const q = acota(Math.sqrt((n * 64) / 29000), 1.5, 5), w = Math.ceil(W / q), h = Math.ceil(H / q), saca = (c, no) => { const p = pizarra(no, w, h); p.imageSmoothingEnabled = true; p.imageSmoothingQuality = "medium"; p.drawImage(c, 0, 0, W, H, 0, 0, W / q, H / q); return alfas(p, w, h); };
  const ancho = (n * 64) / (y1 * 8 + 24 - y0), plano = 1.6 / (ancho * 0.2 / q) ** 2, Z = F32(w * h).fill(-1e3), sube = (A, mas) => { const U = infla(A, w, h, plano, 5, 14); const H = F32(w * h); for (let i = 0; i < Z.length; i++) if (A[i] >= 0.02) H[i] = Math.sqrt(Math.max(0, U[i])) * (mas ? 0.8 * A[i] : 0.95); const S = mas ? borroso(H, w, h, 2, 2) : H; for (let i = 0; i < Z.length; i++) if (mas) { if (S[i] > 0 && Z[i] > -900) Z[i] += S[i]; } else if (A[i] >= 0.02) Z[i] = S[i]; if (!mas) lija(Z, w, h); }, A = saca(m.canvas, "mc");
  sube(A, false); for (const f of partes) { const p = pizarra("mc", w, h); mide(p, f, q, x0, y0); sube(alfas(p, w, h), true); }
  const c = cristal(Z, A.map((a) => (a > 0.004 ? 1 : 0)), w, h, { ...bo, velo, leche, orilla: false }), p = pizarra("capa", W, H), pon = (d, no) => { const o = pizarra(no, w, h); aLienzo(derrama(d, w, h), w, h, o.canvas); p.imageSmoothingEnabled = true; p.imageSmoothingQuality = "low"; p.drawImage(o.canvas, 0, 0, w * q, h * q); };
  pon(c.velo, "cv"); if (dentro) { p.save(); p.setTransform(T.a, T.b, T.c, T.d, T.e - x0, T.f - y0); if (cuerpo) { p.translate(cuerpo.x, cuerpo.y); p.scale((cuerpo.e ?? 1) * (cuerpo.mira ?? 1), cuerpo.e ?? 1); } nivel++; dentro(p); nivel--; p.restore(); } pon(c.luz, "cl");
  // el filo, nítido: la silueta menos ella misma corrida hacia dentro, por cada lado; y se recorta todo
  const d = acota(ancho * 0.008, 1.4, 4); for (const [c, s, a] of [[izq, 1, 0.75], [der, -1, 1]]) { const o = pizarra("filo", W, H); o.fillStyle = claro(c, 0.42); o.fillRect(0, 0, W, H); o.globalCompositeOperation = "destination-out"; o.drawImage(m.canvas, s * d, 0.4 * d); p.globalAlpha = a; p.drawImage(o.canvas, 0, 0); } p.globalAlpha = 1; p.globalCompositeOperation = "destination-in"; p.drawImage(m.canvas, 0, 0);
  const au = pizarra("aura", w8, h8); au.filter = "blur(2.5px)"; au.drawImage(p8.canvas, 0, 0); au.filter = "none"; au.globalCompositeOperation = "source-in"; const gr = au.createLinearGradient(x0 / 8, 0, (x1 * 8 + 24) / 8, 0); gr.addColorStop(0.2, `rgb(${halo(izq)})`); gr.addColorStop(0.7, `rgb(${halo(der)})`); au.fillStyle = gr; au.fillRect(0, 0, w8, h8);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha *= al; g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha *= 0.3; g.drawImage(au.canvas, 0, 0, w8 * 8, h8 * 8); g.restore(); g.drawImage(p.canvas, x0, y0); g.restore();
}

// ================================================================ los órganos: se esculpen como el cuerpo, pero opacos y húmedos
// Una lámina: una caja del cuerpo [x0, y0, x1, y1] a q píxeles por unidad. pon(g, L) la dibuja en su sitio.
const lamina = (caja, q, f) => { const w = Math.ceil((caja[2] - caja[0]) * q), h = Math.ceil((caja[3] - caja[1]) * q), c = k.lienzo(w, h), g = c.getContext("2d"); g.scale(q, q); g.translate(-caja[0], -caja[1]); g.lineCap = g.lineJoin = "round"; f(g, w, h); return { c: k.fijar(c), caja, q, w, h }; };
const pon = (g, L) => g.drawImage(L.c, L.caja[0], L.caja[1], L.w / L.q, L.h / L.q);
// El color de las alturas Z (en píxeles). C: de qué color es cada píxel, [luz, medio, sombra]; T: la textura (0, igual; ±, más claro
// o más oscuro); al: qué tan opaco es en el centro; contra: el color del contraluz.
function ilumina(Z, A, w, h, C, { T, al = 1, contra = [200, 255, 62], humedo = 0.6 } = {}) {
  const D = new Uint8ClampedArray(w * h * 4), B = borroso(Z, w, h, Math.max(3, w * 0.018), 2), uno = typeof C !== "function" ? C : null;
  for (let Y = 1; Y < h - 1; Y++) for (let X = 1, i = Y * w + 1; X < w - 1; X++, i++) {
    const a = A[i]; if (a <= 0.004) continue; const px = 0.5 * (Z[i + 1] - Z[i - 1]), py = 0.5 * (Z[i + w] - Z[i - w]), z = 1 / Math.sqrt(1 + px * px + py * py), x = -px * z, y = -py * z, f = 1 - z, j = i * 4, [L, M, S] = uno ?? C(i);
    const hueco = acota((B[i] - Z[i]) * 0.05, -0.12, 0.3), v = acota(0.47 - 0.36 * x - 0.46 * y + 0.2 * (z - 0.6) - hueco + (T ? T[i] : 0)), p = acota(v * 2), q = acota(v * 2 - 1);
    const rx = 2 * z * x, ry = 2 * z * y, br = humedo * (0.75 * rampa(1 - Math.hypot(rx + 0.5, ry + 0.66) * 2.1, 0, 0.9) + 0.25 * rampa(1 - Math.hypot(rx + 0.42, ry + 0.6) * 1.1, 0, 1)), co = 0.75 * rampa(f, 0.4, 0.95) * acota(0.9 * x + 0.25 * y);
    for (let c = 0; c < 3; c++) { const b = S[c] + (M[c] - S[c]) * p + (L[c] - M[c]) * q; D[j + c] = 255 - (255 - b) * (1 - br) * (1 - co * contra[c] / 255); }
    D[j + 3] = 255 * a * (al + (1 - al) * rampa(f, 0.1, 0.8));
  }
  return D;
}
const tres3 = (p) => paleta(p).map((_, i) => rgb(p, i).split(",").map(Number));
const metida = (g, D, w, h) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(aLienzo(D, w, h), 0, 0); g.restore(); };

// ---------------------------------------------------------------- los pulmones
const PULMON = {
  der: [[-10.5, -397.5], [-8.5, -369], [-11.5, -344.5], [-10, -329.5], [-12, -302.5], [-18.5, -287], [-28.5, -282], [-56, -274.5], [-89, -270], [-111.5, -271.5], [-133, -276], [-143, -281], [-147, -297.5], [-148.5, -319.5], [-148, -336.5], [-141.5, -378], [-135, -399], [-120.5, -427.5], [-110.5, -441.5], [-93.5, -459], [-64.5, -477.5], [-51.5, -484], [-37, -486], [-26.5, -483], [-21.5, -476.5], [-13.5, -452.5], [-13, -440], [-15.5, -419.5]],
  izq: [[13.5, -386.5], [14.5, -379.5], [13, -362], [14, -340], [26, -318], [33, -303], [34, -292], [45, -282], [88.5, -275.5], [111, -275], [127, -277.5], [140, -284], [147, -299], [148.5, -345.5], [145.5, -369], [140.5, -389], [128, -415.5], [116, -435], [86.5, -463.5], [64, -477.5], [42.5, -486], [29, -486], [18, -479], [12.5, -469], [9, -444], [9.5, -434], [12.5, -422.5], [10, -411], [9.5, -399.5]],
  lado: [[-4, -489], [12, -480], [26, -458], [37, -428], [44, -392], [46, -352], [43, -318], [37, -300], [22, -293], [4, -284], [-16, -272], [-34, -262], [-45, -260], [-50, -274], [-54, -310], [-56, -352], [-53, -398], [-45, -438], [-32, -468], [-18, -485]],
};
// las cisuras, que separan los lóbulos
const CISURA = { der: "M-138 -384C-120 -377 -70 -375 -11 -379M-138 -384C-130 -350 -118 -320 -93 -272", izq: "M141 -389C134 -345 118 -310 92 -276", lado: "M-52 -436C-30 -400 6 -340 30 -294" };
const RAIZ = { der: [[0, -410], [-13, -400], [-30, -388]], izq: [[0, -410], [14, -400], [33, -386]], lado: [[-8, -406], [-8, -394], [-7, -384]] };
const CAJAP = { der: [-158, -498, 2, -262], izq: [-2, -498, 158, -262], lado: [-66, -500, 56, -250] }, QP = 3;
// Un árbol que llena el pulmón como los bronquios de verdad: cada rama va hacia el centro de la zona que le toca, a medio camino
// se parte en dos, y cada hija se queda con media zona. z: 0, el de delante; 1, otro detrás, para que haya fondo.
const arboles = {};
function arbol(n, z = 0) {
  return (arboles[n + z] ??= (() => {
    const c = CAJAP[n], w = c[2] - c[0], h = c[3] - c[1], p = cerrada(PULMON[n]), A = borroso(campo(w, h, (g) => { g.translate(-c[0], -c[1]); g.fill(p); }), w, h, 3), r = k.azar({ der: 11, izq: 23, lado: 37 }[n] + 50 * z), N = [], P = [], paso = z ? 9 : 6.9;
    for (let j = 0, y = 2; y < h; y += paso * 0.87, j++) for (let x = (j % 2) * paso * 0.5; x < w; x += paso) { const X = x + (r() - 0.5) * paso * 0.8, Y = y + (r() - 0.5) * paso * 0.8; if (X > 0 && Y > 0 && X < w - 1 && Y < h - 1 && A[(Y | 0) * w + (X | 0)] > 0.88) P.push([X + c[0], Y + c[1]]); }
    const grueso = (m) => 5.6 * (m / P.length) ** 0.43, nodo = (x, y, de, r) => N.push({ x, y, de, r, hoja: 0 }) - 1;
    const rama = (x, y, dx, dy, S, de, g) => {
      let cx = 0, cy = 0; for (const q of S) { cx += q[0]; cy += q[1]; } const vx = cx / S.length - x, vy = cy / S.length - y, l = Math.hypot(vx, vy) || 1, f = S.length < 3 ? 0.95 : g < 2 ? 0.52 : 0.4 + 0.14 * r(), X = x + vx * f, Y = y + vy * f, L = l * f, m = Math.max(2, Math.ceil(L / 2)), R = grueso(S.length), o = (r() - 0.5) * 0.22 * L, qx = x + dx * L * 0.5 - (vy / l) * o, qy = y + dy * L * 0.5 + (vx / l) * o;
      for (let i = 1; i <= m; i++) { const u = i / m, v = 1 - u; de = nodo(v * v * x + 2 * u * v * qx + u * u * X, v * v * y + 2 * u * v * qy + u * u * Y, de, R); } if (S.length < 3) return void (N[de].hoja = 1);
      let tx = X - qx, ty = Y - qy; const t = Math.hypot(tx, ty) || 1; tx /= t; ty /= t; const J = [[], []]; for (const q of S) J[(q[0] - X) * vy - (q[1] - Y) * vx > 0 ? 0 : 1].push(q); for (const q of J) if (q.length) rama(X, Y, tx, ty, q, de, g + 1);
    };
    let u = -1; const T = suaviza(RAIZ[n], 14); for (const q of T) u = nodo(q.x, q.y, u, 5.6); const [a, b] = T.slice(-2), l = Math.hypot(b.x - a.x, b.y - a.y), D = [(b.x - a.x) / l, (b.y - a.y) / l];
    if (n !== "lado") rama(b.x, b.y, ...D, P, u, 0); else { const J = [[], [], []]; for (const q of P) { const g = Math.atan2(q[1] - b.y, q[0] - b.x); J[g > -0.35 && g < 1.15 ? 1 : g <= -0.35 && g > -2.6 ? 0 : 2].push(q); } J.forEach((q, i) => rama(b.x, b.y, ...[[0, -1], [0.8, 0.6], [-0.3, 0.95]][i], q, u, 1)); }
    return { N, puntas: N.filter((a) => a.hoja) };
  })());
}
const ramas = (g, N, ancho, mas = 0, dx = 0, dy = 0, min = 0) => { for (const a of N) { if (a.de < 0 || a.r < min) continue; const b = N[a.de]; g.lineWidth = 2 * a.r * ancho + mas; g.beginPath(); g.moveTo(b.x + dx * a.r, b.y + dy * a.r); g.lineTo(a.x + dx * a.r, a.y + dy * a.r); g.stroke(); } };
// La carne del pulmón con su árbol apagado; y el árbol de luz, de un color.
const laminas = new Map(), una = (n, f) => { let l = laminas.get(n); if (!l) laminas.set(n, (l = f())); return l; };
// una malla de celdas blandas de lado c (en píxeles): devuelve, por celda y por borde, lo que f quiera hacer con ellas
function celdas(A, w, h, c, semilla, f) {
  const r = k.azar(semilla), nx = Math.ceil(w / c) + 1, ny = Math.ceil(h / c) + 1, P = Array.from({ length: nx * ny }, (_, i) => [((i % nx) + 0.1 + 0.8 * r()) * c, (((i / nx) | 0) + 0.1 + 0.8 * r()) * c, r() - 0.5]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (A[i] < 0.004) continue; const a = (x / c) | 0, b = (y / c) | 0; let d1 = 1e9, d2 = 1e9, to = 0; for (let v = Math.max(0, b - 1); v <= Math.min(ny - 1, b + 1); v++) for (let u = Math.max(0, a - 1); u <= Math.min(nx - 1, a + 1); u++) { const q = P[v * nx + u], d = Math.hypot(q[0] - x, q[1] - y); if (d < d1) { d2 = d1; d1 = d; to = q[2]; } else if (d < d2) d2 = d; } f(i, (d2 - d1) / c, to); }
}
const carne = (n) => una("carne " + n, () => lamina(CAJAP[n], QP, (g, w, h) => {
  const p = cerrada(PULMON[n]), cis = new Path2D(CISURA[n]), en = (f) => campo(w, h, (q) => { q.scale(QP, QP); q.translate(-CAJAP[n][0], -CAJAP[n][1]); f(q); }), A = en((q) => q.fill(p)), D = en((q) => { q.fill(p); q.globalCompositeOperation = "destination-out"; q.lineWidth = 1.6; q.stroke(cis); });
  const E = infla(A, w, h, 0.0002, 10), U = infla(D, w, h, 0.0016, 12), Z = F32(w * h), T = F32(w * h); for (let i = 0; i < Z.length; i++) Z[i] = 0.5 * Math.sqrt(Math.max(0, E[i])) + 0.42 * Math.sqrt(Math.max(0, U[i]));
  const X = F32(w * h); celdas(A, w, h, 6.4 * QP, 5, (i, e, to) => { T[i] = 0.05 * to - 0.07 * (1 - rampa(e, 0, 0.22)); X[i] = rampa(e, 0, 0.6); }); const Y = borroso(X, w, h, 2, 2), Q = borroso(Z, w, h, 2, 2); for (let i = 0; i < Z.length; i++) Q[i] += 1.1 * Y[i];
  metida(g, ilumina(Q, A, w, h, tres3("pulmon"), { T, al: 0.78, humedo: 0.55, contra: [255, 200, 210] }), w, h); g.save(); g.clip(p); for (const [c, a, l, d] of [["#FFD0D4", 0.35, 1.6, 1.1], ["#5E1A36", 0.55, 1.5, 0]]) { g.save(); g.translate(0, d); g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = l; g.stroke(cis); g.restore(); }
  for (const z of [1, 0]) { const { N } = arbol(n, z), v = z ? 0.38 : 1, m = z ? 0.7 : 1; g.globalAlpha = 0.42 * v; g.strokeStyle = "#5E1A36"; ramas(g, N, m, 0.9, 0.35, 0.5); g.globalAlpha = 0.85 * v; g.strokeStyle = "#CC6F80"; ramas(g, N, m); g.strokeStyle = "#FFD3CF"; ramas(g, N, 0.45 * m, 0, -0.28, -0.3); } g.restore();
}));
const ascua = (c) => c.map((v, i) => Math.round(v * [1, 0.68, 0.5][i])); // el color del halo: más hondo que el de la línea
const arbolLuz = (n, color) => una("luz " + n + color, () => lamina(CAJAP[n], QP, (g, w, h) => {
  const c = aLista(color), F = arbol(n, 0), B = arbol(n, 1), hojas = (g, P, r) => { for (const a of P) { g.beginPath(); g.arc(a.x, a.y, r, 0, 6.28); g.fill(); } }, tinta = (g, q) => (g.strokeStyle = g.fillStyle = `rgb(${q})`), lin = k.lienzo(w, h), q = lin.getContext("2d");
  q.scale(QP, QP); q.translate(-CAJAP[n][0], -CAJAP[n][1]); q.lineCap = "round"; tinta(q, ascua(c)); ramas(q, F.N, 0.95, 0.9); hojas(q, F.puntas, 1.7); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); for (const [b, a] of [[26, 0.75], [8, 0.75]]) { g.filter = `blur(${b}px)`; g.globalAlpha = a; g.drawImage(lin, 0, 0); } g.restore();
  tinta(g, ascua(c)); g.globalAlpha = 0.5; ramas(g, B.N, 0.62, 0.25); g.globalAlpha = 1; tinta(g, ascua(c)); ramas(g, F.N, 0.9, 0.55); tinta(g, c); ramas(g, F.N, 0.72, 0.1); hojas(g, F.puntas, 1.2); g.strokeStyle = g.fillStyle = claro(c, 0.62); ramas(g, F.N, 0.34, 0.12, -0.12, -0.2); hojas(g, F.puntas, 0.66);
}));
// Una ola de luz que avanza desde (x, y) y enciende la lámina L: u de 0 a 1; R: hasta dónde llega.
function ola(g, n, L, x, y, R, u) {
  if (u >= 0.999) return pon(g, L); const p = pizarra("ola " + n, L.w, L.h), r = mez(-30, R + 60, u), cx = (x - L.caja[0]) * L.q, cy = (y - L.caja[1]) * L.q, gr = (a, b, ps) => { const d = p.createRadialGradient(cx, cy, Math.max(0, a * L.q), cx, cy, Math.max(0.1, b * L.q)); ps.forEach(([o, c]) => d.addColorStop(o, c)); p.fillStyle = d; p.fillRect(0, 0, L.w, L.h); };
  p.drawImage(L.c, 0, 0); p.globalCompositeOperation = "source-atop"; gr(r - 52, r, [[0, "rgba(255,246,205,0)"], [0.6, "rgba(255,246,205,0.55)"], [1, "rgba(255,246,205,0.55)"]]); p.globalCompositeOperation = "destination-in"; gr(r - 34, r, [[0, "rgba(0,0,0,1)"], [1, "rgba(0,0,0,0)"]]); g.drawImage(p.canvas, L.caja[0], L.caja[1], L.w / L.q, L.h / L.q);
}

// La tráquea con sus anillos, la laringe y el paso hasta la boca. De lado, el camino termina en los labios (boca).
const VIA = { frente: [[0, -408], [0, -450], [0, -500], [0, -528], [0, -548], [0, -560]], lado: [[-8, -404], [-6, -440], [0, -490], [4, -520], [10, -542], [34, -556], [66, -560], [96, -560]] };
const CAJAV = { frente: [-76, -640, 76, -372], lado: [-76, -636, 172, -372] }, ANILLO = ["#FFF9EC", "#F0DDBB", "#A98A5C"], TUBO = ["#FFCFC8", "#E98E92", "#7E3043"], ROSADO = { contraluz: "255,190,200", alContra: 0.5 };
const traquea = (v) => una("traquea " + v, () => lamina(CAJAV[v], 4, (g) => {
  const C = suaviza(VIA[v], 60), fr = v === "frente", corte = C.findIndex((c) => c.y < -506), n = corte; // de la laringe para arriba, solo un velo
  const alto = C.slice(n - 1), R = alto.map((c, i) => mez(8, fr ? 15 : 10, i / (alto.length - 1))); g.save(); const d = fr ? g.createLinearGradient(0, -505, 0, -575) : g.createLinearGradient(0, -505, 110, -560); d.addColorStop(0, "rgba(233,142,146,0.75)"); d.addColorStop(0.55, "rgba(233,142,146,0.28)"); d.addColorStop(1, "rgba(233,142,146,0)"); g.fillStyle = d; g.fill(contornoTubo(alto, R)); g.restore();
  if (fr) for (const s of [-1, 1]) tubo(g, [[0, -411], [s * 14, -400], [s * 31, s < 0 ? -388 : -386]], [7.4, 6.6, 6], TUBO, ROSADO);
  tubo(g, C.slice(0, n + 1).map((c) => [c.x, c.y]), 9, TUBO, ROSADO);
  const anillo = (x, y, a, r, l) => { g.save(); g.translate(x, y); g.rotate(a); for (const [c, w, dy] of [["rgba(70,20,35,0.45)", l + 1.4, 0.7], [ANILLO[2], l, 0.35], [ANILLO[1], l * 0.8, 0], [ANILLO[0], l * 0.34, -0.45]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-r, -1.6 + dy); g.quadraticCurveTo(0, 3.1 + dy, r, -1.6 + dy); g.stroke(); } g.restore(); };
  const total = C[n]; let D = 0; for (let i = 1; i <= n; i++) { D += Math.hypot(C[i].x - C[i - 1].x, C[i].y - C[i - 1].y); if (D > 8.2) { D = 0; anillo(C[i].x, C[i].y, Math.atan2(C[i].y - C[i - 1].y, C[i].x - C[i - 1].x) + Math.PI / 2, 8.3, 4); } }
  if (fr) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const u = (i + 0.9) / 3.4; anillo(s * 31 * u, mez(-410, -387, u) + 0.5, s * 0.65, 5.9, 3); }
  const [x, y] = [total.x, total.y - 2], L = new Path2D(fr ? "M-15 -12Q-12 -14 -9 -8Q-4 -3 0 -8Q4 -3 9 -8Q12 -14 15 -12Q17 0 11 9Q5 14 0 14Q-5 14 -11 9Q-17 0 -15 -12Z" : "M-9 -12Q-2 -16 5 -10Q14 -4 13 2Q10 9 6 13Q-2 16 -9 11Q-12 0 -9 -12Z"); g.translate(x, y); volumen(g, L, ANILLO, { caja: [-16, -14, 16, 14], ...ROSADO }); g.strokeStyle = "rgba(120,90,50,0.4)"; g.lineWidth = 0.9; g.beginPath(); if (fr) { g.moveTo(0, -7); g.lineTo(0, 10); } g.stroke();
}));
const viaLuz = (v, color) => una("via " + v + color, () => lamina(CAJAV[v], 3, (g, w, h) => { const c = aLista(color), C = suaviza(VIA[v], 50), P = new Path2D(); C.forEach((p, i) => P[i ? "lineTo" : "moveTo"](p.x, p.y)); for (const [b, a, l, q] of [[24, 0.9, 16, `rgb(${ascua(c)})`], [6, 0.9, 11, `rgb(${ascua(c)})`], [2, 1, 7, `rgb(${c})`], [1.5, 0.95, 3, claro(c, 0.65)]]) { g.filter = `blur(${b}px)`; g.globalAlpha = a; g.strokeStyle = q; g.lineWidth = l; g.stroke(P); } }));

// Los pulmones, con su tráquea hasta la boca. aire: 0 vacíos, 1 llenos (usa respira(t) para que respiren solos). luz: 0 a 1,
// el árbol de los bronquios se enciende desde el centro hacia las puntas, de un color; sale: 0 a 1, esa luz sube por la tráquea
// y llega a la boca. vista: "frente" o "lado" (mirando a la derecha).
export const respira = (t, cada = 4) => { const u = ((t / cada) % 1 + 1) % 1; return u < 0.42 ? k.suave(u / 0.42) : 1 - k.suave((u - 0.42) / 0.58); };
export function pulmones(g, { aire = 0.4, luz = 0, sale = 0, color = "#FFB81F", t = 0, vista = "frente", al = 1 } = {}) {
  if (al <= 0.003) return; const fr = vista === "frente", a = acota(aire, 0, 1.2), c = aLista(color), L = acota(luz), S = acota(sale); g.save(); g.globalAlpha *= al; pon(g, traquea(fr ? "frente" : "lado"));
  for (const n of fr ? ["der", "izq"] : ["lado"]) {
    const [x, y] = RAIZ[n][2], j = CAJAP[n], mx = (j[0] + j[2]) / 2, my = (j[1] + j[3]) / 2; g.save(); g.translate(x, y + 2 * a); g.scale(1 + 0.085 * a, 1 + 0.1 * a); g.translate(-x, -y);
    if (L > 0) { g.save(); g.globalCompositeOperation = "lighter"; k.brillo(g, mx, my, 330, ascua(c).join(","), 0.5 * L); g.restore(); }
    g.save(); g.globalAlpha *= 1 - 0.42 * L; pon(g, carne(n)); g.restore();
    if (L > 0.003) { const [x0, y0] = RAIZ[n][0], R = fr ? 215 : 150; ola(g, n, arbolLuz(n, color), x0, y0, R, L); const r = k.azar(n.length + n.charCodeAt(0)); g.globalCompositeOperation = "lighter"; for (const h of arbol(n).puntas) { const f = r() * 6.28, v = Math.max(0, Math.sin(t * (1.3 + 1.8 * r()) + f)) ** 5, d = mez(-30, R + 60, L) - Math.hypot(h.x - x0, h.y - y0) - 20; if (v > 0.08 && d > 0) k.brillo(g, h.x, h.y, 15, c.join(","), 0.85 * v * Math.min(1, d / 20)); } }
    g.restore();
  }
  if (S > 0.003) { const V = fr ? "frente" : "lado", C = suaviza(VIA[V], 50), R = fr ? 152 : 188, p = C[Math.min(50, Math.round(S * 50))]; ola(g, "via", viaLuz(V, color), ...VIA[V][0], R, S); g.globalCompositeOperation = "lighter"; k.brillo(g, p.x, p.y, 62, c.join(","), 0.9 * Math.min(1, S * 8)); }
  g.restore();
}

// ---------------------------------------------------------------- el esófago y el corazón
const GUSTO = { frente: [[3, -530], [3, -480], [-3, -430], [-2, -390], [4, -345], [13, -300], [28, -268], [42, -250]], lado: [[10, -540], [-4, -512], [-14, -470], [-20, -420], [-22, -370], [-17, -320], [-4, -275], [12, -250]] };
const esof = (v) => una("esofago " + v, () => lamina([-50, -560, 70, -226], 4, (g) => { tubo(g, GUSTO[v], [6, 7, 7, 7, 7.5, 8, 9, 10.5], ["#FFC9BC", "#D9787A", "#6E2336"], ROSADO); g.strokeStyle = "rgba(110,35,54,0.28)"; g.lineWidth = 0.8; for (const c of suaviza(GUSTO[v], 44)) { const a = Math.atan2(c.ny, c.nx); g.save(); g.translate(c.x, c.y); g.rotate(a); g.beginPath(); g.moveTo(-6, 0); g.quadraticCurveTo(0, 2.4, 6, 0); g.stroke(); g.restore(); } const [x, y] = GUSTO[v].at(-1), d = g.createLinearGradient(x - 10, y - 44, x, y + 6); d.addColorStop(0, "#000"); d.addColorStop(1, "rgba(0,0,0,0)"); g.globalCompositeOperation = "destination-in"; g.fillStyle = d; g.fillRect(-100, -700, 300, 600); }));
export function esofago(g, { vista = "frente", al = 1 } = {}) { if (al <= 0.003) return; g.save(); g.globalAlpha *= al; pon(g, esof(vista)); g.restore(); }

const ROJO = ["#FF9E92", "#E3343F", "#70081C"], VENA = ["#CDC2FF", "#7F6CDA", "#2C2070"];
const PARTES = [ // de atrás hacia delante: [color, abultado, base, contorno o tubo [puntos, radios]]
  [VENA, 1, 0, [[[-23, -440], [-24, -410], [-20, -380]], [8.5, 8.5, 9]]], [ROJO, 1, 3, [[[14, -434], [7, -454]], [4.6, 3.8]]], [ROJO, 1, 3, [[[28, -438], [28, -460]], [4, 3.4]]], [ROJO, 1, 3, [[[41, -432], [49, -452]], [4, 3.4]]], [ROJO, 1, 2, [[[6, -372], [0, -402], [9, -427], [30, -435], [48, -423], [53, -400]], [11.5, 11.5, 11, 10.5, 9.5, 8.5]]],
  [["#FFB3AB", "#DB6069", "#641732"], 1, 4, [[-34, -392], [-22, -398], [-8, -390], [-3, -372], [-7, -348], [-18, -334], [-31, -338], [-39, -356], [-40, -376]]], [VENA, 1, 7, [[[27, -362], [32, -390], [46, -406], [70, -409]], [11.5, 11, 9.5, 7.5]]], [["#FFB3AB", "#DB6069", "#641732"], 1, 8, [[45, -388], [56, -393], [67, -385], [67, -370], [57, -361], [46, -367]]],
  [["#FF9F8C", "#DE4742", "#690F1E"], 0.86, 3, [[-20, -374], [-4, -387], [16, -390], [36, -384], [54, -370], [68, -350], [78, -328], [82, -308], [77, -296], [64, -291], [45, -290], [22, -293], [0, -301], [-14, -315], [-23, -336], [-26, -358]]],
];
const CAJAH = [-58, -470, 96, -280];
const corazonLam = () => una("corazon", () => lamina(CAJAH, 4, (g, w, h) => {
  const Z = F32(w * h).fill(-1e3), de = new Uint8Array(w * h), A = F32(w * h), q = 4, col = PARTES.map(([p]) => tres3(p));
  PARTES.forEach(([, f, base, forma], n) => { const p = forma[0][0].length ? contornoTubo(suaviza(forma[0], 24), suaviza(forma[0], 24).map((c) => { const s = c.u * (forma[1].length - 1), j = Math.min(forma[1].length - 2, s | 0); return mez(forma[1][j], forma[1][j + 1], s - j); })) : cerrada(forma), a = campo(w, h, (g) => { g.scale(q, q); g.translate(-CAJAH[0], -CAJAH[1]); g.fill(p); }), u = infla(a, w, h, 0.00005, 8); for (let i = 0; i < u.length; i++) { if (a[i] < 0.02) continue; const z = f * Math.sqrt(Math.max(0, u[i])) + base * q; if (z > Z[i]) de[i] = n; Z[i] = funde(Z[i], z, 2.2 * q); if (a[i] > A[i]) A[i] = a[i]; } });
  let m = 1e9; for (const z of Z) if (z > -900 && z < m) m = z; for (let i = 0; i < Z.length; i++) if (Z[i] < -900) Z[i] = m - 6; const sur = borroso(campo(w, h, (g) => { g.scale(q, q); g.translate(-CAJAH[0], -CAJAH[1]); g.lineWidth = 5; g.stroke(new Path2D("M30 -384C36 -360 46 -328 62 -294M-22 -372C-10 -352 0 -330 2 -302")); }), w, h, 6), T = F32(w * h), r = k.azar(3), f = Array.from({ length: 5 }, () => [0.5 + r(), r() * 6.28]);
  for (let i = 0; i < Z.length; i++) { Z[i] -= 7 * sur[i]; const x = (i % w) / q, y = ((i / w) | 0) / q; if (de[i] === 8) T[i] = 0.022 * Math.sin(0.95 * x + 0.62 * y + 1.6 * Math.sin(y * 0.11 + f[0][1])) + 0.018 * Math.sin(1.7 * x + 1.15 * y + 2 * Math.sin(x * 0.09)); }
  metida(g, ilumina(borroso(Z, w, h, 1, 2), A, w, h, (i) => col[de[i]], { T, humedo: 0.75, contra: [255, 190, 200] }), w, h);
  for (const [x, y, a, r, c] of [[-23, -446.5, 0.03, 7.4, VENA], [76.5, -409.5, 1.5, 6.4, VENA], [6, -457, -0.3, 3.1, ROJO], [28, -462.6, 0, 2.8, ROJO], [50, -454.6, 0.35, 2.8, ROJO]]) { g.save(); g.translate(x, y); g.rotate(a); const e = (r, q, f) => { g.fillStyle = f; g.beginPath(); g.ellipse(0, 0, r, q, 0, 0, 6.28); g.fill(); }; e(r * 1.08, r * 0.46, c[0]); e(r * 0.86, r * 0.32, c[2]); g.restore(); }
  g.save(); g.clip(cerrada(PARTES[8][3])); const grasa = (d, l, a) => { g.globalAlpha = a; g.strokeStyle = "#FFD58A"; g.lineWidth = l; g.filter = "blur(4px)"; g.stroke(new Path2D(d)); g.filter = "none"; }; grasa("M30 -386C36 -360 46 -328 60 -298", 4.5, 0.6); grasa("M-24 -372C-6 -380 20 -384 44 -376", 5, 0.5);
  for (const [c, l, dx, dy, a] of [["#6B0A1C", 2.5, 0.5, 0.6, 0.6], ["#F0505A", 1.9, 0, 0, 1], ["#FFC0BC", 0.6, -0.35, -0.4, 0.9]]) { g.save(); g.translate(dx, dy); g.globalAlpha = a; g.strokeStyle = c; for (const [d, e] of [["M31 -386C37 -360 47 -328 61 -298", 1], ["M35 -366C46 -358 56 -344 64 -326", 0.7], ["M41 -344C50 -338 58 -326 66 -310", 0.62], ["M36 -362C26 -350 20 -338 18 -322", 0.62], ["M46 -326C38 -318 34 -310 33 -300", 0.55], ["M-22 -368C-14 -352 -8 -334 2 -304", 0.8], ["M-14 -350C-4 -346 6 -336 10 -322", 0.55]]) { g.lineWidth = l * e; g.stroke(new Path2D(d)); } g.restore(); } g.restore();
}));
// El corazón late solo con t, a ppm pulsos por minuto; late: con cuánta fuerza (0 quieto, 1 normal, más para un susto).
export function corazon(g, { late = 1, t = 0, ppm = 72, vista = "frente", al = 1 } = {}) {
  if (al <= 0.003) return; const u = (((t * ppm) / 60) % 1 + 1) % 1, go = (a, s) => Math.exp(-(((u - a) / s) ** 2)), p = late * (go(0.12, 0.055) + 0.55 * go(0.34, 0.06) - 0.35 * go(0.22, 0.05)), x = 22, y = -372; g.save(); g.globalAlpha *= al; if (vista === "lado") { g.translate(4, -66); g.scale(0.8, 0.82); }
  g.translate(x, y); g.scale(1 + 0.05 * p, 1 + 0.035 * p); g.rotate(-0.012 * p); g.translate(-x, -y); pon(g, corazonLam()); g.restore();
}

// ---------------------------------------------------------------- las costillas: huesos de fantasma, para que se lea la caja del pecho
const hueso = () => una("hueso", () => lamina([-176, -492, 176, 30], 2.5, (g) => {
  const pinta = (p, a) => { g.save(); g.globalAlpha = a; g.fillStyle = "rgba(255,246,227,0.3)"; g.fill(p); g.clip(p); g.strokeStyle = "rgba(255,250,236,0.95)"; g.lineWidth = 1.7; g.stroke(p); g.restore(); }, arco = (P, r, a) => { for (const s of [-1, 1]) { const C = suaviza(P.map(([x, y]) => [s * x, y]), 30); pinta(contornoTubo(C, C.map((c) => r * (1 - 0.15 * c.u))), a); } };
  for (let i = 0; i < 20; i++) { const y = -474 + i * 23.5, w = mez(9, 16, i / 19), a = w * 0.62; pinta(new Path2D(`M${-w} ${y - 7.5}Q0 ${y - 6} ${w} ${y - 7.5}Q${w - 1.5} ${y - 4} ${w - 1} ${y - 2.5}L${w + a} ${y - 3.5}Q${w + a + 3} ${y} ${w + a} ${y + 2}L${w - 1} ${y + 2.5}Q${w - 1} ${y + 5} ${w} ${y + 7.5}Q0 ${y + 9} ${-w} ${y + 7.5}Q${-w + 1} ${y + 5} ${-w + 1} ${y + 2.5}L${-w - a} ${y + 2}Q${-w - a - 3} ${y} ${-w - a} ${y - 3.5}L${-w + 1} ${y - 2.5}Q${-w + 1.5} ${y - 4} ${-w} ${y - 7.5}Z`), 0.5); }
  for (let i = 0; i < 8; i++) { const y = -464 + i * 21.5, w = [74, 106, 126, 139, 147, 152, 154, 152, 147][i], x = [17, 16, 15, 15, 16, 20, 34, 54, 76][i], f = [-446, -424, -402, -379, -356, -336, -321, -307, -292][i] + (i > 6 ? 16 : 0); arco([[10, y], [w * 0.55, y - 6], [w * 0.93, y + 10], [w, y + 27]], 4, 0.42); arco([[w, y + 27], [w * 0.95, y + 45], [mez(w, x, 0.5), mez(y + 62, f + 14, 0.5)], [x, f]], 4.4, i > 6 ? 0.45 : 0.8); }
  arco([[12, -462], [62, -470], [120, -462], [172, -458]], 4.4, 0.8); pinta(new Path2D("M-13 -458Q0 -450 13 -458L11 -436L8 -428L10 -360L7 -326Q0 -306 -7 -326L-10 -360L-8 -428L-11 -436Z"), 0.8);
}));
// Van detrás de los pulmones, con la columna. Suben y se abren con el aire.
export function costillas(g, { aire = 0.4, al = 0.5 } = {}) { if (al <= 0.003) return; g.save(); g.globalAlpha *= al; g.translate(0, -470 - 7 * aire); g.scale(1 + 0.045 * aire, 1 - 0.012 * aire); g.translate(0, 470); pon(g, hueso()); g.restore(); }

// Todo lo que hay, en su sitio. Cada uno con sus opciones, o false para quitarlo: organos(g, { t, pulmones: { luz: 1 }, corazon: false })
export function organos(g, { t = 0, aire = respira(t), vista = "frente", al = 1, costillas: h = {}, esofago: e = {}, pulmones: p_ = {}, corazon: c = {} } = {}) {
  if (al <= 0.003) return; if (al < 0.995) { const W = g.canvas.width, H = g.canvas.height, p = pizarra("organos", W, H); p.setTransform(g.getTransform()); organos(p, { t, aire, vista, costillas: h, esofago: e, pulmones: p_, corazon: c }); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha *= al; g.drawImage(p.canvas, 0, 0); g.restore(); return; }
  const lado = vista === "lado", late = () => c && corazon(g, { t, vista, ...c }); g.save(); if (h && !lado) costillas(g, { aire, ...h }); if (e) esofago(g, { vista, ...e }); if (lado) late(); if (p_) pulmones(g, { aire, t, vista, ...p_ }); if (!lado) late(); g.restore();
}

// ================================================================ los caminos y las cámaras
// Por dónde viaja lo que va por dentro, en coordenadas del cuerpo. De frente, los del brazo siguen la pose: enRuta(ruta, u, brazo).
const porBrazo = (b = {}) => { const B = poseBrazo(b), L = b.lado ?? -1; return [[0, -140], [L * 14, -225], [L * 52, -325], [L * 120, -396], [L * (HOM[0] - 16), HOM[1] + 6], [L * (HOM[0] + 46 * B.d1[0]), HOM[1] + 46 * B.d1[1]], [L * B.B[0], B.B[1]]]; };
export const RUTAS = {
  frente: { pancaABrazo: porBrazo, pancaAFrente: [[0, -140], [3, -230], [-3, -330], [2, -430], [0, -520], [-4, -600], [2, -660], [14, -706]], pancaABoca: [[0, -140], [6, -230], [-4, -320], [0, -400], [0, -480], [0, -530], [0, -560]], pancaAPierna: [[0, -140], [26, -84], [66, -28], [92, 50], [98, 150], [95, 250], [93, 330]] },
  lado: { pancaABoca: [[30, -140], [22, -220], [8, -310], [-7, -384], [-6, -440], [0, -490], [4, -520], [10, -542], [34, -556], [66, -560], [96, -560]], pancaAtras: [[30, -140], [16, -92], [-8, -54], [-34, -26], [-60, -8]] },
};
// Un punto de la ruta: u de 0 a 1, a paso parejo. Devuelve { x, y, ang }.
const medidas = new WeakMap();
export function enRuta(ruta, u, brazo) {
  const P = typeof ruta === "function" ? ruta(brazo) : ruta; let M = medidas.get(P); if (!M) { const C = suaviza(P, 120); let l = 0; M = C.map((c, i) => { if (i) l += Math.hypot(c.x - C[i - 1].x, c.y - C[i - 1].y); return [c.x, c.y, l]; }); medidas.set(P, M); }
  const s = acota(u) * M[M.length - 1][2]; let i = 1; while (i < M.length - 1 && M[i][2] < s) i++; const a = M[i - 1], b = M[i], f = acota((s - a[2]) / (b[2] - a[2] || 1)); return { x: mez(a[0], b[0], f), y: mez(a[1], b[1], f), ang: Math.atan2(b[1] - a[1], b[0] - a[0]) };
}
// Las cajas de cada cosa [x0, y0, x1, y1], para acercar la cámara: encuadra(g, CAJAS.pulmones, [90, 500, 900, 900]) y luego se dibuja.
export const CAJAS = { cuerpo: [-300, -765, 300, 755], cabeza: [-105, -760, 105, -510], torso: [-215, -480, 215, 60], pulmones: [-155, -560, 155, -262], corazon: [-45, -458, 88, -286], panza: [-150, -260, 150, 20], brazo: [-440, -540, -150, -180] };
export function encuadra(g, [x0, y0, x1, y1], [x, y, w, h]) { const e = Math.min(w / (x1 - x0), h / (y1 - y0)), r = { x: x + w / 2 - (e * (x0 + x1)) / 2, y: y + h / 2 - (e * (y0 + y1)) / 2, e }; g.translate(r.x, r.y); g.scale(e, e); return r; }
export const _ = { carne, arbolLuz, arbol, pon, fijas, resplandor, filo, bordes, ventana, relieve, silueta, poseBrazo, contornoBrazo, REPOSO, CW, CH, CB, RES, cristal, aLienzo };

// (en obras) El cuerpo de vidrio y lo que lleva dentro.
import { Path2D } from "@napi-rs/canvas";
import * as k from "#kit";
import { PAL, contornoTubo, paleta, rgb, suaviza } from "#piezas/pintura.js";

// ================================================================ esculpir: de una forma a una lámina con volumen
// Un campo es un Float32Array de w × h. Una forma se infla como un globo (infla), se le suman relieves (surcos, fibras) y
// se ilumina píxel a píxel (ilumina). Se hace una vez, la primera que se usa, y queda guardado como imagen.
const F32 = (n) => new Float32Array(n), acota = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), rampa = (v, a, b) => { const u = acota((v - a) / (b - a)); return u * u * (3 - 2 * u); };
// lo que pinta f(g) en blanco, como campo de 0 a 1
export function campo(w, h, f) { const c = k.lienzo(w, h), g = c.getContext("2d"); g.fillStyle = g.strokeStyle = "#fff"; g.lineCap = g.lineJoin = "round"; f(g); const d = g.getImageData(0, 0, w, h).data, r = F32(w * h); for (let i = 0; i < r.length; i++) r[i] = d[i * 4 + 3] / 255; return r; }
export function borroso(f, w, h, r, pasadas = 2) {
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
export function infla(D, w, h, plano = 0, finas = 16) {
  const niv = [{ D, w, h }];
  while (Math.min(w, h) > 20) { const W = w >> 1, H = h >> 1, E = F32(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = 2 * y * w + 2 * x; E[y * W + x] = Math.min(D[i], D[i + 1], D[i + w], D[i + w + 1]); } D = E; w = W; h = H; niv.push({ D, w, h }); }
  let U = null, pw = 0, ph = 0;
  for (let n = niv.length - 1; n >= 0; n--) {
    const { D, w, h } = niv[n], s = 2 ** n, V = F32(w * h), c = 2 * s * s, q = 1 / (4 + plano * s * s);
    if (U) for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { if (D[y * w + x] < 0.5) continue; const X = acota((x - 0.5) / 2, 0, pw - 1.001), Y = acota((y - 0.5) / 2, 0, ph - 1.001), a = X | 0, b = Y | 0, u = X - a, v = Y - b, i = b * pw + a; V[y * w + x] = (U[i] * (1 - u) + U[i + 1] * u) * (1 - v) + (U[i + pw] * (1 - u) + U[i + pw + 1] * u) * v; }
    const it = n === niv.length - 1 ? 160 : n === 0 ? finas : 36, om = n === 0 ? 1.35 : 1.6;
    for (let k = 0; k < it * 2; k++) for (let y = 1; y < h - 1; y++) for (let x = 1 + ((y + k) & 1), i = y * w + x; x < w - 1; x += 2, i += 2) if (D[i] >= 0.5) V[i] += om * ((V[i - 1] + V[i + 1] + V[i - w] + V[i + w] + c) * q - V[i]);
    U = V; pw = w; ph = h;
  }
  return U;
}
const raiz = (U, f = 1) => { const r = F32(U.length); for (let i = 0; i < r.length; i++) r[i] = f * Math.sqrt(Math.max(0, U[i])); return r; };
// la pendiente de un campo de alturas, sumada a las que ya haya: P = { x, y }
export function pendiente(Z, w, h, f = 1, P = { x: F32(w * h), y: F32(w * h) }) { for (let y = 1; y < h - 1; y++) for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) { P.x[i] += f * 0.5 * (Z[i + 1] - Z[i - 1]); P.y[i] += f * 0.5 * (Z[i + w] - Z[i - w]); } return P; }

// ================================================================ el cuerpo: sus contornos
// Media figura (x > 0); la otra media, en espejo. Las medidas, las de cuerpo-medidas.js.
export function cerrada(P, m = [1, 0, 0, 1, 0, 0]) { const n = P.length, q = (i) => { const [x, y] = P[(i + n) % n]; return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }; let s = `M${q(0)}`; for (let i = 0; i < n; i++) { const a = q(i - 1), b = q(i), c = q(i + 1), d = q(i + 2); s += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (d[0] - b[0]) / 6} ${c[1] - (d[1] - b[1]) / 6} ${c}`; } return new Path2D(s + "Z"); }
const doble = (P) => [...P, ...P.slice().reverse().filter(([x]) => Math.abs(x) > 0.5).map(([x, y]) => [-x, y])];
const dedo = (pts, r) => { const C = suaviza(pts, 14); return contornoTubo(C, C.map((c) => r * (1 - 0.22 * c.u))); };
const CUERPO = {
  tronco: cerrada(doble([[0, -478], [34, -474], [70, -470], [110, -462], [150, -456], [182, -451], [205, -438], [212, -412], [204, -375], [190, -345], [180, -312], [171, -280], [159, -247], [145, -214], [134, -184], [133, -152], [142, -114], [153, -72], [161, -30], [164, 10], [158, 50], [128, 78], [70, 72], [22, 60], [0, 52]])),
  cuello: cerrada(doble([[0, -575], [44, -575], [47, -530], [48, -505], [51, -488], [62, -474], [84, -460], [60, -430], [0, -420]])),
  cabeza: cerrada(doble([[0, -757], [25, -754], [48, -745], [68, -729], [83, -706], [91, -678], [92, -650], [89, -622], [83, -597], [74, -572], [60, -547], [41, -527], [19, -517], [0, -515]])),
  oreja: cerrada([[86, -662], [95, -668], [103, -662], [104, -644], [98, -624], [91, -610], [85, -616]]),
  pierna: cerrada([[84, -60], [128, -58], [157, -28], [166, 12], [169, 60], [167, 118], [161, 180], [153, 238], [145, 292], [140, 326], [140, 352], [140, 378], [146, 412], [151, 452], [149, 496], [141, 548], [131, 602], [124, 650], [122, 676], [125, 692], [120, 714], [84, 714], [78, 690], [79, 668], [76, 640], [68, 592], [56, 542], [47, 496], [44, 454], [47, 414], [50, 386], [47, 360], [46, 334], [44, 304], [37, 264], [27, 212], [17, 152], [9, 98], [4, 54], [14, 6], [46, -40]]),
  brazo: cerrada([[190, -455], [214, -449], [233, -430], [243, -398], [248, -360], [253, -326], [260, -292], [266, -258], [272, -226], [282, -196], [292, -164], [299, -126], [302, -84], [302, -40], [301, 0], [299, 24], [268, 26], [265, 2], [259, -36], [248, -78], [234, -120], [223, -158], [217, -192], [213, -222], [205, -258], [194, -296], [182, -330], [168, -362], [152, -392], [150, -424], [166, -446]]),
  palma: cerrada([[268, 8], [262, 26], [257, 46], [258, 66], [266, 80], [284, 84], [302, 80], [310, 62], [309, 38], [304, 18], [299, 8]]),
  menique: dedo([[303, 66], [305, 82], [306, 96], [306, 105]], 7), anular: dedo([[292, 72], [293, 90], [295, 107], [296, 118]], 8), medio: dedo([[279, 72], [279, 92], [281, 110], [284, 122]], 8.4), indice: dedo([[266, 66], [264, 84], [266, 102], [271, 114]], 8.2), pulgar: dedo([[266, 28], [255, 44], [248, 60], [247, 76]], 9.4),
  pie: cerrada([[84, 676], [80, 698], [77, 716], [76, 732], [84, 743], [104, 746], [128, 746], [148, 741], [156, 730], [150, 716], [138, 702], [127, 688], [121, 676]]),
  dedo1: cerrada([[74, 734], [77, 724], [88, 721], [98, 726], [100, 738], [96, 749], [84, 751], [76, 746]]), dedo2: cerrada([[99, 738], [101, 728], [109, 726], [115, 732], [115, 743], [109, 750], [102, 748]]), dedo3: cerrada([[114, 738], [116, 729], [123, 727], [129, 732], [129, 741], [124, 748], [117, 747]]), dedo4: cerrada([[128, 737], [130, 728], [136, 727], [141, 731], [141, 739], [137, 745], [131, 744]]), dedo5: cerrada([[140, 734], [142, 726], [148, 725], [153, 729], [152, 737], [147, 742], [142, 740]]),
};
const CENTRALES = ["tronco", "cuello", "cabeza"];
let SILUETA;
export const silueta = () => (SILUETA ??= (() => { const p = new Path2D(); let s = null; for (const n in CUERPO) { const q = new Path2D(); q.addPath(CUERPO[n]); if (!CENTRALES.includes(n)) q.addPath(CUERPO[n], { a: -1, b: 0, c: 0, d: 1, e: 0, f: 0 }); s = s ? s.op(q, 2) : q; } p.addPath(s); return p; })());

// Los músculos de delante (media figura): sus contornos. Dan el relieve del vidrio y se pintan con musculos().
const MUSCULOS = {
  pecho: [[[7, -444], [40, -455], [86, -452], [130, -441], [168, -414], [189, -388], [177, -362], [156, -342], [118, -326], [70, -319], [28, -322], [9, -338], [6, -392]]],
  hombro: [[[128, -447], [160, -457], [192, -456], [218, -446], [236, -424], [245, -392], [249, -356], [252, -324], [247, -314], [233, -340], [212, -367], [187, -391], [159, -413], [138, -431]]],
  biceps: [[[201, -374], [219, -362], [236, -330], [247, -292], [252, -258], [251, -232], [246, -210], [239, -214], [227, -242], [214, -280], [203, -318], [197, -350]]],
  abdomen: [[[5, -318], [26, -316], [46, -300], [52, -286], [28, -282], [6, -283]], [[5, -278], [30, -277], [54, -280], [55, -258], [51, -240], [28, -237], [6, -238]], [[5, -232], [28, -231], [51, -234], [52, -212], [48, -192], [27, -188], [6, -189]], [[5, -183], [26, -182], [47, -186], [47, -150], [41, -110], [28, -62], [14, -24], [6, -22], [5, -100]]],
  oblicuos: [[[62, -300], [92, -286], [124, -262], [150, -250], [138, -216], [128, -186], [127, -154], [134, -118], [142, -84], [118, -70], [84, -46], [52, -30], [44, -72], [54, -130], [58, -190], [60, -250]]],
  serrato: [[[128, -322], [158, -338], [164, -322], [138, -302]], [[134, -296], [164, -314], [166, -296], [142, -274]], [[138, -268], [164, -288], [162, -268], [146, -250]]],
  trapecio: [[[52, -500], [56, -484], [74, -472], [112, -461], [150, -455], [120, -451], [84, -457], [62, -464], [50, -478]]],
  antebrazo: [[[262, -214], [276, -192], [289, -156], [296, -114], [297, -66], [293, -30], [284, -34], [276, -80], [265, -126], [255, -166], [252, -196]], [[222, -206], [238, -190], [250, -156], [261, -112], [270, -66], [274, -30], [266, -30], [254, -70], [240, -112], [228, -152], [220, -186]]],
  cuadriceps: [[[104, -12], [121, 40], [128, 110], [125, 190], [113, 262], [101, 314], [90, 314], [80, 262], [74, 190], [76, 110], [87, 40]], [[136, 20], [155, 62], [161, 118], [157, 180], [149, 242], [139, 298], [126, 324], [110, 318], [118, 264], [130, 192], [134, 112]], [[60, 176], [70, 220], [78, 268], [87, 312], [78, 334], [60, 331], [48, 305], [45, 268], [49, 222]]],
  aductores: [[[14, 40], [44, -2], [76, -30], [82, 30], [70, 104], [60, 168], [44, 236], [33, 214], [21, 142], [13, 86]]],
  pantorrilla: [[[60, 392], [66, 420], [73, 466], [75, 518], [70, 562], [59, 545], [50, 505], [46, 460], [49, 418]], [[128, 390], [141, 412], [149, 450], [147, 498], [138, 546], [126, 568], [121, 520], [122, 466], [122, 420]]],
  tibial: [[[104, 396], [118, 430], [119, 490], [112, 560], [104, 622], [97, 656], [94, 600], [96, 520], [96, 440]]],
};
// Las alturas del cuerpo, de frente: la piel inflada de una pieza, la cabeza y los dedos aparte, y el relieve de los músculos.
const CB = [-330, -768, 330, 762]; // la caja del cuerpo entero
let RELIEVE;
export function relieveCuerpo(R = 1.5) {
  return (RELIEVE ??= (() => {
    const w = Math.round((CB[2] - CB[0]) * R), h = Math.round((CB[3] - CB[1]) * R), Z = F32(w * h).fill(-1e3);
    const mete = (X, z, K) => { const a = Z[X], q = K * R; if (a < -900) { Z[X] = z; return; } const d = Math.max(q - Math.abs(a - z), 0) / q; Z[X] = Math.max(a, z) + d * d * q * 0.25; };
    const parte = (ns, f, base, K, plano = 0) => {
      const cs = ns.map((n) => CUERPO[n].computeTightBounds()), una = ns.length > 1, x0 = una ? 0 : Math.floor((cs[0][0] - CB[0]) * R) - 3, y0 = una ? 0 : Math.floor((cs[0][1] - CB[1]) * R) - 3, W = una ? w : Math.ceil((cs[0][2] - cs[0][0]) * R) + 6, H = una ? h : Math.ceil((cs[0][3] - cs[0][1]) * R) + 6;
      const A = campo(W, H, (g) => { g.translate(-x0, -y0); g.scale(R, R); g.translate(-CB[0], -CB[1]); for (const n of ns) { g.fill(CUERPO[n]); if (una) { g.save(); g.scale(-1, 1); g.fill(CUERPO[n]); g.restore(); } } }), U = infla(A, W, H, plano / (R * R));
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (A[i] < 0.02) continue; const X = x0 + x, Y = y0 + y; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const z = f * Math.sqrt(Math.max(0, U[i])) + base * R; mete(Y * w + X, z, K); if (!una && !CENTRALES.includes(ns[0])) mete(Y * w + (w - 1 - X), z, K); }
    };
    parte(["tronco", "cuello", "pierna", "brazo", "palma", "pie"], 0.95, 0, 1, 0.0004);
    // los músculos, en relieve: cada uno, una almohada. [quién, cuánto sobresale]
    const enCuerpo = (g, f) => { g.scale(R, R); g.translate(-CB[0], -CB[1]); for (const m of [1, -1]) { g.save(); g.scale(m, 1); f(g); g.restore(); } }, pinta = (f, r) => borroso(campo(w, h, (g) => enCuerpo(g, f)), w, h, r * R);
    const alto = { pecho: 0.3, hombro: 0.24, biceps: 0.3, abdomen: 0.26, oblicuos: 0.1, serrato: 0.3, trapecio: 0.3, antebrazo: 0.26, cuadriceps: 0.3, aductores: 0.12, pantorrilla: 0.3, tibial: 0.22 }, trazos = Object.entries(MUSCULOS).map(([n, l]) => [alto[n], l.map((p) => cerrada(p))]);
    const M = campo(w, h, (g) => enCuerpo(g, (g) => { for (const [, l] of trazos) for (const p of l) { g.globalCompositeOperation = "destination-out"; g.lineWidth = 2.4; g.stroke(p); g.globalCompositeOperation = "source-over"; g.fill(p); } })), U = raiz(infla(M, w, h, 0.0012 / (R * R), 10));
    const F = borroso(campo(w, h, (g) => enCuerpo(g, (g) => { for (const [a, l] of trazos) { g.globalAlpha = a; for (const p of l) g.fill(p); } })), w, h, 3); for (let i = 0; i < U.length; i++) U[i] *= F[i];
    const rel = borroso(U, w, h, 3.2 * R, 3); for (let i = 0; i < Z.length; i++) Z[i] += rel[i] * 1.15;
    // huesos que asoman (clavícula, rótula, espinilla, tobillos) y los tendones del cuello
    const hueso = pinta((g) => { g.lineWidth = 6; g.stroke(new Path2D("M12 -461C40 -469 70 -462 110 -458S160 -462 184 -456")); g.beginPath(); g.ellipse(94, 352, 15, 19, 0, 0, 6.28); g.fill(); g.globalAlpha = 0.45; g.lineWidth = 9; g.stroke(new Path2D("M91 388C89 450 91 560 98 640")); g.lineWidth = 7; g.stroke(new Path2D("M66 -512C54 -494 32 -474 11 -463")); g.globalAlpha = 0.8; g.beginPath(); g.arc(83, 682, 7, 0, 6.28); g.arc(120, 690, 7, 0, 6.28); g.fill(); }, 4.5);
    for (let i = 0; i < Z.length; i++) if (hueso[i] > 0) Z[i] += hueso[i] * 7 * R;
    parte(["oreja"], 0.7, 0, 4); parte(["cabeza"], 1.02, 16, 5);
    { // la cabeza, casi lisa: apenas un apunte de las cuencas y de la nariz
      const s1 = pinta((g) => { g.beginPath(); g.ellipse(38, -640, 25, 15, -0.08, 0, 6.28); g.fill(); }, 9), s2 = pinta((g) => { g.beginPath(); g.moveTo(0, -655); g.quadraticCurveTo(6, -636, 6, -620); g.quadraticCurveTo(12, -606, 9, -599); g.lineTo(0, -596); g.fill(); }, 5);
      for (let i = 0; i < Z.length; i++) if (s1[i] + s2[i] > 0) Z[i] += (s2[i] * 7 - s1[i] * 5) * R;
    }
    for (const [n, b] of [["menique", 0], ["anular", 3], ["medio", 6], ["indice", 8], ["pulgar", 14], ["dedo5", 26], ["dedo4", 28], ["dedo3", 30], ["dedo2", 32], ["dedo1", 34]]) parte([n], 1, b, 4);
    return { w, h, R, Z, A: campo(w, h, (g) => { g.scale(R, R); g.translate(-CB[0], -CB[1]); g.fill(silueta()); }) };
  })());
}

// ================================================================ el vidrio
const INK = [5, 14, 12];
const banda = (v, a, b, c, d) => rampa(v, a, b) * (1 - rampa(v, c, d));
// De las pendientes, dos capas: el velo (tinta que oscurece lo de detrás, más espesa hacia el borde) y la luz (reflejos y borde encendido).
export function cristal(P, A, w, h, { izq = [95, 214, 255], der = [200, 255, 62], velo = 0.46 } = {}) {
  const cv = k.lienzo(w, h), cl = k.lienzo(w, h), gv = cv.getContext("2d"), gl = cl.getContext("2d"), V = gv.createImageData(w, h), L = gl.createImageData(w, h), v = V.data, l = L.data;
  for (let i = 0; i < w * h; i++) {
    const a = A[i]; if (a <= 0.004) continue;
    const px = P.x[i], py = P.y[i], z = 1 / Math.sqrt(1 + px * px + py * py), x = -px * z, y = -py * z, f = 1 - z, j = i * 4;
    v[j] = INK[0]; v[j + 1] = INK[1]; v[j + 2] = INK[2]; v[j + 3] = 255 * a * acota(velo + 0.34 * rampa(f, 0.1, 0.75));
    // el borde: encendido en la orilla, un filo oscuro (el espesor) y otra línea más tenue por dentro
    const dir = acota(0.62 + 0.55 * x - 0.3 * y, 0.16, 1.15), filo = rampa(f, 0.5, 0.93) * 1.0 + 0.32 * banda(f, 0.16, 0.3, 0.34, 0.5) + 0.2 * f, u = rampa(x, -0.5, 0.6);
    const b = filo * dir;
    // los reflejos: ventanas de luz largas (la dirección en que rebota la mirada)
    const rx = 2 * z * x, ry = 2 * z * y;
    const r = 0.5 * banda(rx, -0.99, -0.9, -0.72, -0.6) * banda(ry, -0.8, -0.5, 0.3, 0.62) + 0.3 * banda(rx, 0.74, 0.82, 0.88, 0.97) * banda(ry, -0.6, -0.3, 0.3, 0.6) + 0.34 * banda(ry, -0.99, -0.88, -0.7, -0.52) * banda(rx, -0.55, -0.3, 0.25, 0.5);
    for (let c = 0; c < 3; c++) { const col = izq[c] + (der[c] - izq[c]) * u, q = 255 - (255 - col * Math.min(1, b)) * (1 - r * [0.86, 1, 0.98][c]); l[j + c] = q + Math.max(0, b - 0.75) * 150; }
    l[j + 3] = 255 * a;
  }
  gv.putImageData(V, 0, 0); gl.putImageData(L, 0, 0); return { velo: k.fijar(cv), luz: k.fijar(cl) };
}
let VIDRIO;
export function capasCuerpo() { return (VIDRIO ??= (() => { const { w, h, Z, A } = relieveCuerpo(); return cristal(pendiente(Z, w, h), A, w, h); })()); }
export function cuerpoVidrio(g, { x = 540, y = 1100, e = 1, al = 1, t = 0, borde, dentro } = {}) {
  const c = capasCuerpo(), caja = [CB[0], CB[1], CB[2] - CB[0], CB[3] - CB[1]];
  g.save(); g.translate(x, y); g.scale(e, e); g.globalAlpha *= al;
  g.drawImage(c.velo, ...caja);
  if (dentro) { g.save(); g.clip(silueta()); dentro(g); g.restore(); }
  g.globalCompositeOperation = "screen"; g.drawImage(c.luz, ...caja);
  g.restore();
}

// El personaje de Código Fit y sus amigos (pieza), de frente o de lado: 15 caras, manos que llegan a donde les digas y pies que pisan.
//   import { alcanza, alcanzaFrente, cabeza, CARAS, LOOKS, mano, mezCara, mezPose, persona, pisa, pisaFrente, POSES } from "#piezas/persona.js";
//   const r = persona(g, { x: 540, y: 1000, e: 1, t, vista: "frente", look: LOOKS.amigo, cara: CARAS.feliz, pose: POSES.frente.dePie() });
// (x, y): el centro de la cadera; e = 1: 1500 de alto (la coronilla, 755 más arriba; el suelo, 745 más abajo). Devuelve sus puntos en la pantalla:
// cabeza, boca, ojos, pecho, panza, hombro, codo, mano, rodilla, pie… (los dobles, [0, 1]).
//   vista: "frente" o "lado" · mira: 1 hacia la derecha, -1 hacia la izquierda · look: LOOKS.codigo, LOOKS.amigo o uno tuyo con esos campos
//   cara: una de CARAS, o mezCara(a, b, u) para pasar de una a otra · gira: [a los lados, abajo], la cabeza · gota: sudor · vida: 0, ni parpadea ni respira
//   agarra: { izq, der } de frente o { cerca, lejos } de lado: (g, { x, y, ang, e }) => lo que lleva en esa mano · detras, delante: lo que va detrás y delante
// LA POSE: { x, y, torso, curva, cadera, cabeza, hombros: [i, d], gira, brazos: [{ h, c, mano }, …], piernas: [{ h, r, pie }, …] }, en grados desde
// «colgando». Hay hechas en POSES (dePie, trota, corre, tapaAtras, sopla) y se mezclan con mezPose(a, b, u). Para no calcular ángulos:
//   p.brazos[i] = alcanzaFrente(p, i, [x, y], { mano: "puno" }) o alcanza(…) de lado: la muñeca va a ese punto, medido desde la cadera
//   p.piernas[i] = pisaFrente(p, i, [x, y]) o pisa(p, i, x, alto) de lado: el pie va a ese punto
// Manos: relajada, abierta, apoyada, puno, bandeja, dorso. cabeza(g, { x, y, e }): primer plano. mano(g, { tipo }): una mano sola. silueta(g, …): un color.
import { DOMMatrix, Path2D, PathOp } from "@napi-rs/canvas";
import * as k from "#kit";
import { PAL } from "#piezas/pintura.js";
import { BRAZO, CABEZA, PIERNA, TORSO } from "#piezas/cuerpo-medidas.js";

const { mez } = k, RAD = Math.PI / 180, suma = (a, b) => [a[0] + b[0], a[1] + b[1]];
let SIL = false; // true mientras se dibuja la silueta: cada forma se rellena con el color que haya y no hay detalles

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
  const v = haciaAqui(g), [ox, oy] = v(dx * W, dy * W), n = Math.max(4, Math.min(30, Math.round((W * v.e) / 1.8))), a = 1 - Math.pow(1 - Math.min(0.97, al), 1 / n);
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
  if (SIL) { g.fill(forma); return; }
  const [x0, y0, x1, y1] = op.caja ?? forma.getBounds(), w = x1 - x0, h = y1 - y0, tam = Math.min(w, h), v = haciaAqui(g), H = op.hondo ?? tam * 0.3;
  const [lx, ly] = v(-0.2 * w, -0.3 * h), cx = (x0 + x1) / 2 + lx, cy = (y0 + y1) / 2 + ly;
  if (op.plano) g.fillStyle = tono(M, L, op.luz ?? 0.22);
  else { const b = g.createRadialGradient(cx, cy, tam * 0.05, cx, cy, Math.max(w, h) * (op.radio ?? 0.85)); b.addColorStop(0, tono(M, L, op.luz ?? 0.7)); b.addColorStop(0.42, M); b.addColorStop(1, tono(M, S, op.oscuro ?? 0.6)); g.fillStyle = b; }
  g.fill(forma);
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
// Todo son números, para poder mezclar. [izq, der] son los lados de la pantalla.
//   ojos: apertura (0 cerrado, 1 normal, 1.3 como platos) · bajo: el párpado de abajo sube (sonrisa, esfuerzo) · mira: [dx, dy] de −1 a 1
//   cejas: suben (+) o bajan (−) · frunce: enfado o esfuerzo (+), pena (−) · arco: más curvas
//   boca: ancho · sube: comisuras (1 sonrisa, −1 pena) · abre · redonda: de sonrisa a «o» · sesgo: sonrisa de lado · juntos: dientes
//   apretados · lengua (1 dentro, 2 fuera) · ondula: boca de mareo · infla: cachetes · rubor · espiral: ojos de mareo · gira: la cabeza
//   [a los lados, abajo] (0 de frente, ±1.3 tres cuartos)
const NEUTRA = { ojos: [1, 1], bajo: [0.12, 0.12], mira: [0, 0], pupila: 1, cejas: [0, 0], frunce: [0, 0], arco: [0, 0], boca: 1, sube: 0.25, abre: 0, redonda: 0, sesgo: 0, juntos: 0, lengua: 1, ondula: 0, infla: 0, rubor: 0.4, espiral: 0, gira: [0, 0] };
const cara = (o) => ({ ...NEUTRA, ...o });
export const CARAS = {
  neutral: cara({}),
  feliz: cara({ sube: 0.8, bajo: [0.3, 0.3], boca: 1.15, cejas: [0.35, 0.15], sesgo: 0.2 }),
  sonrisaGrande: cara({ sube: 1, abre: 0.75, bajo: [0.5, 0.5], boca: 1.3, cejas: [0.5, 0.5], rubor: 0.55 }),
  sorpresa: cara({ ojos: [1.34, 1.34], bajo: [0, 0], pupila: 0.7, cejas: [1.6, 1.6], frunce: [-0.7, -0.7], arco: [0.5, 0.5], boca: 0.95, sube: -0.1, abre: 0.72, redonda: 0.85 }),
  preocupado: cara({ ojos: [1.05, 1.05], bajo: [0.1, 0.1], cejas: [0.55, 0.55], frunce: [-1.25, -1.25], arco: [-0.3, -0.3], boca: 0.86, sube: -0.62, mira: [0.15, 0.3], rubor: 0.25 }),
  sopla: cara({ ojos: [0.82, 0.82], bajo: [0.5, 0.5], cejas: [0.75, 0.75], frunce: [-0.25, -0.25], boca: 0.66, sube: 0, abre: 0.3, redonda: 1, infla: 1, rubor: 0.85 }),
  // resopla: los cachetes a reventar y la boca en «o»
  resopla: cara({ ojos: [1.08, 1.08], bajo: [0.3, 0.3], cejas: [1.05, 1.05], frunce: [-0.55, -0.55], arco: [0.2, 0.2], boca: 0.84, sube: 0, abre: 0.46, redonda: 1, infla: 1.45, rubor: 1 }),
  jadea: cara({ ojos: [0.72, 0.72], bajo: [0.25, 0.25], cejas: [0.35, 0.35], frunce: [-0.95, -0.95], boca: 1.12, sube: 0.1, abre: 0.78, redonda: 0.3, lengua: 2, rubor: 0.95 }),
  mareado: cara({ ojos: [1.15, 1.02], bajo: [0, 0.1], cejas: [0.9, 0.2], frunce: [-0.9, -0.5], boca: 1.05, sube: -0.15, ondula: 1, rubor: 0.55, espiral: 1 }),
  alivio: cara({ ojos: [0, 0], bajo: [0.05, 0.05], cejas: [0.75, 0.75], frunce: [-0.45, -0.45], boca: 1.05, sube: 0.75, rubor: 0.55 }),
  esfuerzo: cara({ ojos: [0.55, 0.42], bajo: [0.85, 0.9], cejas: [-0.55, -0.75], frunce: [1.25, 1.25], boca: 1.2, sube: -0.12, abre: 0.5, juntos: 1, rubor: 0.95 }),
  serio: cara({ ojos: [0.84, 0.84], bajo: [0.2, 0.2], cejas: [-0.25, -0.25], frunce: [0.45, 0.45], boca: 0.95, sube: -0.3, rubor: 0.45 }),
  muerde: cara({ ojos: [0.95, 0.95], bajo: [0.35, 0.35], cejas: [0.5, 0.5], boca: 1, sube: 0.2, abre: 0.8, redonda: 0.35, mira: [0.3, 0.5] }),
  mastica: cara({ ojos: [0.8, 0.8], bajo: [0.5, 0.5], cejas: [0.3, 0.3], boca: 0.8, sube: 0.35, infla: 0.85, sesgo: 0.5, rubor: 0.55 }),
  picaro: cara({ ojos: [0.78, 0.9], bajo: [0.5, 0.35], cejas: [-0.25, 1.15], frunce: [0.35, -0.1], arco: [0, 0.7], boca: 1.1, sube: 0.5, sesgo: -0.95, mira: [0.55, 0], rubor: 0.45 }),
};
const mezTodo = (a, b, u) => (typeof a === "number" ? mez(a, b ?? a, u) : Array.isArray(a) ? a.map((v, i) => mezTodo(v, b?.[i] ?? v, u)) : a && typeof a === "object" ? Object.fromEntries(Object.keys({ ...a, ...b }).map((q) => [q, a[q] === undefined ? b[q] : b?.[q] === undefined ? a[q] : mezTodo(a[q], b[q], u)])) : u < 0.5 ? a : b);
export const mezCara = (a, b, u) => mezTodo(a, b, u);
// Resopla como una locomotora: u de 0 a 1 es una bocanada (coge aire por la boca, infla los cachetes y suelta).
const COGE = cara({ ojos: [1.15, 1.15], bajo: [0.1, 0.1], cejas: [1.2, 1.2], frunce: [-0.5, -0.5], boca: 0.9, sube: 0, abre: 0.62, redonda: 0.75, infla: -0.25, rubor: 0.9 }), SUELTA = cara({ ojos: [0.72, 0.72], bajo: [0.6, 0.6], cejas: [0.2, 0.2], frunce: [0.35, 0.35], boca: 0.66, sube: 0, abre: 0.34, redonda: 1, infla: 1.1, rubor: 1 });
export function resopla(u) { const v = ((u % 1) + 1) % 1, a = k.suave; return v < 0.3 ? mezTodo(SUELTA, COGE, a(v / 0.3)) : v < 0.5 ? mezTodo(COGE, CARAS.resopla, a((v - 0.3) / 0.2)) : mezTodo(CARAS.resopla, SUELTA, a(k.tramo(v, 0.5, 0.9))); }

// ---------------------------------------------------------------- looks
export const LOOKS = {
  codigo: { piel: PAL.piel, pelo: ["#8A5A3C", "#2E1B14", "#120907"], corte: "codigo", iris: ["#D08A44", "#7A431F", "#2B130B"], labios: "#C4614F", camiseta: PAL.lima, franja: PAL.lima, talla: 1 },
  amigo: { piel: ["#D39A6C", "#A0613A", "#522814"], pelo: ["#6A4A3A", "#1E1310", "#0B0605"], corte: "rizos", iris: ["#A8682F", "#55301A", "#1E0D07"], labios: "#9C4A3C", rubor: "#D9482F", barba: 1, ceja: 13.5, nariz: 1.14, pestana: 4, camiseta: ["#DDF4FF", "#6FC6F2", "#1D6596"], franja: ["#FFFFFF", "#DDF4FF", "#6FA9C4"], talla: 1.07 },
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
  const i = s < 0 ? 0 : 1, a = f.ojos[i], b = f.bajo[i], [mx, my] = f.mira, lej = Math.max(0, s * f.gira[0]), X = 41 - 5 * lej, Y = -5, an = 1 - 0.17 * lej;
  const q = (x, y, dz = 0) => P(s * (X + x * an), Y + y, dz - 11); // x: hacia fuera de la cara; el ojo va hundido
  const us = [0, 0.22, 0.52, 0.8, 1], xs = [-21, -11.5, 2, 14, 21.5];
  const abajo = [4.5, 13, 16.5, 11, -1.5], alzado = [4.5, 0.5, -3, -2.5, -0.5], arriba = [4.5, -12.5, -19.5, -14.5, -1.5];
  const B = abajo.map((v, j) => mez(v, alzado[j], b)), T = arriba.map((v, j) => mez(B[j], v, a));
  const top = xs.map((x, j) => q(x, T[j])), bot = xs.map((x, j) => q(x, B[j]));
  const blanco = camino([[...top[0], 0.7], top[1], top[2], top[3], [...top[4], 0.7], bot[3], bot[2], bot[1]]);
  // el párpado: del pliegue al borde del ojo
  const pl = [2, -17.5, -25.5, -20, -3.5].map((v, j) => v - 1.5 * Math.max(0, a - 1) * 4 + (1 - a) * [0, 2, 4, 3, 0][j]);
  const parp = camino([[...q(-22, 3), 0.7], q(-13, pl[1]), q(2, pl[2]), q(16, pl[3]), [...q(24, -3), 0.7], top[3], top[2], top[1]]);
  const [Lp, Mp, Sp] = look.piel;
  const yp = q(0, pl[2])[1], yq = q(0, mez(B[2], T[2], a))[1], gp = g.createLinearGradient(0, yp, 0, Math.max(yp + 3, yq)); gp.addColorStop(0, A(tono(Mp, Lp, 0.2), a > 0.3 ? 1 : 0.15)); gp.addColorStop(0.45, tono(Mp, Lp, 0.5)); gp.addColorStop(1, tono(Mp, Sp, 0.16)); g.fillStyle = gp; g.fill(parp);
  if (a > 0.05) {
    g.save(); g.clip(blanco);
    const [cx, cy] = q(0, -2), gb = g.createLinearGradient(0, cy - 20, 0, cy + 18); gb.addColorStop(0, "#C9C2C4"); gb.addColorStop(0.4, "#F4F1EE"); gb.addColorStop(1, "#FFFFFF"); g.fillStyle = gb; g.fill(blanco);
    toque(g, ...q(-22, 5), 11, 9, "#E58C7C", 0.55); toque(g, ...q(23, 0), 10, 12, "#B98A80", 0.45);
    // el iris (o la espiral del mareo)
    const esp = f.espiral, gA = g.globalAlpha; g.globalAlpha = gA * (1 - esp);
    const [ix, iy] = q(mx * s * 8 - 0.5 - 1.5 * lej, -1.5 + my * 7, 3), r = 14.2, ap = (1 - 0.14 * Math.abs(mx)) * (1 - 0.2 * lej), [I0, I1, I2] = look.iris;
    g.save(); g.translate(ix, iy); g.scale(ap, 1);
    const gi = g.createRadialGradient(0, 4, 1, 0, 0, r); gi.addColorStop(0, I0); gi.addColorStop(0.45, tono(I0, I1, 0.6)); gi.addColorStop(0.8, I1); gi.addColorStop(1, I2);
    g.fillStyle = gi; g.beginPath(); g.arc(0, 0, r, 0, 6.2832); g.fill();
    g.strokeStyle = A(I0, 0.35); g.lineWidth = 0.7; g.beginPath(); for (let j = 0; j < 26; j++) { const an = (j / 26) * 6.2832, r0 = 8 + (j % 3), r1 = 12.6; g.moveTo(Math.cos(an) * r0, Math.sin(an) * r0); g.lineTo(Math.cos(an) * r1, Math.sin(an) * r1); } g.stroke();
    toque(g, 1, 8, 9, 5, "#FFC27A", 0.55);
    g.fillStyle = "#140A08"; g.beginPath(); g.arc(0, 0, 7 * f.pupila, 0, 6.2832); g.fill();
    g.restore();
    g.globalAlpha = gA;
    // la sombra del párpado sobre el ojo
    g.save(); g.translate(0, 0); const gs = g.createLinearGradient(0, top[2][1] - 1, 0, top[2][1] + 14); gs.addColorStop(0, "rgba(40,16,14,0.62)"); gs.addColorStop(0.5, "rgba(60,24,20,0.22)"); gs.addColorStop(1, "rgba(60,24,20,0)"); g.fillStyle = gs; g.fill(blanco); g.restore();
    // los brillos: siempre arriba a la izquierda
    g.globalAlpha = gA * (1 - esp); g.fillStyle = "rgba(255,255,255,0.97)"; g.beginPath(); g.ellipse(ix - 5, iy - 5.5, 4.4, 5, 0.3, 0, 6.2832); g.fill();
    g.fillStyle = "rgba(255,255,255,0.7)"; g.beginPath(); g.arc(ix + 5.5, iy + 6, 2, 0, 6.2832); g.fill();
    if (esp > 0.01) { g.globalAlpha = gA * esp; g.translate(ix, iy); g.scale(ap, 1); g.rotate(-s * (f.t ?? 0) * 5); g.strokeStyle = look.iris[2]; g.lineWidth = 3; g.lineCap = "round"; g.beginPath(); for (let j = 0; j <= 60; j++) { const an = j * 0.262, r0 = 0.4 + j * 0.27; g.lineTo(Math.cos(an) * r0, Math.sin(an) * r0); } g.stroke(); }
    g.restore();
  }
  // las pestañas: la línea de arriba, gruesa hacia fuera; la de abajo, apenas
  const pe = tono(look.pelo[1], "#1A0C08", 0.4);
  pincelada(g, [q(-20.5, T[0] - 0.5), top[1], top[2], top[3], q(24, mez(B[4], T[4], a) - 1.6)], (u) => (look.pestana ?? 4.3) * lomo(0.5, 0.74, 0.8)(u), pe, 30);
  pincelada(g, [bot[1], bot[2], bot[3], bot[4]], (u) => 2 * lomo(0.6, 0.8)(u), A("#6E3222", 0.6));
  // el pliegue del párpado
  pincelada(g, [q(-15, pl[1] + 1), q(2, pl[2]), q(17, pl[3]), q(26, -7)], 2.3, A(Sp, 0.3 + 0.32 * Math.min(1, a)));
}

function ceja(g, P, s, f, look) {
  const i = s < 0 ? 0 : 1, y0 = -40 - 9 * f.cejas[i], fr = f.frunce[i], ar = f.arco[i], lej = Math.max(0, s * f.gira[0]), q = (x, y) => P(s * (41 - 6 * lej + x * (1 - 0.19 * lej)), y0 + y, 5 - 9 * lej), [L, C, S] = look.pelo, W = look.ceja ?? 11.5;
  const Y = [4 + 7 * fr, -2.5 + 3.5 * fr - 2 * ar, -6 - fr - 5 * ar, -2 - 2.5 * fr - 2 * ar, 6 - 3 * fr], M = [-27, -10, 8, 23, 33].map((x, j) => [x, Y[j]]).map(([x, y]) => q(x - Math.max(0, fr) * 2.5, y));
  const p = pincelada(g, M, (u) => W * lomo(0.16, 0.24, 0.62)(u), null, 30);
  g.fillStyle = tono(C, S, 0.1); g.fill(p);
  // los pelos: nacen abajo y se peinan hacia fuera
  g.save(); g.lineCap = "round"; const r = k.azar(s > 0 ? 21 : 12);
  for (let j = 0; j < 26; j++) { const u = j / 26, x = mez(-26, 19, u), m = Y, v = Math.min(3.999, ((x + 27) / 60) * 4), n = Math.floor(v), y = mez(m[n], m[n + 1], v - n), h = W * 0.5 * (1 - 0.6 * u), a = q(x - Math.max(0, fr) * 2.5, y + h * (0.9 - r() * 1.1)), b = q(x - Math.max(0, fr) * 2.5 + 4 + 5 * u + 2 * r(), y - h * (1.05 - 1.5 * u) + r() * 1.5); g.strokeStyle = r() < 0.38 ? A(L, 0.55) : A(tono(C, S, 0.35), 0.9); g.lineWidth = 0.9 + r() * 0.5; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo((a[0] + b[0]) / 2 - s, (a[1] + b[1]) / 2 - 1.4, ...b); g.stroke(); }
  g.restore();
}

function boca(g, P, f, look) {
  const w = 27 * f.boca * (1 - 0.5 * f.redonda), s = f.sube, h = f.abre * 36, r = f.redonda, Y = 75, q = (x, y, dz = 4) => P(x, Y + y, dz), [Lp, Mp, Sp] = look.piel;
  const yL = -s * 9 + 5 * f.sesgo, yR = -s * 9 - 5 * f.sesgo, yt = s * 5 - h * 0.2, yb = yt + h;
  const L = q(-w, yL), R = q(w, yR);
  if (h < 1.2) {
    const my = (x) => (x < 0 ? mez(yt, yL, Math.pow(-x, 1.7)) : mez(yt, yR, Math.pow(x, 1.7))) + 4 * f.ondula * Math.sin(x * 6.5), eje = (f.ondula > 0.01 ? Array.from({ length: 17 }, (_, j) => j / 8 - 1) : [-1, -0.55, 0, 0.55, 1]).map((x) => q(x * w, my(x))), vol = look.labio ?? 1;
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
  // abierta: de la sonrisa (r = 0) a una «o» (r = 1)
  const cy = yt + h / 2, sonr = [[-w, yL], [-w * 0.58, mez(yL, yt, 0.8)], [0, yt], [w * 0.58, mez(yR, yt, 0.8)], [w, yR], [w * 0.68, mez(yR, yb, 0.74)], [0, yb], [-w * 0.68, mez(yL, yb, 0.74)]];
  const pts = sonr.map(([x, y], i) => { const an = (Math.PI * (4 + i)) / 4; return [mez(x, Math.cos(an) * w, r), mez(y, cy + Math.sin(an) * h * 0.5, r)]; }), esq = 0.75 * (1 - r), vol = (look.labio ?? 1) * (1 + r * Math.max(0.1, 1 - 1.5 * f.abre));
  const hueco = camino(pts.map(([x, y], i) => [...q(x, y), i % 4 ? 0 : esq])), b = hueco.getBounds();
  const gordo = [[-1.2, 0], [-1.5, -5], [0, -4], [1.5, -5], [1.2, 0], [2.4, 4.4], [0, 6.8], [-2.4, 4.4]], lab = camino(pts.map(([x, y], i) => { const an = (Math.PI * (4 + i)) / 4; return [...q(x + vol * mez(gordo[i][0], Math.cos(an) * 4.4, r), y + vol * mez(gordo[i][1], Math.sin(an) * (i > 4 ? 5.6 : 4.2), r), 5 + 9 * r), i % 4 ? 0 : esq]; }));
  toque(g, ...q(0, yb + 12 + 3 * r), w * 0.6 + 7 * r, 6, Sp, 0.45);
  if (r > 0.5) { toque(g, ...q(-3, cy - 13, 10), 17, 9, Lp, 0.5 * r); toque(g, ...q(6, cy + 13, 8), 19, 9, Sp, 0.35 * r); } // el hocico que sobresale al soplar
  const [, l0] = q(0, yt - 5), [, l1] = q(0, yb + 7), gl = g.createLinearGradient(0, l0, 0, l1); gl.addColorStop(0, tono(look.labios, Mp, 0.45)); gl.addColorStop(0.3, tono(look.labios, Sp, 0.25)); gl.addColorStop(0.8, look.labios); gl.addColorStop(1, tono(look.labios, Mp, 0.5)); g.fillStyle = gl; g.fill(lab);
  const gr = g.createLinearGradient(0, b[1], 0, b[3]); gr.addColorStop(0, "#3A0D12"); gr.addColorStop(1, "#7A1F26"); g.fillStyle = gr; g.fill(hueco);
  toque(g, ...q(-w * 0.16, yb + 3.2 * vol, 6), w * 0.42, 2.2 * vol, "#FFE6D8", 0.75);
  if (r > 0.6) for (const x of [-0.75, -0.3, 0.3, 0.75]) { pincelada(g, [q(x * w * 1.15, yt - 2), q(x * w * 1.6, yt - 7)], 1.3, A(Sp, 0.5 * r * Math.max(0, 1 - 1.6 * f.abre))); pincelada(g, [q(x * w * 1.1, yb + 2), q(x * w * 1.5, yb + 8)], 1.3, A(Sp, 0.45 * r * Math.max(0, 1 - 1.6 * f.abre))); }
  g.save(); g.clip(hueco);
  const fuera = Math.max(0, f.lengua - 1), [tx, ty] = q(0, yb + h * 0.06), asoma = 1 - r * Math.max(0, Math.min(1, f.infla * 1.5)); g.fillStyle = A("#E36B66", asoma); g.beginPath(); g.ellipse(tx, ty, w * 0.62, h * 0.42, 0, 0, 6.2832); g.fill(); toque(g, tx - 3, ty - h * 0.2, w * 0.4, h * 0.16, "#FFC1B4", 0.7 * asoma);
  const dh = mez(Math.min(12.5, 4 + h * 0.3), h + 9, f.juntos), D = camino([[...q(-w * 0.98, yL - 3), 0.6], q(0, yt - 6), [...q(w * 0.98, yR - 3), 0.6], q(w * 0.6, mez(yR, yt, 0.8) + dh * 0.86), q(0, yt + dh), q(-w * 0.6, mez(yL, yt, 0.8) + dh * 0.86)]), ad = Math.max(0, 1 - 1.7 * Math.max(0, r - 0.25)), gA = g.globalAlpha;
  g.globalAlpha = gA * ad; g.fillStyle = "#FFFDF7"; g.fill(D); if (f.juntos > 0.4) g.fill(hueco);
  g.save(); g.clip(f.juntos > 0.4 ? hueco : D); g.strokeStyle = "rgba(130,95,90,0.4)"; g.lineWidth = 0.9; for (const x of [-0.66, -0.42, -0.2, 0, 0.2, 0.42, 0.66]) { const a = q(x * w, yt - 8), c = q(x * w * 0.97, yt + dh + 3); g.beginPath(); g.moveTo(...a); g.lineTo(...c); g.stroke(); }
  if (f.juntos > 0.05) pincelada(g, [q(-w * 1.1, mez(yL, cy, 0.3)), q(-w * 0.5, cy), q(0, cy + 0.8), q(w * 0.5, cy), q(w * 1.1, mez(yR, cy, 0.3))], 2.6, A("#6A2A26", 0.75 * f.juntos)); g.restore();
  g.globalAlpha = gA; const L2 = q(-w, yL), R2 = q(w, yR); toque(g, ...L2, 13, 16, "#3A0D12", 0.75 * (1 - r)); toque(g, ...R2, 13, 16, "#3A0D12", 0.75 * (1 - r)); toque(g, ...q(0, yt - 3), w, 5, "#3A0D12", 0.4);
  g.restore();
  if (fuera > 0.02) { const l = 17 * fuera + 4, T = camino([[...q(-w * 0.44, yb - 7, 6), 0.5], q(-w * 0.52, yb + 1, 8), q(-w * 0.44, yb + l * 0.75, 9), q(0, yb + l, 10), q(w * 0.44, yb + l * 0.75, 9), q(w * 0.52, yb + 1, 8), [...q(w * 0.44, yb - 7, 6), 0.5]]); toque(g, ...q(2, yb + l + 1), w * 0.5, 5, Sp, 0.5); pinta(g, T, ["#FFC2B6", "#EC7A74", "#A63A44"], { hondo: 5, contra: 0, caja: T.getBounds() }); pincelada(g, [q(0, yb - 4, 8), q(0, yb + l * 0.66, 10)], 1.8, "rgba(140,40,50,0.5)"); }
  if (r < 0.5) for (const [sg, y] of [[-1, yL], [1, yR]]) pincelada(g, [q(sg * (w + 1), y - 5), q(sg * (w + 4.5), y - 1), q(sg * (w + 3), y + 4)], 2, A("#7A2C22", 0.7 * (1 - 2 * r)));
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

function oreja(g, s, G, look, al = 1) { // la de cerca se ve más ancha y más adentro; la de lejos se esconde
  const cerca = s !== G.lado, w = cerca ? 1 + 0.42 * G.m : 1 - 0.85 * G.m; if (w < 0.12 || al <= 0) return;
  const [L, M, S] = look.piel;
  g.save(); g.globalAlpha *= al; g.translate(s * (86 - (cerca ? 18 : 2) * G.m), 4); g.scale(s * w, 1);
  const p = camino([[-4, -26], [8, -30], [19, -24], [22, -9], [18, 8], [12, 22], [4, 29], [-4, 24]]);
  pinta(g, p, [tono(L, "#FFB199", 0.3), tono(M, "#E07A55", 0.25), S], { hondo: 9, contra: s > 0 ? 0.8 : 0, claro: 0.5 });
  if (!SIL) {
    pincelada(g, [[0, -20], [9, -23], [15.5, -15], [14.5, -2], [10, 9]], (u) => 3.4 * Math.sin(Math.PI * (0.1 + 0.8 * u)), A(S, 0.6));
    g.fillStyle = A(S, 0.75); g.fill(camino([[0, -8], [6, -11], [9.5, -4], [7, 5], [1, 8]]));
    pincelada(g, [[11, -14], [4, -12], [1, -4]], 2.4, A(L, 0.7)); toque(g, 6, 20, 6, 7, L, 0.45);
  }
  g.restore();
}

// Un mechón: por unos puntos, de la raíz a la punta; ancho, el máximo. masa: lo que ya hay pintado de pelo (su sombra solo
// cae ahí). Devuelve la masa con él dentro.
function mechon(g, pts, ancho, [L, M, S], { luz = 1, sombra = 0.6, cae = [2.6, 3], rayas = 2, raiz = 0.12, masa } = {}) {
  const w = (u) => ancho * (u < 0.34 ? mez(raiz, 1, Math.sin((u / 0.34) * 1.5708)) : Math.pow(Math.max(0, 1 - (u - 0.34) / 0.66), 0.7)), forma = pincelada(g, pts, w);
  if (SIL) { g.fill(forma); return masa; }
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
// La nuca: lo que asoma por detrás de la oreja de cerca al girar la cabeza. Pelo corto que se borra hacia el cuello.
function nuca(g, G, look, x = 0) {
  if (G.m < 0.03) return;
  const s = -G.lado, e = 15 * G.m + x, [L, M, S] = look.pelo, p = camino([[40, -116], [84 + e * 0.6, -100], [93 + e, -64], [94 + e, -28], [88 + e * 0.8, 2], [76 + e * 0.45, 26], [58 + e * 0.2, 42], [36, 44], [30, -60]].map(([x, y]) => [s * x, y]));
  if (SIL) { g.fill(p); return; }
  g.fillStyle = look.piel[2]; g.fill(p);
  const gr = g.createLinearGradient(0, -80, 0, 44); gr.addColorStop(0, tono(M, S, 0.4)); gr.addColorStop(0.6, tono(M, S, 0.3)); gr.addColorStop(1, A(M, 0.25)); g.fillStyle = gr; g.fill(p);
  g.save(); g.clip(p); const r = k.azar(61); g.lineCap = "round"; for (let i = 0; i < 70; i++) { const y = mez(-100, 34, r()), x = s * (62 + r() * (34 + e)), l = 5 + r() * 5; g.strokeStyle = r() < 0.4 ? A(L, 0.35) : A(S, 0.5); g.lineWidth = 0.8 + r() * 0.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s * 1.6, y + l); g.stroke(); } g.restore();
  if (s > 0) contraluz(g, p, 0.6, 1.2);
}
// El pelo corto de los lados: del nacimiento de la sien a la patilla, que se borra.
function lados(g, G, look, fuera = 0) {
  const [L, M, S] = look.pelo, { P, m } = G;
  for (const s of [-1, 1]) {
    const cerca = s !== G.lado, ext = (cerca ? 9 : -7) * m + fuera, xo = 86 - (cerca ? 18 : 2) * m, q = (x, y, z, r) => { const a = P.en(s * x, y, z); return [s * Math.min(s * a[0], 94 + ext), a[1], r || 0]; };
    if (!cerca && m > 0.75) continue;
    const p = camino([q(56, -96, 40, 0.5), q(70, -76, 42), q(76, -58, 40), q(78, -40, 38), q(79, -20, 36), q(81.5, 0, 29), [s * (xo - 1 - 4 * m), 13, 0.5], [s * (xo + 1.5 - 3 * m), -2], [s * (xo + 4.5), -20], [s * (95.5 + ext), -36], [s * (96 + ext), -60], [s * (91 + ext), -88], [s * 76, -110, 0.4]]);
    if (SIL) { g.fill(p); continue; }
    const gr = g.createLinearGradient(0, -84, 0, 13); gr.addColorStop(0, tono(M, S, 0.35)); gr.addColorStop(0.42, tono(M, S, 0.1)); gr.addColorStop(0.74, A(M, look.barba ? 0.86 : 0.72)); gr.addColorStop(1, A(M, look.barba ? 0.6 : 0)); g.fillStyle = gr; g.fill(p);
    g.save(); g.clip(p); const r = k.azar(s > 0 ? 8 : 3), x0 = Math.abs(P.en(s * 76, -30, 38)[0]); g.lineCap = "round";
    for (let i = 0; i < 90; i++) { const y = mez(-96, 4, r()), x = s * mez(x0 - 2, 96 + ext, r()), l = 5 + r() * 5, al = 1 - 0.8 * k.tramo(y, -30, 6); g.strokeStyle = r() < 0.4 ? A(L, 0.4 * al) : A(S, 0.5 * al); g.lineWidth = 0.7 + r() * 0.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s * (0.4 + r() * 1.4), y + l); g.stroke(); }
    g.restore();
    if (s > 0) contraluz(g, p, 0.55, 1.1, camino([[86, -110, 1], [130, -110, 1], [130, -26, 1], [86, -26, 1]]));
  }
}
// El borde de la cabeza al girar: por el lado de cerca asoma la parte de atrás.
const bordeDe = (G) => (x, y) => { const s = Math.sign(x), c = s === -G.lado; return [x + s * Math.min(1, Math.abs(x) / 60) * (c ? 10 : -3) * G.m, y]; };

const PELOS = {
  // corto a los lados y largo arriba, peinado hacia arriba y a la derecha
  codigo: {
    detras: nuca, lados,
    arriba(g, G, look) {
      const [L, M, S] = look.pelo, { P, m: mm } = G, q = (x, y, z) => P.en(x, y, z), o = bordeDe(G), sc = -G.lado;
      let masa = camino([q(-80, -72, 40), o(-92, -92), o(-85, -121), o(-56, -142), o(-12, -150), o(36, -148), o(72, -134), o(93, -108), o(93, -84), q(78, -76, 42), q(60, -88, 60), q(30, -97, 70), q(0, -99, 72), q(-32, -96, 70), q(-58, -87, 60)]);
      if (!SIL) { // el cuero cabelludo: una sombra de pelo que se borra en la frente
        g.save(); const nac = camino([q(-84, -56, 34), q(-70, -74, 52), q(-40, -87, 66), q(0, -91, 72), q(34, -88, 68), q(66, -77, 54), q(84, -58, 34), q(90, -110, 0), q(0, -140, 0), q(-90, -110, 0)]); g.clip(G.cara); for (const [w, a] of [[7, 0.22], [4, 0.35], [1.5, 0.5]]) { g.strokeStyle = g.fillStyle = A(tono(M, S, 0.3), a); g.lineWidth = w; g.stroke(nac); g.fill(nac); } g.restore();
        g.fillStyle = tono(M, S, 0.5);
      }
      g.fill(masa);
      const pon = (a, w, op) => { masa = mechon(g, a, w, look.pelo, { ...op, masa }); }, m = (a, w, op) => pon(a.map((c, j) => q(c[0], c[1], c[2] ?? [70, 58, 30, 8][j])), w, op), atras = (a, w, op) => pon(a.map(([x, y]) => o(x, y)), w, op);
      // atrás: la coronilla, con algún remolino suelto
      atras([[-34, -138], [-34, -154], [-19, -165]], 11, { luz: 0.7, rayas: 1 }); atras([[2, -146], [10, -160], [28, -165]], 10, { luz: 0.6, rayas: 1 });
      atras([[-64, -92], [-74, -120], [-48, -145], [-12, -156]], 30, { luz: 0.8, raiz: 0.6 }); atras([[-30, -104], [-26, -138], [8, -156], [46, -160]], 32, { luz: 0.8, raiz: 0.6 }); atras([[14, -104], [26, -138], [58, -151], [92, -141]], 32, { luz: 0.7, raiz: 0.6 }); atras([[46, -96], [66, -120], [90, -121], [106, -102]], 27, { luz: 0.6, raiz: 0.6 });
      // el lado de cerca, peinado hacia atrás (solo asoma al girar)
      if (mm > 0.12) for (const [a, b, c, d, w] of [[[40, -108, 30], [48, -138], [72, -140], [94, -118], 28], [[56, -93, 40], [64, -118], [86, -114], [103, -90], 28], [[65, -78, 50], [78, -98], [96, -84], [104, -56], 26]]) pon([q(sc * a[0], a[1], a[2]), ...[b, c, d].map(([x, y]) => o(sc * x, y))], w, { luz: 0.85, raiz: 0.3 });
      // delante: del nacimiento, hacia arriba y a la derecha
      m([[76, -62, 44], [88, -80, 34], [98, -84, 16], [107, -71, 6]], 16, { luz: 0.6 });
      m([[66, -71, 54], [70, -100, 48], [88, -110, 20], [104, -95, 6]], 25, { luz: 0.7 });
      m([[46, -79], [44, -112], [68, -128], [96, -117]], 30, { luz: 0.85 });
      m([[23, -84], [13, -118], [38, -140], [77, -136]], 32, { luz: 0.95 });
      m([[-2, -86], [-20, -118], [4, -144], [48, -148]], 33, { luz: 1.05 });
      m([[-27, -84], [-49, -111], [-31, -140], [10, -150]], 32, { luz: 1.15 });
      m([[-50, -77], [-74, -101], [-63, -129], [-28, -144]], 30, { luz: 1.2 });
      m([[-69, -65, 56], [-88, -85, 44], [-83, -109, 22], [-58, -131, 6]], 22, { luz: 1.1 });
      if (SIL) return;
      pon([q(10, -92, 74), q(-4, -88, 78), q(-15, -76, 80), q(-17, -61, 80)], 8.5, { luz: 0.8, rayas: 1, sombra: 0 }); // un mechón rebelde
      g.save(); g.clip(masa); g.globalCompositeOperation = "screen"; toque(g, ...q(-28, -122, 40), 64, 15, L, 0.4, -0.22); toque(g, ...q(44, -122, 40), 48, 13, L, 0.18, 0.2); g.restore();
      contraluz(g, masa, 0.65, 1.1, camino([[10, -175, 1], [150, -175, 1], [150, -40, 1], [93, -40, 1], [93, -78, 1], [70, -100, 1], [10, -146, 1]]));
    },
  },
  // rizos cortos, muy rapado a los lados
  rizos: {
    detras: (g, G, look) => nuca(g, G, look, -3), lados: (g, G, look) => lados(g, G, look, -3),
    arriba(g, G, look) {
      const [L, M, S] = look.pelo, { P } = G, q = (x, y, z) => P.en(x, y, z), o = bordeDe(G), r = k.azar(19);
      let masa = camino([q(-78, -66, 40), o(-90, -92), o(-80, -120), o(-46, -140), o(0, -146), o(46, -140), o(80, -120), o(90, -92), q(78, -66, 40), q(54, -80, 60), q(0, -87, 72), q(-54, -80, 60)]);
      const bolas = [[-87, -84, 12], [-90, -102, 13], [-80, -120, 14], [-64, -134, 15], [-44, -143, 15], [-22, -149, 15], [2, -151, 16], [26, -149, 15], [48, -142, 15], [67, -131, 15], [82, -116, 14], [90, -98, 13], [87, -82, 11]].map(([x, y, R]) => [...o(x, y), R]).concat([[-70, -71, 46, 9], [-52, -80, 58, 10], [-33, -85, 66, 10], [-13, -88, 70, 10.5], [8, -88, 71, 10.5], [28, -86, 68, 10], [48, -81, 60, 10], [67, -72, 48, 9]].map(([x, y, z, R]) => [...q(x, y, z), R]));
      for (const [x, y, R] of bolas) { const d = new Path2D(); d.arc(x, y, R, 0, 6.2832); masa = masa.op(d, PathOp.Union); }
      if (SIL) { g.fill(masa); return; }
      pinta(g, masa, [tono(M, L, 0.55), M, S], { hondo: 24, contra: 0, claro: 0.25, radio: 0.7 });
      g.save(); g.clip(masa); g.lineCap = "round";
      const rizo = (x, y, R, a) => { const gr = g.createRadialGradient(x - R * 0.35, y - R * 0.4, R * 0.1, x, y, R); gr.addColorStop(0, tono(M, L, 0.62)); gr.addColorStop(0.5, tono(M, L, 0.14)); gr.addColorStop(1, S); g.fillStyle = gr; g.beginPath(); g.arc(x, y, R, 0, 6.2832); g.fill(); g.strokeStyle = A(S, 0.6); g.lineWidth = R * 0.17; g.beginPath(); g.arc(x + R * 0.06, y + R * 0.1, R * 0.42, a, a + 4.4); g.stroke(); g.strokeStyle = A(L, 0.5); g.lineWidth = R * 0.12; g.beginPath(); g.arc(x, y, R * 0.7, 3, 4.9); g.stroke(); };
      for (let i = 0; i < 46; i++) { const fx = ((i * 0.618) % 1) * 2 - 1, [X, Y] = o(fx * 92, mez(-84, -160 + 36 * fx * fx, r())); rizo(X, Y, 8 + r() * 4, r() * 6.28); }
      for (const [x, y, R] of bolas.slice(0, 13)) rizo(x, y, R * 0.98, r() * 6.28);
      for (let i = 0; i < 15; i++) { const fx = i / 7 - 1, [X, Y] = o(fx * 80 + r() * 5 - 2.5, -135 + 30 * fx * fx + r() * 6 - 3); rizo(X, Y, 10 + r() * 3, r() * 6.28); }
      for (let i = 0; i < 88; i++) { const fx = ((i * 0.618) % 1) * 2 - 1, fy = Math.pow(1 - i / 88, 0.9), [X, Y] = q(fx * 84 + r() * 6 - 3, mez(-79 + 11 * fx * fx, -144 + 26 * fx * fx, fy) + r() * 6 - 3, 72 * (1 - fy) * (1 - fx * fx * 0.6)); rizo(X, Y, 6.4 + r() * 4.2, r() * 6.28); }
      g.globalCompositeOperation = "screen"; toque(g, ...q(-30, -124, 30), 62, 20, L, 0.5, -0.2); g.restore();
      contraluz(g, masa, 0.6, 1.1, camino([[20, -185, 1], [150, -185, 1], [150, -60, 1], [86, -60, 1], [86, -90, 1], [60, -120, 1], [20, -140, 1]]));
    },
  },
};
// La barba corta: sobre la mandíbula, con el bigote; recortada a la cara.
function barba(g, G, look, f, jaw) {
  const { P } = G, [L, M, S] = look.pelo, al = look.barba, r = k.azar(33), q = (x, y, dz = 0) => P(x, y, dz);
  const fuera = [[-96, 0], [-92, 60], [-60, 120], [0, 136 + jaw], [60, 120], [92, 60], [96, 0]], dentro = [[84, 2], [77, 30], [60, 48], [38, 56], [22, 53.5], [8, 51.5], [0, 53], [-8, 51.5], [-22, 53.5], [-38, 56], [-60, 48], [-77, 30], [-84, 2]];
  const w = 27 * f.boca * (1 - 0.5 * f.redonda) + 5, y0 = 75, h = f.abre * 36, hueco = camino([[-w, y0 - 8 * f.sube], [-w * 0.5, y0 - 5.5 - h * 0.2], [0, y0 - 4 - h * 0.2], [w * 0.5, y0 - 5.5 - h * 0.2], [w, y0 - 8 * f.sube], [w * 0.6, y0 + 8 + 4 * f.sube + h * 0.74], [0, y0 + 11 + 4 * f.sube + h * 0.78], [-w * 0.6, y0 + 8 + 4 * f.sube + h * 0.74]].map(([x, y]) => q(x, y, 4)));
  const p = camino([...fuera.map(([x, y]) => [...q(x, y), 0]), ...dentro.map(([x, y]) => q(x, y))]).op(hueco, PathOp.Difference);
  g.save(); g.clip(G.cara);
  
  const gb = g.createLinearGradient(0, -8, 0, 34); gb.addColorStop(0, A(tono(M, S, 0.25), 0)); gb.addColorStop(1, A(tono(M, S, 0.25), 0.76 * al)); g.fillStyle = gb; g.fill(p);
  g.lineCap = "round"; for (let i = 0; i < 90; i++) { const u = r() * (dentro.length - 1.001), j = Math.floor(u), x = mez(dentro[j][0], dentro[j + 1][0], u - j), y = mez(dentro[j][1], dentro[j + 1][1], u - j), [X, Y] = q(x + r() * 2, y - 2.5 + r() * 3); g.strokeStyle = A(M, 0.55 * k.tramo(y, 4, 26)); g.lineWidth = 0.7 + r() * 0.4; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + x * 0.02, Y + 5.5); g.stroke(); }
  g.clip(p);
  toque(g, ...q(-6, 108 + jaw), 26, 11, L, 0.4); toque(g, ...q(-56, 76), 16, 24, L, 0.25);
  g.lineCap = "round"; for (let i = 0; i < 260; i++) { const x = r() * 176 - 88, y = 14 + r() * 112, [X, Y] = q(x, y), d = x * 0.012; g.strokeStyle = r() < 0.35 ? A(L, 0.45) : A(S, 0.6); g.lineWidth = 0.7 + r() * 0.5; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + d * 2, Y + 3, X + d * 3 + r() * 2 - 1, Y + 6); g.stroke(); }
  g.restore();
}

// El cuello de frente, hasta la clavícula (en las coordenadas de la cabeza). ch, jaw: por dónde cae la sombra del mentón.
function cuello(g, look, ch = 0, jaw = 0) {
  const cu = camino([[-47, 30, 1], [47, 30, 1], [47, 100], [49, 126], [58, 148], [92, 176, 1], [-92, 176, 1], [-58, 148], [-49, 126], [-47, 100]].map(([x, y, r]) => [x - (x * ch < 0 ? ch * 0.6 : ch * 0.15) * k.tramo(y, 150, 60), y, r])), [L, M, S] = look.piel;
  pinta(g, cu, look.piel, { hondo: 20, contra: 0.7, claro: 0.2, caja: [-60, 40, 60, 176] }); if (SIL) return;
  g.save(); g.clip(cu); toque(g, 8 + ch, 112 + jaw, 78, 48, S, 0.95); toque(g, 8 + ch, 106 + jaw, 62, 30, tono(S, "#2A0E08", 0.5), 0.75);
  toque(g, -30, 150, 12, 26, L, 0.16, -0.5); toque(g, 24, 152, 7, 24, S, 0.35, 0.5); toque(g, 0, 166, 9, 12, S, 0.3); g.restore();
}

// Una gota de sudor: (x, y), su centro; r, su tamaño; estira: más larga al caer.
export function gota(g, x, y, r, al = 1, estira = 1) {
  if (r < 0.3 || al <= 0) return; g.save(); g.translate(x, y); g.globalAlpha *= al;
  const z = (q) => q.map(([a, b, c]) => [a * r, b * r * estira, c]), p = camino(z([[0, -1.9, 0.9], [0.34, -1], [0.84, -0.12], [0.86, 0.5], [0.4, 1.02], [-0.4, 1.02], [-0.86, 0.5], [-0.84, -0.12], [-0.34, -1]]));
  toque(g, r * 0.5, r * 0.7, r * 1.25, r * 1.5, "#3A1710", 0.42); const b = g.createLinearGradient(-r * 0.6, -r * 1.6, r * 0.5, r); b.addColorStop(0, "#F2FCFF"); b.addColorStop(0.45, "#A8DDF5"); b.addColorStop(1, "#4FA3D1"); g.fillStyle = b; g.fill(p);
  g.save(); g.clip(p); toque(g, r * 0.25, r * 0.62, r * 0.7, r * 0.5, "#E9FBFF", 0.85); filo(g, p, "#2B77A6", 0.5, r * 0.5, -0.7, -0.4); g.restore(); pincelada(g, [[-0.3 * r, -0.95 * r], [-0.52 * r, -0.2 * r], [-0.42 * r, 0.3 * r]], r * 0.3, "rgba(255,255,255,0.95)", 12); g.restore();
}

// La cabeza entera, en sus coordenadas. Devuelve dónde quedan la boca, la nariz y los ojos.
const CONTORNO = [[0, -112], [44, -106], [75, -80], [87, -42], [88, -6], [86, 26], [78, 56], [61, 84], [39, 105.5], [18, 117.5], [0, 119.5]], LEJOS = [0, 0, 1, 2, -4, 1, 5, 10, 16, 21, 23], CERCA = [0, 0, 5, 11, 15, 18, 21, 24, 24, 23, 23];
function testa(g, f, look) {
  const P = giro(f.gira), [gx, gy] = f.gira, lado = gx < 0 ? -1 : 1, m = Math.min(1.5, Math.abs(gx)), [L, M, S] = look.piel, jaw = (f.abre * (1 - 0.6 * f.redonda) + Math.max(0, f.redonda - 0.5) * f.abre * 0.8) * 9, pelo = PELOS[look.corte ?? "codigo"];
  const inf = [0, 0, 0, 0, 1, 7, 11, 6, 1, 0, 0].map((v) => v * f.infla), baja = [0, 0, 0, 0, 0, 0, 0, 0.6, 1, 1, 1], G = { P, gx, gy, lado, m };
  const pt = (i, s) => { const [x, y] = CONTORNO[i]; return [s * (x + inf[i]) + lado * m * (i === 0 || i === 10 ? (LEJOS[i] + CERCA[i]) / 2 : s === lado ? LEJOS[i] : CERCA[i]), y + jaw * baja[i] + gy * 4 * k.tramo(y, 0, 120)]; };
  const forma = camino([...CONTORNO.map((_, i) => pt(i, 1)), ...CONTORNO.slice(1, -1).map((_, i) => pt(9 - i, -1))]); G.cara = forma;
  const cerca = k.suave(k.tramo(m, 0.12, 0.45)), puntos = { boca: P(0, 75, 8 + 8 * f.redonda), nariz: P(0, 38, 20), ojos: [P(-41, -5), P(41, -5)], menton: pt(10, 1), frente: P(0, -62) };
  pelo.detras?.(g, G, look);
  oreja(g, -1, G, look); oreja(g, 1, G, look);
  if (SIL) { g.fill(forma); pelo.lados(g, G, look); pelo.arriba(g, G, look); return puntos; }
  const b = g.createRadialGradient(-30 + gx * 8, -34, 8, -22 + gx * 8, -24, 172); b.addColorStop(0, tono(M, L, 0.92)); b.addColorStop(0.25, tono(M, L, 0.66)); b.addColorStop(0.5, tono(M, L, 0.22)); b.addColorStop(0.72, tono(M, S, 0.2)); b.addColorStop(1, tono(M, S, 0.72));
  g.fillStyle = b; g.fill(forma);
  g.save(); g.clip(forma);
  const rojo = look.rubor ?? "#F0583E", cav = tono(S, "#C0603A", 0.4);
  for (const s of [-1, 1]) {
    toque(g, ...P(s * 39, -15, -8), 33, 24, cav, 0.32); toque(g, ...P(s * 19, -20), 12, 17, S, 0.3);
    toque(g, ...P(s * 55, 37 + 4 * f.infla), 38, 29, rojo, 0.5 * f.rubor); toque(g, ...P(s * 57 - 3, 15), 24, 11, L, s < 0 ? 0.6 : 0.35, -s * 0.35); toque(g, ...P(s * 72, 58), 18, 30, S, 0.22 * (1 - f.infla), s * 0.35);
    if (f.infla > 0.02) { const a = f.infla; toque(g, ...P(s * 54 - 5, 50, 12), 27, 23, L, (s < 0 ? 0.75 : 0.5) * a); toque(g, ...P(s * 50 + 4, 84, 6), 30, 13, S, 0.5 * a, -s * 0.4); pincelada(g, [P(s * 29, 52, 4), P(s * 34.5, 66, 4), P(s * 32, 82, 4), P(s * 24, 92, 4)], 2.4, A(S, 0.38 * a)); }
  }
  toque(g, ...P(-3, 107 + jaw), 20, 11, L, 0.55); toque(g, ...P(0, 58), 5, 9, cav, 0.2);
  toque(g, 8 + gx * 24, -78, 84, 26, tono(S, "#3A140C", 0.35), 0.5); // la sombra que echa el pelo
  g.restore();
  filo(g, forma, S, 0.5, 15, -0.6, -0.75); contraluz(g, forma, 0.75, 1.2);
  if (look.barba) barba(g, G, look, f, jaw);
  nariz(g, P, look);
  ojo(g, P, -1, f, look); ojo(g, P, 1, f, look);
  boca(g, P, f, look);
  pelo.lados(g, G, look); oreja(g, -lado, G, look, cerca);
  ceja(g, P, -1, f, look); ceja(g, P, 1, f, look);
  pelo.arriba(g, G, look);
  if (f.gota != null) { const u = f.gota, s = gx > 0.2 ? -1 : 1, v = k.tramo(u, 0.12, 1), y = mez(-58, 66, v * v * 0.55 + v * 0.45), [X, Y] = P(s * (y < 0 ? 77 : mez(77, 66, y / 66)), y, 4); gota(g, X, Y, 9.5 * redondea(Math.min(1, u / 0.14)), Math.min(1, (1 - u) / 0.1), 1 + 0.35 * v * (1 - v) * 4); }
  return puntos;
}

// ---------------------------------------------------------------- el cuerpo: huesos con carne
const fuera = (g, f) => { const [x0, y0, x1, y1] = f.getBounds(), T = g.getTransform(), X = [], Y = []; for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) { X.push(T.a * x + T.c * y + T.e); Y.push(T.b * x + T.d * y + T.f); } return Math.max(...X) < -20 || Math.max(...Y) < -20 || Math.min(...X) > g.canvas.width + 20 || Math.min(...Y) > g.canvas.height + 20; };
// Un marco pegado a un hueso que va de a hacia b: f(x, y) → punto; y, a lo largo; x, hacia fuera (v = ±1 dice qué lado es «fuera»).
const marco = (a, b, v = 1) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l; return Object.assign((x, y, r) => [a[0] + ux * y + uy * x * v, a[1] + uy * y - ux * x * v, r || 0], { l }); };
// Un miembro de dos huesos, A → B → C, de un solo contorno: perfiles [[u, fuera, dentro], …] (medio grueso a cada lado). Por
// fuera del doblez, la articulación es redonda (bulto: cuánto asoma); por dentro, un pliegue donde se encuentran las dos carnes.
function miembro(A, B, C, pa, pb, v, bulto = 1) {
  const M = marco(A, B, v), N = marco(B, C, v), d1 = [(B[0] - A[0]) / M.l, (B[1] - A[1]) / M.l], d2 = [(C[0] - B[0]) / N.l, (C[1] - B[1]) / N.l], cz = d1[0] * d2[1] - d1[1] * d2[0], th = Math.atan2(Math.abs(cz), d1[0] * d2[0] + d1[1] * d2[1]), fl = (cz < 0 ? 1 : -1) * v, tg = Math.tan(Math.min(th, 2.7) / 2);
  const lado = (sg) => {
    const w = (q) => (sg > 0 ? q[1] : q[2]), P = [], den = sg === fl && th > 0.06, r = (w(pa[pa.length - 1]) + w(pb[0])) / 2, n1 = [d1[1] * sg * v, -d1[0] * sg * v], n2 = [d2[1] * sg * v, -d2[0] * sg * v], margen = (q) => (den ? w(q) * tg + 7 : th > 0.25 ? r * 0.35 : 6);
    for (const q of pa) if ((1 - q[0]) * M.l > margen(q)) P.push(M(sg * w(q), q[0] * M.l));
    if (den) { const x = n1[0] + n2[0], y = n1[1] + n2[1], l = Math.hypot(x, y) || 1, kk = Math.min(r / Math.max(0.12, Math.cos(th / 2)), Math.min(M.l, N.l) * 0.62); P.push([B[0] + (x / l) * kk, B[1] + (y / l) * kk, k.tramo(th, 0.5, 1.5) * 0.85]); }
    else { const a = Math.atan2(n1[1], n1[0]); let b = Math.atan2(n2[1], n2[0]) - a; b = Math.atan2(Math.sin(b), Math.cos(b)); const n = th > 1.5 ? 4 : th > 0.7 ? 3 : th > 0.25 ? 2 : 1; for (let i = 0; i < n; i++) { const u = n === 1 ? 0.5 : i / (n - 1), q = r * (1 + (bulto - 1) * Math.sin(Math.PI * u) * k.tramo(th, 0.2, 1.4)); P.push([B[0] + Math.cos(a + b * u) * q, B[1] + Math.sin(a + b * u) * q]); } }
    for (const q of pb) if (q[0] * N.l > margen(q)) P.push(N(sg * w(q), q[0] * N.l));
    return P;
  };
  return Object.assign(camino([...lado(1), ...lado(-1).reverse()]), { th, fl, M, N });
}
const disco = (x, y, r) => { const p = new Path2D(); p.arc(x, y, r, 0, 6.2832); return p; };
const une = (...ps) => ps.slice(1).reduce((a, p) => a.op(p, PathOp.Union), new Path2D(ps[0]));
const pol = (p, ang, l) => [p[0] + Math.sin(ang * RAD) * l, p[1] + Math.cos(ang * RAD) * l];   // 0 cuelga hacia abajo, 90 hacia la derecha
// Cinemática inversa: el codo (o la rodilla) para que la punta llegue a T. sg: hacia qué lado dobla.
function ik(S, T, l1, l2, sg) { const dx = T[0] - S[0], dy = T[1] - S[1], d = Math.min(l1 + l2 - 0.5, Math.max(Math.abs(l1 - l2) + 1, Math.hypot(dx, dy))), a = Math.atan2(dx, dy), c = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)), h = (a + sg * c) / RAD, E = pol(S, h, l1); return { h, c: Math.atan2(T[0] - E[0], T[1] - E[1]) / RAD }; }
// Un pliegue de la ropa: blando, oscuro, con su lomo claro al lado de la luz.
function pliegue(g, pts, w, [L, , S], al = 0.5) { for (const [q, a] of [[1, 0.3], [0.6, 0.4], [0.28, 0.5]]) pincelada(g, pts, w * q, A(S, al * a), 14); pincelada(g, pts.map(([x, y]) => [x - w * 0.35, y - w * 0.6]), w * 0.5, A(L, al * 0.5), 14); }

// ---------------------------------------------------------------- las manos
// Coordenadas de la mano: el origen es la muñeca; y, hacia los dedos; x, hacia el pulgar. Cada mano: base (lo que se funde con el
// brazo) y encima (dedos, uñas y pulgar, por delante de lo que agarra).
const dedoW = (w) => (u) => w * (u < 0.05 ? redondea(u / 0.05) : u > 0.7 ? Math.sqrt(Math.max(0, 1 - ((u - 0.7) / 0.3) ** 2)) * 0.96 + 0.001 : 1 - 0.04 * u + 0.025 * Math.sin(u * 11));
const una = (g, x, y, rx, ry, an, al = 0.6) => { g.save(); g.translate(x, y); g.rotate(-an); g.fillStyle = A("#FFE4D4", al); g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 6.2832); g.fill(); g.restore(); };
// El volumen de un dedo ya pintado como parte de la mano: capas que se encogen hacia la luz. W(u), su ancho. De ini a fin (del primer
// punto al segundo) nace de cero, para que la raíz no tenga costura. u: dónde va la uña (0, sin uña).
function dedo(g, pts, W, piel, { ini = 0, fin = 0.9, u = 0.76, lado = 0, suelto } = {}) {
  const [L, M, S] = piel, w = W(0.5), H = haciaAqui(g), [hx, hy] = H(-0.75, -0.66), N = Math.max(4, Math.min(14, Math.round((w * H.e) / 2.6))), [b, c] = pts.slice(-2), lb = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, d = [(c[0] - b[0]) / lb, (c[1] - b[1]) / lb], en = (q) => pts[0].map((v, i) => mez(v, pts[1][i], q)), x0 = en(ini), x1 = en(fin);
  for (let i = 0; i < N; i++) {
    const q = i / (N - 1), m = 1.1 + (w / 2 - 1.1) * 0.84 * q, col = q < 0.4 ? tono(tono(M, S, 0.62), M, q / 0.4) : tono(M, L, ((q - 0.4) / 0.6) * 0.72), o = (m - 1.1) * 0.62; let pinta1 = col;
    if (!suelto) { pinta1 = g.createLinearGradient(...x0, ...x1); pinta1.addColorStop(0, A(col, 0)); pinta1.addColorStop(1, col); }
    pincelada(g, [...pts.slice(0, -1), [c[0] - d[0] * m, c[1] - d[1] * m]].map(([x, y]) => [x + hx * o, y + hy * o]), (v) => Math.max(0, W(v) - 2 * m), pinta1, 22);
  }
  if (u) { const an = Math.atan2(d[0], d[1]), q = w * 0.33 + 2.4, x = c[0] - d[0] * q + lado * w * 0.1, y = c[1] - d[1] * q; una(g, x + 0.3, y + 0.8, w * 0.285, w * 0.34, an, 0.22); una(g, x, y, w * 0.26, w * 0.32, an, 0.55); }
}
const nudillos = (g, N, piel) => { for (const [x, y] of N) toque(g, x - 1, y - 3, 9, 8, piel[0], 0.42); };
const pulgarW = (w) => (u) => w * (u < 0.35 ? 0.5 + 0.5 * redondea(u / 0.35) : u < 0.62 ? 1 - 0.07 * Math.sin((Math.PI / 2) * (u - 0.35) / 0.27) : u < 0.76 ? 0.93 + 0.05 * Math.sin((Math.PI / 2) * (u - 0.62) / 0.14) : Math.sqrt(Math.max(0, 1 - ((u - 0.76) / 0.24) ** 2)) * 0.98 + 0.001);
const pulgar = (g, pts, w, piel, lado) => { if (SIL) pincelada(g, pts, pulgarW(w), g.fillStyle, 30); else dedo(g, pts, pulgarW(w), piel, { ini: 0.25, fin: 1.15, u: 0.68, lado }); };
const PALMA = [[-13, -30], [-18.5, -12], [-21, 6], [-30, 28], [-35, 50], [-29, 64], [0, 71], [26, 65], [34, 50], [30, 28], [21, 6], [18.5, -12], [13, -30]];
const forma1 = (D) => D.map(([w, ...p]) => pincelada(null, p, dedoW(w), null, 26)), yema = (w) => (u) => w * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * u - 1), 4)), 0.5) * (1 + 0.04 * Math.sin(u * 3.1));
const plana = (D, N, P) => ({ largo: 64, base: une(camino(PALMA), ...forma1(D), pincelada(null, P, pulgarW(24), null, 30)), encima(g, piel) { if (!SIL) { nudillos(g, N, piel); for (const [w, ...p] of D) dedo(g, p, dedoW(w), piel); } pulgar(g, P, 24, piel, 1); } });
const MANOS = {
  relajada: () => plana([[18, [-24, 44], [-31, 66], [-27, 84]], [20, [-8, 48], [-13, 76], [-8, 97]], [21, [9, 50], [8, 80], [12, 102]], [20, [25, 46], [28, 73], [28, 92]]], [[-26, 55], [-8, 61], [9, 62], [25, 56]], [[7, 4], [28, 27], [38, 50], [34, 74]]),
  abierta: () => plana([[18, [-25, 46], [-38, 73], [-44, 92]], [20, [-9, 50], [-15, 82], [-18, 105]], [21, [9, 52], [11, 86], [13, 111]], [20, [25, 47], [33, 78], [40, 100]]], [[-27, 57], [-9, 63], [9, 64], [26, 58]], [[6, 4], [32, 25], [52, 42], [64, 60]]),
  // los dedos juntos, para apoyar la mano en algo
  apoyada: () => plana([[18, [-24, 44], [-28, 67], [-23, 86]], [20, [-7, 48], [-9, 77], [-4, 97]], [21, [10, 50], [11, 81], [15, 102]], [20, [26, 46], [30, 74], [32, 93]]], [[-25, 55], [-7, 61], [10, 62], [26, 56]], [[6, 4], [32, 22], [49, 40], [56, 60]]),
  // el puño por el lado de la palma: los dedos cierran por delante de lo que agarra; la barra, a lo largo de x
  puno: () => {
    const D = [[18.5, [-27, 72], [-29, 54], [-26, 34]], [20, [-9, 78], [-10.5, 56], [-9, 30]], [20.5, [10, 79], [9.5, 56], [10, 29]], [19.5, [28, 74], [29, 55], [27, 34]]], P = [[2, 4], [34, 15], [36, 39], [8, 48]], F = D.map(([w, ...p]) => pincelada(null, p, yema(w), null, 26));
    return { largo: 54, base: une(camino([[-13, -30], [-18.5, -12], [-24, 6], [-37, 25], [-40, 52], [-34, 72], [0, 79], [35, 73], [40, 51], [36, 25], [24, 6], [18.5, -12], [13, -30]]), ...F, pincelada(null, P, pulgarW(24), null, 30)), encima(g, piel) {
      F.forEach((f, i) => { if (SIL) { g.fill(f); return; } const [w, a, b, [x, y]] = D[i]; g.fillStyle = tono(piel[1], piel[2], 0.72); g.fill(f); dedo(g, [a, b, [x, y]], yema(w), piel, { suelto: true, u: 0 }); pincelada(g, [[x - w * 0.34, 61], [x, 63], [x + w * 0.34, 61]], 2.2, A(piel[2], 0.35)); una(g, x, y + 5, w * 0.25, w * 0.27, 0, 0.5); });
      if (!SIL) toque(g, 24, 50, 22, 12, piel[2], 0.5); pulgar(g, P, 24, piel, -1);
    } };
  },
  // en bandeja, vista de canto: los dedos hacia delante y el pulgar encima del borde. Lo que lleva se apoya en [16, 62]
  bandeja: () => {
    const P = [[6, 12], [22, 28], [25, 48], [22, 66]], palma = camino([[-13, -30], [-18.5, -12], [-22, 8], [-22, 34], [-17, 58], [-9, 84], [0, 103], [8, 104], [11, 92], [10, 70], [13, 44], [18, 18], [18.5, -12], [13, -30]]);
    return { largo: 62, agarre: [17, 64], base: une(palma, pincelada(null, P, pulgarW(21), null, 30)), encima(g, piel) { if (!SIL) { const S = piel[2]; for (const [w, al] of [[7, 0.16], [2.6, 0.4]]) { pincelada(g, [[-12, 50], [-5, 78], [5, 100]], w, A(S, al)); pincelada(g, [[-19, 46], [-12, 74], [-3, 96]], w, A(S, al * 0.8)); } toque(g, -12, 30, 10, 40, S, 0.3); una(g, 7, 96, 4, 6, -0.25, 0.5); } pulgar(g, P, 21, piel, 1); } };
  },
  // el puño por fuera (el dorso): lo que agarra queda detrás de la mano
  dorso: () => {
    const D = [[20, [-26, 44], [-30, 58], [-26, 71]], [21.5, [-8.5, 50], [-10, 66], [-7, 79]], [22, [10, 51], [11, 67], [11, 80]], [21, [28, 46], [30, 60], [27, 73]]], P = [[2, 6], [33, 22], [45, 44], [33, 66]];
    return { largo: 46, detras: true, base: une(camino([[-13, -30], [-18.5, -12], [-23, 8], [-36, 29], [-40, 50], [-33, 64], [0, 72], [33, 66], [40, 48], [32, 26], [23, 6], [18.5, -12], [13, -30]]), ...forma1(D), pincelada(null, P, pulgarW(24), null, 30)), encima(g, piel) {
      if (!SIL) { for (const [w, ...p] of D) dedo(g, p, dedoW(w), piel, { u: 0, fin: 0.9 }); for (const [x, y] of [[-27, 49], [-9, 56], [10, 57], [28, 51]]) toque(g, x - 1, y - 2, 11, 9, piel[0], 0.6); } pulgar(g, P, 24, piel, 1);
    } };
  },
};
const hechas = {}, laMano = (q) => (hechas[q] ??= MANOS[q]());

// Un brazo entero: la piel del hombro a la punta de los dedos, de una pieza, y la manga. v: hacia dónde es «fuera»; mano: { tipo,
// pulgar (±1), giro (grados), tam, dentro (lo que agarra) }. Si el brazo se dobla del todo, el antebrazo pasa por delante.
function brazo(g, S, E, W, v, look, { biceps = 0, mano: m, manga: ropa } = {}) {
  const ax = E[0] - S[0], ay = E[1] - S[1], bx = W[0] - E[0], by = W[1] - E[1], cz = ax * by - ay * bx, dob = Math.atan2(Math.abs(cz), ax * bx + ay * by), plegado = dob > 2.15, fl = (cz < 0 ? 1 : -1) * v, B = 24 * k.tramo(dob, 0.5, 2.3) * (1 + 0.7 * biceps) * (plegado ? 0.4 : 1), piel = look.piel, [L, , Sm] = piel;
  const pa = [[0.08, 24, 24], [0.18, 38, 37], [0.34, 40, 40], [0.54, 36.5, 39], [0.74, 33.5, 35], [0.9, 32, 32.5], [1, 31.5, 31.5]].map(([u, f, d], i) => { const b = B * [0, 0.12, 0.7, 1, 0.6, 0.15, 0][i], t = B * 0.24 * [0, 0.5, 1, 0.9, 0.4, 0.1, 0][i]; return [u, f + (fl > 0 ? b : t), d + (fl > 0 ? t : b)]; });
  const pb = [[0, 31.5, 31.5], [0.1, 35, 33], [0.24, 38.5, 34], [0.42, 35, 31.5], [0.62, 29.5, 28], [0.8, 25, 24.5], [0.93, 23.5, 23.5], [1.02, 22, 22], [1.06, 16, 16]];
  const H = laMano(m.tipo), a = Math.atan2(bx, by) + (m.giro ?? 0) * RAD, ux = Math.sin(a), uy = Math.cos(a), p = m.pulgar, tam = (m.tam ?? 1) * 1.2, mat = [p * uy * tam, -p * ux * tam, ux * tam, uy * tam, W[0], W[1]], sale = { x: W[0] + ux * H.largo * tam, y: W[1] + uy * H.largo * tam, ang: Math.atan2(-p * ux, p * uy) };
  const enMano = (fn) => { g.save(); g.transform(...mat); fn(); g.restore(); }, M = marco(S, E, v), N = marco(E, W, v), lados = (F, q, l) => [...q.map(([u, f]) => F(f, u * l)), ...q.map(([u, , d]) => F(-d, u * l)).reverse()];
  const conMano = (f) => new Path2D(f).op(new Path2D(H.base).transform(new DOMMatrix(mat)), PathOp.Union), la = Math.atan2(ay, ax), lb = Math.atan2(by, bx), [lx, ly] = haciaAqui(g)(-8, -9), luz = (P, r, w, an, al) => toque(g, P[0] + lx, P[1] + ly, r, w, L, al, an), base = { plano: true, luz: 0.26, hondo: 26, sombra: 0.66, claro: 0.3, filo: 1.7, contra: 0.65 };
  const deArriba = () => { luz(M(0, M.l * 0.5), M.l * 0.45, 20, la, 0.5); if (B > 4) { const q = B / 40; toque(g, ...suma(M(fl * (26 + B * 0.55), M.l * 0.48), [lx * 0.5, ly * 0.5]), 50, 21, L, 0.65 * q, la); for (const [w, al] of [[13, 0.2], [7, 0.3], [3, 0.3]]) pincelada(g, [M(fl * 24, M.l * 0.16), M(fl * 6, M.l * 0.46), M(fl * 17, M.l * 0.84)], w, A(Sm, al * q * 1.2)); } toque(g, ...M(2, 118 * Math.min(1, M.l / BRAZO.humero)).slice(0, 2), 52, 18, Sm, 0.6, la + Math.PI / 2); };
  const deAbajo = () => { if (N.l > 60) { luz(N(3, N.l * 0.3), N.l * 0.36, 19, lb, 0.5); luz(N(0, N.l * 0.78), N.l * 0.24, 9, lb, 0.35); } for (const [w, al] of [[10, 0.1], [5, 0.12]]) pincelada(g, [N(-fl * 6, N.l * 0.1), N(-fl * 13, N.l * 0.36), N(-fl * 5, N.l * 0.74)], w, A(Sm, al)); };
  const cierra = () => { if (!H.detras && m.dentro) enMano(() => { toque(g, 2, 56, 42, 26, Sm, 0.5); m.dentro(g); }); enMano(() => H.encima(g, piel)); };
  if (plegado) {
    const arriba = camino([...pa.map(([u, f]) => M(f, u * M.l)), M(23, M.l + 20), M(0, M.l + 31), M(-23, M.l + 20), ...pa.map(([u, , d]) => M(-d, u * M.l)).reverse()]), abajo = conMano(camino([N(0, -32), N(23, -21), ...lados(N, pb, N.l), N(-23, -21)]));
    pinta(g, arriba, piel, base); if (!SIL) { g.save(); g.clip(arriba); deArriba(); toque(g, ...N(6, N.l * 0.4).slice(0, 2), N.l * 0.6 + 20, 48, Sm, 0.6, lb); g.restore(); } ropa?.();
    if (!SIL) toque(g, ...suma(N(0, N.l * 0.5 + 20).slice(0, 2), [8, 14]), N.l * 0.5 + 60, 46, tono(Sm, "#1A2A08", 0.5), 0.34, lb);
    if (H.detras && m.dentro) enMano(() => m.dentro(g)); pinta(g, abajo, piel, base); if (!SIL) { g.save(); g.clip(abajo); deAbajo(); g.restore(); } cierra(); return sale;
  }
  const forma = miembro(S, E, W, pa, pb, v, 1.06), todo = conMano(forma); if (fuera(g, todo)) { ropa?.(); return sale; }
  if (H.detras && m.dentro) enMano(() => m.dentro(g));
  pinta(g, todo, piel, base); if (!SIL) { g.save(); g.clip(forma); deArriba(); const ple = k.tramo(dob, 0.35, 1.3); for (const [w, al] of [[9, 0.22], [4, 0.4]]) pincelada(g, [suma(E, [0, 0]), N(fl * 15, 15), N(fl * 36, 9)], w * ple, A(Sm, al)); deAbajo(); g.restore(); }
  cierra(); ropa?.(); return sale;
}

// Un antebrazo con su mano, para un primer plano: (x, y) es la muñeca; ang, hacia dónde apuntan los dedos (0 abajo, 90 a la derecha).
export function mano(g, { x = 540, y = 960, e = 3, tipo = "relajada", ang = 0, pulgar: p = 1, look = LOOKS.codigo, dentro } = {}) {
  g.save(); g.translate(x, y); g.scale(e, e); const E = pol([0, 0], ang + 180, BRAZO.antebrazo), S = pol(E, ang + 180, BRAZO.humero), m = brazo(g, S, E, [0, 0], -p, look, { mano: { tipo, pulgar: p, dentro } }); g.restore(); return { x: x + e * m.x, y: y + e * m.y, ang: m.ang };
}

// ---------------------------------------------------------------- la ropa
const TINTA = (look) => look.pantaloneta ?? ["#5C8672", "#1F382C", "#08130E"];
// El mismo look en penumbra, para el brazo y la pierna de atrás.
const oscuros = new WeakMap(), lejos = (look) => { let r = oscuros.get(look); if (!r) { const v = (x, c, q) => (Array.isArray(x) ? x.map((y) => v(y, c, q)) : typeof x === "string" && x[0] === "#" ? tono(x, c, q) : x); r = Object.fromEntries(Object.entries({ blanco: PAL.blanco, pantaloneta: TINTA(look), ...look }).map(([n, x]) => [n, n === "piel" ? v(x, "#4A2416", 0.36) : v(x, "#0E2622", 0.34)])); oscuros.set(look, r); } return r; };
// El símbolo de la marca: < mancuerna >, de ancho w.
export function simbolo(g, x, y, w, c) {
  g.save(); g.translate(x, y); g.scale(w / 850, w / 850); g.strokeStyle = g.fillStyle = c; g.lineWidth = 84; g.lineCap = g.lineJoin = "round";
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 265, -140); g.lineTo(s * 385, 0); g.lineTo(s * 265, 140); g.stroke(); }
  g.rotate(20 * RAD); g.fillRect(-31, -150, 62, 300); for (const s of [-1, 1]) for (const [a, b, c2, d, r] of [[-118, 104, 236, 74, 22], [-80, 194, 160, 62, 20], [-31, 250, 62, 42, 14]]) { k.redondo(g, a, s > 0 ? b : -b - d, c2, d, r); g.fill(); }
  g.restore();
}
// La camiseta de frente. El torso y las mangas comparten el degradado, y el borde (sombra y contraluz) es el de las dos cosas juntas:
// así la manga no es una pieza pegada. T(x, y): del torso a la figura.
const cuerpoTorso = (T, i) => camino(espejo([[0, -452], [28, -459], [59, -487, 0.5], [100, -477 - i * 0.6], [143, -464 - i * 0.6], [179, -450 - i * 0.5], [201, -435 - i * 0.3], [210, -412], [200, -378], [182, -346], [168 + i, -312], [152 + i * 0.5, -250], [139, -192], [140, -120], [145, -50], [149, 8, 0.6], [100, 18], [0, 22]]).map(([x, y, r]) => T(x, y, r)));
const mangaForma = (S, E, v) => { const M = marco(S, E, v), fy = Math.max(0.3, Math.min(1, M.l / BRAZO.humero)), q = (x, y, r) => M(x, y > 0 ? y * fy : y, r); return Object.assign(camino([q(-44, 20), q(-34, 0), q(-14, -12), q(8, -12), q(26, -1), q(38, 20), q(46, 58), q(52, 108, 0.6), q(24, 118), q(-20, 119), q(-50, 108, 0.6), q(-49, 66), q(-47, 40)]), { q, fy, S, E, v }); };
const telaBase = (g, T, [L, M, S]) => { const c = T(-60, -380), b = g.createRadialGradient(c[0], c[1], 20, c[0], c[1], 560); b.addColorStop(0, tono(M, L, 0.62)); b.addColorStop(0.3, tono(M, L, 0.18)); b.addColorStop(0.55, M); b.addColorStop(1, tono(M, S, 0.46)); return b; };
function bordeTela(g, parte, todo, [L, , S]) { g.save(); g.clip(parte); filo(g, todo, S, 0.5, 30, -0.75, -0.35); filo(g, todo, L, 0.3, 9, 0.7, 0.6, "screen"); contraluz(g, todo, 0.6, 1.8); g.restore(); }
function torsoFrente(g, look, aire, T, mangas) {
  const C = look.camiseta, [L, , S] = C, i = 5 * aire, p = cuerpoTorso(T, i), todo = une(p, ...mangas); if (SIL) { g.fill(p); g.fill(camino([[-58, -488], [58, -488], [40, -436], [-40, -436]].map(([x, y]) => T(x, y)))); return todo; }
  const to = (x, y, rx, ry, c, al, a) => toque(g, ...T(x, y).slice(0, 2), rx, ry, c, al, a), pl = (w, al, ...pts) => pliegue(g, pts.map(([x, y]) => T(x, y)), w, C, al);
  g.fillStyle = telaBase(g, T, C); g.fill(p); g.save(); g.clip(p);
  // el pecho, el vientre y los costados
  to(-78, -386 - i, 82, 50, L, 0.5); to(70, -384 - i, 62, 42, L, 0.3); to(-88, -312, 84, 22, S, 0.26); to(86, -310, 92, 25, S, 0.36); to(3, -350, 15, 66, S, 0.16); to(-36, -160, 66, 130, L, 0.26); to(132, -160, 62, 190, S, 0.3); to(0, 24, 170, 14, S, 0.35);
  for (const m of mangas) { const an = -Math.atan2(m.E[0] - m.S[0], m.E[1] - m.S[1]); toque(g, ...m.q(-54, 92).slice(0, 2), 20, 64, S, m.v > 0 ? 0.5 : 0.42, an); } // la sombra de la manga
  for (const [x, y, s] of [[-168, -330, 1], [170, -328, -1]]) { pl(15, 0.5, [x, y], [x + 34 * s, y + 14], [x + 76 * s, y + 10]); pl(13, 0.42, [x - 2 * s, y + 16], [x + 32 * s, y + 42], [x + 54 * s, y + 78]); }
  pl(14, 0.42, [-146, -214], [-112, -200], [-74, -211]); pl(16, 0.5, [-142, -176], [-100, -155], [-58, -166]); pl(12, 0.34, [-142, -132], [-112, -112], [-84, -115]); pl(14, 0.46, [150, -224], [112, -205], [84, -212]); pl(16, 0.52, [143, -184], [96, -162], [50, -175]); pl(13, 0.42, [143, -142], [108, -118], [72, -125]); pl(10, 0.3, [144, -96], [120, -78], [94, -83]);
  pl(13, 0.3, [-98, 16], [-86, -24], [-94, -74]); pl(11, 0.26, [38, 20], [48, -16], [38, -60]); pl(13, 0.32, [112, 12], [101, -30], [112, -72]); pl(12, 0.2, [-58, -300], [-84, -248], [-92, -204]); pl(11, 0.2, [30, -262], [12, -216], [22, -170]);
  g.strokeStyle = A(S, 0.4); g.lineWidth = 1.5; g.stroke(camino([[-152, -4], [-100, 6], [0, 10], [100, 6], [152, -4]].map(([x, y]) => T(x, y)), false));
  g.restore(); bordeTela(g, p, todo, C);
  const [sx, sy] = T(74, -386 - i); simbolo(g, sx, sy, 58, A("#14241C", 0.92));
  const c = camino([[-64, -489, 0.6], [-36, -460], [0, -449], [36, -460], [64, -489, 0.6], [53, -494, 0.6], [29, -470], [0, -461], [-29, -470], [-53, -494, 0.6]].map(([x, y, r]) => T(x, y, r))); pinta(g, c, [L, tono(C[1], S, 0.12), S], { hondo: 6, contra: 0, claro: 0.5 });
  return todo;
}
function cuelloAtras(g, look, T) { const p = camino([[-58, -488], [-30, -502], [0, -506], [30, -502], [58, -488], [0, -458]].map(([x, y]) => T(x, y))); if (!SIL) g.fillStyle = tono(look.camiseta[2], "#101A08", 0.45); g.fill(p); }
function manga(g, m, look, T, todo, deLado) {
  const C = look.camiseta, [L, , Sm] = C, { q, S, E } = m; if (SIL) { g.fill(m); return; }
  const an = -Math.atan2(E[0] - S[0], E[1] - S[1]), pl = (w, al, ...pts) => pliegue(g, pts.map(([x, y]) => q(x, y)), w, C, al), to = (x, y, ...r) => toque(g, ...q(x, y).slice(0, 2), ...r);
  g.fillStyle = telaBase(g, T, C); g.fill(m); g.save(); g.clip(m);
  to(0, 40, 26, 58, L, 0.34, an); to(-44, 84, 18, 46, Sm, 0.34, an); to(0, 122, 60, 13, Sm, 0.34, an);
  pl(14, 0.42, [-46, 34], [-16, 46], [18, 38]); pl(12, 0.38, [-50, 62], [-14, 77], [26, 67]); pl(10, 0.3, [50, 90], [26, 98], [4, 88]);
  g.strokeStyle = A(Sm, 0.42); g.lineWidth = 1.5; g.stroke(camino([q(56, 97), q(24, 107), q(-20, 108), q(-54, 97)], false));
  if (deLado) { filo(g, m, Sm, 0.34, 26, -0.7, -0.5); for (const [w, al] of [[9, 0.16], [3, 0.3]]) for (const s of [-1, 1]) pincelada(g, [q(s * 34, -22), q(s * 45, 4), q(s * 46, 34)], w, A(Sm, al)); }
  g.restore(); bordeTela(g, m, todo, C);
}
const abertura = (f) => { const c = Math.sqrt(Math.max(0, 1 - f * f)); return c * k.suave(k.tramo(c, 0.16, 0.7)); };   // 0 colgando, hasta ~0.9 con el muslo hacia ti
function bocaTela(g, H, K, s, look) { // lo de detrás del muslo: el hueco oscuro y el borde de abajo
  const F = marco(H, K, s), f = Math.min(1, F.l / PIERNA.femur), c = abertura(f); if (c < 0.02) return; const [L, M, S] = TINTA(look), [x, y] = F(-0.5, 236 * f), rx = 76.5 * (1 + 0.04 * c), ry = 60 * c;
  g.save(); g.translate(x, y); g.rotate(-Math.atan2(K[0] - H[0], K[1] - H[1])); const el = (a, b, dy = 0) => { g.beginPath(); g.ellipse(0, dy, a, b, 0, 0, 6.2832); }; if (SIL) { el(rx, ry + 5 * c); g.fill(); g.restore(); return; }
  const b = g.createLinearGradient(-rx, -ry, rx, ry + 6); b.addColorStop(0, tono(M, L, 0.5)); b.addColorStop(0.5, M); b.addColorStop(1, tono(M, S, 0.4)); g.fillStyle = b; el(rx, ry + 6 * c, 1); g.fill(); // el ribete
  const h = g.createLinearGradient(0, -ry, 0, ry); h.addColorStop(0, tono(S, "#000000", 0.45)); h.addColorStop(0.6, tono(S, "#000000", 0.2)); h.addColorStop(1, tono(S, M, 0.55)); g.fillStyle = h; el(rx - 4.5, Math.max(0.1, ry - 2.5 * c), -1); g.fill(); g.restore();
}
function pantalonetaFrente(g, H, K, look) {
  const T = TINTA(look), [L, M, S] = T, lados = [-1, 1].map((s, i) => { const F = marco(H[i], K[i], s), f = Math.max(0.25, Math.min(1, F.l / PIERNA.femur)), c = Math.sqrt(Math.max(0, 1 - f * f)), q = (x, y, r) => F(x * (1 + 0.04 * c), y > 0 ? y * f : y, r), ab = abertura(f), borde = (d = 0) => [0, 22, 45, 68, 90, 112, 135, 158, 180].map((an, i) => { const u = Math.cos(an * RAD), v = Math.sin(an * RAD); return F(-0.5 + 76.5 * (1 + 0.04 * ab) * u, (236 - d) * f + 12 * v * (1 - k.tramo(ab, 0, 0.3)) - 60 * ab * v, i % 8 ? 0 : 0.6); }); return { s, f, c: ab, q, borde, forma: camino([q(-82, -40, 0.5), q(36, -40, 0.5), q(50, -6), q(61, 34), q(70, 118), ...borde(), q(-80, 160), q(-85, 92)]) }; });
  const pelvis = camino([[-120, -60], [120, -60], [138, 10], [118, 84 - 74 * lados[1].c], [0, 108 - 34 * Math.max(lados[0].c, lados[1].c)], [-118, 84 - 74 * lados[0].c], [-138, 10]].map(([x, y]) => [x + (H[0][0] + H[1][0]) / 2, y + (H[0][1] + H[1][1]) / 2])), p = une(pelvis, lados[0].forma, lados[1].forma); if (fuera(g, p)) return;
  if (SIL) { g.fill(p); return; }
  pinta(g, p, T, { hondo: 34, sombra: 0.6, claro: 0.35, luz: 0.42, oscuro: 0.35, filo: 2.2, contra: 0.75 });
  g.save(); g.clip(p); const cx = (H[0][0] + H[1][0]) / 2, cy = (H[0][1] + H[1][1]) / 2;
  for (const { s, q, c, borde } of lados) {
    const an = -Math.atan2(q(0, 100)[0] - q(0, 0)[0], q(0, 100)[1] - q(0, 0)[1]);
    toque(g, ...q(-8 * s - 10, 130), 30, 110, L, s < 0 ? 0.32 : 0.2, an); toque(g, ...q(-74, 170), 22, 110, S, 0.7, an);
    for (const [w, al, ...pts] of [[12, 0.6, [-84, 74], [-46, 92], [6, 84]], [11, 0.5, [-80, 108], [-40, 134], [2, 136]], [10, 0.42, [70, 60], [40, 76], [14, 70]], [9, 0.4, [-40, 250], [-30, 200], [-36, 150]], [9, 0.36, [36, 250], [30, 206], [38, 160]]]) pliegue(g, pts.map(([x, y]) => q(x, y)), w, T, al);
    const fr = look.franja, b = camino([q(40, -60), q(50, 20), q(60, 110), q(64, 262, 1), q(94, 262, 1), q(90, 110), q(84, 20), q(74, -60)]); g.fillStyle = tono(fr[1], fr[2], s > 0 ? 0.22 : 0.06); g.fill(b); pincelada(g, [q(50, 20), q(60, 130), q(64, 240)], 2, A(S, 0.5)); // la franja
    g.strokeStyle = A(L, 0.35); g.lineWidth = 1.4; g.stroke(camino(borde(11), false)); if (c > 0.1) { const b4 = borde(4)[4]; toque(g, b4[0], b4[1] - 14, 60, 24, L, 0.35 * c); }
    filo(g, lados[s < 0 ? 0 : 1].forma, S, 0.4, 14, -0.6, -0.75);
  }
  pincelada(g, [[cx, cy + 10], [cx + 3, cy + 60], [cx, cy + 104]], 5, A(S, 0.7)); g.restore(); contraluz(g, p, 0.6, 2);
}
function piernaFrente(g, H, K, T, s, look) {
  bocaTela(g, H, K, s, look);
  const piel = look.piel, [L, , Sm] = piel, cu = Math.sqrt(Math.max(0, 1 - Math.min(1, Math.hypot(K[0] - H[0], K[1] - H[1]) / PIERNA.femur) ** 2)), forma = miembro(H, K, T, [[mez(0.36, 0.2, cu), 50, 46], [mez(0.46, 0.34, cu), 62, 57], [0.56, 62, 58], [0.68, 58, 54.5], [0.78, 52, 49], [0.92, 46, 44.5], [1, 45, 43.5]], [[0, 45, 43.5], [0.07, 44, 43], [0.17, 48.5, 46], [0.29, 53, 50], [0.43, 48, 48.5], [0.6, 37.5, 39], [0.78, 29, 29.5], [0.94, 26, 26.5], [1.03, 27, 27]], s, 1.02), { N } = forma; if (fuera(g, forma)) return; if (SIL) { g.fill(forma); return; }
  pinta(g, forma, piel, { plano: true, luz: 0.24, hondo: 32, sombra: 0.68, claro: 0.28, filo: 1.9, contra: 0.65 });
  g.save(); g.clip(forma); const an = Math.atan2(T[1] - K[1], T[0] - K[0]), [lx, ly] = haciaAqui(g)(-11, -10), am = Math.atan2(K[1] - H[1], K[0] - H[0]);
  toque(g, ...suma(pol(K, 0, -90), [lx, ly]), 70, 26, L, 0.45, am); toque(g, K[0] + lx, K[1] + ly * 0.4, 27, 25, L, 0.55); toque(g, ...suma(N(5, N.l * 0.33), [lx, ly]), 88, 24, L, 0.5, an); toque(g, ...suma(N(2, N.l * 0.72), [lx * 0.6, 0]), 66, 9, L, 0.45, an);
  for (const [w, al] of [[13, 0.16], [6, 0.26]]) { pincelada(g, [suma(K, [-27, 14]), suma(K, [-15, 31]), suma(K, [3, 36]), suma(K, [21, 26])], w, A(Sm, al)); pincelada(g, [suma(K, [-31, -14]), suma(K, [-25, -32]), suma(K, [-8, -41])], w * 0.8, A(Sm, al * 0.6)); pincelada(g, [suma(K, [26, -28]), suma(K, [33, -6]), suma(K, [27, 18])], w, A(Sm, al * 0.8)); pincelada(g, [N(-40, N.l * 0.12), N(-25, N.l * 0.34), N(-24, N.l * 0.58)], w, A(Sm, al * 0.8)); pincelada(g, [N(33, N.l * 0.18), N(23, N.l * 0.4), N(13, N.l * 0.64)], w, A(Sm, al * 0.5)); }
  { const f = Math.min(1, forma.M.l / PIERNA.femur), ab = abertura(f); toque(g, ...forma.M(0, 258 * f - 54 * ab).slice(0, 2), 78, 22 + 12 * ab, Sm, 0.62); } if (cu > 0.3) toque(g, K[0] - 8, K[1] - 10, 34, 32, L, 0.6 * cu); g.restore();   // la sombra de la pantaloneta
  mediaLarga(g, { forma, N }, look.medias?.[s > 0 ? 1 : 0], 0.16, 48, 46);
}
// Una media larga de color sobre la pantorrilla ya pintada (look.medias: [la de una pierna, la de la otra], cada una una paleta).
function mediaLarga(g, { forma, N }, pal, u0, w1, w2) {
  if (SIL || !pal) return; const y0 = N.l * u0; g.save(); g.clip(camino([N(-110, y0, 1), N(0, y0 + 6), N(110, y0, 1), N(110, N.l * 1.2, 1), N(-110, N.l * 1.2, 1)])); pinta(g, forma, pal, { plano: true, luz: 0.1, hondo: 30, sombra: 0.75, claro: 0.3, filo: 1.9, contra: 0.7 });
  g.save(); g.clip(forma); g.lineCap = "round"; g.strokeStyle = A(pal[2], 0.2); g.lineWidth = 2; for (let i = -7; i <= 7; i++) { g.beginPath(); g.moveTo(...N(i * 7.4, y0).slice(0, 2)); g.quadraticCurveTo(...N(i * 7.8, N.l * 0.5).slice(0, 2), ...N(i * 4, N.l).slice(0, 2)); g.stroke(); }
  for (const q of [0.34, 0.415]) { g.fillStyle = A(pal[0], 0.9); g.fill(camino([N(-90, N.l * q), N(0, N.l * q + 9), N(90, N.l * q), N(90, N.l * q + 13), N(0, N.l * q + 22), N(-90, N.l * q + 13)])); } g.restore(); g.restore();
  const b = camino([N(-w2 - 3, y0 - 13, 0.4), N(0, y0 - 7), N(w1 + 3, y0 - 13, 0.4), N(w1 + 6, y0 + 4), N(w1 + 3, y0 + 20, 0.4), N(0, y0 + 27), N(-w2 - 3, y0 + 20, 0.4), N(-w2 - 6, y0 + 4)]); pinta(g, b, pal, { hondo: 11, sombra: 0.7, luz: 0.5, filo: 1.5, contra: 0.7 });
}
// Media y tenis de frente. Origen: el tobillo; x, hacia fuera. cae: 0 apoyado, 1 colgando (se ve más el empeine).
function pieFrente(g, T, s, look, { ang = 0, cae = 0, tam = 1 } = {}) {
  const B = look.blanco ?? PAL.blanco, F = look.franja, n = look.detalle ?? look.camiseta;
  if (fuera(g, disco(...T, 130))) return; g.save(); g.translate(...T); g.rotate(ang * RAD); g.scale(s * tam, tam);
  const media = camino([[-27, -52, 0.5], [0, -48], [27, -52, 0.5], [29, -24], [32, 10], [-31, 10], [-29, -24]]); pinta(g, media, look.medias?.[s > 0 ? 1 : 0] ?? B, { hondo: 13, sombra: 0.7, luz: 0.5, contra: 0.5, filo: 1.3 });
  if (!SIL) { g.save(); g.clip(media); g.fillStyle = F[1]; g.fill(camino([[-32, -42], [0, -37], [32, -42], [32, -34], [0, -29], [-32, -34]])); g.strokeStyle = A(B[2], 0.5); g.lineWidth = 1; for (let i = -5; i <= 5; i++) { g.beginPath(); g.moveTo(i * 5.4, -50); g.lineTo(i * 5.8, 6); g.stroke(); } toque(g, 2, 2, 34, 12, B[2], 0.7); g.restore(); }
  const y = (v) => v * (1 + 0.42 * cae), suela = camino([[-43, y(40), 0.3], [8, y(33)], [57, y(38), 0.3], [62, y(52)], [56, y(61)], [8, y(64)], [-40, y(60)], [-46, y(50)]]), pala = camino([[-33, -8, 0.4], [-18, -2], [0, 1], [18, -2], [34, -9, 0.4], [41, 10], [52, y(28)], [59, y(44)], [52, y(52)], [8, y(55)], [-36, y(51)], [-43, y(42)], [-40, y(24)], [-36, 8]]);
  pinta(g, suela, [B[0], "#DDE5E2", "#7F9092"], { hondo: 8, contra: 0.6, filo: 1.3 });
  if (!SIL) { g.save(); g.clip(suela); g.strokeStyle = n[1]; g.lineWidth = 4.5; g.stroke(camino([[-50, y(55)], [8, y(59)], [66, y(54)]], false)); g.restore(); }
  pinta(g, pala, B, { hondo: 17, sombra: 0.75, luz: 0.5, contra: 0.65, filo: 1.5 });
  if (!SIL) {
    g.save(); g.clip(pala); const gris = "#8FA0A2";
    pincelada(g, [[-44, y(40)], [-22, y(28)], [8, y(25)], [36, y(28)], [60, y(41)]], 3, A(gris, 0.75)); toque(g, 2, y(40), 34, 10, "#FFFFFF", 0.8);
    g.fillStyle = n[1]; for (const q of [-1, 1]) g.fill(camino(q > 0 ? [[36, 4], [46, y(20)], [57, y(36)], [47, y(36)], [37, y(20)], [30, 8]] : [[-35, 8], [-40, y(22)], [-43, y(37)], [-35, y(36)], [-31, y(20)], [-28, 8]])); // el detalle de la marca
    g.fillStyle = tono(B[1], gris, 0.28); g.fill(camino([[-14, -14], [14, -14], [17, 4], [14, y(23)], [0, y(26)], [-11, y(23)], [-15, 4]])); g.restore();
    for (let i = 0; i < 4; i++) { const v = y(4 + i * 5.8), a = 18 - i * 0.6; pincelada(g, [[-a, v + 1.5], [1, v + 3.4], [a + 2, v + 0.5]], (u) => 5 * lomo(0.1, 0.9)(u), A("#6E8083", 0.6)); pincelada(g, [[-a, v], [1, v + 2], [a + 2, v - 1]], (u) => 4.2 * lomo(0.1, 0.9)(u), "#FFFFFF"); }
    g.fillStyle = "#2A3A35"; g.fill(camino([[-31, -9], [0, -3], [32, -10], [0, 3]])); // el borde del cuello del tenis
  }
  g.restore();
}

// ---------------------------------------------------------------- envuelto en plástico
// Una pieza envuelta (tronco o muslo). forma: lo que tapa; F(x, y): su marco; ancho(y): medio ancho; y0…y1: de dónde a dónde.
function plastico(g, forma, F, ancho, y0, y1, semilla, { paso = 46, sudor = 1 } = {}) {
  if (SIL) { g.fill(forma); return; } const r = k.azar(semilla), B = "#FFFFFF", en = (x, y) => F(x, y).slice(0, 2), [lx, ly] = haciaAqui(g)(-1, -1); g.save(); g.clip(forma);
  const [x0, a0, x1, a1] = forma.getBounds(), tinte = g.createLinearGradient(x0, a0, x1, a1); tinte.addColorStop(0, "rgba(240,250,255,0.42)"); tinte.addColorStop(0.45, "rgba(205,230,240,0.2)"); tinte.addColorStop(1, "rgba(150,195,212,0.34)"); g.fillStyle = tinte; g.fill(forma);
  for (let y = y0 - paso * 0.4, i = 0; y < y1; y += paso, i++) { // cada vuelta de la cinta, un poco ladeada, con su borde
    const w = ancho(y) + 14, s = (i % 2 ? 1 : -1) * (9 + 13 * r()), cae = 15 + 6 * r(), arriba = (q) => en(q * w, y + s * q + cae * (1 - q * q)), abajo = (q) => en(q * w, y + paso * 1.3 + s * 0.7 * q + cae * (1 - q * q));
    const Q = [-1, -0.5, 0, 0.5, 1], banda = camino([...Q.map(arriba), ...Q.map(abajo).reverse()].map(([a, b], j) => [a, b, j % 5 === 0 || j % 5 === 4 ? 1 : 0])); g.fillStyle = `rgba(255,255,255,${0.05 + 0.07 * r()})`; g.fill(banda);
    pincelada(g, Q.map((q) => { const [a, b] = abajo(q); return [a + 1, b + 4]; }), 6, "rgba(8,34,42,0.2)"); pincelada(g, Q.map(abajo), (u) => 2.6 * (0.35 + 0.65 * Math.abs(Math.sin(u * 7 + i))), `rgba(255,255,255,${0.55 + 0.3 * r()})`, 30);
    for (let n = 0; n < 7; n++) { // arrugas que salen de los lados
      const l = r() < 0.5 ? -1 : 1, q0 = l * (1 - 0.5 * r() * r()), q1 = q0 - l * (0.16 + 0.34 * r()), yy = y + paso * (0.15 + r()), dy = (r() - 0.5) * 34, a = 0.22 + 0.42 * r(), P = [en(q0 * w, yy), en(((q0 + q1) / 2) * w, yy + dy * 0.35 + 5), en(q1 * w, yy + dy)]; pincelada(g, P.map(([m, o]) => [m + 1.6, o + 2.4]), 3, `rgba(10,40,48,${a * 0.4})`, 12); pincelada(g, P, 1.4 + 1.5 * r(), `rgba(255,255,255,${a})`, 12);
    }
    for (const [q, an, al] of [[-0.62, 7, 0.9], [-0.5, 3.4, 0.6], [-0.2, 2.6, 0.35], [0.46, 4.5, 0.5], [0.84, 4, 0.5]]) if (r() < 0.85) { const j = (r() - 0.5) * 0.2, h = paso * (0.7 + 0.6 * r()), c = (r() - 0.5) * 0.06, v = [en((q + j) * w, y + 2), en((q + j + c) * w, y + 2 + h * 0.5), en((q + j + c * 1.5) * w, y + 2 + h)]; pincelada(g, v, an * 2.4, A(B, al * 0.22), 14); pincelada(g, v, (u) => an * (0.7 + 0.5 * r()) * Math.sin(Math.PI * u), A(B, al), 14); } // brillos
  }
  for (let n = 0; n < 11 * sudor; n++) { const y = mez(y0, y1, r()), q = (r() * 2 - 1) * 0.8, [a, b] = en(q * ancho(y), y), t = 2.4 + 2.6 * r(); g.fillStyle = "rgba(20,70,90,0.28)"; g.beginPath(); g.ellipse(a + 1, b + 1.4, t, t * 1.3, 0, 0, 6.2832); g.fill(); g.fillStyle = "rgba(225,246,255,0.75)"; g.beginPath(); g.ellipse(a, b, t, t * 1.3, 0, 0, 6.2832); g.fill(); g.fillStyle = B; g.beginPath(); g.arc(a - t * 0.3 + lx, b - t * 0.5 + ly, t * 0.35, 0, 6.2832); g.fill(); }
  filo(g, forma, B, 0.5, 9, 0.7, 0.5, "screen"); filo(g, forma, "#12343C", 0.3, 16, -0.8, -0.4); g.restore(); g.save(); g.strokeStyle = "rgba(255,255,255,0.5)"; g.lineWidth = 1.6; g.stroke(forma); g.restore(); contraluz(g, forma, 0.8, 1.8);
}

// ---------------------------------------------------------------- el personaje de frente
// Luz dentro de los músculos de las piernas, para señalarlos: luces { muslo, pantorrilla } de 0 a 1 (o [izq, der]) y color.
function ilumina(g, H, K, T, luces) {
  if (!luces || SIL) return; const c = luces.color ?? "#C8FF3E", v = (q, i) => (Array.isArray(q) ? q[i] : q) ?? 0;
  for (const i of [0, 1]) for (const [a, b, al, w, u0] of [[H[i], K[i], v(luces.muslo, i), 62, 0.5], [K[i], T[i], v(luces.pantorrilla, i), 44, 0.32]]) { if (al <= 0) continue; const an = Math.atan2(b[1] - a[1], b[0] - a[0]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = mez(a[0], b[0], u0), y = mez(a[1], b[1], u0); g.save(); g.globalCompositeOperation = "screen"; toque(g, x, y, l * 0.62 + 20, w * 1.5, c, 0.55 * al, an); toque(g, x, y, l * 0.42 + 14, w * 0.85, tono(c, "#FFFFFF", 0.35), 0.75 * al, an); toque(g, x, y, l * 0.26 + 8, w * 0.4, "#FFFFFF", 0.5 * al, an); g.restore(); }
}
// Dónde queda cada músculo de la pierna: centro, giro (el largo va en el eje y local), largo y ancho.
const musculo = (A1, B1, u, ancho) => ({ x: mez(A1[0], B1[0], u), y: mez(A1[1], B1[1], u), ang: -Math.atan2(B1[0] - A1[0], B1[1] - A1[1]), largo: Math.hypot(B1[0] - A1[0], B1[1] - A1[1]), ancho });
const ESQ = { hombro: [TORSO.hombro.x, TORSO.hombro.y], cadera: [TORSO.cadera.x, TORSO.cadera.y], cuello: TORSO.clavicula.y };
const rota = ([x, y], a) => { const c = Math.cos(a * RAD), s = Math.sin(a * RAD); return [x * c - y * s, x * s + y * c]; };
function deFrente(g, po, f, look, o) {
  const d = [po.x ?? 0, po.y ?? 0], tr = po.torso ?? 0, H = [-1, 1].map((s) => suma(rota([s * ESQ.cadera[0], 0], po.cadera ?? 0), d));
  const Sh = [-1, 1].map((s, i) => suma(rota([s * (ESQ.hombro[0] - 4 * (po.hombros?.[i] ?? 0) / 30), ESQ.hombro[1] - (po.hombros?.[i] ?? 0) - 3 * o.aire], tr), d)), br = po.brazos, pi = po.piernas;
  const E = br.map((b, i) => pol(Sh[i], (i ? 1 : -1) * b.h, BRAZO.humero * (b.lh ?? 1))), W = br.map((b, i) => pol(E[i], (i ? 1 : -1) * b.c, BRAZO.antebrazo * (b.lc ?? 1)));
  const K = pi.map((b, i) => pol(H[i], (i ? 1 : -1) * b.h, PIERNA.femur * (b.lh ?? 1))), T = pi.map((b, i) => pol(K[i], (i ? 1 : -1) * b.r, PIERNA.tibia * (b.lc ?? 1))), M = [];
  const en = (x, y, r) => [...suma(rota([x, y - (po.hombros?.[x < 0 ? 0 : 1] ?? 0) * k.tramo(Math.abs(x), 50, 185) * k.tramo(-y, 300, 420)], tr), d), r || 0], Mg = [0, 1].map((i) => mangaForma(Sh[i], E[i], i ? 1 : -1)); let todo;
  const pon = (i) => { const s = i ? 1 : -1, b = br[i]; M[i] = brazo(g, Sh[i], E[i], W[i], s, look, { biceps: b.biceps, mano: { tipo: b.mano ?? "relajada", pulgar: (b.pulgar ?? -1) * s, giro: s * (b.m ?? 0), tam: b.tam, dentro: o.agarra(i) }, manga: () => manga(g, Mg[i], look, en, todo ?? Mg[i]) }); };
  for (const i of [0, 1]) { piernaFrente(g, H[i], K[i], T[i], i ? 1 : -1, look); pieFrente(g, T[i], i ? 1 : -1, look, { ang: pi[i].pie ?? 0, cae: pi[i].cae ?? 0, tam: pi[i].tam ?? 1 }); }
  pantalonetaFrente(g, H, K, look);
  const env = o.envuelto ?? 0, hasta = env > 0 && env < 1 ? mez(-500, 340, env) : null, corta = (fn) => { g.save(); if (hasta != null) { g.beginPath(); g.rect(d[0] - 900, d[1] - 900, 1800, 900 + hasta); g.clip(); } fn(); g.restore(); };
  ilumina(g, H, K, T, o.luces);
  if (env > 0) corta(() => { for (const i of [0, 1]) { const s = i ? 1 : -1, F = marco(H[i], K[i], s), f = Math.min(1, F.l / PIERNA.femur), c = Math.sqrt(Math.max(0, 1 - f * f)), q = (x, y, r) => F(x * (1 + 0.1 * c), y > 0 ? y * f : y, r), fin = [[56, 338], [2, 346], [-54, 340]].map(([x, y]) => q(x, y + 26 * c)); plastico(g, camino([q(-84, 8, 0.5), q(54, 0, 0.5), q(66, 60), q(75, 130), q(80, 214), q(72, 262), q(58, 306), ...fin, q(-57, 306), q(-70, 262), q(-80, 210), q(-85, 110)]), q, (y) => mez(84, 54, k.tramo(y, 180, 320)), 4, 336, 31 + i, { paso: 48, sudor: 0.6 }); } });
  const cab = suma(rota([0, CABEZA.centro - 2 * o.aire - ((po.hombros?.[0] ?? 0) + (po.hombros?.[1] ?? 0)) * 0.1], tr), d), an = (po.cabeza ?? 0) + tr * 0.4;
  for (const i of [0, 1]) if (br[i].atras) pon(i);
  cuelloAtras(g, look, en);
  g.save(); g.translate(...cab); g.rotate((an * 0.4 + tr * 0.6) * RAD); cuello(g, look, f.gira[0] * 20, f.abre * 8 + f.gira[1] * 6); g.restore();
  todo = torsoFrente(g, look, o.aire, en, Mg.filter((_, i) => !br[i].atras));
  if (env > 0) corta(() => { const j = 5 * o.aire; plastico(g, camino(espejo([[0, -444], [32, -452], [62, -478, 0.5], [104, -473], [146, -461], [184, -444], [204, -410], [196, -372], [183, -345], [171 + j, -312], [155 + j, -250], [143, -192], [144, -120], [149, -50], [152, 20], [142, 62], [96, 74], [0, 78]]).map(([x, y, r]) => en(x, y, r))), en, (y) => (y < -330 ? 196 : mez(170, 146, k.tramo(y, -320, -190))), -440, 58, 77, { paso: 50 }); });
  for (const i of [0, 1]) if (!br[i].atras && !br[i].encima) pon(i);
  const cuelloP = suma(rota([0, -520], tr), d); g.save(); g.translate(...cuelloP); g.rotate(an * RAD); g.translate(0, CABEZA.centro + 520); const pc = testa(g, f, look); g.restore();
  for (const i of [0, 1]) if (br[i].encima) pon(i);
  const enCab = ([x, y]) => suma(rota([x, y + CABEZA.centro + 520], an), cuelloP), P2 = (x, y) => en(x, y).slice(0, 2);
  return { cabeza: enCab([0, 0]), boca: enCab(pc.boca), nariz: enCab(pc.nariz), ojos: pc.ojos.map(enCab), frente: enCab(pc.frente), cuello: P2(0, -480), pecho: P2(0, -375), panza: P2(0, -170), cadera: d, caderas: H, hombro: Sh, codo: E, muneca: W, mano: M, rodilla: K, tobillo: T, pie: T.map(([x, y], i) => [x + (i ? 1 : -1) * 8, y + 55]), muslo: H.map((h, i) => musculo(h, K[i], 0.5, 130)), pantorrilla: K.map((q, i) => musculo(q, T[i], 0.32, 100)) };
}

// ---------------------------------------------------------------- el personaje de lado (mira a la derecha)
// El tronco se inclina (tr) y se curva (cu), en grados, como una vara: T(x, y) lleva un punto del tronco recto a su sitio.
const vara = (tr, cu, d) => { const L = 450, a0 = tr * RAD, c = (Math.abs(cu) < 0.3 ? 0.3 : cu) * RAD, q = L / c; return (x, y, r) => { const h = -y, hh = Math.max(0, Math.min(L, h)), a = a0 + (c * hh) / L; return [d[0] + q * (Math.cos(a0) - Math.cos(a)) + Math.sin(a) * (h - hh) + Math.cos(a) * x, d[1] - q * (Math.sin(a) - Math.sin(a0)) - Math.cos(a) * (h - hh) + Math.sin(a) * x, r || 0]; }; };
function piernaLado(g, H, K, T, look) {
  const piel = look.piel, [L, , Sm] = piel, forma = miembro(H, K, T, [[0.4, 66, 64], [0.6, 60, 56], [0.78, 51, 47], [0.92, 47, 42], [1, 46, 41]], [[0, 46, 41], [0.08, 42, 42], [0.19, 37, 50], [0.32, 35, 56], [0.47, 32, 50], [0.63, 27.5, 37], [0.79, 24.5, 27.5], [0.94, 24, 25], [1.03, 25, 26]], 1, 1.05), { M, N, th } = forma; if (SIL) { g.fill(forma); return forma; }
  pinta(g, forma, piel, { plano: true, luz: 0.24, hondo: 32, sombra: 0.68, claro: 0.28, filo: 1.9, contra: 0.65 });
  g.save(); g.clip(forma); const an = Math.atan2(T[1] - K[1], T[0] - K[0]), am = Math.atan2(K[1] - H[1], K[0] - H[0]), [lx, ly] = haciaAqui(g)(-10, -11), en = (F, x, y) => F(x, y).slice(0, 2), to = (F, x, y, rx, ry, c, al, a) => toque(g, ...suma(en(F, x, y), c === L ? [lx * 0.6, ly * 0.6] : [0, 0]), rx, ry, c, al, a);
  to(M, 4, M.l * 0.72, 86, 30, L, 0.5, am); to(N, -20, N.l * 0.31, 66, 24, L, 0.5, an); to(N, 8, N.l * 0.5, 120, 9, L, 0.4, an); to(M, 20, M.l + 2, 24, 26, L, 0.5, an);
  const ple = k.tramo(th, 0.3, 1.3); for (const [w, al] of [[12, 0.15], [6, 0.24]]) {
    pincelada(g, [en(M, 33, M.l - 27), en(M, 15, M.l - 8), en(N, 15, 20), en(N, 33, 34)], w, A(Sm, al)); pincelada(g, [en(N, -34, N.l * 0.14), en(N, -10, N.l * 0.3), en(N, -14, N.l * 0.56)], w, A(Sm, al * 0.9)); pincelada(g, [en(M, -40, M.l * 0.6), en(M, -24, M.l * 0.8), en(M, -26, M.l * 0.98)], w, A(Sm, al * 0.7));
    pincelada(g, [en(M, -44, M.l * 0.96), en(M, -14, M.l), en(N, 4, 10)], w * ple, A(Sm, al * 1.5));
  }
  to(M, 0, 250, 84, 20, Sm, 0.55, am + Math.PI / 2); g.restore(); mediaLarga(g, { forma, N }, look.media, 0.17, 38, 49); return forma;
}
// Media y tenis de lado. Origen, el tobillo; ang: punta hacia abajo (+) o hacia arriba (−); dobla: los dedos se doblan al empujar.
function pieLado(g, T, K, look, { ang = 0, dobla = 0 } = {}) {
  const B = look.blanco ?? PAL.blanco, F = look.franja, n = look.detalle ?? look.camiseta, Q = marco(T, K, -1), gris = tono(B[1], "#8FA0A2", 0.55);
  const media = camino([Q(-25, 53, 0.5), Q(0, 50), Q(27, 53, 0.5), Q(28, 26), Q(30, 0), Q(20, -20), Q(-20, -20), Q(-29, 0), Q(-27, 26)]); pinta(g, media, look.media ?? B, { hondo: 13, sombra: 0.7, luz: 0.5, contra: 0.5, filo: 1.3 });
  if (!SIL) { g.save(); g.clip(media); g.fillStyle = F[1]; g.fill(camino([Q(-34, 43), Q(0, 38), Q(34, 43), Q(34, 35), Q(0, 30), Q(-34, 35)])); g.strokeStyle = A(B[2], 0.5); g.lineWidth = 1; for (let i = -5; i <= 5; i++) { g.beginPath(); g.moveTo(...Q(i * 5.2, 51).slice(0, 2)); g.lineTo(...Q(i * 5.4, -4).slice(0, 2)); g.stroke(); } toque(g, ...Q(0, 0).slice(0, 2), 34, 14, B[2], 0.7); g.restore(); }
  g.save(); g.translate(...T); g.rotate(ang * RAD); const c0 = Math.cos(dobla * RAD), s0 = Math.sin(dobla * RAD), Z = ([x, y, r]) => { const u = k.suave(k.tramo(x, 52, 92)); if (!dobla || !u) return [x, y, r]; const dx = x - 70, dy = y - 50, a = dobla * RAD * u, c = Math.cos(a), s = Math.sin(a); return [70 + dx * c + dy * s, 50 - dx * s + dy * c, r]; }, ca = (p, q) => camino(p.map(Z), q);
  const suela = ca([[-53, 32, 0.3], [-20, 36], [20, 39], [60, 37], [100, 31], [121, 24, 0.3], [128, 34], [121, 46], [100, 52], [60, 55], [10, 55], [-42, 55], [-55, 49]]), pala = ca([[-30, -24, 0.4], [-42, -6], [-46, 14], [-50, 32], [-46, 43], [20, 46], [70, 44], [108, 38], [118, 27], [110, 13], [90, 4], [66, -4], [46, -15], [31, -31, 0.4], [17, -22], [-4, -13], [-19, -16]]);
  pinta(g, suela, [B[0], tono(B[1], B[2], 0.12), tono(B[2], "#5E7073", 0.4)], { hondo: 9, contra: 0.6, filo: 1.3 });
  if (!SIL) { g.save(); g.clip(suela); g.strokeStyle = n[1]; g.lineWidth = 5; g.stroke(ca([[-60, 54], [10, 54], [60, 54], [100, 51], [124, 43], [134, 30]], false)); g.restore(); }
  pinta(g, pala, B, { hondo: 17, sombra: 0.7, luz: 0.5, contra: 0.65, filo: 1.5 });
  if (!SIL) {
    g.save(); g.clip(pala); pincelada(g, [[98, 46], [88, 28], [92, 8], [100, 0]].map(Z), 3, A(gris, 0.8)); pincelada(g, [[-52, 20], [-30, 24], [-14, 40], [-10, 50]].map(Z), 3, A(gris, 0.8)); toque(g, 104, 26, 16, 12, B[0], 0.9); toque(g, -34, 2, 9, 20, B[2], 0.35);
    g.strokeStyle = n[1]; g.lineWidth = 9; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); for (const [i, p] of [[16, -4], [36, 16], [14, 37]].map(Z).entries()) i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); g.stroke();   // el «>» de la marca
    g.fillStyle = tono(B[1], gris, 0.5); g.fill(ca([[24, -34], [34, -32], [50, -15], [70, -4], [78, 2], [64, 4], [44, -6], [30, -20]])); g.restore();
    for (let i = 0; i < 4; i++) { const x = 37 + i * 10, y = -16 + i * 5; pincelada(g, [[x - 9, y + 8], [x, y + 1], [x + 8, y - 5]].map(Z), (u) => 5 * lomo(0.15, 0.85)(u), A("#6E8083", 0.5)); pincelada(g, [[x - 9, y + 6.6], [x, y - 0.4], [x + 8, y - 6.4]].map(Z), (u) => 4.2 * lomo(0.15, 0.85)(u), B[0]); }
    g.fillStyle = "#2A3A35"; g.fill(camino([[-29, -22], [-16, -13], [-2, -10], [18, -19], [31, -30], [17, -25], [-3, -16], [-16, -19]]));
    pincelada(g, [[-31, -21], [-43, -4], [-46, 8]], 6, n[1]);
  }
  g.restore();
}
function pantalonetaLado(g, H, K, d, tp, look, cerca) {
  const T = TINTA(look), [L, , S] = T, q = marco(H, K, 1), pv = (x, y, r) => [...suma(rota([x, y], tp), d), r || 0];
  const pierna = camino([q(40, -44), q(62, 0), q(72, 50), q(77, 120), q(80, 226, 0.7), q(44, 239), q(0, 243), q(-42, 240), q(-79, 229, 0.7), q(-80, 150), q(-79, 70), q(-66, 0), q(-40, -44)]), pelvis = camino([[-58, -70], [56, -70], [66, -20], [66, 30], [36, 76], [-30, 82], [-76, 44], [-83, 4], [-74, -36]].map(([x, y]) => pv(x, y))), p = une(pelvis, pierna); if (SIL) { g.fill(p); return; }
  pinta(g, p, T, { hondo: 34, sombra: 0.6, claro: 0.35, luz: 0.42, oscuro: 0.35, filo: 2.2, contra: cerca ? 0.75 : 0.4 });
  g.save(); g.clip(p); const an = Math.atan2(K[1] - H[1], K[0] - H[0]), th = (an * 180) / Math.PI - 90, pl = (w, al, ...pts) => pliegue(g, pts, w, T, al), e2 = (x, y) => q(x, y).slice(0, 2);
  toque(g, ...e2(-22, 120), 120, 30, L, 0.3, an); toque(g, ...pv(-44, 2).slice(0, 2), 30, 40, L, 0.3); toque(g, ...e2(62, 150), 110, 22, S, 0.6, an); toque(g, ...e2(0, 244), 84, 16, S, 0.4, an + Math.PI / 2);
  if (cerca) { const fr = look.franja; g.fillStyle = tono(fr[1], fr[2], 0.1); g.fill(camino([pv(-11, -74, 1), pv(-10, -20), q(-10, 40), q(-9, 262, 1), q(12, 262, 1), q(11, 40), pv(11, -20), pv(10, -74, 1)])); for (const x of [-10, 11]) pincelada(g, [pv(x, -60).slice(0, 2), e2(x, 30), e2(x, 240)], 2.4, A(S, 0.5)); }
  pl(13, 0.55, e2(-82, 84), e2(-46, 104), e2(-14, 96)); pl(11, 0.45, e2(-80, 124), e2(-44, 148), e2(-16, 146)); pl(13, 0.5, e2(70, 48), e2(40, 70), e2(14, 62)); pl(11, 0.42, e2(76, 92), e2(44, 110), e2(16, 104)); pl(9, 0.36, e2(-44, 240), e2(-36, 196), e2(-42, 160)); pl(9, 0.36, e2(46, 238), e2(38, 196), e2(44, 156));
  if (th < -24) for (const i of [0, 1, 2]) pl(12, 0.5, pv(62 - i * 6, 6 - i * 20).slice(0, 2), suma(pv(30, 14 - i * 16).slice(0, 2), [0, 6]), pv(0 - i * 4, 8 - i * 10).slice(0, 2)); // el muslo arriba arruga la ingle
  g.strokeStyle = A(L, 0.35); g.lineWidth = 1.4; g.stroke(camino([q(82, 216), q(44, 229), q(0, 233), q(-42, 230), q(-81, 219)], false)); g.restore(); contraluz(g, p, cerca ? 0.6 : 0.3, 2);
}
const mangaLado = (S, E) => { const M = marco(S, E, 1), q = (x, y, r) => M(x, y, r); return Object.assign(camino([q(-45, 10), q(-40, -16), q(-20, -35), q(4, -39), q(27, -31), q(43, -8), q(49, 30), q(54, 70), q(56, 106, 0.6), q(22, 117), q(-22, 117), q(-54, 106, 0.6), q(-51, 66), q(-47, 36)]), { q, fy: 1, S, E, v: 1 }); };
function torsoLado(g, look, aire, T, m, vuelo = 0) {
  const C = look.camiseta, [L, , S] = C, i = 6 * aire, p = camino([[28, -470, 0.5], [50, -454], [67, -422], [76 + i, -376], [75 + i, -334], [66 + i * 0.5, -286], [59, -230], [58, -160], [63, -80], [72, -12], [77 + vuelo * 0.4, 12, 0.6], [40, 23], [-20, 27], [-73 + vuelo, 20, 0.6], [-79 + vuelo * 0.5, -14], [-75, -60], [-64, -118], [-57, -180], [-59, -245], [-65, -315], [-71, -372], [-66, -424], [-50, -466], [-33, -496, 0.5], [-8, -482], [14, -471]].map(([x, y, r]) => T(x, y, r))), todo = une(p, m); if (SIL) { g.fill(p); return todo; }
  const to = (x, y, rx, ry, c, al, a) => toque(g, ...T(x, y).slice(0, 2), rx, ry, c, al, a), pl = (w, al, ...pts) => pliegue(g, pts.map(([x, y]) => T(x, y)), w, C, al);
  g.fillStyle = telaBase(g, T, C); g.fill(p); g.save(); g.clip(p);
  to(46 + i, -392, 34, 46, L, 0.45); to(54, -312, 40, 22, S, 0.34); to(20, -170, 36, 120, L, 0.28); to(-52, -380, 26, 66, L, 0.35); to(-60, -190, 30, 90, S, 0.3); to(66, -200, 20, 150, S, 0.3); to(-60, 0, 34, 34, L, 0.3); to(0, 30, 100, 16, S, 0.35);
  pl(14, 0.46, [-38, -338], [-10, -312], [34, -306]); pl(13, 0.42, [-42, -318], [-22, -282], [14, -262]); pl(12, 0.36, [-30, -306], [-26, -262], [-4, -226]);
  pl(15, 0.5, [60, -208], [26, -190], [-14, -200]); pl(14, 0.46, [60, -164], [22, -142], [-18, -152]); pl(15, 0.52, [-54, -214], [-22, -190], [18, -200]); pl(15, 0.5, [-58, -168], [-24, -142], [14, -150]); pl(12, 0.4, [-62, -124], [-32, -102], [2, -108]); pl(11, 0.34, [62, -112], [34, -94], [8, -100]);
  pl(12, 0.32, [-40, 24], [-30, -20], [-40, -64]); pl(11, 0.28, [26, 22], [34, -18], [26, -58]);
  const an = Math.atan2(m.E[1] - m.S[1], m.E[0] - m.S[0]); toque(g, ...suma(m.q(6, 46).slice(0, 2), [14, 16]), 96, 54, S, 0.5, an);   // la sombra del brazo
  g.strokeStyle = A(S, 0.4); g.lineWidth = 1.5; g.stroke(camino([[86, 0], [40, 11], [-20, 15], [-88, 8]].map(([x, y]) => T(x, y)), false)); g.restore(); bordeTela(g, p, todo, C);
  const c = camino([[-38, -499, 0.6], [-10, -481], [14, -470], [33, -471, 0.6], [36, -461, 0.6], [12, -459], [-14, -470], [-42, -489, 0.6]].map(([x, y, r]) => T(x, y, r))); pinta(g, c, [L, tono(C[1], S, 0.12), S], { hondo: 6, contra: 0, claro: 0.5 });
  return todo;
}
function cuelloLado(g, look, T, cab) {
  const [L, , S] = look.piel, cu = camino([cab(-66, 24, 1), cab(44, 60, 1), cab(38, 104), T(33, -498), T(42, -452, 1), T(-56, -452, 1), T(-48, -490), cab(-60, 88)]); pinta(g, cu, look.piel, { hondo: 20, contra: 0.7, claro: 0.25 }); if (SIL) return;
  g.save(); g.clip(cu); toque(g, ...cab(26, 104).slice(0, 2), 74, 46, S, 0.95); toque(g, ...cab(30, 96).slice(0, 2), 60, 28, tono(S, "#2A0E08", 0.5), 0.75); for (const [w, al] of [[12, 0.16], [5, 0.26]]) pincelada(g, [cab(-30, 86).slice(0, 2), T(-4, -512).slice(0, 2), T(20, -474).slice(0, 2)], w, A(S, al)); toque(g, ...T(-26, -496).slice(0, 2), 12, 26, L, 0.3, 0.2); g.restore();
}
function deLado(g, po, f, look, o) {
  const d = [po.x ?? 0, po.y ?? 0], tr = po.torso ?? 0, cu = po.curva ?? 0, tp = po.cadera ?? 0, T = vara(tr, cu, d), P2 = (x, y) => T(x, y).slice(0, 2), lk = [look, lejos(look)].map((l, i) => (look.medias?.[i] ? { ...l, media: look.medias[i] } : l)), br = po.brazos, pi = po.piernas, M = [];
  const H = [suma(rota([-3, 0], tp), d), suma(rota([9, -3], tp), d)], Sh = [P2(-4, -425 - (po.hombros?.[0] ?? 0) - 2 * o.aire), P2(14, -428 - (po.hombros?.[1] ?? 0) - 2 * o.aire)];
  const E = br.map((b, i) => pol(Sh[i], b.h, BRAZO.humero * (b.lh ?? 1))), W = br.map((b, i) => pol(E[i], b.c, BRAZO.antebrazo * (b.lc ?? 1))), K = pi.map((b, i) => pol(H[i], b.h, PIERNA.femur * (b.lh ?? 1))), Tb = pi.map((b, i) => pol(K[i], b.r, PIERNA.tibia * (b.lc ?? 1)));
  const Mg = br.map((_, i) => mangaLado(Sh[i], E[i])); let todo;
  const pon = (i) => { const b = br[i], lo = lk[i]; M[i] = brazo(g, Sh[i], E[i], W[i], 1, lo, { biceps: b.biceps, mano: { tipo: b.mano ?? (i ? "puno" : "dorso"), pulgar: b.pulgar ?? 1, giro: b.m ?? 0, tam: b.tam, dentro: o.agarra(i) }, manga: () => manga(g, Mg[i], lo, T, i ? Mg[i] : todo, !i) }); };
  if (!br[1].delante) pon(1);
  for (const i of [1, 0]) { piernaLado(g, H[i], K[i], Tb[i], lk[i]); pieLado(g, Tb[i], K[i], lk[i], { ang: pi[i].pie ?? 0, dobla: pi[i].dobla ?? 0 }); pantalonetaLado(g, H[i], K[i], d, tp, lk[i], !i); }
  const an = tr + cu + (po.cabeza ?? 0), cuelloP = P2(4, -505), cab = (x, y, r) => [...suma(rota([x + 18, y + CABEZA.centro + 519], an), cuelloP), r || 0];
  { const p = camino([[-36, -497], [-14, -506], [14, -494], [32, -472], [8, -462]].map(([x, y]) => T(x, y))); if (!SIL) g.fillStyle = tono(look.camiseta[2], "#101A08", 0.45); g.fill(p); }
  ilumina(g, H, K, Tb, o.luces); cuelloLado(g, look, T, cab); todo = torsoLado(g, look, o.aire, T, Mg[0], po.vuelo ?? 0); if (br[1].delante) pon(1);
  const C0 = cab(0, 0); g.save(); g.translate(C0[0], C0[1]); g.rotate(an * RAD); const pc = testa(g, f, look); g.restore(); pon(0);
  const eC = ([x, y]) => cab(x, y).slice(0, 2);
  return { cabeza: eC([0, 0]), boca: eC(pc.boca), nariz: eC(pc.nariz), ojos: pc.ojos.map(eC), frente: eC(pc.frente), cuello: P2(0, -490), pecho: P2(20, -375), panza: P2(10, -170), trasero: suma(rota([-74, 14], tp), d), cadera: d, caderas: H, hombro: Sh, codo: E, muneca: W, mano: M, rodilla: K, tobillo: Tb, pie: Tb.map((t, i) => suma(t, rota([40, 52], pi[i].pie ?? 0))), muslo: H.map((h, i) => musculo(h, K[i], 0.5, 126)), pantorrilla: K.map((q, i) => musculo(q, Tb[i], 0.32, 92)) };
}

// ---------------------------------------------------------------- poses
// De frente, los ángulos se miden desde «colgando», hacia fuera del cuerpo: h hombro o cadera, c antebrazo, r pantorrilla.
// De lado, igual pero hacia delante (+) o hacia atrás (−). lh, lc: cuánto se ve del hueso cuando apunta hacia ti (1 entero, 0 de punta).
const br = (h, c, o) => ({ h, c, ...o }), pi = (h, r, o) => ({ h, r, ...o }), vuelta = (u) => ((u % 1) + 1) % 1, LARGO = PIERNA.femur + PIERNA.tibia, SUELO = 745;
// Una curva cerrada que pasa por unas claves [u, a, b, …], con u de 0 a 1 en orden: para los ciclos.
function ciclo(C, u) { const n = C.length, v = vuelta(u); let i = C.findIndex((q) => q[0] > v); if (i < 0) i = n; const en = (j) => { const q = C[((j % n) + n) % n]; return [q[0] + Math.floor(j / n), ...q.slice(1)]; }, [a, b, c, d] = [i - 2, i - 1, i, i + 1].map(en), h = c[0] - b[0], s = (v - b[0]) / h, s2 = s * s, s3 = s2 * s; return b.slice(1).map((_, j) => { const q = j + 1, m0 = ((c[q] - a[q]) / (c[0] - a[0])) * h, m1 = ((d[q] - b[q]) / (d[0] - b[0])) * h; return (2 * s3 - 3 * s2 + 1) * b[q] + (s3 - 2 * s2 + s) * m0 + (3 * s2 - 2 * s3) * c[q] + (s3 - s2) * m1; }); }
// Lleva la muñeca del brazo i (0 el de cerca, 1 el de lejos) a un punto de la figura de lado (desde la cadera); el codo queda detrás.
export const alcanza = (p, i, [x, y], o) => { const S = vara(p.torso ?? 0, p.curva ?? 0, [p.x ?? 0, p.y ?? 0])(i ? 14 : -4, (i ? -428 : -425) - (p.hombros?.[i] ?? 0)); return { ...ik(S, [x, y], BRAZO.humero, BRAZO.antebrazo, -1), ...o }; };
// Lo mismo de frente: la muñeca del brazo i (0 el de la izquierda de la pantalla) a un punto [x, y] de la figura (desde la cadera, a e = 1).
// codo: 1 lo saca hacia fuera, -1 lo mete. Lo demás (mano, m, biceps, lh…), como en cualquier brazo de POSES.
export const alcanzaFrente = (p, i, [x, y], { codo = 1, ...o } = {}) => { const s = i ? 1 : -1, a = p.hombros?.[i] ?? 0, S = suma(rota([s * (ESQ.hombro[0] - (4 * a) / 30), ESQ.hombro[1] - a], p.torso ?? 0), [p.x ?? 0, p.y ?? 0]); return { ...ik([s * S[0], S[1]], [s * x, y], BRAZO.humero, BRAZO.antebrazo, codo), ...o }; };
// Pone el tobillo de la pierna i en (x, alto sobre el suelo), con la rodilla hacia delante.
export const pisa = (p, i, x, alto, o) => { const H = suma(rota([i ? 9 : -3, i ? -3 : 0], p.cadera ?? 0), [p.x ?? 0, p.y ?? 0]), q = ik(H, [x, SUELO - alto], PIERNA.femur, PIERNA.tibia, 1); return { h: q.h, r: q.c, ...o }; };
// De frente: el tobillo de la pierna i a un punto [x, y] de la figura (desde la cadera, a e = 1). Lo que sobra de pierna se dobla: la
// rodilla viene hacia la cámara y se abre hacia fuera (fuera: 0 recta, 1 como un cangrejo; negativo, hacia dentro).
export const pisaFrente = (p, i, [x, y], { fuera = 0.35, ...o } = {}) => { const s = i ? 1 : -1, H = suma(rota([s * ESQ.cadera[0], 0], p.cadera ?? 0), [p.x ?? 0, p.y ?? 0]), dx = s * (x - H[0]), dy = y - H[1], u = PIERNA.femur / LARGO, q = Math.sqrt(Math.max(0, LARGO * LARGO - dx * dx - dy * dy)) * 0.55 * fuera, d = Math.hypot(dx, dy) || 1, kx = dx * u + (q * dy) / d, ky = dy * u - (q * dx) / d; return { h: Math.atan2(kx, ky) / RAD, lh: Math.hypot(kx, ky) / PIERNA.femur, r: Math.atan2(dx - kx, dy - ky) / RAD, lc: Math.hypot(dx - kx, dy - ky) / PIERNA.tibia, ...o }; };
// Una zancada de un pie, u de 0 (pisa) a 1: [x del tobillo, alto, giro del pie, doblez de los dedos]. Mientras pisa, el pie va quieto en el suelo.
export const ZANCADA = 1500; // lo que avanza el suelo en una vuelta de «corre», en píxeles a e = 1 (multiplícalo por tu e)
const APOYO = 0.32;
function pisada(u) {
  const planta = (v) => { const X = 250 - ZANCADA * v, a = v < 0.06 ? -9 * (1 - v / 0.06) : 52 * Math.pow(k.tramo(v, 0.16, APOYO), 1.5), c = Math.cos(a * RAD), s = Math.sin(a * RAD); return a < 0 ? [X - 125 + 45 * c + 55 * s, 55 * c - 45 * s, a] : [X - 80 * c + 55 * s, 80 * s + 55 * c, a]; }, v = vuelta(u);
  if (v <= APOYO) return [...planta(v), 0.55 * Math.max(0, planta(v)[2])];
  return [...ciclo([[0, ...planta(0)], [0.24, ...planta(0.24)], [APOYO, ...planta(APOYO)], [0.42, -300, 215, 80], [0.54, -225, 330, 92], [0.66, -40, 330, 72], [0.78, 150, 250, 28], [0.9, 215, 130, -8]], v), 28 * (1 - k.tramo(v, APOYO, 0.4))];
}
export const POSES = {
  frente: {
    dePie: () => ({ cabeza: -1.5, gira: [0.12, 0], brazos: [br(9, -1), br(11, 2)], piernas: [pi(1, -1.5, { pie: 3 }), pi(4.5, -1, { pie: -8 })] }),
    // trota en el sitio: u de 0 a 1 son dos pasos. alto: cuánto sube las rodillas (1 normal)
    trota: (u, { alto = 1 } = {}) => {
      const s = Math.sin(vuelta(u) * 6.2832), y = 15 * Math.cos((vuelta(u) - 0.25) * 12.5664), sube = [Math.pow(Math.max(0, s), 0.85), Math.pow(Math.max(0, -s), 0.85)];
      return { y, torso: 1.6 * s, cadera: -3 * s, hombros: [5 * s, -5 * s], cabeza: -2.2 * s, gira: [0.16 * s, 0.05], vuelo: s,
        piernas: sube.map((L, i) => { const a = 64 * alto * L, V = Math.min(1, (LARGO - y) / LARGO); return pi(2.5 + 8 * L, mez(-1, 3, L), { lh: Math.cos(a * RAD) * mez(V, 1, L), lc: mez(V, 0.86, L), pie: (i ? -1 : 1) * mez(5, 10, L), cae: k.tramo(L, 0.05, 0.6), tam: 1 + 0.06 * L }); }),
        brazos: [-s, s].map((q) => { const v = 0.5 + 0.5 * q; return br(mez(20, 15, v), mez(188, 200, v), { lh: mez(0.97, 0.86, v), lc: mez(0.5, 0.86, v), mano: "dorso", pulgar: 1, tam: mez(1.1, 1.03, v) }); }) };
    },
  },
  lado: {
    dePie: () => ({ gira: [1.2, 0], curva: 2, brazos: [br(-5, 8, { mano: "relajada" }), br(8, 20, { mano: "relajada" })], piernas: [pi(-3, -6), pi(8, -2)] }),
    // corre: u de 0 a 1 son dos zancadas. plato: el brazo de lejos lleva un plato. come: la mano de cerca va del plato (0) a la boca (1)
    corre: (u, { plato = 0, come } = {}) => {
      const s = Math.cos(vuelta(u) * 6.2832), bote = Math.cos((vuelta(u) - 0.13) * 12.5664), p = { y: 22 + 24 * bote, torso: 7, curva: 5 + 1.5 * bote, cadera: 4, cabeza: -8 - 1.5 * bote, gira: [1.2, 0.05], vuelo: -7 + 7 * bote };
      p.piernas = [u, u + 0.5].map((v, i) => { const [x, alto, pie, dobla] = pisada(v); return pisa(p, i, x + (i ? 6 : 0), alto, { pie, dobla }); });
      const codo = (q) => br(-16 - 40 * q, -16 - 40 * q + 92 - 14 * q); p.brazos = [codo(s), codo(-s)];
      if (plato) p.brazos[1] = alcanza(p, 1, [236, -246 + 0.72 * p.y - 5 * bote], { mano: "bandeja", m: 0 });
      if (plato) p.brazos[1].m = 88 - p.brazos[1].c;
      if (come != null) { const q = k.suave(come), B = vara(p.torso, p.curva, [0, p.y])(0, -520), W = [mez(262, B[0] + 150, q), mez(-330 + 0.72 * p.y, B[1] + 62, q) - 30 * Math.sin(Math.PI * q)]; p.brazos[0] = alcanza(p, 0, W, { mano: "dorso" }); p.brazos[0].m = mez(10, -14, q); }
      return p;
    },
    // se tapa el trasero con las dos manos, encogido. tiembla: −1…1, para que vibre
    tapaAtras: (tiembla = 0) => {
      const p = { torso: -3, curva: 17, cadera: -11, cabeza: -6 + tiembla, gira: [1.15, -0.05], hombros: [12, 12], x: -6 + 2 * tiembla }, hd = [24, 31];
      p.y = LARGO - (PIERNA.femur * Math.cos(24 * RAD) + PIERNA.tibia * Math.cos(22 * RAD)); p.piernas = [pisa(p, 0, -14, 55), pisa(p, 1, 34, 55)];
      p.brazos = [alcanza(p, 0, [-93 + 2 * tiembla, p.y - 34], { mano: "apoyada", m: 16 }), alcanza(p, 1, [-124 - 2 * tiembla, p.y - 4], { mano: "apoyada", m: 22 })]; return p;
    },
    // de pie, sopla: u de 0 a 1 es una bocanada (coge aire hasta 0.4, sopla hasta 1)
    sopla: (u) => { const v = vuelta(u), a = v < 0.4 ? k.suave(v / 0.4) : 1 - k.suave((v - 0.4) / 0.6), e = Math.sin(Math.PI * k.tramo(v, 0.42, 1)); return { gira: [1.2, 0], torso: -5 * a + 7 * e, curva: -6 * a + 14 * e, cabeza: -5 * a + 2 * e, hombros: [14 * a, 14 * a], aire: 1.6 * a, brazos: [br(-5 - 9 * a, 10 + 14 * e, { mano: "relajada" }), br(8 - 6 * a, 22 + 10 * e, { mano: "relajada" })], piernas: [pi(-3, -6), pi(8, -2)] }; },
  },
};
export const mezPose = (a, b, u) => mezTodo(a, b, u);

// ---------------------------------------------------------------- lo que se usa
const parpadea = (t) => { const n = Math.floor(t / 3.1), t0 = n * 3.1 + 1.1 + 1.3 * k.azar(n * 7 + 5)(), u = Math.abs(t - t0) / 0.09; return u > 1 ? 0 : 1 - u * u; };
export function persona(g, { x = 540, y = 1000, e = 1, mira = 1, vista = "frente", pose, cara: f = CARAS.neutral, look = LOOKS.codigo, t = 0, vida = 1, aire, gira, gota: gt, envuelto = 0, luces, agarra = {}, detras, delante } = {}) {
  const po = pose ?? POSES[vista].dePie(t), E = e * (look.talla ?? 1), yc = y - SUELO * (E - e), T0 = g.getTransform(), b = vida && !SIL ? 1 - parpadea(t) : 1, resp = aire ?? po.aire ?? vida * (0.5 - 0.5 * Math.cos((t * 6.2832) / 3.4)), gg = gira ?? [f.gira[0] + (po.gira?.[0] ?? 0), f.gira[1] + (po.gira?.[1] ?? 0)];
  const fc = { ...f, t, gota: SIL ? undefined : gt, ojos: f.ojos.map((v) => v * b), gira: [Math.max(-1.35, Math.min(1.35, gg[0])), gg[1]] }, en = ([px, py]) => ({ x: x + mira * E * px, y: yc + E * py }), D0 = T0.a * T0.d - T0.b * T0.c || 1;
  const o = { aire: resp, envuelto, luces, agarra: (i) => { const fn = i ? agarra.der ?? agarra.lejos : agarra.izq ?? agarra.cerca; if (!fn || SIL) return; return (h) => { const q = h.getTransform(), [ax, ay] = laMano(po.brazos[i].mano ?? "puno").agarre ?? [0, 50], X = q.a * ax + q.c * ay + q.e - T0.e, Y = q.b * ax + q.d * ay + q.f - T0.f, m = { x: (T0.d * X - T0.c * Y) / D0, y: (T0.a * Y - T0.b * X) / D0, ang: Math.atan2(q.b, q.a) - Math.atan2(T0.b, T0.a), e: E }; h.save(); h.setTransform(T0); fn(h, m); h.restore(); }; } };
  if (!SIL) detras?.(g, { x, y: yc, e: E });
  g.save(); g.translate(x, yc); g.scale(mira * E, E); const r = (vista === "lado" ? deLado : deFrente)(g, po, fc, look, o); g.restore();
  const p = Object.fromEntries(Object.entries(r).map(([q, v]) => [q, !Array.isArray(v) ? v : Array.isArray(v[0]) ? v.map(en) : typeof v[0] === "number" ? en(v) : v.map((m) => ({ ...en([m.x, m.y]), ang: mira * m.ang, ...(m.largo ? { largo: m.largo * E, ancho: m.ancho * E } : {}) }))]));
  Object.assign(p, { e: E, mira }); if (!SIL) delante?.(g, p); return p;
}
// La misma figura, entera y de un solo color: el fillStyle que haya puesto. Para máscaras (vidrio, sombras, recortes).
export function silueta(g, opciones = {}) { const antes = SIL; SIL = true; try { return persona(g, opciones); } finally { SIL = antes; } }
// Un primer plano: x, y es el centro de la cabeza (a e = 1 mide 240 de alto); debajo van el cuello y los hombros.
export function cabeza(g, { x = 540, y = 800, e = 2.6, look = LOOKS.codigo, ...o } = {}) { const E = e * (look.talla ?? 1); return persona(g, { ...o, look, e, x, y: y - CABEZA.centro * E + SUELO * (E - e), pose: o.pose ?? { ...POSES.frente.dePie(), gira: [0, 0], cabeza: o.ladea ?? 0 } }); }

// El espacio con cohetes (pieza compartida; de «El viaje a Marte de SpaceX»): Starship y su cohete, las llamas de los
// motores, la Tierra vista de cerca (o entera) y Marte. Para videos de cohetes, naves, órbitas y planetas.
//   import { nave, cohete, llama, tierraGrande, marte } from "#piezas/espacio.js";
// - nave(g, x, y, alto, ang, o): Starship de pie con (x, y) en el centro de su base; ang 0 de pie, π/2 la punta a la
//   derecha (la panza de losetas negras queda del lado izquierdo; con ang = -π/2, abajo). o.tanque (0-1) enseña el
//   combustible azul por una ventana del casco; o.tanqueRojo (0-1) lo vuelve rojo (vacío); o.ventanas, o.vacias (sin
//   nadie); o.calor (0-1) la panza al rojo al entrar en una atmósfera; o.patas (0-1); o.t, el segundo (el líquido ondula).
//   Para que gire alrededor de su centro: base = centro - (sin(ang), -cos(ang)) · alto/2.
// - cohete(g, x, y, altoNave, ang): el cohete de abajo, del ancho de la nave; devuelve su alto (la nave va encima).
// - llama(g, x, y, largo, ancho, ang, t, vacio, al): la llama desde la base hacia atrás; vacio = 1 en el espacio (azul).
// - tierraGrande(g, cx, cy, R, gira, al): la Tierra sin píxeles, de cualquier radio (el horizonte con R de miles de px,
//   o entera); gira desplaza las nubes sin saltos.
// - marte(g, x, y, rad, gira, lx, ly): Marte con sus casquetes y el borde de su aire.
import * as k from "#kit";

const TAU = Math.PI * 2;

// ---------------------------------------------------------------- el acero
// Acero inoxidable pulido, de x0 a x1 (el lado izquierdo es el de las losetas negras, que se pinta luego encima).
function acero(g, x0, x1, luz = 1) {
  const mg = g.createLinearGradient(x0, 0, x1, 0);
  mg.addColorStop(0, "#565d66"); mg.addColorStop(0.18, "#9aa3ae"); mg.addColorStop(0.42, `rgb(${236 * luz | 0},${240 * luz | 0},${246 * luz | 0})`);
  mg.addColorStop(0.55, "#c9d0d8"); mg.addColorStop(0.78, "#8d96a1"); mg.addColorStop(0.92, "#d7dde4"); mg.addColorStop(1, "#4d535b");
  g.fillStyle = mg; g.fill();
}

// Las losetas negras del escudo térmico (hexágonos), sobre la mitad izquierda del camino actual.
const losetas = (() => {
  const l = k.lienzo(256, 256), c = l.getContext("2d");
  c.fillStyle = "#16181c"; c.fillRect(0, 0, 256, 256);
  c.strokeStyle = "rgba(70,76,86,0.9)"; c.lineWidth = 2;
  const r = 16, h = r * Math.sqrt(3);
  for (let fila = -1; fila < 12; fila++) for (let col = -1; col < 12; col++) {
    const cx = col * r * 1.5, cy = fila * h + (col % 2 ? h / 2 : 0);
    c.beginPath();
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; c[i ? "lineTo" : "moveTo"](cx + r * Math.cos(a), cy + r * Math.sin(a)); }
    c.closePath(); c.stroke();
  }
  return k.fijar(l);
})();

// ---------------------------------------------------------------- Starship
// La nave (50 m de alto, 9 m de ancho), de pie con la punta arriba. (x, y): el centro de la base, donde salen los
// motores; alto: en px; ang: giro en radianes (0, de pie; π/2, con la punta a la derecha).
// o.tanque: lo lleno que va el tanque (0 a 1), que se ve por una ventana azul en el casco (o.tanqueRojo: 0 a 1, el
// aviso de vacío); o.ventanas: la fila de ventanas de la tripulación (o.vacias: sin nadie dentro, oscuras);
// o.calor: el morro y la panza al rojo al entrar en Marte (0 a 1); o.patas: lo fuera que están las patas (0 a 1).
export function nave(g, x, y, alto, ang = 0, o = {}) {
  const H = alto, W = H * 0.18, w = W / 2, A = g.globalAlpha;
  g.save(); g.translate(x, y); g.rotate(ang);
  const yC = -H * 0.6; // donde empieza la punta
  // las aletas de atrás (grandes) y de delante (pequeñas), detrás del casco
  const aleta = (y0, y1, sale, arriba) => {
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(s * w * 0.9, y0); g.lineTo(s * (w + sale), y0 + (arriba ? -sale * 0.25 : sale * 0.15)); g.lineTo(s * (w + sale), y1 + sale * 0.35); g.lineTo(s * w * 0.9, y1);
      g.closePath();
      const ag = g.createLinearGradient(s * w, 0, s * (w + sale), 0);
      ag.addColorStop(0, "#2a2e34"); ag.addColorStop(0.5, "#3b4048"); ag.addColorStop(1, "#1a1d21");
      g.fillStyle = ag; g.fill();
      g.strokeStyle = "rgba(160,170,185,0.35)"; g.lineWidth = Math.max(1, H * 0.003); g.stroke();
    }
  };
  aleta(-H * 0.02, -H * 0.2, W * 0.42, false);
  aleta(-H * 0.8, -H * 0.9, W * 0.3, true);
  // las patas de aterrizaje (salen de abajo)
  if (o.patas > 0) {
    g.strokeStyle = "#3a3f47"; g.lineWidth = Math.max(2, W * 0.07); g.lineCap = "round";
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * w * 0.7, -H * 0.06); g.lineTo(s * w * (0.8 + 0.5 * o.patas), H * 0.02 * o.patas); g.stroke(); }
  }
  // los motores: tres campanas que asoman
  for (const [cx, r] of [[-w * 0.55, w * 0.28], [w * 0.55, w * 0.28], [0, w * 0.36]]) {
    g.beginPath(); g.moveTo(cx - r * 0.45, -2); g.lineTo(cx - r, H * 0.05); g.lineTo(cx + r, H * 0.05); g.lineTo(cx + r * 0.45, -2); g.closePath();
    const eg = g.createLinearGradient(cx - r, 0, cx + r, 0);
    eg.addColorStop(0, "#2a2d31"); eg.addColorStop(0.45, "#8b8f95"); eg.addColorStop(1, "#202226");
    g.fillStyle = eg; g.fill();
  }
  // el casco: el cilindro y la punta, en un solo camino
  const casco = () => {
    g.beginPath(); g.moveTo(-w, 0); g.lineTo(-w, yC);
    g.bezierCurveTo(-w, yC - H * 0.22, -w * 0.35, -H * 0.97, 0, -H);
    g.bezierCurveTo(w * 0.35, -H * 0.97, w, yC - H * 0.22, w, yC); g.lineTo(w, 0); g.closePath();
  };
  casco(); acero(g, -w, w);
  g.save(); casco(); g.clip();
  // la textura fina del acero (poca: en metal, como mucho al 10 %)
  g.globalCompositeOperation = "multiply"; g.globalAlpha = A * 0.1; g.drawImage(k.red, -w, -H, W, H);
  g.globalCompositeOperation = "source-over"; g.globalAlpha = A;
  // las losetas, en el lado izquierdo (la panza)
  g.save(); g.beginPath(); g.rect(-w - 2, -H - 2, w * 0.95, H + 4); g.clip();
  const tam = Math.max(40, W * 1.2);
  for (let yy = -H; yy < 0; yy += tam) g.drawImage(losetas, -w, yy, tam, tam);
  const sg = g.createLinearGradient(-w, 0, 0, 0);
  sg.addColorStop(0, "rgba(0,0,0,0.5)"); sg.addColorStop(0.7, "rgba(255,255,255,0.06)"); sg.addColorStop(1, "rgba(255,255,255,0.12)");
  g.fillStyle = sg; g.fillRect(-w, -H, w, H);
  g.restore();
  // las juntas de los anillos de acero
  g.strokeStyle = "rgba(60,66,74,0.35)"; g.lineWidth = Math.max(1, H * 0.002);
  for (let yy = -H * 0.06; yy > yC; yy -= H * 0.055) { g.beginPath(); g.moveTo(-w, yy); g.lineTo(w, yy); g.stroke(); }
  // el calor de entrada: la panza y la punta al rojo
  if (o.calor > 0) {
    const cg = g.createLinearGradient(-w, 0, w * 0.6, 0);
    cg.addColorStop(0, `rgba(255,120,40,${0.85 * o.calor})`); cg.addColorStop(1, "rgba(255,80,20,0)");
    g.globalCompositeOperation = "lighter"; g.fillStyle = cg; g.fillRect(-w, -H, W, H);
    g.globalCompositeOperation = "source-over";
  }
  g.restore();
  // el borde de luz del lado derecho
  g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = Math.max(1, W * 0.02);
  g.beginPath(); g.moveTo(w * 0.96, -H * 0.02); g.lineTo(w * 0.96, yC); g.stroke();
  // las ventanas de la tripulación, cerca de la punta
  if (o.ventanas) {
    for (let i = 0; i < 4; i++) {
      const vx = -w * 0.05 + i * w * 0.24, vy = -H * 0.72;
      g.beginPath(); g.ellipse(vx, vy, W * 0.05, W * 0.07, 0, 0, TAU);
      g.fillStyle = o.vacias ? "#0a0d12" : "#ffd98a"; g.fill();
      g.strokeStyle = "rgba(220,228,238,0.8)"; g.lineWidth = Math.max(1, W * 0.012); g.stroke();
      if (!o.vacias) k.brillo(g, vx, vy, W * 0.35, "amarilla", 0.5);
    }
  }
  // la ventana del tanque: el combustible azul, hasta su nivel
  if (o.tanque != null) {
    const tx = w * 0.05, tw = W * 0.36, ty0 = -H * 0.08, ty1 = -H * 0.55, th = ty0 - ty1;
    k.redondo(g, tx, ty1, tw, th, tw * 0.3);
    g.fillStyle = "rgba(34,52,78,0.92)"; g.fill();
    g.save(); k.redondo(g, tx, ty1, tw, th, tw * 0.3); g.clip();
    const nivel = Math.max(0, Math.min(1, o.tanque)), ly = ty0 - th * nivel;
    const rojo = o.tanqueRojo || 0;
    const lg = g.createLinearGradient(tx, 0, tx + tw, 0);
    lg.addColorStop(0, k.mezColor("#1d6cff", "#ff3b30", rojo)); lg.addColorStop(0.45, k.mezColor("#7fe3ff", "#ff8a70", rojo)); lg.addColorStop(1, k.mezColor("#1450c8", "#b3241c", rojo));
    // la superficie del líquido ondula un poco
    g.beginPath(); g.moveTo(tx - 2, ty0 + 2);
    for (let i = 0; i <= 12; i++) { const xx = tx + (tw * i) / 12; g.lineTo(xx, ly + Math.sin(i * 1.3 + (o.t || 0) * 9) * tw * 0.03); }
    g.lineTo(tx + tw + 2, ty0 + 2); g.closePath(); g.fillStyle = lg; g.fill();
    g.globalCompositeOperation = "lighter"; g.globalAlpha = A * 0.25; g.drawImage(k.causticas, tx, ly, tw, th);
    g.restore();
    g.strokeStyle = "rgba(210,225,240,0.85)"; g.lineWidth = Math.max(1.5, W * 0.025);
    k.redondo(g, tx, ty1, tw, th, tw * 0.3); g.stroke();
    k.reflejo(g, tx + tw * 0.68, ty1 + th * 0.06, tw * 0.1, th * 0.5, 0.3);
    if (nivel > 0.02) k.brillo(g, tx + tw / 2, ly, tw * 3, rojo > 0.5 ? "roja" : "cian", 0.35);
  }
  g.restore();
}

// El cohete de abajo (Super Heavy, 71 m), de pie, con (x, y) en el centro de su base y el mismo ancho que la nave de
// alto `altoNave`. ventilado: el anillo de arriba (donde se separa la nave).
export function cohete(g, x, y, altoNave, ang = 0) {
  const W = altoNave * 0.18, w = W / 2, H = W * (71 / 9);
  g.save(); g.translate(x, y); g.rotate(ang);
  // los motores de abajo: muchas campanas pequeñas
  for (let i = -3; i <= 3; i++) {
    const cx = i * w * 0.27, r = w * 0.14;
    g.beginPath(); g.moveTo(cx - r * 0.5, -2); g.lineTo(cx - r, H * 0.025); g.lineTo(cx + r, H * 0.025); g.lineTo(cx + r * 0.5, -2); g.closePath();
    g.fillStyle = "#3a3d42"; g.fill();
  }
  // las rejillas (grid fins) de arriba
  for (const s of [-1, 1]) {
    k.redondo(g, s > 0 ? w * 0.95 : -w * 0.95 - W * 0.32, -H * 0.93, W * 0.32, W * 0.3, 3);
    g.fillStyle = "#2c3036"; g.fill();
    g.strokeStyle = "rgba(140,150,165,0.6)"; g.lineWidth = Math.max(1, W * 0.015);
    for (let i = 1; i < 4; i++) {
      const x0 = s > 0 ? w * 0.95 : -w * 0.95 - W * 0.32;
      g.beginPath(); g.moveTo(x0 + (W * 0.32 * i) / 4, -H * 0.93); g.lineTo(x0 + (W * 0.32 * i) / 4, -H * 0.93 + W * 0.3); g.stroke();
    }
  }
  g.beginPath(); g.rect(-w, -H, W, H); acero(g, -w, w, 0.92);
  g.save(); g.beginPath(); g.rect(-w, -H, W, H); g.clip();
  g.globalCompositeOperation = "multiply"; g.globalAlpha *= 0.1; g.drawImage(k.red, -w, -H, W, H); g.restore();
  g.strokeStyle = "rgba(60,66,74,0.35)"; g.lineWidth = Math.max(1, W * 0.01);
  for (let yy = -H * 0.03; yy > -H; yy -= W * 0.3) { g.beginPath(); g.moveTo(-w, yy); g.lineTo(w, yy); g.stroke(); }
  // el anillo de separación, con sus rejillas oscuras
  g.fillStyle = "#1c1f24"; g.fillRect(-w, -H - W * 0.18, W, W * 0.18);
  g.fillStyle = "#4a5059";
  for (let i = 0; i < 6; i++) g.fillRect(-w + (W * (i + 0.2)) / 6, -H - W * 0.15, W / 6 * 0.55, W * 0.12);
  g.restore();
  return H + W * 0.18; // lo que mide de alto, con el anillo
}

// La llama de los motores: de (x, y) hacia abajo según ang (el giro de la nave), de largo `largo` y ancho `ancho`.
// vacio: en el espacio, más ancha, más azul y transparente. t: para que tiemble.
export function llama(g, x, y, largo, ancho, ang, t, vacio = 0, al = 1) {
  if (al <= 0.01 || largo < 2) return;
  g.save(); g.translate(x, y); g.rotate(ang);
  g.globalCompositeOperation = "lighter"; g.globalAlpha *= al;
  const tiembla = 1 + 0.05 * Math.sin(t * 53) + 0.04 * Math.sin(t * 31 + 1);
  const L = largo * tiembla, a = ancho * (1 + vacio * 0.9);
  // el cuerpo de la llama
  const lg = g.createLinearGradient(0, 0, 0, L);
  lg.addColorStop(0, `rgba(255,255,255,0.95)`);
  lg.addColorStop(0.12, vacio > 0.5 ? "rgba(170,210,255,0.85)" : "rgba(255,235,170,0.9)");
  lg.addColorStop(0.45, vacio > 0.5 ? "rgba(110,150,255,0.45)" : "rgba(255,150,50,0.65)");
  lg.addColorStop(1, "rgba(255,90,20,0)");
  g.fillStyle = lg;
  g.beginPath(); g.moveTo(-a * 0.5, 0);
  g.bezierCurveTo(-a * 0.75, L * 0.25, -a * 0.35, L * 0.7, 0, L);
  g.bezierCurveTo(a * 0.35, L * 0.7, a * 0.75, L * 0.25, a * 0.5, 0); g.closePath(); g.fill();
  // el núcleo blanco y los diamantes de choque
  const ng = g.createLinearGradient(0, 0, 0, L * 0.45);
  ng.addColorStop(0, "rgba(255,255,255,1)"); ng.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = ng; g.beginPath(); g.ellipse(0, L * 0.18, a * 0.22, L * 0.22, 0, 0, TAU); g.fill();
  if (vacio < 0.5) for (let i = 1; i <= 3; i++) k.brillo(g, 0, L * (0.12 + i * 0.1), a * (0.9 - i * 0.15), "amarilla", 0.5 / i);
  g.restore();
  k.brillo(g, x, y, ancho * 4, vacio > 0.5 ? "azul" : "fuego", 0.6 * al);
}

// ---------------------------------------------------------------- los planetas
// Marte: rojo óxido, con manchas oscuras, sus casquetes blancos y el borde de su aire fino.
export function marte(g, x, y, rad, gira = 0, lx = -1, ly = -0.2) {
  if (rad < 0.6) return;
  const halo = g.createRadialGradient(x, y, rad * 0.97, x, y, rad * 1.08);
  halo.addColorStop(0, "rgba(255,150,100,0.45)"); halo.addColorStop(1, "rgba(255,150,100,0)");
  g.fillStyle = halo; g.beginPath(); g.arc(x, y, rad * 1.08, 0, TAU); g.fill();
  k.planeta(g, x, y, rad, gira, lx, ly, ["#f0915a", "#c0522a", "#4a1a0c"]);
  // los casquetes de hielo
  g.save(); g.beginPath(); g.arc(x, y, rad, 0, TAU); g.clip();
  g.fillStyle = "rgba(255,250,245,0.8)";
  g.beginPath(); g.ellipse(x - rad * 0.05, y - rad * 0.97, rad * 0.32, rad * 0.1, 0, 0, TAU); g.fill();
  g.globalAlpha *= 0.6; g.beginPath(); g.ellipse(x + rad * 0.08, y + rad * 0.98, rad * 0.22, rad * 0.06, 0, 0, TAU); g.fill();
  g.restore();
}

// La Tierra vista de cerca (radio de miles de px): el mar, la tierra y las nubes con texturas suaves (sin píxeles), el
// lado de la luz arriba y el borde azul de su aire. gira: desplaza la superficie (en px).
const mapaNubes = k.tenir(k.ruido(512, 67, 5, 4, "manchas"), "#ffffff");
const mapaTierra2 = k.tenir(k.ruido(512, 61, 3, 5, "manchas"), "#7fbf6a");
export function tierraGrande(g, cx, cy, R, gira = 0, al = 1) {
  if (al <= 0.01) return;
  g.save(); g.globalAlpha *= al;
  const halo = g.createRadialGradient(cx, cy, R * 0.99, cx, cy, R * 1.045);
  halo.addColorStop(0, "rgba(120,190,255,0.85)"); halo.addColorStop(0.4, "rgba(80,150,255,0.35)"); halo.addColorStop(1, "rgba(80,150,255,0)");
  g.fillStyle = halo; g.beginPath(); g.arc(cx, cy, R * 1.045, 0, TAU); g.fill();
  g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip();
  const mg = g.createRadialGradient(cx, cy - R, R * 0.05, cx, cy - R * 0.6, R * 0.9);
  mg.addColorStop(0, "#2f8fe8"); mg.addColorStop(0.5, "#1452a8"); mg.addColorStop(1, "#06204a");
  g.fillStyle = mg; g.fillRect(cx - R, cy - R, R * 2, R * 2);
  // una sola imagen grande (sin costuras) para la tierra y otra para las nubes, que se mueven un poco
  const chica = R < 1200, L = chica ? R * 2.2 + 800 : Math.min(R * 2.2, 5200); // chica: un planeta entero (cubrirlo todo)
  // el giro sin saltos: dos copias desfasadas medio ciclo, cada una entra y sale suave (nunca se ve volver atrás)
  const capa = (img, desp, y, h, a) => {
    const f = (((desp / 400) % 1) + 1) % 1;
    for (const ph of [f, (f + 0.5) % 1]) { g.globalAlpha = al * a * (1 - Math.abs(2 * ph - 1)); g.drawImage(img, cx - L / 2 - ph * 400, y, L, h); }
  };
  g.globalCompositeOperation = "multiply";
  capa(mapaTierra2, gira, cy - R - 200, chica ? 2 * R + 400 : L * 0.5, 0.55);
  g.globalCompositeOperation = "lighter";
  capa(mapaNubes, gira * 1.3, cy - R - 300, chica ? 2 * R + 600 : L * 0.45, 0.32);
  g.globalCompositeOperation = "source-over"; g.globalAlpha = al;
  // el borde: más claro (el aire visto de lado)
  const bg = g.createRadialGradient(cx, cy, R * 0.94, cx, cy, R);
  bg.addColorStop(0, "rgba(160,210,255,0)"); bg.addColorStop(1, "rgba(190,225,255,0.75)");
  g.fillStyle = bg; g.fillRect(cx - R, cy - R, R * 2, R * 2);
  g.restore();
}

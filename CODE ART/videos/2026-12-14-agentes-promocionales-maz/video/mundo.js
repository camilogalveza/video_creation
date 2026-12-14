// Lo que comparten los planos: la moneda de dólar, el agente (un dron con visor cian), el fondo de la bóveda.
import * as k from "#kit";

const { redondo } = k;

// ---------------------------------------------------------------- el fondo de la bóveda
// Oscuro y cálido, con una luz dorada detrás de la fila de monedas y un suelo que la refleja.
export function boveda(g, cy = 950, luz = 1, frio = 0) {
  const fg = g.createLinearGradient(0, 0, 0, 1920);
  fg.addColorStop(0, k.mezColor("#140a06", "#06101c", frio));
  fg.addColorStop(0.55, k.mezColor("#2a1408", "#0b1a2c", frio));
  fg.addColorStop(1, k.mezColor("#0c0603", "#040a12", frio));
  g.fillStyle = fg; g.fillRect(0, 0, 1080, 1920);
  g.save(); g.globalCompositeOperation = "lighter";
  const l = g.createRadialGradient(540, cy, 40, 540, cy, 1000);
  const c = frio > 0.5 ? "90,170,255" : "255,170,70";
  l.addColorStop(0, `rgba(${c},${0.42 * luz})`); l.addColorStop(0.45, `rgba(${c},${0.12 * luz})`); l.addColorStop(1, `rgba(${c},0)`);
  g.fillStyle = l; g.fillRect(0, 0, 1080, 1920);
  g.restore();
  // la textura, para que no sea un color plano
  g.save(); g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.35;
  g.drawImage(k.manchas, 0, 0, 1080, 1920); g.restore();
}

// ---------------------------------------------------------------- la moneda
// Una moneda de dólar dorada, de radio r, centrada en (x, y). giro: cuánto ha girado sobre su eje vertical (radianes);
// inclina: girada en el plano. gris: 0 dorada, 1 apagada (la que se pierde). luz: su brillo alrededor.
export function moneda(g, x, y, r, giro = 0, inclina = 0, gris = 0, luz = 0.5) {
  if (r < 1) return;
  const cx = Math.cos(giro), sx = Math.max(0.04, Math.abs(cx)), canto = r * 0.13 * Math.sin(giro);
  const rgba = (c) => c.startsWith("#") ? [...c.slice(1).match(/../g).map((h) => parseInt(h, 16)), 1] : c.slice(5, -1).split(",").map(Number);
  const oro = (a, b) => { const x = rgba(a), y = rgba(b), m = (i) => x[i] + (y[i] - x[i]) * gris; return `rgba(${Math.round(m(0))},${Math.round(m(1))},${Math.round(m(2))},${m(3).toFixed(3)})`; };
  g.save(); g.translate(x, y); g.rotate(inclina);
  if (luz > 0) k.brillo(g, 0, 0, r * 4.2, gris > 0.5 ? "120,120,130" : "255,200,90", luz * (1 - gris));
  // el canto: la misma elipse, desplazada y más oscura
  g.save(); g.translate(canto, 0); g.scale(sx, 1);
  g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2);
  const cg = g.createLinearGradient(-r, 0, r, 0);
  cg.addColorStop(0, oro("#7a4a08", "#3a3a40")); cg.addColorStop(0.5, oro("#c68a1c", "#6a6a72")); cg.addColorStop(1, oro("#6a3e06", "#333338"));
  g.fillStyle = cg; g.fill(); g.restore();
  for (let i = 1; i <= 6; i++) { // el canto estriado, entre las dos caras
    g.save(); g.translate(canto * i / 7, 0); g.scale(sx, 1);
    g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fillStyle = oro(i % 2 ? "#a8700f" : "#8a5a0a", i % 2 ? "#5a5a60" : "#4a4a50"); g.fill(); g.restore();
  }
  // la cara
  g.save(); g.scale(sx, 1);
  g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2);
  const fg = g.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.05, 0, 0, r * 1.05);
  fg.addColorStop(0, oro("#fff6c4", "#d8d8de")); fg.addColorStop(0.35, oro("#ffd34d", "#9c9ca6")); fg.addColorStop(0.8, oro("#e09a1a", "#6e6e78")); fg.addColorStop(1, oro("#9c6208", "#45454c"));
  g.fillStyle = fg; g.fill();
  g.save(); g.clip(); g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.12; g.drawImage(k.manchas, -r, -r, 2 * r, 2 * r); g.restore();
  // el aro de dentro, en relieve
  g.lineWidth = r * 0.07;
  g.strokeStyle = oro("rgba(120,70,0,0.55)", "rgba(40,40,45,0.6)"); g.beginPath(); g.arc(r * 0.02, r * 0.03, r * 0.8, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = oro("rgba(255,240,180,0.75)", "rgba(200,200,210,0.5)"); g.beginPath(); g.arc(-r * 0.01, -r * 0.015, r * 0.8, 0, Math.PI * 2); g.stroke();
  // el signo de dólar, grabado: sombra abajo a la derecha, luz arriba a la izquierda
  if (cx > -2) {
    g.font = `900 ${Math.round(r * 1.15)}px Figtree`; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = oro("rgba(110,60,0,0.75)", "rgba(30,30,35,0.7)"); g.fillText("$", r * 0.04, r * 0.07);
    g.fillStyle = oro("rgba(255,246,200,0.9)", "rgba(210,210,220,0.6)"); g.fillText("$", -r * 0.02, -r * 0.0);
    g.fillStyle = oro("#f0b02a", "#85858f"); g.fillText("$", 0, r * 0.02);
  }
  // el reflejo
  const rf = g.createLinearGradient(-r, -r, r, r);
  rf.addColorStop(0, "rgba(255,255,255,0)"); rf.addColorStop(0.42, "rgba(255,255,255,0)"); rf.addColorStop(0.5, `rgba(255,255,255,${0.35 * (1 - gris * 0.6)})`); rf.addColorStop(0.58, "rgba(255,255,255,0)");
  g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fillStyle = rf; g.fill();
  g.restore();
  g.restore();
}

// ---------------------------------------------------------------- el agente
// Un dron pequeño: cuerpo de metal blanco redondeado, un visor de vidrio oscuro con dos ojos cian, una antena y dos
// propulsores con luz. Centrado en (x, y), de ancho s. t: para el parpadeo de los propulsores (sale de t, sin estado).
export function agente(g, x, y, s, t = 0, inclina = 0, al = 1, mira = 0) {
  if (al <= 0.01) return;
  const A = g.globalAlpha;
  g.save(); g.globalAlpha = A * al; g.translate(x, y); g.rotate(inclina);
  const w = s, h = s * 0.78;
  k.brillo(g, 0, 0, s * 2.6, "cian", 0.45);
  // los propulsores, abajo
  for (const lado of [-1, 1]) {
    const px = lado * w * 0.3, py = h * 0.5;
    g.fillStyle = "#3a4250"; redondo(g, px - w * 0.11, py - h * 0.08, w * 0.22, h * 0.2, w * 0.06); g.fill();
    const late = 0.8 + 0.2 * Math.sin(t * 40 + lado * 2);
    g.save(); g.globalCompositeOperation = "lighter";
    const fl = g.createLinearGradient(0, py, 0, py + h * 0.75);
    fl.addColorStop(0, `rgba(160,245,255,${0.9 * late})`); fl.addColorStop(1, "rgba(60,180,255,0)");
    g.fillStyle = fl; g.beginPath(); g.moveTo(px - w * 0.08, py + h * 0.1); g.lineTo(px + w * 0.08, py + h * 0.1); g.lineTo(px, py + h * 0.75 * late); g.closePath(); g.fill();
    g.restore();
  }
  // la antena
  g.strokeStyle = "#8a95a6"; g.lineWidth = s * 0.035; g.beginPath(); g.moveTo(0, -h * 0.5); g.lineTo(0, -h * 0.78); g.stroke();
  k.brillo(g, 0, -h * 0.8, s * 0.35, "cian", 0.9);
  g.fillStyle = "#d8fbff"; g.beginPath(); g.arc(0, -h * 0.8, s * 0.045, 0, Math.PI * 2); g.fill();
  // el cuerpo
  g.save(); g.shadowColor = "rgba(0,0,0,0.5)"; g.shadowBlur = s * 0.25; g.shadowOffsetY = s * 0.1;
  redondo(g, -w / 2, -h / 2, w, h, h * 0.42); g.fillStyle = "#cfd6e0"; g.fill(); g.restore();
  redondo(g, -w / 2, -h / 2, w, h, h * 0.42);
  const cg = g.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  cg.addColorStop(0, "#ffffff"); cg.addColorStop(0.45, "#e3e9f1"); cg.addColorStop(0.8, "#a9b4c4"); cg.addColorStop(1, "#7d8899");
  g.fillStyle = cg; g.fill();
  g.strokeStyle = "rgba(120,230,255,0.55)"; g.lineWidth = s * 0.02; g.stroke();
  // el visor
  const vw = w * 0.78, vh = h * 0.46;
  redondo(g, -vw / 2, -vh / 2 - h * 0.04, vw, vh, vh * 0.48);
  const vg = g.createLinearGradient(0, -vh / 2, 0, vh / 2);
  vg.addColorStop(0, "#1c2a3e"); vg.addColorStop(1, "#05080e");
  g.fillStyle = vg; g.fill();
  // los ojos: dos arcos cian que brillan (miran hacia mira, de -1 a 1)
  g.save(); g.globalCompositeOperation = "lighter";
  for (const lado of [-1, 1]) {
    const ex = lado * vw * 0.2 + mira * vw * 0.1, ey = -h * 0.05;
    k.brillo(g, ex, ey, s * 0.42, "cian", 0.9);
    g.fillStyle = "#b8f6ff"; redondo(g, ex - vw * 0.08, ey - vh * 0.18, vw * 0.16, vh * 0.36, vw * 0.07); g.fill();
  }
  g.restore();
  // el reflejo del visor
  g.fillStyle = "rgba(255,255,255,0.18)"; redondo(g, -vw * 0.4, -vh / 2 - h * 0.02, vw * 0.5, vh * 0.16, vh * 0.08); g.fill();
  g.restore();
}

// Un haz de rescate cian, de (x0, y0) (el agente) a (x1, y1) (lo que levanta), con un ancho que se abre.
export function rayoTractor(g, x0, y0, x1, y1, ancho, al = 1) {
  if (al <= 0.01) return;
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  g.save(); g.globalCompositeOperation = "lighter";
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  gr.addColorStop(0, `rgba(170,245,255,${0.55 * al})`); gr.addColorStop(1, `rgba(80,200,255,${0.18 * al})`);
  g.fillStyle = gr;
  g.beginPath(); g.moveTo(x0 + nx * ancho * 0.12, y0 + ny * ancho * 0.12); g.lineTo(x1 + nx * ancho / 2, y1 + ny * ancho / 2);
  g.lineTo(x1 - nx * ancho / 2, y1 - ny * ancho / 2); g.lineTo(x0 - nx * ancho * 0.12, y0 - ny * ancho * 0.12); g.closePath(); g.fill();
  g.strokeStyle = `rgba(200,250,255,${0.5 * al})`; g.lineWidth = 3;
  g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  g.restore();
}

// Una etiqueta de promoción roja (la forma de etiqueta de precio, con su agujero y su cordel), centrada en (x, y),
// de ancho w, girada ang. texto: lo que pone ("%" o "-20%"). color: "rojo" o "verde".
export function etiquetaPromo(g, x, y, w, ang = 0, texto = "%", color = "rojo", al = 1) {
  if (al <= 0.01 || w < 2) return;
  const A = g.globalAlpha, h = w * 0.62;
  const C = color === "verde" ? ["#6dff9a", "#1fbf5a", "#0b6e30"] : color === "gris" ? ["#c9cbd2", "#8b8f99", "#4f535c"] : ["#ff7a6a", "#ef2e2e", "#8f1010"];
  g.save(); g.globalAlpha = A * al; g.translate(x, y); g.rotate(ang);
  const forma = () => { g.beginPath(); g.moveTo(-w / 2 + h * 0.42, -h / 2); g.lineTo(w / 2 - h * 0.1, -h / 2); g.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + h * 0.1);
    g.lineTo(w / 2, h / 2 - h * 0.1); g.quadraticCurveTo(w / 2, h / 2, w / 2 - h * 0.1, h / 2); g.lineTo(-w / 2 + h * 0.42, h / 2); g.lineTo(-w / 2, 0); g.closePath(); };
  g.save(); g.shadowColor = "rgba(0,0,0,0.45)"; g.shadowBlur = w * 0.12; g.shadowOffsetY = w * 0.05; forma(); g.fillStyle = C[1]; g.fill(); g.restore();
  forma(); const gr = g.createLinearGradient(0, -h / 2, 0, h / 2); gr.addColorStop(0, C[0]); gr.addColorStop(0.55, C[1]); gr.addColorStop(1, C[2]); g.fillStyle = gr; g.fill();
  g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = Math.max(1, w * 0.02); g.stroke();
  g.fillStyle = "#1a0b08"; g.beginPath(); g.arc(-w / 2 + h * 0.36, 0, h * 0.1, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#ffffff"; g.textAlign = "center"; g.textBaseline = "middle";
  let fs = Math.round(h * 0.62); g.font = `900 ${fs}px Figtree`;
  const cabe = w - h * 0.62; // lo que queda a la derecha del agujero
  if (g.measureText(texto).width > cabe * 0.86) { fs = Math.floor(fs * cabe * 0.86 / g.measureText(texto).width); g.font = `900 ${fs}px Figtree`; }
  g.fillText(texto, -w / 2 + h * 0.5 + cabe / 2, h * 0.04);
  g.restore();
}

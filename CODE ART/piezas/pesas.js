// Las pesas del gimnasio y la cinta métrica (pieza de Código Fit).
//   import { mancuerna, barra, puntoBarra, disco, cinta, cintaBrazo } from "#piezas/pesas.js";
//   mancuerna(g, { x, y, e: 1.4, ang: -0.3 });                        // de lado; mide unos 420 px con e = 1; (x, y) es el centro del mango
//   barra(g, { x: 540, y: 820, e: 1, dobla: 0.6, izq: [20, 20, 10], der: [20, 20, 10], sube: (lado, i) => px });
// La barra, de frente: dobla (0 a 1) la arquea por el peso; izq y der, los discos de dentro a fuera (25, 20, 10, 5); sube dice
// cuánto le falta a cada disco para caer en su sitio (px hacia arriba) y gira(lado, i) cuánto va torcido mientras cae. lado:
// -1 izquierda, 1 derecha. puntoBarra(s, op) da [x, y, ángulo] de un punto de la barra (s: px desde el centro), para las manos.
//   disco(g, { x, y, r: 210, inc: 0.9, ang, kilos: 20 });              // un disco suelto, más o menos de cara (inc 1 de cara, 0 de canto)
//   cinta(g, [[x, y], …], { desde: 0, gira: (u) => 1 });               // la cinta suelta por una curva; gira: de cara (1), de canto (0), del revés (-1)
//   cintaBrazo(g, { x, y, r: 170, alto: 54, ang: 0, medida: 31.2 });   // enroscada en un brazo: lo que marca sale en el centro, en la flecha
import { Path2D } from "@napi-rs/canvas";
import * as k from "#kit";
import { PAL, sombraSuelo, suaviza } from "#piezas/pintura.js";

const { mez } = k, LIMA = "#C8FF3E", [GL, GM, GS] = PAL.goma;
const acero = (g, y0, y1, x = 0) => { const d = g.createLinearGradient(x, y0, x, y1); d.addColorStop(0, "#6C7A85"); d.addColorStop(0.16, "#F7FBFD"); d.addColorStop(0.34, "#C5D0D8"); d.addColorStop(0.62, "#7C8A95"); d.addColorStop(0.86, "#3C4852"); d.addColorStop(1, "#8FA36A"); return d; };
// el moleteado del mango: dos tramas cruzadas, guardadas
let MOL; const moleteado = () => (MOL ??= (() => { const c = k.lienzo(256, 96), g = c.getContext("2d"); g.lineWidth = 1.3; for (let i = -14; i < 46; i++) { g.strokeStyle = "rgba(20,28,34,0.5)"; g.beginPath(); g.moveTo(i * 7, 0); g.lineTo(i * 7 + 60, 96); g.stroke(); g.beginPath(); g.moveTo(i * 7 + 60, 0); g.lineTo(i * 7, 96); g.stroke(); g.strokeStyle = "rgba(255,255,255,0.28)"; g.beginPath(); g.moveTo(i * 7 + 2, 0); g.lineTo(i * 7 + 62, 96); g.stroke(); } return k.fijar(c); })());

export function mancuerna(g, { x = 540, y = 960, e = 1, ang = 0, sombra = 0, al = 1 } = {}) {
  g.save(); if (sombra) sombraSuelo(g, x, y + 92 * e, 250 * e, 22 * e, 0.6 * sombra); g.translate(x, y); g.rotate(ang); g.scale(e, e); g.globalAlpha *= al;
  // el mango
  const m = new Path2D(); m.moveTo(-110, -20); m.bezierCurveTo(-60, -20, -50, -30, 0, -30); m.bezierCurveTo(50, -30, 60, -20, 110, -20); m.lineTo(110, 20); m.bezierCurveTo(60, 20, 50, 30, 0, 30); m.bezierCurveTo(-50, 30, -60, 20, -110, 20); m.closePath();
  g.fillStyle = acero(g, -30, 30); g.fill(m); g.save(); g.clip(m); g.globalAlpha *= 0.85; g.drawImage(moleteado(), -92, -40, 184, 80); g.restore();
  for (const s of [-1, 1]) { g.save(); g.scale(s, 1);
    g.fillStyle = acero(g, -40, 40); k.redondo(g, 88, -40, 22, 80, 7); g.fill();
    // la cabeza: un prisma de seis lados, de lado se ven tres caras
    const c = new Path2D(); c.moveTo(112, -66); c.quadraticCurveTo(114, -88, 134, -90); c.lineTo(186, -90); c.quadraticCurveTo(206, -88, 208, -62); c.lineTo(208, 62); c.quadraticCurveTo(206, 88, 186, 90); c.lineTo(134, 90); c.quadraticCurveTo(114, 88, 112, 66); c.closePath();
    const d = g.createLinearGradient(0, -90, 0, 90); d.addColorStop(0, "#8A9A93"); d.addColorStop(0.05, "#5D6C65"); d.addColorStop(0.3, "#4A5852"); d.addColorStop(0.325, "#33403B"); d.addColorStop(0.36, "#2D3934"); d.addColorStop(0.66, "#222C28"); d.addColorStop(0.69, "#131A17"); d.addColorStop(0.95, "#0A0F0D"); d.addColorStop(1, "#1F2A25"); g.fillStyle = d; g.fill(c);
    g.save(); g.clip(c); const b = g.createLinearGradient(112, 0, 208, 0); b.addColorStop(0, "rgba(0,0,0,0.5)"); b.addColorStop(0.12, "rgba(255,255,255,0.10)"); b.addColorStop(0.8, "rgba(255,255,255,0)"); b.addColorStop(1, s > 0 ? "rgba(210,255,120,0.55)" : "rgba(0,0,0,0.45)"); g.fillStyle = b; g.fillRect(100, -100, 120, 200); g.fillStyle = LIMA; g.globalAlpha *= 0.95; g.fillRect(150, -96, 17, 200); g.globalAlpha /= 0.95; const f = g.createLinearGradient(0, -90, 0, 90); f.addColorStop(0, "rgba(255,255,255,0.45)"); f.addColorStop(0.3, "rgba(255,255,255,0.08)"); f.addColorStop(0.33, "rgba(0,0,0,0.05)"); f.addColorStop(0.67, "rgba(0,0,0,0.25)"); f.addColorStop(0.7, "rgba(0,0,0,0.55)"); f.addColorStop(1, "rgba(0,0,0,0.7)"); g.fillStyle = f; g.fillRect(150, -96, 17, 200);
    g.globalCompositeOperation = "screen"; const q = g.createRadialGradient(136, -70, 2, 142, -62, 46); q.addColorStop(0, "rgba(235,250,245,0.55)"); q.addColorStop(1, "rgba(235,250,245,0)"); g.fillStyle = q; g.fillRect(100, -100, 120, 110); g.restore(); g.restore(); }
  g.restore();
}

// ---------------------------------------------------------------- los discos
const RADIO = { 25: 225, 20: 214, 10: 172, 5: 132 }, GRUESO = { 25: 62, 20: 52, 10: 42, 5: 32 };
// la cara de un disco, de frente, en un lienzo cuadrado (radio 300): goma, anillo lima, cubo de acero y su número
const caras = new Map();
function caraDisco(kg) {
  let c = caras.get(kg); if (c) return c; c = k.lienzo(620, 620); const g = c.getContext("2d"); g.translate(310, 310);
  const aro = (r, a, b, m) => { const d = g.createLinearGradient(-r * 0.7, -r * 0.8, r * 0.7, r * 0.8); d.addColorStop(0, a); if (m) d.addColorStop(0.5, m); d.addColorStop(1, b); g.fillStyle = d; g.beginPath(); g.arc(0, 0, r, 0, 6.2832); g.fill(); };
  aro(300, "#6B7A73", "#070B09", "#27322D"); aro(284, "#141B18", "#35433D", "#1C2521"); aro(272, "#4A5852", "#0E1412", "#2A3530"); aro(216, "#0C110F", "#3C4A44"); aro(209, "#37443E", "#121916", "#222C28");
  g.strokeStyle = LIMA; g.lineWidth = 13; g.beginPath(); g.arc(0, 0, 242, 0, 6.2832); g.stroke(); g.globalAlpha = 0.55; g.strokeStyle = "#F4FFD0"; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 246, 3.4, 5.2); g.stroke(); g.globalAlpha = 1;
  g.fillStyle = "#EDF3EE"; g.font = "900 104px Figtree"; g.textAlign = "center"; g.textBaseline = "middle"; for (const a of [0, Math.PI]) { g.save(); g.rotate(a); g.fillText(String(kg), 0, -140); g.restore(); }
  aro(86, "#1A211E", "#56645E"); aro(78, "#F7FBFD", "#56636E", "#A9B6C2"); aro(60, "#5E6B76", "#DDE6EC", "#93A1AD"); aro(40, "#0A0E0C", "#2E3934");
  g.globalCompositeOperation = "source-atop"; const b = g.createRadialGradient(-120, -170, 10, -100, -150, 300); b.addColorStop(0, "rgba(235,255,245,0.38)"); b.addColorStop(1, "rgba(235,255,245,0)"); g.fillStyle = b; g.fillRect(-310, -310, 620, 620);
  k.fijar(c); caras.set(kg, c); return c;
}
export function disco(g, { x = 540, y = 960, r = 210, inc = 0.9, ang = 0, kilos = 20, grueso = r * 0.24, lado = 1, al = 1 } = {}) {
  const rx = Math.max(0.02, Math.abs(inc)) * r, d = grueso * Math.sqrt(Math.max(0, 1 - inc * inc)) * lado;      // d: hacia dónde queda la parte de atrás
  g.save(); g.translate(x, y); g.rotate(ang); g.globalAlpha *= al;
  const p = new Path2D(); if (d >= 0) { p.ellipse(0, 0, rx, r, 0, Math.PI / 2, Math.PI * 1.5); p.lineTo(d, -r); p.ellipse(d, 0, rx, r, 0, -Math.PI / 2, Math.PI / 2); } else { p.ellipse(0, 0, rx, r, 0, -Math.PI / 2, Math.PI / 2); p.lineTo(d, r); p.ellipse(d, 0, rx, r, 0, Math.PI / 2, Math.PI * 1.5); } p.closePath();
  const c = g.createLinearGradient(0, -r, 0, r); c.addColorStop(0, "#9DADA5"); c.addColorStop(0.07, "#4F5E57"); c.addColorStop(0.3, "#33403A"); c.addColorStop(0.62, "#1A221F"); c.addColorStop(0.93, "#080C0A"); c.addColorStop(1, "#2B3A26"); g.fillStyle = c; g.fill(p);
  g.save(); g.clip(p); g.strokeStyle = "rgba(0,0,0,0.5)"; g.lineWidth = 3; g.beginPath(); g.ellipse(d * 0.5, 0, rx, r, 0, d >= 0 ? -Math.PI / 2 : Math.PI / 2, d >= 0 ? Math.PI / 2 : Math.PI * 1.5); g.stroke(); g.restore();
  g.save(); g.scale(rx / 300, r / 300); g.drawImage(caraDisco(kilos), -310, -310); g.restore();
  g.restore();
}

// ---------------------------------------------------------------- la barra
const PASO = 118;      // lo que bajan las puntas con dobla = 1
export function puntoBarra(s, { x = 540, y = 800, e = 1, ang = 0, dobla = 0 } = {}) { const q = s / 620, yy = dobla * PASO * q * q, a = Math.atan((2 * dobla * PASO * q) / 620), c = Math.cos(ang), d = Math.sin(ang); return [x + e * (s * c - yy * d), y + e * (s * d + yy * c), ang + a]; }
export function barra(g, op = {}) {
  const { x = 540, y = 800, e = 1, ang = 0, dobla = 0, izq = [], der = izq, sube = () => 0, gira = () => 0, al = 1, seguro = 1 } = op;
  g.save(); g.globalAlpha *= al; g.translate(x, y); g.rotate(ang); g.scale(e, e);
  const Y = (s) => dobla * PASO * (s / 620) ** 2, pend = (s) => Math.atan((2 * dobla * PASO * s) / 620 ** 2);
  const tramoB = (a, b, r, moles) => { const n = Math.max(2, Math.ceil(Math.abs(b - a) / 24)); for (let i = 0; i < n; i++) { const p0 = mez(a, b, i / n), p1 = mez(a, b, (i + 1) / n), s0 = Math.min(p0, p1), s1 = Math.max(p0, p1), m = (s0 + s1) / 2; g.save(); g.translate(m, Y(m)); g.rotate(pend(m)); g.fillStyle = acero(g, -r, r); g.fillRect((s0 - s1) / 2 - 0.8, -r, s1 - s0 + 1.6, r * 2); if (moles) { g.globalAlpha *= 0.8; g.drawImage(moleteado(), (i * 24) % 200, 0, 24, 96, (s0 - s1) / 2 - 0.5, -r, s1 - s0 + 1, r * 2); } g.restore(); } };
  for (const l of [-1, 1]) {        // de fuera a dentro: la cámara está en el centro y ve la cara de dentro
    const D = l < 0 ? izq : der; tramoB(l * 400, l * 800, 24, false);
    let s = 424; const pos = D.map((kg) => { const q = s; s += GRUESO[kg] + 5; return q; });
    for (let i = D.length - 1; i >= 0; i--) { const kg = D[i], m = l * (pos[i] + GRUESO[kg] / 2), h = sube(l, i) / e; g.save(); g.translate(m - l * GRUESO[kg] / 2, Y(m) - h); g.rotate(pend(m) + gira(l, i)); disco(g, { x: 0, y: 0, r: RADIO[kg], inc: 0.2, kilos: kg, grueso: GRUESO[kg] * 1.02, lado: l }); g.restore(); }
    if (seguro && D.length) { const m = l * (s + 16); g.save(); g.translate(m, Y(m)); g.rotate(pend(m)); g.fillStyle = k.mezColor(LIMA, "#4F7A0E", 0.15); k.redondo(g, -15, -40, 30, 80, 8); g.fill(); const d = g.createLinearGradient(0, -40, 0, 40); d.addColorStop(0, "rgba(255,255,255,0.6)"); d.addColorStop(0.4, "rgba(255,255,255,0)"); d.addColorStop(1, "rgba(20,40,0,0.7)"); g.fillStyle = d; k.redondo(g, -15, -40, 30, 80, 8); g.fill(); g.restore(); }
    const m = l * 408; g.save(); g.translate(m, Y(m)); g.rotate(pend(m)); g.fillStyle = acero(g, -38, 38); k.redondo(g, -13, -38, 26, 76, 6); g.fill(); g.restore();
  }
  tramoB(-398, 398, 15, false); tramoB(-330, -120, 15.5, true); tramoB(120, 330, 15.5, true);
  g.restore();
}

// ---------------------------------------------------------------- la cinta métrica
const TELA = ["#FFF6D8", "#F4E3A6", "#A98D45"];
const numero = (g, n, x, y, tam, color = "#1C241F") => { g.fillStyle = color; g.font = `900 ${tam}px Figtree`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(n), x, y); };
export function cinta(g, pts, { ancho = 52, desde = 0, cm = 30, gira = () => 1, puntera = 1, al = 1, n = Math.max(40, pts.length * 16) } = {}) {
  const C = suaviza(pts, n), L = [0]; for (let i = 1; i < C.length; i++) L.push(L[i - 1] + Math.hypot(C[i].x - C[i - 1].x, C[i].y - C[i - 1].y));
  g.save(); g.globalAlpha *= al; g.lineJoin = "round";
  for (let i = 0; i < n; i++) { const a = C[i], b = C[i + 1], wa = (ancho / 2) * gira(a.u), wb = (ancho / 2) * gira(b.u), cara = gira((a.u + b.u) / 2), luz = 0.5 - 0.5 * (a.nx * 0.45 + a.ny * 0.9) * Math.sign(cara || 1); g.fillStyle = cara >= 0 ? k.mezColor(luz > 0.5 ? TELA[1] : TELA[2], luz > 0.5 ? TELA[0] : TELA[1], luz > 0.5 ? (luz - 0.5) * 2 : 0.35 + luz * 1.3) : k.mezColor("#8D7434", "#D9C587", luz); g.beginPath(); g.moveTo(a.x + a.nx * wa, a.y + a.ny * wa); g.lineTo(b.x + b.nx * wb, b.y + b.ny * wb); g.lineTo(b.x - b.nx * wb, b.y - b.ny * wb); g.lineTo(a.x - a.nx * wa, a.y - a.ny * wa); g.closePath(); g.fill(); g.strokeStyle = g.fillStyle; g.lineWidth = 1; g.stroke(); }
  const en = (d) => { let i = 1; while (i < L.length - 1 && L[i] < d) i++; const u = (d - L[i - 1]) / (L[i] - L[i - 1] || 1), a = C[i - 1], b = C[i]; return { x: mez(a.x, b.x, u), y: mez(a.y, b.y, u), nx: mez(a.nx, b.nx, u), ny: mez(a.ny, b.ny, u), u: mez(a.u, b.u, u) }; };
  const T = L[L.length - 1]; for (let c = 1; c * cm * 0.5 < T - 4; c++) { const q = en(c * cm * 0.5), f = gira(q.u); if (f < 0.12) continue; const w = (ancho / 2) * f, an = Math.atan2(-q.nx, q.ny); g.strokeStyle = "#1C241F"; g.lineWidth = c % 2 ? 1.6 : 2.6; g.beginPath(); g.moveTo(q.x - q.nx * w, q.y - q.ny * w); g.lineTo(q.x - q.nx * w * (c % 2 ? 0.66 : 0.34), q.y - q.ny * w * (c % 2 ? 0.66 : 0.34)); g.stroke(); if (c % 2 === 0) { g.save(); g.translate(q.x + q.nx * w * 0.3, q.y + q.ny * w * 0.3); g.rotate(an); g.scale(1, f); numero(g, desde + c / 2, 0, 0, ancho * 0.44); g.restore(); } }
  for (const s of [1, -1]) { g.strokeStyle = s > 0 ? "rgba(255,255,255,0.7)" : LIMA; g.lineWidth = 2.4; g.beginPath(); C.forEach((c, i) => { const w = (ancho / 2) * gira(c.u) * s * (Math.sign(gira(c.u)) || 1); g[i ? "lineTo" : "moveTo"](c.x + c.nx * w, c.y + c.ny * w); }); g.stroke(); }
  if (puntera) { const q = C[n], w = (ancho / 2) * Math.max(0.15, Math.abs(gira(1))) * 1.08, an = Math.atan2(-q.nx, q.ny); g.save(); g.translate(q.x, q.y); g.rotate(an); g.fillStyle = acero(g, -w, w); k.redondo(g, -6, -w, 24, w * 2, 4); g.fill(); g.restore(); }
  g.restore();
}
// Enroscada en un brazo: la mitad de delante de una banda alrededor de un cilindro. medida: lo que marca la flecha del centro.
export function cintaBrazo(g, { x = 540, y = 960, r = 170, alto = 56, ang = 0, medida = 31, cm = 46, hondo = 0.2, cabo = 1, flecha = 1, al = 1 } = {}) {
  const ry = r * hondo; g.save(); g.globalAlpha *= al; g.translate(x, y); g.rotate(ang);
  g.save(); g.translate(0, 9); g.fillStyle = "rgba(10,6,0,0.35)"; g.beginPath(); g.ellipse(0, 0, r, ry, 0, 0, Math.PI); g.lineTo(-r, alto); g.ellipse(0, alto, r, ry, 0, Math.PI, 0, true); g.closePath(); g.fill(); g.restore();
  const b = new Path2D(); b.ellipse(0, 0, r, ry, 0, 0, Math.PI); b.lineTo(-r, alto); b.ellipse(0, alto, r, ry, 0, Math.PI, 0, true); b.closePath();
  const d = g.createLinearGradient(-r, 0, r, 0); d.addColorStop(0, "#B79A52"); d.addColorStop(0.1, "#E9D592"); d.addColorStop(0.32, "#FFF9E2"); d.addColorStop(0.6, "#F4E3A6"); d.addColorStop(0.88, "#AE9149"); d.addColorStop(0.97, "#7C6530"); d.addColorStop(1, "#C8FF3E"); g.fillStyle = d; g.fill(b);
  g.save(); g.clip(b); const n0 = Math.floor(medida - (r * 1.6) / cm), n1 = Math.ceil(medida + (r * 1.6) / cm);
  for (let c = n0 * 2; c <= n1 * 2; c++) { const a = ((c / 2 - medida) * cm) / r; if (Math.abs(a) > 1.5) continue; const X = Math.sin(a) * r, Y = Math.cos(a) * ry, f = Math.cos(a); g.globalAlpha = al * Math.min(1, f * 2.2); g.strokeStyle = "#1C241F"; g.lineWidth = (c % 2 ? 1.8 : 3) * Math.max(0.35, f); g.beginPath(); g.moveTo(X, Y); g.lineTo(X, Y + alto * (c % 2 ? 0.18 : 0.32)); g.stroke(); if (c % 2 === 0) { g.save(); g.translate(X, Y + alto * 0.66); g.transform(Math.max(0.12, f), -Math.sin(a) * hondo, 0, 1, 0, 0); numero(g, c / 2, 0, 0, alto * 0.5); g.restore(); } }
  g.restore(); g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 2.4; g.beginPath(); g.ellipse(0, 1, r, ry, 0, 0.04, Math.PI - 0.04); g.stroke(); g.strokeStyle = LIMA; g.beginPath(); g.ellipse(0, alto - 1, r, ry, 0, 0.04, Math.PI - 0.04); g.stroke();
  if (flecha) { g.fillStyle = "#FF4A24"; g.strokeStyle = "#5A0F02"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, ry + 7); g.lineTo(-11, ry - 15); g.lineTo(11, ry - 15); g.closePath(); g.fill(); g.stroke(); }
  g.restore();
}

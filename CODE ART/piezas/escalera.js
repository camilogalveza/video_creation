// Una escalera de casa vista de frente, que baja hacia la cámara (pieza). Alguien la baja: la cámara va con él y lo que se mueve es la
// escalera (paso: cuántos escalones lleva bajados; con decimales, a medio camino).
//   const S = escalera({ x: 540, y: 1582, m: 733, paso });   // (x, y): donde pisan sus pies en el escalón de él (k = 0); m: píxeles por metro ahí
//   S.pinta(g, { t, luz });                                   // paredes, escalones y baranda
//   S.p(x, alto, k) → [X, Y, píxeles por metro]               // x en metros desde el centro; alto sobre la huella; k: 1 es el escalón de abajo
//   S.baranda(k) → [X, Y]                                     // por dónde pasa el pasamanos a la altura del escalón k
import * as k_ from "#kit";

const { mez } = k_, { max, min, sin } = Math, H = 0.18, D = 0.28, Z = 3.2, ARRIBA = 13, L = 0.78, BX = 0.62, BY = 0.84;
export function escalera({ x = 540, y = 1582, m = 733, paso = 0, ojo = 0.6, cx = x } = {}) {
  const f = m * Z, Yh = y - ojo * m, P = (X, al, z) => { const s = f / max(0.2, z); return [cx + X * s, Yh + (ojo - al) * s, s]; }, u = ((paso % 1) + 1) % 1, p = (X, al, k) => P(X, -H * (k - u) + al, Z - D * (k - u)), baranda = (k) => p(BX, BY, k);
  const pol = (g, q) => { g.beginPath(); q.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); g.fill(); };
  function pinta(g, { t = 0, luz = 1, noche = 0 } = {}) {
    // al fondo: la pared del descanso, con la luz de una puerta que no se ve
    let d = g.createLinearGradient(0, 0, 0, 1300); d.addColorStop(0, "#0C1E22"); d.addColorStop(0.3, "#16343A"); d.addColorStop(1, "#2A5456"); g.fillStyle = d; g.fillRect(-400, -200, 1900, 2400);
    const top = -ARRIBA, [ax, ay] = p(-L, 0, top), [bx] = p(L, 0, top); k_.brillo(g, bx - 60, ay - 40, 420, "255,190,110", 0.42 * luz);
    // un cuadro en la pared del fondo
    { const [X, Y, s] = p(-0.1, 0.62, top); g.fillStyle = "#0B1719"; g.fillRect(X - 0.3 * s, Y - 0.2 * s, 0.56 * s, 0.4 * s); g.fillStyle = "#B88A4A"; g.fillRect(X - 0.28 * s, Y - 0.18 * s, 0.52 * s, 0.36 * s); g.fillStyle = "#24484A"; g.fillRect(X - 0.25 * s, Y - 0.15 * s, 0.46 * s, 0.3 * s); g.fillStyle = "#7DA06A"; g.beginPath(); g.moveTo(X - 0.25 * s, Y + 0.15 * s); g.lineTo(X - 0.08 * s, Y - 0.06 * s); g.lineTo(X + 0.06 * s, Y + 0.08 * s); g.lineTo(X + 0.13 * s, Y); g.lineTo(X + 0.21 * s, Y + 0.15 * s); g.fill(); g.fillStyle = "#FFC36B"; g.beginPath(); g.arc(X + 0.1 * s, Y - 0.08 * s, 0.03 * s, 0, 6.2832); g.fill(); }
    // la pared de la izquierda, con su zócalo
    const wl = [p(-L, 0, top), p(-L, 4, top), p(-L, 4, 5), p(-L, -0.4, 9)]; d = g.createLinearGradient(-200, 0, ax + 20, 0); d.addColorStop(0, "#3D7471"); d.addColorStop(0.6, "#2B5B5C"); d.addColorStop(1, "#1B4247"); g.fillStyle = d; pol(g, wl);
    d = g.createLinearGradient(0, 0, 0, 900); d.addColorStop(0, "rgba(6,16,20,0.9)"); d.addColorStop(0.55, "rgba(6,16,20,0.42)"); d.addColorStop(1, "rgba(6,16,20,0)"); g.fillStyle = d; g.fillRect(-400, -200, 1900, 1100);
    for (let k = top; k <= 4; k++) { // el zócalo, a dientes como los escalones
      g.fillStyle = "#1A3B3C"; const a = p(-L, 0.16, k - 0.5), b = p(-L, 0.16 - 0, k + 0.5), c = p(-L, -H, k + 0.5), e = p(-L, 0, k - 0.5); pol(g, [a, b, c, e]); }
    // los escalones, de lejos a cerca
    for (let k = top; k <= 5; k++) {
      const q = k - u, zf = Z - D * (q + 0.5), zb = Z - D * (q - 0.5), al = -H * q; if (zf < 0.3) continue; const lej = min(1, max(0, (zf - Z + 1) / 4.4)), A = P(-L, al, zf), B = P(L, al, zf), C = P(L, al - H, zf), E = P(-L, al - H, zf), s = A[2];
      // la huella (se ve si la cámara está por encima)
      if (al < ojo) { const F = P(-L, al, zb), G = P(L, al, zb); d = g.createLinearGradient(0, F[1], 0, A[1]); d.addColorStop(0, k_.mezColor("#8A562C", "#2A1C14", 0.45 * lej)); d.addColorStop(1, k_.mezColor("#DDA468", "#5A3A22", 0.55 * lej)); g.fillStyle = d; pol(g, [F, G, B, A]); g.strokeStyle = "rgba(90,46,16,0.28)"; g.lineWidth = max(1, 0.004 * s); for (let i = 1; i < 5; i++) { const w = i / 5, a = P(-L, al, mez(zf, zb, w)), b = P(L, al, mez(zf, zb, w)); g.beginPath(); g.moveTo(a[0], a[1]); g.bezierCurveTo(mez(a[0], b[0], 0.3), a[1] + 3, mez(a[0], b[0], 0.7), a[1] - 3, b[0], b[1]); g.stroke(); } }
      // la contrahuella
      d = g.createLinearGradient(0, A[1], 0, E[1]); d.addColorStop(0, k_.mezColor("#17393B", "#0C1F23", lej)); d.addColorStop(0.3, k_.mezColor("#3C7773", "#16363A", lej)); d.addColorStop(1, k_.mezColor("#2F625F", "#122C30", lej)); g.fillStyle = d; pol(g, [A, B, C, E]);
      // el filo de madera
      const g0 = 0.032 * s; d = g.createLinearGradient(0, A[1] - 2, 0, A[1] + g0); d.addColorStop(0, k_.mezColor("#F2C48A", "#6B4A30", 0.75 * lej)); d.addColorStop(0.35, k_.mezColor("#C98D52", "#4A311F", 0.75 * lej)); d.addColorStop(1, k_.mezColor("#7C4A22", "#25170E", 0.75 * lej)); g.fillStyle = d; g.fillRect(A[0] - 0.012 * s, A[1] - 2, B[0] - A[0] + 0.024 * s, g0 + 2);
    }
    // la luz de la tarde, que entra por la izquierda y cae sobre los escalones
    g.save(); g.globalCompositeOperation = "screen"; for (const [a, w] of [[-60, 250], [250, 210]]) { d = g.createLinearGradient(a, 560, a + 620, 1750); d.addColorStop(0, "rgba(255,190,110,0)"); d.addColorStop(0.3, `rgba(255,190,110,${0.16 * luz})`); d.addColorStop(1, "rgba(255,170,90,0)"); g.fillStyle = d; g.beginPath(); g.moveTo(a, 560); g.lineTo(a + w, 560); g.lineTo(a + w + 640, 1920); g.lineTo(a + 460, 1920); g.fill(); } g.restore();
    // la baranda: los barrotes y el pasamanos
    for (let k = top; k <= 4; k++) { const a = p(BX, 0, k), b = p(BX, BY, k); if (Z - D * (k - u) < 0.5) continue; const w = 0.026 * a[2]; d = g.createLinearGradient(a[0] - w / 2, 0, a[0] + w / 2, 0); d.addColorStop(0, "#6E8F8C"); d.addColorStop(0.4, "#35524F"); d.addColorStop(1, "#12211F"); g.fillStyle = d; g.fillRect(a[0] - w / 2, b[1], w, a[1] - b[1]); }
    const R = []; for (let k = top; k <= 8; k += 0.5) { const z = Z - D * (k - u); if (z > 0.5) R.push(p(BX, BY, k)); } const lado = (o) => R.map(([a, b, s]) => [a + o * 0.022 * s, b + o * 0.026 * s]);
    for (const [o0, o1, c1, c2] of [[-1.3, 1.5, "#5A3014", "#8A5528"], [-1.15, 0.2, "#C98A4C", "#E0A868"], [-0.9, -0.5, "#F6D2A0", "#FFE6C0"]]) { const a = lado(o0), b = lado(o1).reverse(); d = g.createLinearGradient(R[0][0], R[0][1], R[R.length - 1][0], R[R.length - 1][1]); d.addColorStop(0, k_.mezColor(c1, "#1B1410", 0.6)); d.addColorStop(0.25, c1); d.addColorStop(1, c2); g.fillStyle = d; pol(g, a.concat(b)); }
    if (noche) { g.fillStyle = `rgba(8,14,40,${0.55 * noche})`; g.fillRect(-400, -200, 1900, 2400); }
    d = g.createLinearGradient(0, 0, 0, 620); d.addColorStop(0, "rgba(5,13,16,0.9)"); d.addColorStop(0.75, "rgba(5,13,16,0.55)"); d.addColorStop(1, "rgba(5,13,16,0)"); g.fillStyle = d; g.fillRect(-400, -200, 1900, 820);
  }
  return { pinta, p, baranda };
}

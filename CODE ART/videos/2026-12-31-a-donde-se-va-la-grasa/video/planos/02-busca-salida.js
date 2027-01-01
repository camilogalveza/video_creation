// «No se vuelve músculo, casi no se suda... y por algún lado tiene que salir.»
// El cuerpo de vidrio, enorme, y dentro la bola de oro, que quiere salir. «músculo»: corre por el brazo y lo infla (y no: se
// desinfla). «suda»: sube a la frente y empuja; sale una gota de agua clara con una chispita de oro. «por algún lado»: rebota por
// dentro, del codo a la panza, a la pierna y al hombro. «salir»: se estampa contra la piel de la panza. La cámara se lanza a la
// panza, atraviesa la piel y lo dorado resulta ser un mar de globos (ahí sigue la escena 2).
import * as k from "#kit";
import { v } from "#voz";
import { bola as bolaOro, resplandor } from "#piezas/celulas.js";
import { RUTAS, cuerpoVidrio, enRuta, organos } from "#piezas/organos.js";
import { fondoDentro } from "#piezas/pintura.js";
import { POR_E, Tpiel, caeCasa, caida, estela, golpe, lim, llega, marDeGlobos, ojos, oro, techo } from "../mundo.js";

export const desde = "no";
const { mez, suave, tramo } = k, { PI, abs, atan2, cos, exp, hypot, log, max, min, sin, sqrt } = Math;
const f2 = v.frase(2), T0 = f2.inicio - 0.04, Tmus = f2.t("musculo"), Tsuda = f2.t("suda"), Ty = f2.t("y"), Tsal = f2.t("salir");

// los momentos (los usa sonidos.js)
export const corre = T0 + 0.17, infla = Tmus - 0.05, bombea = Tmus + 0.28, falla = Tmus + 0.6, sube = falla + 0.13, frente = Tsuda - 0.16;
export const empujones = [Tsuda, Tsuda + 0.19, Tsuda + 0.4], resbala = Tsuda + 0.54, suelta = Ty + 0.02;
export const rebotes = [[f2.t("por") + 0.05, 256, -192], [f2.t("algun") + 0.05, -84, -150], [f2.t("lado") + 0.05, 95, 128], [f2.t("tiene") + 0.06, -126, -372], [Tsal + 0.02, 0, -138]];
export const lanza = f2.fin - 0.04;

// ---------------------------------------------------------------- el brazo
const esf = (t) => tramo(t, infla + 0.1, infla + 0.2) * (1 - tramo(t, falla - 0.02, falla + 0.02));
// saca músculo dos veces: afloja un poco y vuelve a apretar, más
const coge = (t) => suave(tramo(t, bombea - 0.1, bombea - 0.01)) * (1 - tramo(t, bombea - 0.01, bombea + 0.04)), otra = (t) => llega(t, bombea - 0.01, 3.4, 8);
const gordo = (t) => { const a = llega(t, infla, 3.6, 8) * (1 + 0.04 * sin(t * 62) * esf(t) - 0.2 * coge(t) + 0.2 * otra(t)), b = tramo(t, falla, falla + 0.17); return max(0, a * (1 - b ** 0.8) + 0.07 * sin(t * 120) * sin(b * PI)); };
function brazo(t) {
  if (t > Ty) { const [r] = rebotes[0], q = golpe(t, r, 2.3, 4.5), w = golpe(t, r + 0.05, 2.5, 4.5); return abs(q) + abs(w) < 0.01 ? undefined : { lado: 1, flex: 0, hombro: 15 + 22 * q, codo: max(-3, 30 * w) }; }
  const F = llega(t, infla - 0.07, 2.5, 9), c = llega(t, falla + 0.03, 2.1, 6.5), q = F * (1 - c); if (abs(q) < 0.004 && t > falla + 0.6) return undefined; if (F <= 0) return undefined;
  return { lado: -1, flex: lim(F * (1 - suave(tramo(t, falla + 0.04, falla + 0.22)))), hombro: 15 + (35 - 7 * coge(t) + 5 * otra(t)) * q + 0.7 * sin(t * 57) * esf(t), codo: max(-4, (128 - 24 * coge(t) + 8 * otra(t)) * q + 1.6 * sin(t * 71) * esf(t)), infla: gordo(t) };
}

// ---------------------------------------------------------------- la bola: dónde está, cómo va de estirada y qué cara pone
const PANZA = [0, -140], R0 = 62;
const VIAS = [[[-14, -707], [0, -570], [8, -490], [104, -410], [204, -384], [256, -192]], [[256, -192], [206, -372], [116, -384], [6, -290], [-84, -150]], [[-84, -150], [-14, -40], [56, 20], [95, 128]], [[95, 128], [80, 30], [14, -130], [-70, -290], [-126, -372]], [[-126, -372], [-96, -270], [0, -138]]];
// lo ancho que cabe en cada sitio: el brazo, el cuello, la cabeza, el muslo
const cabe = (x, y) => min(y > -445 ? mez(99, 36, suave(tramo(abs(x), 150, 214))) : 99, mez(99, 40, exp(-(((y + 512) / 40) ** 2))), mez(99, 47, tramo(-y, 530, 590)), mez(99, 48, tramo(y, -20, 90)));
const LLEGADAS = [suelta, ...rebotes.map((r) => r[0])];
function sitio(t) {
  if (t < corre) return [PANZA[0] + 7 * suave(tramo(t, corre - 0.11, corre - 0.02)), PANZA[1] + 8 * suave(tramo(t, corre - 0.11, corre - 0.02)) + 2 * sin(t * 30)];
  if (t < infla) { const p = enRuta(RUTAS.frente.pancaABrazo, tramo(t, corre, infla) ** 1.25, { lado: -1 }); return [p.x, p.y]; }
  const P = () => RUTAS.frente.pancaABrazo({ lado: -1, ...brazo(t) });
  if (t < sube) { const q = P()[6]; return [q[0], q[1]]; }
  if (t < frente) { const q = P(), u = tramo(t, sube, frente), c = enRuta([q[6], q[5], q[4], [-118, -404], [-46, -440], [-6, -486], [0, -540], [0, -620], [-4, -704]], mez(u, 1 - (1 - u) ** 2, 0.35)); return [c.x, c.y, c.ang]; }
  if (t < suelta) { let x = -4, y = -704 + 14 * golpe(t, frente, 3, 6); for (const e of empujones) { const a = suave(tramo(t, e - 0.11, e - 0.02)) * (1 - tramo(t, e - 0.02, e + 0.03)); y += 9 * a; x -= 13 * a; x += 6 * golpe(t, e, 4, 9); y -= 4 * golpe(t, e, 4, 9); } const d = suave(tramo(t, resbala + 0.02, resbala + 0.2)), s = suave(tramo(t, suelta - 0.12, suelta - 0.02)); return [x - 10 * d, y + 3 * d - 6 * s]; }
  for (let i = 0; i < 5; i++) if (t < LLEGADAS[i + 1]) { const u = tramo(t, LLEGADAS[i] + (i ? 0.025 : 0), LLEGADAS[i + 1]), p = enRuta(VIAS[i], i === 4 ? u ** 1.35 : u); return [p.x, p.y]; }
  const a = exp(-(t - Tsal) * 1.2); return [5 * golpe(t, Tsal + 0.02, 3, 4) + 1.4 * sin(t * 71) * a, -138 + 9 * golpe(t, Tsal + 0.02, 3.6, 4) + 1.4 * sin(t * 83) * a];
}
function bola(t) {
  const [x, y, rumbo] = sitio(t), [xa, ya] = sitio(t - 1 / 90), [xb, yb] = sitio(t + 1 / 90), dx = xb - xa, dy = yb - ya, vel = min(hypot(dx, dy) * 45, rumbo === undefined ? 1e9 : 1800); let r = R0, ang = rumbo ?? atan2(dy, dx), sx = 1, sy = 1;
  // por lo estrecho pasa larga y fina; en vuelo, estirada
  const c = min(r, cabe(x, y)), e = (r / c) ** 1.1 * lim(1 + vel / 7000, 1, 1.35); sx = e; sy = (c / r) / sqrt(lim(1 + vel / 7000, 1, 1.35)); let op = {};
  const aplasta = (q, a) => { sx *= 1 - q; sy *= 1 + 0.55 * q; if (a !== undefined) ang = a; };
  if (t < corre) { const q = suave(tramo(t, corre - 0.12, corre - 0.02)); ang = -PI / 2 - 0.5; sx = 1 - 0.3 * q + 0.03 * sin(t * 24); sy = 1 + 0.22 * q; op = { mira: [mez(0, -0.95, suave(tramo(t, T0 + 0.03, T0 + 0.1))), mez(-0.1, -0.5, suave(tramo(t, T0 + 0.03, T0 + 0.1)))], abre: 1.1, cejas: 0.5 * q }; }
  else if (t < infla) op = { mira: [-0.9, -0.3], abre: 1.1, cejas: 0.5 };
  else if (t < sube) { const q = gordo(t), B = brazo(t); r = 41 + 20 * min(1.3, q); ang = ((B?.hombro ?? 15) * PI) / 180; ang = PI / 2 + ang; sx = 1.16; sy = 0.9; const no = suave(tramo(t, falla - 0.02, falla + 0.1)); op = no > 0.5 ? { mira: [0.3, 0.5], abre: 1.05, cejas: -1 } : { mira: [0.55, -0.45], abre: 1.05, cejas: 0.9, parpado: 0.12 }; }
  else if (t < frente) op = { mira: [cos(ang) * 0.9, sin(ang) * 0.9], abre: 1.1 };
  else if (t < suelta) { r = mez(47, 42, suave(tramo(t, frente, frente + 0.08))); sx = sy = 1; ang = -0.75; let ap = 0; aplasta(0.34 * max(0, golpe(t, frente - 0.02, 3, 7)), -PI / 2); for (const q of empujones) { const a = suave(tramo(t, q - 0.11, q - 0.02)) * (1 - tramo(t, q - 0.02, q + 0.03)), b = exp(-(((t - q - 0.035) / 0.05) ** 2)); sx *= 1 + 0.16 * a - 0.3 * b; sy *= 1 - 0.1 * a + 0.2 * b; ap = max(ap, tramo(t, q - 0.09, q - 0.05) * (1 - tramo(t, q + 0.1, q + 0.14))); } const m = suave(tramo(t, resbala - 0.04, resbala + 0.05)), s = suave(tramo(t, suelta - 0.14, suelta - 0.03)); aplasta(0.22 * s, -PI / 2); op = { mira: [mez(0.7, mez(0.95, 0, s), m), mez(-0.7, mez(0.1 + 0.9 * tramo(t, resbala, Ty), 0.9, s), m)], abre: 1.05, aprieta: ap > 0.5 && m < 0.5 ? 1 : 0, cejas: mez(0.5, mez(-0.9, 0.9, s), m) }; }
  else if (t < Tsal + 0.02) { let b = 0, a; rebotes.slice(0, 4).forEach(([ti], i) => { const q = exp(-(((t - ti - 0.008) / 0.026) ** 2)); if (q > b) { b = q; const p = VIAS[i], n = p.length; a = atan2(p[n - 1][1] - p[n - 2][1], p[n - 1][0] - p[n - 2][0]); } }); if (b > 0.25) { sx = mez(sx, 0.62, b); sy = mez(sy, 1.2 * min(1, c / r + 0.15), b); ang = a; } op = { mira: [lim(cos(ang)), lim(sin(ang))], abre: b > 0.4 ? 0.1 : 1.15, aprieta: b > 0.4 ? 1 : 0, cejas: 0.6 }; }
  else { const q = golpe(t, Tsal + 0.02, 3.3, 4.2), viene = llega(t, Tsal, 3.6, 8); r = mez(R0, 84, viene); ang = 0; sx = 1 + 0.2 * q + 0.016 * sin(t * 66); sy = 1 - 0.2 * q - 0.016 * sin(t * 66); const d = suave(tramo(t, Tsal + 0.17, Tsal + 0.24)), h = suave(tramo(t, Tsal + 0.3, Tsal + 0.37)); op = { mira: [mez(mez(0, 0.8, d), 0, h), mez(mez(0, -0.2, d), -0.05, h)], abre: t < Tsal + 0.12 ? 0.1 : 1.16, aprieta: t < Tsal + 0.12 ? 1 : 0, cejas: -0.55 * h }; }
  return { x, y, r, ang, sx, sy, cara: op, vel };
}

// ---------------------------------------------------------------- la cámara: { e, x, y } del cuerpo de vidrio
const K = { todo: { e: 1.34, x: 560, y: 1540 }, brazo: { e: 1.85, x: 850, y: 1925 }, brazo2: { e: 1.85 * 1.06, x: 300 + 550 * 1.06, y: 1230 + 695 * 1.06 }, frente: { e: 3.3, x: 520, y: 3215 }, lejos: { e: 1.36, x: 540, y: 1545 } };
const entre = (A, B, u) => { const e = A.e * (B.e / A.e) ** u, w = (e - A.e) / (B.e - A.e); return { e, x: mez(A.x, B.x, w), y: mez(A.y, B.y, w) }; };
function camara(t) {
  if (t < infla + 0.06) return entre(K.todo, K.brazo, suave(tramo(t, corre + 0.02, infla + 0.06)));
  if (t < sube) return entre(K.brazo, K.brazo2, suave(tramo(t, infla + 0.06, falla - 0.05)));
  if (t < suelta - 0.08) return entre(K.brazo2, K.frente, suave(tramo(t, sube, frente + 0.06)));
  if (t < lanza) return entre(K.frente, K.lejos, suave(tramo(t, suelta - 0.08, suelta + 0.24)));
  const e = exp(caida(t)) / POR_E, w = tramo(t, lanza, Tpiel - 0.02), py = mez(K.lejos.y - 138 * K.lejos.e, 960, suave(w)); return { e, x: 540, y: py + 138 * e };
}

// ---------------------------------------------------------------- la gota de sudor: agua clara, con una sola chispita de oro
const CAE = [[44, -722], [66, -694], [82, -650], [84, -604], [76, -562], [60, -528]];
function sudor(g, t) {
  if (t < empujones[0] || t > suelta + 0.3) return; const r = 10 * llega(t, empujones[0], 4, 9) + 8 * llega(t, empujones[1], 4, 9) + 12 * llega(t, empujones[2], 3.4, 7), u = tramo(t, resbala, suelta + 0.02) ** 1.7, c = enRuta(CAE, u), libre = max(0, t - suelta - 0.02), y = c.y + 2600 * libre * libre, punta = lim(0.85 * suave(tramo(u, 0, 0.6)) + libre * 5), a = (c.ang - PI / 2) * (1 - lim(libre * 12)) * lim(u * 12);
  // el rastro mojado
  if (u > 0.02) { g.save(); g.lineCap = "round"; g.globalAlpha *= 0.7 * (1 - tramo(t, suelta, suelta + 0.25)); for (const [w, q] of [[11, "rgba(150,210,255,0.12)"], [2.6, "rgba(232,248,255,0.5)"]]) { g.strokeStyle = q; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= 14; i++) { const p = enRuta(CAE, (u * i) / 14); g.lineTo(p.x - 2, p.y); } g.stroke(); } g.restore(); }
  g.save(); g.globalAlpha *= 1 - tramo(t, suelta + 0.16, suelta + 0.3); g.translate(c.x, y); resplandor(g, 0, 0, r * 2.6, 0.55, "110,190,255"); g.rotate(a); const q = 0.12 * golpe(t, empujones[2], 4, 5); g.scale(1 + q, 1 - q);
  const h = r * (1 + 1.1 * punta); g.beginPath(); g.moveTo(0, -h); g.bezierCurveTo(r * mez(0.56, 0.24, punta), -h * mez(1, 0.74, punta), r, -r * 0.56, r, 0); g.bezierCurveTo(r, r * 0.56, r * 0.56, r, 0, r); g.bezierCurveTo(-r * 0.56, r, -r, r * 0.56, -r, 0); g.bezierCurveTo(-r, -r * 0.56, -r * mez(0.56, 0.24, punta), -h * mez(1, 0.74, punta), 0, -h); g.closePath();
  g.save(); g.clip(); let d = g.createRadialGradient(r * 0.12, r * 0.1, 0, 0, 0, r * (1.15 + 1.1 * punta)); d.addColorStop(0, "rgba(214,240,255,0.30)"); d.addColorStop(0.55, "rgba(150,208,255,0.38)"); d.addColorStop(0.84, "rgba(92,172,252,0.66)"); d.addColorStop(1, "rgba(52,122,226,0.85)"); g.fillStyle = d; g.fillRect(-r * 2, -h * 1.1, r * 4, h * 1.1 + r * 1.2);
  d = g.createLinearGradient(-r * 0.55, -r * 0.95, r * 0.15, r * 0.2); d.addColorStop(0, `rgba(14,56,140,${0.5 - 0.34 * punta})`); d.addColorStop(1, "rgba(14,56,140,0)"); g.fillStyle = d; g.fillRect(-r * 2, -h * 1.1, r * 4, h * 1.1 + r);
  d = g.createRadialGradient(r * 0.3, r * 0.48, 0, r * 0.3, r * 0.48, r * 0.8); d.addColorStop(0, "rgba(250,254,255,0.95)"); d.addColorStop(0.4, "rgba(206,236,255,0.55)"); d.addColorStop(1, "rgba(170,220,255,0)"); g.fillStyle = d; g.fillRect(-r * 2, -r, r * 4, r * 2.2);
  g.lineWidth = r * 0.16; g.strokeStyle = "rgba(226,246,255,0.5)"; g.beginPath(); g.arc(0, 0, r * 0.9, -0.5, 1.5); g.stroke(); g.restore();
  g.lineWidth = r * 0.03; g.strokeStyle = "rgba(214,238,255,0.75)"; g.stroke(); d = g.createRadialGradient(0, 0, 0, 0, 0, 1); d.addColorStop(0, "rgba(255,255,255,1)"); d.addColorStop(0.55, "rgba(255,255,255,0.9)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.save(); g.translate(-r * 0.4, -r * 0.38); g.rotate(0.62); g.scale(r * 0.19, r * 0.36); g.fillStyle = d; g.fillRect(-1, -1, 2, 2); g.restore(); g.save(); g.translate(-r * 0.1, -r * 0.7); g.scale(r * 0.1, r * 0.08); g.fillStyle = d; g.fillRect(-1, -1, 2, 2); g.restore();
  // la chispita de oro
  const s = llega(t, empujones[2] + 0.02, 3, 7); if (s > 0) { g.rotate(-a); const x = r * 0.12 + r * 0.1 * sin(t * 5), yy = r * 0.16 + r * 0.1 * cos(t * 6.3), R = r * 0.14 * s, br = 0.7 + 0.3 * sin(t * 24); resplandor(g, x, yy, R * 5, 0.95 * br, "255,186,40"); bolaOro(g, x, yy, R, "grasa", 1); g.globalCompositeOperation = "screen"; for (const [f, l] of [[0.25, 3.4], [0.25 + PI / 2, 2.5]]) { g.save(); g.translate(x, yy); g.rotate(f); g.scale(R * l * br, R * 0.2); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, "rgba(255,248,214,1)"); q.addColorStop(1, "rgba(255,206,90,0)"); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); } }
  g.restore();
}

// ---------------------------------------------------------------- los golpes en la piel: un aro de luz que corre por el vidrio
const GOLPES = [[infla + 0.02, -255, -330, 0.5], [frente, 0, -742, 0.7], ...empujones.map((t) => [t + 0.02, 30, -730, 0.6]), ...rebotes.map(([t, x, y], i) => [t, x + [26, -46, 40, -40, 0][i], y + [20, 0, 26, -44, 0][i], i === 4 ? 1.5 : 1])];
function aros(g, t, dentro) { for (const [ti, x, y, q] of GOLPES) { const u = (t - ti) / (0.34 + 0.1 * q); if (u < 0 || u > 1) continue; const e = 1 - (1 - u) ** 2.2, R = 30 + 150 * q * e; if (!dentro) continue; resplandor(g, x, y, 140 * q, 0.95 * (1 - u) ** 2, "255,214,130"); g.save(); g.globalCompositeOperation = "screen"; g.globalAlpha *= (1 - u) ** 1.3; const c = g.createRadialGradient(x, y, 0, x, y, R * 1.25), n = R * 1.25, a = (v) => lim((R - v) / n); c.addColorStop(0, "rgba(120,230,255,0)"); c.addColorStop(a(R * 0.55), "rgba(120,230,255,0.02)"); c.addColorStop(a(R * 0.16), "rgba(150,240,255,0.5)"); c.addColorStop(a(0), "rgba(240,255,250,0.85)"); c.addColorStop(a(-R * 0.1), "rgba(200,255,120,0.35)"); c.addColorStop(1, "rgba(200,255,120,0)"); g.fillStyle = c; g.beginPath(); g.arc(x, y, n, 0, 6.28); g.fill(); g.restore(); } }

function cara(t, b) {
  if (t < falla) { const m = suave(tramo(t, corre, infla)); return { al: 0.85, mira: [-0.9 * m, mez(0.9, 0.55, m)], animo: mez(0.5, 1, tramo(t, infla, infla + 0.1)) }; }
  if (t < suelta) { const c = suave(tramo(t, sube + 0.12, frente)), d = suave(tramo(t, resbala - 0.02, resbala + 0.1)), baja = tramo(t, resbala, suelta); return { al: mez(0.85, 0.5, c), mira: [mez(mez(-0.9, 0.05, c), 0.95, d), mez(mez(0.55, 0.55, c), mez(0.4, 1, baja), d)], animo: mez(mez(1, -1, suave(tramo(t, falla, falla + 0.12))), 0.1, c), abre: max(...empujones.map((e) => 0.55 * tramo(t, e - 0.06, e - 0.02) * (1 - tramo(t, e + 0.12, e + 0.2)))) }; }
  const g1 = max(...rebotes.map(([ti, , ], i) => (t > ti ? exp(-(t - ti) * (i === 4 ? 3.2 : 9)) : 0))); return { al: 0.85 * (1 - tramo(t, lanza, lanza + 0.2)), mira: [lim(b.x / 120, -1, 1), lim((b.y + 640) / 260, -1, 1)], animo: -0.3, abre: 0.85 * g1 };
}

export function dibuja(g, t) {
  const c = camara(t), b = bola(t), z = log(c.e / 1.3), dive = t > lanza, w = dive ? tramo(t, Tpiel - 0.16, Tpiel + 0.06) : 0;
  let jx = 0, jy = 0; rebotes.forEach(([ti, x, y], i) => { const q = golpe(t, ti, 4.2, 8) * (i === 4 ? 1.3 : 1); jx += q * [13, -12, 7, -11, 0][i]; jy += q * [3, 2, 12, -10, 10][i]; }); jy += 5 * golpe(t, frente, 4, 8); for (const e of empujones) { jx += 5 * golpe(t, e, 5, 11); jy -= 7 * golpe(t, e, 5, 11); }
  if (w < 1) {
    g.save(); g.translate(540, 960); const s = 1.04 + 0.1 * z; g.scale(s, s); g.translate(-540 + (c.x - 540) * 0.06, -960); fondoDentro(g, t, { foco: [540, 900], fuerza: 1 }); g.restore();
    const X = c.x + jx, Y = c.y + jy, B = brazo(t), al = 1 - tramo(log(c.e), log(4.5), log(11)) * (dive ? 1 : 0), cola = []; if (b.vel > 500 && !(t > infla && t < sube) && t < Tsal) for (let i = 10; i >= 0; i--) cola.push(sitio(t - i * 0.011));
    resplandor(g, X + b.x * c.e, Y + b.y * c.e, 430 * c.e ** 0.7, 0.4 * (1 - w), "255,150,30");
    cuerpoVidrio(g, { x: X, y: Y, e: c.e, al, t, brazo: B, cara: cara(t, b), dentro: (g) => { organos(g, { t, al: 0.3, aire: 0.4 + 0.2 * sin(t * 2.4) }); estela(g, cola, min(b.r, cabe(b.x, b.y)) * 0.9); if (!(t > infla + 0.03 && t < sube)) oro(g, { ...b, cara: false, t, halo: 1.1 }); aros(g, t, true); } });
    g.save(); g.translate(X, Y); g.scale(c.e, c.e); const fuera = dive ? 0 : t < corre ? 0.5 : t > frente && t < suelta ? 0.6 * tramo(t, frente, frente + 0.1) : t > Tsal + 0.02 ? 0.5 * tramo(t, Tsal + 0.02, Tsal + 0.1) : 0; if (fuera) oro(g, { ...b, cara: false, t, al: fuera, halo: 0 }); if (dive) oro(g, { ...b, cara: false, t, al: mez(0.5, 1, tramo(t, lanza, lanza + 0.12)) }); sudor(g, t);
    g.save(); g.globalAlpha *= 1 - tramo(t, Tpiel - 0.2, Tpiel - 0.08); g.translate(b.x, b.y); g.rotate(b.ang); g.scale(mez(1, b.sx, 0.6), mez(1, b.sy, 0.6)); g.rotate(-b.ang); ojos(g, min(b.r, cabe(b.x, b.y) * 1.12), b.cara); g.restore(); g.restore();
  }
  if (dive && t > Tpiel - 0.16) {   // dentro de lo dorado: el mar de globos, del tamaño que toca
    const R = b.r * c.e * 1.02, a = suave(w); g.save(); if (R < 1250) { g.beginPath(); g.arc(c.x + b.x * c.e, c.y + b.y * c.e, R, 0, 6.28); g.clip(); } g.globalAlpha *= a; marDeGlobos(g, t, {}); caeCasa(g, t); g.restore();
  }
  if (dive) {   // la piel: un aro de vidrio que se abre y pasa de largo
    const q = tramo(t, lanza + 0.1, Tpiel + 0.1); if (q > 0 && q < 1) { const R = b.r * c.e * (1.2 + 0.35 * q) + 60 * q, a = sin(q * PI) ** 0.7; g.save(); g.globalCompositeOperation = "screen"; for (const [o, l, al, col] of [[0, 150, 0.16, "120,220,255"], [30, 60, 0.3, "150,240,255"], [-26, 26, 0.4, "200,255,110"], [8, 7, 0.95, "255,255,255"]]) { g.lineWidth = l * (0.4 + q); g.strokeStyle = `rgba(${col},${al * a})`; g.beginPath(); for (let i = 0; i <= 60; i++) { const f = (i / 60) * 6.2832, ro = (R + o * (1 + q)) * (1 + 0.025 * sin(3 * f + t * 9) + 0.014 * sin(7 * f - t * 13)); g.lineTo(540 + cos(f) * ro, 960 + sin(f) * ro * 1.06); } g.closePath(); g.stroke(); } g.restore(); }
    const vel = tramo(t, lanza + 0.08, lanza + 0.22) * (1 - tramo(t, Tpiel + 0.02, Tpiel + 0.2)); if (vel > 0) { const r = k.azar(33); g.save(); g.globalCompositeOperation = "screen"; g.lineCap = "round"; for (let i = 0; i < 70; i++) { const f = r() * 6.28, s = (r() + (t - lanza) * (2.4 + r())) % 1, d = 60 + 1150 * s * s, l = (30 + 190 * s) * vel; g.strokeStyle = `rgba(${i % 3 ? "255,206,110" : "170,240,255"},${0.5 * vel * s})`; g.lineWidth = 1.5 + 5 * s; g.beginPath(); g.moveTo(540 + cos(f) * d, 960 + sin(f) * d); g.lineTo(540 + cos(f) * (d + l), 960 + sin(f) * (d + l)); g.stroke(); } g.restore(); }
  }
  // al otro lado, la luz dorada deslumbra un instante
  if (dive) { const q = suave(tramo(t, Tpiel - 0.2, Tpiel - 0.05)) * (1 - suave(tramo(t, Tpiel - 0.02, Tpiel + 0.26))); if (q > 0) { const d = g.createRadialGradient(540, 980, 0, 540, 980, 1250); d.addColorStop(0, `rgba(255,226,140,${0.95 * q})`); d.addColorStop(0.4, `rgba(255,178,44,${0.9 * q})`); d.addColorStop(1, `rgba(150,74,6,${0.85 * q})`); g.fillStyle = d; g.fillRect(0, 0, 1080, 1920); } }
  // arriba, calma para los subtítulos
  if (dive) techo(g, suave(tramo(t, Tpiel - 0.22, Tpiel - 0.1)), 1 - suave(tramo(t, Tpiel + 0.06, Tpiel + 0.34)));
}

// «Pero no puede salir cuando quiera: los dos planetas solo quedan a mano cada dos años. Por eso el primer viaje, sin
// personas, sería a finales de 2028.»
// Otro sitio (corte en «Pero»): el Sol, la Tierra y Marte vistos desde arriba, con sus órbitas. Abajo, el año.
// - «no puede salir cuando quiera»: Marte va por detrás de la Tierra; un camino rojo sale de la Tierra y llega a la
//   órbita de Marte donde Marte no está; se apaga.
// - «los dos planetas solo quedan a mano»: el tiempo corre: los planetas giran deprisa y el año pasa de 2027 a 2028.
// - «cada dos años»: frenan justo cuando Marte va un poco por delante: el camino azul sale de la Tierra y llega a
//   donde estará Marte.
// - «Por eso el primer viaje, sin personas»: la nave (sin luz en las ventanas) sale por el camino.
// - «finales de 2028»: el año se queda en 2028 y brilla; la nave llega a Marte. Antes del corte, quieto.
import * as k from "#kit";
import { v } from "#voz";
import { nave, marte } from "../mundo.js";

export const desde = "pero";

const { suave, tramo, mez } = k;
const f5 = v.frase(5), f6 = v.frase(6);
const T0 = f5.inicio, Tquiera = f5.t("quiera"), Tlos = f5.t("los"), Tanos = f5.t("anos"), Tpor = f6.t("por"), T2028 = f6.t("2028"), Tfin = v.frase(7).inicio;
const SX = 540, SY = 900, RT = 225, RM = 342;
const PER_M = 1.88, SIN = 1 / (1 - 1 / PER_M); // el periodo de Marte y cada cuánto se repite la ventana (~2,14 años)
const TRANS = 0.71;                             // lo que dura el viaje, en años

// el tiempo de los planetas (años desde la ventana de 2028): antes, despacio; corre en «los…años»; el viaje, en la frase 6
const tau = (t) => {
  const a = -0.55 * SIN + 0.12 * tramo(t, T0, Tlos); // empieza después de la ventana anterior: Marte, por detrás
  const corre = (0.55 * SIN - 0.12) * suave(tramo(t, Tlos - 0.1, Tanos + 0.1));
  const viaje = TRANS * suave(tramo(t, Tpor + 0.2, T2028 + 0.6));
  return a + corre + viaje;
};
const TH0 = -Math.PI * 0.25;                           // dónde sale la nave (la Tierra en la ventana)
const angT = (tt) => TH0 - 2 * Math.PI * tt;           // giran en el sentido de las agujas del reloj, vistos así
const ADEL = (44 * Math.PI) / 180;                     // en la ventana, Marte va 44° por delante
const angM = (tt) => TH0 - ADEL - (2 * Math.PI * tt) / PER_M;
const pos = (r, a) => [SX + r * Math.cos(a), SY + r * Math.sin(a)];
// el camino de la ventana: media elipse de la órbita de la Tierra a la de Marte
const A = (RT + RM) / 2, E = (RM - RT) / (RM + RT);
const camino = (u, th0 = TH0) => { const nu = Math.PI * u, r = (A * (1 - E * E)) / (1 + E * Math.cos(nu)); return pos(r, th0 - nu); };
const año = (tt) => 2028.92 + tt;

const cielo = k.cielo(33, 1500, [0, 0, 0], 600, 0), CAM = k.mira([0, 0, 30], [0, 0, 0]);

function linea(g, f, u0, u1, color, ancho, al, raya = null) {
  if (al <= 0.01 || u1 <= u0) return;
  g.save(); g.globalAlpha *= al; g.strokeStyle = color; g.lineWidth = ancho; g.lineCap = "round";
  if (raya) g.setLineDash(raya);
  g.beginPath();
  for (let i = 0; i <= 60; i++) { const [x, y] = f(u0 + ((u1 - u0) * i) / 60); i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.stroke(); g.restore();
}

// la cámara: cerca de la Tierra al empezar; se aleja mientras corre el tiempo; sigue a la nave de cerca; se aleja
// para ver la llegada a Marte, y reposa
const vía = (t) => Math.pow(suave(tramo(t, Tpor + 0.2, T2028 + 0.6)), 1.7); // la nave va por detrás de Marte todo el camino
function vista(t) {
  const [ex, ey] = pos(RT, angT(tau(t)));
  let fx = mez(SX, ex, 0.55), fy = mez(SY, ey, 0.55), Z = 1.45;
  const u1 = suave(tramo(t, Tlos - 0.2, Tlos + 0.8));
  fx = mez(fx, SX, u1); fy = mez(fy, SY, u1); Z = mez(Z, 1.0, u1);
  const [nx, ny] = camino(vía(t)), u2 = suave(tramo(t, Tpor - 0.1, Tpor + 0.9)) * (1 - suave(tramo(t, T2028 - 0.2, T2028 + 0.7)));
  fx = mez(fx, nx, u2); fy = mez(fy, ny, u2); Z = mez(Z, 1.9, u2);
  return { fx, fy, Z };
}

export function dibuja(g, t) {
  const vi = vista(t), cam = k.mira([(vi.fx - SX) * 0.004, -(vi.fy - SY) * 0.004, 30 / vi.Z], [(vi.fx - SX) * 0.004, -(vi.fy - SY) * 0.004, 0]);
  const vt = vista(t - 1 / 60), antes = k.mira([(vt.fx - SX) * 0.004, -(vt.fy - SY) * 0.004, 30 / vt.Z], [(vt.fx - SX) * 0.004, -(vt.fy - SY) * 0.004, 0]);
  k.fondo(g, cam); k.estrellas(g, cam, antes, cielo, 0.8);
  const tt = tau(t);
  g.save(); g.translate(540, 900); g.scale(vi.Z, vi.Z); g.translate(-vi.fx, -vi.fy);
  // las órbitas
  g.save(); g.strokeStyle = "rgba(150,190,255,0.28)"; g.lineWidth = 3;
  g.beginPath(); g.arc(SX, SY, RT, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = "rgba(255,150,110,0.28)"; g.beginPath(); g.arc(SX, SY, RM, 0, Math.PI * 2); g.stroke();
  g.restore();
  // el Sol
  k.estrella(g, "amarilla", SX, SY, 95, t * 0.15, 0);
  // el camino que no llega (desde donde está la Tierra al decir «quiera»)
  const intento = tramo(t, f5.t("no") - 0.1, Tquiera + 0.2), apaga = 1 - tramo(t, Tlos - 0.3, Tlos + 0.2);
  if (intento > 0 && apaga > 0) {
    const th = angT(tau(f5.t("no") - 0.1));
    linea(g, (u) => camino(u, th), 0, suave(intento), "rgb(255,90,80)", 7, apaga, [22, 16]);
    if (intento >= 1) {
      const [x, y] = camino(1, th);
      k.brillo(g, x, y, 120, "roja", apaga * 0.8);
      g.save(); g.globalAlpha *= apaga; g.strokeStyle = "rgb(255,90,80)"; g.lineWidth = 9; g.lineCap = "round";
      g.beginPath(); g.moveTo(x - 22, y - 22); g.lineTo(x + 22, y + 22); g.moveTo(x + 22, y - 22); g.lineTo(x - 22, y + 22); g.stroke(); g.restore();
    }
  }
  // el camino de la ventana: aparece en «años» y se queda
  const sale = suave(tramo(t, Tanos - 0.35, Tanos + 0.35));
  linea(g, camino, 0, sale, "rgb(120,225,255)", 8, 0.9, [26, 16]);
  if (sale > 0) k.brillo(g, ...camino(sale), 110, "cian", 0.8 * (1 - tramo(t, Tanos + 0.35, Tanos + 0.7)));
  // donde estará Marte cuando llegue la nave: un círculo de puntos al final del camino
  const cita = tramo(t, Tanos + 0.1, Tanos + 0.4) * (1 - tramo(t, T2028 + 0.3, T2028 + 0.6));
  if (cita > 0) {
    const [cx, cy] = camino(1);
    g.save(); g.globalAlpha *= cita; g.strokeStyle = "rgba(255,160,120,0.9)"; g.lineWidth = 5; g.setLineDash([12, 10]);
    g.beginPath(); g.arc(cx, cy, 58, 0, Math.PI * 2); g.stroke(); g.restore();
  }
  // los planetas
  const [ex, ey] = pos(RT, angT(tt)), [mx, my] = pos(RM, angM(tt));
  k.tierra(g, ex, ey, 46, t * 0.1, SX - ex, SY - ey);
  marte(g, mx, my, 40, t * 0.05, SX - mx, SY - my);
  // la nave: sale de la Tierra en «Por eso» y llega a Marte con el año
  const via = vía(t);
  if (t > Tpor) {
    const [nx, ny] = camino(via), [ax, ay] = camino(Math.min(1, via + 0.01)), [bx2, by2] = camino(Math.max(0, via - 0.01));
    const ang = Math.atan2(ax - bx2, -(ay - by2));
    const al = tramo(t, Tpor, Tpor + 0.25) * (1 - tramo(t, T2028 + 0.5, T2028 + 0.8));
    const H = 210 * (1 - 0.6 * tramo(t, T2028 + 0.3, T2028 + 0.8));
    g.save(); g.globalAlpha = al;
    nave(g, nx - Math.sin(ang) * H / 2, ny + Math.cos(ang) * H / 2, H, ang, { tanque: 1 - 0.5 * via, ventanas: true, vacias: true, t });
    g.restore();
    if (t > T2028 + 0.5) k.brillo(g, mx, my, 220, "naranja", 0.7 * k.pulso(t, T2028 + 0.75, 0.2));
  }
  g.restore();
  // el año, abajo
  const yr = Math.floor(año(tt) + 1e-6), brilla = k.pulso(t, T2028 + 0.1, 0.25);
  k.pastilla(g, 540, 1380, String(Math.min(2028, yr)), "", brilla > 0.3 ? "255,235,140" : "255,255,255", 1, 96 + 10 * brilla);
}

// Para el sonido: el intento que falla, cuando frena en la ventana, la salida y la llegada.
export const momentos = { falla: Tquiera + 0.2, ventana: Tanos, sale: Tpor + 0.2, llega: T2028 + 0.6 };

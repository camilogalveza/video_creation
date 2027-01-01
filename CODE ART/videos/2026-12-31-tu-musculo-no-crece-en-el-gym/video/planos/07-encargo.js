// «Así que en el gym no construyes músculo: lo encargas. Lo construyes en la mesa y en la cama.» (37,26-43,42)
// El brazo de vidrio levanta la pesa y adentro el obrero, sentado en sus ladrillos, dice que no. Corte: él, detrás del mostrador, baja la
// mancuerna como un sello, ¡pum!, y el pedido sale volando hecho luz. La cámara lo persigue, de barrido en barrido: en la mesa, un bocado
// y el brazo le crece; en la cama, dormido, le crece otro poco.
import * as k from "#kit";
import { v } from "#voz";
import { brazo } from "#piezas/extremidades.js";
import { cama, cobija, noche } from "#piezas/cama.js";
import { bola, rayitas } from "#piezas/biceps.js";
import { plato, tenedorGrande } from "#piezas/comida.js";
import { alcanzaFrente, CARAS, LOOKS, mezCara, persona, POSES as P2, simbolo } from "#piezas/persona.js";
import { mancuerna } from "#piezas/pesas.js";
import { golpe, gymBorroso, lim, llega } from "../mundo.js";
import { bicho, ladrillo, palita, sello } from "../obra.js";
import { mesa } from "./05-ladrillos.js";

const { mez, suave, tramo } = k, { sin, cos, exp, min, max, PI } = Math, Q = v.frase(9), FIN = v.frase(10).inicio - 0.02;
const Tno = Q.t("no"), Tenc = Q.t("encargas"), Tmostra = Q.t("lo") - 0.34, Tcon2 = Q.t("construyes", 2), Tmesa = Q.t("mesa"), Tcama = Q.t("cama"), B1 = Q.t("lo", 2) - 0.02, B2 = Q.t("y") - 0.1;
export const desde = () => Q.inicio - 0.02;
// los momentos (los usa sonidos.js)
export const vidrio = Tno - 0.1, niega = [Tno + 0.02, Tno + 0.2, Tno + 0.38], sube = Tmostra + 0.12, sella = Tenc + 0.02, vuela = Tenc + 0.56, barridos = [B1, B2], crece = [Tcon2 + 0.12, Tmesa + 0.1, Tcama + 0.02], muerde = Tmesa - 0.04, corte = Tmostra;

function aburrido(g, t) {
  const u = tramo(t, desde(), Tmostra), vid = suave(tramo(t, vidrio, vidrio + 0.2)), s = k.claves([[0, 0.2], [0.34, 0], [0.84, 1], [1, 0.95]])(u), tb = sin(t * 57) * s;
  gymBorroso(g, t, { z: 1.03 + 0.05 * u, y: -8 * s }); brazo(g, { x: -70, y: 812 + tb, e: 1.5, giro: 20 - 2 * s, codo: mez(90, 121, s) + 0.7 * tb, biceps: mez(1.62, 1.84, s), piel: 1 - vid, t, agua: false, tiembla: { fase: t * 6, fuerza: 0.14 * s }, pecho: () => {}, dentro: (c, P) => {
    const { x, y } = P.biceps, e = 1.0, nie = t > niega[0] - 0.05 && t < niega[2] + 0.3 ? sin((t - niega[0]) * 17) : 0, hom = llega(t, Tno + 0.72, 3, 7) * (1 - suave(tramo(t, Tno + 1.05, Tno + 1.25))); const d = c.createRadialGradient(x, y, 20, x, y, 330); d.addColorStop(0, "rgba(255,206,160,0.5)"); d.addColorStop(1, "rgba(120,20,30,0.25)"); c.fillStyle = d; c.fillRect(x - 400, y - 340, 800, 680);
    for (const [a, b] of [[-62, 150], [58, 150], [-2, 98]]) ladrillo(c, x + 14 + a, y + b, 1.24); bicho(c, "obrero", { x: x + 14, y: y + 70, e: e * 1.02, t, cara: { de: "aburrido", parpado: mez(0.56, 0.34, vid) }, mira: [nie * 0.95, 0], inclina: 0.1 * nie, manoI: hom > 0.05 ? [mez(44, -126, hom), mez(-118, -150, hom)] : [44, -118], manoD: hom > 0.05 ? [mez(-44, 126, hom), mez(-104, -150, hom)] : [-44, -104], codoI: 1, codoD: -1, atrasI: false, atrasD: false, pieI: [-44, 24], pieD: [44, 24], gorro: [nie * 7, 0, nie * 0.05] });
  } });
}
// el pedido: una hoja con un brazo dibujado, unas rayas y el sello
function hoja(g, sellado) {
  g.fillStyle = "rgba(20,8,0,0.4)"; k.redondo(g, -142, -186, 300, 392, 10); g.fill(); const d = g.createLinearGradient(-150, -196, 150, 196); d.addColorStop(0, "#FFFFFF"); d.addColorStop(1, "#E9E2CF"); g.fillStyle = d; k.redondo(g, -150, -196, 300, 392, 10); g.fill(); g.fillStyle = "#12251A"; k.redondo(g, -150, -196, 300, 54, 10); g.fill(); g.fillStyle = "#C8FF3E"; k.redondo(g, -128, -178, 120, 18, 9); g.fill();
  g.strokeStyle = "#C9BFA6"; g.lineWidth = 9; g.lineCap = "round"; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-122, -104 + i * 32); g.lineTo(i % 2 ? 40 : 118, -104 + i * 32); g.stroke(); }
  if (sellado > 0) { g.save(); g.translate(8, 104); g.rotate(-0.12); g.scale(1 + 0.5 * (1 - sellado), 1 + 0.5 * (1 - sellado)); g.globalAlpha = min(1, sellado * 2); g.strokeStyle = "#7DB800"; g.lineWidth = 11; k.redondo(g, -126, -64, 252, 128, 22); g.stroke(); simbolo(g, 0, 0, 190, "#7DB800"); g.restore(); }
}
const HX = 640;
function mostrador(g, t) {
  const sac = t > sella ? exp(-(t - sella) * 6) : 0, z = 1.02 + 0.06 * tramo(t, Tmostra, sella) + 0.05 * sac, e = 1.1, Y = 1462; gymBorroso(g, t, { z: 1.06, y: 10 });
  g.save(); g.translate(540 + 16 * sac * sin(t * 88), 1100 + 24 * sac * sin(t * 97)); g.scale(z, z); g.translate(-540, -1100);
  const su = k.claves([[Tmostra, 0.25], [sube + 0.18, 1.0], [sella - 0.12, 1.06], [sella, 0], [sella + 0.16, 0], [sella + 0.44, 0.5], [B1, 0.46]])(t), ap = golpe(t, sella, 4, 6), pose = { ...P2.frente.dePie(), torso: mez(4, -2, lim(su)), cabeza: mez(5, -3, lim(su)), y: 26 * (1 - lim(su)) * (t > sella - 0.1 ? 1 : 0) + 10 * ap, gira: [0.16, mez(0.34, 0.02, lim(su))], hombros: [0, 24 * lim(su)] };
  pose.brazos = [alcanzaFrente(pose, 0, [-236, -96], { mano: "apoyada", m: 30 }), alcanzaFrente(pose, 1, [mez(196, 262, lim(su)), mez(-236, -664, su)], { mano: "puno", codo: 1, biceps: 0.5, m: mez(-4, 4, lim(su)) })];
  const c = t < sella - 0.1 ? mezCara({ ...CARAS.serio, mira: [0.3, 0.6] }, { ...CARAS.esfuerzo, mira: [0.35, 0.7] }, lim(su)) : mezCara({ ...CARAS.esfuerzo, mira: [0.3, 0.8] }, { ...CARAS.sonrisaGrande, mira: [0.15, 0.2] }, suave(tramo(t, sella + 0.22, sella + 0.46)));
  // el mostrador y la hoja van entre el cuerpo y el brazo: primero él, luego la mesa, y el brazo otra vez encima
  let pesa; const baja = (h, m) => mancuerna(h, { x: m.x, y: m.y, e: 0.8, ang: m.ang }); persona(g, { x: 500, y: Y, e, t, cara: c, pose, agarra: { der: (h, m) => { pesa = m; baja(h, m); } } });
  const my = 1206 + 5 * ap; let d = g.createLinearGradient(0, my, 0, my + 250); d.addColorStop(0, "#B9824E"); d.addColorStop(1, "#7C4A26"); g.fillStyle = d; g.beginPath(); g.moveTo(-200, my); g.lineTo(1280, my); g.lineTo(1400, my + 232); g.lineTo(-320, my + 232); g.fill(); for (let i = 0; i < 6; i++) { g.strokeStyle = "rgba(60,26,6,0.22)"; g.lineWidth = 3; g.beginPath(); g.moveTo(-320, my + 22 + i * 38); g.bezierCurveTo(300, my + 12 + i * 40, 700, my + 34 + i * 38, 1400, my + 20 + i * 39); g.stroke(); } d = g.createLinearGradient(0, my + 232, 0, 2000); d.addColorStop(0, "#5A3217"); d.addColorStop(0.06, "#3B1F0D"); d.addColorStop(1, "#150A04"); g.fillStyle = d; g.fillRect(-320, my + 232, 1800, 900); g.fillStyle = "rgba(200,255,62,0.8)"; g.fillRect(-320, my + 230, 1800, 5); g.fillStyle = "rgba(255,230,190,0.35)"; g.fillRect(-320, my - 2, 1800, 5);
  const fu = tramo(t, vuela, B1), hx = HX + 900 * fu ** 2.2, hy = my + 128 - 12 * ap - 460 * fu ** 1.6; g.save(); g.translate(hx, hy); g.rotate(-0.06 - 0.5 * fu); g.transform(1.22, 0, -0.16 * (1 - fu), 1.22 * mez(0.56, 1, fu), 0, 0); hoja(g, t > sella ? suave(tramo(t, sella, sella + 0.1)) : 0); g.restore(); const gl = t > sella ? 0.5 * exp(-(t - sella) * 3) + suave(tramo(t, vuela - 0.24, vuela + 0.1)) : 0; if (gl > 0) { k.brillo(g, hx, hy + 30 * (1 - fu), 430, "200,255,62", 0.85 * min(1, gl)); k.brillo(g, hx, hy + 30 * (1 - fu), 170, "250,255,210", 0.9 * min(1, gl) * fu); }
  // el brazo del sello, encima de la mesa
  if (pesa) { g.save(); g.beginPath(); g.rect(-400, my - 3, 2000, 900); g.clip(); baja(g, pesa); g.restore(); }
  if (sac > 0.02) { for (const [q, w] of [[1, 16], [0.7, 8]]) { const r = 40 + 560 * tramo(t, sella, sella + 0.34) * q; g.strokeStyle = `rgba(214,255,110,${0.8 * (1 - tramo(t, sella, sella + 0.34))})`; g.lineWidth = w; g.beginPath(); g.ellipse(HX, my + 140, r, r * 0.42, 0, 0, 6.2832); g.stroke(); } }
  g.restore();
}
// el brazo que construye: la luz y las sombras de los obreros, dentro del bíceps
let SOMB = []; const sombra = (f) => (SOMB[f] ??= (() => { const o = sello("obrero", { manoD: [mez(150, 130, sin((f / 6) * PI)), mez(-250, -60, sin((f / 6) * PI))], codoD: -1, punoD: 1, enManoD: palita, inclina: 0.24 * sin((f / 6) * PI) }, 120), c = k.lienzo(o.w, o.h), q = c.getContext("2d"); q.drawImage(o.c, 0, 0); q.globalCompositeOperation = "source-in"; q.fillStyle = "#06302E"; q.fillRect(0, 0, o.w, o.h); k.fijar(c); return { ...o, c }; })());
// el bíceps hecho una bola, con la obra encendida por dentro: dos sombras que martillan a destiempo
function obraEn(g, r, p, t) {
  const G = gordo(t), tb = 0.93 + 0.07 * sin(t * 31), cr = [...crece].reverse().find((q) => t > q); if (p > 0) k.brillo(g, mez(r.hombro[0].x ?? r.hombro[0][0], r.codo[0].x ?? r.codo[0][0], 0.68), (r.hombro[0].y ?? r.hombro[0][1]) - 30 * r.e, 250 * r.e, "40,225,200", 0.5 * p * tb);
  const b = bola(g, r, { G, piel: LOOKS.codigo.piel, t, dentro: p <= 0 ? null : (h, H, L) => {
    h.globalAlpha *= min(1, p); const d = h.createRadialGradient(0, -H * 0.5, 2, 0, -H * 0.46, max(H, L) * 0.96); d.addColorStop(0, `rgba(255,252,206,${tb})`); d.addColorStop(0.5, `rgba(150,250,206,${0.92 * tb})`); d.addColorStop(0.86, "rgba(40,190,172,0.5)"); d.addColorStop(1, "rgba(40,190,172,0)"); h.fillStyle = d; h.fillRect(-2 * L, -1.4 * H, 4 * L, 1.4 * H + 50); const E = 0.62 * H / 140;
    for (const [dx, f, s] of [[-62, 0, 1], [62, 0.5, -1]]) { const o = sombra(Math.floor(((t / 0.42 + f) % 1) * 6)); h.save(); h.translate(dx * E, 8 - H * 0.06); h.scale(s, 1); h.drawImage(o.c, -o.ox * E, -o.oy * E, o.w * E, o.h * E); h.restore(); }
  } });
  if (cr) rayitas(g, b.x, b.y + 0.2 * b.H * b.e, 0.66 * max(b.H, 70) * b.e, tramo(t, cr + 0.02, cr + 0.4));
}
const gordo = (t) => 0.4 + 1.2 * llega(t, crece[0], 3, 6) + 2.4 * llega(t, crece[1], 3, 6) + 2.6 * llega(t, crece[2], 3, 6);
function comiendo(g, t) {
  const u = tramo(t, B1, B2), z = 1.0 + 0.05 * u; g.save(); g.translate(540, 1000); g.scale(z, z); g.translate(-540, -1000); g.drawImage(mesa(), 0, 0); const e = 1.34, Y = 1506, boca = suave(tramo(t, B1 + 0.3, muerde)) * (1 - suave(tramo(t, muerde + 0.16, muerde + 0.5))), ya = t > muerde + 0.02;
  const pose = { ...P2.frente.dePie(), cabeza: 3 + 3 * boca, gira: [0.14, 0.12], torso: 1.5 }; pose.brazos = [{ h: 76, c: 176, mano: "puno", biceps: 0.3 }, alcanzaFrente(pose, 1, [mez(214, 120, boca), mez(-150, -500, boca)], { mano: "puno", codo: 1, m: -20 })];
  const ca = ya ? mezCara(CARAS.muerde, { ...CARAS.mastica, ojos: [0.72, 0.72], mira: [-0.7, 0.2], sube: 0.5 + 0.2 * sin(t * 20) }, suave(tramo(t, muerde + 0.08, muerde + 0.24))) : mezCara({ ...CARAS.feliz, mira: [0.3, 0.7] }, CARAS.muerde, boca);
  const r = persona(g, { x: 640, y: Y, e, t, cara: ca, pose, agarra: { der: (h, m) => { const q = 1.26; tenedorGrande(h, { x: m.x - 158 * q, y: m.y - 42 * q, ang: 0.26, e: 0.42 * q }); if (!ya) { h.save(); h.translate(m.x - 164 * q, m.y - 44 * q); h.scale(0.36 * q, 0.36 * q); h.fillStyle = "#FFFDF4"; h.beginPath(); h.ellipse(0, 0, 120, 92, 0.2, 0, 6.2832); h.fill(); h.fillStyle = "#FFA81C"; h.beginPath(); h.ellipse(16, -6, 58, 48, 0, 0, 6.2832); h.fill(); h.fillStyle = "rgba(255,255,255,0.8)"; h.beginPath(); h.ellipse(0, -24, 16, 9, -0.5, 0, 6.2832); h.fill(); h.restore(); } } } }); obraEn(g, r, tramo(t, crece[0] - 0.05, crece[0] + 0.1), t);
  // la mesa, por delante
  g.save(); g.beginPath(); g.rect(-100, 1246, 1300, 900); g.clip(); g.translate(0, 316); g.drawImage(mesa(), 0, 0); g.restore(); for (const w of [30, 14, 5]) { g.strokeStyle = "rgba(30,12,2,0.16)"; g.lineWidth = w; g.beginPath(); g.moveTo(-100, 1246); g.lineTo(1180, 1246); g.stroke(); } plato(g, { x: 560, y: 1436, e: 0.74, falta: 1 }); g.restore();
}
function durmiendo(g, t) {
  const u = tramo(t, B2, FIN), z = 1.16 + 0.07 * u, aire = 0.5 - 0.5 * cos((t - B2) * 3.3), e = 1.16; g.save(); g.translate(560, 1000); g.scale(z, z); g.translate(-382, -950); cama(g, { luna: 0.3 }); const pose = { ...P2.frente.dePie(), cabeza: -8, gira: [-0.12, 0.05] }; pose.brazos = [{ h: 78, c: 172, mano: "relajada", biceps: 0.3 }, { h: 9, c: 4 }];
  const r = persona(g, { x: 470, y: 1502, e, t, vida: 0, aire: 1.2 * aire, pose, cara: { ...CARAS.alivio, sube: 0.55, boca: 0.95, cejas: [0.3, 0.3], rubor: 0.5 } }); cobija(g, { aire, y: 1080 }); noche(g, { al: 0.72 }); obraEn(g, r, 1, t); g.restore();
}
export function dibuja(g, t) {
  // en cada barrido van las dos escenas, una al lado de la otra, y la cámara corre hacia la derecha
  const b = Math.abs(t - B1) < Math.abs(t - B2) ? B1 : B2, u = suave(tramo(t, b - 0.14, b + 0.16)), [antes, luego] = b === B1 ? [mostrador, comiendo] : [comiendo, durmiendo];
  if (t < Tmostra) aburrido(g, t); else for (const [fn, x] of [[antes, -1080 * u], [luego, 1080 * (1 - u)]]) if (x > -1080 && x < 1080) { g.save(); g.beginPath(); g.rect(x, 0, 1080, 1920); g.clip(); g.translate(x, 0); fn(g, t); g.restore(); }
  // el barrido: la estela lima del pedido
  for (const b of [B1, B2]) { const q = 1 - Math.abs(t - b - 0.02) / 0.2; if (q > 0) { const r = k.azar(9); g.save(); g.globalCompositeOperation = "screen"; for (let i = 0; i < 16; i++) { const y = 500 + 1000 * r(), w = 6 + 50 * r(), l = 600 + 900 * r(), x = -l + (1080 + 2 * l) * ((tramo(t, b - 0.18, b + 0.22) * (0.8 + 0.5 * r()) + 0.1 * r())), d = g.createLinearGradient(x, 0, x + l, 0); d.addColorStop(0, "rgba(160,255,40,0)"); d.addColorStop(0.8, `rgba(200,255,90,${0.42 * q})`); d.addColorStop(1, "rgba(250,255,220,0)"); g.fillStyle = d; g.beginPath(); g.ellipse(x + l / 2, y, l / 2, w / 2, 0, 0, 6.2832); g.fill(); } g.restore(); } }
  const d = g.createLinearGradient(0, 0, 0, 600); d.addColorStop(0, "rgba(6,8,14,0.78)"); d.addColorStop(0.72, "rgba(6,8,14,0.55)"); d.addColorStop(1, "rgba(6,8,14,0)"); g.fillStyle = d; g.fillRect(0, 0, 1080, 600);
}

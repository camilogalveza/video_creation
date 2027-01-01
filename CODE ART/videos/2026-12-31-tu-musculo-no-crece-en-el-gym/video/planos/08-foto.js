// «Envíaselo a ese amigo que suelta la pesa y corre a tomarse la foto.» (43,42-47,76)
// El amigo, con el bíceps hecho un globo de agua, se lo mira encantado mientras levanta. En «suelta la pesa» abre la mano, ni mira dónde cae,
// y en «corre» sale disparado goteando. Frena delante del espejo, posa con el celular y… flash. El blanco se abre y es el brazo del
// primer fotograma: el video vuelve a empezar.
import * as k from "#kit";
import { v } from "#voz";
import { agua, bola, rayitas } from "#piezas/biceps.js";
import { alcanzaFrente, CARAS, gota, LOOKS, mezCara, mezPose, persona, POSES } from "#piezas/persona.js";
import { mancuerna } from "#piezas/pesas.js";
import { golpe, gymBorroso, lim, llega } from "../mundo.js";
import { dibuja as hook } from "./01-hook.js";

const { mez, suave, tramo } = k, { abs, cos, exp, min, max, PI, pow, sin } = Math, F = v.frase(10), FIN = v.duracion, LOOK = LOOKS.amigo;
const Tami = F.t("amigo"), Tsu = F.t("suelta"), Tpesa = F.t("pesa"), Tcor = F.t("corre"), Ttom = F.t("tomarse"), Tfoto = F.t("foto");
export const desde = () => F.inicio - 0.02;
// los momentos (los usa sonidos.js)
export const suelta = Tsu + 0.06, cae = Tpesa + 0.02, rebota = [cae + 0.26, cae + 0.44], corre = Tcor - 0.06, frena = Ttom + 0.1, posa = Tfoto - 0.16, flash = Tfoto + 0.14, abre = flash + 0.2;

const goteo = (g, x, y, t, sem, { n = 5, vx = 0, e = 1, cada = 0.34, al = 1 } = {}) => { const r = k.azar(sem); for (let i = 0; i < n; i++) { const P = cada * (0.8 + 0.5 * r()), u = ((t / P + r()) % 1 + 1) % 1, dx = (r() - 0.5) * 90 * e, q = u * P; gota(g, x + dx - vx * q, y + 30 * e + 900 * q * q * e, (7 + 6 * r()) * e, al * min(1, 6 * (1 - u)), 1.25); } };
// ------------------------------------------------- en el gimnasio: levanta, suelta y sale corriendo
const SUELO = 1706;
function piso(g) { const d = g.createLinearGradient(0, SUELO - 130, 0, 1920); d.addColorStop(0, "rgba(8,16,16,0)"); d.addColorStop(0.3, "rgba(10,20,20,0.66)"); d.addColorStop(1, "rgba(4,9,10,0.95)"); g.fillStyle = d; g.fillRect(-900, SUELO - 130, 3200, 900); }
function levanta(g, t) {
  const e = 0.76, tierra = t > cae ? exp(-(t - cae) * 7) : 0, lejos = suave(tramo(t, suelta - 0.02, cae - 0.06)), z = mez(1.44, 1.0, lejos) * (1 + 0.03 * tramo(t, desde(), suelta)), cx = mez(466, 540, lejos), cy = mez(872, 1000, lejos), va = tramo(t, corre + 0.12, frena), X = 486 + 1350 * va ** 1.6;
  gymBorroso(g, t, { z: mez(1.3, 1.02, lejos), x: -40 * (1 - lejos) + 60 * va, y: mez(-60, 0, lejos) + 12 * tierra * sin(t * 90) }); g.save(); g.translate(540 + 10 * tierra * sin(t * 83), 1000 + 20 * tierra * sin(t * 97)); g.scale(z, z); g.translate(-cx, -cy); piso(g);
  // la mancuerna: en su mano, y luego sola
  const yc = SUELO - 745 * e, W0 = [X + 226, yc - 300], sube = 0.5 - 0.5 * cos((t - desde()) * 2 * PI / 0.62), ya = t > suelta, sombraY = SUELO + 8; g.fillStyle = "rgba(0,0,0,0.42)"; g.beginPath(); g.ellipse(X + 6, sombraY, 190, 22, 0, 0, 6.2832); g.fill();
  let pesa = null; const giro = tramo(t, corre - 0.02, corre + 0.1), lado = giro >= 0.5, ancho = lado ? 2 * giro - 1 : 1 - 2 * giro; // se voltea: se estrecha y sale de lado
  if (!lado) {
    const mira = suave(tramo(t, Tami - 0.16, Tami)) * (1 - suave(tramo(t, suelta - 0.12, suelta))), p = { ...POSES.frente.dePie(), gira: [mez(0.2, -0.5, mira) + 0.62 * suave(tramo(t, suelta - 0.06, suelta + 0.1)), mez(0.06, 0.2, mira)], cabeza: mez(-1, -7, mira) + 6 * suave(tramo(t, suelta - 0.06, suelta + 0.1)), torso: 2 * sin(t * 5) - 9 * suave(tramo(t, corre - 0.26, corre - 0.06)) }, alto = ya ? mez(0.5, 0.2, suave(tramo(t, suelta, suelta + 0.3))) : sube;
    p.brazos = [{ h: 76, c: 177 + 2 * sin(t * 23), mano: "puno", biceps: 0.3 }, ya ? { ...alcanzaFrente(p, 1, [300, -262 + 40 * (1 - alto)]), mano: "abierta" } : alcanzaFrente(p, 1, [mez(236, 226, alto), mez(-60, -392, alto)], { mano: "dorso", biceps: 0.6 })];
    const c = ya ? mezCara({ ...CARAS.picaro, mira: [0.9, 0] }, { ...CARAS.sonrisaGrande, mira: [1, 0] }, suave(tramo(t, suelta + 0.1, suelta + 0.3))) : mezCara({ ...CARAS.esfuerzo, mira: [0, 0.1] }, { ...CARAS.sonrisaGrande, mira: [-0.9, 0.55] }, mira);
    g.save(); g.translate(X, 0); g.scale(ancho * 0.9 + 0.1, 1); g.translate(-X, 0); const r = persona(g, { x: X, y: yc, e, t, look: LOOK, cara: c, pose: p, agarra: ya ? {} : { der: (h, m) => { pesa = m; mancuerna(h, { x: m.x, y: m.y, e: 0.58, ang: m.ang }); } } });
    const pulso = exp(-max(0, (t - desde()) % 0.62) * 4), b = bola(g, r, { G: 5.2 + 0.5 * pulso + 0.6 * golpe(t, cae, 5, 5), piel: LOOK.piel, t, dentro: agua(t, { nivel: 0.8, ola: 0.5 + 0.5 * tierra }) }); goteo(g, b.x, b.y + 40, t, 3, { n: 4, e: 0.9 }); rayitas(g, b.x, b.y + 20, 74, tramo(t, Tami + 0.02, Tami + 0.44), { c: "190,236,255" }); g.restore();
  }
  // suelta: cae girando, rebota dos veces y se queda
  if (ya) {
    const H = [W0[0] - 34, yc - 196], T = cae - suelta, q = tramo(t, suelta, cae), u = (a, b) => (t > a && t < b ? 4 * tramo(t, a, b) * (1 - tramo(t, a, b)) : 0), y = t < cae ? mez(H[1], SUELO - 30, q * q) : SUELO - 30 - 70 * u(cae, rebota[0]) - 22 * u(rebota[0], rebota[1]), x = H[0] + 22 * q + 60 * tramo(t, cae, rebota[1]), an = t < cae ? -0.1 + 0.75 * q : mez(0.65, 0, suave(tramo(t, cae, rebota[0]))); g.fillStyle = `rgba(0,0,0,${0.45 * q})`; g.beginPath(); g.ellipse(x, SUELO + 10, 120 * (1.5 - 0.5 * q), 13, 0, 0, 6.2832); g.fill(); mancuerna(g, { x, y, e: 0.58, ang: an });
    const po = tramo(t, cae, cae + 0.5); if (po > 0 && po < 1) for (let i = 0; i < 9; i++) { const s = i - 4, X2 = x + s * (26 + 54 * (1 - (1 - po) ** 3)), R = (26 + 30 * po) * (1 - 0.1 * abs(s)); const d = g.createRadialGradient(X2, SUELO - 10 * po * (5 - abs(s)), 0, X2, SUELO - 10 * po * (5 - abs(s)), R); d.addColorStop(0, `rgba(190,200,190,${0.42 * (1 - po)})`); d.addColorStop(1, "rgba(190,200,190,0)"); g.fillStyle = d; g.fillRect(X2 - R, SUELO - 200, 2 * R, 300); }
  }
  if (lado) {
    const u = (t - corre) / 0.44, yy = yc, r0 = k.azar(12); // las rayas del arranque
    g.save(); g.globalCompositeOperation = "screen"; for (let i = 0; i < 14; i++) { const y = yc - 560 + 1150 * r0(), l = 240 + 520 * r0(), x = X - 110 - l * lim(va * 2.2) - 90 * r0(), d = g.createLinearGradient(x, 0, x + l, 0); d.addColorStop(0, "rgba(120,210,255,0)"); d.addColorStop(1, `rgba(190,236,255,${0.34 * lim(va * 5)})`); g.fillStyle = d; g.fillRect(x, y, l, 4 + 8 * r0()); } g.restore();
    g.save(); g.translate(X, 0); g.scale(ancho * 0.9 + 0.1, 1); g.translate(-X, 0); const r = persona(g, { x: X, y: yy, e, t, look: LOOK, vista: "lado", cara: { ...CARAS.sonrisaGrande, mira: [0.9, 0] }, pose: POSES.lado.corre(u) }); const b = bola(g, r, { G: 5.4, i: 0, lado: -1, piel: LOOK.piel, t, dentro: agua(t, { nivel: 0.8, ola: 1 }) }); goteo(g, b.x - 30, b.y, t, 8, { n: 9, vx: 900, e: 0.9, cada: 0.4 }); g.restore();
  }
  g.restore();
}
// ------------------------------------------------- el espejo y la foto
function celular(g, x, y, e, ang, luz) { // por detrás: lo que se ve en un espejo
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(e, e); g.fillStyle = "rgba(0,0,0,0.3)"; k.redondo(g, -62, -138, 132, 284, 26); g.fill(); let d = g.createLinearGradient(-66, -140, 66, 140); d.addColorStop(0, "#4A5A62"); d.addColorStop(0.4, "#1C262C"); d.addColorStop(1, "#0B1014"); g.fillStyle = d; k.redondo(g, -66, -142, 132, 284, 26); g.fill(); g.strokeStyle = "rgba(200,225,235,0.6)"; g.lineWidth = 3; k.redondo(g, -64, -140, 128, 280, 24); g.stroke(); g.fillStyle = "#0A0F12"; k.redondo(g, -54, -130, 66, 66, 18); g.fill(); g.strokeStyle = "rgba(160,190,205,0.4)"; g.lineWidth = 2; g.stroke();
  for (const [a, b] of [[-37, -113], [-37, -82], [-8, -97]]) { g.fillStyle = "#1D2A33"; g.beginPath(); g.arc(a, b, 12.5, 0, 6.2832); g.fill(); g.fillStyle = "#050709"; g.beginPath(); g.arc(a, b, 8, 0, 6.2832); g.fill(); g.fillStyle = "rgba(150,210,255,0.85)"; g.beginPath(); g.arc(a - 3, b - 3, 2.6, 0, 6.2832); g.fill(); } g.fillStyle = luz > 0 ? "#FFFFFF" : "#FFE9B8"; g.beginPath(); g.arc(-8, -122, 5.5, 0, 6.2832); g.fill(); g.restore();
}
function espejo(g, t) {
  const lle = llega(t, frena - 0.02, 2.2, 8), po = suave(tramo(t, posa - 0.16, posa + 0.02)), e = 1.12, X = mez(-420, 588, lle), Y = 1524, z = 1 + 0.04 * tramo(t, frena, flash) + 0.02 * golpe(t, posa, 4, 8);
  gymBorroso(g, t, { z: 1.25, x: -70, y: 40, luz: 1.1 }); g.save(); g.translate(540, 1000); g.scale(z, z); g.translate(-540, -1000);
  // el espejo: dos franjas de reflejo y su marco con luz
  g.save(); g.globalCompositeOperation = "screen"; for (const [a, w, al] of [[120, 190, 0.11], [370, 60, 0.09], [820, 250, 0.08]]) { g.fillStyle = `rgba(190,230,255,${al})`; g.beginPath(); g.moveTo(a + 420, 480); g.lineTo(a + 420 + w, 480); g.lineTo(a + w - 220, 1960); g.lineTo(a - 220, 1960); g.fill(); } g.restore();
  const fr = golpe(t, frena + 0.06, 2.4, 6), p = { ...POSES.frente.dePie(), torso: -7 * fr - 2 * po, cabeza: mez(4, -8, po), gira: [mez(0.1, -0.16, po), mez(0, -0.06, po)], hombros: [10 * po, 0] };
  p.brazos = [{ h: mez(28, 77, po), c: mez(70, 177, po), mano: "puno", biceps: 0.3 }, alcanzaFrente(p, 1, [mez(250, 214, po), mez(-120, -428, po)], { mano: "puno", codo: 1, m: mez(0, 8, po) })];
  const r = persona(g, { x: X, y: Y, e, t, look: LOOK, cara: mezCara({ ...CARAS.feliz, mira: [0.1, 0] }, { ...CARAS.picaro, mira: [0.3, 0], boca: 1.25 }, po), pose: p, agarra: { der: (h, m) => celular(h, m.x + 4, m.y - 96 * 1.08, 1.08, 0.07 * (1 - po) + 0.02, tramo(t, flash - 0.04, flash)) } });
  const b = bola(g, r, { G: mez(3.4, 6.2, llega(t, posa - 0.04, 3.4, 7)), piel: LOOK.piel, t, dentro: agua(t, { nivel: 0.74, ola: 1 - 0.5 * po }) }); goteo(g, b.x, b.y + 70, t, 5, { n: 7, e: 1.25 }); rayitas(g, b.x, b.y + 26, 128, tramo(t, posa, posa + 0.3), { c: "190,236,255" });
  g.restore(); return { x: (r.mano?.[1]?.x ?? 850), y: (r.mano?.[1]?.y ?? 900) - 230 };
}
export function dibuja(g, t) {
  const B = frena - 0.03, u = suave(tramo(t, B - 0.1, B + 0.12));
  if (t < abre) {
    let ojo; for (const [fn, x] of [[levanta, -1080 * u], [espejo, 1080 * (1 - u)]]) if (x > -1080 && x < 1080) { g.save(); g.beginPath(); g.rect(x, 0, 1080, 1920); g.clip(); g.translate(x, 0); ojo = fn(g, t); g.restore(); }
    // el flash: nace en el celular y lo llena todo
    const f = tramo(t, flash - 0.02, flash + 0.12); if (f > 0 && ojo) { const [x, y] = [ojo.x, ojo.y]; for (const [R, c, a] of [[1900, "210,236,255", 0.9], [900, "255,255,255", 1], [320, "255,255,255", 1]]) k.brillo(g, x, y, R * (0.25 + 0.9 * f), c, a * min(1, f * 1.8)); g.save(); g.translate(x, y); g.fillStyle = `rgba(255,255,255,${min(1, 1.6 * f)})`; for (let i = 0; i < 8; i++) { g.rotate(PI / 4); const l = (i % 2 ? 420 : 900) * (0.3 + f), w = 16 + 26 * f; g.beginPath(); g.moveTo(0, -w); g.quadraticCurveTo(l * 0.2, 0, l, 0); g.quadraticCurveTo(l * 0.2, 0, 0, w); g.fill(); } g.restore(); g.fillStyle = `rgba(255,255,255,${suave(tramo(f, 0.35, 1))})`; g.fillRect(0, 0, 1080, 1920); }
  } else { hook(g, t - FIN); g.fillStyle = `rgba(255,255,255,${1 - suave(tramo(t, abre, abre + 0.34))})`; g.fillRect(0, 0, 1080, 1920); }
  // arriba, oscuro para el subtítulo: también durante el flash
  const d = g.createLinearGradient(0, 0, 0, 620); d.addColorStop(0, "rgba(6,8,14,0.8)"); d.addColorStop(0.74, "rgba(6,8,14,0.56)"); d.addColorStop(1, "rgba(6,8,14,0)"); g.globalAlpha = 1 - suave(tramo(t, abre, abre + 0.34)); g.fillStyle = d; g.fillRect(0, 0, 1080, 620); g.globalAlpha = 1;
}

// «Por eso, cada día, apenas se actualizan las bases de datos en Brewdat 4.0, …»
// - «Por eso»: de noche, un horizonte; delante, el tanque de datos de Brewdat (un cilindro de vidrio), casi vacío.
// - «día»: sale el sol detrás del tanque y el cielo se aclara.
// - «bases»: de los dos lados llegan volando tablas de datos brillantes y caen dentro del tanque; el líquido azul de
//   datos sube. «Brewdat»: el tanque, lleno, se enciende; su nombre. Reposa antes del corte.
import * as k from "#kit";
import { v } from "#voz";

const f5 = v.frase(5);
export const desde = f5.inicio;
export const entrada = "corte";

const { suave: su, tramo: tr, mez, entra } = k;
const Tdia = f5.t("day"), Tfact = f5.t("databases"), Tbrew = f5.t("brewdat"), T40 = f5.t("brewdat") + 1.0, Tagentes = f5.t("agents");
const HOR = 760, TX = 960, TY = 520, TW = 460, TH = 560, SX = 1260; // el horizonte y el tanque (centro, ancho, alto)

// Una tabla de datos (filas y columnas), dibujada una vez (lleva texto: se hace la primera vez que se dibuja).
let FACT = null;
function factura() {
  return FACT ??= (() => {
    const l = k.lienzo(90, 120), c = l.getContext("2d");
    c.fillStyle = "#ffffff"; k.redondo(c, 4, 4, 82, 112, 8); c.fill();
    c.fillStyle = "#1f6fff"; k.redondo(c, 4, 4, 82, 20, 8); c.fill(); c.fillRect(4, 14, 82, 10);
    c.fillStyle = "#dbe3ef"; for (let i = 0; i < 6; i++) if (i % 2) c.fillRect(4, 24 + i * 14, 82, 14);
    c.strokeStyle = "#b5c2d6"; c.lineWidth = 1.5; for (const x of [32, 58]) { c.beginPath(); c.moveTo(x, 24); c.lineTo(x, 112); c.stroke(); }
    c.fillStyle = "#13a05a"; c.font = "900 15px Figtree"; c.textAlign = "center"; c.fillText("$", 72, 51); c.fillText("$", 72, 79);
    return l;
  })();
}
const az = k.azar(515);
const FACTS = Array.from({ length: 46 }, (_, i) => ({ lado: i % 2 ? 1 : -1, t0: mez(Tfact - 0.15, T40 + 0.1, az()), y: 300 + az() * 500, giro: (az() - 0.5) * 6, d: 0.65 + az() * 0.25 }));

const nivel = (t) => mez(0.08, 0.92, su(tr(t, Tfact, T40 + 0.4)));

function cielo(g, t) {
  const amanece = su(tr(t, Tdia - 0.5, Tfact + 0.6));
  const fg = g.createLinearGradient(0, 0, 0, HOR);
  fg.addColorStop(0, k.mezColor("#040716", "#1d3d7a", amanece)); fg.addColorStop(0.6, k.mezColor("#0b1230", "#e7795a", amanece)); fg.addColorStop(1, k.mezColor("#1b1440", "#ffc46b", amanece));
  g.fillStyle = fg; g.fillRect(0, 0, 1920, HOR);
  // las estrellas se apagan
  const ae = 1 - amanece;
  if (ae > 0.02) { const a2 = k.azar(9); g.fillStyle = `rgba(255,255,255,${0.7 * ae})`; for (let i = 0; i < 120; i++) { const x = a2() * 1920, y = a2() * HOR * 0.7, r = 0.8 + a2() * 1.8; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); } }
  // el sol, que sube detrás del tanque
  const sy = mez(HOR + 160, HOR - 480, entra(tr(t, Tdia - 0.3, Tbrew)));
  k.brillo(g, SX, sy, 1500, "255,190,110", 0.9 * amanece);
  g.save(); g.beginPath(); g.rect(0, 0, 1920, HOR); g.clip();
  const sg = g.createRadialGradient(SX, sy, 10, SX, sy, 150); sg.addColorStop(0, "#fffbe8"); sg.addColorStop(0.7, "#ffd98a"); sg.addColorStop(1, "#ffb05a");
  g.fillStyle = sg; g.beginPath(); g.arc(SX, sy, 150, 0, Math.PI * 2); g.fill();
  g.restore();
  // el suelo: una llanura oscura que recoge el reflejo
  const sg2 = g.createLinearGradient(0, HOR, 0, 1080);
  sg2.addColorStop(0, k.mezColor("#120d22", "#5a3a3a", amanece)); sg2.addColorStop(1, "#06050c");
  g.fillStyle = sg2; g.fillRect(0, HOR, 1920, 1080 - HOR);
  g.save(); g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.4; g.drawImage(k.manchas, 0, HOR, 1920, 1080 - HOR); g.restore();
}

function tanque(g, t) {
  const x0 = TX - TW / 2, top = TY - TH / 2, bot = TY + TH / 2, ry = 46, n = nivel(t), enc = su(tr(t, Tbrew - 0.1, Tbrew + 0.3));
  // la sombra en el suelo
  g.save(); g.fillStyle = "rgba(0,0,0,0.45)"; g.filter = "blur(18px)"; g.beginPath(); g.ellipse(TX, bot + 20, TW * 0.62, 40, 0, 0, Math.PI * 2); g.fill(); g.restore();
  // el vidrio de atrás
  g.fillStyle = "rgba(120,170,255,0.08)"; g.fillRect(x0, top, TW, TH);
  // el líquido de datos
  const ly = bot - (TH - 20) * n;
  g.save(); g.beginPath(); g.moveTo(x0, ly); g.lineTo(x0, bot); g.ellipse(TX, bot, TW / 2, ry, 0, Math.PI, 0, true); g.lineTo(x0 + TW, ly); g.closePath(); g.clip();
  const lg = g.createLinearGradient(0, ly, 0, bot); lg.addColorStop(0, k.mezColor("#3aa0ff", "#7fe3ff", enc)); lg.addColorStop(1, "#0b3d9e");
  g.fillStyle = lg; g.fillRect(x0, ly - 50, TW, bot - ly + 100);
  // los datos: puntos y unos y ceros que suben dentro
  g.globalCompositeOperation = "lighter";
  const a3 = k.azar(77);
  for (let i = 0; i < 90; i++) { const px = x0 + a3() * TW, vel = 40 + a3() * 80, py = bot - ((a3() * TH + t * vel) % TH); if (py < ly) continue; g.fillStyle = `rgba(180,240,255,${0.25 + a3() * 0.4})`; g.fillRect(px, py, 3, 3 + a3() * 10); }
  g.restore();
  g.fillStyle = k.mezColor("#8fd0ff", "#d4f6ff", enc); g.beginPath(); g.ellipse(TX, ly, TW / 2, ry, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "rgba(255,255,255,0.6)"; g.lineWidth = 3; g.stroke();
  // el vidrio de delante: bordes y reflejos
  k.brillo(g, TX, ly, TW * 1.6, "cian", 0.25 + 0.6 * enc);
  g.save(); g.globalCompositeOperation = "lighter";
  const vg = g.createLinearGradient(x0, 0, x0 + TW, 0); vg.addColorStop(0, "rgba(200,230,255,0.35)"); vg.addColorStop(0.12, "rgba(200,230,255,0.05)"); vg.addColorStop(0.75, "rgba(200,230,255,0.02)"); vg.addColorStop(0.9, "rgba(200,230,255,0.25)"); vg.addColorStop(1, "rgba(200,230,255,0.05)");
  g.fillStyle = vg; g.fillRect(x0, top, TW, TH); g.restore();
  g.strokeStyle = "rgba(220,240,255,0.7)"; g.lineWidth = 4;
  g.beginPath(); g.moveTo(x0, top); g.lineTo(x0, bot); g.moveTo(x0 + TW, top); g.lineTo(x0 + TW, bot); g.stroke();
  g.beginPath(); g.ellipse(TX, bot, TW / 2, ry, 0, 0, Math.PI); g.stroke();
  // las tapas de metal, arriba y abajo
  for (const [yy, h] of [[top, 40], [bot, 34]]) {
    g.beginPath(); g.ellipse(TX, yy + h / 2, TW / 2 + 14, ry + 6, 0, 0, Math.PI * 2);
    g.save(); g.clip(); g.fillStyle = "#333"; g.fillRect(x0 - 20, yy - ry - 10, TW + 40, h + 2 * ry + 20); g.restore();
    g.fillStyle = "#3b414c"; g.fillRect(x0 - 14, yy, TW + 28, h);
    g.beginPath(); g.rect(x0 - 14, yy, TW + 28, h); k.metal(g, x0 - 14, x0 + TW + 14);
    g.beginPath(); g.ellipse(TX, yy, TW / 2 + 14, ry + 6, 0, 0, Math.PI * 2); k.metal(g, x0 - 14, x0 + TW + 14, ["#8f97a3", "#f2f4f7", "#b5bcc6", "#ffffff", "#7d8591"]);
  }
  // las luces de estado, que se encienden al llenarse
  for (let i = 0; i < 4; i++) k.brillo(g, x0 + 60 + i * 30, bot + 18, 46, enc > 0.5 ? "verde" : "cian", 0.5 + 0.5 * enc);
}

export function dibuja(g, t) {
  cielo(g, t);
  // las facturas, detrás y delante del tanque
  const F = factura();
  for (const f of FACTS) {
    const u = tr(t, f.t0 - f.d, f.t0);
    if (u <= 0 || u >= 1) continue;
    const x = mez(TX + f.lado * 1050, TX + f.lado * 40, entra(u)), y = mez(f.y, TY - TH / 2 - 30, u) - 140 * Math.sin(Math.PI * u), s = mez(1.2, 0.6, u);
    g.save(); g.translate(x, y); g.rotate(f.giro * (1 - u)); k.brillo(g, 0, 0, 160 * s, "255,255,255", 0.25); g.drawImage(F, -45 * s, -60 * s, 90 * s, 120 * s); g.restore();
  }
  tanque(g, t);
  const al = su(tr(t, Tbrew - 0.05, Tbrew + 0.3));
  k.pastilla(g, 1640, 470, "Brewdat 4.0", "", "150,220,255", al, 86);
  k.etiqueta(g, 1640 - 130, 560, "on Databricks", "150,220,255", al * su(tr(t, Tbrew + 0.15, Tbrew + 0.45)), 42);
}

export const momentos = { sol: Tdia, facturas: FACTS.map((f) => f.t0), lleno: Tbrew };

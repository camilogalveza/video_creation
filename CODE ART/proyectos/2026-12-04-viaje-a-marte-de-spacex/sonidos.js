// Los efectos: cada uno en lo que se mueve, en el fotograma en que se mueve (mira guia/sonido.md).
import { v } from "#voz";
import { momentos as h } from "./video/planos/01-hook.js";
import { momentos as o } from "./video/planos/02-orbita.js";
import { momentos as vi } from "./video/planos/03-viaje.js";
import { momentos as s } from "./video/planos/04-sistema.js";
import { momentos as m } from "./video/planos/05-marte.js";
import { momentos as f } from "./video/planos/06-final.js";

const e = [];
const pon = (sonido, t, o = {}) => e.push({ sonido, t, ...o });

// el hook: el despegue, las nubes, la separación, el aviso del tanque y la nave que se tumba
pon("estallido", 0.02, { ancla: "empieza", db: -9, vel: 0.6, lp: 900, que: "el rugido del despegue" });
pon("aire", v.t("marte") - 0.1, { db: -11, vel: 0.7, que: "atraviesa las nubes" });
pon("aire", v.t("spacex") - 0.2, { db: -13, vel: 0.8, que: "las últimas nubes pasan" });
pon("estallido", h.separa + 0.02, { db: -11, vel: 1.2, lp: 1800, que: "la separación, con su fogonazo" });
pon("metal", h.separa + 0.05, { db: -14, que: "el anillo que suelta" });
pon("pitido", h.tanque + 0.05, { db: -15, que: "el tanque casi vacío, en rojo" });
pon("aire", v.t("pleno") - 0.1, { ancla: "empieza", db: -13, vel: 0.6, que: "la nave se tumba en órbita" });

// la órbita: se apagan los motores, el aviso de vacío, las cisternas y el tanque lleno
pon("sube", o.apaga + 0.1, { db: -14, reves: true, que: "se apagan los motores" });
pon("aire", o.apaga + 0.7, { ancla: "empieza", db: -15, vel: 0.5, que: "la nave se pone horizontal" });
pon("aire", v.t("dando") - 0.2, { db: -14, vel: 0.6, que: "la cámara se aleja; da vueltas a la Tierra" });
pon("pitido", o.vacia + 0.1, { db: -14, que: "casi vacía" });
o.acoples.forEach((td, i) => {
  pon("aire", td - 0.45, { db: -13, vel: 0.9 + i * 0.08, que: `sube la cisterna ${i + 1}` });
  pon("enganche", td, { db: -10 - i, vel: 1 - i * 0.05, que: `se acopla la cisterna ${i + 1}` });
});
pon("sube", o.lleno + 0.15, { db: -12, que: "el tanque, lleno" });

// el viaje: el empujón, el contador de días y Marte que llega
pon("empujon", vi.disparada, { db: -8, que: "sale disparada" });
const Tunos = v.frase(4).t("unos"), Tmeses = v.frase(4).t("meses");
for (let i = 0; i < 4; i++) pon("tic", Tunos + ((Tmeses + 0.35 - Tunos) * i) / 4, { db: -16, vel: 1 + i * 0.05, que: "corren los días" });
pon("clic", Tmeses + 0.37, { db: -14, que: "180 días" });
pon("aire", vi.marte - 0.35, { db: -13, vel: 0.8, que: "Marte crece delante" });

// el sistema solar: el intento que falla, el tiempo que corre, la ventana, la nave y la llegada
pon("aire", v.frase(5).t("no"), { ancla: "empieza", db: -15, vel: 0.7, que: "sale el camino rojo" });
pon("hueco", s.falla, { db: -14, que: "el camino no llega: la cruz" });
pon("aire", v.frase(5).t("los") - 0.05, { ancla: "empieza", db: -12, vel: 0.5, que: "el tiempo corre; los planetas giran" });
{ const a = v.frase(5).t("los") + 0.4; for (let i = 0; i < 4; i++) pon("tic", a + i * 0.6, { db: -17, vel: 0.9 + i * 0.05, que: "pasan los meses" }); }
pon("clic", s.ventana, { db: -12, que: "la ventana: sale el camino azul" });
pon("aire", s.sale, { db: -12, vel: 0.8, que: "sale la nave" });
pon("aire", s.sale + 1.4, { db: -15, vel: 0.6, que: "la cámara sigue a la nave" });
pon("late", s.llega - 0.45, { db: -12, que: "2028 brilla" });
pon("clic", s.llega + 0.15, { db: -14, que: "llega a Marte" });

// Marte: la entrada al rojo, el encendido, el aterrizaje, la fábrica, el hielo y el aire
pon("estallido", m.entra + 0.15, { ancla: "empieza", db: -13, vel: 0.5, lp: 700, que: "el fuego de la entrada" });
pon("aire", m.entra + 1.3, { db: -12, vel: 0.6, que: "frena de panza contra el aire" });
pon("aire", m.enciende - 0.3, { db: -13, vel: 0.9, que: "se pone de pie" });
pon("empujon", m.enciende + 0.25, { db: -9, que: "enciende los motores" });
pon("golpe-hondo", m.aterriza + 0.1, { db: -8, que: "se posa" });
pon("tierra", m.aterriza + 0.15, { db: -12, que: "la nube de polvo" });
pon("clic", m.tierra + 0.35, { db: -15, que: "aparece la Tierra en el cielo" });
pon("pitido", m.mensaje + 0.05, { db: -12, que: "sale el mensaje" });
pon("aire", m.mensaje + 0.15, { ancla: "empieza", db: -14, vel: 0.5, que: "la señal viaja" });
for (let i = 0; i < 4; i++) pon("tic", m.mensaje + 0.3 + ((m.llega - m.mensaje - 0.3) * i) / 4, { db: -16, vel: 1 + i * 0.05, que: "corren los minutos" });
pon("pitido", m.llega + 0.02, { db: -13, vel: 1.25, que: "el mensaje llega a la Tierra" });

// el final: de Marte a la gasolinera, y el cierre
pon("aire", f.sale + 0.12, { ancla: "empieza", db: -11, vel: 0.6, que: "Marte se aleja" });
pon("empujon", f.llega - 0.1, { db: -9, que: "llega a la Tierra" });
pon("sube", f.gasolinera + 0.1, { db: -11, que: "la gasolinera brilla" });
pon("aire", f.gasolinera + 1.1, { db: -16, vel: 0.5, que: "el combustible sigue pasando" });
pon("aire", v.frase(10).inicio + 0.1, { ancla: "empieza", db: -13, vel: 0.6, que: "la cámara se aleja" });
pon("sube", v.frase(10).inicio + 0.9, { db: -15, vel: 0.9, que: "suben más cisternas" });
pon("late", f.marte + 0.15, { db: -11, que: "Marte brilla a lo lejos" });

export default e;

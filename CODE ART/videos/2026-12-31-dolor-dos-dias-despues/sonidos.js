// Los efectos: cada uno en lo que se mueve, en el fotograma en que se mueve (mira guia/sonido.md). El dolor suena siempre igual
// (cruje, agudo y corto); la alarma, también (timbre): fuerte cuando grita y bajito al final; la escalera, a madera.
import { v } from "#voz";
import * as A from "./video/planos/01-hook.js";
import * as B from "./video/planos/02-acido.js";
import * as C from "./video/planos/03-experimento.js";
import * as D from "./video/planos/04-muslos.js";
import * as E from "./video/planos/05-sillon.js";
import * as T from "./video/planos/06-taller.js";
import * as N from "./video/planos/07-nervios.js";
import * as H from "./video/planos/08-bano.js";
import * as I from "./video/planos/09-telon.js";
import * as P from "./video/planos/10-apaga.js";
import * as Q from "./video/planos/11-cangrejo.js";

const e = [];
const pon = (sonido, t, o = {}) => e.push({ sonido, t, ...o });
const dolor = (t, db, vel = 1.7, que = "") => pon("cruje", t, { db, vel, que });

// ---------------------------------------------------------------- 1. la escalera
pon("aprieta", 0.12, { db: -14, vel: 1.1, que: "agarrado a la baranda, temblando" });
A.pisadas.forEach((t, i) => { pon("madera", t, { db: -9 + i, vel: 0.8 - 0.06 * i, que: i ? "otro escalón" : "pisa el escalón" }); dolor(t + 0.07, -9 + i, 1.7 - 0.12 * i, "¡relámpago!"); });
[0, 0.13, 0.25].forEach((d, i) => pon("tic", v.frase(1).t("todo") + 0.04 + d, { db: -13 - i, vel: 1.3 + 0.2 * i, que: i ? "" : "chispas por todos lados" }));
pon("empujon", A.lanza + 0.32, { db: -9, vel: 0.95, que: "nos lanzamos al muslo" });

// ---------------------------------------------------------------- 2. el ácido, interrogado
pon("pelota", B.ojos + 0.06, { db: -13, vel: 1.6, que: "el ácido abre los ojos" });
pon("metal", B.foco + 0.03, { db: -9, vel: 1.2, que: "¡chac!: el foco de interrogatorio" });
pon("hueco", B.foco + 0.5, { db: -15, vel: 1.2, que: "se balancea la lámpara" });
for (let i = 0; i < 6; i++) pon("tic", B.gira + 0.06 + i * 0.1, { db: -12 - (i % 2), vel: 1 + 0.07 * i, que: i ? "" : "el reloj da dos vueltas" });
pon("clic", B.agarra + 0.04, { db: -12, vel: 0.9, que: "agarra la maleta" });
B.pasos.forEach((t, i) => pon("toque", t + 0.02, { db: -11 - i, vel: 0.9 + 0.1 * (i % 2), que: i ? "" : "y se va, silbando" }));

// ---------------------------------------------------------------- 3. el experimento del cajón
C.pisa_.forEach((t, i) => pon("madera", t, { db: -11, vel: 1.1 - 0.04 * i, que: i ? "" : "sube al cajón" }));
C.arriba.forEach((t, i) => pon("toque", t + 0.05, { db: -14, vel: 1.4 + 0.1 * i, que: i ? "" : "una rayita de tiza" }));
C.abajo.forEach((t, i) => pon("golpe", t, { db: -12, vel: 1.15 + 0.05 * i, que: i ? "" : "baja con la otra" }));
C.sube.forEach((t, i) => pon("sube", t + 0.16, { db: -12 - i, vel: 1 + 0.1 * i, que: i ? "" : "la celeste, siempre arriba" }));
pon("desliza", C.baja[0] + 0.2, { db: -12, vel: 0.9, que: "la naranja, siempre abajo" });

// ---------------------------------------------------------------- 4. los dos muslos
pon("aprieta", D.aprieta + 0.16, { db: -8, vel: 0.75, que: "subir: el celeste puja" });
pon("aprieta", D.aprieta + 0.56, { db: -12, vel: 1.1, que: "y suda" });
pon("clic", D.gafas + 0.12, { db: -10, vel: 1.2, que: "el naranja se pone las gafas" });
pon("sube", D.silba + 0.2, { db: -13, vel: 1.7, que: "silba" });
pon("sube", D.silba + 0.56, { db: -14, vel: 1.45, que: "" });
for (let t = D.redoble[0] + 0.1, i = 0; t < D.redoble[1] - 0.04; t += 0.11, i++) pon("tic", t, { db: -16 + 3 * ((t - D.redoble[0]) / (D.redoble[1] - D.redoble[0])), vel: i % 2 ? 0.8 : 0.9, lp: 5000, que: i ? "" : "redoble: pasan dos días" });
pon("estallido", D.enciende + 0.05, { db: -9, vel: 1.35, corta: D.enciende + 0.72, que: "¡se enciende el que bajaba!" }); dolor(D.enciende + 0.14, -7, 1.45, "¡relámpagos!");
pon("pelota", D.enciende + 0.42, { db: -13, vel: 1.4, que: "vuelan las gafas" });

// ---------------------------------------------------------------- 5. bajar es frenar
E.escalones.forEach((t, i) => pon("madera", t + 0.03, { db: -11, vel: 0.9 - 0.04 * (i % 3), que: i ? "" : "el sillón baja, escalón a escalón" }));
pon("aprieta", E.tensa + 0.06, { db: -7, vel: 0.7, que: "¡frenan!: la cuerda se tensa" });
pon("desliza", E.tensa + 0.42, { db: -12, vel: 0.75, que: "patinan los zapatos" });
E.sueltan.forEach((t, i) => pon("toque", t + 0.06, { db: -12, vel: 1.1 + 0.15 * i, que: i ? "" : "tres se sueltan" }));
E.pesa.forEach((t, i) => pon("golpe", t + 0.06, { db: -11 + i, vel: 0.95 - 0.1 * i, que: i ? "y más" : "a las que quedan les pesa" }));
E.puntadas.forEach((t, i) => pon("tic", t + 0.02, { db: -10 - i, vel: 1.4 + 0.15 * i, que: i ? "" : "se le abre la costurita" }));

// ---------------------------------------------------------------- 6. el taller arma la alarma
T.puntos.forEach((t, i) => pon("toque", t + (i ? 0.02 : 0.06), { db: -12 - (i % 2), vel: 1.25 + 0.1 * i, que: i ? "" : "puntada a puntada" }));
pon("aire", T.paneo + 0.24, { db: -13, vel: 0.8, que: "al otro lado del taller" });
pon("cuadro", T.encaja[0] + 0.03, { db: -11, vel: 1.3, que: "la alarma, sobre la mesa" });
pon("metal", T.encaja[1] + 0.03, { db: -9, vel: 1.15, que: "una campana" });
pon("metal", T.encaja[2] + 0.03, { db: -9, vel: 1.35, que: "la otra" });
for (let t = T.soles[0] + 0.06, i = 0; t < T.encaja[3] - 0.1; t += 0.24, i++) pon("tic", t, { db: -13 - (i % 2), vel: i % 2 ? 0.85 : 1.05, que: i ? "" : "tic, tac: pasan los días" });
pon("enganche", T.encaja[3] + 0.03, { db: -9, vel: 1.1, que: "el martillo" });
pon("pelota", T.encaja[3] + 0.3, { db: -12, vel: 1.5, que: "abre los ojos" });

// ---------------------------------------------------------------- 7. suena, y los nervios se erizan
pon("timbre", N.suena + 0.1, { db: -7, vel: 1, que: "¡RIIING!" });
pon("timbre", N.suena + 0.42, { db: -9, vel: 1.06, corta: N.corte + 0.5, que: "¡RIIING!" });
pon("sube", N.eriza + 0.12, { db: -9, vel: 1.1, que: "se erizan como un gato" });
[0.2, 0.3, 0.4].forEach((d, i) => pon("tic", N.eriza + d, { db: -14, vel: 1.5 + 0.2 * i }));
pon("aire", N.roza - 0.42, { db: -16, vel: 0.6, que: "baja la pluma" });
pon("toque", N.roza, { db: -14, vel: 1.7, que: "los roza" });
dolor(N.roza + 0.08, -7, 1.35, "¡zas!"); pon("estallido", N.roza + 0.12, { db: -11, vel: 1.5, corta: N.roza + 0.68, que: "el chispazo" });

// ---------------------------------------------------------------- 8. el baño
H.pinchazos.forEach((t, i) => dolor(t + 0.05, -11 - (i % 2), 1.6 + 0.15 * i, i ? "" : "cada centímetro, un chispazo"));
pon("aprieta", H.pinchazos[1] - 0.18, { db: -14, vel: 1.2, que: "se agarra del lavamanos" });
pon("golpe", H.toca + 0.02, { db: -9, vel: 1.05, que: "¡por fin se sienta!" }); dolor(H.toca + 0.1, -7, 1.3, "¡aaay!");

// ---------------------------------------------------------------- 9. no es ácido: es la alarma
pon("metal", I.desde() + 0.16, { db: -12, vel: 1.2, que: "otra vez el foco" });
[0.04, 0.2].forEach((d, i) => pon("clic", I.niega + d, { db: -13, vel: 1.2 - 0.2 * i, que: i ? "" : "no, no" }));
pon("aire", I.suelta + 0.1, { db: -12, vel: 1.1, que: "el foco lo suelta" });
I.corre.forEach((t, i) => pon("toque", t + 0.02, { db: -12 - i, vel: 0.95 + 0.1 * (i % 2), que: i ? "" : "y se va corriendo" }));
pon("metal", I.pilla + 0.04, { db: -8, vel: 1.15, que: "¡chac!: era la alarma" });
pon("timbre", I.pilla + 0.24, { db: -13, vel: 1.2, que: "pillada" });
pon("aire", I.telon + 0.26, { db: -9, vel: 0.75, que: "se abre el telón" });
pon("desliza", I.telon + 0.34, { db: -14, vel: 0.8 });
[0.72, 0.96].forEach((d, i) => pon("toque", I.telon + d, { db: -13, vel: 1.3 + 0.1 * i, que: i ? "" : "cosen, sin parar" }));

// ---------------------------------------------------------------- 10. se apaga sola
pon("timbre", P.desde() + 0.14, { db: -14, vel: 0.9, corta: P.apaga + 0.1, que: "la alarma, ya sin ganas" });
P.palmadas.forEach((t, i) => pon("toque", t + 0.02, { db: -11 - i, vel: 0.8, que: i ? "" : "palmaditas" }));
pon("sube", P.apaga + 0.1, { db: -9, vel: 0.8, reves: true, que: "se apaga" });
pon("aire", P.apaga + 0.44, { db: -13, vel: 0.55, que: "bosteza" });
pon("clic", P.duerme + 0.1, { db: -15, vel: 0.8, que: "y se duerme" });
P.pisadas.filter((t) => t > P.corte + 0.1).forEach((t, i) => pon("madera", t, { db: -12, vel: 1.05 + 0.05 * (i % 2), que: i ? "" : "otro día, baja tan tranquilo" }));
P.ding.forEach((t, i) => pon("timbre", t + 0.04, { db: -12 - 4 * i, vel: 1.5, que: i ? "ding, más bajito" : "ding" }));

// ---------------------------------------------------------------- 11. el amigo y el cangrejo
Q.pasos.forEach((t, i) => { pon("madera", t, { db: -10, vel: 0.85 - 0.03 * i, que: i ? "" : "el amigo, de lado, escalón a escalón" }); dolor(t + 0.07, -10 - (i % 2), 1.65 + 0.08 * (i % 3)); });
for (let i = 0; i < 7; i++) pon("tic", Q.llegaC - 0.66 + i * 0.11, { db: -14 + 0.4 * i, vel: i % 2 ? 1.25 : 1.05, que: i ? "" : "patitas: baja un cangrejo" });
[0, 0.16, 0.34, 0.5].forEach((d, i) => pon("clic", Q.saluda + 0.04 + d, { db: -11 - (i % 2), vel: i % 2 ? 1.5 : 1.25, que: i ? "" : "clac, clac: saluda con la pinza" }));
pon("pelota", Q.salta + 0.04, { db: -12, vel: 1.3, que: "salta" });
pon("empujon", Q.tapa - 0.02, { db: -8, vel: 1.1, que: "a la cámara" });
pon("aire", Q.tapa + 0.2, { db: -12, vel: 1.2, que: "y pasa: otra vez la escalera" });

export default e;

// Los efectos: cada uno en lo que se mueve, en el fotograma en que se mueve (mira guia/sonido.md). La señal con estática cruje a
// pedazos; limpia, suena a cristal. Los discos, a metal; la cuerda, a algo que se aprieta; el músculo, a pisada honda.
import { v } from "#voz";
import * as A from "./video/planos/01-hook.js";
import * as B from "./video/planos/02-cabeza.js";
import * as C from "./video/planos/03-estadio.js";
import * as D from "./video/planos/04-estatica.js";
import * as E from "./video/planos/05-claro.js";
import * as O from "./video/planos/06-otro-brazo.js";
import * as R from "./video/planos/07-carrera.js";
import * as M from "./video/planos/08-espejo.js";
import * as Q from "./video/planos/09-amigo.js";

const e = [];
const pon = (sonido, t, o = {}) => e.push({ sonido, t, ...o });
const estatica = (t, db, n = 3, que = "") => { pon("cruje", t, { db, vel: 1.75, que }); for (let i = 1; i <= n; i++) pon("tic", t + 0.1 * i + 0.012 * (i % 2), { db: db - 4 - (i % 2), vel: 1.5 + 0.23 * ((i * 7) % 3), que: "" }); };
const limpia = (t, db, vel = 1.25, que = "") => pon("cristal", t, { db, vel, que });

// ---------------------------------------------------------------- 1. la barra, la cinta y la chispa
pon("sube", 0.14, { db: -13, vel: 0.9, que: "sube la barra" });
A.caen.forEach((t, i) => pon("metal", t + 0.01, { db: [-10, -10, -9, -6][i], vel: [1.2, 1.1, 1.0, 0.8][i], que: ["cae un disco a cada lado", "otro", "y otro", "¡el más grande!"][i] }));
pon("golpe", A.caen[3] + 0.11, { db: -10, vel: 0.9, que: "y se hunde con él" });
pon("aprieta", A.caen[3] + 0.34, { db: -11, vel: 0.85, que: "tiembla" });
pon("golpe-hondo", A.suelta + 0.42, { db: -8, vel: 1, que: "suelta la barra al suelo" });
pon("desliza", A.latigo + 0.06, { db: -9, vel: 1.5, que: "entra la cinta, como un látigo" });
pon("aprieta", A.aprieta + 0.03, { db: -10, vel: 1.3, que: "y aprieta el brazo" });
pon("clic", A.rayita + 0.06, { db: -9, vel: 1.25, que: "una rayita. Solo una" });
pon("toque", A.pasa + 0.06, { db: -11, vel: 1.5, que: "¿y esa chispa?" });
[0.3, 0.52, 0.74, 0.96].forEach((d, i) => pon("tic", A.pasa + d, { db: -13, vel: 1.2 + 0.14 * i, que: i ? "" : "le corre por el brazo" }));
limpia(A.entra + 0.04, -10, 1.1, "se le mete en la cabeza");
pon("empujon", A.lanza + 0.34, { db: -8, vel: 1, que: "y nosotros detrás" });

// ---------------------------------------------------------------- 2. dentro de la cabeza
pon("pelota", B.abre + 0.06, { db: -14, vel: 1.5, que: "abre los ojos" });
[0.1, 0.24, 0.38].forEach((d, i) => pon("tic", B.abre + 0.1 + d, { db: -14, vel: 1.1 + 0.1 * i, que: i ? "" : "la chispa sube por el cable" }));
pon("metal", B.prende + 0.03, { db: -8, vel: 1.1, que: "¡vuelve la luz!" });
pon("clic", B.prende + 0.17, { db: -12, vel: 1, que: "parpadea y se queda" });
pon("pelota", B.prende + 0.42, { db: -12, vel: 1.1, que: "el entrenador brinca" });

// ---------------------------------------------------------------- 3. el estadio
C.jalones.slice(0, 4).forEach((t, i) => pon("aprieta", t + 0.02, { db: -10 - (i > 2 ? 1 : 0), vel: 0.8 + 0.04 * (i % 2), que: i ? "" : "jalan todas a la vez" }));
pon("aire", C.aleja + 0.34, { db: -11, vel: 0.8, que: "nos alejamos" });
pon("canon", v.frase(4).t("100") + 0.06, { db: -10, vel: 1, que: "y no se acaba" });
pon("empujon", C.sube + 0.3, { db: -10, vel: 1.05, que: "subimos por el cable" });
pon("aire", C.grita - 0.24, { db: -13, vel: 1.3, que: "coge aire" });
pon("golpe-hondo", C.grita + 0.02, { db: -7, vel: 1.15, que: "¡grita!" });
pon("toque", C.grita + 0.2, { db: -12, vel: 1.4, que: "el grito entra en el cable" });
pon("empujon", C.baja + 0.46, { db: -9, vel: 1.15, que: "y baja corriendo" });

// ---------------------------------------------------------------- 4. se oye mal
D.rafagas.forEach((t, i) => estatica(t + (i ? 0.02 : 0.1), i < 4 ? -8 - i * 0.5 : -11, i < 4 ? 3 : 1, i ? "" : "la orden sale a pedazos"));
D.jalones.forEach((t, i) => pon("aprieta", t + 0.06, { db: i < 2 ? -9 : -13, vel: 0.8, que: i ? "" : "unas jalan" }));
pon("pelota", v.frase(5).t("qué") + 0.04, { db: -12, vel: 1.4, que: "¿qué dijo?" });
pon("aprieta", D.tarde + 0.06, { db: -8, vel: 0.95, que: "¡ah!: jalan tarde" });
D.tirones.forEach((t, i) => pon("metal", t + 0.05, { db: -11 - (i % 2), vel: 1.25 + 0.1 * (i % 2), que: i ? "" : "la barra, a tirones" }));
[0.16, 0.36, 0.6].forEach((d) => pon("tic", D.tirones[2] + d, { db: -14, vel: 0.8, que: "" }));

// ---------------------------------------------------------------- 5. cada vez más claro
pon("clic", v.frase(6).inicio + 0.11, { db: -12, vel: 0.85, que: "se enciende el gimnasio: otro día" });
E.reps.forEach((t, i) => { if (i < 3) estatica(t + (i ? 0 : 0.02), -11 - 2 * i, 2 - i, i ? "" : "cada repetición, menos estática"); if (i > 1) limpia(t + (i < 3 ? 0.12 : 0.02), -16 + 2.4 * i, 0.9 + 0.1 * i, i === 4 ? "¡clara!" : ""); if (i < 4) pon("metal", t + 0.2, { db: -15, vel: 1.3 + 0.05 * i, que: i ? "" : "la barra baja" }); });
E.suenan.slice(0, 3).forEach((t, i) => limpia(t + (i ? 0.02 : 0.08), -11, 1.3 + 0.08 * i, i ? "" : "la orden, entera"));
pon("aprieta", E.jala + 0.05, { db: -7, vel: 0.75, que: "¡jalan todas!" });
pon("aprieta", E.mas + 0.03, { db: -8, vel: 0.68, que: "más" });
pon("golpe-hondo", E.fuerte + 0.01, { db: -6, vel: 0.9, que: "¡fuerte!" });
pon("sube", E.vuela + 0.1, { db: -7, vel: 0.85, que: "la barra sale volando" });
pon("pelota", E.vuela + 0.4, { db: -14, vel: 1.5, que: "¿y eso?" });

// ---------------------------------------------------------------- 6. el otro brazo
O.sorbos.forEach((t, i) => pon("aprieta", t + 0.02, { db: -12, vel: 1.9 + 0.1 * i, que: i ? "" : "sorbe tan tranquilo" }));
pon("aire", O.abre + 0.14, { db: -11, vel: 1, que: "nos alejamos: el otro brazo trabaja" });
O.curls.slice(0, 7).forEach((t, i) => pon("metal", t + 0.17, { db: -13 - (i % 2), vel: 1.55 + 0.05 * (i % 2), que: i ? "" : "la mancuerna, sin parar" }));
pon("clic", O.foco + 0.03, { db: -11, vel: 0.9, que: "un solo brazo" });
[0.1, 0.26, 0.4, 0.56, 0.72].forEach((d, i) => pon("papel", O.vuelan + d, { db: -10 - (i % 2), vel: 1.25 + 0.1 * (i % 3), que: i ? "" : "vuelan las hojas del mes" }));
limpia(O.cruza + 0.06, -9, 1.45, "la luz se pasa al otro lado");
[0.2, 0.34, 0.47].forEach((d, i) => pon("tic", O.cruza + d, { db: -13, vel: 1.2 + 0.15 * i, que: i ? "" : "y baja por el brazo de vacaciones" }));
pon("aprieta", O.aprieta1 + 0.05, { db: -11, vel: 1.25, que: "aprieta un poquito" });
pon("aprieta", v.frase(7).t("fuerza") + 0.04, { db: -12, vel: 1.1, que: "" });
pon("cruje", O.aplasta + 0.02, { db: -7, vel: 1.25, que: "¡abolla el vaso!" });
pon("empujon", O.aplasta + 0.15, { db: -10, vel: 1.5, que: "¡chorro a la cara!" });
[0.34, 0.48].forEach((d, i) => pon("toque", O.aplasta + d, { db: -14, vel: 1.6 + 0.15 * i, que: i ? "" : "gotas" }));

// ---------------------------------------------------------------- 7. la carrera
pon("golpe", R.sale + 0.02, { db: -7, vel: 1.3, que: "¡fuera!" });
pon("aire", R.sale + 0.18, { db: -10, vel: 1.2, que: "el cerebro sale disparado" });
pon("pelota", R.crece + 0.03, { db: -8, vel: 0.85, que: "¡pop!: crece" });
R.barridos.forEach((t, i) => pon("aire", t + 0.1, { db: -10, vel: 1.1 - 0.1 * i, que: ["a la meta", "de vuelta con el músculo", "y a la meta otra vez"][i] }));
pon("papel", R.cruza + 0.05, { db: -8, vel: 1.1, que: "rompe la cinta" });
[0, 0.34].forEach((d, i) => pon("tierra", R.barridos[1] + 0.3 + d, { db: -12, vel: 1 - 0.06 * i, que: i ? "" : "pasito a pasito" }));
[0.3, 0.46].forEach((d, i) => pon("tic", R.barridos[2] + d, { db: -13, vel: 0.9, que: i ? "" : "golpea con el pie, esperando" }));
R.pasos.forEach((t, i) => pon("golpe-hondo", t + 0.02, { db: -11 + 1.5 * i, vel: 1.1 - 0.07 * i, que: i ? "" : "algo enorme se acerca" }));
pon("muro", R.llegada + 0.03, { db: -6, vel: 1, que: "¡llegó el músculo!" });
pon("pelota", R.llegada + 0.24, { db: -12, vel: 1.2, que: "y saca al cerebro de la foto" });

// ---------------------------------------------------------------- 8. el espejo
limpia(M.enciende + 0.03, -10, 1.1, "se enciende la cabeza");
limpia(M.pleno + 0.02, -8, 1.35, "del todo");
pon("aire", M.presume + 0.1, { db: -12, vel: 1, que: "a ver el espejo" });
pon("aire", M.bosteza + 0.1, { db: -12, vel: 0.62, que: "el reflejo bosteza" });
M.toques.forEach((t, i) => pon("toque", t, { db: -6, vel: 0.8 + 0.05 * i, que: i ? "" : "toc, toc en el vidrio" }));
pon("tic", M.seEntera + 0.08, { db: -11, vel: 1.1, que: "lo mira" });
pon("pelota", M.brinca + 0.02, { db: -8, vel: 1.15, que: "¡brinca!" });
pon("golpe", M.brinca + 0.37, { db: -12, vel: 1.2, que: "cae" });

// ---------------------------------------------------------------- 9. el amigo, y otra vez la barra
Q.sitios.forEach((t, i) => pon(i ? "clic" : "aprieta", t + 0.1, { db: i ? -10 : -12, vel: i ? 0.9 + 0.07 * i : 1.35, que: ["se mide el brazo", "en el ascensor", "en el súper", "en la calle", "en el gimnasio", "", ""][i] }));
pon("desliza", Q.escapa + 0.03, { db: -8, vel: 1.45, que: "se le escapa la cinta" });
pon("aire", Q.latiga - 0.04, { db: -9, vel: 1.35, que: "latigazo" });
pon("empujon", Q.TAPADO - 0.02, { db: -7, vel: 1.15, que: "¡a la cámara!, y vuelta a empezar" });

export default e;

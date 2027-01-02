// Los efectos: cada uno en lo que se mueve, en el fotograma en que se mueve (mira guia/sonido.md). La lata suena siempre a la misma lata;
// el azúcar, a cristal; lo que anota el cerebro, a clic; lo que muerde alguien, a algo blando.
import { v } from "#voz";
import * as A from "./video/planos/01-hook.js";
import * as B from "./video/planos/02-muela.js";
import * as C from "./video/planos/03-vena.js";
import * as L from "./video/planos/04-llave.js";
import * as H from "./video/planos/05-higado.js";
import * as M from "./video/planos/06-hambre.js";
import * as X from "./video/planos/07-experimento.js";
import * as W from "./video/planos/08-agua.js";
import * as Q from "./video/planos/09-amigo.js";

const e = [];
const pon = (sonido, t, o = {}) => e.push({ sonido, t, ...o });
const lata = (t, db = -9, que = "", vel = 1.32) => pon("metal", t, { db, vel, que });
const separa = (T, d) => T.reduce((a, t) => (a.length && t - a[a.length - 1] < d ? a : [...a, t]), []);

// ---------------------------------------------------------------- 1. la lata, el tobogán y el Hambre
pon("enganche", 0.05, { db: -9, vel: 1.2, que: "la anilla" });
pon("estallido", A.abre + 0.01, { db: -8, vel: 1.55, que: "¡revienta!" });
pon("aire", A.abre + 0.13, { db: -9, vel: 1.7, que: "pssst" });
pon("sube", A.sube + 0.08, { db: -11, vel: 0.9, que: "sube la espuma" });
pon("empujon", A.traga - 0.04, { db: -7, vel: 1, que: "la ola nos traga" });
pon("desliza", A.cae + 0.14, { db: -12, vel: 0.75, que: "por el tobogán" });
pon("aire", A.cae + 0.72, { db: -12, vel: 0.8, que: "bajando" });
pon("aire", v.frase(2).inicio - 0.1, { db: -13, vel: 1, que: "" });
A.vuelcan.forEach((t, i) => pon("metal", t, { db: i < 9 ? -12 : -8, vel: 1.55 + 0.035 * i, que: i ? (i === 9 ? "¡y diez!" : "") : "se vuelca una cuchara" }));
A.vuelcan.forEach((t, i) => i % 2 === 0 && pon("cristal", t + 0.115, { db: -15, vel: 1.7, que: i ? "" : "el azúcar cae" }));
pon("cristal", A.vuelcan[9] + 0.13, { db: -11, vel: 1.25, que: "" });
pon("pelota", A.llegaAbajo + 0.14, { db: -13, vel: 1.2, que: "abajo está el Hambre" });
pon("tic", A.llegaAbajo + 0.4, { db: -12, vel: 0.9, que: "golpea la mesa con el tenedor" });
pon("empujon", A.moja + 0.06, { db: -7, vel: 0.92, que: "la ola le pasa por encima" });
pon("golpe", A.moja + 0.27, { db: -9, vel: 0.85, que: "¡splash!" });
[0.06, 0.2].forEach((d, i) => pon("toque", A.escurre + d, { db: -13, vel: 1.5 + 0.2 * i, que: i ? "" : "gotea" }));
[0.12, 0.34, 0.56].forEach((d, i) => pon("tic", A.mira_ + d, { db: -9, vel: i % 2 ? 0.95 : 1.15, que: i ? "" : "tic, tac: su reloj" }));

// ---------------------------------------------------------------- 2. la boca
B.tragos.forEach((t, i) => pon("aprieta", t + 0.02, { db: -10, vel: 1.55 - 0.06 * i, que: i ? "" : "un trago tras otro" }));
pon("toque", B.rayos + 0.04, { db: -11, vel: 1.2, que: "se ve por dentro" });
pon("empujon", B.entra + 0.26, { db: -9, vel: 1.25, que: "y entramos" });
B.salen.forEach((t, i) => pon("pelota", t + 0.03, { db: -11, vel: 1.35 + 0.14 * i, que: i ? "" : "asoman las bacterias" }));
B.lanzan.forEach((t, i) => pon("toque", t + 0.31, { db: -12 - (i % 2), vel: 0.85 + 0.07 * (i % 4), que: i ? "" : "un terrón a la olla" }));
pon("aprieta", B.hierve + 0.14, { db: -11, vel: 1.8, que: "empieza a hervir" });
pon("estallido", B.revienta + 0.03, { db: -8, vel: 1.3, que: "¡ácido!" });
pon("aprieta", B.revienta + 0.26, { db: -11, vel: 1.1, que: "le escurre por la frente" });

// ---------------------------------------------------------------- 3. la montaña rusa
C.clacs.filter((t) => t > C.desde() + 0.12 && t < C.cima - 0.12).forEach((t, i) => pon("enganche", t, { db: -11 - (i % 2), vel: 1.1 - 0.012 * i, que: i ? "" : "clac, clac: sube" }));
pon("cristal", C.cima + 0.02, { db: -6, vel: 1, que: "¡la cima!" });
pon("cristal", C.cima + 0.15, { db: -10, vel: 1.4, que: "todo brilla" });
pon("cristal", C.cima + 0.29, { db: -13, vel: 1.75, que: "" });
pon("aire", C.cae + 0.06, { db: -8, vel: 0.9, que: "y para abajo" });

// ---------------------------------------------------------------- 4. la llave
pon("desliza", L.desde() + 0.24, { db: -10, vel: 0.9, que: "llega la llave" });
pon("metal", L.llegaLlave + 0.01, { db: -7, vel: 1.05, que: "entra en la cerradura" });
pon("enganche", L.gira + 0.02, { db: -5, vel: 0.8, que: "gira" });
L.puertas.forEach((t, i) => pon("madera", t + 0.1, { db: -8, vel: 1 + 0.06 * i, que: i ? "" : "se abren las puertas, una tras otra" }));
separa(L.comen, 0.13).forEach((t, i) => pon("aprieta", t, { db: -10 - (i % 2), vel: 1.6 + 0.12 * (i % 3), que: i ? "" : "ñam: el músculo se lo come" }));

// ---------------------------------------------------------------- 5. el hígado
pon("aprieta", H.desde() + 0.3, { db: -14, vel: 1.3, que: "el hígado se relame" });
pon("sube", H.corta - 0.5, { db: -13, vel: 1.2, que: "levanta la pala" });
pon("golpe", H.corta, { db: -7, vel: 1.15, que: "¡corta!" });
pon("desliza", H.alza + 0.06, { db: -12, vel: 1.35, que: "se lleva su tajada" });
pon("aprieta", H.muerde + 0.01, { db: -8, vel: 1.25, que: "ñam" });
[0, 1, 2, 4, 6].forEach((n, i) => lata(H.caen[n][0], -8 - (i > 1 ? 1 : 0), i ? "" : "caen las latas de cada día", 1.28 + 0.04 * i));
H.dias.forEach((t, i) => i && pon("papel", t + 0.13, { db: -12, vel: 1.35, que: i > 1 ? "" : "vuela la hoja del día" }));
const pu = H.golpes.map((g) => g[0]).filter((t) => t > H.caen[6][0] + 0.1 && Math.abs(t - H.dobla - 0.03) > 0.09);
pu.forEach((t, i) => pon("golpe", t, { db: t < H.dobla ? -8 : -9 + (i % 2), vel: 1.25 + 0.1 * (i % 2), que: i ? "" : "a puñetazos: azúcar en grasa" }));
pon("timbre", H.dobla + 0.03, { db: -10, vel: 1.25, que: "¡×2!" });

// ---------------------------------------------------------------- 6. el hambre y el cerebro
pon("pelota", M.frena + 0.03, { db: -9, vel: 0.9, que: "frenazo" });
pon("tic", v.frase(7).t("hambre") + 0.18, { db: -13, vel: 1, que: "parpadea" });
pon("aire", M.saluda + 0.02, { db: -12, vel: 1.5, que: "saluda" });
[0.3, 0.68].forEach((d) => pon("aire", M.saluda + d, { db: -15, vel: 1.7, que: "" }));
pon("cristal", v.frase(7).t("gracias") + 0.72, { db: -12, vel: 0.9, que: "el plato, vacío" });
pon("aire", M.sube + 0.12, { db: -10, vel: 1.05, que: "arriba, el cerebro" });
[0.3, 0.52].forEach((d, i) => pon("tic", M.sube + d, { db: -14, vel: 1.3, que: i ? "" : "listo para anotar" }));
M.palomas.forEach((t, i) => pon("clic", t, { db: -7, vel: 1.1 + 0.05 * i, que: i ? "" : "cada mordida, anotada" }));
pon("empujon", M.chorro + 0.14, { db: -7, vel: 1.2, que: "pasa el refresco, rapidísimo" });
M.medias.forEach((t, i) => pon("clic", t, { db: -8, vel: 1.1 + 0.05 * i, que: "" }));
pon("madera-rota", M.rompe, { db: -6, vel: 1.7, que: "¡se le parte el lápiz!" });
[0.34, 0.5].forEach((d, i) => pon("tic", M.rompe + d, { db: -12 - 2 * i, vel: 1.5, que: i ? "" : "cae la punta" }));

// ---------------------------------------------------------------- 7. el experimento
pon("cuadro", X.caen[0], { db: -9, vel: 1.35, que: "un cuenco de gomitas" });
lata(X.caen[1], -8, "y una lata");
pon("clic", X.igual + 0.02, { db: -7, vel: 1, que: "=: las mismas calorías" });
pon("pelota", X.saltan + 0.1, { db: -11, vel: 1.5, que: "brincan las gomitas" });
pon("desliza", X.llegan[0] + 0.02, { db: -9, vel: 1.1, que: "el mismo almuerzo para los dos" });
X.come1.forEach((t, i) => pon("cristal", t, { db: -10, vel: 1.5 + 0.1 * i, que: i ? "" : "un bocado" }));
pon("desliza", X.aparta + 0.08, { db: -10, vel: 1.4, que: "aparta el plato" });
pon("cristal", X.aparta + 0.34, { db: -11, vel: 1.15, que: "y deja el tenedor" });
pon("clic", v.frase(8).t("en", 2), { db: -11, vel: 0.85, que: "la luz, al otro lado" });
X.come2.forEach((t, i) => pon("cristal", t, { db: -10 - (i % 2), vel: 1.45 + 0.09 * (i % 3), que: i ? "" : "come, come y come" }));
pon("cristal", X.limpio + 0.03, { db: -6, vel: 1.75, que: "el plato, brillando" });

// ---------------------------------------------------------------- 8. ¿agua?
pon("tic", W.desde() + 0.34, { db: -12, vel: 0.9, que: "el Hambre sigue esperando" });
pon("tic", W.desde() + 0.58, { db: -12, vel: 0.9, que: "" });
lata(W.caeLata, -7, "cae la lata");
pon("cuadro", W.caePlato, { db: -6, vel: 1.15, que: "¡por fin, el almuerzo!" });
pon("pelota", W.caePlato + 0.16, { db: -12, vel: 1.3, que: "" });
pon("clic", W.lentes, { db: -8, vel: 1.15, que: "se pone los lentes" });
pon("aire", W.mira_ + 0.02, { db: -12, vel: 1.1, que: "a ver qué es eso" });
pon("cristal", W.vuelve, { db: -6, vel: 1.15, que: "¡agua!" });
pon("cristal", W.vuelve + 0.14, { db: -10, vel: 1.55, que: "" });
W.come.forEach((t, i) => pon(i ? "aprieta" : "cristal", t, { db: -9, vel: i ? 1.3 : 1.5, que: i ? "" : "y a comer" }));

// ---------------------------------------------------------------- 9. el amigo, y otra vez la lata
pon("aire", Q.desde() + 0.16, { db: -14, vel: 0.8, que: "el almuerzo humea" });
pon("aire", Q.bufa + 0.02, { db: -10, vel: 0.68, que: "resopla" });
pon("cristal", v.frase(10).t("almuerzo") + 0.03, { db: -12, vel: 1.4, que: "qué rico se ve" });
pon("aire", Q.voltea + 0.06, { db: -11, vel: 1.45, que: "¡hum!: voltea la cara" });
pon("desliza", Q.desliza + 0.02, { db: -9, vel: 1.05, que: "le deslizan la lata" });
lata(Q.frena, -8, "ahí está");
pon("pelota", Q.frena + 0.14, { db: -11, vel: 1.25, que: "se le ilumina la cara" });
pon("sube", Q.agarra + 0.08, { db: -11, vel: 1.15, que: "la agarra" });
pon("aprieta", Q.abraza + 0.03, { db: -8, vel: 0.95, que: "la abraza" });
[0.3, 0.56, 0.82].forEach((d, i) => pon("toque", Q.abraza + d, { db: -13, vel: 1.3 + 0.15 * i, que: i ? "" : "corazoncitos" }));
pon("sube", Q.acerca + 0.06, { db: -9, vel: 0.95, que: "nos la acerca" });
pon("empujon", v.duracion - 0.3, { db: -8, vel: 1.1, que: "a la cámara, y vuelta a empezar" });

export default e;

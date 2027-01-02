// Los efectos: cada uno en lo que se mueve, en el fotograma en que se mueve (mira guia/sonido.md). La gelatina, los cubos y la bola
// de oro suenan blandos (aprieta, pelota); el cristal del cuerpo, a cristal (toque); todo lo que se sopla, a aire.
import { v } from "#voz";
import { cae, plop, tirones } from "./video/planos/01-gelatina.js";
import * as B from "./video/planos/02-busca-salida.js";
import * as G from "./video/planos/03-globos.js";
import * as C from "./video/planos/04-gasta.js";
import * as D from "./video/planos/05-desinflan.js";
import * as V from "./video/planos/06-sangre.js";
import * as O from "./video/planos/07-oxigeno.js";
import * as N from "./video/planos/08-gas.js";
import { momentos as S } from "./video/planos/40-salida.js";
import { momentos as K, SEVAN } from "./video/planos/41-diez-kilos.js";
import { PASOS, SOPLOS } from "./video/planos/50-resopla.js";
import { momentos as R } from "./video/planos/51-sopla.js";
import { momentos as A, PISADAS } from "./video/planos/60-plastico.js";

const e = [];
const pon = (sonido, t, o = {}) => e.push({ sonido, t, ...o });

// ---------------------------------------------------------------- 1. la gelatina en la balanza
pon("aprieta", 0.06, { db: -9, vel: 0.78, que: "la gelatina cae y tiembla" });
tirones.forEach(([t], i) => pon("aprieta", t + 0.03, { db: -11, vel: [1, 1.1, 1.2, 1.32][i], que: i ? "" : "se encoge a tirones" }));
pon("empujon", plop - 0.01, { db: -9, vel: 1.15, que: "se la chupa un punto" });
pon("pelota", plop + 0.03, { db: -9, vel: 1.7, corta: plop + 0.16, que: "plop: nace la bola" });
pon("pelota", cae + 0.02, { db: -9, vel: 1.25, que: "la bola cae en el plato y rebota" });
pon("clic", cae + 0.46, { db: -17, vel: 1.2, que: "mira a un lado y al otro" });

// ---------------------------------------------------------------- busca la salida por el cuerpo de cristal
pon("aire", B.corre + 0.12, { db: -11, vel: 1.1, que: "sale corriendo hacia el brazo" });
pon("aprieta", B.infla + 0.12, { db: -10, vel: 0.95, que: "infla el bíceps" });
pon("aprieta", B.bombea + 0.02, { db: -11, vel: 1.12 });
pon("aire", B.falla + 0.1, { db: -12, vel: 1.35, reves: true, que: "se desinfla" });
pon("sube", B.sube + 0.22, { db: -11, que: "sube a la cabeza" });
pon("toque", B.frente + 0.02, { db: -10, vel: 0.9, que: "choca con la frente" });
B.empujones.forEach((t, i) => pon("toque", t + 0.02, { db: -12, vel: [1, 1.08, 1.16][i], que: i ? "" : "empuja: casi no sale" }));
pon("aire", B.resbala + 0.12, { db: -15, vel: 0.8, que: "la gota se va sin ella" });
B.rebotes.forEach(([t], i) => pon("pelota", t + 0.01, { db: [-11, -10, -11, -10, -9][i], vel: [1.05, 1.18, 0.96, 1.26, 1.1][i], corta: i < 4 ? t + 0.16 : undefined, que: i ? "" : "rebota por todo el cuerpo" }));
pon("empujon", B.lanza + 0.24, { db: -8, que: "nos lanzamos a la panza" });

// ---------------------------------------------------------------- 2. los globos de aceite se desinflan
pon("aprieta", G.nosVe - 0.5, { db: -15, vel: 0.8, que: "los globos se mecen" });
pon("clic", G.nosVe + 0.02, { db: -15, vel: 1.25, que: "nos ve" });
pon("aprieta", G.choca + 0.02, { db: -8, vel: 0.72, que: "el globo se aplasta" });
pon("pelota", G.lanza + 0.02, { db: -10, vel: 1.1, corta: G.lanza + 0.2, que: "y rebota" });
pon("pelota", G.recae + 0.01, { db: -12, vel: 0.95, corta: G.recae + 0.2 });
pon("aprieta", G.burbujaSube + 0.06, { db: -16, vel: 1.5, que: "una burbuja de aceite sube" });
pon("toque", G.burbujaPop, { db: -14, vel: 1.6, que: "y revienta arriba" });
pon("aire", C.gasta + 0.04, { db: -9, vel: 1.05, que: "pasa corriendo, con la estela" });
C.pasos.filter((t) => t > C.gasta).forEach((t, i) => pon("tierra", t + 0.01, { db: -14, vel: 1.45 + 0.08 * (i % 2), lp: 3600, que: i ? "" : "sus pasos" }));
pon("tic", C.coge + 0.02, { db: -17, vel: 1.2, que: "agarra un bocado" });
pon("aprieta", C.muerde + 0.03, { db: -11, vel: 1.75, que: "muerde" });
pon("empujon", C.entra + 0.1, { db: -8, vel: 1.1, que: "nos metemos en la panza" });
D.ola.forEach((t, i) => pon("aprieta", t + 0.06, { db: -12, vel: [1.3, 1.2, 1.1, 1, 0.9][i], que: i ? "" : "se van desinflando, en ola" }));
pon("aire", D.ola[2] + 0.1, { db: -12, vel: 0.62, reves: true, que: "pierden aire" });
pon("pelota", D.brinca + 0.02, { db: -10, vel: 1.35, corta: D.brinca + 0.17, que: "ella brinca fuera" });
pon("aprieta", D.chapuzon + 0.02, { db: -8, vel: 0.95, que: "chapuzón en la sangre" });
pon("empujon", D.zambulle + 0.08, { db: -9, vel: 1.05, que: "nos zambullimos con ella" });

// ---------------------------------------------------------------- 3. el tobogán, el oxígeno y el fogonazo
pon("aire", V.cae + 0.24, { db: -10, vel: 0.62, que: "se desliza por la sangre" });
pon("sube", V.vuelta + 0.12, { db: -11, vel: 1.15, que: "da una vuelta entera" });
pon("clic", V.asoma + 0.04, { db: -16, vel: 1.1, que: "ve el músculo al fondo" });
V.late.forEach((t, i) => pon("late", t, { db: [-13, -11, -12][i], que: i ? "" : "el músculo late" }));
pon("aire", V.sale + 0.08, { db: -11, vel: 1.25, que: "sale de la vena" });
pon("pelota", V.posa + 0.02, { db: -13, vel: 1.25, corta: V.posa + 0.16, que: "se posa" });
pon("aprieta", O.abre + 0.12, { db: -8, vel: 0.62, que: "el músculo se abre como una flor" });
O.late.forEach((t) => pon("late", t, { db: -13 }));
pon("sube", O.primera + 0.1, { db: -12, vel: 1.45, que: "llega el primer oxígeno" });
pon("aire", O.soplo + 0.1, { db: -8, vel: 0.66, que: "el soplo trae el resto" });
pon("sube", O.giran + 0.2, { db: -11, vel: 0.72, que: "giran y se aprietan" });
pon("aprieta", O.aprieta + 0.01, { db: -10, vel: 1.4, que: "aprieta los ojos" });
pon("estallido", O.fogon + 0.03, { db: -6, lp: 9000, que: "el fogonazo" });
pon("clic", N.nace + 0.44, { db: -16, vel: 1.3, que: "ya es una burbuja" });
pon("toque", N.gotea + 0.01, { db: -16, vel: 1.5, que: "se le escapa una gota" });
pon("toque", N.plic, { db: -11, vel: 1.15, que: "plic: un poco de agua" });
pon("aprieta", N.tiembla + 0.05, { db: -14, vel: 1.5, que: "algo tiembla abajo" });
pon("aprieta", N.tiembla + 0.3, { db: -12, vel: 1.3 });
pon("estallido", N.geiserEn + 0.05, { db: -12, lp: 1400, reves: true, que: "sube el géiser" });
pon("aire", N.geiserEn + 0.16, { db: -7, vel: 0.55, que: "mucho gas" });
[0.34, 0.46, 0.57, 0.7].forEach((d, i) => pon("toque", N.geiserEn + d, { db: -16, vel: [1.5, 1.3, 1.65, 1.4][i], que: i ? "" : "burbujas que chocan" }));

// ---------------------------------------------------------------- 4. ¿y por dónde sale?
pon("aprieta", S.resbalan - 0.24, { db: -15, vel: 1.45, que: "la burbuja tiembla en la panza" });
pon("aire", S.resbalan + 0.24, { db: -11, vel: 0.72, que: "resbala hacia atrás y la cámara se abre" });
pon("golpe", S.tapa + 0.03, { db: -11, vel: 1.15, que: "se tapa con las dos manos" });
pon("aprieta", S.no + 0.03, { db: -11, vel: 1.2, que: "frena en seco" });
[0.16, 0.3, 0.44, 0.6].forEach((d, i) => pon("tic", S.no + d, { db: -16, vel: [1, 1.1, 0.94, 1.05][i], lp: 6000, que: i ? "" : "dice que no" }));
pon("sube", S.sube + 0.22, { db: -9, que: "se devuelve y sube" });
pon("estallido", S.boca - 0.02, { db: -12, lp: 1500, reves: true, que: "se encienden los pulmones" });
pon("aire", S.boca + 0.2, { db: -7, vel: 0.6, que: "la bocanada" });
pon("pelota", S.boca + 0.34, { db: -14, vel: 1.5, corta: S.boca + 0.5, que: "la burbuja sale feliz" });

// diez kilos
const T7 = v.frase(7).inicio;
pon("aprieta", T7 + 0.18, { db: -9, vel: 0.85, que: "los diez cubos caen en el plato" });
pon("hueco", T7 + 0.19, { db: -16, vel: 0.8 });
[0.28, 0.38, 0.52].forEach((d, i) => pon("tic", T7 + d, { db: -16, vel: 1 + 0.08 * i, que: i ? "" : "la aguja sube" }));
pon("aire", K.entra + 0.06, { db: -12, vel: 0.85, que: "se asoma él" });
pon("aire", K.sopla - 0.12, { db: -12, vel: 1.2, reves: true, que: "toma aire" });
pon("aire", K.sopla + 0.22, { db: -7, vel: 0.5, que: "sopla" });
SEVAN.forEach((t, i) => pon("aprieta", t + 0.05, { db: i % 2 ? -14 : -12, vel: 1.4 + 0.06 * ((i * 3) % 5), que: i ? "" : "los cubos se van, de uno en uno" }));
pon("aire", K.ocho + 0.5, { db: -10, vel: 0.55, que: "la nube se lo lleva todo" });
[0.12, 0.25, 0.37].forEach((d, i) => pon("toque", K.agua + d, { db: -14, vel: [1.25, 1.4, 1.15][i], que: i ? "" : "gotas de agua en el plato" }));

// ---------------------------------------------------------------- 5. respirar rápido no; moverse sí
SOPLOS.filter((t) => t > v.frase(8).inicio + 0.06).forEach((t, i) => pon("aire", t + 0.08, { db: -11, vel: 1.3 + 0.06 * (i % 3), que: i ? "" : "resopla como locomotora" }));
pon("sube", v.frase(8).t("marea") + 0.12, { db: -12, vel: 0.62, reves: true, que: "se marea" });
pon("aire", v.frase(8).t("sale") + 0.25, { db: -12, vel: 0.62, que: "la cámara se aleja: está trotando" });
PASOS.forEach((t, i) => { pon("tierra", t + 0.01, { db: -14, vel: i % 2 ? 1.06 : 0.98, que: i ? "" : "sus pisadas" }); if (t + 0.26 < v.frase(9).inicio) pon("aire", t + 0.14, { db: -11, vel: i % 2 ? 0.86 : 0.78, que: i ? "" : "cada paso suelta su bocanada" }); });
pon("aprieta", R.gota + 0.16, { db: -16, vel: 1.6, que: "la gota se le forma en la sien" });
pon("toque", R.cae + 0.02, { db: -13, vel: 1.3, que: "la gota de sudor" });
pon("aire", R.aire + 0.22, { db: -11, vel: 0.9, reves: true, que: "toma aire" });
pon("aire", R.sopla + 0.22, { db: -7, vel: 0.48, que: "el río de oro" });
pon("aire", R.sopla + 0.6, { db: -10, vel: 0.66 });

// ---------------------------------------------------------------- 6. el amigo envuelto en plástico
PISADAS.forEach((t, i) => pon("tierra", t, { db: -15, vel: i % 2 ? 1.1 : 1, que: i ? "" : "sus pisadas" }));
pon("cruje", A.brillo + 0.06, { db: -13, vel: 1.35, que: "el brillo del plástico" });
pon("toque", A.sudor + 0.05, { db: -15, vel: 1.4, que: "las gotas" }); pon("toque", A.sudor + 0.2, { db: -16, vel: 1.25 });
pon("aire", A.escapa + 0.16, { db: -9, vel: 0.72, que: "se le escapa la nube" });
pon("pelota", A.escapa + 0.3, { db: -13, vel: 1.5, corta: A.escapa + 0.46, que: "y la burbuja" });
pon("empujon", A.llena + 0.52, { db: -8, vel: 0.95, que: "el oro lo llena todo" });

export default e;

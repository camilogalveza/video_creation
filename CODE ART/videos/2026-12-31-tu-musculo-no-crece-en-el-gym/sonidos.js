// Los efectos: cada uno en lo que se mueve, en el fotograma en que se mueve (mira guia/sonido.md). El brazo inflado suena a agua y a
// goma (hueco, pelota); los hilos, a cuerda (aprieta, desliza); los ladrillos, a juguete (madera, cuadro); la luz, a clic.
import { v } from "#voz";
import * as A from "./video/planos/01-hook.js";
import * as B from "./video/planos/02-cable.js";
import * as C from "./video/planos/03-obra.js";
import * as D from "./video/planos/04-noche.js";
import * as E from "./video/planos/05-ladrillos.js";
import * as S from "./video/planos/06-sueno.js";
import * as Q from "./video/planos/07-encargo.js";
import * as F from "./video/planos/08-foto.js";

const e = [];
const pon = (sonido, t, o = {}) => e.push({ sonido, t, ...o });

// ---------------------------------------------------------------- 1. el brazo que se infla
pon("metal", 0.08, { db: -12, vel: 0.9, que: "la mancuerna empieza a subir" });
A.subidas.forEach((t, i) => { pon("aprieta", t, { db: i ? -7 : -10, vel: i ? 0.72 : 0.95, que: i ? "el bíceps se vuelve una bola" : "primera subida: se hincha" }); pon("metal", t + 0.1, { db: -14, vel: 1.05 - 0.1 * i, que: i ? "" : "los discos" }); });
pon("aprieta", A.subidas[1] + 1.06, { db: -14, vel: 1.15, que: "aguanta arriba, temblando" });
pon("hueco", A.vidrio + 0.12, { db: -9, vel: 0.8, que: "la piel se hace vidrio: agua adentro" });
pon("pelota", A.bota + 0.04, { db: -8, vel: 0.62, que: "bota como un globo de agua" });
pon("hueco", A.bota + 0.34, { db: -13, vel: 1.1, que: "chapotea" });
pon("aire", A.suelta + 0.22, { db: -8, vel: 1.25, que: "se le escapa el chorro" });
pon("desliza", A.suelta + 0.5, { db: -13, vel: 0.9, que: "y se desinfla" });
pon("toque", A.normal + 0.12, { db: -14, vel: 1.2, que: "vuelve a su tamaño" });
pon("clic", A.normal + 0.5, { db: -17, vel: 1.1, que: "nos mira" });
pon("empujon", A.lanza + 0.34, { db: -9, vel: 0.9, que: "nos lanzamos al bíceps" });

// ---------------------------------------------------------------- 2. el cable de hilos y la orden
pon("aire", v.frase(3).inicio + 0.34, { db: -13, vel: 0.7, que: "el cable pasa por delante" });
pon("desliza", B.abreUno + 0.16, { db: -10, vel: 0.8, que: "se abre la punta" });
pon("estallido", B.abreTodo + 0.06, { db: -9, vel: 1.35, que: "se abre en miles de hilos" });
pon("tic", B.abreTodo + 0.3, { db: -15, vel: 1.2, que: "se sueltan los últimos" });
pon("aire", B.vuela + 0.44, { db: -11, vel: 1, que: "volamos entre los hilos" });
pon("metal", B.levanta + 0.2, { db: -8, vel: 0.8, que: "levanta pesado" });
pon("aprieta", B.levanta + 0.56, { db: -11, vel: 0.8, que: "el brazo tiembla" });
pon("aire", B.cortes[1] + 0.2, { db: -13, vel: 0.8, que: "otra vez entre los hilos" });
pon("aprieta", B.tensa + 0.08, { db: -8, vel: 1.3, que: "los hilos se tensan" });
pon("desliza", B.tensa + 0.5, { db: -13, vel: 1.5, que: "como cuerdas" });
pon("timbre", B.orden + 0.1, { db: -11, vel: 1.25, que: "la orden: un chispazo" });
pon("aire", B.orden + 0.42, { db: -12, vel: 1.5, que: "corre por el hilo" });
pon("sube", B.todos + 0.22, { db: -10, vel: 1.2, que: "se les prende a todos: ¡a construir!" });
pon("toque", B.todos + 0.56, { db: -14, vel: 1.3, que: "saltan los obreros" });

// ---------------------------------------------------------------- 3. la obra se frena y se hace de noche
C.brincan.forEach((t, i) => pon("toque", t + 0.02, { db: -12, vel: 1 + 0.16 * i, que: i ? "" : "los obreros brincan al hilo" }));
pon("madera", C.pone + 0.14, { db: -10, vel: 1.25, que: "¡toc!: el primer ladrillo" });
pon("cruje", C.salta + 0.18, { db: -10, vel: 1.2, que: "el hilo se sacude" });
pon("madera", C.salta + 0.46, { db: -12, vel: 1.5, que: "y el ladrillo salta" });
pon("metal", C.afuera + 0.18, { db: -10, vel: 0.9, que: "afuera, él sigue levantando" });
pon("aprieta", C.lenta + 0.22, { db: -9, vel: 0.6, que: "la obra, en cámara lenta" });
pon("hueco", C.escapa + 0.34, { db: -12, vel: 0.7, que: "el ladrillo se le escapa" });
D.apagan.forEach((t, i) => pon("clic", t + 0.02, { db: -8, vel: 0.72 - 0.08 * i, que: i ? "" : "¡clac!: se apagan las luces del gimnasio" }));
pon("tic", D.brilla + 0.1, { db: -13, vel: 1.5, que: "brilla la orden en la oscuridad" });
D.focos.forEach((t, i) => pon("metal", t + 0.06, { db: -9, vel: 1.2 + 0.15 * i, que: i ? "" : "¡chac!: los reflectores de la obra" }));
D.ponen.filter((t) => t > D.focos[1] + 0.3).forEach((t, i) => { if (i % 2 === 0) pon("madera", t + 0.02, { db: -13, vel: 1.15 + 0.05 * (i % 6), que: i ? "" : "un ladrillo tras otro, toda la noche" }); });

// ---------------------------------------------------------------- 4. los ladrillos vienen de la comida
pon("metal", E.pincha + 0.04, { db: -11, vel: 1.7, que: "pincha el huevo" });
pon("estallido", E.revienta + 0.06, { db: -10, vel: 1.5, que: "el bocado estalla en ladrillos" });
[0, 0.12, 0.22, 0.36].forEach((d, i) => pon("madera", E.cae + d, { db: -11 - i, vel: 1.1 + 0.14 * i, que: i ? "" : "llueven ladrillos" }));
E.engorda.slice().sort((a, b) => a - b).forEach((t, i) => pon("pelota", t + 0.06, { db: -11, vel: 0.8 + 0.1 * i, que: i ? "" : "los hilos engordan, uno a uno" }));
pon("sube", E.listo + 0.06, { db: -11, vel: 1.1, que: "¡listo!" });
pon("timbre", E.listo + 0.3, { db: -14, vel: 1.1, que: "gordos y brillantes" });

// la noche
pon("clic", S.prende + 0.06, { db: -10, vel: 1.1, que: "se prende la obra debajo de la cobija" });
S.martillos.forEach((t, i) => pon("madera", t, { db: -14 - (i % 2), vel: i % 2 ? 1.5 : 1.3, que: i ? "" : "martillan, bajito" }));
pon("pitido", S.abre - 0.3, { db: -17, vel: 1.1, que: "el celular" });
pon("pelota", S.abre + 0.06, { db: -11, vel: 1.9, que: "abre los ojos como platos" });
for (let i = 0; i < 5; i++) pon("tic", S.abre + 0.42 + i * 0.12, { db: -14, vel: 1.1 + 0.06 * i, que: i ? "" : "el reloj corre" });
pon("aire", S.amanece + 0.2, { db: -14, vel: 0.7, que: "amanece" });
S.caen.forEach((t, i) => pon("madera", t + 0.06, { db: -10, vel: 0.8 - 0.06 * i, que: i ? "" : "se caen ladrillos del muro" }));
pon("golpe", S.letrero + 0.1, { db: -8, vel: 1, que: "¡pum!: cae el letrero" });
pon("metal", S.letrero + 0.44, { db: -14, vel: 0.7, que: "y se balancea" });

// ---------------------------------------------------------------- 5. lo encargas: la mesa, la cama y el amigo
pon("metal", Q.desde() + 0.5, { db: -12, vel: 0.95, que: "otra vez la pesa" });
pon("hueco", Q.vidrio + 0.12, { db: -12, vel: 0.9, que: "adentro: nadie construye" });
Q.niega.forEach((t, i) => pon("clic", t + 0.12, { db: -14, vel: i % 2 ? 1 : 1.25, que: i ? "" : "no, no, no" }));
pon("aprieta", Q.niega[2] + 0.5, { db: -14, vel: 1.1, que: "se encoge de hombros" });
pon("aire", Q.sube + 0.12, { db: -11, vel: 1.3, que: "levanta el sello" });
pon("golpe-hondo", Q.sella + 0.02, { db: -7, vel: 1.05, que: "¡PUM!: lo encarga" });
pon("papel", Q.vuela - 0.1, { db: -11, vel: 1.1, que: "el pedido se despega" });
Q.barridos.forEach((t, i) => pon("empujon", t + 0.12, { db: -10, vel: 1.25 + 0.1 * i, que: i ? "barrido a la cama" : "barrido a la mesa" }));
pon("pelota", Q.crece[0] + 0.1, { db: -12, vel: 1.3, que: "se prende la obra en el brazo" });
pon("aprieta", Q.muerde - 0.02, { db: -12, vel: 1.9, que: "muerde" });
pon("pelota", Q.crece[1] + 0.06, { db: -8, vel: 0.95, que: "¡pop!: crece" });
pon("pelota", Q.crece[2] + 0.06, { db: -8, vel: 0.78, que: "¡pop!: y crece más" });
pon("timbre", Q.crece[2] + 0.3, { db: -14, vel: 0.9, que: "duerme feliz" });
pon("metal", F.desde() + 0.3, { db: -12, vel: 1.05, que: "el amigo levanta" });
pon("hueco", F.suelta - 0.5, { db: -11, vel: 1, que: "su globo de agua" });
pon("aire", F.suelta + 0.24, { db: -13, vel: 1.1, que: "suelta la pesa" });
pon("metal", F.cae + 0.01, { db: -7, vel: 0.66, que: "¡CLANC!" });
pon("golpe-hondo", F.cae + 0.03, { db: -10, vel: 1.2, que: "" });
F.rebota.forEach((t, i) => pon("metal", t + 0.02, { db: -13 - 3 * i, vel: 0.9 + 0.15 * i, que: i ? "" : "rebota" }));
pon("empujon", F.corre + 0.2, { db: -9, vel: 1.3, que: "sale corriendo" });
pon("desliza", F.frena + 0.06, { db: -11, vel: 1.2, que: "frena delante del espejo" });
pon("pelota", F.posa + 0.04, { db: -12, vel: 1.1, que: "posa" });
pon("cuadro", F.flash + 0.02, { db: -7, vel: 1, que: "¡flash!" });
pon("aire", F.abre + 0.22, { db: -12, vel: 0.8, que: "el blanco se abre al brazo del principio" });

export default e;

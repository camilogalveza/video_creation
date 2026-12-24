// Los efectos: cada uno en lo que se mueve, en el fotograma en que se mueve (mira guia/sonido.md).
import { v } from "#voz";
import { suelta, clava } from "./video/planos/01-montana.js";
import { pasaBus, sube, llega } from "./video/planos/02-calle.js";
import { baja } from "./video/planos/03-teleferico.js";
import { arropa, Tquema, FAB } from "./video/planos/04-cobija.js";
import { Tasf, Tlad, Ttraga, noche, suelta as escapa, entran } from "./video/planos/05-ladrillo.js";
import { Tbar, Tdos, Totros } from "./video/planos/06-barrios.js";
import { crece, Tsom, Tenf, Tdos as Tmenos } from "./video/planos/07-arbol.js";
import { vuelve, trepa } from "./video/planos/08-calor.js";
import { abre, niebla } from "./video/planos/09-chaqueta.js";

const e = [];
const pon = (sonido, t, o = {}) => e.push({ sonido, t, ...o });
const medio = ([a, b], u = 0.5) => a + (b - a) * u;
const f = (n) => v.frase(n);

// la montaña: la niebla se abre, la ciudad se suelta, resbala y se clava
pon("aire", 0.02, { ancla: "empieza", db: -10, vel: 0.6, que: "la cámara sale de la niebla" });
pon("aire", f(1).t("ya") + 0.25, { db: -12, vel: 0.8, que: "la niebla se abre" });
pon("aire", f(1).fin - 0.1, { db: -15, vel: 0.6, que: "los últimos jirones se van; aparece la ciudad" });
pon("aire", f(2).t("entera") + 0.1, { db: -13, vel: 0.55, que: "la cámara se aleja hasta ver toda la montaña" });
pon("roca", suelta + 0.04, { db: -9, vel: 0.9, que: "la ciudad se suelta" });
[0.32, 0.52, 0.7, 0.84].forEach((u, i) => pon("roca", medio([suelta, clava], u), { db: -14 + i, vel: [1.15, 1, 1.1, 0.92][i], que: i ? "" : "resbala entre piedras" }));
pon("empujon", clava - 0.1, { db: -9, vel: 0.85, que: "baja cada vez más rápido" });
pon("golpe-hondo", clava, { db: -7, vel: 0.85, que: "se clava abajo" });

// la calle: el termómetro, el bus que cambia de época y el salto a 14
pon("aire", f(3).inicio + 0.45, { db: -16, vel: 0.5, que: "el viento frío mueve la ruana" });
[0.25, 0.5, 0.75].forEach((u, i) => pon("tic", medio(llega, u), { db: -16, vel: 1 + i * 0.06, que: i ? "" : "sube el termómetro" }));
pon("clic", llega[1], { db: -13, que: "12,6 grados" });
pon("aire", medio(pasaBus), { db: -9, vel: 0.65, que: "pasa el bus y trae la calle de hoy" });
[0.3, 0.55, 0.78].forEach((u, i) => pon("tic", medio(sube, u), { db: -15, vel: 1.05 + i * 0.08, que: i ? "" : "la temperatura sube" }));
pon("clic", sube[1], { db: -11, que: "14 grados" });

// el teleférico
pon("aire", f(4).inicio + 0.6, { db: -15, vel: 0.55, que: "el viento en la cabina helada" });
pon("desliza", f(4).inicio + 1.9, { db: -15, vel: 0.8, que: "la cabina rueda por el cable" });
pon("clic", f(4).t("grado"), { db: -14, que: "aparece el marcador" });
pon("enganche", baja[0] + 0.05, { db: -11, que: "la cabina se suelta hacia abajo" });
pon("aire", medio(baja), { db: -10, vel: 0.6, que: "baja al calor" });
[0.4, 0.62, 0.82].forEach((u, i) => pon("tic", medio(baja, u), { db: -16, vel: 1 + i * 0.07, que: i ? "" : "sube el marcador" }));
pon("clic", baja[1], { db: -13, que: "+1,2 grados" });

// el planeta y la cobija
pon("aire", f(5).inicio + 0.55, { db: -13, vel: 0.5, que: "la cámara se acerca al planeta" });
{ let antes = -1, n = 0; for (const t of FAB.map((q) => q.t).sort((a, b) => a - b)) { if (t - antes < 0.1) continue; pon("golpe", t + 0.1, { db: -13 - (n % 2), vel: [1.15, 1, 1.25][n % 3], que: n ? "" : "salen las chimeneas" }); antes = t; n++; } }
pon("aire", Tquema + 0.45, { db: -14, vel: 0.65, que: "sale el humo" });
pon("aire", medio(arropa), { db: -9, vel: 0.5, que: "la cobija envuelve el planeta" });
pon("aprieta", arropa[1] + 0.04, { db: -9, vel: 0.85, que: "la cobija se aprieta" });

// la calle de ladrillo
pon("sube", f(6).inicio + 0.6, { db: -14, vel: 0.6, que: "sale el sol" });
pon("late", Tasf, { db: -14, que: "los rayos entran en el asfalto" });
pon("late", Tlad, { db: -13, vel: 1.05, que: "y en el ladrillo" });
{ let antes = Tlad + 0.1, n = 0; for (const t of entran) { if (t - antes < 0.24 || Math.abs(t - Tasf) < 0.12 || t > noche[0]) continue; pon("tic", t, { db: -16, vel: 0.85 + (n % 3) * 0.08, lp: 6000, que: n ? "" : "la pared se traga el calor" }); antes = t; n++; } }
pon("empujon", Ttraga + 0.3, { db: -12, vel: 0.8, lp: 2500, que: "todo queda al rojo" });
pon("aire", medio(noche), { db: -12, vel: 0.55, que: "cae la noche" });
pon("sube", escapa + 0.35, { db: -10, vel: 0.7, que: "el calor sale de las paredes" });
pon("sube", escapa + 0.8, { db: -13, vel: 0.85, corta: f(7).inicio });

// los barrios de noche
pon("aire", f(7).inicio + 0.35, { db: -14, vel: 0.6, que: "volamos sobre la ciudad" });
[0, 1, 2, 3].forEach((i) => pon("clic", Tbar + 0.1 + i * 0.13, { db: -14 - (i % 2), vel: 0.85 + i * 0.07, que: i ? "" : "los barrios se encienden" }));
pon("late", f(7).t("grados") + 0.1, { db: -12, que: "+2 grados" });
pon("sube", Totros - 0.2, { db: -13, reves: true, vel: 0.8, que: "los otros barrios se enfrían" });

// el árbol
pon("tierra", crece[0] + 0.12, { db: -11, que: "brota el árbol" });
pon("sube", medio(crece, 0.4), { db: -10, vel: 0.65, que: "crece" });
pon("papel", crece[1] - 0.12, { db: -13, vel: 1.1, que: "se abren las hojas" });
pon("aire", medio([crece[1], Tsom]), { db: -16, vel: 0.5, que: "el viento mueve la copa" });
pon("aire", medio([Tsom, Tenf]) + 0.15, { db: -11, vel: 0.55, que: "la sombra se extiende" });
[0, 0.28, 0.56].forEach((d, i) => pon("tic", Tmenos - 0.42 + d, { db: -16, vel: 1.1 - i * 0.08, que: i ? "" : "baja la temperatura del suelo" }));
pon("clic", Tmenos + 0.27, { db: -13, vel: 0.9, que: "−1,8 grados" });

// la ciudad vuelve arriba y el calor la alcanza
pon("roca", vuelve[0] + 0.25, { db: -12, reves: true, vel: 0.85, que: "la ciudad vuelve a subir" });
pon("aire", medio(vuelve), { db: -11, vel: 0.55 });
pon("golpe-hondo", vuelve[1], { db: -10, que: "encaja en su sitio" });
pon("aire", trepa[0] + 0.62, { db: -12, vel: 0.6, que: "la cámara mira al valle" });
pon("empujon", medio(trepa, 0.6), { db: -9, vel: 0.7, que: "el calor trepa por la montaña" });
[0.55, 0.7, 0.85].forEach((u, i) => pon("tic", medio(trepa, u), { db: -15, vel: 1 + i * 0.08, que: i ? "" : "sube la temperatura" }));
pon("clic", trepa[1] + 0.03, { db: -11, que: "14 grados" });

// el amigo de la chaqueta
pon("aire", f(10).inicio + 0.12, { db: -13, vel: 0.95, que: "entra el amigo" });
pon("late", f(10).t("todavía"), { db: -15, vel: 1.25, que: "le salta el sudor" });
pon("aire", abre[0] - 0.32, { db: -13, vel: 1.05, que: "levanta el paraguas" });
pon("papel", abre[0] + 0.14, { db: -9, vel: 0.9, que: "el paraguas se abre" });
pon("enganche", abre[1], { db: -12, que: "y encaja" });
pon("aire", niebla[0] + 0.5, { db: -12, vel: 0.5, que: "llega la niebla y vuelve a empezar" });

export default e;

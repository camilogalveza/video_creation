// Los efectos: cada uno en lo que se mueve, en el fotograma en que se mueve (mira guia/sonido.md).
// Solo usa los momentos de los planos y el principio de cada frase: sirve igual para la versión en español y en inglés.
import { v } from "#voz";
import { momentos as m1 } from "./video/planos/01-hook.js";
import { momentos as m2 } from "./video/planos/02-montana.js";
import { momentos as m3 } from "./video/planos/03-datos.js";
import { momentos as m4 } from "./video/planos/04-crewai.js";
import { momentos as m5 } from "./video/planos/05-medidores.js";
import { momentos as m6 } from "./video/planos/06-recomendacion.js";
import { momentos as m7 } from "./video/planos/07-correo.js";
import { momentos as m8 } from "./video/planos/08-bees.js";
import { momentos as m9 } from "./video/planos/09-dashboard.js";
import { momentos as m10 } from "./video/planos/10-piloto.js";
import { momentos as m11 } from "./video/planos/11-pais.js";
import { momentos as m12 } from "./video/planos/12-cierre.js";

const e = [];
const pon = (sonido, t, o = {}) => e.push({ sonido, t, ...o });
const F = (n) => v.frase(n);

// 1. el hook: la lluvia de monedas, la fila, las etiquetas, el desagüe y el rescate
pon("aire", 0, { ancla: "empieza", db: -9, vel: 0.8, que: "llueven las monedas" });
m1.cae.forEach((t, i) => pon("enganche", t, { db: -13 - (i % 2), vel: 0.9 + 0.05 * i, que: "una moneda se posa en la fila" }));
pon("papel", m1.promo + 0.25, { db: -14, que: "caen las etiquetas sobre las monedas" });
pon("tic", m1.uno + 0.1, { db: -15, que: "la quinta tiembla" });
pon("tic", m1.uno + 0.25, { db: -16, vel: 1.1, que: "la quinta tiembla" });
pon("empujon", m1.hunde, { db: -8, que: "el desagüe se traga la moneda" });
pon("aire", m1.agentes, { ancla: "empieza", db: -11, vel: 1.1, que: "llegan los agentes" });
pon("sube", m1.rescate, { db: -11, que: "el rayo sube la moneda" });
pon("cash", m1.vuelve - 0.3, { db: -10, que: "la moneda vuelve a brillar" });
// 2. la montaña de etiquetas, la cifra y la lupa enterrada
pon("aire", F(3).inicio + 0.05, { ancla: "empieza", db: -12, vel: 0.6, que: "llueven las etiquetas y la cámara se aleja" });
for (let i = 1; i <= 4; i++) pon("tic", m2.cifra - 0.6 - (4 - i) * 0.35, { db: -16, vel: 1 + i * 0.04, que: "la cifra corre" });
pon("clic", m2.cifra, { db: -11, que: "1.200 millones" });
pon("papel", m2.cifra + 0.9, { db: -15, vel: 0.9, que: "siguen cayendo etiquetas" });
pon("aire", m2.lupa, { ancla: "empieza", db: -14, vel: 0.9, que: "la cámara va a la lupa" });
pon("papel", m2.avalancha + 0.2, { db: -9, vel: 0.85, que: "la avalancha entierra la lupa" });
pon("golpe", m2.avalancha + 0.45, { db: -12, que: "la lupa queda enterrada" });
// 3. el amanecer y el tanque de datos
pon("aire", m3.sol, { ancla: "empieza", db: -14, vel: 0.5, que: "sale el sol" });
m3.facturas.filter((_, i) => i % 9 === 0).forEach((t, i) => pon("papel", t + 0.5, { db: -17 + (i % 2), vel: 1.1, que: "llegan tablas de datos" }));
pon("clic", m3.lleno, { db: -11, que: "Brewdat 4.0" });
// 4. el monitor de CrewAI y el escudo
pon("aire", m4.entran - 0.45, { ancla: "empieza", db: -12, vel: 1.2, que: "los agentes entran en la pantalla" });
pon("clic", m4.cmd + 0.05, { db: -11, que: "sale el comando" });
pon("clic", m4.flow + 0.05, { db: -12, vel: 1.1, que: "Flow Started" });
pon("metal", m4.escudo + 0.15, { db: -11, que: "se enciende el escudo" });
// 5. los medidores
pon("desliza", F(6).inicio + 0.1, { ancla: "empieza", db: -14, que: "la cinta corre" });
pon("desliza", m5.arcos + 0.2, { db: -12, vel: 1.1, que: "entran los arcos" });
pon("pitido", m5.volumen + 0.1, { db: -13, que: "se enciende ¿volumen?" });
pon("pitido", m5.inversion + 0.1, { db: -12, vel: 0.9, que: "se enciende ¿ROI?" });
pon("desliza", m5.para, { db: -13, vel: 0.7, reves: true, que: "la cinta frena" });
pon("enganche", m5.atrapa + 0.2, { db: -11, que: "el agente agarra la roja" });
pon("sube", m5.atrapa + 0.45, { db: -13, que: "se la lleva" });
// 6. la recomendación en la pantalla
pon("aire", m6.entra - 0.5, { ancla: "empieza", db: -12, vel: 1.1, que: "el agente entra en la pantalla" });
pon("clic", m6.excel, { db: -13, que: "el Excel" });
pon("clic", m6.resumen, { db: -13, vel: 0.9, que: "el resumen" });
pon("golpe", m6.tarjeta1 + 0.25, { db: -13, vel: 1.2, que: "la tarjeta 201" });
pon("golpe", m6.tarjeta2 + 0.25, { db: -12, vel: 1.1, que: "la tarjeta del ROI" });
pon("sube", m6.flecha + 0.1, { db: -11, que: "sube la flecha verde" });
// 7. el reporte y el correo
pon("desliza", m7.reporte, { ancla: "empieza", db: -16, vel: 0.8, que: "baja el reporte" });
pon("clic", m7.cifras - 0.15, { db: -11, que: "las cifras del reporte" });
pon("papel", m7.sobre, { db: -12, que: "el reporte se dobla en sobre" });
pon("aire", m7.sobre + 0.1, { ancla: "empieza", db: -14, vel: 1.2, que: "vuela el sobre" });
pon("aviso", m7.correo - 0.35, { db: -9, que: "llega el correo" });
m7.fichas.forEach((t, i) => pon("tic", t, { db: -15, vel: 1 + i * 0.08, que: "un entregable" }));
// 8. el celular y BEES
pon("aire", F(9).inicio + 0.1, { ancla: "empieza", db: -15, vel: 0.9, que: "entra el pulgar" });
m8.toques.forEach((t, i) => pon("toque", t, { db: -11, vel: 1 + i * 0.05, que: "el pulgar marca una" }));
pon("toque", m8.carga - 0.3, { db: -10, vel: 0.9, que: "aprieta Cargar en BEES" });
pon("aire", m8.carga, { ancla: "empieza", db: -14, vel: 1.2, que: "las tarjetas vuelan al botón" });
pon("cash", m8.bees - 0.3, { db: -10, que: "cargadas en BEES" });
// 9. el dashboard
pon("pitido", m9.dashboard - 0.25, { db: -15, vel: 1.1, que: "se enciende el dashboard" });
m9.sube.forEach((t, i) => pon("tic", t, { db: -16 + (i % 2), vel: 0.9 + i * 0.06, que: "sube una barra" }));
pon("sube", m9.mejora - 0.4, { db: -10, que: "la flecha verde y la cámara se acerca" });
// 10. el piloto
m10.caen.forEach((t, i) => pon("metal", t, { db: -12 - i, vel: 1 + i * 0.1, que: "cae una medalla" }));
pon("clic", m10.productivos - 0.4, { db: -12, que: "palomita verde" });
pon("clic", m10.productivos - 0.2, { db: -13, vel: 1.1, que: "palomita verde" });
pon("aire", m10.medallas + 0.6, { ancla: "empieza", db: -14, vel: 0.9, que: "las medallas se van" });
pon("cristal", m10.caja - 0.35, { db: -12, que: "entra la caja de vidrio" });
for (let i = 0; i < 4; i++) pon("tic", m10.cuenta + 0.1 + i * 0.33, { db: -15, vel: 1 + i * 0.05, que: "la ola dorada y la cifra" });
pon("cash", m10.cuenta + 1.45, { db: -10, que: "74 %" });
pon("clic", m10.venden - 0.9, { db: -14, vel: 1.2, que: "salen etiquetas verdes" });
// 11. el país y la meta
pon("lingote", m11.mapa - 0.55, { db: -13, que: "el mapa se llena de monedas" });
pon("hueco", m11.cuenta + 0.2, { db: -14, vel: 0.9, que: "las monedas se vuelven grises" });
pon("tic", m11.cuenta + 0.5, { db: -16, que: "la cifra corre" });
pon("clic", m11.rojo - 0.4, { db: -14, vel: 0.9, que: "lo gris se pone rojo" });
pon("aire", m11.meta - 0.6, { ancla: "empieza", db: -14, vel: 0.8, que: "la cámara se acerca a lo gris" });
pon("clic", m11.meta - 0.3, { db: -11, que: "la raya de la meta" });
pon("cash", m11.mejora - 0.6, { db: -10, que: "lo gris vuelve a oro" });
// 12. la moneda de la intuición, la gráfica y PARETO
pon("enganche", F(13).inicio + 0.25, { db: -12, vel: 1.1, que: "se lanza la moneda" });
pon("aire", F(13).inicio + 1.5, { ancla: "empieza", db: -16, vel: 0.6, que: "la moneda gira arriba" });
pon("aire", F(13).inicio + 0.1, { ancla: "empieza", db: -13, vel: 0.7, que: "la moneda sube girando" });
pon("clic", m12.datos - 0.2, { db: -9, que: "la moneda se congela" });
pon("estallido", m12.datos - 0.15, { db: -13, lp: 1400, que: "el destello cian" });
pon("sube", m12.grafica - 0.7, { db: -11, que: "la gráfica sube" });
pon("aire", m12.intuicion - 0.6, { ancla: "empieza", db: -15, vel: 1.1, que: "cae la moneda gris" });
pon("aire", F(14).inicio, { ancla: "empieza", db: -15, vel: 0.7, reves: true, que: "se apaga la gráfica" });
pon("golpe-hondo", m12.pareto - 0.1, { db: -8, que: "PARETO" });
pon("clic", F(14).fin - 0.5, { db: -14, que: "aparece MAZ" });

export default e;

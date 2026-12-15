# agentes promocionales de MAZ (proyecto PARETO)

Pedido el 2026-12-14. Para una reunión con directores (no se publica en redes). Duración: no la dijo; propuesta ~60-70 s.

## Lo que cuenta, en una frase

Unos agentes de IA revisan cada día las promociones de la zona, encuentran las que no traen volumen ni ROI y proponen
cambiarlas por otra de la misma estrategia que ya funcionó con clientes parecidos; en el piloto de Colombia, el 74 % de
la inversión que no generaba valor pasó a promociones que sí funcionan.

## Los datos, cada uno con su fuente

Fuente de todo: el creador (proyecto interno, 2026-12-14). No hay fuente pública.

- **La regla que rompe:** de cada 5 dólares invertidos en promociones, se pierde 1 (creador, 2026-12-14).
  - Confirmado: es de toda la zona.
- **Lo sorprendente:** en el piloto de Colombia se transformó el 74 % de la inversión que no generaba valor en
  promociones funcionales.
  - Cuidado: es de la inversión del piloto, no de todo Colombia ni de la zona («se vio potencial en el piloto», creador, 2026-12-15).
- **La meta en el país:** el 30 % de las promociones no sirven; la meta es mejorar un 30 % de ellas, el «30 % del 30 %» (creador, 2026-12-15).
- **Estado:** el proyecto ya está funcionando; se han hecho dos pilotos productivos.
- **Por qué hace falta:** en la zona se crean alrededor de 1.200 millones de promociones al año; analizarlas a mano es
  insostenible.
  - Confirmado por el creador (2026-12-14): «Sí son 1200 millones».
- **Dónde vive:** datos fuente en Brewdat 4.0 (Databricks); los agentes, en el entorno oficial de CrewAI de la compañía,
  con el gobierno de ASIMOV.
- **El mecanismo, paso a paso:**
  1. Cada día se actualizan las bases de facturación.
  2. Al terminar, corre el flujo de agentes: mide cada promoción por ROI y uplift de volumen (qué está bien y qué mal).
  3. Para las que no sirvieron, elige la mejor recomendación: lo que funcionó en otros lugares con clientes de compra
     parecida de cada producto, dentro de la misma estrategia.
  4. Genera un resumen del performance promocional de cada regional.
  5. Se envía por correo al equipo de negocio, que escoge las sugerencias alineadas con su estrategia del mes.
  6. Se cargan en BEES.
  7. Se miden en el dashboard de promociones.
  - Cuidado: el agente recomienda; decide el equipo de negocio. El guion no dice que cambia las promociones solo.

## Comparaciones de casa

- Una montaña de etiquetas de promoción que nadie puede revisar a mano.
- Monedas que se van por el desagüe (inversión sin valor) y vuelven.
- El cierre del creador: decisiones con datos reales, no por intuición.

# PARETO (inglés, horizontal 16:9): todo lo necesario para continuar

Versión horizontal (1920 × 1080) del video en inglés aprobado (`../2026-12-15-pareto-en/`). El creador eligió la
«Opción completa»: cada escena se redibuja para pantalla ancha y se aprueba una por una. Misma voz, mismo guion.

## El motor

- `guion.json` lleva `"formato": "horizontal"` y `"subtitulos": "abajo"`: el motor sale a 1920 × 1080 (motor/lib/comun.mjs,
  render.mjs pasa el proyecto a sus hilos, subtítulos abajo en motor/lib/subtitulos.mjs, piezas/subtitulos.js).
- `video/mundo.js` exporta W, H; los planos se recomponen uno a uno (la imagen útil, por encima de y ≈ 880: debajo van
  los subtítulos).

## Escenas (cada una, su borrador aprobado)

- [x] escena 1 (01-hook): aprobada
- [x] escena 2 (02-montana): aprobada
- [x] escena 3 (03-datos, 04-crewai): aprobada
- [x] escena 4 (05-medidores, 06-recomendacion): aprobada
- [x] escena 5 (07-correo, 08-bees, 09-dashboard): aprobada
- [x] escena 6 (10-piloto, 11-pais, 12-cierre): aprobada
- [ ] sonido (hecho, borrador completo enseñado), render final, miniatura

## Para seguir en un chat nuevo

«continúa el proyecto 2026-12-15-pareto-en-horizontal»

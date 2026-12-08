# Preferencias

Respondió «úsalas por defecto» al configurar (4 de diciembre de 2026).

## Público
- Español de Latinoamérica. Voz latina (Antonio).

## Mi nicho
- Sin nicho fijo: temas de curiosidad general. Si elige uno, se copia aquí su ficha de `packs/nichos.md`.

## Cierre
- «Envíaselo a ese amigo que...» (adaptado a cada tema).

## Sonido
- Con efectos de sonido.

## Portadas
- Color: el rojo de CODE ART (#FF3B30), estilo impacto. Sin nombre ni @ en el flyer.

## Descripciones
- CTA: enviar a un amigo y una pregunta para comentar.
- Pocos emojis, sin hashtag fijo.
- Sin @ de redes ni palabra clave de comentarios (no los dio).

## Carpetas
- «Hazlo así con videos/» (4 de diciembre de 2026): cada video en una sola carpeta, `videos/<fecha>-<nombre>/`, con lo que
  se publica en su `final/`. Se cambiaron `motor/render.mjs`, `portada.mjs`, `carrusel.mjs`, `nuevo.mjs` y
  `lib/comun.mjs` (y las instrucciones). Si una actualización de CODE ART vuelve a `salida/` y `proyectos/`, rehacer
  este cambio.

## Formato
- Por defecto, vertical. Un video puede ir en horizontal (1920 × 1080) con `"formato": "horizontal"` en su guion.json
  (8 de diciembre de 2026, para presentaciones: «este formato podríamos hacerlo para ver en horizontal»). Se añadió
  `motor/lib/formato.mjs` y se tocaron `lib/comun.mjs`, `lib/subtitulos.mjs`, `kit/base.js` y `kit/camara.js`; si
  una actualización de CODE ART lo borra, rehacerlo. La portada y el carrusel siguen siendo verticales.

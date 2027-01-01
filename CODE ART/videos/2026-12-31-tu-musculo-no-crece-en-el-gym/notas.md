# Tu músculo no crece en el gym

Pedido el 2026-12-31. El segundo de cinco para Código Fit.

## La idea que lo sostiene

El músculo es una obra. En el gym se da la orden (la mancuerna sella el encargo), y los obreros, que son la proteína, trabajan cuando
ya te fuiste: en la mesa y en la cama. El brazo que «crece» en el gym solo está lleno de agua.

## Lo que se decidió

- El brazo del hook es una pieza aparte (`piezas/extremidades.js`): se ve la piel, el vidrio y el agua con sus olas.
- El único número en pantalla es el «−18 %», en un letrero de la obra que se cae.
- El brindis del final: el amigo con dos bolas de agua por bíceps que corre al espejo; su flash blanco abre de nuevo el primer fotograma.
- La miniatura sale del segundo 5,44: la cara de susto al ver que su brazo se vacía.
- Los datos y sus fuentes, en `idea.md`.

## Lo que costó

- Sombras de obreros sobre un brazo fino no se leen: el bíceps se hizo globo de vidrio, con la obra adentro (`piezas/biceps.js`).
- En un barrido entre dos sitios hay que dibujar los dos, uno al lado del otro; si no, se ve una banda negra.
- Un degradado con el radio en cero tumbó el render a los 3,15 s: los radios que crecen desde 0 llevan un mínimo.
- Un flash blanco se come el subtítulo: un degradado oscuro arriba, encima del flash.

## Lo entregado (2027-01-01)

`final/Tu músculo no crece en el gym.mp4` (47,8 s, 1080×1920, 60 fps, −21 LUFS), `final/flyer.jpg` y `final/descripciones.md`. Otras
dos portadas, en `final/portadas/`. Los saltos que avisa el render son cortes de escena y el parpadeo de las lámparas, buscados.

## Lo que propongo apuntar en aprendido.md (falta el visto bueno del creador)

- Una sola metáfora de principio a fin (la obra: orden, obreros, ladrillos) hace que cada frase se entienda sin explicarla.
- Los radios que nacen de cero, siempre con un mínimo: el borrador no lo pilla y el render final sí.

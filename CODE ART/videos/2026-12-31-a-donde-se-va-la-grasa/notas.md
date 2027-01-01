# Cuando adelgazas, ¿a dónde se va la grasa?

Pedido el 2026-12-31. El primero de cinco para Código Fit.

## La idea que lo sostiene

La grasa es un personaje: una bolita de oro con ojos que busca por dónde salir. Nace de la gelatina de la balanza, recorre el
cuerpo de cristal, baja por la sangre, se quema con el oxígeno, se vuelve burbuja (`gas` en `video/mundo.js`), casi sale por
donde no es… y sale por la boca. Al final se viene a la cámara y su oro enlaza con el primer fotograma.

## Lo que se decidió

- Nada de números en pantalla: los 10 kilos son diez cubos en la balanza, y los «más de 8» que se van, la aguja.
- La miniatura sale de la escena 4 con un encuadre propio (él entero, tapándose): «Tu grasa no sale POR AHÍ».
- Los datos y sus fuentes, en `idea.md`.

## Lo que costó

- El lienzo se come lo de coordenadas negativas al borrar (`destination-out`): se borra con la hoja sin mover.
- `v.frase(n).t("no:")` encuentra el primer «No»: para el segundo, `t("no", 2)`.
- Un resplandor hecho con dos o tres trazos anchos se ve en escalones a tamaño real: nueve trazos finos y flojos, o un degradado.
- Un sonido de empujón en el mismo fotograma de un corte suena a error: va 0,1 s después.

## Lo entregado (2027-01-01)

`final/A dónde se va la grasa.mp4` (44,4 s, 1080×1920, 60 fps, −21 LUFS), `final/flyer.jpg` y `final/descripciones.md`. Otras dos
portadas, en `final/portadas/`. El único salto que avisa el render (1,25 s) es el estallido de la gelatina, buscado.

## Lo que propongo apuntar en aprendido.md (falta el visto bueno del creador)

- Un personaje que es la cosa misma (la grasa, con ojos) hace la pregunta y la responde: se entiende sin leer.
- Que el oro del final sea el del primer fotograma: el video se vuelve a ver sin que se note el empalme. (Aprobado y
  apuntado.)
- Las piezas se dibujan antes que las escenas: con ellas hechas, una escena sale en minutos.


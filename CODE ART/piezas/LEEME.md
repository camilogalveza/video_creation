# Piezas

Lo que ya se hizo bien en un video y sirve para otros: se importa, no se rehace. Cada pieza dice arriba cómo se usa.
`muestras.jpg` y `muestras-codigo-fit.jpg` (las de Código Fit): cómo se ven. Se importan con `#piezas/…` desde cualquier archivo de un proyecto.

| Pieza | Qué es | Para qué |
|---|---|---|
| `celular.js` | El celular (`telefono`), un reel dentro (`reel`), el fondo de noche (`fondo`), el pulgar por fuera (`pulgar` en `encima`), los gestos (`gesto`) y los clips de otros videos (`cargarClips`). `CEL`: dónde queda; a escala `LLENA` la pantalla llena la imagen (pasar de pantalla completa al celular sin salto). | promos, videos de venta, todo lo que pasa en un celular |
| `capturas.js` | Capturas de perfiles dentro del celular, que parezcan de verdad: barra de estado simulada si está recortada, barra de Instagram abajo, cabecera fija al subir. Mientras falte una captura, un perfil de muestra (`perfilMuestra`). | enseñar cuentas o resultados de verdad |
| `subtitulos.js` | Más sombra a los subtítulos (`sombraSubtitulos(g, t)` al final de cada `dibuja`). | fondos con detalle (capturas, fotos, clips) |
| `boton-comprar.js` | El botón «COMPRAR» (o la palabra que se le pase). | el CTA de un video de venta |
| `titulo-portada.js` | El título de portada: blanco arriba, la clave en rojo. | enseñar portadas dentro de un video |
| `objetos.js` | Objetos con acabado, en 3D con la cámara del kit: cajas sombreadas con bisel (`caja`), la madera clara de veta fina (`conMadera`), la sombra de contacto de lo que apoya (`sombraContacto`) y la cota con topes, flechas y su cifra (`cota`). Para que un objeto no parezca de juguete. | herramientas, piezas, medidas |
| `espacio.js` | Starship de pie o tumbada (`nave`, con la ventana del tanque, las losetas, las patas y el calor de entrada), su cohete (`cohete`), las llamas (`llama`), la Tierra de cerca o entera sin píxeles (`tierraGrande`) y Marte (`marte`). | cohetes, naves, órbitas, planetas |
| `bogota.js` | Bogotá: la ciudad con sus torres (`ciudad`, fría o cálida), los cerros con Monserrate (`cerros`), la ladera (`montana`) y el trozo que sostiene la ciudad (`repisa`), nubes (`nube`) y cielo (`cieloBogota`). | temas de Bogotá, montañas, clima |
| `arbol.js` | Un árbol grande y frondoso (`arbolGrande`), que crece al escalarlo desde el pie. | naturaleza, sombra, ciudad |
| `abrigado.js` | El amigo con chaqueta, bufanda y gorro, que mira, parpadea y suda (`amigo`, agobiado o feliz), y un paraguas que se abre (`paraguas`). | frío, calor, clima, un cierre con humor |
| `pintura.js` | Los colores con significado de Código Fit (`PAL`) y su volumen: `volumen` (una forma cerrada), `tubo` (un miembro, un vaso), `fondoDentro` (el fondo dentro del cuerpo), `sombraSuelo`. | todo lo de Código Fit |
| `cuerpo-medidas.js` | Las medidas comunes del cuerpo (torso, cabeza, brazos, piernas), para que lo de dentro caiga en su sitio. | personajes y cuerpos por dentro |
| `bichos.js` | «Los de adentro»: la fibra, el obrero, el ácido, el hambre, la bacteria y el cerebro, con 14 caras, posturas (`POSES`: jala, camina, carga, festeja, escucha) y lo que llevan (ladrillo, palita, maleta, tenedor, megáfono, libreta). `sello` los repite por cientos; `parpadeo`, para que parpadeen en un momento exacto. | que se entienda de un vistazo lo que pasa dentro del cuerpo |
| `pesas.js` | La mancuerna, el disco (de cara o de canto), la barra que se arquea y a la que le caen discos, la cinta métrica suelta (`cinta`) y enroscada en un brazo marcando una medida (`cintaBrazo`). | gimnasio, fuerza, medidas |
| `parque.js` | El parque: árboles, ciudad al fondo, camino y pasto que corren por capas; de lado (para correr) o de frente (el camino viene hacia la cámara); atardecer, mañana o noche. | correr, caminar, aire libre |
| `bascula.js` | Una balanza de mercado con su reloj y su aguja (`aguja` la mueve con rebote); lo que se ponga encima va en `encima`. | pesos, antes y después |
| `persona.js` | El personaje de Código Fit y su amigo, de frente o de lado: 15 caras que se mezclan (`CARAS`, `mezCara`), manos que llegan a un punto (`alcanzaFrente`, `alcanza`), pies que pisan (`pisa`), posturas (`POSES`: de pie, trota, corre, sopla) y lo que lleve en la mano (`agarra`). | cualquier escena con una persona |
| `biceps.js` | Un bíceps que crece hasta ser una bola absurda encima del brazo de `persona`. | el antes y el después, el humor del gimnasio |
| `extremidades.js` | Un brazo enorme con su mancuerna: se dobla, se hincha, se vuelve de vidrio y suelta agua por el codo como una manguera (`brazo`). | ver un músculo trabajar por dentro |
| `organos.js` | El cuerpo de vidrio (rayos X, la firma de Código Fit) y sus órganos: pulmones, corazón, esófago, costillas, y las rutas por donde viaja algo (`RUTAS`, `enRuta`). | qué pasa dentro del cuerpo |
| `celulas.js` | La grasa como oro: gelatina que tiembla, cubos, globos, gotas, burbujas; la sangre que corre (`vaso`), el oxígeno y el aliento. | grasa, sangre, respirar |
| `fibras.js` | El músculo por dentro, en 3D: un cable de fibras que se abre (`haz`) e hilos de lado a lado para caminar encima (`cables`). | músculos, fuerza |
| `neurona.js` | Un nervio con cara: tranquilo es lima; asustado se eriza como un gato y se pone rojo. | dolor, avisos del cuerpo |
| `alarma.js` | Un despertador con cara que duerme, suena y se calma al apagarse; también por partes, para armarlo. | el dolor como aviso, despertar |
| `comida.js` | Un plato servido visto desde la silla (huevos y frijoles) y el tenedor con su bocado. | nutrición, comer |
| `casa.js` | La lata de refresco sin marca: anilla que se abre, gotas de frío y gas; y ya pintada, para apilarlas por cientos (`latita`). | refrescos, bebidas, calor |
| `refresco.js` | El refresco por dentro: una ola, un chorro o lo que hay en un vaso, con la forma que le des (`refresco`), sus burbujas, su espuma, la misma espuma en ácido violeta (`espumaAcida`) y gotas que resbalan (`gotitas`). | bebidas con gas, líquidos, ácido |
| `azucar.js` | El azúcar: el terrón con cara, brazos y patas (`terron`), el cristal suelto para cientos (`grano`), la cuchara colmada (`cuchara`) y un pastel de azúcar con su paleta y su tajada (`pastel`, `paletaServir`, `tajada`). | azúcar, dulces, energía |
| `comedor.js` | El estómago como un restaurante: telón, foco y mesa con mantel (`comedor`, `mesa`), con el Hambre de `bichos.js` sentado en su `SILLA`; sus lentes, su reloj y la espuma en la cabeza. | hambre, antojos, dietas |
| `almuerzo.js` | Un plato de fonda que se va vaciando (`almuerzo`), cada cosa suelta (`cosa`), el tenedor que pincha (`pincha`), la fonda desenfocada de fondo, un cuenco de gomitas y un vaso de agua. | comidas, porciones, comparar alimentos |
| `mesero.js` | Para llevar la cuenta con objetos y no con números: una libreta grande con casillas, la palomita que se dibuja sola, el lápiz (entero o partido), el tubo por donde pasa la comida y una hoja de calendario que se arranca. | calorías, hábitos, contar algo |
| `higado.js` | El hígado glotón, con su cara y sus brazos, que se dora con la grasa que fabrica; y su fábrica, con banda transportadora (`fabricaFondo`, `banda`). | hígado, azúcar y grasa, algo que se hace en serie |
| `insulina.js` | Una llave verde lima, enorme, que abre las puertas de un músculo para que entre el azúcar (`llave`, `pared`, `puerta`, `cerradura`). | insulina, azúcar en la sangre |
| `muela.js` | La boca por dentro: una muela enorme, su encía, el paladar y la olla donde las bacterias cocinan el ácido. | dientes, azúcar, bacterias |
| `cama.js` | La cama de noche vista desde el techo: almohada, reloj, cobija que respira, luz de luna que se mueve. | dormir, descanso |
| `sala.js` | El gimnasio desenfocado de fondo, con las lámparas que le digas (`gymBorroso`). Su luz se calcula en `gym.js`. | escenas de gimnasio |
| `escalera.js` | Una escalera de casa que baja hacia la cámara, con su baranda. | bajar escaleras, piernas adoloridas |
| `cangrejo.js` | Un cangrejo de frente que camina de lado y levanta las pinzas. | un remate con humor |
| `planos/susurro.js` | Plano entero: primer plano de una oreja de lado; unos labios con la mano ahuecada le susurran (para «la verdad…», un secreto). Cambia `SUSURRO` y `OYE` por tus palabras. | un secreto, una confesión |
| `planos/comprar.js` | Plano entero: el botón COMPRAR, el pulgar lo aprieta, confeti. Cambia `APRIETA`, `BRILLA` y `TEXTO`. | el CTA de un video de venta |
| `planos/cuentas.js` | Plano entero: tres capturas de cuentas en abanico; luego la de más vistas al frente con círculos rojos en sus vistas y la cifra que corre. Cambia las palabras de `T`, `CIFRA` y `ETIQUETAS`. | la prueba social de un video de venta |

Una escena que no está aquí, pero sirve de ejemplo: el azúcar en la sangre como una montaña rusa, en
`videos/2026-12-31-refresco-en-tu-cuerpo/video/planos/03-vena.js`.

Los planos de `planos/` son para copiarlos al proyecto (`video/planos/`) y cambiar sus palabras: ya importan de
`#piezas/…`. Las piezas `.js` de arriba no se copian: se importan.

## Cómo añadir una pieza

Al terminar un video, si algo costó trabajo y servirá otra vez (y el creador lo aprobó), sácalo aquí: sin nada del
proyecto dentro (ni palabras de su voz ni rutas a sus datos: que se pasen como parámetros), con su comentario de uso
arriba, una fila en esta tabla y, si se ve, en `muestras.jpg`.

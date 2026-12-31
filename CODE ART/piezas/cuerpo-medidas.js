// Las medidas del cuerpo de Código Fit (pieza): el mismo cuerpo para el personaje (persona.js), los órganos (organos.js)
// y todo lo que se dibuje encima. Con escala 1 el personaje mide 1500 px de pie. Coordenadas del torso, de frente:
// el origen es el centro de la cadera; x hacia la derecha de la pantalla, y hacia abajo (lo de arriba es negativo).
//   import { TORSO, PIERNA, BRAZO, ALTO } from "#piezas/cuerpo-medidas.js";
export const ALTO = 1500;                 // de la suela a la coronilla
export const SUELO = 745;                 // y del suelo cuando está de pie (el origen es la cadera)
export const TORSO = {
  cadera: { x: 85, y: 0 },                // cada articulación de la cadera (±x)
  ombligo: { x: 0, y: -150 },
  cintura: { medio: 132, y: -185 },       // medio ancho en lo más estrecho
  costillas: { medio: 158, y: -262 },     // el borde de abajo de las costillas
  esternon: { y0: -455, y1: -300 },
  pecho: { medio: 186, y: -370 },         // medio ancho a la altura del pecho
  axila: { x: 168, y: -345 },
  hombro: { x: 190, y: -425 },            // cada articulación del hombro (±x)
  clavicula: { x: 0, y: -470 },           // la base del cuello
  cuello: { medio: 48 },
};
export const CABEZA = {
  menton: -515, boca: -560, nariz: -598, ojos: -640, cejas: -672, coronilla: -755,
  medioAncho: 100, centro: -635,          // el centro de la cabeza
};
export const BRAZO = { humero: 235, antebrazo: 215, mano: 85 };   // hombro→codo, codo→muñeca, muñeca→punta
export const PIERNA = { femur: 355, tibia: 335, pie: 55, largoPie: 175 }; // cadera→rodilla, rodilla→tobillo, tobillo→suelo
// De lado (mirando a la derecha): el grueso del cuerpo.
export const PERFIL = { pecho: 128, cintura: 104, cadera: 126, cabezaLargo: 212, cuello: 92 };

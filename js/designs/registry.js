/**
 * REGISTRO DE DISEÑOS
 * Para añadir un cartel nuevo:
 *   1. Crea js/designs/mi-diseno.js (copia uno existente como plantilla).
 *   2. Impórtalo aquí y añádelo a la lista.
 * La portada y el editor se generan solos a partir de esta lista.
 */
import { nextMatchPlayer, nextMatchPhoto } from "./next-match.js";
import nextMatchEscudos from "./next-match-escudos.js";
import nextMatchDerbi from "./next-match-derbi.js";
import matchDay from "./match-day.js";
import matchDayFoto from "./match-day-foto.js";
import matchDayGlass from "./match-day-glass.js";
import matchDayCine from "./match-day-cine.js";
import matchDayCancion from "./match-day-cancion.js";
import matchDayHalloween from "./match-day-halloween.js";
import matchDayHalloweenMinimal from "./match-day-halloween-minimal.js";
import matchDayZelda from "./match-day-zelda.js";
import fullTime from "./full-time.js";
import fullTimeGoleadores from "./full-time-goleadores.js";
import fullTimeVictoria from "./full-time-victoria.js";
import clasificacion from "./clasificacion.js";

export const designs = [nextMatchPlayer, nextMatchPhoto, nextMatchEscudos, nextMatchDerbi, matchDayGlass, matchDayCine, matchDayHalloween, matchDayHalloweenMinimal, matchDayZelda, matchDayCancion, matchDay, matchDayFoto, fullTime, fullTimeVictoria, fullTimeGoleadores, clasificacion];

export const getDesign = id => designs.find(d => d.id === id);

/** Orden de las categorías en la portada (el momento del partido). */
export const CATEGORIES = ["Previa", "Día de partido", "Resultado", "Clasificación"];

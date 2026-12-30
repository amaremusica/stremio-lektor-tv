// Polskie nazwy gatunków: z katalogu Stremio przychodzą po angielsku.
import { current } from '../lib/i18n.js';

const GATUNKI = {
  action: 'Akcja', adventure: 'Przygodowy', animation: 'Animacja', biography: 'Biograficzny', comedy: 'Komedia', crime: 'Kryminał', documentary: 'Dokumentalny',
  drama: 'Dramat', family: 'Familijny', fantasy: 'Fantasy', 'film-noir': 'Film noir', 'game-show': 'Teleturniej', history: 'Historyczny', horror: 'Horror',
  music: 'Muzyczny', musical: 'Musical', mystery: 'Tajemnica', news: 'Informacyjny', 'reality-tv': 'Reality show', romance: 'Romans', 'sci-fi': 'Sci-Fi',
  'science fiction': 'Sci-Fi', short: 'Krótkometrażowy', sport: 'Sportowy', 'talk-show': 'Talk-show', thriller: 'Thriller', war: 'Wojenny', western: 'Western',
  'action & adventure': 'Akcja i przygoda', 'sci-fi & fantasy': 'Sci-Fi i fantasy', 'war & politics': 'Wojna i polityka', kids: 'Dla dzieci', 'tv movie': 'Film telewizyjny',
};
// Tylko do wyświetlania: filtry i tryb dziecięcy dalej porównują nazwy angielskie.
export const gatunek = (g) => (current() === 'pl' && GATUNKI[String(g).trim().toLowerCase()]) || g;

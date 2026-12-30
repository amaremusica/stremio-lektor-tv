// „Klasyka za darmo”: dodatek z domowego serwera lektora, podłączany sam, gdy serwer go ma.
const KLUCZ = 'lektor.klasyka';
let adres = '';
try {
  adres = localStorage.getItem(KLUCZ) || '';
} catch (e) {}

export function ustaw(a) {
  if (a === adres) return;
  adres = a;
  try {
    localStorage.setItem(KLUCZ, a);
  } catch (e) {}
}
export const dodatek = () =>
  adres
    ? {
        transportUrl: adres + '/klasyka/manifest.json',
        base: adres + '/klasyka',
        query: '',
        manifest: {
          id: 'pl.lektor.klasyka',
          name: 'Klasyka za darmo',
          resources: ['catalog', 'stream'],
          types: ['movie'],
          idPrefixes: ['tt'],
          catalogs: [{ type: 'movie', id: 'klasyka', name: 'Klasyka za darmo', extra: [{ name: 'genre', options: ['Komedia', 'Horror', 'Kryminał', 'Sci-Fi', 'Przygoda', 'Melodramat', 'Kino nieme'] }, { name: 'search' }, { name: 'skip' }] }],
        },
      }
    : null;

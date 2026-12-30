// Gdy nie ma polskich napisów: domowy serwer tłumaczy angielskie, od miejsca oglądania. Czasy napisów zostają z oryginału.
import { sanitize } from '../lib/subs.js';
import { zapytaj, stan as serwer } from './serwer51.js';

const NAPRZOD = 60; // tyle sekund gotowego tekstu wystarcza, żeby nie podmieniać napisów co chwilę
const goly = (t) => String(t || '').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').trim();

// o: { tytul, cues: angielskie napisy, czas() -> sekunda filmu w czasie napisów, zmiana(cues), blad(tekst) }
export function tlumacz(o) {
  const pl = [];
  let mam = 0;
  let id = '';
  let koniec = false;
  let timer = null;
  let dane = null; // przetłumaczone napisy, które ma teraz odtwarzacz
  let bledy = 0;

  const numer = () => {
    const t = o.czas();
    const i = o.cues.findIndex((c) => c.end >= t);
    return i < 0 ? o.cues.length - 1 : i;
  };
  function potrzeba(gotowe) {
    if (!dane || gotowe) return true;
    for (let i = numer(); i < o.cues.length && o.cues[i].start < o.czas() + NAPRZOD; i++) if (dane[i] === undefined && pl[i] !== undefined) return true;
    return false;
  }
  function przyjmij(s) {
    if (koniec) return;
    bledy = 0;
    id = s.id;
    s.nowe.forEach((x) => (pl[x[0]] = sanitize(x[1])));
    mam += s.nowe.length;
    const gotowe = mam >= s.wszystkich;
    if (mam && (s.nowe.length || gotowe) && potrzeba(gotowe)) {
      dane = pl.slice();
      o.zmiana(o.cues.map((c, i) => ({ start: c.start, end: c.end, text: pl[i] || '' })));
    }
    if (s.blad) return (koniec = true), o.blad(s.blad);
    if (!gotowe) timer = setTimeout(pytaj, mam ? 2000 : 700);
  }
  function pytaj() {
    const start = !id;
    const co = start ? { tytul: o.tytul, poz: numer(), napisy: o.cues.map((c) => goly(c.text)) } : { mam: mam, poz: numer() };
    zapytaj(serwer().adres + '/tlumacz' + (start ? '' : '/' + id), JSON.stringify(co), 15000).then(przyjmij, (e) => {
      if (koniec) return;
      if (e.status === 404) {
        // serwer uruchomił się ponownie: gotową część ma na dysku
        id = '';
        mam = 0;
      }
      if (e.status === 409 || ++bledy > 20) return (koniec = true), o.blad(e.message);
      timer = setTimeout(pytaj, 3000);
    });
  }
  pytaj();
  return () => {
    koniec = true;
    clearTimeout(timer);
  };
}

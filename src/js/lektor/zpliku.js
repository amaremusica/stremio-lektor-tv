// Polskie napisy zapisane w samym pliku filmu: domowy serwer wyjmuje je bez pobierania całego filmu.
import { sanitize } from '../lib/subs.js';
import { zapytaj, stan as serwer } from './serwer51.js';

// o: { url, czas() -> sekunda filmu, zmiana(cues), brak(przerwane) }
export function zPliku(o) {
  let koniec = false;
  let timer = null;
  let mam = 0;
  let bledy = 0;
  let ostatnio = 0;
  const skoncz = (przerwane) => {
    koniec = true;
    o.brak(przerwane);
  };
  function pytaj() {
    zapytaj(serwer().adres + '/napisy', JSON.stringify({ url: o.url, poz: Math.max(0, o.czas() || 0), mam: mam }), 20000).then(
      (s) => {
        if (koniec) return;
        bledy = 0;
        if (s.stan === 'brak' || s.stan === 'blad') return skoncz(s.stan === 'blad');
        const gotowe = s.stan === 'gotowe';
        // w trakcie zbierania nie podmieniamy napisów co chwilę
        if (s.napisy.length && (gotowe || !mam || Date.now() - ostatnio > 10000)) {
          mam = s.napisy.length;
          ostatnio = Date.now();
          o.zmiana(s.napisy.map((x) => ({ start: x[0], end: x[1], text: sanitize(x[2]) })));
        }
        if (gotowe) koniec = true;
        else timer = setTimeout(pytaj, mam ? 2500 : 500);
      },
      (e) => {
        if (koniec) return;
        // starszy serwer nie zna tego pytania
        if (e.status || ++bledy > 4) return skoncz(true);
        timer = setTimeout(pytaj, 2000);
      }
    );
  }
  pytaj();
  return () => {
    koniec = true;
    clearTimeout(timer);
  };
}

// Opis, którego TMDB nie ma po polsku, tłumaczy domowy serwer i zapamiętuje go na zawsze.
import { current } from '../lib/i18n.js';
import * as serwer51 from './serwer51.js';

const znane = {};
// Zwraca polski tekst albo '' (nie trzeba tłumaczyć, nie ma serwera, nie udało się): wtedy zostaje oryginał.
export function polski(tekst, tytul) {
  const t = String(tekst || '').trim();
  if (current() !== 'pl' || t.length < 15 || /[ąćęłńśźż]/i.test(t)) return Promise.resolve('');
  if (!znane[t])
    znane[t] = (serwer51.gotowy() ? Promise.resolve() : serwer51.sprawdz())
      .then(() => (serwer51.maTlumacza() ? serwer51.zapytaj(serwer51.stan().adres + '/opis', JSON.stringify({ tekst: t, tytul: tytul || '' }), 25000) : {}))
      .then((x) => String(x.pl || ''))
      .catch(() => '')
      .then((x) => {
        if (!x) delete znane[t]; // przy następnym otwarciu spróbuje jeszcze raz
        return x;
      });
  return znane[t];
}

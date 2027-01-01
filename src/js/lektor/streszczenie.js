// „Co przegapiłem?”: krótkie streszczenie filmu do tego miejsca. Do serwera idą tylko napisy, które już minęły,
// więc streszczenie nie zna dalszego ciągu.
import { h, clear } from '../lib/dom.js';
import * as nav from '../lib/nav.js';
import { zapytaj, stan as serwer } from './serwer51.js';
import { czysc } from './stremio.js';

const KEY = nav.KEY;
export const OD = 180; // wcześniej nie ma czego streszczać

// Teksty napisów, które skończyły się przed sekundą t (w czasie napisów).
export function minione(cues, t) {
  const out = [];
  (cues || []).forEach((c) => {
    if (c.end > t) return;
    const x = czysc(c.text).replace(/\u2024/g, '.');
    if (x && x !== out[out.length - 1]) out.push(x);
  });
  return out;
}
const czas = (s) => {
  const g = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return (g ? g + ' godz. ' : '') + m + ' min';
};

// o: { root, tytul(), pozycja(), teksty() -> Promise<[tekst]>, graj(), stop(), log }
export function streszczenie(o) {
  let okno = null;
  let ost = null; // ostatnie gotowe: ponowne otwarcie w tym samym miejscu nic nie kosztuje
  function otworz() {
    if (okno) return;
    const poz = o.pozycja();
    const tekst = h('div.st-tekst', { text: 'Czytam, co się do tej pory wydarzyło…' });
    const wroc = h('div.btn', { focusable: true, text: 'Wróć', onSelect: () => zamknij() });
    const graj = h('div.btn', { focusable: true, text: 'Oglądaj dalej', onSelect: () => (zamknij(), o.graj()) });
    const box = h('div.p-streszczenie', null, h('div.st-okno', null, [h('div.st-naglowek', { text: 'Co się wydarzyło do tej pory' }), h('div.st-info', { text: 'Pierwsze ' + czas(poz) + '  ·  bez zdradzania dalszego ciągu' }), tekst, h('div.st-guziki', { 'data-group': '' }, [graj, wroc])]));
    o.root.appendChild(box);
    const warstwa = nav.pushLayer(box, {
      onBack: () => zamknij(),
      onKey: (e) => {
        const k = e.keyCode;
        if (k === KEY.PLAY || k === KEY.PLAYPAUSE) return zamknij(), o.graj(), true;
        if (k === KEY.STOP) return zamknij(), o.stop(), true;
        return false;
      },
    });
    nav.focus(graj);
    let otwarte = true;
    function zamknij() {
      if (!otwarte) return;
      otwarte = false;
      okno = null;
      nav.popLayer(warstwa);
      if (box.parentNode) box.parentNode.removeChild(box);
    }
    okno = { zamknij };
    const pokaz = (t) => {
      if (!otwarte) return;
      clear(tekst);
      t.split(/\n+/).forEach((x) => x.trim() && tekst.appendChild(h('p', { text: x.trim() })));
    };
    const tytul = o.tytul();
    if (ost && ost.tytul === tytul && Math.abs(ost.poz - poz) < 60) return pokaz(ost.pl);
    o.teksty()
      .then((l) => {
        if (l.join(' ').length < 400) throw Object.assign(new Error('Do tej pory padło za mało słów albo ten film nie ma napisów, więc nie ma z czego zrobić streszczenia.'), { wprost: true });
        return zapytaj(serwer().adres + '/streszczenie', JSON.stringify({ tytul, minuta: Math.round(poz / 60), napisy: l }), 60000);
      })
      .then((x) => {
        ost = { tytul, poz, pl: x.pl };
        o.log({ streszczenie: 'gotowe', minuta: Math.round(poz / 60) });
        pokaz(x.pl);
      })
      .catch((e) => {
        const t = String((e && e.message) || e);
        o.log({ streszczenie: 'błąd', opis: t.slice(0, 120) });
        pokaz(e && e.wprost ? t : 'Nie udało się zrobić streszczenia: ' + t + '. Spróbuj jeszcze raz za chwilę.');
      });
  }
  return { otworz, zamknij: () => !!okno && (okno.zamknij(), true) };
}

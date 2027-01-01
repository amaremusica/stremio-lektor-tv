// Ekran pauzy: rok, gatunek i reżyser, pod nimi aktorzy; OK na aktorze otwiera jego kartę. Dane: TMDB.
// Obsada dotyczy całego filmu albo odcinka. Tego, kto jest w danej scenie, baza nie podaje.
import { h, clear } from '../lib/dom.js';
import * as nav from '../lib/nav.js';
import * as extras from '../api/extras.js';
import * as stremio from '../api/stremio.js';
import { toast } from '../ui.js';

const KEY = nav.KEY;
export function lata(n) {
  if (n === 1) return '1 rok';
  const d = n % 10, s = n % 100;
  return n + (d >= 2 && d <= 4 && (s < 12 || s > 14) ? ' lata' : ' lat');
}
// Wiek w danym dniu; null, gdy brakuje daty albo wychodzi bez sensu.
export function wiek(ur, dzien) {
  const a = /^(\d{4})-(\d\d)-(\d\d)/.exec(ur || ''), b = /^(\d{4})-(\d\d)-(\d\d)/.exec(dzien || '');
  if (!a || !b) return null;
  const w = b[1] - a[1] - (b[2] + b[3] < a[2] + a[3] ? 1 : 0);
  return w >= 0 && w < 120 ? w : null;
}
const dzis = () => {
  const d = new Date();
  return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
};
const MIES = 'stycznia lutego marca kwietnia maja czerwca lipca sierpnia września października listopada grudnia'.split(' ');
const data = (x) => {
  const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(x || '');
  return m ? +m[3] + ' ' + MIES[m[2] - 1] + ' ' + m[1] : '';
};
export const wiekKrotko = (p) => {
  const w = wiek(p.ur, p.zm || dzis());
  if (p.zm) return '† ' + p.zm.slice(0, 4) + (w === null ? '' : ', ' + lata(w));
  return w === null ? '' : lata(w);
};
// Najpierw najbardziej znane; gościnne występy w pojedynczych odcinkach na końcu.
export const role = (lista, tmdb) =>
  lista
    .filter((c) => c.tmdb !== tmdb)
    .map((c) => ({ c, w: (c.glosy || 0) * (c.type === 'tv' && c.odcinki > 0 && c.odcinki < 3 ? 0.05 : 1) }))
    .sort((a, b) => b.w - a.w)
    .slice(0, 24)
    .map((x) => x.c);

const obraz = (url, podpis) => {
  const box = h('div.ph', { text: url ? '' : podpis });
  if (url) {
    const i = h('img', { src: url, alt: '' });
    i.onerror = () => (box.textContent = podpis);
    box.appendChild(i);
  }
  return box;
};
const inicjaly = (n) => String(n || '?').split(/\s+/).filter(Boolean).map((x) => x[0]).slice(0, 2).join('').toUpperCase();

// o: { root, meta, odcinek(), video, mozna(), pasek, graj(), stop(), log }
export function obsada(o) {
  const info = h('div.ob-info');
  const rzad = h('div.ob-rzad', { 'data-scroll-x': '', 'data-group': '' });
  const el = h('div.p-obsada', null, [info, rzad]);
  let klucz = null, dane = null, zegar = null, karta = null, zywy = true;

  const widac = () => o.root.classList.contains('obsada-on');
  function pokaz() {
    if (!zywy || !dane || !o.video.paused || o.video.ended || !o.mozna()) return;
    o.root.classList.add('obsada-on');
  }
  function schowaj() {
    clearTimeout(zegar);
    if (karta) karta.zamknij();
    const byl = nav.current();
    o.root.classList.remove('obsada-on');
    if (byl && el.contains(byl)) nav.focus(o.pasek);
  }
  function rysuj(d) {
    clear(info);
    clear(rzad);
    rzad.__last = null;
    rzad.scrollLeft = 0;
    info.textContent = [d.lata, d.gatunki.slice(0, 3).join(', '), d.tworcy.length ? (d.serial ? 'Twórcy: ' : 'Reżyseria: ') + d.tworcy.slice(0, 2).join(', ') : ''].filter(Boolean).join('  ·  ');
    d.osoby.forEach((a) => {
      const w = h('div.wi');
      rzad.appendChild(h('div.cast', { focusable: true, onSelect: () => otworz(a) }, [obraz(a.photo, inicjaly(a.name)), h('div.nm', { text: a.name }), h('div.ch', { text: a.character }), w]));
      extras.osobaKrotko(a.id).then((p) => (w.textContent = wiekKrotko(p))).catch(() => {});
    });
  }
  function pauza() {
    clearTimeout(zegar);
    // Chwila zwłoki: przewijanie i zmiana źródła też na moment zatrzymują film.
    zegar = setTimeout(() => {
      if (!zywy || !o.video.paused || o.video.ended) return;
      const ep = o.odcinek(), k = o.meta.id + (ep ? ':' + ep.season + ':' + ep.episode : '');
      if (k === klucz) return pokaz();
      klucz = k;
      dane = null;
      extras
        .obsada(o.meta.id, ep)
        .then((d) => {
          if (!zywy || klucz !== k) return;
          o.log({ obsada: d ? d.osoby.length : 'brak w bazie' });
          if (!d || !d.osoby.length) return;
          dane = d;
          rysuj(d);
          pokaz();
        })
        .catch((e) => {
          if (klucz === k) klucz = null; // przy następnej pauzie spróbuj jeszcze raz
          o.log({ obsada: 'błąd', opis: String((e && e.message) || e).replace(/api_key=[^&\s]*/g, 'api_key=…').slice(0, 120) });
        });
    }, 500);
  }

  function otworz(a) {
    if (karta) return;
    const tresc = h('div.ok-tresc', { text: 'Wczytuję…' });
    const filmy = h('div.ok-filmy', { 'data-scroll-x': '', 'data-group': '' });
    const opis = h('div.ok-opis');
    const wroc = h('div.btn', { focusable: true, text: 'Wróć', onSelect: () => zamknij() });
    const box = h('div.p-osoba', null, [h('div.ok-gora', null, [obraz(a.photo && a.photo.replace('/w185/', '/h632/'), inicjaly(a.name)), h('div.ok-dane', null, [h('div.person-name', { text: a.name }), tresc])]), filmy, opis, wroc]);
    o.root.appendChild(box);
    const warstwa = nav.pushLayer(box, {
      onBack: () => zamknij(),
      onKey: (e) => {
        const k = e.keyCode;
        if (k === KEY.PLAY || k === KEY.PLAYPAUSE) {
          zamknij();
          o.graj();
          return true;
        }
        if (k === KEY.STOP) {
          zamknij();
          o.stop();
          return true;
        }
        return false;
      },
    });
    nav.focus(wroc);
    let otwarta = true;
    function zamknij() {
      if (!otwarta) return;
      otwarta = false;
      karta = null;
      nav.popLayer(warstwa);
      if (box.parentNode) box.parentNode.removeChild(box);
    }
    karta = { zamknij };
    extras
      .person(a.id)
      .then((p) => {
        if (!otwarta) return;
        clear(tresc);
        const teraz = wiek(p.birthday, p.deathday || dzis()), wtedy = dane && wiek(p.birthday, dane.premiera);
        const fakty = [];
        if (a.character) fakty.push('Tutaj gra: ' + a.character);
        if (p.birthday) fakty.push((p.deathday || teraz === null ? '' : 'Wiek: ' + lata(teraz) + '  ·  ') + 'data urodzenia: ' + data(p.birthday));
        if (p.deathday) fakty.push('Data śmierci: ' + data(p.deathday) + (teraz === null ? '' : '  ·  wiek: ' + lata(teraz)));
        if (wtedy !== null && dane) fakty.push((dane.serial ? 'W dniu premiery odcinka (' : 'W dniu premiery filmu (') + dane.premiera.slice(0, 4) + '): ' + lata(wtedy));
        if (p.place) fakty.push('Miejsce urodzenia: ' + p.place);
        if (!fakty.length) fakty.push('Baza nie ma więcej danych o tej osobie.');
        tresc.appendChild(h('div.person-facts', null, fakty.map((f) => h('div', { text: f }))));
        if (p.biography) tresc.appendChild(h('div.person-bio', { text: p.biography }));
        const r = role(p.credits, dane && dane.tmdb);
        const podpis = (c) => (opis.textContent = c.name + (c.role ? '  ·  jako ' + c.role : '') + '  ·  ' + (c.zapisany ? '✓ w bibliotece' : 'OK: dodaj do biblioteki'));
        const zapisz = (c, el) => {
          if (c.trwa) return;
          c.trwa = true;
          extras
            .tmdbImdb(c.type, c.tmdb)
            .then((imdb) => {
              if (!imdb) return toast('Tego tytułu nie ma w Stremio.', 4000);
              const byl = stremio.isInLibrary(imdb);
              // usuwamy tylko to, co przed chwilą dodano tutaj
              if (byl && !c.zapisany) {
                c.zapisany = true;
                toast('„' + c.name + '” już jest w bibliotece', 3000);
              } else {
                c.zapisany = !byl;
                stremio.setInLibrary({ id: imdb, type: c.type === 'tv' ? 'series' : 'movie', name: c.name, poster: c.poster }, !byl);
                toast('„' + c.name + (byl ? '” usunięto z biblioteki' : '” dodano do biblioteki'), 3000);
              }
              el.classList.toggle('zapisany', c.zapisany);
              if (otwarta && nav.current() === el) podpis(c);
            })
            .catch(() => toast('Nie udało się dodać do biblioteki. Spróbuj jeszcze raz.', 4000))
            .then(() => (c.trwa = false));
        };
        o.log({ aktor: a.id, filmy: r.length });
        r.forEach((c) =>
          filmy.appendChild(
            h('div.ok-film', { focusable: true, onFocus: () => podpis(c), onSelect: (x) => zapisz(c, x) }, [
              obraz(c.poster.replace('/w342/', '/w185/'), c.name),
              h('div.nm', { text: c.name }),
              h('div.ch', { text: [c.year, c.type === 'tv' ? 'serial' : ''].filter(Boolean).join(' · ') }),
            ])
          )
        );
        if (r.length) {
          filmy.classList.add('sa');
          if (nav.current() === wroc) nav.focus(filmy.firstChild);
        }
      })
      .catch(() => otwarta && (tresc.textContent = 'Nie udało się wczytać danych aktora. Wróć i spróbuj jeszcze raz.'));
  }

  // Strzałki między paskiem filmu a rzędem aktorów. Zwraca true, gdy klawisz jest obsłużony.
  function klawisz(k, cur) {
    if (!widac()) return false;
    const w = cur && el.contains(cur);
    if (k === KEY.UP && cur === o.pasek) {
      nav.focus(rzad.__last && rzad.contains(rzad.__last) ? rzad.__last : rzad.firstChild);
      return true;
    }
    if (w && (k === KEY.DOWN || k === KEY.BACK || k === KEY.ESC || k === KEY.BACKSPACE)) {
      nav.focus(o.pasek);
      return true;
    }
    return !!w && (k === KEY.LEFT || k === KEY.RIGHT) && (nav.move(k === KEY.LEFT ? 'left' : 'right'), true);
  }

  rzad.setAttribute('data-trap', '');
  o.video.addEventListener('pause', pauza);
  ['play', 'playing', 'ended'].forEach((e) => o.video.addEventListener(e, schowaj));
  return {
    el,
    klawisz,
    w: (cur) => !!cur && el.contains(cur),
    stop: () => {
      zywy = false;
      clearTimeout(zegar);
      if (karta) karta.zamknij();
    },
  };
}

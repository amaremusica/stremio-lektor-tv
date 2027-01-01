// Odtwarzacz Samsunga zasilany z domowego serwera lektora: 5.1 z głosem w kanale centralnym.
// Opakowuje avvideo.js. Serwer daje strumień od wybranego miejsca, więc czas filmu = początek strumienia + czas odtwarzacza.
// Gdy serwer nie jest potrzebny albo zawiedzie, ten sam odtwarzacz gra film prosto ze źródła.
import * as store from '../lib/store.js';
import { toast } from '../ui.js';
import { zapis as zapisz } from './stremio.js';
import * as router from '../router.js';
import { plansza, PLANSZA } from './zrodla.js';
import * as klasyka from './klasyka.js';

const GLOS = 'http://127.0.0.1:8098';
let adres = '';
let dziala = false;
let umieTlumaczyc = false; // serwer ma klucz do tłumacza
let noc = false; // tryb nocny: serwer wyrównuje głośne i ciche sceny
let grajacy = null;

export const gotowy = () => dziala;
export const maTlumacza = () => dziala && umieTlumaczyc;
export const zapytaj = (url, body, ms) => pytaj(url, body, ms);
export const stan = () => ({ adres: adres, dziala: dziala });
function pytaj(url, body, ms) {
  return new Promise((ok, zle) => {
    const t = setTimeout(() => zle(new Error('serwer nie odpowiada')), ms || 15000);
    fetch(url, body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: body })
      .then((r) => r.json().then((j) => {
        if (r.ok) return ok(j);
        const e = new Error(j.blad || 'błąd ' + r.status);
        e.status = r.status;
        zle(e);
      }))
      .catch((e) => zle(e instanceof TypeError ? new Error('serwer nie odpowiada') : e))
      .then(() => clearTimeout(t));
  });
}
// Adres serwera podaje program głosu na telewizorze (strona ustawień w sieci domowej).
export function sprawdz() {
  return pytaj(GLOS + '/stan', undefined, 4000)
    .then((s) => {
      adres = s.serwer || '';
      const n = !!(s.ustawienia && s.ustawienia.noc);
      if (n !== noc) {
        noc = n;
        if (grajacy) {
          grajacy.noc();
          toast(noc ? 'Tryb nocny włączony' : 'Tryb nocny wyłączony');
        }
      }
      if (!adres) throw new Error('brak');
      return pytaj(adres + '/', undefined, 4000);
    })
    .then((x) => {
      umieTlumaczyc = !!x.tlumacz;
      if (x.lektor51) klasyka.ustaw(x.klasyka ? adres : '');
      return (dziala = !!x.lektor51);
    })
    .catch(() => (dziala = false));
}
// Do zapisu działania: czy telewizor dał nam swój odtwarzacz.
function samsung() {
  const w = window.webapis;
  const a = w && w.avplay;
  const proba = (f) => {
    try {
      return String(f()).slice(0, 80);
    } catch (e) {
      return 'błąd: ' + String((e && (e.name || '') + ' ' + (e.message || '')) || e).slice(0, 80);
    }
  };
  return { samsung: !!(a && a.open), webapis: w ? Object.keys(w).slice(0, 20).join(',') : typeof w, wersja: a ? proba(() => a.getVersion()) : '', stan: a ? proba(() => a.getState()) : '', tizen: typeof window.tizen };
}
// Klucz TMDB wklejony na stronie ustawień lektora (telefon, komputer).
function klucz() {
  return pytaj(GLOS + '/klucz', undefined, 4000)
    .then((x) => {
      if (!/^[0-9a-f]{32}$/i.test(x.tmdb || '')) return;
      store.saveSettings({ tmdbKey: x.tmdb });
      toast('Klucz TMDB zapisany', 5000);
      return fetch(GLOS + '/klucz', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: '' });
    })
    .catch(() => {});
}
// Tytuł wpisany lub podyktowany w panelu lektora (telefon, Home Assistant).
function szukaj() {
  return pytaj(GLOS + '/szukaj', undefined, 4000)
    .then((x) => {
      if (!x.q) return;
      router.goTab('search');
      const v = router.tabView('search');
      if (v && v.search) v.search(x.q);
    })
    .catch(() => {});
}
export const wersja = () => pytaj(GLOS + '/wersja', undefined, 25000);
export const aktualizuj = () => pytaj(GLOS + '/aktualizuj', '', 25000);
export function pilnuj() {
  if (/Tizen/i.test(navigator.userAgent)) setTimeout(() => zapisz(samsung()), 4000);
  sprawdz();
  setInterval(() => !document.hidden && sprawdz(), 10000);
  setInterval(() => !document.hidden && klucz(), 5000);
  setInterval(() => !document.hidden && szukaj(), 2000);
}

export function create(av, o) {
  const S = adres;
  const log = o.log || (() => {});
  const nasluch = {};
  let url = '';
  let film = null; // rozpoznany film: ścieżki, powód przeliczania
  let ses = null;
  let nr = 0; // rośnie przy każdym otwarciu; stare odpowiedzi są pomijane
  let chce = false;
  let otwieram = false;
  let pierwszy = true; // pierwsze otwarcie filmu: zdarzenia idą do odtwarzacza bez zmian
  let cel = 0;
  let sciezka = null;
  let zdania = null;
  let zPliku = false; // zdania wyrównane do napisów z pliku filmu
  let ust = null;
  let lektor = store.settings().lektor !== false;
  let blad = null;
  let proby = 0;
  let skokDo = null; // miejsce startu, gdy gramy prosto ze źródła
  const wTrakcie = {};
  let pytam = false;
  let cisza = 0;

  function emit(type) {
    (nasluch[type] || []).slice().forEach((f) => {
      try {
        f.call(w, { type: type, target: w });
      } catch (e) {
        log({ odtwarzacz: type, blad: String(e && e.message) });
      }
    });
  }
  function wyslij() {
    pytaj(S + '/sesja/' + ses.id, JSON.stringify({ zdania: zdania, zPliku: zPliku }), 8000).catch(() => {});
  }
  function zamknijSesje() {
    if (!ses) return;
    pytaj(S + '/sesja/' + ses.id + '/koniec', '', 5000).catch(() => {});
    ses = null;
  }
  // Źródło przysłało planszę zamiast filmu: odtwarzacz spróbuje następnego źródła albo to powie.
  function toPlansza(sek) {
    if (!plansza(sek, o.minuty ? o.minuty() : 0)) return false;
    nr++;
    otwieram = false;
    zamknijSesje();
    log({ serwer: 'plansza zamiast filmu', s: Math.round(sek) });
    av.removeAttribute('src');
    blad = { code: 4, message: PLANSZA };
    emit('error');
    return true;
  }
  const teraz = () => (otwieram ? cel : ses ? ses.od + av.currentTime : av.currentTime);

  function gra(adresFilmu, sek) {
    skokDo = sek;
    av.autoplay = chce;
    av.src = adresFilmu;
  }
  function wprost(sek, czemu) {
    zamknijSesje();
    if (czemu) {
      log({ serwer: czemu });
      toast('Serwer lektora: ' + czemu + '. Film gra bez lektora.', 7000);
    }
    gra(url, sek);
  }
  function otworz(sek) {
    const moj = ++nr;
    otwieram = true;
    cel = Math.max(0, sek);
    blad = null;
    av.removeAttribute('src');
    zamknijSesje();
    emit(pierwszy ? 'loadstart' : 'seeking');
    emit('waiting');
    const potrzebny = () => lektor || noc || (film && film.powod && film.koder);
    Promise.resolve(film || lektor || noc ? null : pytaj(S + '/film', JSON.stringify({ url: url }), 20000).then((f) => moj === nr && (film = f)))
      .then(() => {
        if (moj !== nr) return;
        if (film && toPlansza(film.dlugosc)) return;
        if (!potrzebny()) return wprost(cel);
        const start = Date.now();
        const wyslane = zdania;
        return pytaj(S + '/sesja', JSON.stringify({ url: url, od: cel, sciezka: sciezka, czekaj: lektor && !zdania, zdania: lektor ? zdania || undefined : [], zPliku: zPliku, ust: ust, noc: noc }), 45000).then((s) => {
          if (moj !== nr) return pytaj(S + '/sesja/' + s.id + '/koniec', '', 5000).catch(() => {});
          ses = s;
          if (toPlansza(s.dlugosc)) return;
          // napisy przyszły, gdy serwer dopiero otwierał film
          if (lektor && zdania && zdania !== wyslane) wyslij();
          film = Object.assign({}, film, s);
          sciezka = s.sciezka;
          if (w.otwarto) w.otwarto();
          log({ serwer: 'film', od: Math.round(s.od), ms: Date.now() - start, obraz: s.przelicza ? s.powod : 'bez zmian' });
          gra(S + s.adres, null);
        });
      })
      .catch((e) => moj === nr && wprost(cel, e.message));
  }
  // Odtwarzacz ruszył: kończymy otwieranie i zgłaszamy je jako start filmu albo jako przewinięcie.
  function otwarty() {
    if (!otwieram) return;
    if (pierwszy && !ses && toPlansza(av.duration)) return;
    const gdzie = skokDo;
    skokDo = null;
    otwieram = false;
    if (gdzie > 1) av.currentTime = gdzie;
    if (pierwszy) {
      pierwszy = false;
      start = Date.now();
      emit('loadedmetadata');
      emit('loadeddata');
    } else {
      emit('seeked');
      emit('timeupdate');
    }
  }
  let start = 0;
  function awaria() {
    const gdzie = teraz();
    const e = av.error;
    if (!ses) {
      otwieram = false;
      blad = e;
      return emit('error');
    }
    log({ serwer: 'odtwarzacz przerwał', blad: e && e.message, przy: Math.round(gdzie) });
    if (proby++ < 1) return otworz(gdzie);
    otwieram = true;
    cel = gdzie;
    nr++;
    wprost(gdzie, 'telewizor nie odtworzył strumienia');
  }
  ['play', 'playing', 'pause', 'waiting', 'canplay', 'timeupdate', 'ended', 'seeking', 'seeked', 'loadedmetadata', 'error'].forEach((type) =>
    av.addEventListener(type, () => {
      if (type === 'loadedmetadata') return otwarty();
      if (type === 'error') return awaria();
      // w trakcie otwierania liczy się tylko nasz własny komunikat
      if (otwieram) return;
      emit(type);
    })
  );

  // Co sekundę: gdzie jesteśmy, jakich nagrań głosu brakuje serwerowi.
  function dosylaj(s, p) {
    if (wTrakcie[p.k]) return;
    wTrakcie[p.k] = 1;
    const koniec = () => delete wTrakcie[p.k];
    fetch(GLOS + '/glos', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ t: p.t }) })
      .then((r) => (r.ok ? r.blob() : null))
      .catch(() => null)
      .then((b) => {
        p.n = (p.n || 0) + 1;
        return fetch(S + '/sesja/' + s.id + '/glos?k=' + p.k, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: b || '' });
      })
      .then(koniec, koniec);
  }
  const zegar = setInterval(() => {
    const s = ses;
    if (!s || pytam) return;
    pytam = true;
    const dane = { poz: teraz() };
    if (ust) dane.ust = ust;
    pytaj(S + '/sesja/' + s.id, JSON.stringify(dane), 5000)
      .then((x) => {
        cisza = 0;
        if (s !== ses) return;
        if (x.blad) throw Object.assign(new Error(x.blad), { status: 500 });
        w.stanSerwera = x;
        x.potrzebne.forEach((p) => dosylaj(s, p));
      })
      .catch((e) => {
        if (s !== ses || otwieram) return;
        cisza++;
        // serwer zgubił film (np. po restarcie) albo milczy: otwieramy od nowa, a potem gramy bez niego
        if (!e.status && cisza < 6) return;
        cisza = 0;
        if (proby++ < 2) otworz(teraz());
        else {
          const gdzie = teraz();
          nr++;
          otwieram = true;
          cel = gdzie;
          wprost(gdzie, e.message);
        }
      })
      .then(() => (pytam = false));
  }, 1000);

  const w = Object.create(av);
  Object.assign(w, {
    serwer51: true,
    stanSerwera: null,
    addEventListener: (type, f) => (nasluch[type] = nasluch[type] || []).push(f),
    removeEventListener: (type, f) => (nasluch[type] = (nasluch[type] || []).filter((x) => x !== f)),
    play: () => {
      chce = true;
      av.autoplay = true;
      if (otwieram && !av.src) return Promise.resolve();
      return av.play();
    },
    pause: () => {
      chce = false;
      av.autoplay = false;
      if (otwieram) {
        av.pause();
        return emit('pause');
      }
      av.pause();
    },
    load: () => {},
    removeAttribute: (n) => {
      if (n !== 'src') return;
      nr++;
      otwieram = false;
      url = '';
      zamknijSesje();
      av.removeAttribute('src');
    },
    znaneSciezki: () => !!ses,
    audioTrackList: () => (ses ? ses.dzwiek.map((x, i) => ({ language: x.jezyk, label: x.opis, codec: x.kodek, channels: x.kanaly, sampleRate: 0, enabled: i === sciezka })) : av.audioTrackList()),
    selectAudio: (i) => {
      sciezka = i;
      if (!ses && !otwieram) return av.selectAudio(i);
      otworz(teraz());
      return true;
    },
    textTrackList: () => (ses ? [] : av.textTrackList()),
    selectText: (i) => (ses ? false : av.selectText(i)),
    // --- dla lektora ---
    maZdania: () => zdania !== null,
    zdania: (z, wgPliku) => {
      zdania = z;
      zPliku = !!wgPliku;
      if (ses) wyslij();
    },
    ustawienia: (u) => (ust = u),
    lektor: (on) => {
      if (lektor === on) return;
      lektor = on;
      if (!url) return;
      // wyłączony lektor: film wraca prosto do źródła, chyba że obraz i tak trzeba przeliczać
      otworz(teraz());
    },
    noc: () => url && otworz(teraz()),
    destroy: () => {
      if (grajacy === w) grajacy = null;
      nr++;
      clearInterval(zegar);
      zamknijSesje();
      av.destroy();
    },
  });
  const wlasne = {
    src: {
      get: () => url,
      set: (v) => {
        url = String(v || '');
        film = null;
        sciezka = null;
        zdania = null;
        pierwszy = true;
        proby = 0;
        if (url) otworz((o.start && o.start()) || 0);
      },
    },
    currentSrc: { get: () => url },
    currentTime: {
      get: teraz,
      set: (sek) => {
        sek = Math.max(0, +sek || 0);
        // odtwarzacz sam prosi o miejsce startu tuż po otwarciu, a strumień już się tam zaczyna
        if (Date.now() - start < 300 && Math.abs(sek - cel) < 1) return;
        if (!ses && !otwieram) return void (av.currentTime = sek);
        proby = 0;
        otworz(sek);
      },
    },
    duration: { get: () => (ses ? ses.dlugosc : av.duration) },
    paused: { get: () => (otwieram ? !chce : av.paused) },
    readyState: { get: () => (otwieram ? 0 : av.readyState) },
    error: { get: () => blad },
    autoplay: {
      get: () => chce,
      set: (v) => {
        chce = !!v;
        av.autoplay = chce;
      },
    },
  };
  Object.keys(wlasne).forEach((k) => Object.defineProperty(w, k, wlasne[k]));
  grajacy = w;
  return w;
}

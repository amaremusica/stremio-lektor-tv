// Lektor PL w odtwarzaczu Stremio: czyta polskie napisy wybrane w aplikacji i ścisza film.
import './rdzen.js';
import './glos.js';
import './miary.js';
import * as store from '../lib/store.js';
import { toast } from '../ui.js';
import { znaki, liczby, poAngielsku } from './wymowa.js';

const L = window.Lektor;
export const BASE = 'http://127.0.0.1:8098'; // service/lektor-service.js na telewizorze

export function stan() {
  return fetch(BASE + '/stan').then((r) => r.json());
}
function send(o) {
  try {
    fetch(BASE + '/log', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(o) }).catch(() => {});
  } catch (e) {
    /* zapis jest tylko pomocniczy */
  }
}

// Wpis widoczny na stronie ustawień lektora (Zapis działania).
export const zapis = (o) => send(o);

// Napis filmowy -> tekst do czytania ('' = nie czytać).
export function czysc(text) {
  const s = String(text || '')
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
    .replace(/<[^>]+>|\{[^}]*\}/g, '')
    .replace(/\[[^\]]*\]|【[^】]*】|\([^()]*\)|>{2,}/g, ' ');
  // reklamy i podpisy autorów napisów
  if (/https?:|www\.|\.(com|org|net|pl)\b|opensubtitles|napisy pobrane|(tłumaczenie|napisy|korekta|synchro\w*|dopasowanie)\s*:/i.test(s)) return '';
  const lines = s.split('\n').map((x) => x.trim()).filter((x) => x && !/[♪♫]/.test(x));
  let out = '';
  lines.forEach((x) => {
    const talk = /^[-–—]\s*/.test(x);
    x = x.replace(/^[-–—]+\s*/, '').replace(/^\p{Lu}[\p{Lu} .]{1,24}:\s*/u, '').trim();
    if (!x) return;
    // nowa osoba mówi: poprzednia kwestia musi się skończyć
    if (out && talk && !/[.!?…]$/.test(out)) out += '.';
    out += (out ? ' ' : '') + x;
  });
  out = znaki(out);
  return /[\p{L}\d]/u.test(out) ? out : '';
}

// Stopy, funty i mile na metry, kilogramy i kilometry. Gotowe zdania pamiętamy, bo przy tłumaczeniu lista wraca co chwilę.
let znaneMiary = { cechy: '', m: new Map() };
function miary(ss) {
  const M = window.LektorMiary;
  if (!M || store.settings().lektorMiary === false || !ss.length) return ss;
  const f = M.cechy(ss.map((x) => x.t)), c = JSON.stringify(f);
  if (znaneMiary.cechy !== c || znaneMiary.m.size > 6000) znaneMiary = { cechy: c, m: new Map() };
  const m = znaneMiary.m;
  ss.forEach((x) => {
    let t = m.get(x.t);
    if (t === undefined) {
      try {
        t = M.przelicz(x.t, Object.assign({}, f));
      } catch (e) {
        t = x.t;
      }
      m.set(x.t, t);
    }
    x.t = t;
  });
  return ss;
}

export function zdania(cues, offset) {
  const list = [];
  let prev = '';
  cues.forEach((c) => {
    const t = czysc(c.text);
    const s = c.start + (offset || 0);
    if (!t || c.end + (offset || 0) <= 0) return;
    // ten sam tekst w dwóch napisach naraz (styl i cień w ASS)
    const last = list[list.length - 1];
    if (last && prev === t && s - last.s < 0.3) return;
    // myślnik na początku napisu: mówi ktoś inny, więc poprzednia kwestia się skończyła
    if (last && /^(\s|<[^>]*>|\{[^}]*\})*[-–—]/.test(c.text) && !/[.!?…]$/.test(last.t)) last.t += '.';
    prev = t;
    list.push({ s: Math.max(0, s), d: c.end - c.start, t: t });
  });
  return razem(miary(L.sentences(list)).map((x) => Object.assign(x, { t: poAngielsku(wymowa(liczby(x.t.replace(/^[-–—\s]+/, '')))) })));
}

// Głos Google sam dobrze odmienia prawie wszystkie liczby (daty, godziny z minutami, wieki, kwoty).
// Tu tylko przypadki, w których się myli.
const GODZ = ' pierwsz drug trzeci czwart piąt szóst siódm ósm dziewiąt dziesiąt jedenast dwunast trzynast czternast piętnast szesnast siedemnast osiemnast dziewiętnast dwudziest'.split(' ');
const DZIECI = ',,dwoje,troje,czworo,pięcioro,sześcioro,siedmioro,ośmioro,dziewięcioro'.split(',');
const porz = (n, k) => {
  const [a, b] = n > 20 ? [GODZ[20], GODZ[n - 20]] : ['', GODZ[n]];
  const m = (r) => r + (/(g|i)$/.test(r) ? k.replace(/^y/, '') : k);
  const kon = (r) => (r === 'drug' && /^(e|y)/.test(k) ? 'drugi' + k.replace(/^y/, '') : m(r));
  return (a ? kon(a) + ' ' : '') + kon(b);
};
// „r” i „z” czytane osobno: zamar-zła, mar-znąć, Tar-zan. Głosy Google mylą je z „rz” jak w „morze”.
const RZ = [/(mar|mier)(?=z[nłl])/giu, /((?:^|[^\p{L}])(?:przeciw)?(?:za|od|prze|wy|przy|ob|roz)mar)(?=za)/giu, /(mier)(?=zi)/giu, /((?:^|[^\p{L}])Tar)(?=zan(?:a|em|owi|y|ów|ami|om)?(?!\p{L}))/gu, /((?:^|[^\p{L}])er)(?=zac)/giu];
export function wymowa(t) {
  return (/rz/i.test(t) ? RZ.reduce((x, r) => x.replace(r, '$1-'), t) : t)
    .replace(/(^|[\s„"])(o) (\d{1,2})(?=[.!?…]*$|,| rano| wieczorem| w nocy| po południu)/giu, (c, p, o, n) => (n > 0 && n < 25 ? p + o + ' ' + porz(+n, 'ej') : c))
    .replace(/(^|\s)(od|do|po|około|koło) (\d{1,2})(?= rano| wieczorem| w nocy| po południu)/giu, (c, p, o, n) => (n > 0 && n < 25 ? p + o + ' ' + porz(+n, 'ej') : c))
    .replace(/(^|\s)(\p{L}+ )?([2-9]) dzieci(?!\p{L})/giu, (c, p, s, n) => (/^(dla|bez|od|do|z|ze|o|przy|u|po|przed|nad|wśród) $/i.test(s || '') ? c : p + (s || '') + DZIECI[n] + ' dzieci'))
    .replace(/(^|\s)(\d{1,2})\. piętr(o|a|ze|em)(?!\p{L})/giu, (c, p, n, k) => (n > 0 && n < 25 ? p + porz(+n, { o: 'e', a: 'ego', ze: 'ym', em: 'ym' }[k.toLowerCase()]) + ' piętr' + k : c));
}

// Krótkie kwestie nagrane osobno mają przypadkowy ton i głośność. Gdy padają jedna po drugiej, głos dostaje je razem.
const ZNAKI = 16; // tyle znaków na sekundę czyta głos
const PRZERWA = 0.35; // tyle przerwy między zdaniami zostawia serwer
export function razem(ss) {
  const out = [];
  let g = null;
  let koniec = 0;
  ss.forEach((x) => {
    const start = koniec + PRZERWA; // tu wypadłoby to zdanie, czytane w grupie
    const blisko = g && start - x.s > -0.5 && start - x.s < 1;
    if (blisko && (x.t.length < 25 || g.ost < 25) && g.t.length + x.t.length < 110) {
      (g.c = g.c || []).push([g.t.length + 1, Math.round((x.s - g.s) * 1000) / 1000]); // serwer zacznie to zdanie w jego własnym czasie
      g.t += ' ' + x.t;
      g.e = x.e;
      g.ost = x.t.length;
      koniec = start + x.t.length / ZNAKI;
      return;
    }
    g = Object.assign({}, x, { ost: x.t.length });
    koniec = x.s + x.t.length / ZNAKI;
    out.push(g);
  });
  return out;
}

// Czy ścieżka dźwięku jest po polsku; opis liczy się wtedy, gdy plik nie podaje języka.
export function polska(jezyk, opis) {
  const j = String(jezyk || '').toLowerCase().trim().split(/[-_ (]/)[0];
  if (j === 'pl' || j === 'pol' || j === 'polish' || j === 'polski') return true;
  if (/polsk|polish/i.test(opis || '')) return true;
  return /^(|und|unknown|undefined|null|mis|mul|zxx|qaa)$/.test(j) && /(^|[^\p{L}])(pl|pol|lektor)([^\p{L}]|$)/iu.test(opis || '');
}

// Pomiar płynności do zapisu działania (bez adresów i tytułów): zacięcia, zapas filmu w sekundach, zgubione klatki.
function plynnosc(video) {
  let last = null;
  let n = 0;
  let suma = { zaciecia: 0, ms: 0 };
  const t = setInterval(() => {
    const v = video();
    const now = Date.now();
    if (!v || v.isAVPlay || v.paused || v.seeking || v.ended || v.readyState < 1) {
      last = null;
      return;
    }
    if (last && last.v === v) {
      const brak = now - last.at - ((v.currentTime - last.pos) * 1000) / (v.playbackRate || 1);
      // zegar filmu na telewizorze skacze co ok. 0,25 s, więc zacięcie to dopiero ponad 0,4 s; ms = strata w całym okresie
      if (brak > 400) suma.zaciecia++;
      suma.ms += brak;
    }
    last = { v: v, at: now, pos: v.currentTime };
    if (++n % 20) return;
    let zapas = 0;
    for (let i = 0; i < v.buffered.length; i++) if (v.buffered.start(i) <= v.currentTime + 0.1) zapas = Math.max(zapas, v.buffered.end(i) - v.currentTime);
    const q = v.getVideoPlaybackQuality ? v.getVideoPlaybackQuality() : {};
    send({ film: Math.round(v.currentTime), zaciecia: suma.zaciecia, ms: Math.round(suma.ms), zapas: Math.round(zapas), klatki: q.droppedVideoFrames || 0, z: q.totalVideoFrames || 0, obraz: v.videoWidth + 'x' + v.videoHeight });
    suma = { zaciecia: 0, ms: 0 };
  }, 1000);
  return () => clearInterval(t);
}

// o: { video, renderer, box, polish() -> czy wybrane napisy są polskie, pick() -> wybiera polskie, listed() -> null | liczba polskich, polskiDzwiek() -> true | false | null (jeszcze nie wiadomo), tlumacz() -> 'czeka' | 'trwa' | '' (nie da się) | inny tekst = błąd }
export function create(o) {
  let on = store.settings().lektor !== false;
  let run = null;
  let voice = null;
  let key = null;
  let ready = false;
  let asked = 0;
  let cisza = false;
  let setKey = '';
  let mowa = '';
  let imie = 'Marek';
  let said = '';
  let dead = false;
  let brak = '';
  let pl = false; // gra polska ścieżka: lektor milczy
  let mimo = false; // ...chyba że ktoś włączy go ręcznie
  const milczy = () => pl && !mimo;

  function say(t, ms) {
    if (said === t) return;
    said = t;
    send({ status: t });
    toast(t, ms || 4000);
  }
  function stop() {
    if (run) run.stop();
    run = null;
    voice = null;
    key = null;
    o.box.style.visibility = '';
  }
  function take(s) {
    ready = !!s.gotowy;
    const u = s.ustawienia || {};
    const k = JSON.stringify(u);
    if (k !== setKey && s.ustawienia) {
      setKey = k;
      L.apply(u);
      if (o.video.serwer51) o.video.ustawienia(u);
      if (run) run.refresh();
    }
    if (u.mowa && u.mowa !== mowa) {
      if (mowa && voice) {
        voice.reset();
        toast('Lektor: ' + s.imie);
      }
      mowa = u.mowa;
    }
    imie = s.imie || imie;
    if (!ready) {
      stop();
      say('Lektor: otwórz na telefonie ' + s.adres + ' i wpisz PIN ' + s.pin, 20000);
    }
  }
  function ask() {
    if (Date.now() - asked < 3000) return;
    asked = Date.now();
    stan().then((s) => !dead && on && take(s)).catch(() => {
      if (dead || !on) return;
      ready = false;
      stop();
      say('Lektor: program głosu nie działa. Zamknij aplikację i otwórz ponownie.', 7000);
    });
  }
  function tick() {
    if (dead || !on) return;
    const v = o.video;
    const s51 = v.serwer51;
    if (v.isAVPlay && !s51) return say('Lektor działa tylko w zwykłym odtwarzaczu (HTML5). Zmień go w ustawieniach.', 7000);
    if (!s51 && (v.readyState < 1 || (v.paused && !run))) return;
    const p = o.polskiDzwiek ? o.polskiDzwiek() : null;
    if (p !== null && p !== pl) {
      pl = p;
      mimo = false;
      said = '';
      stop();
    }
    if (milczy()) {
      // film gra dalej bez przerwy: serwer dostaje pustą listę zdań, więc nie czyta i nie ścisza
      if (run) stop();
      if (!cisza) {
        cisza = true;
        if (s51) v.zdania([]);
      }
      o.box.style.visibility = o.polish() && store.settings().lektorNapisy !== true ? 'hidden' : '';
      return say('Lektor wyłączony: film ma polską ścieżkę', 4000);
    }
    cisza = false;
    ask();
    if (!ready) return;
    const cues = o.renderer.timeline();
    if (!o.polish() || !cues.length) {
      if (run) {
        stop();
        if (s51) v.zdania([]);
      }
      const n = o.listed();
      if (n === 0 && o.tlumacz) {
        // płatne tłumaczenie rusza dopiero, gdy wiadomo, że film nie ma polskiej ścieżki
        const st = p === null && v.currentTime < 5 ? 'czeka' : o.tlumacz();
        if (st === 'czeka') return;
        if (st === 'trwa') return say('Lektor: nie ma polskich napisów, tłumaczę angielskie', 5000);
        if (st) {
          if (s51 && brak !== v.src) v.zdania([]), (brak = v.src);
          return say('Lektor: ' + st, 8000);
        }
      }
      // serwer czeka chwilę na napisy; gdy ich nie ma, film ma ruszyć od razu
      if (s51 && n === 0 && brak !== v.src) v.zdania([]), (brak = v.src);
      if (n === 0 && v.currentTime > 5) say('Lektor: nie ma polskich napisów do tego filmu', 6000);
      return;
    }
    // napisy są właśnie wyrównywane do filmu: serwer chwilę poczeka, zamiast zacząć za wcześnie
    if (s51 && o.wyrownuje && o.wyrownuje()) return;
    const off = o.renderer.offset();
    // po ponownym połączeniu z filmem odtwarzacz nie ma już zdań: wysyłamy je jeszcze raz
    if (key && key.cues === cues && key.off === off && (!s51 || v.maZdania())) return;
    stop();
    key = { cues: cues, off: off };
    const ss = zdania(cues, off);
    if (!ss.length) return say('Lektor: te napisy są puste');
    if (s51) {
      // głos miksuje serwer; tu tylko przekazujemy zdania
      v.zdania(ss.map((x) => ({ s: Math.round(x.s * 1000) / 1000, t: x.t, c: x.c })), !!(o.zPliku && o.zPliku()));
      voice = { reset: () => {} };
      run = { refresh: () => {}, stop: () => {} };
    } else {
      voice = window.LektorGlos(BASE, (e) => send({ glos: e }));
      run = L.start(v, ss, voice, send, () => v.seeking);
    }
    if (store.settings().lektorNapisy !== true) o.box.style.visibility = 'hidden';
    said = '';
    say('Lektor: ' + imie + ' (' + ss.length + ' zdań)');
  }
  const timer = setInterval(tick, 500);
  if (o.video.serwer51) o.video.otwarto = tick; // język ścieżki znany, zanim serwer zacznie miksować
  const koniec = plynnosc(() => o.video);
  return {
    wlaczony: () => on && !milczy(),
    toggle: () => {
      if (on && pl) {
        // polska ścieżka: przycisk dotyczy tylko tego filmu, ustawienie zostaje
        mimo = !mimo;
        said = '';
        stop();
        if (!mimo) return tick();
      } else {
        on = !on;
        store.saveSettings({ lektor: on });
        mimo = on && pl;
      }
      said = '';
      stop();
      if (o.video.serwer51) o.video.lektor(on);
      if (!on) return toast('Lektor wyłączony');
      asked = 0;
      if (o.polish()) return toast('Lektor włączony');
      const n = o.listed();
      if (n) o.pick();
      toast(n === null ? 'Lektor włączony, czekam na napisy' : n ? 'Lektor włączony' : 'Lektor włączony, szukam napisów');
    },
    // inny film lub inne źródło w tym samym odtwarzaczu
    reset: () => {
      stop();
      pl = mimo = cisza = false;
      said = '';
    },
    destroy: () => {
      dead = true;
      clearInterval(timer);
      koniec();
      stop();
    },
  };
}

// Pilot i „Oglądaj dalej” w panelu lektora na telefonie (Home Assistant). Program głosu na telewizorze
// przekazuje polecenia z telefonu, a my podajemy mu, co gra i co jest zaczęte.
import * as router from '../router.js';
import * as stremio from '../api/stremio.js';
import * as kids from '../lib/kids.js';
import * as blocked from '../lib/blocked.js';
import { openDetails } from '../views/details.js';
import * as serwer51 from './serwer51.js';
import * as katalog from './katalog.js';
import { toast } from '../ui.js';

const GLOS = 'http://127.0.0.1:8098';
let gracz = null; // { stan(), polecenie(c, v) }
let wyslana = '';

const wyslij = (droga, x) => fetch(GLOS + droga, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(x) });

export function stan() {
  wyslij('/film', gracz ? gracz.stan() : null).catch(() => {});
}
// Odtwarzacz zgłasza się po otwarciu filmu (g) i wyrejestrowuje przy zamknięciu (null).
export function ustaw(g, stary) {
  if (!g && gracz !== stary) return; // nowszy film już się zgłosił
  gracz = g;
  stan();
  if (!g) setTimeout(lista, 1500);
}
export function pozycje() {
  return stremio
    .continueWatching()
    .filter((it) => (!kids.on() || kids.isOk(it._id)) && !blocked.isBlocked(it._id))
    .slice(0, 20)
    .map((it) => {
      const s = it.state;
      const m = /:(\d+):(\d+)$/.exec(s.video_id || '');
      return {
        id: it._id,
        typ: it.type,
        vid: s.video_id || '',
        n: it.name || '',
        e: m && s.video_id !== it._id ? 'S' + m[1] + ' O' + m[2] : '',
        p: s.duration ? Math.min(100, Math.round((s.timeOffset / s.duration) * 100)) : 0,
        img: /^https:/.test(it.poster || '') ? it.poster : '',
      };
    });
}
function lista() {
  let l;
  try {
    l = pozycje();
  } catch (e) {
    return;
  }
  const t = JSON.stringify(l);
  if (t === wyslana) return;
  wyslij('/dalej', l)
    .then((r) => r.ok && (wyslana = t))
    .catch(() => {});
}
function wykonaj(x) {
  if (x.c === 'noc') return serwer51.sprawdz();
  if (x.c === 'otworz') {
    // tylko pozycja z naszej własnej listy
    const it = pozycje().filter((i) => i.id === x.v)[0];
    if (!it) return;
    router.goTab('home');
    openDetails(it.typ, it.id, { videoId: it.vid, autoStreams: true, graj: true });
    return;
  }
  if (x.c === 'pokaz' || x.c === 'wlacz') {
    // tytuł z przeglądania: „movie:tmdb:603” albo „series:tt0903747”
    const m = /^(movie|series):(tt\d+|tmdb:\d+)$/.exec(String(x.v));
    if (!m) return;
    katalog
      .imdb(m[1], m[2])
      .then((id) => {
        if (!id) throw new Error('brak');
        router.goTab('home');
        openDetails(m[1], id, x.c === 'wlacz' ? { autoStreams: true, graj: true } : {});
      })
      .catch(() => toast('Nie ma tego tytułu w Stremio', 5000));
    return;
  }
  if (gracz) gracz.polecenie(x.c, x.v);
}
// Zapytanie czeka po stronie programu głosu, więc polecenie dochodzi od razu.
function pytaj() {
  fetch(GLOS + '/pilot')
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json();
    })
    .then((l) => {
      l.forEach((x) => {
        try {
          wykonaj(x);
        } catch (e) {
          wyslij('/log', { pilot: x.c, blad: String(e && e.message) }).catch(() => {});
        }
      });
      setTimeout(pytaj, 50);
    })
    .catch(() => setTimeout(pytaj, 5000));
}
let dziala = false;
export function pilnuj() {
  if (dziala) return;
  dziala = true;
  pytaj();
  stan();
  setTimeout(lista, 3000);
  setTimeout(katalog.odswiez, 15000);
  setInterval(() => {
    if (document.hidden) return;
    lista();
    if (!gracz) katalog.odswiez(); // nie w trakcie filmu
  }, 20000);
  // program głosu mógł się uruchomić ponownie i zapomnieć listę
  setInterval(() => (wyslana = ''), 120000);
}

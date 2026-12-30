// Listy do przeglądania w panelu na telefonie: trendy, nowości i najlepiej oceniane.
// Pobiera je aplikacja (klucz TMDB zostaje na telewizorze), a serwer lektora tylko je zapamiętuje.
import * as extras from '../api/extras.js';
import { cachedJSON } from '../lib/http.js';
import * as serwer51 from './serwer51.js';
import * as kids from '../lib/kids.js';

const CINE = 'https://v3-cinemeta.strem.io/catalog/';
const dzien = (ile) => new Date(Date.now() - ile * 864e5).toISOString().slice(0, 10);
const LISTY = [
  { k: 'trendy-f', n: 'Popularne filmy', typ: 'movie', s: () => ['trending/movie/week', {}], c: 'movie/top' },
  { k: 'trendy-s', n: 'Popularne seriale', typ: 'series', s: () => ['trending/tv/week', {}], c: 'series/top' },
  // premiery kinowe w Polsce z ostatnich 6 tygodni; godzin seansów TMDB nie podaje
  { k: 'kino-f', n: 'W kinach', typ: 'movie', s: () => ['discover/movie', { with_release_type: '2|3', 'release_date.gte': dzien(42), 'release_date.lte': dzien(0), region: 'PL', sort_by: 'popularity.desc', include_adult: 'false' }] },
  // wydane w internecie w ostatnich 3 miesiącach: takie, które da się już obejrzeć w domu
  { k: 'nowe-f', n: 'Nowe filmy', typ: 'movie', s: () => ['discover/movie', { with_release_type: '4|5', 'release_date.gte': dzien(90), 'release_date.lte': dzien(0), region: 'US', 'primary_release_date.gte': dzien(365), sort_by: 'popularity.desc', 'vote_count.gte': 20, include_adult: 'false' }], c: 'movie/year/genre=' + new Date().getFullYear() },
  { k: 'nowe-s', n: 'Nowe seriale', typ: 'series', s: () => ['discover/tv', { 'first_air_date.gte': dzien(180), 'first_air_date.lte': dzien(0), sort_by: 'popularity.desc', 'vote_count.gte': 10, include_adult: 'false' }], c: 'series/year/genre=' + new Date().getFullYear() },
  { k: 'top-f', n: 'Najlepiej oceniane filmy', typ: 'movie', s: () => ['movie/top_rated', {}], c: 'movie/imdbRating' },
  { k: 'top-s', n: 'Najlepiej oceniane seriale', typ: 'series', s: () => ['tv/top_rated', {}], c: 'series/imdbRating' },
];
const STRON = 3;

const zTmdb = (l) => {
  const [p, q] = l.s();
  const strony = [];
  for (let i = 1; i <= STRON; i++) strony.push(extras.tmdbGet(p, Object.assign({}, q, { page: i })).catch(() => null));
  return Promise.all(strony).then((r) => {
    const byl = {};
    const out = [];
    r.forEach((s) =>
      ((s && s.results) || []).forEach((x) => {
        const n = x.title || x.name;
        if (!n || !x.poster_path || x.adult || byl[x.id]) return;
        byl[x.id] = 1;
        out.push({ id: 'tmdb:' + x.id, n: n, r: String(x.release_date || x.first_air_date || '').slice(0, 4), o: x.vote_count > 10 && x.vote_average ? Math.round(x.vote_average * 10) / 10 : 0, op: String(x.overview || '').slice(0, 500), img: 'https://image.tmdb.org/t/p/w342' + x.poster_path, g: x.genre_ids || [] });
      })
    );
    return out;
  });
};
const zCinemeta = (l) =>
  !l.c ? Promise.resolve([]) :
  cachedJSON(CINE + l.c + '.json', 6 * 3600000, { quiet: true }).then((r) =>
    ((r && r.metas) || [])
      .filter((x) => /^tt\d+$/.test(x.id || '') && x.name)
      .map((x) => ({ id: x.id, n: x.name, r: String(x.releaseInfo || '').slice(0, 4), o: +x.imdbRating || 0, op: String(x.description || '').slice(0, 500), img: 'https://images.metahub.space/poster/small/' + x.id + '/img', g: [] }))
  );

function pobierz() {
  const T = extras.hasTmdb();
  const gat = T
    ? Promise.all(['movie', 'tv'].map((t) => extras.tmdbGet('genre/' + t + '/list', {}).catch(() => null))).then((r) => {
        const g = {};
        r.forEach((x) => ((x && x.genres) || []).forEach((y) => (g[y.id] = y.name)));
        return g;
      })
    : Promise.resolve({});
  return Promise.all([gat, Promise.all(LISTY.map((l) => (T ? zTmdb(l) : zCinemeta(l)).catch(() => []).then((p) => (p.length || !T || !l.c ? p : zCinemeta(l).catch(() => []))).then((p) => ({ k: l.k, n: l.n, typ: l.typ, p: p }))))]).then((r) => ({ gatunki: r[0], listy: r[1].filter((l) => l.p.length) }));
}

let kiedy = 0;
let trwa = false;
export function odswiez() {
  const S = serwer51.stan().adres;
  if (trwa || !S || kids.on() || Date.now() - kiedy < 6 * 3600000) return;
  trwa = true;
  pobierz()
    .then((x) => {
      if (!x.listy.length) throw new Error('brak');
      return fetch(S + '/katalog', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(x) });
    })
    .then((r) => r.ok && (kiedy = Date.now()))
    .catch(() => {})
    .then(() => (trwa = false));
}
// Pozycja z telefonu -> identyfikator IMDb, którego używa Stremio.
export function imdb(typ, id) {
  if (/^tt\d+$/.test(id)) return Promise.resolve(id);
  return extras.tmdbImdb(typ === 'series' ? 'tv' : 'movie', id.replace('tmdb:', ''));
}

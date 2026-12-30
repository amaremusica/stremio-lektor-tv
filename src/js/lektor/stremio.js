// Lektor PL w odtwarzaczu Stremio: czyta polskie napisy wybrane w aplikacji i ścisza film.
import './rdzen.js';
import './glos.js';
import * as store from '../lib/store.js';
import { toast } from '../ui.js';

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
    .replace(/\[[^\]]*\]|【[^】]*】|\([^()]*\)/g, ' ');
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
  return /[\p{L}\d]/u.test(out) ? out.replace(/\s+/g, ' ') : '';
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
    prev = t;
    list.push({ s: Math.max(0, s), d: c.end - c.start, t: t });
  });
  return L.sentences(list);
}

// o: { video, renderer, box, polish() -> czy wybrane napisy są polskie, pick() -> wybiera polskie, listed() -> null | liczba polskich }
export function create(o) {
  let on = store.settings().lektor !== false;
  let run = null;
  let voice = null;
  let key = null;
  let ready = false;
  let asked = 0;
  let setKey = '';
  let mowa = '';
  let imie = 'Marek';
  let said = '';
  let dead = false;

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
    if (v.isAVPlay) return say('Lektor działa tylko w zwykłym odtwarzaczu (HTML5). Zmień go w ustawieniach.', 7000);
    if (v.readyState < 1 || (v.paused && !run)) return;
    ask();
    if (!ready) return;
    const cues = o.renderer.timeline();
    if (!o.polish() || !cues.length) {
      if (run) stop();
      const n = o.listed();
      if (n === 0 && v.currentTime > 5) say('Lektor: nie ma polskich napisów do tego filmu', 6000);
      return;
    }
    const off = o.renderer.offset();
    if (key && key.cues === cues && key.off === off) return;
    stop();
    key = { cues: cues, off: off };
    const ss = zdania(cues, off);
    if (!ss.length) return say('Lektor: te napisy są puste');
    voice = window.LektorGlos(BASE, (e) => send({ glos: e }));
    run = L.start(v, ss, voice, send, () => v.seeking);
    if (store.settings().lektorNapisy !== true) o.box.style.visibility = 'hidden';
    said = '';
    say('Lektor: ' + imie + ' (' + ss.length + ' zdań)');
  }
  const timer = setInterval(tick, 500);
  return {
    toggle: () => {
      on = !on;
      store.saveSettings({ lektor: on });
      said = '';
      stop();
      if (!on) return toast('Lektor wyłączony');
      asked = 0;
      if (o.polish()) return toast('Lektor włączony');
      const n = o.listed();
      if (n) o.pick();
      toast(n === null ? 'Lektor włączony, czekam na napisy' : n ? 'Lektor włączony' : 'Lektor: nie ma polskich napisów do tego filmu');
    },
    // inny film lub inne źródło w tym samym odtwarzaczu
    reset: () => {
      stop();
      said = '';
    },
    destroy: () => {
      dead = true;
      clearInterval(timer);
      stop();
    },
  };
}

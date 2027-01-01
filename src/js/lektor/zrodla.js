// Źródła, których serwis (Real-Debrid, TorBox…) nie ma jeszcze u siebie: dodatki oznaczają je klepsydrą, strzałką albo „download”.
export const niegotowe = (s) => /[\u23F3\u231B\u2B07]|\[[A-Z]{2,3} download\]/i.test(String((s && s.name) || ''));

// „110 min” albo „1h 50m” -> minuty
export const minuty = (r) => {
  const h = /(\d+)\s*h/i.exec(String(r || ''));
  return h ? h[1] * 60 : parseInt(r, 10) || 0;
};

// Zamiast filmu serwis przysyła wtedy krótką planszę („trwa pobieranie”). Krótkie filmy i odcinki zostawiamy w spokoju.
export const PLANSZA = 'plansza';
export function plansza(sekundy, minutyFilmu) {
  // długość filmu nieznana: tylko bardzo krótki klip jest na pewno planszą
  return sekundy > 0 && (minutyFilmu ? minutyFilmu > 5 && sekundy < 120 : sekundy < 30);
}

// Język źródła z opisu dodatku: { audio: polski lektor/dubbing w pliku, napisy: polskie napisy w pliku }.
// Comet i podobne: „🌎 English | Polish📝 Polish | Czech”; inne dodatki: flaga, „Lektor PL”, „PLDUB”, „Napisy PL” w nazwie pliku.
const PO_POLSKU = /polish|polski|🇵🇱|(^|[^a-z])(pl|pol)([^a-z]|$)/iu;
const SEKCJA = /(🌎|🌍|🌏|🌐|🗣|📝|💬)([^\n\p{Extended_Pictographic}]*(?:[🇦-🇿]+[^\n\p{Extended_Pictographic}]*)*)/gu;
const NAPISY_PL = /napis(?:y|ami|ów)?[ ._\-:]*(?:pl|pol|polskie)(?![a-z])|(?:^|[^a-z])(?:pl|pol|polish)[ ._-]?sub(?:s|bed|titles)?(?![a-z])|(?:^|[^a-z])sub(?:s|bed|titles)?[ ._\-:]*(?:pl|pol|polish)(?![a-z])|polskie napisy/gi;
export function jezyki(s) {
  let audio = false;
  let napisy = false;
  const t = [s.name, s.title || s.description, s.behaviorHints && s.behaviorHints.filename]
    .filter(Boolean)
    .join('\n')
    .replace(SEKCJA, (c, znak, lista) => {
      if (PO_POLSKU.test(lista)) {
        if (/📝|💬/u.test(znak)) napisy = true;
        else audio = true;
      }
      return '\n';
    })
    .replace(NAPISY_PL, () => {
      napisy = true;
      return ' ';
    });
  // samo „PL” tylko wielkimi literami i jako osobny człon nazwy („Film.2020.PL.1080p”)
  if (/lektor|pl[ ._-]?dub|dub(?:bing|bed)?[ ._-]*pl(?![a-z])|polish|🇵🇱/iu.test(t) || /(^|[^A-Za-z0-9])(PL|POL)(?![A-Za-z0-9])/.test(t)) audio = true;
  return { audio: audio, napisy: napisy };
}

// Klucz kolejności (mniej = wyżej): jakość, polski lektor, polskie napisy, potem obraz i wielkość pliku.
// o: { gotowe, paczka, jakosc 0-4, mbps, limit, dodatek, nr }
export function klucz(s, o) {
  const t = [s.name, s.title || s.description, s.behaviorHints && s.behaviorHints.filename].filter(Boolean).join(' ');
  const j = jezyki(s);
  const dv = /dolby.?vision|\bdovi\b|\bdv\b/i.test(t);
  const hdr = /hdr/i.test(t);
  const zle = /\b(cam|hdcam|telesync|hdts|telecine)\b/i.test(t); // nagranie z kina
  return [
    o.gotowe ? 0 : 1,
    o.paczka ? 1 : 0,
    zle ? 1 : 0,
    -o.jakosc,
    dv && !hdr ? 1 : 0, // telewizor Samsunga nie zna Dolby Vision; bez zapasowego HDR kolory są przekłamane
    j.audio ? 0 : 1,
    j.napisy ? 0 : 1,
    o.limit && o.mbps > o.limit ? 1 : 0, // za ciężkie na ten internet
    hdr ? 0 : 1,
    -(o.mbps || 0),
    o.dodatek,
    o.nr,
  ];
}
export function porownaj(a, b) {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i];
  return 0;
}

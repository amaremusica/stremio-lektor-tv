// Angielskie skróty i nazwy po angielsku, a kropki i przecinki tylko jako pauzy.
// Każdy zapis sprawdzony na głosach Google Chirp3-HD: rozpoznawanie mowy en-US słyszy właściwe słowo.
// Nazwy, których tu nie ma (Los Angeles, Houston, Seattle...), głos czyta dobrze sam.
const SKROTY = {
  FBI: 'ef-bi-aj', CIA: 'see-aj-ej', DEA: 'di-i-ej', NSA: 'en-es-ej', NYPD: 'en-łaj-pi-di', LAPD: 'el-ej-pi-di', ATF: 'ej-ti-ef', DOJ: 'di-oł-dżej', IRS: 'aj-ar-es', FDA: 'ef-di-ej', CDC: 'see-di-see',
  CSI: 'see-es-aj', CEO: 'si-i-oł', CNN: 'si-en-en', BBC: 'bi-bi-see', HBO: 'ejcz bi oł', MTV: 'em-ti-wi', NBA: 'en-bi-ej', NFL: 'en-ef-el', NHL: 'en-ejcz-el', MLB: 'em-el-bi', MIT: 'em-aj-ti', UCLA: 'ju-see-el-ej',
  JFK: 'dżej-ef-kej', KFC: 'kej-ef-see', SUV: 'es-ju-wi', GPS: 'dżi-pi-es', US: 'ju-es', UK: 'ju-kej', LA: 'el-ej', DC: 'di-see',
};
const NAZWY = { Illinois: 'Ilinoj', Chicago: 'Szikago', Iowa: 'Ajoła', Tucson: 'Tuson', Birmingham: 'Bermingem', Wyoming: 'Łajołming', Oakland: 'Ołklend', Princeton: 'Prinston', Yale: 'Jejl' };
const LITERY = { A: 'ej', B: 'bi', C: 'si', D: 'di', E: 'i', F: 'ef', G: 'dżi', H: 'ejcz', J: 'dżej', K: 'kej', L: 'el', M: 'em', N: 'en', P: 'pi', R: 'ar', S: 'es', T: 'ti', V: 'wi', W: 'dablju' };
const SK = new RegExp('(?<![\\p{L}\\d-])(' + Object.keys(SKROTY).sort((a, b) => b.length - a.length).join('|') + ')(?![\\p{L}\\d]|,? LA)(?<!LA,? LA)', 'gu');
const NZ = new RegExp('(?<![\\p{L}\\d])(' + Object.keys(NAZWY).join('|') + ')(?!\\p{L})', 'gu');

const KR = '\u2024'; // kropka skrótu: nie kończy zdania, przed czytaniem wraca jako zwykła
const PELNE = { np: 'na przykład', itd: 'i tak dalej', itp: 'i tym podobne', tj: 'to jest', tzn: 'to znaczy', 'm.in': 'między innymi' };

// Przed podziałem na zdania: znaki, które głos czytał albo brał za koniec zdania.
export function znaki(t) {
  const male = t.match(/\p{Ll}/u);
  if (!male && (t.match(/\p{Lu}/gu) || []).length > 8 && /\p{Lu}\s+\p{Lu}/u.test(t))
    // napis samymi wielkimi literami: głos literowałby krótkie słowa
    t = t.toLowerCase().replace(/\p{L}+/gu, (w) => (w.length > 2 && SKROTY[w.toUpperCase()] ? w.toUpperCase() : w)).replace(/(^|[.!?…]\s+)(\p{L})/gu, (c, a, l) => a + l.toUpperCase());
  return t
    .replace(/’/g, "'").replace(/[„”“"«»*_~|^\\•]/g, '')
    .replace(/#\s?(?=\d)/g, 'numer ').replace(/#/g, '')
    .replace(/(?<!\d)\s*=\s*|\s*=\s*(?!\d)/g, ' ')
    .replace(/(?<![\d\p{L}])\.(?=\d{2,3}(?!\d))/gu, '') // kaliber .45
    .replace(/\.(?:\s*\.)+|…[\s.…]*(?=[.…])[.…]/g, '…').replace(/[.…]?\s*,(?:\s*[,.])+/g, (c) => (/^[.…]|\.$/.test(c) ? '.' : ',')).replace(/[.…]\s*,/g, ',')
    .replace(/^[\s.,;:…]+/, '')
    // F.B.I., L.A.: litery z kropkami to jeden skrót; kropka na końcu zdania zostaje
    .replace(/(?<![\p{L}\d.])(?:\p{Lu}\.){2,}(?!\p{L})/gu, (c, i, s) => c.replace(/\./g, '') + (/^\s*$/.test(s.slice(i + c.length)) ? '.' : ''))
    .replace(/(?<![\p{L}\d.])(np|itd|itp|tj|tzn|m\.in)\./giu, (c, k, i, s) => PELNE[k.toLowerCase()] + (/^it/i.test(k) && /^\s*$|^\s+\p{Lu}/u.test(s.slice(i + c.length)) ? '.' : ''))
    .replace(/(?<![\p{L}\d])(Mr|Mrs|Ms|Jr|dr)\.(?=\s+\p{L})/giu, (c, k) => ({ mr: 'mister', mrs: 'misis', ms: 'mis', jr: 'dżunior', dr: 'doktor' })[k.toLowerCase()])
    .replace(/(?<![\p{L}\d])(St|Ste|prof|inż|mgr|gen|płk|ppłk|mjr|kpt|sierż|św|ks|ul|tzw|im|nr)\.(?=\s+[\p{L}\d])/gu, (c, k) => (k === 'im' || k === 'nr' ? k : k + KR))
    .replace(/(?<![\p{L}\d])(godz|min|maks|max|sek|tys|ok|str|tel|al|os)\.(?=\s+[\p{Ll}\d])/gu, '$1' + KR)
    // J. Edgar, Samuel L. Jackson; „Plan A. Idziemy” to koniec zdania
    .replace(/(^|[^\p{L}\d.])(\p{L}+ )?([A-HJ-NPR-TVW])\.\s*(?=(\p{Lu}\p{Ll}+))/gu, (c, a, w, l, n) => {
      if (w && !/^\p{Lu}/u.test(w) && !/^(to|był|był[ao]|jest|i|z|do|od|dla|o|u|na|w|przez|pan|agent|doktor) $/i.test(w)) return c;
      if (/^(plan|witamin\p{L}*|grup\p{L}*|klas\p{L}*|blok\p{L}*|stref\p{L}*|sektor\p{L}*|punkt\p{L}*|typ\p{L}*|wariant\p{L}*|opcj\p{L}*|liter\p{L}*|kategori\p{L}*|hepatit\p{L}*|poziom\p{L}*) $/iu.test(w || '')) return c;
      return /(sk|ck|dzk)(i|a|iego|iej|im|ą)$|wicz/u.test(n) ? c : a + (w || '') + LITERY[l] + ' ';
    })
    // brak spacji po znaku: „Wiesz,zrobimy”, „jutro.Nie”
    .replace(/(\p{L})([,;!?…])(?=\p{L})/gu, '$1$2 ').replace(/(\p{Ll})\.(?=\p{Lu})/gu, '$1. ')
    .replace(/\s+/g, ' ').trim();
}

const czesc = (n, k) => (n === 1 ? 'jedna ' + k + 'a' : n < 5 ? ['dwie', 'trzy', 'cztery'][n - 2] + ' ' + k + 'e' : n + ' ' + k + (n > 20 && n % 10 > 1 && n % 10 < 5 ? 'e' : 'ych'));
function ulamek(c, u) {
  u = u.length === 2 && u[1] === '0' ? u[0] : u;
  const n = +u, zero = +c === 0;
  if (!n) return c;
  const x = u === '5' ? 'pół' : u.length === 1 ? czesc(n, 'dziesiąt') : czesc(n, 'setn');
  if (c === '1') return u === '5' ? 'półtora' : 'jeden i ' + x; // „1 i pół” głos czyta „jedne i pół”
  return zero ? x : c + ' i ' + x;
}
const ILE = '(?:\\s*(?:%|zł|\\$|€)|\\s+(?:dolar|euro|funt|złot|procent|metr|kilo|centy|mili|tysi|tys|litr|sekund|minut|godzin|punkt|ton|stop|mil|kg|cm|km))';
const GODZ = new RegExp('((?:^|[^\\p{L}])(?:o|od|do|po|przed|około|koło|między|godz\\.?|godzin\\p{L}) )([01]?\\d|2[0-3])\\.([0-5]\\d)(?![\\d.,]\\d|\\d)(?!' + ILE + ')', 'giu');

// Liczby: bez słów „przecinek” i „kropka”. Po przeliczeniu miar.
export function liczby(t) {
  if (!/\d/.test(t)) return t;
  return t
    .replace(/(?<![\d.,])\d{1,3}(?:([.,])\d{3})(?:\1\d{3})*(?![\d]|[.,]\d)/g, (c, z) => (z === ',' && !/00$/.test(c) && c.split(',').length < 3 ? c : c.replace(/[.,]/g, '')))
    .replace(/(?<![\d.,])\d+(?:,\d+){2,}(?![\d])/g, (c) => c.replace(/,/g, ', ')) // szyfr 5,2,8,4
    .replace(GODZ, '$1$2:$3')
    .replace(/(?<![\d.,:])(\d+)\.0(?![\d]|[.,:]\d)/g, '$1 0') // wersja 2.0
    .replace(/(?<![\d.,:\p{L}])(\d+)[.,](\d{1,2})(?![\d\p{L}]|[.,:]\d)/gu, (c, a, b) => ulamek(a, b))
    .replace(/(?<!\d)2 (i (?:pół|ćwierć)) (?=(?:minut|godzin|sekund|ton|dob|mil(?!i(?:on|ard))|strony|szklank|łyż)\p{L}*)/giu, 'dwie $1 ')
    .replace(/półtora (?=(?:minut|godzin|sekund|ton|dob|mil(?!i(?:on|ard))|szklank|łyż)\p{L}*)/giu, 'półtorej ')
    .replace(/\s*%/g, ' procent')
    .replace(/(?<![\d/])24\/7(?![\d/])/g, '24 na 7');
}

// Odmienione imiona. Podstawową formę (Rebecca, Felicia, Michael) głos czyta dobrze sam, a polskie końcówki dosłownie:
// „Felici”, „Rebecci”, „Jessicę” przez „c”. Lista jest zamknięta, żeby nie ruszać zwykłych słów.
const IMIE_KA = /(?<![\p{L}\d])(Rebe|Jessi|Moni|Veroni|Eri|Bian|Blan|Angeli|Frances|Domini)c{1,2}(i|y|e|ę|ą|o)(?!\p{L})/gu;
const IMIE_CJA = /(?<![\p{L}\d])(Feli|Patri|Ali)ci(i|e|ę|ą|o)?(?!\p{L})/gu;
const MESKIE = { Charli: ['Czarli', 'ego|emu|m|em'], Jack: ['Dżek', 'a|owi|iem|u'], Jake: ['Dżejk', 'a|owi|iem|em|u'], Mik: ['Majk', 'iem'], George: ['Dżordż', 'a|owi|em|u'], Georg: ['Dżordż', 'em'] };
const ME = new RegExp('(?<![\\p{L}\\d])(?:' + Object.keys(MESKIE).map((k) => '(' + k + ")'?(" + MESKIE[k][1] + ')').join('|') + ')(?!\\p{L})', 'gu');
export function imiona(t) {
  return t
    .replace(IMIE_KA, (c, r, k) => r + (k === 'e' ? 'ce' : 'k' + (k === 'y' ? 'i' : k)))
    .replace(IMIE_CJA, (c, r, k) => r + 'cj' + (!k ? 'i' : k === 'e' ? 'ę' : k))
    .replace(ME, (c, ...g) => {
      const i = g.findIndex((x, n) => n % 2 === 0 && typeof x === 'string');
      const nowe = MESKIE[g[i]][0];
      const k = g[i + 1];
      return nowe + (k === 'em' && /k$/.test(nowe) ? 'iem' : nowe === 'Czarli' && k === 'em' ? 'm' : k);
    });
}

// Ostatni krok przed głosem.
export function poAngielsku(t) {
  return imiona(t).replace(SK, (c, k) => SKROTY[k]).replace(NZ, (c, k) => NAZWY[k]).replace(/\u2024/g, '.');
}

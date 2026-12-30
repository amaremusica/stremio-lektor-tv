# Stremio z lektorem (nieoficjalne)

Zmieniona kopia programu [Stremio Kai 7M](https://github.com/moahmmed597/7M-Samsung) (commit c553272) z polskim lektorem, dla telewizorów Samsung z TizenBrew. Projekt nie jest związany ze Stremio, Samsungiem ani autorem oryginału. Licencja GPL-3.0, jak w oryginale (plik LICENSE). Opis oryginału: README-oryginal.md.

## Zmiany względem oryginału (grudzień 2026)
- Lektor czyta polskie napisy z dodatków (głos przez Home Assistant) i ścisza film. Żółty przycisk włącza go i wyłącza.
- Ustawienia lektora: Settings → Playback → Lektor PL. Głos, szybkość i głośność: strona na porcie 8099 w domowej sieci.
- Usunięte automatyczne pobieranie i uruchamianie nowego kodu autora, w aplikacji i w usłudze w tle.
- Wyłączone sterowanie i wpisywanie kluczy z telefonu. Usługa oryginału słucha tylko wewnątrz telewizora.
- Domyślnie: polskie napisy, odtwarzacz HTML5, film prosto ze źródła bez zapisu na dysku.

## Ograniczenia
- Menu jest po angielsku. Napisy wbudowane w plik filmu nie są czytane.
- Dźwięk DTS nie działa w odtwarzaczu HTML5. Odtwarzana jest domyślna ścieżka dźwiękowa.

## Budowanie
`npm install --ignore-scripts`, potem `npm run build`. Wynik trafia do `dist/`.

## Dolby 5.1 z lektorem w głośniku centralnym

Od wersji 0.2.0 aplikacja może brać film z domowego serwera lektora, który wmiksowuje głos w kanał centralny i oddaje Dolby Digital 5.1. Adres serwera wpisuje się na stronie ustawień (port 8099). Bez serwera wszystko działa jak dotąd, w stereo.

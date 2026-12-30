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

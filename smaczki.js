// Rachunek smaczków: kcal ze smaczków na psa i dzień wobec limitu 10% dziennego zapotrzebowania.
// Jamniki łatwo tyją, a nadwaga obciąża kręgosłup (CWICZENIA.md, "Smaczki u jamnika").
// Zapotrzebowanie to szacunek: RER = 70 x waga^0,75, razy WSPOLCZYNNIK dla dorosłego psa po kastracji.
// Gdy weterynarz albo opakowanie karmy podaje inną liczbę, wpisuje się ją w ustawieniach psa (kcalDzien).

const WSPOLCZYNNIK = 1.6;
const LIMIT_SMACZKOW = 0.1;

function zapotrzebowanie(pies) {
  if (pies?.kcalDzien > 0) return Math.round(pies.kcalDzien);
  if (!(pies?.waga > 0)) return null;
  return Math.round(70 * Math.pow(pies.waga, 0.75) * WSPOLCZYNNIK);
}

function limitSmaczkow(pies) {
  const z = zapotrzebowanie(pies);
  return z == null ? null : Math.round(z * LIMIT_SMACZKOW);
}

// Smaczki psa w dniu: ze spacerów (liczba przy psie) i z ćwiczeń w domu (liczba na psa, także przy "oba").
function smaczkiDnia(wpisy, pies, data) {
  let sztuki = 0;
  for (const w of wpisy) {
    if (!w || w.usuniety || w.data !== data) continue;
    if (w.typ === 'spacer') sztuki += Number(w.psy?.[pies]?.smaczki) || 0;
    if (w.typ === 'cwiczenie' && (w.pies === pies || w.pies === 'oba')) sztuki += Number(w.smaczki) || 0;
  }
  return sztuki;
}

// bilans dnia: sztuki, kcal, limit, procent limitu; kcal null, gdy nie wiadomo, ile ma jeden smaczek
function bilansDnia(wpisy, pies, data, ustawieniaPsa) {
  const sztuki = smaczkiDnia(wpisy, pies, data);
  const naSztuke = ustawieniaPsa?.smaczekKcal;
  const kcal = naSztuke > 0 ? Math.round(sztuki * naSztuke * 10) / 10 : null;
  const limit = limitSmaczkow(ustawieniaPsa);
  const procent = kcal != null && limit ? Math.round((kcal / limit) * 100) : null;
  return { data, sztuki, kcal, limit, procent, ponad: procent != null && procent > 100 };
}

// ile smaczków zostało na dziś w limicie (sztuki), null bez danych
function zostaloSztuk(bilans, ustawieniaPsa) {
  if (bilans.limit == null || !(ustawieniaPsa?.smaczekKcal > 0)) return null;
  return Math.max(0, Math.floor((bilans.limit - (bilans.kcal || 0)) / ustawieniaPsa.smaczekKcal));
}

const SMACZKI = { WSPOLCZYNNIK, LIMIT_SMACZKOW, zapotrzebowanie, limitSmaczkow, smaczkiDnia, bilansDnia, zostaloSztuk };
if (typeof module !== 'undefined') module.exports = SMACZKI;

// Rachunek smaczków: ile sztuk dostał pies w danym dniu, ze spacerów i z ćwiczeń w domu.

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

const SMACZKI = { smaczkiDnia };
if (typeof module !== 'undefined') module.exports = SMACZKI;

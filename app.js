// Psy: dziennik spacerów Baileya i Zoli, postępy, plan ćwiczeń, mapa wyzwalaczy, smaczki.
// Dane w localStorage tego telefonu (D.wpisy w formacie API); z adresem i tokenem w Ustawieniach
// wspólne z drugim telefonem i Donną przez worker (sync.js). Logika w postepy.js, plan.js, smaczki.js.

const KLUCZ = 'psy-v1';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const ekran = $('#ekran');
const okno = $('#okno');
const OPIS_WYZW = { ludzie: 'ludzie', psy: 'psy', rowery: 'rowery', auta: 'auta', inne: 'inne' };
const OPIS_SMACZEK = { tak: 'zadziałał', czesciowo: 'częściowo', nie: 'nie działał' };
const OPIS_OCENY = { udane: 'udane', srednio: 'średnio', trudne: 'trudne' };
const OPIS_KIEDY = { spacer: 'na spacerze', dom: 'w domu', oba: 'w domu i na spacerze' };
const DATA_USTAWIEN = '2000-01-01'; // wpis "pies" nie należy do dnia, a serwer wymaga daty do klucza miesiąca

// ---------- dane ----------

function wczytaj() {
  try {
    return JSON.parse(localStorage.getItem(KLUCZ)) || {};
  } catch {
    return {};
  }
}
let D = Object.assign({ wpisy: {}, ustawienia: { kto: null } }, wczytaj());
function zapisz() {
  localStorage.setItem(KLUCZ, JSON.stringify(D));
}
const lista = () => Object.values(D.wpisy);
const imie = (id) => PSY.find((p) => p.id === id)?.imie || id;

function dzisISO() {
  return dataISO(new Date());
}
function dataISO(d) {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
}
const godzina = () => new Date().toTimeString().slice(0, 5);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const dataTekst = (iso, opcje = { weekday: 'long', day: 'numeric', month: 'long' }) => new Date(iso + 'T12:00:00').toLocaleDateString('pl-PL', opcje);
const krotkaData = (iso) => dataTekst(iso, { weekday: 'short', day: 'numeric', month: 'numeric' });
const liczba = (x) => (x == null ? '-' : String(x).replace('.', ','));

// ustawienia psa (waga, kcal) są wspólne, więc żyją jako wpis "pies" z id stałym dla psa
function ustawieniaPsa(pies) {
  const w = D.wpisy['pies-' + pies];
  return w && !w.usuniety ? w : { pies };
}

// ---------- nawigacja ----------

let biezacy = 'dziennik';
const widoki = {};
function pokaz(widok) {
  biezacy = widoki[widok] ? widok : 'dziennik';
  $$('#menu button').forEach((b) => b.classList.toggle('aktywny', b.dataset.widok === biezacy));
  widoki[biezacy]();
  window.scrollTo(0, 0);
}
function odswiez() {
  widoki[biezacy]();
}
$('#menu').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-widok]');
  if (b) pokaz(b.dataset.widok);
});

// przyciski wyboru: jeden z grupy albo kilka (data-multi)
function przyciski(pole, opcje, wybrane, multi = false) {
  const jest = (v) => (multi ? (wybrane || []).includes(v) : wybrane === v);
  return `<div class="wybor${multi ? ' multi' : ''}" data-pole="${pole}">${opcje
    .map(([v, opis]) => `<button type="button" data-v="${esc(v)}" class="${jest(v) ? 'wybrany' : ''}" aria-pressed="${jest(v)}">${opis}</button>`)
    .join('')}</div>`;
}
function licznik(pole, wartosc) {
  return `<div class="licznik" data-pole="${pole}"><button type="button" data-krok="-1" aria-label="mniej">-</button><output>${wartosc}</output><button type="button" data-krok="1" aria-label="więcej">+</button></div>`;
}

// ---------- wpis po spacerze ----------

const nowyFormularz = () => ({
  data: dzisISO(),
  trening: false,
  miejsce: '',
  psy: Object.fromEntries(PSY.map((p) => [p.id, { byl: true, skala: null, na: [], odl: null, smaczek: null, smaczki: 0 }])),
});
let F = nowyFormularz();

widoki.dziennik = () => {
  const kto = D.ustawienia.kto;
  const miejsca = ostatnieMiejsca(lista());
  ekran.innerHTML = `
    <div class="naglowek"><h1>Po spacerze</h1><button id="do-ustawien" class="link">Ustawienia</button></div>
    <p class="podtytul">${kto ? `Wpisuje: ${esc(kto)}` : 'Najpierw wpisz w Ustawieniach swoje imię.'}</p>
    <form id="wpis" class="karta">
      ${PSY.map((p) => {
        const f = F.psy[p.id];
        return `<section class="pies${f.byl ? '' : ' nieobecny'}" data-pies="${p.id}">
          <div class="pies-naglowek"><h2>${p.imie}</h2>
            <label class="przelacznik"><input type="checkbox" class="byl" ${f.byl ? 'checked' : ''}> był na spacerze</label></div>
          <div class="pola-psa">
            <div class="etykieta">Szczekanie (1 spokojnie, 5 bez przerwy)</div>
            ${przyciski('skala', [1, 2, 3, 4, 5].map((n) => [String(n), String(n)]), f.skala == null ? null : String(f.skala))}
            <div class="etykieta">Na co</div>
            ${przyciski('na', WYZWALACZE.map((w) => [w, OPIS_WYZW[w]]), f.na, true)}
            <div class="etykieta">Z jakiej odległości</div>
            ${przyciski('odl', ODLEGLOSCI.map((o) => [o.id, o.opis]), f.odl)}
            <div class="etykieta">Smaczek</div>
            ${przyciski('smaczek', Object.entries(OPIS_SMACZEK), f.smaczek)}
            <div class="wiersz"><span class="etykieta">Smaczki (sztuk)</span>${licznik('smaczki', f.smaczki)}</div>
          </div>
        </section>`;
      }).join('')}
      <label class="przelacznik duzy"><input type="checkbox" id="trening" ${F.trening ? 'checked' : ''}> Trenowaliśmy dziś (na spacerze albo w domu)</label>
      <div class="etykieta">Miejsce (opcjonalnie, do mapy wyzwalaczy)</div>
      ${miejsca.length ? przyciski('miejsce', miejsca.map((m) => [m, esc(m)]), F.miejsce) : ''}
      <input id="miejsce" maxlength="40" placeholder="np. park, osiedle" value="${esc(F.miejsce)}" autocomplete="off">
      <label class="data-wpisu">Dzień <input type="date" id="data-spaceru" value="${F.data}" max="${dzisISO()}"></label>
      <p id="blad-wpisu" class="blad" role="alert"></p>
      <button type="submit" class="glowny" id="zapisz-spacer">Zapisz spacer</button>
    </form>
    <h2>Ostatnie wpisy</h2>
    ${dziennikLista()}`;
};

function opisSpaceru(w) {
  return PSY.filter((p) => w.psy?.[p.id]).map((p) => {
    const o = w.psy[p.id];
    const czesci = [`${p.imie} ${o.skala}/5`];
    if (o.na?.length) czesci.push(o.na.map((n) => OPIS_WYZW[n]).join(', '));
    if (o.odl) czesci.push(ODLEGLOSCI.find((x) => x.id === o.odl)?.opis);
    if (o.smaczek) czesci.push(`smaczek ${OPIS_SMACZEK[o.smaczek]}`);
    return czesci.join(', ');
  }).join('; ');
}

function dziennikLista() {
  const od = dodajDni(dzisISO(), -13);
  const wpisy = lista()
    .filter((w) => !w.usuniety && (w.typ === 'spacer' || w.typ === 'cwiczenie') && w.data >= od)
    .sort((a, b) => b.data.localeCompare(a.data) || (b.zmieniono || 0) - (a.zmieniono || 0));
  if (!wpisy.length) return '<p class="wskazowka">Brak wpisów z ostatnich 2 tygodni.</p>';
  return `<ul class="lista" id="dziennik">${wpisy.map((w) => {
    const kto = esc(w.kto || '');
    const tresc = w.typ === 'spacer'
      ? `<b>Spacer${w.godz ? ' ' + w.godz : ''}${w.miejsce ? ', ' + esc(w.miejsce) : ''}</b>${w.trening ? ' <span class="znaczek">trening</span>' : ''}<br>${esc(opisSpaceru(w))}`
      : `<b>Ćwiczenie: ${esc(CWICZENIA.find((c) => c.id === w.cwiczenie)?.nazwa || w.cwiczenie)}</b><br>${w.pies === 'oba' ? 'oba psy' : imie(w.pies)}, poziom ${w.poziom}${w.ocena ? ', ' + OPIS_OCENY[w.ocena] : ''}${w.smaczki ? `, ${w.smaczki} smaczków` : ''}`;
    return `<li><div><small>${krotkaData(w.data)}${kto ? ' · ' + kto : ''}</small><br>${tresc}</div><button class="usun" data-id="${esc(w.id)}" aria-label="Usuń wpis">Usuń</button></li>`;
  }).join('')}</ul>`;
}

ekran.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.id === 'do-ustawien') return pokaz('ustawienia');
  if (b.classList.contains('usun')) {
    if (confirm('Usunąć ten wpis? Zniknie też na drugim telefonie.')) { usunWpis(b.dataset.id); odswiez(); }
    return;
  }
  const form = b.closest('#wpis');
  if (!form) return;
  const sekcja = b.closest('.pies');
  const grupa = b.closest('[data-pole]');
  if (!grupa) return;
  const pole = grupa.dataset.pole;
  if (pole === 'miejsce') {
    F.miejsce = F.miejsce === b.dataset.v ? '' : b.dataset.v;
    $('#miejsce').value = F.miejsce;
    zaznacz(grupa, [F.miejsce]);
    return;
  }
  const f = F.psy[sekcja.dataset.pies];
  if (pole === 'smaczki') {
    f.smaczki = Math.max(0, Math.min(300, f.smaczki + Number(b.dataset.krok)));
    $('output', grupa).textContent = f.smaczki;
    return;
  }
  const v = b.dataset.v;
  if (pole === 'na') f.na = f.na.includes(v) ? f.na.filter((x) => x !== v) : [...f.na, v];
  else if (pole === 'skala') f.skala = f.skala === Number(v) ? null : Number(v);
  else f[pole] = f[pole] === v ? null : v;
  zaznacz(grupa, pole === 'na' ? f.na : [pole === 'skala' ? String(f.skala) : f[pole]]);
});

function zaznacz(grupa, wybrane) {
  $$('button', grupa).forEach((x) => {
    const on = wybrane.includes(x.dataset.v);
    x.classList.toggle('wybrany', on);
    x.setAttribute('aria-pressed', on);
  });
}

ekran.addEventListener('change', (e) => {
  const t = e.target;
  if (t.classList.contains('byl')) {
    const s = t.closest('.pies');
    F.psy[s.dataset.pies].byl = t.checked;
    s.classList.toggle('nieobecny', !t.checked);
  } else if (t.id === 'trening') F.trening = t.checked;
  else if (t.id === 'data-spaceru') F.data = t.value || dzisISO();
});
ekran.addEventListener('input', (e) => {
  if (e.target.id === 'miejsce') F.miejsce = e.target.value;
});

ekran.addEventListener('submit', (e) => {
  if (e.target.id !== 'wpis') return;
  e.preventDefault();
  const blad = (t) => ($('#blad-wpisu').textContent = t);
  if (!D.ustawienia.kto) return blad('Najpierw wpisz w Ustawieniach swoje imię.');
  const psy = {};
  for (const p of PSY) {
    const f = F.psy[p.id];
    if (!f.byl) continue;
    if (!f.skala) return blad(`Zaznacz skalę szczekania dla: ${p.imie}.`);
    psy[p.id] = { skala: f.skala, na: f.na, ...(f.odl ? { odl: f.odl } : {}), ...(f.smaczek ? { smaczek: f.smaczek } : {}), ...(f.smaczki ? { smaczki: f.smaczki } : {}) };
  }
  if (!Object.keys(psy).length) return blad('Zaznacz co najmniej jednego psa.');
  const miejsce = F.miejsce.trim().slice(0, 40);
  zapiszWpis({ typ: 'spacer', data: F.data, kto: D.ustawienia.kto, godz: godzina(), trening: F.trening, psy, ...(miejsce ? { miejsce } : {}) });
  F = nowyFormularz();
  odswiez();
  pokazKomunikat('Zapisano spacer.');
});

function pokazKomunikat(t) {
  let el = $('#komunikat');
  if (!el) {
    el = document.createElement('div');
    el.id = 'komunikat';
    el.setAttribute('role', 'status');
    document.body.append(el);
  }
  el.textContent = t;
  el.classList.add('widoczny');
  clearTimeout(pokazKomunikat.t);
  pokazKomunikat.t = setTimeout(() => el.classList.remove('widoczny'), 2200);
}

// ---------- postępy: dzień i tydzień ----------

let dataPostepow = null;

function wykresSkali(seria) {
  const w = 300, h = 70, krok = w / seria.length;
  const slupki = seria.map((d, i) => {
    if (d.srednia == null) return `<rect x="${i * krok + 3}" y="${h - 2}" width="${krok - 6}" height="2" class="pusty"/>`;
    const wys = (d.srednia / 5) * (h - 4);
    return `<rect x="${i * krok + 3}" y="${h - wys}" width="${krok - 6}" height="${wys}" class="s${Math.round(d.srednia)}"><title>${d.data}: ${liczba(d.srednia)}</title></rect>`;
  }).join('');
  return `<svg class="wykres" viewBox="0 0 ${w} ${h}" role="img" aria-label="Średnia skala z 14 dni">${slupki}</svg>`;
}

widoki.podsumowanie = () => {
  const dzis = dzisISO();
  const data = dataPostepow || dzis;
  const wpisy = lista();
  const pn = poniedzialek(data);
  const tydzienKto = {};
  for (const w of wpisy) if (!w.usuniety && w.kto && w.data >= dodajDni(data, -6) && w.data <= data) tydzienKto[w.kto] = (tydzienKto[w.kto] || 0) + 1;
  const strzalka = { lepiej: '↓ lepiej', gorzej: '↑ gorzej', 'bez zmian': '→ bez zmian', 'brak danych': 'za mało danych' };

  ekran.innerHTML = `
    <div class="naglowek"><h1>Postępy</h1></div>
    <div class="przewijak"><button id="dzien-wstecz" aria-label="Poprzedni dzień">‹</button><span>${dataTekst(data)}</span><button id="dzien-dalej" aria-label="Następny dzień" ${data >= dzis ? 'disabled' : ''}>›</button></div>
    ${PSY.map((p) => {
      const d = podsumowanie(wpisy, p.id, data, data);
      const t = podsumowanie(wpisy, p.id, dodajDni(data, -6), data);
      const tr = trend(wpisy, p.id, data);
      const z = zadanieNaJutro(wpisy, p.id, data, CWICZENIA);
      const sm = bilansDnia(wpisy, p.id, data, ustawieniaPsa(p.id));
      const smaczekTxt = Object.entries(d.smaczek).filter(([, n]) => n).map(([k, n]) => `${OPIS_SMACZEK[k]} ${n}`).join(', ');
      return `<section class="karta" data-pies="${p.id}">
        <h2>${p.imie} <small>etap ${etap(wpisy, p.id, data)} z 4</small></h2>
        <div class="kafle">
          <div><b>${d.spacery}</b><span>spacery dziś</span></div>
          <div><b>${liczba(d.srednia)}</b><span>skala dziś</span></div>
          <div><b>${liczba(t.srednia)}</b><span>skala 7 dni</span></div>
          <div class="trend-${tr.kierunek.replace(' ', '-')}"><b>${strzalka[tr.kierunek]}</b><span>${tr.zmiana == null ? 'tydzień do tygodnia' : `${tr.zmiana > 0 ? '+' : ''}${liczba(tr.zmiana)} wobec ${liczba(tr.przed)}`}</span></div>
        </div>
        ${d.na.length ? `<p>Dziś szczekał na: ${d.na.map(([n, k]) => `${OPIS_WYZW[n]} (${k})`).join(', ')}.</p>` : ''}
        ${smaczekTxt ? `<p>Smaczek: ${smaczekTxt}.</p>` : ''}
        <p class="wskazowka">W tygodniu: ${t.spacery} spacerów, spokojnych (1-2) ${t.spokojne}${t.na.length ? `, najczęściej ${OPIS_WYZW[t.na[0][0]]}` : ''}. Smaczki dziś: ${sm.sztuki}${sm.kcal != null ? ` (${liczba(sm.kcal)} kcal${sm.limit ? ` z ${sm.limit}` : ''})` : ''}.</p>
        ${wykresSkali(seriaDzienna(wpisy, p.id, data))}
        <div class="zadanie">
          <div class="etykieta">Zadanie na jutro${z.tryb === 'razem' ? ' (oba psy razem)' : ' (osobno)'}</div>
          <b>${esc(z.nazwa)}</b>, poziom ${z.poziom}
          <p>${esc(z.krok)}</p>
          <small>${esc(z.powod)}</small>
          <button class="link otworz-cw" data-id="${z.id}">Wszystkie kroki</button>
        </div>
      </section>`;
    }).join('')}
    <section class="karta">
      <h2>Razem w tygodniu</h2>
      <p>Dni z treningiem: ${dniTreningowe(wpisy, dodajDni(data, -6), data).length} z 7 (od ${krotkaData(dodajDni(data, -6))}).</p>
      <p>Wpisy: ${Object.keys(tydzienKto).length ? Object.entries(tydzienKto).sort((a, b) => a[0].localeCompare(b[0])).map(([k, n]) => `${esc(k)} ${n}`).join(', ') : 'brak'}.</p>
      <p class="wskazowka">Trend porównuje średnią skalę z ostatnich 7 dni z 7 dniami wcześniej; niższa skala to mniej szczekania. Tydzień planu zaczyna się ${krotkaData(pn)}.</p>
    </section>`;
};

ekran.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.id === 'dzien-wstecz' || b.id === 'dzien-dalej') {
    const d = dodajDni(dataPostepow || dzisISO(), b.id === 'dzien-wstecz' ? -1 : 1);
    dataPostepow = d >= dzisISO() ? null : d;
    odswiez();
  } else if (b.id === 'tydzien-wstecz' || b.id === 'tydzien-dalej') {
    dataPlanu = dodajDni(dataPlanu || dzisISO(), b.id === 'tydzien-wstecz' ? -7 : 7);
    odswiez();
  } else if (b.classList.contains('otworz-cw')) {
    otwartyCw = b.dataset.id;
    pokaz('baza');
  } else if (b.classList.contains('zrobione')) {
    oknoCwiczenia(b.dataset.id, b.dataset.pies, Number(b.dataset.poziom));
  }
});

// ---------- plan tygodnia i ćwiczenia domowe ----------

let dataPlanu = null;

widoki.plan = () => {
  const dzis = dzisISO();
  const data = dataPlanu || dzis;
  const wpisy = lista();
  const plan = planTygodnia(wpisy, data, CWICZENIA);
  const etapy = etapyPsow(wpisy, data);
  const razem = Object.values(etapy).every((e) => e >= 3);
  ekran.innerHTML = `
    <div class="naglowek"><h1>Plan tygodnia</h1></div>
    <div class="przewijak"><button id="tydzien-wstecz" aria-label="Poprzedni tydzień">‹</button><span>od ${krotkaData(plan[0].data)}</span><button id="tydzien-dalej" aria-label="Następny tydzień">›</button></div>
    <p class="wskazowka">Najpierw osobno, potem razem: każdy jamnik ćwiczy sam, z drugą osobą albo gdy drugi zostaje w domu. ${razem ? 'Oba psy są na etapie 3 lub wyżej, więc sobota to spacer razem.' : `Razem dopiero, gdy oba będą na etapie 3 (teraz: ${PSY.map((p) => `${p.imie} ${etapy[p.id]}`).join(', ')}).`}</p>
    ${plan.map((d) => `<section class="karta dzien${d.data === dzis ? ' dzisiaj' : ''}">
      <h2>${d.nazwa} ${krotkaData(d.data).replace(/^\S+\s/, '')} <small>${d.rodzaj === 'dom' ? 'w domu, bez spaceru' : 'spacer'}, ${d.tryb === 'razem' ? 'razem' : 'osobno'}</small></h2>
      ${PSY.map((p) => {
        const c = d.psy[p.id];
        return `<div class="plan-psa"><div><b>${p.imie}:</b> ${esc(c.nazwa)}, poziom ${c.poziom}<br><small>${esc(c.krok)}</small></div>
          <div class="akcje"><button class="link otworz-cw" data-id="${c.id}">Kroki</button><button class="zrobione" data-id="${c.id}" data-pies="${d.tryb === 'razem' ? 'oba' : p.id}" data-poziom="${c.poziom}">Zrobione</button></div></div>`;
      }).join('')}
    </section>`).join('')}
    <h2>Ćwiczenia domowe na dni bez spaceru</h2>
    <p class="wskazowka">5-10 minut, w spokoju, każdy pies osobno. Poziom liczy się z zapisanych sesji.</p>
    <ul class="lista">${cwiczeniaDomowe(wpisy, data, CWICZENIA).map((c) => `<li><div><b>${esc(c.nazwa)}</b><br><small>${esc(c.cel)}</small><br><small>${PSY.map((p) => `${p.imie}: poziom ${c.poziomy[p.id]}`).join(', ')}</small></div>
      <button class="link otworz-cw" data-id="${c.id}">Kroki</button></li>`).join('')}</ul>`;
};

// zapis sesji ćwiczenia (dom albo spacer) z planu albo z bazy
function oknoCwiczenia(id, pies, poziom) {
  const c = CWICZENIA.find((x) => x.id === id);
  if (!D.ustawienia.kto) { pokazKomunikat('Najpierw wpisz w Ustawieniach swoje imię.'); return; }
  const stan = { pies: pies || 'bailey', poziom: poziom || 1, ocena: null, smaczki: 0 };
  okno.innerHTML = `<form method="dialog" id="f-cw">
    <h2>${esc(c.nazwa)}</h2>
    <div class="etykieta">Pies</div>
    ${przyciski('pies', [...PSY.map((p) => [p.id, p.imie]), ['oba', 'Oba']], stan.pies)}
    <div class="etykieta">Poziom</div>
    ${przyciski('poziom', [1, 2, 3, 4].map((n) => [String(n), String(n)]), String(stan.poziom))}
    <div class="etykieta">Jak poszło</div>
    ${przyciski('ocena', Object.entries(OPIS_OCENY), null)}
    <div class="wiersz"><span class="etykieta">Smaczki na psa</span>${licznik('smaczki', 0)}</div>
    <label>Minuty <input id="cw-minuty" type="number" inputmode="numeric" min="0" max="180"></label>
    <label>Notatka <input id="cw-notatka" maxlength="300" autocomplete="off"></label>
    <p class="wskazowka">Na poziomie ${stan.poziom} przejście dalej, gdy: ${esc(c.poziomy[stan.poziom - 1].kryterium)}</p>
    <div class="przyciski"><button value="anuluj" id="cw-anuluj">Anuluj</button><button value="ok" id="cw-zapisz" class="glowny">Zapisz</button></div>
  </form>`;
  okno.onclick = (e) => {
    const b = e.target.closest('[data-pole] button');
    if (!b) return;
    const grupa = b.closest('[data-pole]');
    const pole = grupa.dataset.pole;
    if (pole === 'smaczki') {
      stan.smaczki = Math.max(0, Math.min(300, stan.smaczki + Number(b.dataset.krok)));
      $('output', grupa).textContent = stan.smaczki;
      return;
    }
    stan[pole] = pole === 'poziom' ? Number(b.dataset.v) : b.dataset.v;
    zaznacz(grupa, [String(stan[pole])]);
  };
  okno.onclose = () => {
    if (okno.returnValue !== 'ok') return;
    const minuty = Number($('#cw-minuty').value);
    const notatka = $('#cw-notatka').value.trim().slice(0, 300);
    zapiszWpis({
      typ: 'cwiczenie', data: dzisISO(), kto: D.ustawienia.kto, cwiczenie: id, pies: stan.pies, poziom: stan.poziom,
      ...(stan.ocena ? { ocena: stan.ocena } : {}), ...(stan.smaczki ? { smaczki: stan.smaczki } : {}),
      ...(minuty > 0 && minuty <= 180 ? { minuty } : {}), ...(notatka ? { notatka } : {}),
    });
    odswiez();
    pokazKomunikat('Zapisano ćwiczenie.');
  };
  okno.returnValue = '';
  okno.showModal();
}

// ---------- mapa wyzwalaczy ----------

let zakresMapy = 30;

widoki.mapa = () => {
  const dzis = dzisISO();
  const m = mapaWyzwalaczy(lista(), dodajDni(dzis, -(zakresMapy - 1)), dzis, WYZWALACZE);
  const max = Math.max(1, ...m.razem.map(([, n]) => n));
  const maxOdl = Math.max(1, ...Object.values(m.odleglosci));
  const pasek = (n, z) => `<span class="pasek"><span style="width:${Math.round((n / z) * 100)}%"></span></span>`;
  ekran.innerHTML = `
    <div class="naglowek"><h1>Mapa wyzwalaczy</h1></div>
    ${przyciski('zakres', [['7', '7 dni'], ['30', '30 dni'], ['90', '90 dni']], String(zakresMapy))}
    <section class="karta"><h2>Na co szczekają <small>oba psy</small></h2>
      <table class="tabela" id="t-wyzwalacze">${m.razem.map(([w, n]) => `<tr><th>${OPIS_WYZW[w]}</th><td>${pasek(n, max)}</td><td>${n}</td></tr>`).join('')}</table>
    </section>
    <section class="karta"><h2>Z jakiej odległości</h2>
      <table class="tabela">${ODLEGLOSCI.map((o) => `<tr><th>${o.opis}</th><td>${pasek(m.odleglosci[o.id], maxOdl)}</td><td>${m.odleglosci[o.id]}</td></tr>`).join('')}</table>
      <p class="wskazowka">Najczęstsza odległość reakcji to próg: ćwiczenia z dystansu zaczynaj dalej niż on.</p>
    </section>
    <section class="karta"><h2>Gdzie</h2>
      ${m.miejsca.length ? `<table class="tabela miejsca" id="t-miejsca"><tr><th>miejsce</th><td>spacery</td><td>śr. skala</td><td>najczęściej</td></tr>${m.miejsca.map((x) => `<tr><th>${esc(x.miejsce)}</th><td>${x.spacery}</td><td>${liczba(x.srednia)}</td><td>${x.na.slice(0, 2).map(([n, k]) => `${OPIS_WYZW[n]} ${k}`).join(', ') || '-'}</td></tr>`).join('')}</table>` : '<p class="wskazowka">Brak spacerów w tym okresie.</p>'}
      <p class="wskazowka">Miejsce to krótka etykieta wpisana po spacerze. Najwyżej są miejsca z najwyższą średnią skalą.</p>
    </section>`;
  $('[data-pole="zakres"]').onclick = (e) => {
    const b = e.target.closest('button');
    if (b) { zakresMapy = Number(b.dataset.v); odswiez(); }
  };
};

// ---------- rachunek smaczków ----------

widoki.smaczki = () => {
  const dzis = dzisISO();
  const wpisy = lista();
  ekran.innerHTML = `
    <div class="naglowek"><h1>Smaczki</h1></div>
    <p class="wskazowka">Smaczki do 10% dziennego zapotrzebowania, bo jamniki łatwo tyją, a nadwaga obciąża kręgosłup. Najcenniejsze zostaw na spacer z wyzwalaczami.</p>
    ${PSY.map((p) => {
      const u = ustawieniaPsa(p.id);
      const b = bilansDnia(wpisy, p.id, dzis, u);
      const zost = zostaloSztuk(b, u);
      const dni = [...Array(7)].map((_, i) => bilansDnia(wpisy, p.id, dodajDni(dzis, -i), u));
      const brakDanych = !(u.waga > 0 || u.kcalDzien > 0) || !(u.smaczekKcal > 0);
      return `<section class="karta" data-pies="${p.id}">
        <h2>${p.imie} <small>${u.waga ? `${liczba(u.waga)} kg, ` : ''}zapotrzebowanie ${zapotrzebowanie(u) ?? '?'} kcal</small></h2>
        ${brakDanych ? '<p class="blad">Uzupełnij w Ustawieniach wagę psa i kcal jednego smaczka, żeby liczyć limit.</p>' : ''}
        <div class="kafle">
          <div><b>${b.sztuki}</b><span>smaczków dziś</span></div>
          <div class="${b.ponad ? 'ponad' : ''}"><b>${b.kcal == null ? '-' : liczba(b.kcal)}</b><span>kcal z ${b.limit ?? '?'} limitu</span></div>
          <div><b>${zost == null ? '-' : zost}</b><span>zostało sztuk</span></div>
        </div>
        ${b.procent != null ? `<span class="pasek duzy${b.ponad ? ' ponad' : ''}"><span style="width:${Math.min(100, b.procent)}%"></span></span>` : ''}
        <table class="tabela">${dni.map((x) => `<tr><th>${krotkaData(x.data)}</th><td>${x.sztuki} szt.</td><td class="${x.ponad ? 'ponad' : ''}">${x.kcal == null ? '-' : liczba(x.kcal) + ' kcal'}${x.procent != null ? ` (${x.procent}%)` : ''}</td></tr>`).join('')}</table>
      </section>`;
    }).join('')}
    <p class="wskazowka">Zapotrzebowanie to szacunek z wagi (70 x waga^0,75 x 1,6). Jeśli weterynarz albo karma podaje inną liczbę, wpisz ją w Ustawieniach. Kcal smaczków odejmij od posiłków.</p>`;
};

// ---------- baza ćwiczeń ----------

let otwartyCw = null;

widoki.baza = () => {
  const wpisy = lista();
  const dzis = dzisISO();
  if (otwartyCw) {
    const c = CWICZENIA.find((x) => x.id === otwartyCw);
    if (c) return szczegoly(c, wpisy, dzis);
  }
  ekran.innerHTML = `
    <div class="naglowek"><h1>Ćwiczenia</h1></div>
    <p class="wskazowka">${CWICZENIA.length} ćwiczeń, każde w 4 poziomach. Tylko pozytywne wzmocnienie. Pełny opis ze źródłami: CWICZENIA.md w repo.</p>
    <ul class="lista" id="baza">${CWICZENIA.map((c) => `<li class="cw" data-id="${c.id}"><div><b>${esc(c.nazwa)}</b><br><small>${OPIS_KIEDY[c.kiedy]}${c.wyzwalacze.length ? ', ' + c.wyzwalacze.map((w) => OPIS_WYZW[w]).join(', ') : ''}</small><br>
      <small>${PSY.map((p) => `${p.imie}: poziom ${poziomCwiczenia(wpisy, p.id, c.id, dzis).poziom}`).join(', ')}</small></div><button class="link otworz-cw" data-id="${c.id}">Otwórz</button></li>`).join('')}</ul>`;
};

function szczegoly(c, wpisy, dzis) {
  const poziomy = Object.fromEntries(PSY.map((p) => [p.id, poziomCwiczenia(wpisy, p.id, c.id, dzis).poziom]));
  ekran.innerHTML = `
    <div class="naglowek"><button id="wroc" class="link">‹ Wszystkie</button></div>
    <h1 class="tytul-cw">${esc(c.nazwa)}</h1>
    <p class="podtytul">${esc(c.cel)}</p>
    <p class="wskazowka">${OPIS_KIEDY[c.kiedy]}. ${PSY.map((p) => `${p.imie}: poziom ${poziomy[p.id]}`).join(', ')}.</p>
    <div class="przyciski">${PSY.map((p) => `<button class="zrobione" data-id="${c.id}" data-pies="${p.id}" data-poziom="${poziomy[p.id]}">Zapisz sesję: ${p.imie}</button>`).join('')}</div>
    ${c.poziomy.map((p) => `<section class="karta poziom">
      <h2>Poziom ${p.poziom}: ${esc(p.opis)}</h2>
      <ol>${p.kroki.map((k) => `<li>${esc(k)}</li>`).join('')}</ol>
      <p><b>Przejście dalej:</b> ${esc(p.kryterium)}</p>
    </section>`).join('')}
    <section class="karta"><h2>Dwa psy naraz</h2><p>${esc(c.dwaPsy)}</p></section>
    <section class="karta"><h2>Częste błędy</h2><ul>${c.bledy.map((b) => `<li>${esc(b)}</li>`).join('')}</ul></section>
    <section class="karta"><h2>Źródła</h2><ul class="zrodla">${c.zrodla.map((z) => `<li><a href="${esc(z.url)}" target="_blank" rel="noopener noreferrer">${esc(z.tytul)}</a><br><small>${esc(z.autor)}</small></li>`).join('')}</ul></section>`;
  $('#wroc').onclick = () => { otwartyCw = null; odswiez(); window.scrollTo(0, 0); };
}

// ---------- ustawienia ----------

function czyStandalone() {
  return navigator.standalone === true || window.matchMedia?.('(display-mode: standalone)').matches;
}

widoki.ustawienia = () => {
  const { serwer, token } = ustawieniaSync();
  const kto = D.ustawienia.kto;
  $$('#menu button').forEach((b) => b.classList.remove('aktywny'));
  ekran.innerHTML = `
    <div class="naglowek"><h1>Ustawienia</h1></div>
    ${czyStandalone() ? '' : '<p class="karta wskazowka" id="instaluj">Na iPhonie: Safari, przycisk Udostępnij, "Do ekranu początkowego". Wtedy aplikacja działa offline i pełnym ekranem.</p>'}
    <section class="karta"><h2>Kto wpisuje na tym telefonie</h2>
      <form id="f-kto"><label>Twoje imię lub inicjał <input id="kto" maxlength="20" autocomplete="off" value="${esc(kto || '')}"></label>
      <p class="wskazowka">Wpisujesz raz. Każdy wpis dostaje to imię, a dane są wspólne dla wszystkich telefonów.</p>
      <p id="blad-kto" class="blad" role="alert"></p>
      <button class="glowny" id="zapisz-kto">Zapisz imię</button></form>
    </section>
    <form id="f-psy" class="karta"><h2>Psy</h2>
      ${PSY.map((p) => {
        const u = ustawieniaPsa(p.id);
        return `<fieldset data-pies="${p.id}"><legend>${p.imie}</legend><div class="pola">
          <label>Waga (kg) <input name="waga" inputmode="decimal" value="${u.waga ?? ''}"></label>
          <label>Kcal jednego smaczka <input name="smaczekKcal" inputmode="decimal" value="${u.smaczekKcal ?? ''}"></label>
          <label>Zapotrzebowanie kcal/dzień, jeśli znasz <input name="kcalDzien" inputmode="numeric" value="${u.kcalDzien ?? ''}" placeholder="z wagi: ${zapotrzebowanie({ waga: u.waga }) ?? '?'}"></label>
        </div></fieldset>`;
      }).join('')}
      <p id="blad-psy" class="blad" role="alert"></p>
      <button class="glowny" id="zapisz-psy">Zapisz psy</button>
    </form>
    <form id="f-sync" class="karta"><h2>Synchronizacja</h2>
      <p class="wskazowka">Adres workera i token od właściciela konta Cloudflare. Token zostaje tylko w tym telefonie.</p>
      <label>Adres serwera <input id="s-serwer" type="url" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://psy-sync.konto.workers.dev" value="${esc(serwer)}"></label>
      <label>Token <input id="s-token" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(token)}"></label>
      <p id="s-stan" class="wskazowka">${esc(opisStanuSync())}</p>
      <button class="glowny" id="s-zapisz">Zapisz i synchronizuj</button>
    </form>`;
  $('#f-kto').onsubmit = (e) => {
    e.preventDefault();
    const v = $('#kto').value.trim();
    if (!v || v.length > 20) { $('#blad-kto').textContent = 'Wpisz imię lub inicjał, do 20 znaków.'; return; }
    $('#blad-kto').textContent = '';
    D.ustawienia.kto = v;
    zapisz();
    pokazKomunikat(`Wpisuje: ${v}.`);
  };
  $('#f-psy').onsubmit = (e) => {
    e.preventDefault();
    const num = (v) => (v.trim() === '' ? null : Number(v.replace(',', '.')));
    const granice = { waga: [1, 40], smaczekKcal: [0, 100], kcalDzien: [50, 3000] };
    for (const fs of $$('fieldset', e.target)) {
      const pies = fs.dataset.pies;
      const nowe = { id: 'pies-' + pies, typ: 'pies', data: DATA_USTAWIEN, pies };
      for (const [pole, [min, max]] of Object.entries(granice)) {
        const v = num($(`[name=${pole}]`, fs).value);
        if (v == null) continue;
        if (!Number.isFinite(v) || v < min || v > max) return ($('#blad-psy').textContent = `${imie(pies)}: ${pole === 'waga' ? 'waga' : 'kcal'} poza zakresem ${min}-${max}.`);
        nowe[pole] = v;
      }
      const stare = ustawieniaPsa(pies);
      if (['waga', 'smaczekKcal', 'kcalDzien'].some((k) => (stare[k] ?? null) !== (nowe[k] ?? null))) zapiszWpis(nowe);
    }
    $('#blad-psy').textContent = '';
    pokazKomunikat('Zapisano ustawienia psów.');
  };
  $('#f-sync').onsubmit = async (e) => {
    e.preventDefault();
    const nowySerwer = $('#s-serwer').value.trim().replace(/\/+$/, '');
    const nowyToken = $('#s-token').value.trim();
    const zmiana = nowySerwer !== serwer;
    localStorage.setItem(KLUCZ_SERWER, nowySerwer);
    localStorage.setItem(KLUCZ_TOKEN, nowyToken);
    if (zmiana) S.znacznik = 0; // inny serwer: pobierz wszystko od początku
    wszystkoDoKolejki();
    await synchronizuj();
  };
};

// ---------- start ----------

if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
pokaz(D.ustawienia.kto ? 'dziennik' : 'ustawienia');
synchronizuj();

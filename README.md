# Psy

Aplikacja webowa (PWA) na iPhone'a do treningu dwóch jamników, Baileya i Zoli, które szczekają na
spacerach. Tylko pozytywne wzmocnienie. Domownicy wpisują spacery na swoich telefonach,
dane są wspólne. Działa offline, synchronizuje się przez mały Cloudflare Worker z KV (plan Free).
Hosting aplikacji: GitHub Pages.

Repo jest publiczne: żadnych tokenów, danych osobowych ani `account_id` w plikach. Dziennik żyje
w telefonach i w KV, nie w repo.

## Co jest w aplikacji

- **Spacer**: wpis po spacerze w kilka stuknięć. Dla każdego psa skala 1-5 (1 spokojnie, 5 bez
  przerwy), na co szczekał, z jakiej odległości, czy smaczek zadziałał, liczba smaczków. Do tego
  flaga "trenowaliśmy dziś" i opcjonalne miejsce (krótka etykieta, ostatnie do wyboru).
- **Postępy**: dzień i tydzień dla obu psów, trend średniej skali (7 dni wobec 7 wcześniej),
  wykres 14 dni, etap psa (1-4) i jedno zadanie na jutro dla każdego psa z bazy ćwiczeń.
- **Plan**: plan tygodnia (ćwiczenie na dzień dla każdego psa według etapu), zasada "najpierw
  osobno, potem razem", ćwiczenia domowe na dni bez spaceru, zapis sesji ("Zrobione").
- **Mapa**: na co szczekają, z jakiej odległości i gdzie (7, 30, 90 dni).
- **Smaczki**: kcal ze smaczków na psa i dzień wobec limitu 10% zapotrzebowania.
- **Ćwiczenia**: baza 14 ćwiczeń po 4 poziomy, kroki, kryteria, błędy, źródła (`cwiczenia.js`,
  wersja do czytania `CWICZENIA.md`).
- **Ustawienia**: imię lub inicjał osoby wpisującej na tym telefonie (raz), waga psów i kcal smaczka (wspólne dla wszystkich),
  adres serwera i token.

### Pliki

| plik | co |
|---|---|
| `index.html`, `style.css`, `app.js` | interfejs |
| `cwiczenia.js` | baza ćwiczeń (`WYZWALACZE`, `CWICZENIA`) |
| `postepy.js` | czyste funkcje: podsumowanie, trend, etap, poziom ćwiczenia, mapa wyzwalaczy |
| `plan.js` | czyste funkcje: zadanie na jutro, plan tygodnia, ćwiczenia domowe |
| `smaczki.js` | czyste funkcje: zapotrzebowanie, limit, bilans smaczków |
| `sync.js` | synchronizacja z workerem (kolejka, upsert po id, nagrobki) |
| `sw.js`, `manifest.webmanifest`, `ikona-*.png` | PWA i offline |
| `worker/` | Cloudflare Worker z KV |
| `narzedzia/donna.sh` | odczyt dziennika dla Donny |
| `narzedzia/serwer-lokalny.mjs` | worker lokalnie, bez Cloudflare |
| `narzedzia/ikona.html`, `narzedzia/ikony.mjs` | źródło i generator ikon |

### Jak aplikacja dobiera ćwiczenia

- **Etap psa** ze średniej skali z 7 dni: 3,5 i więcej to etap 1, od 2,5 etap 2, od 1,7 etap 3,
  niżej etap 4. Bez danych etap 1 (bezpieczniej za daleko niż za blisko).
- **Poziom ćwiczenia** to ostatnio zapisany poziom; 3 sesje "udane" z rzędu dają następny,
  2 "trudne" z rzędu cofają o jeden.
- **Zadanie na jutro**: ćwiczenie spacerowe z tabeli etapu (`SPACER_WG_ETAPU` w `plan.js`),
  pasujące do najczęstszego wyzwalacza z 14 dni, najdawniej ćwiczone pierwsze.
- **Plan tygodnia**: spacer, dom, spacer, dom, spacer, sobota, dom. Sobota to spacer razem
  tylko wtedy, gdy oba psy są na etapie 3 lub wyżej; inaczej każdy dzień jest "osobno".
- **Smaczki**: zapotrzebowanie = 70 x waga^0,75 x 1,6 (szacunek dla dorosłego psa po kastracji),
  chyba że w Ustawieniach wpiszesz liczbę od weterynarza; limit to 10%.

## API workera

Każde zapytanie: nagłówek `Authorization: Bearer <token>`. Zły albo brak tokenu: `401`.
Przeglądarka z innej strony niż `https://oliver-dolski.github.io` dostaje `403`; curl bez
nagłówka `Origin` działa normalnie.

- `GET /wpisy?od=<ms>` zwraca `{wpisy:[...], teraz:<ms>}`: wpisy zapisane na serwerze po `od`.
  Następne pobranie robisz z `od = teraz`. `teraz` jest cofnięte o 60 s na spójność KV, więc
  część wpisów może przyjść drugi raz: klient robi upsert po `id`.
- `POST /wpisy` z `{wpisy:[...]}` (do 500 wpisów, do 256 KB) zwraca `{ok:true, zapisane:n}`.
  Wygrywa wpis z większym `zmieniono` (last-write-wins). Jeden błędny wpis odrzuca całą paczkę
  (`400`, `{blad:"wpis 3: zla skala"}`); aplikacja odkłada wtedy ten wpis i wysyła resztę.

Wpis: `{id, typ, data:"RRRR-MM-DD", zmieniono:<ms>, usuniety?:true, ...pola typu}`.
Serwer dopisuje `odebrano` (czas serwera, po nim filtruje `od`) i wycina nieznane pola.
Usunięcie to wpis z `usuniety:true` (nagrobek), żeby drugi telefon też się o nim dowiedział.

| typ | pola |
|---|---|
| `spacer` | `kto:tekst 1-20 znaków po trim (imię lub inicjał z Ustawień), godz?:"HH:MM", miejsce?:tekst do 40, trening:bool, psy:{bailey?, zola?}` gdzie pies to `{skala:1-5, na:[ludzie\|psy\|rowery\|auta\|inne], odl?:"do5"\|"5-15"\|"15-30"\|"30+", smaczek?:"tak"\|"czesciowo"\|"nie", smaczki?:0-300}` |
| `cwiczenie` | `kto, cwiczenie:<id z cwiczenia.js>, pies:"bailey"\|"zola"\|"oba", poziom:1-4, ocena?:"udane"\|"srednio"\|"trudne", minuty?, smaczki?` (na psa), `notatka?:tekst do 300` |
| `pies` | `pies, waga?:kg, kcalDzien?, smaczekKcal?`; id `pies-bailey` albo `pies-zola`, data `2000-01-01` |

KV na planie Free ma 1000 zapisów dziennie, więc zamiast klucza na wpis jest klucz na miesiąc
(`m:RRRR-MM`) i `indeks` (miesiąc na czas ostatniego zapisu). Jeden POST to 2-3 zapisy.
Aplikacja wysyła zmiany zbiorczo 1,5 s po ostatniej, przy starcie, na `online` i przy powrocie.

Znane ryzyko: KV nie ma transakcji, a POST to odczyt, zmiana i zapis całego miesiąca. Dwa POST-y
z dwóch telefonów w odstępie do ~60 s mogą się nadpisać i wpis z jednego zniknie z serwera,
choć telefon uzna go za wysłany (u siebie go ma). Przy kilku spacerach dziennie to rzadkie.
Ten sam wyścig dotyczy klucza `indeks`: dwa równoległe POST-y do różnych miesięcy mogły zgubić
z indeksu cały miesiąc. Dlatego GET `/wpisy` traktuje indeks tylko jako listę miesięcy i zawsze
czyta też bieżący, poprzedni i `2000-01` (ustawienia psów), bez pomijania miesięcy po czasie.
Pełna poprawka to Durable Object albo D1, co zmienia wdrożenie.

## Wdrożenie (jednorazowo, robi właściciel konta Cloudflare albo Donna po jego zgodzie)

### 1. Token

macOS (zsh):

```
mkdir -p ~/.config/psy && chmod 700 ~/.config/psy
openssl rand -hex 32 > ~/.config/psy/token
chmod 600 ~/.config/psy/token
```

Windows (PowerShell), gdy wdrażasz z Windowsa:

```
New-Item -ItemType Directory -Force "$HOME\.config\psy" | Out-Null
-join ((1..32) | ForEach-Object { '{0:x2}' -f (Get-Random -Maximum 256) }) | Set-Content -NoNewline "$HOME\.config\psy\token"
```

### 2. Worker

Potrzebny Node i konto Cloudflare. Komendy takie same na macOS i Windows (w katalogu `worker`).

1. `cd worker` i `npx wrangler login`
2. `npx wrangler kv namespace create PSY_DANE` (nazwa inna niż w aplikacji treningowej, żeby nie trafić w jej dane), zwrócone `id` wpisz do `worker/wrangler.toml`
   w miejsce `UZUPELNIJ_ID_KV`.
3. Sekret: macOS `npx wrangler secret put TOKEN < ~/.config/psy/token`;
   Windows `Get-Content "$HOME\.config\psy\token" | npx wrangler secret put TOKEN`.
4. `npx wrangler deploy`. Adres `https://psy-sync.<konto>.workers.dev` zapisz:
   macOS `print 'https://psy-sync.<konto>.workers.dev' > ~/.config/psy/url`.
5. Test z zewnątrz: `curl -s -o /dev/null -w '%{http_code}\n' <adres>/wpisy` daje `401`,
   z `-H 'Origin: https://example.com'` daje `403`, a `narzedzia/donna.sh dzien` pokazuje pusty dzień.

### 3. GitHub Pages

1. Repo `psy` na GitHubie (publiczne), push gałęzi `main`.
2. Settings, Pages, Source: "Deploy from a branch", `main`, folder `/ (root)`.
3. Po minucie aplikacja jest pod `https://oliver-dolski.github.io/psy/`. Otwórz ją raz
   w przeglądarce i sprawdź, że wszystkie ekrany się ładują.

Każda zmiana plików aplikacji: podbij `WERSJA` w `sw.js`, żeby telefony pobrały nowe pliki.

## Instalacja na iPhonie

1. Otwórz w **Safari** `https://oliver-dolski.github.io/psy/`.
2. Stuknij **Udostępnij** (kwadrat ze strzałką), potem **Do ekranu początkowego**, **Dodaj**.
3. Uruchom "Psy" z ekranu początkowego.
4. W Ustawieniach wpisz swoje imię (albo inicjał, do 20 znaków) i stuknij "Zapisz imię".
5. W Synchronizacji wpisz adres serwera (`https://psy-sync.<konto>.workers.dev`) i token
   (właściciel konta Cloudflare przekazuje go osobiście albo w menedżerze haseł, nie w zwykłym czacie).
   Stuknij "Zapisz i synchronizuj"; powinno pojawić się "Połączono".
6. Raz wpisz wagę psów i kcal jednego smaczka (z opakowania). Wystarczy na jednym telefonie.

## Donna

Donna czyta dziennik do raportu wieczornego przez `narzedzia/donna.sh` (macOS, zsh, curl, python3).
Token i adres z `~/.config/psy/` (krok 1 i 2 wdrożenia); można je podać też przez `PSY_KONFIG`
(katalog) i `PSY_URL`. Skrypt odmawia pracy, gdy token ma inne uprawnienia niż `600`.
Token idzie do curla przez stdin, więc nie widać go w `ps`.

```
narzedzia/donna.sh dzien [2026-12-10]     # dzień: spacery, skala, wyzwalacze, smaczki, ćwiczenia
narzedzia/donna.sh tydzien [2026-12-10]   # 7 dni do daty, z trendem wobec tygodnia wcześniej
narzedzia/donna.sh surowe                 # wszystkie wpisy jako JSON
```

## Testy

Instalacja raz (Playwright tylko jako `playwright-core`, WebKit w `node_modules`, bez zmian w systemie):

```
npm install
PLAYWRIGHT_BROWSERS_PATH=0 npx playwright-core install webkit
```

- `npm test`: logika (`postepy`, `plan`, `smaczki`, `sync`), worker z atrapą KV (auth, CORS,
  walidacja, limity, klucz na miesiąc) i `donna.sh` na lokalnym workerze.
- `npm run test:e2e`: emulacja iPhone 13 w WebKit, tryb standalone (`navigator.standalone`
  i `display-mode: standalone`), lokalny serwer statyczny i lokalny worker. Dwa telefony (osoby A i B): wpis
  A trafia do B, ćwiczenie B do A, usunięcie też; wszystkie ekrany; offline.
  Zrzuty ekranu lądują w `tests/e2e/*.png` (poza repo).

Windows: w `package.json` skrypt `test:e2e` ustawia zmienną po unixowemu. W PowerShell:
`$env:PLAYWRIGHT_BROWSERS_PATH=0; node --test tests/e2e/`. Test `donna.sh` jest na Windows pomijany.

Worker i aplikacja lokalnie bez Cloudflare: `TOKEN=cos node narzedzia/serwer-lokalny.mjs 8787 http://localhost:8000`
i dowolny serwer statyczny na porcie 8000 (np. `python3 -m http.server 8000`).

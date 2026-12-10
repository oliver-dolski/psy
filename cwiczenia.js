// Baza ćwiczeń dla Baileya i Zoli: reaktywność na spacerze, tylko pozytywne wzmocnienie.
// Scalona z researchu 2026-12-10; każde ćwiczenie ma 4 poziomy, przejście dalej dopiero po kryterium.
// kiedy: 'spacer' | 'dom' | 'oba'. wyzwalacze: z listy WYZWALACZE, pusta lista = ćwiczenie ogólne.
// dwaPsy: jak prowadzić ćwiczenie, gdy jeden jamnik nakręca drugiego.
// Kroki oznaczone w CWICZENIA.md jako synteza nie są cytatem ze źródła.

const WYZWALACZE = ['ludzie', 'psy', 'rowery', 'auta', 'inne'];

const CWICZENIA = [
  {
    id: 'ds-cc-ponizej-progu',
    nazwa: 'Odwrażliwianie i przeciwwarunkowanie z dystansu (DS/CC)',
    cel: 'Zmienić emocję psa wobec wyzwalacza z niepokoju na oczekiwanie smaczka, pracując zawsze poniżej progu reakcji.',
    kiedy: 'spacer',
    wyzwalacze: ['ludzie', 'psy', 'rowery', 'auta'],
    poziomy: [
      {
        poziom: 1,
        opis: 'Znalezienie dystansu progowego i "otwarty bar"',
        kroki: [
          'Na spacerze z jednym psem sprawdź, z jakiej odległości zauważa wyzwalacz, ale jeszcze nie sztywnieje, nie piszczy i nie szczeka. To dystans X; zapisz go osobno dla ludzi, psów, rowerów i aut.',
          'Pracuj dalej niż X. Gdy pies zobaczy wyzwalacz, od razu podawaj bardzo cenne jedzenie (kurczak, ser) kawałek po kawałku.',
          'Gdy wyzwalacz znika z pola widzenia, jedzenie się kończy.',
          'Sesja 3-5 minut, potem luźny spacer albo węszenie.',
        ],
        kryterium: 'Na widok wyzwalacza z dystansu X pies sam odwraca się do Ciebie z rozluźnionym pyskiem w większości powtórzeń przez 2-3 kolejne sesje.',
      },
      {
        poziom: 2,
        opis: 'Zmniejszanie dystansu małymi krokami',
        kroki: [
          'Zacznij sesję od dystansu X, 2-3 powtórzenia na rozgrzewkę.',
          'Zmniejsz odległość o kilka metrów i dalej karm przez cały czas widoczności wyzwalacza.',
          'Jeśli pies przestaje brać jedzenie albo sztywnieje, od razu cofnij się do poprzedniej odległości.',
        ],
        kryterium: 'Radosne spojrzenie na Ciebie na nowej odległości w 2 kolejnych sesjach bez szczeknięcia.',
      },
      {
        poziom: 3,
        opis: 'Trudniejszy wyzwalacz, ten sam dystans',
        kroki: [
          'Wróć do bezpiecznego dystansu i podnoś jeden parametr naraz: dłuższa ekspozycja, ruch (biegacz, rower), więcej wyzwalaczy, wyzwalacz idący wprost na Was.',
          'Po zmianie parametru zawsze najpierw wydłuż dystans, potem znów go skracaj.',
        ],
        kryterium: 'Pies bierze jedzenie i odwraca się do Ciebie przy szybszym lub dłużej widocznym wyzwalaczu w 3 sesjach.',
      },
      {
        poziom: 4,
        opis: 'Codzienne spacery w realnych warunkach',
        kroki: [
          'Na zwykłych trasach karm przy każdym pojawieniu się wyzwalacza i pilnuj dystansu (druga strona ulicy, łuk).',
          'W nowym miejscu zaczynaj znów od większego dystansu.',
        ],
        kryterium: 'Tydzień spacerów bez reakcji powyżej progu na danym typie wyzwalacza; dopiero wtedy próba z drugim jamnikiem obok.',
      },
    ],
    bledy: [
      'Zbyt szybkie skracanie dystansu, bo pies "wygląda dobrze".',
      'Praca dalej, choć pies nie bierze jedzenia: to znak przekroczenia progu.',
      'Za mało cenne nagrody na spacerze.',
      'Karcenie szczekania, które zwiększa stres i lęk.',
      'Jedzenie przed pojawieniem się wyzwalacza zamiast po nim: to wyzwalacz ma zapowiadać jedzenie.',
      'Za długa sesja: pies przekracza próg po czasie, nawet na bezpiecznym dystansie.',
    ],
    dwaPsy: 'Najpierw każdy jamnik osobno, drugi zostaje w domu albo idzie z drugą osobą inną trasą. Razem dopiero po poziomie 4 u obu, z dwiema osobami i dużym odstępem.',
    zrodla: [
      { tytul: 'Overcoming Fears with Desensitization and Counterconditioning', url: 'https://vcahospitals.com/rock-creek/know-your-pet/overcoming-fears-with-desensitization-and-counterconditioning', autor: 'VCA Hospitals' },
      { tytul: 'Counter-Conditioning and Desensitization for Reducing Dog Reactivity', url: 'https://www.whole-dog-journal.com/behavior/counter-conditioning-and-desensitization-for-reducing-dog-reactvity/', autor: 'Pat Miller, CBCC-KA, CPDT-KA' },
      { tytul: 'Dog-Dog Reactivity - Treatment Summary', url: 'https://www.patriciamcconnell.com/theotherendoftheleash/?p=2024', autor: 'Patricia McConnell' },
      { tytul: 'Managing Reactive Behavior', url: 'https://www.vet.cornell.edu/departments-centers-and-institutes/riney-canine-health-center/health-info/managing-reactive-behavior', autor: 'Cornell Riney Canine Health Center' },
    ],
  },
  {
    id: 'engage-disengage',
    nazwa: 'Engage-Disengage (zauważ i odwróć się)',
    cel: 'Pies spokojnie zauważa wyzwalacz i sam odwraca od niego uwagę, zamiast szczekać.',
    kiedy: 'spacer',
    wyzwalacze: ['ludzie', 'psy', 'rowery', 'auta'],
    poziomy: [
      {
        poziom: 1,
        opis: 'Engage: nagroda za spojrzenie na wyzwalacz',
        kroki: [
          'Stań na dystansie, na którym pies widzi wyzwalacz, ale nie reaguje.',
          'W chwili, gdy pies spojrzy na wyzwalacz, zaznacz ("tak" albo kliker) i od razu podaj smaczek tak, żeby odwrócił się po niego do Ciebie.',
          'Powtarzaj przy każdym spojrzeniu. Sesja 1-5 minut, potem przerwa.',
        ],
        kryterium: 'Po kilku dniach pies po markerze od razu odwraca się po nagrodę i sam szybko odrywa wzrok.',
      },
      {
        poziom: 2,
        opis: 'Disengage: nagroda za samodzielne odwrócenie wzroku',
        kroki: [
          'Gdy pies spojrzy na wyzwalacz, policz w myślach do trzech.',
          'Jeśli przed "trzy" sam spojrzy na Ciebie, zaznacz i nagródź.',
          'Jeśli nie, wróć do poziomu 1 i nagradzaj samo spojrzenie.',
        ],
        kryterium: '3-5 udanych odwróceń z rzędu na danym dystansie.',
      },
      {
        poziom: 3,
        opis: 'Skracanie dystansu',
        kroki: [
          'Po 3-5 udanych powtórzeniach poziomu 2 podejdź 1-2 metry bliżej (u jamnika lepiej mniej niż więcej).',
          'Na nowej odległości zacznij znów od engage, potem disengage.',
        ],
        kryterium: 'Pies odwraca się sam przed "trzy" na nowej odległości w 2 sesjach.',
      },
      {
        poziom: 4,
        opis: 'Różne wyzwalacze i miejsca',
        kroki: [
          'Powtórz schemat osobno dla ludzi, psów, rowerów i aut, za każdym razem od dużego dystansu.',
          'Ćwicz na nowych trasach.',
        ],
        kryterium: 'Pies zauważa wyzwalacz i odwraca się do Ciebie bez szczekania na typowym spacerze.',
      },
    ],
    bledy: [
      'Praca powyżej progu (warczenie, szarpanie, szczekanie, chowanie się): trzeba się oddalić.',
      'Ignorowanie tego, że pies nie bierze smaczków: jesteś za blisko.',
      'Za szybkie przejście do disengage.',
      'Za długa ekspozycja na wyzwalacz.',
    ],
    dwaPsy: 'Każdy jamnik osobno. Gdy jeden szczeka, drugi przestaje się uczyć, więc wspólna gra dopiero z dwiema osobami i odstępem kilku metrów.',
    zrodla: [
      { tytul: 'Engage-Disengage Dog Training Game', url: 'https://www.preventivevet.com/dogs/engage-disengage-dog-training-game', autor: 'Cathy Madson, CBCC-KA, CPDT-KA (Preventive Vet)' },
    ],
  },
  {
    id: 'patrz-na-to-lat',
    nazwa: 'Patrz na to (Look At That, LAT)',
    cel: 'Szczekanie na wyzwalacz zamienia się w spokojne "zgłoszenie": krótkie spojrzenie na bodziec i powrót wzroku do opiekuna. Gra Leslie McDevitt z Control Unleashed.',
    kiedy: 'oba',
    wyzwalacze: ['ludzie', 'psy', 'rowery', 'auta'],
    poziomy: [
      {
        poziom: 1,
        opis: 'Marker i neutralny przedmiot w domu',
        kroki: [
          'Naładuj marker: "tak" (albo kliker) i od razu smaczek, 10-15 razy w sesji, 2-3 sesje.',
          'Połóż na podłodze neutralny przedmiot (kubek, pachołek) kilka metrów od psa.',
          'Gdy pies spojrzy na przedmiot, zaznacz; nagródź, gdy odwróci się po smaczek do Ciebie.',
          'Gdy idzie płynnie, dodaj hasło ("Patrz na to" albo "Kto to?") tuż przed spojrzeniem. Sesje 1-3 minuty, każdy jamnik osobno.',
        ],
        kryterium: 'Na hasło pies patrzy na przedmiot i od razu wraca wzrokiem do Ciebie w 8 na 10 powtórzeń, bez emocji.',
      },
      {
        poziom: 2,
        opis: 'Pomocnik daleko, nagroda za samo spojrzenie',
        kroki: [
          'Pies przy Tobie albo na macie, pomocnik stoi daleko i nie zaczepia psa.',
          'Pomocnik podchodzi do pachołka: nagradzasz w trakcie; gdy odchodzi, nagrody ustają.',
          'Potem zaznaczaj spojrzenie na pomocnika i nagradzaj powrót wzroku do Ciebie.',
        ],
        kryterium: 'Pies rozluźniony patrzy na pomocnika i wraca do Ciebie sam, bez napinania ciała, przez całą sesję.',
      },
      {
        poziom: 3,
        opis: 'Spacer, prawdziwe bodźce daleko, pies sam odwraca wzrok',
        kroki: [
          'Wybierz miejsce, z którego pies widzi bodziec, ale nie reaguje (parking z daleka, park poza szczytem).',
          'Zaczynaj od łagodniejszych bodźców (stojące auto), potem rowery, ludzie, na końcu psy.',
          'Nie dawaj markera od razu: odczekaj, aż pies spojrzy na bodziec i sam wróci do Ciebie, wtedy marker i smaczek. Gdy nie wraca w kilka sekund, wróć do poziomu 2.',
          'Kończ grę wyraźnie ("koniec") i odejdź za zasłonę, zanim pies się zmęczy.',
        ],
        kryterium: 'Pies sam odwraca wzrok od bodźca w 8 na 10 prób, bez szczekania, przez kilka sesji z rzędu.',
      },
      {
        poziom: 4,
        opis: 'Mniejszy dystans, różne bodźce i miejsca',
        kroki: [
          'Skracaj dystans o kilka metrów na sesję, nie więcej.',
          'Zmieniaj bodźce i miejsca; nagradzaj też spontaniczne "zgłoszenia".',
          'Przy pierwszej oznace pobudzenia zwiększ dystans; przy zaskoczeniu "idziemy" i odejście łukiem.',
        ],
        kryterium: 'Pies mija bodziec na chodniku spokojnie i "pokazuje" go zamiast szczekać, w kilku różnych miejscach.',
      },
    ],
    bledy: [
      'Praca za blisko: pies szczeka albo nie je, więc się nie uczy.',
      'Nagradzanie wpatrywania się zamiast krótkiego spojrzenia i powrotu.',
      'Nagroda, gdy pomocnik się oddala, albo zanim pies na niego spojrzy.',
      'Trudne bodźce przed neutralnymi, za szybkie skracanie dystansu.',
      'Pomocnik zaczepia psa w fazie nauki.',
      'Brak wyraźnego końca gry.',
    ],
    dwaPsy: 'Najpierw każdy osobno, drugi w innym pokoju albo w domu. Razem dopiero, gdy oba radzą sobie na danym dystansie; druga osoba prowadzi drugiego psa i każdy jest nagradzany przez swoją osobę.',
    zrodla: [
      { tytul: 'A Game Changer for Reactive Dogs: Look At That (LAT)', url: 'https://cattledogpublishing.com/blog/a-game-changer-for-reactive-dogs-look-at-that-lat/', autor: 'Hannah Brehaut, CDBC, CPDT-KA (gra Leslie McDevitt)' },
      { tytul: 'What Truly Is The Look At That Game?', url: 'https://www.fenzidogsportsacademy.com/blog/what-truly-is-the-look-at-that-game', autor: 'Kim Palermo, Fenzi Dog Sports Academy' },
      { tytul: 'Look at That (LAT) Training for Reactive Dogs', url: 'https://bestfriends.org/pet-care-resources/look-lat-training-reactive-dogs', autor: 'Best Friends Animal Society' },
      { tytul: 'Dog-Dog Reactivity II - The Basics', url: 'https://www.patriciamcconnell.com/theotherendoftheleash/?p=2048', autor: 'Patricia McConnell' },
    ],
  },
  {
    id: 'gra-w-imie',
    nazwa: 'Gra w imię i orientacja na opiekuna',
    cel: 'Na imię pies szybko odwraca głowę do opiekuna, także przy rozproszeniach; podstawa do przerwania gapienia się na bodziec.',
    kiedy: 'oba',
    wyzwalacze: [],
    poziomy: [
      {
        poziom: 1,
        opis: 'Cichy pokój, blisko',
        kroki: [
          'Z 0,5-2 m powiedz imię wesołym tonem.',
          'Gdy pies spojrzy, zaznacz "tak" i nagródź. Nie proś o nic więcej, nagroda jest za samo spojrzenie.',
          'Około 10 powtórzeń dziennie, każdy jamnik osobno.',
        ],
        kryterium: 'Pies odwraca się na imię niemal od razu w 9 na 10 prób.',
      },
      {
        poziom: 2,
        opis: 'Gra w orientację z rzucanym smaczkiem',
        kroki: [
          'Rzuć kawałek karmy około 1 m od siebie; gdy pies zje i odwróci się do Ciebie, zaznacz i rzuć kolejny.',
          'Gdy odwraca się pewnie, mów imię tuż przed odwróceniem.',
          'Wersja w ruchu: po zjedzeniu powiedz imię i cofaj się, nagródź, gdy pies dobiegnie.',
        ],
        kryterium: 'Pies odwraca się na imię od jedzenia na podłodze w 8 na 10 prób.',
      },
      {
        poziom: 3,
        opis: 'Rozproszenia: ogród, klatka schodowa, spokojna ulica',
        kroki: [
          'Graj w miejscach z małym ruchem, przy większych rozproszeniach lepsze nagrody.',
          'Nagradzaj też spontaniczne spojrzenia na Ciebie.',
        ],
        kryterium: 'Na spacerze bez bodźców pies reaguje na imię za pierwszym razem w większości prób.',
      },
      {
        poziom: 4,
        opis: 'Imię przy bodźcu z daleka',
        kroki: [
          'Na dystansie, na którym pies widzi bodziec, ale nie szczeka, powiedz imię raz.',
          'Odwrócenie nagródź hojnie i odejdź od bodźca.',
          'Gdy pies nie reaguje, nie powtarzaj imienia, tylko zwiększ dystans.',
        ],
        kryterium: 'Pies odwraca się od widocznego bodźca na imię w 8 na 10 prób przy danym dystansie.',
      },
    ],
    bledy: [
      'Powtarzanie imienia wiele razy pod rząd.',
      'Imię przy karceniu albo przed nieprzyjemnymi rzeczami.',
      'Za szybkie dodawanie rozproszeń.',
      'Proszenie o dodatkowe zachowanie przed nagrodą.',
    ],
    dwaPsy: 'Każdy pies ma reagować tylko na swoje imię: Bailey i Zola ćwiczą osobno, potem razem z nagrodą tylko dla tego, kto został zawołany. Nie wołaj obu jednym słowem.',
    zrodla: [
      { tytul: 'How to teach a dog its name', url: 'https://www.battersea.org.uk/pet-advice/dog-advice/how-teach-dog-its-name', autor: 'Battersea Dogs & Cats Home' },
    ],
  },
  {
    id: 'awaryjne-zawracanie',
    nazwa: 'Awaryjne zawracanie (U-turn)',
    cel: 'Na sygnał pies radośnie robi zwrot o 180 stopni i odchodzi z opiekunem, zanim wyzwalacz będzie za blisko. To narzędzie zarządzania, samo nie usuwa reaktywności.',
    kiedy: 'oba',
    wyzwalacze: ['ludzie', 'psy', 'rowery', 'auta'],
    poziomy: [
      {
        poziom: 1,
        opis: 'Ruch w domu, bez rozproszeń',
        kroki: [
          'Pies przy nodze. Zrób 2-3 kroki, poprowadź smaczek przy nosie psa i obróć się o 180 stopni.',
          'Gdy pies idzie z Tobą w nowym kierunku, daj smaczek. 5-8 powtórzeń, po obu stronach.',
        ],
        kryterium: 'Pies płynnie podąża za ręką przy zwrocie w 8 na 10 powtórzeń.',
      },
      {
        poziom: 2,
        opis: 'Smycz i sygnał słowny',
        kroki: [
          'Luźna smycz, ten sam ruch.',
          'Gdy ruch jest płynny, mów wesoło "wracamy" tuż przed zwrotem.',
          'Wycofuj wabienie: sygnał, obrót, nagroda dopiero po zwrocie. Po zwrocie podbiegnij kilka kroków i nagródź dogonienie.',
        ],
        kryterium: 'Pies zawraca na samo słowo w 9 na 10 prób w domu i na cichym podwórku.',
      },
      {
        poziom: 3,
        opis: 'Spacer bez wyzwalaczy',
        kroki: [
          'Na spokojnym odcinku rób losowo 3-5 zwrotów na spacer, gdy nic się nie dzieje.',
          'Zawsze nagradzaj, potem pozwól powąchać trawę.',
        ],
        kryterium: 'Pies zawraca od razu, bez szarpania smyczy, przez tydzień spacerów.',
      },
      {
        poziom: 4,
        opis: 'Przy prawdziwym wyzwalaczu',
        kroki: [
          'Gdy widzisz wyzwalacz daleko, a pies jest jeszcze spokojny, daj sygnał i zawróć; nagradzaj obficie. Alternatywa: druga strona drogi albo schowanie się za autem.',
          'Jeśli pies już szczeka: obróć się i spokojnie odejdź bez nagrody; zatrzymaj się, gdy znów słucha, poproś o proste zachowanie i dopiero wtedy nagródź.',
        ],
        kryterium: 'Pies zawraca bez szczekania przy wyzwalaczu widocznym z bezpiecznej odległości w większości sytuacji.',
      },
    ],
    bledy: [
      'Ćwiczenie dopiero w kryzysie: sygnał zaczyna zapowiadać coś złego.',
      'Zwrot w panice, z napiętą smyczą, szarpanie.',
      'Sygnał słowny, zanim ruch jest płynny.',
      'Zatrzymywanie się zamiast spokojnego ruchu.',
      'Za długie sesje: lepiej kilka minut dziennie.',
    ],
    dwaPsy: 'Najpierw osobno, potem w domu z dwoma psami naraz (dwie smycze), dopiero potem na spacerze. Z jedną osobą i dwoma psami zwrot musi być wyćwiczony bez wyzwalaczy.',
    zrodla: [
      { tytul: 'Training the Emergency U-Turn', url: 'https://gapnsw.com.au/news/2022-06-15/training-the-emergency-u-turn', autor: 'Greyhound Adoption Program NSW' },
      { tytul: 'Teach Your Dog to Avoid Approaching Dogs', url: 'https://www.akc.org/expert-advice/training/teach-your-dog-to-avoid-approaching-dogs/', autor: 'American Kennel Club' },
      { tytul: 'How to Handle Reactive Dogs', url: 'https://www.patriciamcconnell.com/theotherendoftheleash/?p=12221', autor: 'Patricia McConnell' },
      { tytul: 'Reactive dogs: why it happens and how to help', url: 'https://www.dogstrust.org.uk/dog-advice/training/unwanted-behaviours/reactive-dog', autor: 'Dogs Trust' },
    ],
  },
  {
    id: 'touch-do-dloni',
    nazwa: 'Touch do dłoni jako wyjście awaryjne',
    cel: 'Na hasło pies dotyka nosem dłoni; na spacerze odciąga to uwagę od bodźca i ułatwia szybkie odejście.',
    kiedy: 'oba',
    wyzwalacze: ['ludzie', 'psy', 'rowery', 'auta'],
    poziomy: [
      {
        poziom: 1,
        opis: 'Nauka dotyku w domu',
        kroki: [
          'Smaczek w pięści za plecami, druga dłoń płasko blisko nosa psa (przy jamniku wystarczą 1-2 palce).',
          'Gdy nos dotknie dłoni, zaznacz "tak" i nagródź z drugiej ręki. Zmieniaj ręce.',
        ],
        kryterium: 'Pies od razu dotyka dłoni w 9 na 10 prób, obiema rękami.',
      },
      {
        poziom: 2,
        opis: 'Dystans, kierunki, hasło',
        kroki: [
          'Odsuwaj dłoń dalej i na różne strony, także za siebie.',
          'Gdy zachowanie jest pewne, mów "touch" przy pokazaniu dłoni. Ćwicz w różnych pokojach i na podwórku.',
        ],
        kryterium: 'Na hasło pies podchodzi kilka kroków i dotyka dłoni w różnych miejscach.',
      },
      {
        poziom: 3,
        opis: 'Touch w ruchu i nawrót',
        kroki: [
          'Idąc, pokaż dłoń, odwróć się i idź w przeciwną stronę; nagródź dotyk po nawrocie.',
          'Ćwicz po obu stronach i przy przejściu za opiekuna ("za mną"), luźna smycz.',
        ],
        kryterium: 'Na spacerze bez bodźców pies nawraca z Tobą na touch w 9 na 10 prób.',
      },
      {
        poziom: 4,
        opis: 'Użycie przy bodźcu',
        kroki: [
          'Gdy bodziec pojawia się za blisko, zanim pies zacznie szczekać: "touch", nawrót, odejście na bezpieczny dystans.',
          'Nagradzaj hojnie, potem pozwól spokojnie powąchać trawę.',
        ],
        kryterium: 'W realnej sytuacji pies robi touch i odchodzi z Tobą, zanim zareaguje szczekaniem.',
      },
    ],
    bledy: [
      'Touch tylko w sytuacjach awaryjnych, bez wielu powtórzeń w spokoju.',
      'Panika w głosie i szarpanie smyczy przy nawrocie.',
      'Zawsze ta sama ręka.',
      'Duża otwarta dłoń nad małym psem.',
      'Touch, gdy pies już szczeka: najpierw dystans.',
    ],
    dwaPsy: 'Osobno do poziomu 4, potem oba naraz z dwiema osobami. Jedna osoba z dwoma psami: każdy pies dotyka innej ręki.',
    zrodla: [
      { tytul: 'How (and Why) to Teach Your Dog the Touch Cue', url: 'https://www.preventivevet.com/dogs/how-to-teach-your-dog-to-touch', autor: 'Preventive Vet' },
      { tytul: 'Teach Your Dog to Avoid Approaching Dogs', url: 'https://www.akc.org/expert-advice/training/teach-your-dog-to-avoid-approaching-dogs/', autor: 'American Kennel Club' },
    ],
  },
  {
    id: 'szukaj',
    nazwa: 'Szukaj! (rozsypane smaczki)',
    cel: 'Sygnał "szukaj" kieruje nos na ziemię, uspokaja przez węszenie i pozwala minąć wyzwalacz albo zyskać czas na zawrócenie.',
    kiedy: 'oba',
    wyzwalacze: ['ludzie', 'psy', 'rowery', 'auta'],
    poziomy: [
      {
        poziom: 1,
        opis: 'Zabawa w domu',
        kroki: [
          'Powiedz "szukaj" i rzuć 1 smaczek blisko psa, w miejsce, które widzi. 10 powtórzeń.',
          'Potem rozsyp małą garść na podłodze albo macie węchowej.',
        ],
        kryterium: 'Na słowo "szukaj" pies od razu opuszcza nos i węszy w 9 na 10 prób.',
      },
      {
        poziom: 2,
        opis: 'Trawa w cichym miejscu',
        kroki: [
          'Rozsypuj smaczki na trawie w ogrodzie albo na cichym trawniku, chowaj w coraz trudniejszych miejscach.',
          'Wydłużaj szukanie do 20-30 sekund.',
        ],
        kryterium: 'Pies spokojnie węszy 30 sekund na trawie w cichym miejscu.',
      },
      {
        poziom: 3,
        opis: 'Na spacerze, bez wyzwalaczy',
        kroki: [
          'Kilka razy na spacer, w spokojnych miejscach, "szukaj" i garść smaczków w trawę.',
          'Rzucaj w stronę przeciwną do tej, skąd zwykle coś nadchodzi; łącz z zawracaniem (rzut za siebie, pies szuka, Ty odchodzisz).',
        ],
        kryterium: 'Pies reaguje na "szukaj" na spacerze tak szybko jak w domu.',
      },
      {
        poziom: 4,
        opis: 'Przy wyzwalaczu',
        kroki: [
          'Gdy widzisz wyzwalacz, a pies jest jeszcze spokojny, "szukaj" i smaczki z dala od trasy wyzwalacza, najlepiej z zejściem na bok.',
          'Gdy pies węszy, odejdź albo pozwól wyzwalaczowi minąć; nagradzaj spokój po minięciu.',
          'Stopniowo skracaj odległość mijania, nadal poniżej progu. Nie używaj, gdy zbliża się pies bez smyczy, bo może podbiec do jedzenia.',
        ],
        kryterium: 'Pies węszy i nie szczeka, gdy wyzwalacz mija w typowej odległości chodnikowej.',
      },
    ],
    bledy: [
      'Pierwsze użycie dopiero przy wyzwalaczu.',
      'Napięta smycz, zmuszanie do konfrontacji.',
      'Rozsypywanie przy psie bez smyczy: ryzyko konfliktu o jedzenie.',
      'Pozwalanie obcym podchodzić do psa.',
      'Nieliczenie smaczków do dziennej porcji.',
    ],
    dwaPsy: 'Każdy jamnik ma swój kawałek podłogi albo trawy, żeby nie rywalizowały o jedzenie. Na spacerze z jedną osobą rzucaj dwie garście w dwa różne miejsca.',
    zrodla: [
      { tytul: 'Scatter Feeding', url: 'https://dogstrust.ie/dog-advice/life-with-your-dog/enrichment/scatter-feeding', autor: 'Dogs Trust' },
      { tytul: 'How to Teach Your Dog to Find It', url: 'https://www.chewy.com/education/dog/training-and-behavior/training-training-tips-how-to-teach-your-dog-to-find-it', autor: 'Chewy' },
      { tytul: 'Reactive dogs: why it happens and how to help', url: 'https://www.dogstrust.org.uk/dog-advice/training/unwanted-behaviours/reactive-dog', autor: 'Dogs Trust' },
    ],
  },
  {
    id: 'bat-mark-and-move',
    nazwa: 'BAT 2.0: Mark and Move i ustawki',
    cel: 'Pies sam wybiera spokojne zachowanie przy wyzwalaczu w odległości, w której nie jest zestresowany; nagrodą jest głównie oddalenie się.',
    kiedy: 'spacer',
    wyzwalacze: ['ludzie', 'psy'],
    poziomy: [
      {
        poziom: 1,
        opis: 'Mark and Move',
        kroki: [
          'Stań w odległości, w której pies dostrzega wyzwalacz, ale jest spokojny.',
          'Gdy pies spojrzy na wyzwalacz, zaznacz "tak", odejdź z psem od wyzwalacza i daj smaczek.',
          'Nie prowadź psa w stronę wyzwalacza.',
        ],
        kryterium: 'Po spojrzeniu na wyzwalacz pies sam odwraca się do Ciebie, bez szczekania.',
      },
      {
        poziom: 2,
        opis: 'Ustawka z pomocnikiem',
        kroki: [
          'Pomocnik (człowiek albo spokojny pies) stoi daleko w przewidywalnym miejscu.',
          'Pies na długiej smyczy sam wybiera kierunek, Ty podążasz i pilnujesz, żeby nie wszedł za blisko.',
          'Obserwuj sygnały stresu i od razu zwiększaj dystans.',
        ],
        kryterium: 'Pies swobodnie węszy i eksploruje w zasięgu wzroku pomocnika.',
      },
      {
        poziom: 3,
        opis: 'Mniejsza odległość',
        kroki: [
          'Powtarzaj ustawki, stopniowo zmniejszając odległość.',
          'Pozwól psu samemu skończyć patrzenie i odejść: to jest nagroda.',
        ],
        kryterium: 'Pies spokojnie obserwuje wyzwalacz bliżej niż na poziomie 2 i sam od niego odchodzi.',
      },
      {
        poziom: 4,
        opis: 'Zwykły spacer',
        kroki: [
          'Na codziennych trasach przy każdym spokojnym spojrzeniu na wyzwalacz: marker, odejście, smaczek.',
          'Nowe miejsca i nowe typy wyzwalaczy zaczynaj znów z większej odległości.',
        ],
        kryterium: 'Pies na typowym spacerze sam odwraca się od wyzwalaczy bez szczekania.',
      },
    ],
    bledy: [
      'Prowadzenie psa wprost na wyzwalacz.',
      'Za mała odległość: pies szczeka, czyli się nie uczy.',
      'Ignorowanie sygnałów stresu.',
    ],
    dwaPsy: 'Ustawki tylko z jednym psem naraz; drugi czeka w domu albo w aucie poza zasięgiem wzroku.',
    zrodla: [
      { tytul: "BAT 2.0 and BAT 1.0: What's Different?", url: 'https://grishastewart.com/new-bat-2-0-information.htm', autor: 'Grisha Stewart' },
      { tytul: 'Managing Reactive Behavior', url: 'https://www.vet.cornell.edu/departments-centers-and-institutes/riney-canine-health-center/health-info/managing-reactive-behavior', autor: 'Cornell Riney Canine Health Center' },
    ],
  },
  {
    id: 'zarzadzanie-spacerem',
    nazwa: 'Zarządzanie spacerem: trasa, pora, odległość, zasłony',
    cel: 'Mniej sytuacji, w których psy szczekają, żeby reakcja się nie utrwalała, i warunki do nauki.',
    kiedy: 'spacer',
    wyzwalacze: ['ludzie', 'psy', 'rowery', 'auta', 'inne'],
    poziomy: [
      {
        poziom: 1,
        opis: 'Rozpoznanie wyzwalaczy',
        kroki: [
          'Przez tydzień zapisuj w aplikacji, na co każdy pies reaguje i z jakiej odległości.',
          'Zapisz, który pies zaczyna i czy drugi się dołącza.',
          'Zaznacz gorące punkty trasy (np. dom z psem za płotem).',
        ],
        kryterium: 'Znasz główne wyzwalacze, odległości i miejsca dla obu psów.',
      },
      {
        poziom: 2,
        opis: 'Unikanie',
        kroki: [
          'Spaceruj o porach z małym ruchem (sprawdź, czy ciemność nie jest wyzwalaczem).',
          'Omijaj gorące punkty, wąskie ścieżki i tłok; wybieraj otwarte miejsca z miejscem na zejście z drogi.',
          'Jeśli się da, wyprowadzaj psy osobno albo z drugą osobą.',
        ],
        kryterium: 'Przez tydzień większość spacerów mija bez epizodu szczekania.',
      },
      {
        poziom: 3,
        opis: 'Odległość i zasłony',
        kroki: [
          'Gdy zbliża się wyzwalacz, przejdź na drugą stronę ulicy albo zawróć.',
          'Użyj zasłony: zaparkowane auto, żywopłot, drzewo.',
          'Uprzejmie poproś innych, żeby nie podchodzili ("pies w trakcie szkolenia").',
        ],
        kryterium: 'W każdej sytuacji umiesz szybko zwiększyć odległość, zanim pies zareaguje.',
      },
      {
        poziom: 4,
        opis: 'Kontrolowana ekspozycja',
        kroki: [
          'Znajdź odległość, w której pies widzi wyzwalacz i jest spokojny (np. drugi koniec pola), i nagradzaj spokój.',
          'Skracaj odległość tylko, gdy pies zostaje spokojny; dalej prowadzi ćwiczenie DS/CC.',
        ],
        kryterium: 'Pies spokojnie obserwuje wyzwalacz bliżej niż na starcie.',
      },
    ],
    bledy: [
      'Zbyt bliski kontakt, który zwiększa lęk.',
      'Te same trasy obok znanych gorących punktów.',
      'Dwa psy naraz w trudnych miejscach, zanim każdy radzi sobie osobno.',
      'Pozwalanie obcym podchodzić i głaskać psa.',
    ],
    dwaPsy: 'Najprostsza ulga: spacery osobno albo we dwie osoby. Gdy idziecie razem, wybierajcie szerokie trasy, gdzie da się zejść z drogi z dwoma psami.',
    zrodla: [
      { tytul: 'Managing Reactive Behavior', url: 'https://www.vet.cornell.edu/departments-centers-and-institutes/riney-canine-health-center/health-info/managing-reactive-behavior', autor: 'Cornell Riney Canine Health Center' },
      { tytul: 'Teach Your Dog to Avoid Approaching Dogs', url: 'https://www.akc.org/expert-advice/training/teach-your-dog-to-avoid-approaching-dogs/', autor: 'American Kennel Club' },
    ],
  },
  {
    id: 'dwa-psy-osobno-potem-razem',
    nazwa: 'Dwa psy: osobno, potem razem',
    cel: 'Przerwać wzajemne nakręcanie się jamników: każdy uczy się spokoju osobno, potem razem z dwiema osobami, na końcu z jedną.',
    kiedy: 'spacer',
    wyzwalacze: ['ludzie', 'psy', 'rowery', 'auta'],
    poziomy: [
      {
        poziom: 1,
        opis: 'Każdy pies osobno',
        kroki: [
          'Krótkie spacery treningowe z jednym psem: luźna smycz, imię, "szukaj", "wracamy", LAT lub DS/CC z daleka.',
          'Drugi pies zostaje w domu albo idzie z drugą osobą inną trasą.',
          'Zacznij od spokojniejszego psa.',
        ],
        kryterium: 'Każdy pies osobno reaguje na "szukaj" i "wracamy" przy bodźcu z daleka w 8 na 10 prób.',
      },
      {
        poziom: 2,
        opis: 'Dwie osoby, bez wyzwalaczy, duży odstęp',
        kroki: [
          'Każda osoba prowadzi jednego psa, cicha trasa, odstęp kilku metrów albo jeden za drugim.',
          'Ćwicz spokojne czekanie, gdy drugi pies dostaje smaczek.',
        ],
        kryterium: 'Oba psy reagują na sygnały i czekają na swoją kolej.',
      },
      {
        poziom: 3,
        opis: 'Dwie osoby, wyzwalacz daleko, mniejszy odstęp',
        kroki: [
          'Dodaj wyzwalacze z dużego dystansu, DS/CC albo LAT dla obu jednocześnie.',
          'Stopniowo zmniejszaj odstęp między psami.',
        ],
        kryterium: 'Na 3 spacerach z rzędu żaden pies nie szczeka i nie nakręca drugiego.',
      },
      {
        poziom: 4,
        opis: 'Jedna osoba, dwa psy, pomocnik w odwodzie',
        kroki: [
          'Sprawdź, czy bezpiecznie utrzymasz oba psy, gdy pociągną; ćwicz dwie smycze najpierw bez wyzwalaczy.',
          'Prowadzisz oba psy, pomocnik idzie obok; gdy coś idzie źle, oddajesz mu jedną smycz.',
          'W gorszy dzień wróć do spacerów osobno.',
        ],
        kryterium: 'Kilka spacerów z rzędu jedna osoba mija bodźce z oboma psami bez oddawania smyczy i bez reakcji powyżej progu.',
      },
    ],
    bledy: [
      'Wspólne spacery, zanim każdy pies umie ćwiczenia sam.',
      'Psy obok siebie przy bodźcu: jeden szczeka, drugi się dołącza.',
      'Nagradzanie jednego psa, gdy drugi rzuca się na smaczki.',
      'Jedna osoba z dwoma psami za wcześnie; brak drogi ucieczki.',
      'Ignorowanie regresu: jeśli razem jest gorzej, wróć do spacerów osobno.',
    ],
    dwaPsy: 'To ćwiczenie jest właśnie o parze. Zasada: osobno, potem dwie osoby, potem jedna.',
    zrodla: [
      { tytul: 'Walking Dogs Together When One is Reactive Part 1: Dog Skills', url: 'https://www.dogkindtraining.com/blog/walking-dogs-together', autor: 'Dogkind Training' },
      { tytul: 'Walking Dogs Together When One is Reactive Part 4: Training Around Triggers', url: 'https://www.dogkindtraining.com/blog/training-two-dogs', autor: 'Dogkind Training' },
    ],
  },
  {
    id: 'relaks-na-macie',
    nazwa: 'Relaks na macie',
    cel: 'Mata jako stałe miejsce spokoju w domu, potem przenośna na spacer.',
    kiedy: 'dom',
    wyzwalacze: [],
    poziomy: [
      {
        poziom: 1,
        opis: 'Łapy na macie',
        kroki: [
          'Połóż matę, stań za nią spokojnie z markerem.',
          'Zaznacz, gdy pies postawi łapę na macie, smaczek rzuć poza matę.',
          'Podnoś kryterium: 2, 3, 4 łapy.',
        ],
        kryterium: 'Pies sam wchodzi na matę czterema łapami po każdym smaczku.',
      },
      {
        poziom: 2,
        opis: 'Siad i leżenie z własnej inicjatywy',
        kroki: [
          'Stój cicho, nie podpowiadaj; zaznacz samodzielny siad, potem dopiero położenie się.',
          'Gdy pies się gapi, patrz na matę, nie na psa.',
        ],
        kryterium: 'Pies kładzie się na macie w kilka sekund od jej rozłożenia.',
      },
      {
        poziom: 3,
        opis: 'Dłuższe leżenie i rozluźnienie',
        kroki: [
          'Smaczek kładź między łapy, wydłużaj przerwy między smaczkami.',
          'Nagradzaj rozluźnienie: przewrócenie na biodro, głęboki wydech, głowa na łapach.',
        ],
        kryterium: 'Pies leży rozluźniony 2-3 minuty z rzadkimi smaczkami.',
      },
      {
        poziom: 4,
        opis: 'Inne miejsca i rozproszenia',
        kroki: [
          'Przenoś matę do innych pokoi, na balkon, na ławkę na spacerze.',
          'Dodawaj łagodne rozproszenia; matę używaj tylko w treningu.',
        ],
        kryterium: 'Pies kładzie się i rozluźnia na macie w nowym miejscu.',
      },
    ],
    bledy: [
      'Zwabianie smaczkiem zamiast czekania na decyzję psa.',
      'Za długie sesje.',
      'Mata używana do kary albo zamykania.',
    ],
    dwaPsy: 'Każdy pies ma własną matę w innym kolorze, maty daleko od siebie; uczysz osobno, potem oba w jednym pokoju.',
    zrodla: [
      { tytul: 'Teach Settle on a Mat', url: 'https://karenpryoracademy.com/?p=3152', autor: 'Karen Pryor Academy' },
      { tytul: 'A Game Changer for Reactive Dogs: Look At That (LAT)', url: 'https://cattledogpublishing.com/blog/a-game-changer-for-reactive-dogs-look-at-that-lat/', autor: 'Hannah Brehaut, CDBC, CPDT-KA' },
    ],
  },
  {
    id: 'protokol-relaksacji',
    nazwa: 'Protokół relaksacji (Karen Overall)',
    cel: 'Spokojne leżenie mimo rosnących rozproszeń, według 15 dni list zadań.',
    kiedy: 'dom',
    wyzwalacze: ['inne'],
    poziomy: [
      {
        poziom: 1,
        opis: 'Przygotowanie: leżenie na sygnał',
        kroki: [
          'Pies zna "waruj" i krótkie zostań; mata albo kocyk; bardzo małe smaczki.',
        ],
        kryterium: 'Pies kładzie się na sygnał i zostaje 5 sekund.',
      },
      {
        poziom: 2,
        opis: 'Dzień 1 protokołu',
        kroki: [
          'Leży 5 sekund: smaczek. Leży 10 sekund: smaczek.',
          'Krok w tył i powrót: smaczek. Dwa kroki w tył i powrót: smaczek.',
        ],
        kryterium: 'Wszystkie zadania dnia bez wstania psa, w co najmniej dwóch miejscach.',
      },
      {
        poziom: 3,
        opis: 'Kolejne dni: dłużej, dalej',
        kroki: [
          'Lista kolejnego dnia tylko po zaliczeniu poprzedniej.',
          'Nagradzaj ignorowanie rozproszeń (klaśnięcie) i skupienie na Tobie.',
        ],
        kryterium: 'Lista dnia zaliczona bez wstawania psa.',
      },
      {
        poziom: 4,
        opis: 'Rozproszenia zbliżone do realnych',
        kroki: [
          'Dzwonek, pukanie, wyjście za drzwi; krótsza sesja przy trudniejszych zadaniach.',
          'Przy oznakach stresu skończ sesję i wróć dzień niżej.',
        ],
        kryterium: 'Pies leży spokojnie przy dzwonku i Twoim wyjściu z pokoju.',
      },
    ],
    bledy: [
      'Pomijanie dni i zadań.',
      'Kontynuowanie mimo oznak stresu.',
    ],
    dwaPsy: 'Osobno: drugi pies w innym pokoju z gryzakiem. Wspólnie dopiero, gdy oba zaliczają ostatnie dni.',
    zrodla: [
      { tytul: 'Relaxation Protocol for Dogs: How to Help a Reactive Dog', url: 'https://pupford.com/help-reactive-dog-relax', autor: 'Pupford (opis protokołu dr Karen Overall)' },
    ],
  },
  {
    id: 'dzwieki-w-domu',
    nazwa: 'Szczekanie na dźwięki w domu',
    cel: 'Odczulanie i przeciwwarunkowanie dźwięków (dzwonek, kroki na klatce, psy za oknem) plus zarządzanie otoczeniem.',
    kiedy: 'dom',
    wyzwalacze: ['ludzie', 'psy', 'inne'],
    poziomy: [
      {
        poziom: 1,
        opis: 'Zarządzanie i dziennik',
        kroki: [
          'Notuj, kiedy i na co psy szczekają.',
          'Zasłoń widok z okna (folia matowa, zasłony), radio w tle.',
          'Przed przewidywalnymi dźwiękami (kurier) daj gryzak albo zabawkę z jedzeniem.',
        ],
        kryterium: 'Liczba wybuchów szczekania dziennie wyraźnie spada przez tydzień.',
      },
      {
        poziom: 2,
        opis: 'Nagranie najciszej',
        kroki: [
          'Pies spokojny, może wyjść z pokoju. Odtwórz nagranie (np. dzwonek) najciszej.',
          'Od razu po dźwięku smaczek; dźwięk się kończy, smaczki też. Sesje 5-10 minut, 3-4 razy dziennie.',
        ],
        kryterium: 'Na dźwięk pies odwraca się do Ciebie w oczekiwaniu na smaczek.',
      },
      {
        poziom: 3,
        opis: 'Stopniowo głośniej',
        kroki: [
          'Podnoś głośność odrobinę; przy pierwszej oznace reakcji (strzyżenie uchem) zostań na tym poziomie.',
          'Przy strachu wyłącz i następnym razem zacznij ciszej.',
        ],
        kryterium: 'Brak reakcji przy normalnej głośności.',
      },
      {
        poziom: 4,
        opis: 'Dźwięk na żywo i mata',
        kroki: [
          'Poproś kogoś o prawdziwy dzwonek; nagradzaj pójście na matę po dźwięku.',
          'Nagradzaj ciszę od razu, gdy się pojawi.',
        ],
        kryterium: 'Na prawdziwy dzwonek pies idzie na matę zamiast szczekać.',
      },
    ],
    bledy: [
      'Krzyczenie na psa: dla niego szczekasz razem z nim.',
      'Za szybkie podgłaśnianie.',
    ],
    dwaPsy: 'Ćwicz z jednym, gdy drugi jest poza zasięgiem dźwięku; jeśli jeden szczeka, drugi się nakręca i sesja przepada.',
    zrodla: [
      { tytul: 'Barking: causes, triggers and how to help', url: 'https://www.dogstrust.org.uk/help-advice/training/stop-your-dog-barking', autor: 'Dogs Trust' },
      { tytul: 'Desensitising your dog to loud noises', url: 'https://battersea.org.uk/pet-advice/dog-advice/desensitising-your-dog-loud-noises', autor: 'Battersea' },
    ],
  },
  {
    id: 'smaczki-jamnik',
    nazwa: 'Dawkowanie smaczków i kręgosłup jamnika',
    cel: 'Trening na smaczkach bez tycia: smaczki do 10% dziennych kcal, bo nadwaga obciąża kręgosłup jamnika.',
    kiedy: 'oba',
    wyzwalacze: [],
    poziomy: [
      {
        poziom: 1,
        opis: 'Budżet kcal',
        kroki: [
          'Sprawdź dzienne kcal psa (weterynarz albo opakowanie karmy).',
          '10% tej liczby to budżet smaczków, np. pies około 4,5 kg i 350 kcal: około 35 kcal.',
          'Sprawdź kcal na sztukę smaczka.',
        ],
        kryterium: 'Znasz budżet kcal i kcal na sztukę dla obu psów.',
      },
      {
        poziom: 2,
        opis: 'Małe smaczki i część karmy',
        kroki: [
          'Tnij smaczki na kawałki wielkości ziarna grochu.',
          'Część dziennej karmy przeznacz na trening, kcal smaczków odejmij od posiłków.',
        ],
        kryterium: 'Waga stabilna przez 2 tygodnie przy codziennym treningu.',
      },
      {
        poziom: 3,
        opis: 'Kontrola wagi i ruchu',
        kroki: [
          'Waż psa co 2-4 tygodnie.',
          'Zamiast skoków z kanapy rampa; obserwuj niechęć do schodów, garbienie, słabe tylne łapy, a wtedy do weterynarza.',
        ],
        kryterium: 'Pies w idealnej kondycji ciała według weterynarza.',
      },
      {
        poziom: 4,
        opis: 'Utrzymanie',
        kroki: [
          'Zapisuj smaczki w rachunku w aplikacji i porównuj z budżetem.',
          'Najcenniejsze smaczki (kurczak, ser) zostaw na spacer z wyzwalaczami, w domu zwykła karma.',
        ],
        kryterium: 'Miesiąc treningu w budżecie kcal i bez wzrostu wagi.',
      },
    ],
    bledy: [
      'Liczenie sztuk zamiast kcal.',
      'Duże gryzaki jako smaczki treningowe.',
      'Nadwaga, która pogarsza rokowanie przy dyskopatii (IVDD).',
    ],
    dwaPsy: 'Budżet liczysz osobno dla Baileya i Zoli, bo mogą mieć różną wagę i zapotrzebowanie.',
    zrodla: [
      { tytul: 'How Many Treats Can a Dog Have Per Day?', url: 'https://www.chewy.com/education/dog/food-and-nutrition/how-many-treats-per-day-for-dogs', autor: 'Chewy' },
      { tytul: "Will my dog's diet be balanced with treats?", url: 'https://vcahospitals.com/pine-bush/know-your-pet/dog-treats/', autor: 'VCA Animal Hospitals' },
      { tytul: 'Jumping and Stairs', url: 'https://www.dachshund-ivdd.uk/lifestyle-advice/jumping-stairs/', autor: 'Dachshund Health UK' },
    ],
  },
];

// W przeglądarce stałe są globalne (zwykły <script>), w Node (testy) przez require.
if (typeof module !== 'undefined') module.exports = { WYZWALACZE, CWICZENIA };

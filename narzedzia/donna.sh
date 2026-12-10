#!/bin/zsh
# Donna (Claude Code na Macu) czyta dziennik psów przez worker synchronizacji, do raportu wieczornego.
# Token: ~/.config/psy/token (chmod 600). Adres: PSY_URL albo ~/.config/psy/url.
# Instrukcja: README.md, sekcja "Donna".
set -eu

KONFIG="${PSY_KONFIG:-$HOME/.config/psy}"
PLIK_TOKENU="$KONFIG/token"

blad() { print -u2 -- "donna.sh: $*"; exit 1; }

uzycie() {
  cat <<'TXT'
Użycie: narzedzia/donna.sh <komenda> [argumenty]
  dzien [RRRR-MM-DD]     podsumowanie dnia dla Baileya i Zoli (domyślnie dziś)
  tydzien [RRRR-MM-DD]   7 dni do podanego dnia: średnia, trend, wyzwalacze, treningi
  surowe                 wszystkie wpisy jako JSON
TXT
  exit 1
}

[[ -f "$PLIK_TOKENU" ]] || blad "brak tokenu w $PLIK_TOKENU (instrukcja w README.md)"
uprawnienia=$(stat -f %Lp "$PLIK_TOKENU" 2>/dev/null || stat -c %a "$PLIK_TOKENU")
[[ "$uprawnienia" == 600 ]] || blad "token ma uprawnienia $uprawnienia, wymagane 600: chmod 600 $PLIK_TOKENU"
TOKEN=$(tr -d '[:space:]' < "$PLIK_TOKENU")
[[ -n "$TOKEN" ]] || blad "pusty token w $PLIK_TOKENU"

URL="${PSY_URL:-}"
[[ -z "$URL" && -f "$KONFIG/url" ]] && URL=$(tr -d '[:space:]' < "$KONFIG/url")
[[ -n "$URL" ]] || blad "brak adresu workera: PSY_URL albo $KONFIG/url"
URL="${URL%/}"

TMP=$(mktemp -d "${TMPDIR:-/tmp}/donna-psy.XXXXXX")
trap 'rm -rf "$TMP"' EXIT

# Token idzie do curla przez stdin (-K -), żeby nie było go w `ps`.
pobierz() {
  local kod
  kod=$(print -r -- "header = \"Authorization: Bearer $TOKEN\"" | curl -sS -o "$TMP/wszystkie.json" -w '%{http_code}' -K - "$URL/wpisy?od=0") || blad "brak połączenia z $URL"
  [[ "$kod" == 200 ]] || blad "serwer odpowiedział $kod: $(cat "$TMP/wszystkie.json")"
}

sprawdz_date() { [[ "$1" =~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' ]] || blad "data ma być RRRR-MM-DD: $1"; }

[[ $# -ge 1 ]] || uzycie
komenda=$1; shift
case "$komenda" in
  dzien|tydzien)
    data=${1:-$(date +%Y-%m-%d)}; sprawdz_date "$data"
    pobierz
    python3 - "$TMP/wszystkie.json" "$komenda" "$data" <<'PY'
import json, sys, datetime
plik, tryb, data = sys.argv[1:]
w = [x for x in json.load(open(plik))["wpisy"] if not x.get("usuniety")]
psy = {"bailey": "Bailey", "zola": "Zola"}
d = datetime.date.fromisoformat(data)
def zakres(od, do): return [x for x in w if od <= x["data"] <= do]
def iso(n): return (d - datetime.timedelta(days=n)).isoformat()
def sr(l): return round(sum(l) / len(l), 1) if l else None
od = data if tryb == "dzien" else iso(6)
lista = zakres(od, data)
osoby = {}
for x in lista:
    if x.get("kto"): osoby[x["kto"]] = osoby.get(x["kto"], 0) + 1
spacery = [x for x in lista if x["typ"] == "spacer"]
cw = [x for x in lista if x["typ"] == "cwiczenie"]
print(("%s" % data) if tryb == "dzien" else ("tydzień %s - %s" % (od, data)))
print("spacery: %d (%s), ćwiczenia: %d" % (len(spacery), ", ".join("%s %d" % (k, n) for k, n in sorted(osoby.items())) or "brak", len(cw)))
for p, imie in psy.items():
    s = [x["psy"][p] for x in spacery if p in x["psy"]]
    na = {}
    for o in s:
        for n in o.get("na", []): na[n] = na.get(n, 0) + 1
    sm = {}
    for o in s:
        if o.get("smaczek"): sm[o["smaczek"]] = sm.get(o["smaczek"], 0) + 1
    linia = "%s: %d spacerów, średnia skala %s" % (imie, len(s), sr([o["skala"] for o in s]) or "-")
    if tryb == "tydzien":
        przed = [x["psy"][p]["skala"] for x in zakres(iso(13), iso(7)) if x["typ"] == "spacer" and p in x["psy"]]
        a, b = sr([o["skala"] for o in s]), sr(przed)
        if a is not None and b is not None:
            zm = round(a - b, 1)
            linia += " (tydzień wcześniej %s, %s)" % (b, "lepiej" if zm <= -0.3 else "gorzej" if zm >= 0.3 else "bez zmian")
    if na: linia += "; szczekał na: " + ", ".join("%s %d" % kv for kv in sorted(na.items(), key=lambda kv: -kv[1]))
    if sm: linia += "; smaczek: " + ", ".join("%s %d" % kv for kv in sm.items())
    smaczki = sum(o.get("smaczki", 0) for o in s) + sum(x.get("smaczki", 0) for x in cw if x["pies"] in (p, "oba"))
    linia += "; smaczki %d szt." % smaczki
    print("  " + linia)
for x in cw:
    print("  ćwiczenie %s: %s, %s, poziom %d%s" % (x["data"], x["cwiczenie"], "oba" if x["pies"] == "oba" else psy[x["pies"]], x["poziom"], ", " + x["ocena"] if x.get("ocena") else ""))
dni = sorted({x["data"] for x in lista if (x["typ"] == "spacer" and x.get("trening")) or x["typ"] == "cwiczenie"})
print("dni z treningiem: %d" % len(dni))
PY
    ;;
  surowe) pobierz; cat "$TMP/wszystkie.json"; print ;;
  *) uzycie ;;
esac

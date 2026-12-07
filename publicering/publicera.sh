#!/usr/bin/env bash
# Publicerar Ultim8HP-sajten till Misshosting (ultim8hp.domi-works.com).
# Körs av containern ultim8hp-publicera på Synology, se PUBLISERING.md.
#
#   1. Väljer ut de filer som ska vara på webben (till /tmp/_site).
#   2. Kontrollerar att alla lokala länkar och bilder finns (exakt skiftläge).
#   3. Laddar upp nya och ändrade filer via FTPS. Inget tas bort på servern.
#
# Inställningar kommer från .env (FTP_SERVER, FTP_USERNAME, FTP_PASSWORD,
# FTP_SERVER_DIR, DRY_RUN). Är FTP_SERVER tomt görs bara steg 1–2.

set -euo pipefail

SRC="${SITE_DIR:-/site}"
OUT="${OUT_DIR:-/tmp/_site}"

# Sidor som INTE ska publiceras (finns kvar i repot).
SKIP_PAGES="product.html products.html"

# Filer i roten som alltid ska med utöver sidorna.
EXTRA_FILES=".htaccess robots.txt sitemap.xml"

echo "== 1. Väljer ut filer från $SRC"
rm -rf "$OUT"
mkdir -p "$OUT"
cd "$SRC"

for f in *.html; do
  case " $SKIP_PAGES " in *" $f "*) echo "   Hoppar över sida: $f"; continue;; esac
  cp -p "$f" "$OUT/"
done
for f in $EXTRA_FILES; do
  [ -f "$f" ] && cp -p "$f" "$OUT/" || echo "   Varning: $f saknas"
done

# Filer under assets/ tas bara med om filnamnet används i en publicerad sida,
# i JS eller i CSS. Utkast som inte används (t.ex. u8hp-hero-v1..v3) följer inte med.
find assets -type f ! -name 'Thumbs.db' ! -name 'desktop.ini' ! -name '.DS_Store' | sort | while read -r f; do
  name=$(basename "$f")
  if grep -qF "$name" "$OUT"/*.html assets/js/*.js assets/css/*.css; then
    mkdir -p "$OUT/$(dirname "$f")"
    cp -p "$f" "$OUT/$f"
  else
    echo "   Används inte, publiceras inte: $f"
  fi
done

echo "   Antal filer: $(find "$OUT" -type f | wc -l), storlek: $(du -sh "$OUT" | cut -f1)"

echo "== 2. Kontrollerar länkar"
cd "$OUT"
missing=0
refs=$( { grep -ohE '(src|href|poster)="[^"$]+"' ./*.html | sed -E 's/^[a-z]+="//; s/"$//'
          grep -ohE 'url\("?\.\./[^")]+' assets/css/*.css | sed -E 's#url\("?\.\./#assets/#'; } \
        | grep -vE '^(https?:|mailto:|tel:|#|/)' | grep -v '\.\.\.' | sed 's/[?#].*//' | sort -u )
for p in $refs; do
  [ -z "$p" ] && continue
  if [ ! -f "$p" ]; then echo "   SAKNAS: $p"; missing=1; fi
done
if [ "$missing" -ne 0 ]; then
  echo "!! Publiceringen stoppades: filer saknas (se ovan). Inget har laddats upp."
  exit 1
fi
echo "   Alla länkar OK"

if [ -z "${FTP_SERVER:-}" ]; then
  echo "== 3. FTP_SERVER är inte satt – endast kontroll, inget laddas upp."
  exit 0
fi

# Om .env sparats med Windows-radslut: ta bort \r från värdena.
for v in FTP_SERVER FTP_USERNAME FTP_PASSWORD FTP_SERVER_DIR DRY_RUN FTP_VERIFY_CERT FORCE_ALL; do
  if [ -n "${!v:-}" ]; then printf -v "$v" '%s' "${!v%$'\r'}"; fi
done

: "${FTP_USERNAME:?FTP_USERNAME saknas i .env}"
: "${FTP_PASSWORD:?FTP_PASSWORD saknas i .env}"
REMOTE_DIR="${FTP_SERVER_DIR:-.}"

DRY=""
if [ "${DRY_RUN:-0}" = "1" ]; then
  DRY="--dry-run"
  echo "== 3. PROVKÖRNING (DRY_RUN=1): visar vad som skulle laddas upp, inget skickas"
else
  echo "== 3. Laddar upp till $FTP_SERVER:$REMOTE_DIR"
fi

# --only-newer: bara filer som är nyare lokalt än på servern laddas upp.
# FORCE_ALL=1 i .env laddar upp allt som skiljer sig, oavsett datum.
# Ingen --delete: WordPress-rester, .well-known m.m. på servern lämnas orörda.
NEWER="--only-newer"
[ "${FORCE_ALL:-0}" = "1" ] && NEWER="" && echo "   FORCE_ALL=1: jämför storlek/datum, inte bara nyare"

lftp -u "$FTP_USERNAME","$FTP_PASSWORD" "$FTP_SERVER" <<EOF
set ftp:ssl-force true
set ftp:ssl-protect-data true
set ssl:verify-certificate ${FTP_VERIFY_CERT:-yes}
set ftp:passive-mode true
set net:max-retries 3
set net:timeout 30
mirror --reverse $NEWER --no-perms --parallel=2 --verbose $DRY "$OUT/" "$REMOTE_DIR"
bye
EOF

echo "== Klart $(date '+%Y-%m-%d %H:%M:%S')"

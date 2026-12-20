#!/usr/bin/env bash
# Baut alle Cheat Sheets (xelatex) und kopiert die PDFs nach public/cheatsheets/.
# Aufruf: npm run cheatsheets   (oder: bash cheatsheets/build.sh)
#
# Das Seitenlimit steht pro Modul in der .tex-Datei: \newcommand{\maxseiten}{N}
#   Mathe-Module (Analysis 1, LinAlg 1) und Datenbanken: 8 Seiten · ExpD: 10 Seiten (5 A4-Blätter) · PROG1: 2 Seiten (1 A4-Blatt)
# Das Skript warnt, wenn ein PDF das Limit über- oder unterschreitet.
#
# Benötigt: xelatex, pdfinfo, Noto Sans + Noto Sans Mono (statische TTFs in /usr/share/fonts/google-noto/)
set -euo pipefail
cd "$(dirname "$0")"
OUT="$(mktemp -d)"
mkdir -p ../public/cheatsheets
status=0
for tex in *.tex; do
	f="${tex%.tex}"
	[ "$f" = "preamble" ] && continue
	ziel=$(sed -n 's/.*\\newcommand{\\maxseiten}{\([0-9]*\)}.*/\1/p' "$tex" | head -1)
	xelatex -interaction=nonstopmode -halt-on-error -output-directory="$OUT" "$tex" </dev/null >/dev/null \
		|| { echo "✗ Fehler in $tex, siehe $OUT/$f.log"; exit 1; }
	seiten=$(pdfinfo "$OUT/$f.pdf" 2>/dev/null | awk '/^Pages:/ {print $2}')
	cp "$OUT/$f.pdf" "../public/cheatsheets/$f.pdf"
	fehlend=$(grep -o 'Missing character: There is no [^ ]*' "$OUT/$f.log" | sort -u | sed 's/Missing character: There is no //' | tr '\n' ' ' || true)
	if [ -n "$fehlend" ]; then echo "⚠ $f: Zeichen fehlen in der Schrift: $fehlend"; status=1; fi
	if [ -n "$ziel" ] && [ "$seiten" != "$ziel" ]; then
		echo "⚠ $f.pdf hat $seiten Seiten, Ziel sind $ziel"
		status=1
	else
		echo "✓ $f.pdf ($seiten von ${ziel:-?} Seiten)"
	fi
done
rm -rf "$OUT"
exit $status

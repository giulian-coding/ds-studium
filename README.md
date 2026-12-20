# Studium · Data Science

Persönliche Lern-Website: Stoff pro Semester, Mathe mit KaTeX, interaktive Grafiken (Mafs) und Aufgaben mit Hinweis und Lösung.

**Stack:** Astro 7 · Starlight (Doku-Theme mit Sidebar, Suche, Dark Mode) · React-Islands · Mafs · KaTeX

## Starten

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # statische Seite nach dist/
npm run preview    # Build lokal ansehen
```

## Struktur

```
astro.config.mjs                  ← Sidebar (Semester/Module), KaTeX, Titel
src/
  content/docs/
    index.mdx                     ← Startseite
    semester-1/
      analysis-1/
        index.mdx                 ← Modul-Übersicht (sidebar.order: 0)
        woche-01-polynomfunktionen.mdx
        woche-02-ableitung.mdx
        woche-03-integral.mdx
        woche-04-folgen-reihen.mdx
        woche-05-geometrische-reihe-konvergenz.mdx
        cheat-sheet.mdx           ← Link zum PDF (sidebar.order: 99 = immer zuletzt)
      analysis-1-pruefung/        ← Semesterendprüfungen: Übersicht + 6 Pattern-Seiten (eigene Sidebar-Gruppe)
      lineare-algebra-1/          ← Lineare Algebra 1 (Kapitel 1–5, Cheat Sheet)
      expd-r/                     ← ExpD R-Praktikum P1–P12 (eigene Sidebar-Gruppe, Ausgaben mit R getestet)
      expd/                       ← Explorative Datenanalyse (W1–W14, Probeprüfung, Cheat Sheet)
      datenbanken/                ← Datenbanken (L1–L12, SQL-Training, Cheat Sheet; SQL-Ergebnisse ausgeführt)
      programmieren-1/            ← Programmieren 1 / Python (V01–V14, Cheat Sheet = 1 A4-Blatt)
      programmieren-1-pruefung/   ← PROG1 Prüfungsvorbereitung (Mixed Pickles, P13 und P06 gelöst)
  components/
    Box.astro                     ← Definition / Satz / Beispiel / Bemerkung
    Aufgabe.astro                 ← Aufgabe mit aufklappbarem Hinweis + Lösung
    interactive/
      Tex.tsx                     ← KaTeX in React + Helfer (polyTex, fmt)
      Transformation.tsx          ← y = c·f(ax+b)+d mit Reglern
      PolynomExplorer.tsx         ← Nullstellen ziehen, Vielfachheit, Verhalten ±∞
      PolynomDivision.tsx         ← Polynomdivision Schritt für Schritt
      Check.tsx                   ← Antwort-Check für Zahlen / Zahlenmengen
      Ableitung.tsx               ← Sekante → Tangente, f′ und f″ einblenden
      Riemann.tsx                 ← Riemannsumme mit n Rechtecken vs. exaktes Integral
      Folge.tsx                   ← arithmetische/geometrische Folge + Reihe
      EpsilonSchlauch.tsx         ← ε-Definition der Konvergenz, N₀ bestimmen
      stats.ts                    ← Statistik-Helfer wie in R (var, quantile Typ 7, mad, cor, …)
      Kennzahlen.tsx              ← eigene Daten: Boxplot, Stripchart, Histogramm, alle Kennzahlen
      Korrelation.tsx             ← Punkte ziehen: Pearson vs. Spearman
      PCARotation.tsx             ← Achse drehen, Varianz der Projektionen (PCA-Idee)
      Gauss.tsx                   ← Gauss/Gauss-Jordan mit exakten Brüchen, Schritte, Rang, Inverse (A|I)
      Vektoren2D.tsx              ← zwei Vektoren ziehen: Summe, Skalarprodukt, Winkel, Projektion, Fläche
      Newton.tsx                  ← Newton-Verfahren Schritt für Schritt (Funktionen aus den SEPs)
      Stichproben.tsx             ← Simulation: Streuung von Stichprobenmittelwerten vs. n
  styles/custom.css               ← Farben, Boxen, Widgets, Mafs-Theme
vorlagen/woche-vorlage.mdx        ← Vorlage für neue Wochen
lektionen/<modul>/                ← Original-Folien (PDF, nicht im Git)
lektionen/<modul>/_md/            ← bereinigter Folientext (Overlays/Kopfzeilen entfernt), spart beim Einlesen Tokens
cheatsheets/                      ← LaTeX-Quellen der Cheat Sheets
  preamble.tex                    ← gemeinsames Layout
  analysis-1.tex, datenbanken.tex, expd.tex, lineare-algebra-1.tex, programmieren-1.tex
  build.sh                        ← baut PDFs nach public/cheatsheets/
public/cheatsheets/*.pdf          ← fertige PDFs (werden mit der Seite ausgeliefert)
```

## Cheat Sheets

```bash
npm run cheatsheets   # xelatex → public/cheatsheets/analysis-1.pdf, expd.pdf
```

Benötigt `xelatex` und die statischen Noto-Sans-Fonts (`/usr/share/fonts/google-noto/`). Das Seitenlimit hängt vom Prüfungsreglement des Moduls ab und steht oben in der jeweiligen `.tex`-Datei: `\newcommand{\maxseiten}{N}` (Fusszeile „Seite x von N“). Mathe-Module (Analysis 1, Lineare Algebra 1) und Datenbanken: **8 Seiten**. ExpD: **10 Seiten** (5 A4-Blätter). Programmieren 1: **2 Seiten** (1 A4-Blatt). Das Build-Skript meldet, wenn ein PDF das Ziel nicht genau trifft. Neues Modul: `.tex` kopieren, `\maxseiten` setzen und Inhalt anpassen; `build.sh` baut automatisch alle `.tex`-Dateien. Am Ende jedes Moduls verlinkt eine Seite `cheat-sheet.mdx` (mit `sidebar.order: 99`) auf das PDF.

## Neue Woche hinzufügen

1. `vorlagen` kopieren nach `../src`
2. Frontmatter anpassen (`title`, `sidebar.order: 2`, `sidebar.label`)
3. Die Sidebar aktualisiert sich automatisch (autogenerate)

## Neues Modul / Semester

In `astro.config.mjs` unter `sidebar` ergänzen:

```js
{
  label: 'Semester 1',
  items: [
    { label: 'Analysis 1', items: [{ autogenerate: { directory: 'semester-1/analysis-1' } }] },
    { label: 'Lineare Algebra 1', items: [{ autogenerate: { directory: 'semester-1/lineare-algebra-1' } }] },
  ],
},
{
  label: 'Semester 2',
  items: [ /* … */ ],
},
```

…und den Ordner `src` mit einer `index.mdx` anlegen.

## Komponenten-Spickzettel

```mdx
Inline-Mathe $x^2$, Block:
$$
\int_0^1 x^2\,dx = \tfrac13
$$

<Box typ="definition" titel="Nullstelle">…</Box>      {/* definition | satz | beispiel | bemerkung */}

<Aufgabe nr="2.1" titel="…" level="mittel">           {/* leicht | mittel | schwer */}
  Aufgabentext
  <Check client:load frage="x =" loesung={[1, 2]} />
  <Fragment slot="hinweis">…</Fragment>
  <Fragment slot="loesung">…</Fragment>
</Aufgabe>

<Transformation client:only="react" />
<PolynomExplorer client:only="react" grad={3} a={2} />
<PolynomDivision client:only="react" p="1, 2, -5, -6" q="1, 1" />
<Kennzahlen client:only="react" daten="2.7 4 7 8 10 11" einheit="cm" />
<Korrelation client:only="react" start="linear" />      {/* linear | monoton | ausreisser | u | keiner */}
<PCARotation client:only="react" />
<Stichproben client:only="react" />
<Newton client:only="react" start="hs25" />
<Gauss client:only="react" start={'1 1 1 | 6\n2 -1 1 | 3\n1 2 -1 | 2'} />   {/* inv → Inverse über (A|I) */}
<Vektoren2D client:only="react" />            {/* hs25 | hs23 | hs24 | hs22 | kubisch | sinln */}
<Ableitung client:only="react" start="poly" />          {/* x2 | x3 | poly | sqrt | sin */}
<Riemann client:only="react" start="x2" a={0} b={2} />  {/* x2 | parabel | x3 | v | sin */}
<Folge client:only="react" typ="geometrisch" a0={16} q={0.75} />
<EpsilonSchlauch client:only="react" start="quot" />    {/* quot | harm | alt | euler | grandi */}
```

Starlight-Hinweisboxen: `:::note`, `:::tip`, `:::caution`, `:::danger`, optional mit Titel `:::tip[Merkregel]`.

R-Code als Codeblock mit ` ```r `.

**Wichtig:** Innerhalb von `<Box>`, `<Aufgabe>` und `<Fragment>` vor und nach dem Markdown-Inhalt eine Leerzeile lassen, sonst werden Formeln und Listen nicht gerendert.

## Deployment

Statischer Output (`dist/`), läuft auf Cloudflare Pages, Netlify, Vercel oder GitHub Pages.
Build-Befehl `npm run build`, Output-Verzeichnis `dist`. Für die Sitemap in `astro.config.mjs` noch `site: 'https://…'` setzen.

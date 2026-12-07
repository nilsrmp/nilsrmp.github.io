# nilsrump.me

Persönliche Tool-Landingpage mit Spotlight-Suche (React, Vite, Motion).

```bash
npm install
npm run dev
```

## Konzept

Die Startseite ist eine nicht scrollbare Fläche mit interaktivem Hintergrund. In der Mitte öffnet sich die Spotlight-Suche (⌘K / Strg+K oder Klick):

- **Konverter** öffnen als eigene Seite (`#/convert/bilder`, `#/convert/dokumente`).
- **Kleine Tools** (UUID, Base64, Passwort, Farben) öffnen als Modal-Popup.
- **Prompts** werden als Markdown-Dateien aus `public/prompts` geladen.

Alles läuft im Browser; nichts wird an einen Server übertragen (Office-Konvertierung ausgenommen, siehe unten).

## Tools & Prompts erweitern

**Neues Modal-Tool:**

1. Komponente in `src/components/tools/` anlegen.
2. In `src/components/toolRegistry.tsx` registrieren.
3. In `src/lib/tools.ts` einen Eintrag (Titel, Keywords, Icon) ergänzen.

**Neuer Prompt:**

1. `.md`-Datei in `public/prompts/` ablegen.
2. Eintrag in `public/prompts/manifest.json` (`file`, `title`, `description`) ergänzen.

Tastenkürzel: ⌘K/Strg+K öffnet die Suche, ↑/↓ navigiert, ↵ öffnet, Esc schließt.

## Konverter lokal starten

`npm run dev` startet die Seite auf http://127.0.0.1:5173. Für Office-Dateien zusätzlich in einem zweiten Terminal `npm run office` starten; benötigt eine lokale LibreOffice-Installation (Details in [server/README.md](server/README.md)).

Bilder (JPG/JPEG, PNG, WebP) und PDFs werden lokal im Browser verarbeitet; bis 30 MB, 40 Megapixel bzw. 40 PDF-Seiten. Dokumente werden nur bei verfügbarem Office-Dienst übertragen. Auf GitHub Pages bleiben Office-Konvertierungen ohne separat freigegebenen Backend-Betrieb deaktiviert. Audio, Video, CSV und PDF-zu-Office sind nicht Teil dieser Version.

## Prüfung

`npm run build`, `npm run test:office`, `npm run test:browser` (einmalig `npx playwright install chromium`). Die Browsertests starten benötigte lokale Dienste bei Bedarf selbst.

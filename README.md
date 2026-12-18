# NeueWebseite

Statische Kopie der Startseite von https://ablefy.io/ – mit rotem statt grünem Farbschema.

- `index.html` – Startseite, alle Assets lokal unter `wp-content/` und `wp-includes/`
- Alle grünen Markenfarben (z. B. `#17DF87`, `#2BFF99`) wurden in CSS, HTML und SVGs (inkl. Logo) auf Rot umgestellt.

Lokal ansehen:

```bash
python3 -m http.server 8000
```

Dann http://localhost:8000 öffnen.

## Liebscher & Bracht – Payment-Seite (`liebscher-bracht-payment/`)

Statische Kopie von `https://shop.liebscher-bracht.academy/s/liebscher-bracht/trainer/payment`
(Stand: 18.12.2026), als Grundlage für Verbesserungen mit Kundentipps.

- CSS, Icon-Fonts und Zahlungsart-Icons liegen lokal unter `assets/`.
- Produktbilder (cdn.myablefy.com, S3) und Schriften (fonts.ablefy.io) werden weiterhin von dort geladen.
- Alle Skripte (Next.js, Tracking) wurden entfernt: Das Formular ist nur Optik und schickt nichts ab.
- Links auf AGB, Datenschutz, Impressum usw. zeigen auf den Live-Shop.
- `TIPPS.md`: Conversion-Tipps für den Kunden.
- `optimiert.html` hat einen eingebauten Editor (Button „Seite bearbeiten“, Code in `editor/`): Beschreibung und Banner ändern, Änderungen bleiben im Browser gespeichert, „HTML kopieren“ für den Shop-Editor.
- `optimiert.html`: Seite mit überarbeiteter Produktbeschreibung (Formular unverändert), Textblock zum Übernehmen in `optimiert-beschreibung.html`.
- `vorschau-original.png` / `vorschau-optimiert.png`: Screenshots zum Vergleich.

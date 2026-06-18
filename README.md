# Tarif-Rechner Chemie (IGBCE) - V12 (Final)

Ein interaktives Kampagnen-Tool für die Chemie-Branche, das Nicht-Mitglieder ihre potenziellen Tarifvorteile nach dem Abschluss 2026 live berechnen kann.

## Features
- **Tarifrunden (Abschluss '26):** Stufe 1 (+2,1 % ab Jan 2027), Stufe 2 (+2,4 % ab Jan 2028)
- **Dynamische Schichtlogik:** 10 % Vollkonti-, 6 % Teilkontizulage, Erschwerniszuschlä¦¾ge (Nacht 15 %, Sonntag 60 %, Feiertag 150 %)
- **Soziale Zusatzleistungen:** Visualisiert CareFlex (403,80 €/Jahr) und TEA (613,55 €/Jahr)
- **Gewerkschaftsbonus:** Monetarisierter Geldwert des exklusiven freien Tages (8 Stunden)
- **Kampagnen-CTA:** Button verlinkt direkt zu mitgliedwerden.igbce.de
- **Anonymes Analytics:** Speichert Gehaltsdaten leise in `salaries.csv`
- **PasswortgeschÃ¼tzter Admin:** UI-basiertes Passwortfeld (Standard: `igbce`)

---

## Installation & Deployment

### Option A: Docker (Empfohlen für NAS)
```bash
# 1. Container erstellen (Dockerfile muss im Ordner liegen oder manuell)
docker run --name tarif-rechner -p 3000:3000 -v $(pwd):/app node:18-alpine

# Oder einfacher: Node direkt im Container
docker run --rm -it -p 3000:3000 -v $(pwd):/app node:18-alpine sh -c "npm init -y && npm install express && node server.js"
```

### Option B: Direkt auf Node.js-Server
```bash
# 1. AbhÃ¶ngigkeiten installieren
npm install express

# 2. Server starten
node server.js

# 3. Zugriff
http://localhost:3000
```

---

## Analytics: Auswertung der CSV

Sobald du das Tool deployst, sammelt der Node.js-Server jeden Klick anonym in der Datei `salaries.csv`.

### Export Workflow
1. **File öffnen:** Die `salaries.csv` findet sich im gleichen Ordner wie `server.js`. Drag & Drop sie direkt in Excel, Numbers oder PowerBI.
2. **Spalten:** Die Datei enthält drei Spalten:
   - `timestamp`: ISO-Format (automatisch vom Server gesetzt).
   - `salary`: Das eingegebene Brutto-Monatsentgelt (anonym, keine IP/Name).
   - `shift_model`: Das gewonnene Schichtmodell (none, teilkonti, vollkonti).

### Nutzung für Kampagnen
- **Durchschnittsgehalt:** Berechne die arithmetische Mittelwert (`AVERAGE` in Excel) der `salary`-Spalte.
- **Schicht-Quote:** Nutze `COUNTIF` auf der `shift_model`-Spalte, um zu sehen, wie viele % der Nutzer in Vollkonti arbeiten.
- **Argumentation:** Mit diesen Daten kannst du im Betriebsrat sagen: *"25% der Interessenten auf unserer Kampagnen-Webseite arbeiten in Vollkonti – hier müssen wir die 10% Zulage betonen."*

---

## iPad Kiosk-Modus (Empfehlung)

Um den Rechner auf iPads bei Veranstaltungen fehlerfrei zu betreiben, nutzen wir eine **Kiosk-App**, die den Browser in einem abgesicherten, full-screen-Modus startet.

### Empfohlene App: "Kiosk - Browser in Fullscreen"
- **App Store Link:** [Kiosk bei Apple](https://apps.apple.com/app/kiosk-browser-fullscreen)
- **Vorteile:**
  - Startet die URL direkt im Fullscreen-Modus (kein MenÃ¼, keine Adressleiste).
  - Blockiert alle System-Shortcuts (Home Button, Swipe).
  - Perfekt für_tablets, die dauerhaft am selben Ort stehen.

### Einrichtung:
1. App im iPad Store installieren.
2. In der App deine URL eingeben (z.B. `http://dein-server:3000`).
3. Auf "Start" klicken – das iPad startet nun in den Kiosk-Modus.
4. **Admin-Passwort:** Um Settings zu ändern, auf "⚙️ Konfiguration" klicken und `igbce` eingeben.

---

## Konfiguration (Admin)

1. Klicke oben links auf **⚙️ Konfiguration**.
2. Gib das Passwort `igbce` ein und klicke auf "Entsperren".
3. Ändere die Tarif-Parameter (z.B. Schichtzulagen, Bonus-Stunden).
4. Klicke auf **"💾 Speichern & Anwenden"**.

⚠️ **Wichtig:** Die Einstellungen werden im Browser (`localStorage`) gespeichert. Wenn du das iPad leert (Cache), sind die Settings zurückgesetzt.

---

## Technische Details
- **Frontend:** HTML5 + Vanilla JavaScript (kein Framework, ultra-leicht)
- **Backend:** Node.js + Express (minimaler Footprint)
- **Daten:** CSV (kein SQL, kein komplexes Setup)
- **Datenschutz:** 100% anonym (keine IPs, keine Namen)

---

## Support & Credits
- **Entwickelt für:** IGBCE Kampagnen-Modul
- **Version:** V12 (Final)
- **Datum:** Juni 2026

# Protein & Kreatin

Kleine Handy-App zum täglichen Abhaken, ob du Protein und Kreatin genommen hast.

- Zwei Buttons für heute: antippen = genommen, nochmal antippen = rückgängig
- Serien (Tage am Stück) und Anzahl der letzten 30 Tage
- Kalender der letzten 8 Wochen, Tag antippen zum Nachtragen
- Funktioniert offline und lässt sich auf den Startbildschirm legen
- Daten bleiben nur auf deinem Gerät (Browser-Speicher). Über „Sicherung speichern“ / „Sicherung laden“ kannst du sie als Datei sichern oder auf ein anderes Gerät bringen.

## Auf dem Handy nutzen

Die App ist eine reine Web-App ohne Server. Sie braucht nur eine HTTPS-Adresse, z. B. über GitHub Pages:

1. Im Repo auf GitHub: **Settings → Pages → Build and deployment**
2. Source: **Deploy from a branch**, Branch auswählen (z. B. `main`), Ordner `/ (root)`, **Save**
3. Nach etwa einer Minute ist die App unter `https://<dein-name>.github.io/<repo>/` erreichbar.

Dann auf dem Handy öffnen und installieren:

- **iPhone (Safari):** Teilen-Symbol → **Zum Home-Bildschirm**
- **Android (Chrome):** Menü ⋮ → **App installieren** bzw. **Zum Startbildschirm hinzufügen**

## Lokal ausprobieren

```sh
python3 -m http.server 8000
```

Dann <http://localhost:8000> öffnen.

## Dateien

| Datei | Inhalt |
| --- | --- |
| `index.html` | Oberfläche |
| `style.css` | Aussehen, hell und dunkel |
| `app.js` | Logik: abhaken, Serien, Kalender, Sicherung |
| `sw.js` | Service Worker für den Offline-Betrieb |
| `manifest.webmanifest` | App-Name und Icons für die Installation |
| `icons/` | App-Icons |

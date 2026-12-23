# hexwander

hexwander ist ein spielbares Brettspiel im Neon-Look mit 2-Spieler- und Bot-Modus, sechseckigen Feldern, editierbaren Spielernamen und den Sonderregeln Käse, Herz und Plusfelder.

## Starten

Öffne `index.html` direkt im Browser oder starte einen kleinen lokalen Server:

```bash
python3 -m http.server 8000
```

Danach `http://localhost:8000` öffnen. Es werden keine Abhängigkeiten oder Build-Schritte benötigt.

## Handy und PWA

Die Seite ist für schmale Bildschirme optimiert: Brett und Würfel stehen oben, die Spielsteuerung direkt darunter und die Achievements weiter unten. Buttons und Auswahlfelder haben touchfreundliche Mindestgrößen.

Nach dem erstmaligen Laden auf einem HTTPS-Hosting kann die Seite über den Browser als App zum Startbildschirm hinzugefügt werden. Der Service Worker speichert das Spiel lokal für die Offline-Nutzung. Für die Handy-Nutzung ist ein HTTPS-Hosting erforderlich; das Repository erzeugt keinen öffentlichen Spiel-Link automatisch.

## Menüs und Rendering

Die Oberfläche hat eine neonfarbene linke Menüleiste mit **Spielen, Erfolge, Regeln, Einstellungen und Credits**. Erfolge, Regeln, Einstellungen und Credits füllen beim Öffnen den gesamten Inhaltsbereich. Im Spielmodus bleiben oben nur Namen, Leben, Würfel und Brett; Protokoll und weitere Controls stehen beim Herunterscrollen darunter.

Innerhalb der Achievements sind **Bots und Belohnungen** als Browser-Tabs umgesetzt. Die Belohnungen enthalten zusätzlich die Kategorie **Würfelskins**. Gesperrte Belohnungen und Skins zeigen bewusst nur `???`, Icon und Farbe bleiben verborgen. Bei Belohnungen bleiben Anforderungen und Fortschritt sichtbar, bei Skins ihre Zeitanforderungen und besten Bot-Zeiten. **Credits** ist ein eigener, sichtbarer Tab direkt unter **Einstellungen** in der linken Menüleiste. Der strukturierte Credits-Tab enthält das Schulprojekt, den Mistral-Hinweis, den YouTube-Kanal `@jonky-h` und den GD-Namen `Hansludwig10`; alle Credits-Texte werden in die ausgewählte Sprache übersetzt.

Gespeicherte Spielernamen werden lokal unter `hexwander-player-names-v1` abgelegt und bei Neustarts sowie neuen Runden wiederverwendet, bis du sie erneut änderst.

Achievements, Settings und Regeln werden erst beim Öffnen initialisiert. Geschlossene Menüs werden bei Spielupdates nicht neu gerendert; die Fortschrittsanzeige bleibt trotzdem aktuell. Das Rendering verzichtet auf aufwendige Backdrop-Blur-Effekte für eine stabilere Darstellung auf Handys.

## Feldaufbau

Das Brett hat 27 sechseckige Felder in einem lückenlosen, regelmäßigen Bienenwabenmuster mit 7 versetzten Reihen (4–3–4–5–4–3–4):

- 4 Käsefelder
- 3 Herzfelder
- 4 Plusfelder
- 2 Startfelder: Start rot und Start blau
- 14 normale Felder

Das Brett ist quadratisch. Die Bewegung erfolgt über sechs Hexgrid-Richtungen; am Rand wird auf der gegenüberliegenden Seite weitergemacht, wie in einem Loop.

Alle Hexagons sind hellblau umrandet. Spielerfiguren stehen mittig und vergrößert auf ihrem Feld. Die Leben werden groß oben und unten angezeigt; bei Leben_plus/minus gibt es eine Animation.

## Regeln

- Greg startet auf Start rot, Rupert auf Start blau. Namen können während des Spiels editiert und mit **„Name speichern“** übernommen werden.
- Beide starten mit 3 Leben und können bis zu 3 Extra-Herzen sammeln, also maximal 6 Leben.
- Pro Zug wird 1 Würfel geworfen. Die Zahl wählt die Richtung und die aktive Figur geht genau 1 Feld: 1 ↖ (oben links), 2 ↗ (oben rechts), 3 → (rechts), 4 ↘ (unten rechts), 5 ↙ (unten links), 6 ← (links). Geht die Richtung aus dem Brett hinaus, erscheint die Figur auf dem passenden Feld am gegenüberliegenden Rand.
- Herzfelder geben ein Leben zurück. Sind alle 3 Basis-Leben voll, wird stattdessen ein Extra-Herz gesichert.
- Käsefelder kosten ein Leben und schicken die Figur zurück zu ihrem eigenen Start. Bei 0 Leben gewinnt der andere Spieler.
- Auf einem Plusfeld wird Käse oder Herz gewählt. Die Wirkung tritt erst beim nächsten Betreten ein; danach wird das Feld wieder zu einem Plusfeld.
- Wenn ein Spieler zwei Mal hintereinander die gleiche Zahl würfelt, leuchten die Käsefelder standardmäßig. Die Hervorhebung kann in den Einstellungen ausgestellt werden; die Felder bleiben anklickbar. Nach dem Anklicken leuchten die leeren Felder; der Käse wird animiert auf das gewählte Feld bewegt. Die Auswahl kann zurückgesetzt oder auf ein anderes Käsefeld gewechselt werden. Der Name des aktiven Spielers leuchtet und steht groß unten.
- Standardmäßig dreht sich das Brett nach dem Ziehen im 2-Spieler-Modus um 180°; Buchstaben und Symbole bleiben aufrecht. Ziehen und Drehen erfolgen nacheinander. Die Drehung kann für beide Modi in den Einstellungen an oder aus gestellt werden.

## Bot-Modus

- Im Spielmodus „Gegen Bot“ spielt der Bot automatisch.
- In Bot-Modus steht der menschliche Spieler immer groß unten, der Bot oben. Das Brett startet so ausgerichtet, dass der menschliche Spieler auch auf dem Brett unten steht.
- Das Brett dreht sich im Bot-Modus standardmäßig nicht; diese Drehung kann in den Einstellungen aktiviert werden.
- Vor dem Start wählst du **rot**, **blau** oder **zufällig**. Bei „Zufällig“ wird die Farbe gelost.
- Der Bot würfelt, wählt Plusfelder und verschiebt bei Doppelwurf automatisch Käse.
- **Level 1:** komplett zufällige Entscheidungen.
- **Level 2:** Käse wird möglichst nah am Gegner platziert.
- **Level 3:** Wählt die beste sichere Entscheidung: Käse auf direkt erreichbaren Feldern des Bots wird entfernt, direkt erreichbare Ziele werden vermieden und Käse wird möglichst nah am Gegner platziert. Bei Plusfeldern wählt der Bot Herz.

## Achievements und 15 Bots

- Im Bot-Modus stehen 15 Bots zur Auswahl. Ihre KI-Level wechseln zwischen Level 1, 2 und 3.
- Bot 1 ist zunächst verfügbar. Um Bot 2 freizuschalten, besiege Bot 1 **10-mal als Rot und 10-mal als Blau**. Dieselbe Regel gilt für jeden folgenden Bot.
- Siege werden pro Bot und deiner tatsächlichen Spielerfarbe gezählt; bei „Zufällig“ wird die geloste Farbe verwendet. Ein Sieg wird pro Runde nur einmal gezählt. Niederlagen setzen die aktuelle Serie zurück, Bestserien bleiben gespeichert.
- Für kosmetische Belohnungen zählen **aufeinanderfolgende Siege gegen den im Detail angezeigten Bot in der ebenfalls angezeigten Farbe**. Alle Styles einer Kategorie haben dieselbe Serienlänge: Hintergründe **5**, Spieler-Effekte **4**, +-Felder **3**, Käsefelder **2** und Herzfelder **1** Siege in Folge. Beispielsweise wird „Pulse“ durch vier Siege in Folge gegen Bot 3 mit Blau freigeschaltet.
- Zusätzlich gibt es fünf **Marathon-Achievements** für ein einzelnes langes Spiel, unabhängig von der Farbe: **100 Züge** schalten Herzfelder, **200** Käsefelder, **300** +-Felder, **400** Spieler-Effekte und **500** Hintergründe frei – auch bei mehr als diesen Werten. Der längste Spielstand wird gespeichert; die bisherigen Sieg-Serien bleiben als anderer Freischaltweg erhalten.
- Neue Achievements und Belohnungen erscheinen als macOS-ähnliches Benachrichtungs-Banner **unten rechts** und blenden sich automatisch aus. Der Button **„Zu den Erfolgen“** im Banner öffnet direkt die Achievements-Ansicht.
- Der Katalog enthält 40 Belohnungen: acht pro Kategorie, davon 35 freischaltbar. Unter dem Spielfeld stehen die Kategorien als Tabs und die Belohnungen in einem strukturierten Raster. Gesperrte Karten und Details zeigen `???` statt Name, Icon und Farbe, aber weiterhin Bot-, Farb-, Serien- und Marathon-Anforderungen mit Fortschritt; freigeschaltete Belohnungen können aktiviert werden.
- Alle Bots haben rote/blaue Fortschrittsbalken, Prozentwerte und eine Gesamtfortschrittsanzeige.
- Achievements, Sieg-Serien, längster Spielstand, beste Bot-Sieg-Zeiten und ausgewählte Belohnungen werden lokal unter `hexwander-achievements-v1` gespeichert. Das Zurücksetzen der Einstellungen löscht sie nicht.

## Einstellungen

Über **Einstellungen** in der Menüleiste kannst du folgende Optionen anpassen. Credits ist separat direkt darunter in der Menüleiste erreichbar:

- **Textgröße:** klein, mittel oder groß.
- **UI-Größe:** kompakt, normal oder groß; verändert Layout, Brett und Abstände.
- **Profilbilder:** für beide Spieler als PNG, JPEG, GIF oder WebP hochladen (maximal 1 MB pro Bild). Bilder werden lokal im Browser gespeichert und in Spieler Cards, Lebensanzeigen und auf den Spielfiguren angezeigt.
- **Brettdrehung:** separat für den 2-Spieler-Modus und den Bot-Modus an oder aus. Standardmäßig ist die Drehung im 2-Spieler-Modus an und im Bot-Modus aus.
- **Käse-Hervorhebung:** schaltet das Leuchten der Käsefelder während der Auswahl an oder aus. Die Felder bleiben auch ohne Hervorhebung anklickbar.
- **Würfel-Design:** Das vollständige Brett in den Einstellungen dient als interaktive Vorschau. Würfel und Käse-Überspring-Button lassen sich mit dem Cursor ziehen; der untere Griff skaliert und der obere Griff dreht. Die numerischen Positionen, Größen und Winkel werden lokal gespeichert.
- **Würfel-Skins:** Die Kategorie liegt innerhalb von **Rewards** und ist über den Button in den Einstellungen erreichbar. **Standard** ist immer verfügbar. **Neon** erfordert Siege über Bot 2 innerhalb von **2:00 pro Bot**, **Gold** Siege über Bot 6 innerhalb von **1:50 pro Bot** und **Neon (editierbar)** Siege über Bot 10 innerhalb von **1:00 pro Bot**. „Über Bot X“ bedeutet dabei alle Bots mit einer höheren ID. Die schnellste Sieg-Zeit pro Bot wird lokal gespeichert; editierbares Neon bietet Farb- und Stärkeeinstellungen.

Einstellungen und Profilbilder werden lokal im Browser gespeichert, sofern der Browser diesen Speicher erlaubt.

## Tests

Mit Node.js 18 oder neuer:

```bash
npm test
```

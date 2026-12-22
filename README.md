# hexwander

hexwander ist ein spielbares Brettspiel im Neon-Look mit 2-Spieler- und Bot-Modus, sechseckigen Feldern, editierbaren Spielernamen und den Sonderregeln Käse, Herz und Plusfelder.

## Starten

Öffne `index.html` direkt im Browser oder starte einen kleinen lokalen Server:

```bash
python3 -m http.server 8000
```

Danach `http://localhost:8000` öffnen. Es werden keine Abhängigkeiten oder Build-Schritte benötigt.

## Feldaufbau

Das Brett hat 27 sechseckige Felder in einem lückenlosen, regelmäßigen Bienenwabenmuster mit 7 versetzten Reihen (4–3–4–5–4–3–4):

- 4 Käsefelder
- 3 Herzfelder
- 4 Plusfelder
- 2 Startfelder: Start rot und Start blau
- 14 normale Felder

Das Brett ist quadratisch. Der Track ist geschlossen. Wenn ein Zug über das letzte Feld hinausgeht, erscheint die Figur auf der anderen Seite.

Alle Hexagons sind hellblau umrandet. Spielerfiguren stehen mittig und vergrößert auf ihrem Feld. Die Leben werden groß oben und unten angezeigt; bei Leben_plus/minus gibt es eine Animation.

## Regeln

- Greg startet auf Start rot, Rupert auf Start blau. Namen können während des Spiels editiert und mit **„Name speichern“** übernommen werden.
- Beide starten mit 3 Leben und können bis zu 3 Extra-Herzen sammeln, also maximal 6 Leben.
- Pro Zug wird 1 Würfel geworfen und die aktive Figur geht genau 1 Feld auf dem geschlossenen Hexagon-Track.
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
- **Level 3:** Wählt die beste sichere Entscheidung: Käse auf dem nächsten Feld des Bots wird entfernt, Ziele in den nächsten drei eigenen Feldern werden vermieden und Käse wird möglichst nah vor dem Gegner platziert. Bei Plusfeldern wählt der Bot Herz.

## Einstellungen

Über **Einstellungen** im Kopfbereich kannst du folgende Optionen anpassen:

- **Textgröße:** klein, mittel oder groß.
- **UI-Größe:** kompakt, normal oder groß; verändert Layout, Brett und Abstände.
- **Profilbilder:** für beide Spieler als PNG, JPEG, GIF oder WebP hochladen (maximal 1 MB pro Bild). Bilder werden lokal im Browser gespeichert und in Spieler Cards, Lebensanzeigen und auf den Spielfiguren angezeigt.
- **Brettdrehung:** separat für den 2-Spieler-Modus und den Bot-Modus an oder aus. Standardmäßig ist die Drehung im 2-Spieler-Modus an und im Bot-Modus aus.
- **Käse-Hervorhebung:** schaltet das Leuchten der Käsefelder während der Auswahl an oder aus. Die Felder bleiben auch ohne Hervorhebung anklickbar.

Einstellungen und Profilbilder werden lokal im Browser gespeichert, sofern der Browser diesen Speicher erlaubt.

## Tests

Mit Node.js 18 oder neuer:

```bash
npm test
```

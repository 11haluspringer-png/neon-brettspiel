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

- Greg startet auf Start rot, Rupert auf Start blau. Namen können während des Spiels editiert werden.
- Beide starten mit 3 Leben und können bis zu 3 Extra-Herzen sammeln, also maximal 6 Leben.
- Pro Zug wird 1 Würfel geworfen und die aktive Figur geht genau 1 Feld auf dem geschlossenen Hexagon-Track.
- Herzfelder geben ein Leben zurück. Sind alle 3 Basis-Leben voll, wird stattdessen ein Extra-Herz gesichert.
- Käsefelder kosten ein Leben und schicken die Figur zurück zu ihrem eigenen Start. Bei 0 Leben gewinnt der andere Spieler.
- Auf einem Plusfeld wird Käse oder Herz gewählt. Die Wirkung tritt erst beim nächsten Betreten ein; danach wird das Feld wieder zu einem Plusfeld.
- Wenn ein Spieler zwei Mal hintereinander die gleiche Zahl würfelt, leuchten die Käsefelder. Nach dem Anklicken leuchten die leeren Felder; der Käse wird animiert auf das gewählte Feld bewegt. Die Auswahl kann zurückgesetzt oder auf ein anderes Käsefeld gewechselt werden. Der Name des aktiven Spielers leuchtet und steht groß unten.
- Nach dem Ziehen dreht sich das gesamte Brett um 180°; Buchstaben und Symbole bleiben aufrecht. Ziehen und Drehen erfolgen nacheinander.

## Bot-Modus

- Im Spielmodus „Gegen Bot“ spielt der Bot automatisch.
- In Bot-Modus steht der menschliche Spieler immer groß unten, der Bot oben. Das Brett startet so ausgerichtet, dass der menschliche Spieler auch auf dem Brett unten steht.
- Das Brett dreht sich im Bot-Modus nicht.
- Vor dem Start wählst du **rot**, **blau** oder **zufällig**. Bei „Zufällig“ wird die Farbe gelost.
- Der Bot würfelt, wählt Plusfelder und verschiebt bei Doppelwurf automatisch Käse.
- **Level 1:** komplett zufällige Entscheidungen.
- **Level 2:** Käse wird möglichst nah am Gegner platziert.
- **Level 3:** Wählt die beste sichere Entscheidung: Käse auf dem nächsten Feld des Bots wird entfernt, Ziele in den nächsten drei eigenen Feldern werden vermieden und Käse wird möglichst nah vor dem Gegner platziert. Bei Plusfeldern wählt der Bot Herz.

## Tests

Mit Node.js 18 oder neuer:

```bash
npm test
```

# neon-brettspiel

Ein spielbares 2-Spieler-Brettspiel im Neon-Look mit sechseckigen Feldern, editierbaren Spielernamen und den Sonderregeln Käse, Herz, Plusfelder und Brettdrehung.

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

Der Track ist geschlossen. Wenn ein Zug über das letzte Feld hinausgeht, erscheint die Figur auf der anderen Seite.

Alle Hexagons sind hellblau umrandet. Spielerfiguren stehen mittig und vergrößert auf ihrem Feld. Die Leben werden groß oben und unten angezeigt; bei Leben_plus/minus gibt es eine Animation.

## Regeln

- Greg startet auf Start rot, Rupert auf Start blau. Namen können während des Spiels editiert werden.
- Beide starten mit 3 Leben und können bis zu 3 Extra-Herzen sammeln, also maximal 6 Leben.
- Pro Zug wird 1 Würfel geworfen und die aktive Figur geht genau 1 Feld auf dem geschlossenen Hexagon-Track.
- Herzfelder geben ein Leben zurück. Sind alle 3 Basis-Leben voll, wird stattdessen ein Extra-Herz gesichert.
- Käsefelder kosten ein Leben und schicken die Figur zurück zu ihrem eigenen Start. Bei 0 Leben gewinnt der andere Spieler.
- Auf einem Plusfeld wird Käse oder Herz gewählt. Die Wirkung tritt erst beim nächsten Betreten ein; danach wird das Feld wieder zu einem Plusfeld.
- Wenn ein Spieler zwei Mal hintereinander die gleiche Zahl würfelt, leuchten die Käsefelder. Nach dem Anklicken leuchten die leeren Felder; der Käse wird animiert auf das gewählte Feld bewegt.
- Nach dem Ziehen dreht sich das gesamte Brett um 180°; Buchstaben und Symbole bleiben aufrecht. Ziehen und Drehen erfolgen nacheinander.

## Tests

Mit Node.js 18 oder neuer:

```bash
npm test
```

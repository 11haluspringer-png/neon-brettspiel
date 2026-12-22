# neon-brettspiel

Ein spielbares 2-Spieler-Brettspiel im Neon-Look mit sechseckigen Feldern, editierbaren Spielernamen und den Sonderregeln Käse, Herz, Plusfelder und Brettdrehung.

## Starten

Öffne `index.html` direkt im Browser oder starte einen kleinen lokalen Server:

```bash
python3 -m http.server 8000
```

Danach `http://localhost:8000` öffnen. Es werden keine Abhängigkeiten oder Build-Schritte benötigt.

## Feldaufbau

Das Brett hat 27 sechseckige Felder in einem regelmäßigen Bienenwabenmuster mit 7 versetzten Reihen (4–3–4–5–4–3–4):

- 4 Käsefelder
- 3 Herzfelder
- 4 Plusfelder
- 2 Startfelder: Start rot und Start blau
- 14 normale Felder

Der Track ist geschlossen. Wenn ein Zug über das letzte Feld hinausgeht, erscheint die Figur auf der anderen Seite.

Die hellblauen Linien verlaufen nur zwischen den Hexagons, niemals innerhalb eines Feldes. Spielerfiguren stehen mittig und vergrößert auf ihrem Feld.

## Regeln

- Greg startet auf Start rot, Rupert auf Start blau. Namen können während des Spiels editiert werden.
- Beide starten mit 3 Leben und können bis zu 3 Extra-Herzen sammeln, also maximal 6 Leben.
- Pro Zug wird 1 Würfel geworfen und die aktive Figur geht genau 1 Feld auf dem geschlossenen Hexagon-Track.
- Herzfelder geben ein Leben zurück. Sind alle 3 Basis-Leben voll, wird stattdessen ein Extra-Herz gesichert.
- Käsefelder kosten ein Leben und schicken die Figur zurück zu ihrem eigenen Start. Bei 0 Leben gewinnt der andere Spieler.
- Auf einem Plusfeld wird Käse oder Herz gewählt. Die Wirkung tritt erst beim nächsten Betreten ein; danach wird das Feld wieder zu einem Plusfeld.
- Nach jedem abgeschlossenen Zug dreht sich das gesamte Brett um 180°; Buchstaben und Symbole bleiben aufrecht.

## Tests

Mit Node.js 18 oder neuer:

```bash
npm test
```

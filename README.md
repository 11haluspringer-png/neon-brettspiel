# neon-brettspiel

Ein spielbares 2-Spieler-Brettspiel im Neon-Look mit sechseckigen Feldern, editierbaren Spielernamen und den Sonderregeln Käse, Herz, Plusfelder, Dreifachwürfen und Brettdrehung.

## Starten

Öffne `index.html` direkt im Browser oder starte einen kleinen lokalen Server:

```bash
python3 -m http.server 8000
```

Danach `http://localhost:8000` öffnen. Es werden keine Abhängigkeiten oder Build-Schritte benötigt.

## Feldaufbau

Das Brett hat 27 sechseckige Felder in 7 versetzten Reihen (4–3–4–5–4–3–4):

- 4 Käsefelder
- 3 Herzfelder
- 4 Plusfelder
- 2 Startfelder: Start rot und Start blau
- 14 normale Felder

Der Track ist geschlossen. Wenn ein Zug über das letzte Feld hinausgeht, erscheint die Figur auf der anderen Seite.

## Regeln

- Greg startet auf Start rot, Rupert auf Start blau. Namen können während des Spiels editiert werden.
- Beide starten mit 3 Leben und können bis zu 3 Extra-Herzen sammeln, also maximal 6 Leben.
- Pro Zug bewegt sich die aktive Figur genau 1 Feld auf dem geschlossenen Hexagon-Track. Die 3 Würfel bestimmen die Dreifach-Regel.
- Herzfelder geben ein Leben zurück. Sind alle 3 Basis-Leben voll, wird stattdessen ein Extra-Herz gesichert.
- Käsefelder kosten ein Leben und schicken die Figur zurück zu ihrem eigenen Start. Bei 0 Leben gewinnt der andere Spieler.
- Auf einem Plusfeld wird Käse oder Herz gewählt. Die Wirkung tritt erst beim nächsten Betreten ein; danach wird das Feld wieder zu einem Plusfeld.
- Bei drei gleichen Würfeln kann ein Käsefeld auf ein anderes Feld versetzt werden. Start-, Plus- und besetzte Felder sowie bestehende Käsefelder sind als Ziel geschützt.
- Nach jedem abgeschlossenen Zug dreht sich das gesamte Brett um 180°.

## Tests

Mit Node.js 18 oder neuer:

```bash
npm test
```

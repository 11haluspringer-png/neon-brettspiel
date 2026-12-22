# neon-brettspiel

Ein spielbares 2-Spieler-Brettspiel im Neon-Look mit runden Track, editierbaren Spielernamen und den Sonderregeln Käse, Herz, Plusfelder, Dreifachwürfen und Brettdrehung.

## Starten

Öffne `index.html` direkt im Browser oder starte einen kleinen lokalen Server:

```bash
python3 -m http.server 8000
```

Danach `http://localhost:8000` öffnen. Es werden keine Abhängigkeiten oder Build-Schritte benötigt.

## Feldaufbau

Das Brett hat 21 Felder:

- 1 Startfeld
- 4 Herzfelder
- 4 Käsefelder
- 3 Plusfelder
- 9 neutrale Felder

## Regeln

- Spieler 1 ist standardmäßig Greg (rot), Spieler 2 Rupert (blau). Namen können während des Spiels editiert werden.
- Beide starten mit 3 Leben und können bis zu 3 Extra-Herzen sammeln, also maximal 6 Leben.
- Pro Zug werden 3 Würfel geworfen. Ihre Summe bewegt die aktive Figur auf dem runden Track; am Rand wird umgebrochen.
- Herzfelder geben ein Leben zurück. Sind alle 3 Basis-Leben voll, wird stattdessen ein Extra-Herz gesichert.
- Käsefelder kosten ein Leben und schicken die Figur zurück zum Start. Bei 0 Leben gewinnt der andere Spieler.
- Auf einem Plusfeld wird Käse oder Herz gewählt. Die Wirkung tritt erst beim nächsten Betreten ein; danach wird das Feld wieder zu einem Plusfeld.
- Bei drei gleichen Würfeln kann ein Käsefeld auf ein anderes Feld versetzt werden. Start-, Plus- und besetzte Felder sowie bestehende Käsefelder sind als Ziel geschützt.
- Pro Zug kann eine Spielerkarte gezogen werden. Dabei dreht sich das gesamte Brett um 180°.

## Tests

Mit Node.js 18 oder neuer:

```bash
npm test
```

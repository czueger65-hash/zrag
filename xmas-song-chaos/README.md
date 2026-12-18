# Xmas Song Chaos

Browser-Spiel: Eine Blaskapelle mit fünf Musikern spielt gemeinfreie Weihnachtslieder – bis das Chaos ausbricht.

`index.html` im Browser öffnen. Keine Abhängigkeiten; alle Klänge werden mit der Web Audio API live erzeugt.

## Die Kapelle

| Nr. | Musiker | Instrument | Rolle im Arrangement |
|-----|---------|-----------|----------------------|
| 1 | Flurina | Flöte | Melodie eine Oktave höher |
| 2 | Toni | Trompete | Melodie |
| 3 | Sepp | Sousaphon | Bass (Grundton/Quinte, „Um“) |
| 4 | Pia | Posaune | Nachschläge („Pa“) bzw. zweite Stimme bei Choralsätzen |
| 5 | Ruedi | Trommel | Rhythmus mit Wirbel am Liedende |

## Lieder

Jingle Bells · Stille Nacht · O Tannenbaum · We Wish You a Merry Christmas · Deck the Halls · Joy to the World (alle gemeinfrei, Endlosschleife).

## Modi

**Konzert**
- Lied wählen, Tempo 50–150 %.
- Musiker antippen (oder Taste 1–5) = stummschalten.
- Unfug pro Musiker: Falsche Töne, Aus dem Takt, Falsche Tonart, Falsches Lied, Eingeschlafen (Trommel: Wildes Getrommel statt falscher Töne, keine Tonart).
- Chaos-Automatik (0–100 %): Musiker stiften zufällig für 2–4 Takte Unfug; ab 50 % gerät auch das Tempo ausser Kontrolle. „Alle zur Ordnung!“ beendet jeden Unfug, „Totales Chaos“ lässt alle gleichzeitig danebenspielen.

**Wer spielt falsch?**
- Ein zufälliger Musiker sabotiert ein zufälliges Lied. Verdächtige stummschalten, dann den Schuldigen antippen („Der war's!“ oder Taste 1–5).
- Einfach: einschlafen, falsches Lied, völlig falsche Tonart. Mittel: falsche Töne, Halb-/Ganzton daneben, deutlich zu spät, falsches Lied. Hart: vereinzelte Halbtonfehler, leicht verschleppt, Halbton daneben.
- Richtig = Tusch, falsch = traurige Posaune. Treffer und Runden werden im Browser gespeichert.

Tasten: Leertaste = Abspielen/Stopp, 1–5 = Musiker, N = neue Runde.

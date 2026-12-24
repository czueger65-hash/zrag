# Xmas Song Chaos

Browser-Spiel: Eine Blaskapelle mit fünf Musikern, zwei Sängern und vier Katzen musiziert gemeinfreie Weihnachtslieder – bis das Chaos ausbricht.

`index.html` im Browser öffnen. Keine Abhängigkeiten; alle Klänge werden mit der Web Audio API live erzeugt.

## Die Kapelle

| Nr. | Musiker | Instrument | Rolle im Arrangement |
|-----|---------|-----------|----------------------|
| 1 | Vreni | Gesang (Alt) | Zweite Stimme unter der Melodie |
| 2 | Flurina | Flöte | Melodie eine Oktave höher |
| 3 | Toni | Trompete | Melodie |
| 4 | Sepp | Sousaphon | Bass (Grundton/Quinte, „Um“) |
| 5 | Pia | Posaune | Nachschläge („Pa“) bzw. zweite Stimme bei Choralsätzen |
| 6 | Ruedi | Trommel | Rhythmus mit Wirbel am Liedende |
| 7 | Bruno | Gesang (Bariton) | Melodie eine Oktave tiefer |
| L | Luna | Bengalkatze | Melodie eine Oktave höher |
| C | Cleo | Bengalkatze | Zweite Stimme (wie Vreni) eine Oktave höher, helle Stimme |
| M | Maxx | Maine Coon, grau | Melodie in Originallage, tiefe Stimme, gurrt auf langen Noten („mrrrau“) |
| T | Teena | Maine Coon, orange-weiss-beige-schwarz | Oberstimme (Akkordton über der Melodie), zirpt auf kurzen Noten („mrp“) |

Die vier Katzen sitzen vorne auf der Bühne, alle mit Weihnachtsmütze. Ihre Stimmen entstehen per Formant-Synthese im Browser (kurze Noten „la“, lange „miau“); jede lässt sich einzeln stummschalten und mit Unfug belegen.

Die Stimmen singen den echten (gemeinfreien) Liedtext: die deutschen Lieder auf Deutsch, die englischen auf Englisch. Der Text läuft unter der Bühne mit, das aktuelle Wort ist hervorgehoben.

### Gesang neu rendern

Der Gesang liegt als vorgerenderte Spuren in `voices/<Lied>-<al|ba>.mp3` (Lied = Index in `SONGS`). Erzeugt werden sie mit:

```
apt-get install espeak-ng mbrola mbrola-de6 mbrola-de7 mbrola-us1 mbrola-us2 mbrola-br3 mbrola-br4 mbrola-it3 mbrola-it4 mbrola-nl2 mbrola-nl3 ffmpeg
pip install numpy
python3 tools/sing.py
```

`tools/sing.py` liest Noten und Liedtexte über `tools/dump-notes.js` (Node + Playwright) direkt aus `index.html`, zerlegt jedes Wort mit espeak-ng in Phoneme, legt die Silben auf die Noten (Tonhöhe der Note, Vibrato, Melismen mit `_`) und lässt MBROLA singen (Alt: de7/us1/br4/it4/nl3, Bariton: de6/us2/br3/it3/nl2). Nach jeder Änderung an Melodie, Liedtext oder Tempo eines Liedes neu rendern.

Im Spiel wird jede Silbe einzeln aus der Spur abgespielt, deshalb funktionieren Tempo und Unfug (Tonart, falsche Töne, zu spät, falsches Lied) auch beim Gesang. Die Spuren werden per `fetch` geladen: Wird `index.html` direkt als Datei geöffnet (ohne Webserver), singen die Stimmen ersatzweise nur Vokale.

## Lieder

Alle Melodien gemeinfrei (ausser der eigenen Wiehnachts-Gugge), in Endlosschleife, jeweils erste Strophe:

- **Deutsch:** Stille Nacht · O Tannenbaum · Ihr Kinderlein kommet · O du fröhliche · Leise rieselt der Schnee · Alle Jahre wieder · Kling, Glöckchen · Morgen kommt der Weihnachtsmann · Schneewalzer
- **Englisch:** Jingle Bells · We Wish You a Merry Christmas · Deck the Halls · Joy to the World · God Rest Ye Merry Gentlemen · Away in a Manger
- **Brasilianisch:** Bate o Sino – die brasilianische Fassung von „Jingle Bells“ (Text Evaldo Rui), als Samba arrangiert: Surdo-artiger Bass, Tamborim-Rhythmus auf der Trommel, synkopierte Posaune. Gesungen auf Portugiesisch (MBROLA br4/br3). Bei diesem Lied tragen die Katzen grün-gelbe Mützen mit blauem Bommel.

- **Nationalhymnen:** Hino Nacional Brasileiro · Schweizerpsalm · Il Canto degli Italiani · Wilhelmus · Land der Berge, Land am Strome · God Save the King. Jeweils die erste Strophe in Landessprache (Gesang: MBROLA br4/br3, de7/de6, it4/it3, nl3/nl2, us1/us2). Während einer Hymne schwenkt eine Katze die Landesfahne: Teena (Brasilien), Maxx (Schweiz), Luna (Italien, Grossbritannien), Cleo (Niederlande, Österreich). Notensätze: Brasilien nach `samuelsantanaoficial/LilyPond`, Schweiz nach `cellist/Lilypond-Sheet-Music`, Italien und Österreich nach den LilyPond-Sätzen der englischen Wikipedia, Wilhelmus nach einer ABC-Vorlage, God Save the King traditionell. Die Akkorde wurden aus Melodie (und, wo vorhanden, Bass) abgeleitet; Schweiz und Grossbritannien von Hand.

- **Oper:** La donna è mobile (Verdi, „Rigoletto“, 1851; Text F. M. Piave) – erste Strophe auf Italienisch, Melodie und Akkorde nach `SBurrell23/Sheets`.

- **Guggenmusig:** Wiehnachts-Gugge – eigene Komposition für dieses Spiel im Stil einer Schweizer Guggenmusig (Fasnacht), Text auf Schweizerdeutsch, F-Dur, 126 Schläge pro Minute. Arrangement: Trompete und Posaune schmettern die Melodie im Oktavabstand, das Sousaphon stampft auf jeden Schlag, die Trommel spielt Pauke auf jedem Schlag mit Schnarre und grossem Becken zu Beginn jedes Teils. Das Blech spielt lauter und absichtlich leicht schräg. Während des Lieds fallen Räppli (bunte Konfetti) über die Bühne.

Die deutschen Neuzugänge folgen den gemeinfreien Notensätzen der Musikpiraten (`public-domain-season-songs`), „God Rest Ye Merry Gentlemen“ und „Away in a Manger“ (Melodie W. J. Kirkpatrick) den Sätzen aus `bbloomf/christmas-carols`; die Akkorde dieser beiden sind aus der Bassstimme abgeleitet. Bei „Morgen kommt der Weihnachtsmann“ wird der Originaltext von Hoffmann von Fallersleben gesungen. Der **Schneewalzer** von Thomas Koschat (1845–1914) folgt dem ABC-Satz von John Chambers (2018, über `syntithenai/abc2book`): beide Teile mit Wiederholung und erster/zweiter Klammer, ohne die zwei Einleitungstakte. Als Walzer im 3/4-Takt mit Humtata-Begleitung (Sousaphon auf 1, Posaune und Trommel auf 2 und 3). Da der Walzer instrumental überliefert ist, singen Vreni und Bruno einen eigenen Text für dieses Spiel. Dazu tanzen die Katzen paarweise Walzer (Luna mit Cleo, Maxx mit Teena): Pfote in Pfote drehen sie sich eine halbe Drehung pro Takt, heben sich auf Zwei und Drei und ziehen dabei im grossen Kreis über die Bühne; wer vorne ist, steht auch im Bild vorne.

Die Liedauswahl ist eine nach Sprache gruppierte Auswahlliste; ‹ und › blättern zum vorherigen bzw. nächsten Lied.

Zusätzlich: **Peace on This Christmas** – eigener Song von Chrizzz, erstellt mit Suno (`songs/peace-on-this-christmas.mp3`, 2:38, 6/8-Takt, 100 punktierte Viertel pro Minute). Er wird als fertige Aufnahme abgespielt; die Kapelle bewegt sich im Takt, der Liedtext steht vollständig unter der Bühne. Stummschalten und Unfug pro Musiker wirken hier nicht; die Chaos-Automatik lässt stattdessen die Aufnahme leiern oder rasen, kurz aussetzen, zurückspringen, und ab und zu spielt ein Musiker ein anderes Lied dazwischen. Im Ratespiel kommt der Song nicht vor. Während der Song läuft, rücken die vier Katzen zusammen, halten Pfötchen, wiegen sich gemeinsam im Takt, und kleine Herzen steigen auf.

Urheberrechtlich geschützte Lieder (z. B. „White Christmas“, „Last Christmas“) werden bewusst nicht aufgenommen.

## Wetter, Tageszeit und Promille

Die Regler gelten in beiden Modi und werden gespeichert.

**Wetter** (0–120 %): Schön und ruhig · Leichter Schneefall · Schneegestöber · Sturm · Orkan · Sintflut.
- Bild: Schneemenge und Windrichtung der Flocken, Wolken verdecken Sonne, Mond und Sterne, Bäume biegen sich, Kaminrauch weht seitwärts. Die Musiker neigen sich im Wind; im Orkan fliegen bei starken Böen die Mützen.
- Ton: Windrauschen, das mit den Böen an- und abschwillt. Ab Schneegestöber werden Töne verweht (fallen aus), schwanken in Tonhöhe und Lautstärke und kommen ungenau; die Blechbläser und die Flöte rutschen mit klammen Fingern etwas zu tief. Ab Sturm erwischt eine Böe einzelne Musiker (Meldung im Protokoll), deren Töne dann besonders danebengehen. Bei der Aufnahme leiert die Wiedergabe leicht und Böen verwehen sie kurz.
- Sintflut (über 100 %): maximaler Schneefall, Blitze mit Lichtblitz über die ganze Bühne und verzögertem Donnergrollen. Die Kapelle (auch die Aufnahme) wird auf etwa 15 % gedämpft und verliert zusätzlich Töne – man hört sie kaum noch.
- Im Ratespiel wirkt das Wetter ebenfalls und macht es schwerer.

**Tageszeit** (00:00–23:45): Himmelsfarben von Nacht über Morgenrot und Tageshimmel bis Abendrot, Sonne und Mond auf ihrer Bahn, Sterne nur bei Dunkelheit, Fenster und Laternen leuchten am Abend. Nachts zieht gelegentlich ein Rentierschlitten über den Himmel.

**Promille** (0,0–5,0 ‰): nüchtern · angeheitert · beschwipst · betrunken · sturzbetrunken · volltrunken · hinüber. Je höher der Pegel, desto mehr Töne kommen zu spät oder unregelmässig, klingen verstimmt, treffen die falsche Note, fallen aus oder schwanken in der Lautstärke. Die Musiker schwanken sichtbar, es gibt Hickser im Protokoll, und ab 3 ‰ schläft gelegentlich jemand für zwei Takte ein. Die Katzen trinken nicht und singen unverändert. Der Glühweinstand zeigt den Pegel auf seiner Tafel an.

Kulisse: Glühweinstand links vorne (dampfender Topf, Lichterkette, Becher, Tafel «Pegel der Kapelle»; antippen für eine Runde Glühwein im Protokoll), Bergkette mit Schneegipfeln, Dorf mit Kirche, Häusern mit Kaminrauch und Laternen, Tannengirlande, Kränze an den Vorhängen, Geschenke unter dem Christbaum.

## HD-Grafik

Schalter «HD-Grafik» im Wetter-Bereich (Standard: an, wird gespeichert). Er schaltet eine aufwendigere Darstellung ein:
- Volumen auf allen Figuren: Glanzkante oben links, Schattenkante unten rechts (SVG-Filter aus Weichzeichner und Versatz, ohne die teuren Lichtfilter).
- Weiche Kontaktschatten am Boden, Bühnenboden mit Holzmaserung, Fugen und Glanz, Felsstruktur und Dunst in den Bergen, Tiefenunschärfe für die ferne Landschaft.
- Scheinwerferkegel in der Dunkelheit, Leuchten (Bloom) der Lichterketten, weiche Schneeflocken mit grossen unscharfen Flocken im Vordergrund, Vignette und feines Filmkorn.
- Texturen werden einmal per Canvas erzeugt, nicht in jedem Bild neu berechnet.
- Läuft die Darstellung beim Abspielen langsamer als 28 Bilder pro Sekunde, wird zuerst das Licht auf den Figuren abgeschaltet und bei unter 22 Bildern die HD-Grafik ganz (Meldung im Protokoll).

## Modi

**Konzert**
- Lied wählen (Liste oder ‹ ›), Tempo 50–150 %.
- Musiker antippen (oder Taste 1–7, Katzen L/C/M/T) = stummschalten.
- Unfug pro Musiker: Falsche Töne, Aus dem Takt, Falsche Tonart, Falsches Lied, Eingeschlafen (Trommel: Wildes Getrommel statt falscher Töne, keine Tonart).
- Chaos-Automatik (0–100 %): Musiker stiften zufällig für 2–4 Takte Unfug; ab 50 % gerät auch das Tempo ausser Kontrolle. „Alle zur Ordnung!“ beendet jeden Unfug, „Totales Chaos“ lässt alle gleichzeitig danebenspielen.

**Wer spielt falsch?**
- Ein zufälliger Musiker sabotiert ein zufälliges Lied. Verdächtige stummschalten, dann den Schuldigen antippen („Der war's!“ oder Taste 1–7 bzw. L/C/M/T).
- Einfach: einschlafen, falsches Lied, völlig falsche Tonart. Mittel: falsche Töne, Halb-/Ganzton daneben, deutlich zu spät, falsches Lied. Hart: vereinzelte Halbtonfehler, leicht verschleppt, Halbton daneben.
- Richtig = Tusch, falsch = traurige Posaune. Treffer und Runden werden im Browser gespeichert.

Tasten: Leertaste = Abspielen/Stopp, 1–7 = Musiker, L/C/M/T = Katzen, N = neue Runde.

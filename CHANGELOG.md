# Änderungsprotokoll

## Unveröffentlicht
- **Tests am Monats- und Jahresanfang:** Die Testseiten `ev-card` und `devices-year` liefen am 1. Januar rot, weil die Beispieldaten an der Monatsgrenze bzw. durch die Zeitumstellung um eine Stunde verschoben lagen. Die Karten selbst waren nicht betroffen.
- **E-Auto-Karte, Ladering: Kabel hängt wieder an der Wallbox.** In mittleren Breiten (zum Beispiel zweispaltig auf dem PC) stand das Ladekabel links neben der Wallbox in der Luft. Jetzt bleiben Wallbox, Kabel und Ring zusammen, auch auf dem Handy und breit.
- **Doku: Bilder im neuen Look.** Statistik, Geräte, Raum-Abrechnung, E-Auto-Karte, Ladering, Abrechnung, Donut, Blättern und Kosten je Verbraucher zeigen jetzt den einheitlichen Look, dazu aktuelle Aufnahmen der Energiefluss-Beispiele.
- **Statistik: Werte-Kacheln bleiben einzeilig** ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), PV-Joe): Beschriftung und Wert (z. B. „Wirkungsgrad 89,2 %“) stehen auch in schmalen Kacheln auf Tablet hochkant und Handy in einer Zeile. Die Schrift wird dafür etwas kleiner, erst in sehr schmalen Kacheln rutscht der Wert darunter.

## 0.53.0-beta.24 (Vorabversion)
- **Einheitlicher Look für alle Karten** ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), PV-Joe, [Diskussion #251](https://github.com/msucimaker3112/energy-cockpit/discussions/251)): Alle Karten nutzen jetzt dieselbe Optik wie der Energiefluss. Donuts im Glas-Stil (runde Segmente, Anteile am Ring, umlaufende Punkte, innerer Ring) in Statistik, Raum-Abrechnung und E-Auto-Karte. Getönte Kacheln, derselbe Zeitraum-Umschalter (Pille, türkis markiert) und Balken mit Verlauf. Die Raum-Abrechnung bekommt ein Symbol im Kopf (`icon`). Wer das bisherige Aussehen behalten will, setzt `look: classic` in der jeweiligen Karte.
- **Wärmepumpe: Zustand und Richtung** ([#246](https://github.com/msucimaker3112/energy-cockpit/issues/246), Markus): `gas.status` zeigt den Zustand aus einem Sensor (z. B. Heizen, Warmwasser, Abtauen, Aus). Bei `fuel: heatpump` läuft die Linie jetzt vom Haus zur Wärmepumpe, sie verbraucht ja Strom.
- **Editor: Auswahl „Aussehen“** in Statistik, Geräten, Raum-Abrechnung und E-Auto-Karte: Einheitlich (Standard) oder Klassisch.
- **Geräte-Karte: lange Namen** brechen im einheitlichen Look auf zwei Zeilen um, statt nach wenigen Buchstaben abgeschnitten zu werden.
- **Antippen auch bei weiteren Speichern** ([#246](https://github.com/msucimaker3112/energy-cockpit/issues/246), Markus): Das Feld „Beim Antippen“ gibt es jetzt auch für Speicher 2 bis 5.

## 0.53.0-beta.23 (Vorabversion)
Letzte Vorabversion vor 0.53.0. Alles optional, ohne die neuen Einstellungen bleibt die Anzeige wie bisher.
- **Energiefluss: Antippen nach Wunsch** ([#247](https://github.com/msucimaker3112/energy-cockpit/issues/247), Markus): `tap_action` für Solar, Netz, Batterie, Haus, Heizung und Generator, wie bei den Standardkarten (`more-info`, `navigate`, `url`, `perform-action`, `toggle`, `none`). Im Editor „Beim Antippen“ im jeweiligen Abschnitt. Ohne Einstellung öffnet die Kachel wie bisher den Verlauf.
- **Energiefluss: Wärmepumpe als Heizung** ([#246](https://github.com/msucimaker3112/energy-cockpit/issues/246), Markus): `gas.fuel: heatpump` zeigt Name und Symbol einer Wärmepumpe und in der 3D-Ansicht das Außengerät mit Ventilator statt der Therme.
- **E-Auto-Karte: Kosten zum Preis der Ladezeit** ([#249](https://github.com/msucimaker3112/energy-cockpit/issues/249), Tommy): Mit einem Preissensor mit Statistik (dynamischer Tarif) rechnet jede Ladestunde mit ihrem damaligen Preis, auch Erstattung, Abrechnung und CSV. Vorher galt der Preis beim Öffnen der Karte.
- **E-Auto-Karte: kurze Ladungen** ([#249](https://github.com/msucimaker3112/energy-cockpit/issues/249), Tommy): Bedingungen für den Dienstwagen und die Erkennung des Autos (`cars[].detect`) zählen schon ab etwa 3 Minuten je Stunde, nicht erst ab 30 Minuten.
- **Statistik: Gas-Balken beim Zurückblättern** ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), PV-Joe): Auch frühere Tage, Wochen und Monate, der freie Zeitraum und der angetippte Monat zeigen passende Balken (Stunden, Tage oder Monate) statt des ganzen Jahres.
- **Statistik: Werte per Antippen auf dem iPhone** ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), PV-Joe): Die Gas-Balken zeigen Wert und Kosten auch beim Antippen, Safari kennt kein Darüberfahren.
- **Statistik: Donut im Glas-Stil** ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), PV-Joe): `donut_style: glass` zeigt umlaufende Punkte und einen inneren Ring mit Verlauf, wie der Haus-Kreis im Energiefluss.
- **Doku:** animiertes Titelbild in der README und eine erste Beispiel-Vorlage (Huawei SUN2000 mit LUNA2000) unter [docs/BEISPIELE.md](docs/BEISPIELE.md).

## 0.53.0-beta.22 (Vorabversion)
- **Energiefluss: Geräte je Gruppe begrenzen** ([#244](https://github.com/msucimaker3112/energy-cockpit/pull/244), thaigner): `consumer_groups_limit: 3` zeigt je Gruppe nur die drei Geräte mit der höchsten Leistung, ein Klick auf die Überschrift öffnet die ganze Liste. Die Reihenfolge ändert sich höchstens alle 10 Sekunden und nur bei deutlich mehr Leistung, damit nichts springt. Die Summe zählt weiter alle Geräte. Ohne die Einstellung bleibt alles wie bisher.
- **Geräte-Karte: Preise je Monat** ([#239](https://github.com/msucimaker3112/energy-cockpit/issues/239), Manfred): `feed_in_monthly` und `grid_price_monthly` ({"JJJJ-MM": Cent}) sowie `feed_in_history` und `grid_price_history` wie in der Statistik. Jede Stunde bzw. jeder Tag zählt mit dem Preis, der damals galt, vergangene Monate bleiben richtig. Die Statistik-Karte kennt `feed_in_monthly` ebenfalls. Ohne die Angaben rechnet alles wie bisher.
- **Statistik: Gas-Balken nach Zeitraum** ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), PV-Joe): Heute zeigt die Gas-Kachel die Stunden, Woche und Monat die Tage, das Jahr die Monate, jeweils mit Kosten im Tooltip.
- **Statistik: Reiter am Handy** ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), PV-Joe): Passen die Reiter (mit „Zeitraum“) nicht in die Breite, lässt sich die Leiste seitlich schieben, statt abgeschnitten zu werden. Der gewählte Reiter bleibt sichtbar.
- **Zweiter Netzzähler in der Netz-Kachel** ([#122](https://github.com/msucimaker3112/energy-cockpit/issues/122), Mirco): Speist der Hauptzähler ein, während die Wärmepumpe zieht, steht in seiner Zeile „Einspeisung“ mit dem Wert statt 0 W. Der Anteil „gemessen“ bei „Nicht erfasst“ zählt die Wärmepumpe mit.
- **Statistik: Abstand über der Gas-Kachel** ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), PV-Joe): Die Gas-Kachel klebte an der Kachel darüber.

## 0.53.0-beta.21 (Vorabversion)
- **Zellspannungen übersichtlicher** ([#241](https://github.com/msucimaker3112/energy-cockpit/pull/241), Benny1496): Im Detailfenster der Zellspannungen ist bei Gleichstand jeweils nur eine Zelle als höchste bzw. niedrigste markiert. Die Zelldifferenz steht in Volt mit drei Nachkommastellen (z. B. 0,004 V).
- **Neue Sprache: Dänisch** ([#237](https://github.com/msucimaker3112/energy-cockpit/pull/237), Holmehave): alle Kartentexte auf Dänisch, automatisch bei `da-DK` oder mit `language: da`. Der Editor bleibt wie bei den anderen neuen Sprachen auf Englisch.
- **Statistik: Blättern** ([#235](https://github.com/msucimaker3112/energy-cockpit/issues/235), clajog; [#206](https://github.com/msucimaker3112/energy-cockpit/issues/206)): `period_nav: true` zeigt Pfeile unter den Reitern Heute, Woche, Monat und Jahr. Damit blätterst du tage-, wochen-, monats- oder jahresweise zurück. Frühere Zeiträume rechnen aus den Tageswerten wie der freie Zeitraum. Ohne die Einstellung bleibt die Karte wie bisher.

## 0.53.0-beta.20 (Vorabversion)
- **E-Auto-Karte: Ladering mit Datenfeldern**: `car_style: ring` (im Editor „Darstellung der Grafik“) zeigt statt des Autos einen Ladering mit Ladestand, Ziel-Markierung, Leistung und aktueller Herkunft. Daneben stehen vier Datenfelder: Reichweite, diese bzw. letzte Ladung mit Herkunft, Dauer und Netzkosten, Fahrzeug mit Kilometerstand und Verbrauch, Ladestand der letzten 24 Stunden als Verlauf. Ohne die Einstellung bleibt das Auto wie bisher.
- **Zweiter Netzzähler in der Netz-Kachel** ([#122](https://github.com/msucimaker3112/energy-cockpit/issues/122), Mirco): Mit `grid2.placement: grid` steht groß jetzt der Bezug beider Zähler, darunter die Aufteilung. Beide Zeilen zeigen die Kosten pro Stunde zum eigenen Tarif und erscheinen auch in der Kurzansicht (dort ohne Kosten).
- **Statistik: Gaskosten im Tooltip** ([#140](https://github.com/msucimaker3112/energy-cockpit/issues/140), Thomas): Die Monatsbalken zeigen beim Darüberfahren auch die Kosten des Monats.
- **Netz-Kacheln unten ausblenden** ([#126](https://github.com/msucimaker3112/energy-cockpit/issues/126), Georg): `grid.daily_tiles: false` blendet „Bezug heute“ und „Einspeisung heute“ unten aus. Ohne die Einstellung bleiben sie wie bisher.
- **E-Auto-Karte: Abrechnung ausblenden**: `hide: [bill]` (im Editor „Ausblenden“) blendet den Block „Abrechnung“ aus, praktisch ohne Dienstwagen. Ohne die Einstellung bleibt er wie bisher.

## 0.53.0-beta.19 (Vorabversion)
Viele Wünsche aus der Liste in einem Paket. Alles optional, ohne die neuen Einstellungen bleibt die Anzeige wie bisher.
- **Generator oder Notstromaggregat** ([#229](https://github.com/msucimaker3112/energy-cockpit/issues/229), uzi2312): `generator` zeigt eine eigene Kachel rechts bei der Batterie mit Leistung, „Heute erzeugt“, Tankfüllstand als Balken und bis zu sechs Zusatzwerten. `hide_zero: true` blendet sie aus, solange er nichts liefert, `add_to_home: true` zählt ihn zum berechneten Hausverbrauch.
- **Zweiter Netzzähler in der Netz-Kachel** ([#122](https://github.com/msucimaker3112/energy-cockpit/issues/122)): `grid2.placement: grid` zeigt Hauptzähler und zweiten Zähler (z. B. Wärmepumpe) als zwei Zeilen in der Netz-Kachel statt als Verbraucher.
- **Totband für die Netzanzeige** ([#216](https://github.com/msucimaker3112/energy-cockpit/issues/216), MarkoBolt): `grid.deadband_w` zeigt kleine Werte um 0 W als 0 W ohne Richtung, für Speicher mit Nullregelung. Rechnungen bleiben beim Originalwert.
- **Netzalarm und Überschuss-Banner im Editor** ([#126](https://github.com/msucimaker3112/energy-cockpit/issues/126), Moosbueffel): eigene Abschnitte zum Ein- und Ausschalten und Einstellen.
- **Statistik: Gas** ([#140](https://github.com/msucimaker3112/energy-cockpit/issues/140), [#189](https://github.com/msucimaker3112/energy-cockpit/issues/189)): `gas_total` mit Verbrauch und Kosten je Reiter, Monatsbalken und Vorjahresvergleich, in m³ oder kWh, mit Preis und Grundpreis.
- **Statistik: frei wählbarer Zeitraum** ([#169](https://github.com/msucimaker3112/energy-cockpit/issues/169), kardaman): `period_range: true` fügt den Reiter „Zeitraum“ mit Von/Bis hinzu.
- **Statistik und Geräte: mehrere PV-Zähler** ([#144](https://github.com/msucimaker3112/energy-cockpit/issues/144), PV-Joe): `pv_total` und `home_energy.pv` nehmen eine Liste von Gesamtzählern, jeder mit eigener Historie.
- **Statistik: Netzbezug je Verbraucher** ([#199](https://github.com/msucimaker3112/energy-cockpit/issues/199), Grashuepfer18): `grid_energy` bei `cost_consumers` nimmt die Netzkosten aus dem eigenen Zähler des Geräts statt aus dem Haus-Mix.
- **Statistik: Grundlast-Zeitfenster** ([#160](https://github.com/msucimaker3112/energy-cockpit/issues/160), dermike1309): `baseload_start` und `baseload_end`.
- **Geräte-Karte** ([#135](https://github.com/msucimaker3112/energy-cockpit/issues/135), gemoaut-prog): `update_interval` für ruhigeres Neuzeichnen, `standby_hint: false` nimmt einzelne Geräte vom Standby-Hinweis aus.

## 0.53.0-beta.18 (Vorabversion)
Beiträge von Benny1496 für den AC/DC-Hybridmodus. Alles optional, ohne die neuen Einstellungen bleibt die Anzeige wie bisher.
- **Zellspannungen je Akkupaket** ([#227](https://github.com/msucimaker3112/energy-cockpit/pull/227), [#145](https://github.com/msucimaker3112/energy-cockpit/issues/145)): Mit `cell_voltages` an einem Paket unter `battery.modules` öffnet ein Tipp auf das Paket ein Fenster mit allen Zellspannungen. Höchste und niedrigste Zelle sind farbig markiert, darunter steht die Zelldifferenz in mV. Beliebig viele Zellen, herstellerunabhängig, im Editor je Paket einstellbar.
- **Tageswerte in der Netzkachel der Hybridansicht** ([#226](https://github.com/msucimaker3112/energy-cockpit/pull/226)): `grid.show_daily: true` zeigt „Bezug heute“ und „Einspeisung heute“ jetzt auch in der 2D- und 3D-Hybridansicht. Mit `daily_from_total` kommen die Tageswerte dort aus der Statistik.
- **Verbraucherlinien durch freie Fugen** ([#227](https://github.com/msucimaker3112/energy-cockpit/pull/227)): `consumer_lines: compact` führt die Linien zu tieferen Verbraucherkacheln zwischen den Kacheln hindurch.
- **Kompakte Akkupakete am Handy** ([#230](https://github.com/msucimaker3112/energy-cockpit/pull/230)): `battery.modules_compact: true` zeigt unter 600 px drei Pakete nebeneinander und „SoC“ statt „Ladestand“.
- **Kompakte Verbrauchergruppen am Handy** ([#231](https://github.com/msucimaker3112/energy-cockpit/pull/231)): `hybrid_compact_groups: true` zeigt unter 600 px nur den Gesamtverbrauch je Gruppe, Antippen öffnet die Einzelverbräuche.

## 0.53.0-beta.17 (Vorabversion)
Wünsche aus #205, #95 und #110. Alles optional, ohne die neuen Einstellungen bleibt die Anzeige wie bisher.
- **E-Auto oben im Energiefluss** ([#205](https://github.com/msucimaker3112/energy-cockpit/issues/205), MacSnake): `ev: { top: true }` stellt das E-Auto als eigene, hervorgehobene Kachel über den Energiefluss statt zu den Verbrauchern. Anleitung in [docs/E-AUTO.md](docs/E-AUTO.md).
- **Strompreis-Leiste** ([#110](https://github.com/msucimaker3112/energy-cockpit/issues/110), Wunni73): `price_chart_interval: 15` zeigt 96 Balken pro Tag, `price_chart_tibber: true` holt die Preise für heute und morgen selbst über `tibber.get_prices`, `price_chart_under_weather: true` setzt die Leiste direkt unter das Wetterband. Im Editor stehen die Schalter jetzt direkt unter „Wetter“.
- **Verbraucher: Kosten pro Stunde in der Titelzeile** ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), PV-Joe): `secondary_position: title`.
- **Statistik, Kosten pro Verbraucher** ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), PV-Joe): Die Quellenzeile bricht nur noch um, wenn sie wirklich nicht passt. `light_captions: true` setzt „Netzkosten“ und „Ersparnis“ in dünne Schrift.

## 0.53.0-beta.16 (Vorabversion)
Beiträge von Benny1496 für den AC/DC-Hybridmodus und eine Korrektur der Akku-Kachel.
- **Mehrere Akkupakete an einer DC-Schiene** ([#221](https://github.com/msucimaker3112/energy-cockpit/pull/221), [#142](https://github.com/msucimaker3112/energy-cockpit/issues/142)): Mit `battery.modules` zeigt die Hybridansicht unter dem Energiefluss die einzelnen Pakete mit ihren BMS-Werten, in der normalen und der 3D-Ansicht. Die Gesamtspeicherkachel bleibt. Anleitung in [docs/KONFIGURATION.md](docs/KONFIGURATION.md).
- **AC-Wechselrichterleistung ausblenden** ([#222](https://github.com/msucimaker3112/energy-cockpit/pull/222), [#145](https://github.com/msucimaker3112/energy-cockpit/issues/145)): `inverter: show_ac_value: false` blendet nur die Zahl auf der AC-Wechselrichterlinie aus, auch im Karteneditor.
- **Hybridansicht korrigiert** ([#223](https://github.com/msucimaker3112/energy-cockpit/pull/223)): Die Prognose für heute wird wieder angezeigt, die Fragezeichen an Solar, Netz und Akku sind wieder da, und Verbrauchergruppen bleiben animiert, wenn einzelne Sensoren fehlen (unvollständige Summen mit „≥“).
- **Akku-Kachel auf dem Handy:** Bezeichnung und Wert stehen wieder in einer Zeile, lange Bezeichnungen wie „Temperatur“ werden bei Bedarf mit „…“ gekürzt ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), PV-Joe).

## 0.53.0-beta.15 (Vorabversion)
Korrekturen und Rückmeldungen zur E-Auto-Karte ([#205](https://github.com/msucimaker3112/energy-cockpit/issues/205), MacSnake).
- **Fehler behoben: E-Auto-Karte baute sich beim Laden ständig neu auf.** Sie zeichnet jetzt nur noch die Teile neu, die sich ändern. Die Auto-Grafik und ihre Animation laufen ruhig weiter.
- **Lichtschimmer im Akku** läuft nur noch über den geladenen Teil, nicht mehr als grauer Streifen über den leeren.
- **Mehrere Autos dauerhaft erkennen: `cars[].detect`.** Ein Hilfssensor je Auto (1 beim Laden, sonst 0, Zustandsklasse Messung) hält über die Langzeitstatistik fest, welches Auto geladen hat, auch nach Monaten und ohne längeren Verlauf. Anleitung in [docs/E-AUTO.md](docs/E-AUTO.md).
- **Energiefluss, E-Auto-Kachel schon beim Anstecken:** Mit `plugged`, `status` oder `charging` beim Auto (`ev` bzw. `ev.cars`) erscheint die Kachel mit `hide_zero` bereits beim Anstecken, mit dem Namen des Autos und inaktiv, solange noch nicht geladen wird.

## 0.53.0-beta.14 (Vorabversion)
Neue Karte für E-Auto und Wallbox. Alles ist optional, die bestehenden Karten bleiben ohne die neuen Einträge wie bisher.
- **Neue Karte E-Auto und Wallbox ([#205](https://github.com/msucimaker3112/energy-cockpit/issues/205), [#193](https://github.com/msucimaker3112/energy-cockpit/issues/193), [#178](https://github.com/msucimaker3112/energy-cockpit/issues/178)):** `energy-cockpit-ev-card` mit Assistent in sieben Schritten. Lädt gerade mit Auto und Wallbox als Grafik (`car_image`), Ladestand mit Ziel und „fertig ca.“, Herkunft des Ladestroms (Sonne, Speicher, Netz), Herkunft je Woche, Monat und Jahr mit Tagesbalken, Netzkosten und Ersparnis durch Sonne, letzte Ladungen. Optional Wallbox-Bedienung (`charger.mode`, `charger.current`, `charger.switch`), Ladeziel und Vorklimatisierung. In allen sieben Kartensprachen, Assistent auf Deutsch, Englisch und Ukrainisch.
- **Mehrere Autos an einer Wallbox ([#205](https://github.com/msucimaker3112/energy-cockpit/issues/205), Wunsch von MacSnake):** `cars` als Liste. Jede Ladung wird als Ganzes einem Auto zugeordnet, aus Ladeleistung, Ladestatus oder Stecker der Autos, auch bei verzögerten Cloud-Daten und mit `unknown` dazwischen. Oben das Auto, das gerade lädt, in den Ladungen das Auto je Zeile, in der Abrechnung die Summe je Auto, in der CSV-Datei die Spalte `Fahrzeug` mit Summen je Auto (eine Datei je Monat). `company_car.car` wählt den Dienstwagen. Im Energiefluss zeigt `ev.cars` das ladende Auto.
- **Dienstwagen-Abrechnung:** Erstattungssatz (`company_car.price_ct` oder als Sensor), Bedingungen (`company_car.when`), Erstattung, Netzkosten, „Unterm Strich“ und Beitrag zur Amortisation, Abrechnung als Liste zum Kopieren oder als CSV-Datei (Semikolon, Dezimalkomma). Mit `charger.power` zählt nur, was die Wallbox zu Hause liefert. Bedingungen mit Langzeitstatistik, am besten die Ladeleistung des Autos, prüft die Karte dauerhaft und rückwirkend; Zustände wie „Auto zu Hause“ nur, so weit Home Assistant den Verlauf aufbewahrt, ältere Ladungen stehen dann auf „offen“ (`fallback` und `unknown: count` als Ausweg). Anleitung: [docs/E-AUTO.md](docs/E-AUTO.md).
- **Energiefluss, E-Auto-Kachel:** Verbraucher mit `ev:` (Ladestand, Ziel, Herkunft) zeigen einen Akku-Balken in den Farben der Herkunft. `hide_zero: true` je Verbraucher zeigt die Kachel nur beim Laden.
- **AC/DC-Hybrid ([#218](https://github.com/msucimaker3112/energy-cockpit/pull/218), von Benny1496):** Die Punkte bewegen sich jetzt auch auf berechneten Leitungen (Dach-PV, Carport-PV, Akku) in Flussrichtung.

## 0.53.0-beta.13 (Vorabversion)
Neue Ansicht für AC/DC-Hybrid-Anlagen und Korrekturen an den Kacheln.
- **AC/DC-Hybrid ([#145](https://github.com/msucimaker3112/energy-cockpit/issues/145), von Benny1496):** erste normale Live-Ansicht für AC-PV, DC-PV an gemeinsamer DC-Schiene, Akku, Netz und AC-Hausverbrauch. Optionaler `inverter`-Block; getrennte Messpunkte und Anschlussleistungen mit ≈ für berechnete Werte. Ohne Block bleibt die Bestandskarte unverändert. Die 3D-Hybridansicht verwendet die bisherigen Grafiken und denselben Messpunktvertrag. Kurzansicht und Netzanschluss am Wechselrichter folgen separat.
- **Energiefluss, Kurzansicht:** Die Zeile „Solar heute“ bzw. „Prognose heute“ war größer als die Werte der anderen Kacheln. Beschriftung und Wert stehen in den Solar-Kacheln jetzt immer in einer Zeile ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), PV-Joe).
- **Energiefluss, Batterie-Kachel:** Mit `show_soc` stand der Ladestand doppelt da. Die Zeile unter dem Balken entfällt jetzt (nicht bei `soc_display: nutzbar` und zusammengefassten Batterien).
- **Energiefluss, Verbraucher:** Laufende Verbraucher und die Blase „Verbraucher“ sind farbig schattiert wie die Tageskacheln.
- **Statistik, Tages- und Monatsverlauf:** Der Hinweis beim Antippen zeigt den Wochentag links und das Datum mit Jahr rechts.
- **Statistik, CO₂:** Werte im schattierten Innenrahmen, die Titel stehen darunter.
- **Statistik, Grundlast:** Werte im Innenrahmen, die Erklärung öffnet sich über das „?“.

## 0.53.0-beta.12 (Vorabversion)
Fehlerkorrektur, keine neuen Optionen.
- **Kartenauswahl und Hinweis vor der Einrichtung in der Sprache von Home Assistant ([#211](https://github.com/msucimaker3112/energy-cockpit/issues/211), gemeldet von mx1m3):** Namen und Beschreibungen der vier Karten unter „Karte hinzufügen“ und der Text „Noch nicht eingerichtet“ waren immer deutsch. Jetzt erscheinen sie in allen sieben Kartensprachen, bei anderen Sprachen wie bisher auf Deutsch. Der Editor selbst ist seit 0.53.0-beta.2 auf Englisch und Ukrainisch übersetzt.

## 0.53.0-beta.11 (Vorabversion)
Feinschliff nach den Rückmeldungen von PV-Joe ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95)). Neue Funktionen sind Optionen, ohne sie bleibt die Karte wie bisher.
- **Fehler behoben, Statistik:** Der Hinweis im Stundenverlauf verschwand nach einigen Sekunden, weil die Karte den Verlauf neu zeichnete. Er bleibt jetzt stehen, bis man erneut tippt. Dazu: Wochentag ausgeschrieben links, Uhrzeit rechts, ein Punkt auch vor „Verbrauch“, leichte farbige Schattierung.
- **Statistik:** Neben dem Donut füllen Stundenverlauf und Strompreis die ganze Höhe der Kachel.
- **Statistik, Kosten pro Verbraucher:** Der Live-Wert („64 W · bis 0,02 €/h“) steht unter der Legende, damit Werte und Balken aller Kacheln auf einer Höhe bleiben. „kWh“ in der Legende bleibt beim letzten Wert.
- **Energiefluss:** Gleiche Zeilenabstände in allen Kacheln wie in der Solar-Kachel (Batterie, Gas, Zusatzwerte). „Je kWp“ heißt jetzt „Pro kWp“.
- **Energiefluss, neu und optional: `sky_band`:** `show` zeigt das farbige Himmelsband auch in der Kurzansicht, `hide` blendet es überall aus. Im Editor „Farbiges Himmelsband“ unter „Wetter“.

## 0.53.0-beta.10 (Vorabversion)
Feinschliff der Statistik nach den Rückmeldungen von PV-Joe ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95)).
- **Stundenverlauf: Hinweis beim Antippen** als Liste mit Farbpunkten, Beschriftung links, Wert rechts und Wochentag in der ersten Zeile. Er bleibt stehen, bis man erneut tippt.
- **Umschalter „Verbrauch / Erzeugung“** im Stil der Zeitraum-Reiter.
- **„max … kWh“** oben rechts bricht am Handy nicht mehr um.
- **Stunden-Achse** alle 4 Stunden beschriftet (0, 4, 8, 12, 16, 20).
- **Titel** auf Deutsch „Stundenverlauf“, „Tagesverlauf“, „Monatsverlauf“ und „Jahresverlauf“ statt „Verlauf · je Stunde“ usw.
- **Kacheln unten:** Beschriftung links, Wert rechts in einer Zeile, auch auf dem Tablet hochkant und am Handy. Passt beides nicht nebeneinander, rutscht der Wert rechtsbündig darunter; nichts wird mehr abgeschnitten.

## 0.53.0-beta.9 (Vorabversion)
Darstellung und Lesbarkeit. Neue Funktionen sind Optionen, ohne sie bleibt die Karte wie bisher.
- **Geräte & Verbrauch: schmale Karte und viele Geräte (Simon42-Forum):** Unter 500 px Kartenbreite (z. B. eine Spalte im Sections-Dashboard) stehen die Räume untereinander statt zu zweit, die Gerätenamen sind wieder lesbar. Mit „Auf Bildschirmhöhe skalieren“ verkleinert sich die Karte höchstens auf 80 % (bisher bis 55 %), mehr Inhalt wird gescrollt. Ab 500 px Breite und mit wenigen Geräten bleibt alles wie bisher.
- **Energiefluss: Werte in der Live-Linie ([#126](https://github.com/msucimaker3112/energy-cockpit/issues/126), Moosbueffel):** Mit der Maus über der Linie, am Handy per Antippen, zeigt ein Hinweis Uhrzeit, Erzeugung, Verbrauch und Überschuss bzw. Bezug an dieser Stelle.
- **Energiefluss: `grid.show_daily` ([#126](https://github.com/msucimaker3112/energy-cockpit/issues/126), Moosbueffel):** Optional zeigt die Netz-Kachel „Bezug heute“ und „Einspeisung heute“. Im Editor unter „Netz“.
- **Statistik: Donut wie die Balken ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), PV-Joe):** Der Ring ist etwas schmaler und hat denselben Verlauf wie die Stundenbalken, außen kräftig, innen blasser.
- **Statistik: Werte im Verlauf untereinander ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), PV-Joe):** Beim Antippen eines Stundenbalkens stehen Netz, Solar, Batterie und Verbrauch untereinander statt in einer langen Zeile.
- **Doku:** Geräte-Karte: Lage von „Textgröße“ und „Auf Bildschirmhöhe skalieren“ im Editor richtig beschrieben.

## 0.53.0-beta.8 (Vorabversion)
Alles Neue ist eine Option, ohne sie bleibt die Karte wie bisher.
- **Energiefluss: `pv.show_split` und `pv2.show_split` ([#195](https://github.com/msucimaker3112/energy-cockpit/issues/195), MacSnake, und [#197](https://github.com/msucimaker3112/energy-cockpit/issues/197), Oely99):** Mit `false` fallen in der Solar-Kachel die Zeilen „Haus“, „Batterie“ und „Netz“ weg. Strings, Prognose, `show_wkwp` und `extra` bleiben. Auch im Editor und im Assistenten.
- **Energiefluss: Preis für Wasser und Gas ([#202](https://github.com/msucimaker3112/energy-cockpit/issues/202), Whity2021):** `water.cost_per_m3` (auch `water2`, `water3`) und `gas.cost_per_unit`, fest oder per `…_entity` als Sensor. Die Kachel zeigt dann zusätzlich „Kosten heute“. Ohne Preis ändert sich nichts.
- **Statistik: Kachel „Solar-Eigenverbrauch“ gelb ([#126](https://github.com/msucimaker3112/energy-cockpit/issues/126), Moosbueffel):** Sie war grün, obwohl es um Solarstrom geht. Jetzt gelb wie im Verlauf.

## 0.53.0-beta.7 (Vorabversion)
Fehlerkorrekturen, keine neuen Optionen.
- **Statistik: Kacheln unten auf dem Handy wieder zu zweit ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), PV-Joe):** Seit beta.5 stand auf dem iPhone nur noch eine Kachel pro Zeile. Jetzt passen wieder zwei nebeneinander, in schmalen Kacheln steht der Wert unter der Beschriftung. Auf breiten Bildschirmen bleibt alles wie bisher.
- **Statistik, Reiter „Woche“: zweiter Zähler mit eigenem Preis ([#199](https://github.com/msucimaker3112/energy-cockpit/issues/199), gefunden von Grashuepfer18):** Bei „Woche“ wurde der Bezug von `grid2_total` mit dem normalen Strompreis bewertet und die Zeile „davon …“ fehlte. Jetzt gilt wie bei Heute, Monat und Jahr `grid2_price`.
- **Energiefluss 3D: Kurzansicht auf schmalen Handys ([#194](https://github.com/msucimaker3112/energy-cockpit/issues/194), gefunden von Benny1496):** Bei Kartenbreiten um 300 bis 380 px ragten Wert und Beschriftung („1,24 kW“, „Erzeugung“, „Einspeisung“) über den Rand der Kacheln, bei großer Schrift deutlich. Die Kacheln mit dem Bild über dem Text nutzen dort jetzt mehr ihrer Breite. Ab 600 px bleibt alles wie bisher.
- **Statistik: früherer Einspeiseerlös bei heute 0 Cent ([#194](https://github.com/msucimaker3112/energy-cockpit/issues/194), gefunden von Benny1496):** Mit `feed_in_history` und einer heutigen Vergütung von 0 Cent zeigten Monat, Jahr und Gesamt nur einen Strich, obwohl die Karte die früheren Erlöse berechnet und in der Amortisation berücksichtigt hat. Jetzt steht dort der berechnete Erlös.
- **Energiefluss: Kurzansicht mit großer Schrift ([#194](https://github.com/msucimaker3112/energy-cockpit/issues/194), gefunden von Benny1496):** Auf schmalen Handys (um 390 px) mit `text_size: gross` oder `sehr_gross` ragte die Beschriftung „EINSPEISUNG“ in der Netz-Kachel ein paar Pixel über den Rand. Die Buchstaben stehen dort jetzt etwas enger.

## 0.53.0-beta.6 (Vorabversion)
Alles Neue ist eine Option, ohne sie bleibt die Karte wie bisher.
- **Startdatum `start_date` ([#188](https://github.com/msucimaker3112/energy-cockpit/issues/188), gzander, [#190](https://github.com/msucimaker3112/energy-cockpit/issues/190), ATom2904):** Statistik, Raum-Abrechnung und „Geräte & Verbrauch“ zählen erst ab diesem Tag. Die Amortisation rechnet dann mit der Summe seit dem Startdatum statt mit den Zählerständen. Hilft bei gebrauchten Zählern, die nicht bei 0 anfingen, und bei alten Daten. Im Assistenten der Statistik und im Editor der Raum-Abrechnung.
- **Sprungfilter `jump_limit_kw` auch in Raum-Abrechnung und „Geräte & Verbrauch“ ([#190](https://github.com/msucimaker3112/energy-cockpit/issues/190)):** Bisher nur in der Statistik. Ein Zeitraum mit unmöglich großem Zuwachs zählt nicht mit.

## 0.53.0-beta.5 (Vorabversion)
- **Statistik: Werte der Balken auch auf iPhone und iPad ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), PV-Joe):** Antippen eines Balkens bei Grundlast und Verlauf zeigt seinen Wert für 4 Sekunden in der Karte. Den Tooltip beim Darüberfahren gibt es auf Touch-Geräten nicht. Am PC bleibt er wie bisher.
- **Statistik: Kacheln unten einzeilig ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), PV-Joe):** Beschriftung und Wert stehen immer in einer Zeile, eine zu lange Beschriftung endet mit „…“. Die Kacheln sind mindestens 160 statt 130 px breit, damit „Wirkungsgrad“ oder „Temperatur“ ganz zu sehen sind. Beim Rekordtag steht nur noch das Datum, ohne „am“.

## 0.53.0-beta.4 (Vorabversion)
Alles Neue ist eine Option, ohne sie bleibt die Karte wie bisher.
- **Statistik: frühere Einspeisevergütung mit `feed_in_history` ([#188](https://github.com/msucimaker3112/energy-cockpit/issues/188), ftepegit):** Wie `grid_price_history`, nur für die Vergütung: Bis zum Tag `until` gilt `ct`, danach `feed_in` bzw. `feed_in_ct`. Gilt für den Einspeiseerlös (Heute, Monat, Jahr, Gesamt, mit `hourly_pricing` je Stunde) und für die Amortisation. Beispiel: Vergütung erst seit 05.12., dann `until: 2026-12-04` und `ct: 0`. Auch im Assistenten unter der Einspeisevergütung.
- **Energiefluss: `hide_zero_groups` und `hide_zero_consumers` ([#191](https://github.com/msucimaker3112/energy-cockpit/issues/191)):** Ruhende Gruppen und ruhende Einzelverbraucher (samt Geräten in Gruppen) lassen sich getrennt ausblenden, zum Beispiel Räume immer zeigen und ruhende Geräte ausblenden. Ohne sie gilt `hide_zero` wie bisher für alle.
- **Energiefluss: keine doppelte „Rest“-Zeile ([#191](https://github.com/msucimaker3112/energy-cockpit/issues/191)):** Hat eine Gruppe nur einen Gesamtsensor und keine `items`, entfällt die Zeile „Rest“, die sonst denselben Wert noch einmal zeigte.
- **Statistik: Werte an den Grundlast-Balken ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), gzander):** Beim Darüberfahren zeigt jeder Balken Nacht und Wert, z. B. „Mi., 16.12.: 243 W“.
- **Energiefluss 3D: `feed_in_via_home` ([#192](https://github.com/msucimaker3112/energy-cockpit/pull/192), [#184](https://github.com/msucimaker3112/energy-cockpit/issues/184), Danke an @chilisha):** Für `pv`, `pv2`, `battery` und jeden weiteren Speicher einstellbar. Die Einspeisung dieser Quelle läuft in 3D über das Haus ins Netz statt über eine eigene Linie zum Netz, passend zu Speichern und Balkonkraftwerken am Hausnetz. Ohne die Option bleibt alles wie bisher, die flache Ansicht ist nicht betroffen.

## 0.53.0-beta.3
- **Energiefluss: `pv2_side: right` ([#186](https://github.com/msucimaker3112/energy-cockpit/pull/186), Danke an @chilisha):** Die zweite Solaranlage kann rechts oben über Netz bzw. Batterie stehen statt links unter Solar (wie `grid_side`), in der flachen und der 3D-Ansicht. Auch als `pv2.side`.
- **Solarthermie in 3D ([#84](https://github.com/msucimaker3112/energy-cockpit/issues/84)):** In der 3D-Ansicht blieb über der Solarthermie-Kachel eine leere Fläche. Jetzt steht dort ein Kollektor (Röhren bei `type: tube`, sonst flach), der leuchtet, wenn die Pumpe läuft.

## 0.53.0-beta.2 (Vorabversion)
Enthält auch den Fix aus 0.52.1.
- **Ukrainisch und übersetzter Editor ([#179](https://github.com/msucimaker3112/energy-cockpit/pull/179), vstymkovskyi):** Neue Kartensprache Ukrainisch (`language: uk`). Die Editoren aller vier Karten und der Einrichtungsassistent erscheinen jetzt in der Sprache von Home Assistant, übersetzt sind Englisch und Ukrainisch, alle anderen Sprachen sehen den Editor weiter auf Deutsch. `energy-cockpit.js` enthält wie bisher alle Sprachen, wer nur diese Datei installiert, verliert nichts. Zusätzlich baut `node tools/build.mjs` eine `dist/energy-cockpit.zip` (schlanke Hauptdatei plus `i18n/`), aus der neuere Installationen die Übersetzungen bei Bedarf nachladen.
- **Energiefluss 3D: Linie von PV 2 zum Haus bei Netzladung ([#185](https://github.com/msucimaker3112/energy-cockpit/pull/185), chilisha):** Lädt der Speicher über `power_in` aus dem Netz, während eine unabhängige zweite PV-Anlage (`pv2` ohne `to_battery`) erzeugt, ging in 3D die Linie von PV 2 zum Haus aus, obwohl ihr Strom über das Haus in den Speicher fließt. Sie leuchtet jetzt auch dann. Die Einspeisung von PV 2 bleibt auf ihrer eigenen Linie zum Netz.

## 0.52.1
- **Statistik: Werte der Geldkacheln laufen nicht mehr über den Rand ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), PV-Joe):** Seit 0.52.0 konnten in schmalen Geldkacheln (z. B. Tablet mit vier Spalten) die Zahlen rechts über den Kachelrand hinausragen, weil sich die Kachel nach dem längsten Titel richtete. Jetzt bleibt alles in der Kachel: lange Titel brechen um, zu lange Beschriftungen wie „Eigenverbrauch“ werden mit „…“ gekürzt, die Werte bleiben vollständig.

## 0.53.0-beta.1 (Vorabversion)
Alles Neue ist eine Option. Ohne sie bleibt die Karte genau wie in 0.52.0.
- **Energiefluss: Solarthermie-Kachel ([#84](https://github.com/msucimaker3112/energy-cockpit/issues/84), matrix070):** Neue Option `solar_thermal`. Eine eigene Kachel in Orange links unter Solar zeigt die aktuelle Leistung, ob die Solarkreispumpe läuft, Wärme heute, gesparten Strom sowie Kollektor- und Speichertemperaturen. Eine Wärmelinie führt zum Haus, sie zählt nicht zum Strom. `type: tube` oder `flat` wählt das Symbol für Röhren- oder Flachkollektor. Im Editor unter „Solarthermie“.
- **Energiefluss: Bedienelemente in der Verbraucher-Kachel ([#178](https://github.com/msucimaker3112/energy-cockpit/issues/178), plieschneggerm-lang):** Neue Option `controls` am Verbraucher. Ein `select` (z. B. Lademodus der Wallbox) wird zu Tasten, ein `number` (Ladestrom) zu einem Regler, `switch` und `button` zu Tasten. Tippen ändert die Entität direkt in Home Assistant. Mit `tap_entity` öffnet ein Klick auf die Kachel eine andere Entität. Im Editor bei jedem Verbraucher.
- **Energiefluss: Netz-Ladeeingang im Editor ([#174](https://github.com/msucimaker3112/energy-cockpit/issues/174), Hosenknopfloch):** Für Speicher wie den Zendure SolarVault gab es `battery.power_in` schon, im Editor und im Assistenten fehlte das Feld für den ersten Speicher. Es heißt jetzt „Laden aus dem Netz“.

## 0.52.0
Fasst die Vorabversionen 0.52.0-beta.1 bis beta.6 zusammen (Einzelheiten darunter), dazu:
- **Statistik: Werte der Geldkacheln auf gleicher Höhe ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), PV-Joe):** Bricht ein Titel wie „Stromkosten Netz“ auf schmalen Bildschirmen um, stehen die Zahlen der Kacheln in einer Reihe trotzdem auf einer Linie.
- **Statistik: Kosten pro Verbraucher ohne erfundenen Batterie- und Solarstrom ([#183](https://github.com/msucimaker3112/energy-cockpit/issues/183), ftepegit):** „Nach Haus-Mix“ teilte jedes Gerät stündlich nach den Anteilen des Hauses auf, auch wenn sein Zähler mehr maß als das ganze Haus (eigener Wärmepumpenzähler, Sprung beim Einrichten). Dann bekam es mehr Batterie- oder Solarstrom, als es gab. Jetzt erhalten die Geräte je Stunde zusammen höchstens den Batterie- und Solarstrom des Hauses, der Rest zählt als Netz.
- **Energiefluss: Banner-Schwelle 0 ([#182](https://github.com/msucimaker3112/energy-cockpit/issues/182), KRetter):** `grid_alert: { threshold: 0 }` zeigt das Netzbezugs-Banner, sobald Strom aus dem Netz kommt (vorher wurde 0 zu 1000 W). Dasselbe gilt für `surplus.threshold` und `delay: 0`. Schwelle und Verzögerung dürfen auch als Text stehen.

Neu in 0.52 im Überblick (alles Neue ist eine Option, ohne sie bleibt die Karte wie bisher):
- **Energiefluss: Strompreis je Stunde** über dem Fluss mit `price_chart: true` ([#110](https://github.com/msucimaker3112/energy-cockpit/issues/110), Wunni73).
- **Energiefluss: Kosten und Erlös pro Stunde** dauerhaft in Haus- und Netzkachel mit `show_cost_rate: true` ([#173](https://github.com/msucimaker3112/energy-cockpit/issues/173)).
- **Energiefluss: `battery_today: split`** teilt „Batterie ± heute“ in geladen und entladen ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95)); `autarky_today: false` blendet „Autarkie heute“ aus, ohne Tageswerte fehlt sie ohnehin ([#172](https://github.com/msucimaker3112/energy-cockpit/issues/172)).
- **Energiefluss 3D: Netzladung zum Speicher** ([#176](https://github.com/msucimaker3112/energy-cockpit/pull/176), chilisha).
- **Geräte & Verbrauch: Zurückblättern** in Vortag, Vorwoche, Vormonat, Vorjahr mit `period_nav: true` ([#138](https://github.com/msucimaker3112/energy-cockpit/issues/138), turi66).
- **Statistik: Sprungfilter `jump_limit_kw`** gegen Ausreißer, wenn ein Gesamtzähler neu zählt ([#175](https://github.com/msucimaker3112/energy-cockpit/issues/175), [#70](https://github.com/msucimaker3112/energy-cockpit/issues/70)).
- **Statistik: `money_columns` und `cost_rest_name`** ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), maximilian-marsch).
- **Aussehen ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), [#128](https://github.com/msucimaker3112/energy-cockpit/issues/128), PV-Joe):** feinerer Donut mit Prozenten entlang des Rings, schwarz oder weiß je nach Segmentfarbe; dünne Rahmen mit weichem Schein bei aktiven Kacheln; farbige Glas-Kacheln unten; „Eigenverbrauch“ einheitlich.
- **Fehlerbehebungen:** Solar-Fenster „Heute bisher“ mit `daily_from_total` ([#171](https://github.com/msucimaker3112/energy-cockpit/issues/171)), Klick auf den Speicher öffnet beim Entladen die Entladeleistung ([#168](https://github.com/msucimaker3112/energy-cockpit/issues/168)).

## 0.52.0-beta.6 (Vorabversion)
- **Statistik: Sprungfilter `jump_limit_kw` ([#175](https://github.com/msucimaker3112/energy-cockpit/issues/175), [#70](https://github.com/msucimaker3112/energy-cockpit/issues/70)):** Fällt ein Gesamtzähler kurz aus und zählt danach neu, stand plötzlich der ganze Lebenswert als Monats- oder Tagesertrag in der Statistik. Mit `jump_limit_kw: 30` zählt ein Zeitraum nicht mit, dessen Zuwachs größer ist als diese Leistung in der Zeit schaffen kann. Monatswerte kommen dann aus Tageswerten. Ohne die Option bleibt alles wie bisher.
- **Flow-Karte: `show_cost_rate` ([#173](https://github.com/msucimaker3112/energy-cockpit/issues/173)):** Kosten und Erlös pro Stunde dauerhaft sichtbar. Die Haus-Kachel zeigt den Netzanteil in Euro pro Stunde, die Netz-Kachel beim Bezug die Kosten und bei Einspeisung den Erlös (Leistung mal Preis aus `grid_price` und `feed_in`). Aus, solange der Schalter fehlt.
- **Statistik: `money_columns` und `cost_rest_name` ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95)):** `money_columns` legt die Spalten der vier Geldkacheln fest (1 bis 4, zum Beispiel 1 für eine schmale Karte neben der Flow-Karte), `cost_rest_name` benennt die Restkachel bei „Kosten pro Verbraucher“ (Standard „Nicht erfasst“).

## 0.52.0-beta.5 (Vorabversion)
- **Energiefluss 3D: Laden aus dem Netz läuft zum Speicher ([#176](https://github.com/msucimaker3112/energy-cockpit/pull/176), chilisha):** Mit `pv_to_battery: direkt` lief die Linie vom Haus zum Speicher beim AC-Laden nur in der flachen Ansicht. Die 3D-Ansicht zeigt sie jetzt auch.

## 0.52.0-beta.4 (Vorabversion)
- **Energiefluss: „Autarkie heute“ nur mit Daten ([#172](https://github.com/msucimaker3112/energy-cockpit/issues/172), amach4):** Ohne Solar heute und Bezug heute stand unten nur eine Kachel mit „—“. Sie erscheint jetzt nur, wenn sie sich berechnen lässt. Mit `autarky_today: false` lässt sie sich immer ausblenden. Bleibt unten keine Kachel übrig, fällt der ganze Bereich samt Trennlinie weg.
- **Energiefluss: `battery_today: split` auch unter `battery:` ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), PV-Joe):** Die Option wird jetzt auch erkannt, wenn sie im Abschnitt `battery:` steht.
- **Energiefluss: Klick auf den Speicher beim Entladen ([#168](https://github.com/msucimaker3112/energy-cockpit/issues/168), POB0815):** Mit getrennten Sensoren `power_charge` und `power_discharge` öffnete die Kachel immer die Ladeleistung. Jetzt öffnet sie den Sensor, der gerade arbeitet.

## 0.52.0-beta.3 (Vorabversion)
- **Energiefluss: „Batterie heute“ geteilt ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), PV-Joe):** Neue Option `battery_today: split`. Statt einer Kachel mit beiden Werten gibt es dann „Batterie geladen“ und „Batterie entladen“, jeweils in der Farbe `battery_charge` bzw. `battery_discharge`. Ohne die Option bleibt alles wie bisher.
- **Statistik: Zahlen im Donut immer lesbar ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95)):** Die Prozente auf den Segmenten sind jetzt schwarz oder weiß, je nachdem wie hell das Segment ist, auch bei eigenen Farben.

## 0.52.0-beta.2 (Vorabversion)
- **Geräte & Verbrauch: Zurückblättern ([#138](https://github.com/msucimaker3112/energy-cockpit/issues/138), turi66):** Neue Option `period_nav: true`. Über Heute, Woche, Monat und Jahr stehen dann Pfeile ‹ ›, mit denen man in den Vortag, die Vorwoche (mit KW und Datum), den Vormonat oder das Vorjahr blättert. Verbrauch, Kosten und Rangliste gelten dann für diesen Zeitraum, die Leistung jetzt bleibt live. Ohne die Option bleibt alles wie bisher.
- **Farbige Kacheln unten ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), PV-Joe):** Die kleinen Kacheln unten in Energiefluss und Statistik haben jetzt den farbigen Verlauf und Rahmen ihrer Farbe, wie die Kacheln oben in der Statistik.
- **Statistik: Prozente im Donut gedreht ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95)):** Die Zahlen laufen entlang des Rings und stoßen nicht mehr an den Rand.

## 0.52.0-beta.1 (Vorabversion)
- **Energiefluss: Strompreis je Stunde ([#110](https://github.com/msucimaker3112/energy-cockpit/issues/110), Idee von Wunni73):** Neue Option `price_chart`. Über dem Energiefluss steht dann der Strompreis je Stunde für heute und, wenn der Sensor eine Vorschau hat, auch für morgen, wie in der Statistik-Karte. `true` nimmt den Sensor aus `grid_price`, sonst einen eigenen Sensor. Ohne die Option bleibt alles wie bisher.
- **Statistik: Donut feiner ([#128](https://github.com/msucimaker3112/energy-cockpit/issues/128), PV-Joe):** Die Segmente sind etwas schmaler, die Prozente stehen auf Rot und Blau/Grün weiß, auf Gelb dunkelgrün.
- **Einheitliche Begriffe und Rahmen ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), PV-Joe):** In der Kachel „Solar-Ersparnis“ heißt es jetzt „Eigenverbrauch“ wie bei der Autarkie. Aktive Kacheln im Energiefluss haben nur noch eine dünne Linie mit weichem Schein statt des doppelten Rahmens. Die kleinen Kacheln unten in Energiefluss und Statistik haben Glas-Look und einen feinen Rahmen.

## 0.51.4
- **Energiefluss: Fenster der Solar-Kachel zeigt den Tageswert ([#171](https://github.com/msucimaker3112/energy-cockpit/issues/171), walle1979):** Mit `daily_from_total` stand unter „Heute bisher“ der rohe Wert des Gesamtzählers statt der Energie von heute. Jetzt zeigt das Fenster denselben Wert wie „Solar heute“ unten in der Karte, gerundet und mit PV 2 und `daily_ac`.

## 0.51.3
Fasst die Vorabversionen 0.51.3-beta.1 und beta.2 zusammen, dazu:
- **Raum-Abrechnung: korrigierte Statistikwerte kommen an ([#159](https://github.com/msucimaker3112/energy-cockpit/issues/159), aufgefallen bei der Meldung von GitHup-peter):** Die Karte merkt sich abgeschlossene Tage im Browser. Tage, die älter als 57 Tage sind, wurden erst nach einem Update oder einer geänderten Zählerliste neu geholt. Jetzt holt sie sie einmal am Tag im Hintergrund neu.
- **Spanische Übersetzung überarbeitet ([#162](https://github.com/msucimaker3112/energy-cockpit/pull/162), bananet):** Viele bisher englische Texte sind jetzt spanisch, mehrere Sätze korrigiert.

- **Energiefluss: „Haus heute“ zählte die Ladung eines Speichers mit, durch den PV 2 läuft ([#164](https://github.com/msucimaker3112/energy-cockpit/issues/164), Meldung von hlpmisch-cmyk, seit beta.2):** Mit `pv2.to_battery` steckt der Strom der zweiten Anlage im Tagesertrag, die Tagesladung dieses Speichers wurde aber nicht abgezogen. „Haus heute“ war genau um diese Ladung zu hoch, die Autarkie entsprechend daneben. Jetzt zählen `daily_charge` und `daily_discharge` dieses Speichers mit. Die Live-Werte waren richtig.
- **Statistik: Netzladung der Batterie Stunde für Stunde gerechnet ([#163](https://github.com/msucimaker3112/energy-cockpit/issues/163), Meldung und Vorschlag von fsteiger77):** In 0.51.2 kam die Netzladung aus den Summen des Zeitraums. Lädt die Batterie nachts aus dem Netz und geht tagsüber Solar direkt ins Haus, glich sich das in Tages- und Monatssummen aus, und Solar blieb im Donut und im Verlauf „Verbrauch“ bei 0. Jetzt wird die Netzladung je Stunde gerechnet (Ladung, die der Solarüberschuss der Stunde nicht deckt) und für Tag, Monat und Jahr aufsummiert. Das gilt mit `hourly_pricing`, denn nur dann lädt die Karte die Stundenwerte. Ohne Stundenwerte bleibt es bei der Rechnung aus den Summen wie in 0.51.2.

## 0.51.2
- **Statistik: Donut und Verlauf zählen die Netzladung der Batterie nicht mehr doppelt ([#163](https://github.com/msucimaker3112/energy-cockpit/issues/163)):** Lädt die Batterie aus dem Netz (zum Beispiel nachts zum günstigen Tarif), steckte diese Menge im Netzbezug und kam bei der Entladung noch einmal dazu. Die Segmente ergaben mehr als den Verbrauch, und Solar rutschte auf 0 kWh. Jetzt zählt die Netzladung (Ladung, die der Solarüberschuss nicht deckt) nur bei der Batterie, die Segmente ergeben wieder den Verbrauch. Ohne Netzladung und mit `pv_ac` ändert sich nichts. Der Euro-Wert beim Netz-Segment zeigt weiter die Kosten des ganzen Bezugs. Meldung und Analyse von fsteiger77.

## 0.51.1
- **Statistik: lange Geldwerte laufen auf dem Handy nicht mehr aus der Kachel ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), Meldung von PV-Joe):** Im Jahr und in „Gesamt“ haben Solar-Ersparnis, Einspeiseerlös und Stromkosten mehr Stellen. Auf dem Handy mit zwei Kacheln nebeneinander ragten sie rechts aus der Karte. Jetzt werden die Kacheln nicht mehr breiter als der Platz, und eine Zahl, die nicht passt, wird so viel kleiner, dass sie passt (bis höchstens auf etwa die Hälfte). Passt sie, ändert sich nichts.
- **Energiefluss: „jetzt“ in den Blasen entfällt ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), PV-Joe):** Die Blasen heißen jetzt „Autarkie“ und „Eigenverbrauch“, alle Werte oben sind ohnehin Momentwerte. Gilt auch für Englisch, Niederländisch, Spanisch und Finnisch.
- **Statistik: Donut mit abgerundeten Enden ([#128](https://github.com/msucimaker3112/energy-cockpit/issues/128), PV-Joe):** Die Segmente haben runde Enden wie der Verbrauchs-Ring im Energiefluss. Sehr kleine Segmente bleiben eckig, damit sie nicht breiter wirken als ihr Anteil, ein einzelnes Segment bleibt ein voller Ring.

## 0.51.0
Fasst die Vorabversionen 0.51.0-beta.1 bis beta.4 zusammen (Einzelheiten darunter), dazu:
- **Donut-Legende: „Ersparnis“ statt „gespart“** unter Solar und Batterie, passend zu „Kosten“ beim Netz ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), PV-Joe).

Neu in 0.51 im Überblick:
- **Energiefluss: Live-Linie über dem Haus** mit `trend: 60` ([#126](https://github.com/msucimaker3112/energy-cockpit/issues/126)), nur in der flachen Ansicht.
- **Energiefluss: `update_interval`** (1 bis 60 Sekunden) für ruhigere Zahlen und langsame Wandpanels ([#158](https://github.com/msucimaker3112/energy-cockpit/issues/158)).
- **`daily_from_total` auch für Gas, Öl und Wasser**, mit Hinweis im Assistenten ([#154](https://github.com/msucimaker3112/energy-cockpit/issues/154)).
- **Editor „Alle Felder“:** öffnet wieder auf allen Geräten ([#153](https://github.com/msucimaker3112/energy-cockpit/issues/153), [#155](https://github.com/msucimaker3112/energy-cockpit/issues/155)), deutlich schneller und mit Fehlermeldung statt leerer Fläche.
- **Statistik:** Geldkacheln und CO₂ im Glas-Look, Legendenpunkte mittig ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95)).
- **Finnische Installationsanleitung** ([#156](https://github.com/msucimaker3112/energy-cockpit/pull/156), omcberry).

## 0.51.0-beta.4 (Vorabversion)
- **Gas und Wasser mit `daily_from_total` ([#154](https://github.com/msucimaker3112/energy-cockpit/issues/154), CalvinSchwartz):** Bisher galt die Option nicht für die Gas-, Öl- und Wasser-Kachel, dort stand weiter der Zählerstand. Jetzt kommen auch `gas.daily`, `gas.heating`, `gas.hot_water` und `water.daily` aus der Langzeitstatistik, in der Einheit des Sensors (m³, L, kWh).
- **Hinweis auf „Tageswerte aus Gesamtzählern“ im Assistenten:** Die Option steht jetzt auch im Assistenten (Schritt Solar), und die Felder für Tageswerte weisen auf sie hin.
- **Energiefluss: `update_interval` ([#158](https://github.com/msucimaker3112/energy-cockpit/issues/158), therealprof):** Neue Option, 1 bis 60 Sekunden. Die Karte zeichnet höchstens so oft neu, für ruhigere Zahlen oder langsame Wandpanels. Ohne Angabe wie bisher einmal je Sekunde.
- **Statistik: Geldkacheln und CO₂ im Glas-Look ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), PV-Joe):** Solar-Ersparnis, Einspeiseerlös, Stromkosten Netz, Autarkie und die CO₂-Kachel bekommen Rahmen und Schimmer in der Farbe ihres Punkts, wie Donut, Verlauf und Strompreis seit 0.50.2.
- **Statistik: Punkte in der Donut-Legende mittig zur Schrift ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), PV-Joe).**

## 0.51.0-beta.3 (Vorabversion)
- **Editor „Alle Felder“ blieb leer ([#153](https://github.com/msucimaker3112/energy-cockpit/issues/153), [#155](https://github.com/msucimaker3112/energy-cockpit/issues/155)):** Waren Gruppen oder Verbraucher so gespeichert, wie Home Assistant sie aus dem Formular schreibt (als `"0": …, "1": …` statt als Liste), brach das Formular beim Öffnen ab. Seit 0.50.0 (Fix für #150) war das auf allen Geräten so, mit beta.2 erschien dafür die Meldung „….map is not a function“. Beide Schreibweisen gehen jetzt.

## 0.51.0-beta.2 (Vorabversion)
- **Editor „Alle Felder“ zeigt Fehler an ([#153](https://github.com/msucimaker3112/energy-cockpit/issues/153)):** Kann das Formular nicht aufgebaut werden oder bleibt es leer (gemeldet aus der iPhone-App), steht dort jetzt ein Hinweis mit der Fehlermeldung statt einer leeren Fläche. Der Assistent und der Code-Editor funktionieren weiter.
- **Editor „Alle Felder“ öffnet deutlich schneller:** Listen wie Verbraucher, Gruppen, Geräte in Gruppen, Strings, Zusatzwerte und weitere Speicher zeigen nur noch die belegten Plätze und einen freien, nicht mehr alle bis zum Maximum. Sobald der freie Platz belegt ist, erscheint der nächste. Bei einer typischen Konfiguration (9 Gruppen mit je 3 Geräten) baut das Formular so 858 statt 2002 Felder auf, bei einer leeren Karte 517.

## 0.51.0-beta.1 (Vorabversion)
- **Energiefluss: Live-Linie über dem Haus ([#126](https://github.com/msucimaker3112/energy-cockpit/issues/126), Wunsch von Moosbueffel):** Neue Option `trend: 60` (Minuten, 15 bis 240). Ein Band über dem Haus zeigt Erzeugung (gelb) und Verbrauch (türkis) der letzten Stunde, grün eingefärbt bei Überschuss, rot bei Bezug aus Netz oder Batterie. Beim Öffnen holt die Karte den Verlauf der vorhandenen Sensoren aus dem Recorder und rechnet ihn genauso wie die Live-Werte (auch mit `invert`, getrennten Netz- und Batteriesensoren, `grid2`), danach läuft die Linie live mit. Nicht in der 3D-Ansicht und der Kurzansicht. Im Editor unter „Alle Felder“. Ohne die Option ändert sich nichts und es werden keine zusätzlichen Daten geladen.

## 0.50.2
Design-Feinschliff aus der Sammelliste [#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), Wünsche von PV-Joe:
- **„Verbrauch“ statt „Hausverbrauch“:** Die Beschriftung unter der Zahl im Haus-Ring ist kürzer und passt für alle, auch ohne eigenes Haus. Mit `home.name` lässt sich weiter ein eigener Name setzen.
- **Batterie mit `soc_display: nutzbar`:** Die Zeile heißt jetzt „Nutzbar“ (statt „Ladestand … nutzbar“) und steht direkt über „Nutzbar … kWh“, die Temperatur folgt danach. Am Handy mit großer Schrift passt „Nutzbar 0 %“ so in eine Zeile.
- **Statistik: Donut, Verlauf und Strompreis im Glas-Look:** Jeder Teil steht in einer eigenen Kachel mit farbigem Rahmen und Schimmer, wie „Kosten pro Verbraucher“ (Donut gelb, Verlauf türkis, Strompreis rot).

## 0.50.1
- **Donut auf dem Handy mit Rand ([#128](https://github.com/msucimaker3112/energy-cockpit/issues/128), Hinweis von PV-Joe):** Im Hochformat klebten die Euro-Beträge der Legende am rechten Kartenrand, weil die Spalten neben dem Donut mindestens 300 px breit waren, auch wenn weniger Platz da war. Jetzt sind sie nie breiter als der Platz, rechts bleibt derselbe Abstand wie links.
- **Verlauf und Strompreis mit Farbverlauf ([#141](https://github.com/msucimaker3112/energy-cockpit/issues/141), Wunsch von gzander):** Die Balken werden nach unten dunkler, bei gestapelten Balken jeder Anteil für sich, passend zu den übrigen Balkendiagrammen.
- **Strompreis: Beschriftung „morgen“ auf dem Handy:** „morgen“ und die 6 darunter liefen auf schmalen Bildschirmen zu „morgen6“ zusammen. „morgen“ beginnt jetzt am Tageswechsel, die 6 von morgen entfällt.

## 0.50.0
- **Statistik: Donut der Energiequellen ([#128](https://github.com/msucimaker3112/energy-cockpit/issues/128), Wunsch von PV-Joe):** Neue Option `donut: true`. Unter den Geldkacheln zeigt ein Donut, woher der Verbrauch im gewählten Zeitraum kam: Netz, Solar (direkt genutzt) und Batterie. In der Mitte steht der Verbrauch in kWh, auf den Segmenten der Anteil in Prozent, in der Legende kWh, Anteil und Euro (Netz: Kosten, Solar und Batterie: Ersparnis). Gezeichnet ohne Fremdbibliothek. Im Editor unter „Alle Felder“. Ohne die Option ändert sich nichts.
- **Statistik: Verlauf und Strompreis neben dem Donut ([#126](https://github.com/msucimaker3112/energy-cockpit/issues/126), [#141](https://github.com/msucimaker3112/energy-cockpit/issues/141), [#110](https://github.com/msucimaker3112/energy-cockpit/issues/110)):** Zwei neue Optionen, die auf breiten Bildschirmen neben dem Donut stehen und auf schmalen darunter. `source_chart: true` zeigt Netz, Solar und Batterie als gestapelte Balken, passend zum Reiter je Stunde, Tag, Monat oder Jahr. `price_chart: true` zeigt den Strompreis je Stunde für heute und, wenn der Sensor eine Vorschau hat (Nord Pool, EPEX Spot, Tibber u. a., auch 15-Minuten-Preise), für morgen: günstig grün, teuer rot, die laufende Stunde umrandet. Beide gehen auch ohne Donut. Im Editor unter „Alle Felder“. Ohne die Optionen ändert sich nichts.
- **Statistik, Verlauf: Verbrauch oder Erzeugung ([#126](https://github.com/msucimaker3112/energy-cockpit/issues/126), Vorschlag von Moosbueffel):** Über dem Verlauf schaltest du jetzt um. **Verbrauch** zeigt wie bisher Netz, Solar und Batterie (zusammen der Gesamtverbrauch, also die Autarkie). **Erzeugung** zeigt Eigenverbrauch und Einspeisung (zusammen die PV-Erzeugung, also den Eigenverbrauchsanteil). Startansicht mit `source_chart_mode: consumption` oder `production`. Unter dem Verlauf steht eine kleine Legende, der Tooltip zeigt beim Verbrauch auch die Summe.
- **Raum-Abrechnung: eigene Farben für die Herkunft ([#130](https://github.com/msucimaker3112/energy-cockpit/issues/130), Wunsch von GitHup-peter):** Die Farben für Netz, Batterie und PV waren in der Raum-Abrechnung fest. Mit `colors` gelten jetzt dieselben Schlüssel wie in der Statistik-Karte: `grid_import` (Netz), `battery` (ohne Angabe gilt `battery_charge`) und `pv`. Sie wirken in den Herkunfts-Balken, im Ring, in den Tagesbalken und in den Legenden. Wer in beiden Karten dieselben Werte einträgt, bekommt dieselben Farben. Im Editor steht dafür der Abschnitt „Farben der Herkunft“. Ohne `colors` ändert sich nichts.
- **Raum-Abrechnung lädt viel schneller ([#148](https://github.com/msucimaker3112/energy-cockpit/issues/148), Meldung von smartmatic):** Bisher lud die Karte bei jedem Öffnen die Stundenwerte aller Bereiche und Haus-Zähler seit dem ersten Messtag, bis zu fast zwei Jahre am Stück, und zeigte erst danach etwas. Jetzt merkt sich der Browser die abgeschlossenen Tage (Verbrauch je Bereich nach Netz, Batterie und PV). Frisch geladen werden nur noch die letzten 57 Tage, die Woche, Monat, Grundlast und Betriebszeiten brauchen. Im Test sind das beim erneuten Öffnen rund elfmal weniger Werte. Beim allerersten Öffnen erscheint die Karte schon nach den letzten Wochen, ältere Monate laden im Hintergrund nach („ältere Monate werden geladen …“). Die Ergebnisse sind dieselben wie vorher.
- **Neue Sprache: Spanisch ([#149](https://github.com/msucimaker3112/energy-cockpit/pull/149), von bananet):** Die Texte der Karten gibt es jetzt auch auf Spanisch, von einem Muttersprachler geprüft. Sie erscheinen automatisch, wenn Home Assistant auf Spanisch steht, oder mit `language: es`. Die Editoren sind vorerst weiter deutsch. Die Texte der neuen 0.50-Funktionen (Donut, Verlauf, Strompreis) habe ich ergänzt, damit nichts auf Deutsch bleibt. Danke an bananet ([#147](https://github.com/msucimaker3112/energy-cockpit/issues/147))!
- **Doku: Beta oder bestimmte Version installieren:** Neuer Abschnitt in der Installationsanleitung und im README, für den Marketplace (⋮ → „Andere Version installieren“) und für HACS (⋮ → „Erneut herunterladen“ → „Beta-Versionen anzeigen“). Hinweis von Moosbueffel in [#126](https://github.com/msucimaker3112/energy-cockpit/issues/126).
- **Assistent: „Differenz: abziehen“ jetzt auch unter „Alle Felder“ sichtbar ([#150](https://github.com/msucimaker3112/energy-cockpit/issues/150), Meldung von CalvinSchwartz):** Der Assistent speicherte den Zähler als einzelnen Text, „Alle Felder“ erwartet eine Liste und zeigte das Feld deshalb leer. Der Assistent schreibt jetzt eine Liste und behält weitere Zähler, die schon unter „Alle Felder“ eingetragen waren. Ältere Einträge mit einem einzelnen Text erscheinen im Formular ebenfalls. Die Berechnung der Karte war nie betroffen. Gilt auch für die Raum-Abrechnung.
- **Energiefluss: Geräte in Gruppen zeigen den Namen statt der Entity-ID ([#151](https://github.com/msucimaker3112/energy-cockpit/issues/151), Meldung von CalvinSchwartz):** Ohne eigenen `name` zeigt ein Gerät in einer Gruppe jetzt den Namen aus Home Assistant, erst danach die ID. Ein eingetragener Name hat weiter Vorrang.

## 0.49.22
- **Fehler behoben, Geräte: Zeitraum „Jahr“ zeigte fast den ganzen Zählerstand ([#143](https://github.com/msucimaker3112/energy-cockpit/issues/143), Meldung von PV-Joe27):** Bei „Jahr“ fragt die Karte die Statistik ab 1. Januar in Tagesschritten ab. Home Assistant liefert für den ersten Abschnitt einer Abfrage nicht immer einen sauberen Startwert und gibt dann den ganzen Zählerstand als Änderung zurück. Bei Geräten mit langlaufendem Energiezähler stand deshalb statt dem Verbrauch seit 1. Januar fast der Zählerstand in der Karte, und „Dieses Jahr gemessen“ war entsprechend zu hoch. Die Karte beginnt die Abfrage jetzt früher und verwirft den unsicheren ersten Abschnitt. Heute, Woche und Monat sind unverändert.

## 0.49.21
- **Fehler behoben, Statistik: leere Batterie-Kacheln ohne Batterie ([#137](https://github.com/msucimaker3112/energy-cockpit/issues/137), Meldung von stepmarc):** Die Fußzeile der Statistik-Karte zeigte „Batterie – Wirkungsgrad“, „Batteriezyklen – Gesamt“ und „Batterie – Temperatur“ immer, auch ohne Batterie, dann jeweils mit einem Strich. Jede Kachel erscheint jetzt nur noch, wenn ihre Daten eingetragen sind: der Wirkungsgrad mit `battery_charge_total` und `battery_discharge_total`, die Zyklen mit `battery_charge_total` und `battery_capacity_kwh`, die Temperatur mit `battery_temp`. Wer eine Batterie eingetragen hat, sieht alles wie bisher.

## 0.49.20
- **Assistent: Hilfetexte zu „Autarkie heute“ ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), Frage von smartmatic):** Die Kachel „Autarkie heute“ zeigt einen Strich, wenn „Tagesertrag (kWh)“ im Schritt Solar oder „Netzbezug heute (kWh)“ im Schritt Netz fehlt. Beide Felder sind optional und hatten keinen Hilfetext, wer nur die Vorschläge übernahm, bekam deshalb nie einen Wert. Beide Felder sagen das jetzt. Im Schritt Batterie steht, dass die Karte dort nichts automatisch vorschlägt und die Batterie ohne Sensor fehlt. Es ändert sich nur Text im Editor, keine Anzeige und keine Rechnung.
- **Dokumentation:** Neue Seite „Häufige Fragen“ ([docs/FAQ.md](docs/FAQ.md)), verlinkt aus README, Installationsanleitung und Issue-Vorlage.

## 0.49.19
- **Fehler behoben, Geräte: ein einzelner Raum nutzte auf dem Handy nur die halbe Breite ([#120](https://github.com/msucimaker3112/energy-cockpit/issues/120), Meldung von Merlin1956):** Unter 700 px Breite legt die Geräte-Karte die Räume in zwei Spalten. Gab es nur einen Raum, blieb die zweite Spalte leer, und die Kachel war halb so breit, sodass Namen und Werte abgeschnitten wurden. Ein einzelner Raum füllt jetzt die ganze Breite. Bei zwei oder mehr Räumen und in den breiteren Ansichten ändert sich nichts.
- **Dokumentation:** Bei `standby_w` steht, dass der Wert `0` den Standby-Hinweis abschaltet ([#135](https://github.com/msucimaker3112/energy-cockpit/issues/135)).

## 0.49.18
- **Fehler behoben, Statistik: Monate und Tage verschoben, wenn das Gerät in einer anderen Zeitzone liegt ([#132](https://github.com/msucimaker3112/energy-cockpit/issues/132), Meldung und Analyse von bbrand-ai):** Home Assistant teilt die Monats- und Tageswerte nach seiner eigenen Zeitzone ein, die Karte ordnete sie nach der Zeitzone des Geräts zu. Lag das Gerät westlich von Home Assistant (zum Beispiel ein Handy in New York bei Home Assistant in Berlin), stand jeder Balken im Diagramm „Solarertrag pro Monat“ einen Monat zu früh, der laufende Monat fiel heraus, und der Rekordtag lag einen Tag daneben. Liegt das Gerät östlich, passierte das Umgekehrte. Die Statistik-Karte rechnet Monate, Tage und Stunden jetzt in der Zeitzone von Home Assistant, auch die Nächte der Grundlast. Stimmen Gerät und Home Assistant überein, läuft alles wie bisher. Die Karten Energiefluss, Geräte und Räume sind in dieser Version nicht geändert.

## 0.49.17
- **Fehler behoben, Statistik: Jahr und Gesamt leer ohne Einspeisezähler ([#133](https://github.com/msucimaker3112/energy-cockpit/issues/133), Meldung von bbrand-ai):** `grid_export_total` ist optional und zählt dann als 0 kWh. Die Prüfung, welche Monate vollständig sind, verlangte trotzdem einen Einspeisewert. Ohne Einspeisezähler galt deshalb kein Monat als vollständig, und unter „Jahr“ und „Gesamt“ standen Solar-Ersparnis, Einspeiseerlös, Stromkosten und Autarkie auf „keine Daten“. Jetzt wird die Einspeisung nur geprüft, wenn ein Einspeisezähler eingetragen ist. Ein Dummy-Sensor ist nicht mehr nötig.

## 0.49.16
- **Fehler behoben, Statistik: Hinweis bei „Kosten pro Verbraucher“ für frühere Monate ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), Hinweis von smartmatic):** Wählt man mit `month_select` einen früheren Monat (oder bei `long_term` ein früheres Jahr), zeigt „Kosten pro Verbraucher“ nur Striche, weil es diese Werte nur für Heute, Woche, den laufenden Monat und das laufende Jahr gibt. Der Hinweis dort nannte „Monat“ als vorhanden und war damit irreführend. Er sagt jetzt, dass es für frühere Monate und Jahre keine Werte gibt. Die Werte selbst ändern sich nicht.

## 0.49.15
- **Fehler behoben, Statistik: Monat und Jahr lagen bis zu eine Stunde hinter „Heute“ ([#109](https://github.com/msucimaker3112/energy-cockpit/issues/109), Meldung von Wunni73):** Die Monatswerte kommen aus der Statistik von Home Assistant, und die endet bei der letzten vollen Stunde. „Heute“ zählte die laufende Stunde schon mit. Am Monatsersten stand deshalb der Tag über dem Monat. Jetzt zählen laufender Monat, laufendes Jahr und Gesamt die laufende Stunde ebenfalls mit, auch bei den Geldwerten. Ein früherer Monat oder ein früheres Jahr bleibt unverändert, ebenso Diagramm, Jahresbudget und „Kosten pro Verbraucher“.

## 0.49.14
- **Fehler behoben, Kosten pro Verbraucher: Netzstrom für die Batterie fehlte ([#127](https://github.com/msucimaker3112/energy-cockpit/issues/127), Meldung von MichaelHeissner):** Lud die Batterie aus dem Netz und lag der Bezug über dem Hausverbrauch, tauchte dieser Teil nirgends auf. Er steht jetzt oben als Feld „davon Netzladung Batterie“ mit kWh und Kosten und zählt in der Netzkosten-Summe mit. Ohne Netzladung ändert sich nichts. Die Werte der Verbraucher bleiben gleich.

## 0.49.13
- **Statistik lädt die Vergangenheit in Etappen ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95)):** Nach den aktuellen Werten kommen zuerst die Monate dieses Jahres, dann die Vorjahre, zuletzt die Stundenwerte des Jahres für „Kosten pro Verbraucher“ und CO₂. Jahr-Reiter, Balken, Rekordtag und das gleichmäßige Jahresbudget sind dadurch deutlich früher da. Die Werte selbst ändern sich nicht.

## 0.49.12
- **Statistik: aktuelle Werte sofort, die Vergangenheit folgt ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), Meldung von PV-Joe):** Bisher wartete die Karte, bis alle Werte seit Beginn berechnet waren, bei langen Historien eine Minute und mehr. Jetzt lädt sie zuerst Heute, diesen und den letzten Monat und zeigt sie an. Jahr, Gesamt, ältere Balken, Jahresbudget und die Amortisationsprognose zeigen so lange „Vergangenheit lädt …“.
- **Abgeschlossene Zeiträume werden je Gerät gemerkt:** Sie liegen im Speicher des Browsers, auch über einen Neustart der App hinaus, und werden einmal am Tag still im Hintergrund erneuert. Nach einem Update, nach einer geänderten Karte und zum Monatswechsel werden sie neu geholt. Die Rechenwege sind unverändert.

## 0.49.11
- **Statistik zeigt, was gerade geladen wird ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), Meldung von PV-Joe):** Dauert das Laden, steht unter der Überschrift zum Beispiel „Lädt: 3/6 · 12 s · Monatswerte“. Hat es länger als 10 Sekunden gedauert, bleibt kurz stehen, welcher Teil am längsten brauchte. Bei schnellem Laden erscheint nichts.
- **Statistik beim erneuten Öffnen sofort da ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), Meldung von PV-Joe):** Wechselst du die Ansicht und kommst zurück, zeigt die Karte sofort die Werte vom letzten Besuch desselben Tages und ersetzt sie, sobald die frischen Daten geladen sind. Das erste Öffnen nach einem Neuladen der Seite dauert bei langen Historien weiterhin.

## 0.49.10
- **Fehler behoben, Statistik mit großer Schrift ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), Meldung von PV-Joe):** Auf Tabletbreite ragten die Geldkacheln rechts aus der Karte. Passen sie nicht nebeneinander, stehen sie jetzt zu zweit, am Handy untereinander. Ohne vergrößerte Schrift und wo sie bisher passten, ändert sich nichts.
- **Statistik lädt beim erneuten Öffnen schneller ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), PV-Joe und smartmatic):** Frühere Jahre bei stundengenauen Preisen und die CO₂-Werte früherer Monate wurden bei jedem Besuch neu geladen, die Kosten pro Verbraucher nach jeder Preisänderung. Jetzt merkt sich die Karte sie, bis die Seite neu geladen wird. Kosten pro Verbraucher und CO₂ laden außerdem gleichzeitig. Der allererste Aufbau bleibt bei langen Historien ähnlich lang.

## 0.49.9
- **Fehler behoben, Einrichtungsassistent:** Die Vorschläge griffen schon bei einem einzelnen Stichwort und lagen teils völlig daneben, zum Beispiel die Batterie als PV-Leistung, der Kühlschrank als Netzbezug oder ein Handy-Akku als Ladestand. Jetzt muss ein Sensor zum Feld passen: Wechselrichter, Netzzähler, Speicher und Verbraucher werden auseinandergehalten, Tages-, Monats- und Gesamtzähler ebenso. Passt nichts sicher, gibt es lieber keinen Vorschlag. Die Auswahlliste bleibt vollständig, bestehende Karten ändern sich nicht.
- **Fehler behoben, Geräte & Verbrauch:** „Räume und Geräte aus Bereichen vorschlagen“ übernimmt Wechselrichter, Netzzähler und Speicher nicht mehr als Verbraucher.

## 0.49.8
- **Energiefluss, große Schrift am Tablet ohne Scrollen (optional, `compact: info`, [#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), Anlass smartmatic):** Die flache Anordnung der Kurzansicht mit allen Zeilen in den Kacheln und größeren Zahlen. Im Editor unter „Kurzansicht“: „Immer, mit Zusatzinfos (Tablet)“. Ohne die Auswahl ändert sich nichts.
- **3D-Ansicht mit großer Schrift am Tablet ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), Rückmeldung von smartmatic):** Das Bild blieb über dem Text stehen, obwohl die Kachel nach dem Einpassen breit genug war. Jetzt wird bei der endgültigen Breite neu entschieden, die Kacheln werden niedriger. Ohne vergrößerte Schrift und am Handy ändert sich nichts.
- **Fehler behoben, Geräte & Verbrauch:** Bei Geräten ohne Schalter (nur Leistungssensor) stand „seit 1 min“, obwohl sie viel länger liefen. Dort steht jetzt „an“.
- **Fehler behoben, Kurzansicht:** Zwischen zwei Speichern war die Lücke mehr als doppelt so groß wie zwischen den anderen Kacheln.

## 0.49.7
- **3D-Ansicht mit großer Schrift ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95)):** Wurde eine Kachel etwas zu schmal für das mitgewachsene Bild, rutschte das Bild sofort über den Text und die Kachel wurde fast doppelt so hoch. Jetzt bleibt das Bild zuerst kleiner neben dem Text, wenn dort nachgemessen alles hineinpasst. Erst danach steht es wie bisher darüber. Ohne vergrößerte Schrift ändert sich nichts.

## 0.49.6
- **Fehler behoben, Energiefluss am Handy (Meldung von HAGr6, [#119](https://github.com/msucimaker3112/energy-cockpit/issues/119)):** Beim Einpassen auf die Bildschirmhöhe standen bis zu vier Verbraucher-Kacheln schmal nebeneinander, die Namen brachen mitten im Wort. Ist die Karte am Handy mit „Textgröße“ groß oder sehr groß schon auf die kleinste Stufe verkleinert, stehen jetzt höchstens zwei Verbraucher pro Reihe. Dabei wird nichts anderes kleiner, die Karte wird nur etwas höher. In allen anderen Fällen sowie auf Tablet und PC bleibt alles wie bisher.

## 0.49.5
- **Fehler behoben, Energiefluss am Handy ([#119](https://github.com/msucimaker3112/energy-cockpit/issues/119)):** Die Änderung aus 0.49.4 wird zurückgenommen. Sie machte die Kacheln für Solar, Netz und Batterie schmal, Texte wurden abgeschnitten, und `fit_screen` wirkte am Handy nicht mehr. Das Einpassen verhält sich wieder wie in 0.49.3 und früher.

## 0.49.4
- **Fehler behoben, Energiefluss am Handy (Meldung von HAGr6, [#119](https://github.com/msucimaker3112/energy-cockpit/issues/119)):** Beim Einpassen auf die Bildschirmhöhe (`fit_screen`) wurden die Kacheln der Verbraucher zu viert nebeneinander gequetscht und kaum lesbar. Muss die Karte dafür am Handy unter 80 % schrumpfen, bleibt sie jetzt in voller Größe und lässt sich scrollen.
- **Statistik, CO₂-Kachel (Wunsch von PV-Joe, [#95](https://github.com/msucimaker3112/energy-cockpit/issues/95)):** „kg“ und „%“ in der Farbe des Werts. Das „?“ nennt die Integration Electricity Maps mit Link zur Anleitung, ebenso der Einrichtungsassistent.

## 0.49.3
- **Statistik, Textgröße am Tablet (Meldung von PV-Joe, [#95](https://github.com/msucimaker3112/energy-cockpit/issues/95)):** Mit größerer „Textgröße“ verkleinerte die Karte alles wieder, sobald sie vollständig geladen war, weil sie auf eine Bildschirmhöhe eingepasst wurde. Jetzt bleibt die Größe, und die Seite lässt sich scrollen. Wer das Einpassen behalten will, setzt `fit_screen: true`.
- **Statistik, CO₂-Werte:** so groß wie die anderen Werte (Wunsch von PV-Joe, [#95](https://github.com/msucimaker3112/energy-cockpit/issues/95)).

## 0.49.2
- **Statistik, schnellerer Aufbau:** Mit „Kosten pro Verbraucher“ blieb die ganze Seite leer, bis alle Stundenwerte des Jahres geladen waren. Jetzt erscheinen Kacheln und Diagramm sofort, die Kosten pro Verbraucher folgen („Wird geladen …“). Die abgeschlossenen Monate merkt sich die Karte, bis die Seite neu geladen wird, ein erneuter Besuch geht deshalb viel schneller. Mit Stundenpreisen (`hourly_pricing`, `grid_price_times`) warten die Geldwerte weiterhin auf die Stunden.

## 0.49.1
- **Statistik, CO₂-Kachel (Wunsch von PV-Joe, [#95](https://github.com/msucimaker3112/energy-cockpit/issues/95)):** Kürzere Titel („Netzbezug“, „Ersparnis“, „Fossil“), alle Werte in einer Zeile auch am Handy, farbige Werte (fossil bis 20 % grün, bis 50 % gelb, darüber rot) und ein „?“ mit der Erklärung.
- **Statistik, Grundlast nach Netzbezug gewichtet (optional, `baseload_avg_price: import` und `baseload_import_entity`, Beitrag von abbabubba, [#121](https://github.com/msucimaker3112/energy-cockpit/pull/121)):** Jede Stunde zählt so stark, wie in ihr Strom bezogen wurde.
- **Energiefluss, Preis-Sensor je Verbraucher im Editor ([#120](https://github.com/msucimaker3112/energy-cockpit/issues/120)):** `consumers[].price` steht jetzt unter „Alle Felder“ und in der Anleitung.

## 0.49.0
- **Statistik, Grundlast zum Durchschnittspreis (optional, `baseload_avg_price`, Beitrag von abbabubba, [#113](https://github.com/msucimaker3112/energy-cockpit/pull/113)):** Bei Zeittarifen rechnet die Kachel die Jahreskosten mit dem Mittel der Stundenpreise der letzten 7 Tage, nicht mit dem Preis der aktuellen Stunde.
- **Statistik, Monat antippen (optional, `month_select`, [#117](https://github.com/msucimaker3112/energy-cockpit/issues/117)):** Die Geldkacheln zeigen den angetippten Monat.
- **CO₂ (optional, `co2_intensity` und `co2_fossil` in der Statistik, `grid.co2_intensity` und `grid.co2_fossil` im Energiefluss, Wunsch von PV-Joe, [#115](https://github.com/msucimaker3112/energy-cockpit/issues/115)):** CO₂ aus dem Netzbezug, durch Solar vermiedene Menge und fossiler Anteil; im Energiefluss CO₂ pro Stunde beim Bezug.
- **Energiefluss, Watt je kWp (optional, `pv.show_wkwp`, `pv2.show_wkwp`, Wunsch von PV-Joe, [#114](https://github.com/msucimaker3112/energy-cockpit/issues/114)):** Zusätzlich zu den Prozent.
- **Statistik, „Nicht erfasst“ bei den Kosten pro Verbraucher (optional, `cost_rest`, [#95](https://github.com/msucimaker3112/energy-cockpit/issues/95)).**
- **Statistik, Fußzeile ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95)):** „Solar gesamt“ steht jetzt an erster Stelle, danach „Rekordtag“. Die Batterietemperatur lässt sich mit `hide: [battery_temp]` ausblenden.
- **Texte und Schrift ([#95](https://github.com/msucimaker3112/energy-cockpit/issues/95)):** „davon Grundpreis“ heißt jetzt „Anteil Grundpreis“. Die Uhrzeit im Energiefluss ist so groß wie die Überschrift.
- **Tests:** `test/v0490.html` und `test/stats-baseload.html`.

## 0.48.0
- **Energiefluss, Schriftgrößen am Haus (optional, `home_label_size` und `home_percentage_size`, Wunsch von Cle2301, [#102](https://github.com/msucimaker3112/energy-cockpit/issues/102)):** Die Beschriftung „Hausverbrauch“ unter der Zahl und die Prozente darüber (Solar, Batterie, Netz) lassen sich jetzt getrennt vergrößern, unabhängig von `home_size`. Zum Beispiel `home_label_size: 1.5`. Auch in der 3D-Ansicht und im Editor.
- **Energiefluss, Netz mit zwei Sensoren (optional, `grid.power_import` und `grid.power_export`, Wunsch von sholter42, [#111](https://github.com/msucimaker3112/energy-cockpit/issues/111)):** Für Anlagen, die Bezug und Einspeisung als zwei positive Sensoren liefern statt einem mit Vorzeichen (zum Beispiel Growatt über Solax Modbus). Die Karte rechnet Bezug minus Einspeisung. Auch im Assistenten und im Editor.
- **Energiefluss, Animationen aus (optional, `animations: off`):** Schaltet alle Bewegungen ab, auch das Hochzählen der Zahlen, unabhängig von der Einstellung am Gerät. Das entlastet ältere Wandtablets: In der Messung sinkt die Rechenlast der Karte auf etwa die Hälfte, in der 3D-Ansicht auf ein Drittel.
- **Energiefluss, weniger Rechenlast:** Ist die Karte nicht zu sehen (weggescrollt, anderer Browser-Tab, Bildschirm aus), hält sie ihre Animationen an und zählt Zahlen nicht hoch.
- **Statistik, Gesundheit der Batterie (Wunsch von PV-Joe, [#95](https://github.com/msucimaker3112/energy-cockpit/issues/95)):** Die Kachel heißt jetzt „Batterie (SOH)“ mit der Beschriftung „Gesundheit“. So passt sie am Handy in eine Zeile mit dem Wert, wie die anderen Batterie-Kacheln.
- **Tests:** Neue Seite `test/v0480-wishes.html`.

## 0.47.0
- **Energiefluss, Prognose auch für die zweite Anlage (optional, `pv2.forecast`, `pv2.forecast_tomorrow`, `pv2.forecast_day_after`, Wunsch von SVHennenbach, [#104](https://github.com/msucimaker3112/energy-cockpit/issues/104)):** Die Kachel der zweiten Anlage zeigt ihre eigene „Prognose heute“. Die Kacheln unten (morgen, übermorgen und mit `forecast_swap` auch heute) zeigen die Summe beider Anlagen. Hat nur eine Anlage einen Sensor, zählt nur diese. Auch die Erklärung „Warum?“ rechnet für morgen mit der Summe. Ohne die neuen Felder bleibt alles wie bisher. Im Editor unter „Solar“ als „Zweite Anlage: Prognose …“.
- **Preise nach Uhrzeit (optional, `grid_price_times`, Wunsch von Facebook-Nutzern, [#105](https://github.com/msucimaker3112/energy-cockpit/issues/105)):** Eine Liste wie `- {from: 0, to: 5, ct: 25.5}` gibt Zeiten mit eigenem Preis an (auch über Mitternacht). Der Energiefluss rechnet die Kosten pro Stunde damit, die Statistik rechnet Stromkosten, Ersparnis und Kosten pro Verbraucher Stunde für Stunde, auch rückwirkend. Im Assistenten bei „Preise“ (Energiefluss und Statistik).
- **Energiefluss, Tageswert je Verbraucher (optional, `consumers[].daily`, `daily_name`, `daily_from_home`, [#106](https://github.com/msucimaker3112/energy-cockpit/issues/106)):** Eigene Kachel „Wallbox heute“ unten in der Karte. Mit `daily_from_home: true` zieht die Karte den Wert von „Haus heute“ ab („Haus heute ohne Wallbox“).
- **Energiefluss, Preis je Verbraucher (optional, `consumers[].price_ct`):** Zeigt die Kosten pro Stunde in der Kachel, zum Beispiel „0,19 €/h“. Nützlich bei zwei Zählern mit verschiedenen Tarifen.
- **Energiefluss, Statuskachel EIN/AUS (optional, `secondary` ohne Leistungssensor, `secondary_mode: status`, [#108](https://github.com/msucimaker3112/energy-cockpit/issues/108)):** Geräte ohne Leistungsmessung (Schalter, `input_boolean`, Binärsensor, Text) zeigen EIN, AUS oder Unbekannt. Die Kachel zählt nicht zum Verbrauch. Im Assistenten: „Statuskachel ohne Leistungssensor hinzufügen“.
- **Energiefluss, Vorzeichen für Verbraucher (optional, `consumers[].invert`, auch in Gruppen):** Für Sensoren, die den Verbrauch negativ melden. Bisher zeigte die Kachel nichts, und „Nicht erfasst“ wurde um das Doppelte zu groß.
- **Energiefluss, Batterie ([#107](https://github.com/msucimaker3112/energy-cockpit/issues/107)):** Die Option heißt jetzt „Laden und Entladen vertauschen (Vorzeichen umkehren)“ mit einem Hinweis, woran man sie erkennt. Dokumentation ergänzt.
- **Fehler behoben, Energiefluss:** Ist `grid2.entity` derselbe Sensor wie `grid.entity`, zählte der Bezug doppelt (Ring zu groß). Die Karte ignoriert `grid2` jetzt in diesem Fall.
- **Dokumentation:** `plus` bei Verbrauchern wirkt nur zusammen mit `minus`. Beispiel für Z1/Z2 mit zwei Preisen in der Anleitung „Zwei Zähler in Reihe“.
- **Tests:** `test/v0453-wishes.html` prüft die Summen, die einzelnen Anlagen und den Tausch `forecast_swap`. Neue Seite `test/v0470-big.html` prüft Preise nach Uhrzeit (Funktionen und Statistik), Tageswert mit Abzug, Statuskacheln, `invert`, den `grid2`-Schutz, den Preis je Verbraucher und die Felder im Assistenten.

## 0.46.0
- **Energiefluss, Anlagenleistung in Prozent (optional, `pv.kwp` und `pv2.kwp`, Wunsch von PV-Joe, [#103](https://github.com/msucimaker3112/energy-cockpit/issues/103)):** Trägst du die Anlagenleistung in kWp ein (zum Beispiel `kwp: 9.8`), zeigt die Solar-Kachel rechts neben der Leistung in Prozent, wie viel davon gerade erzeugt wird. Das gilt auch in der 3D-Ansicht und für die zweite Anlage. Ohne Angabe bleibt alles wie bisher. Im Editor unter „Solar“ als „Anlagenleistung (kWp)“.
- **Energiefluss, einzelne Strings im Editor (Wunsch von 84c7958vct-pixel, [#101](https://github.com/msucimaker3112/energy-cockpit/issues/101)):** Bis zu 8 Strings lassen sich jetzt direkt im Assistenten eintragen („String 1: Leistung“ und „String 1: Name“, unter „Solar“), nicht mehr nur im YAML. Die Solar-Kachel zeigt pro String eine Zeile mit Name und Leistung. Leere Einträge fallen weg. Für die zweite Anlage (`pv2.strings`) gibt es die Felder im Formular unter „Alle Felder“.
- **Statistik, Reihenfolge (Wunsch von PV-Joe, [#95](https://github.com/msucimaker3112/energy-cockpit/issues/95)):** „Kosten pro Verbraucher“ steht jetzt direkt unter den vier Geldkacheln, weil beide Kosten zeigen. Amortisation und Grundlast folgen darunter.
- **Dokumentation, Vollbild ohne Seitenleiste:** In der Installationsanleitung und im README steht jetzt, wie ein Wandtablet oder Fernseher ohne Seitenleiste und Kopfzeile läuft: mit der HACS-Erweiterung Kiosk Mode und `?kiosk` (oder `?hide_sidebar`, `?hide_header`) an der Adresse des Dashboards.
- **Tests:** Neue Seite `test/v0453-wishes.html` (Strings, kWp in Prozent, Reihenfolge in der Statistik, Felder im Assistenten).

## 0.45.2
- **Energiefluss, Größe der Zahl über dem Haus (optional, `home_size`, Wunsch von Cle2301, [#102](https://github.com/msucimaker3112/energy-cockpit/issues/102)):** Mit einer Zahl (zum Beispiel `home_size: 1.5`) wird nur die Zahl über dem Haus größer, auch in der 3D-Ansicht und in der Kurzansicht. Gut für Wandtablets. Ohne Angabe bleibt alles wie bisher. Im Editor unter „Größe der Zahl über dem Haus“.
- **Statistik, Gesundheit der Batterie (optional, `battery_soh`, Wunsch von PV-Joe, [#100](https://github.com/msucimaker3112/energy-cockpit/issues/100)):** Ein Sensor mit dem Gesundheitszustand (SOH) in Prozent erscheint als eigene Kachel in der Fußzeile. Ohne Sensor ändert sich nichts.
- **Statistik, Grundlast:** Der Betrag in Euro steht jetzt in der Farbe der Kachel statt in Weiß (Wunsch von PV-Joe, [#95](https://github.com/msucimaker3112/energy-cockpit/issues/95)).
- **Energiefluss, Wetterband:** Das „?“ hat jetzt dieselbe türkise Farbe wie die anderen „?“ der Karte (Wunsch von PV-Joe, [#95](https://github.com/msucimaker3112/energy-cockpit/issues/95)).
- **Statistik-Assistent:** Der Text im Schritt „Gesamtzähler“ sagte noch, alle drei Zähler seien Pflicht. Pflicht sind PV und Netzbezug, die Einspeisung ist optional ([#85](https://github.com/msucimaker3112/energy-cockpit/issues/85)).
- **Tests:** Neue Seite `test/v0452-wishes.html`.

## 0.45.1
- **Energiefluss, „Ruhende Verbraucher ausblenden“ (`hide_zero`) ging verloren:** Ohne „Nur die größten Verbraucher“ (`consumers_top`) erschienen ruhende Verbraucher wieder, sobald sich die Karte neu aufbaute, zum Beispiel am Handy beim Wechsel in die Kurzansicht. Jetzt reicht `hide_zero` allein. Gemeldet in [#99](https://github.com/msucimaker3112/energy-cockpit/issues/99).
- **Energiefluss, Batterie:** Die Zeile „Entladung“ steht nur noch, wenn sie vom Ausgang abweicht. Bisher doppelte sie die große Zahl. Hinweis von Wunni73 in [#95](https://github.com/msucimaker3112/energy-cockpit/issues/95).
- **Energiefluss, Anteil in % (`show_share`):** jetzt auch in der Kurzansicht (zum Beispiel am iPhone) und bei der Kachel „Nicht erfasst“. Wünsche von PV-Joe in [#95](https://github.com/msucimaker3112/energy-cockpit/issues/95).
- **Statistik ohne Einspeisung:** `grid_export_total` ist jetzt optional. Bei einer Inselanlage ohne Einspeisung lässt du das Feld leer, die Einspeisung zählt dann als 0 kWh. Bisher blieb die Karte bei der Einrichtung stehen. Gemeldet in [#85](https://github.com/msucimaker3112/energy-cockpit/issues/85).
- **Tests:** Zwei Layout-Tests hingen von der Fenstergröße ab (`fit_screen` verkleinerte die Karte) und prüfen jetzt ohne Skalierung.

## 0.45.0
- **Energiefluss, Zahlen rechts neben der Leistung (Wünsche von PV-Joe, [#95](https://github.com/msucimaker3112/energy-cockpit/issues/95)):** Mit `show_share: true` zeigt jeder Verbraucher rechts neben der Leistung seinen **Anteil am Hausverbrauch in Prozent**. Mit `show_soc: true` zeigt die Batterie-Kachel rechts neben der Leistung den **Ladestand in Prozent** (gesamt, nicht „nutzbar“). Beides in derselben Farbe und Größe wie die Leistung, optional und im Editor unter „Alle Felder“.
- **Energiefluss, zweite Anlage durch einen Speicher:** Die Zeile bei einem Speicher mit `pv2.to_battery` heißt jetzt auch „Solar-Eingang … · Ausgang …“, wenn kein `power_in` (AC-Ladung) eingetragen ist. Mehrere Speicher mit eigenen Solarmodulen gehen so: erste Anlage als `pv` mit `pv_to_battery: direkt`, zweite als `pv2` mit `to_battery: 2` (zweiter Speicher unter `batteries`). Anlass: Frage von kotana in [#98](https://github.com/msucimaker3112/energy-cockpit/issues/98).
- **Statistik, Batterieverluste bei der Ersparnis: `battery_losses: true`.** Von der Batterie kommen nur etwa 90 % der geladenen Energie wieder heraus, der Rest hat nichts gespart, wurde aber als „selbst genutzt“ gezählt. Mit der Option (und den Gesamtzählern für Ladung und Entladung) zieht die Karte den Verlust von Solar-Ersparnis und Amortisation ab. Der Wirkungsgrad kommt aus den Zählern oder aus `battery_efficiency` (eine Zahl in Prozent oder ein Sensor/Helfer mit dem Wirkungsgrad). Optional, ohne die Option ändert sich nichts. Nicht mit `pv_ac`. Im Editor unter „Alle Felder“. Anlass: [#97](https://github.com/msucimaker3112/energy-cockpit/issues/97).

## 0.44.1
- **Fehler behoben, Energiefluss: `grid_side: right` wirkte in der 3D-Ansicht nicht.** Im Editor ließ sich „Netz-Kachel: Seite“ auch bei der 3D-Darstellung einstellen, die Karte ignorierte es aber still. Jetzt gilt die Option auch in der 3D-Ansicht: Das Netz steht rechts neben dem Haus (mit Batterie darüber), am Handy stehen Solar und Netz nebeneinander unter dem Haus. Anlass: Meldung von Cross1310 in [#95](https://github.com/msucimaker3112/energy-cockpit/issues/95).

## 0.44.0
- **Feinschliff am Handy (Sammel-Issue [#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), Vorschläge von PV-Joe):**
  - **Energiefluss, Kopfzeile:** Die Blasen „Autarkie jetzt“ und „Eigenverbrauch jetzt“ haben farbige Punkte (auf allen Geräten). Am Handy stehen sie gleich breit in einer eigenen Zeile unter dem Titel, mit mehr Abstand zum Wetterband.
  - **Energiefluss, Wetter:** Die Werte sind weiß statt grau, und ein „?“ im Kreis zeigt, dass ein Tipp die Stundenwerte öffnet.
  - **Statistik, Monatszeile unter dem Diagramm:** Farbige Punkte vor Solar, Bezug, Einspeisung und Autarkie, die Werte von Bezug und Einspeisung sind fett wie die von Solar.
  - **Statistik, Geldkacheln am Handy:** Die Zahlen stehen nebeneinander auf einer Linie, auch wenn eine Beschriftung („Stromkosten Netz“) in zwei Zeilen umbricht.
- **Energiefluss, Netz-Kachel rechts: `grid_side: right`.** Das Netz steht rechts neben dem Haus (mit Batterie darüber), links bleiben nur Solar und Solar 2. Die Karte wird niedriger, besonders ohne Batterie, am Handy und in der Kurzansicht. Optional, im Editor unter „Alle Felder“. Anlass: Wunsch von mairj2345 in [#95](https://github.com/msucimaker3112/energy-cockpit/issues/95) und Cross1310 in [#96](https://github.com/msucimaker3112/energy-cockpit/issues/96).
- **Editor, Prognose heute:** Die beiden Schalter für die Prognose (`forecast_swap` für die ausführliche Ansicht, `compact_forecast` für die Kurzansicht) stehen jetzt direkt untereinander und heißen „Prognose heute: unten neben morgen und übermorgen (ausführliche Ansicht)“ und „Prognose heute: in der Solar-Kachel (Kurzansicht)“. Vorher standen sie weit auseinander und hießen fast gleich. Auch die Hilfetexte verweisen aufeinander. Anlass: Hinweis von Wunni73 in [#95](https://github.com/msucimaker3112/energy-cockpit/issues/95).
- **Energiefluss, Haus-Symbol im Ring:** Das Symbol ist größer und steht in einer abgerundeten Kachel, wie die Symbole der anderen Kacheln (breite Ansicht größer, Kurzansicht kleiner). Neu und optional: `home_icon_color: autarkie` färbt es nach der Autarkie, **grün** bei 100 %, **gelb** von 50 bis 99 %, **rot** darunter. Ohne die Option bleibt es türkis. Im Editor unter „Alle Felder“. Anlass: [#93](https://github.com/msucimaker3112/energy-cockpit/issues/93).

## 0.43.0
- **Statistik, Feinschliff (Sammel-Issue [#95](https://github.com/msucimaker3112/energy-cockpit/issues/95), Vorschläge von PV-Joe):**
  - **Amortisation:** Der verdiente Betrag steht rechts, so groß wie die Prozentzahl, darunter „von … € Investition“. Unten links „Amortisation ca. … € pro Jahr“, rechts „fertig ca. …“.
  - **Grundlast:** Die Kosten stehen rechts in der Größe der Watt-Zahl, darunter „pro Jahr“ (ohne „≈“). Zahl und Balken haben die Farbe von „Haus“ (`colors.home`), nicht mehr Gelb wie Solar.
  - **Kosten pro Verbraucher:** Der Titel heißt jetzt „pro“ statt „je“. Netzkosten und Ersparnis stehen als zwei Blasen unter dem Titel, links und rechts. Die Höhe bleibt beim Wechsel des Zeitraums gleich.
  - **Kopfzeile am Handy:** Die Reiter (Heute, Woche, Monat …) haben Abstand zum Titel, wenn sie darunter umbrechen.
- **Energiefluss, Speicher vor dem Wechselrichter:** Die Zeile in der Batterie-Kachel heißt jetzt „Solar-Eingang … · Ausgang …“ statt „Eingang“ (nur ohne zweite Anlage am Speicher). Anlass: [#94](https://github.com/msucimaker3112/energy-cockpit/issues/94).
- **Statistik, Geldwerte Stunde für Stunde: `hourly_pricing`.** Mit `hourly_pricing: true` und einem `grid_price`-Sensor mit Langzeitstatistik rechnen Stromkosten Netz, Solar-Ersparnis und Einspeiseerlös jetzt je Stunde mit dem Preis dieser Stunde (Einspeisung mit dem Stundenmittel von `feed_in`, wenn es ein Sensor ist), für Heute, Woche, Monat, Jahr und Gesamt. Bei Zeittarifen mit günstigem Nachtstrom zeigen die Kacheln so die echten Kosten statt Menge mal heutigem Preis. Stunden ohne Preisstatistik zählen wie bei den Kosten je Verbraucher mit `grid_price_history`, danach mit dem heutigen Preis. Wechselt der Preis innerhalb einer Stunde (etwa um 23:30), rechnen Bezug und Einspeisung dieser Stunde in 5-Minuten-Schritten, solange die Kurzzeitstatistik des Recorders noch vorhanden ist (Standard 10 Tage), sonst mit dem Stundenmittel. Die Solar-Ersparnis zählt selbst genutzten Solarstrom je Stunde, und „Selbst genutzt“ in der Kachel zeigt dieselben kWh. Einspeisung aus der Batterie außerhalb der Solarstunden verringert ihn damit nicht mehr. Die Kacheln bleiben dann auch sichtbar, wenn der Preis gerade 0 oder negativ ist, und die Fußzeile zeigt den Preis statt „Preise konfigurieren“. Der Hinweis in der Langzeit-Ansicht nennt dann die Stundenpreise statt der heutigen Preise (auch auf Englisch, Niederländisch, Französisch und Finnisch). Standard ist aus, dann und ohne Preisstatistik bleibt alles wie bisher. Einschalten auch im Editor unter „Alle Felder“.

## 0.42.2
- **Fehler behoben, Energiefluss: Solar-Zähler mit negativen Werten.** Meldet ein Zähler die Erzeugung als negative Zahl (zum Beispiel ein Zweirichtungszähler), stand Solar immer auf „Inaktiv“ und der Eigenverbrauch fehlte. Für Netz und Batterie gab es `invert` schon, für Solar nicht. Jetzt gibt es `pv.invert: true` und `pv2.invert: true`, auch im Editor (Solar und zweite Anlage). Ohne die Option bleibt alles wie bisher. Anlass: [#96](https://github.com/msucimaker3112/energy-cockpit/issues/96).

## 0.42.1
- **Fehler behoben, Energiefluss mit `pv_to_battery: direkt`: Laden aus dem Netz wurde nicht angezeigt.** Lud der Speicher (zum Beispiel Zendure Hyper 2000) nachts oder bei wenig Sonne aus dem Netz, fehlten Linie und Hinweis. Jetzt zeigt die Batterie-Kachel die Zeile „Laden vom Netz“, und die Linie zwischen Haus und Batterie läuft in Netzfarbe zum Speicher. Mit `battery.power_in` (AC-Eingangsleistung) gilt der Sensorwert, sonst schätzt die Karte aus dem Ladesensor: Ladung minus Solar-Überschuss. Ohne Ladesensor bleibt alles wie bisher. Der Hausverbrauch war schon richtig. Anlass: [#94](https://github.com/msucimaker3112/energy-cockpit/issues/94).
- Die Versionsnummer im Bundle stimmt wieder (0.42.0 meldete intern noch 0.41.0).

## 0.42.0
- **Energiefluss, Batterie vor dem Wechselrichter: `big_value: out` und `self_consumption`.** Für Speicher wie den Zendure Hyper 2000: Mit `battery.big_value: out` zeigt die große Zahl der Batterie-Kachel den Ausgang ins Haus (bei Durchleitung und Entladung), die Entladeleistung steht darunter in einer Zeile „Entladung“. Bei Ladung bleibt die Ladeleistung. Mit `battery.self_consumption` (Sensor oder `true` für „berechnen“) zeigt die Kachel zusätzlich den Eigenbedarf des Speichers. Beides ist aus, bis du es setzt, und wirkt nur mit `pv_to_battery: direkt`. Im Editor unter „Batterie“, Texte auch in den vier Übersetzungen. Anlass: [#92](https://github.com/msucimaker3112/energy-cockpit/issues/92).
- **Statistik, „Erzeugung“ statt „Erzeugt“.** In der Tabelle der Tageswerte heißt die Zeile jetzt „Erzeugung“ (Englisch „Production“, Niederländisch „Opwekking“, Französisch „Production“, Finnisch „Tuotanto“). Anlass: [#90](https://github.com/msucimaker3112/energy-cockpit/issues/90).
- **Glossar:** Neue Seite [`docs/GLOSSAR.md`](docs/GLOSSAR.md) erklärt die Begriffe der Karten (Eigenverbrauch, Autarkie, Erzeugung, Eigenbedarf …) und die Schreibregeln der Oberfläche.

## 0.41.0
- **Energiefluss, ruhende Verbraucher ausblenden: `hide_zero`.** Mit `hide_zero: true` verschwinden Einzelverbraucher, Gruppen und Geräte in Gruppen, die unter ihrer Schwelle liegen (`on_w`, Standard 10 W), und erscheinen sofort wieder, sobald sie laufen. Damit nichts flackert, muss ein Eintrag `hide_zero_delay` Sekunden (Standard 30) ruhen, bevor er verschwindet. Beim Laden der Seite sind ruhende Einträge gleich weg. Sie zählen weiter zum Hausverbrauch und zu „Nicht erfasst“. Geht auch zusammen mit `consumers_top`. Im Editor unter „Alle Felder“.
- **Energiefluss, „Warum?“ auch für Solar und Batterie.** Mit `why: true` (nicht nur an der Netz-Kachel) erscheint ein „?“ an Solar und an jeder Batterie. Solar erklärt, wohin der Strom geht und warum er gerade so wenig ist (Nacht mit Sonnenaufgang, tiefe Sonne, Wetter und Bewölkung, Tageswert gegen Prognose) und warum es ins Netz geht. Die Batterie erklärt, woher die Ladung kommt (Solar oder Netz), wen sie versorgt, oder warum sie nichts tut (leer, voll, Betriebsart oder Sperrzeit). Nur an einzelnen Kacheln im YAML: `why: [grid]` oder `why: [pv, battery]`. Alle Texte gibt es auch auf Englisch, Niederländisch, Französisch und Finnisch (von mir übersetzt, Verbesserungen willkommen). Anlass: [#50](https://github.com/msucimaker3112/energy-cockpit/issues/50).
- **Energiefluss, Öl statt Gas: `gas.fuel: oil`.** Die Kachel heißt „Öl“, trägt das Symbol `mdi:oil` und zeigt Liter. Sensoren in kWh, Liter oder m³ sind möglich, kWh rechnet die Karte mit `kwh_per_l` (Standard 10) in Liter um. Im Editor unter „Gas oder Öl“ und im Assistenten (Schritt „Gas/Wasser“). Anlass: [#87](https://github.com/msucimaker3112/energy-cockpit/issues/87).
- **Energiefluss, Zusatzwerte an Gas und Wasser.** Wie bei Solar, Netz und Batterie gibt es `extra` jetzt auch an der Gas- und der Wasser-Kachel, zum Beispiel die Kesseltemperatur. Mit `no_name: true` (oder `name: ""`) steht nur der Wert da, ohne Namen. `no_name` gilt für alle Zusatzwerte.
- **Energiefluss, mehrere Wasserzähler.** `water` darf eine Liste sein, jeder Zähler bekommt eine eigene Kachel mit eigenem Namen (bis zu vier), auch in der 3D-Ansicht. Im Editor gibt es dafür „Zweiter Wasserzähler“ und „Dritter Wasserzähler“. Ein einzelner `water`-Eintrag bleibt unverändert. Anlass: [#82](https://github.com/msucimaker3112/energy-cockpit/issues/82).

## 0.40.0
- **Geräte & Verbrauch, Schriftgröße: `text_size` und `label_size`.** Die Geräte-Karte versteht jetzt beide Optionen wie Energiefluss und Statistik: `gross`, `sehr_gross` oder eine Zahl vergrößern die Texte, eine Zahl auch die großen Werte, `label_size` nur die Texte. Im Editor unter „Allgemein“. Anlass: [#86](https://github.com/msucimaker3112/energy-cockpit/issues/86).
- **Statistik, Amortisation: „von … zurückverdient“ in der Zeile mit der Prozentzahl.** Der Betrag steht jetzt rechtsbündig neben dem Prozentwert, in derselben Farbe, wie bei den anderen Kacheln. Anlass: [#88](https://github.com/msucimaker3112/energy-cockpit/issues/88).
- **Fehler behoben, Geräte-Editor:** Das Feld „Sprache der Karte“ (seit 0.36.0) war im Editor der Geräte-Karte nicht mit der Konfiguration verbunden, die Auswahl blieb ohne Wirkung. Jetzt wird `language` gespeichert. Im YAML ging es schon vorher.

## 0.39.1
- **Statistik, Farben im Editor:** Die Statistik-Karte versteht `colors` schon länger, im Editor gab es dafür aber kein Feld. Wer nur den Editor benutzt, konnte die Batteriefarbe deshalb nicht ändern („es bleibt blau“). Jetzt gibt es im Reiter „Alle Felder“ den Abschnitt „Farben“ mit Solar, Netzbezug, Einspeisung, Batterie, Batterie lädt und Haus. Trägt man dort die Ladefarbe aus dem Energiefluss ein, folgen Kacheln, Balken und die Zeile „Batterie“ bei den Kosten je Verbraucher. Die Karten übernehmen Farben nicht voneinander, jede Karte braucht ihren Eintrag. Anlass: [#81](https://github.com/msucimaker3112/energy-cockpit/issues/81).
- **Statistik, Beschriftungen bei den Kosten je Verbraucher:** „Netzkosten“ und „Ersparnis“ unter den großen Werten sind jetzt so groß wie die Zeilen in den anderen Kacheln.

## 0.39.0
- **Energiefluss, nur die größten Verbraucher: `consumers_top`.** Mit zum Beispiel `consumers_top: 8` zeigt die Karte von allen eingetragenen Einzelverbrauchern nur die 8 mit der höchsten Leistung, nach Leistung absteigend. Damit die Kacheln nicht ständig springen, wechselt die Reihenfolge erst, wenn sie 30 Sekunden anders bleibt (`consumers_top_delay`), sofort nur, wenn ein ausgeblendetes Gerät das kleinste sichtbare deutlich übertrifft. Ausgeblendete Geräte zählen weiter zum Hausverbrauch und zu „Nicht erfasst“. Im Editor und im Assistenten sind jetzt bis zu 30 Einzelverbraucher möglich (bisher 12). Wunsch aus [#76](https://github.com/msucimaker3112/energy-cockpit/issues/76).
- **Energiefluss, Gesamtsensor je Gruppe.** Eine Verbrauchergruppe kann jetzt einen eigenen Leistungssensor bekommen (`entity` an der Gruppe, zum Beispiel ein Zwischenzähler). Die Gruppe zeigt dessen Wert, unter den Geräten steht als letzte Zeile „Rest“ mit der Differenz zur Summe der Geräte (`rest_name` benennt sie um). Die Leistung zählt nur einmal, auch bei „Nicht erfasst“. Auch im Fenster der Kurzansicht und im Editor. Wunsch aus [#79](https://github.com/msucimaker3112/energy-cockpit/issues/79).
- **Energiefluss, Prognosen nebeneinander: `forecast_swap`.** Mit `forecast_swap: true` stehen unten „Prognose heute“, „Prognose morgen“ und „Prognose übermorgen“ in einer Reihe, der bisherige Ertrag „Solar heute“ wandert in die Solar-Kachel. Voraussetzung ist eine Tagesprognose in kWh als `pv.forecast`. Schalter im Editor und im Assistenten, Standard bleibt wie bisher. Wunsch aus [#80](https://github.com/msucimaker3112/energy-cockpit/issues/80).
- **Energiefluss, Name vor dem Zusatzwert: `secondary_name`.** Zum Beispiel `secondary_name: SoC eAuto` an der Wallbox zeigt „SoC eAuto 80 %“. Für Einzelverbraucher und Einträge in Gruppen, auch im Editor. Wunsch aus [#83](https://github.com/msucimaker3112/energy-cockpit/issues/83).
- **Statistik, Kosten je Verbraucher:** Die Ersparnis steht jetzt so groß wie die Netzkosten und heißt „Ersparnis“ statt „gespart“ (auch in der Summe oben). Ohne `colors.battery` nimmt die Statistik jetzt `colors.battery_charge`, so passt derselbe `colors`-Block wie im Energiefluss. Vorschläge aus [#81](https://github.com/msucimaker3112/energy-cockpit/issues/81).
- **Französisch vollständig.** Shadowspocket hat alle fehlenden französischen Texte ergänzt ([#78](https://github.com/msucimaker3112/energy-cockpit/pull/78)). Merci ! Auf Finnisch fehlte nur noch der Hinweis aus 0.38.0, er ist ergänzt. Alle vier Übersetzungen (Englisch, Niederländisch, Französisch, Finnisch) sind damit vollständig.

## 0.38.0
- **Finnisch vollständig.** [@omcberry](https://github.com/omcberry) hat die 167 fehlenden finnischen Texte ergänzt und einige vorhandene gekürzt ([#77](https://github.com/msucimaker3112/energy-cockpit/pull/77)). Kiitos!
- **Eigene Textfarben: `colors.text_muted` und `colors.text`.** Die grauen Beschriftungen (Kachelnamen, „Ladestand“, „Temperatur“, Zusatzwerte, Achsen) und die Werte lassen sich jetzt in jeder Karte und jedem Farbschema selbst einfärben, zum Beispiel `text_muted: "#000000"` für mehr Kontrast im hellen Schema. Im Energiefluss-Editor unter „Farben“. Wunsch aus [#73](https://github.com/msucimaker3112/energy-cockpit/issues/73).
- **Energiefluss, Hinweis bei `pv_to_battery`:** Ist „Solar läuft durch den Speicher“ eingestellt, fehlt aber die Ausgangsleistung des Speichers (`battery.power_out`), zeigt die Batterie-Kachel jetzt einen Hinweis, statt still die normale Darstellung zu zeigen. Editor und Assistent nennen die Anker Solarbank und schlagen Sensoren wie „AC-Hausabgabe“ vor. Anlass: [#75](https://github.com/msucimaker3112/energy-cockpit/issues/75).
- **Energiefluss, Gas-Kachel:** Lange Zeilen wie „Warmwasser“ brechen nicht mehr um, der Wert bleibt rechts in derselben Zeile, zu lange Beschriftungen werden mit „…“ gekürzt.

## 0.37.0
- **Französisch und Finnisch.** Die Karten sprechen jetzt auch Französisch (Beitrag von Shadowspocket, [#39](https://github.com/msucimaker3112/energy-cockpit/pull/39)) und Finnisch (Beitrag von [@omcberry](https://github.com/omcberry), [#30](https://github.com/msucimaker3112/energy-cockpit/issues/30), „Finnish translation: omcberry“). Beide Sprachen sind noch nicht vollständig: Rund die Hälfte der Texte, die seit den Beiträgen dazugekommen sind, erscheint vorerst auf Deutsch. `language: fr` oder `language: fi` legt die Sprache fest, sonst folgt die Karte dem Home-Assistant-Profil. Vielen Dank!
- **`npm run missing -- fr`** listet die Texte, die in einer Sprache noch fehlen, mit der deutschen Vorlage. So lässt sich eine Übersetzung leicht ergänzen.
- **Prüfung der Übersetzungen:** Ein neuer Test stellt sicher, dass jede Übersetzung die Platzhalter (`{n}`) und HTML-Tags des deutschen Textes behält und kein unzulässiges HTML enthält.

## 0.36.0
- **Sprache der Karten: Deutsch, Englisch, Niederländisch.** Die Karten zeigen ihre Texte in der Sprache aus dem Home-Assistant-Profil. Andere Sprachen zeigen Deutsch. Editoren und Assistent bleiben deutsch. Den Mechanismus und die englischen und niederländischen Texte hat [@aavdberg](https://github.com/aavdberg) beigesteuert ([#74](https://github.com/msucimaker3112/energy-cockpit/pull/74)). [@bartjackbakker](https://github.com/bartjackbakker) hat die niederländischen Texte geprüft, sein früherer Beitrag ([#38](https://github.com/msucimaker3112/energy-cockpit/pull/38)) war der Anstoß. Vielen Dank!
- **Neu: `language`.** Wer Home Assistant auf Englisch betreibt, die Karte aber deutsch lesen will, legt in der Karte `language: de` fest (`auto` ist der Standard, dazu `en` und `nl`). Im Assistenten steht das Feld im Schritt „Aussehen“.
- **Zahlen und Uhrzeit nach dem Profil:** Zahlenformat („1.234,5“ oder „1,234.5“) und 12-/24-Stunden-Uhr folgen den Einstellungen im Home-Assistant-Profil, unabhängig von der Sprache. Ohne eigene Einstellung bleibt für deutsche Nutzer alles wie bisher.

## 0.35.0
- **Energiefluss, Gas und Wasser:** Neu und optional sind `gas` und `water`, je eine eigene Kachel mit Linie zum Haus, rechts unter der Batterie. Gas zeigt groß die Leistung der Therme (wenn `gas.entity` eingetragen ist), sonst den Verbrauch von heute, darunter Heizung und Warmwasser getrennt (`heating`, `hot_water`) oder eine Summe (`daily`). Sensoren in m³ rechnet die Karte mit `kwh_per_m3` in kWh um, ohne Angabe zeigt sie m³. Wasser zeigt den Durchfluss in l/min und den Verbrauch von heute in Litern oder m³. Beides zählt nicht zum Strom: Hausverbrauch, Ring und Autarkie bleiben gleich. In der 3D-Ansicht stehen eine Gastherme mit Flamme und ein Wasserzähler mit drehendem Zeiger. Farben über `colors.gas` und `colors.water`, einstellbar im Editor und im Assistenten (Schritt „Gas/Wasser“). Wunsch aus [#65](https://github.com/msucimaker3112/energy-cockpit/issues/65).

## 0.34.0
- **Geräte & Verbrauch, Messgeräte ohne Schalter:** `entity` ist jetzt optional. Fehlt sie, nimmt die Karte `power` (sonst `energy`), zum Beispiel für Shelly EM, die nur messen. Solche Geräte und alle mit einem Sensor als `entity` zeigen keinen Schalter, und ein Tipp schaltet nichts. Gemeldet in [#71](https://github.com/msucimaker3112/energy-cockpit/issues/71).
- **Statistik, Erzeugung in „Solar-Ersparnis“:** Über „Selbst genutzt“ steht jetzt „Erzeugt … kWh“, die gesamte Solarproduktion im gewählten Zeitraum (auch in der Kachel Solar-Eigenverbrauch). Vorschlag aus [#72](https://github.com/msucimaker3112/energy-cockpit/issues/72).
- **Statistik, `text_size`:** Die Statistik-Karte versteht jetzt `text_size` wie die Energiefluss-Karte: `gross` und `sehr_gross` vergrößern die kleinen Texte, eine Zahl (zum Beispiel `2`) auch die großen Werte. Einstellbar auch im Assistenten unter „Aussehen“. Anlass: [#40](https://github.com/msucimaker3112/energy-cockpit/issues/40).
- **Eigene Farben auch in Statistik und Geräte-Karte:** `colors` wirkt jetzt auch dort. Statistik: `pv`, `grid_import`, `grid_export`, `battery`, `home`. Geräte & Verbrauch: `pv`, `grid_import`. Hilft zum Beispiel im hellen Farbschema mit dunkleren Tönen. Vorschlag aus [#73](https://github.com/msucimaker3112/energy-cockpit/issues/73).
- **Energiefluss, Prognose in der Kurzansicht:** Neu ist `compact_forecast: true`. In der Kurzansicht zeigt die Solar-Kachel dann die Zeile „Prognose heute … kWh“, alle anderen Zusatzzeilen bleiben ausgeblendet. Im Editor als Schalter. Vorschlag aus [#69](https://github.com/msucimaker3112/energy-cockpit/issues/69).
- **Assistent, bis zu fünf Speicher:** Ein neuer Schritt „Speicher 4/5“ fragt den vierten und fünften Speicher ab, zum Beispiel mehrere Solarbänke. Bisher ging das nur unter „Alle Felder“ oder per YAML.

## 0.33.5
- **Energiefluss, 3D-Bilder wachsen mit der Schrift:** Mit großer `label_size` oder `text_size` wurde der Text in den Kacheln groß, die 3D-Bilder (Solarmodul, Zähler, Batterie) blieben aber klein. Auf großen Wandtablets sah das verloren aus. Jetzt wachsen die Bilder mit: über dem Text bis knapp zur doppelten Höhe, neben dem Text bis 1,4-mal so breit, auch in der Kurzansicht. Ohne große Schrift bleibt alles wie bisher. Gemeldet in [#67](https://github.com/msucimaker3112/energy-cockpit/issues/67).
- **Energiefluss, „Inaktiv“ statt „Standby“:** Die Batterie-Kachel zeigt im Ruhezustand jetzt „Inaktiv“, wie die Solar-Kachel. Vorschlag aus [#68](https://github.com/msucimaker3112/energy-cockpit/issues/68).
- **Statistik, Zeilen unter den Werten aufgeräumt:** Die Zeilen unter den großen Werten stehen jetzt wie in der Fußzeile, Beschriftung links und Wert rechts: „Selbst genutzt“ (Solar-Ersparnis und Solar-Eigenverbrauch), „Einspeisung“, „Bezug“, „davon Grundpreis“ und „davon …“ für den zweiten Zähler (Stromkosten Netz), „Eigenverbrauch“ und „Verbrauch“ (Autarkie). Vorschlag aus [#66](https://github.com/msucimaker3112/energy-cockpit/issues/66).
- **Statistik, Hinweis unten mit Grundpreis:** Mit `grid_base_fee` stand unten weiter „reine Energiekosten ohne Grundgebühr“. Jetzt heißt es dann „Stromkosten Netz mit Grundpreis“.

## 0.33.4
- **Statistik, Grundpreis:** Neu und optional: `grid_base_fee` (Euro pro Monat). Der Grundpreis zählt anteilig je Tag in „Stromkosten Netz“ mit, für Heute, Woche, Monat, Jahr und Gesamt, im laufenden Monat bis heute. Unter dem Wert steht „davon Grundpreis …“. Mit `grid_base_fee_history` lassen sich frühere Grundpreise eintragen (`until` wie bei `grid_price_history`). Einmalige Anschlusskosten und Wechselboni zählen bewusst nicht mit, Solar-Ersparnis und Amortisation bleiben unverändert. Ohne Eintrag ändert sich nichts. Anlass: [#57](https://github.com/msucimaker3112/energy-cockpit/issues/57).

## 0.33.3
- **Energiefluss, Tageswerte unten wachsen mit der Schrift:** Mit großer `label_size` oder `text_size` wurden die Beschriftungen der Tageswerte (Solar heute, Bezug heute, Einspeisung …) groß, die Zahlen darunter blieben aber klein. Außerdem brachen die Beschriftungen mitten im Wort um („EIN-SPEI-SUNG“). Jetzt wachsen die Zahlen im gleichen Verhältnis mit, und die Kacheln werden breiter, statt die Wörter zu trennen. Gemeldet in [#63](https://github.com/msucimaker3112/energy-cockpit/issues/63).

## 0.33.2
- **Energiefluss, „?“ überlappt den Titel nicht mehr:** In schmalen Kacheln (iPhone, aber auch iPad oder mehrspaltige Dashboards) lag das „?“ (`why: true`) über dem Titel der Netz-Kachel. Jetzt sitzt es rechts in der Titelzeile und richtet sich nach deren Schriftgröße, statt eine feste Größe zu haben. Wird es eng, wird der Titel mit „…“ gekürzt. Die Tippfläche bleibt groß genug, und der blaue Rahmen nach dem Antippen ist weg. Gemeldet in [#50](https://github.com/msucimaker3112/energy-cockpit/issues/50).

## 0.33.1
- **Energiefluss, „Nicht erfasst“ im Editor einschaltbar:** Bei einzelnen Verbrauchern ohne Gruppen ließ sich die Kachel „Nicht erfasst“ nur per YAML mit `hide_rest: false` einschalten, im grafischen Editor gab es nur den Schalter „ausblenden“. Neu ist `show_rest: true`, im Editor „Kachel "Nicht erfasst" zeigen“. `hide_rest: false` funktioniert weiterhin. Gemeldet in [#58](https://github.com/msucimaker3112/energy-cockpit/issues/58).
- **Energiefluss, Batterie-Zeilen in einheitlicher Farbe:** Ruhte die Batterie, wurden „Nutzbar“ und „Reserve“ abgedunkelt, „Ladestand“ und „Temperatur“ aber nicht. Jetzt sehen alle Zeilen gleich aus, nur Titel und Wert der Kachel treten bei ruhender Batterie zurück (gilt auch für die Solar-Kachel). Gemeldet in [#59](https://github.com/msucimaker3112/energy-cockpit/issues/59).
- **Einheitlich „Solar“ statt „PV“:** Die Energiefluss-Karte sagte „Solar“, die Statistik „PV“. Jetzt heißt es überall Solar: „Solar-Ersparnis“, „Solarertrag pro Monat“, „Solar heute“, „Solar morgen“ usw. Die Optionsnamen in der YAML (`pv`, `pv_total` …) bleiben gleich. Gemeldet in [#60](https://github.com/msucimaker3112/energy-cockpit/issues/60).
- **Statistik, aufgeräumte Fußzeile:** Die Kacheln unten haben oben den Titel und darunter eine Zeile mit Beschriftung links und Wert rechts, alle Werte stehen auf gleicher Höhe am unteren Rand: Rekordtag (am TT.MM. / kWh), Batterie (Wirkungsgrad), Batteriezyklen (Gesamt), Batterie (Temperatur), Solar (Gesamt). Vorschlag aus [#61](https://github.com/msucimaker3112/energy-cockpit/issues/61).

## 0.33.0
- **Energiefluss, mittlere Kacheln wachsen mit der Schrift:** Der Fix aus 0.32.5 kam bei Verbrauchern mit `size: mittel` nicht an, ihre Spalten blieben bei großer `label_size` oder `text_size` gleich breit und damit zu schmal. Jetzt wachsen auch sie mit. Anlass: [#40](https://github.com/msucimaker3112/energy-cockpit/issues/40).
- **Energiefluss, Batterie-Zeilen passen in die Kachel:** „Nutzbar 5,0 kWh (bis 15 %)“ war eine einzige Zeile und lief auf dem iPad aus der Kachel. Jetzt stehen „Nutzbar“ und „Reserve“ in zwei Zeilen untereinander (ohne eingestellte Reserve nur „Nutzbar“). Bei voller Batterie heißt die Zeile „Nutzbar 8,7 kWh“ statt „Voll 8,7 kWh nutzbar“. Werte, die bei sehr großer Schrift nicht mehr in eine Zeile passen, brechen zwischen Wörtern um, Zahl und Einheit („100 %“, „5,0 kWh“) bleiben zusammen. Anlass: [#52](https://github.com/msucimaker3112/energy-cockpit/issues/52).
- **Statistik, Preisverlauf auch für Stromkosten und PV-Ersparnis:** Der Preisverlauf (`grid_price_history`) galt bisher nur für die Kosten je Verbraucher. Wer seinen Preis unterjährig geändert hat, sah bei „Stromkosten Netz“ und „PV-Ersparnis“ im Jahr alle Monate zum neuen Preis. Jetzt zählt in den Reitern Monat, Jahr und Gesamt jeder Monat mit dem Preis, der damals galt. Anlass: [#53](https://github.com/msucimaker3112/energy-cockpit/issues/53).
- **Statistik, mehrere Zähler als ein Verbraucher:** Bei „Kosten je Verbraucher“ darf `energy` jetzt eine Liste von Zählern sein, zum Beispiel für mehrere Klimaanlagen. Die Kachel zeigt die Summe und darunter jeden Zähler mit Namen, kWh und Kosten. Anlass: [#42](https://github.com/msucimaker3112/energy-cockpit/issues/42).

## 0.32.5
- **Energiefluss, große Beschriftungen bleiben lesbar:** Bei einer großen `label_size` (zum Beispiel 3) blieben die Werte in den Zeilen der Kacheln klein (Ladestand, Temperatur, „Leer um“ …) und wirkten neben der riesigen Beschriftung winzig. Jetzt wachsen sie mit. Die Spalten der Verbraucher-Kacheln werden bei großer Schrift breiter und lange Namen brechen um, statt mit „…“ abgeschnitten zu werden. Anlass: [#40](https://github.com/msucimaker3112/energy-cockpit/issues/40).

## 0.32.4
- **Energiefluss, Textgröße mit Dachfarbe:** Wer in der 3D-Ansicht eine Dachfarbe (`roof_color`) eingestellt hatte, konnte die Größe der Beschriftungen (`label_size`) und der Texte (`text_size`) nicht ändern: Die Einstellung kam nie in der Karte an, nur die Zahlen wurden größer. Ursache war ein fehlendes Semikolon in der Stil-Zeile der Karte. Jetzt wirken beide Einstellungen zusammen. Anlass: [#40](https://github.com/msucimaker3112/energy-cockpit/issues/40).
- **Himmelsband, Stunden-Vorschau aufgeräumt:** In den Details stehen Uhrzeit und Wetter jetzt untereinander („14:00“ darüber, „11° Teils bewölkt“ darunter). Vorher brach der Text hinter der Uhrzeit unordentlich um, besonders auf großen Bildschirmen. Anlass: [#49](https://github.com/msucimaker3112/energy-cockpit/issues/49).
- **Energiefluss, Tageswerte unten bündig:** Bricht die Beschriftung einer Tageswert-Kachel auf zwei Zeilen um („Bezug heute“, „Batterie ± heute“), stand die Zahl höher oder tiefer als in den Nachbar-Kacheln. Jetzt stehen die Zahlen einer Reihe immer auf einer Linie, am unteren Rand der Kachel. Lange Wörter wie „Einspeisung“ werden bei Bedarf sauber getrennt statt mitten im Wort. Anlass: [#48](https://github.com/msucimaker3112/energy-cockpit/issues/48).

## 0.32.3
- **Editor, Dezimalzahlen eingeben:** Felder wie „Kapazität (kWh)“ nahmen nur Werte in Schritten von 0,1 an. „5,12“ oder „5.12“ wurde mit „Gültigen Wert eingeben“ abgelehnt. Jetzt sind beliebige Nachkommastellen erlaubt, in allen Editoren (Energiefluss, Statistik, Geräte, Raum). Anlass: [#47](https://github.com/msucimaker3112/energy-cockpit/issues/47).

## 0.32.2
- **Energiefluss, Zusatzwerte in derselben Größe wie die anderen Zeilen:** Die Zusatzwerte (`extra`, zum Beispiel „Ladung“, „Entladung“, „SOH“, „Zyklen“ in der Batterie-Kachel) hatten immer dieselbe kleine Schrift, während „Ladestand“, „Temperatur“, „Voll um“ und „Voll in“ in der breiten Ansicht größer wurden. Auf einem Bildschirm ohne Seitenmenü sah man deshalb zwei Schriftgrößen in einer Kachel. Jetzt wachsen die Zusatzwerte mit, auch bei größerer Textgröße. Anlass: [#46](https://github.com/msucimaker3112/energy-cockpit/issues/46).

## 0.32.1
- **Energiefluss, Batterie-Kachel einheitlich:** Die Zeile „Ladestand“ und die Zeilen darunter („Voll um“, „Voll in“, „Leer um“, „Leer in“, „Nutzbar“) haben jetzt dieselbe Schriftgröße und denselben Wert-Stil, auch in der breiten Ansicht und mit größerer Textgröße. Vorher war „Ladestand“ in der breiten Ansicht kleiner als die Zeilen darunter. Anlass: [#46](https://github.com/msucimaker3112/energy-cockpit/issues/46).

## 0.32.0
- **Energiefluss, „Warum?“ erklärt Netzbezug und Einspeisung (optional, `why: true`):** An der Netz-Kachel erscheint ein „?“. Ein Tipp öffnet ein Fenster, das in einfachem Deutsch erklärt, woher der Wert kommt: Bei Netzbezug zeigen Balken, welche Verbraucher und Gruppen den Strom brauchen (bei Gruppen mit dem größten Eintrag, zum Beispiel „davon Server 1,80 kW“), dazu der nicht erfasste Rest. Darunter stehen die Antworten auf „Warum nicht aus der Batterie?“ (leer, oder gibt keinen Strom ab, Betriebsart prüfen) und „Warum nicht Solar?“ (Nacht mit Sonnenaufgang und Prognose für morgen, Wetter, oder Solar reicht nicht). Bei Einspeisung rechnet das Fenster vor (Solar minus Haus gleich Einspeisung), erklärt „Warum nicht in die Batterie?“ (voll, oder lädt gerade nicht) und nennt aus den Überschuss-Vorschlägen (`surplus`), was jetzt passt. Alles regelbasiert aus den Werten der Karte, ohne KI und ohne zusätzliche Abfragen. Das Fenster läuft live mit. Je mehr Verbraucher in der Karte stehen, desto genauer wird die Erklärung. Im Editor und im Assistenten (Schritt „Aussehen“) einschaltbar. Ohne Eintrag ändert sich nichts.
- **Energiefluss, Batterie-Kachel passend zur Solar-Kachel:** Der Zustand heißt jetzt „Ladung“ und „Entladung“ (statt „Lädt“ und „Entlädt“), passend zu „Erzeugung“, „Bezug“ und „Einspeisung“. Die Zeilen zur Prognose stehen untereinander, Name links und Wert rechts: „Voll um“ und „Voll in“ beim Laden, „Leer um“ und „Leer in“ beim Entladen (vorher „Reicht bis“ und „noch“), dazu „Nutzbar“ mit der Energie. Anlass: [#46](https://github.com/msucimaker3112/energy-cockpit/issues/46).

## 0.31.0
- **Zweite Anlage durch einen Speicher (optional, `pv2.to_battery`):** Für Speicher mit eigenen Solarmodulen, die zusätzlich per AC aus dem Haus laden können, zum Beispiel die Anker SOLIX Solarbank. Bisher ging `pv_to_battery: direkt` nur für `pv` und den ersten Speicher, `pv2` lief immer direkt ins Haus, das Bild stimmte dann nicht. Mit `pv2.to_battery: 2` läuft Solar 2 durch den zweiten Speicher (Nummer wie in den Kacheln: 1 = `battery`, 2 = erster Eintrag unter `batteries`). Die Karte rechnet dann netzseitig: Die AC-Abgabe des Speichers (`power_out`) zählt als Quelle fürs Haus, die AC-Ladung aus dem Haus (neu: `power_in`) als Verbrauch. Die DC-Werte (Lade- und Entladeleistung) bleiben für die Anzeige und müssen sich wegen der Wandlungsverluste nicht mit den AC-Werten ausgleichen. Die Linien laufen von Solar 2 zum Speicher und weiter ins Haus, bei AC-Ladung in die Gegenrichtung. Im Editor bei der zweiten Solaranlage und bei den Speichern, auch im Assistenten. Ohne `to_battery` ändert sich nichts. Anlass: [#45](https://github.com/msucimaker3112/energy-cockpit/issues/45).

## 0.30.2
- **Energiefluss, Beschriftungen getrennt von den Zahlen (optional, `label_size`):** Mit einer Zahl (zum Beispiel `label_size: 1.5`) werden nur die kleinen Texte größer, also Namen, Zusatzwerte und Beschriftungen. Die Zahlen in den Kacheln bleiben, wie sie sind, und die Karte passt weiter auf den Bildschirm. Der Wert hat Vorrang vor `text_size` bei den kleinen Texten. Im Editor unter „Alle Felder“. Anlass: [#40](https://github.com/msucimaker3112/energy-cockpit/issues/40).
- **Energiefluss, `size: mittel` breiter:** Kommt eine mittlere Kachel vor, werden die Spalten der Verbraucher etwas breiter. Anlass: [#40](https://github.com/msucimaker3112/energy-cockpit/issues/40).
- **Energiefluss, Werte der Solar-Kachel untereinander:** Haus, Batterie, Netz, die einzelnen Strings und die Prognose stehen jetzt in eigenen Zeilen, Name links und Wert rechts, statt in einer langen Zeile mit Punkten. Anlass: [#46](https://github.com/msucimaker3112/energy-cockpit/issues/46).
- **Einheitliche Begriffe:** Überall heißt es jetzt „Batterie“ statt „Akku“, die Solar-Kachel heißt „Solar“ (statt „PV-Anlage“, die zweite „Solar 2“), und im Tag steht „Erzeugung“ statt „Erzeugt“, passend zu „Bezug“ und „Einspeisung“. Anlass: [#41](https://github.com/msucimaker3112/energy-cockpit/issues/41) und [#46](https://github.com/msucimaker3112/energy-cockpit/issues/46). Eigene Namen, die du in der Konfiguration eingetragen hast, bleiben unverändert.

## 0.30.1
- **Hilfetexte im Editor und in der Anleitung ergänzt:** Im Assistenten und im Formular erklären jetzt Hilfetexte die Textgröße als Zahl (zum Beispiel 2 oder 1,5, und dass „Auf Bildschirmhöhe skalieren“ die Vergrößerung wieder aufheben kann), die Kachelgröße (normal, mittel, groß), das Wetter (Himmelsband), die eigenen Farben sowie die Zusatzwerte und den Alarm. Die Installationsanleitung nennt beim Schritt „Aussehen“ die Textgröße als Zahl und das Wetter. Die Funktion der Karte bleibt unverändert.

## 0.30.0
- **Energiefluss, Zusatzwerte und Alarm je Kachel (optional, `extra` und `alarm`):** An Solar, zweiter Anlage, Netz und jedem Speicher kannst du frei wählbare Zusatzwerte anzeigen, zum Beispiel Spannung, Strom und Temperatur eines Wechselrichters, die Netzfrequenz oder die Zelltemperatur eines Speichers. Jede Zeile hat einen Sensor, optional einen Namen, eine Einheit, Nachkommastellen und eine Warngrenze (`warn_above`, `warn_below`, der Wert wird dann gelb). Mit `alarm` wird ein beliebiger Sensor zum Alarm: Bei einem Fehler erscheint ein roter Hinweis in der Kachel und die Kachel bekommt einen roten Rahmen. Ein Tipp auf eine Zeile oder den Alarm öffnet den Verlauf des Sensors. In der Kurzansicht bleibt nur der Alarm. Im Editor in den Abschnitten Solar, Netz und Batterie unter „Zusatzwerte“. Ohne Eintrag ändert sich nichts. Wunsch aus [#41](https://github.com/msucimaker3112/energy-cockpit/issues/41).

## 0.29.1
- **Energiefluss, Einzelverbraucher neben Gruppen bei „Nicht erfasst“:** Wer Gruppen und zusätzlich Einzelverbraucher (`consumers`) eingetragen hatte, bekam die Einzelverbraucher nicht von der Kachel „Nicht erfasst“ abgezogen, nur die Gruppen. Jetzt zählen beide als erfasst, auch beim Anteil „x % gemessen“. Gemeldet in [#43](https://github.com/msucimaker3112/energy-cockpit/issues/43).
- **Statistik, zweiter Zähler bei „Kosten je Verbraucher“ (Zeittarife HT/NT):** Wer `grid2_total` (zum Beispiel den Niedertarif-Zähler) und `grid2_price` oder `grid2_price_ct` eingetragen hat, bekommt dessen Bezug jetzt auch bei den Kosten je Verbraucher. Er zählt zum Netzbezug, und die Kosten rechnen mit dem Mischpreis aus beiden Zählern, je Stunde nach den bezogenen kWh. Ohne zweiten Zähler ändert sich nichts. Die Geldwerte oben (Netzkosten, PV-Ersparnis) rechnen weiter mit dem aktuellen Preis. Anlass: [#44](https://github.com/msucimaker3112/energy-cockpit/issues/44).
- **Energiefluss, `size: mittel` und größere Namen:** Neue Stufe `size: mittel` für Einzelverbraucher: eine Spalte breit, aber mit größerer Zahl und größerem Namen, so passen vier nebeneinander. In den großen Kacheln (`size: gross`) sind Name und Zusatzwert jetzt größer. Anlass: [#40](https://github.com/msucimaker3112/energy-cockpit/issues/40).

## 0.29.0
- **Energiefluss, eigene Farben (optional, `colors`):** Du legst fest, in welcher Farbe die Batterie lädt und entlädt, zum Beispiel grün beim Laden und rot beim Entladen. Weitere Schlüssel: `pv` (Solar), `grid_import` (Netzbezug), `grid_export` (Einspeisung), `battery` (Batterie im Ruhezustand) und `home` (Haus). Die Farben gelten für Kacheln, Linien, den Ring, die Zeile „Solar / Akku / Netz“ und die 3D-Objekte, auch das Batterie-Objekt. Werte als `#hex` oder `r,g,b`, ungültige Werte werden ignoriert. Ohne `battery_discharge` entlädt die Batterie in der Farbe von `battery`. Die Farben gelten je Karte, zwei Karten mit verschiedenen Farben stören sich nicht. Im Editor unter „Farben“. Ohne Eintrag ändert sich nichts. Wunsch aus [#41](https://github.com/msucimaker3112/energy-cockpit/issues/41).

## 0.28.0
- **Energiefluss, Himmelsband (optional, `weather`):** Unter der Kopfzeile zeigt ein dünner Streifen das Wetter des Tages in 24 Stunden: Gold für Sonne, Grau für Wolken, Blau für Regen, Hellblau für Schnee, ein weißer Punkt für "jetzt". Darunter stehen Wetter, Temperatur sowie Sonnenaufgang und Sonnenuntergang. Ein Tipp auf das Band zeigt Bewölkung, Wind und die nächsten Stunden. So siehst du, warum die PV gerade so viel oder so wenig liefert und wann die Sonne wiederkommt. Keine Bewegung, keine Effekte über der Karte, die Zahlen bleiben im Mittelpunkt. Einstellung: `weather: weather.forecast_home` (im Assistenten im Schritt "Farbschema", im Formular unter "Wetter") oder `weather: auto` für die erste Wetter-Entität. Die Stundenwerte holt die Karte mit `weather.get_forecasts`, das braucht eine Wetter-Integration mit Vorhersage (zum Beispiel Met.no oder Deutscher Wetterdienst). Ohne Vorhersage zeigt das Band Tageslicht und das aktuelle Wetter. In der Kurzansicht bleibt nur die Textzeile.
- **Energiefluss, große Kacheln für einzelne Verbraucher (optional, `size: gross`):** Wärmepumpe, Wallboxen oder andere große Verbraucher erscheinen als breite, hervorgehobene Kachel mit großer Zahl, so wie Netz oder Batterie. Das geht für beliebig viele Verbraucher gleichzeitig, zum Beispiel für zwei Wallboxen. Im Editor steht das Feld „Größe der Kachel“ bei jedem Einzelverbraucher. In der Kurzansicht und auf dem Handy bleibt die Kachel einspaltig. Anlass: [#40](https://github.com/msucimaker3112/energy-cockpit/issues/40).
- **Energiefluss, Textgröße als Zahl (`text_size: 2`):** Bisher vergrößerte `sehr_gross` nur die kleinen Texte, die Zahlen in den Kacheln blieben gleich. Mit einer Zahl (0,5 bis 4, zum Beispiel `text_size: 2`) wachsen alle Texte und auch die Zahlen mit. `gross` und `sehr_gross` bleiben unverändert. Im Editor gibt es dafür die Einträge „Doppelt (2)“ und „Dreifach (3)“, im Formular auch eine eigene Zahl. Anlass: [#40](https://github.com/msucimaker3112/energy-cockpit/issues/40).
- **Energiefluss, Linien hinter den Verbraucher-Kacheln:** Linien zu weiter unten liegenden Verbrauchern schimmerten bisher durch die Kacheln davor. Die Kacheln decken sie jetzt ab, die Linien laufen dahinter.

## 0.26.0
- **Statistik, Bereiche ausblenden (optional, `hide`):** Mit einer Liste blendest du Bereiche aus, die du nicht brauchst: `monthly` (Diagramm "PV-Ertrag pro Monat"), `amortisation`, `baseload` (Grundlast), `footer` (Rekordtag, Wirkungsgrad, Zyklen, Temperatur, PV gesamt) und `money` (die vier Kacheln oben). Bleibt von der Zeile Amortisation und Grundlast nur eine Kachel, nimmt sie die ganze Breite. Auswählbar im Editor unter "Alle Felder". Ohne Eintrag ändert sich nichts. Wunsch aus [#35](https://github.com/msucimaker3112/energy-cockpit/issues/35).

## 0.25.3
- **Statistik, Jahresbudget bei spät beginnenden Messdaten:** Wer seinen Zähler erst im Laufe des Jahres eingerichtet hat, bekam ein Soll für das ganze Jahr bis heute und eine Hochrechnung, die nicht zusammenpassten (bei Messdaten ab Oktober zum Beispiel 247 kWh Netzbezug gegen 2.055 kWh Soll). Jetzt erkennt die Karte, ab wann der Netzbezug aufgezeichnet wird, und rechnet Soll und Hochrechnung für diesen Zeitraum. Unter der Kachel steht "Messdaten erst seit 10. Oktober 2026 … vorläufig". Bei vollständigen Daten ändert sich nichts. Wunsch aus [#37](https://github.com/msucimaker3112/energy-cockpit/issues/37).

## 0.25.2
- **Assistent, Prognose heute:** Im Schritt "Solar" ließ sich bei "Prognose" nur ein Sensor in Watt auswählen, obwohl der Hilfetext sagte, eine Tagesprognose in kWh gehe auch (nur im Formular). Jetzt bietet der Assistent beides an: Sensoren mit Leistung in W/kW und Sensoren mit Energie in kWh, zum Beispiel Forecast.Solar "Energie Produktion heute". Überschrift und Hilfetext sind angepasst. Gemeldet in [#36](https://github.com/msucimaker3112/energy-cockpit/issues/36).

## 0.25.1
- **Energiefluss, "Nicht erfasst" auch bei einzelnen Verbrauchern:** Wer Verbraucher unter `consumers` ohne Gruppen eingetragen hat, bekam die Kachel "Nicht erfasst" bisher nicht, sie gab es nur bei Gruppen. Mit `hide_rest: false` erscheint sie jetzt auch dort und zeigt den Hausverbrauch minus Summe der Verbraucher. `rest_min` und `rest.name` gelten ebenfalls. Ohne diese ausdrückliche Einstellung ändert sich nichts. Gemeldet in [#34](https://github.com/msucimaker3112/energy-cockpit/issues/34).

## 0.25.0
- **Zweiter Netzzähler (optional, `grid2`):** Für Haushalte mit einem zweiten Zähler und eigenem Tarif, zum Beispiel für die Wärmepumpe. Im Energiefluss erscheint der Zähler als Kachel bei den Verbrauchern, mit eigener Linie zum Haus und den Kosten pro Stunde zu seinem Preis (`price` aus einem Sensor oder Helfer, oder `price_ct` fest in Cent). Sein Bezug zählt zum Hausverbrauch und im Ring zum Netz. In der Statistik gibt es `grid2_total` (kWh-Zähler), `grid2_name`, `grid2_price` und `grid2_price_ct`: Der Bezug geht mit seinem Preis in die Stromkosten, in die Autarkie und in das Jahresbudget ein, unter „Stromkosten Netz“ steht der Anteil des zweiten Zählers. Im Assistenten gibt es dafür ein Feld im Schritt „Netz“ des Energieflusses und den neuen Schritt „Zähler 2“ in der Statistik. Ohne Eintrag ändert sich nichts. Wunsch aus [#29](https://github.com/msucimaker3112/energy-cockpit/issues/29).

## 0.24.0
- **Statistik, Jahresbudget (optional, `budget_kwh`):** Du setzt dir ein Jahresziel für den Netzbezug, zum Beispiel 8.000 kWh. Die Karte zeigt, wie viel davon verbraucht ist (Prozent und Balken), das Soll bis heute, die Abweichung in kWh und Euro, die Hochrechnung zum Jahresende und die Abweichung zum Ziel, farbig grün, gelb oder rot. Mit `budget_profile: history` folgt das Soll dem Verlauf deines Netzbezugs im Vorjahr, im Winter ist es dann höher als im Sommer. Ohne `budget_kwh` ändert sich nichts. Im Assistenten im Schritt "Preise" einstellbar. Wunsch aus der Facebook-Gruppe "Home Assistant Tipps und Tricks".
- **Statistik, Kosten je Verbraucher:** Der Hinweis bei "Gesamt" ist verständlicher: "Nur für Heute, Woche, Monat und das laufende Jahr. Für 'Gesamt' gibt es hier keine Werte". Anlass: [#27](https://github.com/msucimaker3112/energy-cockpit/issues/27).

## 0.23.0
- **Energiefluss, Farbe der Zahl beim Haus (optional, `home_color: source`):** Die Zahl über dem Haus nimmt die Farbe der Quelle mit dem größten Anteil im Ring an: gelb bei PV, blau beim Speicher, rot beim Netz. Die Farbe wechselt erst, wenn eine andere Quelle mindestens 5 Prozentpunkte vorn liegt. Ohne Angabe bleibt die Zahl türkis. Im Assistenten im Schritt "Aussehen" einstellbar. Wunsch aus [#32](https://github.com/msucimaker3112/energy-cockpit/issues/32).

## 0.22.0
- **Energiefluss, 3D-Ansicht, Speicher-Turm:** Bei zwei oder mehr gestapelten Akkus mit gemeinsamem Sensor stand der erste Akku unten und der zweite oben, in der Zeile "Ladestand" daneben aber "erster / zweiter". Jetzt steht der erste Akku oben, die Grafik passt zum Text. Gemeldet in [#33](https://github.com/msucimaker3112/energy-cockpit/issues/33).
- **Statistik, Reiter beim Öffnen (optional, `start_period`):** Mit `day`, `week`, `month` oder `year` bestimmst du, welchen Reiter die Karte beim Öffnen zeigt. Ohne Angabe bleibt es der Monat. Einstellbar unter „Alle Felder“ im Editor oder in YAML. Wunsch aus [#23](https://github.com/msucimaker3112/energy-cockpit/issues/23).
- **Statistik, Amortisation:** Ohne `investment` oder `investment_eur` blendet die Karte die Kachel "Amortisation" aus, die Grundlast nimmt die ganze Breite. Bisher stand dort nur ein Strich. Wunsch aus [#31](https://github.com/msucimaker3112/energy-cockpit/issues/31).

## 0.21.0
- **Statistik, "Heute" zeigte den Monat:** Lieferte einer der Tagessensoren (PV, Bezug, Einspeisung heute) keinen Wert, blieben unter "Heute" die Zahlen des vorher gezeigten Zeitraums stehen, meist die des Monats. Jetzt steht dort ein Strich, und ein gelber Hinweis nennt den Sensor. Fehler aus [#28](https://github.com/msucimaker3112/energy-cockpit/issues/28).
- **Statistik, "Heute" aus den Gesamtzählern:** Fehlt ein Tagessensor oder liefert er gerade nichts, rechnet die Karte den Tageswert aus dem Gesamtzähler seit Mitternacht, wie Monat und Jahr. Die Tagessensoren sind damit optional. Mit funktionierenden Tagessensoren ändert sich nichts.
- **Statistik, Hinweise bei unpassenden Sensoren:** Die Karte warnt unter den Kacheln, wenn in einem Tagesfeld offenbar ein Gesamtzähler steckt oder heute mehr eingespeist als erzeugt wurde. Anlass waren [#26](https://github.com/msucimaker3112/energy-cockpit/issues/26), [#27](https://github.com/msucimaker3112/energy-cockpit/issues/27) und [#28](https://github.com/msucimaker3112/energy-cockpit/issues/28).
- **Statistik, Rekordtag:** Er kam nur aus dem Tagessensor. War der erst seit Kurzem angelegt, stand dort ein viel zu kleiner Rekord. Jetzt wertet die Karte auch den Gesamtzähler und zeigt den höheren Wert. Rückmeldung aus [#26](https://github.com/msucimaker3112/energy-cockpit/issues/26).
- **Statistik, `pv_lifetime` (optional):** Ein durchlaufender PV-Zähler nur für Amortisation und "PV gesamt", wenn `pv_total` täglich auf 0 geht. Wunsch aus [#28](https://github.com/msucimaker3112/energy-cockpit/issues/28).
- **Energiefluss, Geräte in Gruppen nach Leistung (optional, `consumer_groups_sort: leistung`):** Aktive Geräte stehen oben, das stärkste zuerst. Die Liste ordnet sich höchstens alle 10 Sekunden neu und springt bei kleinen Schwankungen nicht. Wunsch aus [#24](https://github.com/msucimaker3112/energy-cockpit/issues/24).
- **Energiefluss, Dachfarbe in 3D (optional, `roof_color`):** zum Beispiel `anthrazit`, `schwarz`, `grau`, `braun` oder eine eigene Farbe als `#hex`. Wunsch aus [#28](https://github.com/msucimaker3112/energy-cockpit/issues/28).
- **Energiefluss und Statistik, feste Nachkommastellen (optional, `decimals`):** `decimals: 2` zeigt Energie immer mit zwei Stellen, also `10,80 kWh` und `0,00 kWh`. Einzeln für Energie, Leistung in kW und Prozent: `decimals: { energy: 2, power: 1, percentage: 1 }`. Wunsch aus [#25](https://github.com/msucimaker3112/energy-cockpit/issues/25).

Alles Neue ist optional, ohne Eintrag bleibt die Anzeige wie bisher.

## 0.20.0
- **Energiefluss, PV-Prognose für morgen und übermorgen (optional, `pv.forecast_tomorrow`, `pv.forecast_day_after`):** Zwei Kacheln unten in der Karte zeigen die erwartete Produktion, zum Beispiel von Forecast.Solar oder Solcast. Ein Tipp öffnet den Verlauf. Einstellbar im Assistenten (Schritt *Solar*). Ohne Eintrag ändert sich nichts. Wunsch aus [#22](https://github.com/msucimaker3112/energy-cockpit/issues/22).
- **Energiefluss, Solar-Linie fehlte:** Passten Hausverbrauch-Sensor, Netz und PV kurz nicht zusammen, etwa weil sie zeitversetzt melden, zeigte die 3D-Ansicht keine Solar-Linie, und die Solar-Kachel sagte nicht, wohin der Strom geht. Dieser Rest zählt jetzt zum Haus, in 3D und in der klassischen Ansicht. Passen die Werte zusammen, ändert sich nichts. Rückmeldung aus [#23](https://github.com/msucimaker3112/energy-cockpit/issues/23).
- **Energiefluss, Kacheln unten bei sehr großer Schrift:** Lange Titel wie "Einspeisung" liefen in schmalen Karten über den Rand, und der farbige Punkt davor verschwand. Jetzt bricht der Titel um, und der Punkt bleibt.
- **Statistik, laufender Monat:** "ggü. Vorjahr" entfällt im laufenden Monat, weil dort angefangene Tage gegen den ganzen Vorjahresmonat stünden. Abgeschlossene Monate zeigen den Vergleich wie bisher. Rückmeldung aus [#14](https://github.com/msucimaker3112/energy-cockpit/issues/14).

## 0.19.6
- **Nur die Anleitung:** In HACS fehlten in der Beschreibung einige Bilder, darunter das Titelbild. Bilder und Links der README stehen jetzt mit voller Adresse drin. An den Karten ändert sich nichts, das Update hat also keine Eile.

## 0.19.5
- **Statistik, Kosten je Verbraucher: Hinweis statt 0 €:** Ist für einen Verbraucher ein Leistungssensor (W) eingetragen, gibt es zu seinem Zähler keine kWh-Statistik oder den Sensor gar nicht, zeigte das Kärtchen bisher ohne Erklärung 0 €. Jetzt steht dort in Gelb der Grund und welcher Sensor gemeint ist. Die Summe oben rechnet nur mit den richtigen Sensoren. Rückmeldung aus [#21](https://github.com/msucimaker3112/energy-cockpit/issues/21).
- **Energiefluss, Legende am Ring:** In der klassischen Ansicht stand die Legende (Solar, Akku, Netz in Prozent) unter dem Ring, und die Linien zu den Verbrauchern, auf dem Handy auch zu Solar, Netz und Akku, liefen durch die Schrift. Sie steht jetzt über dem Ring, wie schon in der 3D-Ansicht.
- **Doku:** Die Installation über die HACS-Suche steht jetzt auch in der Ansicht, die HACS zur Karte zeigt.

## 0.19.4
- **Energiefluss, 3D-Ansicht:** Namen mit Anführungszeichen oder spitzen Klammern konnten die Zeichnung brechen, und Markup darin wurde als HTML gelesen. Sie werden jetzt geschützt ausgegeben.
- **Statistik, Kachel "Einspeiseerlös" wählbar (optional, `feed_in_card`):** Für Anlagen ohne Vergütung zeigt `pv_self_consumption` stattdessen den PV-Eigenverbrauch mit Quote und selbst genutzten kWh, `hidden` blendet die Kachel aus. Ohne Eintrag ändert sich nichts. Wunsch aus [#14](https://github.com/msucimaker3112/energy-cockpit/issues/14).
- **Statistik, keine Sprünge beim Blättern:** Mit Langzeit-Ansicht und Kosten je Verbraucher verschwand der Kosten-Bereich in früheren Jahren und unter "Gesamt". Dadurch änderten sich Höhe und Größe der ganzen Karte. Der Bereich bleibt jetzt stehen und zeigt, dass die Kosten nur für das aktuelle Jahr verfügbar sind.

## 0.19.3
- **Energiefluss, Ring:** Anteile unter 3,5 % fehlten im Ring, obwohl sie in der Legende standen. Jetzt erscheint jeder Anteil ab 1 %, sehr kleine als Punkt. Rückmeldung aus [#15](https://github.com/msucimaker3112/energy-cockpit/issues/15).

## 0.19.2
- **Energiefluss, Speicher hinter dem Zähler (`behind_meter`):** Gibt der Speicher Strom ab, zählt er jetzt als Quelle. Der Hausverbrauch sinkt dadurch nicht mehr, und Ring und "Autarkie jetzt" zeigen seinen Anteil. Beim Laden bleibt alles wie bisher. Die Tageswerte rechnen weiter ohne ihn. Mit eigenem `home.entity` ändert sich nichts. Wunsch aus [#15](https://github.com/msucimaker3112/energy-cockpit/issues/15).

## 0.19.1
- **Energiefluss, 3D-Ansicht:** In schmalen Kacheln, etwa in der Kurzansicht und auf dem iPad, lief der Text aus der Kachel und Namen wurden abgekürzt. Das Bild steht dort jetzt über dem Text, ist genug Platz da, bleibt es daneben. Ohne `style: 3d` ändert sich nichts. Rückmeldung aus [#20](https://github.com/msucimaker3112/energy-cockpit/issues/20).

## 0.19.0
- **Energiefluss, 3D-Ansicht (optional, `style: 3d`):** Haus, Solar, Netz und Speicher erscheinen als kleine 3D-Objekte statt als Kacheln mit Symbolen. Das Haus steht auf dem Ring mit dem Mix aus Solar, Akku und Netz, der Ladestand steht auf der Front des Speichers, das Netz zeigt die Leistung auf dem Display des Zählerkastens. Die Linien laufen nach den echten Wegen: Solar lädt den Speicher direkt, Solar speist direkt ein, das Netz lädt den Akku, der Speicher speist ein. Das Haus bekommt nur, was dort ankommt. Mehrere Speicher, Balkonkraftwerk, PV-Strings, Gruppen, Kurzansicht, Handy-Layout und alle Farbschemen funktionieren auch in 3D. Das Haus gibt es mit Satteldach oder Flachdach (`house_style`). Ohne `style` ändert sich nichts. Einstellbar im Schritt "Aussehen" des Assistenten.
- **Statistik, Kosten je Verbraucher (optional, `cost_consumers`):** Zeigt je Gerät, etwa E-Auto, Wärmepumpe oder Warmwasser, die Netzkosten und was Solar und Akku gespart haben, in den Reitern Heute, Woche, Monat und Jahr. Mit je einem Zähler für Netz, Akku und PV misst die Karte, mit nur einem Zähler teilt sie den Verbrauch jeder Stunde nach dem Mix des Hauses auf. Läuft das Gerät, steht die Leistung mit den Kosten pro Stunde dabei. Symbol und Farbe wählt die Karte selbst, das Symbol nach dem Namen. Einrichten im neuen Assistenten-Schritt "Kosten" (bis zu vier Verbraucher, weitere unter "Alle Felder" oder in YAML). Wunsch aus [#19](https://github.com/msucimaker3112/energy-cockpit/issues/19).
- **Statistik, neuer Reiter "Woche":** Er zählt ab Montag und zeigt auch die Geldwerte und die Autarkie oben für diese Woche. Er erscheint nur, wenn Verbraucher eingetragen sind.
- **Statistik, Preisverlauf (optional, `grid_price_history`):** Jede Stunde rechnet mit ihrem eigenen Strompreis, aus der Langzeitstatistik des Preis-Sensors (dynamischer Tarif), aus einer Liste früherer Preise oder mit dem heutigen Preis. Gilt für die Kosten je Verbraucher.
- **Statistik, Hybrid-Wechselrichter (optional, `pv_ac`):** Zählt der Gesamtertrag nur die Abgabe des Wechselrichters, rechnet die Karte den Hausverbrauch als PV + Bezug - Einspeisung. Das gilt für die Autarkie und die Aufteilung nach Haus-Mix.
- **Statistik, Kosten-Kärtchen:** Das Badge mit Leistung und Kosten pro Stunde rutscht bei langen Namen in die nächste Zeile, statt den Namen abzuschneiden.

Alles Neue ist optional, bestehende Einstellungen bleiben unverändert.

## 0.18.2
- **Energiefluss, weniger Rechenlast:** Das Leuchten von Kacheln, Symbolen und Titelpunkt sowie der Glanz im Banner laufen jetzt über Deckkraft und Verschiebung statt über Schatten und Position. Das Gerät muss dafür nicht mehr in jedem Bild neu zeichnen, die Optik bleibt praktisch gleich. Eine Animation im Ring, die nicht zu sehen war, ist entfernt.
- **Energiefluss, deutlich weniger Rechenlast bei laufenden Sensoren:** Die Karte rechnet höchstens einmal pro Sekunde neu. Zahlen zählen nur noch bei großen Sprüngen hoch, kleine Änderungen stehen sofort da. Das Hochzählen hat bisher bei jeder kleinen Änderung in jedem Bild Text geschrieben, das kann Handys spürbar wärmen.
- **Energiefluss, "Bewegung reduzieren":** Am Gerät eingestellt, stehen jetzt auch die Symbole in den Gruppen still.

## 0.18.1
- **Energiefluss, Tagesertrag von Hybrid-Wechselrichtern (optional, `pv.daily_ac`):** Manche Wechselrichter zählen im Tagesertrag nur ihre Abgabe, die Ladung des Akkus direkt aus den Modulen fehlt darin. Die Karte zog sie trotzdem ab, deshalb stand "Autarkie heute" bei 0 % und "Haus heute" war viel zu niedrig. Mit der neuen Einstellung stimmen "PV heute", "Haus heute" und "Autarkie heute". Ohne Eintrag ändert sich nichts.

## 0.18.0
- **Energiefluss, Temperatur je Speicher (optional, `temp`):** Jeder Speicher kann einen eigenen Temperatur-Sensor bekommen, im Assistenten (Schritte "Batterie" und "Weitere Speicher"), im Formular oder in YAML. Der Wert steht in der Kachel unter dem Ladestand, ein Tipp öffnet den Verlauf. Ohne Eintrag ändert sich nichts. Wunsch aus [#17](https://github.com/msucimaker3112/energy-cockpit/issues/17).

## 0.17.0
- **Statistik: Langzeit-Ansicht (optional, `long_term: true`).** Einschaltbar im Assistenten (Schritt "Langzeit") und im Formular, standardmäßig aus. Ohne die Option bleibt die Karte unverändert. Eingeschaltet liest die Karte alle Jahre aus der Langzeitstatistik von Home Assistant: Jahre blättern mit ‹ ›, neuer Reiter "Gesamt", Hinweis "Daten ab …". Fehlende Monate zählen nicht als 0: Sie sind im Diagramm markiert und werden genannt. Summen für ein Jahr und "Gesamt" enthalten nur Monate mit PV, Bezug und Einspeisung.
- **Statistik: importierte PV-Historie (`pv_history`, nur mit `long_term`).** Eine Statistik-ID, auch eine extern importierte wie `sensor:deye_ac_historisch`, füllt die Monatsbalken und "PV gesamt". `pv_history_until: 2026-04` legt fest, bis wann die Historie gilt, `pv_history_name` die Bezeichnung in der Legende. Jeder Monat hat genau eine Quelle, nichts zählt doppelt. Geldwerte, Autarkie, Akku und Amortisation rechnen weiter nur mit `pv_total`. Anregung aus [#14](https://github.com/msucimaker3112/energy-cockpit/issues/14).
- **Hinweis:** Geldwerte älterer Zeiträume rechnen mit den heutigen Preisen, die Karte weist darauf hin.
- **Energiefluss, Speicher vor dem Wechselrichter (`pv_to_battery: direkt`):** Die Solar-Kachel zeigt jetzt `→ Speicher` statt `→ Haus`, denn der Solarstrom geht zuerst in den Speicher. Bei Einspeisung zeigt der Speicher, wie sich sein Ausgang aufteilt, zum Beispiel `Ausgang 331 W (Haus 315 W · Netz 16 W)`. Auf dem Handy steht die Legende Solar/Akku/Netz über dem Ring, damit keine Linie durch sie läuft. Rückmeldungen aus [#15](https://github.com/msucimaker3112/energy-cockpit/issues/15).
- **Energiefluss, Speicher hinter dem Zähler (optional, `behind_meter: true` je Speicher):** Für Speicher, die an der Steckdose hängen und die der Wechselrichter oder Netzzähler nicht kennt (zum Beispiel ein Zendure neben einer Viessmann-Anlage). Der Speicher behält seine Kachel, die Karte rechnet ihn aber nicht aus dem Hausverbrauch heraus. Seine Ladung zählt also als Verbrauch, seine Abgabe senkt ihn, sobald Netz- und Wechselrichterwerte das zeigen. Ring, Autarkie und die Tageswerte für Autarkie und Haus rechnen ohne ihn. Ohne die Option ändert sich nichts. Anregung aus [#15](https://github.com/msucimaker3112/energy-cockpit/issues/15).
- **Energiefluss, gestapelte Akkus:** Tragen mehrere Speicher denselben Leistungssensor (`power` oder `power_charge` und `power_discharge`), zählt die Karte die Leistung nur noch einmal. Der erste Speicher zeigt den Wert, die übrigen zeigen `—` mit dem Status des ersten, beide den Hinweis "Gemeinsamer Sensor mit …". Die Prognose teilt die Leistung nach Kapazität auf. Auch derselbe Sensor bei `daily_charge` oder `daily_discharge` zählt nur einmal. Rückmeldung aus [#17](https://github.com/msucimaker3112/energy-cockpit/issues/17).
- **Energiefluss, Hausverbrauch:** Liefert der Sensor `home.entity` einen negativen Wert, rechnet die Karte den Verbrauch selbst aus Solar, Netz und Batterie. Bisher erschien der Betrag als positiver Verbrauch, zum Beispiel 71 W bei −71 W ([#15](https://github.com/msucimaker3112/energy-cockpit/issues/15)).
- **Assistent:** Fragt jetzt die Tageswerte der Batterie ab (geladen und entladen heute), auch für Speicher 2 und 3. Ohne sie zählt der Akku bei "Autarkie heute" nicht als eigener Strom ([#18](https://github.com/msucimaker3112/energy-cockpit/issues/18)).

## 0.16.0
- **Differenz-Messstellen allgemeiner:** `minus` und `plus` (Energiefluss) sowie `energy_minus`, `energy_plus`, `power_minus`, `power_plus` (Raum-Abrechnung) dürfen **Listen** sein: Hauptzähler minus mehrere Unterzähler. Im **Assistenten** gibt es dafür bei den Verbrauchern (Energiefluss) und den Zählern (Raum-Abrechnung) das optionale Feld "Davon abziehen", in der Raum-Abrechnung zusätzlich einen eigenen Preis je Bereich. Unterposten (`items`) erben den Preis ihres Bereichs. Ohne diese Felder ändert sich nichts. Anleitung mit mehreren Aufbauten: [Zähler in Reihe](docs/ZWEI-ZAEHLER.md#direkt-in-der-karte-option).
- **Tageswerte aus Gesamtzählern (optional, `daily_from_total: true`):** Die Energiefluss-Karte zeigt bei Bezug, Einspeisung, Ertrag und Batterie "heute" bisher den Sensorwert unverändert, dafür brauchte man Tageszähler. Mit der Option trägst du stattdessen Gesamtzähler ein (auch in Wh, zum Beispiel von Viessmann). Die Karte berechnet den Wert von heute selbst aus der Langzeitstatistik, wie das Energie-Dashboard von Home Assistant. Fällt die Statistik aus, gilt der Sensorwert wie bisher. Ohne die Option ändert sich nichts. Anregung aus [#15](https://github.com/msucimaker3112/energy-cockpit/issues/15).
- **Statistik:** Hinweis bei einem Strompreis unter 1 Cent ("Das Feld erwartet Cent, zum Beispiel 23.88", [#16](https://github.com/msucimaker3112/energy-cockpit/issues/16)). Liegt das Amortisationsziel mehr als 60 Jahre entfernt, steht "Prognose noch nicht aussagekräftig" statt einer Jahreszahl. Das Feld für den Netzbezug heute heißt jetzt "Netzbezug heute (nicht der Gesamtverbrauch)".

## 0.15.0
- **Zählerkaskade (optional):** Differenz-Verbraucher ohne eigene Helfer. Energiefluss: `consumers[].minus` (und `plus`) rechnen `entity − minus (+ plus)`, auch für Einträge in Gruppen. Raum-Abrechnung: `devices[].energy_minus` / `energy_plus` für Energie (je Stunde aus den Statistik-Änderungen), `power_minus` / `power_plus` für die Live-Leistung. Dazu ein **eigener Bezugspreis je Bereich** (`devices[].price_ct` oder `price`, auch für `items`), zum Beispiel für einen Wärmepumpentarif. Alles ist ohne diese Felder ohne Wirkung: bestehende Karten rechnen unverändert. Beschreibung in [Zähler in Reihe](docs/ZWEI-ZAEHLER.md#direkt-in-der-karte-option). Anregung aus der Facebook-Gruppe (Zähler-Kaskaden, Messkonzept 8) und Issue #9.

## 0.14.0
- **Speicher vor dem Wechselrichter (`pv_to_battery: direkt`):** Für Balkonkraftwerke mit Speicher (zum Beispiel Marstek B2500), bei denen der Solarstrom immer durch den Speicher läuft. Die Karte zeichnet Solar → Speicher → Haus (Solar über dem Speicher, das Netz rechts), zeigt am Speicher Eingang und Ausgang und `Durchleitung`, wenn er weder lädt noch entlädt. Neu: `battery.power_out` (Ausgangsleistung ins Haus). Laden und Entladen ergeben sich aus Solar-Eingang minus Ausgang, die Herkunft des Hausstroms zählt als Solar, soweit der Ausgang vom Solar-Eingang gedeckt ist. Einstellbar im Assistenten (Schritt "Batterie") und im Formular. Ohne die Option ändert sich nichts. Anregung von Michael Laske und aus [#15](https://github.com/msucimaker3112/energy-cockpit/issues/15).

## 0.13.0
- **Mehrere Speicher (`batteries`):** `battery` ist der erste Speicher, `batteries` enthält die weiteren. Im Assistenten gibt es dafür den Schritt "Weitere Speicher", im Formular den Bereich "Weitere Speicher". Jeder Speicher bekommt eine eigene Kachel rechts (Name, Leistung, Status lädt/entlädt/Standby, Ladebalken, Prognose "voll um / reicht bis", eigene Entladegrenze). Ring (Herkunft), Autarkie, Banner und Tageswerte rechnen mit der Summe: Lädt der eine Speicher, während der andere entlädt, zählt beides. Der Ladestand für Banner und Statistik ist der nach Kapazität gewichtete Mittelwert. Ohne `batteries` bleibt alles wie bisher (`battery`). Für das Handy empfiehlt sich die Kurzansicht (`compact: auto`).
- **Statistik-Karte:** `battery_charge_total`, `battery_discharge_total`, `charge_today`, `discharge_today` und `battery_capacity_kwh` dürfen Listen sein und werden summiert.

## Doku
- **Neue Anleitung "Zwei Zähler in Reihe"** ([docs/ZWEI-ZAEHLER.md](docs/ZWEI-ZAEHLER.md)): Verbrauch zwischen zwei hintereinander geschalteten Zählern (Z1/Z2) als Differenz bilden und in der Karte anzeigen. Keine neue Funktion, nur Beispiel mit Home-Assistant-Helfern.

## 0.12.6
- **Behoben: Statistik wurde auf dem Handy nach Tipp auf "Heute" kleiner.** Die Karte hat sich bei jedem Neuaufbau auf die Bildschirmhöhe eingepasst. Auf dem Handy schrumpfte dadurch der ganze Inhalt auf etwa 55 bis 60 %, sobald man den Zeitraum wechselte. Auf dem Handy (unter 600 px Breite) bleibt die Statistik jetzt immer in voller Größe und lässt sich scrollen. Auf Tablet und PC bleibt der Maßstab beim Wechsel zwischen Heute, Monat und Jahr gleich und wird nur neu berechnet, wenn sich die Breite ändert oder neue Daten geladen sind, wie bei "Geräte & Verbrauch" seit 0.11.0.

## 0.12.5
- **Behoben: Assistent zeigte eingetragene Sensoren nicht an** ([#10](https://github.com/msucimaker3112/energy-cockpit/issues/10)). Oben stehen höchstens 12 Vorschläge. Weitere Treffer fehlten bisher auch in der Liste "Alle passenden Sensoren". Gab es viele passende Sensoren, etwa mehrere Leistungswerte eines Speichers, blieb das Auswahlfeld deshalb leer, obwohl der Sensor eingetragen war. Jetzt stehen alle übrigen Treffer unten in der Liste.
- **Behoben: Assistent zeigte "Einzelverbraucher: 0".** Das Formular "Alle Felder" speichert Verbraucher als nummerierte Einträge (`'0':`, `'1':` …). Der Assistent erkennt diese Form jetzt, zeigt die Verbraucher an und behält sie beim Hinzufügen weiterer Geräte.

## 0.12.4
- **Behoben: Energiefluss erschien auf dem iPad erst klein am linken Rand und zoomte dann auf Seitenbreite** ([#10](https://github.com/msucimaker3112/energy-cockpit/issues/10)). Seit 0.12.3 hielt die Karte ihren Maßstab fest, solange neue Werte einliefen. Ein falscher erster Maßstab, etwa solange Schrift und Seite noch laden, blieb deshalb stehen. Jetzt passt sich die Karte sofort neu an, wenn sich Breite oder verfügbare Höhe ändern, und noch einmal, sobald die Schrift geladen ist. Gegen das Zittern beim Hochzählen hilft weiterhin das Halten des Maßstabs.
- **Gepunkteter Ring um den Hausverbrauch auf dem iPhone sichtbar.** Der Ring besteht jetzt aus runden Punkten statt aus sehr feinen Strichen. Auf dem Handy und in der Kurzansicht sind die Punkte größer und kräftiger. Vorher waren sie dort kleiner als ein Pixel, und Safari hat sie verschluckt.
- **Assistent:** Kommen die Entitäten von Home Assistant erst nach der Konfiguration an, baut sich der Assistent einmal neu auf. So erscheinen eingetragene Sensoren zuverlässig mit Namen und Wert.

## 0.12.3
- **Energiefluss: kein Zittern mehr beim Hochzählen der Werte.** Solange die Zahlen auf einen neuen Wert hochzählen, hält die Karte ihren Maßstab und passt sich danach einmal an, bei ständig neuen Werten höchstens alle 5 Sekunden. Kleine Größenänderungen werden ignoriert: Vergrößert wird erst ab 4 %, verkleinert ab 1,5 %. Betraf vor allem Safari auf dem iPhone und die Vorschau im Editor bei vergrößerter Schrift.
- **Textgröße (`text_size`) über echte Schriftgrößen.** "Groß" und "Sehr groß" vergrößern die Schrift jetzt um genau 25 % bzw. 50 % statt über die CSS-Eigenschaft `zoom`, die Browser unterschiedlich messen.
- **Neu: `animations: always`.** Ist am Gerät "Bewegung reduzieren" eingeschaltet (iPhone: Einstellungen → Bedienungshilfen → Bewegung), stehen Linien und der gepunktete Ring um den Hausverbrauch still. Mit `animations: always` animiert die Karte trotzdem. Standard bleibt, die Einstellung des Geräts zu beachten. Einstellbar im Assistenten (Schritt *Aussehen*) und im Formular.
- **Assistent: eigene Entitäten sichtbar.** Eine Entität, die nicht in der Vorschlagsliste steht (zum Beispiel im YAML eingetragen), erscheint im Auswahlfeld unter "Eigene Auswahl" mit Namen und aktuellem Wert statt als "(nicht gefunden)".

## 0.12.2
- **Energiesensoren in Wh oder MWh werden umgerechnet** ([#13](https://github.com/msucimaker3112/energy-cockpit/issues/13)). Die Karten lesen die Einheit jedes Energiesensors und rechnen intern immer in kWh: Wh wird durch 1000 geteilt, MWh mit 1000 malgenommen. Das gilt für die Tageswerte im Energiefluss, die Statistik und die Raum-Abrechnung. Bisher erschienen Wh-Werte 1000-mal zu groß. Bei Sensoren in kWh oder ohne Einheit ändert sich nichts.
- **Leistung in kW oder MW** wird jetzt in allen Karten gleich umgerechnet, auch in "Geräte & Verbrauch" und der Raum-Abrechnung.
- **Notausschalter:** Mit `energy_unit: kwh` in der Kartenkonfiguration nimmt die Karte die Werte wie bisher ungeprüft als kWh. Standard ist `auto`.

## 0.12.1
- **Kurzansicht: Gruppe antippen zeigt alle Geräte.** In der Kurzansicht (`compact`) öffnet ein Tipp auf eine Gruppe ein Fenster mit allen Geräten dieser Gruppe, ihren aktuellen Werten und der Summe. Die Werte laufen live mit, ein Tipp auf ein Gerät öffnet dessen Verlauf. Ein Pfeil "›" an der Gruppe zeigt, dass sie sich öffnen lässt.
- **Behoben: Kurzansicht mit `groups_columns`.** Mit "Gruppen pro Reihe" (zum Beispiel `1`) zeigte die Kurzansicht die Geräteliste trotzdem an, die Einträge ragten über die Kacheln hinaus.
- **Behoben:** Nach mehrfachem Neuaufbau der Karte (zum Beispiel beim Bearbeiten im Editor) konnte ein Klick den Verlauf mehrfach öffnen.

## 0.12.0
- **Energiefluss: Kurzansicht (`compact`).** Eine kompakte Übersicht auf einen Blick, etwa halb so hoch: Solar, Netz und Batterie stehen neben dem Ring, Gruppen zeigen nur Name und Summe, Zusatztexte (Aufteilung, Prognose, Herkunft) entfallen. Mit `compact: auto` gilt das nur auf dem Handy, Tablet und PC zeigen weiter die ausführliche Ansicht. `compact: true` nutzt die Kurzansicht überall. Einstellbar im Assistenten (Schritt *Aussehen*) und im Formular. Standard bleibt die ausführliche Ansicht.

## 0.11.0
- **Energiefluss: kein Zucken mehr bei Netzbezug.** Während das Hinweis-Banner ein- oder ausfährt, bleibt die Skalierung stehen und wird danach einmal angepasst. Kleine Schwankungen unter 2 % werden ignoriert.
- **Geräte & Verbrauch: gleiche Größe in allen Zeiträumen.** Der Wechsel zwischen Heute, Woche, Monat und Jahr verkleinert die Karte nicht mehr. Neu skaliert wird nur, wenn sich Breite oder Bildschirmhöhe ändern.
- **Energiefluss: Option `watt_only`.** Zeigt alle Leistungen in Watt statt ab 1000 W in kW. Standard bleibt kW.
- **Energiefluss: Kachel "Haus heute".** Hausverbrauch des Tages in kWh in der unteren Zeile. Berechnet aus PV-Ertrag, Bezug, Einspeisung und Batterie oder aus einem eigenen Sensor (`home.daily`).
- **Energiefluss: Schwelle je Verbraucher (`on_w`).** Ab welcher Leistung ein Verbraucher oder eine Gruppe als aktiv gilt (Rahmen, Linie). Standard bleibt 10 W.
- **Energiefluss: Gruppen pro Reihe (`groups_columns`).** Mit `1` steht jede Gruppe in einer eigenen Reihe über die volle Breite, die Verbrauchernamen sind besser lesbar. Standard bleibt: alle Gruppen nebeneinander.
- **Statistik: bereits erwirtschaftet (`earned_before_eur` oder `earned_before`).** Wird zur Amortisation addiert, wenn die Anlage schon lief, bevor Home Assistant die Zähler erfasst hat.

## 0.10.1
- **Sicherheit:** Namen, Symbole, Entitäten, Navigationspfade und Texte aus der Konfiguration sowie Attribute von Entitäten (zum Beispiel das Monatsarchiv der Raum-Abrechnung) werden vor der Anzeige maskiert. Ein `<`, `'` oder `"` in einem Namen bricht die Karte nicht mehr, und HTML darin wird nicht mehr ausgeführt. Farben (`color`) werden geprüft: Erlaubt sind `#rrggbb`, `#rgb` und `r,g,b`, andere Werte fallen auf die Standardfarbe zurück.

## 0.10.0
- **Raum-Abrechnung: Unterposten (`devices[].items`):** Ein Bereich kann einzelne Geräte mit eigenem Zähler ausweisen (zum Beispiel ein Kühlschrank in der "Chillecke"). Die Abrechnung des Bereichs bleibt unverändert, die Unterposten erscheinen als "↳"-Zeilen mit kWh, Quellen (Netz, Batterie, PV) und Kosten, dazu "↳ übrige Geräte". In der Live-Kachel steht die aktuelle Leistung und der Verbrauch heute, im CSV eigene Spalten.

## 0.9.3
- **HACS-Validierung:** Eine GitHub-Action prüft das Repository bei jeder Änderung automatisch (Voraussetzung für die Aufnahme in den HACS-Standard). Die Karten selbst sind unverändert.

## 0.9.2
- **Batterie: Ladestand als Verlauf:** Ein Klick auf Ladebalken oder Prozentzahl öffnet den Verlauf des Ladestands (%). Der Rest der Kachel öffnet wie bisher den Verlauf der Lade-/Entladeleistung. Mit `battery.tap: soc` öffnet die ganze Kachel den Ladestand.

## 0.9.1
- **Prognose in kWh:** Ein Prognose-Sensor mit der Einheit kWh (zum Beispiel Solcast "Prognose heute") wird jetzt als "Prognose heute 6,0 kWh" angezeigt. Vorher erschien aus 6 kWh fälschlich "6 W". Einheiten werden außerdem unabhängig von der Groß-/Kleinschreibung erkannt.
- **Batterie mit zwei Sensoren:** neue Optionen `battery.power_charge` und `battery.power_discharge` für Systeme, die Laden und Entladen getrennt melden (zum Beispiel SunEnergyXT). Im Assistenten (Schritt *Batterie*) und im Formular.

## 0.9.0
- **Zweite Solaranlage (`pv2`):** zum Beispiel ein Balkonkraftwerk. Eigene Kachel und Linie zum Haus, Tagesertrag wird addiert, Autarkie, Eigenverbrauch und Herkunft rechnen mit der Summe. Die zweite Anlage deckt zuerst das Haus, die erste lädt danach die Batterie. Einstellbar im Assistenten (Schritt *Solar*) und im Formular. Mit `pv2.add_to_home: true` addiert die Karte die zweite Anlage zum Hausverbrauch, falls der Sensor sie nicht enthält.

## 0.8.3
- **Netz:** Die Beschriftung zeigt "Bezug" oder "Einspeisung" ab 0,5 W. "Ausgeglichen" erscheint nur noch, wenn praktisch nichts fließt. Die animierte Linie bleibt wie bisher ab 10 W aktiv.
- **Textgröße:** neue Option `text_size` (`normal`, `gross`, `sehr_gross`). Vergrößert Ladestand, Kennzahlen oben rechts und Beschriftungen, gedacht für Handy und Tablet.
- **Nicht erfasst erst ab x %:** neue Option `rest_min`, zum Beispiel `10`.

## 0.8.2
- **Kachel "Nicht erfasst" ausblendbar:** neue Option `hide_rest: true` (Assistent, Schritt *Verbraucher*, und Formular). Vorher erschien sie bei jeder Gruppenliste und ließ sich nur über `rest: false` im YAML abschalten.

## 0.8.1
- **PV-Kachel zeigt die Aufteilung:** "→ Haus … · Batterie … · Netz …" macht sichtbar, wohin die erzeugte Leistung geht.
- **Klarere Bezeichnungen:** Die Kennzahlen oben heißen jetzt "Autarkie jetzt" und "Eigenverbrauch jetzt" und lassen sich von "Autarkie heute" unterscheiden.
- **Screenshots** zeigen Endwerte (vorher teils mitten in der Zähl-Animation) und sind als Beispieldaten gekennzeichnet.

## 0.8.0
- **Linien zu den Verbrauchern:** neue Option `groups_lines: sammel`. Statt einer Linie je Gerät oder Gruppe gibt es eine Sammel-Linie vom Ring zum ganzen Verbraucherbereich (Plakette mit der Summe, Rahmen um den Bereich). Auswahl im Assistenten (Schritt *Verbraucher*) und im Formular. Standard bleibt `direkt`.

## 0.7.0
- **Batterie:** Entladegrenze und Maximalladung als Sensor oder Helfer (`battery.reserve_soc`, `battery.max_soc`) oder als fester Wert (`battery.reserve_pct`, `battery.max_pct`). Schraffierte Bereiche auf dem Ladebalken, optional Anzeige des nutzbaren Anteils (`battery.soc_display: nutzbar`). Eingaben im Assistenten (Schritt *Batterie*).

## 0.6.1
- **Statistik:** Anschaffungskosten der PV-Anlage als fester Betrag (`investment_eur`) für die Amortisation, im Assistenten im Schritt *Preise*.

## 0.6.0
- **Farbschemen** für alle vier Karten: `dunkel` (Standard), `graphit`, `hell`, `warm`, `auto`, `ha`. Auswahl mit Vorschau im Assistenten (Schritt *Aussehen*) oder mit `theme`. Raum-Abrechnung: `accent` für die Akzentfarbe.

## 0.5.1
- **Strompreis:** fester Preis in Cent pro kWh (`grid_price_ct`, `feed_in_ct`) als Alternative zu Sensor oder Helfer, in allen Karten und im Assistenten.
- **Start im Assistenten:** Neu hinzugefügte Karten bleiben leer und öffnen den Einrichtungsassistenten, statt Sensoren zu raten.

## 0.5.0
- **Raum-Abrechnung:** Abschlag mit Saldo, Hochrechnung bis Monatsende, Live-Leistung mit Tageskurve, Herkunft heute (Netz, Batterie, PV), Grundlast nachts, Betriebszeiten mit Heatmap und Monatsarchiv.

## 0.4.x
- **Raum-Abrechnung:** Herkunft der Energie (Netz, Batterie, PV) und Bewertung nach entgangenem Nutzen, Bezeichnung "Je Bereich".

## 0.3.0
- **Neue Karte:** Raum-Abrechnung (Woche, Monat, Jahr, Vorjahr, CSV-Export).

## 0.2.x
- **Einrichtungsassistent** in allen Karten, mit Sensor-Vorschlägen und Anzeige des aktuellen Werts.
- **Logos** (`image`) für Gruppen, Verbraucher, Räume und Geräte.

## 0.1.x
- Erste Veröffentlichung: Energiefluss, Geräte & Verbrauch und Statistik als HACS-Karten, komplett deutsch.

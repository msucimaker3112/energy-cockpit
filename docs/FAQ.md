# Häufige Fragen

Kurze Antworten auf das, was am häufigsten gefragt wird. Mehr steht in der [Installationsanleitung](INSTALLATION.md#fehlerbehebung) (Fehlerbehebung als Tabelle) und in der [Konfiguration](KONFIGURATION.md). English quick answers are at the end of this page.

## Einrichtung

**Wie fange ich an?**
Karte hinzufügen (**Energy-Cockpit Energiefluss**, **… Geräte & Verbrauch**, **… Statistik** oder **… Raum-Abrechnung**). Der Assistent öffnet sich von selbst, schlägt passende Sensoren vor und zeigt zu jedem den aktuellen Wert. Du brauchst kein YAML. Schritt für Schritt mit Bildern: [Installationsanleitung](INSTALLATION.md#5-einrichtungsassistent).

**Die Karte erscheint nicht in der Auswahl, oder es steht „Benutzerdefiniertes Element existiert nicht“.**
Browser-Cache leeren (Strg+F5), in der Home-Assistant-App die App ganz neu starten. Bleibt es dabei, prüfe unter den Ressourcen, ob `energy-cockpit.js` als **JavaScript-Modul** eingetragen ist.

**Die Karte füllt nur die halbe Breite oder ist zu klein.**
Stelle die Ansicht auf **Panel** (Ansicht bearbeiten, Ansichtstyp). In Ansichten vom Typ *Abschnitte* füllt die Karte nur den Abschnitt.

**Ich habe aktualisiert, aber es sieht aus wie vorher.**
Strg+F5, in der App die App neu starten. Die Version steht im Marketplace beziehungsweise in HACS bei der Karte.

**Mir wird kein Update angeboten, oder bei mir ist eine Beta installiert.**
Eine Beta ersetzt die normale Version nur, solange du sie selbst installiert lässt. Das Update auf die nächste normale Version bietet dir der Marketplace beziehungsweise HACS erst an, wenn diese neuer ist als deine Beta (z. B. nach `0.50.0-beta.3` kommt `0.50.0`). Direkt nach einer Veröffentlichung kann die Anzeige noch eine Weile die alte Version nennen. Dann wähle die neue Version selbst aus: Marketplace ⋮ → **Andere Version installieren**, HACS ⋮ → **Erneut herunterladen**. Schritt für Schritt: [Beta oder eine bestimmte Version installieren](INSTALLATION.md#beta-oder-eine-bestimmte-version-installieren).

## Sensoren und Werte

**Was ist der Unterschied zwischen Leistung (W) und Energie (kWh)?**
Leistung ist, was gerade fließt (zum Beispiel 1.400 W). Energie ist ein Zähler, der über die Zeit wächst (zum Beispiel 12,4 kWh heute). Felder mit „Leistung“ oder „live“ im Namen brauchen einen **W-Sensor**. Felder mit „heute“, „gesamt“ oder „(kWh)“ brauchen einen **kWh-Zähler**. Die Karte rechnet W, kW, MW und Wh, kWh, MWh selbst um, aber sie kann einen Leistungssensor nicht in einen Zähler verwandeln.

**Die Statistik zeigt den Netzbezug als Einspeisung (oder ähnlich Falsches).**
Dann steht im Tagesfeld wahrscheinlich ein **Leistungssensor (W)** statt eines Zählers. Die Karte zeigt dazu eine Warnung mit dem Namen des Sensors. Öffne die Karte im Editor, Reiter **Heute**, und prüfe die Felder „Netzbezug heute“ und „Einspeisung heute“. Entweder das Feld leeren oder einen Zähler eintragen, der in kWh zählt.

**„Autarkie heute“ zeigt nur einen Strich („—“).**
Die Autarkie rechnet die Karte aus „Solar heute“ und „Netzbezug heute“. Fehlt eines davon, steht dort ein Strich. Trage im Schritt **Solar** den **Tagesertrag (kWh)** und im Schritt **Netz** den **Netzbezug heute (kWh)** ein. Steht dort statt eines Strichs **0 %** und ist „Haus heute“ viel zu niedrig, zählt der Tagesertrag deines Wechselrichters ohne Batterie-Ladung: dann „Tagesertrag zählt ohne Batterie-Ladung“ einschalten (`pv.daily_ac`).

**Es werden keine Kosten angezeigt.**
Es gibt keinen voreingestellten Strompreis. Trage `grid_price` (Sensor in €/kWh) oder `grid_price_ct` (fester Preis in Cent) ein, dazu die Einspeisevergütung `feed_in` oder `feed_in_ct`.

**Die Statistik-Balken sind leer.**
Die Zähler brauchen Langzeitstatistik (`state_class: total_increasing`) und mindestens einen vollen Tag Daten.

**Warum zeigen frühere Monate bei „Kosten pro Verbraucher“ nur Striche?**
Diese Werte gibt es nur für Heute, Woche, den laufenden Monat und das laufende Jahr.

**Mein Handy steht in einer anderen Zeitzone als Home Assistant, und die Statistik sieht verschoben aus.**
Ab Version 0.49.18 rechnet die **Statistik-Karte** in der Zeitzone von Home Assistant. Bei Energiefluss-, Geräte- und Raum-Karte ist das noch nicht umgestellt.

## Geräte & Verbrauch

**Was bedeutet der gelbe „Standby“-Hinweis, und wie schalte ich ihn ab?**
Er erscheint für ein eingeschaltetes Gerät (Steckdose, Leiste, TV, Konsole, Media), dessen gemessene Leistung über 0,5 W und unter der Standby-Schwelle liegt (Standard 15 W). Die Karte kann nicht wissen, ob ein Gerät wirklich im Standby ist oder einfach wenig braucht, zum Beispiel ein Server. Ein Tipp auf den Hinweis schaltet das Gerät aus. Abschalten: Schwelle im Editor auf **0** setzen (`standby_w: 0`). Oder die Schwelle unter den Verbrauch deines Dauerläufers legen. Ein einzelnes Gerät nimmst du mit `standby_hint: false` aus (im Editor beim Gerät: „Standby-Hinweis für dieses Gerät“ ausschalten).

**Die Karte zeigt „100 % Netz“ und „Haus gesamt —“.**
Für den Strommix braucht die Geräte-Karte die Zähler des ganzen Hauses. Sie lassen sich bisher nur im YAML eintragen:

```yaml
home_energy:
  pv: sensor.pv_gesamt_kwh
  import: sensor.netzbezug_gesamt_kwh
  export: sensor.einspeisung_gesamt_kwh
```

**Ein einzelner Raum ist nur halb so breit wie die Karte (Handy).**
Das war ein Fehler und ist ab Version 0.49.19 behoben.

## Wärme und Last

**Das Handy oder Tablet wird warm.**
Die Karte rechnet höchstens einmal pro Sekunde neu. Schalte am Gerät „Bewegung reduzieren“ ein, dann stehen die Animationen still, oder setze bei der Karte `animations: off`.

## Fehler melden

Bitte als [Issue](https://github.com/msucimaker3112/energy-cockpit/issues/new/choose) mit:

- Karte und **Version** (steht im Marketplace beziehungsweise in HACS),
- Gerät und App oder Browser,
- der **Karten-YAML** (im Editor: „Code-Editor anzeigen“),
- einem Screenshot.

Entferne vorher **Zugangsdaten**, zum Beispiel Tokens in Stream-Karten oder Passwörter. Fragen, Fehler und Wünsche sind willkommen, auch auf Englisch.

---

# English quick answers

- **Getting started:** add a card (*Energy-Cockpit Energy flow / Devices / Statistics / Room billing*). The wizard opens by itself, suggests matching sensors and shows their current values. No YAML needed.
- **Card does not show up / "custom element doesn't exist":** hard-refresh (Ctrl+F5), restart the Home Assistant app, check that the resource is a *JavaScript module*.
- **Card fills only part of the width:** set the view type to **Panel**.
- **Power vs. energy:** power (W) is what flows right now, energy (kWh) is a counter that grows over time. Fields named "today", "total" or "(kWh)" need a **kWh counter**, not a power sensor. This is the most common reason for wrong numbers in the statistics card.
- **"Autarkie heute" (self-sufficiency today) shows "—":** it is calculated from "Solar today" and "Grid import today". Enter both as daily kWh sensors. If it shows 0 % and "Haus heute" is far too low, turn on *Tagesertrag zählt ohne Batterie-Ladung* (`pv.daily_ac`).
- **No costs shown:** there is no default price. Set `grid_price` (sensor, €/kWh) or `grid_price_ct`, plus `feed_in`.
- **Yellow standby hint:** shown for a device that is on and draws between 0.5 W and `standby_w` (default 15 W). Set `standby_w: 0` to turn it off.
- **Device card shows "100 % Netz":** add `home_energy` (`pv`, `import`, `export`: kWh counters of the whole house) in YAML.
- **No update offered, or a beta is installed:** a beta stays until a normal release is newer than it, then Marketplace or HACS offers it. Right after a release the list can still show the old version for a while. Choose the version yourself: Marketplace ⋮ → *Install another version*, HACS ⋮ → *Redownload* (switch on *Show beta versions* for betas). More in the [installation guide](INSTALLATION.md#beta-oder-eine-bestimmte-version-installieren).
- **Reporting a bug:** open an [issue](https://github.com/msucimaker3112/energy-cockpit/issues/new/choose) with the card, version, device or browser, card YAML (remove tokens and passwords) and a screenshot. English is fine.

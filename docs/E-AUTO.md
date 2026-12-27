# E-Auto und Wallbox

Die Karte `energy-cockpit-ev-card` zeigt, was dein E-Auto gerade lädt, woher der Strom kommt und was das kostet. Auf Wunsch rechnet sie den Ladestrom für einen Dienstwagen mit dem Arbeitgeber ab. Dazu kommt eine kleine E-Auto-Kachel in der Energiefluss-Karte, die nur beim Laden erscheint.

<img src="https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/ev-card.png" alt="E-Auto-Karte" width="900">

Eingerichtet wird die Karte über den Assistenten („Karte hinzufügen“ → „Energy-Cockpit E-Auto“) oder im YAML.

## Was die Karte zeigt

- **Lädt gerade:** Auto und Wallbox als Grafik. Der Akku im Unterboden füllt sich mit dem Ladestand, beim Laden fließt Strom durchs Kabel, in der Farbe der Quelle, die gerade am meisten liefert. Daneben Leistung, Ladestand mit Ziel, „fertig ca.“ und die Reichweite.
- **Woher kommt der Strom jetzt:** Anteile von Solar, Speicher und Netz, wenn die Ladeleistung getrennt nach Herkunft vorliegt (`split`). Ohne Aufteilung zeigt die Karte den aktuellen Solarüberschuss.
- **Bedienung:** Ladeziel mit − und +, Vorklimatisierung, auf Wunsch die Wallbox (Lademodus, Ladestrom, Laden an oder aus).
- **Herkunft im Zeitraum** (Woche, Monat, Jahr): Donut mit dem Anteil aus Sonne und Speicher, darunter die geladenen kWh je Tag bzw. je Monat.
- **Geldkacheln:** Netzkosten, Ersparnis durch Sonne und Speicher. Mit Dienstwagen zusätzlich Erstattung, „Unterm Strich“ und der Betrag für die Amortisation.
- **Letzte Ladungen** und **Abrechnung Arbeitgeber** mit „Liste kopieren“ und „CSV-Datei herunterladen“ (Semikolon, Dezimalkomma, öffnet direkt in Excel).

Alle Werte kommen aus der Langzeitstatistik von Home Assistant. Eine Ladung sind zusammenhängende Stunden mit Ladeleistung, Start und Ende sind deshalb auf die Stunde genau.

## Beispiel

```yaml
type: custom:energy-cockpit-ev-card
title: E-Auto
name: EQA 250+
price: input_number.strompreis_netzbezug   # Strompreis je kWh (Sensor oder Helfer), oder price_ct: 32
car:
  soc: sensor.auto_ladestand
  power: sensor.auto_ladeleistung          # nur ohne Wallbox-Leistung, zählt auch Ladungen unterwegs
  charging_active: binary_sensor.auto_laedt
  target_soc: number.auto_ladeziel
  preclimate: switch.auto_vorklimatisierung
  range: sensor.auto_reichweite
  capacity_kwh: 70.5                       # nutzbarer Akku, für „fertig ca.“
split:                                     # optional: Ladeleistung nach Herkunft (W)
  pv: sensor.ev_ladeleistung_pv
  battery: sensor.ev_ladeleistung_batterie
  grid: sensor.ev_ladeleistung_netz
charger:
  name: Wallbox Garage
  power: sensor.wallbox_leistung             # zählt nur, was zu Hause geladen wird
  status: sensor.wallbox_status
  energy_total: sensor.wallbox_zaehler      # optional, für den Ladeverlust
  mode: select.wallbox_lademodus            # optional: Lademodus als Tasten
  current: number.wallbox_ladestrom         # optional: Ladestrom mit − und +
  switch: switch.wallbox_laden              # optional: Laden starten/stoppen
company_car:                               # optional, siehe unten
  price_ct: 34
  when:
    - sensor.dienstwagen_zu_hause
```

## Dynamischer Strompreis

Ist `price` ein Sensor mit Langzeitstatistik (zum Beispiel von Tibber, Nordpool oder EPEX Spot), rechnet die Karte **jede Ladestunde mit dem Preis dieser Stunde**, nicht mit dem Preis von jetzt ([#249](https://github.com/msucimaker3112/energy-cockpit/issues/249)). Das gilt für Netzkosten, Ersparnis, die letzten Ladungen, die Abrechnung und die CSV-Datei. Beim Dienstwagen gilt dasselbe für den Erstattungssatz, wenn er als Sensor (`company_car.price`) angegeben ist oder ohne eigenen Satz dem Strompreis folgt. Die Kachel „Erstattung“ zeigt dann den mittleren Satz („Ø 28 ct“).

Fehlt für eine Stunde der Preis in der Statistik, gilt der heutige. Mit festem Preis (`price_ct`) ändert sich nichts.

## Optionen

| Option | Bedeutung |
|---|---|
| `title`, `name` | Überschrift und Name des Autos |
| `price` / `price_ct` | Strompreis je kWh als Sensor/Helfer oder fest in Cent |
| `car.soc` | Ladestand in % |
| `car.power` | Ladeleistung des Autos (W oder kW). Alternativ `charger.power` |
| `car.charging_active`, `car.plugged` | Lädt gerade / Stecker eingesteckt (optional) |
| `car.target_soc` | Ladeziel als `number` (mit − und + bedienbar) oder fest als Zahl |
| `car.preclimate` | Vorklimatisierung (`switch`, `input_boolean` oder `button`) |
| `car.range`, `car.consumption`, `car.odometer` | Reichweite, Verbrauch je 100 km, Kilometerstand (optional) |
| `car.capacity_kwh` | Nutzbare Akkugröße für „fertig ca.“ und „bis zum Ziel noch“ |
| `car.energy` | Ladezähler des Autos (optional, zusammen mit `charger.energy_total` für den Ladeverlust) |
| `split.pv`, `split.battery`, `split.grid` | Ladeleistung getrennt nach Herkunft (W) |
| `grid.entity`, `grid.export_positive` | Netzleistung, für den Solarüberschuss ohne `split` |
| `charger.name`, `charger.status`, `charger.power`, `charger.energy_total` | Wallbox: Name, Status, Leistung, Zähler |
| `charger.mode` | Lademodus (`select`/`input_select`), erscheint als Tasten |
| `charger.current` | Ladestrom (`number`/`input_number`), mit − und + |
| `charger.switch` | Laden an oder aus (`switch`/`input_boolean`) |
| `cars` | Mehrere Autos an einer Wallbox, siehe [Mehrere Autos](#mehrere-autos-an-einer-wallbox). Je Auto: `name`, `soc`, `target_soc`, `power`, `charging_active`, `plugged`, `status`, `detect` und die übrigen `car`-Felder |
| `company_car` | Dienstwagen-Abrechnung, siehe unten |
| `on_w` | Ab dieser Leistung gilt „lädt“ (Standard 100 W) |
| `car_image` | Auto mit Wallbox als Grafik (Standard an, `false` blendet sie aus) |
| `car_style` | `car` (Standard): Auto mit Wallbox. `ring`: Ladering mit Ziel-Markierung und aktueller Herkunft, daneben vier Datenfelder (Reichweite, diese bzw. letzte Ladung, Fahrzeug, Ladestand der letzten 24 Stunden). Die große Leistungsanzeige darunter entfällt dann, Leistung und Ladestand stehen im Ring |
| `hide` | Liste von Bereichen zum Ausblenden. `[bill]` blendet den Block „Abrechnung“ aus, die letzten Ladungen nehmen dann die ganze Breite ein |
| `fit_screen` | Karte füllt die Bildschirmhöhe (Standard an) |
| `theme` | Farbschema wie bei den anderen Karten |

Die Wallbox-Bedienung erscheint nur, wenn die Entitäten eingetragen sind. Ohne sie bleibt die Karte eine reine Anzeige.

## Mehrere Autos an einer Wallbox

Laden zwei oder mehr Autos abwechselnd an derselben Wallbox, trägst du sie unter `cars` ein. Die Wallbox meldet meist nicht, welches Auto angesteckt ist, deshalb erkennt die Karte das Auto aus den Sensoren der Autos und ordnet **jede Ladung als Ganzes** einem Auto zu.

```yaml
type: custom:energy-cockpit-ev-card
charger:
  name: Carport
  power: sensor.wallbox_leistung          # zählt für alle Autos
split:
  pv: sensor.wallbox_leistung_pv
  battery: sensor.wallbox_leistung_batterie
  grid: sensor.wallbox_leistung_netz
price_ct: 32
cars:
  - name: Smart
    soc: sensor.smart_batterie
    target_soc: sensor.smart_ladeziel
    status: sensor.smart_ladeanschluss      # z. B. not_connected, plugged_not_charging, charging
    detect: sensor.smart_laedt               # optional: Hilfssensor 1/0 mit Statistik, hält das Auto dauerhaft fest
  - name: Twingo
    soc: sensor.twingo_batterie
    plugged: binary_sensor.twingo_stecker
    charging_active: binary_sensor.twingo_ladestatus
```

So erkennt die Karte das Auto einer Ladung, über alle Stunden der Ladung zusammen:

1. **Hilfssensor `cars[].detect`** (empfohlen, siehe unten) oder die **Ladeleistung des Autos** (`cars[].power`): Beide haben eine Langzeitstatistik und gelten dauerhaft.
2. **Ladestatus** (`charging_active` oder `status` = laden): zählt stark.
3. **Stecker** (`plugged` oder `status` = angesteckt): zählt schwächer.

Weil die Cloud-Daten der Autos oft einige Minuten verzögert ankommen, schaut die Karte über die ganze Ladung und nicht nur auf den Moment des Ansteckens. `unknown` und `unavailable` werden übersprungen. Das Auto mit den meisten Treffern bekommt die Ladung.

Lade- und Steckerstatus prüft die Karte nur, so weit Home Assistant ihren Verlauf aufbewahrt (Grundeinstellung 10 Tage). Ältere Ladungen stehen dann als „Auto nicht erkannt“ in der Liste.

**Dauerhaft festhalten mit `cars[].detect` (empfohlen):** Lege je Auto einen kleinen Template-Helfer an, der beim Laden 1 zeigt und sonst 0, mit **Zustandsklasse „Messung“**. Home Assistant speichert davon eine Langzeitstatistik, damit ist auch nach Monaten noch bekannt, welches Auto geladen hat.

1. Einstellungen → Geräte & Dienste → Helfer → Helfer erstellen → Template → Template-Sensor
2. Name zum Beispiel `Smart lädt`, Zustandstemplate:
   ```
   {{ 1 if is_state('sensor.smart_ladeanschluss', 'charging') else 0 }}
   ```
   oder für einen Ladestatus als binary_sensor:
   ```
   {{ 1 if is_state('binary_sensor.twingo_ladestatus', 'on') else 0 }}
   ```
3. Zustandsklasse „Messung“ wählen, Einheit leer lassen.
4. In der Karte beim Auto eintragen: `detect: sensor.smart_laedt`

Der Helfer gilt ab dem Anlegen. Für ältere Ladungen nutzt die Karte weiter Lade- und Steckerstatus, so weit der Verlauf reicht.

Alternativ lässt sich der Verlauf länger aufheben, zum Beispiel in der `configuration.yaml`:

```yaml
recorder:
  purge_keep_days: 45
```

Die Karte zeigt dann:

- oben das Auto, das gerade lädt (sonst das angesteckte), mit seinem Ladestand und Ziel,
- in den letzten Ladungen das Auto je Zeile,
- in der Abrechnung die Summe je Auto (Ladungen, kWh, Netzkosten),
- in der CSV-Datei die Spalte `Fahrzeug` und eine Summenzeile je Auto. Mit dem Reiter „Monat“ entsteht eine Datei für den laufenden Monat (`ladungen-2026-12.csv`).

Mit `company_car.car: Twingo` (Name oder Nummer ab 0) zählt beim Dienstwagen nur dieses Auto.

Auch im Energiefluss kann die E-Auto-Kachel mehrere Autos zeigen, dann steht das ladende Auto mit seinem Ladestand im Balken:

```yaml
consumers:
  - name: Carport
    entity: sensor.wallbox_leistung
    icon: mdi:car-electric
    hide_zero: true
    ev:
      cars:
        - { name: Smart, soc: sensor.smart_batterie, status: sensor.smart_ladeanschluss }
        - { name: Twingo, soc: sensor.twingo_batterie, charging: binary_sensor.twingo_ladestatus }
```

Mehrere Autos werden im YAML eingetragen (Karte bearbeiten → „Im Code-Editor anzeigen“), der Assistent richtet ein Auto ein.

## Dienstwagen

Mit `company_car` zählt die Karte, welcher Ladestrom dem Arbeitgeber in Rechnung gestellt werden kann, und zwar zum Erstattungssatz, auch wenn der Strom von der eigenen PV kam.

**Wichtig: Für die Abrechnung die Leistung der Wallbox nehmen (`charger.power`), nicht die des Autos.** Die Ladeleistung des Autos zählt jede Ladung mit, auch an der Schnellladesäule unterwegs oder beim Arbeitgeber. Die Wallbox misst nur, was zu Hause geladen wird. Ist `charger.power` eingetragen, nutzt die Karte diese Leistung, `car.power` wird dann nicht gebraucht. Die Bedingungen unter `when` klären danach nur noch, ob es der Dienstwagen war, der an der Wallbox hing.

| Option | Bedeutung |
|---|---|
| `price_ct` / `price` | Erstattungssatz in Cent je kWh, oder als Sensor/Helfer in € je kWh. Ohne Angabe gilt der Strompreis |
| `when` | Liste von Bedingungen. Eine Stunde zählt nur, wenn alle erfüllt sind |
| `switch` | Optionaler Schalter „Dienstwagen lädt“ zum Umschalten per Hand |
| `when[].fallback` | Entität, deren Verlauf gilt, solange der Bedingungs-Sensor noch keinen Wert hat (zum Beispiel der Tracker vor dem Anlegen des Hilfssensors). Mit `fallback_state` lässt sich der passende Zustand festlegen |
| `car` | Bei mehreren Autos: nur dieses Auto ist der Dienstwagen (Name oder Nummer ab 0) |
| `unknown` | Stunden, für die sich eine Bedingung nicht prüfen lässt: `open` (Standard, als „offen“ markieren) oder `count` (mitzählen) |

Eine Bedingung ist eine Entität, zum Beispiel `device_tracker` (Auto zu Hause), `binary_sensor` (Stecker eingesteckt), `input_boolean` oder ein Sensor mit 1 und 0. Mit `state:` lässt sich der passende Zustand festlegen:

```yaml
company_car:
  price_ct: 34
  when:
    - device_tracker.auto
    - entity: sensor.auto_standort
      state: [Zuhause, Garage]
```

<img src="https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/ev-abrechnung.png" alt="Letzte Ladungen und Abrechnung Arbeitgeber" width="900">

### Warum stehen ältere Ladungen auf „offen“?

Home Assistant hebt den Verlauf von Zuständen wie `device_tracker` oder `binary_sensor` nur begrenzt auf, in der Grundeinstellung 10 Tage. Für ältere Ladungen kann die Karte die Bedingung dann nicht mehr prüfen. Statt zu raten, zeigt sie diese Ladungen als „offen“ und zählt sie nicht mit. Unter dem Betrag steht, ab wann geprüft werden konnte.

Die Ladeleistung selbst ist davon nicht betroffen, sie kommt aus der Langzeitstatistik, und die bleibt dauerhaft erhalten.

### Am besten: Ladeleistung des Autos als Bedingung

Meldet dein Auto seine Ladeleistung an Home Assistant (zum Beispiel über die Hersteller-Integration), ist das die beste Bedingung. Zusammen mit `charger.power` heißt das: Die Wallbox liefert Strom **und** dieses Auto lädt in derselben Stunde, also hing genau dieses Auto an deiner Wallbox. Die Ladeleistung hat eine Langzeitstatistik, deshalb funktioniert das dauerhaft und auch rückwirkend für alle Ladungen, ganz ohne Hilfssensor.

```yaml
charger:
  power: sensor.wallbox_leistung
company_car:
  price_ct: 34
  when:
    - sensor.auto_ladeleistung
```

Eine Stunde zählt, wenn der Mittelwert des Sensors in dieser Stunde mindestens 0,05 ist (bei kW also ab etwa 50 W im Mittel). So zählen auch kurze Ladungen von wenigen Minuten ([#249](https://github.com/msucimaker3112/energy-cockpit/issues/249)).

### Ohne Ladeleistung des Autos: Hilfssensor mit Statistik

Lege einen Hilfssensor an, der 1 zeigt, wenn die Bedingung erfüllt ist, und sonst 0. Weil er eine Langzeitstatistik hat, kann die Karte jede Stunde dauerhaft prüfen, auch Monate später. Hat eine Stunde einen Mittelwert von mindestens 0,05, zählt sie. Das heißt: Ist die Bedingung in einer Stunde etwa 3 Minuten erfüllt, zählt die Stunde. Bis beta.22 waren es 30 Minuten, kurze Ladungen fielen dadurch heraus ([#249](https://github.com/msucimaker3112/energy-cockpit/issues/249)). Dasselbe gilt für `cars[].detect`.

So geht es in Home Assistant:

1. **Einstellungen → Geräte & Dienste → Helfer → Helfer erstellen → Template → Template-Sensor.**
2. Name: `Dienstwagen zu Hause`
3. Zustandstemplate:
   ```
   {{ 1 if is_state('device_tracker.auto', 'home') else 0 }}
   ```
   Mehrere Bedingungen lassen sich verbinden, zum Beispiel Auto zu Hause **und** Stecker eingesteckt:
   ```
   {{ 1 if is_state('device_tracker.auto', 'home') and is_state('binary_sensor.auto_stecker', 'on') else 0 }}
   ```
4. **Zustandsklasse: Messung** auswählen. Das ist wichtig, nur dann legt Home Assistant eine Statistik an. Eine Einheit ist nicht nötig.
5. In der Karte unter `company_car.when` den neuen Sensor eintragen (im Editor: „Dienstwagen“ → Bedingungen):
   ```yaml
   company_car:
     price_ct: 34
     when:
       - sensor.dienstwagen_zu_hause
   ```

Trage den Hilfssensor **statt** des Trackers ein, nicht zusätzlich, denn alle Bedingungen müssen erfüllt sein. Der Sensor hat Werte erst ab dem Moment, in dem du ihn anlegst. Damit die Tage davor nicht verloren gehen, gib den Tracker als `fallback` an: Für Stunden ohne Wert des Hilfssensors prüft die Karte dann den Verlauf des Trackers, so weit er noch vorhanden ist.

```yaml
company_car:
  price_ct: 34
  when:
    - entity: sensor.dienstwagen_zu_hause
      fallback: device_tracker.auto
```

Ladungen, für die es weder Statistik noch Verlauf gibt, bleiben „offen“. Sollen sie trotzdem zählen, hilft `unknown: count`.

Alternativ lässt sich der Verlauf in Home Assistant länger aufheben (`recorder:` → `purge_keep_days: 60` in der `configuration.yaml`). Das hilft ebenfalls erst ab jetzt und macht die Datenbank größer.

## E-Auto-Kachel im Energiefluss

<img src="https://raw.githubusercontent.com/msucimaker3112/energy-cockpit/main/docs/img/ev-flow.png" alt="E-Auto-Kachel im Energiefluss" width="560">

Ein Verbraucher der Energiefluss-Karte kann ein E-Auto sein. Seine Kachel zeigt dann einen Akku-Balken mit Ladestand und Ziel, gefärbt nach der Herkunft des Ladestroms. Mit `hide_zero: true` erscheint die Kachel nur beim Laden.

```yaml
consumers:
  - name: EQA 250
    entity: sensor.auto_ladeleistung
    icon: mdi:car-electric
    size: gross
    hide_zero: true
    ev:
      soc: sensor.auto_ladestand
      target: number.auto_ladeziel
      split:
        pv: sensor.ev_ladeleistung_pv
        battery: sensor.ev_ladeleistung_batterie
        grid: sensor.ev_ladeleistung_netz
```

Trägst du beim Auto zusätzlich `plugged`, `status` oder `charging` ein (bzw. bei `ev.cars` je Auto), erscheint die Kachel mit `hide_zero` schon beim Anstecken, mit dem Namen des Autos und inaktiv, solange noch nicht geladen wird.

**E-Auto oben als eigene Kachel:** Mit `top: true` im `ev`-Block steht das E-Auto nicht mehr bei den Verbrauchern, sondern als eigene, hervorgehobene Kachel oben über dem Energiefluss ([#205](https://github.com/msucimaker3112/energy-cockpit/issues/205)). Zusammen mit `hide_zero` und `plugged`/`status` erscheint sie beim Anstecken mit dem Namen des Autos und leuchtet beim Laden.

```yaml
consumers:
  - name: Wallbox
    entity: sensor.wallbox_power
    hide_zero: true
    ev:
      top: true
      cars:
        - name: Smart
          soc: sensor.smart_soc
          status: sensor.smart_ladeanschluss
```

Die Grafik der E-Auto-Karte blendest du dann mit `car_image: false` aus, dort bleibt die Statistik.

Ohne `ev` und `hide_zero` bleibt jede Verbraucher-Kachel wie bisher.

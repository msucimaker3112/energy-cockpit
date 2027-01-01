# EC-HEATING-CONTRACT-001 – Vorabentwurf zu Issue #253

**Status:** isolierter, ausführbarer Designvertrag. Keine neue Energy-Cockpit-Karte, kein produktiver Editor, kein Build, keine HA-Verbindung, keine Live-Entitäten. Die fachliche Umsetzung beginnt erst nach Release 0.53.0 (03.01.2027) und Rückmeldung von Flo.

- [Issue #253](https://github.com/msucimaker3112/energy-cockpit/issues/253), [Roadmap #251](https://github.com/msucimaker3112/energy-cockpit/discussions/251).
- Design-Referenz: upstream main `fcd4c6e5cf5c1420d04308e58b2fa265a2f9900b` (27.12.2026), insbesondere `src/common.js`, `src/editor-kit.js`, `src/wizard.js`.
- Testbasis: fork main `199d726ba574d91e1dcbf81a84630d2b01b862bd`. Dieser vorab isolierte Vertrag importiert keinerlei Produktcode. Ein Abgleich mit der späteren Release-Basis bleibt erforderlich.
- Testworkflow: ausschließlich `ec-heating-contract-001`, fünf Minuten Obergrenze, read-only Token; nur eine Node-Jobmatrix ohne npm-Installation, keine Produkt-/Browser-Builds. Der bestehende Validate-Workflow bleibt unverändert; sein Push-Trigger kann einen zusätzlichen HACS-Lauf auslösen.

## 1. Vorgeschlagenes Datenmodell

Alle Gruppen sind optional. Entity-IDs sind rein lesende Bindungen. Der endgültige Kartentyp und die Namenswahl stehen zur Abstimmung; noch keine öffentlich zugesagte YAML-Schnittstelle. Beispiel mit **synthetischen** IDs:

```yaml
type: custom:energy-cockpit-heating-card
title: Heizung & Warmwasser
theme: dunkel
language: auto
heat_source:
  kind: oil
  generator_temperature: sensor.demo_kessel
  electric_power: sensor.demo_heizung_w
  status: binary_sensor.demo_brenner
tank:
  level: sensor.demo_tank_percent
  content: sensor.demo_tank_l
  free: sensor.demo_tank_frei_l
  capacity: { value: 3000, unit: L } # alternativ Sensor, sonst ableitbar
heating_circuit:
  supply_temperature: sensor.demo_vorlauf
  return_temperature: sensor.demo_ruecklauf
  pump_status: switch.demo_pumpe
  pump_power: sensor.demo_pumpe_w
consumption:
  fuel:
    today: sensor.demo_oel_tag
    week: sensor.demo_oel_woche
    month: sensor.demo_oel_monat
    year: sensor.demo_oel_jahr
    total: sensor.demo_oel_gesamt
  electricity: { total: sensor.demo_heizung_kwh }
  # delivered_heat: { total: sensor.demo_waerme_kwh }
hot_water:
  volume: { value: 500, unit: L }
  temperatures:
    - { name: T1, entity: sensor.demo_t1 }
    - { name: T2, entity: sensor.demo_t2 }
  set_temperature: sensor.demo_ww_soll
  pump_status: switch.demo_ww_pumpe
  pump_power: sensor.demo_ww_pumpe_w
  pump_energy: sensor.demo_ww_pumpe_kwh
heater:
  power: sensor.demo_heizstab_w
  set_power: input_number.demo_heizstab_soll
  status: sensor.demo_heizstab_status
  energy:
    today: sensor.demo_heizstab_tag
    total: sensor.demo_heizstab_gesamt
pv:
  generation: sensor.demo_pv_w
  # surplus: sensor.demo_pv_ueberschuss
  # heater_pv_power: sensor.demo_heizstab_pv_anteil
links:
  fuel: true
  heat: true
  hot_water: true
  immersion: true
  pv: true
```

Dieser technische Ausschnitt ist **kein YAML-Zwang** für den Nutzer. Später legt der Editor diese Konfiguration an.

| Gruppe | Regeln |
|---|---|
| Wärmeerzeuger | Öl, Gas (Netz/Tank), Wärmepumpe bzw. kein Wärmeerzeuger bei reiner Warmwasserkartennutzung; Zustand nur lesend |
| Tank | Öl L/%, Gastank optional mit tatsächlich gemessenen m³, L oder kg; kein Netzzähler als Tank. Füllhöhe separat, keine Geometrie geraten |
| Heizkreis | Vorlauf/Rücklauf getrennt, Sollwert/Leistung nicht aus Temperaturdifferenz schätzen |
| Verbrauch | Öl L, Gas m³ oder vorhandene kWh; Gas mit Tank ggf. L/kg. WP: elektrischer kWh-Zähler getrennt von abgegebener Wärme. Jede Periode eigenständig |
| Warmwasser | Speichervolumen optional, kein Wasserfüllstand. 0–n benannte Fühler; mindestens kein Pflichtfühler. Keine Annahme der Einbauposition |
| Heizstab | Istwert, Sollwert, Status, Verbrauch separat. Sollwert und Schalter reine Anzeige |
| PV | Erzeugung, Überschuss und expliziter Heizstab-PV-Anteil unabhängig. Keine ungemessene Zuordnung von PV, Akku und Netz |
| Leitungen | explizit gewählte schematische Verbindung, nur bei sichtbaren Endpunkten. Keine Animation in diesem Vertrag; spätere Animation nur nach belastbaren Messsignalen |

### Normalisierung und Anzeigen

- Ergebnisstatus `valid`, `unconfigured`, `missing`, `unavailable`, `invalid`. Gültiger Messwert 0 bleibt 0. Ein konfigurierter fehlender Sensor bleibt sichtbar mit neutralem Zustand; unkonfigurierte Gruppen werden nicht erzeugt.
- Einheiten werden an der HA-Entität geprüft; Wh/kWh/MWh und W/kW/MW in ihren tatsächlichen Einheiten, Temperaturen auch °F/K. Nur Schreibvarianten l/L, m3/m³ werden vereinheitlicht. Keine Umrechnung von Brennstoffmasse/Volumen zu Energie, keine automatische L↔m³-Mischung im Vorabmodell.
- Füllstand: Prozentmessung vorrangig; wenn überhaupt kein Prozent-Sensor konfiguriert wurde, aus Tankinhalt/Gesamtkapazität derselben Einheit berechnen. Kapazität optional als Konfigurationswert/Sensor oder aus Inhalt + freier Kapazität derselben Einheit. Unplausible Werte nicht auf 0/100 begrenzen. Vorgeschlagene Diagnose: 2 Prozentpunkte Abweichung bzw. mehr als 2 % Kapazitätsdifferenz; Toleranz mit Flo abstimmen. Vorhandener fehlerhafter Prozent-Sensor wird nicht stumm überschrieben.
- `total` ist ein kumulierter Messwert, nicht automatisch heute/Woche/Monat/Jahr. Expliziter Periodenwert bleibt unverändert; kein Addieren oder Ableiten aus Tankabfall. Berechnung aus HA-Langzeitstatistik inklusive Reset, Nachfüllung, Zeitfenster und TZ ist **bewusst noch nicht implementiert**. In der späteren Produktversion: getrennte Statistikquelle je Messgröße, gültige explizite Sensoren bevorzugen, Statistik-Adapter mit belegtem Zählertyp und Zeitraum, keine Doppelzählung, Statistik nie zur Tankfüllung verwenden.
- Geräte-/Temperatursensorstatus und Werte sind unabhängig. Statusstrings später nur escaped/textContent ausgeben. Keine Dienste, keine Schaltausführung.

## 2. Konfigurationsassistent

Vorgeschlagene Schrittfolge (keine Pflicht-Entität):
1. Allgemeine Einstellungen: Titel, Theme, Sprache.
2. Heizart: Öl/Gas/Wärmepumpe/keine; bei Gas zusätzlich Netz oder Tank.
3. Wärmeerzeuger: Temperatur, elektrische Leistung, Status (nur bei Heizart).
4. Tank: nur Öl oder Gas/Tank.
5. Heizkreis: Vor-/Rücklauf, Pumpenstatus und -leistung.
6. Verbrauch: nur passende Brennstoffentitäten, getrennte elektrische und thermische Energie.
7. Warmwasserspeicher: Volumen (optional Wert + Einheit oder passende Entität); beliebige Zahl benannter Fühler, Sollwert, Pumpe.
8. Heizstab: tatsächliche Leistung, Sollwert, Status, getrennte Zähler.
9. PV: getrennte Auswahl Erzeugung, verfügbarer Überschuss, gemessener PV-Anteil des Heizstabs.
10. Vorschau und Fertig: optionale Leitungen, sichtbare Gruppen; Nutzereingaben und Entitäten bleiben unverändert.

`wizardPlan` definiert die sichtbaren Schritte/Feldrollen; `wizardCandidates` filtert ausschließlich anhand unterstützter Domains und Einheiten. Keine automatische Entitätszuordnung. Fehlende Sensorzustände dürfen nicht zu automatischem Löschen führen; bei vorhandenen passenden Metadaten bleibt eine vorübergehend nicht erreichbare Entität auswählbar. Manuell gespeicherte nicht mehr passende Entitäten als solche anzeigen, nicht still löschen. Wechsel der Heizart bewahrt inaktive Gruppen, zeigt sie aber nicht an; `changeSource` liefert eine neue Konfiguration und erhält unbekannte Schlüssel. Vorschau ohne Live-Befehle.

### Anschluss an bestehenden Energy-Cockpit-Code (nach Release)

- Neue eigenständige Dateien für Heizungsmodell, Karte und Editor (+ optionale 3D-Symbol-Module/Übersetzungen), vorläufige Bezeichnungen erst an der Release-Basis abstimmen.
- Bestehende `WD.defineEditor` / `WD.createWizard` und `WD.ensureForm` aus `editor-kit.js`/ `wizard.js` wiederverwenden. Vorab gelesen: `WD.createWizard` nimmt `opts.steps` beim Anlegen auf; dynamische Heizartschritte brauchen einen kleinen Adapter mit sauberem Re-Render, Erhalt von Konfiguration und aktueller Navigation. Keine Behauptung, dass dieser Adapter bereits gebaut ist.
- Bestehende Wizard-Selektoren `WD.wizardList` und `WD.wizardFits` um eindeutig einheitengeprüfte Rollen ergänzen oder separat adapterisieren. Nicht still von device_class auf Einheiten schließen. Kein Heizungs-Sonderfall in alten Karten.
- `WD.THEMES`, `WD.themeCss`, `WD.PAL`, `WD.nf`, `WD.setLocale` als Stil-/Lokalisierungsbasis. Keine Kopie einer anderen Kartenoberfläche; Original-Designbausteine und Symbole nutzen. Gemeinsamen Statistik-Adapter `WD.statCall`/ `WD.statUnits` erst auf tatsächliche Volumen-/Energieeinheiten und HA API prüfen.
- Native HA-Form ("Alle Felder") mit bedarfsgerechtem Aufbau wie im Editor-Projekt #240; wiederholbare Fühler mit Liste oder numerischem HA-Formularobjekt. `config-changed` nur bei echter Änderung; nie beim reinen Zustandsupdate. Re-Render nur für relevante Entitäten, keine Service-Calls. Deutsch/Englisch plus vorhandene Sprachstrategie des Projekts.
- 3D/2D und responsive Darstellung erst in der Produktimplementierung abnehmen; visuelle Referenz ist die detaillierte Skizze aus #253. Keine Änderungen an Energiefluss-/Statistik-/Geräte-/Raum-/E-Auto-Karten.

## 3. Testfälle und Umfang

Der Node-Vertrag testet 56 einzeln benannte Fälle:
- Datenstatus/Einheiten, erlaubte Negativtemperaturen und Nullwerte, fehlerhafte Domain/Einheiten, nichtnumerische oder unendliche Werte.
- Öl-/Gas-/Wärmepumpen-Varianten und optionaler Tank, gemessen/vorhandene Kapazität/abgeleitete Prozente, inkonsistente Mengen und Messwerte, inkompatible Einheiten.
- Unabhängige Perioden, kumulierter Zähler ohne erfundene Perioden.
- 0/1/2 Warmwasserfühler, Reihenfolge und leere Zeilen, Soll/Ist, optionaler Pumpenstatus, Heizstab, PV ohne erfundenen Überschuss, statische Leitungen (keine verwaisten Kanten).
- Assistent: optionale Felder, Auswahl je Heizart, einheitengeprüfte Vorschläge, Wechsel der Heizart und Erhalt ungenutzter/erweiterter Daten, keine Eingabemutation.

**Spätere Regression und Browser-Abnahme (nicht in diesem Vorabtest):**
- HA-Langzeitstatistik: Zeitzonen/Tag-Woche-Monat-Jahr, Zählerreset, Tank-Nachfüllung, L/m³/Wh/kWh, valide/gültige fehlende Historie, keine doppelte Aggregation.
- Native Konfiguration: Wizard/Alle Felder, vollständiges Roundtrip, dynamische Schritte, Abbruch, Datenparität, relevante Zustandsupdates, Performance großer HA-Entitätslisten. Keine unnötigen Reader/Selektoren für geschlossene Abschnitte.
- Browser: Chromium und WebKit, klein/mittel/groß, Desktop/Mobil und Hell/Dunkel/HA-Theme; 3D-Symbole, Leitungsverlauf, ungültige Werte, keine Überdeckung. Alle bestehenden Tests/Builds auf exakter neuer Quellbasis; gezielte Laufwiederholung nur betroffener Jobs.
- Keine Steuerung von Heizung, Warmwasser, Heizstab oder Klima. Keine Live-IDs, Produktdaten oder reale Regelparameter in Testfixtures.

Der Ergebnis-Pass belegt ausschließlich den Entwurfsvertrag, weder die reale Home-Assistant-Kompatibilität noch die spätere Produktfunktion.

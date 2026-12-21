# AC/DC-Leistungsmodell (#145) – interner Vertrag für die erste Beta

Der erste Entwicklungsschritt lieferte Konfigurationsnormalisierung und Rechenlogik. Der zweite bindet das Modell in die normale Live-Ansicht ein, der dritte ergänzt die ursprüngliche 3D-Darstellung. Die Anwenderkonfiguration steht in [KONFIGURATION.md](KONFIGURATION.md#acdc-hybrid-erste-beta-normale-und-3d-ansicht). Ohne Opt-in bleibt der bisherige Pfad unverändert; Trend, Tagesbilanz, Herkunftsprozente und weitere Ansichten sind nicht Teil der ersten Hybrid-Beta.

## Konfiguration

```yaml
pv:
  entity: sensor.ac_pv_power
  coupling: ac
pv2:
  entity: sensor.dc_pv_input_power
  coupling: dc
grid:
  entity: sensor.grid_power
battery:
  power: sensor.battery_dc_power
  soc: sensor.battery_soc
inverter:
  entity: sensor.inverter_ac_power
  grid: home
  dc_entity: sensor.inverter_dc_power
  mppt_entity: sensor.mppt_output_power
  calculated: [dc]
```

- Ohne `inverter:` unveränderter Standardmodus. Nur `inverter.entity` ist im neuen Block Pflicht. `grid` ist optional (Standard `home`); `inverter` ist reserviert, noch nicht unterstützt.
- `pv.coupling` / `pv2.coupling`: Standard `ac`. Für `dc` gilt `entity` eindeutig als Module-/MPPT-Eingangsleistung. Genau eine DC-PV-Rolle wird in Beta 1 abgebildet. Der optionale gemeinsame `inverter.mppt_entity` ist der MPPT-Ausgang zur DC-Schiene. Er ist kein zweiter Erzeuger.
- Nur PV-Eingang: `mppt_entity` weglassen. Nur MPPT-Ausgang: `pv2: { coupling: dc }` (oder `pv` bei reiner DC-PV) ohne `entity` und `inverter.mppt_entity` setzen. Der Ausgabe-Messpunkt wird eindeutig als MPPT-Ausgang zurückgegeben; der PV-Eingang bleibt nicht verfügbar. Kein Pflichtfeld `measurement`.
- Beide Messpunkte bleiben separat erhalten. Für die Erzeugungsanzeige wird der gültige gemessene Eingang bevorzugt, bei fehlendem oder nur berechnetem Eingang ein gültiger gemessener MPPT-Ausgang. Falls beide berechnet sind, hat der gültige Eingang Vorrang. Ein gültiger gemessener Nullwert ist kein Ausfall. Die Summe verwendet genau einen DC-Messpunkt, markiert dessen Grenze und wird nicht als vollständig ausgegeben, wenn eine konfigurierte PV-Anlage keinen Wert liefert. Die Summe bildet nur eine Live-Leistungsreferenz an benannten Messgrenzen, keinen historischen Energieertrag.
- `show_ac_value: false` in `inverter` betrifft ausschließlich die Beschriftung der AC-Wechselrichterlinie. Die Messrollen, Detailwerte, Richtungen, Animation und Bilanz bleiben unverändert; ohne Option wird die Leistung wie bisher angezeigt.
- `calculated` in `inverter`: optionale Liste der Rollen `ac`, `dc`, `mppt`, `pv`, `pv2`, `grid`, `battery`, `home`. Nicht aufgeführte gültige Einzel-Sensorwerte gelten nach Flos Vorschlag als gemessen (keine Garantie physischer Unabhängigkeit oder Kalibrierung). Summen, Differenzen und daraus errechnete Werte werden als berechnet zurückgegeben. In der Anzeige mit ≈ markieren.
- Einheit W, kW oder MW (ohne Einheit W gemäß bestehender Dokumentation). Ungültige, nichtendliche, nicht konfigurierte oder nicht verfügbare Werte sind `null`, kein künstliches 0 W. Solar und Hausleistung müssen nichtnegativ sein. Vorhandene `invert`-Optionen für PV, Batterie und Netz; für WR abweichende Vorzeichen optional `inverter.invert`, `inverter.dc_invert` und `inverter.mppt_invert`. Für gesplittete Richtungswerte beiderseits gültige nichtnegative Eingaben verwenden, Netto-Sensor hat Vorrang. Fehlende Richtung nicht als Null annehmen. Doppelte Entitäten in mehreren Rollen sind ungültig.
- Für Beta 1 begrenzte Topologie: gemeinsame DC-Schiene und ein saldierter Batteriesensor bzw. zwei Richtungssensoren. Mehrere unabhängige Batterien/mehrere DC-PV-Anlagen, zusätzliche Netzanschlüsse oder die alten Schaltungshilfen `pv_to_battery: direkt`, `pv2.to_battery`, `pv2.add_to_home`, `behind_meter` werden nicht mit diesem Modell vermischt. Eine bereits aggregierte System-Batterieleistung reicht. Ein nicht unterstützter Hybridmodus zeigt einen Hinweis und läuft nicht über den AC-Altpfad.
- Nicht konfigurierte AC-PV-Rollen bedeuten für den Bilanzvertrag keine eingetragene AC-Erzeugungsquelle (0 nur als interner leerer Summand, Status `absent`). Konfigurierte, aber ausgefallene AC-Werte bleiben unbekannt. Fehlende Netz-, Akku- und WR-Messwerte werden nicht auf Null gesetzt.

## Vorzeichen und Berechnung

Alle Größen in W, nach optionaler Invertierung:

| Größe | Messgrenze | Positiv | Negativ |
|---|---|---|---|
| S | AC-PV-Ausgang | Erzeugung | ungültig |
| Q | DC-PV-Eingang | Erzeugung | ungültig |
| M | MPPT-Ausgang zur DC-Schiene | Leistung zur Schiene | ungültig |
| A | WR an AC-Hausverteilung | Abgabe an AC-Verteilung | AC-Aufnahme |
| D | WR an DC-Schiene | Aufnahme aus DC-Schiene | Abgabe in DC-Schiene |
| B | Netto-Akkuanschluss | Laden | Entladen |
| G | AC-Netzanschluss | Bezug | Einspeisung |

- `H = S + G + A` für `grid: home`. Weder Q noch M noch B direkt addieren: Sie liegen außerhalb der AC-Bilanzgrenze. Ein gültiger, als gemessen konfigurierter Haus-Sensor hat Vorrang, auch bei 0. Ein als berechnet markierter HA-Helfer ist nachrangig zur vollständigen AC-Bilanz, aber als berechneter Wert nutzbar wenn diese fehlt. Negative Hausbilanz ist unplausibel, nicht gemessene 0.
- Diagnosen: `Q − M`, `D − A`, `M − D − B`. Nicht automatisch Verluste, keine PV-Quellanteile. Nettoanschlüsse für MPPT, Akku, WR-DC, WR-AC und Netz liefern einzeln Betrag/Richtung/Qualität; WR-Abgabe an die AC-Verteilung ist nicht automatisch Hausverbrauch.
- Keine PV-exklusive Aufteilung aus lediglich Q und M oder saldierten Anschlusswerten. `sourceAttribution` und `verifiedInverterLoss` bleiben unbekannt. Linien aus einem einzelnen Messpunkt sind Anschlusswerte, keine Herkunftsaussagen.
- Interne Zeitpolicy kann vom Aufrufer ausdrücklich vertrauenswürdige Messzeiten, aktuelle Zeit und Grenzen erhalten. Ohne verifizierte Zeitquelle bleiben Berechnungen zeitlich ungeprüft (`unverified`); HA-Zeitstempel werden nicht automatisch als Hardware-Messzeiten interpretiert. Explizit veraltete, zukünftige oder zu weit auseinanderliegende Messungen werden nicht bilanziert. Keine allgemeingültige Zeitgrenze oder neue Nutzer-Pflichtoption in Beta 1. Die Darstellung kennzeichnet berechnete Werte mit ≈. Gültige Anschlussleistungen ungleich 0 W werden auch bei ungeprüfter Zeitbasis mit ihrer angegebenen Richtung animiert; das ist keine Bestätigung synchroner Messungen oder von PV-Herkunftsanteilen. Ungültige, fehlende und Nullwerte bleiben ohne Flussanimation. Eine neutral gestrichelte DC-Schiene beschreibt nur die Topologie. Die Einstellung animations und die Gerätepräferenz für reduzierte Bewegung gelten weiterhin.

## Abgrenzung

PR 1: reine neue Quelllogik, Normalisierung und Tests; keine aktive YAML-/Editor-Option. PR 2: Einbindung in gewöhnliche Live-Ansicht, Konfigurations-UI unter Alle Felder, Hinweis bei nicht unterstützter Ansicht (effektive Kurzansicht), Linien, Kennzeichnung und Übersetzungen, Bundle sowie Anwenderdokumentation/Changelog. PR 3: 3D mit denselben Messpunkten, ursprünglichen SVG-Grafiken und neutralem Herkunftsring. Kurzansicht, `grid: inverter`, kWh/Statistik #144 bleiben getrennt. Keine Änderungen an EMS oder Home Assistant.

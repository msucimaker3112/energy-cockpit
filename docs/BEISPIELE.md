# Beispiel-Vorlagen

Fertige Konfigurationen für verbreitete Anlagen. Kopieren, in Home Assistant als Karte im YAML-Modus einfügen und die Entitäten prüfen.

**Wichtig:** Wie deine Entitäten heißen, hängt von der Integration, ihrer Version und der Sprache bei der Einrichtung ab. Bei deutscher Einrichtung tragen sie oft deutsche Namen (zum Beispiel `sensor.inverter_eingangsleistung` statt `sensor.inverter_input_power`). Am einfachsten öffnest du danach den Editor der Karte und wählst dort die passenden Entitäten aus. Der Einrichtungsassistent führt dich ohne YAML durch alle Felder.

Weitere Vorlagen (Fronius, SMA, Victron, EVCC, Tibber) folgen. Hast du eine funktionierende Konfiguration für deine Anlage? Gern als Vorschlag in einem [Issue](https://github.com/msucimaker3112/energy-cockpit/issues/new/choose).

## Huawei SUN2000 mit LUNA2000 (Integration „Huawei Solar“)

Für die Integration [Huawei Solar](https://github.com/wlcrs/huawei_solar) (Modbus, über HACS) mit Leistungsmesser (DTSU666-H oder DDSU666-H) und LUNA2000-Akku.

Zwei Besonderheiten:

- Der Leistungsmesser meldet **Einspeisung positiv** und Bezug negativ. Die Karte erwartet es umgekehrt, darum steht beim Netz `invert: true`.
- Die Batterie meldet **Laden positiv** und Entladen negativ. Das passt schon, `invert` ist dort nicht nötig.

### Energiefluss

```yaml
type: custom:energy-cockpit-flow-card
title: Energiefluss
pv:
  entity: sensor.inverter_input_power        # Leistung der Module (DC-Eingang)
  daily: sensor.inverter_daily_yield         # Ertrag heute
grid:
  entity: sensor.power_meter_active_power    # Einspeisung positiv, Bezug negativ ...
  invert: true                               # ... darum umkehren
battery:
  power: sensor.battery_charge_discharge_power
  soc: sensor.battery_state_of_capacity
  capacity_kwh: 10                           # Größe deines Akkus
  daily_charge: sensor.battery_day_charge
  daily_discharge: sensor.battery_day_discharge
```

Den Hausverbrauch rechnet die Karte selbst aus Solar, Netz und Batterie. Einen eigenen Sensor brauchst du dafür nicht.

### Statistik

```yaml
type: custom:energy-cockpit-stats-card
title: Statistik
pv_total: sensor.inverter_total_yield
grid_import_total: sensor.power_meter_consumption
grid_export_total: sensor.power_meter_exported
grid_price_ct: 30                            # dein Strompreis in ct/kWh
feed_in_ct: 7.9                              # deine Einspeisevergütung in ct/kWh
```

Die Batteriezähler (geladen und entladen gesamt) heißen je nach Version unterschiedlich. Trag sie im Editor unter „Batterie geladen gesamt“ und „Batterie entladen gesamt“ ein, dann rechnet die Statistik auch Batterieanteil und Wirkungsgrad.

---

# Example templates (English)

Ready-made configurations for common systems. Entity names depend on the integration, its version and the language used during setup, so check them in the card editor afterwards. More templates (Fronius, SMA, Victron, EVCC, Tibber) will follow; suggestions are welcome as an [issue](https://github.com/msucimaker3112/energy-cockpit/issues/new/choose).

## Huawei SUN2000 with LUNA2000 ("Huawei Solar" integration)

The power meter reports **export as positive**, so the grid needs `invert: true`. The battery reports charging as positive, which already matches the card.

```yaml
type: custom:energy-cockpit-flow-card
pv:
  entity: sensor.inverter_input_power
  daily: sensor.inverter_daily_yield
grid:
  entity: sensor.power_meter_active_power
  invert: true
battery:
  power: sensor.battery_charge_discharge_power
  soc: sensor.battery_state_of_capacity
  capacity_kwh: 10
  daily_charge: sensor.battery_day_charge
  daily_discharge: sensor.battery_day_discharge
```

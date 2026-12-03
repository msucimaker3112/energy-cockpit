const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

// Vorschlaege des Assistenten: Offensichtlich Falsches darf nie vorgeschlagen werden, das Richtige muss durchkommen
const root = path.resolve(__dirname, '..');
const context = vm.createContext({ window: { addEventListener() {} }, document: { addEventListener() {} }, navigator: { userAgent: '' }, HTMLElement: class {}, customElements: { get() {}, define() {} }, setTimeout() {}, clearTimeout() {} });
const load = (f) => vm.runInContext(readFileSync(path.join(root, f), 'utf8'), context, { filename: f });
load('src/common.js');
vm.runInContext('globalThis.WD = WD', context);
load('src/i18n.js');
load('src/wizard.js');
const fits = (field, name) => context.WD.wizardFits({ id: 'sensor.' + name.toLowerCase().replace(/[^a-z0-9]+/g, '_'), name }, field.trim());

const CASES = {
  'pv.entity': { yes: ['Inverter Eingangsleistung', 'SolarNet PV Power', 'Balkonkraftwerk Power', 'SolarEdge Current Power', 'PV Leistung', 'Wechselrichter Leistung'],
    no: ['SolarNet Battery Power', 'SolarNet Grid Power', 'SolarNet Load Power', 'PV Prognose Leistung', 'Kühlschrank Power'] },
  'grid.entity': { yes: ['Power Meter Wirkleistung', 'SolarNet Grid Power', 'Stromzähler Netz Power', 'Netz Leistung', 'Shelly EM Power', 'Smart Meter Power'],
    no: ['Inverter Wirkleistung', 'SolarNet PV Power', 'Batterie Netzladung', 'Waschmaschine Power', 'SolarNet Load Power'] },
  'battery.power': { yes: ['Batteries Lade-/Entladeleistung', 'SolarNet Battery Power', 'Speicher Leistung'], no: ['Kühlschrank Power', 'Inverter Eingangsleistung'] },
  'battery.soc': { yes: ['Batteries Batterieladung', 'BYD State of charge', 'Battery SOC', 'Speicher Ladestand'], no: ['iPhone Batterie', 'iPhone Battery Level', 'Türsensor Batterie', 'Thermostat Akku'] },
  'batteries.0.soc': { yes: ['Batterie 2 SOC'], no: ['iPad Akku'] },
  'pv_total': { yes: ['Inverter Gesamtenergieertrag', 'SolarNet Energy total', 'Balkonkraftwerk Energy', 'PV Gesamtertrag'], no: ['Inverter Tagesertrag', 'SolarNet Energy day', 'Kühlschrank Energy'] },
  'grid_import_total': { yes: ['Power Meter Verbrauch', 'Smart Meter Energy real consumed', 'Stromzähler Netz Energy', 'Netzbezug gesamt'],
    no: ['Kühlschrank Energy', 'Balkonkraftwerk Energy', 'Netzbezug heute', 'Stromzähler Netz Energy returned', 'Hausverbrauch gesamt'] },
  'grid_export_total': { yes: ['Power Meter Exportierte Energie', 'Smart Meter Energy real produced', 'Stromzähler Netz Energy returned', 'Einspeisung gesamt'], no: ['Kühlschrank Energy', 'Balkonkraftwerk Energy'] },
  'pv.daily': { yes: ['Inverter Tagesertrag', 'SolarNet Energy day', 'PV Energie heute'], no: ['Inverter Gesamtenergieertrag', 'SolarNet Energy total', 'Kühlschrank Energy today'] },
  'grid.daily_import': { yes: ['Netzbezug täglich', 'Grid import today'], no: ['Power Meter Verbrauch', 'Inverter Tagesertrag'] },
  'battery.daily_charge': { yes: ['Batteries Tagesladung', 'Battery charge today'], no: ['Batteries Gesamtladung', 'Batteries Tagesentladung'] },
  'battery_discharge_total': { yes: ['Batteries Gesamtentladung'], no: ['Batteries Gesamtladung', 'Batteries Tagesentladung'] },
  'gas.heating': { yes: ['Gas Heizung heute'], no: ['Inverter Tagesertrag'] },
  'pv.forecast_tomorrow': { yes: ['Solcast PV Forecast Tomorrow', 'Prognose morgen'], no: ['Inverter Gesamtenergieertrag', 'Inverter Tagesertrag'] },
  'grid2_total': { yes: ['Wärmepumpe Zähler Energie'], no: ['Inverter Gesamtenergieertrag', 'Kühlschrank Energy'] },
  'grid.power_import': { yes: ['Netzbezug Leistung', 'Grid import power'], no: ['Power Meter Wirkleistung', 'SolarNet Grid Power'] },
  'battery.power_charge': { yes: ['Batterie Ladeleistung'], no: ['Batteries Lade-/Entladeleistung', 'Batterie Entladeleistung'] },
  'battery.power_discharge': { yes: ['Batterie Entladeleistung'], no: ['Batteries Lade-/Entladeleistung', 'Batterie Ladeleistung'] },
  'pv.entity ': { yes: ['Wechselrichter Eingangsleistung'], no: ['EV Ladeleistung PV korrigiert', 'PV_Strang_vorne', 'PV-Überschuss (korrekt)', 'Wechselrichter Tages-Wirkleistungsspitze', 'monatlich_Solarerzeugung'] },
  'pv_total ': { yes: ['Wechselrichter Gesamtenergieertrag'], no: ['EV Energie aus PV', 'Wechselrichter Gesamte DC Eingangsenergie', 'Wechselrichter Monatlicher Ertrag', 'Wechselrichter Stündlicher Ertrag', 'PV Eigenverbrauch Monat'] },
  'grid_import_total ': { yes: ['Stromzähler Verbrauch', 'bitShake SmartMeterReader SML Total_in'], no: ['Netzbezug monatlich', 'EV Energie aus Netz'] },
  'battery.soc ': { yes: ['Batterien Batterieladung'], no: ['NoteTab_Pro Battery level', 'EQA 250 State of Charge'] },
  'home.entity': { yes: ['SolarNet Load Power', 'Hausverbrauch'], no: ['Power Meter Verbrauch', 'Kühlschrank Verbrauch'] },
  'ev.entity': { yes: ['Wallbox Ladeleistung', 'EV Charge Power', 'Ladepunkt Power'], no: ['SolarNet PV Power', 'Kühlschrank Power'] },
  'ev.daily': { yes: ['Wallbox Energie heute', 'EV Energy today'], no: ['Wallbox Energie gesamt', 'PV Energie heute'] },
  'ev.state': { yes: ['Wallbox Status', 'EV State'], no: ['SolarNet PV Power'] },
};
for (const [field, c] of Object.entries(CASES)) {
  test('Vorschlag ' + field, () => {
    c.yes.forEach((n) => assert.equal(fits(field, n), true, n + ' sollte vorgeschlagen werden duerfen'));
    c.no.forEach((n) => assert.equal(fits(field, n), false, n + ' darf nicht vorgeschlagen werden'));
  });
}

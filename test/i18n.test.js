const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const elements = new Map();
class HTMLElement {
  constructor() {
    this.style = { setProperty() {}, removeProperty() {} };
  }
  attachShadow() {
    this.shadowRoot = { innerHTML: '', querySelector() { return null; }, querySelectorAll() { return []; }, addEventListener() {} };
  }
  getAttribute() { return null; }
  setAttribute() {}
}
const context = vm.createContext({
  window: { addEventListener() {} },
  document: { addEventListener() {} },
  navigator: { userAgent: '' },
  HTMLElement,
  customElements: { get: (name) => elements.get(name), define: (name, value) => elements.set(name, value) },
  setTimeout() {},
  clearTimeout() {},
});

const load = (file) => vm.runInContext(readFileSync(path.join(root, file), 'utf8'), context, { filename: file });
load('src/common.js');
vm.runInContext('globalThis.WD = WD', context);
load('src/i18n.js');
// Alle Übersetzungen mitschneiden, um Platzhalter und Tags gegen die deutschen Texte zu prüfen
const captured = { de: new Set(), tr: {} };
{
  const addStrings = context.WD.addStrings, addTranslations = context.WD.addTranslations;
  context.WD.addStrings = (o) => { Object.keys(o).forEach((k) => captured.de.add(k)); addStrings(o); };
  context.WD.addTranslations = (l, o) => { captured.tr[l] = Object.assign(captured.tr[l] || {}, o); addTranslations(l, o); };
}
load('src/devices-i18n.js');
load('src/stats-i18n.js');
load('src/ev-i18n.js');
load('src/i18n-en.js');
load('src/i18n-nl.js');
load('src/i18n-fr.js');
load('src/i18n-fi.js');
load('src/i18n-es.js');
load('src/i18n-uk.js');
load('src/i18n-da.js');
load('src/editor-i18n.js');
load('src/editor-i18n-forms.js');
load('src/editor-i18n-forms-uk.js');
context.WD.D3 = { css: '' };
load('src/flow-card.js');
load('src/room-card.js');
load('src/stats-card.js');
const { WD } = context;

test('selects Dutch from a regional Home Assistant language and formats numbers accordingly', () => {
  WD.setLocale({ language: 'nl-NL', config: { currency: 'EUR' } });

  assert.equal(WD.state.lang, 'nl');
  assert.equal(WD.state.loc, 'nl-NL');
  assert.equal(WD.T('flow.home'), 'Verbruik');
  assert.equal(WD.T('stat.imp'), 'Netafname vandaag');
  assert.equal(WD.T('dev.title'), 'Apparaten en verbruik');
  assert.equal(WD.T('st.n.imp'), 'Netafname vandaag');
  assert.equal(WD.T('why.q.bal'), 'Waarom is er geen netafname?');
  assert.equal(WD.T('room.month_label'), 'Maand');
  assert.equal(WD.nf(1234.5, 1), '1.234,5');
});

test('selects English from a regional language tag and preserves placeholders', () => {
  WD.setLocale({ language: 'en-GB' });

  assert.equal(WD.state.lang, 'en');
  assert.equal(WD.T('flow.home'), 'Consumption');
  assert.equal(WD.T('st.n.imp'), 'Grid import today');
  assert.equal(WD.T('room.month_label'), 'Month');
  assert.equal(WD.T('bat.io', { in: '1 kW', out: '2 kW' }), 'Input <b>1 kW</b> · output <b>2 kW</b>');
  assert.equal(WD.nf(1234.5, 1), '1,234.5');
});

test('uses German translations for unsupported languages while formatting with the HA locale', () => {
  WD.addStrings({ 'test.german-only': 'Nur auf Deutsch' });
  WD.setLocale({ language: 'it-IT' });

  assert.equal(WD.state.lang, 'de');
  assert.equal(WD.state.loc, 'it-IT');
  assert.equal(WD.T('flow.home'), 'Verbrauch');
  assert.equal(WD.T('test.german-only'), 'Nur auf Deutsch');
  assert.equal(WD.nf(1234.5, 1), new Intl.NumberFormat('it-IT', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(1234.5));
});

test('falls back to German locale for an invalid Home Assistant language tag', () => {
  WD.setLocale({ language: 'not_a_locale' });

  assert.equal(WD.state.lang, 'de');
  assert.equal(WD.state.loc, 'de-DE');
});

test('flow second-meter default follows language changes and preserves a configured name', () => {
  const Flow = elements.get('energy-cockpit-flow-card');
  for (const name of ['', 'Heat pump']) {
    WD.setLocale({ language: 'de-DE' });
    const card = new Flow();
    card._observe = card._clock = card._kaRender = card._schedLayout = () => {};
    card._update = card._loadDaily = () => {};
    card.setConfig({ grid: { entity: 'sensor.grid' }, grid2: { entity: 'sensor.meter', name } });
    assert.match(card.shadowRoot.innerHTML, new RegExp(name || 'Zweiter Zähler'));
    card._applyHass({ language: 'en-GB', config: { currency: 'EUR' }, states: {} });
    assert.match(card.shadowRoot.innerHTML, new RegExp(name || 'Second meter'));
    card._applyHass({ language: 'nl-NL', config: { currency: 'EUR' }, states: {} });
    assert.match(card.shadowRoot.innerHTML, new RegExp(name || 'Tweede meter'));
  }
});

test('stats second-meter default follows the rendered language and preserves a configured name', () => {
  const Stats = elements.get('energy-cockpit-stats-card');
  const stop = {};
  for (const name of ['', 'Heat pump']) {
    WD.setLocale({ language: 'de-DE' });
    const card = new Stats();
    card._build = () => {};
    card.setConfig({ pv_total: 'sensor.pv', grid_import_total: 'sensor.import', grid_export_total: 'sensor.export', grid2_total: 'sensor.meter', grid2_name: name, grid_price_ct: 30 });
    card._hass = { states: {} };
    card._renderCC = card._renderBud = card._count = () => {};
    card._periodVals = () => ({ pv: 0, imp: 1, exp: 0, chg: 0, dis: 0, g2: 1 });
    card._baseFee = () => 0;
    card._fk = (v) => String(v);
    card._f = (key, value) => { if (key === 'costSub') { card.costSub = value; throw stop; } };
    for (const [language, expected] of [['en-GB', 'Second meter'], ['nl-NL', 'Tweede meter']]) {
      WD.setLocale({ language });
      assert.throws(() => card._render(), (error) => error === stop);
      assert.match(card.costSub, new RegExp(name || expected));
    }
  }
});

test('stats renders immediately after a language rebuild even within the update throttle', () => {
  const Stats = elements.get('energy-cockpit-stats-card');
  WD.setLocale({ language: 'de-DE' });
  const card = new Stats();
  card._c = {};
  card._bl = 'de';
  card._hass = { language: 'de-DE' };
  card._lastR = Date.now();
  card._loading = true;
  let builds = 0, renders = 0;
  card._build = () => { builds++; };
  card._render = () => { renders++; };
  card.hass = { language: 'en-GB', config: { currency: 'EUR' }, states: {} };
  assert.equal(builds, 1);
  assert.equal(renders, 1);
});

test('room cards independently refresh on language, region and currency changes', () => {
  const Room = elements.get('energy-cockpit-room-card');
  WD.setLocale({ language: 'de-DE', config: { currency: 'EUR' } });
  const card = new Room();
  card._c = {};
  card._loading = true;
  card._liveUpd = () => {};
  let renders = 0;
  card._render = () => { renders++; };
  const hass = (language, currency) => ({ language, config: { currency }, states: {} });
  card.hass = hass('de-DE', 'EUR');
  WD.setLocale(hass('en-GB', 'EUR'));
  card.hass = hass('en-GB', 'EUR');
  card.hass = hass('en-GB', 'EUR');
  assert.equal(renders, 2);
  card.hass = hass('en-US', 'EUR');
  card.hass = hass('en-US', 'USD');
  assert.equal(renders, 4);
});

test('room CSV uses consistent locale-specific decimals without grouping', () => {
  const Room = elements.get('energy-cockpit-room-card');
  const card = new Room();
  card._c = { devices: [{ energy: 'sensor.energy' }], items: [] };
  card._buckets = () => [{ label: 'period' }];
  card._calc = () => ({ kwh: 1250, src: [1000, 200, 50], cost: 1234.38, costFull: 0.38, dev: [[1000, 200, 50]], items: [] });
  for (const [language, row] of [
    ['en-GB', 'period;1250.000;1000.000;200.000;50.000;1234.38;0.38;1250.000'],
    ['nl-NL', 'period;1250,000;1000,000;200,000;50,000;1234,38;0,38;1250,000'],
  ]) {
    WD.setLocale({ language, config: { currency: 'EUR' } });
    assert.equal(card._csv().split('\n')[1], row);
  }
});

test('card option language overrides the Home Assistant language, auto follows it', () => {
  WD.setLocale({ language: 'en-GB' }, { language: 'de' });
  assert.equal(WD.state.lang, 'de');
  assert.equal(WD.state.loc, 'de');
  assert.equal(WD.T('flow.home'), 'Verbrauch');
  assert.equal(WD.nf(1234.5, 1), '1.234,5');

  WD.setLocale({ language: 'de-DE' }, { language: 'nl' });
  assert.equal(WD.state.lang, 'nl');
  assert.equal(WD.T('flow.home'), 'Verbruik');

  WD.setLocale({ language: 'nl-NL' }, { language: 'auto' });
  assert.equal(WD.state.lang, 'nl');
  WD.setLocale({ language: 'en-GB' }, { language: ' AUTO ' });
  assert.equal(WD.state.lang, 'en');
  WD.setLocale({ language: 'en-GB' }, { language: 'it' });
  assert.equal(WD.state.lang, 'de');
  WD.setLocale({ language: 'en-GB' }, {});
  assert.equal(WD.state.lang, 'en');
  WD.setLocale({ language: 'en-GB' }, null);
  assert.equal(WD.state.lang, 'en');
});

test('number format of the Home Assistant profile is respected, independent of the language', () => {
  WD.setLocale({ language: 'en-GB', locale: { language: 'en-GB', number_format: 'decimal_comma' } });
  assert.equal(WD.state.lang, 'en');
  assert.equal(WD.nf(1234.5, 1), '1.234,5');

  WD.setLocale({ language: 'de-DE', locale: { language: 'de-DE', number_format: 'comma_decimal' } });
  assert.equal(WD.state.lang, 'de');
  assert.equal(WD.nf(1234.5, 1), '1,234.5');

  WD.setLocale({ language: 'en-GB', locale: { language: 'en-GB', number_format: 'none' } });
  assert.equal(WD.nf(1234567.5, 1), '1234567.5');

  WD.setLocale({ language: 'nl-NL', locale: { language: 'nl-NL', number_format: 'language' } });
  assert.equal(WD.nf(1234.5, 1), '1.234,5');

  // ohne Einstellung: wie bisher nach der Sprache; mit festgelegter Kartensprache nach dieser Sprache
  WD.setLocale({ language: 'en-GB' });
  assert.equal(WD.nf(1234.5, 1), '1,234.5');
  WD.setLocale({ language: 'en-GB', locale: { language: 'en-GB', number_format: 'language' } }, { language: 'de' });
  assert.equal(WD.nf(1234.5, 1), '1.234,5');
});

test('time format of the Home Assistant profile is respected', () => {
  const t = new Date(2026, 10, 19, 16, 49).getTime();
  WD.setLocale({ language: 'en-GB', locale: { language: 'en-GB', time_format: 'am_pm' } });
  assert.match(WD.hhmm(t), /4:49\s?pm/i);
  WD.setLocale({ language: 'en-US', locale: { language: 'en-US', time_format: 'twenty_four' } });
  assert.match(WD.hhmm(t), /^16:49$/);
  WD.setLocale({ language: 'de-DE', locale: { language: 'de-DE', time_format: 'language' } });
  assert.match(WD.hhmm(t), /^16:49$/);
  WD.setLocale({ language: 'en-US' });
  assert.match(WD.hhmm(t), /4:49\s?pm/i);
});

test('selects Ukrainian from the Home Assistant language and from the card option', () => {
  WD.setLocale({ language: 'uk' });
  assert.equal(WD.state.lang, 'uk');
  assert.equal(WD.state.loc, 'uk');
  assert.equal(WD.T('flow.home'), 'Споживання будинку');
  assert.equal(WD.T('flow.grid'), 'Мережа');
  assert.equal(WD.T('dev.title'), 'Пристрої та споживання');
  assert.equal(WD.T('st.title'), 'Статистика');
  assert.equal(WD.T('room.month_label'), 'Місяць');
  WD.setLocale({ language: 'uk-UA' });
  assert.equal(WD.state.lang, 'uk');
  assert.equal(WD.state.loc, 'uk-UA');
  WD.setLocale({ language: 'ua' });
  assert.equal(WD.state.lang, 'uk');
  WD.setLocale({ language: 'en-GB' }, { language: 'uk' });
  assert.equal(WD.state.lang, 'uk');
  assert.equal(WD.T('why.q.bal'), 'Чому немає імпорту з мережі?');
  WD.setLocale({ language: 'de-DE' }, { language: ' UK ' });
  assert.equal(WD.state.lang, 'uk');
});

test('selects French and Finnish from the Home Assistant language, with German for missing texts', () => {
  WD.setLocale({ language: 'fr-FR' });
  assert.equal(WD.state.lang, 'fr');
  assert.equal(WD.T('flow.battery'), 'Batterie');
  assert.equal(WD.nf(1234.5, 1).replace(/\s/g, ' '), '1 234,5');
  WD.setLocale({ language: 'fi-FI' });
  assert.equal(WD.state.lang, 'fi');
  assert.equal(WD.T('flow.grid'), 'Verkko');
  // ein Text, den die Sprache noch nicht hat, erscheint auf Deutsch
  WD.addStrings({ 'test.noch-nicht-uebersetzt': 'Nur auf Deutsch' });
  assert.equal(WD.T('test.noch-nicht-uebersetzt'), 'Nur auf Deutsch');
  WD.setLocale({ language: 'en-GB' }, { language: 'fr' });
  assert.equal(WD.state.lang, 'fr');
  WD.setLocale({ language: 'en-GB' }, { language: 'fi' });
  assert.equal(WD.state.lang, 'fi');
  WD.setLocale({ language: 'es-ES' });
  assert.equal(WD.state.lang, 'es');
  assert.equal(WD.T('flow.grid'), 'Red');
  assert.equal(WD.T('st.n.imp'), 'Importación de red hoy');
  WD.setLocale({ language: 'en-GB' }, { language: 'es' });
  assert.equal(WD.state.lang, 'es');
});

test('every translation keeps the placeholders and the HTML tags of the German text', () => {
  WD.setLocale({ language: 'de-DE' });
  const placeholders = (v) => (String(v).match(/\{[a-z0-9_]+\}/gi) || []).sort().join(',');
  const tags = (v) => (String(v).match(/<\/?[a-z][^>]*>/gi) || []).map((t) => t.toLowerCase()).sort().join(',');
  const allowed = /^<\/?(b|i|br|small|span|strong|em|div)(\s[^>]*)?>$/i;
  const germanKeys = new Set(captured.de);
  const baseBlock = readFileSync(path.join(root, 'src/i18n.js'), 'utf8').match(/de: \{([\s\S]*?)\n    \},\n    en:/)[1];
  (baseBlock.match(/'([^']+)':/g) || []).forEach((k) => germanKeys.add(k.slice(1, -2)));
  const problems = [];
  for (const [lang, dict] of Object.entries(captured.tr)) {
    for (const [key, value] of Object.entries(dict)) {
      const german = WD.T(key);
      if (!germanKeys.has(key)) { problems.push(`${lang} ${key}: Schlüssel gibt es auf Deutsch nicht (mehr)`); continue; }
      if (placeholders(value) !== placeholders(german)) problems.push(`${lang} ${key}: Platzhalter ${placeholders(value)} statt ${placeholders(german)}`);
      if (tags(value) !== tags(german)) problems.push(`${lang} ${key}: HTML-Tags passen nicht`);
      const bad = (String(value).match(/<[^>]*>/g) || []).filter((t) => !allowed.test(t));
      if (bad.length) problems.push(`${lang} ${key}: unzulässiges HTML ${bad.join(' ')}`);
    }
  }
  assert.deepEqual(problems, []);
  assert.ok(['en', 'nl', 'fr', 'fi', 'uk'].every((l) => Object.keys(captured.tr[l] || {}).length > 100));
});

test('translates the setup assistant into English and Ukrainian and keeps German as the source', () => {
  WD.setLocale({ language: 'uk' });
  assert.equal(WD.ed('Solaranlage'), 'Сонячна станція');
  assert.equal(WD.ed('Assistent'), 'Майстер');
  assert.equal(WD.ed('Alle Felder'), 'Усі поля');
  assert.match(WD.ed('Wähle den Sensor, der die aktuelle Erzeugung der PV-Anlage in Watt anzeigt.'), /сенсор/i);
  WD.setLocale({ language: 'en-GB' });
  assert.equal(WD.ed('Solaranlage'), 'Solar system');
  assert.equal(WD.ed('PV-Leistung'), 'PV power');
  assert.equal(WD.ed('Hausverbrauch'), 'House consumption');
  WD.setLocale({ language: 'de-DE' });
  assert.equal(WD.ed('Solaranlage'), 'Solaranlage');
  WD.setLocale({ language: 'nl-NL' });
  assert.equal(WD.ed('Solaranlage'), 'Solaranlage');
  const wiz = readFileSync(path.join(root, 'src/flow-editor.js'), 'utf8').slice(readFileSync(path.join(root, 'src/flow-editor.js'), 'utf8').indexOf('const steps'));
  const strings = new Set();
  const re = /(?:short|title|text|label|help):\s*'((?:\\'|[^'])*)'/g;
  let m;
  while ((m = re.exec(wiz))) strings.add(m[1].replace(/\\'/g, "'"));
  WD.setLocale({ language: 'uk' });
  const missing = [...strings].filter((s) => WD.ed(s) === s);
  assert.deepEqual(missing, []);
});

test('translates every editor field into Ukrainian and English', () => {
  const files = ['src/flow-editor.js', 'src/stats-editor.js', 'src/room-editor.js', 'src/devices-editor.js', 'src/common.js'];
  const strings = new Set();
  for (const file of files) {
    // Die Tabelle SETUP (#211) enthält schon alle Sprachen und läuft nicht über WD.ed
    const src = readFileSync(path.join(root, file), 'utf8').replace(/const SETUP = \{[\s\S]*?\n {2}\};/, '');
    for (let i = 0; i < src.length; i++) {
      if (src[i] !== "'") continue;
      let j = i + 1, s = '';
      while (j < src.length && src[j] !== "'" && src[j] !== '\n' && src[j] !== '\r') {
        if (src[j] === '\\' && src[j + 1] === "'") { s += "'"; j += 2; continue; }
        s += src[j++];
      }
      if (src[j] === "'") strings.add(s);
      i = j;
    }
  }
  const skip = /^(de|en|nl|fr|fi|es|uk|auto|dunkel|any|box|sensor|switch|light|power|energy|true|false|import|avg|kWh|Deutsch|English|Français|Nederlands|Suomi|Español|Українська|Dansk|Home Assistant|narrowSymbol)$/;
  const sameInEnglish = /^(Solar|Solar:|Name|Warm)$/;
  const code = (s) => /Math\.|style\.|^\s|[;{}]|=>|function |const |return |document\.|Object\.|this\.|===/.test(s);
  const ui = [...strings].filter((s) => s.length >= 2 && s.length < 900 && !skip.test(s) && !code(s) && (/[äöüÄÖÜß]/.test(s) || /[A-ZÄÖÜ][a-zäöüß]/.test(s)));
  WD.setLocale({ language: 'uk' });
  const missUk = ui.filter((s) => WD.ed(s) === s);
  WD.setLocale({ language: 'en' });
  const missEn = ui.filter((s) => WD.ed(s) === s && !sameInEnglish.test(s));
  assert.deepEqual(missUk, []);
  assert.deepEqual(missEn, []);
  WD.setLocale({ language: 'uk' });
  assert.equal(WD.ed('String 3'), 'Стрінг 3');
  assert.equal(WD.ed('Bereich 4'), 'Зона 4');
  assert.equal(WD.ed('Verbraucher 2: Energie'), 'Споживач 2: енергія');
  assert.equal(WD.ed('Gesamtzähler'), 'Лічильники за весь час');
  assert.equal(WD.ed('Räume und Geräte aus Bereichen vorschlagen'), 'Запропонувати кімнати й пристрої з зон');
  WD.setLocale({ language: 'de' });
  assert.equal(WD.ed('Gesamtzähler'), 'Gesamtzähler');
});

// #211: Kartenauswahl und Hinweis vor der Einrichtung in der Sprache von Home Assistant
test('names the cards in the card picker in the Home Assistant language', () => {
  const pick = (lang) => {
    context.document.querySelector = () => ({ hass: { language: lang } });
    return Object.fromEntries(context.window.customCards.map((c) => [c.type, c]));
  };
  assert.equal(pick('en-GB')['energy-cockpit-flow-card'].name, 'energy-cockpit Energy flow');
  assert.equal(pick('en')['energy-cockpit-stats-card'].name, 'energy-cockpit Statistics');
  assert.match(pick('en')['energy-cockpit-room-card'].description, /^Consumption and cost/);
  assert.equal(pick('de')['energy-cockpit-flow-card'].name, 'energy-cockpit Energiefluss');
  assert.equal(pick('de')['energy-cockpit-room-card'].name, 'Energy-Cockpit Raum-Abrechnung');
  assert.equal(pick('pt-BR')['energy-cockpit-flow-card'].name, 'energy-cockpit Energiefluss');
  for (const lang of ['en', 'nl', 'fr', 'fi', 'es', 'uk']) for (const c of Object.values(pick(lang))) assert.doesNotMatch(c.name + c.description, /Verbrauch\b|Raum-|Amortisation,|Statistik\b/);
  assert.equal(pick('da-DK')['energy-cockpit-flow-card'].name, 'energy-cockpit Energiflow');
  assert.equal(pick('da')['energy-cockpit-stats-card'].name, 'energy-cockpit Statistik');
  delete context.document.querySelector;
});

test('shows the setup hint in the Home Assistant language once hass is known', () => {
  for (const type of ['energy-cockpit-stats-card', 'energy-cockpit-room-card', 'energy-cockpit-flow-card']) {
    const card = new (elements.get(type))();
    WD.setLocale({ language: 'de' });
    card.setConfig({});
    assert.match(card.shadowRoot.innerHTML, /Noch nicht eingerichtet/, type);
    card.hass = { language: 'en', states: {} };
    assert.match(card.shadowRoot.innerHTML, /Not set up yet/, type);
    assert.doesNotMatch(card.shadowRoot.innerHTML, /Noch nicht/, type);
    card.setConfig({ language: 'fr' });
    assert.match(card.shadowRoot.innerHTML, /Pas encore/, type);
  }
  WD.setLocale({ language: 'de' });
});

test('Danish card language works automatically and explicitly', () => {
  WD.setLocale({ language: 'da-DK' });
  assert.equal(WD.state.lang, 'da');
  assert.equal(WD.T('flow.title'), 'Energiflow');
  WD.setLocale({ language: 'en-GB' }, { language: 'da' });
  assert.equal(WD.T('flow.grid'), 'Elnet');
  assert.equal(WD.T('flow.restpct', { n: 42 }), '42 % målt');
  WD.setLocale({ language: 'de' });
});

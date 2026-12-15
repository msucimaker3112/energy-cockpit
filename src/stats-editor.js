/* Editor der Statistik-Karte: Assistent (Schritt für Schritt) und Formular (alle Felder). */
(() => {
  const LABELS = {
    title: 'Titel', jump_limit_kw: 'Sprungfilter: größte denkbare Leistung (kW)', money_columns: 'Geldkacheln: Spalten (leer = automatisch)', cost_rest_name: 'Name der Restkachel bei „Kosten pro Verbraucher“', pv_total: 'PV Gesamtertrag (Zähler, kWh)', pv_lifetime: 'PV-Zähler ohne Zurücksetzen für Amortisation (optional, wenn der PV-Zähler täglich auf 0 geht)', decimals: 'Nachkommastellen bei kWh (leer = automatisch)', grid_import_total: 'Netzbezug gesamt (Zähler, kWh)', grid_export_total: 'Einspeisung gesamt (Zähler, kWh, optional: leer bei Inselanlage)',
    battery_charge_total: 'Batterie geladen gesamt (kWh)', battery_discharge_total: 'Batterie entladen gesamt (kWh)', battery_capacity_kwh: 'Batteriekapazität (kWh)', battery_temp: 'Batterietemperatur', cost_rest: 'Kosten pro Verbraucher: auch „Nicht erfasst“', month_select: 'Monatsbalken antippen: Kacheln zeigen diesen Monat', baseload_avg_price: 'Grundlast zum 7-Tage-Durchschnittspreis', co2_intensity: 'CO₂-Intensität (g/kWh, z. B. Electricity Maps)', co2_fossil: 'Anteil fossiler Energie (%)', battery_soh: 'Gesundheit der Batterie (SOH, Sensor in Prozent)',
    pv_today: 'PV heute (kWh)', import_today: 'Netzbezug heute (kWh, nicht der Gesamtverbrauch)', export_today: 'Einspeisung heute (kWh)', charge_today: 'Batterie geladen heute (kWh)', discharge_today: 'Batterie entladen heute (kWh)',
    language: 'Sprache der Karte / Мова', pv: 'Solar', grid_import: 'Netzbezug', grid_export: 'Einspeisung', battery: 'Batterie', battery_charge: 'Batterie lädt (gilt, wenn „Batterie“ leer ist)', home: 'Haus', feed_in_card: 'Kachel Einspeiseerlös', start_period: 'Reiter beim Öffnen', hide: 'Bereiche ausblenden', grid2_total: 'Zweiter Zähler gesamt (kWh, optional, z. B. Wärmepumpe)', grid2_name: 'Name des zweiten Zählers', grid2_price: 'Preis des zweiten Zählers (Sensor oder Helfer, pro kWh)', grid2_price_ct: 'oder fester Preis des zweiten Zählers (Cent pro kWh)', budget_kwh: 'Jahresziel Netzbezug (kWh)', budget_profile: 'Soll im Jahresbudget', home_power: 'Hausverbrauch (Leistung, für Grundlast)', grid_price: 'Strompreis Bezug (Sensor, pro kWh)', feed_in: 'Einspeisevergütung (Sensor, pro kWh)', grid_price_ct: 'oder fester Strompreis (Cent pro kWh)', investment_eur: 'Anschaffungskosten der PV-Anlage (Euro, fest)', theme: 'Farbschema', accent: 'Akzentfarbe (z. B. 34,197,94 oder #22c55e)', feed_in_ct: 'oder feste Einspeisevergütung (Cent pro kWh)', investment: 'Anschaffungskosten PV-Anlage (Sensor oder input_number)', earned_before_eur: 'Bereits erwirtschaftet vor Beginn der Zähler (Euro)', earned_before: 'oder bereits erwirtschaftet aus Sensor oder Helfer (Euro)',
    text_size: 'Textgröße', nav_path: 'Weiter-Schaltfläche: Pfad', nav_label: 'Weiter-Schaltfläche: Text', fit_screen: 'Auf Bildschirmhöhe skalieren',
    battery_losses: 'Batterieverluste bei Ersparnis und Amortisation abziehen', battery_efficiency: 'Wirkungsgrad der Batterie in % (optional, sonst aus den Zählern)', cost_consumers: 'Kosten pro Verbraucher (Liste, siehe Assistent)', grid_price_history: 'Frühere Strompreise (Liste, siehe Assistent)', grid_price_times: 'Preise nach Uhrzeit (Liste, siehe Assistent)', hourly_pricing: 'Geldwerte Stunde für Stunde mit dem Preis-Sensor (Zeittarife, dynamische Tarife)', baseload_avg_price: 'Grundlast zum 7-Tage-Durchschnittspreis (nur mit Geldwerten Stunde für Stunde)', baseload_import_entity: 'Netzbezug für die Gewichtung (optional, z. B. ohne Wallbox)',grid_base_fee: 'Grundpreis Strom (Euro pro Monat, optional)', grid_base_fee_history: 'Frühere Grundpreise (Liste, siehe Assistent)', pv_ac: 'PV-Zähler zählt ohne Batterie-Ladung (Hybrid-Wechselrichter)', long_term: 'Langzeit-Ansicht (alle Jahre, Reiter "Gesamt")', donut: 'Donut der Energiequellen (Netz, Solar, Batterie)', source_chart: 'Verlauf der Quellen als Balken (neben dem Donut)', source_chart_mode: 'Verlauf startet mit', price_chart: 'Strompreis je Stunde (grid_price als Sensor, mit Vorschau)', pv_history: 'Importierte PV-Historie (Statistik-ID)', pv_history_until: 'Historie gilt bis einschließlich (JJJJ-MM)', pv_history_name: 'Bezeichnung der Historie',
  };
  const ent = (name, d) => ({ name, selector: { entity: d ? { domain: d } : {} } });
  const txt = (name) => ({ name, selector: { text: {} } });
  const KEYS = ['pv_total', 'grid_import_total', 'grid_export_total', 'battery_charge_total', 'battery_discharge_total', 'battery_temp', 'battery_soh', 'pv_today', 'import_today', 'export_today',
    'charge_today', 'discharge_today', 'home_power', 'pv_lifetime', 'grid2_total', 'grid2_price'];

  // c (optional): aktuelle Konfiguration. Felder, die nur mit einer anderen Einstellung gelten, erscheinen erst dann (baseload_import_entity nur bei import)
  WD.statsForm = (c) => ({
    dynamic: true,
    schema: [
      { name: 'title', selector: { text: {} } },
      ...KEYS.map((k) => ent(k, ['sensor'])),
      { name: 'battery_capacity_kwh', selector: { number: { min: 0, max: 200, step: 'any', mode: 'box' } } },
      ent('grid_price', ['sensor', 'input_number']), { name: 'grid_price_ct', selector: { number: { min: 0, max: 200, step: 'any', mode: 'box' } } },
      ent('feed_in', ['sensor', 'input_number']), { name: 'feed_in_ct', selector: { number: { min: 0, max: 200, step: 'any', mode: 'box' } } },
      { name: 'budget_kwh', selector: { number: { min: 0, step: 100, mode: 'box', unit_of_measurement: 'kWh' } } },
      { name: 'budget_profile', selector: { select: { mode: 'dropdown', options: [{ value: 'linear', label: 'Gleichmäßig übers Jahr (Standard)' }, { value: 'history', label: 'Nach dem Verlauf des Vorjahres' }] } } },
      ent('grid2_total', ['sensor']), { name: 'grid2_name', selector: { text: {} } }, ent('grid2_price', ['sensor', 'input_number']), { name: 'grid2_price_ct', selector: { number: { min: 0, max: 200, step: 'any', mode: 'box' } } },
      { name: 'hide', selector: { select: { multiple: true, mode: 'list', options: [{ value: 'monthly', label: 'Diagramm PV-Ertrag pro Monat' }, { value: 'amortisation', label: 'Amortisation' }, { value: 'baseload', label: 'Grundlast (nachts)' }, { value: 'battery_temp', label: 'Batterietemperatur' }, { value: 'footer', label: 'Fußzeile (Rekordtag, Wirkungsgrad, Zyklen ...)' }, { value: 'money', label: 'Die vier Kacheln oben' }] } } },
      { name: 'start_period', selector: { select: { mode: 'dropdown', options: [{ value: 'month', label: 'Monat (Standard)' }, { value: 'day', label: 'Heute' }, { value: 'week', label: 'Woche (mit Verbrauchern)' }, { value: 'year', label: 'Jahr' }] } } },
      { name: 'feed_in_card', selector: { select: { mode: 'dropdown', options: [{ value: 'standard', label: 'Einspeiseerlös (Standard)' }, { value: 'pv_self_consumption', label: 'PV-Eigenverbrauch stattdessen' }, { value: 'hidden', label: 'Ausblenden' }] } } },
      { name: 'investment_eur', selector: { number: { min: 0, max: 1000000, step: 50, mode: 'box' } } },
      { name: 'decimals', selector: { number: { min: 0, max: 3, step: 1, mode: 'box' } } },
      ent('investment', ['sensor', 'input_number']),
      { name: 'earned_before_eur', selector: { number: { min: 0, max: 1000000, step: 1, mode: 'box' } } },
      ent('earned_before', ['sensor', 'input_number']),
      { name: 'pv_ac', selector: { boolean: {} } },
      { name: 'battery_losses', selector: { boolean: {} } },
      ent('battery_efficiency', ['sensor', 'input_number']),
      { name: 'cost_consumers', selector: { object: {} } },
      { name: 'grid_price_history', selector: { object: {} } },
      { name: 'grid_price_times', selector: { object: {} } },
      { name: 'hourly_pricing', default: false, selector: { boolean: {} } },
      { name: 'baseload_avg_price', selector: { select: { mode: 'dropdown', options: [{ value: 'avg', label: 'Jede Stunde gleich (true)' }, { value: 'import', label: 'Nach Netzbezug gewichtet (import)' }] } } },
      ...(c && c.baseload_avg_price === 'import' ? [ent('baseload_import_entity', ['sensor'])] : []),
      { name: 'cost_rest', default: false, selector: { boolean: {} } },
      { name: 'month_select', default: false, selector: { boolean: {} } },
      { name: 'jump_limit_kw', selector: { number: { min: 0, max: 10000, step: 'any', mode: 'box' } } },
      { name: 'money_columns', selector: { number: { min: 1, max: 4, step: 1, mode: 'box' } } },
      { name: 'cost_rest_name', selector: { text: {} } },
      ent('co2_intensity', ['sensor']), ent('co2_fossil', ['sensor']),
      { name: 'grid_base_fee', selector: { number: { min: 0, max: 1000, step: 'any', mode: 'box' } } },
      { name: 'grid_base_fee_history', selector: { object: {} } },
      { name: 'long_term', selector: { boolean: {} } },
      { name: 'donut', selector: { boolean: {} } },
      { name: 'source_chart', selector: { boolean: {} } },
      { name: 'source_chart_mode', selector: { select: { mode: 'dropdown', options: [{ value: 'consumption', label: 'Verbrauch (Netz, Solar, Batterie)' }, { value: 'production', label: 'Erzeugung (Eigenverbrauch, Einspeisung)' }] } } },
      { name: 'price_chart', selector: { boolean: {} } },
      { name: 'pv_history', selector: { text: {} } }, { name: 'pv_history_until', selector: { text: {} } }, { name: 'pv_history_name', selector: { text: {} } },
      { name: 'fit_screen', default: true, selector: { boolean: {} } },
      { name: 'theme', selector: { select: { mode: 'dropdown', options: WD.THEME_OPTIONS } } },
      { name: 'language', selector: { select: { mode: 'dropdown', options: WD.LANG_OPTIONS } } },
      { name: 'text_size', selector: { select: { mode: 'dropdown', custom_value: true, options: [{ value: 'normal', label: 'Normal (Standard)' }, { value: 'gross', label: 'Groß' }, { value: 'sehr_gross', label: 'Sehr groß (für Handy und Tablet)' }, { value: '2', label: 'Doppelt (2, auch die großen Werte)' }, { value: '3', label: 'Dreifach (3)' }] } } },
      { name: 'nav_path', selector: { text: {} } }, { name: 'nav_label', selector: { text: {} } },
      { type: 'expandable', name: 'colors', title: 'Farben (z. B. #22c55e)', schema: [txt('pv'), txt('grid_import'), txt('grid_export'), txt('battery'), txt('battery_charge'), txt('home')] },
    ],
    computeLabel: (s) => LABELS[s.name] || s.name,
    // baseload_avg_price: im YAML true oder 'import', im Auswahlfeld 'avg' oder 'import' (ein Auswahlfeld kennt nur Texte, die Karte nur echtes true)
    toData: (c) => (c.baseload_avg_price === true ? Object.assign({}, c, { baseload_avg_price: 'avg' }) : c),
    fromData: (c) => {
      const v = c.baseload_avg_price;
      if (v !== 'avg' && v !== '' && v !== undefined && v !== null) return c;
      const o = Object.assign({}, c);
      if (v === 'avg') o.baseload_avg_price = true; else delete o.baseload_avg_price;
      return o;
    },
    computeHelper: (s) => (s.name === 'fit_screen' ? 'Bei größerer Textgröße verkleinert die Karte nicht mehr von selbst (dann wird gescrollt). Hier eingeschaltet, passt sie sich trotzdem auf Bildschirmhöhe ein.' : s.name === 'baseload_import_entity' ? 'Leer: „Netzbezug gesamt“. Ein Zähler ohne Wallbox oder Wärmepumpe gibt den Preis der Grundlast genauer wieder.' : s.name === 'battery_charge' ? 'Optional. Dieselbe Farbe wie die Ladefarbe im Energiefluss. Sie gilt hier für die Batterie, wenn „Batterie“ leer bleibt. Die Karten übernehmen Farben nicht voneinander, trage sie in jeder Karte ein.' : undefined),
  });

  const H = (...re) => re;
  const TOTAL = /gesamt|total|lifetime|energie|energy/i;
  const steps = () => [
    { short: 'Zähler', title: 'Gesamtzähler', text: 'PV und Netzbezug sind Pflicht, die Einspeisung ist optional (leer bei einer Inselanlage). Alle zählen dauerhaft hoch (kWh seit Inbetriebnahme).', fields: [
      { path: 'pv_total', label: 'PV Gesamtertrag', kind: 'energy', hints: H(/pv|solar|inverter|wechselrichter|ertrag|yield/i, TOTAL) },
      { path: 'grid_import_total', label: 'Netzbezug gesamt', kind: 'energy', hints: H(/import|bezug|verbrauch|consumption|grid/i, TOTAL) },
      { path: 'grid_export_total', label: 'Einspeisung gesamt (leer lassen bei einer Inselanlage ohne Einspeisung)', kind: 'energy', optional: true, hints: H(/export|einspeis|feed/i, TOTAL) },
    ] },
    { short: 'Zähler 2', title: 'Zweiter Netzzähler (optional)', text: 'Nur für einen zweiten Zähler mit eigenem Tarif, der Strom bezieht, zum Beispiel eine Wärmepumpe. Sein Bezug zählt zum Netzbezug und zu den Kosten, zu seinem eigenen Preis.', fields: [
      { path: 'grid2_total', label: 'Zweiter Zähler gesamt (kWh)', kind: 'energy', optional: true, hints: H(/waerme|wärme|heiz|pump|zaehler|zähler|energie|energy/i, TOTAL), help: 'Bei drei Phasen den Summen-Sensor nehmen.' },
      { path: 'grid2_name', label: 'Name des zweiten Zählers', kind: 'text', optional: true, help: 'Zum Beispiel Wärmepumpe.' },
      { path: 'grid2_price', label: 'Preis des zweiten Zählers (Sensor oder Helfer, pro kWh)', kind: 'price', optional: true },
      { path: 'grid2_price_ct', label: 'oder fester Preis (Cent pro kWh)', kind: 'number', optional: true, step: '0.01', help: 'Zum Beispiel 25.45. Ohne Preis gilt der normale Strompreis.' },
    ] },
    { short: 'Batterie', title: 'Batterie (optional)', text: 'Für Wirkungsgrad, Vollzyklen und genauere Autarkie.', fields: [
      { path: 'battery_charge_total', label: 'Batterie geladen gesamt', kind: 'energy', optional: true, hints: H(/ladung|charge|geladen/i, /batter|akku/i, TOTAL) },
      { path: 'battery_discharge_total', label: 'Batterie entladen gesamt', kind: 'energy', optional: true, hints: H(/entlad|discharge/i, /batter|akku/i, TOTAL) },
      { path: 'battery_capacity_kwh', label: 'Kapazität (kWh)', kind: 'number', optional: true },
      { path: 'battery_temp', label: 'Batterietemperatur', kind: 'temp', optional: true, hints: H(/batter|akku/i, /temp/i) },
      { path: 'co2_intensity', link: { href: 'https://www.home-assistant.io/integrations/co2signal', text: 'Anleitung: Electricity Maps' }, label: 'CO₂-Intensität (g/kWh)', kind: 'co2', optional: true, hints: H(/co2|co₂|carbon|electricity.?maps/i, /intens/i), help: 'Optional, zum Beispiel aus „Electricity Maps“. Zeigt CO₂ aus dem Netzbezug und die durch Solar vermiedene Menge. Der Sensor braucht eine Langzeitstatistik.' },
      { path: 'co2_fossil', label: 'Anteil fossiler Energie (%)', kind: 'percent', optional: true, hints: H(/fossil/i) },
      { path: 'battery_soh', label: 'Gesundheit der Batterie (SOH, in Prozent)', kind: 'percent', optional: true, hints: H(/soh|health|gesund|zustand/i), help: 'Ein Sensor mit dem Gesundheitszustand der Batterie in Prozent (State of Health). Er erscheint als eigene Kachel in der Fußzeile.' },
    ] },
    { short: 'Heute', title: 'Tageswerte (optional)', text: 'Für die Ansicht "Heute".', fields: [
      { path: 'pv_ac', label: 'PV-Zähler zählt ohne Batterie-Ladung', kind: 'bool', help: 'Für Hybrid-Wechselrichter, deren Zähler nur ihre Abgabe zählen. Zeichen dafür: "Autarkie" ist zu niedrig, oder der Verbrauch wirkt zu klein.' },
      { path: 'battery_losses', label: 'Batterieverluste bei Ersparnis und Amortisation abziehen', kind: 'bool', help: 'Optional. Von der Batterie kommen nur etwa 90 % der geladenen Energie wieder heraus, der Rest ist Verlust und hat nichts gespart. Mit dieser Option zieht die Karte den Verlust von der Solar-Ersparnis und der Amortisation ab (Ladung mal Verlustanteil). Der Wirkungsgrad kommt aus den Gesamtzählern für Ladung und Entladung (wie die Anzeige "Wirkungsgrad") oder aus dem Feld darunter. Nicht mit "PV-Zähler zählt ohne Batterie-Ladung", dort sind die Verluste schon heraus.' },
      { path: 'month_select', label: 'Monatsbalken antippen: Kacheln zeigen diesen Monat', kind: 'bool', help: 'Optional. Ein Tipp auf einen früheren Monat im Diagramm zeigt Ersparnis, Kosten und Autarkie dieses Monats. Ein Tipp auf den Reiter führt zurück.' },
      { path: 'jump_limit_kw', label: 'Sprungfilter: größte denkbare Leistung (kW)', kind: 'number', optional: true, step: '1', help: 'Optional. Springt ein Gesamtzähler in Home Assistant kurz auf 0 und zählt danach den ganzen Lebenswert neu, steht plötzlich ein riesiger Ertrag in der Statistik. Mit diesem Wert zählt ein Zeitraum, der mehr Energie bringt als diese Leistung in der Zeit schaffen kann, nicht mit. Zum Beispiel 30 für ein Einfamilienhaus. Leer lassen schaltet den Filter aus.' },
      { path: 'money_columns', label: 'Geldkacheln: Spalten (leer = automatisch)', kind: 'number', optional: true, step: '1', help: 'Optional. Legt fest, wie viele Kacheln nebeneinander stehen (1 bis 4): Solar-Ersparnis, Einspeiseerlös, Stromkosten Netz und Autarkie. Leer lassen: Die Karte wählt selbst, auf schmalen Karten zu zweit. Mit 1 stehen sie untereinander, praktisch für eine schmale Karte neben der Energiefluss-Karte.' },
      { path: 'cost_rest_name', label: 'Name der Restkachel bei „Kosten pro Verbraucher“', kind: 'text', optional: true, help: 'Optional, nur mit „Kosten pro Verbraucher: auch Nicht erfasst“. Gibt der Kachel für den Rest einen eigenen Namen, zum Beispiel „Haus“. Leer lassen: „Nicht erfasst“.' },
      { path: 'cost_rest', label: 'Kosten pro Verbraucher: auch „Nicht erfasst“', kind: 'bool', help: 'Optional. Ergänzt den Teil des Hausverbrauchs, der keinem Verbraucher zugeordnet ist.' },
      { path: 'battery_efficiency', label: 'Wirkungsgrad der Batterie (optional)', kind: 'text', optional: true, help: 'Nur mit "Batterieverluste abziehen". Ein Sensor oder Helfer mit dem Wirkungsgrad in Prozent (zum Beispiel sensor.batterie_wirkungsgrad) oder direkt eine Zahl (zum Beispiel 90). Ohne Angabe rechnet die Karte mit dem Verhältnis von Entladung zu Ladung aus den Gesamtzählern.' },
      { path: 'pv_today', label: 'PV heute', kind: 'energy', optional: true, hints: H(/tag|daily|today|heute/i, /pv|solar|inverter|ertrag|yield/i) },
      { path: 'import_today', label: 'Netzbezug heute (nicht der Gesamtverbrauch)', kind: 'energy', optional: true, hints: H(/tag|daily|today|heute/i, /import|bezug|verbrauch/i) },
      { path: 'export_today', label: 'Einspeisung heute', kind: 'energy', optional: true, hints: H(/tag|daily|today|heute/i, /export|einspeis/i) },
      { path: 'charge_today', label: 'Batterie geladen heute', kind: 'energy', optional: true, hints: H(/tag|daily|today|heute/i, /lad|charge/i) },
      { path: 'discharge_today', label: 'Batterie entladen heute', kind: 'energy', optional: true, hints: H(/tag|daily|today|heute/i, /entlad|discharge/i) },
    ] },
    { short: 'Preise', title: 'Preise, Haus und Anlage (optional)', text: 'Mit Preisen zeigt die Karte Geldwerte. Die Anschaffungskosten ergeben die Amortisation, der Hausverbrauch die nächtliche Grundlast.', fields: [
      { path: 'grid_price', label: 'Strompreis Bezug', kind: 'price', optional: true, hints: H(/bezug|netz|strom|import|grid|price|preis/i) },
      { path: 'grid_price_ct', label: 'oder fester Strompreis (Cent pro kWh)', kind: 'number', optional: true, step: '0.1', help: 'Ohne Sensor oder Helfer: einfach den Preis aus deiner Rechnung eintragen, zum Beispiel 34.' },
      { path: 'grid_price_times.0.from', label: 'Preis nach Uhrzeit 1: von (ganze Stunde, 0 bis 24)', kind: 'number', optional: true, step: '1', help: 'Für einen Tarif mit zwei Preisen am Tag, zum Beispiel 0 bis 5 Uhr günstiger. Zeiten in ganzen Stunden, jeden Tag gleich, auch über Mitternacht (22 bis 6). Alle anderen Stunden zählen zum normalen Preis oben. Die Statistik rechnet dann Stunde für Stunde, auch rückwirkend, der Energiefluss nimmt den Preis der aktuellen Stunde.' },
      { path: 'grid_price_times.0.to', label: 'Preis nach Uhrzeit 1: bis (ganze Stunde, 0 bis 24)', kind: 'number', optional: true, step: '1' },
      { path: 'grid_price_times.0.ct', label: 'Preis nach Uhrzeit 1: Cent pro kWh', kind: 'number', optional: true, step: '0.01' },
      { path: 'grid_price_times.1.from', label: 'Preis nach Uhrzeit 2: von (ganze Stunde, 0 bis 24)', kind: 'number', optional: true, step: '1' },
      { path: 'grid_price_times.1.to', label: 'Preis nach Uhrzeit 2: bis (ganze Stunde, 0 bis 24)', kind: 'number', optional: true, step: '1' },
      { path: 'grid_price_times.1.ct', label: 'Preis nach Uhrzeit 2: Cent pro kWh', kind: 'number', optional: true, step: '0.01' },
      { path: 'grid_price_times.2.from', label: 'Preis nach Uhrzeit 3: von (ganze Stunde, 0 bis 24)', kind: 'number', optional: true, step: '1' },
      { path: 'grid_price_times.2.to', label: 'Preis nach Uhrzeit 3: bis (ganze Stunde, 0 bis 24)', kind: 'number', optional: true, step: '1' },
      { path: 'grid_price_times.2.ct', label: 'Preis nach Uhrzeit 3: Cent pro kWh', kind: 'number', optional: true, step: '0.01' },
      { path: 'grid_price_history.0.until', label: 'Früherer Preis 1: gültig bis (JJJJ-MM-TT)', kind: 'text', optional: true, help: 'Für Stromkosten, PV-Ersparnis und Kosten pro Verbraucher: So rechnen vergangene Monate mit dem Preis von damals. Danach gilt der Preis oben. Ein Sensor mit Langzeitstatistik, etwa bei dynamischem Tarif, braucht das nicht.' },
      { path: 'grid_price_history.0.ct', label: 'Früherer Preis 1: Cent pro kWh', kind: 'number', optional: true, step: '0.01' },
      { path: 'grid_price_history.1.until', label: 'Früherer Preis 2: gültig bis (JJJJ-MM-TT)', kind: 'text', optional: true },
      { path: 'grid_price_history.1.ct', label: 'Früherer Preis 2: Cent pro kWh', kind: 'number', optional: true, step: '0.01' },
      { path: 'grid_price_history.2.until', label: 'Früherer Preis 3: gültig bis (JJJJ-MM-TT)', kind: 'text', optional: true },
      { path: 'grid_price_history.2.ct', label: 'Früherer Preis 3: Cent pro kWh', kind: 'number', optional: true, step: '0.01' },
      { path: 'grid_base_fee', label: 'Grundpreis Strom (Euro pro Monat)', kind: 'number', optional: true, step: '0.01', help: 'Optional. Den Grundpreis aus deiner Rechnung eintragen, zum Beispiel 12,50 pro Monat (Jahresbetrag durch 12 teilen). Er zählt anteilig je Tag in „Stromkosten Netz“ mit, für Heute, Woche, Monat, Jahr und Gesamt. Einmalige Anschlusskosten und Boni gehören nicht hierher.' },
      { path: 'grid_base_fee_history.0.until', label: 'Früherer Grundpreis 1: gültig bis (JJJJ-MM-TT)', kind: 'text', optional: true, help: 'Wie bei den früheren Strompreisen: Bis zu diesem Tag gilt der frühere Grundpreis, danach der Grundpreis oben.' },
      { path: 'grid_base_fee_history.0.eur', label: 'Früherer Grundpreis 1: Euro pro Monat', kind: 'number', optional: true, step: '0.01' },
      { path: 'grid_base_fee_history.1.until', label: 'Früherer Grundpreis 2: gültig bis (JJJJ-MM-TT)', kind: 'text', optional: true },
      { path: 'grid_base_fee_history.1.eur', label: 'Früherer Grundpreis 2: Euro pro Monat', kind: 'number', optional: true, step: '0.01' },
      { path: 'feed_in', label: 'Einspeisevergütung', kind: 'price', optional: true, hints: H(/einspeis|vergüt|verguet|feed|export/i) },
      { path: 'feed_in_ct', label: 'oder feste Einspeisevergütung (Cent pro kWh)', kind: 'number', optional: true, step: '0.1' },
      { path: 'investment_eur', label: 'Anschaffungskosten der PV-Anlage (Euro)', kind: 'number', optional: true, step: '50', help: 'Gesamtpreis der Anlage laut Rechnung, zum Beispiel 18000. Damit berechnet die Karte die Amortisation.' },
      { path: 'investment', label: 'oder Anschaffungskosten aus einem Sensor oder Helfer', kind: 'money', optional: true, hints: H(/anschaff|invest|kosten|cost/i) },
      { path: 'budget_kwh', label: 'Jahresziel für den Netzbezug (kWh)', kind: 'number', optional: true, step: '100', help: 'Optional, zum Beispiel 8000. Die Karte zeigt dann, wie viel vom Jahresziel verbraucht ist, das Soll bis heute und die Hochrechnung.' },
      { path: 'budget_profile', label: 'Soll im Jahresbudget', kind: 'choice', optional: true, options: [{ value: 'linear', label: 'Gleichmäßig übers Jahr (Standard)' }, { value: 'history', label: 'Nach dem Verlauf des Vorjahres' }], help: 'Mit dem Verlauf des Vorjahres steigt das Soll im Winter schneller als im Sommer. Fehlt ein volles Vorjahr, rechnet die Karte gleichmäßig.' },
      { path: 'earned_before_eur', label: 'Bereits erwirtschaftet vor Beginn der Zähler (Euro)', kind: 'number', optional: true, step: '1', help: 'Nur nötig, wenn die Anlage schon lief, bevor Home Assistant die Zähler erfasst hat. Der Betrag wird zur Amortisation addiert.' },
      { path: 'home_power', label: 'Hausverbrauch (Leistung)', kind: 'power', optional: true, hints: H(/haus|home|house|verbrauch|consumption|load/i) },
    ] },
    { short: 'Kosten', title: 'Kosten pro Verbraucher (optional)', text: 'Zeigt je Gerät die Netzkosten und was Solar und Batterie gespart haben, heute, in dieser Woche, im Monat und im Jahr. Weitere Verbraucher gehen unter "Alle Felder" oder in YAML.', fields: [
      { path: 'cost_consumers.0.name', label: 'Verbraucher 1: Name', kind: 'text', optional: true, help: 'Zum Beispiel E-Auto oder Wärmepumpe. Symbol und Farbe wählt die Karte selbst, in YAML gehen auch eigene.' },
      { path: 'cost_consumers.0.energy', label: 'Verbraucher 1: Energie', kind: 'energy', optional: true, help: 'Gesamtzähler in kWh. Die Karte teilt ihn jede Stunde so auf, wie das Haus gerade versorgt wurde. Das ist eine Schätzung.' },
      { path: 'cost_consumers.0.power', label: 'Verbraucher 1: Leistung', kind: 'power', optional: true },
      { path: 'cost_consumers.0.grid', label: 'Verbraucher 1: Energie aus dem Netz', kind: 'energy', optional: true, help: 'Nur wenn du eigene Zähler je Quelle hast, zum Beispiel von der Wallbox. Dann misst die Karte, statt zu schätzen, und braucht den Zähler oben nicht.' },
      { path: 'cost_consumers.0.battery', label: 'Verbraucher 1: Energie aus der Batterie', kind: 'energy', optional: true },
      { path: 'cost_consumers.0.pv', label: 'Verbraucher 1: Energie aus PV', kind: 'energy', optional: true },
      { path: 'cost_consumers.1.name', label: 'Verbraucher 2: Name', kind: 'text', optional: true },
      { path: 'cost_consumers.1.energy', label: 'Verbraucher 2: Energie', kind: 'energy', optional: true },
      { path: 'cost_consumers.1.power', label: 'Verbraucher 2: Leistung', kind: 'power', optional: true },
      { path: 'cost_consumers.1.grid', label: 'Verbraucher 2: Energie aus dem Netz', kind: 'energy', optional: true },
      { path: 'cost_consumers.1.battery', label: 'Verbraucher 2: Energie aus der Batterie', kind: 'energy', optional: true },
      { path: 'cost_consumers.1.pv', label: 'Verbraucher 2: Energie aus PV', kind: 'energy', optional: true },
      { path: 'cost_consumers.2.name', label: 'Verbraucher 3: Name', kind: 'text', optional: true },
      { path: 'cost_consumers.2.energy', label: 'Verbraucher 3: Energie', kind: 'energy', optional: true },
      { path: 'cost_consumers.2.power', label: 'Verbraucher 3: Leistung', kind: 'power', optional: true },
      { path: 'cost_consumers.2.grid', label: 'Verbraucher 3: Energie aus dem Netz', kind: 'energy', optional: true },
      { path: 'cost_consumers.2.battery', label: 'Verbraucher 3: Energie aus der Batterie', kind: 'energy', optional: true },
      { path: 'cost_consumers.2.pv', label: 'Verbraucher 3: Energie aus PV', kind: 'energy', optional: true },
      { path: 'cost_consumers.3.name', label: 'Verbraucher 4: Name', kind: 'text', optional: true },
      { path: 'cost_consumers.3.energy', label: 'Verbraucher 4: Energie', kind: 'energy', optional: true },
      { path: 'cost_consumers.3.power', label: 'Verbraucher 4: Leistung', kind: 'power', optional: true },
      { path: 'cost_consumers.3.grid', label: 'Verbraucher 4: Energie aus dem Netz', kind: 'energy', optional: true },
      { path: 'cost_consumers.3.battery', label: 'Verbraucher 4: Energie aus der Batterie', kind: 'energy', optional: true },
      { path: 'cost_consumers.3.pv', label: 'Verbraucher 4: Energie aus PV', kind: 'energy', optional: true },
    ] },
    { short: 'Langzeit', title: 'Langzeit-Ansicht (optional)', text: 'Standardmäßig aus. Eingeschaltet zeigt die Karte alle Jahre aus der Langzeitstatistik von Home Assistant: Jahre blättern, Reiter "Gesamt" und Hinweise auf fehlende Monate. Ausgeschaltet bleibt die Karte wie bisher.', fields: [
      { path: 'long_term', label: 'Langzeit-Ansicht einschalten', kind: 'bool' },
      { path: 'pv_history', label: 'Importierte PV-Historie (nur mit Langzeit-Ansicht)', kind: 'text', optional: true, help: 'Nur für zuvor importierte Altdaten: Statistik-ID eintragen, zum Beispiel sensor:deye_ac_historisch. Die Werte erscheinen nur in den Balken und bei "PV gesamt", Geldwerte und Autarkie bleiben unverändert.' },
      { path: 'pv_history_until', label: 'Historie gilt bis einschließlich (JJJJ-MM)', kind: 'text', optional: true, help: 'Zum Beispiel 2026-04. Ohne Angabe füllt die Historie nur Monate, für die dein PV-Zähler keine Werte hat.' },
      { path: 'pv_history_name', label: 'Bezeichnung der Historie', kind: 'text', optional: true, help: 'Steht in der Legende, zum Beispiel "AC-Abgabe". Sonst "Historie".' },
    ] },
    { short: 'Aussehen', title: 'Farbschema', text: 'Dunkel ist die Voreinstellung. Mit "Automatisch" folgt die Karte dem hellen oder dunklen Design von Home Assistant, "Home Assistant" übernimmt dessen Farben.', fields: [
      { path: 'theme', label: 'Farbschema', kind: 'theme' },
      { path: 'language', label: 'Sprache der Karte / Мова', kind: 'choice', options: WD.LANG_OPTIONS, help: 'Optional. Standard: Die Karte nutzt die Sprache aus deinem Home-Assistant-Profil (Deutsch, Englisch, Niederländisch, Französisch, Finnisch oder Ukrainisch, sonst Deutsch). Hier legst du sie fest, zum Beispiel Ukrainisch. Zahlen- und Uhrzeitformat richten sich nach deinem Profil. Der Schalter oben rechts stellt die Sprache der Karte und dieses Assistenten ein.' },
      { path: 'text_size', label: 'Textgröße', kind: 'choice', options: [{ value: 'normal', label: 'Normal (Standard)' }, { value: 'gross', label: 'Groß' }, { value: 'sehr_gross', label: 'Sehr groß (für Handy und Tablet)' }, { value: '2', label: 'Doppelt (2, auch die großen Werte)' }, { value: '3', label: 'Dreifach (3)' }], help: 'Groß und Sehr groß vergrößern die kleinen Texte (Beschriftungen, Zeilen unter den Werten, Fußzeile). Doppelt und Dreifach vergrößern auch die großen Werte.' },
    ] },
    { short: 'Fertig', title: 'Zusammenfassung', text: 'Alles ist gespeichert. Mit "Fertig" siehst du alle Felder.', summary: (c) => {
      const t = WD.ed;
      const none = t('nicht gewählt');
      return [
        t('PV gesamt') + ': ' + (c.pv_total || none),
        t('Netzbezug gesamt') + ': ' + (c.grid_import_total || none),
        t('Einspeisung gesamt') + ': ' + (c.grid_export_total || none),
        t('Batterie') + ': ' + (c.battery_charge_total ? t('ja') : t('nein')),
        t('Preise') + ': ' + (c.grid_price || typeof c.grid_price_ct === 'number' ? t('gesetzt') : t('keine')),
        t('Kosten pro Verbraucher') + ': ' + (c.cost_consumers ? Object.keys(c.cost_consumers).length : t('keine')),
        t('Langzeit-Ansicht') + ': ' + (c.long_term ? t('ein') : t('aus')),
      ];
    } },
  ];

  WD.defineEditor('energy-cockpit-stats-card-editor', {
    needsSetup: (c) => !c.pv_total || !c.grid_import_total,
    steps,
    form: (c) => WD.statsForm(c),
  });
})();

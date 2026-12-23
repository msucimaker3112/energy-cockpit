/* Editor der E-Auto-Karte: Assistent (Schritt für Schritt) und Formular (alle Felder). */
(() => {
  const txt = (name) => ({ name, selector: { text: {} } });
  const ent = (name, domains) => ({ name, selector: { entity: domains ? { domain: domains } : {} } });
  const entm = (name, domains) => ({ name, selector: { entity: Object.assign({ multiple: true }, domains ? { domain: domains } : {}) } });
  const numb = (name, min, max, step) => ({ name, selector: { number: { min, max, step: step && step % 1 ? 'any' : step || 1, mode: 'box' } } });
  const bool = (name) => ({ name, selector: { boolean: {} } });
  const sec = (name, title, schema) => ({ type: 'expandable', name, title, schema });

  const LABELS = {
    title: 'Titel', name: 'Name des Fahrzeugs', theme: 'Farbschema', language: 'Sprache der Karte / Мова', accent: 'Akzentfarbe (z. B. 34,197,94 oder #22c55e)',
    fit_screen: 'Seite an den Bildschirm anpassen (ohne Scrollen)', on_w: 'Lädt ab (Watt)',
    price: 'Netzbezugspreis (Sensor oder input_number, € pro kWh)', price_ct: 'oder fester Netzbezugspreis (Cent pro kWh)',
    soc: 'Ladestand des Autos (%)', power: 'Ladeleistung (W oder kW)', charging_active: 'Lädt gerade (Sensor)', plugged: 'Stecker eingesteckt (Sensor)', target_soc: 'Ladeziel (number oder input_number, %)', preclimate: 'Vorklimatisierung (Schalter)', capacity_kwh: 'Akkugröße (kWh, für die Zeit bis fertig)', energy: 'Zähler des Autos (geladene kWh, für den Ladeverlust)',
    status: 'Status der Wallbox', energy_total: 'Zähler der Wallbox (kWh, für den Ladeverlust)',
    pv: 'Anteil Solar an der Ladeleistung (Sensor, W)', battery: 'Anteil Speicher an der Ladeleistung (Sensor, W)', grid: 'Anteil Netz an der Ladeleistung (Sensor, W)',
    entity: 'Netzleistung (Sensor, W) für den Solarüberschuss', export_positive: 'Einspeisung ist positiv',
    when: 'Dienstwagen nur zählen, wenn alle erfüllt sind (am besten die Ladeleistung des Autos, sie gilt dauerhaft; auch Auto zu Hause, Stecker eingesteckt)', switch: 'Schalter „Dienstwagen lädt“ (optional, zum Umschalten per Hand)', unknown: 'Stunden ohne Verlauf der Bedingung',
    cc_price: 'Erstattungssatz (Sensor oder input_number, € pro kWh)', cc_price_ct: 'Erstattungssatz (Cent pro kWh)',
  };
  const UNK = [{ value: 'open', label: 'Als offen markieren und nicht zählen (Standard)' }, { value: 'count', label: 'Mitzählen' }];

  WD.evForm = () => ({
    schema: [
      txt('title'),
      txt('name'),
      sec('car', 'Fahrzeug', [ent('soc', ['sensor', 'number']), ent('power', ['sensor']), ent('charging_active', ['binary_sensor']), ent('plugged', ['binary_sensor']), ent('target_soc', ['number', 'input_number']), ent('preclimate', ['switch', 'input_boolean', 'button']), numb('capacity_kwh', 0, 300, 0.1), ent('energy', ['sensor'])]),
      sec('charger', 'Wallbox', [txt('name'), ent('power', ['sensor']), ent('status', ['sensor']), ent('energy_total', ['sensor']),
        { name: 'mode', selector: { entity: { domain: ['select', 'input_select'] } }, ccLabel: 'Lademodus (Auswahl, als Tasten)' },
        { name: 'current', selector: { entity: { domain: ['number', 'input_number'] } }, ccLabel: 'Ladestrom (number, mit − und +)' },
        { name: 'switch', selector: { entity: { domain: ['switch', 'input_boolean'] } }, ccLabel: 'Laden an oder aus (Schalter)' }]),
      sec('split', 'Herkunft der Ladeleistung', [ent('pv', ['sensor']), ent('battery', ['sensor']), ent('grid', ['sensor'])]),
      sec('grid', 'Netz', [ent('entity', ['sensor']), bool('export_positive')]),
      ent('price', ['sensor', 'input_number']),
      numb('price_ct', 0, 200, 0.1),
      sec('company_car', 'Dienstwagen', [
        { name: 'price', selector: { entity: { domain: ['sensor', 'input_number'] } }, ccLabel: LABELS.cc_price },
        { name: 'price_ct', selector: { number: { min: 0, max: 200, step: 'any', mode: 'box' } }, ccLabel: LABELS.cc_price_ct },
        entm('when', ['device_tracker', 'person', 'binary_sensor', 'input_boolean', 'switch', 'sensor']),
        ent('switch', ['input_boolean', 'switch']),
        { name: 'unknown', selector: { select: { mode: 'dropdown', options: UNK } } },
      ]),
      numb('on_w', 0, 5000, 10),
      bool('fit_screen'),
      { name: 'car_image', selector: { boolean: {} }, ccLabel: 'Auto mit Wallbox als Grafik zeigen' },
      { name: 'car_style', selector: { select: { mode: 'dropdown', options: [{ value: 'car', label: 'Auto (Standard)' }, { value: 'ring', label: 'Ladering mit Datenfeldern' }] } }, ccLabel: 'Darstellung der Grafik' },
      { name: 'theme', selector: { select: { mode: 'dropdown', options: WD.THEME_OPTIONS } } },
      { name: 'language', selector: { select: { mode: 'dropdown', options: WD.LANG_OPTIONS } } },
      txt('accent'),
    ],
    computeLabel: (s) => s.ccLabel || LABELS[s.name] || s.title || s.name,
    // fit_screen: Standard an, im YAML nur false eintragen. unknown: 'open' ist der Standard
    toData: (c) => { const d = JSON.parse(JSON.stringify(c || {})); if (d.fit_screen === undefined) d.fit_screen = true; if (d.car_image === undefined) d.car_image = true; if (d.car_style === undefined) d.car_style = 'car'; if (d.company_car && d.company_car.unknown === undefined) d.company_car.unknown = 'open'; return d; },
    fromData: (d) => {
      const c = JSON.parse(JSON.stringify(d || {}));
      if (c.fit_screen === true) delete c.fit_screen; if (c.car_image === true) delete c.car_image; if (c.car_style === 'car') delete c.car_style;
      if (c.company_car) { if (c.company_car.unknown === 'open') delete c.company_car.unknown; if (!Object.keys(c.company_car).length) delete c.company_car; }
      return c;
    },
  });

  const H = (...re) => re;
  const steps = () => [
    { short: 'Fahrzeug', title: 'Fahrzeug', text: 'Wähle die Sensoren deines Elektroautos aus der Integration des Herstellers. Die Ladeleistung ist nötig, alles andere ist optional.', fields: [
      { path: 'title', label: 'Titel', kind: 'text', optional: true },
      { path: 'name', label: 'Name des Fahrzeugs', kind: 'text', optional: true },
      { path: 'car.power', label: 'Ladeleistung', kind: 'power', hints: H(/ladeleistung|charging.?power|charge.?power|lade.?leist/i, /charg|lade/i) },
      { path: 'car.soc', label: 'Ladestand (%)', kind: 'percent', optional: true, hints: H(/state.?of.?charge|soc|ladestand|batterie.?stand|battery.?level/i) },
      { path: 'car.charging_active', label: 'Lädt gerade (Sensor)', kind: 'status', optional: true, hints: H(/charging.?active|laden|charging|l[aä]dt/i) },
      { path: 'car.plugged', label: 'Stecker eingesteckt (Sensor)', kind: 'status', optional: true, hints: H(/plug|stecker|kabel|cable|connected|angesteckt/i) },
      { path: 'car.target_soc', label: 'Ladeziel (%)', kind: 'percent', optional: true, hints: H(/target|ziel|limit/i, /soc|charge|lade/i) },
      { path: 'car.preclimate', label: 'Vorklimatisierung (Schalter)', kind: 'switch', optional: true, hints: H(/vorklima|preclimat|precondition|climat/i) },
      { path: 'car.capacity_kwh', label: 'Akkugröße (kWh, für „fertig ca.“)', kind: 'number', optional: true, step: '0.1' },
    ] },
    { short: 'Wallbox', title: 'Wallbox', text: 'Alles optional. Hat deine Wallbox eigene Sensoren, nimm hier ihre Leistung: Dann zählt nur, was zu Hause geladen wird, Ladungen unterwegs nicht. Für die Dienstwagen-Abrechnung ist das wichtig. Mit den Zählern von Wallbox und Auto zeigt die Karte den Ladeverlust.', fields: [
      { path: 'charger.name', label: 'Name der Wallbox', kind: 'text', optional: true },
      { path: 'charger.power', label: 'Leistung der Wallbox', kind: 'power', optional: true, hints: H(/wallbox|charger|evse|lade/i, /leistung|power/i) },
      { path: 'charger.status', label: 'Status der Wallbox', kind: 'state', optional: true, hints: H(/wallbox|charger|evse/i, /status|state/i) },
      { path: 'charger.energy_total', label: 'Zähler der Wallbox (kWh)', kind: 'energy', optional: true, hints: H(/wallbox|charger|evse/i, /gesamt|total|energy|energie/i) },
      { path: 'car.energy', label: 'Zähler des Autos (geladene kWh)', kind: 'energy', optional: true, hints: H(/ladung|charged|charging|energy|energie/i) },
    ] },
    { short: 'Herkunft', title: 'Woher kommt der Strom?', text: 'Trägst du die Anteile von Solar, Speicher und Netz an der Ladeleistung ein (zum Beispiel aus Template-Sensoren), zeigt die Karte die Herkunft jeder Ladung. Ohne sie gilt alles als Netzstrom. Mit der Netzleistung zeigt die Karte auch den Solarüberschuss.', fields: [
      { path: 'split.pv', label: 'Solar-Anteil (W)', kind: 'power', optional: true, hints: H(/pv|solar/i, /lade|ev|auto|wallbox|charg/i) },
      { path: 'split.battery', label: 'Speicher-Anteil (W)', kind: 'power', optional: true, hints: H(/batter|speicher|akku/i, /lade|ev|auto|wallbox|charg/i) },
      { path: 'split.grid', label: 'Netz-Anteil (W)', kind: 'power', optional: true, hints: H(/netz|grid/i, /lade|ev|auto|wallbox|charg/i) },
      { path: 'grid.entity', label: 'Netzleistung (W), für den Solarüberschuss', kind: 'power', optional: true, hints: H(/netz|grid|power.?meter|wirkleistung|smart.?meter/i) },
    ] },
    { short: 'Preis', title: 'Netzbezugspreis', text: 'Mit dem Preis rechnet die Karte Netzkosten und Ersparnis durch Sonne. Sensor oder input_number in Euro pro kWh, oder ein fester Preis in Cent.', fields: [
      { path: 'price', label: 'Netzbezugspreis (€ pro kWh)', kind: 'price', optional: true, hints: H(/bezug|netz|strom|import|grid|price|preis/i) },
      { path: 'price_ct', label: 'oder fester Preis (Cent pro kWh)', kind: 'number', optional: true, step: '0.1' },
    ] },
    { short: 'Dienstwagen', title: 'Dienstwagen-Erstattung', text: 'Nur ausfüllen, wenn dein Arbeitgeber den Ladestrom erstattet. Die Karte zählt dann nur Ladestunden, in denen alle Bedingungen erfüllt waren, und zeigt Erstattung, Netzkosten und Abrechnung. Am besten eignet sich die Ladeleistung des Autos als Bedingung: Zusammen mit der Leistung der Wallbox heißt das, genau dieses Auto hing an deiner Wallbox. Sie hat eine Langzeitstatistik und gilt dauerhaft, auch rückwirkend. Zustände wie „Auto zu Hause“ prüft die Karte nur, so weit Home Assistant ihren Verlauf aufbewahrt (meist 10 Tage).', fields: [
      { path: 'company_car.price_ct', label: 'Erstattungssatz (Cent pro kWh)', kind: 'number', optional: true, step: '0.1' },
      { path: 'company_car.price', label: 'oder Erstattungssatz als Sensor oder input_number (€ pro kWh)', kind: 'price', optional: true, hints: H(/erstatt|verg|dienst|reimburs/i) },
      { path: 'company_car.when.0', label: 'Bedingung 1 (am besten die Ladeleistung des Autos)', kind: 'when', optional: true, hints: H(/tracker|person|home|zuhause/i, /car|auto|eqa|fahrzeug/i) },
      { path: 'company_car.when.1', label: 'Bedingung 2 (zum Beispiel Auto zu Hause, optional)', kind: 'when', optional: true, hints: H(/plug|stecker|kabel|cable|connected/i) },
      { path: 'company_car.switch', label: 'Schalter „Dienstwagen lädt“ (optional, zum Umschalten per Hand)', kind: 'switch', optional: true, hints: H(/dienst|firma|company/i) },
    ] },
    { short: 'Aussehen', title: 'Aussehen', text: 'Dunkel ist die Voreinstellung. Die Karte füllt die Seite und braucht kein Scrollen. Sie ist für Tablets und Wandpanels gedacht.', fields: [
      { path: 'theme', label: 'Farbschema', kind: 'theme' },
      { path: 'fit_screen', label: 'Seite an den Bildschirm anpassen (ohne Scrollen)', kind: 'bool', def: true },
      { path: 'language', label: 'Sprache der Karte / Мова', kind: 'choice', options: WD.LANG_OPTIONS, help: 'Optional. Standard: Die Karte nutzt die Sprache aus deinem Home-Assistant-Profil. Der Schalter oben rechts stellt die Sprache der Karte und dieses Assistenten ein.' },
    ] },
    { short: 'Fertig', title: 'Zusammenfassung', text: 'Alles ist gespeichert.', summary: (c) => {
      const t = WD.ed, cc = c.company_car || {}, w = [].concat(cc.when && typeof cc.when === 'object' && !Array.isArray(cc.when) ? Object.keys(cc.when).map((k) => cc.when[k]) : cc.when || []).filter(Boolean);
      return [
        t('Fahrzeug') + ': ' + (c.name || c.title || t('ohne Namen')),
        t('Ladeleistung') + ': ' + ((c.charger && c.charger.power) || (c.car && c.car.power) || '-'),
        t('Herkunft') + ': ' + (c.split && (c.split.pv || c.split.battery || c.split.grid) ? t('aus Anteilssensoren') : t('alles als Netzstrom')),
        t('Dienstwagen') + ': ' + (c.company_car ? t('Erstattung mit') + ' ' + w.length + ' ' + t('Bedingung(en)') : t('aus')),
      ];
    } },
  ];

  WD.defineEditor('energy-cockpit-ev-card-editor', {
    needsSetup: (c) => !((c.charger && c.charger.power) || (c.car && c.car.power)),
    steps,
    form: () => WD.evForm(),
  });
})();
WD.edAdd('en', {
  "Bedingung 2 (zum Beispiel Auto zu Hause, optional)": "Condition 2 (for example car at home, optional)",
  "Bedingung 1 (am besten die Ladeleistung des Autos)": "Condition 1 (best: the charging power of the car)",
  "Nur ausfüllen, wenn dein Arbeitgeber den Ladestrom erstattet. Die Karte zählt dann nur Ladestunden, in denen alle Bedingungen erfüllt waren, und zeigt Erstattung, Netzkosten und Abrechnung. Am besten eignet sich die Ladeleistung des Autos als Bedingung: Zusammen mit der Leistung der Wallbox heißt das, genau dieses Auto hing an deiner Wallbox. Sie hat eine Langzeitstatistik und gilt dauerhaft, auch rückwirkend. Zustände wie „Auto zu Hause“ prüft die Karte nur, so weit Home Assistant ihren Verlauf aufbewahrt (meist 10 Tage).": "Only fill this in if your employer reimburses the charging power. The card then counts only charging hours in which all conditions were met and shows reimbursement, grid costs and the statement. The best condition is the charging power of the car: together with the wallbox power it means exactly this car was plugged into your wallbox. It has long-term statistics, so it works permanently and also for past charges. States like \"car at home\" can only be checked as far back as Home Assistant keeps their history (usually 10 days).",
  "Alles optional. Hat deine Wallbox eigene Sensoren, nimm hier ihre Leistung: Dann zählt nur, was zu Hause geladen wird, Ladungen unterwegs nicht. Für die Dienstwagen-Abrechnung ist das wichtig. Mit den Zählern von Wallbox und Auto zeigt die Karte den Ladeverlust.": "All optional. If your wallbox has its own sensors, use its power here: then only what is charged at home counts, charging on the road does not. This matters for the company car statement. With the meters of wallbox and car the card shows the charging loss.",
  'Lademodus (Auswahl, als Tasten)': 'Charging mode (select, shown as buttons)', 'Ladestrom (number, mit − und +)': 'Charging current (number, with − and +)', 'Laden an oder aus (Schalter)': 'Charging on or off (switch)', 'Auto mit Wallbox als Grafik zeigen': 'Show car and wallbox as a picture',
  'Fahrzeug': 'Vehicle', 'Wähle die Sensoren deines Elektroautos aus der Integration des Herstellers. Die Ladeleistung ist nötig, alles andere ist optional.': "Pick the sensors of your electric car from the manufacturer's integration. The charging power is required, everything else is optional.",
  'Titel': 'Title', 'Name des Fahrzeugs': 'Name of the vehicle', 'Ladeleistung': 'Charging power', 'Ladestand (%)': 'State of charge (%)', 'Lädt gerade (Sensor)': 'Charging now (sensor)', 'Stecker eingesteckt (Sensor)': 'Plug connected (sensor)',
  'Ladeziel (%)': 'Charge limit (%)', 'Vorklimatisierung (Schalter)': 'Preconditioning (switch)', 'Akkugröße (kWh, für „fertig ca.“)': 'Battery size (kWh, for "done at")',
  'Wallbox': 'Wallbox', 'Name der Wallbox': 'Name of the wallbox', 'Leistung der Wallbox': 'Wallbox power', 'Status der Wallbox': 'Wallbox status', 'Zähler der Wallbox (kWh)': 'Wallbox meter (kWh)', 'Zähler des Autos (geladene kWh)': 'Car meter (charged kWh)',
  'Woher kommt der Strom?': 'Where does the power come from?', 'Trägst du die Anteile von Solar, Speicher und Netz an der Ladeleistung ein (zum Beispiel aus Template-Sensoren), zeigt die Karte die Herkunft jeder Ladung. Ohne sie gilt alles als Netzstrom. Mit der Netzleistung zeigt die Karte auch den Solarüberschuss.': 'If you enter the solar, battery and grid shares of the charging power (for example from template sensors), the card shows the origin of every charge. Without them everything counts as grid power. With the grid power the card also shows the solar surplus.',
  'Solar-Anteil (W)': 'Solar share (W)', 'Speicher-Anteil (W)': 'Battery share (W)', 'Netz-Anteil (W)': 'Grid share (W)', 'Netzleistung (W), für den Solarüberschuss': 'Grid power (W), for the solar surplus',
  'Netzbezugspreis': 'Grid price', 'Mit dem Preis rechnet die Karte Netzkosten und Ersparnis durch Sonne. Sensor oder input_number in Euro pro kWh, oder ein fester Preis in Cent.': 'The card uses the price for grid costs and savings from the sun. A sensor or input_number in euro per kWh, or a fixed price in cents.',
  'Netzbezugspreis (€ pro kWh)': 'Grid price (€ per kWh)', 'oder fester Preis (Cent pro kWh)': 'or fixed price (cents per kWh)',
  'Dienstwagen': 'Company car', 'Dienstwagen-Erstattung': 'Company car reimbursement', 'Erstattungssatz (Cent pro kWh)': 'Reimbursement rate (cents per kWh)', 'oder Erstattungssatz als Sensor oder input_number (€ pro kWh)': 'or reimbursement rate as sensor or input_number (€ per kWh)',
  'Schalter „Dienstwagen lädt“ (optional, zum Umschalten per Hand)': 'Switch "Company car charging" (optional, to toggle by hand)',
  'Aussehen': 'Appearance', 'Dunkel ist die Voreinstellung. Die Karte füllt die Seite und braucht kein Scrollen. Sie ist für Tablets und Wandpanels gedacht.': 'Dark is the default. The card fills the page and needs no scrolling. It is made for tablets and wall panels.',
  'Seite an den Bildschirm anpassen (ohne Scrollen)': 'Fit the page to the screen (no scrolling)', 'Farbschema': 'Color scheme',
  'Optional. Standard: Die Karte nutzt die Sprache aus deinem Home-Assistant-Profil. Der Schalter oben rechts stellt die Sprache der Karte und dieses Assistenten ein.': 'Optional. Default: the card uses the language of your Home Assistant profile. The switch at the top right sets the language of the card and this assistant.',
  'ohne Namen': 'unnamed', 'aus Anteilssensoren': 'from share sensors', 'alles als Netzstrom': 'all as grid power', 'Erstattung mit': 'reimbursement with', 'Bedingung(en)': 'condition(s)', 'aus': 'off',
  'Herkunft': 'Origin', 'Zusammenfassung': 'Summary', 'Alles ist gespeichert.': 'Everything is saved.',
  'Name des Fahrzeugs ': 'Name of the vehicle ',
  'Ladestand des Autos (%)': 'Car state of charge (%)', 'Ladeleistung (W oder kW)': 'Charging power (W or kW)', 'Stecker eingesteckt (Sensor)': 'Plug connected (sensor)', 'Ladeziel (number oder input_number, %)': 'Charge limit (number or input_number, %)', 'Vorklimatisierung (Schalter)': 'Preconditioning (switch)', 'Akkugröße (kWh, für die Zeit bis fertig)': 'Battery size (kWh, for the time until done)', 'Zähler des Autos (geladene kWh, für den Ladeverlust)': 'Car meter (charged kWh, for the charging loss)',
  'Status der Wallbox': 'Wallbox status', 'Zähler der Wallbox (kWh, für den Ladeverlust)': 'Wallbox meter (kWh, for the charging loss)',
  'Anteil Solar an der Ladeleistung (Sensor, W)': 'Solar share of the charging power (sensor, W)', 'Anteil Speicher an der Ladeleistung (Sensor, W)': 'Battery share of the charging power (sensor, W)', 'Anteil Netz an der Ladeleistung (Sensor, W)': 'Grid share of the charging power (sensor, W)', 'Einspeisung ist positiv': 'Feed-in is positive',
  'Netzbezugspreis (Sensor oder input_number, € pro kWh)': 'Grid price (sensor or input_number, € per kWh)', 'oder fester Netzbezugspreis (Cent pro kWh)': 'or fixed grid price (cents per kWh)',
  'Dienstwagen nur zählen, wenn alle erfüllt sind (am besten die Ladeleistung des Autos, sie gilt dauerhaft; auch Auto zu Hause, Stecker eingesteckt)': 'Count the company car only when all are met (best: the charging power of the car, it works permanently; also car at home, plug connected)', 'Stunden ohne Verlauf der Bedingung': 'Hours without history of the condition',
  'Erstattungssatz (Sensor oder input_number, € pro kWh)': 'Reimbursement rate (sensor or input_number, € per kWh)',
  'Als offen markieren und nicht zählen (Standard)': 'Mark as open and do not count (default)', 'Mitzählen': 'Count them',
  'Herkunft der Ladeleistung': 'Origin of the charging power', 'Netz': 'Grid', 'Lädt ab (Watt)': 'Charging from (watts)', 'Akzentfarbe (z. B. 34,197,94 oder #22c55e)': 'Accent color (e.g. 34,197,94 or #22c55e)',
});
WD.edAdd('uk', {
  "Bedingung 2 (zum Beispiel Auto zu Hause, optional)": "Умова 2 (наприклад, авто вдома, необов’язково)",
  "Bedingung 1 (am besten die Ladeleistung des Autos)": "Умова 1 (найкраще потужність заряджання авто)",
  "Nur ausfüllen, wenn dein Arbeitgeber den Ladestrom erstattet. Die Karte zählt dann nur Ladestunden, in denen alle Bedingungen erfüllt waren, und zeigt Erstattung, Netzkosten und Abrechnung. Am besten eignet sich die Ladeleistung des Autos als Bedingung: Zusammen mit der Leistung der Wallbox heißt das, genau dieses Auto hing an deiner Wallbox. Sie hat eine Langzeitstatistik und gilt dauerhaft, auch rückwirkend. Zustände wie „Auto zu Hause“ prüft die Karte nur, so weit Home Assistant ihren Verlauf aufbewahrt (meist 10 Tage).": "Заповнюйте лише тоді, коли роботодавець відшкодовує електроенергію для заряджання. Картка рахує тільки години заряджання, коли виконано всі умови, і показує відшкодування, витрати на мережу та розрахунок. Найкраща умова — потужність заряджання авто: разом із потужністю зарядної станції це означає, що саме це авто було підключене до вашої станції. Вона має довгострокову статистику, тож працює постійно, також для минулих заряджань. Стани на кшталт «авто вдома» картка перевіряє лише настільки, наскільки Home Assistant зберігає їхню історію (зазвичай 10 днів).",
  "Alles optional. Hat deine Wallbox eigene Sensoren, nimm hier ihre Leistung: Dann zählt nur, was zu Hause geladen wird, Ladungen unterwegs nicht. Für die Dienstwagen-Abrechnung ist das wichtig. Mit den Zählern von Wallbox und Auto zeigt die Karte den Ladeverlust.": "Усе необов’язково. Якщо ваша зарядна станція має власні сенсори, вкажіть тут її потужність: тоді враховується лише те, що заряджено вдома, а не в дорозі. Це важливо для розрахунку за службове авто. З лічильниками станції та авто картка показує втрати при заряджанні.",
  "Lademodus (Auswahl, als Tasten)": "Режим заряджання (вибір, як кнопки)",
  "Ladestrom (number, mit − und +)": "Струм заряджання (number, з − і +)",
  "Laden an oder aus (Schalter)": "Заряджання увімк. чи вимк. (перемикач)",
  "Auto mit Wallbox als Grafik zeigen": "Показувати авто із зарядною станцією як малюнок",
  "Fahrzeug": "Авто",
  "Wähle die Sensoren deines Elektroautos aus der Integration des Herstellers. Die Ladeleistung ist nötig, alles andere ist optional.": "Виберіть сенсори свого електромобіля з інтеграції виробника. Потужність заряджання потрібна, решта необов’язкова.",
  "Titel": "Заголовок",
  "Name des Fahrzeugs": "Назва авто",
  "Ladeleistung": "Потужність заряджання",
  "Ladestand (%)": "Заряд (%)",
  "Lädt gerade (Sensor)": "Заряджається зараз (сенсор)",
  "Stecker eingesteckt (Sensor)": "Штекер підключено (сенсор)",
  "Ladeziel (%)": "Ліміт заряду (%)",
  "Vorklimatisierung (Schalter)": "Попередній клімат (перемикач)",
  "Akkugröße (kWh, für „fertig ca.“)": "Ємність акумулятора (кВт·год, для «готово близько»)",
  "Wallbox": "Зарядна станція",
  "Name der Wallbox": "Назва зарядної станції",
  "Leistung der Wallbox": "Потужність зарядної станції",
  "Status der Wallbox": "Стан зарядної станції",
  "Zähler der Wallbox (kWh)": "Лічильник зарядної станції (кВт·год)",
  "Zähler des Autos (geladene kWh)": "Лічильник авто (заряджені кВт·год)",
  "Woher kommt der Strom?": "Звідки береться енергія?",
  "Trägst du die Anteile von Solar, Speicher und Netz an der Ladeleistung ein (zum Beispiel aus Template-Sensoren), zeigt die Karte die Herkunft jeder Ladung. Ohne sie gilt alles als Netzstrom. Mit der Netzleistung zeigt die Karte auch den Solarüberschuss.": "Якщо вказати частки сонця, акумулятора й мережі в потужності заряджання (наприклад, із шаблонних сенсорів), картка показує походження кожного заряджання. Без них усе вважається енергією з мережі. З потужністю мережі картка також показує сонячний надлишок.",
  "Solar-Anteil (W)": "Частка сонця (Вт)",
  "Speicher-Anteil (W)": "Частка акумулятора (Вт)",
  "Netz-Anteil (W)": "Частка мережі (Вт)",
  "Netzleistung (W), für den Solarüberschuss": "Потужність мережі (Вт), для сонячного надлишку",
  "Netzbezugspreis": "Ціна з мережі",
  "Mit dem Preis rechnet die Karte Netzkosten und Ersparnis durch Sonne. Sensor oder input_number in Euro pro kWh, oder ein fester Preis in Cent.": "За ціною картка рахує витрати на мережу та заощадження завдяки сонцю. Сенсор або input_number у євро за кВт·год, або фіксована ціна в центах.",
  "Netzbezugspreis (€ pro kWh)": "Ціна з мережі (€ за кВт·год)",
  "oder fester Preis (Cent pro kWh)": "або фіксована ціна (центів за кВт·год)",
  "Dienstwagen": "Службове авто",
  "Dienstwagen-Erstattung": "Відшкодування за службове авто",
  "Erstattungssatz (Cent pro kWh)": "Ставка відшкодування (центів за кВт·год)",
  "oder Erstattungssatz als Sensor oder input_number (€ pro kWh)": "або ставка відшкодування як сенсор чи input_number (€ за кВт·год)",
  "Schalter „Dienstwagen lädt“ (optional, zum Umschalten per Hand)": "Перемикач «Заряджається службове авто» (необов’язково, для ручного перемикання)",
  "Aussehen": "Вигляд",
  "Dunkel ist die Voreinstellung. Die Karte füllt die Seite und braucht kein Scrollen. Sie ist für Tablets und Wandpanels gedacht.": "Темна тема за замовчуванням. Картка заповнює сторінку й не потребує прокручування. Вона призначена для планшетів і настінних панелей.",
  "Seite an den Bildschirm anpassen (ohne Scrollen)": "Підлаштувати сторінку під екран (без прокручування)",
  "Farbschema": "Кольорова схема",
  "Optional. Standard: Die Karte nutzt die Sprache aus deinem Home-Assistant-Profil. Der Schalter oben rechts stellt die Sprache der Karte und dieses Assistenten ein.": "Необов’язково. За замовчуванням картка використовує мову з вашого профілю Home Assistant. Перемикач угорі праворуч задає мову картки та цього помічника.",
  "ohne Namen": "без назви",
  "aus Anteilssensoren": "із сенсорів часток",
  "alles als Netzstrom": "усе як енергія з мережі",
  "Erstattung mit": "відшкодування з",
  "Bedingung(en)": "умов(ою)",
  "aus": "вимк.",
  "Herkunft": "Походження",
  "Zusammenfassung": "Підсумок",
  "Alles ist gespeichert.": "Усе збережено.",
  "Name des Fahrzeugs ": "Назва авто ",
  "Ladestand des Autos (%)": "Заряд авто (%)",
  "Ladeleistung (W oder kW)": "Потужність заряджання (Вт або кВт)",
  "Ladeziel (number oder input_number, %)": "Ліміт заряду (number або input_number, %)",
  "Akkugröße (kWh, für die Zeit bis fertig)": "Ємність акумулятора (кВт·год, для часу до завершення)",
  "Zähler des Autos (geladene kWh, für den Ladeverlust)": "Лічильник авто (заряджені кВт·год, для втрат при заряджанні)",
  "Zähler der Wallbox (kWh, für den Ladeverlust)": "Лічильник зарядної станції (кВт·год, для втрат при заряджанні)",
  "Anteil Solar an der Ladeleistung (Sensor, W)": "Частка сонця в потужності заряджання (сенсор, Вт)",
  "Anteil Speicher an der Ladeleistung (Sensor, W)": "Частка акумулятора в потужності заряджання (сенсор, Вт)",
  "Anteil Netz an der Ladeleistung (Sensor, W)": "Частка мережі в потужності заряджання (сенсор, Вт)",
  "Einspeisung ist positiv": "Віддача в мережу додатна",
  "Netzbezugspreis (Sensor oder input_number, € pro kWh)": "Ціна з мережі (сенсор або input_number, € за кВт·год)",
  "oder fester Netzbezugspreis (Cent pro kWh)": "або фіксована ціна з мережі (центів за кВт·год)",
  "Dienstwagen nur zählen, wenn alle erfüllt sind (am besten die Ladeleistung des Autos, sie gilt dauerhaft; auch Auto zu Hause, Stecker eingesteckt)": "Рахувати службове авто лише тоді, коли виконано всі умови (найкраще потужність заряджання авто, вона діє постійно; також авто вдома, штекер підключено)",
  "Stunden ohne Verlauf der Bedingung": "Години без історії умови",
  "Erstattungssatz (Sensor oder input_number, € pro kWh)": "Ставка відшкодування (сенсор або input_number, € за кВт·год)",
  "Als offen markieren und nicht zählen (Standard)": "Позначати як відкриті й не рахувати (за замовчуванням)",
  "Mitzählen": "Рахувати",
  "Herkunft der Ladeleistung": "Походження енергії заряджання",
  "Netz": "Мережа",
  "Lädt ab (Watt)": "Заряджання від (Вт)",
  "Akzentfarbe (z. B. 34,197,94 oder #22c55e)": "Акцентний колір (напр. 34,197,94 або #22c55e)",
});

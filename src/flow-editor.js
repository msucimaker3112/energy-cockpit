/* Editor der Energiefluss-Karte: Assistent (Schritt für Schritt) und Formular (alle Felder). */
(() => {
  const ent = (name, domains) => ({ name, selector: { entity: domains ? { domain: domains } : {} } });
  const txt = (name) => ({ name, selector: { text: {} } });
  // Mehrere Sensoren (z. B. mehrere Unterzähler zum Abziehen)
  const entm = (name, domains) => ({ name, selector: { entity: Object.assign({ multiple: true }, domains ? { domain: domains } : {}) } });
  const bool = (name, def) => ({ name, default: def, selector: { boolean: {} } });
  const numb = (name, min, max, step) => ({ name, selector: { number: { min, max, step: step && step % 1 ? 'any' : step || 1, mode: 'box' } } });
  const sec = (name, title, schema) => ({ type: 'expandable', name, title, schema });

  const LABELS = {
    text_muted: 'Beschriftungen (sonst grau)', text: 'Werte und Titel',
    title: 'Titel', name: 'Anzeigename', icon: 'Symbol', controls: 'Bedienelemente in der Kachel (Lademodus, Ladestrom, Schalter)', tap_entity: 'Klick auf die Kachel öffnet diese Entität (statt des Leistungssensors)', minus: 'Differenz: abziehen (Sensor, W), z. B. Zähler 2 einer Zählerkaskade', plus: 'Differenz: dazurechnen (Sensor, W, optional)',
    entity: 'Sensor (Leistung)', show_wkwp: 'Zusätzlich Watt je kWp anzeigen', show_split: 'Aufteilung anzeigen (Haus, Batterie, Netz)', show_daily: 'Bezug und Einspeisung heute in der Kachel zeigen', co2_intensity: 'CO₂-Intensität (g/kWh, z. B. Electricity Maps)', co2_fossil: 'Anteil fossiler Energie (%)', daily: 'Tageswert heute (kWh)', daily_name: 'Name der Tageswert-Kachel (optional)', daily_from_home: 'Tageswert von „Haus heute“ abziehen', price_ct: 'Eigener Preis (Cent pro kWh, zeigt Kosten pro Stunde)', secondary_mode: 'Zusatzwert anzeigen als', daily_ac: 'Tagesertrag zählt ohne Batterie-Ladung (Hybrid-Wechselrichter)', forecast: 'Prognose (Leistung in W/kW oder Tagesprognose in kWh)', forecast_tomorrow: 'Prognose morgen (kWh, z. B. Forecast.Solar)', forecast_day_after: 'Prognose übermorgen (kWh, optional)',
    price: 'Preis (Sensor oder Helfer, pro kWh)', price_ct: 'oder fester Preis (Cent pro kWh)',
    invert: 'Vorzeichen umkehren', daily_import: 'Bezug heute (kWh)', daily_export: 'Einspeisung heute (kWh)',
    power_import: 'oder getrennt: Bezug aus dem Netz (Sensor, W)', power_export: 'oder getrennt: Einspeisung ins Netz (Sensor, W)', power_charge: 'oder getrennt: Ladeleistung (Sensor)', power_discharge: 'oder getrennt: Entladeleistung (Sensor)', power: 'Sensor Lade-/Entladeleistung', soc: 'Sensor Ladestand (%)', capacity_kwh: 'Kapazität (kWh)',
    reserve_soc: 'Entladegrenze (Sensor oder Helfer, %)', max_soc: 'Maximalladung (Sensor oder Helfer, %)', groups_lines: 'Linien zu den Verbrauchern', hide_rest: 'Kachel "Nicht erfasst" ausblenden', hide_zero_groups: 'Ruhende Gruppen ausblenden (leer = wie oben)', hide_zero_consumers: 'Ruhende Einzelverbraucher und Geräte in Gruppen ausblenden (leer = wie oben)', hide_zero: 'Ruhende Verbraucher ausblenden (unter „Aktiv ab“)', hide_zero_delay: 'Ausblenden erst nach (Sekunden, Standard 30)', show_rest: 'Kachel "Nicht erfasst" auch bei einzelnen Verbrauchern ohne Gruppen zeigen', add_to_home: 'Hausverbrauch enthält die zweite Anlage nicht', rest_min: 'Kachel "Nicht erfasst" erst ab (%)', consumers_top: 'Nur die größten Verbraucher zeigen (Anzahl)', text_size: 'Textgröße', reserve_pct: 'oder feste Entladegrenze (%)', max_pct: 'oder feste Maximalladung (%)', soc_display: 'Ladestand anzeigen als', tap: 'Klick auf die Batterie-Kachel öffnet',
    power_out: 'Ausgangsleistung ins Haus (Sensor, nur für Speicher mit angeschlossenen Modulen, z. B. Anker Solarbank „AC-Hausabgabe“)', pv_to_battery: 'Solar läuft durch den Speicher (z. B. Marstek B2500, Anker Solarbank)',
    feed_in_via_home: 'Einspeisung über das Haus zeigen (3D, statt direkter Linie zum Netz)',
    temp: 'Temperatur (Sensor, optional)', daily_charge: 'Geladen heute (kWh)', daily_discharge: 'Entladen heute (kWh)', behind_meter: 'Speicher hinter dem Zähler (zählt wie ein Gerät im Haus)',
    grid_price: 'Strompreis Bezug (Sensor, pro kWh)', feed_in: 'Einspeisevergütung (Sensor, pro kWh)', grid_price_ct: 'oder fester Strompreis (Cent pro kWh)', grid_price_times: 'Preise nach Uhrzeit (Liste, siehe Assistent)', theme: 'Farbschema', language: 'Sprache der Karte / Мова', fuel: 'Brennstoff', big_value: 'Große Zahl der Batterie-Kachel (nur mit „Solar läuft durch den Speicher“)', self_consumption: 'Eigenbedarf des Speichers (Sensor, optional)', kwh_per_l: 'kWh je Liter (nur Öl, Standard 10)', no_name: 'Ohne Namen (nur der Wert)', accent: 'Akzentfarbe (z. B. 34,197,94 oder #22c55e)', feed_in_ct: 'oder feste Einspeisevergütung (Cent pro kWh)',
    daily_from_total: 'Tageswerte aus Gesamtzählern berechnen (wie das Energie-Dashboard)', show_clock: 'Uhr anzeigen', trend: 'Live-Linie über dem Haus (Minuten)', price_chart: 'Strompreis je Stunde als Balken (aus dem Preis-Sensor)', price_chart_under_weather: 'Strompreis-Balken direkt unter dem Wetter', price_chart_interval: 'Strompreis-Balken: Raster', price_chart_tibber: 'Strompreise für heute und morgen von Tibber holen (tibber.get_prices)', update_interval: 'Aktualisierung höchstens alle … Sekunden', compact_forecast: 'Prognose heute: in der Solar-Kachel (Kurzansicht)', show_cost_rate: 'Kosten und Erlös pro Stunde anzeigen (Haus und Netz)', forecast_swap: 'Prognose heute: unten neben morgen und übermorgen (ausführliche Ansicht)', why: 'Warum?-Erklärung (? an Netz, Solar und Batterie)', to_battery: 'Läuft durch Speicher Nr. (0 = direkt ins Haus)', power_in: 'AC-Ladung aus dem Haus (Sensor, nur mit „Läuft durch Speicher“)', label_size: 'Größe der Beschriftungen (nur kleine Texte, Zahl z. B. 1,5)', home_size: 'Größe der Zahl über dem Haus (Faktor, z. B. 1,5)', home_label_size: 'Größe von „Hausverbrauch“ unter der Zahl (Faktor)', home_percentage_size: 'Größe der Prozente über der Zahl (Faktor)', kwp: 'Anlagenleistung (kWp): zeigt die aktuelle Erzeugung in % davon', extra: 'Zusatzwerte', alarm: 'Alarm (Sensor, schaltet die Kachel rot)', unit: 'Einheit (optional)', warn_above: 'Warnung ab (Wert wird gelb)', warn_below: 'Warnung unter (Wert wird gelb)', grid_import: 'Netzbezug', grid_export: 'Einspeisung', battery: 'Batterie (Ruhezustand)', battery_charge: 'Batterie lädt', battery_discharge: 'Batterie entlädt', size: 'Größe der Kachel', weather: 'Wetter (Entität, zeigt das Himmelsband)', sky_band: 'Farbiges Himmelsband', home_color: 'Farbe der Zahl beim Haus', home_icon_color: 'Farbe des Haus-Symbols', grid_side: 'Netz-Kachel: Seite', pv2_side: 'Zweite Solaranlage (PV 2): Seite', show_share: 'Verbraucher: Anteil am Hausverbrauch in % anzeigen', secondary_position: 'Verbraucher: Zusatzwert und Kosten pro Stunde', show_soc: 'Batterie: Ladestand in % neben der Leistung anzeigen', style: 'Darstellung', house_style: 'Haus in der 3D-Ansicht', compact: 'Kurzansicht (kompakt)', watt_only: 'Leistung immer in Watt (nie kW)', animations: 'Animationen', groups_columns: 'Gruppen pro Reihe (leer = alle nebeneinander)', on_w: 'Aktiv ab (W, Standard 10)', fit_screen: 'Auf Bildschirmhöhe skalieren',
    roof_color: 'Dachfarbe in der 3D-Ansicht', consumer_groups_sort: 'Reihenfolge der Geräte in Gruppen', consumer_groups_limit: 'Geräte je Gruppe nach Leistung begrenzen (0 = alle)', decimals: 'Nachkommastellen bei kWh (leer = automatisch)',
    nav_path: 'Weiter-Schaltfläche: Pfad (z. B. /lovelace/geraete)', nav_label: 'Weiter-Schaltfläche: Text',
    secondary: 'Zusatzwert (Sensor, z. B. Temperatur)', secondary_name: 'Name vor dem Zusatzwert (z. B. SoC eAuto)', rest_name: 'Gruppe: Name der Zeile Rest (nur mit Gesamtsensor)', color: 'Farbe (z. B. #a78bfa)', image: 'Logo (Bild-URL, ersetzt das Symbol)',
  };

  const COUPLING = [{ value: 'ac', label: 'AC: Einspeisung in die Hausverteilung (Standard)' }, { value: 'dc', label: 'DC: PV am MPPT-Eingang oder nur MPPT-Ausgang' }];
  const HYBRID_GRID = [{ value: 'home', label: 'Netzzähler an der Hausverteilung (Standard)' }, { value: 'inverter', label: 'Netz am Wechselrichter (noch nicht unterstützt)' }];
  const HYBRID_ROLES = [
    { value:'pv',label:'PV-Anlage 1' }, { value:'pv2',label:'PV-Anlage 2' }, { value:'grid',label:'Netz' }, { value:'battery',label:'Batterie' },
    { value:'home',label:'Haus' }, { value:'ac',label:'Wechselrichter AC' }, { value:'dc',label:'Wechselrichter DC' }, { value:'mppt',label:'MPPT-Ausgang' }
  ];
  const couplingField = () => ({ name:'coupling', label:'PV-Kopplung (nur mit AC/DC-Hybrid)', selector:{ select:{ mode:'dropdown', options:COUPLING } } });
  // Ohne eingetragene Hybrid-Einstellungen darf ha-form keinen leeren Opt-in-Block erzeugen.
  const hybridFromData = (config) => {
    if (!config || !Object.prototype.hasOwnProperty.call(config, 'inverter')) return config;
    const inv = config.inverter;
    if (inv != null && (typeof inv !== 'object' || Array.isArray(inv))) return config;
    const next = Object.assign({}, inv);
    ['entity','grid','dc_entity','mppt_entity','calculated'].forEach(k => { if (next[k] == null || next[k] === '') delete next[k]; });
    // Die Vorgabe true ist implizit; ein leeres Formular aktiviert den Hybridmodus nicht.
    if (next.show_ac_value !== false) delete next.show_ac_value;
    const meaningful = Object.values(next).some(v => v !== null && v !== undefined && v !== '' && v !== false && !(Array.isArray(v) && !v.length));
    const c = Object.assign({}, config);
    if (meaningful) c.inverter = next; else delete c.inverter;
    return c;
  };
  const inverterFields = () => [
    Object.assign(ent('entity', ['sensor']), { label:'AC-Leistung des Wechselrichters (positiv: Abgabe an Hausverteilung)' }),
    { name:'grid',label:'Anschluss des Netzzählers',selector:{ select:{ mode:'dropdown',options:HYBRID_GRID } } },
    Object.assign(ent('dc_entity',['sensor']),{label:'DC-Leistung des Wechselrichters (positiv: Aufnahme aus DC-Schiene)'}),
    Object.assign(ent('mppt_entity',['sensor']),{label:'MPPT-Ausgangsleistung zur DC-Schiene (optional)'}),
    Object.assign(bool('invert'),{label:'Vorzeichen Wechselrichter AC umkehren'}),
    Object.assign(bool('dc_invert'),{label:'Vorzeichen Wechselrichter DC umkehren'}),
    Object.assign(bool('mppt_invert'),{label:'Vorzeichen MPPT-Ausgang umkehren'}),
    Object.assign(bool('show_ac_value',true),{label:'AC-Wechselrichterleistung auf der Linie anzeigen'}),
    { name:'calculated',label:'Berechnete Messwerte (optional)',selector:{ select:{ multiple:true,mode:'dropdown',options:HYBRID_ROLES } } },
  ];

  const BIGV = [{ value: 'auto', label: 'Akkuleistung (Standard)' }, { value: 'out', label: 'Ausgang ins Haus (bei Durchleitung und Entladung)' }];
  const PV_VIA = [{ value: 'aus', label: 'Aus: Solar speist das Haus (Standard)' }, { value: 'direkt', label: 'Direkt: Solar läuft durch den Speicher (braucht die Ausgangsleistung)' }];
  const PV2SIDE = [{ value: 'left', label: 'Links, unter Solar (Standard)' }, { value: 'right', label: 'Rechts über Netz / Batterie' }];
  const GRIDSIDE = [{ value: 'left', label: 'Links, unter Solar (Standard)' }, { value: 'right', label: 'Rechts neben dem Haus (spart Höhe)' }];
  const HOMEICO = [{ value: 'standard', label: 'Standard (Türkis)' }, { value: 'autarkie', label: 'Nach Autarkie (grün bei 100 %, gelb ab 50 %, sonst rot)' }];
  const HOMECOL = [{ value: 'standard', label: 'Standard (Türkis)' }, { value: 'source', label: 'Farbe der größten Quelle (PV gelb, Speicher blau, Netz rot)' }];
  const STYLE = [{ value: 'flach', label: 'Flach: Kacheln und Ring (Standard)' }, { value: '3d', label: '3D: Haus, Solar, Netz und Speicher als Objekte' }];
  const HOUSE = [{ value: 'sattel', label: 'Satteldach (Standard)' }, { value: 'flach', label: 'Flachdach' }];
  const COMPACT = [{ value: 'aus', label: 'Aus: ausführliche Ansicht (Standard)' }, { value: 'auto', label: 'Nur auf dem Handy' }, { value: 'immer', label: 'Immer' }, { value: 'info', label: 'Immer, mit Zusatzinfos (Tablet)' }];

  // Listen als Platzhalter-Abschnitte "0", "1", ...: Home Assistant speichert sie als Objekt, die Karte macht daraus wieder eine Liste
  const extraFields = () => [ent('entity', ['sensor', 'binary_sensor', 'input_number', 'number']), txt('name'), txt('unit'), numb('decimals', 0, 4, 1), numb('warn_above', -1000000, 1000000, 0.1), numb('warn_below', -1000000, 1000000, 0.1), bool('no_name')];
  // Schnell öffnen: nur belegte Plätze und ein freier, nicht alle bis zum Maximum (bei 30 Verbrauchern und 10 Gruppen mit je 10 Geräten waren es über tausend Felder)
  const filled = (o) => !!o && typeof o === 'object' && Object.keys(o).some((k) => { const v = o[k]; return v !== undefined && v !== null && v !== '' && !(typeof v === 'object' && !Object.keys(v).length); });
  const asList = (v) => (Array.isArray(v) ? v : (v && typeof v === 'object' ? Object.keys(v).filter((k) => /^\d+$/.test(k)).sort((a, b) => a - b).reduce((a, k) => { a[+k] = v[k]; return a; }, []) : []));
  const slots = (n, titleOf, schemaOf, list) => {
    const L = asList(list);
    let last = -1;
    L.forEach((x, i) => { if (filled(x)) last = i; });
    const cnt = list === undefined ? n : Math.min(n, last + 2);
    return Array.from({ length: cnt }, (_, i) => sec(String(i), titleOf(i + 1), schemaOf(i, L[i] || {})));
  };
  const at = (o, k) => (o && typeof o === 'object' ? o[k] : undefined);
  const consumerFields = () => [ent('entity', ['sensor']), bool('invert', false), entm('minus', ['sensor']), entm('plus', ['sensor']), ent('daily', ['sensor']), txt('daily_name'), bool('daily_from_home', false), ent('price', ['sensor', 'input_number', 'number']), numb('price_ct', 0, 200, 0.01), { name: 'secondary_mode', selector: { select: { mode: 'dropdown', options: [{ value: 'zahl', label: 'Zahl (Standard)' }, { value: 'status', label: 'Status: EIN, AUS oder Unbekannt' }] } } }, txt('name'), { name: 'icon', selector: { icon: {} } }, txt('image'), txt('color'), ent('secondary', ['sensor']), txt('secondary_name'), numb('on_w', 0, 100000, 1), { name: 'size', selector: { select: { mode: 'dropdown', options: [{ value: 'normal', label: 'Normal (Standard)' }, { value: 'mittel', label: 'Mittel (eine Spalte, größere Zahl)' }, { value: 'gross', label: 'Groß (breite Kachel mit großer Zahl)' }] } } }, entm('controls', ['select', 'input_select', 'number', 'input_number', 'switch', 'input_boolean', 'button', 'input_button']), ent('tap_entity')];
  const itemFields = () => [ent('entity', ['sensor']), bool('invert', false), entm('minus', ['sensor']), entm('plus', ['sensor']), txt('name'), ent('secondary', ['sensor']), txt('secondary_name'), numb('on_w', 0, 100000, 1)];
  const groupFields = (i, g) => [
    txt('name'), { name: 'icon', selector: { icon: {} } }, txt('image'), txt('color'), numb('on_w', 0, 100000, 1), ent('entity', ['sensor']), txt('rest_name'),
    sec('items', 'Verbraucher der Gruppe', slots(10, (n) => `Verbraucher ${n}`, itemFields, at(g, 'items'))),
  ];

  // Weitere Speicher (ab dem zweiten): jeder mit eigener Kachel
  // #247 (Markus): Aktion beim Antippen der Kachel, wie bei den Standardkarten. Leer = wie bisher
  const tapF = () => ({ name: 'tap_action', label: 'Beim Antippen (leer = wie bisher: Verlauf)', selector: { ui_action: {} } });
  const batteryFields = (i, b) => [
    tapF(), txt('name'), ent('power', ['sensor']), ent('power_charge', ['sensor']), ent('power_discharge', ['sensor']), ent('soc', ['sensor']), bool('invert', false),
    numb('capacity_kwh', 0, 200, 0.1), numb('reserve_pct', 0, 100, 1), numb('max_pct', 0, 100, 1), ent('power_out', ['sensor']), ent('power_in', ['sensor']), ent('temp', ['sensor']),
    ent('daily_charge', ['sensor']), ent('daily_discharge', ['sensor']), bool('behind_meter', false), bool('feed_in_via_home', false), { name: 'big_value', selector: { select: { mode: 'dropdown', options: BIGV } } }, ent('self_consumption', ['sensor']),
    sec('extra', 'Zusatzwerte (bis zu 6)', slots(6, (n) => `Zusatzwert ${n}`, extraFields, at(b, 'extra'))), ent('alarm', ['sensor', 'binary_sensor']),
  ];

  // Ein Paket ist Teil desselben Speichers. Die Shunt-Sensoren bleiben direkt unter battery.
  const cellSlots = (cells) => {
    const keys=Object.keys(cells||{}).filter(k=>/^(0|[1-9]\d*)$/.test(k)&&Number.isSafeInteger(Number(k)+1));
    let next=0;while(keys.includes(String(next))&&filled(cells[next]))next++;
    if(!keys.includes(String(next)))keys.push(String(next));
    return keys.sort((a,b)=>Number(a)-Number(b)).map(k=>sec(k,WD.ed('Zelle')+' '+(Number(k)+1),[Object.assign(ent('entity',['sensor']),{label:'Zellspannung (Sensor)'})]));
  };
  const packageFields = (m) => [
    txt('name'), ent('soc', ['sensor']), ent('power', ['sensor']), bool('invert'),
    ent('power_charge', ['sensor']), ent('power_discharge', ['sensor']),
    { name:'capacity_kwh', selector:{ number:{ min:0, step:'any', mode:'box' } } },
    ent('temp', ['sensor']), ent('daily_charge', ['sensor']), ent('daily_discharge', ['sensor']),
    ent('alarm', ['sensor','binary_sensor']),
    sec('cell_voltages','Zellspannungen',cellSlots(m.cell_voltages)),
    sec('extra', 'Zusatzwerte (bis zu 6)', slots(6, n => `Zusatzwert ${n}`, extraFields, m.extra || [])),
  ];
  const packageRows = modules => Object.keys(modules || {}).filter(k => /^(0|[1-9]\d*)$/.test(k) && filled(modules[k])).sort((a,b) => a-b);
  const packageData = (m) => {
    const data = JSON.parse(JSON.stringify(m || {}));
    if (data.alarm && typeof data.alarm === 'object') data.alarm = data.alarm.entity;
    if (data.extra && typeof data.extra === 'object') {
      for (const k of Object.keys(data.extra)) {
        if (typeof data.extra[k] === 'string') data.extra[k] = { entity:data.extra[k] };
      }
    }
    if(data.cell_voltages&&typeof data.cell_voltages==='object'){
      for(const k of Object.keys(data.cell_voltages))if(typeof data.cell_voltages[k]==='string')data.cell_voltages[k]={entity:data.cell_voltages[k]};
    }
    return data;
  };

  function changePackage(config, key, data) {
    const battery = { ...config.battery };
    const original = battery.modules || [];
    const modules = Array.isArray(original) ? original.slice() : { ...original };
    if (data === null) {
      // Indizes beibehalten, damit nachfolgende BMS ihre Zuordnung behalten.
      delete modules[key];
      if (Array.isArray(modules)) while (modules.length && modules[modules.length-1] == null) modules.pop();
      if (Object.keys(modules).some(k => modules[k] != null)) battery.modules = modules;
      else delete battery.modules;
      return { config:{ ...config, battery } };
    }
    const previous = original[key] || {};
    const item = { ...previous };
    for (const {name} of packageFields(data)) {
      const v = data[name];
      if (v == null || v === '') delete item[name];
      else if (name === 'alarm' && previous.alarm && typeof previous.alarm === 'object') item.alarm = { ...previous.alarm, entity:v };
      else if (name === 'extra' && JSON.stringify(v) === JSON.stringify(packageData(previous).extra)) item.extra = previous.extra;
      else if(name==='cell_voltages'){
        if(JSON.stringify(v)===JSON.stringify(packageData(previous).cell_voltages))item.cell_voltages=previous.cell_voltages;
        else {
          const cells=Object.fromEntries(Object.entries(v||{}).filter(([,x])=>typeof x==='string'?x:x?.entity).map(([k,x])=>[k,typeof x==='string'?x:x.entity]));
          if(Object.keys(cells).length)item.cell_voltages=cells;else delete item.cell_voltages;
        }
      }
      else item[name] = v;
    }
    if (item.power && (item.power_charge || item.power_discharge) || !!item.power_charge !== !!item.power_discharge) {
      return { error:'Wähle einen gemeinsamen Leistungssensor oder beide getrennten Sensoren für Laden und Entladen.' };
    }
    if (item.capacity_kwh != null && !(Number(item.capacity_kwh) > 0)) return { error:'Die Kapazität muss größer als null sein.' };
    modules[key] = item;
    battery.modules = modules;
    const candidate = { ...config, battery };
    const bank = WD.flowHybrid.normalizeBatteryBank(battery);
    const result = WD.flowHybrid.normalize(candidate);
    if ((result.issues || []).some(k => k.includes('duplicate'))) return { error:'Dieser Leistungssensor wird bereits verwendet.' };
    if (bank.mode === 'invalid' || result.mode === 'invalid') return { error:'Bitte prüfe die Sensoren der Akkupakete und des Gesamtspeichers.' };
    if (!bank.modules?.some(m => m.index === Number(key))) return { error:'Wähle mindestens einen Sensor für das Akkupaket.' };
    if (result.mode !== 'hybrid') return { error:'Akkupakete benötigen die normale Hybridansicht mit Netzzähler am Haus.' };
    return { config:candidate };
  }

  function packageEditor(root, api) {
    const tr = WD.ed;
    const panel = document.createElement('details');
    panel.dataset.hyPackages = '';
    panel.style.cssText = 'border:1px solid var(--divider-color,#888);border-radius:12px;padding:12px;margin:0 0 12px;overflow-wrap:anywhere';
    const summary = document.createElement('summary');
    summary.style.cssText = 'cursor:pointer;font-weight:600';
    const hint = document.createElement('p');
    hint.textContent = tr('Die gemeinsamen Messwerte des Shunts bleiben unter „Batterie“. Hier wählst du die Sensoren der einzelnen Akkupakete.');
    const body = document.createElement('div');
    panel.append(summary, hint, body);
    root.appendChild(panel);
    panel.open = !!root._packagesOpen;
    panel.addEventListener('toggle', () => { if (panel.isConnected) root._packagesOpen = panel.open; });
    const button = (parent, text, action, fn) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.packageAction = action;
      b.textContent = tr(text);
      b.style.cssText = 'font:inherit;cursor:pointer;padding:9px 12px;border:1px solid var(--divider-color,#888);border-radius:9px;color:var(--primary-text-color,inherit);background:var(--secondary-background-color,transparent);margin:4px 4px 4px 0;max-width:100%';
      b.addEventListener('click', fn);
      parent.appendChild(b);
      return b;
    };
    let active = null;
    const commit = (key, data, error) => {
      const result = changePackage(api.config(), key, data);
      if (result.error) { error.textContent = tr(result.error); return; }
      root._packagesOpen = true;
      api.emit(result.config);
    };
    const show = () => {
      active = null;
      body.replaceChildren();
      const modules = api.config().battery?.modules || [];
      const keys = packageRows(modules);
      summary.textContent = tr('Akkupakete') + ' (' + keys.length + ')';
      for (const key of keys) {
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;align-items:center;flex-wrap:wrap;gap:4px;border-top:1px solid var(--divider-color,#888);padding:4px 0';
        row.dataset.packageIndex = key;
        const label = document.createElement('strong');
        label.style.cssText = 'flex:1 1 120px;min-width:0';
        label.textContent = modules[key].name || tr('Akkupaket') + ' ' + (Number(key)+1);
        row.appendChild(label);
        button(row, 'Bearbeiten', 'edit', () => edit(key));
        button(row, 'Entfernen', 'remove', () => {
          body.replaceChildren();
          const msg = document.createElement('p');
          msg.textContent = tr('Akkupaket entfernen?') + ' ' + label.textContent;
          body.appendChild(msg);
          button(body, 'Abbrechen', 'cancel', show).focus();
          button(body, 'Entfernen', 'confirm', () => commit(key, null));
        });
        body.appendChild(row);
      }
      button(body, 'Akkupaket hinzufügen', 'add', () => {
        let k = 0;
        while (modules[k] != null) k++;
        edit(String(k));
      });
    };
    const edit = async key => {
      const data = packageData(api.config().battery?.modules?.[key]);
      if (!(await WD.ensureForm()) || !body.isConnected) return;
      body.replaceChildren();
      const title = document.createElement('strong');
      title.textContent = tr('Akkupaket') + ' ' + (Number(key)+1);
      const form = document.createElement('ha-form');
      active = form;
      form.dataset.packageIndex = key;
      form.hass = api.hass();
      form.schema = WD.trSchema(packageFields(data));
      form.data = data;
      form.computeLabel = s => tr(s.label || LABELS[s.name] || s.title || s.name);
      const error = document.createElement('div');
      error.setAttribute('role','alert');
      error.style.color = 'var(--error-color,#c33)';
      form.addEventListener('value-changed', ev => {
        ev.stopPropagation();
        error.textContent = '';
        form.data = ev.detail.value;
        const extras = form.schema.find(s => s.name === 'extra');
        const next = packageFields(form.data);
        const names=s=>JSON.stringify(s?.schema.map(x=>x.name));
        if (extras.schema.length !== next.find(s => s.name === 'extra').schema.length ||
          names(form.schema.find(s=>s.name==='cell_voltages'))!==names(next.find(s=>s.name==='cell_voltages'))) form.schema = WD.trSchema(next);
      });
      body.append(title, form, error);
      button(body, 'Übernehmen', 'apply', () => commit(key, form.data, error));
      button(body, 'Abbrechen', 'cancel', show);
    };
    show();
    return () => {
      panel.hidden = !api.config().inverter?.entity;
      if (active) active.hass = api.hass();
    };
  }

  WD.flowForm = (c = {}) => ({
    dynamic: true,
    schema: [
      txt('title'),
      sec('pv', 'Solar', [tapF(), couplingField(),sec('strings', 'Einzelne Strings (bis zu 8, mit Name und Leistung)', slots(8, (n) => `String ${n}`, () => [ent('entity', ['sensor']), txt('name')], at(c.pv, 'strings'))), numb('kwp', 0, 1000, 0.01), bool('show_wkwp', false), bool('show_split', true), sec('extra', 'Zusatzwerte (bis zu 6, z. B. Spannung, Strom, Temperatur)', slots(6, (n) => `Zusatzwert ${n}`, extraFields, at(c.pv, 'extra'))), ent('alarm', ['sensor', 'binary_sensor']), ent('entity', ['sensor']), txt('name'), bool('invert', false), ent('daily', ['sensor']), bool('daily_ac', false), bool('feed_in_via_home', false), ent('forecast', ['sensor']), ent('forecast_tomorrow', ['sensor']), ent('forecast_day_after', ['sensor'])]),
      sec('pv2', 'Zweite Solaranlage (z. B. Balkonkraftwerk)', [tapF(), couplingField(), bool('invert', false),sec('strings', 'Einzelne Strings (bis zu 8, mit Name und Leistung)', slots(8, (n) => `String ${n}`, () => [ent('entity', ['sensor']), txt('name')], at(c.pv2, 'strings'))), numb('kwp', 0, 1000, 0.01), bool('show_wkwp', false), bool('show_split', true), numb('to_battery', 0, 6, 1), sec('extra', 'Zusatzwerte (bis zu 6, z. B. Spannung, Strom, Temperatur)', slots(6, (n) => `Zusatzwert ${n}`, extraFields, at(c.pv2, 'extra'))), ent('alarm', ['sensor', 'binary_sensor']), ent('entity', ['sensor']), txt('name'), ent('daily', ['sensor']), ent('forecast', ['sensor']), ent('forecast_tomorrow', ['sensor']), ent('forecast_day_after', ['sensor']), bool('feed_in_via_home', false), bool('add_to_home', false)]),
      sec('inverter', 'AC/DC-Hybrid (optional)', inverterFields()),
      sec('grid', 'Netz', [tapF(), sec('extra', 'Zusatzwerte (bis zu 6, z. B. Spannung, Strom, Temperatur)', slots(6, (n) => `Zusatzwert ${n}`, extraFields, at(c.grid, 'extra'))), ent('alarm', ['sensor', 'binary_sensor']), ent('entity', ['sensor']), ent('power_import', ['sensor']), ent('power_export', ['sensor']), txt('name'), bool('invert', false), ent('daily_import', ['sensor']), ent('daily_export', ['sensor']), bool('show_daily', false), Object.assign(bool('daily_tiles', true), { label: 'Bezug und Einspeisung heute auch unten als Kacheln' }), Object.assign(txt('main_name'), { label: 'Name des Hauptzählers (nur mit zweitem Zähler in der Netz-Kachel)' }), Object.assign(numb('deadband_w', 0, 5000, 10), { label: 'Totband in W (kleine Werte um 0 als 0 W anzeigen)' }), ent('co2_intensity', ['sensor']), ent('co2_fossil', ['sensor'])]),
      sec('grid2', 'Zweiter Netzzähler (z. B. Wärmepumpe mit eigenem Zähler)', [ent('entity', ['sensor']), txt('name'), { name: 'placement', label: 'Anzeige', selector: { select: { mode: 'dropdown', options: [{ value: 'consumers', label: 'Als Kachel bei den Verbrauchern (Standard)' }, { value: 'grid', label: 'Als Zeile in der Netz-Kachel' }] } } }, ent('price', ['sensor', 'input_number', 'number']), numb('price_ct', 0, 200, 0.01)]),
      sec('battery', 'Batterie', [tapF(), 
        Object.assign(bool('modules_compact',false),{label:'Akkupakete am Handy kompakt (nur Hybrid)'}),
        { name: 'big_value', selector: { select: { mode: 'dropdown', options: BIGV } } }, ent('self_consumption', ['sensor']),
        sec('extra', 'Zusatzwerte (bis zu 6, z. B. Spannung, Strom, Temperatur)', slots(6, (n) => `Zusatzwert ${n}`, extraFields, at(c.battery, 'extra'))), ent('alarm', ['sensor', 'binary_sensor']), ent('power', ['sensor']), ent('power_charge', ['sensor']), ent('power_discharge', ['sensor']), ent('power_out', ['sensor']), ent('power_in', ['sensor']), ent('soc', ['sensor']), txt('name'), bool('invert', false),
        numb('capacity_kwh', 0, 200, 0.1), ent('reserve_soc', ['sensor', 'number', 'input_number']), numb('reserve_pct', 0, 100, 1),
        ent('max_soc', ['sensor', 'number', 'input_number']), numb('max_pct', 0, 100, 1),
        { name: 'tap', selector: { select: { mode: 'dropdown', options: [{ value: 'power', label: 'Verlauf der Lade-/Entladeleistung (Standard)' }, { value: 'soc', label: 'Verlauf des Ladestands in %' }] } } },
      { name: 'soc_display', selector: { select: { mode: 'dropdown', options: [{ value: 'brutto', label: 'Ladestand der Batterie (Standard)' }, { value: 'nutzbar', label: 'Nutzbarer Anteil (0 % = Entladegrenze)' }] } } },
        ent('temp', ['sensor']), ent('daily_charge', ['sensor']), ent('daily_discharge', ['sensor']), bool('behind_meter', false), bool('feed_in_via_home', false),
      ]),
      { name: 'pv_to_battery', selector: { select: { mode: 'dropdown', options: PV_VIA } } },
      ...(!c.inverter?.entity || asList(c.batteries).some(filled) ? [
        sec('batteries', 'Weitere Speicher (2. bis 5.)', slots(4, (n) => `Speicher ${n + 1}`, batteryFields, c.batteries || [])),
      ] : []),
      sec('home', 'Haus (optional)', [tapF(), ent('entity', ['sensor']), txt('name'), ent('daily', ['sensor'])]),
      sec('generator', 'Generator / Notstromaggregat (eigene Kachel rechts)', [tapF(), ent('entity', ['sensor']), txt('name'), { name: 'icon', selector: { icon: {} } }, ent('daily', ['sensor']), Object.assign(ent('fuel', ['sensor', 'input_number', 'number']), { label: 'Tankfüllstand (%)' }), Object.assign(bool('hide_zero', false), { label: 'Ausblenden, solange er nichts liefert' }), Object.assign(bool('add_to_home', false), { label: 'Zum berechneten Hausverbrauch zählen' }), bool('invert', false), sec('extra', 'Zusatzwerte (bis zu 6, z. B. Spannung, Strom, Scheinleistung)', slots(6, (n) => `Zusatzwert ${n}`, extraFields, at(c.generator, 'extra'))), ent('alarm', ['sensor', 'binary_sensor'])]),
      sec('gas', 'Heizung: Gas, Öl oder Wärmepumpe (eigene Kachel, zählt nicht zum Strom)', [tapF(), { name: 'fuel', selector: { select: { mode: 'dropdown', options: [{ value: 'gas', label: 'Gas (Standard)' }, { value: 'oil', label: 'Öl (Anzeige in Litern)' }, { value: 'heatpump', label: 'Wärmepumpe (Außengerät in 3D, Werte in kWh)' }] } } }, { name: 'status', label: 'Zustand der Heizung (optional, z. B. Heizen, Warmwasser, Abtauen)', selector: { entity: {} } }, numb('kwh_per_l', 0, 20, 0.01), sec('extra', 'Zusatzwerte (bis zu 3, z. B. Kesseltemperatur)', slots(3, (n) => `Zusatzwert ${n}`, extraFields, at(c.gas, 'extra'))), Object.assign(ent('entity', ['sensor']), { label: 'Leistung der Therme (W oder kW, optional)' }), txt('name'), Object.assign(ent('heating', ['sensor']), { label: 'Heizung heute (kWh oder m³)' }), Object.assign(ent('hot_water', ['sensor']), { label: 'Warmwasser heute (kWh oder m³)' }), Object.assign(ent('daily', ['sensor']), { label: 'oder nur: Gas heute gesamt (kWh oder m³)' }), Object.assign(numb('kwh_per_m3', 0, 20, 0.01), { label: 'kWh je m³ (Brennwert × Zustandszahl, nur bei m³)' }), Object.assign(numb('cost_per_unit', 0, 100, 0.001), { label: 'Preis je kWh (€, bei m³-Zählern je m³)' }), Object.assign(ent('cost_per_unit_entity', ['sensor', 'input_number']), { label: 'oder Preis aus Sensor' })]),
      sec('water', 'Wasser (eigene Kachel)', [Object.assign(ent('entity', ['sensor']), { label: 'Durchfluss (l/min oder m³/h, optional)' }), txt('name'), Object.assign(ent('daily', ['sensor']), { label: 'Wasser heute (Liter oder m³)' }), Object.assign(numb('cost_per_m3', 0, 100, 0.01), { label: 'Preis je m³ (€, fest)' }), Object.assign(ent('cost_per_m3_entity', ['sensor', 'input_number']), { label: 'oder Preis je m³ aus Sensor' })]),
      sec('water2', 'Zweiter Wasserzähler (eigene Kachel, z. B. Zisterne)', [Object.assign(ent('entity', ['sensor']), { label: 'Durchfluss (l/min oder m³/h, optional)' }), txt('name'), Object.assign(ent('daily', ['sensor']), { label: 'Wasser heute (Liter oder m³)' }), Object.assign(numb('cost_per_m3', 0, 100, 0.01), { label: 'Preis je m³ (€, fest)' }), Object.assign(ent('cost_per_m3_entity', ['sensor', 'input_number']), { label: 'oder Preis je m³ aus Sensor' })]),
      sec('water3', 'Dritter Wasserzähler (eigene Kachel)', [Object.assign(ent('entity', ['sensor']), { label: 'Durchfluss (l/min oder m³/h, optional)' }), txt('name'), Object.assign(ent('daily', ['sensor']), { label: 'Wasser heute (Liter oder m³)' }), Object.assign(numb('cost_per_m3', 0, 100, 0.01), { label: 'Preis je m³ (€, fest)' }), Object.assign(ent('cost_per_m3_entity', ['sensor', 'input_number']), { label: 'oder Preis je m³ aus Sensor' })]),
      // #84: Solarthermie (eigene Kachel unter Solar, Wärme, zählt nicht zum Strom)
      sec('solar_thermal', 'Solarthermie (eigene Kachel unter Solar, optional)', [Object.assign(ent('entity', ['sensor']), { label: 'Aktuelle Leistung (kW oder W)' }), txt('name'), { name: 'type', label: 'Kollektor', selector: { select: { mode: 'dropdown', options: [{ value: '', label: 'Standard-Symbol' }, { value: 'tube', label: 'Röhrenkollektor' }, { value: 'flat', label: 'Flachkollektor' }] } } }, Object.assign(ent('pump', ['sensor', 'binary_sensor', 'switch']), { label: 'Solarkreispumpe (an/aus)' }), Object.assign(ent('daily', ['sensor']), { label: 'Wärme heute (kWh)' }), Object.assign(ent('saved', ['sensor']), { label: 'Strom gespart heute (kWh)' }), Object.assign(ent('collector', ['sensor']), { label: 'Kollektortemperatur' }), Object.assign(ent('tank', ['sensor']), { label: 'Speicher 1: Temperatur' }), Object.assign(ent('tank2', ['sensor']), { label: 'Speicher 2: Temperatur' })]),
      sec('cars', 'E-Autos (bis zu 10): zeigen nur an, zählen nicht mit (die Wallbox zusätzlich als Verbraucher eintragen)', slots(10, (n) => `Auto ${n}`, () => [
        Object.assign(bool('tile', false), { label: 'Im Energiefluss anzeigen (große Kachel)' }),
        txt('name'), Object.assign(ent('entity', ['sensor']), { label: 'Ladeleistung (Sensor)' }),
        Object.assign(ent('soc', ['sensor']), { label: 'Ladestand (%)' }),
        Object.assign(ent('target', ['sensor', 'number', 'input_number']), { label: 'Ladeziel (%)' }),
        Object.assign(ent('status', ['sensor']), { label: 'Ladeanschluss (Status-Sensor)' }),
        Object.assign(ent('plugged', ['binary_sensor']), { label: 'Angesteckt (Ja/Nein)' }),
        Object.assign(ent('charging', ['binary_sensor']), { label: 'Lädt (Ja/Nein)' }),
        { name: 'icon', selector: { icon: {} } }, txt('color'),
      ], c.cars || [])),
      sec('consumers', 'Einzelverbraucher (bis zu 30)', slots(30, (n) => `Verbraucher ${n}`, consumerFields, c.consumers || [])),
      sec('consumer_groups', 'Gruppen (bis zu 10)', slots(10, (n) => `Gruppe ${n}`, groupFields, c.consumer_groups || [])),
      ent('grid_price', ['sensor', 'input_number']),
      numb('grid_price_ct', 0, 200, 0.1),
      { name: 'grid_price_times', selector: { object: {} } },
      ent('feed_in', ['sensor', 'input_number']),
      numb('feed_in_ct', 0, 200, 0.1),
      bool('daily_from_total', false),
      ent('weather', ['weather']),
      bool('price_chart', false),
      bool('price_chart_under_weather', false),
      { name: 'price_chart_interval', selector: { select: { mode: 'dropdown', options: [{ value: '60', label: 'Je Stunde (Standard)' }, { value: '15', label: 'Je Viertelstunde (96 Balken pro Tag)' }] } } },
      bool('price_chart_tibber', false),
      { name: 'sky_band', selector: { select: { mode: 'dropdown', options: [{ value: 'auto', label: 'Automatisch: in der Kurzansicht ausgeblendet (Standard)' }, { value: 'show', label: 'Immer zeigen' }, { value: 'hide', label: 'Nie zeigen' }] } } },
      sec('colors', 'Farben (z. B. #22c55e)', [txt('pv'), txt('grid_import'), txt('grid_export'), txt('battery'), txt('battery_charge'), txt('battery_discharge'), txt('home'), txt('text_muted'), txt('text')]),
      numb('label_size', 0.5, 4, 0.1),
      numb('home_size', 0.5, 4, 0.1),
      numb('home_label_size', 0.5, 4, 0.1),
      numb('home_percentage_size', 0.5, 4, 0.1),
      numb('trend', 15, 240, 5),
      numb('update_interval', 1, 60, 1),
      bool('why', false),
      // Banner für hohen Netzbezug und Überschuss (#126): bisher nur im YAML. Ohne Eintrag gelten die Standardwerte
      sec('grid_alert', 'Netzalarm (Banner bei hohem Netzbezug)', [Object.assign(bool('enabled', true), { label: 'Netzalarm anzeigen' }), Object.assign(numb('threshold', 0, 100000, 50), { label: 'Ab Netzbezug (W, Standard 1000, 0 = sobald Strom aus dem Netz kommt)' }), Object.assign(numb('delay', 0, 3600, 5), { label: 'Erst nach (Sekunden, Standard 120)' })]),
      sec('surplus', 'Überschuss-Banner', [Object.assign(bool('enabled', true), { label: 'Überschuss-Banner anzeigen' }), Object.assign(numb('threshold', 0, 100000, 50), { label: 'Ab Überschuss (W, Standard 1500, 0 = sobald eingespeist wird)' }), Object.assign(numb('delay', 0, 3600, 5), { label: 'Erst nach (Sekunden, Standard 60)' })]),
      bool('show_clock', true),
      bool('fit_screen', true),
      bool('watt_only', false),
      bool('hide_rest', false),
      bool('show_rest', false),
      bool('forecast_swap', false),
      bool('show_share', false),
      { name: 'secondary_position', selector: { select: { mode: 'dropdown', options: [{ value: 'side', label: 'Rechts neben dem Wert (Standard)' }, { value: 'title', label: 'Rechts in der Titelzeile' }] } } },
      bool('show_soc', false),
      bool('compact_forecast', false),
      bool('show_cost_rate', false),
      numb('consumers_top', 1, 30, 1),
      bool('hide_zero', false),
      bool('hide_zero_groups', false),
      bool('hide_zero_consumers', false),
      numb('hide_zero_delay', 0, 3600, 1),
      numb('groups_columns', 1, 12, 1),
      numb('rest_min', 0, 100, 1),
      { name: 'style', selector: { select: { mode: 'dropdown', options: STYLE } } },
      { name: 'house_style', selector: { select: { mode: 'dropdown', options: HOUSE } } },
      { name: 'home_color', selector: { select: { mode: 'dropdown', options: HOMECOL } } },
      { name: 'home_icon_color', selector: { select: { mode: 'dropdown', options: HOMEICO } } },
      { name: 'grid_side', selector: { select: { mode: 'dropdown', options: GRIDSIDE } } },
      { name: 'pv2_side', selector: { select: { mode: 'dropdown', options: PV2SIDE } } },
      { name: 'roof_color', selector: { select: { mode: 'dropdown', custom_value: true, options: [{ value: 'rot', label: 'Ziegelrot (Standard)' }, { value: 'anthrazit', label: 'Anthrazit' }, { value: 'schwarz', label: 'Schwarz' }, { value: 'grau', label: 'Grau' }, { value: 'braun', label: 'Braun' }, { value: 'gruen', label: 'Grün' }, { value: 'blau', label: 'Blau' }] } } },
      { name: 'consumer_groups_sort', selector: { select: { mode: 'dropdown', options: [{ value: 'konfiguriert', label: 'Wie eingetragen (Standard)' }, { value: 'leistung', label: 'Nach Leistung, aktive Geräte oben' }] } } },
      numb('consumer_groups_limit', 0, undefined, 1),
      numb('decimals', 0, 3, 1),
      { name: 'compact', selector: { select: { mode: 'dropdown', options: COMPACT } } },
      { name: 'text_size', selector: { select: { mode: 'dropdown', custom_value: true, options: [{ value: 'normal', label: 'Normal (Standard)' }, { value: 'gross', label: 'Groß' }, { value: 'sehr_gross', label: 'Sehr groß (für Handy und Tablet)' }, { value: '2', label: 'Doppelt (2, auch die Zahlen in den Kacheln)' }, { value: '3', label: 'Dreifach (3)' }] } } },
      { name: 'animations', selector: { select: { mode: 'dropdown', options: [{ value: 'auto', label: 'Wie am Gerät eingestellt (Standard)' }, { value: 'always', label: 'Immer, auch bei "Bewegung reduzieren"' }, { value: 'off', label: 'Aus (spart Rechenleistung, z. B. ältere Wandtablets)' }] } } },
      { name: 'groups_lines', selector: { select: { mode: 'dropdown', options: [{ value: 'direkt', label: 'Eine Linie je Gerät oder Gruppe (Standard)' }, { value: 'sammel', label: 'Eine Sammel-Linie zum ganzen Verbraucherbereich' }] } } },
      { name:'consumer_lines', label:'Verbraucherlinien (nur Hybrid)', default:'standard', selector:{select:{mode:'dropdown',options:[{value:'standard',label:'Bisherige Linienführung (Standard)'},{value:'compact',label:'Linien durch freie Rasterfugen'}]}} },
      Object.assign(bool('hybrid_compact_groups',false),{label:'Verbrauchergruppen am Handy kompakt (nur Hybrid)'}),
      { name: 'theme', selector: { select: { mode: 'dropdown', options: WD.THEME_OPTIONS } } },
      { name: 'language', selector: { select: { mode: 'dropdown', options: WD.LANG_OPTIONS } } },
      txt('nav_path'),
      txt('nav_label'),
    ],
    fromData: (data, current = c) => {
      // Das Hauptformular enthält keine Paketfelder. Beim Ändern des Shunts bleiben sie erhalten.
      const next = hybridFromData(data);
      if(!next)return next;
      // Default-Schalter sollen weder eine Opt-in-Option noch einen leeren Batterieblock erzeugen.
      const result={...next},battery=next.battery;
      if(result.consumer_lines==='standard'||result.consumer_lines==='')delete result.consumer_lines;
      if(result.hybrid_compact_groups===false)delete result.hybrid_compact_groups;
      if(battery&&battery.modules_compact===false){
        result.battery={...battery};delete result.battery.modules_compact;
        if(!Object.keys(result.battery).length)delete result.battery;
      }
      const modules = current.battery?.modules;
      return modules ? { ...result, battery:{ ...result.battery, modules } } : result;
    },
    computeLabel: (s) => s.label || LABELS[s.name] || s.title || s.name,
    computeHelper: (s) => (s.name === 'coupling' ? 'Nur im Hybridmodus: Bei DC ist der PV-Sensor die Eingangsleistung vor dem MPPT. Ohne diesen Sensor reicht MPPT-Ausgangsleistung im AC/DC-Hybrid-Abschnitt.' : s.name === 'calculated' ? 'Nur berechnete Quellen auswählen. Gemessene Werte werden bevorzugt; berechnete Werte erhalten ein ≈.' : s.name === 'show_ac_value' ? 'Nur die Zahl auf der AC-Wechselrichterlinie ausblenden. Der Sensor, der Energiefluss und der Detailwert bleiben erhalten.' : s.name === 'language' ? 'Optional. Standard: Die Karte nutzt die Sprache aus deinem Home-Assistant-Profil (Deutsch, Englisch, Niederländisch, Französisch, Finnisch oder Ukrainisch, sonst Deutsch). Hier legst du sie fest, zum Beispiel Ukrainisch. Zahlen- und Uhrzeitformat richten sich nach deinem Profil. Der Schalter oben rechts stellt die Sprache der Karte und dieses Assistenten ein.' : s.name === 'why' ? 'Optional. Zeigt an der Netz-, der Solar- und der Batterie-Kachel ein „?“. Ein Tipp erklärt in einfachem Deutsch, woher der Netzbezug oder die Einspeisung kommt, warum Solar gerade so viel oder so wenig liefert und was die Batterie gerade tut oder warum sie nichts tut. Je mehr Verbraucher in der Karte stehen, desto genauer wird die Erklärung. Nur an einer Kachel: im YAML-Editor `why: [grid]`, `why: [pv]` oder `why: [battery]`.' : s.name === 'to_battery' ? 'Für Speicher mit eigenen Solarmodulen, zum Beispiel Anker SOLIX Solarbank: PV 2 läuft durch den Speicher, nicht direkt ins Haus. Nummer des Speichers wie in den Kacheln (1 = Batterie, 2 = erster Eintrag unter Weitere Speicher …). Der Speicher braucht „Ausgangsleistung ins Haus“ (AC-Abgabe) und gilt als hinter dem Zähler.' : s.name === 'power_in' ? 'AC-Leistung, die der Speicher aus dem Hausnetz zieht (bei Anker: „Netzbezugsleistung“). Ohne Angabe gilt 0.' : s.name === 'label_size' ? 'Optional. Vergrößert nur die kleinen Texte (Namen, Zusatzwerte, Beschriftungen) und lässt die Zahlen in den Kacheln, wie sie sind. Gut, wenn die Karte auf einen Bildschirm passen soll, die Beschriftungen aber zu klein sind. Beispiel: 1,5. Gilt vor der Textgröße.' : s.name === 'text_size' ? 'Normal, Groß, Sehr groß oder eine Zahl (zum Beispiel 2 oder 1,5). Eine Zahl vergrößert auch die Zahlen in den Kacheln. Wenn die Karte dadurch zu hoch wird, schalte „Auf Bildschirmhöhe skalieren“ aus.' : s.name === 'size' ? 'Normal, Mittel (eine Spalte, größere Zahl) oder Groß (breite Kachel mit großer Zahl). Gut für Wärmepumpe und Wallbox.' : s.name === 'weather' ? 'Zeigt unter der Kopfzeile ein Band mit dem Wetter des Tages (24 Stunden), dazu Temperatur sowie Sonnenaufgang und -untergang. Die Stundenwerte brauchen eine Wetter-Integration mit Vorhersage, zum Beispiel Met.no oder Deutscher Wetterdienst. Im YAML-Editor schaltet weather: auto die erste vorhandene Wetter-Entität ein.' : s.name === 'colors' ? 'Eigene Farben als #hex (zum Beispiel #22c55e) oder r,g,b. Leere Felder behalten die Standardfarbe. Batterie lädt und Batterie entlädt lassen sich getrennt einfärben.' : s.name === 'extra' ? 'Frei wählbare Zusatzwerte in dieser Kachel, zum Beispiel Spannung, Strom und Temperatur eines Wechselrichters. Jeder Eintrag braucht einen Sensor. Name und Einheit sind optional, ohne Angabe nimmt die Karte die des Sensors. Mit Warnung ab oder Warnung unter wird der Wert gelb.' : s.name === 'alarm' ? 'Optional. Ein Sensor, der einen Fehler meldet, zum Beispiel der Alarm oder Status des Wechselrichters. Bei einem Alarm erscheint in der Kachel ein roter Hinweis. Als Alarm gilt jeder Zustand außer off, ok, normal, none, false, idle und 0. Eigene Zustände (ok oder on) stellst du im YAML-Editor ein.' : s.name === 'title' ? 'Abfallkalender und Überschussvorschläge stellst du im YAML-Editor ein. Netzalarm und Überschuss-Banner haben eigene Abschnitte weiter unten.' : s.name === 'daily_from_total' ? 'Optional. Trage bei den Tageswerten (Bezug, Einspeisung, Ertrag, Batterie) Gesamtzähler ein, auch in Wh. Die Karte rechnet den Wert von heute selbst, aus der Langzeitstatistik.' : undefined),
  });

  // Assistent: Schritte mit Sensor-Vorschlägen
  const H = (...re) => re;
  const steps = () => [
    { short: 'Solar', title: 'Solaranlage', text: 'Wähle den Sensor, der die aktuelle Erzeugung der PV-Anlage in Watt anzeigt.', fields: [
      { path: 'pv.entity', label: 'PV-Leistung', kind: 'power', hints: H(/pv|solar|photovolt|inverter|wechselrichter|erzeugung/i, /input|eingang|power|leistung/i) },
      { path: 'pv.kwp', label: 'Anlagenleistung (kWp)', kind: 'number', optional: true, step: '0.01', help: 'Optional. Zum Beispiel 9.8 für 9,8 kWp. Die Solar-Kachel zeigt dann rechts neben der Leistung in Prozent, wie viel von der Anlagenleistung gerade erzeugt wird (bei 4,9 kW und 9,8 kWp also 50 %).' },
      { path: 'pv.show_wkwp', label: 'Zusätzlich Watt je kWp anzeigen', kind: 'bool', help: 'Optional, braucht die Anlagenleistung (kWp). Zeigt in der Solar-Kachel eine Zeile mit der erzeugten Leistung je installiertem kWp.' },
      { path: 'pv.show_split', label: 'Aufteilung anzeigen (Haus, Batterie, Netz)', kind: 'bool', def: true, help: 'Optional, Standard an. Ausschalten, wenn Haus und Batterie schon eigene Kacheln haben: Dann fallen in der Solar-Kachel die Zeilen „Haus“, „Batterie“ und „Netz“ weg. Strings und Prognose bleiben.' },
      { path: 'pv.strings.0.entity', label: 'String 1: Leistung', kind: 'power', optional: true, help: 'Optional. Einzelne Strings, zum Beispiel Süd und West. Die Solar-Kachel zeigt pro String eine Zeile mit Name und Leistung. Die Gesamtleistung oben bleibt der Sensor „PV-Leistung“.' },
      { path: 'pv.strings.0.name', label: 'String 1: Name', kind: 'text', optional: true },
      { path: 'pv.strings.1.entity', label: 'String 2: Leistung', kind: 'power', optional: true },
      { path: 'pv.strings.1.name', label: 'String 2: Name', kind: 'text', optional: true },
      { path: 'pv.strings.2.entity', label: 'String 3: Leistung', kind: 'power', optional: true },
      { path: 'pv.strings.2.name', label: 'String 3: Name', kind: 'text', optional: true },
      { path: 'pv.strings.3.entity', label: 'String 4: Leistung', kind: 'power', optional: true },
      { path: 'pv.strings.3.name', label: 'String 4: Name', kind: 'text', optional: true },
      { path: 'pv.strings.4.entity', label: 'String 5: Leistung', kind: 'power', optional: true },
      { path: 'pv.strings.4.name', label: 'String 5: Name', kind: 'text', optional: true },
      { path: 'pv.strings.5.entity', label: 'String 6: Leistung', kind: 'power', optional: true },
      { path: 'pv.strings.5.name', label: 'String 6: Name', kind: 'text', optional: true },
      { path: 'pv.strings.6.entity', label: 'String 7: Leistung', kind: 'power', optional: true },
      { path: 'pv.strings.6.name', label: 'String 7: Name', kind: 'text', optional: true },
      { path: 'pv.strings.7.entity', label: 'String 8: Leistung', kind: 'power', optional: true },
      { path: 'pv.strings.7.name', label: 'String 8: Name', kind: 'text', optional: true },
      { path: 'pv.invert', label: 'Solar: Vorzeichen umkehren', kind: 'bool', help: 'Aktivieren, wenn der Zähler die Erzeugung als negativen Wert meldet.' },
      { path: 'pv.daily', label: 'Tagesertrag (kWh)', kind: 'energy', optional: true, hints: H(/tag|daily|today|heute|yield|ertrag/i, /pv|solar|inverter/i), help: 'Tageswert in kWh, der um Mitternacht auf null springt. Für "Autarkie heute" und "Haus heute" unten in der Karte. Ohne diesen Wert und "Netzbezug heute" steht dort ein Strich. Hast du nur Gesamtzähler, die nie auf null springen? Dann schalte "Tageswerte aus Gesamtzählern berechnen" ein (Schritt Solar), und trag hier den Gesamtzähler ein.' },
      { path: 'pv.daily_ac', label: 'Tagesertrag zählt ohne Batterie-Ladung', kind: 'bool', help: 'Für Hybrid-Wechselrichter, deren Tagesertrag nur die Abgabe des Wechselrichters zählt. Zeichen dafür: "Autarkie heute" steht bei 0 %, und "Haus heute" ist viel zu niedrig. Braucht "Geladen heute" und "Entladen heute" beim Speicher.' },
      { path: 'daily_from_total', label: 'Tageswerte aus Gesamtzählern berechnen', kind: 'bool', help: 'Für Zähler, die nur hochzählen und nie auf null springen (wie im Energie-Dashboard). Die Karte rechnet den Wert von heute selbst aus der Langzeitstatistik aus. Gilt für Tagesertrag, Netz, Batterie, Haus, Verbraucher, Gas und Wasser. Die Sensoren brauchen state_class total_increasing oder total.' },
      { path: 'pv.forecast', label: 'Prognose heute (kWh oder Leistung in W/kW)', kind: 'forecast', optional: true, hints: H(/forecast|prognose|solcast|production|produktion/i, /today|heute|now|jetzt/i), help: 'Eine Tagesprognose in kWh (zum Beispiel Forecast.Solar "Energie Produktion heute" oder Solcast "Prognose heute") erscheint als "Prognose heute" in kWh. Eine Leistungsprognose in W/kW zeigt "Prognose" in Watt.' },
      { path: 'pv.forecast_tomorrow', label: 'Prognose morgen (kWh)', kind: 'energy', optional: true, hints: H(/tomorrow|morgen/i, /forecast|prognose|solcast|production|produktion|ertrag/i), help: 'Erwartete Produktion für morgen, zum Beispiel von Forecast.Solar oder Solcast. Erscheint als Kachel "PV morgen" unten in der Karte.' },
      { path: 'pv.forecast_day_after', label: 'Prognose übermorgen (kWh)', kind: 'energy', optional: true, hints: H(/day.?after|d2|uebermorgen|übermorgen|day_3|day3/i), help: 'Nicht jede Integration hat diesen Wert, Forecast.Solar zum Beispiel nicht.' },
      { path: 'forecast_swap', label: 'Prognose heute: unten neben morgen und übermorgen (ausführliche Ansicht)', kind: 'bool', help: 'Optional. Dann steht unten „Prognose heute“ neben morgen und übermorgen, und der bisherige Ertrag „Solar heute“ erscheint in der Solar-Kachel. Gilt für die ausführliche Ansicht. Für die Kurzansicht gibt es den Schalter darunter. Nur mit einer Tagesprognose in kWh als Prognose (heute).' },
      { path: 'compact_forecast', label: 'Prognose heute: in der Solar-Kachel (Kurzansicht)', kind: 'bool', help: 'Optional. Gilt nur für die Kurzansicht und mit eingetragener Prognose (pv.forecast): In der Solar-Kachel steht dann eine Zeile „Prognose heute … kWh“, alle anderen Zusatzzeilen bleiben ausgeblendet. Für die ausführliche Ansicht gibt es den Schalter darüber.' },
      { path: 'show_cost_rate', label: 'Kosten und Erlös pro Stunde anzeigen (Haus und Netz)', kind: 'bool', help: 'Optional, braucht den Strompreis (grid_price oder grid_price_ct) und für den Erlös die Einspeisevergütung (feed_in oder feed_in_ct). Die Haus-Kachel zeigt den Netzanteil in Euro pro Stunde, die Netz-Kachel beim Bezug die Kosten und bei Einspeisung den Erlös, jeweils aus der Leistung mal Preis.' },
      { path: 'pv2.entity', label: 'Zweite Anlage, z. B. Balkonkraftwerk (Leistung)', kind: 'power', optional: true, hints: H(/bkw|balkon|pv2|solar2|plug|steckdose|shelly/i), help: 'Eigene Kachel und Linie. Die Bilanz (Autarkie, Eigenverbrauch, Herkunft) rechnet mit der Summe beider Anlagen.' },
      { path: 'pv2.name', label: 'Name der zweiten Anlage', kind: 'text', optional: true },
      { path: 'pv2.invert', label: 'Zweite Anlage: Vorzeichen umkehren', kind: 'bool', help: 'Aktivieren, wenn der Sensor die Erzeugung als negativen Wert meldet.' },
      { path: 'pv2.daily', label: 'Tagesertrag der zweiten Anlage (kWh)', kind: 'energy', optional: true },
      { path: 'pv2.forecast', label: 'Zweite Anlage: Prognose heute (kWh oder Leistung in W/kW)', kind: 'forecast', optional: true, help: 'Optional, wie bei der ersten Anlage. Erscheint in der Kachel der zweiten Anlage. Mit „Prognose heute“ in der Kachel „Solar heute“ unten (Prognose-Tausch) zählen beide Anlagen zusammen.' },
      { path: 'pv2.forecast_tomorrow', label: 'Zweite Anlage: Prognose morgen (kWh)', kind: 'energy', optional: true, help: 'Optional. Die Kachel „PV morgen“ unten zeigt dann die Summe beider Anlagen.' },
      { path: 'pv2.forecast_day_after', label: 'Zweite Anlage: Prognose übermorgen (kWh)', kind: 'energy', optional: true, help: 'Optional. Die Kachel „PV übermorgen“ unten zeigt dann die Summe beider Anlagen.' },
      { path: 'pv2.to_battery', label: 'Zweite Anlage läuft durch Speicher Nr.', kind: 'number', optional: true, help: 'Für Speicher mit eigenen Solarmodulen, zum Beispiel Anker SOLIX Solarbank. Nummer wie in den Kacheln: 1 = Batterie, 2 = der erste Speicher unter Weitere Speicher. Der Speicher braucht dann die Ausgangsleistung ins Haus (AC-Abgabe).' },
      { path: 'pv2.add_to_home', label: 'Hausverbrauch enthält die zweite Anlage nicht', kind: 'bool', help: 'Nur aktivieren, wenn dein Hausverbrauchs-Sensor den Ertrag der zweiten Anlage NICHT enthält. Dann addiert die Karte ihn dazu.' },
    ] },
    { short: 'Netz', title: 'Stromnetz', text: 'Der Netzsensor zeigt Bezug und Einspeisung. Wenn später Bezug als Einspeisung angezeigt wird, setze "Vorzeichen umkehren".', fields: [
      { path: 'grid.entity', label: 'Netzleistung', kind: 'power', hints: H(/grid|netz|meter|zähler|zaehler|wirkleistung|smart.?meter/i, /power|leistung/i) },
      { path: 'grid.invert', label: 'Vorzeichen umkehren', kind: 'bool', help: 'Aktivieren, wenn der Sensor bei Einspeisung positive Werte liefert.' },
      { path: 'grid.power_import', label: 'oder getrennt: Bezug aus dem Netz', kind: 'power', optional: true, hints: H(/grid|netz|meter|zähler|zaehler/i, /import|bezug|consum|purchase|buy/i), help: 'Nur wenn dein System zwei Sensoren hat (Bezug und Einspeisung, beide positiv). Dann das Feld "Netzleistung" leer lassen.' },
      { path: 'grid.power_export', label: 'oder getrennt: Einspeisung ins Netz', kind: 'power', optional: true, hints: H(/grid|netz|meter|zähler|zaehler/i, /export|einspeis|feed|sell/i) },
      { path: 'grid.daily_import', label: 'Netzbezug heute (kWh)', kind: 'energy', optional: true, hints: H(/import|bezug|verbrauch|consumption/i, /tag|daily|today|heute/i), help: 'Tageswert in kWh, der um Mitternacht auf null springt. Für "Autarkie heute" und "Haus heute" unten in der Karte. Ohne diesen Wert und den Tagesertrag der Solaranlage steht dort ein Strich. Hast du nur Gesamtzähler, die nie auf null springen? Dann schalte "Tageswerte aus Gesamtzählern berechnen" ein (Schritt Solar), und trag hier den Gesamtzähler ein.' },
      { path: 'grid.daily_export', label: 'Einspeisung heute (kWh)', kind: 'energy', optional: true, hints: H(/export|einspeis|feed/i, /tag|daily|today|heute/i) },
      { path: 'grid.co2_intensity', link: { href: 'https://www.home-assistant.io/integrations/co2signal', text: 'Anleitung: Electricity Maps' }, label: 'CO₂-Intensität (g/kWh)', kind: 'co2', optional: true, hints: H(/co2|co₂|carbon|electricity.?maps/i, /intens/i), help: 'Optional, zum Beispiel aus der Integration „Electricity Maps“. Beim Netzbezug zeigt die Netz-Kachel, wie viel CO₂ dabei pro Stunde entsteht.' },
      { path: 'grid.co2_fossil', label: 'Anteil fossiler Energie (%)', kind: 'percent', optional: true, hints: H(/fossil/i), help: 'Optional. Zeigt den fossilen Anteil im Netzstrom.' },
      { path: 'grid2.entity', label: 'Zweiter Netzzähler, z. B. Wärmepumpe (Leistung in Watt)', kind: 'power', optional: true, help: 'Nur für einen zweiten Zähler mit eigenem Tarif, der nur Strom bezieht. Er erscheint als Kachel bei den Verbrauchern, zählt zum Hausverbrauch und im Ring zum Netz. Bei drei Phasen den Summen-Sensor nehmen.' },
      { path: 'grid2.name', label: 'Name des zweiten Zählers', kind: 'text', optional: true },
      { path: 'grid2.price', label: 'Preis des zweiten Zählers (Sensor oder Helfer, pro kWh)', kind: 'price', optional: true },
      { path: 'grid2.price_ct', label: 'oder fester Preis (Cent pro kWh)', kind: 'number', optional: true, step: '0.01', help: 'Zum Beispiel 25.45. Der Preis zeigt die Kosten pro Stunde in der Kachel.' },
    ] },
    { short: 'Batterie', title: 'Batteriespeicher', text: 'Überspringen, wenn du keine Batterie hast. Sonst wähle den Sensor für Laden und Entladen aus der Liste, die Karte schlägt hier nichts automatisch vor. Wer den Schritt überspringt, sieht die Batterie nicht.', fields: [
      { path: 'battery.power', label: 'Lade-/Entladeleistung', kind: 'power', optional: true, hints: H(/batter|akku|speicher|storage/i, /lade|charge|power|leistung/i) },
      { path: 'battery.power_charge', label: 'oder getrennt: Ladeleistung', kind: 'power', optional: true, hints: H(/batter|akku|speicher|storage/i, /lade|charge|input|eingang/i), help: 'Nur wenn dein System zwei Sensoren hat (Laden und Entladen getrennt). Dann das Feld oben leer lassen.' },
      { path: 'battery.power_discharge', label: 'oder getrennt: Entladeleistung', kind: 'power', optional: true, hints: H(/batter|akku|speicher|storage/i, /entlade|discharge|output|ausgang/i) },
      { path: 'battery.soc', label: 'Ladestand (%)', kind: 'percent', optional: true, hints: H(/soc|ladestand|ladung|charge|level|batterieladung/i, /batter|akku/i) },
      { path: 'battery.reserve_soc', label: 'Entladegrenze der Batterie (Sensor oder Helfer, %)', kind: 'percent', optional: true, help: 'Bis zu diesem Ladestand wird die Batterie entladen. Viele Wechselrichter bieten dafür eine Zahl-Entität an (zum Beispiel "Entlade-Ende-Ladestand"). Die Karte zeigt die Grenze auf dem Ladebalken und rechnet die nutzbare Kapazität.', hints: H(/entlad|reserve|min.*soc|discharge.*(end|cut|limit)|ende/i, /soc|ladestand|ladung/i) },
      { path: 'battery.reserve_pct', label: 'oder feste Entladegrenze (%)', kind: 'number', optional: true, step: '1', help: 'Zum Beispiel 10, wenn die Batterie nur bis 10 % entladen wird.' },
      { path: 'battery.max_soc', label: 'Maximalladung der Batterie (Sensor oder Helfer, %)', kind: 'percent', optional: true, hints: H(/lade.*ende|max|charge.*(end|cut|limit)|ende/i, /soc|ladestand|ladung/i) },
      { path: 'battery.max_pct', label: 'oder feste Maximalladung (%)', kind: 'number', optional: true, step: '1' },
      { path: 'battery.soc_display', label: 'Ladestand anzeigen als', kind: 'choice', options: [{ value: 'brutto', label: 'Ladestand der Batterie (Standard)' }, { value: 'nutzbar', label: 'Nutzbarer Anteil (0 % = Entladegrenze)' }] },
      { path: 'battery.power_out', label: 'Speicher mit eigenen Solarmodulen (z. B. Marstek B2500, Anker Solarbank): Ausgangsleistung ins Haus', kind: 'power', optional: true, hints: H(/ausgang|output|abgabe|ac.?out|hausabgabe/i, /batter|akku|speicher|storage|b2500|marstek|solarbank|solix/i), help: 'Hängen die Solarmodule direkt am Speicher, trägst du hier die Leistung ein, die der Speicher ans Haus abgibt (bei der Anker Solarbank zum Beispiel „AC-Hausabgabe“). Danach unten Solar läuft durch den Speicher auf Direkt stellen. Als Solar-Sensor dient die Eingangsleistung der Module.' },
      { path: 'battery.power_in', label: 'Laden aus dem Netz: AC-Eingangsleistung des Speichers (z. B. Zendure SolarVault, Anker Solarbank)', kind: 'power', optional: true, hints: H(/netz|grid|ac.?ein|eingang|input|ac_input|bezug/i, /batter|akku|speicher|solarbank|solarvault|vault/i), help: 'Optional. Für Speicher mit eigenem Netz-Ladeeingang. Die Kachel zeigt dann „Laden vom Netz“ mit eigener Linie zum Speicher, und die Ladung zählt im Haus wie ein Verbraucher. Die Ladung aus den eigenen Solarmodulen bleibt unter Leistung bzw. power_charge.' },
      { path: 'pv_to_battery', label: 'Solar läuft durch den Speicher', kind: 'choice', options: PV_VIA, help: 'Nur für Speicher vor dem Wechselrichter, zum Beispiel Marstek B2500 oder Anker Solarbank. Braucht die Ausgangsleistung ins Haus (Feld darüber). Die Karte zeichnet dann Solar -> Speicher -> Haus und zeigt Durchleitung, wenn der Speicher weder lädt noch entlädt.' },
      { path: 'battery.invert', label: 'Laden und Entladen vertauschen (Vorzeichen umkehren)', kind: 'bool', help: 'Zeigt die Karte beim Laden „Entladung“ (oder umgekehrt), aktiviere das. Das gilt, wenn dein Sensor Laden negativ und Entladen positiv meldet.' },
      { path: 'battery.capacity_kwh', label: 'Kapazität (kWh)', kind: 'number', optional: true, help: 'Für die Prognose "voll um / reicht bis".' },
      { path: 'battery.temp', label: 'Temperatur', kind: 'temp', optional: true, hints: H(/batter|akku|speicher|storage|bat\d/i, /temp/i), help: 'Optional. Steht in der Kachel unter dem Ladestand.' },
      { path: 'battery.daily_charge', label: 'Geladen heute (kWh)', kind: 'energy', optional: true, hints: H(/batter|akku|speicher|storage/i, /tag|daily|today|heute/i, /geladen|lade|charge/i), help: 'Für "Autarkie heute" und "Haus heute". Ohne diese beiden Werte zählt der Batterie dort nicht als eigener Strom. Hast du nur Gesamtzähler, die nie auf null springen? Dann schalte "Tageswerte aus Gesamtzählern berechnen" ein (Schritt Solar), und trag hier den Gesamtzähler ein.' },
      { path: 'battery.daily_discharge', label: 'Entladen heute (kWh)', kind: 'energy', optional: true, hints: H(/batter|akku|speicher|storage/i, /tag|daily|today|heute/i, /entlad|discharge/i) },
      { path: 'battery.behind_meter', label: 'Speicher hinter dem Zähler', kind: 'bool', help: 'Nur für Speicher, die der Wechselrichter oder Netzzähler nicht kennt, zum Beispiel an der Steckdose. Seine Ladung zählt als Verbrauch, seine Abgabe als Quelle im Ring und im Hausverbrauch.' },
    ] },
    { short: 'Speicher', title: 'Weitere Speicher', text: 'Optional. Hast du mehr als einen Speicher, trage hier den zweiten und dritten ein, im nächsten Schritt den vierten und fünften. Jeder bekommt eine eigene Kachel, Ring und Tageswerte rechnen mit der Summe. Der erste Speicher steht im Schritt davor.', fields: [
      { path: 'batteries.0.name', label: 'Name von Speicher 2', kind: 'text', optional: true },
      { path: 'batteries.0.power', label: 'Speicher 2: Lade-/Entladeleistung', kind: 'power', optional: true, hints: H(/batter|akku|speicher|storage/i, /lade|charge|power|leistung/i), help: 'Hat dein System getrennte Sensoren für Laden und Entladen, trägst du sie unter Alle Felder ein.' },
      { path: 'batteries.0.soc', label: 'Speicher 2: Ladestand (%)', kind: 'percent', optional: true, hints: H(/soc|ladestand|ladung|charge|level/i, /batter|akku/i) },
      { path: 'batteries.0.capacity_kwh', label: 'Speicher 2: Kapazität (kWh)', kind: 'number', optional: true },
      { path: 'batteries.0.power_out', label: 'Speicher 2: Ausgangsleistung ins Haus (AC-Abgabe)', kind: 'power', optional: true, hints: H(/ac.?aus|ausgang|output|abgabe|ac_output/i, /batter|akku|speicher|solarbank/i), help: 'Nur für Speicher mit eigenen Solarmodulen (siehe „Zweite Anlage läuft durch Speicher“). Bei der Anker Solarbank: „AC-Ausgang“.' },
      { path: 'batteries.0.power_in', label: 'Speicher 2: AC-Ladung aus dem Haus', kind: 'power', optional: true, hints: H(/netzbezug|ac.?ein|eingang|input|ac_input/i, /batter|akku|speicher|solarbank/i), help: 'Optional. Leistung, die der Speicher aus dem Hausnetz zieht. Bei der Anker Solarbank: „Netzbezugsleistung“. Ohne Angabe gilt 0.' },
      { path: 'batteries.0.temp', label: 'Speicher 2: Temperatur', kind: 'temp', optional: true, hints: H(/batter|akku|speicher|storage|bat\d/i, /temp/i) },
      { path: 'batteries.0.daily_charge', label: 'Speicher 2: Geladen heute (kWh)', kind: 'energy', optional: true, hints: H(/batter|akku|speicher|storage/i, /tag|daily|today|heute/i, /geladen|lade|charge/i) },
      { path: 'batteries.0.daily_discharge', label: 'Speicher 2: Entladen heute (kWh)', kind: 'energy', optional: true, hints: H(/batter|akku|speicher|storage/i, /tag|daily|today|heute/i, /entlad|discharge/i) },
      { path: 'batteries.0.behind_meter', label: 'Speicher 2: hinter dem Zähler', kind: 'bool', help: 'Nur für Speicher, die der Wechselrichter oder Netzzähler nicht kennt, zum Beispiel an der Steckdose. Seine Ladung zählt als Verbrauch, seine Abgabe als Quelle im Ring und im Hausverbrauch.' },
      { path: 'batteries.1.name', label: 'Name von Speicher 3', kind: 'text', optional: true },
      { path: 'batteries.1.power', label: 'Speicher 3: Lade-/Entladeleistung', kind: 'power', optional: true, hints: H(/batter|akku|speicher|storage/i, /lade|charge|power|leistung/i) },
      { path: 'batteries.1.soc', label: 'Speicher 3: Ladestand (%)', kind: 'percent', optional: true, hints: H(/soc|ladestand|ladung|charge|level/i, /batter|akku/i) },
      { path: 'batteries.1.capacity_kwh', label: 'Speicher 3: Kapazität (kWh)', kind: 'number', optional: true },
      { path: 'batteries.1.temp', label: 'Speicher 3: Temperatur', kind: 'temp', optional: true, hints: H(/batter|akku|speicher|storage|bat\d/i, /temp/i) },
      { path: 'batteries.1.daily_charge', label: 'Speicher 3: Geladen heute (kWh)', kind: 'energy', optional: true, hints: H(/batter|akku|speicher|storage/i, /tag|daily|today|heute/i, /geladen|lade|charge/i) },
      { path: 'batteries.1.daily_discharge', label: 'Speicher 3: Entladen heute (kWh)', kind: 'energy', optional: true, hints: H(/batter|akku|speicher|storage/i, /tag|daily|today|heute/i, /entlad|discharge/i) },
      { path: 'batteries.1.behind_meter', label: 'Speicher 3: hinter dem Zähler', kind: 'bool', help: 'Nur für Speicher, die der Wechselrichter oder Netzzähler nicht kennt, zum Beispiel an der Steckdose. Seine Ladung zählt als Verbrauch, seine Abgabe als Quelle im Ring und im Hausverbrauch.' },
    ] },
    { short: 'Speicher 4/5', title: 'Noch mehr Speicher', text: 'Optional. Nur wenn du einen vierten oder fünften Speicher hast, zum Beispiel mehrere Solarbänke. Sonst einfach weiter. Per YAML (batteries) gehen auch mehr.', fields: [
      { path: 'batteries.2.name', label: 'Name von Speicher 4', kind: 'text', optional: true },
      { path: 'batteries.2.power', label: 'Speicher 4: Lade-/Entladeleistung', kind: 'power', optional: true, hints: H(/batter|akku|speicher|storage/i, /lade|charge|power|leistung/i) },
      { path: 'batteries.2.soc', label: 'Speicher 4: Ladestand (%)', kind: 'percent', optional: true, hints: H(/soc|ladestand|ladung|charge|level/i, /batter|akku/i) },
      { path: 'batteries.2.capacity_kwh', label: 'Speicher 4: Kapazität (kWh)', kind: 'number', optional: true },
      { path: 'batteries.2.temp', label: 'Speicher 4: Temperatur', kind: 'temp', optional: true, hints: H(/batter|akku|speicher|storage|bat\d/i, /temp/i) },
      { path: 'batteries.2.daily_charge', label: 'Speicher 4: Geladen heute (kWh)', kind: 'energy', optional: true, hints: H(/batter|akku|speicher|storage/i, /tag|daily|today|heute/i, /geladen|lade|charge/i) },
      { path: 'batteries.2.daily_discharge', label: 'Speicher 4: Entladen heute (kWh)', kind: 'energy', optional: true, hints: H(/batter|akku|speicher|storage/i, /tag|daily|today|heute/i, /entlad|discharge/i) },
      { path: 'batteries.2.behind_meter', label: 'Speicher 4: hinter dem Zähler', kind: 'bool', help: 'Nur für Speicher, die der Wechselrichter oder Netzzähler nicht kennt, zum Beispiel an der Steckdose. Seine Ladung zählt als Verbrauch, seine Abgabe als Quelle im Ring und im Hausverbrauch.' },
      { path: 'batteries.3.name', label: 'Name von Speicher 5', kind: 'text', optional: true },
      { path: 'batteries.3.power', label: 'Speicher 5: Lade-/Entladeleistung', kind: 'power', optional: true, hints: H(/batter|akku|speicher|storage/i, /lade|charge|power|leistung/i) },
      { path: 'batteries.3.soc', label: 'Speicher 5: Ladestand (%)', kind: 'percent', optional: true, hints: H(/soc|ladestand|ladung|charge|level/i, /batter|akku/i) },
      { path: 'batteries.3.capacity_kwh', label: 'Speicher 5: Kapazität (kWh)', kind: 'number', optional: true },
      { path: 'batteries.3.temp', label: 'Speicher 5: Temperatur', kind: 'temp', optional: true, hints: H(/batter|akku|speicher|storage|bat\d/i, /temp/i) },
      { path: 'batteries.3.daily_charge', label: 'Speicher 5: Geladen heute (kWh)', kind: 'energy', optional: true, hints: H(/batter|akku|speicher|storage/i, /tag|daily|today|heute/i, /geladen|lade|charge/i) },
      { path: 'batteries.3.daily_discharge', label: 'Speicher 5: Entladen heute (kWh)', kind: 'energy', optional: true, hints: H(/batter|akku|speicher|storage/i, /tag|daily|today|heute/i, /entlad|discharge/i) },
      { path: 'batteries.3.behind_meter', label: 'Speicher 5: hinter dem Zähler', kind: 'bool', help: 'Nur für Speicher, die der Wechselrichter oder Netzzähler nicht kennt, zum Beispiel an der Steckdose. Seine Ladung zählt als Verbrauch, seine Abgabe als Quelle im Ring und im Hausverbrauch.' },
    ] },
    { short: 'Haus', title: 'Hausverbrauch', text: 'Optional. Ohne Angabe wird der Verbrauch aus Solar, Netz und Batterie berechnet.', fields: [
      { path: 'home.entity', label: 'Hausverbrauch', kind: 'power', optional: true, hints: H(/haus|home|house|verbrauch|consumption|load/i) },
      { path: 'home.daily', label: 'Hausverbrauch heute (kWh)', kind: 'energy', optional: true, help: 'Optional. Ohne Angabe berechnet die Karte den Wert aus PV-Ertrag, Netzbezug, Einspeisung und Batterie heute. Hast du nur Gesamtzähler, die nie auf null springen? Dann schalte "Tageswerte aus Gesamtzählern berechnen" ein (Schritt Solar), und trag hier den Gesamtzähler ein.' },
    ] },
    { short: 'Gas/Wasser', title: 'Gas, Öl und Wasser (optional)', text: 'Eigene Kacheln mit Linie zum Haus. Sie zählen nicht zum Strom: Hausverbrauch, Ring und Autarkie bleiben gleich. Überspringen, wenn du das nicht brauchst.', fields: [
      { path: 'gas.entity', label: 'Gas: Leistung der Therme (W oder kW)', kind: 'power', optional: true, hints: H(/gas|therme|heiz|boiler|brenner/i), help: 'Optional. Dann zeigt die Kachel groß die aktuelle Leistung, und die Linie läuft nur beim Heizen. Ohne steht groß der Verbrauch von heute.' },
      { path: 'gas.heating', label: 'Gas: Heizung heute (kWh oder m³)', kind: 'gas', optional: true, hints: H(/gas/i, /heiz|heating/i, /heute|today|daily|tag/i) },
      { path: 'gas.hot_water', label: 'Gas: Warmwasser heute (kWh oder m³)', kind: 'gas', optional: true, hints: H(/gas/i, /warmwasser|hot.?water|dhw|ww/i, /heute|today|daily|tag/i) },
      { path: 'gas.daily', label: 'oder nur: Gas heute gesamt (kWh oder m³)', kind: 'gas', optional: true, hints: H(/gas/i, /heute|today|daily|tag/i), help: 'Nur nötig, wenn es keine Aufteilung in Heizung und Warmwasser gibt. Hast du nur Gesamtzähler, die nie auf null springen? Dann schalte "Tageswerte aus Gesamtzählern berechnen" ein (Schritt Solar), und trag hier den Gesamtzähler ein.' },
      { path: 'gas.fuel', label: 'Brennstoff', kind: 'choice', options: [{ value: 'gas', label: 'Gas (Standard)' }, { value: 'oil', label: 'Öl (Anzeige in Litern, 1 Liter = 10 kWh)' }], help: 'Bei Öl zeigt die Kachel Liter und heißt „Öl“. Die Sensoren dürfen kWh, Liter oder m³ zählen. Die kWh je Liter stellst du im Reiter „Alle Felder“ ein.' },
      { path: 'gas.kwh_per_m3', label: 'Gas: kWh je m³', kind: 'number', optional: true, help: 'Nur bei Sensoren in m³. Steht auf der Gasrechnung als Brennwert × Zustandszahl, meist um 10. Ohne zeigt die Kachel m³.' },
      { path: 'water.entity', label: 'Wasser: Durchfluss (l/min oder m³/h)', kind: 'flow', optional: true, hints: H(/wasser|water/i, /fluss|flow|durchfluss/i) },
      { path: 'water.daily', label: 'Wasser: Verbrauch heute (Liter oder m³)', kind: 'water', optional: true, hints: H(/wasser|water/i, /heute|today|daily|tag/i) , help: 'Hast du nur Gesamtzähler, die nie auf null springen? Dann schalte "Tageswerte aus Gesamtzählern berechnen" ein (Schritt Solar), und trag hier den Gesamtzähler ein.'},
      { path: 'water.name', label: 'Wasser: Name der Kachel', kind: 'text', optional: true, help: 'Zum Beispiel „Trinkwasser“. Mit einem zweiten Zähler (zum Beispiel Zisterne) tragen beide einen Namen.' },
      { path: 'water.cost_per_m3', label: 'Wasser: Preis je m³ (€)', kind: 'number', optional: true, step: '0.01', help: 'Optional. Die Wasser-Kachel zeigt dann zusätzlich die Kosten von heute (Verbrauch heute × Preis). Ein Sensor als Preis geht per YAML mit cost_per_m3_entity.' },
      { path: 'gas.cost_per_unit', label: 'Gas: Preis je kWh (€)', kind: 'number', optional: true, step: '0.001', help: 'Optional. Die Gas-Kachel zeigt dann zusätzlich die Kosten von heute. Zählst du in m³, gilt der Preis je m³. Bei Öl der Preis je Liter.' },
      { path: 'water2.daily', label: 'Zweiter Wasserzähler: Verbrauch heute (Liter oder m³)', kind: 'water', optional: true, hints: H(/zisterne|regen|garten|wasser.*2|water.*2/i, /heute|today|daily|tag/i), help: 'Optional. Eine eigene Kachel, zum Beispiel für Zisternenwasser. Einen dritten Zähler und Durchfluss-Sensoren gibt es im Reiter „Alle Felder“.' },
      { path: 'water2.name', label: 'Zweiter Wasserzähler: Name', kind: 'text', optional: true },
    ] },
    { short: 'Verbraucher', title: 'Einzelverbraucher', text: 'Wähle Geräte mit eigenem Leistungssensor, zum Beispiel Wärmepumpe, Wallbox oder Trockner. Geräte ohne Leistungssensor (zum Beispiel eine Boiler-Freigabe) zeigst du als Statuskachel mit EIN oder AUS. Gruppen (z. B. je Raum) findest du unter "Alle Felder".', fields: [
      { path: 'consumers', label: 'Verbraucher', kind: 'list', max: 30, minusKey: 'minus', minusLabel: 'Optional, nur bei zwei Zählern hintereinander: Davon abziehen (Differenz, z. B. Haushaltszähler):', invertKey: 'invert', dailyKey: 'daily', dailyFromHomeKey: 'daily_from_home', priceKey: 'price_ct', priceLabel: 'Eigener Preis in Cent pro kWh (optional): zeigt die Kosten pro Stunde in der Kachel', statusKey: 'secondary' },
      { path: 'rest_min', label: 'Kachel "Nicht erfasst" erst anzeigen ab (% vom Hausverbrauch)', kind: 'number', optional: true, step: '1', help: 'Zum Beispiel 10: Die Kachel erscheint nur, wenn mindestens 10 % des Hausverbrauchs keiner Gruppe zugeordnet sind.' },
      { path: 'groups_columns', label: 'Gruppen pro Reihe', kind: 'number', optional: true, step: '1', help: 'Leer: alle Gruppen nebeneinander in einer Reihe. 1: jede Gruppe in einer eigenen Reihe über die volle Breite, die Namen sind dann besser lesbar. Stehen Gruppen untereinander, zeichnet die Karte eine Sammel-Linie.' },
      { path: 'hide_zero', label: 'Ruhende Verbraucher ausblenden', kind: 'bool', help: 'Optional. Verbraucher, Gruppen und Geräte in Gruppen verschwinden, wenn sie unter „Aktiv ab“ (Standard 10 W) liegen, und erscheinen sofort wieder, sobald sie laufen. Damit nichts flackert, müssen sie 30 Sekunden ruhen (einstellbar mit „hide_zero_delay“ im YAML). Sie zählen weiter zum Hausverbrauch und zu „Nicht erfasst“.' },
      { path: 'consumers_top', label: 'Nur die größten Verbraucher zeigen (Anzahl)', kind: 'number', optional: true, step: '1', help: 'Zum Beispiel 8: Von allen eingetragenen Verbrauchern erscheinen nur die 8 mit der höchsten Leistung, nach Leistung absteigend. Die Reihenfolge wechselt erst nach 30 Sekunden, damit die Kacheln nicht springen. Leer: alle zeigen.' },
      { path: 'show_rest', label: 'Kachel "Nicht erfasst" zeigen', kind: 'bool', help: 'Zeigt bei einzelnen Verbrauchern ohne Gruppen eine Kachel mit dem Teil des Hausverbrauchs, der keinem Gerät zugeordnet ist (Hausverbrauch minus Summe der Verbraucher). Bei Gruppen erscheint sie ohnehin.' },
      { path: 'hide_rest', label: 'Kachel "Nicht erfasst" ausblenden', kind: 'bool', help: 'Die Kachel zeigt den Teil des Hausverbrauchs, der keinem Gerät und keiner Gruppe zugeordnet ist (Hausverbrauch minus Summe der Gruppen).' },
      { path: 'groups_lines', label: 'Linien zu den Verbrauchern', kind: 'choice', options: [{ value: 'direkt', label: 'Eine Linie je Gerät oder Gruppe (Standard)' }, { value: 'sammel', label: 'Eine Sammel-Linie zum ganzen Verbraucherbereich' }], help: 'Bei vielen Geräten wirkt eine einzelne Sammel-Linie zum ganzen Bereich ruhiger.' },
    ] },
    { short: 'Preise', title: 'Strompreise (optional)', text: 'Mit Preisen zeigt die Karte Kosten und Ersparnis. Wähle Sensoren oder input_number-Helfer in Euro pro kWh.', fields: [
      { path: 'grid_price', label: 'Strompreis Bezug', kind: 'price', optional: true, hints: H(/bezug|netz|strom|import|grid|price|preis/i) },
      { path: 'grid_price_ct', label: 'oder fester Strompreis (Cent pro kWh)', kind: 'number', optional: true, step: '0.1', help: 'Ohne Sensor oder Helfer: einfach den Preis aus deiner Rechnung eintragen, zum Beispiel 34.' },
      { path: 'grid_price_times.0.from', label: 'Preis nach Uhrzeit 1: von (ganze Stunde, 0 bis 24)', kind: 'number', optional: true, step: '1', help: 'Für einen Tarif mit zwei Preisen am Tag, zum Beispiel 0 bis 5 Uhr günstiger. Zeiten in ganzen Stunden, jeden Tag gleich, auch über Mitternacht (22 bis 6). Alle anderen Stunden zählen zum normalen Preis oben. Die Statistik rechnet Stunde für Stunde, der Energiefluss nimmt den Preis der aktuellen Stunde.' },
      { path: 'grid_price_times.0.to', label: 'Preis nach Uhrzeit 1: bis (ganze Stunde, 0 bis 24)', kind: 'number', optional: true, step: '1' },
      { path: 'grid_price_times.0.ct', label: 'Preis nach Uhrzeit 1: Cent pro kWh', kind: 'number', optional: true, step: '0.01' },
      { path: 'grid_price_times.1.from', label: 'Preis nach Uhrzeit 2: von (ganze Stunde, 0 bis 24)', kind: 'number', optional: true, step: '1' },
      { path: 'grid_price_times.1.to', label: 'Preis nach Uhrzeit 2: bis (ganze Stunde, 0 bis 24)', kind: 'number', optional: true, step: '1' },
      { path: 'grid_price_times.1.ct', label: 'Preis nach Uhrzeit 2: Cent pro kWh', kind: 'number', optional: true, step: '0.01' },
      { path: 'grid_price_times.2.from', label: 'Preis nach Uhrzeit 3: von (ganze Stunde, 0 bis 24)', kind: 'number', optional: true, step: '1' },
      { path: 'grid_price_times.2.to', label: 'Preis nach Uhrzeit 3: bis (ganze Stunde, 0 bis 24)', kind: 'number', optional: true, step: '1' },
      { path: 'grid_price_times.2.ct', label: 'Preis nach Uhrzeit 3: Cent pro kWh', kind: 'number', optional: true, step: '0.01' },
      { path: 'feed_in', label: 'Einspeisevergütung', kind: 'price', optional: true, hints: H(/einspeis|vergüt|verguet|feed|export/i) },
      { path: 'feed_in_ct', label: 'oder feste Einspeisevergütung (Cent pro kWh)', kind: 'number', optional: true, step: '0.1' },
    ] },
    { short: 'Aussehen', title: 'Farbschema', text: 'Dunkel ist die Voreinstellung. Mit "Automatisch" folgt die Karte dem hellen oder dunklen Design von Home Assistant, "Home Assistant" übernimmt dessen Farben.', fields: [
      { path: 'theme', label: 'Farbschema', kind: 'theme' },
      { path: 'language', label: 'Sprache der Karte / Мова', kind: 'choice', options: WD.LANG_OPTIONS, help: 'Optional. Standard: Die Karte nutzt die Sprache aus deinem Home-Assistant-Profil (Deutsch, Englisch, Niederländisch, Französisch, Finnisch oder Ukrainisch, sonst Deutsch). Hier legst du sie fest, zum Beispiel Ukrainisch. Zahlen- und Uhrzeitformat richten sich nach deinem Profil. Der Schalter oben rechts stellt die Sprache der Karte und dieses Assistenten ein.' },
      { path: 'watt_only', label: 'Leistung immer in Watt anzeigen', kind: 'bool', help: 'Standard: ab 1000 W wird auf kW umgeschaltet. Aktiviert: immer Watt, zum Beispiel 2.350 W.' },
      { path: 'style', label: 'Darstellung', kind: 'choice', options: STYLE, help: 'Mit 3D zeigt die Karte Haus, Solar, Netz und Speicher als Objekte. Die Werte bleiben gleich.' },
      { path: 'house_style', label: 'Haus in der 3D-Ansicht', kind: 'choice', options: HOUSE },
      { path: 'show_share', label: 'Verbraucher: Anteil am Hausverbrauch in %', kind: 'bool', help: 'Optional. Zeigt bei jedem Verbraucher rechts neben der Leistung den Anteil am Hausverbrauch in Prozent, in derselben Farbe und Größe. Nicht in der Kurzansicht.' },
      { path: 'secondary_position', label: 'Verbraucher: Zusatzwert und Kosten pro Stunde', kind: 'choice', options: [{ value: 'side', label: 'Rechts neben dem Wert (Standard)' }, { value: 'title', label: 'Rechts in der Titelzeile' }], help: 'Optional. Mit „Rechts in der Titelzeile“ stehen der Zusatzwert und die Kosten pro Stunde (€/h) rechtsbündig neben dem Namen, nicht neben den Prozenten. Ohne Angabe bleibt alles wie bisher.' },
      { path: 'show_soc', label: 'Batterie: Ladestand in % neben der Leistung', kind: 'bool', help: 'Optional. Zeigt in der Batterie-Kachel rechts neben der Leistung den Ladestand in Prozent (gesamt, nicht "nutzbar"), in derselben Farbe und Größe. Die Zeile "Ladestand" darunter entfällt dann.' },
      { path: 'grid_side', label: 'Netz-Kachel: Seite', kind: 'choice', options: GRIDSIDE, help: 'Optional. Mit "Rechts" steht die Netz-Kachel rechts neben dem Haus (mit Batterie darüber), links bleibt nur Solar. Das spart Höhe, besonders am Handy, in der Kurzansicht und ohne Batterie. Gilt auch in der 3D-Ansicht.' },
      { path: 'home_icon_color', label: 'Farbe des Haus-Symbols', kind: 'choice', options: HOMEICO, help: 'Optional. Mit "Nach Autarkie" färbt sich das Symbol im Ring: grün bei 100 % Autarkie (kein Netzbezug), gelb von 50 bis 99 %, rot darunter. Standard bleibt Türkis.' },
      { path: 'home_color', label: 'Farbe der Zahl beim Haus', kind: 'choice', options: HOMECOL, help: 'Mit "Farbe der größten Quelle" nimmt die Zahl über dem Haus die Farbe des größten Anteils im Ring an.' },
      { path: 'home_size', label: 'Größe der Zahl über dem Haus', kind: 'number', optional: true, step: '0.1', help: 'Optional. Ein Faktor von 0,5 bis 4: 1,5 macht die Zahl über dem Haus anderthalbmal so groß, zum Beispiel für ein Wandtablet. Leer lassen heißt Standardgröße. Wirkt auch in der 3D-Ansicht.' },
      { path: 'home_label_size', label: 'Größe von „Hausverbrauch“ unter der Zahl', kind: 'number', optional: true, step: '0.1', help: 'Optional. Ein Faktor von 0,5 bis 4 nur für die Beschriftung unter der Zahl am Haus. Leer lassen heißt Standardgröße. Wirkt auch in der 3D-Ansicht.' },
      { path: 'home_percentage_size', label: 'Größe der Prozente über der Zahl', kind: 'number', optional: true, step: '0.1', help: 'Optional. Ein Faktor von 0,5 bis 4 für die Anteile Solar, Batterie und Netz am Haus. Leer lassen heißt Standardgröße. Wirkt auch in der 3D-Ansicht.' },
      { path: 'update_interval', label: 'Aktualisierung höchstens alle … Sekunden', kind: 'number', optional: true, step: '1', help: 'Optional, 1 bis 60. Die Karte zeichnet dann höchstens so oft neu, zum Beispiel 5 für ruhigere Zahlen oder für Wandpanels, die schnelle Wechsel nicht schaffen. Leer: einmal je Sekunde wie bisher.' },
      { path: 'trend', label: 'Live-Linie über dem Haus (Minuten)', kind: 'number', optional: true, step: '5', help: 'Optional. Zeigt über dem Haus eine Linie für Erzeugung (gelb) und Verbrauch (türkis) der letzten Minuten, zum Beispiel 60. Grün ist Überschuss, rot Bezug aus Netz oder Batterie. Leer: keine Linie. Nicht in der 3D-Ansicht und der Kurzansicht.' },
      { path: 'compact', label: 'Kurzansicht', kind: 'choice', options: COMPACT, help: 'Kompakte Übersicht auf einen Blick: Solar, Netz und Batterie neben dem Ring, Gruppen ohne Geräteliste, ohne Zusatztexte. Ein Tipp auf eine Gruppe zeigt alle ihre Geräte. "Nur auf dem Handy" zeigt auf dem Tablet weiter die ausführliche Ansicht. "Immer, mit Zusatzinfos" ist für Tablets gedacht: alle Zeilen in den Kacheln (Ladestand, Strings, Voll um), aber flacher, so passt auch große Schrift ohne Scrollen auf den Bildschirm. Am Handy wirkt es wie "Immer".' },
      { path: 'weather', label: 'Wetter (Himmelsband)', kind: 'weather', optional: true, hints: H(/forecast|home|haus|zuhause|dwd|met|wetter/i), help: 'Optional. Zeigt unter der Kopfzeile ein Band mit dem Wetter der nächsten Stunden, dazu Temperatur sowie Sonnenaufgang und -untergang. Die Stundenwerte brauchen eine Wetter-Integration mit Vorhersage (zum Beispiel Met.no oder Deutscher Wetterdienst). Im YAML-Editor schaltet weather: auto die erste vorhandene Wetter-Entität ein.' },
      { path: 'price_chart', label: 'Strompreis je Stunde als Balken', kind: 'bool', help: 'Optional. Zeigt über dem Energiefluss den Strompreis je Stunde für heute und, wenn der Sensor eine Vorschau hat (Tibber, Nord Pool, EPEX Spot u. a.), auch für morgen. Grün ist günstig, rot teuer, die laufende Stunde ist umrandet. Nimmt den Sensor aus „Strompreis Bezug“. Ein anderer Sensor geht in YAML: price_chart: sensor.mein_preis' },
      { path: 'price_chart_under_weather', label: 'Strompreis-Balken direkt unter dem Wetter', kind: 'bool', help: 'Optional. Setzt die Strompreis-Balken direkt unter das Wetterband statt unter den Hinweis. Ohne diese Option bleibt die Leiste, wo sie ist.' },
      { path: 'price_chart_interval', label: 'Strompreis-Balken: Raster', kind: 'choice', options: [{ value: '60', label: 'Je Stunde (Standard)' }, { value: '15', label: 'Je Viertelstunde (96 Balken pro Tag)' }], help: 'Optional. Mit „Je Viertelstunde“ zeigt die Leiste 96 schmale Balken pro Tag, passend zu Tarifen mit 15-Minuten-Preisen (z. B. Tibber). Stundenpreise gelten dann für alle vier Viertel.' },
      { path: 'price_chart_tibber', label: 'Strompreise von Tibber holen', kind: 'bool', help: 'Optional, nur mit der Tibber-Integration. Die Karte holt die Preise für heute und morgen alle 15 Minuten über die Aktion tibber.get_prices, weil der Tibber-Sensor sie nicht mitliefert. Ohne Tibber bleibt alles wie bisher.' },
      { path: 'why', label: 'Warum?-Erklärung (? an Netz, Solar und Batterie)', kind: 'bool', help: 'Optional. Zeigt an der Netz-, der Solar- und der Batterie-Kachel ein „?“. Ein Tipp erklärt in einfachem Deutsch, woher der Netzbezug oder die Einspeisung kommt, warum Solar gerade so viel oder so wenig liefert und was die Batterie gerade tut oder warum sie nichts tut. Je mehr Verbraucher in der Karte stehen, desto genauer wird die Erklärung. Nur an einer Kachel: im YAML-Editor `why: [grid]`, `why: [pv]` oder `why: [battery]`.' },
      { path: 'animations', label: 'Animationen', kind: 'choice', options: [{ value: 'auto', label: 'Wie am Gerät eingestellt (Standard)' }, { value: 'always', label: 'Immer, auch bei "Bewegung reduzieren"' }, { value: 'off', label: 'Aus (spart Rechenleistung, z. B. ältere Wandtablets)' }], help: 'Ist am Handy oder Tablet "Bewegung reduzieren" eingeschaltet (iPhone: Einstellungen → Bedienungshilfen → Bewegung), stehen Linien und Ring still. "Immer" animiert trotzdem. "Aus" hält alle Bewegungen an, auch das Hochzählen der Zahlen, und entlastet schwache Geräte.' },
      { path: 'text_size', label: 'Textgröße', kind: 'choice', options: [{ value: 'normal', label: 'Normal (Standard)' }, { value: 'gross', label: 'Groß' }, { value: 'sehr_gross', label: 'Sehr groß (für Handy und Tablet)' }, { value: '2', label: 'Doppelt (2, auch die Zahlen in den Kacheln)' }, { value: '3', label: 'Dreifach (3)' }], help: 'Groß und Sehr groß vergrößern die kleinen Texte, zum Beispiel Ladestand, Kennzahlen oben rechts und Beschriftungen. Doppelt und Dreifach (eine Zahl) vergrößern zusätzlich die Zahlen in den Kacheln. Im Formular unter Alle Felder kannst du auch eine eigene Zahl eintragen, zum Beispiel 1,5. Wird die Karte dadurch zu hoch, schalte Auf Bildschirmhöhe skalieren aus.' },
    ] },
    { short: 'Fertig', title: 'Zusammenfassung', text: 'Alles ist gespeichert. Mit "Fertig" siehst du alle Felder, zum Beispiel für Gruppen. Abfallkalender, Überschussvorschläge und Netzalarm stellst du im YAML-Editor ein.',     summary: (c) => {
      const t = WD.ed;
      const none = t('nicht gewählt');
      const solar = (c.pv && c.pv.entity) || none;
      const grid = (c.grid && (c.grid.entity || [c.grid.power_import, c.grid.power_export].filter(Boolean).join(' / '))) || none;
      const inv = c.grid && c.grid.invert ? ' (' + t('umgekehrt') + ')' : '';
      const nbat = WD.toList(c.batteries).filter((b) => b && (b.power || b.power_charge || b.soc)).length;
      const bat = (c.battery && (c.battery.power || c.battery.power_charge)) || t('keine');
      const more = nbat ? ' ' + t('und') + ' ' + nbat + ' ' + t('weitere') : '';
      const home = (c.home && c.home.entity) || t('berechnet');
      const cons = WD.toList(c.consumers).filter((x) => x && x.entity).length;
      const price = c.grid_price || typeof c.grid_price_ct === 'number' ? t('Bezug gesetzt') : t('keine');
      return [
        t('Solar:') + ' ' + solar,
        t('Netz:') + ' ' + grid + inv,
        t('Batterie:') + ' ' + bat + more,
        t('Haus:') + ' ' + home,
        t('Einzelverbraucher:') + ' ' + cons,
        t('Preise:') + ' ' + price,
      ];
    } },
  ];

  WD.defineEditor('energy-cockpit-flow-card-editor', {
    needsSetup: (c) => !c.inverter?.entity && !(c.pv && c.pv.entity) && !(c.grid && (c.grid.entity || c.grid.power_import || c.grid.power_export)),
    extra: (root, api) => {
      const refresh = packageEditor(root, api);
      const b = document.createElement('button'); b.type = 'button'; b.textContent = WD.ed('AC/DC-Hybrid entfernen');
      b.style.cssText = 'font:inherit;margin:0 0 10px;padding:8px;cursor:pointer';
      b.addEventListener('click', () => { const c = Object.assign({}, api.config()); delete c.inverter; api.emit(c); });
      root.appendChild(b);
      return () => {
        refresh();
        b.hidden = !Object.prototype.hasOwnProperty.call(api.config(), 'inverter');
      };
    },
    steps,
    form: (c) => WD.flowForm(c || {}),
  });
})();

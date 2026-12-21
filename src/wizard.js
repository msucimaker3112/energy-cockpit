/* Einrichtungsassistent: Schritt für Schritt Sensoren auswählen, mit Vorschlägen aus den vorhandenen Entitäten.
   Verwendet nur Standard-HTML (select, input), damit er auch dann funktioniert, wenn Home Assistant seine Formular-Bausteine nicht geladen hat. */
(() => {
  const POWER_UNITS = ['W', 'kW', 'MW'];
  const ENERGY_UNITS = ['Wh', 'kWh', 'MWh'];

  // Liste aller passenden Entitäten (Leistung, Energie, Prozent, Preis, Schalter ...)
  const list = (hass, kind) => {
    const out = [];
    if (!hass || !hass.states) return out;
    Object.keys(hass.states).forEach((id) => {
      const s = hass.states[id], a = s.attributes || {}, u = a.unit_of_measurement || '', dc = a.device_class || '';
      const dom = id.split('.')[0];
      let ok = false;
      if (kind === 'power') ok = dom === 'sensor' && (POWER_UNITS.indexOf(u) >= 0 || dc === 'power');
      else if (kind === 'energy') ok = dom === 'sensor' && (ENERGY_UNITS.indexOf(u) >= 0 || dc === 'energy');
      // Prognose: Leistung in W/kW oder Tagesprognose in kWh (zum Beispiel Forecast.Solar "Energie Produktion heute")
      else if (kind === 'forecast') ok = dom === 'sensor' && (POWER_UNITS.indexOf(u) >= 0 || ENERGY_UNITS.indexOf(u) >= 0 || dc === 'power' || dc === 'energy');
      else if (kind === 'percent') ok = (dom === 'sensor' || dom === 'number' || dom === 'input_number') && (u === '%' || dc === 'battery');
      // CO2-Intensitaet (#115), zum Beispiel Electricity Maps: g CO2eq/kWh
      else if (kind === 'co2') ok = dom === 'sensor' && /co2|co₂/i.test(u);
      else if (kind === 'temp') ok = dom === 'sensor' && (u === '°C' || dc === 'temperature');
      else if (kind === 'price') ok = (dom === 'input_number' || dom === 'sensor' || dom === 'number') && (/\/\s*kWh|ct|€|eur/i.test(u) || /preis|price|tarif|verg/i.test(id + ' ' + (a.friendly_name || '')));
      else if (kind === 'money') ok = (dom === 'input_number' || dom === 'sensor' || dom === 'number') && (/€|eur/i.test(u) || /anschaff|invest|kosten|cost/i.test(id + ' ' + (a.friendly_name || '')));
      // Gas: kWh oder m³, Wasser: Liter oder m³, Durchfluss: l/min, m³/h (#65)
      else if (kind === 'gas') ok = dom === 'sensor' && (ENERGY_UNITS.indexOf(u) >= 0 || /^m(³|3)$/.test(u) || dc === 'gas' || dc === 'energy');
      else if (kind === 'water') ok = dom === 'sensor' && (/^(l|L|m³|m3)$/.test(u) || dc === 'water');
      else if (kind === 'flow') ok = dom === 'sensor' && (/^(l|L)\/(min|h|s)$|^m(³|3)\/h$/.test(u) || dc === 'volume_flow_rate');
      else if (kind === 'weather') ok = dom === 'weather';
      else if (kind === 'switch') ok = ['switch', 'light', 'input_boolean'].indexOf(dom) >= 0;
      // Statuskachel (#108): Schalter und Binärsensoren ohne Leistungsmessung
      else if (kind === 'status') ok = ['input_boolean', 'binary_sensor', 'switch', 'light', 'fan', 'lock', 'cover'].indexOf(dom) >= 0;
      // Bedingung für die Dienstwagen-Erstattung (E-Auto-Karte): Standort, Anwesenheit, Stecker
      else if (kind === 'when') ok = ['device_tracker', 'person', 'binary_sensor', 'input_boolean', 'switch'].indexOf(dom) >= 0 || (dom === 'sensor' && (dc === 'power' || /^k?W$/i.test(u) || a.state_class === 'measurement'));
      else if (kind === 'state') ok = ['sensor', 'binary_sensor', 'input_select', 'select'].indexOf(dom) >= 0;
      if (ok) out.push({ id, name: a.friendly_name || id, state: s.state, unit: u });
    });
    return out.sort((x, y) => x.name.localeCompare(y.name, 'de'));
  };

  // Treffer nach Stichwörtern sortieren: Vorschläge zuerst
  const score = (e, hints) => {
    const t = (e.id + ' ' + e.name).toLowerCase();
    let s = 0;
    (hints || []).forEach((re, i) => { if (re.test(t)) s += 10 - i; });
    return s;
  };

  // Welche Sensoren duerfen ueberhaupt als Vorschlag erscheinen? Ein einzelnes Stichwort ("Leistung", "Solar") reicht nicht:
  // Lieber kein Vorschlag als ein falscher (Batterie als PV, Kuehlschrank als Netzbezug). Die Auswahlliste bleibt vollstaendig
  const X = {
    phone: /iphone|ipad|phone|handy|watch|tablet|t[uü]e?r|fenster|motion|bewegung|fernbedien|remote|thermostat|rauchmelder|tablet|notetab/,
    dev: /k[uü]e?hlschrank|gefrier|wasch|trockner|sp[uü]e?l|licht|lampe|steckdose|fernseh|computer|pumpe|boiler|herd|ofen|kaffee|wallbox|heizstab/,
    bat: /batter|akku|speicher|storage|byd|powerwall|b2500|marstek|solarbank|solix|pylontech|luna/,
    grid: /grid|netz|smart.?meter|power.?meter|stromz|z[aä]e?hler|bezug|einspeis|import|export|feed.?in/,
    pv: /pv|solar|photovolt|balkon|bkw|mppt/,
    total: /gesamt|total|lifetime|insgesamt/,
    day: /t[aä]e?glich|tages|daily|today|heute|(^|[ _.])day($|[ _.])|(^|[ _.])tag($|[ _.])/,
    out: /export|einspeis|feed.?in|returned|produced|sold|r[uü]e?ckliefer/,
    inn: /import|bezug|consum|verbrauch|purchase|bought/,
    dis: /entlad|discharg/,
    load: /load|haus|home|house|verbrauch|consumption/,
    fc: /forecast|prognose|solcast|tomorrow|morgen|estimate|gesch[aä]e?tzt/,
    car: /(^|[ _.])(ev|eqa|evcc|evse)($|[ _.])|wallbox|charger|fahrzeug|ladepunkt|elektroauto|e[-_ ]?auto/,
    period: /monat|month|woche|week|jahr|year|stunde|st[uü]e?ndlich|hour|gestern|yesterday|spitze|peak/,
  };
  const fits = (e, path) => {
    const raw = (e.id + ' ' + e.name).toLowerCase();
    // "SolarNet" ist der Name der Fronius-Schnittstelle und steht bei Netz, Haus und Batterie genauso davor
    const t = raw.replace(/solar_?net/g, '');
    const is = (k) => X[k].test(t);
    const no = (...k) => !k.some(is);
    const p = String(path || '').replace(/\.\d+\./, '.');
    // Auto und Wallbox sind nie Anlage, Zaehler oder Speicher
    if (/^(pv|pv2|grid|home|home_energy|battery|batteries)(\.|$)|^(pv|import|export|charge|discharge)_today$|_total$|^home_power$/.test(p) && is('car')) return false;
    // Fuer Leistung, "heute" und Gesamt zaehlen keine Monats-, Stunden- oder Spitzenwerte
    if (!/forecast|price|feed|advance|investment|soc|temp/.test(p) && is('period')) return false;
    // Einzelne Straenge, Phasen und berechnete Teilwerte sind nicht die Anlage
    if (/^(pv\.entity|grid\.entity|home\.entity|home_power)$/.test(p) && /strang|string|phase|[uü]e?berschuss|eigenverbrauch|bekannt|rest[ _]|korrigiert/.test(t)) return false;
    if (/^(pv_total|home_energy\.pv)$/.test(p) && /dc.?(input|eingang)|gesamte dc/.test(t)) return false;
    // Prognosen nur aus Prognose-Sensoren, getrennte Richtungen nur mit passendem Wort (nie der gemeinsame Sensor)
    if (/forecast/.test(p)) return X.fc.test(t) && no('total', 'bat', 'dev');
    if (p === 'grid2_total' || p === 'grid2.entity') return /w[aä]e?rme|heiz|w[pä]rmepumpe|zweit|grid.?2|netz.?2|z[aä]e?hler.?2/.test(t);
    const both = /lade.{0,4}entlade|charge.{0,4}discharge/.test(t);
    if (p === 'grid.power_import' && !is('inn')) return false;
    if (p === 'grid.power_export' && !is('out')) return false;
    if (/\.power_charge$/.test(p) && (both || is('dis') || !/lad|charg|input|eingang/.test(t))) return false;
    if (/\.power_discharge$/.test(p) && (both || !/entlad|discharg|output|ausgang/.test(t))) return false;
    if (/\.power_out$/.test(p)) return !both && no('phone', 'dev') && /ausgang|output|abgabe|ac.?out/.test(t);
    if (/\.power_in$/.test(p)) return !both && no('phone', 'dev') && is('bat') && /ac.?in|ac.?lad|eingang|input|charg|lade/.test(t);
    if (p === 'pv.entity') return no('bat', 'grid', 'load', 'dev', 'phone', 'fc') && (is('pv') || /inverter|wechselrichter|erzeug|eingangsleistung/.test(t));
    if (p === 'pv2.entity') return no('bat', 'grid', 'dev', 'fc') && /bkw|balkon|pv.?2|solar.?2|anlage.?2/.test(t);
    if (p === 'grid.entity' || p === 'grid.power_import' || p === 'grid.power_export') return no('bat', 'pv', 'dev', 'phone') && !/inverter|wechselrichter|load|haus|home|house/.test(t) && (is('grid') || /meter|wirkleistung|(^|[ _.])em($|[ _.])|shellyem/.test(t));
    if (/(^|\.)(power|power_charge|power_discharge|power_in)$/.test(p) && /^batter/.test(p)) return is('bat') && no('phone');
    if (/(^|\.)soc$/.test(p)) return no('phone') && /soc|state.?of.?charge|ladestand|batterieladung|batter.*(level|charge|prozent)|akku/.test(t) && (is('bat') || /soc|state.?of.?charge/.test(t));
    if (p === 'battery.reserve_soc' || p === 'battery.max_soc') return no('phone') && is('bat') && /reserve|grenze|ende|min|max|limit|cut|target|ziel/.test(t);
    if (p === 'battery.temp' || p === 'battery_temp') return is('bat') && no('phone');
    if (p === 'home.entity' || p === 'home_power') return is('load') && no('bat', 'pv', 'dev', 'phone') && !/meter|grid|netz|z[aä]e?hler|bezug|einspeis/.test(t);
    // Energie: "heute" braucht ein Tageskennzeichen, Gesamtzaehler duerfen keines haben
    const daily = /(^|\.)daily(_|$)|_today$|^(pv|import|export|charge|discharge)_today$/.test(p) && !/^(gas|water|water2)\./.test(p);
    const total = /_total$|^home_energy\./.test(p);
    if (daily && (is('total') || !is('day'))) return false;
    if (total && is('day')) return false;
    if (p === 'pv.daily' || p === 'pv_today' || p === 'pv_total' || p === 'home_energy.pv') return no('bat', 'grid', 'load', 'dev', 'phone', 'fc') && (X.pv.test(t) || /inverter|wechselrichter|ertrag|yield|solar_?net.*energy/.test(raw));
    if (p === 'grid.daily_import' || p === 'import_today' || p === 'grid_import_total' || p === 'home_energy.import') return no('bat', 'pv', 'dev', 'out', 'fc') && !/haus|home|house|load/.test(t) && (is('inn') || (is('grid') && !/import|export/.test(t)));
    if (p === 'grid.daily_export' || p === 'export_today' || p === 'grid_export_total' || p === 'home_energy.export') return no('bat', 'dev', 'fc') && (/export|einspeis|feed.?in|r[uü]e?ckliefer|sold/.test(t) || (is('grid') && /returned|produced/.test(t)));
    if (/daily_charge$|^charge_today$|^battery_charge_total$|^home_energy\.charge$/.test(p)) return is('bat') && no('dis', 'phone') && /lad|charg/.test(t);
    if (/daily_discharge$|^discharge_today$|^battery_discharge_total$|^home_energy\.discharge$/.test(p)) return is('bat') && is('dis') && no('phone');
    if (/^gas\./.test(p)) return /gas|therme|heiz|boiler|brenner/.test(t);
    if (/^water2?\./.test(p)) return /wasser|water|zisterne|regen/.test(t);
    return true;
  };

  const getPath = (o, p) => p.split('.').reduce((a, k) => (a === undefined || a === null ? undefined : a[k]), o);
  const setPath = (o, p, v) => {
    const ks = p.split('.');
    let c = o;
    ks.slice(0, -1).forEach((k) => { if (typeof c[k] !== 'object' || c[k] === null) c[k] = {}; c = c[k]; });
    const last = ks[ks.length - 1];
    if (v === '' || v === undefined || v === null || v === false) delete c[last]; else c[last] = v;
  };
  const prune = (o) => {
    Object.keys(o).forEach((k) => {
      if (o[k] && typeof o[k] === 'object' && !Array.isArray(o[k])) { prune(o[k]); if (!Object.keys(o[k]).length) delete o[k]; }
    });
    return o;
  };

  // Entität, die nicht zum Filter passt (z. B. im YAML eingetragen), mit Name und Wert
  const own = (hass, id) => {
    const s = hass && id && hass.states[id];
    return s ? { id, name: (s.attributes && s.attributes.friendly_name) || id, state: s.state, unit: (s.attributes && s.attributes.unit_of_measurement) || '' } : null;
  };
  const fmtState = (e) => (e ? `${e.state}${e.unit ? ' ' + e.unit : ''}` : '');
  // Listen können als Array oder als Objekt {0:…, 1:…} vorliegen (so speichert sie das Formular von Home Assistant)
  const arr = (v) => (Array.isArray(v) ? v : (v && typeof v === 'object' ? Object.keys(v).sort((a, b) => a - b).map((k) => v[k]) : []));

  // Baut den Assistenten. opts: { steps, hass, config, onChange(config), done }
  WD.createWizard = (opts) => {
    const root = document.createElement('div');
    root.style.cssText = 'font:inherit;color:var(--primary-text-color,inherit)';
    let cfg = JSON.parse(JSON.stringify(opts.config || {}));
    let hass = opts.hass;
    let step = 0;
    const steps = opts.steps;

    const emit = () => { prune(cfg); opts.onChange(JSON.parse(JSON.stringify(cfg))); };
    const css = {
      box: 'padding:10px 12px;margin:8px 0;border:1px solid var(--divider-color,#444);border-radius:10px',
      btn: 'cursor:pointer;margin:4px 6px 4px 0;padding:8px 14px;border-radius:8px;border:1px solid var(--divider-color,#555);background:var(--secondary-background-color,#222);color:var(--primary-text-color,#fff);font:inherit',
      primary: 'cursor:pointer;margin:4px 6px 4px 0;padding:8px 14px;border-radius:8px;border:0;background:var(--primary-color,#03a9f4);color:var(--text-primary-color,#fff);font:inherit;font-weight:600',
      input: 'width:100%;box-sizing:border-box;padding:8px;border-radius:8px;border:1px solid var(--divider-color,#555);background:var(--card-background-color,#111);color:var(--primary-text-color,#fff);font:inherit',
      label: 'display:block;font-weight:600;margin:12px 0 4px',
      help: 'font-size:.85em;opacity:.7;margin:2px 0 4px',
    };
    const tr = (s) => WD.ed(s);
    const el = (tag, style, text) => { const e = document.createElement(tag); if (style) e.style.cssText = style; if (text !== undefined) e.textContent = text; return e; };
    // Hilfetext, optional mit einem Link zur Anleitung (f.link: { href, text })
    const helpEl = (f) => {
      const d = el('div', css.help, tr(f.help));
      if (f.link) {
        const a = el('a', 'color:var(--primary-color,#03a9f4);display:inline-block;margin-left:4px', tr(f.link.text));
        a.href = f.link.href; a.target = '_blank'; a.rel = 'noopener';
        d.appendChild(a);
      }
      return d;
    };

    const fieldSelect = (f) => {
      const wrap = el('div');
      wrap.appendChild(el('label', css.label, tr(f.label) + (f.optional ? ' ' + tr('(optional)') : '')));
      if (f.help) wrap.appendChild(helpEl(f));
      const sel = el('select', css.input);
      const all = list(hass, f.kind || 'power');
      const cur = getPath(cfg, f.path) || '';
      const sug = all.filter((e) => score(e, f.hints) > 0 && fits(e, f.path)).sort((a, b) => score(b, f.hints) - score(a, f.hints));
      // Nur die ersten 12 Vorschläge stehen oben, alle übrigen Treffer bleiben unten wählbar
      const top = sug.slice(0, 12);
      const rest = all.filter((e) => top.indexOf(e) < 0);
      const opt = (v, t) => { const o = document.createElement('option'); o.value = v; o.textContent = t; return o; };
      sel.appendChild(opt('', tr('— nicht verwenden —')));
      const mine = cur && !all.find((e) => e.id === cur) ? own(hass, cur) : null;
      if (mine) {
        const g0 = document.createElement('optgroup'); g0.label = tr('Eigene Auswahl');
        g0.appendChild(opt(cur, `${mine.name} (${fmtState(mine)})`));
        sel.appendChild(g0);
      } else if (cur && !all.find((e) => e.id === cur)) sel.appendChild(opt(cur, cur + ' ' + tr('(nicht gefunden)')));
      const pool = mine ? all.concat([mine]) : all;
      if (top.length) {
        const g = document.createElement('optgroup'); g.label = tr('Vorschläge');
        top.forEach((e) => g.appendChild(opt(e.id, `${e.name} (${fmtState(e)})`)));
        sel.appendChild(g);
      }
      const g2 = document.createElement('optgroup'); g2.label = tr('Alle passenden Sensoren');
      rest.forEach((e) => g2.appendChild(opt(e.id, `${e.name} (${fmtState(e)})`)));
      sel.appendChild(g2);
      sel.value = cur;
      const live = el('div', css.help, '');
      const upd = () => { const e = pool.find((x) => x.id === sel.value); live.textContent = e ? `${tr('Aktueller Wert:')} ${fmtState(e)}  ·  ${e.id}` : ''; };
      sel.addEventListener('change', () => { setPath(cfg, f.path, sel.value); upd(); emit(); });
      upd();
      wrap.appendChild(sel);
      wrap.appendChild(live);
      if (!cur && sug.length && f.auto !== false && !f.optional) {
        const b = el('button', css.btn, `${tr('Vorschlag übernehmen:')} ${sug[0].name}`);
        b.type = 'button';
        b.addEventListener('click', () => { setPath(cfg, f.path, sug[0].id); emit(); render(); });
        wrap.appendChild(b);
      }
      return wrap;
    };

    const fieldBool = (f) => {
      const wrap = el('div');
      const l = el('label', css.label + ';display:flex;align-items:center;gap:8px;font-weight:500');
      const c = document.createElement('input'); c.type = 'checkbox'; const cur = getPath(cfg, f.path); c.checked = f.def === true ? cur !== false : !!cur;
      c.addEventListener('change', () => { setPath(cfg, f.path, f.def === true ? (c.checked ? '' : false) : c.checked ? true : ''); emit(); });
      l.appendChild(c); l.appendChild(document.createTextNode(tr(f.label)));
      wrap.appendChild(l);
      if (f.help) wrap.appendChild(helpEl(f));
      return wrap;
    };

    // Farbschema: Kacheln mit Vorschau
    const fieldTheme = (f) => {
      const wrap = el('div');
      wrap.appendChild(el('label', css.label, tr(f.label)));
      if (f.help) wrap.appendChild(helpEl(f));
      const grid = el('div', 'display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px');
      const cur = getPath(cfg, f.path) || 'dunkel';
      const T = WD.THEMES;
      const mix = (a, b) => `linear-gradient(110deg,${a.bg1} 0 50%,${b.bg1} 50% 100%)`;
      ['dunkel', 'graphit', 'hell', 'warm', 'auto', 'ha'].forEach((k) => {
        const t = k === 'auto' ? { n: tr('Automatisch'), bg: mix(T.dunkel, T.hell), txt: '#8b97b3', dot: true } : Object.assign({ bg: T[k].bg1, dot: true }, T[k], { n: tr(T[k].n) });
        const tile = el('button', `cursor:pointer;text-align:left;padding:10px;border-radius:10px;font:inherit;border:2px solid ${cur === k ? 'var(--primary-color,#03a9f4)' : 'var(--divider-color,#555)'};background:${k === 'auto' ? t.bg : (k === 'ha' ? 'var(--card-background-color,#222)' : T[k].bg1)};color:${k === 'auto' ? '#8b97b3' : T[k].txt}`);
        tile.type = 'button';
        tile.appendChild(el('div', k === 'auto' ? 'font-weight:700;display:inline-block;padding:1px 7px;border-radius:6px;background:rgba(15,23,42,.8);color:#fff' : 'font-weight:700', t.n));
        const dots = el('div', 'display:flex;gap:4px;margin-top:6px');
        ['255,197,61', '255,92,122', '96,165,250'].forEach((c) => dots.appendChild(el('span', `width:14px;height:14px;border-radius:50%;background:rgb(${c})`)));
        tile.appendChild(dots);
        tile.addEventListener('click', () => { setPath(cfg, f.path, k === 'dunkel' ? '' : k); emit(); render(); });
        grid.appendChild(tile);
      });
      wrap.appendChild(grid);
      return wrap;
    };

    const fieldChoice = (f) => {
      const wrap = el('div');
      wrap.appendChild(el('label', css.label, tr(f.label)));
      if (f.help) wrap.appendChild(helpEl(f));
      const sel = el('select', css.input);
      f.options.forEach((o) => { const x = document.createElement('option'); x.value = o.value; x.textContent = tr(o.label); sel.appendChild(x); });
      sel.value = getPath(cfg, f.path) || f.options[0].value;
      sel.addEventListener('change', () => { setPath(cfg, f.path, sel.value); emit(); });
      wrap.appendChild(sel);
      return wrap;
    };

    const fieldInput = (f, type) => {
      const wrap = el('div');
      wrap.appendChild(el('label', css.label, tr(f.label) + (f.optional ? ' ' + tr('(optional)') : '')));
      if (f.help) wrap.appendChild(helpEl(f));
      const i = el('input', css.input);
      i.type = type;
      if (type === 'number') { i.step = f.step || '0.1'; i.min = f.min !== undefined ? f.min : '0'; }
      const cur = getPath(cfg, f.path);
      i.value = cur === undefined ? '' : cur;
      i.addEventListener('change', () => { const v = type === 'number' ? (i.value === '' ? '' : parseFloat(i.value)) : i.value; setPath(cfg, f.path, v); emit(); });
      wrap.appendChild(i);
      return wrap;
    };

    // Dynamische Liste (z. B. Einzelverbraucher): Sensor + Name je Zeile
    const fieldList = (f) => {
      const wrap = el('div');
      wrap.appendChild(el('label', css.label, tr(f.label)));
      if (f.help) wrap.appendChild(helpEl(f));
      const KEY = f.itemKey || 'entity';
      const all = list(hass, f.listKind || 'power');
      const items = arr(cfg[f.path]).filter((x) => x && typeof x === 'object');
      const used = items.map((x) => x[KEY]);
      const sugs = all.filter((e) => used.indexOf(e.id) < 0 && getPath(cfg, 'pv.entity') !== e.id && getPath(cfg, 'grid.entity') !== e.id && getPath(cfg, 'battery.power') !== e.id && getPath(cfg, 'home.entity') !== e.id);
      const write = (arr) => { cfg[f.path] = arr.filter((x) => x[KEY] || (f.statusKey && x[f.statusKey])); emit(); };
      items.forEach((it, i) => {
        const row = el('div', css.box);
        // Statuskachel (ohne Leistungssensor): nur Name und Entfernen
        if (f.statusKey && !it[KEY] && it[f.statusKey]) {
          row.appendChild(el('div', css.help, tr('Statuskachel (EIN oder AUS):') + ' ' + ((own(hass, it[f.statusKey]) || { name: it[f.statusKey] }).name)));
          const nm0 = el('input', css.input + ';margin-top:6px');
          nm0.placeholder = tr('Anzeigename'); nm0.value = it.name || '';
          nm0.addEventListener('change', () => { it.name = nm0.value; write(items); });
          const rm0 = el('button', css.btn, tr('Entfernen')); rm0.type = 'button';
          rm0.addEventListener('click', () => { items.splice(i, 1); write(items); render(); });
          row.appendChild(nm0); row.appendChild(rm0); wrap.appendChild(row);
          return;
        }
        const sel = el('select', css.input);
        const o0 = document.createElement('option'); o0.value = it[KEY] || ''; o0.textContent = (all.find((e) => e.id === it[KEY]) || own(hass, it[KEY]) || { name: it[KEY] || '—' }).name;
        sel.appendChild(o0);
        all.forEach((e) => { if (e.id !== it[KEY]) { const o = document.createElement('option'); o.value = e.id; o.textContent = `${e.name} (${fmtState(e)})`; sel.appendChild(o); } });
        sel.value = it[KEY] || '';
        sel.addEventListener('change', () => { it[KEY] = sel.value; if (!it.name) { const e = all.find((x) => x.id === sel.value); if (e) it.name = e.name.replace(/\s*(leistung|power|energy power)\s*$/i, ''); } write(items); render(); });
        const nm = el('input', css.input + ';margin-top:6px');
        nm.placeholder = tr('Anzeigename');
        nm.value = it.name || '';
        nm.addEventListener('change', () => { it.name = nm.value; write(items); });
        const rm = el('button', css.btn, tr('Entfernen')); rm.type = 'button';
        rm.addEventListener('click', () => { items.splice(i, 1); write(items); render(); });
        row.appendChild(sel); row.appendChild(nm);
        // Optional: Differenz (Hauptzähler minus Unterzähler, z. B. Zählerkaskade) und eigener Preis
        if (f.minusKey) {
          row.appendChild(el('div', css.help + ';margin-top:8px', tr(f.minusLabel || 'Davon abziehen (Differenz, optional):')));
          const ms = el('select', css.input);
          const m0 = document.createElement('option'); m0.value = ''; m0.textContent = tr('— nichts abziehen —'); ms.appendChild(m0);
          const cur = Array.isArray(it[f.minusKey]) ? it[f.minusKey][0] : it[f.minusKey];
          all.forEach((e) => { if (e.id !== it[KEY]) { const o = document.createElement('option'); o.value = e.id; o.textContent = `${e.name} (${fmtState(e)})`; ms.appendChild(o); } });
          ms.value = cur || '';
          // #150: immer als Liste speichern (so zeigt "Alle Felder" den Wert), weitere eingetragene Zähler bleiben erhalten
          ms.addEventListener('change', () => { const rest = Array.isArray(it[f.minusKey]) ? it[f.minusKey].slice(1) : []; if (ms.value) it[f.minusKey] = [ms.value].concat(rest.filter((x) => x !== ms.value)); else if (rest.length) it[f.minusKey] = rest; else delete it[f.minusKey]; write(items); });
          row.appendChild(ms);
        }
        if (f.invertKey) {
          const ir = el('label', css.help + ';margin-top:8px;display:flex;gap:8px;align-items:center'), ic = document.createElement('input');
          ic.type = 'checkbox'; ic.checked = it[f.invertKey] === true;
          ic.addEventListener('change', () => { if (ic.checked) it[f.invertKey] = true; else delete it[f.invertKey]; write(items); });
          ir.appendChild(ic); ir.appendChild(document.createTextNode(tr(f.invertLabel || 'Vorzeichen umkehren (der Sensor meldet den Verbrauch negativ)')));
          row.appendChild(ir);
        }
        if (f.dailyKey) {
          row.appendChild(el('div', css.help + ';margin-top:8px', tr(f.dailyLabel || 'Tagesverbrauch heute (kWh, optional): eigene Kachel unten in der Karte')));
          const ds = el('select', css.input), d0 = document.createElement('option'); d0.value = ''; d0.textContent = tr('— keiner —'); ds.appendChild(d0);
          const eall = list(hass, 'energy');
          if (it[f.dailyKey] && !eall.some((e) => e.id === it[f.dailyKey])) { const o = document.createElement('option'); o.value = it[f.dailyKey]; o.textContent = it[f.dailyKey]; ds.appendChild(o); }
          eall.forEach((e) => { const o = document.createElement('option'); o.value = e.id; o.textContent = `${e.name} (${fmtState(e)})`; ds.appendChild(o); });
          ds.value = it[f.dailyKey] || '';
          ds.addEventListener('change', () => { if (ds.value) it[f.dailyKey] = ds.value; else { delete it[f.dailyKey]; delete it[f.dailyFromHomeKey]; } write(items); render(); });
          row.appendChild(ds);
          if (it[f.dailyKey] && f.dailyFromHomeKey) {
            const fr = el('label', css.help + ';margin-top:6px;display:flex;gap:8px;align-items:center'), fc = document.createElement('input');
            fc.type = 'checkbox'; fc.checked = it[f.dailyFromHomeKey] === true;
            fc.addEventListener('change', () => { if (fc.checked) it[f.dailyFromHomeKey] = true; else delete it[f.dailyFromHomeKey]; write(items); });
            fr.appendChild(fc); fr.appendChild(document.createTextNode(tr('Von „Haus heute“ abziehen')));
            row.appendChild(fr);
          }
        }
        if (f.priceKey) {
          const pr = el('input', css.input + ';margin-top:6px');
          pr.type = 'number'; pr.step = '0.1';
          pr.placeholder = tr(f.priceLabel || 'Eigener Preis in Cent pro kWh (optional)');
          pr.value = typeof it[f.priceKey] === 'number' ? it[f.priceKey] : '';
          pr.addEventListener('change', () => { const v = parseFloat(pr.value); if (isNaN(v)) delete it[f.priceKey]; else it[f.priceKey] = v; write(items); });
          row.appendChild(pr);
        }
        row.appendChild(rm);
        wrap.appendChild(row);
      });
      if (items.length < (f.max || 8)) {
        const add = el('div', css.box);
        add.appendChild(el('div', css.help, tr('Verbraucher hinzufügen:')));
        const sel = el('select', css.input);
        const o0 = document.createElement('option'); o0.value = ''; o0.textContent = tr('— Sensor wählen —'); sel.appendChild(o0);
        sugs.forEach((e) => { const o = document.createElement('option'); o.value = e.id; o.textContent = `${e.name} (${fmtState(e)})`; sel.appendChild(o); });
        sel.addEventListener('change', () => {
          if (!sel.value) return;
          const e = all.find((x) => x.id === sel.value);
          items.push({ [KEY]: sel.value, name: e ? e.name.replace(/\s*(leistung|power|energy power)\s*$/i, '') : '' });
          write(items); render();
        });
        add.appendChild(sel);
        if (f.statusKey) {
          add.appendChild(el('div', css.help + ';margin-top:10px', tr(f.statusLabel || 'Statuskachel ohne Leistungssensor hinzufügen (zeigt EIN oder AUS, zählt nicht zum Verbrauch):')));
          const ss = el('select', css.input), s0 = document.createElement('option'); s0.value = ''; s0.textContent = tr('— Schalter oder Binärsensor wählen —'); ss.appendChild(s0);
          list(hass, 'status').forEach((e) => { const o = document.createElement('option'); o.value = e.id; o.textContent = `${e.name} (${fmtState(e)})`; ss.appendChild(o); });
          ss.addEventListener('change', () => {
            if (!ss.value) return;
            const e = list(hass, 'status').find((x) => x.id === ss.value);
            items.push({ name: e ? e.name : '', [f.statusKey]: ss.value, secondary_mode: 'status' });
            write(items); render();
          });
          add.appendChild(ss);
        }
        wrap.appendChild(add);
      }
      return wrap;
    };

    function render() {
      root.innerHTML = '';
      const st = steps[step];
      // Fortschritt
      const prog = el('div', 'display:flex;gap:6px;margin:4px 0 10px;flex-wrap:wrap');
      steps.forEach((s, i) => {
        const b = el('button', 'cursor:pointer;padding:4px 10px;border-radius:999px;border:1px solid var(--divider-color,#555);background:' + (i === step ? 'var(--primary-color,#03a9f4)' : 'transparent') + ';color:' + (i === step ? 'var(--text-primary-color,#fff)' : 'inherit') + ';font:inherit;font-size:.85em', `${i + 1}. ${tr(s.short || s.title)}`);
        b.type = 'button';
        b.addEventListener('click', () => { step = i; render(); });
        prog.appendChild(b);
      });
      root.appendChild(prog);
      root.appendChild(el('div', 'font-size:1.15em;font-weight:700;margin:6px 0', tr(st.title)));
      if (st.text) root.appendChild(el('div', css.help + ';font-size:.95em', tr(st.text)));
      (st.fields || []).forEach((f) => {
        if (f.kind === 'bool') root.appendChild(fieldBool(f));
        else if (f.kind === 'number') root.appendChild(fieldInput(f, 'number'));
        else if (f.kind === 'text') root.appendChild(fieldInput(f, 'text'));
        else if (f.kind === 'list') root.appendChild(fieldList(f));
        else if (f.kind === 'choice') root.appendChild(fieldChoice(f));
        else if (f.kind === 'theme') root.appendChild(fieldTheme(f));
        else root.appendChild(fieldSelect(f));
      });
      if (st.summary) {
        const rows = st.summary(cfg, hass);
        const b = el('div', css.box);
        rows.forEach((r) => b.appendChild(el('div', 'margin:2px 0', tr(r))));
        root.appendChild(b);
      }
      const nav = el('div', 'margin-top:14px');
      if (step > 0) { const b = el('button', css.btn, tr('← Zurück')); b.type = 'button'; b.addEventListener('click', () => { step--; render(); }); nav.appendChild(b); }
      if (step < steps.length - 1) { const b = el('button', css.primary, tr('Weiter →')); b.type = 'button'; b.addEventListener('click', () => { step++; render(); }); nav.appendChild(b); }
      else if (opts.done) { const b = el('button', css.primary, tr('Fertig: alle Felder anzeigen')); b.type = 'button'; b.addEventListener('click', () => opts.done()); nav.appendChild(b); }
      root.appendChild(nav);
    }
    render();
    return {
      el: root,
      // Kommen die Entitäten erst nach dem Aufbau (Home Assistant setzt oft zuerst die Konfiguration), einmal neu zeichnen
      setHass(h) { const first = !hass || !hass.states; hass = h; if (first && h && h.states) render(); },
      setConfig(c) { cfg = JSON.parse(JSON.stringify(c || {})); render(); },
    };
  };

  WD.wizardList = list;
  WD.toList = arr;
  WD.wizardScore = score;
  WD.wizardFits = fits;
})();

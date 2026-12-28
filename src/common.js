/* Gemeinsame Helfer für alle energy-cockpit-Karten. Wird im Bundle als globales Objekt WD bereitgestellt. */
const WD = (() => {
  const state = { loc: 'de-DE', lang: 'de', currency: 'EUR', nloc: 'de-DE', group: true, h12: undefined };

  // Sprache, Zahlen- und Zeitformat und Währung. Standard: wie in Home Assistant eingestellt (Profil, Allgemein).
  // cfg.language ('de', 'en', 'nl' oder 'auto') legt die Sprache der Karte fest, unabhängig von Home Assistant
  const CARD_LANGS = ['de', 'en', 'nl', 'fr', 'fi', 'es', 'uk', 'da'];
  const LANG_OPTIONS = [{ value: 'auto', label: 'Automatisch, wie Home Assistant (Standard)' }, { value: 'de', label: 'Deutsch' }, { value: 'en', label: 'English' }, { value: 'nl', label: 'Nederlands' }, { value: 'fr', label: 'Français' }, { value: 'fi', label: 'Suomi' }, { value: 'es', label: 'Español' }, { value: 'uk', label: 'Українська' }, { value: 'da', label: 'Dansk' }];
  const NUMBER_LOCALES = { comma_decimal: 'en-US', decimal_comma: 'de-DE', space_comma: 'fr-FR', none: 'en-US' };
  const setLocale = (hass, cfg) => {
    if (!hass) return;
    const forced = cfg && typeof cfg.language === 'string' && cfg.language.trim().toLowerCase() !== 'auto' ? cfg.language.trim() : '';
    const requested = forced || (typeof hass.language === 'string' && hass.language ? hass.language : 'de-DE');
    try { state.loc = Intl.getCanonicalLocales(requested)[0] || 'de-DE'; } catch (e) { state.loc = 'de-DE'; }
    let language = state.loc.split('-')[0].toLowerCase();
    if (language === 'ua') language = 'uk';
    state.lang = CARD_LANGS.includes(language) ? language : 'de';
    state.currency = (hass.config && hass.config.currency) || state.currency;
    const hl = hass.locale || {}, nav = (typeof navigator !== 'undefined' && navigator.language) || state.loc;
    state.nloc = hl.number_format === 'system' ? nav : NUMBER_LOCALES[hl.number_format] || state.loc;
    state.group = hl.number_format !== 'none';
    // #132: Monats- und Tagesgrenzen der Statistik gelten in der Zeitzone von Home Assistant, nicht des Geräts. Gleiche Zone: Gerätezeit wie bisher
    const tz = hass.config && hass.config.time_zone;
    state.tz = undefined;
    if (typeof tz === 'string' && tz) { try { if (new Intl.DateTimeFormat('en-US', { timeZone: tz }).resolvedOptions().timeZone !== new Intl.DateTimeFormat().resolvedOptions().timeZone) state.tz = tz; } catch (e) { /* unbekannte Zone: Gerätezeit */ } }
    state.h12 = hl.time_format === 'am_pm' ? true : hl.time_format === 'twenty_four' ? false : hl.time_format === 'system' ? new Intl.DateTimeFormat(nav, { hour: 'numeric' }).resolvedOptions().hour12 : undefined;
  };

  const PAL = { pv: '255,197,61', imp: '255,92,122', exp: '52,211,153', bat: '96,165,250', chg: '56,189,248', dis: '96,165,250', home: '34,211,238', mut: '139,151,179', gas: '249,115,22', wat: '59,130,246', sth: '251,146,60', gen: '163,230,53' };
  const TH = 10;
  // colors (optional, Energiefluss): eigene Farben je Karte. Schluessel: pv, grid_import, grid_export, battery, battery_charge, battery_discharge, home, gas, water.
  // Ohne battery_discharge entlaedt die Batterie in der Farbe der Batterie. Ungueltige Werte werden ignoriert
  const COLOR_KEYS = { pv: 'pv', grid_import: 'imp', grid_export: 'exp', battery: 'bat', battery_charge: 'chg', battery_discharge: 'dis', home: 'home', gas: 'gas', water: 'wat', solar_thermal: 'sth' };
  const palFor = (colors) => {
    const p = Object.assign({}, PAL), o = {};
    if (colors && typeof colors === 'object') {
      Object.keys(COLOR_KEYS).forEach((k) => { const v = accentRgb(colors[k]); if (v) o[COLOR_KEYS[k]] = v; });
    }
    Object.assign(p, o);
    if (o.bat && !o.dis) p.dis = o.bat;
    return { pal: p, set: Object.keys(o).length > 0 };
  };

  // #73: colors auch in Statistik und Geräten: CSS-Variablen nur für gesetzte Schlüssel, z. B. { pv: '--pv' } -> "--pv:r,g,b;"
  const colorVars = (colors, map) => {
    if (!colors || typeof colors !== 'object') return '';
    return Object.keys(map).map((k) => { const v = accentRgb(colors[k]); return v ? map[k] + ':' + v + ';' : ''; }).join('');
  };
  // Farbe "#hex" oder "r,g,b" -> "r,g,b"; alles andere wird verworfen
  const accentRgb = (a) => {
    if (typeof a !== 'string') return '';
    const s = a.trim();
    const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s);
    if (m) {
      let h = m[1];
      if (h.length === 3) h = h.split('').map((x) => x + x).join('');
      return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).join(',');
    }
    return /^\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}$/.test(s) ? s.replace(/\s+/g, '') : '';
  };
  // Sichere Farbe für style-Attribute: Palettenname, "#hex" oder "r,g,b", sonst Standardwert
  const rgb = (c, def) => {
    if (c && PAL[c]) return PAL[c];
    return accentRgb(c) || def || PAL.bat;
  };
  const num = (h, id) => {
    if (!id) return null;
    const s = h.states[id];
    if (!s || ['unavailable', 'unknown', ''].includes(s.state)) return null;
    const v = parseFloat(s.state);
    return isNaN(v) ? null : v;
  };
  // Leistung in W (kW und MW werden umgerechnet)
  const watt = (h, id) => {
    const v = num(h, id);
    if (v === null) return null;
    const u = h.states[id].attributes.unit_of_measurement || 'W';
    const ul = String(u).toLowerCase();
    return ul === 'kw' ? v * 1000 : ul === 'mw' ? v * 1e6 : v;
  };
  // Energie in kWh (Wh und MWh werden umgerechnet, ohne Einheit gilt kWh). raw: Wert ungeprüft übernehmen (energy_unit: kwh)
  const kwh = (h, id, raw) => {
    if (!h || !id) return null;
    const v = num(h, id);
    if (v === null || raw) return v;
    const ul = String(h.states[id].attributes.unit_of_measurement || '').toLowerCase();
    return ul === 'wh' ? v / 1000 : ul === 'mwh' ? v * 1000 : v;
  };
  const rawUnits = (c) => !!c && String(c.energy_unit || '').toLowerCase() === 'kwh';
  // Zusatz für recorder/statistics_during_period: Home Assistant liefert Energie in kWh und Leistung in W
  const statUnits = (c) => (rawUnits(c) ? {} : { units: { energy: 'kWh', power: 'W' } });
  // Ausreißerfilter für Gesamtzähler (#175, #70). Mit jump_limit_kw (größte denkbare Leistung in kW) zählt ein Zeitraum, dessen Zuwachs größer ist als Limit mal Stunden, als Sprung in der
  // Statistik (zum Beispiel springt ein Zähler kurz auf 0 und zählt danach den ganzen Lebenswert neu) und wird als 0 gewertet. Monatszeilen kommen dazu aus Tageswerten, sonst blieben Sprünge im Monat versteckt.
  // start_date (optional, #188/#190): Inbetriebnahme. Statistik vor diesem Tag zählt nicht mit (gebrauchter Zähler, alte Daten). JJJJ-MM-TT oder JJJJ-MM, sonst 0
  const startDateOf = (c) => {
    const m = c && String(c.start_date == null ? '' : c.start_date).trim().match(/^(\d{4})-(\d{1,2})(?:-(\d{1,2}))?$/);
    return m ? new Date(+m[1], +m[2] - 1, m[3] ? +m[3] : 1).getTime() : 0;
  };
  // #144: virtuelle Summenzähler (c._vsum: { virtuelle ID: [echte IDs] }). Die Statistik der echten Zähler wird je Zeitabschnitt addiert
  const PV_SUM = '__energy_cockpit_pv_sum__';
  const vsumHass = (h, c) => {
    if (!h || !c || !c._vsum) return h;
    const raw = rawUnits(c), states = Object.assign({}, h.states);
    Object.keys(c._vsum).forEach((vid) => {
      let t = 0, bad = false;
      c._vsum[vid].forEach((id) => { const v = kwh(h, id, raw); if (v === null || v === undefined) bad = true; else t += v; });
      states[vid] = { entity_id: vid, state: bad ? 'unavailable' : String(t), attributes: { unit_of_measurement: 'kWh', device_class: 'energy', state_class: 'total_increasing' }, last_updated: '' };
    });
    const out = Object.create(h); out.states = states; return out;
  };
  const statCall = async (h, c, p) => {
    if (c && c._vsum && Array.isArray(p.statistic_ids) && p.statistic_ids.some((id) => c._vsum[id])) {
      const real = [...new Set(p.statistic_ids.flatMap((id) => c._vsum[id] || [id]))];
      const res = await statCall(h, Object.assign({}, c, { _vsum: null }), Object.assign({}, p, { statistic_ids: real }));
      const out = {};
      p.statistic_ids.forEach((id) => {
        if (!c._vsum[id]) { if (res && res[id]) out[id] = res[id]; return; }
        const by = {};
        c._vsum[id].forEach((rid) => ((res && res[rid]) || []).forEach((r) => {
          const k = typeof r.start === 'number' ? r.start : Date.parse(r.start), o = by[k] || (by[k] = { start: r.start, end: r.end });
          ['change', 'sum', 'state'].forEach((f) => { if (typeof r[f] === 'number') o[f] = (o[f] || 0) + r[f]; });
        }));
        const rows = Object.keys(by).map(Number).sort((a, b) => a - b).map((k) => by[k]);
        if (rows.length) out[id] = rows;
      });
      return out;
    }
    const lim = c && Number(c.jump_limit_kw) > 0 ? Number(c.jump_limit_kw) : 0, sd = startDateOf(c);
    const chg = Array.isArray(p.types) && p.types.indexOf('change') >= 0;
    if (!sd && (!lim || !chg)) return h.callWS(p);
    let q = p;
    if (sd) {
      if (q.end_time && Date.parse(q.end_time) <= sd) return {};
      if (Date.parse(q.start_time) < sd) q = Object.assign({}, q, { start_time: new Date(sd).toISOString() });
      if (!chg) return h.callWS(q);
    }
    // Monate aus Tageswerten: Sprünge im Monat werden sichtbar, und ein Startdatum mitten im Monat zählt erst ab diesem Tag
    const asMonth = q.period === 'month';
    const res = await h.callWS(asMonth ? Object.assign({}, q, { period: 'day' }) : q);
    const hours = { '5minute': 1 / 12, hour: 1, day: 24 }[asMonth ? 'day' : q.period];
    const ms = (r) => (typeof r.start === 'number' ? r.start : Date.parse(r.start));
    Object.keys(res || {}).forEach((id) => {
      const rows = (res[id] || []).filter((r) => !sd || ms(r) >= sd).map((r) => (lim && typeof r.change === 'number' && hours && r.change > lim * hours ? Object.assign({}, r, { change: 0 }) : r));
      if (!asMonth) { res[id] = rows; return; }
      const by = {};
      rows.forEach((r) => {
        const d = new Date(ms(r)), k = new Date(d.getFullYear(), d.getMonth(), 1).getTime();
        const o = by[k] || (by[k] = { start: k, end: new Date(d.getFullYear(), d.getMonth() + 1, 1).getTime(), change: 0 });
        if (typeof r.change === 'number') o.change += r.change;
      });
      res[id] = Object.keys(by).map(Number).sort((a, b) => a - b).map((k) => by[k]);
    });
    return res;
  };
  // Herkunft des Verbrauchs (Donut, Verlauf, #163): Netz, Solar direkt, Batterie. Lädt die Batterie aus dem Netz, steckt diese Menge im Netzbezug und kommt später noch einmal als Entladung heraus.
  // Sie zählt deshalb nur bei der Batterie: Netzladung = Ladung, die der Solarüberschuss (PV minus Einspeisung) nicht deckt. Mit pv_ac (ac=true) bleibt die Rechnung wie bisher.
  // o: {pv, imp, exp, chg, dis} eines Zeitraums, optional gc: schon Stunde für Stunde gerechnete Netzladung (genauer als aus den Summen, denn nachts Netzladung und tags direkte Solarnutzung gleichen sich in Tages- und Monatssummen aus); cons: Verbrauch dazu, g2: Bezug des zweiten Zählers (zählt zum Netz)
  const sourceSplit = (o, cons, ac, g2) => {
    const imp = Math.max(0, o.imp || 0), dis = Math.max(0, o.dis || 0), gc = ac ? 0 : typeof o.gc === 'number' ? Math.max(0, o.gc) : Math.max(0, (o.chg || 0) - Math.max(0, (o.pv || 0) - (o.exp || 0)));
    const grid = Math.max(0, imp - gc) + (g2 || 0);
    return { grid, sol: Math.max(0, cons - grid - dis), dis, gc };
  };
  // Zahl oder Entität; sonst Standardwert
  const val = (h, v, def) => {
    if (typeof v === 'number') return v;
    if (typeof v === 'string') { const x = num(h, v); return x === null ? def : x; }
    return def;
  };
  // Preis in Euro pro kWh: Sensor, Helfer oder Zahl, sonst fester Preis in Cent (…_ct), sonst Standardwert
  const price = (h, v, ct, def) => { const x = val(h, v, null); if (x !== null) return x; return typeof ct === 'number' && ct >= 0 ? ct / 100 : def; };

  // grid_price_times (optional, #105): Preise nach Uhrzeit in ganzen Stunden, jeden Tag gleich. Liste {from, to, ct} (Uhrzeit als Zahl oder "HH:MM"), auch über Mitternacht
  // (zum Beispiel 22 bis 6). Der erste passende Eintrag gilt, sonst der normale Preis. Gibt eine Liste {from, to, eur} zurück, ungültige Einträge fallen weg
  const hourOf = (v) => { if (typeof v === 'number') return v; const m = String(v).trim().match(/^(\d{1,2})(?::(\d{2}))?$/); return m ? +m[1] + (m[2] ? +m[2] / 60 : 0) : NaN; };
  const priceTimes = (l) => (Array.isArray(l) ? l : l && typeof l === 'object' ? Object.keys(l).sort((a, b) => a - b).map((k) => l[k]) : [])
    .filter((x) => x && typeof x === 'object')
    .map((x) => ({ from: hourOf(x.from), to: hourOf(x.to), eur: parseFloat(String(x.ct).replace(',', '.')) / 100 }))
    .filter((x) => isFinite(x.from) && isFinite(x.to) && x.from >= 0 && x.from <= 24 && x.to >= 0 && x.to <= 24 && x.from !== x.to && isFinite(x.eur) && x.eur >= 0);
  // Preis zu einer Uhrzeit (Stunde als Zahl, zum Beispiel 5,5 für 5:30), null außerhalb aller Zeiten
  const timesPrice = (times, hr) => { for (let i = 0; i < times.length; i++) { const t = times[i]; if (t.from < t.to ? hr >= t.from && hr < t.to : hr >= t.from || hr < t.to) return t.eur; } return null; };
  // #239: frühere Preise für einen Tag (JJJJ-MM-TT). hist = *_history [{until, ct}] (gilt bis einschließlich until), mon = *_monthly {"JJJJ-MM": ct}
  // (gilt ab dem Monat, bis ein neuerer Eintrag kommt; nach dem letzten Eintrag gilt er weiter). Vor allen Einträgen: nowEur (Sensor bzw. fester Preis)
  const priceHist = (l) => (Array.isArray(l) ? l : []).filter((x) => x && x.until && typeof x.ct === 'number').map((x) => ({ until: String(x.until), eur: x.ct / 100 })).sort((a, b) => (a.until < b.until ? -1 : 1));
  const priceMonthly = (m) => (m && typeof m === 'object' && !Array.isArray(m) ? Object.keys(m) : []).filter((k) => /^\d{4}-\d{2}$/.test(k) && isFinite(parseFloat(String(m[k]).replace(',', '.')))).sort().map((k) => ({ from: k, eur: parseFloat(String(m[k]).replace(',', '.')) / 100 }));
  const priceOn = (day, hist, mon, nowEur) => {
    if (mon && mon.length) { let hit = null; for (const x of mon) if (x.from <= day.slice(0, 7)) hit = x; if (hit) return hit.eur; }
    const h = (hist || []).find((x) => day.slice(0, x.until.length) <= x.until);
    return h ? h.eur : nowEur;
  };
  // Preis jetzt: Preis der aktuellen Uhrzeit aus grid_price_times, sonst der normale Preis (Sensor, Helfer oder fester Preis)
  const priceNow = (h, c, def, d) => {
    const t = priceTimes(c && c.grid_price_times), x = d || new Date(), hit = t.length ? timesPrice(t, x.getHours() + x.getMinutes() / 60) : null;
    return hit !== null ? hit : price(h, c && c.grid_price, c && c.grid_price_ct, def);
  };

  // #132: Date, das Kalenderfelder (Jahr, Monat, Tag, Stunde) und new Date(y, m, d ...) in der Zeitzone von Home Assistant rechnet.
  // Die Statistik von Home Assistant teilt Monate und Tage nach ihrer eigenen Zeitzone ein; liegt das Gerät in einer anderen,
  // landeten die Zeilen sonst im Vormonat oder am Vortag. Ohne abweichende Zone (state.tz leer) verhält sich ZDate wie Date.
  const ZF = {};
  const zparts = (ms, tz) => {
    const f = ZF[tz] || (ZF[tz] = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }));
    const o = {};
    f.formatToParts(new Date(ms)).forEach((p) => { if (p.type !== 'literal') o[p.type] = +p.value; });
    return o;
  };
  const zoff = (ms, tz) => { const p = zparts(ms, tz); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ms / 1000) * 1000; };
  // Wandzeit (als UTC-Millisekunden) in der Zone tz -> echter Zeitpunkt; bei der Zeitumstellung gilt der spätere Zeitpunkt
  const zfrom = (wall, tz) => { let t = wall - zoff(wall, tz); const t2 = wall - zoff(t, tz); return t2; };
  let zc = { ms: NaN, tz: '', p: null };
  class ZDate extends Date {
    // Aktuelle Zeit über das globale Date holen, damit eine ersetzte Uhr (Tests) auch hier gilt
    static now() { return Date.now(); }
    constructor(...a) {
      if (!a.length) super(Date.now());
      else if (a.length > 1 && state.tz) super(zfrom(Date.UTC(a[0], a[1], a[2] === undefined ? 1 : a[2], a[3] || 0, a[4] || 0, a[5] || 0, a[6] || 0), state.tz));
      else super(...a);
    }
    _z() {
      const ms = this.getTime();
      if (zc.ms !== ms || zc.tz !== state.tz) zc = { ms, tz: state.tz, p: zparts(ms, state.tz) };
      return zc.p;
    }
    getFullYear() { return state.tz ? this._z().year : super.getFullYear(); }
    getMonth() { return state.tz ? this._z().month - 1 : super.getMonth(); }
    getDate() { return state.tz ? this._z().day : super.getDate(); }
    getHours() { return state.tz ? this._z().hour : super.getHours(); }
    getMinutes() { return state.tz ? this._z().minute : super.getMinutes(); }
    getDay() { if (!state.tz) return super.getDay(); const p = this._z(); return new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay(); }
    // Als Schlüssel für „derselbe Tag“ (Grundlast je Nacht): Datum in der Zone, nicht im Format von Date
    toDateString() { if (!state.tz) return super.toDateString(); const p = this._z(); return p.year + '-' + p.month + '-' + p.day; }
    toLocaleDateString(l, o) { return super.toLocaleDateString(l, state.tz && !(o && o.timeZone) ? Object.assign({}, o, { timeZone: state.tz }) : o); }
  }

  // Farbschemen: alle Karten färben sich über CSS-Variablen. Standard ist "dunkel" (bisheriges Design).
  const THEMES = {
    dunkel: { n: 'Dunkel', d: 'Mitternachtsblau (Standard)', ov: '255,255,255', bg0: '#070b14', bg1: '#121b30', bg2: '#172440', panel: '#0c1322', txt: '#e8eefc', mut: '139,151,179', stroke: 'rgba(255,255,255,.08)', glass: 'rgba(255,255,255,.035)', y1: '#fef08a', o1: '#fed7aa', y0: '#fff7c2' },
    graphit: { n: 'Graphit', d: 'Neutrales Dunkelgrau', ov: '255,255,255', bg0: '#101011', bg1: '#242427', bg2: '#2e2e32', panel: '#1b1b1e', txt: '#ececee', mut: '152,152,162', stroke: 'rgba(255,255,255,.09)', glass: 'rgba(255,255,255,.04)', y1: '#fef08a', o1: '#fed7aa', y0: '#fff7c2' },
    hell: { n: 'Hell', d: 'Weiß mit kühlem Grau', ov: '15,23,42', bg0: '#e6ecf5', bg1: '#ffffff', bg2: '#f1f5f9', panel: '#ffffff', txt: '#0f172a', mut: '71,85,105', stroke: 'rgba(15,23,42,.12)', glass: 'rgba(15,23,42,.04)', y1: '#a16207', o1: '#c2410c', y0: '#854d0e' },
    warm: { n: 'Warm', d: 'Helles Papier', ov: '60,40,20', bg0: '#ece2d2', bg1: '#fbf6ec', bg2: '#f5ecdc', panel: '#fffaf0', txt: '#2b2118', mut: '115,98,82', stroke: 'rgba(60,40,20,.15)', glass: 'rgba(60,40,20,.05)', y1: '#a16207', o1: '#c2410c', y0: '#854d0e' },
    ha: { n: 'Home Assistant', d: 'Farben deines HA-Designs', ov: '128,128,128', bg0: 'var(--card-background-color,#1c1c1c)', bg1: 'var(--card-background-color,#1c1c1c)', bg2: 'var(--secondary-background-color,#2b2b2b)', panel: 'var(--secondary-background-color,#222)', txt: 'var(--primary-text-color,#e1e1e1)', mut: '128,128,128', stroke: 'rgba(128,128,128,.28)', glass: 'rgba(128,128,128,.08)', y1: 'var(--warning-color,#d97706)', o1: 'var(--warning-color,#d97706)', y0: 'var(--warning-color,#d97706)' },
  };
  const THEME_LABELS = { dunkel: 'Dunkel (Mitternacht, Standard)', graphit: 'Graphit (neutrales Dunkelgrau)', hell: 'Hell', warm: 'Warm (helles Papier)', auto: 'Automatisch (hell oder dunkel wie Home Assistant)', ha: 'Farben des Home-Assistant-Designs' };
  const THEME_OPTIONS = ['dunkel', 'graphit', 'hell', 'warm', 'auto', 'ha'].map((v) => ({ value: v, label: THEME_LABELS[v] }));
  const themeVars = (t) => `--ov:${t.ov};--bg0:${t.bg0};--bg1:${t.bg1};--bg2:${t.bg2};--panel:${t.panel};--txt:${t.txt};--mut:${t.mut};--stroke:${t.stroke};--glass:${t.glass};--y1:${t.y1};--o1:${t.o1};--y0:${t.y0}`;
  const themeCss = () => ':host{' + themeVars(THEMES.dunkel) + '}\n'
    + Object.keys(THEMES).filter((k) => k !== 'dunkel').map((k) => `:host([data-theme="${k}"]){${themeVars(THEMES[k])}}`).join('\n') + '\n';
  // Setzt data-theme (und optional --acc) am Kartenelement. cfg = Kartenkonfiguration, hass für "auto".
  const applyTheme = (el, cfg, hass) => {
    if (cfg) { el._ecTheme = cfg.theme; el._ecAccent = cfg.accent; el._ecCol = cfg.colors && typeof cfg.colors === 'object' ? cfg.colors : null; }
    let t = el._ecTheme || 'dunkel';
    if (t === 'auto') {
      let dark = true;
      if (hass && hass.themes && typeof hass.themes.darkMode === 'boolean') dark = hass.themes.darkMode;
      else if (window.matchMedia) dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      t = dark ? 'dunkel' : 'hell';
    }
    if (!THEMES[t]) t = 'dunkel';
    if (el.getAttribute('data-theme') !== t) el.setAttribute('data-theme', t);
    const a = accentRgb(el._ecAccent);
    if (a) el.style.setProperty('--acc', a); else el.style.removeProperty('--acc');
    // #73: colors.text_muted (graue Beschriftungen) und colors.text (Werte, Titel) für jedes Farbschema, z. B. dunkler im hellen Schema
    const col = el._ecCol || {};
    const mu = accentRgb(col.text_muted), tx = accentRgb(col.text);
    if (mu) el.style.setProperty('--mut', mu); else el.style.removeProperty('--mut');
    if (tx) el.style.setProperty('--txt', 'rgb(' + tx + ')'); else el.style.removeProperty('--txt');
  };
  const hhmm = (d) => new Date(d).toLocaleTimeString(state.loc, state.h12 === undefined ? { hour: '2-digit', minute: '2-digit' } : { hour: '2-digit', minute: '2-digit', hour12: state.h12 });
  const clock = (ms) => hhmm(ms);
  const nf = (v, d) => Number(v).toLocaleString(state.nloc, { minimumFractionDigits: d, maximumFractionDigits: d, ...(state.group ? {} : { useGrouping: false }) });
  // onlyW: immer in Watt, nie in kW umschalten (Option watt_only)
  // d (optional): feste Nachkommastellen aus der Option decimals; ohne d bleibt die bisherige Darstellung. Watt bleiben immer ganzzahlig
  const splitW = (w, onlyW, d) => {
    if (w === null || w === undefined || isNaN(w)) return ['—', ''];
    const a = Math.abs(w);
    if (a >= 999.5 && !onlyW) return [nf(a / 1000, typeof d === 'number' ? d : a >= 10000 ? 1 : 2), 'kW'];
    return [nf(Math.round(a), 0), 'W'];
  };
  const fW = (w, onlyW, d) => splitW(w, onlyW, d).join(' ');
  const fKwh = (v, d) => (v === null || v === undefined || !isFinite(v) ? '—' : nf(v, typeof d === 'number' ? d : v >= 100 ? 0 : 1));
  const fPct = (v, d) => (v === null || !isFinite(v) ? '—' : (typeof d === 'number' ? nf(Math.max(0, Math.min(1, v)) * 100, d) : Math.round(Math.max(0, Math.min(1, v)) * 100)) + ' %');
  // Option decimals (#25): Zahl = Nachkommastellen für Energie (kWh); Objekt { energy, power, percentage } einzeln. power gilt für kW-Werte
  const decOf = (c) => {
    const n = (v) => { const x = parseInt(v, 10); return isNaN(x) ? undefined : Math.max(0, Math.min(3, x)); };
    const v = c && c.decimals;
    if (v === undefined || v === null || v === '') return {};
    if (typeof v === 'object') return { e: n(v.energy), p: n(v.power), q: n(v.percentage) };
    return { e: n(v) };
  };
  // Währungssymbol aus Home Assistant (€, $, £ …)
  const cur = () => {
    try {
      const p = new Intl.NumberFormat(state.nloc, { style: 'currency', currency: state.currency, currencyDisplay: 'narrowSymbol' }).formatToParts(0);
      const x = p.find((q) => q.type === 'currency');
      return x ? x.value : state.currency;
    } catch (e) { return state.currency; }
  };
  const esc = (s) => String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Navigation innerhalb von Home Assistant (funktioniert auch im Kiosk-Modus ohne Kopfzeile)
  const haNavigate = (path) => {
    const url = path + (location.search.includes('kiosk') && !path.includes('?') ? '?kiosk' : '');
    history.pushState(null, '', url);
    window.dispatchEvent(new CustomEvent('location-changed', { detail: { replace: false } }));
  };

  // #247 (Markus): tap_action wie bei den Standardkarten von Home Assistant: more-info, navigate, url, perform-action (call-service), toggle, none.
  // Gibt false zurück, wenn keine Aktion eingestellt ist: dann gilt das bisherige Verhalten der Karte
  // Einheitlicher Look (#95 PV-Joe, Diskussion #251): dieselben Donuts im Glas-Stil, getönten Kacheln, Reiter und Balken in allen Karten.
  // Seit 0.53.0 der Standard. look: classic behält das bisherige Aussehen der Karte
  const uni = (c) => !(c && (c.look === 'classic' || c.look === 'klassisch'));
  // Gemeinsamer Donut: runde Segmente mit Lücke, Verlauf von innen blass nach außen voll, Anteile am Ring, in der Mitte Wert und Einheit.
  // glass: umlaufende Punkte und innerer Ring mit Verlauf wie beim Haus im Energiefluss. seg: [{ v, rgb: '255,92,122' }]
  let dnN = 0;
  const donut = (o) => {
    const seg = (o.seg || []).filter((s) => s.v > 0), tot = seg.reduce((a, s) => a + s.v, 0), id = 'wdn' + (dnN++);
    const R = 46, C = 2 * Math.PI * R, W = 12, GV = 3, n = seg.length;
    const ink = (rgb) => { const m = String(rgb).split(',').map(Number); const l = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return m.length === 3 && 0.2126 * l(m[0]) + 0.7152 * l(m[1]) + 0.0722 * l(m[2]) > 0.33 ? '#0b1020' : '#fff'; };
    let off = 0, arcs = '', pcs = '', defs = '';
    seg.forEach((s, i) => {
      const f = s.v / tot, len = f * C, round = n > 1 && len >= W + GV + 3;
      const d = round ? len - GV - W : Math.max(0, len - (n > 1 ? 1.2 : 0)), st = round ? off + GV / 2 + W / 2 : off;
      defs += `<radialGradient id="${id}g${i}" gradientUnits="userSpaceOnUse" cx="60" cy="60" r="${R + W / 2}"><stop offset="${((R - W / 2) / (R + W / 2)).toFixed(3)}" stop-color="rgb(${s.rgb})" stop-opacity=".45"></stop><stop offset="1" stop-color="rgb(${s.rgb})"></stop></radialGradient>`;
      arcs += `<circle r="${R}" cx="60" cy="60" fill="none" stroke="url(#${id}g${i})" stroke-width="${W}"${round ? ' stroke-linecap="round"' : ''} stroke-dasharray="${d.toFixed(2)} ${(C - d).toFixed(2)}" stroke-dashoffset="${(-st).toFixed(2)}" transform="rotate(-90 60 60)"></circle>`;
      if (f >= 0.08 && o.pct !== false) {
        const a = (off + len / 2) / C * 2 * Math.PI - Math.PI / 2, x = 60 + R * Math.cos(a), y = 60 + R * Math.sin(a);
        let deg = a * 180 / Math.PI + 90; if (deg > 90 && deg < 270) deg -= 180;
        pcs += `<text fill="${ink(s.rgb)}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="8" font-weight="800" text-anchor="middle" dominant-baseline="central" transform="rotate(${deg.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})">${Math.round(f * 100)}%</text>`;
      }
      off += len;
    });
    const g = o.glass !== false;
    const glass = g ? `<circle r="36" cx="60" cy="60" fill="url(#${id}in)" stroke="url(#${id}ln)" stroke-width=".8"></circle><circle class="wdn-orb" r="57" cx="60" cy="60" fill="none" stroke="rgba(var(--ov),.32)" stroke-width="1.3" stroke-linecap="round" stroke-dasharray=".01 3.4"></circle>` : '';
    if (g) defs += `<radialGradient id="${id}in" cx="50%" cy="40%" r="65%"><stop offset="0" stop-color="rgba(var(--ov),.10)"></stop><stop offset="1" stop-color="rgba(var(--ov),0)"></stop></radialGradient><linearGradient id="${id}ln" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="rgba(var(--ov),.45)"></stop><stop offset="1" stop-color="rgba(var(--ov),.08)"></stop></linearGradient>`;
    const mid = o.center === undefined || o.center === null ? '' : `<text x="60" y="${o.unit ? 60 : 64}" font-size="15" font-weight="800" fill="var(--txt)" text-anchor="middle">${esc(o.center)}</text>${o.unit ? `<text x="60" y="72" font-size="7" font-weight="600" fill="rgb(var(--mut))" text-anchor="middle" letter-spacing=".04em">${esc(o.unit)}</text>` : ''}`;
    return `<svg class="wdn${o.cls ? ' ' + o.cls : ''}" viewBox="0 0 120 120" role="img"${o.label ? ` aria-label="${esc(o.label)}"` : ''}><style>.wdn-orb{transform-origin:60px 60px;animation:wdnOrb 40s linear infinite}@keyframes wdnOrb{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.wdn-orb{animation:none}}</style><defs>${defs}</defs>${glass}<circle r="${R}" cx="60" cy="60" fill="none" stroke="rgba(var(--ov),.06)" stroke-width="${W}"></circle>${arcs}${pcs}${mid}</svg>`;
  };

  const doAction = (el, hass, a, ent) => {
    if (!a || typeof a !== 'object' || !a.action) return false;
    const e = a.entity || ent, k = a.action;
    if (k === 'none') return true;
    if (k === 'more-info') { if (e) el.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: e }, bubbles: true, composed: true })); return true; }
    if (k === 'navigate') { if (a.navigation_path) haNavigate(a.navigation_path); return true; }
    if (k === 'url') { if (a.url_path) window.open(a.url_path, a.new_tab === false ? '_self' : '_blank', 'noopener'); return true; }
    if (k === 'toggle') { if (e && hass) hass.callService('homeassistant', 'toggle', { entity_id: e }); return true; }
    if (k === 'perform-action' || k === 'call-service') {
      const sv = a.perform_action || a.service;
      if (sv && hass && sv.includes('.')) { const [d, n] = sv.split('.'); hass.callService(d, n, Object.assign({}, a.data || a.service_data || {}), a.target); }
      return true;
    }
    if (k === 'fire-dom-event') { el.dispatchEvent(new CustomEvent('ll-custom', { detail: a, bubbles: true, composed: true })); return true; }
    return false;
  };

  // Keep-Awake für Echo Show (Silk): spielt nach einer Berührung eine lautlose Audiodatei in Schleife,
  // damit Silk den Browser nicht wegen Inaktivität schließt. Global, läuft über alle Ansichten weiter.
  const KA = (() => {
    if (window.__energyCockpitKA) return window.__energyCockpitKA;
    const ka = { enabled: false, active: false, silk: /Silk/i.test(navigator.userAgent), subs: new Set() };
    const silentWav = () => {
      const n = 8000, b = new Uint8Array(44 + n), v = new DataView(b.buffer);
      const str = (o, t) => { for (let i = 0; i < t.length; i++) b[o + i] = t.charCodeAt(i); };
      str(0, 'RIFF'); v.setUint32(4, 36 + n, true); str(8, 'WAVE'); str(12, 'fmt ');
      v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true);
      str(36, 'data'); v.setUint32(40, n, true); b.fill(128, 44);
      let bin = '';
      for (let i = 0; i < b.length; i++) bin += String.fromCharCode(b[i]);
      return 'data:audio/wav;base64,' + btoa(bin);
    };
    ka.notify = () => ka.subs.forEach((f) => { try { f(ka); } catch (e) { /* ignore */ } });
    ka.start = () => {
      if (ka.active || ka.starting) return;
      ka.starting = true;
      const a = ka.audio || (ka.audio = new Audio(silentWav()));
      a.loop = true;
      const ok = () => {
        ka.starting = false; ka.active = true; ka.notify();
        if (!ka.timer) ka.timer = setInterval(() => { try { a.load(); a.play().catch(() => {}); } catch (e) { /* ignore */ } }, 60000);
      };
      const fail = () => { ka.starting = false; ka.active = false; ka.notify(); };
      try { const p = a.play(); if (p && p.then) p.then(ok).catch(fail); else ok(); } catch (e) { fail(); }
    };
    const onTouch = () => { if (ka.enabled) ka.start(); };
    window.addEventListener('pointerdown', onTouch, true);
    window.addEventListener('touchstart', onTouch, true);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && ka.active && ka.audio) ka.audio.play().catch(() => { ka.active = false; ka.notify(); });
    });
    window.__energyCockpitKA = ka;
    return ka;
  })();


  // #110: Preisvorschau aus den Attributen gängiger Sensoren, gemittelt je Stunde (auch 15-Minuten-Preise). Nord Pool: raw_today/raw_tomorrow,
  // EPEX Spot: data, Tibber und andere: today/tomorrow, prices, forecast. Einträge mit Startzeit und Preis; reine Zahlenlisten zählen als Stunden ab 0 Uhr.
  // Schlüssel je Stunde "JJJJ-MM-TT HH" (Ortszeit)
  const p2 = (n) => String(n).padStart(2, '0');
  const hourKey = (t) => { const d = new Date(t); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}`; };
  // #110 (Wunni73): Schlüssel je Viertelstunde "JJJJ-MM-TT HH:MM" für price_chart_interval: 15
  const qKey = (t) => { const d = new Date(t); return `${hourKey(t)}:${p2(Math.floor(d.getMinutes() / 15) * 15)}`; };
  // extra: zusätzliche Liste (z. B. aus tibber.get_prices), res 15: je Viertelstunde statt gemittelt je Stunde
  const priceForecast = (a, extra, res) => {
    const sum = {}, cnt = {}, key = res === 15 ? qKey : hourKey;
    const put = (t, v) => { if (!isFinite(t) || typeof v !== 'number' || !isFinite(v)) return; const k = key(t); sum[k] = (sum[k] || 0) + v; cnt[k] = (cnt[k] || 0) + 1; };
    const startOf = (o) => { const s = o.start || o.start_time || o.startsAt || o.starts_at || o.from || o.time || o.datetime; return s ? (typeof s === 'number' ? (s < 1e12 ? s * 1000 : s) : Date.parse(s)) : NaN; };
    const priceOf = (o) => { for (const n of ['price', 'value', 'total', 'price_per_kwh', 'price_ct_per_kwh', 'marketprice']) { if (typeof o[n] === 'number') return n === 'price_ct_per_kwh' ? o[n] / 100 : n === 'marketprice' ? o[n] / 1000 : o[n]; if (typeof o[n] === 'string' && isFinite(parseFloat(o[n]))) return parseFloat(o[n]); } return NaN; };
    const list = (l, day) => {
      if (!Array.isArray(l)) return;
      l.forEach((o, i) => {
        if (typeof o === 'number' && day !== undefined) { const n = new Date(); put(new Date(n.getFullYear(), n.getMonth(), n.getDate() + day, Math.floor(i * 24 / l.length), (i * 24 / l.length % 1) * 60).getTime(), o); }
        else if (o && typeof o === 'object') put(startOf(o), priceOf(o));
      });
    };
    if (Array.isArray(extra)) list(extra);
    if (a) {
      list(a.raw_today, 0); list(a.raw_tomorrow, 1); list(a.today, 0); list(a.tomorrow, 1);
      ['data', 'prices', 'prices_today', 'prices_tomorrow', 'forecast'].forEach((n) => list(a[n]));
    }
    const out = {};
    Object.keys(sum).forEach((k) => { out[k] = sum[k] / cnt[k]; });
    return out;
  };
  // Strompreis je Stunde als Balken (Statistik-Karte und Energiefluss, #110): abgeschlossene Stunden aus der Statistik (means: Schlüssel -> Mittelwert),
  // die laufende aus dem Sensor, kommende aus der Vorschau. Gibt { head, body } zurück oder null, wenn es nichts zu zeigen gibt
  const priceStrip = (h, id, means, opt) => {
    const T = WD.T, st = h && h.states && id && h.states[id];
    if (!st) return null;
    // opt.res 15 (#110): 96 Balken je Tag. opt.extra: Preisliste aus tibber.get_prices. Ohne opt bleibt alles je Stunde wie bisher
    const res = opt && opt.res === 15 ? 15 : 60, extra = opt && opt.extra, key = res === 15 ? qKey : hourKey;
    const u = String((st.attributes && st.attributes.unit_of_measurement) || ''), f = /ct|cent/i.test(u) ? 0.01 : 1;
    const now = new Date(), y = now.getFullYear(), mo = now.getMonth(), dd = now.getDate(), cur = key(new Date(y, mo, dd, now.getHours(), res === 15 ? Math.floor(now.getMinutes() / 15) * 15 : 0).getTime());
    // Die Tibber-Liste ist immer in Euro je kWh, die Sensor-Attribute in der Einheit des Sensors
    const fc = priceForecast(st.attributes, null, res), fx = extra ? priceForecast(null, extra, res) : {}, vals = {};
    Object.keys(fc).forEach((k) => { vals[k] = { v: fc[k] * f, fc: true }; });
    Object.keys(fx).forEach((k) => { vals[k] = { v: fx[k], fc: true }; fc[k] = fx[k]; });
    // Stundenpreise und Stundenmittel aus der Statistik gelten im 15-Minuten-Raster für alle vier Viertel, genauere Werte gehen vor
    const Q = res === 15 ? ['00', '15', '30', '45'] : null;
    if (Q) Object.keys(fc).forEach((k) => { if (k.endsWith(':00')) Q.forEach((m) => { const qk = k.slice(0, -2) + m; if (!vals[qk]) vals[qk] = vals[k]; }); });
    Object.keys(means || {}).forEach((k) => { if (Q) Q.forEach((m) => { const qk = k + ':' + m; if (!vals[qk] || vals[qk].fc) vals[qk] = { v: means[k] * f }; }); else vals[k] = { v: means[k] * f }; });
    const live = parseFloat(String(st.state).replace(',', '.'));
    if (isFinite(live)) vals[cur] = { v: live * f };
    const hours = [];
    for (let d = 0; d < 2; d++) for (let i = 0; i < 24; i++) for (let m = 0; m < 60; m += res) { const t = new Date(y, mo, dd + d, i, m), k = key(t.getTime()); hours.push({ k, d, i, m, x: vals[k] }); }
    // Morgen nur, wenn die Vorschau ihn hat
    const list = hours.filter((x) => x.d === 0 || hours.some((z) => z.d === 1 && z.x));
    const have = list.filter((x) => x.x);
    if (have.length < 3) return null;
    const vs = have.map((x) => x.x.v), lo = Math.min(...vs), hi = Math.max(...vs), span = hi - lo;
    // Fester Preis ohne Vorschau: nichts zu zeigen
    if (span < 0.0005 && !Object.keys(fc).length) return null;
    const ct = (v) => nf(v * 100, 1);
    const sep = (x) => x.d && !x.i && !x.m;
    const bars = list.map((x) => {
      if (!x.x) return `<div class="pb${sep(x) ? ' sep' : ''}" style="--c:var(--ov);height:2%;opacity:.15"></div>`;
      const q = span > 0 ? (x.x.v - lo) / span : 0.5, col = q < 1 / 3 ? '--exp' : q < 2 / 3 ? '--pv' : '--imp';
      const tip = `${x.d ? T('st.pc.tomorrow') : T('st.pc.today')} ${p2(x.i)}:${p2(x.m)} · ${ct(x.x.v)} ct/kWh`;
      return `<div class="pb${x.k < cur ? ' past' : ''}${x.k === cur ? ' cur' : ''}${sep(x) ? ' sep' : ''}" style="--c:var(${col});height:${(18 + 82 * Math.max(0, Math.min(1, q))).toFixed(1)}%" title="${esc(tip)}"></div>`;
    }).join('');
    // morgen 6 Uhr ohne Zahl, sonst stößt sie auf dem Handy an „morgen“
    const lab = list.map((x) => `<span${sep(x) ? ' class="sep"' : ''}>${!x.m && x.i % 6 === 0 && !(x.d && x.i === 6) ? (sep(x) ? T('st.pc.tomorrow') : x.i) : ''}</span>`).join('');
    const avg = vs.reduce((a, v) => a + v, 0) / vs.length, nowV = vals[cur];
    return {
      head: `<span>${T('st.pc.title')} · ${T('st.pc.today')}${list.length > 24 * 60 / res ? ' + ' + T('st.pc.tomorrow') : ''}</span><span>${nowV ? `${T('st.pc.now')} <b>${ct(nowV.v)}</b> · ` : ''}Ø <b>${ct(avg)}</b> · ${T('st.pc.min')} <b>${ct(lo)}</b> · ${T('st.pc.max')} <b>${ct(hi)}</b> ct</span>`,
      body: `<div class="pc-bars${res === 15 ? ' q15' : ''}" role="img" aria-label="${esc(T('st.pc.title'))}">${bars}</div><div class="pc-lab${res === 15 ? ' q15' : ''}">${lab}</div>`,
      cur,
    };
  };

  // Texte des Einrichtungsassistenten. Deutsch bleibt in den Editoren stehen, andere Sprachen kommen über edAdd.
  const ED = {};
  const ed = (s) => {
    if (typeof s !== 'string' || !s || state.lang === 'de') return s;
    const d = ED[state.lang];
    if (!d) return s;
    if (Object.prototype.hasOwnProperty.call(d, s)) return d[s];
    // "Verbraucher 3" und "Bereich 2" nutzen den Eintrag "Verbraucher {n}" / "Bereich {n}"
    if (!/\d/.test(s)) return s;
    const nums = [];
    const key = s.replace(/\d+/g, (n) => { nums.push(n); return '{n}'; });
    if (!Object.prototype.hasOwnProperty.call(d, key)) return s;
    let i = 0;
    return d[key].replace(/\{n\}/g, () => nums[i++]);
  };
  const edAdd = (lang, strings) => { ED[lang] = Object.assign(ED[lang] || {}, strings); };

  // #211: Namen in der Kartenauswahl und der Hinweis vor der Einrichtung. Sie stehen im Kern und nicht in den nachladbaren
  // Sprachdateien, weil Home Assistant sie braucht, bevor eine Karte ihre Sprache laden kann.
  const SETUP = {
    de: { ev: ['E-Auto', 'E-Auto und Wallbox: Ladestand, Herkunft des Ladestroms, Kosten, Ladungen und Dienstwagen-Abrechnung'], flow: ['Energiefluss', 'Animierter Energiefluss (PV, Netz, Batterie, Verbraucher)'], devices: ['Geräte & Verbrauch', 'Raum-Kacheln mit Live-Leistung, Schalten, Standby-Detektiv und Statistik'], stats: ['Statistik', 'Geld, Amortisation, Grundlast, Monatsvergleich, Batterie'], room: ['Raum-Abrechnung', 'Verbrauch und Kosten eines Raums je Woche, Monat, Jahr und Vorjahr, je Bereich und mit Herkunft Netz, Batterie und PV (z. B. Strommiete)'], hint: 'Noch nicht eingerichtet. Karte bearbeiten (Stift): Der <b>Assistent</b> hilft dir, die Sensoren auszuwählen.' },
    en: { ev: ['EV', 'Electric car and wallbox: charge level, origin of the charging power, costs, charges and company car statement'], flow: ['Energy flow', 'Animated energy flow (solar, grid, battery, consumers)'], devices: ['Devices & consumption', 'Room tiles with live power, switching, standby detective and statistics'], stats: ['Statistics', 'Money, payback, base load, monthly comparison, battery'], room: ['Room billing', 'Consumption and cost of a room per week, month, year and previous year, per area and by source: grid, battery and solar (e.g. for subletting)'], hint: 'Not set up yet. Edit the card (pencil): the <b>wizard</b> will help you select the sensors.' },
    nl: { ev: ['Elektrische auto', 'Elektrische auto en laadpaal: laadniveau, herkomst van de laadstroom, kosten, laadbeurten en afrekening zakelijke auto'], flow: ['Energiestroom', 'Geanimeerde energiestroom (zon, net, batterij, verbruikers)'], devices: ['Apparaten en verbruik', 'Kamertegels met actueel vermogen, schakelen, stand-bydetective en statistieken'], stats: ['Statistieken', 'Geld, terugverdientijd, basislast, maandvergelijking, batterij'], room: ['Ruimteafrekening', 'Verbruik en kosten van een ruimte per week, maand, jaar en vorig jaar, per zone en naar herkomst: net, batterij en zon'], hint: 'Nog niet ingesteld. Bewerk de kaart (potlood): de <b>wizard</b> helpt je de sensoren te selecteren.' },
    fr: { ev: ['Voiture électrique', 'Voiture électrique et borne : niveau de charge, origine du courant, coûts, charges et décompte voiture de fonction'], flow: ['Flux énergétique', 'Flux énergétique animé (solaire, réseau, batterie, consommateurs)'], devices: ['Appareils & Consommation', 'Tuiles par pièce avec puissance en direct, commande, détective de veille et statistiques'], stats: ['Statistiques', 'Argent, amortissement, charge de base, comparaison mensuelle, batterie'], room: ['Facturation par pièce', 'Consommation et coûts d’une pièce par semaine, mois, année et année précédente, par zone et par origine : réseau, batterie et solaire'], hint: 'Pas encore configuré. Modifiez la carte (crayon) : l’<b>assistant</b> vous aidera à sélectionner les capteurs.' },
    fi: { ev: ['Sähköauto', 'Sähköauto ja latausasema: varaus, latausvirran alkuperä, kulut, lataukset ja työsuhdeauton tilitys'], flow: ['Energiavirta', 'Animoitu energiavirta (aurinko, verkko, akku, kuluttajat)'], devices: ['Laitteet ja kulutus', 'Huonelaatat: reaaliaikainen teho, kytkentä, valmiustilan valvonta ja tilastot'], stats: ['Tilastot', 'Raha, takaisinmaksu, pohjakuorma, kuukausivertailu, akku'], room: ['Huonekohtainen kulutus', 'Huoneen kulutus ja kustannukset viikoittain, kuukausittain, vuosittain ja edellisvuonna, alueittain ja lähteittäin: verkko, akku ja aurinko'], hint: 'Ei vielä määritetty. Muokkaa korttia (kynä): <b>Avustaja</b> auttaa valitsemaan anturit.' },
    es: { ev: ['Coche eléctrico', 'Coche eléctrico y wallbox: nivel de carga, origen de la energía, costes, cargas y liquidación del coche de empresa'], flow: ['Flujo de energía', 'Flujo de energía animado (solar, red, batería, consumidores)'], devices: ['Dispositivos y consumo', 'Mosaicos por estancia con potencia en vivo, control, detector de consumo en espera y estadísticas'], stats: ['Estadísticas', 'Dinero, amortización, consumo base, comparación mensual, batería'], room: ['Consumo por estancias', 'Consumo y coste de una estancia por semana, mes, año y año anterior, por zona y por origen: red, batería y solar'], hint: 'Todavía no está configurado. Edita la tarjeta (lápiz): el <b>asistente</b> te ayudará a seleccionar los sensores.' },
    da: { ev: ['Elbil', 'Elbil og ladestation: ladeniveau, energikilder, omkostninger, opladninger og firmabilafregning'], flow: ['Energiflow', 'Animeret energiflow (solenergi, elnet, batteri, forbrugere)'], devices: ['Enheder og forbrug', 'Rumfliser: aktuel effekt, styring, standbyovervågning og statistik'], stats: ['Statistik', 'Økonomi, tilbagebetaling, grundforbrug, månedsvise sammenligninger og batteri'], room: ['Rumafregning', 'Rummets forbrug og omkostninger pr. uge, måned, år og sidste år, fordelt på områder og kilder: elnet, batteri og solenergi'], hint: 'Ikke konfigureret endnu. Redigér kortet (blyanten): <b>assistenten</b> hjælper dig med at vælge sensorer.' },
    uk: { ev: ['Електромобіль', 'Електромобіль і зарядна станція: заряд, походження енергії, витрати, заряджання та розрахунок за службове авто'], flow: ['Потік енергії', 'Анімований потік енергії (сонце, мережа, батарея, споживачі)'], devices: ['Пристрої та споживання', 'Плитки кімнат із поточною потужністю, керуванням, контролем режиму очікування та статистикою'], stats: ['Статистика', 'Гроші, окупність, базове навантаження, порівняння місяців, батарея'], room: ['Розрахунок кімнати', 'Споживання та вартість кімнати за тиждень, місяць, рік і минулий рік, за зонами та джерелами: мережа, батарея і сонце'], hint: 'Ще не налаштовано. Відкрийте картку (олівець): <b>майстер</b> допоможе обрати сенсори.' },
  };
  const setupTexts = (lang) => SETUP[lang] || SETUP.de;
  // Sprache von Home Assistant, auch wenn noch keine Karte hass bekommen hat (Kartenauswahl)
  const haLang = () => {
    let l = '';
    try { const ha = document.querySelector('home-assistant'); l = (ha && ha.hass && ha.hass.language) || ''; } catch (e) { /* kein Dokument (Tests) */ }
    l = String(l).split('-')[0].toLowerCase();
    if (!l) return state.lang;
    return l === 'ua' ? 'uk' : CARD_LANGS.includes(l) ? l : 'de';
  };
  // Eintrag in der Kartenauswahl. Getter: Home Assistant liest Name und Beschreibung beim Öffnen, dann steht die Sprache fest
  const registerCard = (type, key, prefix, preview) => {
    window.customCards = window.customCards || [];
    window.customCards.push({ type, get name() { return prefix + ' ' + setupTexts(haLang())[key][0]; }, get description() { return setupTexts(haLang())[key][1]; }, preview });
  };
  // Hinweisfläche einer Karte ohne Sensoren. cfg nur beim Aufruf aus setConfig; aus set hass ohne cfg: nur bei Sprachwechsel neu zeichnen
  const setupHint = (card, key, cfg) => {
    if (cfg !== undefined) { card._shCfg = cfg && cfg.language ? { language: cfg.language } : null; card._shLang = null; }
    if (card._hass) setLocale(card._hass, card._shCfg);
    if (card._shLang === state.lang) return;
    card._shLang = state.lang;
    const t = setupTexts(state.lang);
    card.shadowRoot.innerHTML = '<style>' + themeCss() + 'ha-card{padding:22px;border-radius:24px;background:var(--panel);color:var(--txt);font-family:system-ui,sans-serif}b{color:#60a5fa}</style><ha-card><b>Energy-Cockpit ' + esc(t[key][0]) + '</b><div style="margin-top:8px;opacity:.8">' + t.hint + '</div></ha-card>';
  };

  return { state, setLocale, ZDate, hhmm, LANG_OPTIONS, PAL, palFor, colorVars, TH, rgb, num, watt, kwh, rawUnits, sourceSplit, statUnits, statCall, PV_SUM, vsumHass, startDateOf, val, price, priceHist, priceMonthly, priceOn, priceTimes, timesPrice, priceNow, THEMES, THEME_OPTIONS, themeCss, applyTheme, clock, nf, splitW, fW, fKwh, fPct, decOf, cur, esc, accentRgb, haNavigate, doAction, uni, donut, KA, hourKey, qKey, priceForecast, priceStrip, ed, edAdd, registerCard, setupHint };
})();
// HACS/Marketplace lädt die Karte als ES-Modul: WD sonst nur modul-lokal. Chunks und Tests brauchen globalThis.WD.
if (typeof globalThis !== 'undefined') globalThis.WD = WD;

/* Texte für Karten; Deutsch ist die Rückfallsprache. */
(() => {
  const L = {
    de: {
      'hy.ac-pv': 'AC-PV',
      'hy.dc-pv': 'DC-PV',
      'hy.ac-bus': 'AC-Hausverteilung',
      'hy.dc-bus': 'DC-Schiene',
      'hy.converter': 'WR',
      'hy.connections': 'AC/DC-Anschlussleistungen',
      'hy.measurements': 'Messwerte und Messpunkte',
      'hy.cells': "Zellspannungen",
      'hy.cell': "Zelle {n}",
      'hy.cells.delta': "Zelldifferenz",
      'hy.cells.high': "Höchste Zelle(n)",
      'hy.cells.low': "Niedrigste Zelle(n)",
      'hy.cells.count': "{valid} von {total} konfigurierten Zellwerten verfügbar",
      'hy.no-mix': 'Angezeigt werden Netto-Anschlussleistungen. Die Herkunft einzelner Teilflüsse ist nicht eindeutig bestimmbar; Quellanteile werden deshalb nicht berechnet.',
      'hy.measured': 'Gemessen',
      'hy.calculated': 'Berechnet',
      'hy.unavailable': 'Nicht verfügbar',
      'hy.mode.invalid': 'AC/DC-Konfiguration unvollständig oder ungültig. Bitte die Einstellungen prüfen.',
      'hy.mode.unsupported': 'Diese Hybridkonfiguration wird noch nicht unterstützt. Normale Ansicht oder 3D mit grid: home verwenden; Kurzansicht folgt später.',
      'hy.mode.pending': 'Kartenbreite wird ermittelt …',
      'hy.point.ac-pv-output': 'AC-PV-Ausgang',
      'hy.point.pv-input': 'PV-Eingang',
      'hy.point.mppt-output': 'MPPT-Ausgang',
      'hy.point.grid-ac': 'Netz (AC)',
      'hy.point.battery-dc': 'Akku (DC)',
      'hy.point.home-ac': 'Haus (AC)',
      'hy.line.grid': 'Netzanschluss',
      'hy.line.battery': 'Akkuanschluss',
      'hy.line.mppt': 'MPPT zur DC-Schiene',
      'hy.line.inverterAc': 'Wechselrichter AC',
      'hy.line.inverterDc': 'Wechselrichter DC',
      'flow.title': 'Energiefluss', 'flow.pv': 'Solar', 'flow.pv2': 'Solar 2', 'ctl.on': 'an', 'ctl.off': 'aus', 'grid2.main': 'Hauptzähler', 'gen.title': 'Generator', 'gen.run': 'Läuft', 'gen.today': 'Heute erzeugt', 'gen.fuel': 'Tank', 'sth.title': 'Solarthermie', 'sth.collector': 'Kollektor', 'sth.tank': 'Speicher', 'sth.pump.on': 'Pumpe läuft', 'sth.pump.off': 'Pumpe aus', 'sth.on': 'Erwärmt', 'sth.today': 'Wärme heute', 'sth.saved': 'Strom gespart', 'flow.grid2': 'Zweiter Zähler', 'flow.grid': 'Netz', 'flow.battery': 'Batterie', 'flow.home': 'Verbrauch',
      'flow.cons_total': 'Verbraucher', 'flow.rest': 'Nicht erfasst', 'flow.grest': 'Rest', 'flow.restpct': '{n} % gemessen', 'flow.soc': 'Ladestand', 'flow.temp': 'Temperatur',
      'flow.next': 'Weiter →', 'flow.error': 'Mindestens pv oder grid konfigurieren',
      'pill.aut': 'Autarkie', 'pill.self': 'Eigenverbrauch', 'pv.use.home': 'Haus', 'pv.use.bat': 'Batterie', 'pv.use.grid': 'Netz', 'pv.use.store': 'Speicher',
      'stat.pv': 'Solar heute', 'stat.fc1': 'Solar morgen', 'stat.fc2': 'Solar übermorgen', 'stat.fc0': 'Prognose heute', 'stat.fc1p': 'Prognose morgen', 'stat.fc2p': 'Prognose übermorgen', 'stat.imp': 'Bezug heute', 'stat.exp': 'Einspeisung', 'stat.expd': 'Einspeisung heute', 'stat.bat': 'Batterie ± heute', 'stat.batc': 'Batterie geladen', 'stat.batd': 'Batterie entladen', 'stat.aut': 'Autarkie heute',
      'mix.pv': 'Solar', 'mix.bat': 'Batterie', 'mix.grid': 'Netz',
      'car.charging': 'Lädt', 'car.plugged': 'Angesteckt', 'car.soc': 'Ladestand', 'car.target': 'Ladeziel',
      'tag.offline': 'Offline', 'tag.producing': 'Erzeugung', 'tag.idle': 'Inaktiv', 'tag.balanced': 'Ausgeglichen',
      'tag.import': 'Bezug', 'tag.export': 'Einspeisung', 'tag.standby': 'Inaktiv', 'tag.charging': 'Ladung', 'tag.discharging': 'Entladung', 'tag.passthrough': 'Durchleitung',
      'bat.io': 'Eingang <b>{in}</b> · Ausgang <b>{out}</b>', 'bat.split': ' (Haus <b>{home}</b> · Netz <b>{grid}</b>)', 'bat.shared': 'Gemeinsamer Sensor mit <b>{name}</b>',
      'forecast': 'Prognose', 'forecast.day': 'Prognose heute', 'offline': 'offline',
      'ka.on': '● Wach', 'ka.wait': '☝ Einmal tippen – Bildschirm bleibt an',
      'waste.today': 'Heute', 'waste.tomorrow': 'Morgen',
      'bat.usable_pct': 'nutzbar', 'bat.usable_lbl': 'Nutzbar', 'bat.usable_slow': '<div class="sr"><span>Nutzbar</span> <b>{kwh} kWh</b></div><div class="sr"><span>Laden</span> <b>langsam</b></div>', 'bat.full_at': '<div class="sr"><span>Voll um</span> <b>{time}</b></div><div class="sr"><span>Voll in</span> <b>{dur}</b></div>',
      'bat.last_24': '<div class="sr"><span>Reicht</span> <b>über 24 h</b></div><div class="sr"><span>Nutzbar</span> <b>{kwh} kWh</b></div>', 'bat.last_until': '<div class="sr"><span>Leer um</span> <b>{time}</b></div><div class="sr"><span>Leer in</span> <b>{dur}</b></div>',
      'bat.full': '<div class="sr"><span>Nutzbar</span> <b>{kwh} kWh</b></div>', 'bat.usable': '<div class="sr"><span>Nutzbar</span> <b>{kwh} kWh</b></div><div class="sr"><span>Reserve</span> <b>{res} %</b></div>', 'bat.usable0': '<div class="sr"><span>Nutzbar</span> <b>{kwh} kWh</b></div>',
      'dur.2days': '> 2 Tage',
      'ban.surplus': '{w} Überschuss', 'ban.batfull': 'Batterie voll – ', 'ban.tonet': 'Strom fließt ins Netz · selbst nutzen spart <b>{gain} {cur}/h</b>',
      'ban.running': '{name} läuft', 'ban.fromgrid': '{w} aus dem Netz', 'ban.cost': 'kostet gerade <b>{cost} {cur}/h</b>',
      'ban.batempty': 'Batterie leer', 'ban.batlimit': 'Batterie am Limit',
    },
    en: {},
    nl: {},
  };
  // T('key', { n: 5 }) ersetzt {n}; fehlende Übersetzungen fallen auf Deutsch zurück.
  WD.T = (k, vars) => {
    let s = (L[WD.state.lang] && L[WD.state.lang][k]) || L.de[k] || k;
    if (vars) Object.keys(vars).forEach((v) => { s = s.split('{' + v + '}').join(vars[v]); });
    return s;
  };
  WD.addStrings = (de) => { Object.assign(L.de, de); };
  WD.addTranslations = (language, strings) => {
    if (!L[language]) L[language] = {};
    Object.assign(L[language], strings);
  };
  WD.fDur = (hrs) => {
    if (!isFinite(hrs) || hrs <= 0) return '';
    if (hrs > 48) return WD.T('dur.2days');
    const m = Math.round(hrs * 60), hh = Math.floor(m / 60), mm = m % 60;
    return hh ? `${hh} h ${String(mm).padStart(2, '0')} min` : `${mm} min`;
  };
})();

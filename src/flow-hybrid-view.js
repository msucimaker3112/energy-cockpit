/* Darstellungsvertrag für die normale und 3D-AC/DC-Ansicht (#145).
 * Keine zweite Leistungsbilanz: nur WD.flowHybrid auswerten, Messgrenzen beibehalten.
 * Für die spätere native DOM-/SVG-Einbindung; unabhängig von Layout und Übersetzungen. */
WD.flowHybridView = (() => {
  const reading = (p) => ({
    valueW: p.valueW, displayW: p.valueW === null ? null : Math.abs(p.valueW),
    status: p.status, timing: p.timing, approximate: p.valueW !== null && p.status === 'calculated'
  });
  const direction = (value, positive, negative) =>
    value === null ? 'unknown' : value === 0 ? 'idle' : value > 0 ? positive : negative;
  const line = (key, from, to, p, positive, negative) => {
    const d = p.direction || direction(p.valueW, positive, negative);
    const valid = p.valueW !== null && d !== 'unknown' && d !== 'invalid';
    return {
      key, from, to, ...reading(p), direction: d,
      // „forward“ bezieht sich nur auf die angegebenen Anschlussknoten, nicht auf PV-Herkunft.
      forward: valid && d !== 'idle' ? d === positive : null,
      showValue: p.status !== 'unconfigured' && p.status !== 'absent',
      active: valid && p.valueW !== 0,
      // Auch gültige berechnete Anschlusswerte bewegen sich. ≈ bleibt erhalten;
      // ungültige/fehlende Werte und nicht belegte Quellanteile werden nicht animiert.
      animate: valid && p.valueW !== 0,
    };
  };
  const idOf = (s) => s?.id || null;
  const sourcesOf = (s) => s ? (s.split || [s.id]).filter(Boolean) : [];
  const detail = (key, id, point, value, sources = id ? [id] : []) => ({ key, entity: id, sources, point, ...reading(value) });
  const tile = (key, slot, coupling, value, entity, point, details, d) => ({
    key, slot, coupling, entity, point, details, ...reading(value), direction: d
  });
  function project(config, states, options = {}) {
    // Der Aufrufer liefert die echte Kartenbreite, nicht die Bildschirmbreite.
    const normalized = WD.flowHybrid.normalize(config,
      config?.compact === 'auto' && Number.isFinite(options.width) && options.width > 0 && options.width < 600 ? 'compact' : 'normal');
    if (normalized.mode !== 'hybrid') return { mode: normalized.mode, issues: normalized.issues || [] };
    if (config.compact === 'auto' && !(Number.isFinite(options.width) && options.width > 0)) {
      return { mode: 'pending', issues: ['view'] };
    }
    const { model: m } = WD.flowHybrid.calculate(normalized, states, options.policy);
    const s = normalized.sensors;
    const tiles = [], lines = [];
    let acCount = 0;
    for (const pv of normalized.pvRoles.filter(p => p.coupling === 'ac')) {
      const v = m.measurements[pv.role], slot = acCount++ === 0 ? 'pv-top' : 'pv-bottom';
      tiles.push(tile(pv.role, slot, 'ac', v, idOf(s[pv.role]), 'ac-pv-output',
        [detail(pv.role, idOf(s[pv.role]), 'ac-pv-output', v)], direction(v.valueW, 'producing', 'invalid')));
      const acPv = line('ac-' + pv.role, pv.role, 'ac-bus', v, 'pv-to-ac', 'invalid');
      // Nur die Beschriftung der AC-PV-Leitung ausblenden, nicht den Messwert oder Fluss.
      if (config[pv.role]?.show_line_value === false) acPv.showLabel = false;
      lines.push(acPv);
    }
    const dc = normalized.pvRoles.find(p => p.coupling === 'dc');
    if (dc) {
      const v = m.dcGeneration;
      const details = [];
      if (s[dc.role]) details.push(detail(dc.role, idOf(s[dc.role]), 'pv-input', m.measurements[dc.role]));
      if (s.mppt) details.push(detail('mppt', idOf(s.mppt), 'mppt-output', m.measurements.mppt));
      const entity = m.dcMeasurement === 'mppt-output' ? idOf(s.mppt) : idOf(s[dc.role]) || idOf(s.mppt);
      tiles.push(tile(dc.role, 'pv-bottom', 'dc', v, entity, m.dcMeasurement,
        details, direction(v.valueW, 'producing', 'invalid')));
      // Nur MPPT-Ausgang belegt Leistung auf der Schiene, nicht PV-Eingang.
      lines.push(line('mppt', dc.role, 'dc-bus', m.lines.mppt, 'pv-to-dc', 'invalid'));
    }
    if (s.grid) {
      tiles.push(tile('grid', 'grid-top', 'ac', m.measurements.grid, idOf(s.grid), 'grid-ac',
        [detail('grid', idOf(s.grid), 'grid-ac', m.measurements.grid, sourcesOf(s.grid))],
        direction(m.measurements.grid.valueW, 'import', 'export')));
      lines.push(line('grid', 'grid', 'ac-bus', m.lines.grid, 'grid-to-ac', 'ac-to-grid'));
    }
    if (s.battery || config.battery?.soc || m.batteryBank) {
      const bank=m.batteryBank;
      const isAggregate=!bank||bank.aggregatePower.valueW!==null;
      const bankSources=bank&&!isAggregate?bank.modules.flatMap(o=>o.power?[o.power]:[o.charge,o.discharge].filter(Boolean)):sourcesOf(s.battery);
      const bankId=isAggregate?idOf(s.battery):null;
      tiles.push(tile('battery', 'battery-bottom', 'dc', m.measurements.battery, bankId, 'battery-dc',
        bankSources.length ? [detail('battery', bankId, 'battery-dc', m.measurements.battery, bankSources)] : [],
        direction(m.measurements.battery.valueW, 'charging', 'discharging')));
      lines.push(line('battery', 'dc-bus', 'battery', m.lines.battery, 'dc-to-battery', 'battery-to-dc'));
    }
    // Der WR ist eine Trennung zwischen den Schienen, keine fünfte Kachel.
    lines.push(line('inverterDc', 'dc-bus', 'converter', m.lines.inverterDc, 'dc-to-inverter', 'inverter-to-dc'));
    const inverterAc = line('inverterAc', 'converter', 'ac-bus', m.lines.inverterAc, 'inverter-to-ac', 'ac-to-inverter');
    // Nur die Beschriftung ausblenden; Messpunkt, Detailwert und Fluss bleiben erhalten.
    if (config.inverter.show_ac_value === false) inverterAc.showLabel = false;
    lines.push(inverterAc);
    const home = tile('home', 'center', 'ac', m.home,
      m.home === m.measurements.home ? idOf(s.home) : null, 'home-ac',
      s.home ? [detail('home', idOf(s.home), 'home-ac', m.measurements.home)] : [], 'consumption');
    return {
      mode: 'hybrid', tiles, home, lines, nodes: ['ac-bus', 'dc-bus', 'converter'],
      // Unbelegte Quellanteile/Ringprozente dürfen vom Renderer nicht errechnet werden.
      sourceMix: null, pvTotal: reading(m.pvCombined), dependencies: normalized.dependencies.slice(), ...(m.batteryBank?{batteryBank:m.batteryBank}:{})
    };
  }

  function label(value, formatW) {
    if (value.displayW === null) return '—';
    return (value.approximate ? '≈ ' : '') + formatW(value.displayW);
  }
  return { project, label };
})();

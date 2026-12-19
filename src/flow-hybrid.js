/* AC/DC-Leistungsmodell (#145), getrennt von Darstellung und historischen Zählern. */
WD.flowHybrid = (() => {
  const owns = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const object = (o) => o !== null && typeof o === 'object' && !Array.isArray(o);
  const entity = (id) => typeof id === 'string' && /^[a-z][a-z0-9_]*\.[a-z0-9_]+$/.test(id);
  const provided = (v) => v !== undefined && v !== null && v !== '';
  const yes = (v) => v === true || String(v).toLowerCase() === 'true';
  const roles = ['pv', 'pv2', 'grid', 'battery', 'home', 'ac', 'dc', 'mppt'];
  const IDLE_NOISE_W = 10;
  const missing = (status = 'unconfigured') => ({ valueW: null, status, timing: 'unverified', times: [] });
  const result = (valueW, status, timing, times) => ({ valueW: valueW === 0 ? 0 : valueW, status, timing, times });

  // Ohne inverter-Block wird weder die Alt-Konfiguration verändert noch Hybrid aktiviert.
  function normalize(config, view = 'normal') {
    if (!object(config) || !owns(config, 'inverter')) return { mode: 'standard' };
    const inv = config.inverter;
    if (!object(inv) || !entity(inv.entity)) return { mode: 'invalid', issues: ['inverter.entity'] };
    const grid = inv.grid === undefined ? 'home' : inv.grid;
    if (!['home', 'inverter'].includes(grid)) return { mode: 'invalid', issues: ['inverter.grid'] };
    if (grid !== 'home' || view !== 'normal' || config.style === '3d' || yes(config.compact) || ['immer', 'info'].includes(config.compact)) {
      return { mode: 'unsupported', issues: [grid !== 'home' ? 'inverter.grid' : 'view'] };
    }
    const extra = Array.isArray(config.batteries) ? config.batteries : object(config.batteries) ? Object.values(config.batteries) : [];
    if (yes(config.pv_to_battery) || config.pv_to_battery === 'direkt' ||
        Number(config.pv2?.to_battery) >= 1 || yes(config.pv2?.add_to_home) ||
        config.grid2?.entity || extra.some(b => b?.power || b?.power_charge || b?.power_discharge || b?.soc) ||
        yes(config.battery?.behind_meter)) {
      return { mode: 'unsupported', issues: ['legacy_topology'] };
    }
    const calculated = inv.calculated === undefined ? [] : inv.calculated;
    if (!Array.isArray(calculated) || calculated.some(k => !roles.includes(k))) {
      return { mode: 'invalid', issues: ['inverter.calculated'] };
    }
    const issues = [], sensors = {}, pvRoles = [];
    // Je Rolle entweder ein Netto-Leistungssensor oder (Netz/Speicher) zwei Richtungssensoren.
    const add = (role, id, invert, nonnegative, split = null) => {
      if (id === undefined || id === null || id === '') {
        if (!split) return;
      } else if (!entity(id)) { issues.push(role + '.entity'); return; }
      if (split && split.some(v => v !== null && !entity(v))) { issues.push(role + '.split'); return; }
      sensors[role] = { id: id || null, invert: yes(invert), nonnegative, calculated: calculated.includes(role), split };
    };
    for (const role of ['pv', 'pv2']) {
      const o = config[role];
      if (o === undefined || o === null) continue;
      if (!object(o)) { issues.push(role); continue; }
      const coupling = o.coupling === undefined ? 'ac' : o.coupling;
      if (!['ac', 'dc'].includes(coupling)) { issues.push(role + '.coupling'); continue; }
      if (!provided(o.entity) && coupling === 'ac') continue;
      pvRoles.push({ role, coupling });
      add(role, o.entity, o.invert, true);
    }
    const dc = pvRoles.filter(p => p.coupling === 'dc');
    // In Beta 1 gehört der gemeinsame MPPT-Ausgang zu höchstens einer DC-PV-Rolle.
    if (dc.length > 1) return { mode: 'unsupported', issues: ['multiple_dc_pv'] };
    if (inv.mppt_entity && dc.length !== 1) issues.push('mppt_without_dc_pv');
    if (dc.length && !sensors[dc[0].role] && !inv.mppt_entity) issues.push('dc_pv_without_sensor');
    add('ac', inv.entity, inv.invert, false);
    add('dc', inv.dc_entity, inv.dc_invert, false);
    add('mppt', inv.mppt_entity, inv.mppt_invert, true);
    const addNet = (role, o, primary, positive, negative) => {
      if (!o) return;
      if (!object(o)) { issues.push(role); return; }
      if (o[primary] !== undefined && o[primary] !== null && o[primary] !== '') add(role, o[primary], o.invert, false);
      else if (o[positive] || o[negative]) add(role, null, o.invert, false, [o[positive] || null, o[negative] || null]);
    };
    addNet('grid', config.grid, 'entity', 'power_import', 'power_export');
    addNet('battery', config.battery, 'power', 'power_charge', 'power_discharge');
    add('home', config.home?.entity, false, true);
    const ids = new Set();
    for (const [role, s] of Object.entries(sensors)) {
      for (const id of (s.split || [s.id]).filter(Boolean)) {
        if (ids.has(id)) issues.push('duplicate_entity:' + role);
        ids.add(id);
      }
    }
    if (issues.length) return { mode: 'invalid', issues };
    return { mode: 'hybrid', sensors, pvRoles, grid, dependencies: Array.from(ids) };
  }

  // Zeitangaben müssen vom Aufrufer ausdrücklich als vertrauenswürdige Messzeiten übergeben werden.
  // last_changed / last_updated belegen keine synchrone physikalische Messung.
  function read(states, id, invert, nonnegative, calculated, policy) {
    if (!id) return missing();
    const s = states && owns(states, id) ? states[id] : null;
    if (!object(s)) return missing('unavailable');
    const raw = s.state;
    if (raw === null || raw === undefined || (typeof raw === 'string' && ['', 'unknown', 'unavailable'].includes(raw.trim()))) return missing('unavailable');
    if (s.entity_id !== undefined && s.entity_id !== id) return missing('invalid');
    if (typeof raw !== 'number' && !(typeof raw === 'string' && /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(raw.trim()))) return missing('invalid');
    const a = s.attributes || {};
    const unit = String(a.unit_of_measurement ?? '').trim() || 'W';
    const factors = { W: 1, w: 1, kW: 1000, kw: 1000, MW: 1e6 };
    const factor = factors[unit];
    if (!owns(factors, unit) || (a.device_class && a.device_class !== 'power')) return missing('invalid');
    let value = Number(raw) * factor * (invert ? -1 : 1);
    if (!Number.isFinite(value)) return missing('invalid');
    // Kleine negative Ruhesensorwerte entstehen durch Messrauschen; echte negative PV-/MPPT-/Hauswerte bleiben ungültig.
    if (nonnegative && value < 0) {
      if (value > -IDLE_NOISE_W) value = 0;
      else return missing('invalid');
    }
    const t = policy.sampleTimes && owns(policy.sampleTimes, id) ? policy.sampleTimes[id] : null;
    const timed = Number.isFinite(t) && t >= 0 && Number.isFinite(policy.nowMs);
    if (timed && t > policy.nowMs) return missing('future_time');
    if (timed && Number.isFinite(policy.maxAgeMs) && policy.nowMs - t > policy.maxAgeMs) return missing('stale');
    return result(value, calculated ? 'calculated' : 'measured', timed ? 'timed' : 'unverified', timed ? [t] : []);
  }

  function combine(parts, fn, policy) {
    if (parts.some(p => p.valueW === null)) return missing('incomplete');
    const times = parts.flatMap(p => p.times);
    const skew = times.length > 1 ? Math.max(...times) - Math.min(...times) : 0;
    if (Number.isFinite(policy.maxSkewMs) && skew > policy.maxSkewMs) return missing('time_mismatch');
    const value = fn(parts.map(p => p.valueW));
    if (!Number.isFinite(value)) return missing('invalid');
    const coherent = parts.every(p => p.timing !== 'unverified') && (skew === 0 || Number.isFinite(policy.maxSkewMs));
    return result(value, 'calculated', coherent ? 'coherent' : 'unverified', times);
  }
  function sum(parts, policy) {
    return parts.length === 0 ? result(0, 'absent', 'not-applicable', []) :
      parts.length === 1 ? parts[0] : combine(parts, v => v.reduce((a, b) => a + b, 0), policy);
  }
  function line(p, positive, negative) {
    return { valueW: p.valueW === null ? null : Math.abs(p.valueW),
      status: p.status, timing: p.timing,
      direction: p.valueW === null ? 'unknown' : p.valueW === 0 ? 'idle' : p.valueW > 0 ? positive : negative };
  }

  function calculate(normalized, states, policy = {}) {
    if (normalized.mode !== 'hybrid') return { mode: normalized.mode, model: null };
    const { sensors, pvRoles } = normalized;
    const m = Object.fromEntries(roles.map(role => {
      const s = sensors[role];
      if (!s) return [role, missing()];
      if (!s.split) return [role, read(states, s.id, s.invert, s.nonnegative, s.calculated, policy)];
      // Ein nicht eingetragener Richtungssensor ist keine nachgewiesene Null.
      const parts = s.split.map(id => read(states, id, false, true, s.calculated, policy));
      return [role, combine(parts, ([p, n]) => (p - n) * (s.invert ? -1 : 1), policy)];
    }));
    const acPv = sum(pvRoles.filter(p => p.coupling === 'ac').map(p => m[p.role]), policy);
    const dcRole = pvRoles.find(p => p.coupling === 'dc');
    const q = dcRole ? m[dcRole.role] : missing();
    const mppt = m.mppt;
    // Eingang und Ausgang desselben MPPT sind keine zusätzlichen Erzeuger.
    // Bei zwei Messwerten hat der Eingang Vorrang; ein gemessener Ausgang hat Vorrang vor geschätztem Eingang.
    const useInput = q.valueW !== null && (q.status === 'measured' || mppt.valueW === null || mppt.status !== 'measured');
    const dcGeneration = dcRole ? (useInput || (mppt.status === 'unconfigured' && q.status !== 'unconfigured') ? q : mppt) : missing();
    const dcMeasurement = dcGeneration.valueW === null ? null : useInput ? 'pv-input' : 'mppt-output';
    const pvCombined = sum([
      ...pvRoles.filter(p => p.coupling === 'ac').map(p => m[p.role]),
      ...(dcRole ? [dcGeneration] : [])
    ], policy);

    // AC-Hausbilanz: die DC-PV und Batterieleistung werden hier ausdrücklich nicht addiert.
    let houseCalculated = combine([acPv, m.grid, m.ac], ([s, g, a]) => s + g + a, policy);
    if (houseCalculated.valueW !== null && houseCalculated.valueW < 0) houseCalculated = missing('implausible');
    const home = m.home.valueW !== null && (m.home.status === 'measured' || houseCalculated.valueW === null) ? m.home : houseCalculated;
    const mpptDifference = combine([q, mppt], ([input, output]) => input - output, policy);
    const inverterDifference = combine([m.dc, m.ac], ([d, a]) => d - a, policy);
    const dcResidual = combine([mppt, m.dc, m.battery], ([p, d, b]) => p - d - b, policy);
    // Differenzen sind Diagnosen; ohne belegte Messgrenzen keine Verlust- oder Herkunftsaussage.
    return { mode: 'hybrid', model: { measurements: m, acPv, dcGeneration, dcMeasurement, pvCombined,
      home, houseCalculated, mpptDifference, inverterDifference, dcResidual,
      sourceAttribution: missing('not_proven'), verifiedInverterLoss: missing('not_proven'),
      lines: {
        grid: line(m.grid, 'grid-to-ac', 'ac-to-grid'),
        mppt: line(mppt, 'pv-to-dc', 'invalid'),
        battery: line(m.battery, 'dc-to-battery', 'battery-to-dc'),
        inverterAc: line(m.ac, 'inverter-to-ac', 'ac-to-inverter'),
        inverterDc: line(m.dc, 'dc-to-inverter', 'inverter-to-dc')
      }
    } };
  }
  return { normalize, calculate };
})();

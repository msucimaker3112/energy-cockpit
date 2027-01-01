/* E-Auto-Karte: Lädt gerade, Herkunft des Stroms, Geldkacheln, Ladungen und Abrechnung, optional mit Dienstwagen-Erstattung (Issue #193).
   Eine Seite ohne Scrollen (fit_screen). Aussehen, Farbschemata, Sprache und Zahlenformat wie die anderen Karten. */
(() => {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const st = (h, id) => (id && h && h.states ? h.states[id] : null);
  const num = (h, id) => { const s = st(h, id); if (!s) return null; const v = parseFloat(String(s.state).replace(',', '.')); return isNaN(v) ? null : v; };
  const unit = (h, id) => { const s = st(h, id); return s && s.attributes ? String(s.attributes.unit_of_measurement || '') : ''; };
  const uf = (h, id) => { const u = unit(h, id).toLowerCase(); return u === 'kw' ? 1000 : u === 'mw' ? 1e6 : 1; };
  const watt = (h, id) => { const v = num(h, id); return v === null ? null : v * uf(h, id); };
  const kwh = (h, id) => { const v = num(h, id); if (v === null) return null; const u = unit(h, id).toLowerCase(); return u === 'wh' ? v / 1000 : u === 'mwh' ? v * 1000 : v; };
  const T = (k, v) => WD.T(k, v), nf = (v, d) => WD.nf(v, d);
  const eur = (v) => `${nf(v, 2)}<small>${WD.cur()}</small>`;
  const hhmm = (d) => WD.hhmm(d);
  const dm = (t) => new Date(t).toLocaleDateString(WD.state.loc, { day: '2-digit', month: '2-digit' });
  const dmy = (t) => new Date(t).toLocaleDateString(WD.state.loc, { day: '2-digit', month: '2-digit', year: 'numeric' });
  const dayLab = (t) => new Date(t).toLocaleDateString(WD.state.loc, { weekday: 'short', day: '2-digit', month: '2-digit' }).replace(',', '');
  const dt = (t) => new Date(t).toLocaleString(WD.state.loc, { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', '');
  const cn = (v, d) => (v === null || v === undefined || isNaN(v) ? '' : Number(v).toFixed(d).replace('.', ','));
  const priceOf = (h, v) => (typeof v === 'number' ? v : typeof v === 'string' && v ? num(h, v) : null);
  const gridPrice = (h, c) => { const p = priceOf(h, c.price); if (p !== null) return p; const ct = parseFloat(c.price_ct); return isFinite(ct) ? ct / 100 : null; };
  // #249 (Tommy): Preis-Entitäten (Strompreis, Dienstwagen-Satz). Ihre Stundenmittel aus der Statistik ergeben den Preis zur Ladezeit
  const priceEnt = (h, v) => (typeof v === 'string' && v && h && h.states && h.states[v] ? v : null);
  const priceIds = (h, c) => [priceEnt(h, c.price), c.company_car && !isFinite(parseFloat(c.company_car.price_ct)) ? priceEnt(h, c.company_car.price) : null].filter(Boolean);
  // Geld über Stunden: jede Stunde mit dem Preis dieser Stunde (falls die Statistik ihn hat), sonst dem heutigen
  const money = (hrs, gp, rate, c) => {
    const cc = c.company_car, fixed = !!cc && (isFinite(parseFloat(cc.price_ct)) || typeof cc.price === 'number'), own = !!cc && typeof cc.price === 'string' && !!cc.price;
    const gH = (x) => (typeof x.gp === 'number' ? x.gp : gp), rH = (x) => (rate === null ? null : fixed ? rate : own ? (typeof x.rp === 'number' ? x.rp : rate) : gH(x));
    const o = { gc: 0, egc: 0, er: 0, sv: 0, am: 0 };
    hrs.forEach((x) => { const g = gH(x) || 0, r = rH(x) || 0; o.gc += x.gr * g; o.sv += (x.pv + x.bt) * g; if (x.el === true) { o.egc += x.gr * g; o.er += x.k * r; o.am += (x.pv + x.bt) * r; } });
    return o;
  };
  // Mehrere Autos (#205): cars als Liste, sonst das eine Auto aus car. Der Name kommt aus cars[].name bzw. name
  const carsOf = (c) => {
    const v = c && c.cars, l = Array.isArray(v) ? v : v && typeof v === 'object' ? Object.keys(v).sort((a, b) => a - b).map((k) => v[k]) : [];
    const ok = l.filter((x) => x && typeof x === 'object');
    return ok.length ? ok : [Object.assign({ name: c && c.name }, (c && c.car) || {})];
  };
  const multi = (c) => carsOf(c).length > 1;
  const CHG_RE = /^(on|true|charging|laden|l[aä]dt|in_progress|charge|fast_charging)$/i, PLUG_RE = /^(plugged|plugged_in|plugged_not_charging|connected|dc_connected|ac_connected|on|true|eingesteckt|angesteckt|ready|waiting)$/i;
  // Welches Auto lädt gerade: eigene Ladeleistung, sonst Ladestatus, sonst Stecker. Sonst das erste
  const activeCar = (h, cars, onW) => {
    let best = 0, bi = 0;
    cars.forEach((x, i) => {
      const w = watt(h, x.power), ca = st(h, x.charging_active), ss = st(h, x.status), pl = st(h, x.plugged), dv = num(h, x.detect);
      const sc = (w !== null && w > onW) || (dv !== null && dv >= 0.5) ? 4 : (ca && CHG_RE.test(String(ca.state))) || (ss && CHG_RE.test(String(ss.state))) ? 3 : (pl && PLUG_RE.test(String(pl.state))) || (ss && PLUG_RE.test(String(ss.state))) ? 2 : 0;
      if (sc > best) { best = sc; bi = i; }
    });
    return bi;
  };
  const pidOf = (c) => (c && c.charger && c.charger.power) || (c && c.car && c.car.power) || (c && carsOf(c)[0].power) || '';
  const C = { pv: 'rgb(255,197,61)', bat: 'rgb(96,165,250)', grid: 'rgb(255,92,122)', ok: 'rgb(52,211,153)', home: 'rgb(34,211,238)', mut: 'rgb(var(--mut))', trk: 'rgba(var(--ov),.09)' };
  const DAY = 864e5, HOUR = 36e5, DW = 1120;
  const pol = (cx, cy, r, a) => [cx + r * Math.cos((a - 90) * Math.PI / 180), cy + r * Math.sin((a - 90) * Math.PI / 180)];
  const arc = (cx, cy, r, a0, a1) => {
    if (a1 - a0 < 0.05) return '';
    const [x0, y0] = pol(cx, cy, r, a0), [x1, y1] = pol(cx, cy, r, Math.min(a1, a0 + 359.9));
    return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
  };
  const saveCsv = (name, lines) => {
    const blob = new Blob(['\ufeff' + lines.join('\r\n') + '\r\n'], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  };
  const copyText = (txt) => {
    const fb = () => { const ta = document.createElement('textarea'); ta.value = txt; ta.style.cssText = 'position:fixed;left:-9999px'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) { /* nichts */ } ta.remove(); };
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) navigator.clipboard.writeText(txt).catch(fb); else fb();
  };
  const TRUE_RE = /^(on|home|true|zuhause|plugged|plugged_in|plugged_not_charging|connected|charging|eingesteckt)$/i;
  const tsOf = (e) => { let v = e.lu !== undefined ? e.lu : e.lc !== undefined ? e.lc : e.last_updated !== undefined ? e.last_updated : e.last_changed; if (typeof v === 'string') v = Date.parse(v); else if (v < 1e12) v *= 1000; return v; };
  const condsOf = (cc) => {
    if (!cc) return [];
    const wv = cc.when, wl = Array.isArray(wv) ? wv : wv && typeof wv === 'object' && !wv.entity ? Object.keys(wv).sort((a, b) => a - b).map((k) => wv[k]) : wv ? [wv] : [];
    const l = wl.map((w) => (typeof w === 'string' ? { entity: w } : w)).filter((w) => w && w.entity);
    if (cc.switch && !l.length) l.push({ entity: cc.switch, state: 'on' });
    return l;
  };
  const condOk = (w, s) => { const x = String(s).toLowerCase(); if (w.state === undefined) { const v = parseFloat(x); return /^-?[\d.]+$/.test(x) && isFinite(v) ? v >= 0.5 : TRUE_RE.test(x); } return [].concat(w.state).map((v) => String(v).toLowerCase()).includes(x); };
  // Auto mit Wallbox (car_image, Standard an): Akku im Unterboden füllt sich mit dem Ladestand, Kabel in der Farbe der stärksten Quelle
  const scene = (on, soc, col, rng) => {
    const w = 190 * Math.max(0, Math.min(100, soc === null ? 0 : soc)) / 100, fc = soc !== null && soc < 20 ? C.grid : C.ok;
    return `<div class="scene${on ? ' on' : ''}"><div class="wb"></div><svg class="cab" viewBox="0 0 70 56" preserveAspectRatio="none"><path class="b" d="M4 18 C 22 60, 50 58, 68 24"/><path class="f" style="stroke:${col}" d="M4 18 C 22 60, 50 58, 68 24"/></svg>
      <svg class="car" viewBox="0 0 360 150" preserveAspectRatio="xMinYMax meet" aria-hidden="true"><defs><linearGradient id="evB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(var(--ov),.24)"/><stop offset="1" stop-color="rgba(var(--ov),.06)"/></linearGradient><linearGradient id="evG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="rgba(var(--home),.35)"/><stop offset="1" stop-color="rgba(var(--home),.05)"/></linearGradient><clipPath id="evC"><rect x="82" y="96" width="190" height="14" rx="7"/></clipPath><clipPath id="evF"><rect x="82" y="96" width="${w.toFixed(1)}" height="14" rx="7"/></clipPath></defs>
      <path d="M26 102 C26 86 34 80 52 77 L98 70 C116 48 140 38 178 38 C214 38 236 46 262 68 L306 76 C326 80 336 88 336 102 L336 108 C336 113 332 116 327 116 L302 116 A26 26 0 0 0 250 116 L112 116 A26 26 0 0 0 60 116 L34 116 C29 116 26 113 26 108 Z" fill="url(#evB)" stroke="rgba(var(--ov),.35)" stroke-width="1.5"/>
      <path d="M110 70 C126 52 146 46 176 46 L176 70 Z" fill="url(#evG)" stroke="rgba(var(--ov),.25)"/><path d="M184 46 C212 46 230 52 250 70 L184 70 Z" fill="url(#evG)" stroke="rgba(var(--ov),.25)"/>
      <path d="M318 88 L332 90" stroke="rgb(var(--home))" stroke-width="3" stroke-linecap="round"/><path d="M30 92 L44 90" stroke="rgba(255,92,122,.8)" stroke-width="3" stroke-linecap="round"/>
      <rect x="82" y="96" width="190" height="14" rx="7" fill="rgba(var(--ov),.07)" stroke="rgba(var(--ov),.18)"/><g clip-path="url(#evC)"><rect x="82" y="96" width="${w.toFixed(1)}" height="14" fill="${fc}"/></g><g clip-path="url(#evF)"><rect class="sh" x="82" y="96" width="50" height="14"/></g>
      <g class="cl">${Array.from({ length: 11 }, (_, i) => `<line x1="${(82 + (i + 1) * 190 / 12).toFixed(1)}" y1="97" x2="${(82 + (i + 1) * 190 / 12).toFixed(1)}" y2="109"/>`).join('')}</g>
      <circle cx="86" cy="116" r="20" fill="#0b0f19" stroke="rgba(var(--ov),.35)" stroke-width="2"/><circle cx="86" cy="116" r="9" fill="rgba(var(--ov),.18)"/><circle cx="276" cy="116" r="20" fill="#0b0f19" stroke="rgba(var(--ov),.35)" stroke-width="2"/><circle cx="276" cy="116" r="9" fill="rgba(var(--ov),.18)"/><circle class="port" cx="64" cy="84" r="4" fill="rgba(var(--ov),.3)"/></svg>${rng}</div>`;
  };
  // car_style: ring (optional): Ladering statt Auto, rechts daneben vier Datenfelder (Reichweite, Ladung, Fahrzeug, Verlauf 24 h). Ohne Option bleibt das Auto
  const RC = '34,211,238', RG = '52,211,153';
  const rpt = (r, a) => [150 + r * Math.cos((a - 90) * Math.PI / 180), 150 + r * Math.sin((a - 90) * Math.PI / 180)];
  const rarc = (r, a0, a1) => { const [x0, y0] = rpt(r, a0), [x1, y1] = rpt(r, a1); return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`; };
  const rrot = (dur, rev) => `<animateTransform attributeName="transform" type="rotate" from="0 150 150" to="${rev ? -360 : 360} 150 150" dur="${dur}s" repeatCount="indefinite"/>`;
  const ringSvg = (o) => {
    const on = o.on, col = on ? RG : RC, N = 48, k = o.soc === null ? 0 : Math.round(Math.max(0, Math.min(100, o.soc)) / 100 * N);
    let segs = '', ticks = '', mix = '', a = 0;
    for (let i = 0; i < N; i++) segs += `<path d="${rarc(104, i * 360 / N + 1.2, (i + 1) * 360 / N - 1.2)}" stroke="${i < k ? `rgb(${col})` : 'rgba(var(--ov),.08)'}" stroke-width="12" fill="none"/>`;
    for (let i = 0; i < 120; i++) { const big = i % 10 === 0, [x0, y0] = rpt(128, i * 3), [x1, y1] = rpt(big ? 135 : 131, i * 3); ticks += `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="rgba(${RC},${big ? .55 : .25})" stroke-width="${big ? 1.4 : 1}"/>`; }
    const src = o.mix.filter((x) => x[0] > 0), tot = src.reduce((t, x) => t + x[0], 0);
    if (on && tot > 0) src.forEach(([v, c]) => { const b = a + v / tot * 360; if (b - a > 7) mix += `<path d="${rarc(78, a + 3, b - 3)}" stroke="${c}" stroke-width="3" stroke-linecap="round" fill="none" opacity=".9"/>`; a = b; });
    else mix = `<circle cx="150" cy="150" r="78" fill="none" stroke="rgba(${RC},.12)" stroke-width="2"/>`;
    const tg = o.tgt !== null ? rpt(118, Math.max(0, Math.min(100, o.tgt)) * 3.6) : null;
    const sub = [o.tgt !== null ? `${T('ev.goal').toUpperCase()} ${nf(o.tgt, 0)} %` : '', o.eta || ''].filter(Boolean).join(' · ');
    return `<svg class="rg" viewBox="0 0 300 300" aria-hidden="true"><defs><filter id="rgl" filterUnits="userSpaceOnUse" x="0" y="0" width="300" height="300"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><radialGradient id="rco" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="rgba(${RC},.16)"/><stop offset=".7" stop-color="rgba(${RC},.04)"/><stop offset="1" stop-color="rgba(${RC},0)"/></radialGradient></defs>
<circle cx="150" cy="150" r="92" fill="url(#rco)"/><g>${ticks}${rrot(60)}</g><g filter="url(#rgl)" opacity=".92">${segs}</g><circle cx="150" cy="150" r="118" fill="none" stroke="rgba(${RC},.18)" stroke-width="1"/>${tg ? `<circle cx="${tg[0].toFixed(1)}" cy="${tg[1].toFixed(1)}" r="4" fill="#fff" filter="url(#rgl)"/>` : ''}<g>${mix}</g>
<g><path d="${rarc(91, 0, 70)}" stroke="rgba(${RC},.85)" stroke-width="2" fill="none" filter="url(#rgl)"/><path d="${rarc(91, 180, 215)}" stroke="rgba(${RC},.6)" stroke-width="2" fill="none"/>${on ? rrot(8, true) : ''}</g><g><path d="${rarc(85, 0, 300)}" stroke="rgba(${RC},.25)" stroke-width="1" stroke-dasharray="2 5" fill="none"/>${on ? rrot(20) : ''}</g><g><circle cx="150" cy="8" r="2.5" fill="rgb(${RC})" filter="url(#rgl)"/>${rrot(on ? 5 : 30)}</g>
<text x="150" y="118" text-anchor="middle" font-size="11" font-weight="700" letter-spacing="3" fill="rgb(${col})">${esc(o.state.toUpperCase())}</text><text x="150" y="160" text-anchor="middle" font-size="50" font-weight="800" fill="var(--txt)" letter-spacing="-1">${o.soc === null ? '–' : nf(o.soc, 0)}<tspan font-size="22" fill="${C.mut}"> %</tspan></text>
<line x1="112" y1="174" x2="188" y2="174" stroke="rgba(${RC},.3)"/><text x="150" y="191" text-anchor="middle" font-size="17" font-weight="700" fill="rgb(${RC})">${o.kw}</text><text x="150" y="207" text-anchor="middle" font-size="9" fill="${C.mut}" letter-spacing="1">${esc(sub)}</text></svg>`;
  };
  const hm = (ms) => { const m = Math.max(0, Math.round(ms / 6e4)); return m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min` : `${m} min`; };
  const whenT = (t) => { const d = new Date(t); return d.toDateString() === new Date().toDateString() ? hhmm(d) : d.toLocaleDateString(WD.state.loc, { day: '2-digit', month: '2-digit' }) + ' ' + hhmm(d); };
  const spark = (pts) => {
    if (!pts || pts.length < 2) return `<div class="hxr"><span>${T('ev.r.nohist')}</span></div>`;
    const t0 = Date.now() - DAY, W = 200, H = 50, x = (t) => Math.max(0, (t - t0) / DAY * W), y = (v) => H - Math.max(0, Math.min(100, v)) / 100 * H;
    const P = pts.map((q) => [x(q.t), y(q.v)]); P.push([W, P[P.length - 1][1]]);
    const d = 'M' + P.map((q) => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' L');
    let up = '';
    for (let i = 1; i < pts.length; i++) if (pts[i].v > pts[i - 1].v + 0.5) up += `<line x1="${x(pts[i - 1].t).toFixed(1)}" x2="${x(pts[i].t).toFixed(1)}" y1="${H + 4}" y2="${H + 4}" stroke="rgb(${RG})" stroke-width="2.5" stroke-linecap="round"/>`;
    return `<svg class="hxs" viewBox="0 0 ${W} ${H + 8}" preserveAspectRatio="none"><defs><linearGradient id="hxf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(${RC},.35)"/><stop offset="1" stop-color="rgba(${RC},0)"/></linearGradient></defs><line x1="0" x2="${W}" y1="${y(50)}" y2="${y(50)}" stroke="rgba(var(--ov),.07)" stroke-dasharray="3 4"/><path d="${d} L${W} ${H} L0 ${H} Z" fill="url(#hxf)"/><path d="${d}" fill="none" stroke="rgb(${RC})" stroke-width="1.6" vector-effect="non-scaling-stroke"/>${up}</svg>`;
  };
  const hudHtml = (o) => {
    const b = (lbl, side, body) => `<div class="hxb"><div class="hxl"><span>${lbl}</span>${side ? `<i>${side}</i>` : ''}</div>${body}</div>`;
    const r = (l, v) => `<div class="hxr"><span>${l}</span><b>${v}</b></div>`;
    const inBat = o.soc !== null && o.cap ? o.soc / 100 * o.cap : null, toGo = o.soc !== null && o.tgt !== null && o.cap && o.tgt > o.soc ? (o.tgt - o.soc) / 100 * o.cap : null;
    const s = o.sess, tot = s ? s.pv + s.bt + s.gr : 0, cur = !!s && o.on && s.end >= Date.now() - 2 * HOUR; // Laufende Ladung nur, wenn die Statistik sie schon enthält

    return b(T('ev.range'), o.soc !== null ? nf(o.soc, 0) + ' %' : '', `<div class="hxv">${o.range !== null ? nf(o.range, 0) : '–'}<small>km</small></div><div class="hxg"><i style="width:${o.soc === null ? 0 : Math.max(0, Math.min(100, o.soc))}%"></i></div>${inBat !== null ? r(T('ev.r.inbat'), `${nf(inBat, 1)} ${T('ev.r.of')} ${nf(o.cap, 1)} kWh`) : ''}${toGo !== null ? r(T('ev.r.togo'), `+${nf(toGo, 1)} kWh`) : ''}`)
      + b(T(cur ? 'ev.r.this' : 'ev.r.lastc'), s ? whenT(s.start) : '', s ? `<div class="hxv">${nf(s.k, 1)}<small>kWh</small></div>${tot > 0 ? `<div class="hxm"><i style="width:${(s.pv / tot * 100).toFixed(1)}%;background:${C.pv}"></i><i style="width:${(s.bt / tot * 100).toFixed(1)}%;background:${C.bat}"></i><i style="width:${(s.gr / tot * 100).toFixed(1)}%;background:${C.grid}"></i></div>` : ''}${r(T('ev.r.dur'), hm((cur ? Date.now() : s.end) - s.start))}${o.price !== null ? r(T('ev.r.cost'), `${nf(typeof o.cost === 'number' ? o.cost : s.gr * o.price, 2)} ${WD.cur()}`) : ''}` : `<div class="hxv">–</div><div class="hxr"><span>${T('ev.r.nosess')}</span></div>`)
      + b(T('ev.r.car'), esc(o.name || ''), `<div class="hxv">${o.odo !== null ? nf(o.odo, 0) : '–'}<small>km</small></div>${o.cons !== null ? r(T('ev.r.cons'), `${nf(o.cons, 1)} kWh/100 km`) : ''}${o.pre !== null ? r(T('ev.pre'), T(o.pre ? 'ev.r.on' : 'ev.r.off')) : ''}`)
      + b(T('ev.r.hist'), o.hist && o.hist.length ? `${nf(Math.min(...o.hist.map((q) => q.v)), 0)}–${nf(Math.max(...o.hist.map((q) => q.v)), 0)} %` : '', spark(o.hist));
  };
  const CSS = `
${WD.themeCss()}:host{display:block;--pv:255,197,61;--imp:255,92,122;--bat:96,165,250;--home:34,211,238;--exp:52,211,153}
ha-card{background:radial-gradient(120% 80% at 50% 0%,var(--bg1) 0%,var(--bg0) 65%);color:var(--txt);border-radius:28px;border:1px solid var(--stroke);font-family:Inter,var(--ha-font-family-body,system-ui),sans-serif;box-sizing:border-box;overflow:hidden;position:relative;-webkit-font-smoothing:antialiased}
.fit{transform-origin:0 0}
.page{width:${DW}px;box-sizing:border-box;padding:22px 24px 24px;display:flex;flex-direction:column;gap:14px}
.fit.rs .page{width:auto;padding:16px}
button{font:inherit;color:inherit}
small{font-size:.55em;color:${C.mut};font-weight:600;margin-left:3px}
.hd{display:flex;align-items:center;gap:14px}
.ic{width:42px;height:42px;border-radius:13px;background:rgba(var(--home),.16);display:flex;align-items:center;justify-content:center;color:${C.home};flex:none}
.nm{font-size:22px;font-weight:750;letter-spacing:-.01em;display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.nm .bd{text-transform:uppercase;font-size:11px;font-weight:700;letter-spacing:.08em;padding:3px 10px;border-radius:999px;color:${C.home};background:rgba(var(--home),.14);border:1px solid rgba(var(--home),.4)}
.sub{font-size:13px;color:${C.mut};margin-top:2px;font-weight:500}
.tabs{margin-left:auto;display:flex;background:rgba(var(--ov),.05);border:1px solid var(--stroke);border-radius:999px;padding:4px}
.tab{padding:8px 18px;border-radius:999px;font-size:13px;font-weight:650;color:${C.mut};cursor:pointer;background:none;border:0;-webkit-tap-highlight-color:transparent}
.tab.on{background:rgba(var(--home),.18);color:${C.home};box-shadow:0 0 0 1px rgba(var(--home),.35)}
.r1{display:grid;grid-template-columns:minmax(0,1.18fr) minmax(0,1fr);gap:14px}
.r2{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
.r3{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);gap:14px}
.fit.rs .r1,.fit.rs .r3{grid-template-columns:minmax(0,1fr)}
.r3.one{grid-template-columns:minmax(0,1fr)}
.fit.rs .r2{grid-template-columns:repeat(2,minmax(0,1fr))}
.pn{position:relative;padding:18px 22px;border-radius:24px;background:linear-gradient(160deg,rgba(var(--ov),.065),rgba(var(--ov),.015)),var(--panel);border:1px solid var(--stroke);min-width:0}
.pn.live{border-color:rgba(var(--exp),.4);background:linear-gradient(160deg,rgba(var(--exp),.10),rgba(var(--exp),.015)),var(--panel)}
.pn.cc{border-color:rgba(var(--home),.4);background:linear-gradient(160deg,rgba(var(--home),.10),rgba(var(--home),.015)),var(--panel)}
.lb{font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:${C.mut};display:flex;align-items:center;gap:8px}
.lb i{width:8px;height:8px;border-radius:50%;background:${C.mut};display:block}
.live .lb{color:${C.ok}}.live .lb i{background:${C.ok}}
.live.idle .lb{color:${C.mut}}.live.idle .lb i{background:${C.mut}}
@keyframes pu{0%,100%{opacity:1}50%{opacity:.35}}
.live:not(.idle) .lb i{animation:pu 1.6s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.live:not(.idle) .lb i{animation:none}}
.lt{display:flex;align-items:center;justify-content:space-between;gap:12px}
.tgl{display:inline-flex;align-items:center;gap:12px;padding:8px 18px 8px 10px;border-radius:999px;background:rgba(var(--ov),.06);border:1px solid var(--stroke);font-size:14px;font-weight:700;cursor:default;white-space:nowrap}
.tgl.btn{cursor:pointer}
.tgl .sw{width:38px;height:22px;border-radius:999px;background:rgba(var(--ov),.2);position:relative;flex:none;transition:background .2s}
.tgl .sw:after{content:'';position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:var(--txt);transition:left .2s}
.tgl.on{border-color:rgba(var(--exp),.5);background:rgba(var(--exp),.12)}
.tgl.on .sw{background:rgb(var(--exp))}.tgl.on .sw:after{left:19px;background:#0b1220}
.big{display:flex;align-items:flex-end;gap:22px;margin-top:12px}
.scene{position:relative;display:flex;align-items:flex-end;height:140px;margin:10px 0 2px}
.scene .wb{position:relative;flex:none;width:30px;height:70px;margin-bottom:16px;border-radius:9px;background:linear-gradient(180deg,rgba(var(--ov),.16),rgba(var(--ov),.05));border:1px solid rgba(var(--ov),.22)}
.scene .wb:before{content:'';position:absolute;left:7px;top:11px;width:16px;height:5px;border-radius:3px;background:rgb(var(--exp));opacity:.3}
.scene.on .wb:before{opacity:1;box-shadow:0 0 10px rgb(var(--exp));animation:pu 1.6s ease-in-out infinite}
.scene .cab{position:absolute;left:26px;bottom:22px;width:70px;height:56px;overflow:visible}
.scene .cab path{fill:none;stroke-linecap:round;stroke-width:3.5}
.scene .cab .b{stroke:rgba(var(--ov),.25)}.scene .cab .f{stroke-dasharray:2 12;opacity:0}
.scene.on .cab .f{opacity:1;animation:evd 1s linear infinite}
.scene .car{flex:1;min-width:0;max-width:470px;height:100%;margin-left:40px;filter:drop-shadow(0 14px 14px rgba(0,0,0,.35))}
.scene .car .cl line{stroke:rgba(0,0,0,.35);stroke-width:1}
.scene .car .sh{fill:rgba(255,255,255,.5);opacity:0}
.scene.on .car .sh{opacity:1;animation:evs 2.2s linear infinite}
.scene.on .car .port{fill:rgb(var(--exp));filter:drop-shadow(0 0 5px rgb(var(--exp)))}
.scene.rgs{height:auto;flex-wrap:wrap;align-items:stretch;margin:6px 0 0;container-type:inline-size}
.fit.rs .scene.rgs{height:auto}
.scene.rgs .rgw{position:relative;flex:none;display:flex;align-items:center;height:300px}
.scene.rgs .rgw .rg{flex:none;width:300px;height:300px;margin-left:34px;font-family:inherit;overflow:visible}
.scene.rgs .rgw .wb{margin-bottom:0}.scene.rgs .rgw .cab{bottom:auto;top:calc(50% + 6px)}
.hx{flex:1;min-width:0;align-self:stretch;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:12px;margin-left:26px;padding:8px 0 8px 18px;position:relative}
.hx:before{content:'';position:absolute;left:0;top:14px;bottom:14px;width:1px;background:linear-gradient(180deg,rgba(var(--home),0),rgba(var(--home),.55),rgba(var(--home),0))}
.hxb{position:relative;min-width:0;padding:12px 15px 11px;background:linear-gradient(135deg,rgba(var(--home),.08),rgba(var(--home),.012));border:1px solid rgba(var(--home),.16);clip-path:polygon(12px 0,100% 0,100% calc(100% - 12px),calc(100% - 12px) 100%,0 100%,0 12px);display:flex;flex-direction:column;gap:6px;overflow:hidden}
.hxb:before{content:'';position:absolute;left:-19px;top:50%;width:18px;height:1px;background:rgba(var(--home),.45)}
.hxb:after{content:'';position:absolute;right:0;top:0;width:28px;height:2px;background:rgb(var(--home));box-shadow:0 0 8px rgb(var(--home))}
.hxl{font-size:10px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:rgba(var(--home),.8);display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;row-gap:2px}.hxl span{white-space:nowrap}.hxl i{white-space:nowrap;font-style:normal;color:${C.mut};letter-spacing:.08em}
.hxv{font-size:28px;font-weight:800;letter-spacing:-.02em;text-shadow:0 0 14px rgba(var(--home),.35);font-variant-numeric:tabular-nums;line-height:1.05;white-space:nowrap}.hxv small{font-size:13px}
.hxr{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:12px;color:${C.mut};font-variant-numeric:tabular-nums}.hxr span{white-space:nowrap}.hxr b{color:var(--txt);font-weight:650;text-align:right}
.hxm,.hxg{display:flex;height:5px;border-radius:3px;overflow:hidden;background:${C.trk};margin-top:2px}.hxm i,.hxg i{display:block;height:100%}.hxg i{background:linear-gradient(90deg,rgb(var(--home)),rgb(var(--exp)));box-shadow:0 0 8px rgb(var(--home))}
.hxs{width:100%;flex:1;min-height:40px;display:block;overflow:visible}
.pn.live.ringm .big{display:none}
@container (max-width:720px){.scene.rgs .rgw{--pl:max(0px,calc((100cqw - 50px - min(300px,76cqw)) / 2));box-sizing:border-box;width:100%;height:auto;justify-content:flex-start;padding-left:var(--pl)}.scene.rgs .rgw .cab{left:calc(var(--cl,26px) + var(--pl))}.scene.rgs .rgw .rg{width:min(300px,76cqw);height:auto;aspect-ratio:1;margin-left:20px}.hx{flex-basis:100%;margin:14px 0 0;padding-left:0}.hx:before,.hxb:before{display:none}}
@container (max-width:340px){.hx{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){.scene.rgs animateTransform{display:none}}
.scene .rng{margin-left:auto;align-self:center;text-align:right;font-size:12px;color:${C.mut};padding-left:12px;white-space:nowrap}
.scene .rng b{display:block;font-size:26px;color:var(--txt);font-weight:800;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
@keyframes evd{to{stroke-dashoffset:-28}}
@keyframes evs{from{transform:translateX(-70px)}to{transform:translateX(220px)}}
@media (prefers-reduced-motion:reduce){.scene.on .cab .f,.scene.on .car .sh,.scene.on .wb:before{animation:none}}
.fit.rs .scene{height:96px}.fit.rs .scene .wb{width:24px;height:52px;margin-bottom:12px}.fit.rs .scene{--cl:20px}.fit.rs .scene .cab{left:20px;width:46px;height:40px;bottom:16px}.fit.rs .scene .car{margin-left:30px}
.fit.rs .hd{flex-wrap:wrap}.fit.rs .tabs{margin-left:0;width:100%;justify-content:space-between;margin-top:10px}.fit.rs .tab{flex:1}.fit.rs .scene .rng b{font-size:20px}
.wbc{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:12px}
.seg{display:flex;background:rgba(var(--ov),.05);border:1px solid var(--stroke);border-radius:999px;padding:3px}
.seg button{font:inherit;font-size:12px;font-weight:650;padding:6px 12px;border-radius:999px;border:0;background:none;color:${C.mut};cursor:pointer;-webkit-tap-highlight-color:transparent}
.seg button.on{background:rgba(var(--exp),.18);color:rgb(var(--exp));box-shadow:0 0 0 1px rgba(var(--exp),.4)}
.kw{font-size:56px;font-weight:800;line-height:1;letter-spacing:-.03em;font-variant-numeric:tabular-nums;white-space:nowrap}.kw small{font-size:22px;color:${C.mut};margin-left:6px}
.soc{flex:1;min-width:0;padding-bottom:6px}
.soc .t{display:flex;justify-content:space-between;gap:10px;font-size:13px;color:${C.mut};margin-bottom:8px}.soc .t b{color:var(--txt)}
.bar{height:10px;border-radius:999px;background:${C.trk};overflow:hidden;position:relative}.bar>i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,rgb(var(--bat)),rgb(var(--home)))}
.tgm{position:absolute;top:-2px;bottom:-2px;width:3px;border-radius:2px;background:var(--txt);opacity:.75}
.src{margin-top:16px}
.src .lb{margin-bottom:8px}
.sb{display:flex;height:12px;border-radius:999px;overflow:hidden;background:${C.trk}}.sb i{display:block;height:100%}
.lg{display:flex;gap:18px;flex-wrap:wrap;font-size:13px;color:${C.mut};margin-top:9px}.lg b{color:var(--txt)}.lg span:before{content:'';display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--c);margin-right:7px;vertical-align:1px}
.note{font-size:12px;color:${C.mut};margin-top:12px;line-height:1.4}
.ctl{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;align-items:center}
.chip{font-size:12px;font-weight:650;padding:7px 14px;border-radius:999px;cursor:pointer;color:${C.home};background:rgba(var(--home),.12);border:1px solid rgba(var(--home),.4);white-space:nowrap;display:inline-flex;align-items:center;gap:6px;-webkit-tap-highlight-color:transparent}
.chip ha-icon{--mdc-icon-size:16px;display:flex}.chip.on{background:rgba(var(--exp),.18);border-color:rgba(var(--exp),.5);color:rgb(var(--exp))}.chip:disabled{opacity:.45;cursor:default}
.chip.wide{width:100%;justify-content:center;padding:11px 14px;font-size:14px}
.stp{display:flex;align-items:center;gap:8px;font-size:12px;color:${C.mut};background:rgba(var(--ov),.05);border:1px solid var(--stroke);border-radius:999px;padding:3px 4px 3px 12px}
.stp b{color:var(--txt);font-size:13px;min-width:44px;text-align:center;font-variant-numeric:tabular-nums}
.stp button{width:28px;height:28px;border-radius:50%;border:0;cursor:pointer;font-size:16px;font-weight:700;color:${C.home};background:rgba(var(--home),.16);-webkit-tap-highlight-color:transparent}
.pn.og{display:flex;flex-direction:column}.pn.og .bars{flex:1}
.bars{display:flex;align-items:flex-end;gap:3px;min-height:130px;margin-top:18px;padding-top:10px;border-top:1px solid var(--stroke)}
.bc{position:relative;flex:1;min-width:0;height:100%;display:flex;flex-direction:column;justify-content:flex-end}
.bc i{display:block;width:100%;background:linear-gradient(180deg,var(--c),color-mix(in srgb,var(--c) 45%,transparent));margin-top:1px;border-radius:3px 3px 1px 1px}
.bc.cur:after{content:'';position:absolute;left:20%;right:20%;bottom:-6px;height:3px;border-radius:2px;background:rgb(var(--exp))}
.bx{display:flex;gap:3px;margin-top:9px;font-size:11px;color:${C.mut}}.bx span{flex:1;text-align:center;min-width:0;white-space:nowrap}
.fit.rs .bars{height:100px}
.org{display:flex;align-items:center;gap:22px;margin-top:14px}
.dn{position:relative;width:150px;flex:none}.dn svg{width:100%;display:block}
.dn .c{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.dn .wdn+.c b{font-size:24px}.dn .c b{font-size:30px;font-weight:800;color:${C.pv};line-height:1}.dn .c span{font-size:12px;color:${C.mut};margin-top:3px}
.ol{flex:1;min-width:0;font-size:14px}
.ol .rw{display:flex;justify-content:space-between;gap:10px;padding:6px 0}.ol .rw span:before{content:'';display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--c);margin-right:9px}.ol .rw b{font-variant-numeric:tabular-nums}
.ol .ln{border-top:1px solid var(--stroke);margin-top:4px;padding-top:8px;color:${C.mut}}.ol .ln span:before{display:none}
.tile{padding:16px 20px;border-radius:22px;background:linear-gradient(160deg,rgba(var(--c),.14),rgba(var(--c),.03)),var(--panel);border:1px solid rgba(var(--c),.4);min-width:0}
.tile .lb{color:rgb(var(--c))}.tile .lb i{background:rgb(var(--c))}
.tile .v{font-size:34px;font-weight:800;margin-top:8px;letter-spacing:-.02em;font-variant-numeric:tabular-nums;color:rgb(var(--c));white-space:nowrap}.tile .v small{font-size:.5em;margin-left:4px;color:rgb(var(--c))}
.tile .s{font-size:12px;color:${C.mut};margin-top:6px}
table{width:100%;border-collapse:collapse;margin-top:10px;font-size:14px}
th{font-size:11px;font-weight:500;color:${C.mut};text-align:left;padding:0 0 8px}th.r,td.r{text-align:right}
td{padding:11px 0;border-top:1px solid var(--stroke);font-variant-numeric:tabular-nums}td b{font-weight:700}
td.sb2{width:44%;padding-right:14px}td.er{color:${C.home};font-weight:700}td.er.m{color:${C.mut};font-weight:500}
.sb.sm{height:7px}
.ab .rw.pc{padding:3px 0 3px 12px;font-size:13px}.ab .rw.pc b{font-weight:600}
td small.cn{display:block;font-size:11px;color:${C.mut};margin-top:2px}
.ab .rw{display:flex;justify-content:space-between;gap:10px;padding:5px 0;font-size:14px;color:${C.mut}}.ab .rw b{color:var(--txt);font-variant-numeric:tabular-nums}
.ab .tot{display:flex;justify-content:space-between;align-items:baseline;border-top:1px solid var(--stroke);margin-top:8px;padding:10px 0 12px;font-size:16px;font-weight:700}.ab .tot b{font-size:20px;color:${C.home}}
.ab .btns{display:flex;flex-direction:column;gap:8px}
.emp{font-size:13px;color:${C.mut};padding:14px 0}
`;
  class EnergyCockpitEvCard extends HTMLElement {
    constructor() {
      super(); this.attachShadow({ mode: 'open' }); this._k = ''; this._d = null; this._ld = 0; this._busy = false; this._per = 'm';
      this.shadowRoot.addEventListener('click', (e) => {
        const p = e.target.closest && e.target.closest('[data-p]'); if (p) { this._per = p.getAttribute('data-p'); this._draw(); return; }
        const b = e.target.closest && e.target.closest('[data-a]'); if (b) this._act(b.getAttribute('data-a'));
      });
    }
    static getStubConfig() { return { title: 'E-Auto' }; }
    static getConfigElement() { return document.createElement('energy-cockpit-ev-card-editor'); }
    connectedCallback() {
      if (!this._ro && typeof ResizeObserver === 'function') { this._ro = new ResizeObserver(() => this._fit()); this._ro.observe(this); }
      this._onR = this._onR || (() => this._fit()); window.addEventListener('resize', this._onR);
    }
    disconnectedCallback() { if (this._ro) { this._ro.disconnect(); this._ro = null; } window.removeEventListener('resize', this._onR); }
    setConfig(c) {
      if (!c) throw new Error(T('ev.err'));
      this._c = c; if (this._hass) WD.setLocale(this._hass, c); this._theme(); this._k = ''; this._ld = 0; this._d = null; if (this._hass) { this._draw(); this._load(); }
    }
    set hass(h) { const first = !this._hass; this._hass = h; if (!this._c) return; WD.setLocale(h, this._c); this._theme(); this._draw(); if (first || Date.now() - this._ld > 6e5) this._load(); }
    getCardSize() { return 10; }
    _theme() { WD.applyTheme(this, this._c, this._hass); }
    // ---------- Zeitraum ----------
    _start(p) { const d = new Date(); d.setHours(0, 0, 0, 0); if (p === 'w') return d.getTime() - 6 * DAY; if (p === 'm') { d.setDate(1); return d.getTime(); } d.setMonth(0, 1); return d.getTime(); }
    _agg(p) {
      const D = this._d || {}, s0 = this._start(p), A = { k: 0, pv: 0, bt: 0, gr: 0, ek: 0, epv: 0, ebt: 0, egr: 0, n: 0, ne: 0, s0, sess: [] };
      (D.H || []).forEach((x) => { if (x.t < s0) return; A.k += x.k; A.pv += x.pv; A.bt += x.bt; A.gr += x.gr; if (x.el === true) { A.ek += x.k; A.epv += x.pv; A.ebt += x.bt; A.egr += x.gr; } });
      (D.sess || []).forEach((s) => { if (s.start < s0) return; A.sess.push(s); A.n++; if (s.ek > 0) A.ne++; });
      // Summe je Auto (Index, -1 = nicht erkannt)
      A.cars = {};
      // #249: Geld je Stunde mit dem Preis zur Ladezeit
      const gp = gridPrice(this._hass, this._c), rate = this._rate();
      Object.assign(A, money((D.H || []).filter((x) => x.t >= s0), gp, rate, this._c));
      A.sess.forEach((s) => Object.assign(s, money(s.hrs || [], gp, rate, this._c)));
      A.sess.forEach((s) => { const o = A.cars[s.car] || (A.cars[s.car] = { n: 0, k: 0, pv: 0, bt: 0, gr: 0, ek: 0, gc: 0, egc: 0, er: 0 }); o.n++; o.k += s.k; o.pv += s.pv; o.bt += s.bt; o.gr += s.gr; o.ek += s.ek; o.gc += s.gc; o.egc += s.egc; o.er += s.er; });
      return A;
    }
    // Zeilen für CSV und Liste: Kopf, je Ladung, je Auto (bei mehreren), Summe
    _rows() {
      const h = this._hass, c = this._c, A = this._agg(this._per), rate = this._rate(), gp = gridPrice(h, c), hasCc = !!c.company_car, cars = carsOf(c), isM = cars.length > 1;
      const cname = (i) => (i >= 0 && cars[i] ? cars[i].name || `${T('ev.car')} ${i + 1}` : T('ev.car.unknown'));
      const head = ['Start', 'Ende', 'Dauer_h'].concat(isM ? ['Fahrzeug'] : [], ['kWh', 'Solar_kWh', 'Speicher_kWh', 'Netz_kWh'], hasCc ? ['Dienstwagen_kWh', 'Erstattung_EUR', 'Netzkosten_EUR'] : ['Netzkosten_EUR']);
      const mny = (o) => (hasCc ? [cn(o.ek, 2), rate !== null ? cn(o.er, 2) : '', gp !== null ? cn(o.egc, 2) : ''] : [gp !== null ? cn(o.gc, 2) : '']);
      const rows = [head];
      A.sess.slice().sort((x, y) => x.start - y.start).forEach((s) => rows.push([dt(s.start), dt(s.end), s.h].concat(isM ? [cname(s.car)] : [], [cn(s.k, 2), cn(s.pv, 2), cn(s.bt, 2), cn(s.gr, 2)], mny(s))));
      if (isM) Object.keys(A.cars).map(Number).sort((a, b) => (a < 0) - (b < 0) || a - b).forEach((i) => { const o = A.cars[i]; rows.push([`Summe ${cname(i)}`, '', o.n, cname(i), cn(o.k, 2), cn(o.pv, 2), cn(o.bt, 2), cn(o.gr, 2)].concat(mny(o))); });
      rows.push(['Summe', '', ''].concat(isM ? [''] : [], [cn(A.k, 2), cn(A.pv, 2), cn(A.bt, 2), cn(A.gr, 2)], mny(A)));
      return rows;
    }
    _rate() { const c = this._c, cc = c.company_car; if (!cc) return null; const ct = parseFloat(cc.price_ct); if (isFinite(ct)) return ct / 100; const r = priceOf(this._hass, cc.price); return r !== null ? r : gridPrice(this._hass, c); }
    // ---------- Bedienung ----------
    _act(a) {
      const h = this._hass, c = this._c, car = this._car || (c && c.car) || {}, cc = (c && c.company_car) || {};
      if (!h || !c) return;
      if (a === 'tg-' || a === 'tg+') {
        const id = car.target_soc, s = st(h, id); if (!s) return;
        const at = s.attributes || {}, step = Number(at.step) || 5, mn = at.min !== undefined ? Number(at.min) : 20, mx = at.max !== undefined ? Number(at.max) : 100;
        const v = Math.max(mn, Math.min(mx, (parseFloat(s.state) || 0) + (a === 'tg+' ? step : -step)));
        h.callService(id.split('.')[0], 'set_value', { entity_id: id, value: v });
      } else if (a.startsWith('md:')) {
        const id = (c.charger || {}).mode; if (!id) return; const d = id.split('.')[0];
        h.callService(d, 'select_option', { entity_id: id, option: a.slice(3) });
      } else if (a === 'cu-' || a === 'cu+') {
        const id = (c.charger || {}).current, s = st(h, id); if (!s) return;
        const at = s.attributes || {}, step = Number(at.step) || 1, mn = at.min !== undefined ? Number(at.min) : 6, mx = at.max !== undefined ? Number(at.max) : 32;
        h.callService(id.split('.')[0], 'set_value', { entity_id: id, value: Math.max(mn, Math.min(mx, (parseFloat(s.state) || 0) + (a === 'cu+' ? step : -step))) });
      } else if (a === 'sw') {
        const id = (c.charger || {}).switch; if (!id) return; h.callService(id.split('.')[0], 'toggle', { entity_id: id });
      } else if (a === 'pre') {
        const id = car.preclimate; if (!id) return; const d = id.split('.')[0];
        h.callService(d, d === 'button' ? 'press' : d === 'switch' || d === 'input_boolean' ? 'toggle' : 'turn_on', { entity_id: id });
      } else if (a === 'cc') {
        const id = cc.switch; if (!id) return; h.callService(id.split('.')[0], 'toggle', { entity_id: id });
      } else if (a === 'csv' || a === 'copy') {
        const R = this._rows(), hasCc = !!c.company_car, n = new Date();
        const tag = this._per === 'm' ? `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}` : this._per === 'y' ? String(n.getFullYear()) : 'woche-' + n.toISOString().slice(0, 10);
        if (a === 'csv') saveCsv((hasCc ? 'abrechnung-' : 'ladungen-') + tag + '.csv', R.map((r) => r.join(';')));
        else copyText(R.map((r) => r.join('\t')).join('\n'));
      }
    }
    // ---------- Einpassen ----------
    _fit() {
      const fit = this.shadowRoot.querySelector('.fit'), page = this.shadowRoot.querySelector('.page'), card = this.shadowRoot.querySelector('ha-card');
      if (!fit || !page || !card) return;
      const W = this.getBoundingClientRect().width || this.clientWidth, on = this._c && this._c.fit_screen !== false && W >= 900;
      if (!on) { fit.classList.add('rs'); fit.style.transform = ''; fit.style.width = ''; fit.style.marginLeft = ''; page.style.width = ''; card.style.height = ''; return; }
      fit.classList.remove('rs');
      // Die Seite wächst in die Breite, bis sie bei passender Höhe die ganze Fläche füllt (kein Rand links und rechts)
      const top = this.getBoundingClientRect().top, availH = Math.max(320, window.innerHeight - Math.max(0, top) - 6);
      let w = DW, s = 1, nat = 1;
      for (let i = 0; i < 5; i++) {
        fit.style.width = w + 'px'; page.style.width = w + 'px'; nat = page.offsetHeight || 1;
        s = Math.max(0.4, Math.min((W - 2) / w, availH / nat, 1.6));
        const nw = Math.max(DW, Math.round((W - 2) / s)); if (Math.abs(nw - w) < 8) break; w = nw;
      }
      const hh = Math.ceil(nat * s) + 2;
      fit.style.transform = `scale(${s.toFixed(4)})`; fit.style.marginLeft = '0px';
      if (card.style.height !== hh + 'px') card.style.height = hh + 'px';
      this._s = s;
    }
    // ---------- Daten ----------
    async _load() {
      const h = this._hass, c = this._c;
      if (this._busy || !h || !c || !pidOf(c) || typeof h.callWS !== 'function') return;
      this._busy = true; this._ld = Date.now();
      const car = c.car || {}, ch = c.charger || {}, sp = c.split || {}, pid = pidOf(c), now = Date.now();
      const q = (ids, period, days, types) => {
        ids = ids.filter(Boolean);
        if (!ids.length) return Promise.resolve({});
        return Promise.resolve(h.callWS({ type: 'recorder/statistics_during_period', start_time: new Date(now - days * DAY).toISOString(), end_time: new Date(now).toISOString(), statistic_ids: ids, period, types })).catch(() => ({}));
      };
      const mc = multi(c) ? carsOf(c) : [];
      const cids = condsOf(c.company_car).reduce((a, w) => a.concat(w.entity, w.fallback || []), []).concat(...mc.map((x) => [x.charging_active, x.plugged, x.status])).filter((x, i, a) => x && a.indexOf(x) === i);
      const hq = cids.length ? Promise.resolve(h.callWS({ type: 'history/history_during_period', start_time: new Date(now - 120 * DAY).toISOString(), end_time: new Date(now).toISOString(), entity_ids: cids, minimal_response: true, no_attributes: true, significant_changes_only: false })).catch(() => ({})) : Promise.resolve({});
      try {
        // Bedingungen mit Langzeitstatistik (z. B. ein Hilfssensor 1/0 "Dienstwagen zu Hause"): Stundenmittel, so weit die Statistik reicht
        const [hrAll, enD, hist, cst] = await Promise.all([
          q([pid, sp.pv, sp.battery, sp.grid].concat(priceIds(h, c)), 'hour', 366, ['mean']),
          q([ch.energy_total, car.energy], 'day', 30, ['change']),
          hq,
          q(cids.filter((x) => /^(sensor|input_number)\./.test(x)).concat(...mc.map((x) => [x.power, x.detect])).filter((x, i, a) => x && a.indexOf(x) === i), 'hour', 366, ['mean']),
        ]);
        this._d = this._calc({ hrAll, enD, hist, cst }, now);
      } catch (e) { this._d = null; }
      this._busy = false; this._draw();
    }
    _calc(S, now) {
      const c = this._c, h = this._hass, car = c.car || {}, ch = c.charger || {}, sp = c.split || {}, onW = c.on_w || 100, pid = pidOf(c), cc = c.company_car;
      const rows = (m, id) => (id && m && Array.isArray(m[id]) ? m[id] : []);
      const t0 = (r) => (typeof r.start === 'number' ? r.start : Date.parse(r.start));
      const D = {};
      const wb = rows(S.enD, ch.energy_total).reduce((a, r) => a + (r.change || 0), 0), cr = rows(S.enD, car.energy).reduce((a, r) => a + (r.change || 0), 0);
      if (wb > 5 && cr > 5) { D.loss = Math.max(0, (wb - cr) / wb); }
      const byA = (id) => { const m = {}, f = uf(h, id); rows(S.hrAll, id).forEach((r) => { if (r.mean !== null && r.mean !== undefined) m[t0(r)] = r.mean * f; }); return m; };
      const AP = byA(pid), APV = byA(sp.pv), ABT = byA(sp.battery), AGR = byA(sp.grid), haveSplit = !!(sp.pv || sp.battery || sp.grid);
      const byP = (id) => { const m = {}; rows(S.hrAll, id).forEach((r) => { if (typeof r.mean === 'number' && isFinite(r.mean)) m[t0(r)] = r.mean; }); return m; };
      const gpE = priceEnt(h, c.price), rpE = cc && !isFinite(parseFloat(cc.price_ct)) ? priceEnt(h, cc.price) : null, GP = gpE ? byP(gpE) : {}, RP = rpE ? byP(rpE) : {};
      // Bedingungen "Dienstwagen lädt" aus dem Verlauf (so weit Home Assistant ihn aufbewahrt)
      // #249 (Tommy): Eine Bedingung bzw. ein Auto zählt in einer Stunde schon, wenn es dort etwa 3 Minuten erfüllt ist (Stundenmittel 0,05), nicht erst ab 30 Minuten
      const PART = 0.05;
      const conds = condsOf(cc), tl = {};
      let h0 = Infinity;
      conds.reduce((a, w) => a.concat(w, w.fallback ? [{ entity: w.fallback }] : []), []).forEach((w) => {
        const l = (S.hist && Array.isArray(S.hist[w.entity]) ? S.hist[w.entity] : []).map((e) => ({ t: tsOf(e), s: e.s !== undefined ? e.s : e.state })).filter((e) => e.t).sort((a, b) => a.t - b.t);
        tl[w.entity] = l; if (l.length) h0 = Math.min(h0, l[0].t);
      });
      // Statistik je Bedingung: Stunde zählt, wenn der Mittelwert mindestens 0,5 ist (1 = Bedingung erfüllt). Reicht weiter zurück als der Verlauf
      const sm = {};
      conds.forEach((w) => { const l = rows(S.cst, w.entity); if (!l.length) return; const m = {}; l.forEach((r) => { if (r.mean !== null && r.mean !== undefined) m[t0(r)] = r.mean; }); sm[w.entity] = m; const f = Math.min(...Object.keys(m).map(Number)); if (isFinite(f)) h0 = Math.min(h0, f); });
      const okAt = (w, t) => {
        const m = sm[w.entity];
        if (m && m[t] !== undefined) return m[t] >= PART; // #249: auch kurze Ladungen (Bedingung nur einen Teil der Stunde erfüllt)
        const s = at(w.entity, t + HOUR / 2);
        if (s === null) return null;
        if (m && w.state === undefined) { const v = parseFloat(s); if (isFinite(v)) return v >= 0.5; }
        return condOk(w, s);
      };
      // fallback: Für Stunden, bevor es den Hilfssensor gab, zählt der Verlauf einer anderen Entität (z. B. des Trackers)
      const okAt2 = (w, t) => { const ok = okAt(w, t); return ok === null && w.fallback ? okAt({ entity: w.fallback, state: w.fallback_state }, t) : ok; };
      const at = (id, t) => { const l = tl[id] || []; let lo = 0, hi = l.length - 1, r = null; while (lo <= hi) { const m = (lo + hi) >> 1; if (l[m].t <= t) { r = l[m]; lo = m + 1; } else hi = m - 1; } return r ? r.s : null; };
      const elig = (t) => {
        if (!cc) return false;
        if (!conds.length) return true;
        let unk = false;
        for (const w of conds) { const ok = okAt2(w, t); if (ok === null) { unk = true; continue; } if (!ok) return false; }
        return unk ? (cc.unknown === 'count' ? true : null) : true;
      };
      const thr = Math.max(300, onW * 3);
      const hours = Object.keys(AP).map(Number).sort((a, b) => a - b).filter((t) => AP[t] > thr);
      D.H = hours.map((t) => {
        const k = AP[t] / 1000, pv = APV[t] || 0, bt = ABT[t] || 0, gr = AGR[t] || 0, s = pv + bt + gr;
        const o = haveSplit && s > 0 ? { t, k, pv: k * pv / s, bt: k * bt / s, gr: k * gr / s, el: elig(t) } : { t, k, pv: 0, bt: 0, gr: k, el: elig(t) };
        if (GP[t] !== undefined) o.gp = GP[t]; if (RP[t] !== undefined) o.rp = RP[t];
        return o;
      });
      D.hist0 = isFinite(h0) ? h0 : null; D.cstat = Object.keys(sm).length > 0;
      // Ladungen: zusammenhängende Stunden. Bei mehreren Autos bekommt jede Ladung ein Auto, über die ganze Ladung bewertet,
      // weil Cloud-Daten der Autos verzögert kommen: eigene Ladeleistung (Statistik) zählt am meisten, dann Lade- und Steckerstatus aus dem Verlauf
      const groups = []; let g = null;
      D.H.forEach((x) => { if (!g || x.t > g[g.length - 1].t + 2 * HOUR) { g = []; groups.push(g); } g.push(x); });
      const cars = carsOf(c), isM = cars.length > 1;
      cars.forEach((x) => [x.charging_active, x.plugged, x.status].forEach((id) => {
        if (!id || tl[id]) return;
        tl[id] = (S.hist && Array.isArray(S.hist[id]) ? S.hist[id] : []).map((e) => ({ t: tsOf(e), s: e.s !== undefined ? e.s : e.state })).filter((e) => e.t).sort((a, b) => a.t - b.t);
      }));
      // cars[].detect: Hilfssensor 1/0 mit Statistik (z. B. „Smart lädt“), hält dauerhaft fest, welches Auto geladen hat. Sonst die Ladeleistung des Autos
      const cpw = cars.map((x) => { const m = {}; rows(S.cst, x.detect || x.power).forEach((r) => { if (r.mean !== null && r.mean !== undefined) m[t0(r)] = r.mean; }); return m; });
      const sAt = (id, t) => { const v = at(id, t); return v === null || /^(unknown|unavailable|none|)$/i.test(String(v)) ? null : String(v); };
      const score = (i, t) => {
        const x = cars[i], m = cpw[i];
        if (m[t] !== undefined) return m[t] >= PART ? 4 : 0; // #249: auch unter 30 Minuten je Stunde
        let sc = 0;
        [t + HOUR / 4, t + HOUR / 2, t + HOUR * 3 / 4, t + HOUR + 10 * 6e4].forEach((u) => {
          const ca = sAt(x.charging_active, u), ss = sAt(x.status, u), pl = sAt(x.plugged, u);
          sc = Math.max(sc, (ca && CHG_RE.test(ca)) || (ss && CHG_RE.test(ss)) ? 3 : (pl && PLUG_RE.test(pl)) || (ss && PLUG_RE.test(ss)) ? 1 : 0);
        });
        return sc;
      };
      const ccCar = cc && cc.car !== undefined && cc.car !== null && cc.car !== '' ? (typeof cc.car === 'number' ? cc.car : cars.findIndex((x) => x.name === cc.car)) : -2;
      const sess = groups.map((gr0) => {
        let ci = 0;
        if (isM) { const tot = cars.map((_, i) => gr0.reduce((a, x) => a + score(i, x.t), 0)), mx = Math.max(...tot); ci = mx > 0 ? tot.indexOf(mx) : -1; }
        const cur = { start: gr0[0].t, last: gr0[gr0.length - 1].t, end: gr0[gr0.length - 1].t + HOUR, h: 0, k: 0, pv: 0, bt: 0, gr: 0, ek: 0, epv: 0, ebt: 0, egr: 0, unk: false, car: ci, hrs: gr0 };
        gr0.forEach((x) => {
          x.car = ci;
          if (ccCar !== -2 && x.el !== false) x.el = ci === -1 ? (x.el === true ? null : x.el) : ci === ccCar ? x.el : false;
          cur.h++; cur.k += x.k; cur.pv += x.pv; cur.bt += x.bt; cur.gr += x.gr;
          if (x.el === true) { cur.ek += x.k; cur.epv += x.pv; cur.ebt += x.bt; cur.egr += x.gr; } else if (x.el === null) cur.unk = true;
        });
        return cur;
      });
      D.sess = sess; D.multi = isM;
      return D;
    }
    // car_style: ring: Ladestand der letzten 24 Stunden für das Datenfeld „Verlauf“, alle 10 Minuten neu
    _histLoad(id) {
      const h = this._hass;
      if (!id || !h || typeof h.callWS !== 'function' || this._hpL || (this._hpT && Date.now() - this._hpT < 6e5 && this._hpId === id)) return;
      this._hpL = true; this._hpId = id;
      Promise.resolve(h.callWS({ type: 'history/history_during_period', start_time: new Date(Date.now() - DAY).toISOString(), entity_ids: [id], minimal_response: true, no_attributes: true }))
        .then((r) => { this._hp = ((r && r[id]) || []).map((e) => ({ t: tsOf(e), v: parseFloat(String(e.s !== undefined ? e.s : e.state).replace(',', '.')) })).filter((q) => q.t && isFinite(q.v)).sort((a, b) => a.t - b.t); })
        .catch(() => { this._hp = []; })
        .finally(() => { this._hpL = false; this._hpT = Date.now(); this._draw(); });
    }
    // ---------- Darstellung ----------
    _draw() {
      if (!pidOf(this._c)) { const k = 'unconf' + WD.state.lang; if (this._k !== k) { this._k = k; this.shadowRoot.innerHTML = '<style>' + WD.themeCss() + 'ha-card{padding:22px;border-radius:24px;background:var(--panel);color:var(--txt);font-family:system-ui,sans-serif}b{color:#60a5fa}</style><ha-card><b>Energy-Cockpit ' + esc(T('ev.title')) + '</b><div style="margin-top:8px;opacity:.8">' + esc(T('ev.unconf')) + '</div></ha-card>'; } return; }
      const c = this._c, h = this._hass, ch = c.charger || {}, sp = c.split || {}, cc = c.company_car || null, D = this._d || {};
      const cars = carsOf(c), isM = cars.length > 1, ai = activeCar(h, cars, c.on_w || 100), car = cars[ai] || {}; this._car = car;
      const cname = (i) => (i >= 0 && cars[i] ? cars[i].name || `${T('ev.car')} ${i + 1}` : T('ev.car.unknown'));
      const soc = num(h, car.soc), tg = typeof car.target_soc === 'number' ? car.target_soc : num(h, car.target_soc), cap = car.capacity_kwh;
      const pid = pidOf(c), P = watt(h, pid), cs = st(h, car.charging_active), charging = P !== null && P > (c.on_w || 100);
      const status = st(h, ch.status) ? String(st(h, ch.status).state) : '';
      const plug = (car.plugged && st(h, car.plugged) ? ['on', 'plugged', 'connected', 'plugged_not_charging', 'charging'].includes(String(st(h, car.plugged).state).toLowerCase()) : false) || (car.status && st(h, car.status) ? PLUG_RE.test(String(st(h, car.status).state)) || CHG_RE.test(String(st(h, car.status).state)) : false);
      const connected = status ? !/no car|nicht|disconnect|unplug|idle_?no/i.test(status) : charging || (cs && cs.state === 'on') || plug;
      const gp = gridPrice(h, c), rate = this._rate();
      const pv = watt(h, sp.pv), bt = watt(h, sp.battery), gr = watt(h, sp.grid), haveNow = [pv, bt, gr].some((x) => x !== null), sumNow = (pv || 0) + (bt || 0) + (gr || 0);
      let surplus = null;
      if (c.grid && c.grid.entity) { const g = watt(h, c.grid.entity); if (g !== null) surplus = Math.max(0, c.grid.export_positive === false ? -g : g); }
      const per = this._per, A = this._agg(per);
      const now = new Date(), mName = now.toLocaleDateString(WD.state.loc, { month: 'short' }).replace('.', ''), mLong = now.toLocaleDateString(WD.state.loc, { month: 'long' });
      const perTabs = [['w', T('ev.week')], ['m', mName], ['y', String(now.getFullYear())]].map(([k, l]) => `<button class="tab${per === k ? ' on' : ''}" data-p="${k}">${esc(l)}</button>`).join('');
      const perLong = per === 'w' ? T('ev.last7').toUpperCase() : per === 'm' ? mLong.toUpperCase() : String(now.getFullYear());
      // Live-Teil
      let eta = '';
      if (charging && soc !== null && tg !== null && soc < tg && cap && P > 0) { const hrs = (tg - soc) / 100 * cap / (P / 1000 * 0.9); eta = ` · ${T('ev.done')} ${hhmm(new Date(Date.now() + hrs * HOUR))}`; }
      const conds = condsOf(cc);
      const nowOk = !!cc && (charging || connected) && (conds.length ? conds.every((w) => { const s = st(h, w.entity); return s && condOk(w, s.state); }) : true);
      const swSt = cc && cc.switch ? st(h, cc.switch) : null, tglOn = cc && cc.switch ? !!swSt && swSt.state === 'on' : nowOk;
      const tgl = cc ? `<span class="tgl${tglOn ? ' on' : ''}${cc.switch ? ' btn' : ''}"${cc.switch ? ' data-a="cc" role="switch" aria-checked="' + tglOn + '"' : ''}><span class="sw"></span>${T('ev.cc.on')}</span>` : '';
      const tgDom = typeof car.target_soc === 'string' ? car.target_soc.split('.')[0] : '', canTg = (tgDom === 'number' || tgDom === 'input_number') && tg !== null;
      const ps = car.preclimate ? st(h, car.preclimate) : null, psOn = !!ps && ['on', 'heat', 'cool', 'heat_cool'].includes(String(ps.state));
      const ctl = canTg || ps ? `<div class="ctl">${canTg ? `<div class="stp"><span>${T('ev.target')}</span><button data-a="tg-" aria-label="${T('ev.target.down')}">−</button><b>${nf(tg, 0)} %</b><button data-a="tg+" aria-label="${T('ev.target.up')}">+</button></div>` : ''}${ps ? `<button class="chip${psOn ? ' on' : ''}" data-a="pre"><ha-icon icon="mdi:air-conditioner"></ha-icon>${T('ev.pre')}${psOn ? ' ' + T('ev.pre.on') : ''}</button>` : ''}</div>` : '';
      const sb = (parts) => { const t = parts.reduce((a, x) => a + x[0], 0); return `<div class="sb">${t > 0 ? parts.map(([v, col]) => (v > 0 ? `<i style="width:${(v / t * 100).toFixed(2)}%;background:${col}"></i>` : '')).join('') : ''}</div>`; };
      const lg = (a) => `<div class="lg">${a.map(([l, v, col]) => `<span style="--c:${col}">${l} <b>${v}</b></span>`).join('')}</div>`;
      const kwNow = P !== null ? (Math.abs(P) >= 1000 ? `${nf(P / 1000, 1)}<small>kW</small>` : `${nf(P, 0)}<small>W</small>`) : `–<small>kW</small>`;
      const socBar = soc !== null ? `<div class="soc"><div class="t"><span>${T('ev.soc')} <b>${nf(soc, 0)} %</b></span><span>${tg !== null ? T('ev.goal') + ' ' + nf(tg, 0) + ' %' : ''}${eta}</span></div><div class="bar"><i style="width:${Math.max(0, Math.min(100, soc))}%"></i>${tg !== null ? `<span class="tgm" style="left:calc(${Math.max(0, Math.min(100, tg))}% - 1px)"></span>` : ''}</div></div>` : '<div class="soc"></div>';
      let srcBlock = '';
      if (charging && haveNow && sumNow > 0) srcBlock = `<div class="src"><div class="lb">${T('ev.src.now')}</div>${sb([[pv || 0, C.pv], [bt || 0, C.bat], [gr || 0, C.grid]])}${lg([[T('ev.solar'), nf((pv || 0) / 1000, 1) + ' kW', C.pv], [T('ev.store'), nf((bt || 0) / 1000, 1) + ' kW', C.bat], [T('ev.grid'), nf((gr || 0) / 1000, 1) + ' kW', C.grid]])}</div>`;
      else if (!charging && surplus !== null) srcBlock = `<div class="src"><div class="lb">${T('ev.surplus.now')}</div>${sb([[surplus, C.pv]])}<div class="lg"><span style="--c:${C.pv}">${T('ev.surplus')} <b>${nf(surplus / 1000, 1)} kW</b></span>${soc !== null && tg !== null && soc < tg && surplus > 1400 ? `<span style="--c:rgb(52,211,153)"><b>${T('ev.enough')}</b></span>` : ''}</div></div>`;
      const note = cc && conds.length ? `<div class="note">${T(car.plugged ? (conds.length > 1 ? 'ev.note.plug.home' : 'ev.note.plug') : 'ev.note.home')}</div>` : '';
      const state = T(charging ? 'ev.st.charging' : connected ? 'ev.st.connected' : 'ev.st.parked');
      const dom = (x) => (x && sumNow > 0 ? x : 0), cabCol = !charging ? C.ok : dom(pv) >= dom(bt) && dom(pv) >= dom(gr) && pv ? C.pv : dom(bt) >= dom(gr) && bt ? C.bat : gr ? C.grid : C.ok;
      const rngV = num(h, car.range), rngH = rngV !== null ? `<div class="rng">${T('ev.range')}<b>${nf(rngV, 0)} km</b></div>` : '';
      const ringM = c.car_style === 'ring' && c.car_image !== false;
      if (ringM) this._histLoad(car.soc);
      const lastS = (D.sess || []).slice().sort((x, y) => y.start - x.start)[0] || null;
      const scn = c.car_image === false ? '' : !ringM ? scene(charging, soc, cabCol, rngH)
        : `<div class="scene rgs${charging ? ' on' : ''}"><div class="rgw"><div class="wb"></div><svg class="cab" viewBox="0 0 70 56" preserveAspectRatio="none"><path class="b" d="M4 18 C 22 60, 50 58, 68 24"/><path class="f" style="stroke:${cabCol}" d="M4 18 C 22 60, 50 58, 68 24"/></svg>`
          + ringSvg({ on: charging, soc, tgt: tg, kw: P === null ? '–' : Math.abs(P) >= 1000 ? `${nf(P / 1000, 1)} kW` : `${nf(P, 0)} W`, eta: eta ? eta.split(' ').pop() : '', state, mix: [[Math.max(0, pv || 0), C.pv], [Math.max(0, bt || 0), C.bat], [Math.max(0, gr || 0), C.grid]] })
          + `</div><div class="hx">${hudHtml({ on: charging, soc, tgt: tg, cap: cap || null, range: num(h, car.range), odo: num(h, car.odometer), cons: num(h, car.consumption), pre: ps ? psOn : null, price: gp, name: isM ? car.name || cname(ai) : c.name, sess: lastS, cost: lastS ? money(lastS.hrs || [], gp, rate, c).gc : null, hist: this._hp || null })}</div></div>`;
      // Wallbox-Steuerung (optional): charger.mode (select als Tasten), charger.current (number mit − und +), charger.switch (Laden an oder aus)
      const ms = ch.mode ? st(h, ch.mode) : null, opts = ms && ms.attributes && Array.isArray(ms.attributes.options) ? ms.attributes.options : [];
      const cu = ch.current ? st(h, ch.current) : null, sw = ch.switch ? st(h, ch.switch) : null;
      const wbc = opts.length || cu || sw ? `<div class="wbc">${opts.length ? `<div class="seg">${opts.map((o) => `<button class="${String(ms.state) === String(o) ? 'on' : ''}" data-a="md:${esc(o)}">${esc(o)}</button>`).join('')}</div>` : ''}${cu ? `<div class="stp"><span>${T('ev.current')}</span><button data-a="cu-">−</button><b>${nf(parseFloat(cu.state) || 0, 0)} ${esc((cu.attributes && cu.attributes.unit_of_measurement) || 'A')}</b><button data-a="cu+">+</button></div>` : ''}${sw ? `<button class="chip${sw.state === 'on' ? ' on' : ''}" data-a="sw">${T(sw.state === 'on' ? 'ev.stop' : 'ev.start')}</button>` : ''}</div>` : '';
      const live = `<div class="pn live${charging ? '' : ' idle'}${ringM ? ' ringm' : ''}"><div class="lt"><div class="lb"><i></i>${state}</div>${tgl}</div>${scn ? '<i data-scn hidden></i>' : ''}<div class="big"><div class="kw">${kwNow}</div>${socBar}</div>${srcBlock}${wbc}${ctl}${note}</div>`;
      // Herkunft
      const bk = cc ? { k: A.ek, pv: A.epv, bt: A.ebt, gr: A.egr } : { k: A.k, pv: A.pv, bt: A.bt, gr: A.gr }, sun = bk.k > 0 ? (bk.pv + bk.bt) / bk.k * 100 : 0;
      let ring = '', a0 = 0;
      [[bk.pv, C.pv], [bk.bt, C.bat], [bk.gr, C.grid]].forEach(([v, col]) => { const d = bk.k > 0 ? v / bk.k * 360 : 0; if (d > 0.3) ring += `<path d="${arc(80, 80, 60, a0, a0 + d - (d > 2 ? 1.2 : 0))}" fill="none" stroke="${col}" stroke-width="22"/>`; a0 += d; });
      // Geladen je Tag (Woche, Monat) oder je Monat (Jahr), gestapelt nach Herkunft. Beim Dienstwagen nur die gezählten Stunden
      const B = [], ny = now.getFullYear(), nm = now.getMonth();
      if (per === 'y') for (let i = 0; i < 12; i++) B.push({ t0: new Date(ny, i, 1).getTime(), t1: new Date(ny, i + 1, 1).getTime(), l: new Date(ny, i, 1).toLocaleDateString(WD.state.loc, { month: 'narrow' }), cur: i === nm });
      else { const n = per === 'w' ? 7 : new Date(ny, nm + 1, 0).getDate(); for (let i = 0; i < n; i++) { const t0 = per === 'w' ? A.s0 + i * DAY : new Date(ny, nm, i + 1).getTime(), d = new Date(t0); B.push({ t0, t1: per === 'w' ? t0 + DAY : new Date(ny, nm, i + 2).getTime(), l: per === 'w' ? d.toLocaleDateString(WD.state.loc, { weekday: 'short' }).slice(0, 2) : (i === 0 || (i + 1) % 5 === 0 ? String(i + 1) : ''), cur: d.toDateString() === now.toDateString() }); } }
      (D.H || []).forEach((x) => { if (cc && x.el !== true) return; const b = B.find((y) => x.t >= y.t0 && x.t < y.t1); if (b) { b.pv = (b.pv || 0) + x.pv; b.bt = (b.bt || 0) + x.bt; b.gr = (b.gr || 0) + x.gr; } });
      const bmx = Math.max(0.001, ...B.map((b) => (b.pv || 0) + (b.bt || 0) + (b.gr || 0)));
      const bars = `<div class="bars">${B.map((b) => `<div class="bc${b.cur ? ' cur' : ''}" title="${nf((b.pv || 0) + (b.bt || 0) + (b.gr || 0), 1)} kWh">${[[b.gr, C.grid], [b.bt, C.bat], [b.pv, C.pv]].map(([v, col]) => (v > 0 ? `<i style="height:${(v / bmx * 100).toFixed(2)}%;--c:${col}"></i>` : '')).join('')}</div>`).join('')}</div><div class="bx">${B.map((b) => `<span>${esc(b.l)}</span>`).join('')}</div>`;
      const origin = `<div class="pn og"><div class="lb">${T('ev.origin')} ${esc(perLong)} · ${nf(bk.k, 0)} kWh</div><div class="org"><div class="dn">${WD.uni(c) ? WD.donut({ seg: [[bk.pv, '255,197,61'], [bk.bt, '96,165,250'], [bk.gr, '255,92,122']].map(([v, rgb]) => ({ v, rgb })), label: T('ev.origin.aria') }) : `<svg viewBox="0 0 160 160" role="img" aria-label="${T('ev.origin.aria')}"><circle cx="80" cy="80" r="60" fill="none" stroke="${C.trk}" stroke-width="22"/>${ring}</svg>`}<div class="c"><b>${nf(sun, 0)} %</b><span>${T('ev.fromsun')}</span></div></div>
        <div class="ol"><div class="rw" style="--c:${C.pv}"><span>${T('ev.solar')}</span><b>${nf(bk.pv, 0)} kWh</b></div><div class="rw" style="--c:${C.bat}"><span>${T('ev.store')}</span><b>${nf(bk.bt, 0)} kWh</b></div><div class="rw" style="--c:${C.grid}"><span>${T('ev.grid')}</span><b>${nf(bk.gr, 0)} kWh</b></div>${D.loss !== undefined ? `<div class="rw ln"><span>${T('ev.loss')}</span><b>${nf(D.loss * 100, 0)} %</b></div>` : ''}</div></div>${bars}</div>`;
      // Geldkacheln
      const tile = (col, lab, val, sub) => `<div class="tile" style="--c:${col}"><div class="lb"><i></i>${lab}</div><div class="v">${val}</div><div class="s">${sub}</div></div>`;
      const sgn = (v) => (v >= 0 ? '+' : '−') + nf(Math.abs(v), 2) + '<small>€</small>';
      let tiles;
      if (cc && rate !== null && gp !== null) {
        const er = A.er, nk = A.egc, avg = A.ek > 0 ? A.er / A.ek : rate;
        tiles = tile('34,211,238', T('ev.refund'), eur(er), `${nf(A.ek, 0)} kWh × ${A.ek > 0 && Math.abs(avg - rate) > 5e-4 ? 'Ø ' : ''}${nf(avg * 100, 0)} ct`) + tile('255,92,122', T('ev.gridcost'), eur(nk), `${nf(A.egr, 0)} kWh ${T('ev.fromgrid')}`) + tile('52,211,153', T('ev.net'), sgn(er - nk), T('ev.net.sub')) + tile('255,197,61', T('ev.amort'), '+' + eur(A.am), `${nf(A.epv + A.ebt, 0)} kWh ${T('ev.solar')} + ${T('ev.store')}`);
      } else {
        tiles = tile('34,211,238', T('ev.charged'), `${nf(A.k, 0)}<small>kWh</small>`, `${A.n} ${T('ev.charges')}`) + tile('255,92,122', T('ev.gridcost'), gp !== null ? eur(A.gc) : '–', `${nf(A.gr, 0)} kWh ${T('ev.fromgrid')}`) + tile('52,211,153', T('ev.saved'), gp !== null ? eur(A.sv) : '–', `${nf(A.pv + A.bt, 0)} kWh ${T('ev.solar')} + ${T('ev.store')}`) + tile('255,197,61', T('ev.fromsun.t'), `${nf(A.k > 0 ? (A.pv + A.bt) / A.k * 100 : 0, 0)}<small>%</small>`, T('ev.share'));
      }
      // Letzte Ladungen
      const recent = A.sess.slice().sort((x, y) => y.start - x.start).slice(0, 4);
      const tbl = recent.length ? `<table><thead><tr><th>${T('ev.date')}</th><th>${T('ev.origin')}</th><th class="r">kWh</th><th class="r">${cc ? T('ev.refund') : T('ev.gridcost')}</th></tr></thead><tbody>${recent.map((s) => {
        const val = cc ? (s.ek > 0 && rate !== null ? `<td class="r er">${nf(s.er, 2)} €</td>` : `<td class="r er m">${s.unk ? T('ev.open') : '–'}</td>`) : `<td class="r er">${gp !== null ? nf(s.gc, 2) + ' €' : '–'}</td>`;
        return `<tr><td>${esc(dayLab(s.start))}${isM ? `<small class="cn">${esc(cname(s.car))}</small>` : ''}</td><td class="sb2">${sb([[s.pv, C.pv], [s.bt, C.bat], [s.gr, C.grid]]).replace('class="sb"', 'class="sb sm"')}</td><td class="r"><b>${nf(s.k, 1)}</b></td>${val}</tr>`;
      }).join('')}</tbody></table>` : `<div class="emp">${T('ev.none')}</div>`;
      const last = `<div class="pn"><div class="lb">${T('ev.last')}</div>${tbl}</div>`;
      // Abrechnung
      const cnt = cc ? A.ne : A.n, kSum = cc ? A.ek : A.k, today = Date.now(), endT = per === 'm' ? new Date(now.getFullYear(), now.getMonth() + 1, 0).getTime() : per === 'y' ? new Date(now.getFullYear(), 11, 31).getTime() : today;
      const hist = cc && conds.length && D.hist0 ? `<div class="note" style="margin:0 0 8px">${T('ev.hist', { d: new Date(D.hist0).getFullYear() === new Date().getFullYear() ? dm(D.hist0) : new Date(D.hist0).toLocaleDateString(WD.state.loc, { day: '2-digit', month: '2-digit', year: 'numeric' }) })}${A.sess.some((s) => s.unk) ? ' ' + T('ev.hist.open') + (D.cstat ? '' : ' ' + T('ev.hist.tip')) : ''}</div>` : '';
      const hideBill = (Array.isArray(c.hide) ? c.hide : c.hide ? [c.hide] : []).includes('bill'); // hide: [bill] blendet den Block Abrechnung aus
      const ab = hideBill ? '' : `<div class="pn ab${cc ? ' cc' : ''}"><div class="lb">${cc ? T('ev.bill.cc') : T('ev.bill')}</div><div style="margin-top:8px"><div class="rw"><span>${T('ev.period')}</span><b>${dm(A.s0)}–${dmy(endT)}</b></div><div class="rw"><span>${T('ev.charges')}</span><b>${cnt}</b></div><div class="rw"><span>${cc ? T('ev.charged.cc') : T('ev.charged')}</span><b>${nf(kSum, 1)} kWh</b></div>${isM ? Object.keys(A.cars).map(Number).sort((a, b) => (a < 0) - (b < 0) || a - b).map((i) => { const o = A.cars[i]; return `<div class="rw pc"><span>${esc(cname(i))} · ${o.n}×</span><b>${nf(cc ? o.ek : o.k, 1)} kWh${!cc && gp !== null ? ` · ${nf(o.gc, 2)} €` : ''}${cc && rate !== null ? ` · ${nf(o.er, 2)} €` : ''}</b></div>`; }).join('') : ''}${cc ? `<div class="rw"><span>${T('ev.rate')}</span><b>${rate !== null ? nf(rate * 100, 1) + ' ct/kWh' : '–'}</b></div>` : `<div class="rw"><span>${T('ev.gridcost')}</span><b>${gp !== null ? nf(A.gc, 2) + ' €' : '–'}</b></div>`}</div>
        ${cc ? `<div class="tot"><span>${T('ev.amount')}</span><b>${rate !== null ? nf(A.er, 2) + ' €' : '–'}</b></div>` : '<div style="height:10px"></div>'}${hist}<div class="btns"><button class="chip wide" data-a="copy"><ha-icon icon="mdi:content-copy"></ha-icon>${T('ev.copy')}</button><button class="chip wide" data-a="csv"${A.n ? '' : ' disabled'}><ha-icon icon="mdi:download"></ha-icon>${T('ev.csv')}</button></div></div>`;
      const title = c.title || T('ev.title');
      const subT = [isM ? car.name || cname(ai) : c.name, ch.name].filter(Boolean).map(esc).join(' · ');
      // Nur geänderte Teile neu zeichnen: Beim Laden ändert sich die Leistung alle paar Sekunden, die Auto-Grafik und ihre Animation laufen dann ungestört weiter
      const BL = { hd: `<div class="ic"><ha-icon icon="mdi:car-electric"></ha-icon></div><div><div class="nm">${esc(title)}${cc ? `<span class="bd">${esc(T('ev.badge'))}</span>` : ''}</div><div class="sub">${subT}</div></div><div class="tabs">${perTabs}</div>`, live, scn, origin, tiles, last, ab };
      const sr = this.shadowRoot, slot = (k) => sr.querySelector(`[data-b="${k}"]`);
      if (!this._k || !slot('hd')) {
        this._k = 'x'; this._bk = {};
        sr.innerHTML = `<style>${CSS}</style><ha-card><div class="fit"><div class="page"><div class="hd" data-b="hd"></div><div class="r1"><div data-b="live" style="display:contents"></div><div data-b="origin" style="display:contents"></div></div><div class="r2" data-b="tiles"></div><div class="r3"><div data-b="last" style="display:contents"></div><div data-b="ab" style="display:contents"></div></div></div></div></ha-card>`;
      }
      let ch2 = false;
      { const r3 = sr.querySelector('.r3'); if (r3 && r3.classList.contains('one') !== !BL.ab) { r3.classList.toggle('one', !BL.ab); ch2 = true; } }
      ['hd', 'origin', 'tiles', 'last', 'ab'].forEach((k) => { if (this._bk[k] !== BL[k]) { slot(k).innerHTML = BL[k]; this._bk[k] = BL[k]; ch2 = true; } });
      if (this._bk.live !== BL.live || this._bk.scn !== BL.scn) {
        const old = sr.querySelector('[data-b="live"] .scene');
        if (this._bk.live !== BL.live) { slot('live').innerHTML = BL.live; this._bk.live = BL.live; ch2 = true; }
        const ph = sr.querySelector('[data-b="live"] [data-scn]');
        if (ph) {
          if (old && this._bk.scn === BL.scn) ph.replaceWith(old);
          else { const t = document.createElement('template'); t.innerHTML = BL.scn; ph.replaceWith(t.content); ch2 = true; }
        } else if (old && this._bk.scn !== BL.scn) { const t = document.createElement('template'); t.innerHTML = BL.scn; old.replaceWith(t.content); ch2 = true; }
        this._bk.scn = BL.scn;
      }
      if (ch2) { this._fit(); requestAnimationFrame(() => this._fit()); }
    }
  }
  customElements.define('energy-cockpit-ev-card', EnergyCockpitEvCard);
  WD.registerCard('energy-cockpit-ev-card', 'ev', 'Energy-Cockpit', false);
})();



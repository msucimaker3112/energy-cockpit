/* AC/DC-Hybrid: native Kartenstruktur und Original-3D-Renderer (#145).
 * Messwerte ausschliesslich aus flowHybridView. */
WD.flowHybridUI = (() => {
  const { esc, T, PAL, rgb } = WD;
  const CSS = `
/* Nur Hybridkarten. Natives Vier-Kachel-Raster, zwei gleich hohe Rasterzeilen. */
.wrap.hy .layout{grid-template-areas:"pv hub grid" "pv2 hub bat";grid-template-columns:minmax(0,1fr) minmax(0,1.05fr) minmax(0,1fr);grid-template-rows:1fr 1fr;align-items:stretch;margin-bottom:38px}
.wrap.hy .layout>.node{align-self:stretch}
/* Gas/Wasser haben eine eigene Rasterzeile und bestimmen nicht die Höhe der Hauptkacheln. */
.wrap.hy .layout.hy-with-utils{grid-template-areas:"pv hub grid" "pv2 hub bat" ". . utils";grid-template-rows:1fr 1fr auto}
.wrap.hy .layout.hy-with-utils>.side-bat{grid-area:utils;align-self:start;margin-top:24px}
.wrap.hy .layout>.hub-wrap{grid-area:hub;align-self:center;min-width:0}
.wrap.hy .layout .val{min-width:0;flex-wrap:wrap}
.wrap.hy .seg{visibility:hidden}
.wrap.hy .pill.pd,.wrap.hy [data-s="aut"],.wrap.hy .mix{display:none}
.wrap.hy .hy-approx{font-size:.7em;color:rgb(var(--mut))}
.wrap.hy .hy-line-label,.wrap.hy .hy-rail-label{fill:var(--txt);font-size:12px;font-weight:650;font-variant-numeric:tabular-nums;paint-order:stroke;stroke:var(--bg0);stroke-width:3px;stroke-linejoin:round;text-anchor:middle;dominant-baseline:middle}
.wrap.hy .hy-rail-label{fill:rgb(var(--mut));font-weight:500;font-size:10px}
.wrap.hy .hy-rail{stroke:rgba(var(--mut),.6);stroke-width:1.5;fill:none;stroke-dasharray:3 3}
.wrap.hy .hy-boundary{stroke:rgb(var(--mut));stroke-width:1.5}
.wrap.hy .hy-arrow{fill:rgb(var(--c))}
.wrap.hy .link.known .track{stroke:rgba(var(--c),.45)}
.wrap.hy .link.unknown .track{stroke:rgba(var(--mut),.4);stroke-dasharray:3 5}
.wrap.hy .hy-measurements{margin-top:8px;color:var(--txt);border-top:1px solid var(--stroke);padding-top:10px;font-size:.8rem}
.wrap.hy .hy-measurements summary{cursor:pointer;color:rgb(var(--mut))}
.wrap.hy .hy-detail-row{display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap;padding:6px 0;border-bottom:1px solid var(--stroke)}
.wrap.hy .hy-detail-row b{font-variant-numeric:tabular-nums}
.wrap.hy .hy-detail-row button{font:inherit;background:var(--glass);color:var(--txt);border:1px solid var(--stroke);border-radius:8px;padding:4px 7px;cursor:pointer;overflow-wrap:anywhere;text-align:left}
.wrap.hy .hy-note{font-size:.76rem;line-height:1.4;color:rgb(var(--mut));margin-top:8px}
.wrap.hy .hy-point{font-size:.68rem;color:rgb(var(--mut));line-height:1.3}
.wrap.hy .hy-point:empty{display:none}
.wrap.hy .why{padding:0;font-family:inherit}
.wrap.hy.narrow .has-why .n-top .lbl{margin-right:3px}
.wdlg.hy-why .hy-detail-row{display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap;padding:6px 0;border-bottom:1px solid var(--stroke);font-size:.85rem}
.wdlg.hy-why .hy-detail-row b{font-variant-numeric:tabular-nums}
.wdlg.hy-why .hy-note{font-size:.8rem;color:rgb(var(--mut));line-height:1.45;margin-top:12px}
/* Zellspannungsdialog: bestehende Dialogform und Kartenfarbpalette. */
.wdlg.hy-cells{width:min(92vw,540px)}
.wdlg.hy-cells .cell-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,94px),1fr));gap:7px;margin:6px 0 14px}
.wdlg.hy-cells .cell-reading{min-width:0;border:1px solid var(--stroke);border-radius:10px;padding:8px;background:var(--glass);display:flex;flex-direction:column;gap:3px}
.wdlg.hy-cells .cell-reading span{font-size:.72rem;color:rgb(var(--mut))}
.wdlg.hy-cells .cell-reading b{font-size:.95rem;font-variant-numeric:tabular-nums;white-space:nowrap}
.wdlg.hy-cells .cell-reading.high{border-color:rgb(var(--pv));color:rgb(var(--pv))}
.wdlg.hy-cells .cell-reading.low{border-color:rgb(var(--bat));color:rgb(var(--bat))}
.wdlg.hy-cells .cell-reading.high.low{border-color:rgb(var(--mut));color:var(--txt)}
.wdlg.hy-cells .hy-detail-row{display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap;padding:6px 0;border-bottom:1px solid var(--stroke)}
.wrap.hy .hy-module[data-hy-cells]{cursor:pointer}
.wrap.hy .hy-cell-open{appearance:none;background:none;border:0;padding:0;cursor:pointer;color:inherit;font:inherit;text-align:left;overflow-wrap:anywhere;min-width:0}
.wrap.hy .hy-cell-open:focus-visible{outline:2px solid rgb(var(--bat));outline-offset:3px}
 /* Zusätzliche Module bleiben außerhalb der Bühne: genau eine Leitung zur DC-Bank. */
.wrap.hy .hy-modules{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,152px),1fr));gap:10px;margin:12px 0;min-width:0}
.wrap.hy .hy-module.node{position:relative;min-width:0;max-width:100%;box-sizing:border-box;align-self:stretch;overflow:hidden;padding:10px}
.wrap.hy .hy-module .lbl,.wrap.hy .hy-module .xr,.wrap.hy .hy-module .xr .xn,.wrap.hy .hy-module .xv{min-width:0;overflow-wrap:anywhere;white-space:normal}
.wrap.hy .hy-module .n-top,.wrap.hy .hy-module .val,.wrap.hy .hy-module .soc-row{flex-wrap:wrap;min-width:0}
.wrap.hy .hy-module .soc-row b,.wrap.hy .hy-module .hy-capacity{font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.wrap.hy .hy-module .val .num{font-size:calc(1.16rem*var(--vs,1))}
.wrap.hy .hy-module .tag{max-width:100%;white-space:normal;overflow-wrap:anywhere}
.wrap.hy.s3d .hy-modules{grid-template-columns:repeat(auto-fit,minmax(min(100%,274px),1fr))}
.wrap.hy.s3d .hy-module.node{grid-template-columns:minmax(0,min(31%,104px)) minmax(0,1fr);column-gap:12px;align-content:start;padding:14px}
.wrap.hy.s3d .hy-module>.o3d{grid-column:1;grid-row:1 / span 4;align-self:center}
.wrap.hy.s3d .hy-module>.o3d svg{height:112px;width:100%}
.wrap.hy.s3d .hy-module>.hy-module-row,.wrap.hy.s3d .hy-module>.xt{grid-column:1 / -1}
.wrap.hy.s3d .hy-module .hy-capacity{font-size:.8rem;color:rgb(var(--mut));margin-top:4px}
.wrap.hy .hy-module [data-hy-e]{cursor:pointer}
.wrap.hy .hy-module [data-hy-e]:focus-visible{outline:2px solid rgb(var(--bat));outline-offset:2px}
.wrap.hy .hy-capacity{font-size:.72rem;color:rgb(var(--mut));margin-top:5px}
/* Smartphone: identisches Dreispaltenraster wie die Verbrauchergruppen. */
.wrap.hy.hy-compact-packs.narrow .hy-modules,.wrap.hy.hy-compact-packs.s3d.narrow .hy-modules{grid-template-columns:repeat(3,minmax(0,1fr))}
/* Sammel-Linie: Gruppen stehen im Rahmen (Innenabstand + Rand), die Pakete rücken gleich weit ein. */
.wrap.hy.hy-compact-packs.sam-on.narrow .hy-modules{padding-left:13px;padding-right:13px}
.wrap.hy.hy-compact-packs.narrow .hy-module.node{padding:9px 7px;border-radius:17px}
.wrap.hy.hy-compact-packs.narrow .hy-module .n-top{font-size:calc(.58rem*var(--ts,1));letter-spacing:.04em}
.wrap.hy.hy-compact-packs.narrow .hy-module .ico{width:20px;height:20px;border-radius:7px;margin-right:4px}
.wrap.hy.hy-compact-packs.narrow .hy-module .ico ha-icon{--mdc-icon-size:14px}
.wrap.hy.hy-compact-packs.narrow .hy-module .val{margin-top:7px;gap:1px}
.wrap.hy.hy-compact-packs.narrow .hy-module .val .num{font-size:calc(1.05rem*var(--vs,1))}
.wrap.hy.hy-compact-packs.narrow .hy-module .unit{font-size:calc(.64rem*var(--vs,1));margin-left:2px}
.wrap.hy.hy-compact-packs.narrow .hy-module .tag{font-size:calc(.54rem*var(--ts,1));letter-spacing:.02em;padding:2px 5px}
.wrap.hy.hy-compact-packs.narrow .hy-module .soc-row,.wrap.hy.hy-compact-packs.narrow .hy-module .xt{font-size:calc(.64rem*var(--ts,1));column-gap:4px}
.wrap.hy.hy-compact-packs.narrow .hy-module .soc-row[data-field="soc"]{flex-wrap:nowrap;align-items:baseline;white-space:nowrap}
.wrap.hy.hy-compact-packs.narrow .hy-module .soc-row[data-field="soc"] b{flex:none;white-space:nowrap}
.wrap.hy .hy-module .hy-soc-short{display:none}
.wrap.hy.hy-compact-packs.narrow .hy-module .hy-soc-full{display:none}
.wrap.hy.hy-compact-packs.narrow .hy-module .hy-soc-short{display:inline}
.wrap.hy.hy-compact-packs.narrow .hy-module .xr{flex-wrap:wrap;column-gap:4px}
.wrap.hy.hy-compact-packs.narrow .hy-module .xr .xl{white-space:normal;overflow:visible;overflow-wrap:anywhere}
.wrap.hy.hy-compact-packs.narrow .hy-module .xr b{margin-left:auto}
.wrap.hy.hy-compact-packs.narrow .hy-module .hy-capacity{font-size:calc(.64rem*var(--ts,1))}
.wrap.hy.hy-compact-packs.s3d.narrow .hy-module.node{grid-template-columns:minmax(0,1fr);column-gap:0}
.wrap.hy.hy-compact-packs.s3d.narrow .hy-module.node>*,.wrap.hy.hy-compact-packs.s3d.narrow .hy-module.node>.o3d{grid-column:1;grid-row:auto}
.wrap.hy.hy-compact-packs.s3d.narrow .hy-module>.o3d svg{height:60px;margin-bottom:4px}
.wrap.hy [data-hy-bank] .val [hidden],.wrap.hy [data-hy-bank] .socbox[hidden],.wrap.hy [data-hy-bank] .tag[hidden]{display:none!important}
/* Auch bei gesetzten groups_columns muss die Gerätespalte in ihre eigene Kachel passen. */
.wrap.hy .groups.gc-fixed .its{grid-template-columns:repeat(auto-fill,minmax(min(100%,170px),1fr))}
/* Nur Verbrauchergruppen verdichten; der Hybridrenderer und seine Leistungsbilanz bleiben vollstaendig. */
.wrap.hy.hy-compact-groups.narrow .groups .grp:not(.rest) .its{display:none}
.wrap.hy.narrow .grp[data-hy-group]{cursor:pointer;padding:8px 10px;border-radius:14px}
.wrap.hy.narrow .grp[data-hy-group] .g-hd:after{content:'›';margin-left:auto;padding-left:4px;color:rgb(var(--mut));font-size:1.1rem;line-height:1}
.wrap.hy.narrow .grp[data-hy-group] .val{margin-top:4px}
.wrap.hy.narrow .grp[data-hy-group] .num{font-size:calc(1.05rem*var(--vs,1))}
.wrap.hy.narrow .grp[data-hy-group]:focus-visible,.gdlg.hy-group [data-hy-e]:focus-visible{outline:2px solid rgb(var(--c));outline-offset:2px}
.wrap.hy.narrow .layout.gr.gr-bat.has-pv2{grid-template-areas:"pv hub grid" "pv2 hub bat";grid-template-rows:1fr 1fr;grid-template-columns:minmax(0,1fr) minmax(0,.82fr) minmax(0,1fr);gap:14px 8px;margin-bottom:40px}
.wrap.hy.narrow .layout.gr.gr-bat.has-pv2.hy-with-utils{grid-template-areas:"pv hub grid" "pv2 hub bat" ". . utils";grid-template-rows:1fr 1fr auto}
.wrap.hy.narrow.s3d .node.d3tall>.o3d svg{height:60px;margin-bottom:4px}
.wrap.hy.narrow .layout>.node{padding:9px 7px;border-radius:17px}
.wrap.hy.narrow .layout .num{font-size:calc(1.20rem*var(--vs,1))}
.wrap.hy.narrow .layout .core .num{font-size:calc(1.15rem*var(--vs,1)*var(--hs,1))}
.wrap.hy.narrow .layout .unit{font-size:calc(.68rem*var(--vs,1));margin-left:3px}
.wrap.hy.narrow .layout .tag{font-size:calc(.54rem*var(--ts,1));letter-spacing:.02em;padding:2px 5px;max-width:100%;box-sizing:border-box;white-space:normal;overflow-wrap:anywhere}
.wrap.hy.narrow .layout .n-top{font-size:calc(.58rem*var(--ts,1));letter-spacing:.04em}
.wrap.hy.narrow .layout .val{margin-top:7px;gap:1px}
.wrap.hy.narrow .layout .sub,.wrap.hy.narrow .layout .soc-row{font-size:.64rem;line-height:1.3}
.wrap.hy.narrow .layout .hy-point{font-size:.59rem}
.wrap.hy.narrow .hub .core .hico{width:24px;height:24px;border-radius:8px;margin-bottom:2px}
.wrap.hy.narrow .hub .core .hico ha-icon{--mdc-icon-size:16px}
.wrap.hy.narrow .hy-line-label{font-size:9px}
.wrap.hy.narrow .hy-rail-label{font-size:8px}
`;
  const list = (v) => Array.isArray(v) ? v : v && typeof v === 'object' ? Object.keys(v).sort((a,b) => a-b).map(k => v[k]) : [];
  const entity = (id) => typeof id === 'string' && /^[a-z][a-z0-9_]*\.[a-z0-9_]+$/.test(id) ? id : '';
  const src = (card, id) => entity(id) && card._hass?.states?.[id] ? id : '';
  const good = (p) => p !== null && Number.isFinite(p);
  const IDLE_NOISE_W = 10;
  const numberOf = (state) => {
    const raw = state?.state;
    if (typeof raw !== 'number' && !(typeof raw === 'string' && /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(raw.trim()))) return null;
    const value = Number(raw);
    return Number.isFinite(value) ? value : null;
  };
  const powerOf = (states, id) => {
    const s = entity(id) && states[id], v = numberOf(s);
    if (v === null || (s.attributes?.device_class && s.attributes.device_class !== 'power')) return null;
    const unit = String(s.attributes?.unit_of_measurement ?? 'W').trim().toLowerCase() || 'w';
    const factor = { w: 1, kw: 1000, mw: 1e6 }[unit];
    return Number.isFinite(factor * v) ? factor * v : null;
  };
  const reading = (valueW, approximate = false) => ({ valueW, displayW: valueW === null ? null : Math.abs(valueW),
    approximate, status: valueW === null ? 'unavailable' : approximate ? 'calculated' : 'measured' });
  const consumer = (states, x) => {
    let v = powerOf(states, x.entity);
    const asIds = (v) => Array.isArray(v) ? v : v ? [v] : [];
    const minus = asIds(x.minus), plus = asIds(x.plus);
    if (!good(v)) return reading(null);
    if (x.invert === true || String(x.invert).toLowerCase() === 'true') v = -v;
    for (const id of minus) { const p = powerOf(states, id); if (!good(p)) return reading(null); v -= p; }
    for (const id of plus) { const p = powerOf(states, id); if (!good(p)) return reading(null); v += p; }
    if (v < 0 && v > -IDLE_NOISE_W) v = 0;
    return reading(v >= 0 && good(v) ? v : null, minus.length + plus.length > 0);
  };
  const status = (p) => T(p.valueW === null ? 'hy.unavailable' : p.approximate ? 'hy.calculated' : 'hy.measured');
  const label = (card, p) => WD.flowHybridView.label(p, n => card._fW(n).trim());
  const pointName = (p) => p ? T('hy.point.'+p) : T('hy.unavailable');
  const tileName = (c, t) => t.key === 'grid' ? c.grid?.name || T('flow.grid') :
    t.key === 'battery' ? c.battery?.name || T('flow.battery') : c[t.key]?.name || T(t.coupling === 'dc' ? 'hy.dc-pv' : 'hy.ac-pv');
  const lineName = (l) => T(l.key.startsWith('ac-') ? 'hy.point.ac-pv-output' :
    'hy.line.' + l.key);
  const tileConf = (c, t) => c[t.key] || {};
  const tileColor = (p, t) => t.key === 'grid' ? (t.direction === 'export' ? p.exp : p.imp) :
    t.key === 'battery' ? (t.direction === 'charging' ? p.chg : t.direction === 'discharging' ? p.dis : p.bat) : p.pv;
  const lineColor = (pal, l) => l.key === 'grid' ? (l.forward === false ? pal.exp : pal.imp) :
    l.key === 'battery' ? (l.forward === false ? pal.dis : pal.chg) :
    l.key.startsWith('ac-') || l.key === 'mppt' ? pal.pv : pal.home;
  const tileIcon = (t) => t.key === 'grid' ? 'mdi:transmission-tower' : t.key === 'battery' ? 'mdi:home-battery-outline' : 'mdi:solar-power-variant';
  function value(card, root, p) {
    if (!root) return;
    const out = p.displayW === null ? ['—',''] : card._sw(p.displayW);
    card._set('.num', out[0], false, root);
    card._set('.unit', out[1], false, root);
    const approx = root.querySelector('.hy-approx');
    if (approx) { approx.hidden = !p.approximate; approx.textContent=p.incomplete?'≥':'≈'; }
    // Rohwert für DOM-Tests und Statuswechsel, immer leer statt 0 bei fehlendem Wert.
    root.dataset.valueW = p.valueW === null ? '' : String(p.valueW);
    root.dataset.status = p.status;
  }
  function tap(card, el, id) {
    if (!el) return;
    const e = src(card, id);
    if (e) { el.dataset.hyE = e; if (el.tagName !== 'BUTTON') { el.tabIndex = 0; el.setAttribute('role','button'); } }
    else { delete el.dataset.hyE; el.removeAttribute('tabindex'); if (el.tagName !== 'BUTTON') el.removeAttribute('role'); }
  }
  const val = '<div class="val"><span class="hy-approx" hidden>≈</span><span class="num">—</span><span class="unit"></span></div>';
  // Die Schalter und Aliasnamen der normalen Ansicht gelten auch für beide PV-Rollen.
  const whyEnabled = (raw,t) => {
    const set = (raw.why === true ? ['grid','pv','bat'] : Array.isArray(raw.why) ? raw.why : typeof raw.why === 'string' ? [raw.why] : [])
      .map(x => ({netz:'grid',solar:'pv',battery:'bat',batterie:'bat'}[String(x).toLowerCase()] || String(x).toLowerCase()));
    return set.includes(t.key === 'battery' ? 'bat' : t.key === 'grid' ? 'grid' : 'pv') || (t.key === 'pv2' && set.includes('pv2'));
  };
  const directionLabel = t => t.direction === 'unknown' || t.direction === 'invalid' ? T('hy.unavailable') :
    t.key === 'battery' && t.direction === 'idle' ? T('tag.standby') :
    t.key === 'grid' && t.direction === 'idle' ? T('tag.balanced') : T('tag.'+t.direction);
  function renderWhy(card,dialog,t) {
    if (!t) return;
    const raw=card._hyConfig, co=tileConf(raw,t), name=tileName(raw,t), row=(key,val)=>'<div class="hy-detail-row"><span>'+esc(key)+'</span><b>'+esc(val)+'</b></div>';
    let rows=row(pointName(t.point),label(card,t)+' · '+status(t));
    for (const d of t.details) if (d.point!==t.point || d.entity!==t.entity) rows+=row(pointName(d.point),label(card,d)+' · '+status(d));
    if (t.key==='battery') {
      const soc=numberOf(card._hass?.states?.[co.soc]);
      rows+=row(T('flow.soc'),good(soc)&&soc>=0&&soc<=100?Math.round(soc)+' %':'—');
      const limit=(id,fixed)=>{const v=numberOf(card._hass?.states?.[id]);return good(v)&&v>=0&&v<=100?v:good(fixed)&&fixed>=0&&fixed<=100?fixed:null;};
      const reserve=limit(co.reserve_soc,co.reserve_pct), max=limit(co.max_soc,co.max_pct);
      if (good(soc)&&soc>=0&&soc<=100&&reserve!==null&&max!==null&&max>reserve) rows+= '<div class="wsub">'+esc(T('why.bt.lim',{soc:Math.round(soc),res:Math.round(reserve),max:Math.round(max)}))+'</div>';
    } else if (t.key==='pv'||t.key==='pv2') {
      const daily=pvDaily(card,co), fc=card._fcDay(keyOf(t));
      if(co.daily)rows+=row(T('stat.pv'),energyLabel(card,daily));
      if(co.forecast)rows+=row(T(isDayForecast(card,co.forecast)?'forecast.day':'forecast'),isDayForecast(card,co.forecast)?energyLabel(card,fc):powerForecast(card,co.forecast));
      for(const [key,caption] of [['forecast_tomorrow','stat.fc1p'],['forecast_day_after','stat.fc2p']])
        if(co[key])rows+=row(T(caption),energyLabel(card,kwhOf(card,co[key],card._c)));
    }
    const html='<div class="d-hd"><span class="d-name">'+esc(name)+'</span><button type="button" class="d-x" aria-label="'+esc(T('close'))+'">×</button></div><div class="wb"><div class="wsub">'+esc(directionLabel(t))+'</div>'+rows+'<div class="hy-note">'+esc(T('hy.no-mix'))+'</div></div>';
    dialog.setAttribute('aria-label',name);
    if(dialog.dataset.h!==html){dialog.dataset.h=html;dialog.innerHTML=html;}
  }
  function renderCells(card,dlg,m){
    const c=m.cells,name=moduleName(m),f=n=>WD.nf(n,3)+' V';
    const title=name+' · '+T('hy.cells');
    // Bei Gleichstand nur je eine Zelle markieren; bei identischen Spannungen
    // zwei unterschiedliche Zellen in stabiler Reihenfolge auswählen.
    const lowIndex=c.lowest[0],highIndex=c.highest.find(i=>i!==lowIndex)??c.highest[0];
    const rows=c.values.map(x=>{
      const low=x.index===lowIndex,high=x.index===highIndex;
      return '<div class="cell-reading'+(low?' low':'')+(high?' high':'')+'" data-cell-index="'+x.index+'"><span>'+esc(T('hy.cell',{n:x.index+1}))+'</span><b>'+esc(x.valueV===null?'—':f(x.valueV))+'</b></div>';
    }).join('');
    const extreme=index=>index===undefined?'—':T('hy.cell',{n:index+1})+' · '+f(c.values.find(x=>x.index===index).valueV);
    const info=(key,value)=>'<div class="hy-detail-row"><span>'+esc(T(key))+'</span><b>'+esc(value)+'</b></div>';
    const html='<div class="d-hd"><span class="d-name">'+esc(title)+'</span><button type="button" class="d-x" aria-label="'+esc(T('close'))+'">×</button></div><div class="wb"><div class="cell-grid">'+rows+'</div>'+
      info('hy.cells.delta',c.deltaMv===null?'—':f(c.deltaMv/1000))+
      info('hy.cells.high',extreme(highIndex))+info('hy.cells.low',extreme(lowIndex))+
      '<div class="wsub">'+esc(T('hy.cells.count',{valid:c.validCount,total:c.values.length}))+'</div></div>';
    dlg.setAttribute('aria-label',title);
    if(dlg.dataset.h!==html){const focused=dlg.getRootNode()?.activeElement?.closest?.('.d-x');dlg.dataset.h=html;dlg.innerHTML=html;if(focused&&dlg.open)dlg.querySelector('.d-x').focus();}
  }
  function groupReading(states,x){
    const items=list(x.items),parts=items.map(y=>consumer(states,y));
    // Zusatzzeilen ohne Leistungssensor gehören nicht zur Leistungssumme.
    // Ein ausgefallener Verbraucher darf die übrigen gemessenen Lasten nicht verdecken.
    const powerParts=parts.filter((_,j)=>entity(items[j].entity));
    const known=powerParts.filter(y=>good(y.valueW));
    const partial=known.length<powerParts.length;
    const sumKnown=known.reduce((a,y)=>a+y.valueW,0);
    const s=known.length&&(!partial||sumKnown>0)?sumKnown:null;
    const own=powerOf(states,x.entity);
    const r=reading(x.entity?good(own)&&own>=0?own:null:s,!x.entity&&good(s));
    r.incomplete=!x.entity&&partial;
    return {items,parts,powerParts,partial,sumKnown,r};
  }
  function syncGroupAccess(card){
    const width=card.getBoundingClientRect().width,narrow=card._hyConfig.hybrid_compact_groups===true&&width>0&&width<600;
    (card._c.consumer_groups||[]).forEach((x,i)=>{
      const el=card._$('[data-k="g'+i+'"]');if(!el)return;
      el.toggleAttribute('data-hy-group',narrow);
      if(narrow){
        delete el.dataset.hyE;el.tabIndex=0;el.setAttribute('role','button');el.setAttribute('aria-haspopup','dialog');
      }else{
        el.removeAttribute('aria-haspopup');tap(card,el,x.entity);
      }
    });
    const dialog=card._$('.gdlg.hy-group');if(!narrow&&dialog?.open)dialog.close();
  }
  function renderGroupDetails(card,dialog){
    const x=(card._c.consumer_groups||[])[card._dlg];if(!x||!card._hass)return;
    const states=card._hass.states,{items,parts,powerParts,partial,sumKnown,r}=groupReading(states,x);
    const threshold=y=>{const n=parseFloat(y?.on_w);return Number.isFinite(n)&&n>=0?n:WD.TH;};
    items.forEach((y,j)=>{
      const row=dialog.querySelector('[data-j="'+j+'"]');if(!row)return;
      const p=parts[j];let txt=label(card,p);
      const sec=states[y.secondary],n=numberOf(sec);
      if(p.valueW===null&&good(n)){
        txt=(y.secondary_name?y.secondary_name+' ':'')+WD.nf(n,y.secondary_decimals===undefined?1:y.secondary_decimals)+' '+(sec.attributes?.unit_of_measurement||'');
        txt=txt.trim();
      }
      card._set('.in',card._nm(y),false,row);card._set('b',txt,false,row);
      row.classList.toggle('on',good(p.valueW)&&p.valueW>threshold(y));tap(card,row,y.entity||y.secondary);
    });
    const rest=dialog.querySelector('[data-j="r"]');
    if(rest){
      const rw=good(r.valueW)&&!partial&&powerParts.length?Math.max(0,r.valueW-sumKnown):null;
      rest.hidden=rw===null;rest.style.display=rw===null?'none':'';
      card._set('b',rw===null?'—':'≈ '+card._fW(rw),false,rest);
      rest.classList.toggle('on',rw!==null&&rw>0);tap(card,rest,rw===null?null:x.entity);
    }
    const total=r.valueW===null?'—':(r.incomplete?'≥ ':r.approximate?'≈ ':'')+card._fW(r.displayW);
    card._set('.d-sum',total,false,dialog);
    dialog.setAttribute('aria-label',x.name);
  }
  function bind(card) {
    if (card._hyBound) return;
    card._hyBound = true;
    const act = (e) => {
      if (!card._hybrid || !e.target.closest) return;
      const groupDialog=card._$('.gdlg.hy-group');
      if(groupDialog?.open){
        if(e.target===groupDialog||e.target.closest('.d-x')){groupDialog.close();return;}
        const target=e.target.closest('[data-hy-e]');
        if(target&&src(card,target.dataset.hyE)){
          groupDialog.close();
          card.dispatchEvent(new CustomEvent('hass-more-info',{detail:{entityId:target.dataset.hyE},bubbles:true,composed:true}));
        }
        return;
      }
      const group=e.target.closest('.grp[data-hy-group]');
      if(group&&groupDialog){
        card._openGroup(Number(group.dataset.k.slice(1)),dl=>renderGroupDetails(card,dl));
        return;
      }
      const cells=card._$('.wdlg.hy-cells');
      if(cells?.open&&(e.target===cells||e.target.closest('.d-x'))){cells.close();return;}
      const pack=e.target.closest('.hy-module[data-hy-cells]');
      if(pack&&cells&&!e.target.closest('[data-hy-e]')){
        const m=card._hyView?.batteryBank?.modules.find(m=>m.index===Number(pack.dataset.moduleIndex));
        if(m?.cells){cells.dataset.moduleIndex=String(m.index);renderCells(card,cells,m);if(!cells.open)cells.showModal();}
        return;
      }
      const dlg=card._$('.wdlg.hy-why');
      if(dlg?.open&&(e.target===dlg||e.target.closest('.d-x'))){dlg.close();return;}
      const why=e.target.closest('[data-hy-why]');
      if(why&&dlg){
        e.stopPropagation();
        const t=card._hyView?.tiles.find(t=>t.key===why.dataset.hyWhy);
        if(t){dlg.dataset.role=t.key;renderWhy(card,dlg,t);if(!dlg.open)dlg.showModal();}
        return;
      }
      const nav = e.target.closest('[data-nav]');
      if (nav) { WD.haNavigate(nav.dataset.nav); return; }
      const target = e.target.closest('[data-hy-e]');
      if (!target || !src(card, target.dataset.hyE)) return;
      card.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: target.dataset.hyE }, bubbles: true, composed: true }));
    };
    card.shadowRoot.addEventListener('click', act);
    card.shadowRoot.addEventListener('keydown', (e) => {
      if (card._hybrid && (e.key === 'Enter' || e.key === ' ') && e.target.matches?.('[data-hy-e]:not(button),[data-hy-group]')) {
        e.preventDefault(); act(e);
      }
    });
  }
  const project = (config,states,width) => WD.flowHybridView.project(config,states,{width});
  const autoWidth = (config,width) => config?.compact === 'auto' ? (!Number.isFinite(width)||width<=0 ? 'pending' : width<600 ? 'compact' : 'normal') : null;
  // Die originale Kartenstruktur kennt pv und pv2 als visuelle Slots. Original-Sensorrollen
  // bleiben in _hyConfig; kein Vertauschen von Messgrenzen in der Leistungsberechnung.
  function nativeConfig(config) {
    // Nur Slots vorbereiten; die Aktivierung von compact:auto erfolgt erst mit echter Kartenbreite.
    const v = project(config,{},600);
    if(v.mode !== 'hybrid') return null;
    const c = JSON.parse(JSON.stringify(config));
    delete c.pv; delete c.pv2;
    for(const t of v.tiles) {
      if(t.slot === 'pv-top' || t.slot === 'pv-bottom'){
        const k=t.slot==='pv-top'?'pv':'pv2';
        c[k]={...config[t.key],entity:t.entity,name:tileName(config,t)};
      }
    }
    c.grid_side='right';c.pv2_side='left';
    // Keine alte Kurzansicht innerhalb des Hybridrenderers. Das Breiten-Gate nutzt _hyConfig.
    c.compact=false;
    // Unbelegte historische Rest-/Quellanteile werden nicht als Legacy-AC-Ergebnis angezeigt.
    c.rest=false;c.hide_rest=true;c.show_rest=false;c.show_share=false;
    // Legacy-Warum?-Dialog ohne Hybrid-Messgrenzen bleibt deaktiviert; eigene Dialoge unten.
    c.why=false;
    return c;
  }
  const keyOf=t=>t.slot==='pv-top'?'pv':t.slot==='pv-bottom'?'pv2':t.key==='battery'?'bat':t.key;
  const nodeOf=(card,t)=>card._$('[data-k="'+keyOf(t)+'"]');
  const svgNode=(name,attrs={})=>{const el=document.createElementNS('http://www.w3.org/2000/svg',name);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);return el;};
  const modulePowerId=(m)=>m.power||(m.powerReading.valueW!==null&&(m.powerReading.valueW<0?!m.invert:m.invert)?m.discharge:m.charge)||m.discharge;
  const moduleHasPower=m=>!!(m.power||m.charge||m.discharge);
  const row=(key,name)=>'<div class="soc-row hy-module-row" data-field="'+key+'">'+(key==='soc'?'<span class="hy-soc-full">'+esc(name)+'</span><span class="hy-soc-short" title="'+esc(name)+'">SoC</span>':'<span>'+esc(name)+'</span>')+'<b>—</b></div>';
  const moduleName=m=>m.name||T('flow.battery')+' '+(m.index+1);
  function moduleMarkup(card, m){
    const conf=m.presentation||{};
    const name=moduleName(m);
    const picture=card._s3d?'<div class="o3d"></div>':'';
    const power=moduleHasPower(m)?'<div class="hy-module-power">'+val+'<div class="tag"></div></div>':'';
    const soc=m.soc?'<div class="socbox hy-module-soc"><div class="soc"><div class="soc-fill"></div></div>'+row('soc',T('flow.soc'))+'</div>':'';
    const cap=m.capacity===null?'':'<div class="hy-capacity" data-field="capacity">'+esc(card._fk(m.capacity))+' kWh</div>';
    const aux=m.auxiliary||{};
    const title=m.cells?'<button type="button" class="lbl hy-cell-open" aria-label="'+esc(name+' · '+T('hy.cells'))+'">'+esc(name)+'</button>':'<span class="lbl">'+esc(name)+'</span>';
    return '<div class="node hy-module" data-module-index="'+m.index+'"'+(m.cells?' data-hy-cells':'')+' style="--c:'+PAL.bat+'">'+picture+'<div class="n-top"><span class="ico"><ha-icon icon="'+esc(conf.icon||'mdi:home-battery-outline')+'"></ha-icon></span>'+title+'</div>'+power+soc+cap+
      (aux.temp?row('temp',T('flow.temp')):'')+(aux.daily_charge?row('daily_charge',T('stat.batc')):'')+(aux.daily_discharge?row('daily_discharge',T('stat.batd')):'')+
      card._xtHtml({extra:m.extra,alarm:m.alarm})+'</div>';
  }
  function updateModules(card,bank,ready,p){
    if(!bank)return;
    for(const m of bank.modules){
      const el=card._$('.hy-module[data-module-index="'+m.index+'"]');if(!el)continue;
      const r=m.powerReading,d=r.valueW===null?'unknown':r.valueW>0?'charging':r.valueW<0?'discharging':'idle';
      const color=tileColor(p,{key:'battery',direction:d});
      el.style.setProperty('--c',color);el.classList.toggle('on',r.valueW!==null&&r.valueW!==0);
      const power=el.querySelector('.hy-module-power');
      if(power){
        value(card,power,{...r,displayW:r.valueW===null?null:Math.abs(r.valueW),approximate:r.valueW!==null&&r.status==='calculated'});
        card._set('.tag',T(d==='unknown'?'hy.unavailable':d==='idle'?'tag.standby':'tag.'+d),false,power);
        tap(card,power,m.cells?null:modulePowerId(m));
      }
      const soc=el.querySelector('.hy-module-soc'),s=m.socReading;
      if(card._s3d&&ready){
        // Eigener SVG-Namensraum je Modul. Keine zusätzlichen Knoten oder Leitungen in der Energiebilanz.
        const pic=el.querySelector('.o3d');
        const pct=s.valuePct===null?null:Math.round(s.valuePct);
        const key=[pct,r.valueW].join('/');
        if(pic.dataset.drawn!==key){
          card._withPal(()=>WD.D3.draw(pic,WD.D3.stack([pct],r.valueW??0,'hyMod'+m.index+'-',!!m.soc,moduleName(m))));
          pic.dataset.drawn=key;
        }
        tap(card,pic,m.cells?null:m.soc||modulePowerId(m));
      }
      if(soc){
        const fill=soc.querySelector('.soc-fill');
        fill.style.width=(s.valuePct??0)+'%';fill.style.setProperty('--sc',color);
        card._set('b',s.valuePct===null?'—':(s.status==='calculated'?'≈ ':'')+Math.round(s.valuePct)+' %',false,soc);
        soc.dataset.valuePct=s.valuePct===null?'':String(s.valuePct);
        tap(card,soc,m.cells?null:m.soc);
      }
      for(const field of ['temp','daily_charge','daily_discharge']){
        const node=el.querySelector('[data-field="'+field+'"]'),id=m.auxiliary?.[field];if(!node||!id)continue;
        const n=ready&&field!=='temp'?kwhOf(card,id,card._c):null;
        const txt=field==='temp'?(ready?card._temp(id):'—'):n===null?'—':card._fk(n)+' kWh';
        card._set('b',txt,false,node);tap(card,node,id);
      }
      el.querySelectorAll('.xr[data-e],.xa[data-e]').forEach(x=>tap(card,x,x.dataset.e));
    }
  }
  function render(card,v,nativeCSS){
    const c=card._c;
    if(v.mode!=='hybrid'){
      card._links=[];
      card.shadowRoot.innerHTML='<style>'+nativeCSS+CSS+'</style><ha-card><div class="wrap hy" data-hybrid-mode="'+esc(v.mode)+'"><header><div class="title">'+esc(c.title||T('flow.title'))+'</div></header><div role="status">'+esc(T('hy.mode.'+v.mode))+'</div><div class="hy-note">'+esc((v.issues||[]).join(', '))+'</div></div></ha-card>';
      card._hyMode=v.mode;card._hyLang=WD.state.lang;card._observe();return;
    }
    // Einziger Kartenaufbau: der native Renderer inkl. Original-3D-Objekten, Verbraucher und Gruppen.
    card._withPal(()=>card._build0());
    const wrap=card._$('.wrap'), layout=card._$('.layout');
    wrap.classList.add('hy');wrap.dataset.hybridMode='hybrid';
    wrap.classList.toggle('hy-compact-packs',card._hyConfig.battery?.modules_compact===true);
    wrap.classList.toggle('hy-compact-groups',card._hyConfig.hybrid_compact_groups===true);
    card._$('style').textContent+=CSS;
    layout.classList.add('hy-layout');
    // Die native Seiten-Spalte enthält sonst Akku und Medien gemeinsam in Rasterzeile 2.
    // Nur im Hybridmodus den Akku in seine Hauptzelle zurücksetzen.
    const side=layout.querySelector('.side-bat');
    if(side&&side.querySelector('.util')){
      for(const child of [...side.children])if(!child.classList.contains('util'))layout.insertBefore(child,side);
      layout.classList.add('hy-with-utils');
    }
    // Nicht belegte Herkunftsanteile und Autarkie auch vor dem ersten hass ausblenden.
    card.shadowRoot.querySelectorAll('.pill.pd,[data-s="aut"],.mix').forEach(el=>{el.hidden=true;el.style.display='none';});
    // Die Legacy-Pfade werden vor dem ersten Paint ersetzt. Verbraucherpfade behalten
    // den originären Layout- und Animationscode.
    card._links=card._links.filter(x=>{
      if(/^(c\d+|g\d+|bundle|gas|sth|water\d*)$/.test(x.k))return true;
      x.g?.remove();return false;
    });
    const svg=card._$('svg.links');
    svg.classList.add('hy-links');
    svg.append(svgNode('path',{class:'hy-rail'}),svgNode('line',{class:'hy-boundary'}),svgNode('text',{class:'hy-rail-label hy-bus-text'}),svgNode('text',{class:'hy-rail-label hy-wr-text'}));
    for(const l of v.lines){
      const g=svgNode('g',{class:'link hy-line','data-l':l.key});
      g.append(svgNode('title'),svgNode('path',{class:'track'}),svgNode('path',{class:'flow'}),svgNode('path',{class:'hy-arrow'}),svgNode('text',{class:'hy-line-label'}));svg.append(g);
    }
    for(const t of v.tiles){
      const el=nodeOf(card,t);if(!el)continue;
      el.dataset.slot=t.slot;el.dataset.hyRole=t.key;
      el.querySelector('.val').insertAdjacentHTML('afterbegin','<span class="hy-approx" hidden>≈</span>');
      el.querySelector('.tag').insertAdjacentHTML('afterend','<div class="hy-point"></div>');
      if(whyEnabled(card._hyConfig,t)){
        el.classList.add('has-why');
        const button=document.createElement('button');button.type='button';button.className='why';
        button.dataset.hyWhy=t.key;button.textContent='?';
        button.setAttribute('aria-label',tileName(card._hyConfig,t)+' · '+T('hy.measurements'));
        el.querySelector('.n-top').append(button);
      }
    }
    if(card._hyConfig.hybrid_compact_groups===true&&(c.consumer_groups||[]).length){
      const dialog=document.createElement('dialog');dialog.className='gdlg hy-group';
      dialog.addEventListener('close',()=>{if(!dialog.open)card._dlg=null;});card.shadowRoot.append(dialog);
      syncGroupAccess(card);
    }
    if(v.tiles.some(t=>whyEnabled(card._hyConfig,t))){
      const dialog=document.createElement('dialog');dialog.className='wdlg hy-why';card.shadowRoot.append(dialog);
    }
    if(v.batteryBank){
      const bank=card._$('[data-hy-role="battery"]');
      if(bank)bank.dataset.hyBank='';
      const panel=document.createElement('div');panel.className='hy-modules';
      panel.innerHTML=v.batteryBank.modules.map(m=>moduleMarkup(card,m)).join('');
      // Die Zusatzkacheln stehen nach allen Leitungen und Verbrauchergruppen.
      wrap.querySelector('.stage').after(panel);
      if(v.batteryBank.modules.some(m=>m.cells)){
        const dialog=document.createElement('dialog');dialog.className='wdlg hy-cells';card.shadowRoot.append(dialog);
      }
    }
    const home=card._$('.hub');home.dataset.hyRole='home';home.querySelector('.core .val').insertAdjacentHTML('afterbegin','<span class="hy-approx" hidden>≈</span>');
    // Der neutrale Ring bleibt erhalten; unbekannte Herkunftsanteile sind ausgeblendet.
    const details=document.createElement('details');details.className='hy-measurements';
    details.innerHTML='<summary>'+esc(T('hy.measurements'))+'</summary><div class="hy-detail-body"></div><div class="hy-note">'+esc(T('hy.no-mix'))+'</div>';
    wrap.append(details);
    card._hyMode=v.mode;card._hyLang=WD.state.lang;card._hyCSS=nativeCSS;card._hyDetails=null;
    bind(card);card._observe();card._forceFit=true;
  }
  function detailMarkup(card,v){
    const raw=card._hyConfig;
    const row=(name,p,id,sources=[])=>{
      const btn=(e,t)=>src(card,e)?'<button type="button" data-hy-e="'+esc(e)+'">'+esc(t)+'</button>':esc(t);
      return '<div class="hy-detail-row"><span>'+(id?btn(id,name):esc(name))+(sources.length>1?' · '+sources.map(e=>btn(e,e)).join(' / '):'')+'</span><b>'+esc(label(card,p))+' · '+esc(status(p))+'</b></div>';
    };
    let out='';
    for(const t of v.tiles)for(const d of t.details)out+=row(tileName(raw,t)+' · '+pointName(d.point),d,d.entity,d.sources);
    out+=row(T('flow.home'),v.home,v.home.entity);
    for(const l of v.lines)if(l.key.startsWith('inverter')&&l.showValue)out+=row(lineName(l),l,l.key==='inverterAc'?raw.inverter.entity:raw.inverter.dc_entity);
    return out;
  }
  const kwhOf=(card,id,c)=>{if(!id||!card._hass)return null;try{return typeof WD.kwh==='function'?WD.kwh(card._hass,id,typeof WD.rawUnits==='function'&&WD.rawUnits(c)):null;}catch(e){return null;}};
  const kwhSum=(card,ids,c)=>{const a=ids.filter(Boolean);if(!a.length)return null;const v=a.map(id=>kwhOf(card,id,c));return v.some(x=>x===null||!Number.isFinite(x))?null:v.reduce((s,x)=>s+x,0);};
  const energyLabel=(card,v)=>good(v)?card._fk(v)+' kWh':'—';
  const isDayForecast=(card,id)=>/^(k|m)?wh$/i.test(String(card._hass?.states?.[id]?.attributes?.unit_of_measurement||''));
  const powerForecast=(card,id)=>{const v=powerOf(card._hass?.states||{},id);return good(v)?card._fW(v):'—';};
  // Gesamtzähler sind keine Tageserträge; bei daily_from_total nur den Statistikwert verwenden.
  const pvDaily=(card,co)=>!co.daily?null:card._c.daily_from_total?(card._dTot?.[co.daily]??null):kwhOf(card,co.daily,card._c);
  // Netz-Tageswerte teilen sich dieselbe Messbasis in Kachel und Statistikzeile.
  // Bei Gesamtzählern niemals den kumulierten Sensorwert als Tageswert ausgeben.
  const gridDaily=(card,id)=>{
    if(!id)return null;
    const c=card._c;
    const v=c.daily_from_total
      ? (!card._dErr&&card._dDay===new Date().toDateString()?card._dTot?.[id]:null)
      : kwhOf(card,id,c);
    return good(v)&&v>=0?v:null;
  };
  function updateGridSub(card,el,co){
    let out='';
    if(co.show_daily===true)for(const [field,key] of [['daily_import','stat.imp'],['daily_export','stat.expd']]){
      const v=gridDaily(card,co[field]);
      if(v!==null)out+='<div class="sr"><span>'+esc(T(key))+'</span><b>'+esc(energyLabel(card,v))+'</b></div>';
    }
    card._set('.sub',out,true,el);
  }
  function updatePvSub(card,el,t,co){
    const row=(k,v)=>'<div class="sr"><span>'+esc(T(k))+'</span><b>'+esc(v)+'</b></div>';
    let out='';
    const fc=card._fcDay(keyOf(t)), isEnergy=isDayForecast(card,co.forecast);
    if(card._fsw&&co.daily)out+=row('stat.pv',energyLabel(card,pvDaily(card,co)));
    if(co.forecast&&!(card._fsw&&isEnergy))out+=row(isEnergy?'forecast.day':'forecast',isEnergy?energyLabel(card,fc):powerForecast(card,co.forecast));
    card._set('.sub',out,true,el);
  }
  function updateAuxiliary(card,raw){
    if(typeof card._xtUpdate==='function')card._xtUpdate();
    const c=card._c||{},set=(k,v)=>{const el=card._$('[data-s="'+k+'"]');if(!el)return;if(v===null)card._set('b','—',false,el);else card._set('b',card._fk(v)+'<small>kWh</small>',true,el);};
    const html=(k,v)=>{const el=card._$('[data-s="'+k+'"]');if(el)card._set('b',v,true,el);};
    set('pv',kwhSum(card,[c.pv&&c.pv.daily,c.pv2&&c.pv2.daily],c));
    set('fc0',card._fcDaySum());
    set('fc1',card._fcSum('forecast_tomorrow'));
    set('fc2',card._fcSum('forecast_day_after'));
    tap(card,card._$('[data-s="fc0"]'),card._fcSwapEntity());
    for(const [k,field] of [['fc1','forecast_tomorrow'],['fc2','forecast_day_after']])
      tap(card,card._$('[data-s="'+k+'"]'),[c.pv?.[field],c.pv2?.[field]].find(id=>src(card,id)));
    set('imp',gridDaily(card,c.grid?.daily_import));
    set('exp',gridDaily(card,c.grid?.daily_export));
    const ch=kwhOf(card,c.battery&&c.battery.daily_charge,c),dis=kwhOf(card,c.battery&&c.battery.daily_discharge,c);
    if(ch!==null&&dis!==null)html('bat','+'+card._fk(ch)+'<small>/</small> −'+card._fk(dis)+'<small>kWh</small>');else if(card._$('[data-s="bat"]'))set('bat',null);
    set('batc',ch);set('batd',dis);set('home',kwhOf(card,c.home&&c.home.daily,c));
    (c.consumers||[]).forEach((x,i)=>set('cd'+i,kwhOf(card,x&&x.daily,c)));
  }
  function update(card,nativeCSS,force=false){
    if(!card._hybrid||!card._hyConfig)return;
    const c=card._c, raw=card._hyConfig,h=card._hass,ready=!!h?.states,states=h?.states||{},width=card.getBoundingClientRect().width;
    const v=project(raw,states,width);card._hyView=v;card._hyAutoWidth=autoWidth(raw,width);
    if(force||card._hyMode!==v.mode||card._hyLang!==WD.state.lang||!card._$('.hy')||v.mode==='hybrid'&&card._fsw!==card._fcSwap())render(card,v,nativeCSS);
    if(v.mode!=='hybrid')return;
    const p=card._pal||PAL;let soc=null;
    for(const t of v.tiles){
      const el=nodeOf(card,t);if(!el)continue;
      value(card,el,t);el.dataset.point=t.point||'';el.dataset.direction=t.direction;
      el.classList.toggle('on',t.valueW!==null&&t.valueW!==0);
      el.style.setProperty('--c',tileColor(p,t));
      const tag=directionLabel(t);
      card._set('.tag',tag,false,el);
      card._set('.hy-point',t.coupling==='dc'&&t.key!=='battery'?pointName(t.point):'',false,el);
      const co=tileConf(raw,t);
      tap(card,el,t.key==='battery'&&co.tap==='soc'?co.soc:t.entity);
      if(t.key==='pv'||t.key==='pv2'){
        if(ready)updatePvSub(card,el,t,co);
        const kw=card._kwp(co);
        if(kw>0)card._set('.kwp-big .num',t.valueW===null?'—':String(Math.min(999,Math.round(Math.max(0,t.valueW)/(kw*1000)*100))),false,el);
      }
      if(t.key==='grid'&&ready)updateGridSub(card,el,co);
      if(t.key==='battery'){
        const bank=v.batteryBank;
        const n=bank?bank.soc.valuePct:numberOf(states[co.soc]);soc=good(n)&&n>=0&&n<=100?n:null;
        const approx=bank&&soc!==null&&bank.soc.status==='calculated'?'≈ ':'';
        const socId=bank&&bank.aggregateSoc.valuePct===null?null:co.soc;
        if(bank){
          const hasSoc=!!(co.soc||bank.modules.some(m=>m.soc));
          const hasPower=!!(co.power||co.power_charge||co.power_discharge||bank.modules.some(moduleHasPower));
          el.querySelector('.socbox').hidden=!hasSoc;
          const big=el.querySelector('.soc-big');if(big)big.hidden=!hasSoc;
          const primary=el.querySelector('.val');if(primary){primary.querySelector('.num').hidden=!hasPower;primary.querySelector('.unit').hidden=!hasPower;}
          el.querySelector('.tag').hidden=!hasPower;
          tap(card,el,co.tap==='soc'?socId:t.entity);
          tap(card,big,socId);
        }
        const fill=el.querySelector('.soc-fill');
        if(fill){fill.style.width=(soc??0)+'%';fill.style.setProperty('--sc',tileColor(p,t));}
        card._set('.soc-txt',soc===null?'—':approx+Math.round(soc)+' %',false,el);
        card._set('.soc-big .num',soc===null?'—':approx+String(Math.round(soc)),false,el);
        if(ready&&t.valueW!==null)card._set('.sub',card._batForecast(t.valueW,soc,bank?{...co,capacity_kwh:bank.capacity}:co,0),true,el);
        else card._set('.sub','',false,el);
        tap(card,el.querySelector('.socbox'),socId);
        if(co.temp)card._set('.temp-txt',ready?card._temp(co.temp):'—',false,el);
      }
    }
    const home=card._$('.hub');value(card,home,v.home);tap(card,home,v.home.entity);
    // setConfig kann vor dem ersten hass laufen. Native Sensorhelfer erst mit echten Zuständen aufrufen.
    if(ready)updateAuxiliary(card,raw);
    if(v.batteryBank)updateModules(card,v.batteryBank,ready,p);
    const util=ready&&typeof card._utilUpdate==='function'?card._utilUpdate():{};
    // 3D greift u. a. für PV-Strings auf hass zu; erst nach dem ersten Sensorzustand zeichnen.
    if(card._s3d&&ready){
      const get=slot=>v.tiles.find(t=>t.slot===slot)?.valueW??null;
      // Originale SVGs für Module, Netz, Speicher, Haus und Bäume. Ring ohne
      // Herkunftsanteile: neutrale Grundellipse statt erfundener PV-/Akku-Prozente.
      card._withPal(()=>card._draw3d({pv1:get('pv-top'),pv2:get('pv-bottom'),grid:get('grid-top'),home:v.home.valueW??0,bats:c.battery?[{b:c.battery,i:0,p:get('battery-bottom'),soc}]:[],src:{pv:0,bat:0,imp:0},util}));
      // Auch die Zahl auf dem 3D-Gesamtspeicher muss einen berechneten Ladestand kennzeichnen.
      if(v.batteryBank){
        const bank=card._$('[data-hy-bank]');
        const text=bank?.querySelector('.o3d svg text'),socText=bank?.querySelector('.soc-txt')?.textContent;
        if(text&&socText&&text.textContent!==socText)text.textContent=socText;
      }
    }
    for(const l of v.lines){
      const g=card._$('g.hy-line[data-l="'+l.key+'"]');if(!g)continue;
      g.dataset.valueW=l.valueW===null?'':String(l.valueW);g.dataset.status=l.status;g.dataset.direction=l.direction;
      g.classList.toggle('known',l.valueW!==null);g.classList.toggle('unknown',l.valueW===null);
      g.classList.toggle('on',l.animate);g.classList.toggle('rev',l.forward===false);
      g.style.setProperty('--c',lineColor(p,l));
      g.style.setProperty('--d',(18/(22+120*Math.min(1,Math.sqrt(Math.abs(l.valueW||0)/8000)))).toFixed(2)+'s');
      card._set('title',lineName(l)+(l.showValue?': '+label(card,l)+' · '+status(l):''),false,g);
      card._set('.hy-line-label',l.showValue&&l.showLabel!==false?label(card,l):'',false,g);
    }
    let sum=0,allKnown=true;
    const add=r=>{if(r.valueW===null||r.incomplete)allKnown=false;if(r.valueW!==null)sum+=r.valueW;};
    (c.consumers||[]).forEach((x,i)=>{
      const el=card._$('[data-k="c'+i+'"]'),r=consumer(states,x);if(!el)return;
      value(card,el,r);el.classList.toggle('on',good(r.valueW)&&r.valueW>0);tap(card,el,x.tap_entity||x.entity);
      card._link('c'+i,good(r.valueW)&&r.valueW>0,false,rgb(x.color,'167,139,250'),r.valueW);add(r);
    });
    (c.consumer_groups||[]).forEach((x,i)=>{
      const el=card._$('[data-k="g'+i+'"]');if(!el)return;
      const {items,parts,r}=groupReading(states,x);
      el.dataset.incomplete=String(r.incomplete);
      if(r.incomplete)el.setAttribute('title',T('hy.unavailable'));else el.removeAttribute('title');
      if(!el.querySelector('.hy-approx'))el.querySelector('.val').insertAdjacentHTML('afterbegin','<span class="hy-approx" hidden>≈</span>');
      value(card,el,r);el.classList.toggle('on',good(r.valueW)&&r.valueW>0);
      items.forEach((y,j)=>{const row=el.querySelector('[data-i="'+i+'-'+j+'"]');if(row){card._set('b',label(card,parts[j]),false,row);tap(card,row,y.entity);}});
      card._link('g'+i,good(r.valueW)&&r.valueW>0,false,rgb(x.color,'167,139,250'),r.valueW);add(r);
    });
    syncGroupAccess(card);
    const groupDialog=card._$('.gdlg.hy-group');
    if(groupDialog?.open)renderGroupDetails(card,groupDialog);
    if(card._sam){
      card._set('.sam-w',allKnown?'≈ '+card._fW(sum):sum>0?'≥ '+card._fW(sum):'—');
      card._$('[data-k="bundle"]')?.classList.toggle('on',sum>0);
      card._link('bundle',sum>0,false,p.home,sum);
    }
    const details=detailMarkup(card,v);if(card._hyDetails!==details){card._set('.hy-detail-body',details,true);card._hyDetails=details;}
    const dialog=card._$('.wdlg.hy-why');
    if(dialog?.open)renderWhy(card,dialog,v.tiles.find(t=>t.key===dialog.dataset.role));
    const cellDialog=card._$('.wdlg.hy-cells');
    if(cellDialog?.open){
      const m=v.batteryBank?.modules.find(m=>m.index===Number(cellDialog.dataset.moduleIndex));
      if(m?.cells)renderCells(card,cellDialog,m);else cellDialog.close();
    }
    card._clock();card._schedLayout();
  }
  function layout(card){
    // ResizeObserver muss auch vom Hinweis zurück in die normale Ansicht wechseln können.
    const gate=autoWidth(card._hyConfig,card.getBoundingClientRect().width);
    if(gate!==card._hyAutoWidth){card._update();return;}
    if(card._hyMode!=='hybrid'||!card._hyView)return;
    // Native Skalierung, SVG-Koordinaten und Verbraucherpfade zuerst.
    card._layoutNative();
    syncGroupAccess(card);
    const st=card._$('.stage'),svg=card._$('svg.links'),h=card._$(card._s3d?'.hub .o3d':'.hub'),grid=card._$('.layout');
    if(!st||!svg||!h||!grid)return;
    const k=card._scale||1,sr=st.getBoundingClientRect();
    const box=el=>{const r=el.getBoundingClientRect();return {l:(r.left-sr.left)/k,r:(r.right-sr.left)/k,t:(r.top-sr.top)/k,b:(r.bottom-sr.top)/k,x:(r.left+r.width/2-sr.left)/k,y:(r.top+r.height/2-sr.top)/k,w:r.width/k};};
    const H=box(h),G=box(grid),cx=H.x,rs=card._s3d?H.w/WD.D3.ring.w:0;
    const cy=card._s3d?H.b-WD.D3.ring.bottom*rs:H.y,R=card._s3d?WD.D3.ring.rx*rs:H.w*.465,Ry=card._s3d?WD.D3.ring.ry*rs:R;
    const v=card._hyView,narrow=card._mode==='narrow',xc=cx-(narrow?17:Math.min(45,R*.32));
    const nodes=Object.fromEntries(v.tiles.map(t=>[t.key,box(nodeOf(card,t))]));
    // Die Akku-Leitung endet oberhalb der optionalen Gas-/Wasserkacheln.
    const mainBottom=Math.max(G.t,...Object.values(nodes).filter(Boolean).map(n=>n.b));
    const utilityBoxes=[...card.shadowRoot.querySelectorAll('.side-bat .util')].map(box);
    // Die Akku-Leitung darf nicht durch Gas-/Wasserkacheln laufen. Wenn die
    // native Seiten-Spalte wegen ihrer Höhe enger steht, wird die Schiene
    // knapp oberhalb der ersten Zusatzkachel geführt.
    const utilityTop=utilityBoxes.length?Math.min(...utilityBoxes.map(n=>n.t)):null;
    const bus=utilityTop===null?mainBottom+24:Math.min(mainBottom+24,utilityTop-10);
    if(card._hyConfig.consumer_lines==='compact'){
      // Einzelne Verbraucherleitungen in tieferen Zeilen durch die freien Rasterfugen
      // führen. Der native Pfad kennt nur die seitlichen Hauptkacheln als Hindernisse.
      // Zielkachel und Richtung bleiben gleich; Verbraucher der ersten Zeile unverändert.
      const consumers=card._links.filter(l=>/^(g|c)\d+$/.test(l.k)&&l.el?.offsetParent)
        .map(l=>({l,b:box(l.el)}));
      for(const {l,b} of consumers){
        const above=consumers.filter(a=>a.l!==l&&a.b.b<=b.t-1).map(a=>a.b);
        if(!above.length)continue;
        const lo=Math.min(...above.map(a=>a.l)),hi=Math.max(...above.map(a=>a.r));
        const edges=[...new Set(above.flatMap(a=>[a.l,a.r]))].sort((a,b)=>a-b);
        const lanes=[];
        for(let i=1;i<edges.length;i++){
          const x=(edges[i-1]+edges[i])/2;
          if(!above.some(a=>x>a.l-2&&x<a.r+2))lanes.push(x);
        }
        const lane=(lanes.length?lanes:[lo-4,hi+4]).sort((a,c)=>Math.abs(a-b.x)-Math.abs(c-b.x)||Math.abs(a-cx)-Math.abs(c-cx))[0];
        const gap=(Math.max(...above.map(a=>a.b))+b.t)/2;
        const railY=Math.min(...above.map(a=>a.t))-5;
        const ang=Math.max(Math.PI/2-.6,Math.min(Math.PI/2+.6,Math.atan2(b.t-cy,b.x-cx)));
        const hx=cx+Math.cos(ang)*R,hy=cy+Math.sin(ang)*Ry;
        const f=n=>n.toFixed(1),d='M'+f(b.x)+','+f(b.t)+' V'+f(gap)+' H'+f(lane)+' V'+f(railY)+' H'+f(hx)+' V'+f(hy);
        l.g.querySelectorAll('path').forEach(p=>p.setAttribute('d',d));
      }
    }
    const dc=v.tiles.find(t=>t.coupling==='dc'&&t.key!=='battery'),bat=nodes.battery,dx=dc?nodes[dc.key].x:xc,bx=bat?bat.x:xc;
    const jointY=cy+Ry*Math.sqrt(Math.max(0,1-((xc-cx)/Math.max(R,1))**2)),conv=(jointY+bus)/2;
    const rail=svg.querySelector('.hy-rail'),mark=svg.querySelector('.hy-boundary');
    rail.setAttribute('d','M'+Math.min(dx,xc,bx)+','+bus+' H'+Math.max(dx,xc,bx));
    mark.setAttribute('x1',xc-5);mark.setAttribute('x2',xc+5);mark.setAttribute('y1',conv);mark.setAttribute('y2',conv);
    const pos=(el,x,y,t)=>{el.setAttribute('x',x);el.setAttribute('y',y);if(t!==undefined)el.textContent=t;};
    // Beschriftung oberhalb der Schiene, neben dem WR statt unter dem Verbraucher-Badge.
    pos(svg.querySelector('.hy-bus-text'),(cx+bx)/2,bus-9,T('hy.dc-bus'));
    pos(svg.querySelector('.hy-wr-text'),xc-(narrow?11:20),conv,T('hy.converter'));
    const draw=(l,d,lx,ly)=>{
      const g=svg.querySelector('g.hy-line[data-l="'+l.key+'"]'),path=g.querySelector('.track'),flow=g.querySelector('.flow'),arrow=g.querySelector('.hy-arrow');
      path.setAttribute('d',d);flow.setAttribute('d',d);pos(g.querySelector('.hy-line-label'),lx,ly);
      arrow.setAttribute('d','');if(l.active&&l.forward!==null&&d){
        const len=path.getTotalLength();if(len>12){const dist=len*(l.forward ? .72 : .28),a=path.getPointAtLength(Math.max(0,dist-1)),b=path.getPointAtLength(Math.min(len,dist+1)),q=path.getPointAtLength(dist),angle=Math.atan2(b.y-a.y,b.x-a.x)+(l.forward?0:Math.PI),ux=Math.cos(angle),uy=Math.sin(angle),z=narrow?3:4;arrow.setAttribute('d','M'+(q.x+z*ux)+','+(q.y+z*uy)+' L'+(q.x-z*ux-z*uy)+','+(q.y-z*uy+z*ux)+' L'+(q.x-z*ux+z*uy)+','+(q.y-z*uy-z*ux)+' Z');}
      }
    };
    const acLabels=[];
    for(const l of v.lines){
      if(l.key==='inverterAc')draw(l,'M'+xc+','+(conv-3)+' V'+jointY,xc+(narrow?23:34),(conv+jointY)/2);
      else if(l.key==='inverterDc')draw(l,'M'+xc+','+bus+' V'+(conv+3),xc+(narrow?23:34),(conv+bus)/2);
      else if(l.key==='mppt'&&dc){const n=nodes[dc.key];draw(l,'M'+n.x+','+n.b+' V'+bus+' H'+xc,n.x,n.b+13);}
      else if(l.key==='battery'&&bat){draw(l,'M'+xc+','+bus+' H'+bat.x+' V'+bat.b,bat.x,bat.b+13);}
      else {const n=nodes[l.from];if(!n)continue;const left=n.x<cx,x=left?n.r:n.l,dir=left?1:-1,ang=Math.atan2(n.y-cy,x-cx),tx=cx+Math.cos(ang)*R,ty=cy+Math.sin(ang)*Ry,d=Math.min(25,Math.abs(tx-x)*.45);draw(l,'M'+x+','+n.y+' C'+(x+dir*d)+','+n.y+' '+(tx-dir*d)+','+ty+' '+tx+','+ty,(x+tx)/2,(n.y+ty)/2-(narrow?8:12));
        if(narrow)acLabels.push({el:svg.querySelector('g.hy-line[data-l="'+l.key+'"] .hy-line-label'),n,dir,x});}
    }
    // Schmale Ansicht: Werte seitlich am Beginn ihrer Leitung, vor der Hauslegende.
    // Die SVG-Textbreite wird gemessen; lange Werte werden auf zwei Höhen verteilt.
    if(narrow){
      const hw=box(card._$('.hub-wrap'));
      const occupied=[];
      for(const {el,n,dir,x} of acLabels){
        if(!el.textContent.trim())continue;
        const half=el.getComputedTextLength()/2, lx=x+dir*(half+4);
        let ly=Math.max(G.t+8,Math.min(n.y-13,hw.t-10));
        if(occupied.some(a=>Math.abs(a.y-ly)<14&&Math.abs(a.x-lx)<a.half+half+4))ly-=14;
        pos(el,lx,ly);occupied.push({x:lx,y:ly,half});
      }
    }
  }
  return {nativeConfig,update,layout};
})();

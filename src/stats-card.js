/* energy-cockpit-stats-card (abgeleitet aus energy-stats-card v1.0.1) – Statistik: Geld, Amortisation, Grundlast, Monatsvergleich, Batterie */
(() => {
  const { nf, haNavigate, T, setLocale, cur, esc } = WD;
  const Date = WD.ZDate; // #132: Kalenderfelder in der Zeitzone von Home Assistant (WD.state.tz), nicht des Geräts
  const fEur = (v) => (v === null || v === undefined || !isFinite(v) ? '—' : nf(v, Math.abs(v) < 100 ? 2 : 0));
  const fKwh = (v, d) => (v === null || v === undefined || !isFinite(v) ? '—' : nf(v, typeof d === 'number' ? d : Math.abs(v) >= 100 ? 0 : 1));
  const fPct = (v, d) => (v === null || !isFinite(v) ? '—' : (typeof d === 'number' ? nf(Math.max(0, Math.min(1, v)) * 100, d) : Math.round(Math.max(0, Math.min(1, v)) * 100)) + ' %');
  const MON = [], MONL = [];
  const fillMon = () => {
    for (let i = 0; i < 12; i++) {
      const d = new Date(2000, i, 1);
      MON[i] = d.toLocaleDateString(WD.state.loc, { month: 'short' }).replace('.', '');
      MONL[i] = d.toLocaleDateString(WD.state.loc, { month: 'long' });
    }
  };
  fillMon();
  const key = (y, m) => `${y}-${String(m + 1).padStart(2, '0')}`;
  const live = (h, id) => {
    const s = h && id && h.states[id];
    if (!s || ['unavailable', 'unknown', ''].includes(s.state)) return null;
    const v = parseFloat(s.state);
    return isNaN(v) ? null : v;
  };
  const val = (h, v, def) => { if (typeof v === 'number') return v; const x = typeof v === 'string' ? live(h, v) : null; return x === null ? def : x; };

  const CSS = `
${WD.themeCss()}:host{display:block;--pv:255,197,61;--imp:255,92,122;--exp:52,211,153;--bat:96,165,250;--home:34,211,238;--sav:52,211,153}
ha-card{background:radial-gradient(120% 80% at 50% 0%,var(--bg1) 0%,var(--bg0) 65%);border-radius:28px;overflow:hidden;border:1px solid rgba(var(--ov),.06);color:var(--txt);font-family:Inter,var(--ha-font-family-body,system-ui),sans-serif;-webkit-font-smoothing:antialiased}
.wrap{padding:22px;position:relative;transform-origin:0 0;box-sizing:border-box}
.wrap:before{content:'';position:absolute;top:0;left:0;right:0;bottom:0;pointer-events:none;background:radial-gradient(40% 30% at 15% 15%,rgba(var(--pv),.09),transparent 70%),radial-gradient(40% 35% at 85% 60%,rgba(var(--home),.08),transparent 70%)}
header{display:flex;align-items:center;flex-wrap:wrap;position:relative;margin-bottom:18px;row-gap:18px}
/* Ladeanzeige im Abstand unter dem Kopf: verschiebt nichts */
.load{position:absolute;left:0;right:0;top:100%;margin-top:1px;font-size:calc(.7rem*min(var(--ts,1),1.15));line-height:1.2;color:rgb(var(--mut));white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:none}
.load.on{display:block}
.chart.wait .bars{position:relative}
.chart.wait .bars:after{content:attr(data-w);position:absolute;left:0;top:0;width:75%;text-align:center;font-size:calc(.8rem*min(var(--ts,1),1.2));color:rgb(var(--mut));pointer-events:none}
.load i{display:inline-block;width:7px;height:7px;border-radius:50%;background:rgb(var(--home));margin-right:6px;animation:ldp 1.1s ease-in-out infinite}
.load.done i{display:none}
@keyframes ldp{50%{opacity:.25}}
@media (prefers-reduced-motion:reduce){.load i{animation:none}}
.title{font-size:calc(1.05rem*var(--ts,1));font-weight:650;margin-right:auto;display:flex;align-items:center}
.title .ico{margin-right:10px}
.ico{width:34px;height:34px;border-radius:11px;display:flex;align-items:center;justify-content:center;background:rgba(var(--c,var(--home)),.16);color:rgb(var(--c,var(--home)));flex:none}
.ico ha-icon{--mdc-icon-size:19px;display:flex}
.pnav{display:none;align-items:center;justify-content:center;gap:10px;margin:-4px 0 14px;font-size:calc(.85rem*var(--ts,1));color:rgb(var(--mut))}.pnav.on{display:flex}.pnav span{min-width:150px;text-align:center;color:var(--txt);font-weight:600;font-variant-numeric:tabular-nums}.pnav button{width:30px;height:30px;border-radius:10px;border:1px solid var(--stroke);background:rgba(var(--ov),.05);color:var(--txt);font-size:18px;line-height:1;cursor:pointer;padding:0}.pnav button:disabled{opacity:.3;cursor:default}
.rng{display:none;align-items:center;gap:8px;flex-wrap:wrap;margin:-4px 0 14px;font-size:calc(.8rem*var(--ts,1));color:rgb(var(--mut))}.rng.on{display:flex}.rng input{background:rgba(var(--ov),.05);border:1px solid var(--stroke);border-radius:10px;color:var(--txt);padding:6px 9px;font:inherit;color-scheme:dark light}
.tabs{display:flex;background:rgba(var(--ov),.05);border:1px solid var(--stroke);border-radius:999px;padding:3px;margin-left:8px;max-width:100%;box-sizing:border-box;overflow-x:auto;scrollbar-width:none}.tabs::-webkit-scrollbar{display:none}
.narrow .tabs{margin-left:0}.narrow .tab{padding:7px 11px}
.tab{flex:none;white-space:nowrap;padding:7px 14px;border-radius:999px;font-size:calc(.8rem*var(--ts,1));font-weight:650;color:rgb(var(--mut));cursor:pointer;transition:all .35s;-webkit-tap-highlight-color:transparent}
.tab.on{background:rgba(var(--home),.18);color:rgb(var(--home));box-shadow:0 0 0 1px rgba(var(--home),.35)}
.navbtn{cursor:pointer;color:var(--txt);font-weight:650;background:rgba(var(--ov),.07);border:1px solid rgba(var(--ov),.14);padding:8px 14px;border-radius:999px;font-size:calc(.8rem*var(--ts,1));margin-left:8px;-webkit-tap-highlight-color:transparent}
.navbtn:active{background:rgba(var(--ov),.18)}
.panel{position:relative;padding:16px 18px;border-radius:22px;background:linear-gradient(160deg,rgba(var(--ov),.065),rgba(var(--ov),.015)),var(--panel);border:1px solid var(--stroke)}
.lbl{font-size:calc(.68rem*var(--ts,1));text-transform:uppercase;letter-spacing:.1em;font-weight:650;color:rgb(var(--mut));display:flex;align-items:center}
.lbl i{width:7px;height:7px;border-radius:50%;background:rgb(var(--c));box-shadow:0 0 0 1px rgba(var(--c),.35);margin-right:7px;flex:none}
.money{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-gap:14px;gap:14px}
.money.three{grid-template-columns:repeat(3,minmax(0,1fr))}
.money.two,.money.three.two{grid-template-columns:repeat(2,minmax(0,1fr))}
.money.three.two .m:last-child{grid-column:1 / -1}
.money.two.one,.money.three.two.one{grid-template-columns:minmax(0,1fr)}
/* #95 (PV-Joe): Geldkacheln und CO\u2082 im Glas-Look wie "Kosten pro Verbraucher": Rahmen und Schimmer in der Farbe des Punkts */
.panel.m,.panel.co2{background:linear-gradient(150deg,rgba(var(--c),.11),rgba(var(--c),.015) 62%),var(--panel);border-color:rgba(var(--c),.22)}
.panel.m{min-width:0}
/* #95 (PV-Joe): Werte der Geldkacheln einer Reihe auf gleicher Höhe, auch wenn ein Titel umbricht */
@supports (grid-template-rows:subgrid){.money .panel.m{display:grid;grid-row:span 4;grid-template-rows:subgrid;grid-template-columns:minmax(0,1fr);row-gap:0;align-content:start}.money .panel.m>.lbl{align-self:start;min-width:0;overflow-wrap:anywhere;hyphens:auto}.money .panel.m>.lbl i{flex:none}}
/* #95: lange Werte (Jahr, Gesamt) auf dem Handy: die Zahl schrumpft mit --fit (siehe _fitNums), statt rechts aus der Kachel zu laufen */
.m .v{display:flex;align-items:baseline;margin-top:10px;min-width:0;white-space:nowrap}
.m .num{font-size:calc(2rem*var(--vs,1)*var(--fit,1));font-weight:800;letter-spacing:-.025em;line-height:1;font-variant-numeric:tabular-nums;color:rgb(var(--c));text-shadow:none}
.m .unit{font-size:calc(.95rem*var(--ts,1)*var(--fit,1));font-weight:700;color:rgb(var(--c));opacity:.8;margin-left:5px}
.m .sub{font-size:calc(.74rem*var(--ts,1));color:rgb(var(--mut));margin-top:7px}
.m .sub b{color:var(--txt);font-weight:600}
.m .sub .kv{display:flex;justify-content:space-between;align-items:baseline;column-gap:10px;min-width:0}
.m .sub .kv+.kv{margin-top:3px}
.m .sub .kv>span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.m .sub .kv>b{flex:none;text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
.m.aut .num{color:rgb(var(--home))}
.m.selfc .num{color:rgb(var(--pv))}
.ring2{display:flex;margin-top:8px}
.ring2 div{flex:1}
.duo.one{grid-template-columns:1fr}
.dn{margin-top:14px}
.dn-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));grid-gap:18px 28px;gap:18px 28px;margin-top:12px;align-items:stretch}
.dn-row>[hidden]{display:none}
/* #95 (PV-Joe): Donut, Verlauf und Strompreis als eigene Kacheln im Glas-Look wie "Kosten pro Verbraucher", Farbe nach dem Inhalt */
.dn-row>[data-p]{position:relative;min-width:0;box-sizing:border-box;padding:14px 15px 13px;border-radius:18px;background:linear-gradient(150deg,rgba(var(--c),.11),rgba(var(--c),.015) 62%);border:1px solid rgba(var(--c),.2)}
.dn-body{display:flex;align-items:center;flex-wrap:wrap;gap:14px 22px}
.dn-c{display:flex;flex-direction:column;min-width:0}
.dn-h{display:flex;align-items:baseline;justify-content:space-between;gap:10px;font-size:calc(.74rem*var(--ts,1));color:rgb(var(--mut));margin-bottom:8px}
.dn-h b{color:var(--txt);font-weight:700}
.sc-bars,.pc-bars{display:flex;align-items:flex-end;gap:2px;height:150px;flex:1 1 auto;min-height:120px}
/* #95 (PV-Joe): Stehen die Diagramme neben dem Donut, füllen die Balken die ganze Höhe der Kachel */
.dn-c>[data-f="scB"],.dn-c>[data-f="pcB"]{flex:1 1 auto;display:flex;flex-direction:column;min-height:0}
.ttip{position:absolute;bottom:calc(100% + 6px);z-index:5;padding:5px 10px;border-radius:10px;background:var(--panel);border:1px solid rgba(var(--ov),.18);box-shadow:0 6px 18px rgba(0,0,0,.35);color:var(--txt);font-size:calc(.74rem*var(--ts,1));font-weight:600;line-height:1.35;text-align:center;width:max-content;max-width:100%;box-sizing:border-box;pointer-events:none}
.ttip.ml{white-space:pre-line;text-align:left;bottom:auto;top:0}
.ttip.rt{white-space:nowrap;min-width:160px;background:linear-gradient(160deg,rgba(var(--home),.16),rgba(var(--home),.04) 55%),var(--panel);border-color:rgba(var(--home),.35)}
.ttip.rt .h{display:flex;justify-content:space-between;gap:12px;margin-bottom:3px}
.ttip.rt .r{display:flex;align-items:center;gap:6px}
.ttip.rt .r span{flex:1;font-weight:500}
.ttip.rt .r b{margin-left:12px}
.ttip.rt i{width:8px;height:8px;border-radius:50%;flex:none;background:rgb(var(--c))}
.ttip.rt i.n{background:none}
.sb{flex:1 1 0;min-width:0;height:100%;display:flex;flex-direction:column-reverse}
.sb i{display:block;background:linear-gradient(180deg,rgb(var(--c)),rgba(var(--c),.45));flex:none}
.sb i:last-child{border-radius:3px 3px 0 0}
.sb.cur{box-shadow:0 2px 0 0 rgb(var(--mut))}
.pb{flex:1 1 0;min-width:0;border-radius:3px 3px 0 0;background:linear-gradient(180deg,rgb(var(--c)),rgba(var(--c),.45))}
.pb.past{opacity:.4}
.pb.cur{outline:2px solid var(--txt);outline-offset:1px}
.pb.sep{margin-left:6px}
/* #95 (PV-Joe): Umschalter im Stil der Zeitraum-Reiter */
.scm{display:inline-flex;border:1px solid var(--stroke);border-radius:999px;background:rgba(var(--ov),.05);padding:2px;flex:none}
.scm button{font:inherit;font-size:calc(.7rem*var(--ts,1));font-weight:650;background:none;border:0;border-radius:999px;color:rgb(var(--mut));padding:4px 10px;cursor:pointer;min-height:24px;transition:all .35s;-webkit-tap-highlight-color:transparent}
.scm button[aria-pressed="true"]{background:rgba(var(--home),.18);color:rgb(var(--home));box-shadow:0 0 0 1px rgba(var(--home),.35)}
.dn-h .l{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.sc-leg{display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:8px;font-size:calc(.7rem*var(--ts,1));color:rgb(var(--mut))}
.sc-leg span{display:inline-flex;align-items:center;gap:6px}
.sc-leg i{width:8px;height:8px;border-radius:2px;background:rgb(var(--c))}
.sc-lab,.pc-lab{display:flex;gap:2px;margin-top:5px;font-size:calc(.64rem*var(--ts,1));color:rgb(var(--mut));font-variant-numeric:tabular-nums}
.sc-lab span,.pc-lab span{flex:1 1 0;min-width:0;text-align:center;white-space:nowrap;overflow:visible}
.pc-lab span.sep{margin-left:6px;text-align:left}
.dn svg{width:156px;height:156px;flex:none}
.dn svg .pc{font-size:8px;font-weight:800;text-anchor:middle;dominant-baseline:central}
.dn svg .tt{font-size:15px;font-weight:800;fill:var(--txt);text-anchor:middle}
.dn svg .dng-orb{transform-origin:60px 60px;animation:dngOrb 40s linear infinite}@keyframes dngOrb{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.dn svg .dng-orb{animation:none}}
.dn svg .tu{font-size:7px;font-weight:600;fill:rgb(var(--mut));text-anchor:middle;letter-spacing:.04em}
.dn-leg{flex:1 1 240px;max-width:560px;min-width:0;display:grid;grid-template-columns:auto 1fr auto auto auto;column-gap:12px;row-gap:9px;align-items:baseline;font-size:calc(.84rem*var(--ts,1));font-variant-numeric:tabular-nums}
.dn-leg.nm{grid-template-columns:auto 1fr auto auto}
.dn-leg>div{display:contents}
.dn-leg i{width:9px;height:9px;border-radius:50%;background:rgb(var(--c));align-self:start;margin-top:calc(.7em - 4.5px)}
.dn-leg span{color:var(--txt);font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dn-leg b{font-weight:700;color:var(--txt);text-align:right;white-space:nowrap}
.dn-leg em{font-style:normal;color:rgb(var(--mut));text-align:right;white-space:nowrap}
.dn-leg small{display:block;font-size:calc(.68rem*var(--ts,1));color:rgb(var(--mut));font-weight:500}
.duo{display:grid;grid-template-columns:1.25fr 1fr;grid-gap:14px;gap:14px;margin-top:14px}
.amo .big{display:flex;align-items:baseline;flex-wrap:wrap;margin-top:10px}
.amo .big .earn{margin-left:auto;padding-left:12px;text-align:right;font-size:calc(.76rem*var(--ts,1));color:rgb(var(--mut));font-variant-numeric:tabular-nums}
.amo .big .earn b{color:rgb(var(--sav));font-weight:800;font-size:calc(2.3rem*var(--vs,1))}
.amo .big .earn i{font-style:normal;color:rgb(var(--sav));font-weight:700;font-size:calc(1rem*var(--ts,1));margin-left:6px}
.amo .big .earn small{display:block;font-size:calc(.76rem*var(--ts,1));color:rgb(var(--mut));margin-top:2px}
.amo .big .num{font-size:calc(2.3rem*var(--vs,1));font-weight:800;color:rgb(var(--sav));text-shadow:none;font-variant-numeric:tabular-nums}
.amo .big .unit{font-size:calc(1rem*var(--ts,1));color:rgb(var(--sav));font-weight:700;margin-left:6px}
.pbar{position:relative;height:16px;border-radius:999px;background:rgba(var(--ov),.06);overflow:hidden;margin-top:12px}
.pfill{position:absolute;top:0;left:0;bottom:0;width:0;border-radius:inherit;background:linear-gradient(90deg,rgba(var(--sav),.5),rgb(var(--sav)));box-shadow:0 0 0 1px rgba(var(--sav),.35);transition:width 1.6s cubic-bezier(.2,.8,.2,1);overflow:hidden}
.pfill:after{content:'';position:absolute;top:0;bottom:0;left:0;right:0;background:repeating-linear-gradient(-45deg,rgba(var(--ov),.14) 0 10px,transparent 10px 20px);animation:stripes 1.2s linear infinite}
@keyframes stripes{from{background-position:0 0}to{background-position:28px 0}}
.amo .meta{display:flex;justify-content:space-between;flex-wrap:wrap;font-size:calc(.76rem*var(--ts,1));color:rgb(var(--mut));margin-top:9px}
.amo .meta b{color:var(--txt);font-weight:600}
.bud{margin-top:14px;--q:var(--exp)}
.bud.s-warn{--q:var(--pv)}
.bud.s-bad{--q:var(--imp)}
.bud .big{display:flex;align-items:baseline;flex-wrap:wrap;margin-top:10px}
.bud .big .num{font-size:calc(2.3rem*var(--vs,1));font-weight:800;color:rgb(var(--q));text-shadow:none;font-variant-numeric:tabular-nums}
.bud .big .unit{font-size:calc(1rem*var(--ts,1));color:rgb(var(--q));font-weight:700;margin-left:6px}
.bud .big small{font-size:calc(.78rem*var(--ts,1));color:rgb(var(--mut));margin-left:12px}
.bud .pfill{background:linear-gradient(90deg,rgba(var(--q),.5),rgb(var(--q)));box-shadow:0 0 0 1px rgba(var(--q),.35)}
.bud .mk{position:absolute;top:0;bottom:0;left:0;width:3px;margin-left:-1px;background:var(--txt);opacity:.85;border-radius:2px;transition:left 1.6s cubic-bezier(.2,.8,.2,1)}
.bgrid{display:grid;grid-template-columns:repeat(4,1fr);grid-gap:12px;gap:12px;margin-top:14px}
.bgrid small{display:block;font-size:calc(.62rem*var(--ts,1));text-transform:uppercase;letter-spacing:.08em;color:rgb(var(--mut));margin-bottom:3px}
.bgrid b{font-size:calc(1.05rem*var(--ts,1));font-weight:750;font-variant-numeric:tabular-nums}
.bgrid em{display:block;font-style:normal;font-size:calc(.7rem*var(--ts,1));color:rgb(var(--mut));margin-top:2px}
.c-ok{color:rgb(var(--exp))}.c-warn{color:rgb(var(--pv))}.c-bad{color:rgb(var(--imp))}
.bud .hint{font-size:calc(.72rem*var(--ts,1));color:rgb(var(--mut));margin-top:10px}
.h-money .money{display:none}
.h-amo .amo,.h-gl .gl{display:none!important}
.h-amo.h-gl .duo,.h-gl .duo.one{display:none}
.h-amo:not(.h-gl) .duo,.h-gl:not(.h-amo) .duo{grid-template-columns:1fr}
.h-chart .chart{display:none}
.h-footer footer{display:none}
.h-temp .stat-temp{display:none}
.co2{margin-top:12px}
.co2 .ch{display:flex;align-items:center;gap:8px}
.gl .ch{display:flex;align-items:center;gap:8px}
/* #95 (PV-Joe): Grundlast mit „?“ wie die CO₂-Kachel */
.co2 .qm,.gl .qm{margin-left:auto;width:22px;height:22px;flex:none;border-radius:50%;border:1px solid rgb(var(--home));background:transparent;color:rgb(var(--home));font:700 13px/1 inherit;cursor:pointer;padding:0}
.co2 .cg{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:10px;margin-top:8px}
/* #95 (PV-Joe): Werte im schattierten Innenrahmen, Titel unter dem Wert, wie bei den Kosten pro Verbraucher */
.co2 .cg>div{min-width:0;display:flex;flex-direction:column-reverse;justify-content:flex-end;gap:3px;padding:12px 14px;border-radius:18px;background:linear-gradient(150deg,rgba(var(--c),.11),rgba(var(--c),.015) 62%);border:1px solid rgba(var(--c),.2)}
.narrow .co2 .cg>div{padding:10px 9px}
.co2 .cg small{display:block;color:rgb(var(--mut));font-size:calc(.72rem*var(--ts,1));white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.co2 .cg b{display:flex;align-items:baseline;gap:5px;white-space:nowrap;font-size:calc(2rem*var(--vs,1));font-weight:800;letter-spacing:-.025em;line-height:1.1;font-variant-numeric:tabular-nums}
.co2 .cg b small{display:inline;font-size:calc(.95rem*var(--ts,1));letter-spacing:0;overflow:visible;color:inherit;opacity:.8}
.co2 .expl a{color:rgb(var(--home))}
.co2 .cg b.c-imp{color:rgb(var(--imp))}.co2 .cg b.c-sav{color:rgb(var(--sav))}.co2 .cg b.c-mid{color:rgb(var(--pv))}
.co2 .hint,.co2 .expl{color:rgb(var(--mut));font-size:calc(.7rem*var(--ts,1));margin-top:6px}
.narrow .bgrid{grid-template-columns:1fr 1fr}
.gl .gin{margin-top:8px;padding:12px 14px;border-radius:18px;background:linear-gradient(150deg,rgba(var(--home),.11),rgba(var(--home),.015) 62%);border:1px solid rgba(var(--home),.2)}
.gl .big{display:flex;align-items:baseline}
.gl .big{flex-wrap:wrap}
.gl .big .num{font-size:calc(2.3rem*var(--vs,1));font-weight:800;color:rgb(var(--home));font-variant-numeric:tabular-nums}
.gl .big .unit{font-size:calc(1rem*var(--ts,1));color:rgb(var(--home));font-weight:700;margin-left:6px;margin-right:12px}
.gl .big .cost{margin-left:auto;padding-left:12px;text-align:right;color:rgb(var(--mut));font-variant-numeric:tabular-nums}
.gl .big .cost b{font-size:calc(2.3rem*var(--vs,1));font-weight:800;color:rgb(var(--home))}
.gl .big .cost i{font-style:normal;font-weight:700;font-size:calc(1rem*var(--ts,1));margin-left:6px;color:rgb(var(--home))}
.gl .big .cost small{display:block;font-size:calc(.76rem*var(--ts,1));margin-top:2px}
.nights{display:flex;align-items:flex-end;height:46px;margin-top:12px}
.nights div{flex:1;margin:0 3px;border-radius:5px 5px 2px 2px;background:linear-gradient(180deg,rgba(var(--home),.9),rgba(var(--home),.25));height:0;transition:height 1.2s cubic-bezier(.2,.8,.2,1)}
.nl{display:flex;margin-top:4px}.nl span{flex:1;text-align:center;font-size:calc(.6rem*var(--ts,1));color:rgb(var(--mut))}
.gl .tip{font-size:calc(.72rem*var(--ts,1));color:rgb(var(--mut));margin-top:8px}
.chart{margin-top:14px}
.chart-head{display:flex;align-items:center;flex-wrap:wrap;margin-bottom:10px}
.chart-head .lbl{margin-right:auto}
.leg{display:flex;align-items:center;font-size:calc(.72rem*var(--ts,1));color:rgb(var(--mut));margin-left:14px}
.leg i{width:10px;height:10px;border-radius:3px;margin-right:6px;background:rgb(var(--pv))}
.leg i.prev{background:transparent;border:1.5px dashed rgba(var(--ov),.35)}
.bars{display:flex;align-items:flex-end;height:130px;border-bottom:1px solid var(--stroke)}
.col{flex:1;display:flex;align-items:flex-end;justify-content:center;height:100%;cursor:pointer;position:relative}
.b{width:36%;max-width:24px;border-radius:7px 7px 3px 3px;height:0;transition:height 1.2s cubic-bezier(.2,.8,.2,1)}
.b.cur{background:linear-gradient(180deg,rgb(var(--pv)),rgba(var(--pv),.3));box-shadow:0 0 0 1px rgba(var(--pv),.35)}
.b.prev{border:1.5px dashed rgba(var(--ov),.3);border-bottom:none;margin-right:3px;background:rgba(var(--ov),.03)}
.col.now .b.cur{animation:glowbar 2.4s ease-in-out infinite}
@keyframes glowbar{50%{box-shadow:0 0 0 1px rgba(var(--pv),.35)}}
.col.sel .b.cur{outline:2px solid rgba(var(--ov),.6);outline-offset:2px}
.mlabels{display:flex;margin-top:6px}
.mlabels span{flex:1;text-align:center;font-size:calc(.64rem*var(--ts,1));color:rgb(var(--mut));font-weight:600}
.mlabels span.now{color:rgb(var(--pv))}
.detail{margin-top:10px;font-size:calc(.78rem*var(--ts,1));color:rgb(var(--mut));text-align:center;min-height:18px}
.detail b{color:var(--txt);font-weight:600}
footer{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(160px,calc(50% - 5px)),1fr));grid-gap:10px;gap:10px;margin-top:14px;padding-top:14px;border-top:1px solid var(--stroke)}
.stat{display:flex;flex-direction:column;padding:10px 13px;border-radius:15px;background:linear-gradient(150deg,rgba(var(--c,var(--ov)),.11),rgba(var(--c,var(--ov)),.015) 62%);border:1px solid rgba(var(--c,var(--ov)),.2);min-width:0}
/* #95 (PV-Joe): Beschriftung links, Wert rechts, immer in einer Zeile. In schmalen Kacheln (Tablet hochkant) wird die Beschriftung etwas kleiner, statt den Wert in eine zweite Zeile zu schieben */
.sv{display:flex;flex-wrap:nowrap;justify-content:space-between;align-items:baseline;column-gap:8px;row-gap:2px;margin-top:auto;padding-top:6px;min-width:0}
.sv>span{color:rgb(var(--mut));font-size:calc(.74rem*var(--ts,1));font-weight:500;white-space:nowrap;min-width:0;overflow:hidden;text-overflow:ellipsis}
.stat{container-type:inline-size}
@container (max-width:250px){.sv>span{font-size:calc(.68rem*var(--ts,1))}.stat .sv>b{font-size:calc(1rem*var(--ts,1))}}
@container (max-width:200px){.sv{column-gap:6px}.sv>span{font-size:calc(.62rem*var(--ts,1))}.stat .sv>b{font-size:calc(.95rem*var(--ts,1))}.stat .sv small{font-size:calc(.62rem*var(--ts,1));margin-left:2px}}
@container (max-width:150px){.sv{flex-wrap:wrap;row-gap:0}.sv>span{overflow:visible}}
.stat b{flex:none;margin-left:auto;text-align:right;font-size:calc(1.1rem*var(--ts,1));font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}
.stat small{color:rgb(var(--mut));font-weight:500;font-size:calc(.72rem*var(--ts,1));margin-left:3px}
.note{margin-top:10px;font-size:calc(.64rem*var(--ts,1));color:rgba(139,151,179,.7);text-align:center}
.dhint{display:flex;flex-direction:column;gap:4px;margin:-6px 0 14px;font-size:calc(.72rem*var(--ts,1));color:#fbbf24;position:relative}
.dhint span{display:flex;align-items:flex-start;gap:6px;line-height:1.35}
.dhint ha-icon{--mdc-icon-size:15px;flex:none;margin-top:1px}
.yrnav{display:flex;align-items:center;margin-left:12px}
.yb{cursor:pointer;padding:5px 12px;border-radius:999px;background:rgba(var(--ov),.07);border:1px solid rgba(var(--ov),.14);font-size:calc(.8rem*var(--ts,1));font-weight:700;line-height:1.2;user-select:none;-webkit-tap-highlight-color:transparent}
.yb.off{opacity:.3;pointer-events:none}
.yv{margin:0 8px;font-size:calc(.8rem*var(--ts,1));font-weight:700;font-variant-numeric:tabular-nums}
.leg i.hist{background:rgb(var(--bat))}
.b.cur.hist{background:linear-gradient(180deg,rgb(var(--bat)),rgba(var(--bat),.3));box-shadow:0 0 0 1px rgba(var(--bat),.35)}
.col.gap:after{content:'';position:absolute;left:32%;right:32%;bottom:0;height:6px;border-radius:2px;background:repeating-linear-gradient(-45deg,rgba(var(--ov),.35) 0 3px,transparent 3px 6px)}
.cover{margin-top:6px;font-size:calc(.7rem*var(--ts,1));line-height:1.45;min-height:2.9em;color:rgb(var(--mut));text-align:center}
.detail b{font-weight:700}
.detail i.dd,.cover i.dd{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:5px;vertical-align:middle;position:relative;top:-1px;background:rgb(var(--c));box-shadow:0 0 0 1px rgba(var(--c),.35)}
.cc{margin-top:14px}
.cc-head{display:flex;align-items:center;flex-wrap:wrap;margin-bottom:12px}
.cc-head .lbl{margin-right:auto}
.cc-sum{flex:1 0 100%;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-top:8px;line-height:1.3;min-height:calc(1.3em + 12px);font-size:calc(.76rem*var(--ts,1));color:rgb(var(--mut));font-variant-numeric:tabular-nums}
.cc-sum .cc-p{padding:5px 12px;border-radius:999px;background:rgba(var(--ov),.06);border:1px solid var(--stroke)}
.cc-sum b{color:rgb(var(--imp));font-weight:700}
.cc-sum b.s{color:rgb(var(--sav))}
.narrow .cc-sum .cc-gc{order:1}
.gas .gs-top{display:flex;flex-wrap:wrap;gap:10px 28px;align-items:flex-end;margin-top:8px}.gas .gs-v{display:flex;align-items:baseline;gap:4px}.gas .gs-v .num{font-size:calc(1.8rem*var(--vs,1));font-weight:800;color:rgb(var(--gas));font-variant-numeric:tabular-nums}.gas .gs-v .unit{color:rgb(var(--mut));font-weight:600}.gas .gs-cap{display:block;font-size:calc(.72rem*var(--ts,1));color:rgb(var(--mut))}
.panel.gas{margin-top:14px}
.gas .gs-bars{display:flex;align-items:flex-end;gap:5px;height:70px;margin-top:14px}.gas .gs-bars div{flex:1;border-radius:5px 5px 2px 2px;background:linear-gradient(180deg,rgba(var(--gas),.9),rgba(var(--gas),.25));min-height:2px;transition:height 1s cubic-bezier(.2,.8,.2,1)}.gas .gs-bars div.cur{box-shadow:0 0 0 1px rgba(var(--gas),.9)}.gas .gs-lb{display:flex;gap:5px;margin-top:4px}.gas .gs-bars.many,.gas .gs-lb.many{gap:2px}.gas .gs-bars.many div{border-radius:3px 3px 1px 1px}.gas .gs-lb span{flex:1;overflow:visible;white-space:nowrap;text-align:center;font-size:calc(.62rem*var(--ts,1));color:rgb(var(--mut))}.gas .gs-meta{margin-top:8px;font-size:calc(.74rem*var(--ts,1));color:rgb(var(--mut))}
.cc-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));grid-gap:12px;gap:12px}
.ccard{position:relative;min-width:0;padding:14px 15px 13px;border-radius:18px;background:linear-gradient(150deg,rgba(var(--c),.11),rgba(var(--c),.015) 62%);border:1px solid rgba(var(--c),.2);transition:opacity .4s}
.ccard.idle{opacity:.62}
.cc-top{display:flex;flex-wrap:wrap;align-items:center;min-width:0}
.cc-top .ico{width:36px;height:36px;border-radius:12px;margin-right:10px}
.cc-name{min-width:0;margin-right:auto}
.cc-name b{display:block;font-size:calc(.92rem*var(--ts,1));font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cc-name small{display:block;white-space:nowrap;font-size:calc(.62rem*var(--ts,1));font-weight:650;letter-spacing:.07em;text-transform:uppercase;color:rgb(var(--mut));margin-top:2px}
/* #95 (PV-Joe): Live-Wert unter der Legende, damit Werte und Balken aller Kacheln auf einer Höhe stehen */
.cc-live{display:none;align-items:center;flex:none;width:max-content;margin:8px 0 0;padding:4px 9px;border-radius:999px;font-size:calc(.68rem*var(--ts,1));font-weight:650;white-space:nowrap;font-variant-numeric:tabular-nums;color:rgb(var(--c));background:rgba(var(--c),.13)}
.cc-live.on{display:flex}
.cc-live:before{content:'';width:6px;height:6px;border-radius:50%;background:rgb(var(--c));margin-right:6px;animation:ccdot 2s ease-in-out infinite}
@keyframes ccdot{50%{opacity:.3}}
.cc-main{display:flex;align-items:flex-end;justify-content:space-between;margin-top:13px}
.cc-val{display:flex;align-items:baseline;font-variant-numeric:tabular-nums}
.cc-val .num{font-size:calc(1.95rem*var(--vs,1));font-weight:800;letter-spacing:-.025em;line-height:1;color:rgb(var(--imp))}
.cc-val .unit{font-size:calc(.95rem*var(--ts,1));font-weight:700;color:rgb(var(--imp));opacity:.8;margin-left:4px}
.cc-cap{display:block;font-size:calc(.74rem*var(--ts,1));font-weight:500;color:rgb(var(--mut));margin-top:5px}
.lcap .cc-cap{font-weight:300}
.cc-sav{text-align:right;font-variant-numeric:tabular-nums}
.cc-sav .cc-val{justify-content:flex-end}.cc-val.s .num,.cc-val.s .unit{color:rgb(var(--sav))}
.cc-bar{display:flex;height:9px;border-radius:999px;overflow:hidden;background:rgba(var(--ov),.07);margin-top:12px}
.cc-bar i{display:block;width:0;background:rgb(var(--s));transition:width 1.1s cubic-bezier(.2,.8,.2,1)}
.cc-bar i+i{box-shadow:-1.5px 0 0 var(--panel)}
.cc-leg{display:flex;flex-wrap:wrap;column-gap:11px;margin-top:8px;font-size:calc(.7rem*var(--ts,1));color:rgb(var(--mut));font-variant-numeric:tabular-nums}
/* #95 (PV-Joe): Abstand als column-gap, ein Rand rechts am letzten Eintrag ließ die Zeile zu früh umbrechen */
.cc-leg span{display:flex;align-items:center}
.cc-leg i{width:6px;height:6px;border-radius:50%;background:rgb(var(--s));margin-right:5px}
.cc-leg b{color:var(--txt);font-weight:600;margin-left:3px}
.cc-leg small.u{margin-left:3px;font-size:1em}
.ccard.bad{border-color:rgba(251,191,36,.45)}
.cc-parts{margin-top:10px;padding-top:9px;border-top:1px solid rgba(var(--c),.16);display:grid;grid-template-columns:minmax(0,1fr) auto auto;column-gap:12px;row-gap:5px;font-size:calc(.74rem*var(--ts,1));font-variant-numeric:tabular-nums;color:rgb(var(--mut))}
.cc-parts span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cc-parts b{color:var(--txt);font-weight:600;text-align:right;white-space:nowrap}
.cc-parts b.k{color:rgb(var(--mut));font-weight:500}
.cc-leg .cc-warn{display:block;margin:0;color:#fbbf24;font-weight:600;line-height:1.35;overflow-wrap:anywhere}
.cc-warn ha-icon{--mdc-icon-size:14px;width:14px;height:14px;vertical-align:-2px;margin-right:5px}
.wide{padding:24px 30px}
.wide .title{font-size:calc(1.25rem*var(--vs,1))}
.wide .m .num{font-size:calc(2.4rem*var(--vs,1)*var(--fit,1))}.wide .co2 .cg b{font-size:calc(2.4rem*var(--vs,1))}
.wide .bars{height:140px}
.narrow{padding:16px}
.narrow .money{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
.narrow .m .lbl{min-height:3em;align-items:flex-start}
.narrow .m .lbl i{margin-top:.28em;flex:none}
.narrow .money.three .m:last-child{grid-column:1 / -1}
.money.mc .m:last-child{grid-column:auto!important}
.narrow .duo{grid-template-columns:1fr}
.narrow .cc-top{flex-wrap:wrap}
@media (prefers-reduced-motion:reduce){.pfill:after,.col.now .b.cur,.cc-live:before{animation:none}}
`;

  // Kosten je Verbraucher: Stunden der abgeschlossenen Monate je Verbindung merken. Home Assistant baut die Karte beim Wechsel der Ansicht neu auf,
  // ohne diesen Speicher lädt jeder Besuch das ganze Jahr noch einmal
  const PAST = new WeakMap();
  // Zuletzt berechnete Werte: Beim erneuten Oeffnen stehen sie sofort da, waehrend die Karte neu laedt (#95)
  const SNAP = ['_td', '_tdDay', '_m', '_impStart', '_rec', '_nights', '_ccV', '_ccW', '_ccBad', '_ccPriced', '_hpV', '_gcD', '_glAvg', '_glMode', '_co2', '_noYear', '_noHist', '_noPast', '_co2NoPast', '_histData'];
  const pastStore = (h) => { const k = h.connection || h.callWS; let m = PAST.get(k); if (!m) PAST.set(k, (m = new Map())); return m; };
  // Abgeschlossene Zeiträume zusätzlich im Browser speichern (#95): Bei langen Historien dauert es sonst nach jedem Neustart der App wieder Minuten.
  // Schlüssel mit Kartenversion und Einstellungen, damit nach einem Update oder geänderter Karte neu gerechnet wird
  const CACHE = 'ecs:__ECV__:';
  const hashOf = (t) => { let x = 5381; for (let i = 0; i < t.length; i++) x = (Math.imul(x, 33) ^ t.charCodeAt(i)) >>> 0; return x.toString(36); };
  const keepGet = (store, k) => {
    if (store.has(k)) return store.get(k);
    try { const v = JSON.parse(window.localStorage.getItem(k)); if (v) store.set(k, v); return v || null; } catch (e) { return null; }
  };
  const keepSet = (store, k, v) => {
    store.set(k, v);
    try {
      const ls = window.localStorage;
      Object.keys(ls).forEach((x) => { if (x.startsWith('ecs:') && !x.startsWith(CACHE)) ls.removeItem(x); });
      // Jede geänderte Karteneinstellung hat eigene Einträge: nur die neuesten behalten
      const at = (x) => { try { return JSON.parse(ls.getItem(x)).at || 0; } catch (e) { return 0; } };
      Object.keys(ls).filter((x) => x.startsWith(CACHE) && x !== k).sort((a, b) => at(b) - at(a)).slice(15).forEach((x) => ls.removeItem(x));
      ls.setItem(k, JSON.stringify(v));
    } catch (e) { /* Speicher voll oder gesperrt: dann nur bis zum Neuladen merken */ }
  };
  const today0 = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime(); };
  // Kalender-Schlüssel für Stunden und Tage (Ortszeit), Zeitstempel einer Statistikzeile
  const p2 = (n) => String(n).padStart(2, '0');
  const dayKey = (t) => { const d = new Date(t); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
  const hourKey = (t) => { const d = new Date(t); return `${dayKey(t)} ${p2(d.getHours())}`; };
  const msOf = (r) => (typeof r.start === 'number' ? r.start : Date.parse(r.start));

  class EnergyCockpitStatsCard extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this._period = 'month';
      this._dec = {};
      this._sel = null;
      this._tw = {};
    }
    static getStubConfig(hass) {
      const ids = hass && hass.states ? Object.keys(hass.states) : [];
      const find = (re) => ids.find((i) => re.test(i)) || '';
      // Bewusst leer: Die Karte startet im Einrichtungsassistenten
      void find; void ids;
      return {};
    }
    static getConfigElement() { return document.createElement('energy-cockpit-stats-card-editor'); }
    setConfig(c) {
      WD.applyTheme(this, c, this._hass);
      // #85: grid_export_total ist optional (Inselanlage ohne Einspeisung), fehlt er, zählt die Einspeisung als 0 kWh
      if (!c.pv_total || !c.grid_import_total) {
        this._c = null;
        WD.setupHint(this, 'stats', c || null);
        return;
      }
      this._c = Object.assign({ battery_capacity_kwh: 0 }, c);
      this._raw = JSON.stringify(c);
      this._dec = WD.decOf(c);
      // Mehrere Speicher: Zähler dürfen als Liste angegeben werden, die Karte summiert sie
      const lst = (v) => (Array.isArray(v) ? v : (v && typeof v === 'object' ? Object.keys(v).sort((a, b) => a - b).map((k) => v[k]) : (v ? [v] : []))).filter(Boolean);
      this._c._chg = lst(c.battery_charge_total); this._c._dis = lst(c.battery_discharge_total);
      this._c._chgD = lst(c.charge_today); this._c._disD = lst(c.discharge_today);
      // #144 pv_total als Liste: mehrere PV-Gesamtzähler, jeder mit eigener Historie. Die Karte rechnet mit einem virtuellen Summenzähler,
      // WD.statCall fragt die einzelnen Zähler ab und addiert sie je Zeitabschnitt, der Live-Wert ist die Summe der Zählerstände
      { const pl = lst(c.pv_total).map((x) => (typeof x === 'string' ? x : x && x.entity)).filter((x) => typeof x === 'string' && x);
        this._c._vsum = null;
        if (pl.length > 1) { this._c.pv_total = WD.PV_SUM; this._c._vsum = { [WD.PV_SUM]: [...new Set(pl)] }; } else if (pl.length === 1) this._c.pv_total = pl[0]; }
      this._c.battery_capacity_kwh = lst(c.battery_capacity_kwh).reduce((a, v) => a + (parseFloat(v) || 0), 0);
      // long_term (optional): ganze Historie, Jahre blättern, Reiter "Gesamt", pv_history. Ohne die Option bleibt alles wie bisher
      this._c._lt = c.long_term === true;
      // pv_ac: Die PV-Zähler zählen nur die Abgabe des Wechselrichters, also ohne Batterie-Ladung und mit Batterie-Entladung
      this._c._ac = c.pv_ac === true;
      // donut (optional, #128): Donut der Energiequellen (Netz, Solar, Batterie) für den gewählten Zeitraum. Ohne die Option bleibt die Karte unverändert
      this._c._dn = c.donut === true;
      // source_chart (optional, #126, #141): Verlauf der Quellen als gestapelte Balken neben dem Donut, je Reiter Stunden, Tage, Monate oder Jahre
      this._c._sc = c.source_chart === true;
      // source_chart_mode: Startansicht des Verlaufs, consumption (Verbrauch nach Herkunft, Standard) oder production (Erzeugung: Eigenverbrauch und Einspeisung). Umschalten geht auch in der Karte
      this._c._scm0 = c.source_chart_mode === 'production' ? 'prod' : 'cons';
      // price_chart (optional, #110): Strompreis je Stunde für heute (und morgen, wenn der Sensor eine Vorschau hat). true: grid_price, sonst ein eigener Sensor
      this._c._pc = c.price_chart === true ? (typeof c.grid_price === 'string' && /^sensor\./.test(c.grid_price) ? c.grid_price : null) : typeof c.price_chart === 'string' && /^sensor\./.test(c.price_chart) ? c.price_chart : null;
      this._c._row = this._c._dn || this._c._sc || !!this._c._pc;
      // battery_losses (optional, #97): Ersparnis und Amortisation ziehen die Verluste der Batterie ab (Ladung mal Verlustanteil). Nicht mit pv_ac (dort zählen die PV-Zähler nur die Abgabe des Wechselrichters, die Verluste sind schon heraus)
      this._c._bl = c.battery_losses === true || String(c.battery_losses).toLowerCase() === 'true';
      // battery_efficiency: Zahl in Prozent oder ein Sensor/Helfer mit dem Wirkungsgrad (Prozent, auch als Anteil 0 bis 1)
      { const be = String(c.battery_efficiency === undefined ? '' : c.battery_efficiency).trim(), ef = parseFloat(be.replace(',', '.')); this._c._ef = ef >= 50 && ef <= 100 ? ef / 100 : null; this._c._efE = isNaN(ef) && /^[a-z_]+\.[\w.]+$/i.test(be) ? be : ''; }
      // feed_in_card (optional): Für Anlagen ohne Vergütung die Kachel "Einspeiseerlös" ausblenden oder durch den PV-Eigenverbrauch ersetzen
      this._c._feedCard = ['hidden', 'pv_self_consumption'].includes(c.feed_in_card) ? c.feed_in_card : '';
      // cost_consumers (optional): Kosten je Verbraucher. Mit grid/battery/pv gemessen, sonst nach dem Mix des Hauses je Stunde
      const ccIcon = (n) => (/auto|kfz|\bev\b|wallbox|lade/i.test(n) ? 'mdi:car-electric' : /wärmepumpe|waermepumpe|\bwp\b/i.test(n) ? 'mdi:heat-pump-outline' : /wasser|boiler/i.test(n) ? 'mdi:water-boiler' : /heiz/i.test(n) ? 'mdi:radiator' : /klima/i.test(n) ? 'mdi:air-conditioner' : 'mdi:flash');
      const ccCol = ['#a78bfa', '#38bdf8', '#fb923c', '#34d399', '#f472b6', '#facc15'];
      // #42: energy darf auch eine Liste sein (Zähler als Text oder { entity, name }). Die Karte addiert sie und zeigt die Teile mit Namen darunter
      const ccParts = (e) => (Array.isArray(e) ? e : []).map((v) => (typeof v === 'string' ? { entity: v } : v && typeof v === 'object' && typeof v.entity === 'string' ? { entity: v.entity, name: v.name } : null)).filter((v) => v && v.entity);
      this._c._cc = lst(c.cost_consumers).filter((x) => x && (x.energy || x.grid)).map((x, i) => {
        const parts = x.grid ? [] : ccParts(x.energy);
        // #199 grid_energy (optional): eigener Netzbezugszähler des Verbrauchers. Netzkosten aus diesem Zähler, Ersparnis = Verbrauch minus Netzbezug
        const ge = !x.grid && typeof x.grid_energy === 'string' && x.grid_energy.trim() ? x.grid_energy.trim() : '';
        return { icon: ccIcon(x.name || ''), color: ccCol[i % ccCol.length], ...x, _ge: ge, _parts: parts.length ? parts : null, energy: parts.length ? '' : x.energy };
      }).filter((x) => x.grid || x._parts || (typeof x.energy === 'string' && x.energy));
      // grid_price_history (optional): frühere Preise. "until" ist JJJJ-MM-TT oder JJJJ-MM, sortiert gilt der erste passende Eintrag
      // feed_in_history (optional, #188): frühere Einspeisevergütungen {until, ct}, wie grid_price_history. Danach gilt feed_in bzw. feed_in_ct
      this._c._fh = lst(c.feed_in_history).filter((x) => x && x.until && typeof x.ct === 'number').map((x) => ({ until: String(x.until), eur: x.ct / 100 })).sort((a, b) => (a.until < b.until ? -1 : 1));
      this._c._fm = WD.priceMonthly(c.feed_in_monthly); // #239: Einspeisevergütung je Monat {"JJJJ-MM": ct}, gilt ab dem Monat
      this._c._ph = lst(c.grid_price_history).filter((x) => x && x.until && typeof x.ct === 'number').map((x) => ({ until: String(x.until), eur: x.ct / 100 })).sort((a, b) => (a.until < b.until ? -1 : 1));
      this._c._ph2 = lst(c.grid2_price_history).filter((x) => x && x.until && typeof x.ct === 'number').map((x) => ({ until: String(x.until), eur: x.ct / 100 })).sort((a, b) => (a.until < b.until ? -1 : 1));
      // cost_rest (optional, #95): bei "Kosten pro Verbraucher" zusaetzlich "Nicht erfasst" = Hausverbrauch minus alle Verbraucher, je Stunde
      if (c.cost_rest === true && this._c._cc.length) this._c._cc.push({ _rest: true, name: typeof c.cost_rest_name === 'string' ? c.cost_rest_name.trim() : '', icon: 'mdi:help-circle-outline', color: '148,163,184' });
      // month_select (optional, #117): Monatsbalken antippen, dann zeigen die Geldkacheln diesen Monat
      this._c._msel = c.month_select === true;
      // #169 period_range (optional): Reiter „Zeitraum“ mit frei wählbarem Von/Bis. Rechnet Geldkacheln, Autarkie und Donut aus den Tageswerten der Zähler
      this._c._rg = c.period_range === true;
      // #235/#206 period_nav (optional): Pfeile zum Blättern bei Heute, Woche, Monat und Jahr. Frühere Zeiträume rechnen wie „Zeitraum“ aus den Tageswerten
      this._c._nav = c.period_nav === true; this._off = 0;
      // #95 (PV-Joe) donut_style: glass (optional): umlaufende Punkte und innerer Ring mit Verlauf wie beim Haus im Energiefluss. Standard bleibt der schlichte Ring
      this._c._dng = c.donut_style === 'glass' || (c.donut_style !== 'standard' && WD.uni(c));
      // #140/#189 gas_total (optional): Gaszähler (m³ oder kWh, Langzeitstatistik). Eigener Bereich „Gas“ mit Verbrauch und Kosten des gewählten Zeitraums,
      // Monatsbalken des laufenden Jahres und Vorjahresvergleich. gas_kwh_per_m3 rechnet m³ in kWh um; gas_price/gas_price_ct je kWh (ohne Umrechnung je m³), gas_base_fee Euro pro Monat
      this._c._gas = typeof c.gas_total === 'string' && c.gas_total.trim() ? c.gas_total.trim() : '';
      this._msel = null;
      // co2_intensity (g/kWh) und co2_fossil (%), z. B. Electricity Maps (#115)
      this._c._co2 = typeof c.co2_intensity === 'string' ? c.co2_intensity.trim() : '';
      this._c._co2f = this._c._co2 && typeof c.co2_fossil === 'string' ? c.co2_fossil.trim() : '';
      this._co2 = null; this._co2Past = null;
      // grid_base_fee (optional, #57): Grundpreis in Euro pro Monat. grid_base_fee_history: frühere Grundpreise {until, eur}, "until" wie bei grid_price_history
      { const bf = parseFloat(String(c.grid_base_fee).replace(',', '.')); this._c._bf = bf > 0 ? bf : 0; }
      this._c._bfh = lst(c.grid_base_fee_history).filter((x) => x && x.until && !isNaN(parseFloat(String(x.eur).replace(',', '.')))).map((x) => ({ until: String(x.until), eur: Math.max(0, parseFloat(String(x.eur).replace(',', '.'))) })).sort((a, b) => (a.until < b.until ? -1 : 1));
      // grid2_base_fee (optional): Grundpreis des zweiten Zählers in Euro pro Monat, wie grid_base_fee. grid2_base_fee_history: frühere Grundpreise {until, eur}
      { const bf2 = parseFloat(String(c.grid2_base_fee).replace(',', '.')); this._c._bf2 = bf2 > 0 ? bf2 : 0; }
      this._c._bf2h = lst(c.grid2_base_fee_history).filter((x) => x && x.until && !isNaN(parseFloat(String(x.eur).replace(',', '.')))).map((x) => ({ until: String(x.until), eur: Math.max(0, parseFloat(String(x.eur).replace(',', '.'))) })).sort((a, b) => (a.until < b.until ? -1 : 1));
      // hourly_pricing (optional): Geldkacheln Stunde für Stunde mit dem Stundenmittel des Preis-Sensors. Standard: aus, nur mit true und grid_price als Sensor
      // grid_price_times (optional, #105): Preise nach Uhrzeit. Schaltet die Rechnung Stunde für Stunde ein, auch ohne Preis-Sensor
      this._c._pt = WD.priceTimes(c.grid_price_times);
      this._c._hp = (c.hourly_pricing === true && typeof c.grid_price === 'string' && !!c.grid_price.trim()) || this._c._pt.length > 0;
      // baseload_avg_price (optional): Grundlast-Kachel zum Mittel der Stundenpreise der letzten 7 Tage statt zum Preis dieser Stunde. Standard: aus, nur zusammen mit hourly_pricing.
      // true: jede Stunde gleich gewichtet ('avg'). 'import': nach dem Netzbezug (grid_import_total) der Stunde gewichtet, ohne Bezugsdaten wie true. Alles andere: aus
      const gla = c.baseload_avg_price === true ? 'avg' : c.baseload_avg_price === 'import' ? 'import' : '';
      this._c._gla = this._c._hp ? gla : '';
      // baseload_import_entity (optional): eigener Bezugszähler nur für die Gewichtung bei 'import', z. B. ohne Wallbox. Sonst grid_import_total
      this._c._gli = typeof c.baseload_import_entity === 'string' ? c.baseload_import_entity.trim() : '';
      // #160 baseload_start / baseload_end (optional): Zeitfenster der Grundlast in vollen Stunden (Zahl oder "HH:MM"), Ende ausschließlich, auch über Mitternacht. Ohne: 0 bis 5 Uhr wie bisher
      { const hr = (v) => { if (v === undefined || v === null || v === '') return null; const m = String(v).trim().match(/^(\d{1,2})(?::(\d{2}))?$/); const n = m ? +m[1] : NaN; return n >= 0 && n <= 24 ? n % 24 : null; };
        const a = hr(c.baseload_start), b = hr(c.baseload_end); this._c._glw = a !== null || b !== null ? { a: a === null ? 0 : a, b: b === null ? 6 : b } : null; }
      this._noYear = false; this._noHist = false; this._noPast = false; this._co2NoPast = false; this._histData = null;
      this._ccY = null; this._ccV = null; this._hpV = null; this._hpOld = null; this._h5 = {}; this._glAvg = null; this._glMode = '';
      // grid2_total (optional, #29): zweiter Netzzähler (z. B. Wärmepumpe mit eigenem Tarif, nur Bezug) in kWh. Eigener Preis: grid2_price oder grid2_price_ct, sonst der normale
      this._c._g2 = typeof c.grid2_total === 'string' && c.grid2_total ? c.grid2_total : '';
      this._c._g2n = typeof c.grid2_name === 'string' ? c.grid2_name.trim() : '';
      // budget_kwh (optional): Jahresziel für den Netzbezug in kWh (Zahl oder Sensor). budget_profile: linear (Standard) oder history (Soll folgt dem Verlauf des Vorjahres)
      this._c._bud = typeof c.budget_kwh === 'number' ? c.budget_kwh : typeof c.budget_kwh === 'string' && c.budget_kwh.trim() ? c.budget_kwh.trim() : null;
      this._c._budHist = c.budget_profile === 'history';
      // hide (optional, #35): einzelne Bereiche ausblenden. monthly (Diagramm PV-Ertrag pro Monat), amortisation, baseload (Grundlast), footer (Rekordtag, Wirkungsgrad ...), money (die vier Kacheln oben)
      const HIDE = { monthly: 'chart', chart: 'chart', amortisation: 'amo', amortization: 'amo', amortisierung: 'amo', baseload: 'gl', grundlast: 'gl', footer: 'footer', fusszeile: 'footer', money: 'money', kacheln: 'money', battery_temp: 'temp', batterietemperatur: 'temp' };
      this._c._hc = [...new Set(lst(c.hide).reduce((a, x) => a.concat(String(x).split(/[,;\s]+/)), []).map((x) => HIDE[x.trim().toLowerCase()]).filter(Boolean))].map((k) => 'h-' + k).join(' ');
      // start_period (optional): Reiter beim Öffnen. Standard ist der Monat
      this._c._start = ['day', 'week', 'month', 'year'].includes(c.start_period) ? c.start_period : '';
      if (this._c._start && this._startSet !== this._c._start) { this._startSet = this._c._start; this._period = this._c._start === 'week' && !this._c._cc.length ? 'month' : this._c._start; }
      this._c._hist = this._c._lt && typeof c.pv_history === 'string' ? c.pv_history.trim().toLowerCase() : '';
      this._c._histUntil = /^\d{4}-\d{2}/.test(String(c.pv_history_until || '')) ? String(c.pv_history_until).slice(0, 7) : '';
      if (!this._c._lt) { this._yr = null; if (this._period === 'all') this._period = 'month'; }
      this._build();
      this._loaded = 0;
      if (this._hass) this._load();
    }
    set hass(h) {
      WD.applyTheme(this, null, h);
      if (!this._c) { this._hass = h; WD.setupHint(this, 'stats'); return; }
      const first = !this._hass;
      setLocale(h, this._c);
      const run = () => {
        // Sprache erst jetzt bekannt: Monatsnamen und statische Texte neu aufbauen
        const languageChanged = this._bl !== WD.state.lang;
        if (languageChanged) { this._bl = WD.state.lang; fillMon(); this._build(); }
        this._hass = this._c._vsum ? WD.vsumHass(h, this._c) : h;
        // Neuer Tag: Stunden seit Mitternacht neu laden, sonst fehlt "Heute" aus den Gesamtzählern bis zum nächsten Laden
        const dn = new Date(), today = new Date(dn.getFullYear(), dn.getMonth(), dn.getDate()).getTime();
        if (!this._loading && (Date.now() - (this._loaded || 0) > 30 * 60 * 1000 || (this._loaded && this._tdDay !== today))) { this._tdDay = today; this._load(); return; }
        if (first || languageChanged || Date.now() - (this._lastR || 0) > 30000) { this._lastR = Date.now(); this._render(); }
      };
      const p = WD.ensureLang && WD.ensureLang(WD.state.lang);
      if (p && typeof p.then === 'function') p.then((fresh) => { if (fresh) this._bl = null; run(); }); else run();
    }
    getCardSize() { return 10; }
    getGridOptions() { return { columns: 'full', min_columns: 6 }; }
    connectedCallback() {
      // Nur auf Breitenänderungen reagieren: Die Höhe setzt die Karte selbst (sonst passt sie sich an den Inhalt jedes Zeitraums an)
      if (!this._ro && window.ResizeObserver) this._ro = new ResizeObserver((en) => {
        const w = en[0] && en[0].contentRect.width;
        if (w !== this._roW) { this._roW = w; this._sched(); }
      });
      if (this._ro) this._ro.observe(this);
      if (!this._onResize) this._onResize = () => this._sched();
      window.addEventListener('resize', this._onResize);
      this._sched();
    }
    disconnectedCallback() { if (this._ro) this._ro.disconnect(); window.removeEventListener('resize', this._onResize); clearInterval(this._ldI); clearTimeout(this._ldT); }
    _$(s) { return this.shadowRoot.querySelector(s); }
    _sched() {
      if (this._lr) return;
      this._lr = requestAnimationFrame(() => { this._lr = null; this._mode(); });
    }
    _mode() {
      const w = this.getBoundingClientRect().width, wrap = this._$('.wrap');
      if (!w || !wrap) return;
      wrap.classList.toggle('wide', w >= 900);
      wrap.classList.toggle('narrow', w < 600);
      // Grosse Schrift auf Tabletbreite (#95): Passen die Geldkacheln nicht nebeneinander, ragten sie rechts aus der Karte. Dann zu zweit.
      // Erst nach dem Einpassen pruefen, damit sich nichts aendert, wo sie heute passen. Reicht auch zu zweit nicht (Handy), dann untereinander
      const money = this._$('.money');
      if (money) money.classList.remove('two', 'one');
      // money_columns (optional, #95): feste Spaltenzahl der Geldkacheln statt der automatischen Anordnung
      const mcol = Math.round(Number(this._c.money_columns));
      if (money) { const fix = mcol >= 1 && mcol <= 4; money.classList.toggle('mc', fix); money.style.gridTemplateColumns = fix ? `repeat(${mcol},minmax(0,1fr))` : ''; }
      this._fit();
      for (const k of money && money.classList.contains('mc') ? [] : ['two', 'one']) {
        // Nur mit groesserer Schrift: in normaler Groesse bleibt alles wie bisher
        if (!this._bigText() || !money || !money.clientWidth || (money.scrollWidth <= money.clientWidth + 1 && !this._vOver())) break;
        money.classList.add(k);
        this._fit();
      }
      this._fitNums();
    }
    // #95 (PV-Joe): Die Geldwerte bekommen im Jahr und in "Gesamt" mehr Stellen. Passt die Zahl nicht in die Kachel (Handy, zwei Kacheln
    // nebeneinander), wird sie so viel kleiner, dass sie passt (nicht unter 55 %). Passt sie, bleibt alles wie bisher
    // Läuft eine Zahl über ihre Kachel hinaus (Schrift auf Normalgröße zurückgesetzt)? Damit entscheidet bei großer Schrift die Anordnung (zu zweit, untereinander)
    _vOver() {
      let over = false;
      this.shadowRoot.querySelectorAll('.money .m .v').forEach((v) => { v.style.setProperty('--fit', '1'); if (v.clientWidth && v.scrollWidth > v.clientWidth + 1) over = true; });
      return over;
    }
    _fitNums() {
      // Wer text_size größer stellt, will die Größe sehen: dann regelt die Anordnung (siehe _mode), die Zahl bleibt, wie eingestellt
      const keep = this._bigText();
      this.shadowRoot.querySelectorAll('.money .m .v').forEach((v) => {
        v.style.setProperty('--fit', '1');
        if (keep) return;
        const cw = v.clientWidth, sw = v.scrollWidth;
        if (cw && sw > cw + 1) v.style.setProperty('--fit', String(Math.max(0.55, cw / sw * 0.97)));
      });
    }
    _bigText() {
      const v = String(this._c.text_size == null ? '' : this._c.text_size).trim();
      return v === 'gross' || v === 'sehr_gross' || parseFloat(v.replace(',', '.')) > 1;
    }
    _fit() {
      const wrap = this._$('.wrap'), card = this._$('ha-card');
      if (!wrap || !card) return 1;
      wrap.style.transform = ''; wrap.style.width = ''; card.style.height = '';
      this._fs = null;
      if (this._c.fit_screen === false) return 1;
      // Wer text_size groesser stellt, will die Groesse auch sehen: dann nicht auf eine Bildschirmhoehe verkleinern, sondern scrollen.
      // fit_screen: true erzwingt das Einpassen
      if (this._c.fit_screen !== true && this._bigText()) return 1;
      // Handy: in voller Größe scrollen, auf eine Bildschirmhöhe verkleinert wäre die Statistik kaum lesbar
      if (wrap.classList.contains('narrow')) return 1;
      const top = Math.max(0, this.getBoundingClientRect().top);
      const avail = window.innerHeight - top - (this._c.fit_margin === undefined ? 8 : this._c.fit_margin);
      const cw = card.clientWidth;
      let s = 1;
      if (avail > 200 && cw && wrap.offsetHeight > avail) {
        s = Math.max(0.55, avail / wrap.offsetHeight);
        wrap.style.width = (cw / s) + 'px';
        s = Math.max(0.55, Math.min(1, avail / wrap.offsetHeight));
        wrap.style.width = (cw / s) + 'px';
        wrap.style.transform = 'scale(' + s + ')';
      }
      this._fs = { s };
      this._fitH();
      return s;
    }
    // Nach einem Wechsel des Zeitraums: Maßstab bleibt, nur die Kartenhöhe folgt dem Inhalt
    _fitH() {
      const wrap = this._$('.wrap'), card = this._$('ha-card'), f = this._fs;
      if (!wrap || !card || !f || f.s === 1) return;
      const hh = Math.ceil(wrap.offsetHeight * f.s) + 'px';
      if (card.style.height !== hh) card.style.height = hh;
    }

    _build() {
      const c = this._c, now = new Date();
      this._bl = WD.state.lang;
      fillMon();
      const m = (k, lbl, col, extra = '') => `<div class="panel m ${k}" style="--c:${col}"><span class="lbl"><i></i>${lbl}</span><div class="v"><span class="num" data-t="${k}">—</span><span class="unit">${k === 'aut' || k === 'selfc' ? '%' : cur()}</span></div><div class="sub" data-f="${k}Sub"></div>${extra}</div>`;
      this.shadowRoot.innerHTML = `<style>${CSS}</style>
      <ha-card><div class="wrap${c._hc ? ' ' + c._hc : ''}${c.light_captions === true ? ' lcap' : ''}"${this._tsStyle()}>
        <header>
          <div class="title"><span class="ico"><ha-icon icon="mdi:chart-box-outline"></ha-icon></span>${esc(c.title || T('st.title'))}</div>
          <div class="load" aria-live="polite"></div>
          <div class="tabs">
            <div class="tab" data-p="day">${T('st.today')}</div>${c._cc.length ? `<div class="tab" data-p="week">${T('st.week')}</div>` : ''}<div class="tab" data-p="month">${MON[now.getMonth()]}</div><div class="tab" data-p="year" data-f="yrTab">${now.getFullYear()}</div>${c._lt ? `<div class="tab" data-p="all">${T('st.all')}</div>` : ''}${c._rg ? `<div class="tab" data-p="range">${T('st.range')}</div>` : ''}
          </div>
          ${c.nav_path ? `<div class="navbtn" data-nav="${esc(c.nav_path)}">${esc(c.nav_label || T('st.next'))}</div>` : ''}
        </header>
        ${c._nav ? `<div class="pnav"><button data-n="-1" aria-label="${T('st.nav.prev')}">‹</button><span data-f="pnavL"></span><button data-n="1" aria-label="${T('st.nav.next')}">›</button></div>` : ''}
        ${c._rg ? `<div class="rng"><span>${T('st.range.from')}</span><input type="date" data-r="from"><span>${T('st.range.to')}</span><input type="date" data-r="to"></div>` : ''}
        <div class="money${c._feedCard === 'hidden' ? ' three' : ''}">
          ${m('pvsav', T('st.pvsav'), 'var(--pv)')}
          ${c._feedCard === 'hidden' ? '' : c._feedCard === 'pv_self_consumption' ? m('selfc', T('st.selfc'), 'var(--pv)') : m('feed', T('st.feed'), 'var(--exp)')}
          ${m('cost', T('st.cost'), 'var(--imp)')}
          ${m('aut', T('st.aut'), 'var(--home)')}
        </div>
        <div class="dhint" data-f="dHint" style="display:none"></div>
        ${c._row ? `<div class="panel dn" style="display:none"><span class="lbl" style="--c:var(--pv)"><i></i>${T('st.dn.title')} · <span data-f="dnP" style="margin-left:4px"></span></span><div class="dn-row">${c._dn ? '<div class="dn-body" data-f="dnB" data-p="dn" style="--c:var(--pv)"></div>' : ''}${c._sc ? '<div class="dn-c" data-p="sc" style="--c:var(--home)"><div class="dn-h" data-f="scH"></div><div data-f="scB"></div></div>' : ''}${c._pc ? '<div class="dn-c" data-p="pc" style="--c:var(--imp)"><div class="dn-h" data-f="pcH"></div><div data-f="pcB"></div></div>' : ''}</div></div>` : ''}
        ${c._co2 ? `<div class="panel co2" style="display:none;--c:var(--sav)"><div class="ch"><span class="lbl" style="--c:var(--sav)"><i></i>CO\u2082 · <span data-f="co2P" style="margin-left:4px"></span></span><button type="button" class="qm" aria-expanded="false" aria-label="?">?</button></div>
          <div class="cg"><div style="--c:var(--imp)"><small>${T('st.co2.grid')}</small><b class="c-imp" data-f="co2G">—</b></div><div style="--c:var(--sav)"><small>${T('st.co2.avoid')}</small><b class="c-sav" data-f="co2A">—</b></div>${c._co2f ? `<div style="--c:var(--pv)"><small>${T('st.co2.fossil')}</small><b data-f="co2F">—</b></div>` : ''}</div>
          <div class="expl" style="display:none">${T('st.co2.help')}${c._co2f ? ' ' + T('st.co2.help.f') : ''} ${T('st.co2.src')} <a href="https://www.home-assistant.io/integrations/co2signal" target="_blank" rel="noopener">Electricity Maps</a>.</div>
          <div class="hint" data-f="co2H"></div></div>` : ''}
        ${c._cc.length ? `<div class="panel cc" style="display:none">
          <div class="cc-head"><span class="lbl" style="--c:var(--imp)"><i></i>${T('st.cc.title')} · <span data-f="ccP" style="margin-left:4px"></span></span><span class="cc-sum" data-f="ccSum"></span></div>
          <div class="cc-grid">${c._cc.map((x, i) => `<div class="ccard" data-c="${i}" style="--c:${WD.rgb(x.color, '167,139,250')}">
            <div class="cc-top"><span class="ico"><ha-icon icon="${esc(x.icon || 'mdi:flash')}"></ha-icon></span><div class="cc-name"><b>${esc(x._rest ? x.name || T('st.cc.rest') : x.name || x.energy || x.grid || T('st.cc.group'))}</b><small>${T(x.grid ? 'st.cc.meas' : x._ge ? 'st.cc.measg' : 'st.cc.est')}</small></div></div>
            <div class="cc-main"><div><div class="cc-val"><span class="num" data-t="ccC${i}">—</span><span class="unit">${cur()}</span></div><span class="cc-cap">${T('st.cc.cost')}</span></div><div class="cc-sav"><div class="cc-val s"><span class="num" data-t="ccS${i}">—</span><span class="unit">${cur()}</span></div><span class="cc-cap">${T('st.cc.saved')}</span></div></div>
            <div class="cc-bar">${['--imp', '--bat', '--pv'].map((s) => `<i style="--s:var(${s})"></i>`).join('')}</div>
            <div class="cc-leg" data-f="ccK${i}"></div><span class="cc-live" data-f="ccL${i}"></span>${x._parts ? `<div class="cc-parts" data-f="ccD${i}"></div>` : ''}
          </div>`).join('')}</div>
        </div>` : ''}
        ${c._gas ? `<div class="panel gas" style="--gas:249,115,22"><span class="lbl" style="--c:var(--gas)"><i></i>${esc(c.gas_name || T('st.gas'))}</span>
          <div class="gs-top"><div><div class="gs-v"><span class="num" data-t="gasE">—</span><span class="unit" data-f="gasU">kWh</span></div><span class="gs-cap" data-f="gasEc"></span></div>
          <div><div class="gs-v"><span class="num" data-t="gasC">—</span><span class="unit">${cur()}</span></div><span class="gs-cap">${T('st.gas.cost')}</span></div></div>
          <div class="gs-bars"></div><div class="gs-lb"></div><div class="gs-meta" data-f="gasMeta"></div>
        </div>` : ''}
        <div class="duo">
          <div class="panel amo"><span class="lbl" style="--c:var(--sav)"><i></i>${T('st.amo')}</span>
            <div class="big"><span class="num" data-t="amo">—</span><span class="unit">%</span><span class="earn" data-f="amoEarned">—</span></div>
            <div class="pbar"><div class="pfill"></div></div>
            <div class="meta"><span data-f="amoEta">—</span><span data-f="amoDone"></span></div>
          </div>
          <div class="panel gl"><div class="ch"><span class="lbl" style="--c:var(--home)"><i></i>${T('st.base')}</span><button type="button" class="qm" aria-expanded="false" aria-label="?">?</button></div>
            <div class="gin"><div class="big"><span class="num" data-t="gl">—</span><span class="unit">W</span><span class="cost" data-f="glCost"></span></div>
            <div class="nights"></div><div class="nl"></div></div>
            <div class="tip" data-f="glTip" style="display:none"></div>
          </div>
        </div>
        ${c._bud ? `<div class="panel bud s-ok" style="display:none">
          <span class="lbl" style="--c:var(--imp)"><i></i>${T('st.bud.title')}</span>
          <div class="big"><span class="num" data-t="bud">—</span><span class="unit">%</span><small data-f="budOf"></small></div>
          <div class="pbar"><div class="pfill" data-f="budFill"></div><div class="mk" data-f="budMk"></div></div>
          <div class="bgrid">
            <div><small>${T('st.bud.soll')}</small><b data-f="budSoll">—</b></div>
            <div><small>${T('st.bud.abw')}</small><b data-f="budAbw">—</b><em data-f="budAbwE"></em></div>
            <div><small>${T('st.bud.fc')}</small><b data-f="budFc">—</b></div>
            <div><small>${T('st.bud.fcabw')}</small><b data-f="budFcAbw">—</b><em data-f="budFcAbwE"></em></div>
          </div>
          <div class="hint" data-f="budHint"></div>
        </div>` : ''}
        <div class="panel chart">
          <div class="chart-head"><span class="lbl" style="--c:var(--pv)"><i></i>${T('st.monthly')}</span>
            ${c._lt ? '<span class="yrnav"><span class="yb" data-yr="-1" role="button" aria-label="−1">‹</span><span class="yv" data-f="yrNav"></span><span class="yb" data-yr="1" role="button" aria-label="+1">›</span></span>' : ''}
            <span class="leg"><i></i><span data-f="legCur">${now.getFullYear()}</span></span><span class="leg"><i class="prev"></i><span data-f="legPrev">${now.getFullYear() - 1}</span></span>${c._hist ? `<span class="leg" data-leg="hist" style="display:none"><i class="hist"></i>${esc(c.pv_history_name || T('st.hist'))}</span>` : ''}</div>
          <div class="bars">${MON.map((x, i) => `<div class="col${i === now.getMonth() ? ' now' : ''}" data-m="${i}"><div class="b prev"></div><div class="b cur"></div></div>`).join('')}</div>
          <div class="mlabels">${MON.map((x, i) => `<span class="${i === now.getMonth() ? 'now' : ''}">${x}</span>`).join('')}</div>
          <div class="detail"></div>
          ${c._lt ? '<div class="cover" data-f="cover"></div>' : ''}
        </div>
        <footer>
          <div class="stat" style="--c:var(--pv)"><span class="lbl" style="--c:var(--pv)"><i></i>${T('st.solar')}</span><div class="sv"><span>${T('st.sum')}</span><b data-f="pvAll">—</b></div></div>
          <div class="stat" style="--c:var(--pv)"><span class="lbl" style="--c:var(--pv)"><i></i>${T('st.record')} ${now.getFullYear()}</span><div class="sv"><span data-f="recD"></span><b data-f="rec">—</b></div></div>
          ${c._chg.length && c._dis.length ? `<div class="stat" style="--c:var(--bat)"><span class="lbl" style="--c:var(--bat)"><i></i>${T('st.bat')}</span><div class="sv"><span>${T('st.eff')}</span><b data-f="eff">—</b></div></div>` : ''}
          ${c._chg.length && c.battery_capacity_kwh ? `<div class="stat" style="--c:var(--bat)"><span class="lbl" style="--c:var(--bat)"><i></i>${T('st.cycles')}</span><div class="sv"><span>${T('st.sum')}</span><b data-f="cyc">—</b></div></div>` : ''}
          ${c.battery_temp ? `<div class="stat stat-temp" style="--c:var(--bat)"><span class="lbl" style="--c:var(--bat)"><i></i>${T('st.bat')}</span><div class="sv"><span>${T('st.temp')}</span><b data-f="temp">—</b></div></div>` : ''}
          ${c.battery_soh ? `<div class="stat" style="--c:var(--bat)"><span class="lbl" style="--c:var(--bat)"><i></i>${T('st.bat')} (SOH)</span><div class="sv"><span>${T('st.soh')}</span><b data-f="soh">—</b></div></div>` : ''}
        </footer>
        <div class="note" data-f="note"></div>
      </div></ha-card>`;
      this.shadowRoot.querySelectorAll('.tab').forEach((t) => t.addEventListener('click', () => { this._msel = null; this._off = 0; this._period = t.dataset.p; if (this._period === 'range') this._loadRange(); this._render(); }));
      this.shadowRoot.querySelectorAll('.pnav button').forEach((b) => b.addEventListener('click', () => { const o = Math.min(0, this._off + Number(b.dataset.n)); if (o === this._off) return; this._off = o; this._msel = null; if (o < 0) this._loadNav(); this._render(); }));
      // #169: Von/Bis. Standard: Monatsanfang bis heute. Ein Wechsel lädt die Tageswerte neu
      if (c._rg) {
        const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, n0 = new Date();
        if (!this._rgFrom) { this._rgFrom = iso(new Date(n0.getFullYear(), n0.getMonth(), 1)); this._rgTo = iso(n0); }
        this.shadowRoot.querySelectorAll('.rng input').forEach((inp) => {
          inp.value = inp.dataset.r === 'from' ? this._rgFrom : this._rgTo; inp.max = iso(n0);
          inp.addEventListener('change', () => { if (!inp.value) return; if (inp.dataset.r === 'from') this._rgFrom = inp.value; else this._rgTo = inp.value; this._loadRange(); });
        });
        if (this._period === 'range') this._loadRange();
      }
      // Verlauf: Verbrauch / Erzeugung umschalten (Knöpfe werden mit dem Verlauf neu gezeichnet, daher am Panel)
      const dnp = this.shadowRoot.querySelector('.dn');
      if (dnp) dnp.addEventListener('click', (e) => { const b = e.target.closest('[data-scm]'); if (b) { this._scMode = b.dataset.scm; this._render(); } });
      this.shadowRoot.querySelectorAll('.col').forEach((col) => col.addEventListener('click', () => {
        this._sel = +col.dataset.m;
        if (c._msel && this._m) {
          const cy = c._lt ? this._years().cur : new Date().getFullYear(), k = key(cy, this._sel);
          // Nur Monate mit Zaehlerwerten (nicht nur pv_history); der laufende Monat ist wie der Reiter "Monat"
          if (this._m.pvC[k] !== undefined && !this._m.hist[k]) {
            this._msel = k === key(new Date().getFullYear(), new Date().getMonth()) ? null : { k, y: cy, i: this._sel };
            this._period = 'month';
            this._render();
            return;
          }
        }
        this._detail();
      }));
      this.shadowRoot.querySelectorAll('.yb').forEach((b) => b.addEventListener('click', () => {
        const y = this._years();
        this._yr = Math.max(y.min, Math.min(y.max, y.cur + Number(b.dataset.yr)));
        this._msel = null;
        this._period = 'year';
        this._render();
      }));
      [['.co2 .qm', '.co2 .expl'], ['.gl .qm', '.gl .tip']].forEach(([q, t]) => { const qm = this._$(q); if (qm) qm.addEventListener('click', () => {
        const x = this._$(t), open = x.style.display === 'none';
        x.style.display = open ? '' : 'none';
        qm.setAttribute('aria-expanded', String(open));
        if (this._fs) this._fitH();
      }); });
      const nb = this._$('[data-nav]');
      if (nb) nb.addEventListener('click', () => haNavigate(nb.dataset.nav));
      // #95 (PV-Joe): Auf iPhone und iPad gibt es keinen Tooltip beim Darüberfahren. Antippen eines Balkens (Grundlast, Verlauf) zeigt seinen Wert für 4 Sekunden in der Karte
      if (!this._ttOn) { this._ttOn = true; this.shadowRoot.addEventListener('click', (e) => this._tapTip(e.target.closest && e.target.closest('.nights > div[title], .sb[title], .gs-bars > div[title]'))); }
      this._mode();
    }

    // Kosten je Verbraucher: Stundenwerte des Jahres. Abgeschlossene Monate nur einmal laden, den laufenden bei jeder Aktualisierung
    // onCurrent wird gerufen, sobald Heute, Woche und Monat stehen. Danach folgen die abgeschlossenen Monate (#95)
    async _loadCC(onCurrent, gate) {
      const c = this._c, h = this._hass, ready = () => { if (onCurrent) onCurrent(); onCurrent = null; };
      if ((!c._cc.length && !c._hp) || !h || !h.callWS) { this._noPast = false; ready(); return; }
      const now = new Date(), y0 = new Date(now.getFullYear(), 0, 1), m0 = new Date(now.getFullYear(), now.getMonth(), 1), d0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const w0 = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() - (d0.getDay() + 6) % 7), first = w0 < m0 ? w0 : m0;
      const house = [c.pv_total, c.grid_import_total, c.grid_export_total].concat(c._chg, c._dis).filter(Boolean);
      const mine = (x) => (x._rest ? [] : x.grid ? [x.grid, x.battery, x.pv] : (x._parts ? x._parts.map((q) => q.entity) : [x.energy]).concat(x._ge ? [x._ge] : [])).filter(Boolean);
      const ids = [...new Set(house.concat(c._g2 ? [c._g2] : [], ...c._cc.map(mine)))];
      // grid_price_times (#105): der Preis kommt aus den Uhrzeiten, nicht aus einem Sensor. VP steht für diesen berechneten Preis je Stunde
      const VP = '__grid_price_times__', pt = c._pt || [];
      const priceId = pt.length ? VP : typeof c.grid_price === 'string' ? c.grid_price : null, nowEur = WD.price(h, c.grid_price, c.grid_price_ct, 0);
      // grid2_total (z. B. Niedertarif-Zaehler): Bezug zaehlt zum Netzbezug, bewertet mit grid2_price, sonst mit dem normalen Preis
      const price2 = WD.price(h, c.grid2_price, c.grid2_price_ct, nowEur);
      const rate2 = (t2) => {
        const ph = c._ph2 || [];
        if (!ph.length) return price2;
        const d = new Date(t2); const day = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
        const hit = ph.find((x) => day.slice(0, x.until.length) <= x.until);
        return hit ? hit.eur : price2;
      };
      const stat = (period, types, list, start, end) => WD.statCall(h, c, { type: 'recorder/statistics_during_period', start_time: start.toISOString(), ...(end ? { end_time: end.toISOString() } : {}), period, statistic_ids: list, types, ...WD.statUnits(c) });
      const stamp = (r) => (typeof r.start === 'number' ? r.start : Date.parse(r.start));
      const ymd = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
      // je Eintrag: Netz, Batterie, Solar (kWh), Kosten, gespart; bei Teilen (#42) je Teil dazu kWh, Kosten, gespart
      // Nach den Verbrauchern eine Zeile mehr: Netzstrom, der in die Batterie ging (#127). Er gehört zu keinem Verbraucher
      const GC = c._cc.length, zero = () => c._cc.map((x) => new Array(5 + (x._parts ? x._parts.length * 3 : 0)).fill(0)).concat(GC ? [[0, 0, 0, 0, 0]] : []);
      // Steht ein Ladezähler selbst als Verbraucher in der Liste, ist die Netzladung dort schon enthalten
      const chgListed = c._cc.some((x) => mine(x).some((id) => c._chg.includes(id)));
      // Preis einer Stunde: Statistik des Preis-Sensors, sonst grid_price_history, sonst der heutige Preis
      // fb: In abgeschlossene Zeiträume ging ersatzweise der heutige Preis ein. Nur dann gilt der gemerkte Stand allein bei gleichem Preis
      let fb = false;
      const rate = (t, means) => {
        if (means[t] !== undefined) return means[t];
        const day = ymd(t), hit = c._ph.find((x) => day.slice(0, x.until.length) <= x.until);
        if (!hit) fb = true;
        return hit ? hit.eur : nowEur;
      };
      const seen = new Set();
      const add = (rows, means, slots, onHour) => {
        const at = {};
        ids.forEach((id) => { if ((rows[id] || []).length) seen.add(id); });
        ids.forEach((id) => (rows[id] || []).forEach((r) => { if (r.change === null || r.change === undefined) return; const t = stamp(r); (at[t] = at[t] || {})[id] = Math.max(0, r.change); }));
        Object.keys(at).forEach((k) => {
          const t = +k, v = at[k], sum = (l) => l.reduce((a, id) => a + (v[id] || 0), 0), pv = v[c.pv_total] || 0, imp0 = v[c.grid_import_total] || 0, g2 = c._g2 ? (v[c._g2] || 0) : 0, imp = imp0 + g2, exp = v[c.grid_export_total] || 0, chg = sum(c._chg), dis = sum(c._dis);
          if (onHour) onHour(t, { pv, imp, exp, chg, dis, imp0 });
          const home = c._ac ? pv + imp - exp : pv + imp - exp - chg + dis, pr0 = rate(t, means), pr = imp > 0 && g2 > 0 ? (imp0 * pr0 + g2 * rate2(t)) / imp : pr0;
          const g = home > 0 ? Math.min(1, imp / home) : (imp > 0 ? 1 : 0), b = home > 0 ? Math.min(1 - g, dis / home) : 0;
          // #127: Netzbezug über dem Hausverbrauch in Stunden mit Batterieladung. Nicht mit pv_ac, dort steckt die Ladung im Hausverbrauch
          const gc = GC && !c._ac && !chgListed && chg > 0 ? Math.min(chg, Math.max(0, imp - Math.max(0, home))) : 0;
          if (gc > 0) slots(t).forEach((s) => { s[GC][0] += gc; s[GC][3] += gc * pr; });
          let used = 0;
          // #183: Je Stunde bekommen die Verbraucher zusammen höchstens so viel Batterie- und Solarstrom, wie das Haus hatte. Misst ein Zähler mehr als das Haus
          // (eigener Wärmepumpenzähler, Sprung beim Einrichten), zählt der Überschuss als Netz statt als erfundener Batterie- oder Solarstrom
          let batL = home > 0 ? home * b : 0, pvL = home > 0 ? Math.max(0, home * (1 - g - b)) : 0;
          c._cc.forEach((x, i) => {
            const en = x._rest ? Math.max(0, home - used) : x._parts ? x._parts.reduce((a2, q) => a2 + (v[q.entity] || 0), 0) : (v[x.energy] || 0);
            let part;
            if (x.grid) part = [v[x.grid] || 0, v[x.battery] || 0, v[x.pv] || 0];
            else if (x._ge) {
              // #199: eigener Netzbezugszähler. Netz ist gemessen, der Rest kam aus Batterie und Solar (Verhältnis wie im Haus)
              const gq = Math.min(en, v[x._ge] || 0), rest = Math.max(0, en - gq), own = Math.max(0, 1 - g), bs = own > 0 ? Math.min(1, b / own) : 0;
              const wb = Math.min(rest * bs, batL); part = [gq, wb, rest - wb];
            } else { const wb = Math.min(en * b, batL), wp = Math.min(en * Math.max(0, 1 - g - b), pvL); part = [Math.max(0, en - wb - wp), wb, wp]; }
            batL = Math.max(0, batL - part[1]); pvL = Math.max(0, pvL - part[2]);
            used += part[0] + part[1] + part[2];
            const line = [part[0], part[1], part[2], part[0] * (x._ge && x._ge === c._g2 ? price2 : x._ge ? pr0 : pr), (part[1] + part[2]) * pr];
            if (x._parts) x._parts.forEach((q) => { const e1 = v[q.entity] || 0; line.push(e1, e1 * g * pr, e1 * (1 - g) * pr); });
            slots(t).forEach((s) => { for (let n = 0; n < line.length; n++) s[i][n] += line[n]; });
          });
        });
      };
      // split (optional): sammelt die Stunden, in denen der Preis gewechselt hat (Minimum ungleich Maximum)
      const means = async (start, end, id = priceId, split = null) => {
        const out = {};
        if (!id) return out;
        if (id === VP) {
          // Preis je Stunde aus den Uhrzeiten, sonst früherer Preis (grid_price_history), sonst der normale Preis. Bis einschließlich der laufenden Stunde
          const e = end ? +end : Date.now();
          for (let t = Math.floor(+start / 36e5) * 36e5; t <= e; t += 36e5) {
            const hit = WD.timesPrice(pt, new Date(t).getHours()), day = ymd(t), ph = c._ph.find((x) => day.slice(0, x.until.length) <= x.until);
            if (hit === null && !ph) fb = true;
            out[t] = hit !== null ? hit : ph ? ph.eur : nowEur;
          }
          return out;
        }
        const r = await stat('hour', split ? ['mean', 'min', 'max'] : ['mean'], [id], start, end).catch(() => ({}));
        (r[id] || []).forEach((x) => {
          if (typeof x.mean === 'number') out[stamp(x)] = x.mean;
          if (split && typeof x.min === 'number' && typeof x.max === 'number' && x.max - x.min > 1e-9) split.add(stamp(x));
        });
        return out;
      };
      // hourly_pricing: Geldkacheln je Stunde. Bezug (ohne grid2) und selbst genutzter Solarstrom zum Preis der Stunde, Einspeisung zur Vergütung der Stunde.
      // n zählt die Stunden mit Preisstatistik, ohne sie bleibt die Karte bei der Rechnung je Monat. fn: Stunden mit Statistik der Vergütung
      const feedId = c._hp && typeof c.feed_in === 'string' && c.feed_in ? c.feed_in : null, feedNow = WD.price(h, c.feed_in, c.feed_in_ct, 0);
      const hz = () => ({ imp: 0, cost: 0, self: 0, sav: 0, exp: 0, feed: 0, n: 0, fn: 0, gc: 0 });
      const hMon = (o, t) => { const d = new Date(t), k = key(d.getFullYear(), d.getMonth()); return o[k] || (o[k] = hz()); };
      // Stunden mit Preiswechsel (z. B. Tarifwechsel um 23:30): Bezug und Einspeisung in 5-Minuten-Scheiben bewerten. Ergebnis je Stunde: pi, pf
      // (nach kWh gewichteter Preis), null ohne Bezug bzw. Einspeisung. Die Kurzzeitstatistik gibt es nur purge_keep_days lang (Standard 10 Tage),
      // ältere Stunden behalten das Stundenmittel. Abgeschlossene Stunden merkt sich die Karte (_h5). Neueste zuerst, nahe Stunden in einer Abfrage;
      // ist ein Abschnitt älter als alle mit Daten leer, ist der Rest schon gelöscht
      const HR = 36e5, ids5 = [c.grid_import_total, c.grid_export_total, priceId === VP ? null : priceId, feedId].filter(Boolean);
      const slice5 = async (split, m, fm) => {
        const out = {}, todo = [], done = (t) => t + HR <= Date.now();
        [...split].sort((a, b) => b - a).forEach((t) => { const x = this._h5[t]; if (x === undefined || !done(t)) todo.push(t); else if (x) out[t] = x; });
        const ranges = [];
        todo.forEach((t) => { const r = ranges[ranges.length - 1]; if (r && r.a - (t + HR) <= 3 * HR && r.b - t <= 24 * HR) { r.a = t; r.ts.push(t); } else ranges.push({ a: t, b: t + HR, ts: [t] }); });
        for (let i = 0; i < ranges.length; i += 4) {
          const part = ranges.slice(i, i + 4), res = await Promise.all(part.map((r) => stat('5minute', ['mean', 'change'], ids5, new Date(r.a), new Date(r.b)).catch(() => null)));
          const has = res.map((rows) => !!rows && ids5.some((id) => (rows[id] || []).length > 0)), last = has.lastIndexOf(true);
          let gone = false;
          part.forEach((r, j) => {
            const rows = res[j];
            if (!has[j]) {
              // Leer und älter als alles mit Daten: gelöscht. Leer dazwischen (z. B. Recorder aus): nicht merken, nächstes Mal neu versuchen
              if (rows && j > last) { gone = true; r.ts.forEach((t) => { this._h5[t] = null; }); }
              return;
            }
            const at = (id, f) => { const o = {}; (rows[id] || []).forEach((x) => { if (typeof x[f] === 'number') o[stamp(x)] = x[f]; }); return o; };
            const pM = at(priceId, 'mean'), fM = feedId ? at(feedId, 'mean') : {}, iC = at(c.grid_import_total, 'change'), eC = at(c.grid_export_total, 'change');
            const w = (t, C, P, def) => {
              let e = 0, v = 0;
              Object.keys(C).forEach((k) => { const k1 = +k; if (k1 >= t && k1 < t + HR) { const q = Math.max(0, C[k]); e += q; v += q * (P[k] !== undefined ? P[k] : def); } });
              return e > 0 ? v / e : null;
            };
            r.ts.forEach((t) => {
              const x = { pi: w(t, iC, pM, rate(t, m)), pf: feedId ? w(t, eC, fM, fm[t] !== undefined ? fm[t] : this._feedOn(ymd(t), feedNow)) : null };
              out[t] = x;
              if (done(t)) this._h5[t] = x;
            });
          });
          if (gone) { ranges.slice(i + 4).forEach((r) => r.ts.forEach((t) => { this._h5[t] = null; })); break; }
        }
        return out;
      };
      const hAdd = (b, t, x, m, fm, s5) => {
        const pr = rate(t, m), q = s5 && s5[t], pi = q && typeof q.pi === 'number' ? q.pi : pr, s = Math.max(0, x.pv - x.exp);
        if (!(q && typeof q.pf === 'number') && fm[t] === undefined) fb = true;
        const pf = q && typeof q.pf === 'number' ? q.pf : fm[t] !== undefined ? fm[t] : this._feedOn(ymd(t), feedNow);
        b.gc += c._ac ? 0 : Math.max(0, x.chg - s); // #163: Netzladung der Batterie je Stunde (Ladung, die der Solarüberschuss der Stunde nicht deckt)
        b.imp += x.imp0; b.cost += x.imp0 * pi; b.self += s; b.sav += s * pr; b.exp += x.exp; b.feed += x.exp * pf;
        if (m[t] !== undefined) b.n++;
        if (fm[t] !== undefined) b.fn++;
      };
      try {
        const mk = key(now.getFullYear(), now.getMonth()), td0 = today0();
        let hasStat = false;
        const store = pastStore(h), pre = CACHE + hashOf(this._raw) + ':', sig = nowEur + '|' + feedNow + '|' + price2, same = (x) => x && (!x.fb || x.sig === sig);
        const ok = pre + 'hp:' + y0.getFullYear(), ck = pre + 'cc';
        const needHp = c._hp && c._lt;
        // Gemerkter Stand: sofort verwenden. Einmal am Tag wird er im Hintergrund neu gerechnet
        if (needHp && !this._hpOld && same(keepGet(store, ok))) this._hpOld = keepGet(store, ok);
        if (!this._ccY && same(keepGet(store, ck))) this._ccY = keepGet(store, ck);
        const havePast = () => !!this._ccY && this._ccY.k === mk && same(this._ccY) && (!needHp || (!!this._hpOld && this._hpOld.y === y0.getFullYear() && same(this._hpOld)));
        // Laufender Zeitraum zuerst
        const day = zero(), week = zero(), month = zero(), wk = { pv: 0, imp: 0, exp: 0, chg: 0, dis: 0, g2: 0 };
        const hd = hz(), hw = hz(), hm = {}, gcD = {};
        const sp = c._hp ? new Set() : null, m = await means(first, null, priceId, sp), fm = feedId ? await means(first, null, feedId, sp) : {}, s5 = sp ? await slice5(sp, m, fm) : {};
        const rows = await stat('hour', ['change'], ids, first);
        // baseload_avg_price: Grundlast läuft rund um die Uhr, dort gilt der einfache Mittelwert der Stundenpreise der letzten 7 Tage statt des Preises
        // dieser Stunde. Reichen die schon geladenen Stunden nicht 7 Tage zurück, einmal nachladen. Unter 24 Stunden mit Preis: null, dann der heutige Preis
        if (c._gla) {
          const g0 = Math.floor((Date.now() - 7 * 864e5) / HR) * HR, gm = first.getTime() <= g0 ? m : await means(new Date(g0), null, priceId);
          const gv = Object.keys(gm).filter((k) => +k >= g0).map((k) => gm[k]);
          const avg = gv.length >= 24 ? gv.reduce((a, v) => a + v, 0) / gv.length : null;
          // 'import': Summe(kWh Bezug × Preis der Stunde) / Summe(kWh Bezug), nur Stunden mit Preis. Bezug aus den schon geladenen Stunden, sonst einmal ab 7 Tagen vorher.
          // Mit baseload_import_entity immer eine eigene Abfrage dieses Zählers. Kein Bezug mit Preis (Zähler ohne Statistik, Abfrage scheitert, 7 Tage nur Einspeisung):
          // einfaches Mittel wie bei true
          let wAvg = null;
          if (c._gla === 'import' && avg !== null) {
            const iid = c._gli || c.grid_import_total;
            const ir = !c._gli && first.getTime() <= g0 ? rows : await stat('hour', ['change'], [iid], new Date(g0)).catch(() => ({}));
            let e = 0, v = 0;
            ((ir && ir[iid]) || []).forEach((r) => {
              const t = stamp(r);
              if (t < g0 || typeof r.change !== 'number' || gm[t] === undefined) return;
              const q = Math.max(0, r.change); e += q; v += q * gm[t];
            });
            wAvg = e > 0 ? v / e : null;
          }
          this._glAvg = wAvg !== null ? wAvg : avg; this._glMode = wAvg !== null ? 'import' : avg !== null ? 'avg' : '';
        } else { this._glAvg = null; this._glMode = ''; }
        add(rows, m, (t) => [t >= m0 && month, t >= w0 && week, t >= d0 && day].filter(Boolean), (t, x) => {
          // #199: Woche wie Tag, Monat und Jahr: Hauptzähler und zweiter Zähler (grid2_total) getrennt, damit grid2_price gilt
          if (t >= w0) { wk.pv += x.pv; wk.exp += x.exp; wk.chg += x.chg; wk.dis += x.dis; wk.imp += x.imp0; wk.g2 += x.imp - x.imp0; }
          if (!c._ac && x.chg > 0) { const dk = dayKey(t); gcD[dk] = (gcD[dk] || 0) + Math.max(0, x.chg - Math.max(0, x.pv - x.exp)); } else if (!c._ac) { const dk = dayKey(t); if (gcD[dk] === undefined) gcD[dk] = 0; }
          if (c._hp) { if (t >= m0) hAdd(hMon(hm, t), t, x, m, fm, s5); if (t >= w0) hAdd(hw, t, x, m, fm, s5); if (t >= d0) hAdd(hd, t, x, m, fm, s5); }
        });
        const finish = () => {
          const have = havePast();
          this._ccW = wk; this._gcD = gcD;
          this._noPast = !have;
          this._hpV = c._hp ? { day: hd, week: hw, mon: Object.assign({}, have && this._hpOld ? this._hpOld.h : {}, have ? this._ccY.h : {}, hm) } : null;
          if (this._hpV) this._hpV.any = hd.n > 0 || hw.n > 0 || Object.keys(this._hpV.mon).some((k) => this._hpV.mon[k].n > 0);
          // Typische Einrichtungsfehler sichtbar machen, statt still 0 € zu zeigen: Leistungssensor statt Zähler, Sensor ohne Statistik
          // "Keine Statistik" nur melden, wenn die Zähler des Hauses Werte haben. Kurz nach Monats- oder Wochenbeginn gibt es sonst noch gar keine Stunde
          const anyHouse = house.some((id) => seen.has(id));
          this._ccBad = c._cc.map((x) => {
            for (const id of mine(x)) {
              const st = h.states && h.states[id], u = st && st.attributes ? String(st.attributes.unit_of_measurement || '') : '';
              if (/^[kMG]?W$/.test(u)) return { k: 'st.cc.unitW', id, u };
              if (seen.has(id)) continue;
              if (!st && h.states && have) return { k: 'st.cc.missing', id, u };
              if (anyHouse && have) return { k: 'st.cc.nostat', id, u };
            }
            return null;
          });
          this._ccPriced = nowEur > 0 || c._ph.length > 0 || (have && this._ccY.hasStat) || Object.keys(m).length > 0;
          this._ccV = { day, week, month, year: have ? month.map((x, i) => x.map((v, n) => v + this._ccY.past[i][n])) : null };
        };
        finish();
        ready();
        // Danach die abgeschlossenen Zeiträume, nur wenn nötig, und erst nach den Monatswerten
        if (gate) await gate;
        // Langzeit-Ansicht: Jahre vor dem laufenden einmal je Jahr laden, erst ab der ersten Stunde mit Preisstatistik. Gemerkt wie die Monate unten
        if (needHp && (!this._hpOld || this._hpOld.y !== y0.getFullYear() || !same(this._hpOld) || this._hpOld.at !== td0)) {
          fb = false;
          const ho = {}, sp = new Set(), m = await means(new Date(2000, 0, 1), y0, priceId, sp), t1 = Object.keys(m).reduce((a, k) => Math.min(a, +k), Infinity);
          if (isFinite(t1)) {
            const s0 = new Date(t1), a0 = new Date(s0.getFullYear(), s0.getMonth(), 1), fm = feedId ? await means(a0, y0, feedId, sp) : {}, s5 = await slice5(sp, m, fm);
            add(await stat('hour', ['change'], house.concat(c._g2 ? [c._g2] : []), a0, y0), m, () => [], (t, x) => hAdd(hMon(ho, t), t, x, m, fm, s5));
          }
          this._hpOld = { y: y0.getFullYear(), h: ho, fb, sig, at: td0 };
          keepSet(store, ok, this._hpOld);
        }
        if (!this._ccY || this._ccY.k !== mk || !same(this._ccY) || this._ccY.at !== td0) {
          fb = false;
          const past = zero(), hp = {};
          if (m0 > y0) {
            const sp = c._hp ? new Set() : null, m = await means(y0, m0, priceId, sp), fm = feedId ? await means(y0, m0, feedId, sp) : {}, s5 = sp ? await slice5(sp, m, fm) : {};
            hasStat = Object.keys(m).length > 0;
            add(await stat('hour', ['change'], ids, y0, m0), m, () => [past], c._hp ? (t, x) => hAdd(hMon(hp, t), t, x, m, fm, s5) : null);
          }
          this._ccY = { k: mk, past, hasStat, h: hp, fb: fb || (!!c._g2 && m0 > y0), sig, at: td0 };
          keepSet(store, ck, this._ccY);
        }
        finish();
      } catch (e) {
        console.warn('energy-cockpit-stats-card: cost_consumers', e);
      }
      ready();
    }

    // CO2 (#115): Netzbezug und selbst genutzter Solarstrom je Stunde mal Stundenmittel der CO2-Intensitaet. Abgeschlossene Monate nur einmal laden
    async _loadCO2(onCurrent, gate) {
      const c = this._c, h = this._hass, ready = () => { if (onCurrent) onCurrent(); onCurrent = null; };
      if (!c._co2 || !h || !h.callWS) { ready(); return; }
      const now = new Date(), y0 = new Date(now.getFullYear(), 0, 1), m0 = new Date(now.getFullYear(), now.getMonth(), 1), d0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const w0 = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() - (d0.getDay() + 6) % 7), first = w0 < m0 ? w0 : m0;
      const ids = [c.pv_total, c.grid_import_total, c.grid_export_total, c._g2].filter(Boolean);
      const stat = (types, list, start, end) => WD.statCall(h, c, { type: 'recorder/statistics_during_period', start_time: start.toISOString(), ...(end ? { end_time: end.toISOString() } : {}), period: 'hour', statistic_ids: list, types, ...WD.statUnits(c) });
      const stamp = (r) => (typeof r.start === 'number' ? r.start : Date.parse(r.start));
      const zero = () => ({ imp: 0, g: 0, a: 0, fk: 0, f: 0, n: 0 });
      const load = async (start, end, each) => {
        const [rows, mean] = await Promise.all([stat(['change'], ids, start, end), stat(['mean'], [c._co2, c._co2f].filter(Boolean), start, end)]);
        const at = {}, mv = (id) => { const o = {}; ((mean && mean[id]) || []).forEach((x) => { if (typeof x.mean === 'number') o[stamp(x)] = x.mean; }); return o; };
        const ci = mv(c._co2), cf = c._co2f ? mv(c._co2f) : {};
        ids.forEach((id) => ((rows && rows[id]) || []).forEach((r) => { if (r.change === null || r.change === undefined) return; const t = stamp(r); (at[t] = at[t] || {})[id] = Math.max(0, r.change); }));
        Object.keys(at).forEach((k) => {
          const t = +k, v = at[k];
          if (ci[t] === undefined) return; // ohne CO2-Wert zaehlt die Stunde nicht
          const imp = (v[c.grid_import_total] || 0) + (c._g2 ? v[c._g2] || 0 : 0), self = Math.max(0, (v[c.pv_total] || 0) - (v[c.grid_export_total] || 0));
          each(t, { imp, g: imp * ci[t] / 1000, a: self * ci[t] / 1000, f: cf[t] !== undefined ? imp * cf[t] : 0, fk: cf[t] !== undefined ? imp : 0, n: 1 });
        });
      };
      const add = (o, x) => { Object.keys(x).forEach((k) => { o[k] += x[k]; }); };
      try {
        const pk = key(now.getFullYear(), now.getMonth()), store = pastStore(h), sk = CACHE + hashOf(this._raw) + ':co2', td0 = today0();
        if (!this._co2Past) { const x = keepGet(store, sk); if (x && x.k === pk) this._co2Past = Object.assign({}, x, { t1: x.t1 === null ? Infinity : x.t1 }); }
        // Laufender Zeitraum zuerst
        const cm = {}, day = zero(), week = zero();
        let ct = Infinity;
        await load(first, null, (t, x) => {
          const d = new Date(t), k = key(d.getFullYear(), d.getMonth());
          if (d.getFullYear() === now.getFullYear()) { if (!cm[k]) cm[k] = zero(); add(cm[k], x); }
          if (t >= d0.getTime()) add(day, x);
          if (t >= w0.getTime()) add(week, x);
          ct = Math.min(ct, t);
        });
        const finish = () => {
          const P = this._co2Past && this._co2Past.k === pk ? this._co2Past : null, months = {};
          if (P) Object.keys(P.months).forEach((k) => { months[k] = Object.assign({}, P.months[k]); });
          Object.keys(cm).forEach((k) => { if (!months[k]) months[k] = zero(); add(months[k], cm[k]); });
          this._co2NoPast = !P;
          this._co2 = { day, week, months, t1: Math.min(ct, P ? P.t1 : Infinity), y: now.getFullYear() };
        };
        finish();
        ready();
        if (gate) await gate;
        if (!this._co2Past || this._co2Past.k !== pk || this._co2Past.at !== td0) {
          const months = {};
          let t1 = Infinity;
          if (first > y0) await load(y0, first, (t, x) => { const d = new Date(t), k = key(d.getFullYear(), d.getMonth()); if (!months[k]) months[k] = zero(); add(months[k], x); t1 = Math.min(t1, t); });
          this._co2Past = { k: pk, months, t1, at: td0 };
          keepSet(store, sk, this._co2Past);
          finish();
        }
      } catch (e) {
        console.warn('energy-cockpit-stats-card: co2', e);
      }
      ready();
    }
    _renderCO2() {
      const c = this._c, el = this._$('.co2');
      if (!el) return;
      const V = this._co2, now = new Date();
      el.style.display = V ? '' : 'none';
      if (!V) return;
      const p = this._period;
      let set = null;
      if (p === 'day') set = V.day;
      else if (p === 'week') set = V.week;
      else if (p === 'month') set = V.months[this._msel ? this._msel.k : key(now.getFullYear(), now.getMonth())] || null;
      else if (p === 'year' && !this._co2NoPast && !(c._lt && this._years().cur !== V.y)) set = Object.keys(V.months).reduce((a, k) => { Object.keys(a).forEach((n) => { a[n] += V.months[k][n]; }); return a; }, { imp: 0, g: 0, a: 0, fk: 0, f: 0, n: 0 });
      const kg = (v) => (v >= 1000 ? nf(v / 1000, 2) + '<small>t</small>' : nf(v, v < 100 ? 1 : 0) + '<small>kg</small>');
      const has = set && set.n > 0, tab = this._$('.tab.on');
      this._f('co2P', tab ? esc(tab.textContent) : '');
      this._f('co2G', has ? kg(set.g) : '—');
      this._f('co2A', has ? kg(set.a) : '—');
      if (c._co2f) {
        const f = has && set.fk > 0 ? Math.round(set.f / set.fk) : null, el2 = this._$('[data-f="co2F"]');
        this._f('co2F', f !== null ? nf(f, 0) + '<small>%</small>' : '—');
        // Farbe nach fossilem Anteil (#95): bis 20 % gruen, bis 50 % gelb, darueber rot
        if (el2) el2.className = f === null ? '' : f <= 20 ? 'c-sav' : f <= 50 ? 'c-mid' : 'c-imp';
      }
      // Zeitraum beginnt vor dem ersten CO2-Wert: sagen, ab wann gerechnet wird
      const start = p === 'year' ? new Date(V.y, 0, 1).getTime() : null;
      this._f('co2H', has && start !== null && V.t1 > start + 2 * 864e5 ? T('st.co2.since', { d: new Date(V.t1).toLocaleDateString(WD.state.loc, { day: '2-digit', month: '2-digit' }) }) : p === 'year' && this._co2NoPast ? T('st.past.loading') : !has ? T('st.nodata2') : '');
    }

    // Jahresbudget (budget_kwh): Netzbezug seit 1. Januar gegen das Jahresziel, Soll bis heute, Hochrechnung
    _renderBud(price) {
      const c = this._c, el = this._$('.bud');
      if (!el) return;
      const M = this._m, goal = val(this._hass, c._bud, 0);
      if (!(goal > 0) || !M || !M.imp || this._noYear || (c._budHist && this._noHist)) { el.style.display = 'none'; return; }
      const now = new Date(), y = now.getFullYear(), CUR = cur();
      const months = Array.from({ length: now.getMonth() + 1 }, (x, i) => M.imp[key(y, i)]);
      if (months.every((v) => v === undefined)) { el.style.display = 'none'; return; }
      const g2m = (M.g2 || {}), ist = months.reduce((a, v) => a + (v || 0), 0) + Array.from({ length: now.getMonth() + 1 }, (x, i) => g2m[key(y, i)] || 0).reduce((a, v) => a + v, 0);
      // Anteil des Jahres, der bis jetzt vergangen ist: gleichmäßig oder nach dem Verlauf des Vorjahres
      const y0 = new Date(y, 0, 1).getTime(), yl = new Date(y + 1, 0, 1).getTime() - y0;
      let cum = (t) => (t - y0) / yl, mode = 'lin';
      if (c._budHist) {
        const prev = Array.from({ length: 12 }, (x, i) => (M.imp[key(y - 1, i)] === undefined ? undefined : M.imp[key(y - 1, i)] + ((M.g2 || {})[key(y - 1, i)] || 0))), tot = prev.reduce((a, v) => a + (v || 0), 0);
        if (prev.every((v) => typeof v === 'number') && tot > 0) {
          cum = (t) => { const m = new Date(t).getMonth(), m0 = new Date(y, m, 1).getTime(), mf = (t - m0) / (new Date(y, m + 1, 1).getTime() - m0); return (prev.slice(0, m).reduce((a, v) => a + v, 0) + prev[m] * mf) / tot; };
          mode = 'hist';
        }
      }
      // Messdaten erst seit später im Jahr (Zähler spät eingerichtet): Soll und Hochrechnung gelten für den erfassten Zeitraum
      const t0 = this._impStart, late = typeof t0 === 'number' && t0 > y0 + 2 * 864e5 && t0 < now.getTime();
      const share = cum(now.getTime()) - (late ? cum(t0) : 0);
      const soll = goal * share, abw = ist - soll, fc = share > 0.03 ? ist / share : null, fcAbw = fc === null ? null : fc - goal;
      // Farbe: im Soll grün, bis 10 % darüber gelb, darüber rot
      const cls = (d, ref) => (d <= 0 ? 'ok' : ref > 0 && d / ref <= 0.1 ? 'warn' : 'bad');
      const sgn = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + this._fk(Math.abs(v));
      const eur = (v) => (price > 0 ? (v > 0 ? '+' : v < 0 ? '−' : '') + fEur(Math.abs(v * price)) + ' ' + CUR : '');
      el.style.display = '';
      el.className = 'panel bud s-' + cls(abw, soll);
      this._count('bud', ist / goal * 100, 0);
      this._f('budOf', T('st.bud.of', { ist: this._fk(ist), goal: this._fk(goal) }));
      this._f('budSoll', this._fk(soll) + ' kWh');
      this._f('budAbw', `<span class="c-${cls(abw, soll)}">${sgn(abw)} kWh</span>`);
      this._f('budAbwE', eur(abw));
      this._f('budFc', fc === null ? '—' : this._fk(fc) + ' kWh');
      this._f('budFcAbw', fcAbw === null ? '—' : `<span class="c-${cls(fcAbw, goal)}">${sgn(fcAbw)} kWh</span>`);
      this._f('budFcAbwE', fcAbw === null ? '' : eur(fcAbw));
      this._f('budHint', (mode === 'hist' ? T('st.bud.hist', { y: y - 1 }) : T('st.bud.lin')) + (late ? ' · ' + T('st.bud.since', { d: new Date(t0).toLocaleDateString(WD.state.loc, { day: 'numeric', month: 'long', year: 'numeric' }) }) : ''));
      requestAnimationFrame(() => {
        const f = this._$('[data-f="budFill"]'), k = this._$('[data-f="budMk"]');
        if (f) f.style.width = Math.min(100, ist / goal * 100) + '%';
        if (k) k.style.left = Math.min(100, soll / goal * 100) + '%';
      });
    }

    _renderCC(price) {
      const c = this._c, el = this._$('.cc'), V = this._ccV;
      if (!el) return;
      // Nur das aktuelle Jahr: Für "Gesamt" und frühere Jahre gibt es keine Stundenwerte
      // Früherer Monat oder (Langzeit) früheres Jahr gewählt: Der Hinweis nennt das statt „Gesamt“ (#95)
      const past = this._navOn() || (this._period === 'month' && !!this._msel) || (c._lt && this._period === 'year' && this._years().cur !== new Date().getFullYear());
      const set = V && !this._navOn() && ['day', 'week', 'month', 'year'].includes(this._period) && !(this._period === 'month' && this._msel) && !(c._lt && this._period === 'year' && this._years().cur !== new Date().getFullYear()) ? V[this._period] : null;
      // Ohne Stundenwerte bleibt der Bereich stehen und nennt den Grund: Verschwindet er, springen Höhe und Maßstab der ganzen Karte
      el.style.display = V || this._ccLoading ? '' : 'none';
      if (!V) { if (this._ccLoading) { const t = this._$('.tab.on'); this._f('ccP', t ? esc(t.textContent) : ''); this._f('ccSum', T('st.cc.loading')); } return; }
      const CUR = cur(), dec = (v) => (Math.abs(v) < 100 ? 2 : 0), fk = (v) => (set ? this._fk(v) : '—'), tab = this._$('.tab.on'), priced = set && this._ccPriced;
      this._f('ccP', tab ? esc(tab.textContent) : '');
      let cost = 0, sav = 0;
      c._cc.forEach((x, i) => {
        const [g, b, p, cost1, sav1] = set ? set[i] : [0, 0, 0, 0, 0], tot = g + b + p, card = this._$(`.ccard[data-c="${i}"]`);
        const bad = this._ccBad && this._ccBad[i];
        if (!bad) { cost += cost1; sav += sav1; }
        this._count(`ccC${i}`, priced && !bad ? cost1 : null, dec(cost1));
        this._count(`ccS${i}`, priced && !bad ? sav1 : null, dec(sav1));
        card.classList.toggle('idle', tot < 0.05 && !bad);
        card.classList.toggle('bad', !!bad);
        if (bad) {
          card.querySelectorAll('.cc-bar i').forEach((s) => { s.style.width = '0'; });
          this._f(`ccK${i}`, `<span class="cc-warn" title="${esc(bad.id)}"><ha-icon icon="mdi:alert-outline"></ha-icon>${T(bad.k, { id: esc(bad.id), u: esc(bad.u) })}</span>`);
          this._$(`[data-f="ccL${i}"]`).classList.remove('on');
          return;
        }
        card.querySelectorAll('.cc-bar i').forEach((s, n) => { s.style.width = tot > 0 ? [g, b, p][n] / tot * 100 + '%' : '0'; });
        this._f(`ccK${i}`, [['--imp', 'st.cc.grid', g], ['--bat', 'st.cc.bat', b], ['--pv', 'st.cc.pv', p]].map(([s, l, v]) => `<span style="--s:var(${s})"><i></i>${T(l)}<b>${fk(v)}</b>${s === '--pv' ? '<small class="u">kWh</small>' : ''}</span>`).join(''));
        if (x._parts) {
          const st = this._hass && this._hass.states;
          this._f(`ccD${i}`, x._parts.map((q, j) => {
            const o = set ? set[i].slice(5 + j * 3, 8 + j * 3) : [0, 0, 0], nm = q.name || (st && st[q.entity] && st[q.entity].attributes && st[q.entity].attributes.friendly_name) || q.entity;
            return `<span title="${esc(q.entity)}">${esc(nm)}</span><b class="k">${fk(o[0])} kWh</b><b>${priced ? `${nf(o[1], dec(o[1]))} ${CUR}` : '—'}</b>`;
          }).join(''));
        }
        const w = live(this._hass, x.power), on = w !== null && w > (x.on_w === undefined ? 10 : x.on_w), lv = this._$(`[data-f="ccL${i}"]`);
        lv.classList.toggle('on', on);
        if (on) this._f(`ccL${i}`, `${nf(w, 0)} W${price > 0 ? ' · ' + T('st.cc.upto', { x: nf(w / 1000 * price, 2), cur: CUR }) : ''}`);
      });
      // Netzladung der Batterie (#127): kleines Feld in der Kopfzeile, keine eigene Kachel. Nur wenn es sie in Heute, Woche, Monat oder Jahr gibt,
      // dann in jedem dieser Reiter, damit die Höhe beim Umschalten nicht springt. Ihre Kosten stecken in der Netzkosten-Summe
      const GC = c._cc.length, hasGc = ['day', 'week', 'month', 'year'].some((p) => V[p] && V[p][GC] && V[p][GC][0] >= 0.05);
      let gcP = '';
      if (hasGc && set && set[GC]) {
        const [kwh, , , eur] = set[GC];
        cost += eur;
        gcP = `<span class="cc-p cc-gc">${T('st.cc.gridchg')} ${this._fk(kwh)} kWh <b>${nf(eur, dec(eur))} ${CUR}</b></span>`;
      }
      this._f('ccSum', !set && this._period === 'year' && this._noPast ? T('st.past.loading') : !set ? T(past ? 'st.cc.nohist.p' : 'st.cc.nohist') : priced ? `<span class="cc-p">${T('st.cc.cost')} <b>${nf(cost, dec(cost))} ${CUR}</b></span>${gcP}<span class="cc-p">${T('st.cc.saved')} <b class="s">${nf(sav, dec(sav))} ${CUR}</b></span>` : '');
    }

    // Ladeanzeige (#95): was gerade geladen wird, wie viele Teile fertig sind und wie lange es schon dauert.
    // Nur beim ersten Laden einer Karte. Dauert es lang, bleibt danach kurz stehen, welcher Teil am meisten Zeit brauchte
    _loadShow() {
      const el = this._$('.load'), L = this._ld;
      if (!el) return;
      const sec = (ms) => Math.max(1, Math.round(ms / 1000));
      const open = L ? L.items.filter((x) => x.t === null) : [], run = open.filter((x) => x.s !== undefined), total = L ? performance.now() - L.t0 : 0;
      let txt = '';
      if (L && open.length && total > 700) txt = `${T(L.old ? 'st.load.update' : 'st.load.now')} ${L.items.length - open.length}/${L.items.length} · ${sec(total)} s · ${(run.length ? run : open).map((x) => T('st.load.' + x.k)).join(', ')}`;
      else if (L && !open.length && L.total > 10000) {
        const slow = L.items.reduce((a, x) => (x.t > a.t ? x : a), L.items[0]);
        txt = T('st.load.done', { s: sec(L.total), n: T('st.load.' + slow.k), t: sec(slow.t) });
      }
      el.classList.toggle('on', !!txt);
      el.classList.toggle('done', !!L && !open.length);
      const html = txt ? '<i></i>' + esc(txt) : '';
      if (el.innerHTML !== html) el.innerHTML = html;
    }
    _loadStart(keys, old) {
      this._loadStop();
      this._ld = { t0: performance.now(), old, total: 0, items: keys.map((k) => ({ k, t: null })) };
      this._ldI = setInterval(() => this._loadShow(), 500);
    }
    _track(k, p) {
      const L = this._ld, it = L && L.items.find((x) => x.k === k);
      if (!it) return p;
      it.s = performance.now() - L.t0;
      return Promise.resolve(p).finally(() => { it.t = performance.now() - L.t0 - it.s; this._loadShow(); });
    }
    _loadEnd() {
      const L = this._ld;
      clearInterval(this._ldI);
      if (!L) return;
      L.total = performance.now() - L.t0;
      this._loadShow();
      clearTimeout(this._ldT);
      this._ldT = setTimeout(() => this._loadStop(), 20000);
    }
    _loadStop() {
      clearInterval(this._ldI);
      clearTimeout(this._ldT);
      this._ld = null;
      this._loadShow();
    }

    async _load() {
      const h = this._hass, c = this._c;
      if (!h || !h.callWS) return;
      this._loading = true;
      const gen = this._gen = (this._gen || 0) + 1, old = () => gen !== this._gen;
      try {
        const now = new Date();
        const ids = [c.pv_total, c.grid_import_total, c.grid_export_total, c._hist, c._g2].concat(c._chg, c._dis).filter(Boolean);
        const d0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()), recIds = [...new Set([c.pv_today, c.pv_total].filter(Boolean))];
        const totIds = [c.pv_total, c.grid_import_total, c.grid_export_total, c._g2].concat(c._chg, c._dis).filter(Boolean);
        // Neu aufgebaute Karte (Ansicht gewechselt): den Stand vom letzten Besuch desselben Tages sofort zeigen, danach frisch laden
        const store = pastStore(h), snapKey = 'snap|' + this._raw, snap = store.get(snapKey);
        if (!this._m && snap && snap.day === d0.getTime()) {
          SNAP.forEach((k) => { if (snap.v[k] !== undefined) this[k] = snap.v[k]; });
          this._render();
          this._sched();
        }
        // Zuerst nur diesen und den letzten Monat. Alles davor kommt danach im Hintergrund oder aus dem Speicher (#95)
        const from = new Date(now.getFullYear(), now.getMonth() - 1, 1), y1 = new Date(now.getFullYear(), 0, 1), dayFrom = from > y1 ? from : y1;
        const stat = (period, start, list, types, end) => WD.statCall(h, c, { type: 'recorder/statistics_during_period', start_time: start.toISOString(), ...(end ? { end_time: end.toISOString() } : {}), period, statistic_ids: list, types, ...WD.statUnits(c) });
        const dayIds = [...new Set([...recIds, c.grid_import_total].filter(Boolean))];
        const hKey = CACHE + hashOf(this._raw) + ':hist';
        const kept = this._histData || keepGet(store, hKey);
        let hist = kept && kept.b === from.getTime() ? kept : null;
        const needHist = !hist || hist.at !== d0.getTime();
        if (!this._loaded) this._loadStart(['month'].concat(c.home_power ? ['base'] : [], ['today'], c._cc.length ? ['cc'] : c._hp ? ['prices'] : [], c._co2 ? ['co2'] : [], !hist ? ['hy', 'hv'].concat(c._cc.length || c._hp || c._co2 ? ['hc'] : []) : []), !!this._m);
        const [mon, day, hr, tdy] = await Promise.all([
          this._track('month', stat('month', from, ids, ['change'])),
          stat('day', dayFrom, dayIds, ['change']),
          c.home_power ? this._track('base', stat('hour', new Date(Date.now() - 8 * 864e5), [c.home_power], ['mean'])) : Promise.resolve({}),
          // ab 23 Uhr gestern: die letzte Stunde vor Mitternacht liefert den Zählerstand zum Tagesbeginn
          this._track('today', stat('hour', new Date(d0.getTime() - 36e5), totIds, ['change', 'state']).catch(() => ({}))),
        ]);
        if (old()) return;
        // #188/#190: Mit start_date zählen Amortisation und „Solar gesamt“ die Summe seit dem Startdatum statt der Zählerstände (gebrauchter Zähler, alte Daten)
        if (WD.startDateOf(c)) {
          const lifeIds = [...new Set([c.pv_lifetime || c.pv_total, c.grid_export_total].concat(c._chg).filter(Boolean))];
          stat('month', new Date(WD.startDateOf(c)), lifeIds, ['change']).then((r) => {
            if (old()) return;
            const sum = (id) => ((r && r[id]) || []).reduce((a, x) => a + (typeof x.change === 'number' ? Math.max(0, x.change) : 0), 0);
            this._life = { pv: sum(c.pv_lifetime || c.pv_total), exp: c.grid_export_total ? sum(c.grid_export_total) : 0, chg: c._chg.reduce((a, id) => a + sum(id), 0) };
            this._render();
          }).catch(() => {});
        } else this._life = null;
        // "Heute" aus den Gesamtzählern: Summe der Stunden seit Mitternacht und Zählerstand am Ende der letzten Stunde (dazu kommt beim Anzeigen der Live-Wert)
        this._td = {}; this._tdDay = d0.getTime();
        totIds.forEach((id) => {
          const rows = (tdy && tdy[id]) || [];
          if (!rows.length) return;
          let sum = 0, last = null;
          rows.forEach((r) => {
            const t = typeof r.start === 'number' ? r.start : Date.parse(r.start);
            if (t >= d0.getTime() && typeof r.change === 'number') sum += Math.max(0, r.change);
            if (typeof r.state === 'number') last = r.state;
          });
          this._td[id] = { sum, last, day: d0.getTime() };
        });
        // Monatswerte, Beginn der Messdaten und Rekordtag aus dem gemerkten Teil (vor dem letzten Monat) und den frischen Zeilen
        const msOf = (r) => (typeof r.start === 'number' ? r.start : Date.parse(r.start));
        const join = (kp, fresh, list, start) => {
          const out = {};
          list.forEach((id) => {
            const a = ((kp && kp[id]) || []).filter((x) => x[0] < start).map((x) => ({ start: x[0], change: x[1] }));
            out[id] = a.concat((fresh && fresh[id]) || []);
          });
          return out;
        };
        // yearOnly: erst das laufende Jahr ist da, die Vorjahre folgen
        const apply = (hd, yearOnly) => {
          const mAll = join(hd && hd.mon, mon, ids, from.getTime()), dAll = join(hd && hd.day, day, dayIds, dayFrom.getTime());
          this._noYear = !hd;
          this._noHist = !hd || !!yearOnly;
          const byMonth = (id) => {
            const out = {};
            (mAll[id] || []).forEach((r) => { const d = new Date(typeof r.start === 'number' ? r.start : Date.parse(r.start)); if (r.change !== null && r.change !== undefined) out[key(d.getFullYear(), d.getMonth())] = Math.max(0, r.change); });
            // long_term: Für die älteste Zeile gibt es keinen Vorwert, Home Assistant rechnet sie gegen 0. Startet ein (importierter) Zähler
            // nicht bei 0, stünde dort sein ganzer Zählerstand. Den Monat auslassen, wenn er weit über allen abgeschlossenen Monaten liegt
            if (c._lt) {
              const nowK = key(now.getFullYear(), now.getMonth()), ks = Object.keys(out).sort(), rest = ks.slice(1).filter((k) => k !== nowK);
              if (rest.length && out[ks[0]] > 5 * Math.max(...rest.map((k) => out[k]))) delete out[ks[0]];
            }
            return out;
          };
          const sumM = (list) => list.reduce((acc, id) => { const m = byMonth(id); Object.keys(m).forEach((k) => { acc[k] = (acc[k] || 0) + m[k]; }); return acc; }, {});
          this._m = { pv: byMonth(c.pv_total), imp: byMonth(c.grid_import_total), exp: byMonth(c.grid_export_total), chg: sumM(c._chg), dis: sumM(c._dis), g2: c._g2 ? byMonth(c._g2) : {} };
          // Beginn der Messdaten des Netzbezugs im laufenden Jahr (Jahresbudget: erst später eingerichtete Zähler)
          const ir = (dAll[c.grid_import_total]) || [];
          this._impStart = ir.length ? (typeof ir[0].start === 'number' ? ir[0].start : Date.parse(ir[0].start)) : null;
          // Diagramm-Reihe: pv_history füllt nur die Balken und "PV gesamt". Jeder Monat hat genau eine Quelle, Geldwerte und Autarkie bleiben bei pv_total
          this._m.pvC = this._m.pv; this._m.hist = {};
          if (c._hist) {
            const hist = byMonth(c._hist), cs = Object.assign({}, this._m.pv);
            Object.keys(hist).forEach((k) => { if (c._histUntil ? k <= c._histUntil : this._m.pv[k] === undefined) { cs[k] = hist[k]; this._m.hist[k] = true; } });
            this._m.pvC = cs;
            if (Object.keys(this._m.hist).length) this._m.pvAll = Object.keys(cs).reduce((a, k) => a + cs[k], 0);
          }
          // Rekordtag
          let rec = null;
          // bevorzugt Tagesertrag (setzt täglich zurück); beim Gesamtzähler nur Tage direkt nach einem Vortag werten,
          // sonst sammelt sich nach Datenlücken mehrtägiger Ertrag auf einem Tag
          // Beide Quellen werten, der höhere Wert gewinnt: Ein neuer Tagessensor hat oft erst wenige Tage Verlauf, der Gesamtzähler reicht weiter zurück (#26)
          recIds.forEach((id) => {
            let prevT = null;
            const daily = id === c.pv_today;
            (dAll[id] || []).forEach((r) => {
              const t = typeof r.start === 'number' ? r.start : Date.parse(r.start);
              const ok = daily || (prevT !== null && Math.abs(t - prevT - 864e5) < 3 * 36e5);
              prevT = t;
              if (ok && r.change > 0 && r.change < 500 && (!rec || r.change > rec.v)) rec = { v: r.change, t };
            });
          });
          this._rec = rec;
          // Ohne die Vergangenheit wären Rekordtag und Messbeginn falsch
          if (!hd) { this._rec = null; this._impStart = null; }
        };
        apply(hist);
        // Grundlast: niedrigster Stundenmittelwert zwischen 0 und 5 Uhr je Nacht
        const nights = {};
        (hr[c.home_power] || []).forEach((r) => {
          const t = new Date(typeof r.start === 'number' ? r.start : Date.parse(r.start));
          if (r.mean === null || r.mean === undefined) return;
          const w = c._glw, hh = t.getHours();
          if (w ? !(w.a < w.b ? hh >= w.a && hh < w.b : w.a > w.b ? hh >= w.a || hh < w.b : true) : hh > 5) return;
          // Fenster über Mitternacht (z. B. 22 bis 4 Uhr) zählt zur Nacht, in der es beginnt
          const k = w && w.a > w.b && hh >= w.a ? new Date(t.getTime() + 864e5).toDateString() : t.toDateString();
          if (!nights[k] || r.mean < nights[k].v) nights[k] = { v: r.mean, t };
        });
        this._nights = Object.values(nights).sort((a, b) => a.t - b.t).slice(-7);
        // Kacheln und Diagramm schon jetzt zeigen. Mit Stundenpreisen erst nach den Stundenwerten, sonst würden die Geldwerte
        // kurz mit dem heutigen Preis erscheinen und dann springen
        const early = !c._hp;
        if (early) {
          if (c._cc.length && !this._ccV) { this._ccLoading = true; this._noPast = true; }
          this._render();
          this._sched();
        }
        // Verlauf und Preis neben dem Donut: kleine eigene Abfragen, laufen nebenher und zeichnen nach
        if (c._sc || c._pc) this._loadSrc().then(() => { if (!old()) this._render(); });
        // Stundenwerte: erst Heute, Woche, Monat. Die abgeschlossenen Monate laufen danach weiter
        let ccNow, co2Now;
        const ccCur = new Promise((r) => { ccNow = r; }), co2Cur = new Promise((r) => { co2Now = r; });
        let openGate;
        const gate = new Promise((r) => { openGate = r; });
        const ccAll = this._loadCC(ccNow, gate), co2All = this._loadCO2(co2Now, gate);
        await Promise.all([this._track(c._cc.length ? 'cc' : 'prices', ccCur), this._track('co2', co2Cur)]);
        if (old()) return;
        this._ccLoading = false;
        this._render();
        this._sched();
        // Vergangenheit in Etappen: erst die Monate und Tage dieses Jahres, dann die Vorjahre, zuletzt die Stundenwerte des Jahres.
        // Mehrere Karten oder schnelle Ansichtswechsel teilen sich dieselbe Abfrage
        const pack = (r, list, keep) => { const o = {}; list.forEach((id) => { o[id] = ((r && r[id]) || []).map((x) => [msOf(x), x.change]).filter(keep || (() => true)); }); return o; };
        const share = (rk, make) => {
          let p = store.get(rk);
          if (!p) { p = make().finally(() => store.delete(rk)); store.set(rk, p); }
          return p;
        };
        const histFrom = new Date(c._lt ? 2000 : now.getFullYear() - 1, 0, 1), jan = y1.getTime();
        const getYear = () => share('reqy|' + hKey, () => Promise.all([stat('month', y1, ids, ['change']), stat('day', y1, dayIds, ['change'])])
          .then(([m, dd]) => ({ mon: pack(m, ids, (x) => x[0] >= jan), day: pack(dd, dayIds) })));
        // Home Assistant rundet das Ende auf ganze Monate auf: nur Zeilen vor dem 1. Januar behalten
        const getBefore = () => share('reqv|' + hKey, () => stat('month', histFrom, ids, ['change'], y1).then((m) => pack(m, ids, (x) => x[0] < jan)));
        const fetchHist = async () => {
          if (!needHist) return hist;
          const yr = await (hist ? getYear() : this._track('hy', getYear()));
          // Ohne gemerkten Stand: dieses Jahr schon zeigen, während die Vorjahre laden
          if (!hist && !old()) { apply(yr, true); this._render(); this._sched(); }
          const before = await (hist ? getBefore() : this._track('hv', getBefore()));
          const mon0 = {};
          ids.forEach((id) => { mon0[id] = before[id].concat(yr.mon[id]); });
          const v = { at: d0.getTime(), b: from.getTime(), mon: mon0, day: yr.day };
          if (ids.some((id) => mon0[id].length)) keepSet(store, hKey, v);
          return v;
        };
        // Ist alles schon zu sehen (gemerkter Stand), läuft das tägliche Erneuern still: die Ladeanzeige endet hier
        const waiting = !hist || (c._cc.length > 0 && this._noPast) || (!!c._co2 && this._co2NoPast) || (c._hp && this._noPast);
        if (!waiting) this._loadEnd();
        const histAll = fetchHist().then((v) => {
          if (old()) return;
          this._histData = v;
          if (needHist) { apply(v); this._render(); this._sched(); }
        });
        // Erst jetzt die Stundenwerte vergangener Monate, auch wenn die Monatswerte gescheitert sind
        histAll.then(openGate, openGate);
        await histAll;
        const rest = Promise.all([ccAll, co2All]);
        if (!hist) await this._track('hc', rest); else await rest;
        if (old()) return;
        if (!needHist) this._histData = hist;
        if (waiting) this._loadEnd();
        this._loaded = Date.now();
        const v = {};
        SNAP.forEach((k) => { v[k] = this[k]; });
        store.set(snapKey, { day: d0.getTime(), v });
        this._render();
        // Neue Daten (Balken, Grundlast): einmal neu einpassen
        this._sched();
      } catch (e) {
        console.warn('energy-cockpit-stats-card: load failed', e);
        if (old()) return;
        this._loadStop();
        this._ccLoading = false;
        // Aktuelle Werte stehen schon, nur die Vergangenheit fehlt: erst in 5 Minuten wieder, sonst in 2
        this._loaded = Date.now() - (this._noHist && this._m ? 25 : 28) * 60 * 1000;
      }
      this._loading = false;
    }

    _count(k, target, dec) {
      const el = this._$(`[data-t="${k}"]`);
      if (!el) return;
      const t = this._tw[k] || (this._tw[k] = { cur: 0 });
      // Nur die letzte Animation schreibt, sonst überschreibt eine laufende das "—" eines neuen Zeitraums
      const run = t.run = (t.run || 0) + 1;
      if (target === null || !isFinite(target)) { el.textContent = '—'; if (el.closest('.m')) this._fitNums(); return; }
      t.from = t.cur; t.to = target; t.t0 = performance.now();
      const step = (n) => {
        if (t.run !== run) return;
        const p = Math.max(0, Math.min(1, (n - t.t0) / 1300)), e = 1 - Math.pow(1 - p, 3);
        t.cur = t.from + (t.to - t.from) * e;
        el.textContent = nf(t.cur, dec);
        if (el.closest('.m')) this._fitNums();
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
    _fk(v) { return fKwh(v, this._dec.e); }
    _fp(v) { return fPct(v, this._dec.q); }
    // #40: text_size wie in der Energiefluss-Karte. gross/sehr_gross vergrößern die kleinen Texte, eine Zahl (z. B. 2) auch die großen Werte. #73: dazu eigene Farben (colors)
    _tsStyle() {
      const v = String(this._c.text_size == null ? '' : this._c.text_size).trim();
      // #81: ohne colors.battery gilt colors.battery_charge (wie die Ladefarbe im Energiefluss)
      const col = this._c.colors && typeof this._c.colors === 'object' && !this._c.colors.battery && this._c.colors.battery_charge ? Object.assign({}, this._c.colors, { battery: this._c.colors.battery_charge }) : this._c.colors;
      let st = WD.colorVars(col, { pv: '--pv', grid_import: '--imp', grid_export: '--exp', battery: '--bat', home: '--home' });
      if (v === 'gross') st += '--ts:1.25;';
      else if (v === 'sehr_gross') st += '--ts:1.5;';
      else if (v && v !== 'normal') {
        const n = parseFloat(v.replace(',', '.'));
        if (!isNaN(n) && n > 0) { const f = Math.min(4, Math.max(0.5, n)); st += `--ts:${f};--vs:${f};`; }
      }
      return st ? ` style="${st}"` : '';
    }
    _f(f, txt) { const el = this._$(`[data-f="${f}"]`); if (el && el.innerHTML !== txt) el.innerHTML = txt; }

    // long_term: gewähltes Jahr und blätterbarer Bereich
    _years() {
      const max = new Date().getFullYear(), ks = this._m ? Object.keys(this._m.pvC) : [];
      const min = ks.length ? Math.min(max, ...ks.map((k) => parseInt(k, 10))) : max;
      return { min, max, cur: Math.max(min, Math.min(max, this._yr || max)) };
    }
    // Nur Monate mit PV, Bezug und Einspeisung ergeben stimmige Summen; der Speicher kann später dazugekommen sein
    _complete() {
      const M = this._m;
      // #133: ohne grid_export_total (optional, zählt als 0 kWh) gibt es keine Einspeise-Monate, die man prüfen könnte
      const needExp = !!this._c.grid_export_total;
      return Object.keys(M.pv).filter((k) => M.imp[k] !== undefined && (!needExp || M.exp[k] !== undefined)).sort();
    }
    // Monate von first bis einschließlich zum aktuellen Monat, die in set fehlen
    _missing(first, set) {
      const out = [], now = new Date();
      let y = parseInt(first, 10), m = parseInt(first.slice(5), 10) - 1;
      while (y < now.getFullYear() || (y === now.getFullYear() && m <= now.getMonth())) {
        if (set[key(y, m)] === undefined) out.push(key(y, m));
        if (++m > 11) { m = 0; y++; }
      }
      return out;
    }
    _cover(yr) {
      const M = this._m, cs = Object.keys(M.pvC).sort(), lines = [];
      if (!cs.length) return '';
      const name = (k) => `${MON[parseInt(k.slice(5), 10) - 1]}`;
      lines.push(T('st.lt.from', { d: `${MONL[parseInt(cs[0].slice(5), 10) - 1]} ${cs[0].slice(0, 4)}` }));
      const gaps = this._missing(cs[0], M.pvC).filter((k) => k.startsWith(yr + '-'));
      if (gaps.length) lines.push(T('st.lt.gaps', { m: gaps.map(name).join(', ') }));
      if (this._period === 'year' || this._period === 'all') {
        const done = this._complete();
        if (done.length) {
          const set = {}; done.forEach((k) => { set[k] = true; });
          const n = this._missing(done[0], set).filter((k) => this._period === 'all' || k.startsWith(yr + '-')).length;
          if (n) lines.push(T('st.lt.skip', { n }));
        }
      }
      if (cs.some((k) => M.hist[k] && k.startsWith(yr + '-'))) lines.push(T('st.lt.hist'));
      if (this._period === 'all' || (this._period === 'year' && yr !== new Date().getFullYear())) lines.push(T(this._hpUsed ? 'st.lt.price.h' : 'st.lt.price'));
      return lines.join(' · ');
    }

    // Seit Mitternacht laut Gesamtzähler: Stunden aus der Statistik plus Zuwachs seit der letzten Stunde (Live-Wert). null ohne Statistik von heute
    _tot(id) {
      const x = this._td && this._td[id], n = new Date();
      if (!id || !x || x.day !== new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime()) return null;
      const v = WD.kwh(this._hass, id, WD.rawUnits(this._c));
      let extra = 0;
      if (v !== null && x.last !== null) extra = v >= x.last ? v - x.last : v; // kleiner als zuletzt: Zähler wurde zurückgesetzt
      return x.sum + extra;
    }
    // "Heute": Tagessensor, wenn eingetragen und mit Wert, sonst aus dem Gesamtzähler gerechnet. this._dHints nennt fehlende oder unpassende Sensoren
    _dayVals() {
      const c = this._c, h = this._hass, raw = WD.rawUnits(c), en = (id) => WD.kwh(h, id, raw), hints = [];
      const sumL = (l, f) => { let t = null; for (const id of l) { const v = f(id); if (v === null) return null; t = (t || 0) + v; } return t; };
      const one = (k, daily, totals) => {
        const dl = daily.filter(Boolean), tl = totals.filter(Boolean);
        const tv = tl.length ? sumL(tl, (id) => this._tot(id)) : null;
        if (!dl.length) return tv;
        const dv = sumL(dl, en);
        if (dv === null) {
          const bad = dl.find((id) => en(id) === null);
          hints.push(T(tv === null ? 'st.d.none' : 'st.d.nonefb', { n: T('st.n.' + k), id: esc(bad) }));
          return tv;
        }
        // Tageswert viel größer als der Zuwachs des Gesamtzählers seit Mitternacht, oder ohne Vergleich unmöglich groß: vermutlich ein Gesamtzähler
        if ((tv !== null && dv > tv + Math.max(5, tv * 2)) || (tv === null && dv > 1000)) hints.push(T('st.d.big', { n: T('st.n.' + k), id: esc(dl.join(', ')), v: fKwh(dv) }));
        return dv;
      };
      const v = {
        pv: one('pv', [c.pv_today], [c.pv_total]), imp: one('imp', [c.import_today], [c.grid_import_total]), exp: one('exp', [c.export_today], [c.grid_export_total]),
        chg: one('chg', c._chgD, c._chg) || 0, dis: one('dis', c._disD, c._dis) || 0, label: T('st.today'),
      };
      v.g2 = c._g2 ? this._tot(c._g2) || 0 : 0;
      if (v.pv !== null && v.exp !== null && v.exp > v.pv + v.dis + 0.5 && !hints.some((x) => x.includes(T('st.n.exp')))) hints.push(T('st.d.exp', { e: fKwh(v.exp), p: fKwh(v.pv) }));
      this._dHints = hints;
      return v;
    }
    // #53: Preis eines Monats (Schlüssel JJJJ-MM) aus grid_price_history, Mittel über seine Tage (laufender Monat bis heute).
    // Tage nach dem letzten Eintrag kosten den heutigen Preis. Ohne grid_price_history: null, dann gilt überall der heutige Preis
    _monthPrice(k, nowEur) {
      const ph = this._c._ph;
      if (!ph.length) return null;
      const [y, m] = k.split('-').map(Number), now = new Date();
      const last = y === now.getFullYear() && m === now.getMonth() + 1 ? now.getDate() : new Date(y, m, 0).getDate();
      let sum = 0;
      for (let d = 1; d <= last; d++) {
        const day = `${k}-${String(d).padStart(2, '0')}`, hit = ph.find((x) => day.slice(0, x.until.length) <= x.until);
        sum += hit ? hit.eur : nowEur;
      }
      return sum / last;
    }
    _monthPrice2(k, nowEur) {
      const ph = this._c._ph2 || [];
      if (!ph.length) return nowEur;
      const [y, m] = k.split('-').map(Number), now = new Date();
      const last = y === now.getFullYear() && m === now.getMonth() + 1 ? now.getDate() : new Date(y, m, 0).getDate();
      let sum = 0;
      for (let d = 1; d <= last; d++) {
        const day = k + '-' + String(d).padStart(2, '0'), hit = ph.find((x) => day.slice(0, x.until.length) <= x.until);
        sum += hit ? hit.eur : nowEur;
      }
      return sum / last;
    }
    _tapTip(bar) {
      const old = this._ttEl;
      clearTimeout(this._ttT);
      if (old) { old.remove(); this._ttEl = null; }
      if (!bar || !bar.title || old && old._bar === bar) { this._ttRef = null; return; }
      const box = bar.parentElement;
      if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
      const tip = document.createElement('span');
      // #95 (PV-Joe): mehrere Werte (Verlauf: Netz · Solar · Batterie · Verbrauch) untereinander statt in einer Zeile
      const many = bar.title.includes(' · '), i = bar.title.indexOf(': ');
      tip.className = many ? 'ttip ml' : 'ttip'; tip._bar = bar;
      tip.textContent = many ? (i > 0 ? bar.title.slice(0, i) + '\n' + bar.title.slice(i + 2) : bar.title).split(' · ').join('\n') : bar.title;
      let tt = null;
      try { tt = bar.dataset.tt ? JSON.parse(bar.dataset.tt) : null; } catch (e) { tt = null; }
      if (tt) { const hd = Array.isArray(tt.h) ? tt.h : [tt.h, '']; tip.className = 'ttip ml rt'; tip.innerHTML = `<div class="h"><span>${esc(hd[0])}</span><b>${esc(hd[1])}</b></div>` + tt.r.map((r) => `<div class="r">${r[0] ? `<i style="--c:var(${r[0]})"></i>` : '<i class="n"></i>'}<span>${esc(r[1])}</span><b>${esc(r[2])}</b></div>`).join(''); }
      box.appendChild(tip);
      // Mitte über dem Balken, am Rand des Diagramms gehalten (Maße ohne die Skalierung der Karte)
      const k = box.offsetWidth / (box.getBoundingClientRect().width || 1), br = bar.getBoundingClientRect(), bx = box.getBoundingClientRect();
      const mid = (br.left + br.width / 2 - bx.left) * k, w = tip.offsetWidth;
      tip.style.left = Math.max(0, Math.min(box.offsetWidth - w, mid - w / 2)) + 'px';
      this._ttEl = tip;
      // #95 (PV-Joe): Die Karte zeichnet den Verlauf regelmäßig neu. Welcher Balken angetippt ist, merken, damit der Hinweis danach wieder erscheint
      this._ttRef = tt && box.classList.contains('sc-bars') ? [...box.querySelectorAll('.sb')].indexOf(bar) : null;
      this._ttCtx = `${this._period}|${this._scMode || ''}|${JSON.stringify(this._msel || '')}`;
      // #95 (PV-Joe): die Liste bleibt stehen, bis man erneut tippt; einzelne Werte (Grundlast) wie bisher 4 Sekunden
      if (!tt) this._ttT = setTimeout(() => { if (this._ttEl === tip) { tip.remove(); this._ttEl = null; } }, 4000);
    }
    // #188: Einspeisevergütung eines Tages (JJJJ-MM-TT) aus feed_in_history, sonst die heutige. _monthFeed: Mittel über die Tage eines Monats wie _monthPrice
    _feedOn(day, feedNow) { return WD.priceOn(day, this._c._fh, this._c._fm, feedNow); }
    _monthFeed(k, feedNow) {
      if (!this._c._fh.length && !this._c._fm.length) return null;
      const [y, m] = k.split('-').map(Number), now = new Date();
      const last = y === now.getFullYear() && m === now.getMonth() + 1 ? now.getDate() : new Date(y, m, 0).getDate();
      let sum = 0;
      for (let d = 1; d <= last; d++) sum += this._feedOn(`${k}-${String(d).padStart(2, '0')}`, feedNow);
      return sum / last;
    }
    // #57: Grundpreis (Euro pro Monat) anteilig je Tag, mit grid_base_fee_history wie beim Arbeitspreis. Laufender Monat bis heute.
    // Gilt für Heute, Woche (ab Montag), Monat, Jahr und Gesamt in Stromkosten Netz. Ohne Eintrag: 0
    _baseFee(p) {
      const c = this._c, bfh2 = c._bf2h || [];
      // grid2_base_fee: Grundpreis des zweiten Zählers zählt in derselben Zeile mit. Ohne Eintrag bleibt die Rechnung wie bisher
      const has2 = c._bf2 > 0 || bfh2.length > 0;
      if (!(c._bf > 0) && !c._bfh.length && !has2) return 0;
      const now = new Date(), pad = (n) => String(n).padStart(2, '0');
      const calc = (bf, bfh) => {
        if (!(bf > 0) && !bfh.length) return 0;
        const dayFee = (y, m, d) => {
          const ds = `${y}-${pad(m)}-${pad(d)}`, hit = bfh.find((x) => ds.slice(0, x.until.length) <= x.until);
          return (hit ? hit.eur : bf) / new Date(y, m, 0).getDate();
        };
        const monthFee = (k) => {
          const [y, m] = k.split('-').map(Number), last = y === now.getFullYear() && m === now.getMonth() + 1 ? now.getDate() : new Date(y, m, 0).getDate();
          let s = 0;
          for (let d = 1; d <= last; d++) s += dayFee(y, m, d);
          return s;
        };
        if (this._period === 'day') return dayFee(now.getFullYear(), now.getMonth() + 1, now.getDate());
        if (this._rngMode()) { let s = 0; (p && p.days ? p.days : []).forEach((ds) => { const [y, m, d] = ds.split('-').map(Number); s += dayFee(y, m, d); }); return s; }
        if (this._period === 'week') {
          const back = (now.getDay() + 6) % 7;
          let s = 0;
          for (let i = 0; i <= back; i++) { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i); s += dayFee(d.getFullYear(), d.getMonth() + 1, d.getDate()); }
          return s;
        }
        return (p && p.ks ? p.ks : []).reduce((a, k) => a + monthFee(k), 0);
      };
      const main = calc(c._bf, c._bfh);
      return has2 ? main + calc(c._bf2, bfh2) : main;
    }
    // hourly_pricing: Geldwerte aus den Stundensummen. Was die Stunden noch nicht enthalten (laufende Stunde, Lücken), zählt zum heutigen Preis,
    // Monate ohne Preisstatistik wie bisher. null, wenn im Zeitraum keine Stunde eine Preisstatistik hat
    _hourly(p, price, feed) {
      const V = this._hpV;
      if (!V || !this._c._hp || this._navOn()) return null;
      const one = (b, imp, self, exp, pr) => (b && b.n ? { cost: b.cost + Math.max(0, imp - b.imp) * pr, sav: b.sav + Math.max(0, self - b.self) * pr, feed: b.feed + Math.max(0, exp - b.exp) * feed, fs: b.fn > 0, self: Math.max(b.self, self) } : null);
      if (!p.ks) return one(this._period === 'day' ? V.day : this._period === 'week' ? V.week : null, p.imp, Math.max(0, p.pv - p.exp), p.exp, price);
      const M = this._m, out = { cost: 0, sav: 0, feed: 0, fs: false, self: 0 };
      let any = false;
      p.ks.forEach((k) => {
        // Im laufenden Monat zählt die laufende Stunde mit, wie in den Kacheln (#109). Die Menge, die in den Stundenwerten fehlt, bewertet unten der heutige Preis
        const gp = this._gapMonth(k), mp = this._monthPrice(k, price), pr = mp === null ? price : mp, imp = (M.imp[k] || 0) + gp.imp, exp = (M.exp[k] || 0) + gp.exp, self = Math.max(0, (M.pv[k] || 0) + gp.pv - exp);
        const mf = this._monthFeed(k, feed), r = one(V.mon[k], imp, self, exp, pr) || { cost: imp * pr, sav: self * pr, feed: exp * (mf === null ? feed : mf), self };
        if (V.mon[k] && V.mon[k].n) any = true;
        if (V.mon[k] && V.mon[k].fn) out.fs = true;
        out.cost += r.cost; out.sav += r.sav; out.feed += r.feed; out.self += r.self;
      });
      return any ? out : null;
    }
    // Fehlt für den gewählten Zeitraum noch etwas? Jahr: die Monate dieses Jahres, Gesamt: auch die Vorjahre. Mit Stundenpreisen zusätzlich die Stunden abgeschlossener Monate
    _past() {
      const p = this._period, hp = this._c._hp && this._noPast;
      if (this._navOn()) return false;
      if (p === 'year') return !!(this._noYear || hp || (this._c._lt && this._noHist && this._years().cur !== new Date().getFullYear()));
      return p === 'all' && !!(this._noHist || hp);
    }
    // Werte für einen Zeitraum: pv, imp, exp, chg, dis (kWh)
    // Zuwachs der Gesamtzähler seit der letzten vollen Stunde (Live-Wert minus Zählerstand am Ende der letzten Statistikstunde).
    // Die Monatsstatistik von Home Assistant endet dort, "Heute" zählt die laufende Stunde schon mit (#109). 0 ohne Statistik von heute
    _gap(list) {
      const h = this._hass, raw = WD.rawUnits(this._c), n = new Date(), d0 = new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime();
      return (list || []).filter(Boolean).reduce((a, id) => {
        const x = this._td && this._td[id], v = x && x.day === d0 ? WD.kwh(h, id, raw) : null;
        return a + (v !== null && x.last !== null ? (v >= x.last ? v - x.last : v) : 0);
      }, 0);
    }
    // Dasselbe je Monat (Schlüssel JJJJ-MM): nur der laufende Monat bekommt den Zuwachs, jeder andere 0. Für die Geldwerte mit Preisverlauf oder Stundenpreisen
    _gapMonth(k) {
      const c = this._c, n = new Date();
      return k === key(n.getFullYear(), n.getMonth()) ? { pv: this._gap([c.pv_total]), imp: this._gap([c.grid_import_total]), exp: this._gap([c.grid_export_total]) } : { pv: 0, imp: 0, exp: 0 };
    }
    // #169: Werte für den frei gewählten Zeitraum aus den Tageswerten (Statistik „change“ je Tag) der Hauszähler.
    // Geld je Tag mit dem damaligen Preis (grid_price_history, feed_in_history), sonst dem heutigen. Ohne Stundenpreise
    // #140 Gas: Monatswerte (10 Jahre zurück) und Tageswerte der laufenden Woche, alle 15 Minuten neu. Werte in der Einheit des Zählers
    async _loadGas() {
      const c = this._c, h = this._hass;
      if (!h || !h.callWS || this._gasLoading) return;
      this._gasLoading = true;
      const n = new Date(), y0 = new Date(n.getFullYear() - 10, 0, 1), d0 = new Date(n.getFullYear(), n.getMonth(), n.getDate()), w0 = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() - (d0.getDay() + 6) % 7);
      const q = (period, start) => WD.statCall(h, c, { type: 'recorder/statistics_during_period', start_time: start.toISOString(), period, statistic_ids: [c._gas], types: ['change'] }).catch(() => ({}));
      const [m, d, hr] = await Promise.all([q('month', y0), q('day', w0 < new Date(n.getFullYear(), n.getMonth(), 1) ? w0 : new Date(n.getFullYear(), n.getMonth(), 1)), q('hour', d0)]);
      const st = (r) => (r[c._gas] || []).map((x) => ({ t: typeof x.start === 'number' ? x.start : Date.parse(x.start), v: Math.max(0, x.change || 0) }));
      this._gasM = {}; st(m).forEach((x) => { const dt = new Date(x.t); this._gasM[key(dt.getFullYear(), dt.getMonth())] = (this._gasM[key(dt.getFullYear(), dt.getMonth())] || 0) + x.v; });
      const D = st(d);
      this._gasD = { day: D.filter((x) => x.t >= d0.getTime()).reduce((a, x) => a + x.v, 0), week: D.filter((x) => x.t >= w0.getTime()).reduce((a, x) => a + x.v, 0) };
      // Balken je Zeitraum: Stunden von heute und Tage seit Wochen- bzw. Monatsanfang
      this._gasDays = D; this._gasHours = st(hr);
      this._gasT = Date.now(); this._gasLoading = false;
      this._renderGas();
    }
    _renderGas() {
      const c = this._c, h = this._hass, el = this._$('.panel.gas');
      if (!el || !h) return;
      if (!this._gasT || Date.now() - this._gasT > 15 * 60e3) { this._loadGas(); if (!this._gasT) return; }
      const st = h.states[c._gas], unit = st && st.attributes ? String(st.attributes.unit_of_measurement || '') : '';
      const m3 = /m³|m3|ft³|ft3/i.test(unit), f = parseFloat(String(c.gas_kwh_per_m3 ?? '').replace(',', '.')) || 0;
      // kWh-Zähler in Wh oder MWh: Statistik liefert die Einheit des Zählers
      const toKwh = (v) => (m3 ? (f > 0 ? v * f : null) : /^wh$/i.test(unit) ? v / 1000 : /^mwh$/i.test(unit) ? v * 1000 : v);
      const now = new Date(), yr = now.getFullYear(), M = this._gasM || {}, p = this._period;
      const sumY = (y) => Array.from({ length: 12 }, (x, i) => M[key(y, i)] || 0).reduce((a, v) => a + v, 0);
      const raw = this._navOn() ? this._gasRng : p === 'day' ? this._gasD.day : p === 'week' ? this._gasD.week : p === 'month' ? (this._msel ? M[this._msel.k] || 0 : M[key(yr, now.getMonth())] || 0)
        : p === 'year' ? sumY(c._lt ? this._years().cur : yr) : p === 'all' ? Object.values(M).reduce((a, v) => a + v, 0) : p === 'range' ? this._gasRng : null;
      const kwh = raw === null || raw === undefined ? null : toKwh(raw);
      const shown = kwh !== null ? kwh : raw;
      this._count('gasE', shown === null || shown === undefined ? null : shown, shown !== null && shown < 100 ? 1 : 0);
      this._f('gasU', kwh !== null ? 'kWh' : esc(unit || 'm³'));
      this._f('gasEc', m3 && raw !== null && raw !== undefined && kwh !== null ? `${nf(raw, raw < 100 ? 1 : 0)} ${esc(unit)}` : T('st.gas.used'));
      // Kosten: Preis je kWh (mit m³ ohne Umrechnung je m³), dazu der Grundpreis anteilig wie beim Strom
      const pr = WD.price(h, c.gas_price, c.gas_price_ct, 0), bf = parseFloat(String(c.gas_base_fee ?? '').replace(',', '.')) || 0;
      const days = this._rngMode() && this._rng ? this._rng.days.length : p === 'day' ? 1 : p === 'week' ? (now.getDay() + 6) % 7 + 1 : p === 'month' ? (this._msel ? new Date(this._msel.y, this._msel.i + 1, 0).getDate() : now.getDate())
        : p === 'year' ? ((c._lt ? this._years().cur : yr) === yr ? Math.floor((now - new Date(yr, 0, 1)) / 864e5) + 1 : 365) : this._rngMode() && this._rng ? this._rng.days.length : p === 'all' ? Object.keys(M).length * 30.4 : 0;
      const fee = bf * 12 / 365 * days;
      const cost = raw === null || raw === undefined || (pr <= 0 && fee <= 0) ? null : (kwh !== null ? kwh : raw) * pr + fee;
      this._count('gasC', cost, cost !== null && cost < 100 ? 2 : 0);
      // Balken folgen dem Zeitraum: Heute die Stunden, Woche und Monat die Tage, sonst die Monate des Jahres.
      // #95 (PV-Joe): Frühere Zeiträume (Blättern, Zeitraum, gewählter Monat) genauso: ein Tag die Stunden, bis 62 Tage die Tage, sonst die Monate
      const sp = this._gasSpan(), live = !sp, slots = [], d0 = new Date(yr, now.getMonth(), now.getDate()).getTime(), DAYF = bf * 12 / 365;
      const byT = (arr, a, b) => (arr || []).filter((x) => x.t >= a && x.t < b).reduce((s, x) => s + x.v, 0);
      if (live && p === 'day') for (let i = 0; i < 24; i++) { const a = d0 + i * 36e5; slots.push({ v: byT(this._gasHours, a, a + 36e5), lb: i % 6 === 0 ? String(i) : '', tip: `${String(i).padStart(2, '0')}:00`, cur: i === now.getHours(), fee: 0, done: a <= now.getTime() }); }
      else if (live && p === 'week') { const w0 = new Date(yr, now.getMonth(), now.getDate() - (now.getDay() + 6) % 7); for (let i = 0; i < 7; i++) { const dt = new Date(w0.getFullYear(), w0.getMonth(), w0.getDate() + i), a = dt.getTime(), nm = dt.toLocaleDateString(WD.state.loc, { weekday: 'short' }); slots.push({ v: byT(this._gasDays, a, a + 864e5), lb: nm.slice(0, 2), tip: dt.toLocaleDateString(WD.state.loc, { weekday: 'short', day: '2-digit', month: '2-digit' }), cur: a === d0, fee: DAYF, done: a <= now.getTime() }); } }
      else if (live && p === 'month') { const nd = new Date(yr, now.getMonth() + 1, 0).getDate(); for (let i = 1; i <= nd; i++) { const a = new Date(yr, now.getMonth(), i).getTime(); slots.push({ v: byT(this._gasDays, a, a + 864e5), lb: i === 1 || i % 5 === 0 ? String(i) : '', tip: new Date(a).toLocaleDateString(WD.state.loc, { day: '2-digit', month: '2-digit' }), cur: a === d0, fee: DAYF, done: a <= now.getTime() }); } }
      else if (sp) {
        const G = this._gsK === sp.k ? this._gsData : null, a0 = sp.a.getTime(), nd = Math.round((new Date(sp.b.getFullYear(), sp.b.getMonth(), sp.b.getDate() + 1) - sp.a) / 864e5);
        if (!G) this._loadGasSpan(sp);
        if (nd === 1) for (let i = 0; i < 24; i++) { const a = a0 + i * 36e5; slots.push({ v: G ? byT(G.hours, a, a + 36e5) : 0, lb: i % 6 === 0 ? String(i) : '', tip: `${String(i).padStart(2, '0')}:00`, cur: false, fee: 0, done: a <= now.getTime() }); }
        else if (nd <= 62) for (let i = 0; i < nd; i++) { const dt = new Date(sp.a.getFullYear(), sp.a.getMonth(), sp.a.getDate() + i), a = dt.getTime(); slots.push({ v: G ? byT(G.days, a, a + 864e5) : 0, lb: nd <= 7 ? dt.toLocaleDateString(WD.state.loc, { weekday: 'short' }).slice(0, 2) : dt.getDate() === 1 || dt.getDate() % 5 === 0 ? String(dt.getDate()) : '', tip: dt.toLocaleDateString(WD.state.loc, nd <= 7 ? { weekday: 'short', day: '2-digit', month: '2-digit' } : { day: '2-digit', month: '2-digit' }), cur: a === d0, fee: DAYF, done: a <= now.getTime() }); }
        else for (let d = new Date(sp.a.getFullYear(), sp.a.getMonth(), 1); d <= sp.b; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) { const y = d.getFullYear(), m = d.getMonth(), isCur = y === yr && m === now.getMonth(); slots.push({ v: M[key(y, m)] || 0, lb: String(MON[m]).slice(0, 1), tip: `${MON[m]} ${y}`, cur: isCur, fee: isCur ? DAYF * now.getDate() : bf, done: d.getTime() <= now.getTime() }); }
      }
      else for (let i = 0; i < 12; i++) slots.push({ v: M[key(yr, i)] || 0, lb: String(MON[i]).slice(0, 1), tip: MON[i], cur: i === now.getMonth(), fee: i === now.getMonth() ? DAYF * now.getDate() : bf, done: i <= now.getMonth() });
      const mx = Math.max(...slots.map((x) => x.v), 1e-9), many = slots.length > 12;
      const bars = el.querySelector('.gs-bars'), lb = el.querySelector('.gs-lb');
      if (bars.children.length !== slots.length) { bars.innerHTML = slots.map(() => '<div></div>').join(''); lb.innerHTML = slots.map(() => '<span></span>').join(''); }
      bars.classList.toggle('many', many); lb.classList.toggle('many', many);
      slots.forEach((x, i) => {
        const b = bars.children[i], k1 = toKwh(x.v);
        b.style.height = Math.max(2, x.v / mx * 70) + 'px'; b.classList.toggle('cur', !!x.cur);
        if (lb.children[i].textContent !== x.lb) lb.children[i].textContent = x.lb;
        // #140 (Thomas): Kosten im Tooltip, mit dem Grundpreis des Abschnitts (Tag anteilig, laufender Monat bis heute)
        const mc = x.v > 0 && (pr > 0 || bf > 0) && x.done ? (k1 !== null ? k1 : x.v) * pr + x.fee : null;
        b.title = `${x.tip}: ${nf(k1 !== null ? k1 : x.v, many || p === 'week' ? 1 : 0)} ${k1 !== null ? 'kWh' : esc(unit)}${mc !== null ? ` · ${nf(mc, 2)} ${cur()}` : ''}`;
      });
      const ytd = (y) => Array.from({ length: now.getMonth() + 1 }, (x, i) => M[key(y, i)] || 0).reduce((a, v) => a + v, 0), a1 = ytd(yr), a0 = ytd(yr - 1);
      const fK = (v) => { const k1 = toKwh(v); return `${nf(k1 !== null ? k1 : v, 0)} ${k1 !== null ? 'kWh' : esc(unit)}`; };
      this._f('gasMeta', a0 > 0 ? T('st.gas.cmp', { a: fK(a1), b: fK(a0), p: (a1 >= a0 ? '+' : '−') + nf(Math.abs(a1 / a0 - 1) * 100, 0) }) : '');
    }
    // #95 (PV-Joe): gewählter früherer Zeitraum für die Gas-Balken (Blättern, Zeitraum, gewählter Monat), sonst null
    _gasSpan() {
      const p = this._period, d = (x) => new Date(x + 'T00:00:00');
      let a = null, b = null;
      if (this._navOn()) { const s = this._navSpan(); a = s.a; b = s.b; }
      else if (p === 'range' && this._rgFrom && this._rgTo) { a = d(this._rgFrom); b = d(this._rgTo); }
      else if (p === 'month' && this._msel) { a = new Date(this._msel.y, this._msel.i, 1); b = new Date(this._msel.y, this._msel.i + 1, 0); }
      if (!a) return null;
      if (b < a) [a, b] = [b, a];
      a = new Date(a.getFullYear(), a.getMonth(), a.getDate()); b = new Date(b.getFullYear(), b.getMonth(), b.getDate());
      return { a, b, k: `${a.getTime()}|${b.getTime()}` };
    }
    async _loadGasSpan(sp) {
      const c = this._c, h = this._hass;
      if (!h || !h.callWS || this._gsLoading === sp.k) return;
      this._gsLoading = sp.k;
      const end = new Date(sp.b.getFullYear(), sp.b.getMonth(), sp.b.getDate() + 1), one = end - sp.a <= 864e5 + 36e5;
      const q = (period) => WD.statCall(h, c, { type: 'recorder/statistics_during_period', start_time: sp.a.toISOString(), end_time: end.toISOString(), period, statistic_ids: [c._gas], types: ['change'] }).catch(() => ({}));
      const st = (r) => ((r || {})[c._gas] || []).map((x) => ({ t: typeof x.start === 'number' ? x.start : Date.parse(x.start), v: Math.max(0, x.change || 0) }));
      const [dd, hh] = await Promise.all([q('day'), one ? q('hour') : Promise.resolve({})]);
      if (this._gsLoading !== sp.k) return;
      this._gsLoading = null; this._gsK = sp.k; this._gsData = { days: st(dd), hours: st(hh) };
      this._renderGas();
    }
    _loadRange() { if (this._rgFrom && this._rgTo) this._loadSpan(new Date(this._rgFrom + 'T00:00:00'), new Date(this._rgTo + 'T00:00:00')); }
    // Blättern (period_nav): Anfang, Ende (beide Tage eingeschlossen) und Bezeichnung des gewählten früheren Zeitraums
    _navOn() { return !!this._c._nav && this._off < 0 && ['day', 'week', 'month', 'year'].includes(this._period); }
    _rngMode() { return this._period === 'range' || this._navOn(); }
    _navSpan() {
      const n = new Date(), o = this._off, P = this._period, L = WD.state.loc;
      if (P === 'day') { const a = new Date(n.getFullYear(), n.getMonth(), n.getDate() + o); return { a, b: a, label: o === 0 ? T('st.today') : a.toLocaleDateString(L, { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' }) }; }
      if (P === 'week') { const a = new Date(n.getFullYear(), n.getMonth(), n.getDate() - (n.getDay() + 6) % 7 + 7 * o), b = new Date(a.getFullYear(), a.getMonth(), a.getDate() + 6), f = (d) => d.toLocaleDateString(L, { day: '2-digit', month: '2-digit' }); return { a, b: o === 0 ? n : b, label: o === 0 ? T('st.week') : `${f(a)} – ${f(b)}${b.getFullYear() !== n.getFullYear() ? ' ' + b.getFullYear() : ''}` }; }
      if (P === 'month') { const a = new Date(n.getFullYear(), n.getMonth() + o, 1); return { a, b: new Date(a.getFullYear(), a.getMonth() + 1, 0), label: MONL[a.getMonth()] + ' ' + a.getFullYear() }; }
      const y = n.getFullYear() + o; return { a: new Date(y, 0, 1), b: new Date(y, 11, 31), label: String(y) };
    }
    _loadNav() { if (!this._navOn()) return; const s = this._navSpan(); this._loadSpan(s.a, s.b, s.label); }
    async _loadSpan(a, b, label) {
      const c = this._c, h = this._hass;
      if (!h || !h.callWS) return;
      if (b < a) [a, b] = [b, a];
      const end = new Date(b.getFullYear(), b.getMonth(), b.getDate() + 1), tok = (this._rgTok || 0) + 1;
      this._rgTok = tok; this._rng = null; this._render();
      const ids = [c.pv_total, c.grid_import_total, c.grid_export_total, c._g2, c._gas].concat(c._chg, c._dis).filter(Boolean);
      let r = {};
      try { r = await WD.statCall(h, c, { type: 'recorder/statistics_during_period', start_time: a.toISOString(), end_time: end.toISOString(), period: 'day', statistic_ids: [...new Set(ids)], types: ['change'], ...WD.statUnits(c) }); } catch (e) { r = {}; }
      if (this._rgTok !== tok) return;
      const pad = (n) => String(n).padStart(2, '0'), ymd = (t) => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
      const per = {}, put = (id, k) => (r[id] || []).forEach((x) => { if (x.change === null || x.change === undefined) return; const t = typeof x.start === 'number' ? x.start : Date.parse(x.start), d = ymd(t); (per[d] = per[d] || { pv: 0, imp: 0, exp: 0, chg: 0, dis: 0, g2: 0 })[k] += Math.max(0, x.change); });
      put(c.pv_total, 'pv'); put(c.grid_import_total, 'imp'); put(c.grid_export_total, 'exp'); if (c._g2) put(c._g2, 'g2');
      { let gs = 0; (r[c._gas] || []).forEach((x) => { if (x.change > 0) gs += x.change; }); this._gasRng = c._gas ? gs : null; }
      c._chg.forEach((id) => put(id, 'chg')); c._dis.forEach((id) => put(id, 'dis'));
      const days = Object.keys(per).sort(), h2 = this._hass, price = WD.priceNow(h2, c, 0), feed = WD.price(h2, c.feed_in, c.feed_in_ct, 0);
      const out = { pv: 0, imp: 0, exp: 0, chg: 0, dis: 0, g2: 0, days: [], rngEur: { imp: 0, sav: 0, feed: 0 } };
      // Alle Tage des Zeitraums (auch ohne Werte) zählen für den Grundpreis
      for (let d = new Date(a); d < end; d.setDate(d.getDate() + 1)) out.days.push(ymd(d.getTime()));
      days.forEach((d) => {
        const v = per[d], ph = c._ph.find((x) => d.slice(0, x.until.length) <= x.until), fh = c._fh.find((x) => d.slice(0, x.until.length) <= x.until);
        const pr = ph ? ph.eur : price, fd = fh ? fh.eur : feed, self = Math.max(0, v.pv - v.exp);
        ['pv', 'imp', 'exp', 'chg', 'dis', 'g2'].forEach((k) => { out[k] += v[k]; });
        out.rngEur.imp += v.imp * pr; out.rngEur.sav += self * pr; out.rngEur.feed += v.exp * fd;
      });
      if (!c.pv_total) out.pv = null;
      const f = (s) => new Date(s + 'T00:00:00').toLocaleDateString(WD.state.loc, { day: '2-digit', month: '2-digit', year: '2-digit' });
      out.label = label || `${f(ymd(a.getTime()))} – ${f(ymd(b.getTime()))}`;
      this._rng = days.length ? out : null;
      if (this._rngMode()) this._render();
    }
    _periodVals() {
      const c = this._c, h = this._hass, M = this._m, now = new Date();
      // Jahr und Gesamt nicht aus zwei Monaten rechnen, solange der Rest lädt
      if (this._past()) return null;
      if (this._rngMode()) return this._rng || null;
      if (this._period === 'day') return this._dayVals();
      if (this._period === 'week') return this._ccW ? { ...this._ccW, label: T('st.week') } : null;
      if (!M) return null;
      // Laufender Monat, laufendes Jahr und Gesamt: die laufende Stunde dazu. Ein gewählter früherer Monat oder ein früheres Jahr bleibt unberührt
      const gap = (list) => this._gap(list);
      if (c._lt && this._period !== 'month') {
        const yr = this._years().cur;
        const lks = this._complete().filter((k) => this._period === 'all' || k.startsWith(yr + '-'));
        if (!lks.length) return null;
        const lsum = (o) => lks.reduce((a, k) => a + (o[k] || 0), 0);
        const g = this._period === 'all' || yr === now.getFullYear() ? gap : () => 0;
        return { ks: lks, pv: lsum(M.pv) + g([c.pv_total]), imp: lsum(M.imp) + g([c.grid_import_total]), exp: lsum(M.exp) + g([c.grid_export_total]), chg: lsum(M.chg) + g(c._chg), dis: lsum(M.dis) + g(c._dis), g2: lsum(M.g2 || {}) + g([c._g2]), label: this._period === 'all' ? T('st.all') : String(yr) };
      }
      const msel = this._period === 'month' ? this._msel : null;
      const ks = this._period === 'month' ? [msel ? msel.k : key(now.getFullYear(), now.getMonth())] : Array.from({ length: now.getMonth() + 1 }, (x, i) => key(now.getFullYear(), i));
      const sum = (o) => ks.reduce((a, k) => a + (o[k] || 0), 0);
      const g = msel ? () => 0 : gap;
      return { ks, pv: sum(M.pv) + g([c.pv_total]), imp: sum(M.imp) + g([c.grid_import_total]), exp: sum(M.exp) + g([c.grid_export_total]), chg: sum(M.chg) + g(c._chg), dis: sum(M.dis) + g(c._dis), g2: sum(M.g2 || {}) + g([c._g2]), label: this._period === 'month' ? (msel ? MONL[msel.i] + (msel.y !== now.getFullYear() ? ' ' + msel.y : '') : MONL[now.getMonth()]) : String(now.getFullYear()) };
    }

    // Anteil der geladenen Energie, der in der Batterie verloren geht (0 bis 1): battery_efficiency, sonst aus den Gesamtzählern (Entladung durch Ladung, wie die Anzeige "Wirkungsgrad"). null: Option aus, pv_ac oder keine Daten
    _lossK(h) {
      const c = this._c;
      if (!c._bl || c._ac) return null;
      if (c._ef !== null) return 1 - c._ef;
      if (c._efE) {
        const st = h.states && h.states[c._efE], v = st ? parseFloat(String(st.state).replace(',', '.')) : NaN, f = v > 1 ? v / 100 : v;
        if (f >= 0.5 && f <= 1) return 1 - f;
      }
      const ch = this._sumKwh(h, c._chg), di = this._sumKwh(h, c._dis);
      return ch > 0 && di > 0 ? Math.max(0, 1 - di / ch) : null;
    }
    _sumKwh(h, list) { let t = null; (list || []).forEach((id) => { const v = WD.kwh(h, id, WD.rawUnits(this._c)); if (v !== null && v !== undefined) t = (t || 0) + v; }); return t; }

    _render() { const r = this._render0(); this._ttRestore(); return r; }
    _ttRestore() {
      if (this._ttRef === null || this._ttRef === undefined || (this._ttEl && this._ttEl.isConnected)) return;
      if (this._ttCtx !== `${this._period}|${this._scMode || ''}|${JSON.stringify(this._msel || '')}`) { this._ttRef = null; return; }
      const bars = this.shadowRoot.querySelectorAll('.sc-bars .sb'), bar = bars[this._ttRef];
      if (bar && bar.dataset.tt) { this._ttEl = null; this._tapTip(bar); } else this._ttRef = null;
    }
    _render0() {
      const c = this._c, h = this._hass;
      if (!h) return;
      const price = WD.priceNow(h, c, 0), feed = WD.price(h, c.feed_in, c.feed_in_ct, 0), CUR = cur();
      this.shadowRoot.querySelectorAll('.tab').forEach((t) => t.classList.toggle('on', t.dataset.p === this._period));
      // Passen die Reiter nicht in die Breite (Handy, viele Reiter), scrollt die Leiste; der gewählte Reiter bleibt sichtbar (#95, PV-Joe)
      { const tb = this._$('.tabs'), on = tb && tb.querySelector('.tab.on'); if (on && tb.scrollWidth > tb.clientWidth + 1 && this._tabSeen !== this._period) { this._tabSeen = this._period; tb.scrollLeft = Math.max(0, on.offsetLeft - (tb.clientWidth - on.offsetWidth) / 2); } }
      { const rg = this._$('.rng'); if (rg) rg.classList.toggle('on', this._period === 'range'); }
      { const pn = this._$('.pnav'), on = !!c._nav && ['day', 'week', 'month', 'year'].includes(this._period); if (pn) { pn.classList.toggle('on', on); if (on) { this._f('pnavL', esc(this._navSpan().label)); const nx = pn.querySelector('[data-n="1"]'); if (nx) nx.disabled = this._off >= 0; } } }
      if (c._msel) {
        const mt = this._$('.tab[data-p="month"]'), s = this._msel, ny = new Date().getFullYear();
        if (mt) mt.textContent = s ? MON[s.i] + (s.y !== ny ? ' ' + String(s.y).slice(2) : '') : MON[new Date().getMonth()];
      }
      this._renderCO2();
      if (c._gas) this._renderGas();
      this._renderCC(price);
      this._renderBud(price);
      // Geld
      const p = this._periodVals();
      this._hpUsed = false;
      let dnOk = false;
      if (p && p.pv !== null && p.imp !== null && p.exp !== null) {
        const self = Math.max(0, p.pv - p.exp);
        // grid2: Bezug des zweiten Zählers zählt zum Netzbezug und zum Verbrauch, zu seinem eigenen Preis
        const g2 = p.g2 || 0, price2 = WD.price(h, c.grid2_price, c.grid2_price_ct, price), impT = p.imp + g2;
        let g2Eur = g2 * price2;
        if ((c._ph2 || []).length && p.ks && p.ks.length) {
          const Mg2 = (this._m && this._m.g2) || {}; let ge = 0, sumM = 0;
          p.ks.forEach((k) => { const q = Mg2[k] || 0; sumM += q; ge += q * this._monthPrice2(k, price2); });
          const gap2 = Math.max(0, g2 - sumM);
          const now2 = new Date(), ck = now2.getFullYear() + '-' + String(now2.getMonth() + 1).padStart(2, '0');
          if (gap2 > 0) ge += gap2 * (p.ks.includes(ck) ? this._monthPrice2(ck, price2) : price2);
          g2Eur = ge;
        }
        // #53: Mit grid_price_history zählt jeder Monat mit seinem damaligen Preis (Bezug und selbst genutzter Solarstrom), sonst der heutige Preis
        let impEur = p.imp * price, savEur = self * price, feedEur = p.exp * feed;
        const hr = this._hourly(p, price, feed);
        this._hpUsed = !!hr;
        if (!hr && p.rngEur) { impEur = p.rngEur.imp; savEur = p.rngEur.sav; feedEur = p.rngEur.feed; }
        if (hr) { impEur = hr.cost; savEur = hr.sav; feedEur = hr.feed; } else if (p.ks && c._ph.length && price > 0) {
          const M = this._m;
          let ie = 0, se = 0, sk = 0;
          p.ks.forEach((k) => { const pr = this._monthPrice(k, price), gp = this._gapMonth(k), s1 = Math.max(0, (M.pv[k] || 0) + gp.pv - (M.exp[k] || 0) - gp.exp); ie += ((M.imp[k] || 0) + gp.imp) * pr; se += s1 * pr; sk += s1; });
          impEur = ie; savEur = sk > 0 ? se / sk * self : savEur;
        }
        // #188: feed_in_history ohne Stundenwerte: Einspeisung je Monat (Jahr, Gesamt, Monat) bzw. des Tages zur damaligen Vergütung
        if (!hr && (c._fh.length || c._fm.length) && !p.rngEur) {
          if (p.ks) { const M = this._m; let fe = 0, ex = 0; p.ks.forEach((k) => { const e1 = (M.exp[k] || 0) + this._gapMonth(k).exp; fe += e1 * this._monthFeed(k, feed); ex += e1; }); if (ex > 0) feedEur = fe / ex * p.exp; }
          else if (this._period === 'day') { const d = new Date(); feedEur = p.exp * this._feedOn(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, feed); }
        }
        // battery_losses: Die in der Batterie verlorene Energie hat nichts gespart (Ladung des Zeitraums mal Verlustanteil), anteilig vom Geldwert abziehen
        { const kL = this._lossK(h); if (kL && self > 0) { const lost = Math.min(self, (p.chg || 0) * kL); savEur *= (self - lost) / self; } }
        const baseFee = this._baseFee(p), costT = impEur + g2Eur + baseFee;
        const cons = c._ac ? p.pv + impT - p.exp : p.pv + impT - p.exp - p.chg + p.dis;
        // Mit Stundenpreisen auch bei heutigem Preis 0 oder darunter zeigen (dynamische Tarife), sonst wie bisher ausblenden
        // #194: Mit feed_in_history auch bei heutiger Vergütung 0 den früheren Erlös zeigen (Monat, Jahr, Gesamt)
        this._count('pvsav', hr || price > 0 ? savEur : null, savEur < 100 ? 2 : 0);
        this._count('feed', (hr && hr.fs) || feed > 0 || ((c._fh.length || c._fm.length) && feedEur > 0) ? feedEur : null, feedEur < 100 ? 2 : 0);
        this._count('cost', hr || price > 0 || baseFee > 0 ? costT : null, costT < 100 ? 2 : 0);
        this._count('aut', cons > 0 ? Math.max(0, Math.min(1, 1 - impT / cons)) * 100 : null, this._dec.q || 0);
        // #66: Zeilen wie die Fußzeile, Text links, Wert rechts
        const kv = (l, v) => `<div class="kv"><span>${l}</span><b>${v}</b></div>`;
        // Mit Stundenwerten die selbst genutzten kWh, auf denen die Ersparnis beruht: Einspeisung aus der Batterie außerhalb der Solarstunden zieht dann nichts ab
        this._f('pvsavSub', kv(T('st.r.pv'), this._fk(p.pv) + ' kWh') + kv(T('st.r.selfq'), this._fk(hr ? hr.self : self) + ' kWh')); // #72: auch die Erzeugung
        this._f('feedSub', kv(T('st.r.fed'), this._fk(p.exp) + ' kWh'));
        this._count('selfc', p.pv > 0 ? Math.max(0, Math.min(1, 1 - p.exp / p.pv)) * 100 : null, this._dec.q || 0);
        this._f('selfcSub', kv(T('st.r.pv'), this._fk(p.pv) + ' kWh') + kv(T('st.r.selfq'), this._fk(self) + ' kWh'));
        this._f('costSub', kv(T('st.r.drawn'), this._fk(impT) + ' kWh') + (g2 > 0 && price2 > 0 ? kv(T('st.g2of', { n: esc(c._g2n || T('st.g2name')) }), fEur(g2Eur) + ' ' + CUR) : '') + (baseFee > 0 ? kv(T('st.basefee'), fEur(baseFee) + ' ' + CUR) : ''));
        this._f('autSub', kv(T('st.r.selfq'), p.pv > 0 ? this._fp(1 - p.exp / p.pv) : '—') + kv(T('st.r.cons'), this._fk(cons) + ' kWh'));
        // #128: Donut. Solar = Verbrauch ohne Netz und Batterie (direkt genutzt, mit pv_ac ebenso). Euro: Netz zu seinen Kosten ohne Grundgebühr, Solar und Batterie teilen die Solar-Ersparnis nach kWh
        if (c._dn) {
          const gcP = this._gcPeriod(p), sp = WD.sourceSplit(gcP === null ? p : Object.assign({}, p, { gc: gcP }), cons, c._ac, g2), dis = sp.dis, sol = sp.sol, sb = sol + dis;
          dnOk = this._renderDn([
            { k: 'st.dn.grid', c: '--imp', v: sp.grid, eur: impEur + g2Eur, cap: 'st.dn.cost' },
            { k: 'st.dn.pv', c: '--pv', v: sol, eur: sb > 0 ? savEur * sol / sb : 0, cap: 'st.dn.saved' },
            { k: 'st.dn.bat', c: '--bat', v: dis, eur: sb > 0 ? savEur * dis / sb : 0, cap: 'st.dn.saved' },
          ].filter((s) => s.k !== 'st.dn.bat' || c._chg.length || c._dis.length), p.label, !!hr || price > 0);
        }
      } else if (this._past()) {
        ['pvsav', 'feed', 'selfc', 'cost', 'aut'].forEach((k) => { this._count(k, null); this._f(k + 'Sub', T('st.past.loading')); });
      } else if (this._period === 'day' || (this._m && (c._lt || this._period === 'week'))) {
        // Zeitraum ohne Werte: keine 0 und keinen Wert aus dem vorigen Zeitraum stehen lassen (#28: "Heute" zeigte sonst den Monat)
        ['pvsav', 'feed', 'selfc', 'cost', 'aut'].forEach((k) => { this._count(k, null); this._f(k + 'Sub', T('st.nodata2')); });
      }
      if (c._row) {
        // Donut, Verlauf und Preis teilen sich eine Reihe (breit nebeneinander, schmal untereinander). Teile ohne Daten fallen weg, ganz ohne Daten das Panel
        const part = (k, ok) => { const e = this._$(`.dn [data-p="${k}"]`); if (e) e.hidden = !ok; return ok; };
        const okD = part('dn', c._dn && dnOk), okS = part('sc', c._sc && this._renderSC()), okP = part('pc', !!c._pc && this._renderPC());
        const d = this._$('.dn');
        if (d) d.style.display = okD || okS || okP ? '' : 'none';
        if (!okD) this._f('dnP', esc(p && p.label ? p.label : ''));
      }
      const hn = this._$('[data-f="dHint"]'), hl = this._period === 'day' && !this._navOn() ? this._dHints || [] : [];
      if (hn) { hn.style.display = hl.length ? '' : 'none'; this._f('dHint', hl.map((x) => `<span><ha-icon icon="mdi:alert-outline"></ha-icon>${x}</span>`).join('')); }
      // Amortisation (Lebensdauer-Zähler, heutige Preise)
      const inv = val(h, c.investment, typeof c.investment_eur === 'number' ? c.investment_eur : 0);
      // Ohne Anschaffungskosten gibt es keine Amortisation: Kachel ausblenden, Grundlast nimmt die ganze Breite
      const noInv = !c.investment && !(c.investment_eur > 0);
      const amoP = this._$('.amo'), duo = this._$('.duo');
      if (amoP) amoP.style.display = noInv ? 'none' : '';
      if (duo) duo.classList.toggle('one', noInv);
      // pv_lifetime (optional, #28): durchlaufender Zähler für Amortisation und "PV gesamt", wenn pv_total täglich auf 0 geht
      const life = WD.startDateOf(c) ? this._life || { pv: null, exp: null, chg: 0 } : null;
      const pvT = life ? life.pv : WD.kwh(h, c.pv_lifetime || c.pv_total, WD.rawUnits(c)), expT = life ? life.exp : c.grid_export_total ? WD.kwh(h, c.grid_export_total, WD.rawUnits(c)) : 0;
      if (inv > 0 && price > 0 && pvT !== null && expT !== null) {
        // earned_before(_eur): vor Beginn der Zähler bereits erwirtschaftet (z. B. Anlage älter als die Home-Assistant-Daten)
        const before = Math.max(0, val(h, c.earned_before, typeof c.earned_before_eur === 'number' ? c.earned_before_eur : 0));
        const kL = this._lossK(h), lossLife = kL ? (life ? life.chg : this._sumKwh(h, c._chg) || 0) * kL : 0;
        // #188: Mit feed_in_history zählt jede Monatseinspeisung zur damaligen Vergütung; was der Zähler vor den Monatsdaten eingespeist hat, zur Vergütung vor dem ersten Monat
        let feedLife = expT * feed;
        if ((c._fh.length || c._fm.length) && this._m && this._m.exp) {
          const ks = Object.keys(this._m.exp).sort();
          let known = 0, fe = 0;
          ks.forEach((k) => { const e1 = this._m.exp[k] || 0; known += e1; fe += e1 * this._monthFeed(k, feed); });
          if (ks.length) { const [y0, m0] = ks[0].split('-').map(Number), d0 = new Date(y0, m0 - 1, 0); feedLife = fe + Math.max(0, expT - known) * this._feedOn(`${d0.getFullYear()}-${String(d0.getMonth() + 1).padStart(2, '0')}-${String(d0.getDate()).padStart(2, '0')}`, feed); }
        }
        const earned = Math.max(0, pvT - expT - lossLife) * price + feedLife + before;
        const pct = earned / inv;
        this._count('amo', Math.min(100, pct * 100), 0);
        requestAnimationFrame(() => { const f = this._$('.pfill'); if (f) f.style.width = Math.min(100, pct * 100) + '%'; });
        this._f('amoEarned', T('st.earned', { e: fEur(earned), i: fEur(inv), cur: CUR }));
        let eta = '', done = '';
        if (this._m && pct < 1) {
          const now = new Date();
          let pv12 = 0, ex12 = 0, ch12 = 0, fe12 = 0, n = 0;
          for (let i = 1; i <= 12; i++) { const d = new Date(now.getFullYear(), now.getMonth() - i, 1); const k = key(d.getFullYear(), d.getMonth()); if (this._m.pv[k] !== undefined) { pv12 += this._m.pv[k]; ex12 += this._m.exp[k] || 0; fe12 += (this._m.exp[k] || 0) * (this._monthFeed(k, feed) ?? feed); ch12 += (this._m.chg && this._m.chg[k]) || 0; n++; } }
          if (n >= 6) {
            const perYear = (Math.max(0, pv12 - ex12 - (kL ? ch12 * kL : 0)) * price + fe12) * 12 / n;
            const yrs = (inv - earned) / perYear;
            // unrealistisch weit weg (oder kein Ertrag): keine Jahreszahl nennen
            if (!isFinite(yrs) || yrs > 60) eta = T('st.eta.far');
            else { eta = T('st.eta', { y: fEur(perYear), cur: CUR }); done = T('st.eta.d', { yr: now.getFullYear() + Math.ceil(yrs) }); }
          }
        } else if (pct >= 1) eta = T('st.paid');
        // Die Prognose braucht die letzten 12 Monate
        if (this._noHist && pct < 1) { eta = T('st.past.loading'); done = ''; }
        this._f('amoEta', eta);
        this._f('amoDone', done);
      }
      // Grundlast
      const N = this._nights || [];
      if (N.length) {
        const vals = N.map((x) => x.v).sort((a, b) => a - b);
        const med = vals[Math.floor(vals.length / 2)];
        this._count('gl', med, 0);
        // baseload_avg_price: Mittel der Stundenpreise der letzten 7 Tage (aus _loadCC), bei 'import' nach Netzbezug gewichtet, sonst der heutige Preis
        const glAvg = c._gla && typeof this._glAvg === 'number' ? this._glAvg : null, glPrice = glAvg !== null ? glAvg : price, glK = glAvg === null ? '' : this._glMode === 'import' ? '.imp' : '.avg';
        this._f('glCost', glPrice > 0 ? T('st.glcost' + glK, { x: fEur(med / 1000 * 8760 * glPrice), cur: CUR }) : '');
        const mx = Math.max(...N.map((x) => x.v), 1);
        const bars = this._$('.nights'), lbl = this._$('.nl');
        if (bars.children.length !== N.length) {
          bars.innerHTML = N.map(() => '<div></div>').join('');
          lbl.innerHTML = N.map((x) => `<span>${x.t.toLocaleDateString(WD.state.loc, { weekday: 'short' }).replace('.', '').slice(0, 2)}</span>`).join('');
        }
        // #95 (gzander): Beim Darüberfahren zeigt jeder Balken Nacht und Wert, wie die Balken im Verlauf
        const glT = (x) => `${x.t.toLocaleDateString(WD.state.loc, { weekday: 'short', day: '2-digit', month: '2-digit' })}: ${Math.round(x.v).toLocaleString(WD.state.loc)} W`;
        requestAnimationFrame(() => N.forEach((x, i) => { const b = bars.children[i]; b.style.height = Math.max(6, x.v / mx * 100) + '%'; const tt = glT(x); if (b.title !== tt) { b.title = tt; b.setAttribute('aria-label', tt); } }));
        this._f('glTip', (c._glw ? T('st.gltip', { n: N.length }).replace(/0\s*[–-]\s*5/, `${c._glw.a}–${c._glw.b}`) : T('st.gltip', { n: N.length })) + (glPrice > 0 ? ' · ' + T('st.gl100' + glK, { x: fEur(0.1 * 8760 * glPrice), cur: CUR }) : ''));
      }
      // Monatsbalken
      const chart = this._$('.chart'), bars0 = this._$('.bars');
      if (chart) chart.classList.toggle('wait', !!this._noYear);
      if (bars0) bars0.setAttribute('data-w', this._noYear ? T('st.past.loading') : '');
      if (this._m) {
        const now = new Date(), M = this._m, cy = c._lt ? this._years().cur : now.getFullYear(), isNow = cy === now.getFullYear();
        let mx = 1;
        for (let i = 0; i < 12; i++) mx = Math.max(mx, M.pvC[key(cy, i)] || 0, M.pvC[key(cy - 1, i)] || 0);
        if (c._lt) {
          const y = this._years(), cs = Object.keys(M.pvC).sort(), gaps = cs.length ? this._missing(cs[0], M.pvC) : [];
          this._f('yrTab', String(cy)); this._f('yrNav', String(cy)); this._f('legCur', String(cy)); this._f('legPrev', String(cy - 1));
          this.shadowRoot.querySelectorAll('.yb').forEach((b) => b.classList.toggle('off', Number(b.dataset.yr) < 0 ? cy <= y.min : cy >= y.max));
          this.shadowRoot.querySelectorAll('.col').forEach((col) => {
            const i = +col.dataset.m;
            col.classList.toggle('now', isNow && i === now.getMonth());
            col.classList.toggle('gap', gaps.includes(key(cy, i)));
          });
          this.shadowRoot.querySelectorAll('.mlabels span').forEach((l, i) => l.classList.toggle('now', isNow && i === now.getMonth()));
          const hl = this._$('[data-leg="hist"]');
          if (hl) hl.style.display = cs.some((k) => M.hist[k]) ? '' : 'none';
          this._f('cover', this._noHist ? '' : this._cover(cy));
        }
        requestAnimationFrame(() => this.shadowRoot.querySelectorAll('.col').forEach((col) => {
          const i = +col.dataset.m, a = M.pvC[key(cy, i)], b = M.pvC[key(cy - 1, i)];
          col.querySelector('.cur').style.height = a ? Math.max(2, a / mx * 92) + '%' : '0';
          col.querySelector('.cur').classList.toggle('hist', !!M.hist[key(cy, i)]);
          const pb = col.querySelector('.prev');
          pb.style.height = b ? Math.max(2, b / mx * 92) + '%' : '0';
          pb.style.display = b ? '' : 'none';
        }));
        if (this._sel === null) this._sel = now.getMonth();
        this._detail();
      }
      // Footer
      // #95: Rekordtag nur mit Datum, ohne „am“
      if (this._rec) { this._f('rec', `${nf(this._rec.v, 1)}<small>kWh</small>`); this._f('recD', new Date(this._rec.t).toLocaleDateString(WD.state.loc, { day: '2-digit', month: '2-digit' })); }
      const sumT = (list) => { let t = null; list.forEach((id) => { const v = WD.kwh(h, id, WD.rawUnits(c)); if (v !== null && v !== undefined) t = (t || 0) + v; }); return t; };
      const chT = sumT(c._chg), diT = sumT(c._dis);
      if (chT && diT) this._f('eff', `${nf(diT / chT * 100, 1)}<small>%</small>`);
      if (chT && c.battery_capacity_kwh) this._f('cyc', nf(chT / c.battery_capacity_kwh, 0));
      const tmp = live(h, c.battery_temp);
      if (tmp !== null) this._f('temp', `${nf(tmp, 1)}<small>°C</small>`);
      // battery_soh (optional, #100): Gesundheit der Batterie in Prozent, direkt aus dem Sensor
      if (c.battery_soh) { const soh = live(h, c.battery_soh); if (soh !== null) this._f('soh', `${nf(soh, soh % 1 ? 1 : 0)}<small>%</small>`); }
      const pvAll = this._c._hist && this._noHist ? null : this._m && this._m.pvAll !== undefined ? this._m.pvAll : pvT;
      if (pvAll !== null) this._f('pvAll', `${nf(pvAll / 1000, 1)}<small>MWh</small>`);
      // Preis unter 1 Cent: vermutlich in Euro statt Cent eingetragen (grid_price_ct erwartet Cent, z. B. 23.88)
      // Mit Stundenpreisen ist ein heutiger Preis von 0 oder darunter kein fehlender Preis, und der Hinweis auf Cent passt nicht
      const hpAny = !!(this._c._hp && this._hpV && this._hpV.any);
      this._f('note', price > 0 || hpAny ? T('st.note', { p: nf(price * 100, 1), f: nf(feed * 100, 1), g: T(this._c._bf > 0 || this._c._bfh.length || this._c._bf2 > 0 || (this._c._bf2h || []).length ? 'st.note.fee' : 'st.note.nofee') }) + (price < 0.01 && !hpAny ? '<br>' + T('st.price.warn', { p: nf(price * 100, 2) }) : '') : T('st.noprice'));
      if (this._fs) this._fitH(); else this._sched();
    }

    // #126, #141, #110: Daten für Verlauf und Preis. Stunden seit heute 0 Uhr und Tage seit Wochen- bzw. Monatsbeginn (Verlauf), Stundenmittel des Preises seit heute 0 Uhr
    async _loadSrc() {
      const c = this._c, h = this._hass;
      if (!h || !h.callWS) return;
      const now = new Date(), d0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()), m0 = new Date(now.getFullYear(), now.getMonth(), 1);
      const w0 = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() - (d0.getDay() + 6) % 7), first = w0 < m0 ? w0 : m0, ids = this._srcIds(), jobs = [];
      if (c._sc && ids.length) {
        jobs.push(this._stat('hour', ['change'], ids, d0).then((r) => { this._srcH = this._srcRows(r, ids, true); }).catch(() => {}));
        jobs.push(this._stat('day', ['change'], ids, first).then((r) => { this._srcD = this._srcRows(r, ids, false); }).catch(() => {}));
      }
      if (c._pc) jobs.push(this._stat('hour', ['mean'], [c._pc], d0).then((r) => { const o = {}; (r[c._pc] || []).forEach((x) => { if (typeof x.mean === 'number') o[hourKey(msOf(x))] = x.mean; }); this._pcM = o; }).catch(() => {}));
      await Promise.all(jobs);
    }
    _stat(period, types, list, start, end) {
      return WD.statCall(this._hass, this._c, { type: 'recorder/statistics_during_period', start_time: start.toISOString(), ...(end ? { end_time: end.toISOString() } : {}), period, statistic_ids: list, types, ...WD.statUnits(this._c) });
    }
    _srcIds() { const c = this._c; return [...new Set([c.pv_total, c.grid_import_total, c.grid_export_total, c._g2].concat(c._chg, c._dis).filter(Boolean))]; }
    // Zeilen je Stunde (hr) oder Tag, nach Kalender-Schlüssel statt Millisekunden (robust bei Zeitumstellung)
    _srcRows(r, ids, hr) {
      const c = this._c, out = {};
      ids.forEach((id) => ((r && r[id]) || []).forEach((x) => {
        if (typeof x.change !== 'number') return;
        const t = msOf(x), k = hr ? hourKey(t) : dayKey(t), o = out[k] || (out[k] = { pv: 0, imp: 0, exp: 0, chg: 0, dis: 0 }), v = Math.max(0, x.change);
        if (id === c.pv_total) o.pv += v;
        if (id === c.grid_import_total || id === c._g2) o.imp += v;
        if (id === c.grid_export_total) o.exp += v;
        if (c._chg.includes(id)) o.chg += v;
        if (c._dis.includes(id)) o.dis += v;
      }));
      return out;
    }
    // Netzladung der Batterie eines Zeitraums, Stunde für Stunde gerechnet (#163). null: keine Stundenwerte, dann rechnet sourceSplit aus den Summen
    _gcPeriod(p) {
      const V = this._hpV;
      if (!V || this._c._ac) return null;
      if (!p.ks) { const b = this._period === 'day' ? V.day : this._period === 'week' ? V.week : null; return b && typeof b.gc === 'number' ? b.gc : null; }
      let g = 0;
      for (let i = 0; i < p.ks.length; i++) { const b = V.mon[p.ks[i]]; if (!b || typeof b.gc !== 'number') return null; g += b.gc; }
      return g;
    }
    // Netz, Solar (direkt genutzt), Batterie wie beim Donut
    _split(o) {
      const cons = this._c._ac ? o.pv + o.imp - o.exp : o.pv + o.imp - o.exp - o.chg + o.dis, s = WD.sourceSplit(o, cons, this._c._ac, 0);
      return [s.grid, s.sol, s.dis];
    }
    // Balken je Reiter: Heute 24 Stunden, Woche 7 Tage, Monat seine Tage, Jahr 12 Monate, Gesamt die Jahre. null: Daten fehlen noch
    _srcBuckets() {
      const c = this._c, M = this._m, P = this._period, now = new Date(), y = now.getFullYear(), mo = now.getMonth(), dd = now.getDate();
      if (this._navOn()) return null; // Früherer Zeitraum (period_nav): kein Verlauf, wie beim freien Zeitraum
      // gcOf: Netzladung je Tag aus den Stundenwerten (#163), sonst rechnet _split aus dem Tageswert
      const from = (rows, ks, gcOf) => ks.map((x) => { const r = rows[x.k], g = r && gcOf ? gcOf(x.k) : undefined, o = r ? (typeof g === 'number' ? Object.assign({}, r, { gc: g }) : r) : null; return { l: x.l, t: x.t, h: x.h, cur: x.cur, o, v: o ? this._split(o) : null }; });
      // #95 (PV-Joe): Wochentag in der ersten Zeile des Hinweises
      const wdL = (d) => d.toLocaleDateString(WD.state.loc, { weekday: 'long' }), dtL = (d) => d.toLocaleDateString(WD.state.loc, { day: '2-digit', month: '2-digit', year: 'numeric' });
      if (P === 'day') {
        if (!this._srcH) return null;
        return { u: 'h', b: from(this._srcH, Array.from({ length: 24 }, (_, i) => { const d = new Date(y, mo, dd, i); return { k: hourKey(d.getTime()), l: i % 4 === 0 ? i : '', t: `${String(i).padStart(2, '0')}:00`, h: [wdL(d), `${String(i).padStart(2, '0')}:00`], cur: i === now.getHours() }; })) };
      }
      if (P === 'week') {
        if (!this._srcD) return null;
        const w = dd - (now.getDay() + 6) % 7;
        return { u: 'd', b: from(this._srcD, Array.from({ length: 7 }, (_, i) => { const d = new Date(y, mo, w + i), wd = d.toLocaleDateString(WD.state.loc, { weekday: 'short' }).replace('.', '').slice(0, 2); return { k: dayKey(d.getTime()), l: wd, t: d.toLocaleDateString(WD.state.loc, { weekday: 'long', day: 'numeric', month: 'numeric' }), h: [wdL(d), dtL(d)], cur: i === (now.getDay() + 6) % 7 }; }), (k) => (this._gcD || {})[k]) };
      }
      if (P === 'month') {
        const s = this._msel, sy = s ? s.y : y, sm = s ? s.i : mo, isNow = sy === y && sm === mo, mk = key(sy, sm);
        let rows = isNow ? this._srcD : (this._srcMon || {})[mk];
        if (!rows) { if (!isNow) this._loadMon(sy, sm); return null; }
        const n = new Date(sy, sm + 1, 0).getDate();
        return { u: 'd', b: from(rows, Array.from({ length: n }, (_, i) => { const d = new Date(sy, sm, i + 1); return { k: dayKey(d.getTime()), l: i === 0 || (i + 1) % 5 === 0 ? i + 1 : '', t: d.toLocaleDateString(WD.state.loc, { day: 'numeric', month: 'long' }), h: [wdL(d), dtL(d)], cur: isNow && i + 1 === dd }; }), isNow ? (k) => (this._gcD || {})[k] : null) };
      }
      if (!M) return null;
      const hv = this._hpV && !c._ac ? this._hpV.mon : null;
      const mon = (k) => (M.pv[k] === undefined && M.imp[k] === undefined ? null : Object.assign({ pv: M.pv[k] || 0, imp: (M.imp[k] || 0) + ((M.g2 || {})[k] || 0), exp: M.exp[k] || 0, chg: M.chg[k] || 0, dis: M.dis[k] || 0 }, hv && hv[k] && typeof hv[k].gc === 'number' ? { gc: hv[k].gc } : {}));
      if (P === 'year') {
        const cy = c._lt ? this._years().cur : y;
        return { u: 'm', b: Array.from({ length: 12 }, (_, i) => { const o = mon(key(cy, i)); return { l: MON[i], t: `${MONL[i]} ${cy}`, cur: cy === y && i === mo, o, v: o ? this._split(o) : null }; }) };
      }
      if (P === 'all') {
        const yrs = {};
        Object.keys(M.imp).concat(Object.keys(M.pv)).forEach((k) => { const o = mon(k); if (!o || yrs[k.slice(0, 4)] && yrs[k.slice(0, 4)][k]) return; (yrs[k.slice(0, 4)] = yrs[k.slice(0, 4)] || {})[k] = o; });
        return { u: 'y', b: Object.keys(yrs).sort().map((yy) => { const t = { pv: 0, imp: 0, exp: 0, chg: 0, dis: 0 }, ms = Object.values(yrs[yy]); ms.forEach((o) => Object.keys(t).forEach((n) => { t[n] += o[n]; })); if (ms.every((o) => typeof o.gc === 'number')) t.gc = ms.reduce((a, o) => a + o.gc, 0); return { l: yy, t: yy, cur: +yy === y, o: t, v: this._split(t) }; }) };
      }
      return null;
    }
    // Früherer Monat (Monat antippen): seine Tage einmal laden und merken
    _loadMon(y, m) {
      const k = key(y, m), ids = this._srcIds();
      this._srcMon = this._srcMon || {}; this._srcMonL = this._srcMonL || {};
      if (this._srcMonL[k] || !ids.length) return;
      this._srcMonL[k] = true;
      this._stat('day', ['change'], ids, new Date(y, m, 1), new Date(y, m + 1, 1)).then((r) => { this._srcMon[k] = this._srcRows(r, ids, false); this._render(); }).catch(() => { this._srcMonL[k] = false; });
    }
    _renderSC() {
      const B = this._srcBuckets();
      if (!B) return false;
      // #126: Verbrauch (Netz, Solar direkt, Batterie = Gesamtverbrauch, zeigt die Autarkie) oder Erzeugung (Eigenverbrauch und Einspeisung = PV-Erzeugung, zeigt den Eigenverbrauchsanteil). Ohne Batteriezähler keine Batterie
      const c = this._c, prod = (this._scMode || c._scm0) === 'prod', bat = c._chg.length > 0 || c._dis.length > 0;
      const S = prod ? [{ c: '--pv', n: 'st.sc.self', f: (x) => Math.max(0, x.o.pv - x.o.exp) }, { c: '--exp', n: 'st.sc.exp', f: (x) => Math.max(0, x.o.exp) }]
        : [{ c: '--imp', n: 'st.dn.grid', f: (x) => x.v[0] }, { c: '--pv', n: 'st.dn.pv', f: (x) => x.v[1] }].concat(bat ? [{ c: '--bat', n: 'st.dn.bat', f: (x) => x.v[2] }] : []);
      const val = (x) => (x.v && x.o ? S.map((s) => s.f(x)) : null), tot = (x) => { const v = val(x); return v ? v.reduce((a, b) => a + b, 0) : 0; }, mx = Math.max(...B.b.map(tot), 0);
      if (!(mx > 0) && !prod) return false;
      const bars = B.b.map((x) => {
        const v = val(x), seg = v && mx > 0 ? v.map((w, j) => (w > 0 ? `<i style="--c:var(${S[j].c});height:${(w / mx * 100).toFixed(2)}%"></i>` : '')).join('') : '';
        const tip = `${x.t}: ${v ? v.map((w, j) => `${T(S[j].n)} ${this._fk(w)} kWh`).join(' · ') + (prod ? '' : ` · ${T('st.r.cons')} ${this._fk(v.reduce((a, b) => a + b, 0))} kWh`) : T('st.nodata')}`;
        // #95: Hinweis beim Antippen als Liste: Farbpunkt, Beschriftung links, Wert rechts
        const tt = v ? { h: x.h || [x.t, ''], r: v.map((w, j) => [S[j].c, T(S[j].n), `${this._fk(w)} kWh`]).concat(prod ? [] : [['--home', T('st.r.cons'), `${this._fk(v.reduce((a, b) => a + b, 0))} kWh`]]) } : null;
        return `<div class="sb${x.cur ? ' cur' : ''}" title="${esc(tip)}"${tt ? ` data-tt="${esc(JSON.stringify(tt))}"` : ''}>${seg}</div>`;
      }).join('');
      const lab = B.b.map((x) => `<span>${esc(String(x.l))}</span>`).join('');
      const btn = (k, t) => `<button type="button" data-scm="${k}" aria-pressed="${(prod ? 'prod' : 'cons') === k}">${T(t)}</button>`;
      // #95: auf Deutsch „Stundenverlauf“ statt „Verlauf · je Stunde“
      const scT = /^de/.test(WD.state.lang || 'de') ? T('st.sc.t' + B.u) : `${T('st.sc.title')} · ${T('st.sc.' + B.u)}`;
      this._f('scH', `<span class="l"><span>${scT}</span><span class="scm" role="group" aria-label="${esc(T('st.sc.title'))}">${btn('cons', 'st.sc.cons')}${btn('prod', 'st.sc.prod')}</span></span><span style="white-space:nowrap">${T('st.pc.max')} <b>${this._fk(mx)} kWh</b></span>`);
      const leg = S.map((s) => `<span style="--c:var(${s.c})"><i></i>${T(s.n)}</span>`).join('');
      this._f('scB', `<div class="sc-bars" role="img" aria-label="${esc(T('st.sc.title'))}">${bars}</div><div class="sc-lab">${lab}</div><div class="sc-leg">${leg}</div>`);
      return true;
    }
    // Preis je Stunde: abgeschlossene Stunden aus der Statistik, die laufende aus dem Sensor, kommende aus der Vorschau des Sensors (Nord Pool, EPEX Spot, Tibber u. a.)
    _renderPC() {
      const r = WD.priceStrip(this._hass, this._c._pc, this._pcM);
      if (!r) return false;
      this._f('pcH', r.head);
      this._f('pcB', r.body);
      return true;
    }

    // #128: Donut zeichnen. seg: [{ k (Textschlüssel), c (Farbvariable), v (kWh), eur, cap }]. false: nichts zu zeigen (Panel bleibt verborgen)
    _renderDn(seg, label, money) {
      const el = this._$('.dn');
      if (!el) return false;
      const tot = seg.reduce((a, s) => a + (s.v > 0 ? s.v : 0), 0);
      if (!(tot > 0)) return false;
      // #95 (PV-Joe): Zahl auf dem Segment schwarz oder weiß, je nachdem wie hell die (auch eigene) Farbe ist
      const cs = getComputedStyle(el), ink = (v) => {
        const m = String(cs.getPropertyValue(v)).match(/(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)/);
        if (!m) return '#fff';
        const l = (x) => { x = +x / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); };
        return 0.2126 * l(m[1]) + 0.7152 * l(m[2]) + 0.0722 * l(m[3]) > 0.33 ? '#0b1020' : '#fff';
      };
      const R = 46, C = 2 * Math.PI * R, n = seg.filter((s) => s.v > 0).length, gap = n > 1 ? 1.2 : 0;
      let off = 0, arcs = '', pcs = '', defs = '', gi = 0;
      seg.forEach((s) => {
        if (!(s.v > 0)) return;
        const f = s.v / tot, len = f * C;
        // #128 (PV-Joe): abgerundete Enden wie beim Verbrauchs-Ring im Energiefluss. Die Rundung ragt je Seite einen halben Strich über
        // das Ende der Linie hinaus, darum die Linie um die Strichbreite kürzen. Ein einziges Segment bleibt ein voller Ring. Ein Segment,
        // das für zwei runde Enden zu kurz ist, bleibt eckig, sonst wäre es breiter als sein Anteil
        // #95 (PV-Joe): Ring etwas schmaler (12 statt 14) und mit demselben Verlauf wie die Stundenbalken: außen volle Farbe, innen blasser
        const W = 12, GV = 3, round = n > 1 && len >= W + GV + 3;
        const d = round ? len - GV - W : Math.max(0, len - gap), st = round ? off + GV / 2 + W / 2 : off;
        const gid = 'dng' + (gi++);
        defs += `<radialGradient id="${gid}" gradientUnits="userSpaceOnUse" cx="60" cy="60" r="${R + W / 2}"><stop offset="${((R - W / 2) / (R + W / 2)).toFixed(3)}" stop-color="rgb(var(${s.c}))" stop-opacity=".45"></stop><stop offset="1" stop-color="rgb(var(${s.c}))"></stop></radialGradient>`;
        arcs += `<circle r="${R}" cx="60" cy="60" fill="none" stroke="url(#${gid})" stroke-width="${W}"${round ? ' stroke-linecap="round"' : ''} stroke-dasharray="${d.toFixed(2)} ${(C - d).toFixed(2)}" stroke-dashoffset="${(-st).toFixed(2)}" transform="rotate(-90 60 60)"></circle>`;
        // Anteil auf dem Segment, nur wenn es breit genug ist
        // #95 (PV-Joe): Text entlang des Rings gedreht, damit er nicht an den Rand stößt; unten nicht auf dem Kopf
        if (f >= 0.08) {
          const a = (off + len / 2) / C * 2 * Math.PI - Math.PI / 2, x = 60 + R * Math.cos(a), y = 60 + R * Math.sin(a);
          let deg = a * 180 / Math.PI + 90; if (deg > 90 && deg < 270) deg -= 180;
          pcs += `<text class="pc" fill="${ink(s.c)}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" transform="rotate(${deg.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})">${Math.round(f * 100)}%</text>`;
        }
        off += len;
      });
      const svg = `<svg viewBox="0 0 120 120" role="img" aria-label="${esc(T('st.dn.title'))}"${this._c._dng ? ' class="glass"' : ''}><defs>${defs}${this._c._dng ? '<radialGradient id="dngIn" cx="50%" cy="40%" r="65%"><stop offset="0" stop-color="rgba(var(--ov),.10)"></stop><stop offset="1" stop-color="rgba(var(--ov),0)"></stop></radialGradient><linearGradient id="dngLn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="rgba(var(--ov),.45)"></stop><stop offset="1" stop-color="rgba(var(--ov),.08)"></stop></linearGradient>' : ''}</defs>${this._c._dng ? '<circle class="dng-in" r="36" cx="60" cy="60" fill="url(#dngIn)" stroke="url(#dngLn)" stroke-width=".8"></circle><circle class="dng-orb" r="57" cx="60" cy="60" fill="none" stroke="rgba(var(--ov),.32)" stroke-width="1.3" stroke-linecap="round" stroke-dasharray=".01 3.4"></circle>' : ''}<circle r="${R}" cx="60" cy="60" fill="none" stroke="rgba(var(--ov),.06)" stroke-width="12"></circle>${arcs}${pcs}<text class="tt" x="60" y="62">${this._fk(tot)}</text><text class="tu" x="60" y="74">kWh</text></svg>`;
      const rows = seg.map((s) => `<div style="--c:var(${s.c})"><i></i><span>${T(s.k)}</span><b>${this._fk(Math.max(0, s.v))} kWh</b><em>${this._fp(Math.max(0, s.v) / tot)}</em>${money ? `<b>${fEur(s.eur || 0)} ${cur()}<small>${T(s.cap)}</small></b>` : ''}</div>`).join('');
      this._f('dnP', esc(label || ''));
      this._f('dnB', svg + `<div class="dn-leg${money ? '' : ' nm'}">${rows}</div>`);
      return true;
    }

    _detail() {
      const el = this._$('.detail'), M = this._m;
      if (!el || !M) return;
      const cy = this._c._lt ? this._years().cur : new Date().getFullYear(), i = this._sel;
      this.shadowRoot.querySelectorAll('.col').forEach((c) => c.classList.toggle('sel', +c.dataset.m === i));
      const k = key(cy, i), kp = key(cy - 1, i);
      const pm = new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1);
      if ((this._noYear && k < key(pm.getFullYear(), pm.getMonth())) || (this._noHist && k < key(new Date().getFullYear(), 0))) { el.innerHTML = `${MONL[i]} ${cy}: ${T('st.past.loading')}`; return; }
      if (M.pvC[k] === undefined) { el.innerHTML = `${MONL[i]} ${cy}: ${T(this._c._lt && k < key(new Date().getFullYear(), new Date().getMonth()) ? 'st.nodata2' : 'st.nodata')}`; return; }
      // Monat aus pv_history: nur der PV-Wert, Netz und Speicher fehlen dafür
      if (M.hist[k]) { el.innerHTML = `<b>${MONL[i]} ${cy}</b> · <i class="dd" style="--c:var(--pv)"></i>${T('st.cc.pv')} <b>${this._fk(M.pvC[k])} kWh</b> (${esc(this._c.pv_history_name || T('st.hist'))})`; return; }
      const cons = M.pv[k] + (M.imp[k] || 0) - (M.exp[k] || 0) - (this._c._ac ? 0 : (M.chg[k] || 0) - (M.dis[k] || 0));
      const aut = cons > 0 ? 1 - (M.imp[k] || 0) / cons : null;
      // Im laufenden Monat stünden angefangene Tage gegen den ganzen Vorjahresmonat (#14)
      const running = k === key(new Date().getFullYear(), new Date().getMonth());
      const d = M.pvC[kp] && !running ? (M.pv[k] - M.pvC[kp]) / M.pvC[kp] : null;
      const dd = (col) => `<i class="dd" style="--c:var(${col})"></i>`;
      el.innerHTML = `<b>${MONL[i]} ${cy}</b> · ${dd('--pv')}${T('st.cc.pv')} <b>${this._fk(M.pv[k])} kWh</b>${d !== null ? ` (${d >= 0 ? '+' : '−'}${nf(Math.abs(d) * 100, 0)} % ${T('st.vsprev')})` : ''} · ${dd('--imp')}${T('st.import')} <b>${this._fk(M.imp[k])} kWh</b> · ${dd('--exp')}${T('st.export')} <b>${this._fk(M.exp[k])} kWh</b> · ${dd('--home')}${T('st.aut')} <b>${this._fp(aut)}</b>`;
    }
  }

  if (!customElements.get('energy-cockpit-stats-card')) {
    customElements.define('energy-cockpit-stats-card', EnergyCockpitStatsCard);
    WD.registerCard('energy-cockpit-stats-card', 'stats', 'energy-cockpit', true);
  }
})();

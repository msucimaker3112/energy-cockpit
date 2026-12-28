/* energy-cockpit-flow-card: animierter Energiefluss. Hilfsfunktionen kommen aus common.js und i18n.js. */
(() => {
WD.addStrings({ 'cost.rate.cost': 'Kosten jetzt', 'cost.rate.earn': 'Erlös jetzt', 'stat.cdaily': '{n} heute', 'pv.wkwp': 'Pro kWp', 'grid.fossil': 'Fossil', 'stat.home.excl': 'Haus heute ohne {n}', 'status.on': 'EIN', 'status.off': 'AUS', 'status.unknown': 'Unbekannt', 'why.q.bal': 'Warum kein Netzbezug?', 'why.q.baldis': 'Warum entlädt die Batterie?', 'why.q.balchg': 'Warum lädt die Batterie?', 'why.bal.both': 'Solar liefert {pv} und die Batterie {bat}. Zusammen decken sie das Haus ({home}).', 'why.bal.sun': 'Solar liefert {pv} und deckt das Haus ({home}) allein.', 'why.bal.bat': 'Die Batterie ({soc} %) liefert {bat} und deckt das Haus ({home}) allein.', 'why.bal.low': 'Das Haus braucht gerade kaum Strom ({home}).', 'why.bal.dis': 'Solar reicht allein nicht für {home}. Die Batterie liefert den Rest ({bat}), Ladestand {soc} %.', 'why.bal.chg': 'Solar liefert mehr, als das Haus braucht. Der Überschuss ({w}) lädt die Batterie.', 'why.imp': 'Warum {w} Netzbezug?', 'why.exp': 'Warum {w} Einspeisung?', 'why.bal': 'Netz ausgeglichen', 'why.asof': 'Stand {t} Uhr', 'why.cover': 'Das Haus braucht {home}. Gedeckt von: {parts}', 'why.solar': 'Solar', 'why.batt': 'Batterie', 'why.grid': 'Netz', 'why.bm': 'Speicher lädt', 'why.row.pv': 'Solar erzeugt', 'why.row.home': 'Haus braucht', 'why.row.chg': 'Batterie lädt', 'why.row.exp': 'Einspeisung', 'why.q.bat': 'Warum nicht aus der Batterie?', 'why.q.sun': 'Warum nicht Solar?', 'why.q.feed': 'Warum nicht in die Batterie?', 'why.q.tip': 'Tipp', 'why.q.hint': 'Hinweis', 'why.bat.empty': 'Die Batterie ist leer ({soc} %, Entladegrenze {res} %).', 'why.bat.idle': 'Die Batterie hat {soc} %, gibt aber gerade keinen Strom ab. Betriebsart oder Sperrzeit im Speicher prüfen.', 'why.bat.dis': 'Die Batterie liefert bereits {w}.', 'why.sun.night': 'Es ist Nacht. Sonnenaufgang um {t} Uhr.', 'why.sun.fc': ' Prognose morgen {kwh} kWh.', 'why.sun.low': 'Solar liefert gerade nur {w}.', 'why.sun.zero': 'Solar liefert gerade nichts.', 'why.sun.wx': ' Wetter: {cnd}.', 'why.sun.part': 'Solar liefert {pv}, das reicht nicht für {home}.', 'why.rest': 'Ein großer Teil ({w}) ist keinem Verbraucher zugeordnet. Trage weitere Verbraucher in die Karte ein.', 'why.full': 'Die Batterie ist voll ({soc} %) und lädt nicht mehr.', 'why.notfull': 'Die Batterie lädt gerade nicht, obwohl noch Platz ist ({soc} %). Betriebsart im Speicher prüfen.', 'why.charging': 'Die Batterie lädt bereits mit {w}.', 'why.tip.sug': '{w} Überschuss: Jetzt passt {names}.', 'why.bal.txt': 'Solar und Batterie decken das Haus ({home}), ohne Netz.', 'why.none': 'Gerade keine Daten für eine Erklärung.', 'why.top': 'davon {n} {w}', 'bat.in2': ' (Solar 2 <b>{pv}</b> · Haus <b>{ac}</b>)', 'xt.alarm': 'Alarm', 'sky.sunny': 'Sonnig', 'sky.clear-night': 'Klare Nacht', 'sky.partlycloudy': 'Teils bewölkt', 'sky.cloudy': 'Bewölkt', 'sky.fog': 'Nebel', 'sky.rainy': 'Regen', 'sky.pouring': 'Starkregen', 'sky.snowy': 'Schnee', 'sky.snowy-rainy': 'Schneeregen', 'sky.lightning': 'Gewitter', 'sky.lightning-rainy': 'Gewitter mit Regen', 'sky.hail': 'Hagel', 'sky.windy': 'Windig', 'sky.windy-variant': 'Windig und bewölkt', 'sky.exceptional': 'Ausnahmewetter', 'sky.cloud': 'Bewölkung', 'sky.wind': 'Wind', 'sky.nofc': 'Keine Vorhersage von der Wetter-Entität', 'ban.tonet0': 'Strom fließt ins Netz', 'stat.home': 'Haus heute', 'close': 'Schließen', 'trend.title': 'Letzte {m} Min', 'trend.pv': 'Erzeugung', 'trend.home': 'Verbrauch', 'trend.sur': 'Überschuss', 'trend.def': 'Bezug', 'trend.now': 'jetzt' });
// Warum? für Solar und Batterie (#50)
WD.addStrings({
  'why.aria.pv': 'Warum liefert Solar gerade so viel?', 'why.aria.bat': 'Was macht die Batterie gerade?',
  'why.pv.t': 'Solar liefert gerade {w}', 'why.pv.t0': 'Solar liefert gerade nichts',
  'why.pv.q.low': 'Warum so wenig?', 'why.pv.q.day': 'Wie viel ist das heute?', 'why.pv.q.full': 'Warum geht Solar ins Netz?', 'why.pv.q.part': 'Reicht Solar fürs Haus?',
  'why.pv.elev': 'Die Sonne steht nur {deg}° über dem Horizont, die Module bekommen wenig Licht.',
  'why.pv.cloud': ' Der Himmel ist zu {pct} % bewölkt.',
  'why.pv.day': 'Heute bisher {kwh} kWh.', 'why.pv.dayfc': 'Heute bisher {kwh} kWh, Prognose für den ganzen Tag {fc} kWh.',
  'why.pv.full': 'Das Haus braucht weniger, als Solar liefert, und die Batterie nimmt nichts mehr auf. Der Rest geht ins Netz.',
  'why.pv.nobat': 'Das Haus braucht weniger, als Solar liefert. Der Rest geht ins Netz.',
  'why.bt.chg': '{n} lädt mit {w}', 'why.bt.dis': '{n} liefert {w}', 'why.bt.idle': '{n} ist gerade inaktiv',
  'why.bt.lim': 'Ladestand {soc} %, Entladegrenze {res} %, Maximalladung {max} %',
  'why.bt.q.src': 'Woher kommt die Ladung?', 'why.bt.q.idle': 'Warum tut die Batterie nichts?',
  'why.bt.src.sun': 'Die Ladung kommt aus dem Solarüberschuss.', 'why.bt.src.grid': 'Solar reicht nicht für Haus und Batterie, die Batterie lädt auch aus dem Netz. Das ist gewollt, wenn du im Speicher eine Netzladung oder einen günstigen Tarif eingestellt hast.',
  'why.bt.nothing': 'Es gibt gerade weder Solarüberschuss noch Strombedarf, den die Batterie decken müsste.',
  'why.bt.row.pv': 'aus Solar', 'why.bt.row.grid': 'aus dem Netz',
});
// Gas und Wasser (#65): eigene Kacheln mit Linie zum Haus, zählen nicht zum Strom
WD.addStrings({ 'flow.via.miss': '⚠ „Solar läuft durch den Speicher“ braucht noch die Ausgangsleistung ins Haus (<b>battery.power_out</b>), bis dahin gilt die normale Darstellung.' });
WD.addStrings({ 'bat.io.pv': 'Solar-Eingang <b>{in}</b> · Ausgang <b>{out}</b>', 'bat.gridchg': 'Laden vom Netz', 'bat.selfuse': 'Eigenbedarf', 'flow.gas': 'Gas', 'flow.oil': 'Öl', 'flow.heatpump': 'Wärmepumpe', 'flow.water': 'Wasser', 'gas.heat': 'Heizung', 'gas.hw': 'Warmwasser', 'gas.today': 'Heute', 'fuel.cost': 'Kosten heute', 'tag.gas.on': 'Heizt', 'tag.water.on': 'Fließt', 'tag.today': 'Heute' });
const { PAL, TH, rgb, num, watt, kwh, rawUnits, val, clock, nf, splitW, fW, fKwh, fPct, fDur, cur, esc, haNavigate, KA, T, setLocale } = WD;
// Gas in kWh: kWh, Wh, MWh direkt, m³ nur mit kwh_per_m3 (sonst null und die Karte zeigt m³)
// Heizöl (oil): Liter statt m³. kWh-Sensoren werden mit kwh_per_l (Standard 10) in Liter umgerechnet, m3 trägt dann die Liter
const gasVal = (h, id, f, oil) => {
  const s = id && h.states[id];
  if (!s) return null;
  const v = parseFloat(s.state);
  if (isNaN(v)) return null;
  const u = String(s.attributes.unit_of_measurement || '').trim();
  if (oil) {
    if (/^(l|liter|litre|liters|litres)$/i.test(u)) return { kwh: f > 0 ? v * f : null, m3: v };
    if (/^(m³|m3|m\^3)$/i.test(u)) return { kwh: f > 0 ? v * 1000 * f : null, m3: v * 1000 };
    const kwh = /^wh$/i.test(u) ? v / 1000 : /^mwh$/i.test(u) ? v * 1000 : v;
    return { kwh, m3: f > 0 ? kwh / f : null };
  }
  if (/^kwh$/i.test(u)) return { kwh: v, m3: null };
  if (/^wh$/i.test(u)) return { kwh: v / 1000, m3: null };
  if (/^mwh$/i.test(u)) return { kwh: v * 1000, m3: null };
  if (/^(m³|m3|m\^3)$/i.test(u)) return { kwh: f > 0 ? v * f : null, m3: v };
  return { kwh: v, m3: null };
};
// Wasser in Litern (L, l, m³) und Durchfluss in l/min (l/min, L/h, m³/h)
const waterL = (h, id) => {
  const s = id && h.states[id];
  if (!s) return null;
  const v = parseFloat(s.state);
  if (isNaN(v)) return null;
  const u = String(s.attributes.unit_of_measurement || '').trim();
  return /^(m³|m3|m\^3)$/i.test(u) ? v * 1000 : v;
};
const flowLmin = (h, id) => {
  const s = id && h.states[id];
  if (!s) return null;
  const v = parseFloat(s.state);
  if (isNaN(v)) return null;
  const u = String(s.attributes.unit_of_measurement || '').trim().toLowerCase();
  if (/^(m³|m3)\/h$/.test(u)) return v * 1000 / 60;
  if (/^l\/h$/.test(u)) return v / 60;
  if (/^l\/s$/.test(u)) return v * 60;
  return v;
};
// Ab welcher Leistung ein Verbraucher oder eine Gruppe als aktiv gilt (Rahmen, Linie): on_w, sonst 10 W
const onW = (x) => { const v = parseFloat(x && x.on_w); return isNaN(v) || v < 0 ? TH : v; };
const CSS = `
${WD.themeCss()}${WD.D3.css}
:host{display:block;--pv:${PAL.pv};--imp:${PAL.imp};--exp:${PAL.exp};--bat:${PAL.bat};--home:${PAL.home}}
ha-card{background:radial-gradient(120% 80% at 50% 0%,var(--bg1) 0%,var(--bg0) 65%);border-radius:28px;overflow:hidden;border:1px solid rgba(var(--ov),.06);color:var(--txt);font-family:Inter,var(--ha-font-family-body,system-ui),sans-serif;-webkit-font-smoothing:antialiased}
.wrap{padding:22px;position:relative;transform-origin:0 0;box-sizing:border-box}
.wrap:before{content:'';position:absolute;top:0;left:0;right:0;bottom:0;pointer-events:none;background:radial-gradient(40% 30% at 18% 18%,rgba(var(--pv),.11),transparent 70%),radial-gradient(40% 35% at 85% 40%,rgba(var(--bat),.09),transparent 70%),radial-gradient(35% 30% at 50% 45%,rgba(var(--home),.10),transparent 70%)}
header{display:flex;align-items:center;flex-wrap:wrap;margin:0 0 22px;position:relative}
header>*{margin:3px 0 3px 8px}
.title{font-size:calc(1.05rem*var(--ts,1));font-weight:650;display:flex;align-items:center;margin:3px auto 3px 0;letter-spacing:.01em}
.live{width:8px;height:8px;border-radius:50%;background:rgb(var(--exp));margin-right:10px;position:relative}
.live:after{content:'';position:absolute;top:0;left:0;right:0;bottom:0;border-radius:50%;background:rgb(var(--exp));opacity:0;pointer-events:none;animation:ping 2s infinite}
@keyframes ping{0%{transform:scale(1);opacity:.7}100%{transform:scale(3.5);opacity:0}}
.clock{font-variant-numeric:tabular-nums;color:var(--mut);font-weight:500;margin-left:12px;font-size:1em}
.pill{font-size:calc(.74rem*var(--ts,1));color:rgb(var(--mut));padding:6px 11px;border-radius:999px;background:var(--glass);border:1px solid var(--stroke)}
.pill b{color:var(--txt);font-weight:650;font-variant-numeric:tabular-nums;margin-left:4px}
.pill.pd:before{content:'';display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:7px;vertical-align:middle;position:relative;top:-1px;background:rgb(var(--c));box-shadow:0 0 0 1px rgba(var(--c),.35)}
.sky{margin:-12px 0 18px;padding:0 2px;cursor:pointer;position:relative;-webkit-tap-highlight-color:transparent}
.sky[hidden]{display:none}
.sky-bar{position:relative;display:flex;gap:1px;height:6px}
.sky-bar i{flex:1;display:block}
.sky-bar i:first-child{border-radius:4px 0 0 4px}
.sky-bar i:last-child{border-radius:0 4px 4px 0}
.sky-now{position:absolute;top:-3px;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:var(--txt);box-shadow:0 0 0 3px rgba(var(--ov),.18)}
.sky-row{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:7px;font-size:calc(.7rem*var(--ts,1));color:var(--txt);font-variant-numeric:tabular-nums}
.sky-lw{display:inline-flex;align-items:center;min-width:0}
.sky-q{display:inline-flex;align-items:center;justify-content:center;flex:none;width:17px;height:17px;margin-left:7px;border-radius:50%;border:1px solid rgba(var(--home),.4);background:rgba(var(--home),.14);color:rgb(var(--home));font-size:.62rem;font-weight:700;line-height:1}
.sky.open .sky-q{background:rgba(var(--home),.26);border-color:rgba(var(--home),.7)}
.sky-det{display:none;margin-top:10px;padding:10px 12px;border-radius:14px;background:var(--glass);border:1px solid var(--stroke);font-size:calc(.74rem*var(--ts,1));color:rgb(var(--mut))}
.sky.open .sky-det{display:block}
.sky-det b{color:var(--txt);font-weight:650}
.sky-det .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:6px 12px;margin-top:8px}
.sky-det .g>span{display:flex;flex-direction:column;gap:2px}
.sky-det .g .ht{font-variant-numeric:tabular-nums}
.cmp .sky-bar{display:none}
/* #95 (PV-Joe): sky_band: show zeigt das Band auch in der Kurzansicht, hide blendet es überall aus (Wetter und Sonnenzeiten bleiben) */
.cmp.skyon .sky-bar{display:flex}
.skyoff .sky-bar{display:none}
.cmp .sky{margin:-14px 0 12px}
.ka{display:none}
.ka.show{display:block}
.ka.wait{color:#fff;border-color:rgba(var(--pv),.6);background:rgba(var(--pv),.15);position:relative}
.ka.wait:after{content:'';position:absolute;top:0;left:0;right:0;bottom:0;border-radius:inherit;box-shadow:0 0 0 6px rgba(var(--pv),.15);opacity:0;pointer-events:none;animation:kapulse 1.6s ease-in-out infinite}
.ka.on{color:rgb(var(--exp));border-color:rgba(var(--exp),.35)}
@keyframes kapulse{50%{opacity:1}}
.wst{display:none;cursor:pointer;color:var(--txt);border-color:rgba(var(--wc),.55);background:rgba(var(--wc),.14);font-weight:650}
.wst.show{display:block}
.wst b{color:rgb(var(--wc));margin-left:0}
.wst.urgent{position:relative}
.wst.urgent:after{content:'';position:absolute;top:0;left:0;right:0;bottom:0;border-radius:inherit;box-shadow:0 0 0 7px rgba(var(--wc),.18);opacity:0;pointer-events:none;animation:wpulse 1.6s ease-in-out infinite}
@keyframes wpulse{50%{opacity:1}}
.navbtn{cursor:pointer;color:var(--txt);font-weight:650;background:rgba(var(--ov),.07);border:1px solid rgba(var(--ov),.14);padding:8px 14px;border-radius:999px;font-size:calc(.8rem*var(--ts,1));margin-left:8px;-webkit-tap-highlight-color:transparent;transition:background .3s}
.navbtn:active{background:rgba(var(--ov),.18)}
.banner{position:relative;display:flex;align-items:center;overflow:hidden;border-radius:20px;max-height:0;opacity:0;margin:0;padding:0 18px;border:1px solid transparent;transition:max-height .6s cubic-bezier(.2,.8,.2,1),opacity .5s,margin .6s,padding .6s}
.banner.show{max-height:140px;opacity:1;margin:0 0 20px;padding:14px 18px}
.banner.sur{background:linear-gradient(100deg,rgba(var(--pv),.22),rgba(var(--pv),.06) 60%,rgba(var(--exp),.10));border-color:rgba(var(--pv),.6);box-shadow:0 0 0 1px rgba(var(--pv),.35)}
.banner.imp{background:linear-gradient(100deg,rgba(var(--imp),.2),rgba(var(--imp),.05) 70%);border-color:rgba(var(--imp),.6);box-shadow:0 0 0 1px rgba(var(--imp),.35)}
.banner:after{content:'';position:absolute;top:0;bottom:0;left:-40%;width:40%;background:linear-gradient(90deg,transparent,rgba(var(--ov),.12),transparent);animation:sweep 4.5s ease-in-out infinite;pointer-events:none}
@keyframes sweep{0%{transform:translateX(0)}60%,100%{transform:translateX(400%)}}
.b-ico{width:48px;height:48px;border-radius:15px;display:flex;align-items:center;justify-content:center;flex:none;margin-right:14px}
.sur .b-ico{background:rgba(var(--pv),.2);color:rgb(var(--pv))}
.imp .b-ico{background:rgba(var(--imp),.2);color:rgb(var(--imp))}
.b-ico ha-icon{--mdc-icon-size:28px;display:flex}
.sur .b-ico ha-icon{animation:spin 12s linear infinite}
.imp .b-ico ha-icon{animation:blink 1.6s ease-in-out infinite}
@keyframes blink{50%{opacity:.45}}
.b-txt{display:flex;flex-direction:column;min-width:0;margin-right:auto}
.b-title{font-size:1.15rem;font-weight:750;letter-spacing:-.01em}
.sur .b-title{color:rgb(var(--pv))}.imp .b-title{color:rgb(var(--imp))}
.b-sub{font-size:calc(.78rem*var(--ts,1));color:rgb(var(--mut));margin-top:3px}
.b-sub b{color:var(--txt)}
.b-chips{display:flex;flex-wrap:wrap;justify-content:flex-end;margin-left:12px}
.chip{display:flex;align-items:center;font-size:.76rem;font-weight:650;padding:7px 12px;border-radius:999px;margin:3px 0 3px 8px;background:rgba(var(--ov),.07);border:1px solid rgba(var(--ov),.12);white-space:nowrap}
.chip ha-icon{--mdc-icon-size:16px;margin-right:6px;display:flex}
.chip.run{background:rgba(var(--exp),.15);border-color:rgba(var(--exp),.45);color:rgb(var(--exp))}
.wide .b-title{font-size:1.35rem}.wide .b-sub{font-size:.88rem}.wide .chip{font-size:.85rem}
.narrow .banner.show{flex-wrap:wrap}.narrow .b-chips{margin:8px 0 0;justify-content:flex-start}
.stage{position:relative}
svg.links{position:absolute;top:0;left:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:0}
.track{fill:none;stroke:rgba(var(--ov),.07);stroke-width:2}
.glow{fill:none;stroke:rgb(var(--c));stroke-width:9;stroke-linecap:round;opacity:0;transition:opacity .6s}
.flow{fill:none;stroke:rgb(var(--c));stroke-width:4.5;stroke-linecap:round;stroke-dasharray:0 18;opacity:0;transition:opacity .6s;animation:dash var(--d,1s) linear infinite}
.link.on .flow{opacity:1}.link.on .glow{opacity:0}.link.on .track{stroke:rgba(var(--c),.28)}
.link.rev .flow{animation-direction:reverse}
@keyframes dash{from{stroke-dashoffset:0}to{stroke-dashoffset:-18}}
.layout{position:relative;z-index:1;display:grid;grid-template-columns:1fr minmax(170px,1.15fr) 1fr;grid-template-areas:"pv hub bat" "grid hub bat";grid-gap:24px 34px;gap:24px 34px;align-items:center}
.node{position:relative;padding:15px 16px;border-radius:22px;background:linear-gradient(160deg,rgba(var(--ov),.065),rgba(var(--ov),.015)),var(--panel);border:1px solid var(--stroke);cursor:pointer;transition:border-color .5s,box-shadow .5s,transform .25s,opacity .5s;min-width:0}
.node:active,.cons:active,.hub:active{transform:scale(.98)}
.node.on{border-color:rgba(var(--c),.6);box-shadow:0 0 22px -8px rgba(var(--c),.45)}
.node.on:after{content:'';position:absolute;top:0;left:0;right:0;bottom:0;border-radius:inherit;box-shadow:inset 0 0 16px rgba(var(--c),.1);opacity:0;pointer-events:none;animation:breathe 4s ease-in-out infinite}
@keyframes breathe{50%{opacity:1}}
.node:not(.on){border-color:rgba(var(--ov),.05)}
.node:not(.on) .val,.node:not(.on) .n-top>:not(.why){opacity:.7}
.pv{grid-area:pv}.pv2{grid-area:pv2}.grid{grid-area:grid}.bat{grid-area:bat}
.bats{grid-area:bat;display:flex;flex-direction:column;justify-content:center;gap:24px 0;min-width:0}.bats .bat{grid-area:auto}
.narrow .bats{gap:16px 0}
.side{display:flex;flex-direction:column;justify-content:center;gap:24px 0;min-width:0}.side-bat{grid-area:bat}.side-grid{grid-area:grid}.side-pv{grid-area:pv}
.sth .sub .st-t{cursor:pointer}.sth .sub .st-first{margin-top:5px;padding-top:5px;border-top:1px solid var(--stroke)}.sth.on .sub .st-t.hot b{color:rgb(var(--c))}.side>.node,.side>.bats{grid-area:auto}
.narrow .side{gap:16px 0}.wrap.cmp .side{gap:10px 0}
.util .sub .sr{flex-wrap:nowrap;column-gap:8px}.util .sub .sr>span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.util .sub .sr b{white-space:nowrap;flex:none}
.layout.has-pv2{grid-template-areas:"pv hub bat" "pv2 hub bat" "grid hub bat"}
.layout.pv2r{grid-template-areas:"pv hub pv2" "grid hub bat"}
.layout.pv2r.pv2r-nobat{grid-template-areas:"pv hub pv2" "grid hub pv2"}
/* pv_to_battery: direkt: Solar steht über dem Speicher (der Strom läuft durch ihn), das Netz wechselt auf die rechte Seite */
.layout.via-bat{grid-template-areas:"pv hub grid" "bat hub grid";row-gap:44px}
.layout.via-bat.has-pv2{grid-template-areas:"pv2 hub grid" "pv hub grid" "bat hub grid"}
.layout.via-bat.pv2r{grid-template-areas:"pv hub pv2" "bat hub grid"}
/* grid_side: right: Das Netz steht rechts neben dem Haus (bei Batterie darüber), links bleibt nur Solar. Spart Höhe, wenn rechts sonst nichts steht */
.layout.gr{grid-template-areas:"pv hub grid"}
.layout.gr.has-pv2{grid-template-areas:"pv hub grid" "pv2 hub grid"}
.layout.gr.gr-bat{grid-template-areas:"pv hub grid" "pv hub bat"}
.layout.gr.gr-bat.has-pv2{grid-template-areas:"pv hub grid" "pv2 hub bat"}
.layout.gr.pv2r{grid-template-areas:"pv hub pv2" "pv hub grid"}
.layout.gr.gr-bat.pv2r{grid-template-areas:"pv hub pv2" "bat hub grid"}
.n-top{display:flex;align-items:center;color:rgb(var(--mut));font-size:calc(.7rem*var(--ts,1));text-transform:uppercase;letter-spacing:.1em;font-weight:650}
.ico{width:32px;height:32px;border-radius:11px;display:flex;align-items:center;justify-content:center;background:rgba(var(--c),.16);color:rgb(var(--c));flex:none;margin-right:9px}
.ico ha-icon{--mdc-icon-size:18px;display:flex}
.lbl{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.val{margin-top:12px;display:flex;align-items:baseline}
.num{font-size:calc(1.95rem*var(--vs,1));font-weight:750;letter-spacing:-.025em;font-variant-numeric:tabular-nums;line-height:1;color:var(--txt);transition:color .5s}
.node.on .num{color:rgb(var(--c));text-shadow:none}
.unit{font-size:calc(.85rem*var(--vs,1));color:rgb(var(--mut));font-weight:650;margin-left:5px}
.tag{display:inline-flex;margin-top:9px;font-size:calc(.64rem*var(--ts,1));font-weight:700;letter-spacing:.08em;text-transform:uppercase;padding:3px 9px;border-radius:999px;background:rgba(var(--c),.15);color:rgb(var(--c))}
.tag:empty{display:none}
.sub{margin-top:9px;font-size:calc(.74rem*var(--ts,1));color:rgb(var(--mut));line-height:1.55}
.sub .sr{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;column-gap:12px;min-width:0}
.sub .sr b{color:var(--txt);font-weight:650;font-variant-numeric:tabular-nums;margin-left:auto;max-width:100%;text-align:right;overflow-wrap:anywhere}
/* #95 (PV-Joe): Beschriftung und Wert bleiben in einer Zeile, eine zu lange Beschriftung endet mit … */
.node.pv .sub .sr,.node.pv2 .sub .sr{flex-wrap:nowrap;column-gap:8px}.node.pv .sub .sr>span,.node.pv2 .sub .sr>span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.node.pv .sub .sr b,.node.pv2 .sub .sr b{white-space:nowrap;flex:none}
/* Akku-Kachel (#95, PV-Joe): Bezeichnung und Wert immer in einer Zeile, lange Bezeichnungen mit „…“ gekürzt. Nur ein Wert, der allein nicht mehr passt, rutscht wie bisher in die nächste Zeile */
.node.bat .sub .sr,.node.bat .soc-row{column-gap:8px}.node.bat .sub .sr>span,.node.bat .soc-row>span{flex:1 1 0;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.node.bat .sub .sr b,.node.bat .soc-row b{flex:none}
.sub:empty{display:none}
.sub b{color:var(--txt);font-weight:600;font-variant-numeric:tabular-nums}
.soc{margin-top:13px;position:relative;height:9px;border-radius:999px;background:rgba(var(--ov),.07);overflow:hidden}
.soc-fill{position:absolute;top:0;left:0;bottom:0;width:0;border-radius:inherit;background:linear-gradient(90deg,rgba(var(--sc,var(--c)),.45),rgb(var(--sc,var(--c))));box-shadow:0 0 0 1px rgba(var(--sc,var(--c)),.35);transition:width 1.2s cubic-bezier(.2,.8,.2,1);overflow:hidden}
.bat.charging .soc-fill:after{content:'';position:absolute;top:0;left:0;right:0;bottom:0;background:linear-gradient(90deg,transparent,rgba(var(--ov),.55),transparent);animation:shine 1.8s linear infinite}
@keyframes shine{from{transform:translateX(-100%)}to{transform:translateX(100%)}}
.soc-low,.soc-high{position:absolute;top:0;bottom:0;background:repeating-linear-gradient(-45deg,rgba(var(--ov),.22) 0 3px,rgba(var(--ov),.06) 3px 6px);pointer-events:none}
.soc-low{left:0;border-right:1px solid rgba(var(--ov),.5)}
.soc-high{right:0;border-left:1px solid rgba(var(--ov),.5)}
.soc-row{display:flex;flex-wrap:wrap;justify-content:space-between;column-gap:12px;margin-top:7px;font-size:calc(.74rem*var(--ts,1));color:rgb(var(--mut))}
/* #95 (PV-Joe): Mit show_soc steht der Ladestand schon neben der Leistung, die Zeile darunter entfällt (nicht bei soc_display: nutzbar und zusammengefassten Batterien) */
.soc-row.dup{display:none}
.soc-row b{color:var(--txt);font-weight:650;font-variant-numeric:tabular-nums;margin-left:auto;text-align:right}
.hub-wrap{grid-area:hub;display:flex;flex-direction:column;align-items:center}
.hub{position:relative;width:100%;max-width:250px;cursor:pointer;transition:transform .25s}
.hub:before{content:'';display:block;padding-top:100%}
.hub svg{position:absolute;top:0;left:0;width:100%;height:100%;transform:rotate(-90deg);overflow:visible}
.ring-bg{fill:none;stroke:rgba(var(--ov),.06);stroke-width:6}
/* Punkte aus runden Linienenden (wie bei .flow): bleiben auch klein und auf dem iPhone sichtbar */
.orbit{fill:none;stroke:rgba(var(--ov),.22);stroke-width:1.1;stroke-linecap:round;stroke-dasharray:0 4;transform-origin:60px 60px;animation:spin 40s linear infinite}
.narrow .orbit,.cmp .orbit{stroke:rgba(var(--ov),.3);stroke-width:1.9;stroke-dasharray:0 5.2}
@keyframes spin{to{transform:rotate(360deg)}}
.seg{fill:none;stroke:currentColor;stroke-width:6;stroke-linecap:round;stroke-dasharray:0 100;opacity:0;transition:opacity .6s,stroke-dasharray 1.2s cubic-bezier(.2,.8,.2,1),stroke-dashoffset 1.2s cubic-bezier(.2,.8,.2,1)}
.core{position:absolute;top:14%;left:14%;right:14%;bottom:14%;border-radius:50%;background:radial-gradient(circle at 50% 28%,var(--bg2),var(--bg0) 72%);border:1px solid rgba(var(--ov),.08);box-shadow:0 0 0 1px rgba(var(--home),.35),inset 0 1px 0 rgba(var(--ov),.07);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.core .hico{display:flex;align-items:center;justify-content:center;width:50px;height:50px;border-radius:16px;margin-bottom:6px;color:rgb(var(--hic,var(--home)));background:rgba(var(--hic,var(--home)),.16);transition:color .6s,background .6s}
.core .hico ha-icon{color:inherit;--mdc-icon-size:32px;margin:0;display:flex}
.core .val{margin:0}
.core .num{font-size:calc(2.15rem*var(--vs,1)*var(--hs,1));color:rgb(var(--home));text-shadow:none}
.hub-lbl{font-size:calc(.62rem*var(--ts,1)*var(--hls,1));letter-spacing:.16em;text-transform:uppercase;color:rgb(var(--mut));font-weight:650;margin-top:7px}
.mix{display:flex;font-size:calc(.7rem*var(--ts,1)*var(--hps,1));color:rgb(var(--mut));flex-wrap:wrap;justify-content:center;margin-top:14px}
.mix span{display:flex;align-items:center;margin:0 6px}
.mix i{width:calc(7px*var(--hps,1));height:calc(7px*var(--hps,1));border-radius:50%;background:rgb(var(--c));box-shadow:0 0 0 1px rgba(var(--c),.35);margin-right:5px}
.mix b{color:var(--txt);font-variant-numeric:tabular-nums;font-weight:600;margin-left:4px}
.consumers{position:relative;z-index:1;display:grid;justify-content:center;grid-template-columns:repeat(auto-fit,minmax(max(140px,calc(140px*var(--ts,1))),max(240px,calc(240px*var(--ts,1)))));grid-gap:12px;gap:12px;margin-top:54px}
.cons{display:flex;align-items:center;padding:11px 12px;border-radius:17px;background:var(--glass);border:1px solid var(--stroke);cursor:pointer;transition:all .5s,order 0s;min-width:0}
.cons.has-ctl{flex-wrap:wrap}
.c-ctl{flex:1 0 100%;display:flex;flex-direction:column;gap:9px;margin-top:10px;cursor:default}
.c-ctl .chips{display:flex;flex-wrap:wrap;gap:5px}
.c-ctl .cbtn{flex:1 1 0;min-width:44px;font-family:inherit;font-size:calc(.68rem*var(--ts,1));font-weight:700;line-height:1;text-align:center;white-space:nowrap;padding:8px 6px;border-radius:9px;background:rgba(var(--ov),.05);border:1px solid var(--stroke);color:rgb(var(--mut));cursor:pointer;-webkit-tap-highlight-color:transparent}
.c-ctl .cbtn.a{background:rgba(var(--c),.22);border-color:rgba(var(--c),.6);color:var(--txt)}
.c-ctl .cbtn:disabled{opacity:.4;cursor:default}
.c-ctl .ctl-n{display:block;font-size:calc(.62rem*var(--ts,1));color:rgb(var(--mut));margin-bottom:4px}
.c-ctl .ctl-h,.c-ctl .ctl-r{display:flex;justify-content:space-between;font-size:calc(.7rem*var(--ts,1));color:rgb(var(--mut))}
.c-ctl .ctl-h b{color:var(--txt)}.c-ctl .ctl-r{font-size:calc(.58rem*var(--ts,1));margin-top:2px}
.c-ctl input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:6px;margin:9px 0 2px;border-radius:999px;background:linear-gradient(90deg,rgb(var(--c)) var(--p,0%),rgba(var(--ov),.1) var(--p,0%));outline:none;cursor:pointer}
.c-ctl input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;border-radius:50%;background:#fff;box-shadow:0 0 0 4px rgba(var(--c),.35);cursor:pointer}
.c-ctl input[type=range]::-moz-range-thumb{width:18px;height:18px;border:0;border-radius:50%;background:#fff;box-shadow:0 0 0 4px rgba(var(--c),.35);cursor:pointer}
.cons .ico{margin-right:10px}
.cons.on{border-color:rgba(var(--c),.55);background:rgba(var(--c),.07);box-shadow:0 0 18px -8px rgba(var(--c),.45)}
.cons.on .ico,.grp.on .ico{position:relative}
.cons.on .ico:after,.grp.on .ico:after{content:'';position:absolute;top:0;left:0;right:0;bottom:0;border-radius:inherit;box-shadow:0 0 0 1px rgba(var(--c),.35);opacity:0;pointer-events:none;animation:bob 2.4s ease-in-out infinite}
@keyframes bob{50%{opacity:1}}
.cons:not(.on){opacity:.55}
.c-txt{display:flex;flex-direction:column;min-width:0}
.cons .lbl{font-size:calc(.64rem*var(--ts,1));color:rgb(var(--mut));text-transform:uppercase;letter-spacing:.08em;font-weight:650;margin-bottom:3px}
.cons .val{margin:0}
.cons .num{font-size:calc(1.1rem*var(--vs,1))}.cons .unit{font-size:calc(.7rem*var(--vs,1));margin-left:3px}
/* show_share / show_soc: Zahl rechts in der Zeile des Wertes, gleiche Größe und Farbe (Anteil am Hausverbrauch bzw. Ladestand der Batterie) */
.shr{margin-left:auto;padding-left:10px;display:inline-flex;align-items:baseline;white-space:nowrap}
.cons.sh .c-txt{flex:1}
.cons.st .c-txt{flex:1}.c-tl{display:flex;align-items:baseline;min-width:0;margin-bottom:3px}.c-tl .lbl{margin-bottom:0;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.c-tl .c-sec{flex:none}
.node.on .shr .num{color:rgb(var(--c))}
.cmp .cons .shr{padding-left:6px}
.cons.on .num{color:rgb(var(--c))}
.cons.ev{flex-wrap:wrap}
.ev-top{margin:0 0 14px;display:flex;justify-content:center}
.node.evn .car-glow{opacity:0}
.node.evn.on .car-glow{opacity:1}
.node.evn>.o3d svg{transform:scale(1.12)}
.ev-top .cons{flex:0 1 460px;padding:13px 16px;border-color:rgba(var(--c),.35);background:linear-gradient(150deg,rgba(var(--c),.14),rgba(var(--c),.03) 65%),var(--panel)}
.ev-top .cons.on{box-shadow:0 0 0 1px rgba(var(--c),.45),0 0 22px rgba(var(--c),.22)}
.ev-top .cons .lbl{font-size:calc(.72rem*var(--ts,1))}
.ev-top .cons .val .num{font-size:calc(1.35rem*var(--vs,1))}
.c-ev{flex-basis:100%;display:flex;align-items:center;gap:8px;margin-top:9px}
.evb{position:relative;flex:1;height:10px;border-radius:5px;background:rgba(var(--ov),.08);box-shadow:inset 0 0 0 1px rgba(var(--ov),.1);overflow:visible}
.evb:after{content:'';position:absolute;right:-4px;top:3px;width:3px;height:4px;border-radius:0 2px 2px 0;background:rgba(var(--ov),.25)}
.evb .f{position:absolute;left:0;top:0;bottom:0;border-radius:5px;transition:width 1s ease}
.cons.evon .evb .f:after{content:'';position:absolute;inset:0;border-radius:5px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);background-size:40% 100%;background-repeat:no-repeat;animation:evsh 1.8s linear infinite}
@keyframes evsh{from{background-position:-40% 0}to{background-position:140% 0}}
.evb .t{position:absolute;top:-3px;bottom:-3px;width:2px;margin-left:-1px;border-radius:1px;background:var(--txt);opacity:.8}
.evt{font-size:calc(.72rem*var(--ts,1));font-weight:650;color:var(--txt);white-space:nowrap;font-variant-numeric:tabular-nums}
@media (prefers-reduced-motion:reduce){.cons.evon .evb .f:after{animation:none}}
.c-sec{margin-left:auto;padding-left:6px;font-size:calc(.72rem*var(--ts,1));color:rgb(var(--mut));white-space:nowrap;font-variant-numeric:tabular-nums}
footer{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,max(118px,calc(118px*var(--ts,1)))),1fr));grid-gap:10px;gap:10px;margin-top:20px;padding-top:18px;border-top:1px solid var(--stroke);position:relative}
.stat{display:flex;flex-direction:column;padding:11px 13px;border-radius:15px;background:linear-gradient(150deg,rgba(var(--c,var(--ov)),.11),rgba(var(--c,var(--ov)),.015) 62%);border:1px solid rgba(var(--c,var(--ov)),.2)}
.stat span{font-size:calc(.62rem*var(--ts,1));color:rgb(var(--mut));text-transform:uppercase;letter-spacing:.09em;font-weight:650;display:flex;align-items:center;margin-bottom:5px}
.stat span i{flex:none;width:6px;height:6px;border-radius:50%;background:rgb(var(--c));margin-right:6px}
.stat span{min-width:0;overflow-wrap:anywhere;-webkit-hyphens:auto;hyphens:auto}
.stat.fc{cursor:pointer}
.stat.fc span i{background:none;box-shadow:inset 0 0 0 1.5px rgb(var(--c))}
.stat b{font-size:calc(1.1rem*var(--ts,1));font-variant-numeric:tabular-nums;font-weight:700;margin-top:auto}
.stat small{color:rgb(var(--mut));font-weight:500;font-size:.65em;margin-left:3px}
.groups{position:relative;z-index:1;display:grid;grid-gap:10px;gap:10px;margin-top:54px}
.grp{position:relative;padding:10px 10px 8px;border-radius:17px;background:linear-gradient(160deg,rgba(var(--ov),.06),rgba(var(--ov),.012)),var(--panel);border:1px solid var(--stroke);transition:border-color .5s,box-shadow .5s,opacity .5s;min-width:0}
.grp.on{border-color:rgba(var(--c),.6);box-shadow:0 0 22px -8px rgba(var(--c),.45)}
.grp:not(.on){opacity:.6}
.g-hd{display:flex;align-items:center;min-width:0}
.grp .ico{width:26px;height:26px;border-radius:9px;margin-right:7px}
.grp .ico ha-icon{--mdc-icon-size:15px}
.grp .lbl{font-size:calc(.6rem*var(--ts,1));color:rgb(var(--mut));text-transform:uppercase;letter-spacing:.08em;font-weight:700}
.grp .val{margin-top:7px}
.grp .num{font-size:calc(1.25rem*var(--vs,1))}.grp .unit{font-size:calc(.68rem*var(--vs,1));margin-left:3px}
.grp.on .num{color:rgb(var(--c));text-shadow:none}
.its{margin-top:6px;border-top:1px solid rgba(var(--ov),.06);padding-top:4px;display:flex;flex-direction:column}
.it{display:flex;align-items:center;font-size:calc(.64rem*var(--ts,1));color:rgb(var(--mut));line-height:1.8;min-width:0;cursor:pointer}
.it i{flex:none;width:5px;height:5px;border-radius:50%;background:rgba(var(--ov),.2);margin-right:5px;transition:background .4s,box-shadow .4s}
.it.on i{background:rgb(var(--c));box-shadow:0 0 0 1px rgba(var(--c),.35)}
.it.on{color:var(--txt)}
.it .in{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.it b{flex:none;margin-left:4px;color:var(--txt);font-weight:600;font-variant-numeric:tabular-nums}
.it.off{display:none}
.grp.rest .it{cursor:default}
.grp.rest .ico{background:rgba(var(--ov),.06)}
/* Tablet / Wandpanel */
.wide{padding:26px 30px}
.wide header{margin-bottom:26px}
.wide .title{font-size:calc(1.25rem*var(--ts,1))}
.wide .pill{font-size:calc(.85rem*var(--ts,1));padding:8px 14px}
.wide .layout{grid-template-columns:1fr minmax(260px,1.1fr) 1fr;gap:28px 56px}
.wide .node{padding:20px 22px;border-radius:26px}
.wide .n-top{font-size:calc(.8rem*var(--ts,1))}
.wide .ico{width:40px;height:40px;border-radius:13px}
.wide .ico ha-icon{--mdc-icon-size:22px}
.wide .num{font-size:calc(2.6rem*var(--vs,1))}
.wide .unit{font-size:calc(1rem*var(--vs,1))}
.wide .sub{font-size:calc(.86rem*var(--ts,1))}
.wide .soc-row{font-size:calc(.86rem*var(--ts,1))}
.wide .tag{font-size:calc(.72rem*var(--ts,1));padding:4px 11px}
.wide .hub{max-width:300px}
.wide .core .num{font-size:calc(2.8rem*var(--vs,1)*var(--hs,1))}
.wide .core .hico{width:62px;height:62px;border-radius:19px}
.wide .core .hico ha-icon{--mdc-icon-size:40px}
.hub-cost{margin-top:4px;font-size:calc(.74rem*var(--ts,1));font-weight:650;color:rgb(var(--mut));font-variant-numeric:tabular-nums}.hub-cost:empty{display:none}
.cmp .hub-cost{display:none}
.wide .hub-lbl{font-size:calc(.72rem*var(--ts,1)*var(--hls,1))}
.wide .mix{font-size:calc(.82rem*var(--ts,1)*var(--hps,1))}
.wide .consumers{grid-template-columns:repeat(auto-fit,minmax(max(200px,calc(200px*var(--ts,1))),max(260px,calc(260px*var(--ts,1)))));gap:14px;margin-top:60px}
.wide .cons{padding:14px 16px;border-radius:20px}
.wide .cons .num{font-size:calc(1.35rem*var(--vs,1))}
.wide .cons .lbl{font-size:calc(.72rem*var(--ts,1))}
.wide .groups{gap:12px;margin-top:60px}
.wide .grp{padding:12px 12px 9px;border-radius:19px}
.wide .grp .num{font-size:calc(1.5rem*var(--vs,1))}
.wide .grp .lbl{font-size:calc(.66rem*var(--ts,1))}
.wide .it{font-size:calc(.72rem*var(--ts,1))}
.wide .stat b{font-size:calc(1.35rem*var(--ts,1))}
.wide .stat span{font-size:calc(.7rem*var(--ts,1))}
/* groups_lines: sammel: eine Linie zum ganzen Verbraucherbereich */
.sam-on .mix{order:-1;margin:0 0 12px}
/* Klassische Ansicht: Legende über dem Ring, dort kommt keine Linie an (unten laufen die Linien zu den Verbrauchern, auf dem Handy zu Solar, Netz und Batterie) */
.wrap:not(.s3d) .mix{order:-1;margin:0 0 12px}
.sambox{position:relative;z-index:1;margin-top:46px;padding:30px 12px 12px;border:1px solid var(--stroke);border-radius:26px;background:rgba(var(--ov),.018)}
.wrap .sambox .consumers,.wrap .sambox .groups{margin-top:0}
.wrap .sambox .consumers+.groups{margin-top:12px}
.sam{position:absolute;top:0;left:50%;transform:translate(-50%,-50%);display:flex;align-items:center;gap:9px;padding:7px 16px;border-radius:999px;background:var(--panel);border:1px solid var(--stroke);white-space:nowrap;z-index:2;transition:border-color .5s,box-shadow .5s}

.sam.on{background:linear-gradient(150deg,rgba(var(--home),.2),rgba(var(--home),.05) 62%),var(--panel);border-color:rgba(var(--home),.6);box-shadow:0 0 0 1px rgba(var(--home),.3)}
.sam-t{font-size:.68rem;letter-spacing:.1em;text-transform:uppercase;color:rgb(var(--mut));font-weight:650}
.sam-w{font-size:1rem;font-weight:700;font-variant-numeric:tabular-nums;color:var(--txt)}
/* Verbraucher-Kacheln decken die Linien ab, die dahinter zum Haus laufen */
.cons{background:linear-gradient(var(--glass),var(--glass)),var(--bg0)}
/* #95 (PV-Joe): laufende Verbraucher farbig schattiert wie die Tageskacheln darunter */
.cons.on{background:linear-gradient(150deg,rgba(var(--c),.16),rgba(var(--c),.03) 62%),linear-gradient(var(--glass),var(--glass)),var(--bg0)}
/* size: gross (je Verbraucher): breite, hervorgehobene Kachel mit grosser Zahl, z. B. Waermepumpe oder Wallbox */
.cons.big{grid-column:span 2;padding:18px 20px;border-radius:22px}
.cons.big .ico{transform:scale(1.4);margin:0 20px 0 6px}
.cons.big .lbl{font-size:calc(.95rem*var(--ts,1));margin-bottom:6px;white-space:normal}
.cons.big .c-sec{font-size:calc(1.1rem*var(--ts,1))}
.cons.big .num{font-size:calc(1.95rem*var(--vs,1))}
.cons.big .unit{font-size:calc(.95rem*var(--vs,1));margin-left:5px}
.wide .cons.big{padding:22px 26px;border-radius:26px}
.wide .cons.big .num{font-size:calc(2.5rem*var(--vs,1))}
.wide .cons.big .unit{font-size:calc(1.1rem*var(--vs,1))}
.wide .cons.big .lbl{font-size:calc(1.05rem*var(--ts,1))}
.wide .cons.big .c-sec{font-size:calc(1.2rem*var(--ts,1))}
/* size: mittel (je Verbraucher): eine Spalte breit, aber mit groesserer Zahl und groesserem Namen */
.cons.mid{padding:14px 16px;border-radius:20px}
.cons.mid .ico{transform:scale(1.2);margin:0 14px 0 4px}
.cons.mid .lbl{font-size:calc(.82rem*var(--ts,1));white-space:normal}
.cons.mid .c-sec{font-size:calc(.95rem*var(--ts,1))}
.cons.mid .num{font-size:calc(1.7rem*var(--vs,1))}
.cons.mid .unit{font-size:calc(.85rem*var(--vs,1))}
.wide .cons.mid{padding:16px 20px;border-radius:22px}
.wide .cons.mid .num{font-size:calc(2rem*var(--vs,1))}
.wide .cons.mid .lbl{font-size:calc(.9rem*var(--ts,1))}
.cmp .cons.mid{padding:8px 10px;border-radius:14px}
.cmp .cons.mid .ico{transform:none;margin:0 10px 0 0}
.cmp .cons.mid .num{font-size:calc(1rem*var(--vs,1))}
.cmp .cons.mid .lbl{font-size:calc(.64rem*var(--ts,1))}
.consumers.hm{grid-template-columns:repeat(auto-fit,minmax(min(100%,max(190px,calc(190px*var(--ts,1)))),max(300px,calc(300px*var(--ts,1)))))}
.wide .consumers.hm{grid-template-columns:repeat(auto-fit,minmax(min(100%,max(250px,calc(250px*var(--ts,1)))),max(340px,calc(340px*var(--ts,1)))))}
.narrow .consumers.hm{grid-template-columns:repeat(auto-fit,minmax(130px,1fr))}
.wrap.cmp .consumers.hm{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))!important}
.narrow .cons.big,.cmp .cons.big{grid-column:auto}
.narrow .cons.big .num{font-size:calc(1.6rem*var(--vs,1))}
.cmp .cons.big{padding:10px 12px}
.cmp .cons.big .num{font-size:calc(1.2rem*var(--vs,1))}
.cmp .cons.big .ico{transform:none;margin:0 10px 0 0}
/* extra / alarm (optional, je Kachel): frei waehlbare Zusatzwerte und ein Alarm, z. B. Spannung, Strom, Temperatur eines Wechselrichters */
.xt{margin-top:10px;font-size:calc(.74rem*var(--ts,1));color:rgb(var(--mut))}
.wide .xt{font-size:calc(.86rem*var(--ts,1))}
.xr{display:flex;justify-content:space-between;align-items:baseline;gap:10px;padding:3px 0;cursor:pointer;min-width:0}
/* #95 (PV-Joe): gleiche Zeilenabstände in allen Kacheln wie in der Solar-Kachel. Nur der erste Block unter dem Wert behält seinen Abstand */
.wrap:not(.cmp) .xr{padding:0;line-height:1.55}
.wrap:not(.cmp) .soc-row{line-height:1.55}
.wrap:not(.cmp) .socbox+.sub,.wrap:not(.cmp) .sub+.socbox .soc-row,.wrap:not(.cmp) .sub+.xt,.wrap:not(.cmp) .socbox+.xt{margin-top:0}
.xr .xl{display:flex;align-items:center;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.xr .xl ha-icon{--mdc-icon-size:calc(14px*var(--ts,1));margin-right:5px;flex:none}
.xr b{color:var(--txt);font-weight:650;font-variant-numeric:tabular-nums;white-space:nowrap}
.xr.warn b{color:rgb(var(--pv))}
.cfgw{margin-top:8px;padding:6px 9px;border-radius:10px;font-size:calc(.7rem*var(--ts,1));line-height:1.35;color:var(--txt);background:rgba(var(--pv),.14);border:1px solid rgba(var(--pv),.45)}
.xa{display:flex;align-items:center;margin-bottom:6px;padding:5px 10px;border-radius:999px;font-size:calc(.7rem*var(--ts,1));font-weight:700;letter-spacing:.04em;color:rgb(var(--imp));background:rgba(var(--imp),.14);border:1px solid rgba(var(--imp),.5);cursor:pointer;width:fit-content;max-width:100%;box-sizing:border-box}
.xa[hidden]{display:none}
.xa:before{content:'';flex:none;width:7px;height:7px;border-radius:50%;background:rgb(var(--imp));margin-right:7px}
.node.alarm{border-color:rgba(var(--imp),.75)!important;box-shadow:0 0 0 1px rgba(var(--imp),.4)!important}
.cmp .xt .xr{display:none}
.cmp .xt{margin-top:6px}
/* why (optional): "?" an der Netz-Kachel, Fenster erklaert Netzbezug oder Einspeisung in Klartext */
.why{position:relative;flex:none;margin-left:auto;width:1.9em;height:1.9em;box-sizing:border-box;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:1em;letter-spacing:0;text-transform:none;color:rgb(var(--home));background:rgba(var(--home),.14);border:1px solid rgba(var(--home),.5);cursor:pointer;-webkit-tap-highlight-color:transparent;outline:none}
.why:focus-visible{box-shadow:0 0 0 2px rgba(var(--home),.7)}
.has-why .n-top .lbl{min-width:0;margin-right:8px}
.why:hover{background:rgba(var(--home),.26)}
.why:before{content:'';position:absolute;top:-8px;left:-8px;right:-8px;bottom:-8px}

.wdlg{padding:0;width:min(92vw,470px);max-height:84vh;border-radius:24px;border:1px solid rgba(var(--home),.5);box-shadow:0 0 0 1px rgba(var(--home),.25),0 24px 60px rgba(0,0,0,.5);background:linear-gradient(160deg,rgba(var(--ov),.06),rgba(var(--ov),.012)),var(--panel);color:var(--txt);font-family:inherit}
.wdlg::backdrop{background:rgba(0,0,0,.55)}
.wdlg .wb{padding:6px 18px 18px;overflow:auto;max-height:calc(84vh - 70px)}
.wdlg .wsub{font-size:.8rem;color:rgb(var(--mut));margin:6px 0 10px;line-height:1.45}
.wr{display:flex;align-items:center;gap:10px;margin:8px 0;font-size:.9rem}
.wr .wn{width:36%;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wr .wn small{display:block;font-size:.72rem;color:rgb(var(--mut));overflow:hidden;text-overflow:ellipsis}
.wr .wbar{flex:1;height:8px;border-radius:5px;background:rgba(var(--ov),.1);overflow:hidden}
.wr .wbar i{display:block;height:100%;border-radius:5px}
.wr .wv{width:78px;text-align:right;font-weight:650;font-variant-numeric:tabular-nums;white-space:nowrap}
.wh{margin-top:14px;padding-top:11px;border-top:1px solid var(--stroke)}
.wh b{display:block;font-size:.72rem;letter-spacing:.06em;text-transform:uppercase;color:rgb(var(--home));margin-bottom:3px}
.wh span{font-size:.88rem;line-height:1.5;color:var(--txt)}
.wh.tip b{color:rgb(var(--exp))}
/* text_size: gross | sehr_gross vergrößert die kleinen Texte (Tablet, Handy). Eine Zahl (z. B. 2) vergrößert zusätzlich die Zahlen in den Kacheln */
.ts-l{--ts:1.25}
.ts-xl{--ts:1.5}
.ts-l .soc-row b,.ts-xl .soc-row b,.ts-l .sub .sr b,.ts-xl .sub .sr b,.ts-l .xr b,.ts-xl .xr b{font-size:1.15em}
.ts-l .cons .lbl,.ts-xl .cons .lbl{white-space:normal;overflow-wrap:anywhere}
/* Smartphone */
.narrow{padding:16px}
.narrow header{margin-bottom:14px;row-gap:8px}
.narrow header .title{flex:1 0 100%;margin-right:0}
.narrow header .pill.pd{flex:1 1 0;min-width:0;text-align:center;margin-left:0;white-space:nowrap}
.narrow header .pill.pd+.pill.pd{margin-left:8px}
.narrow .sky{margin-top:4px}
.narrow .layout{grid-template-columns:1fr 1fr;grid-template-areas:"hub hub" "pv bat" "grid bat";gap:16px 14px}
.narrow .layout.has-pv2{grid-template-areas:"hub hub" "pv bat" "pv2 bat" "grid bat"}
.narrow .layout.gr{grid-template-areas:"hub hub" "pv grid"}
.narrow .layout.gr.has-pv2{grid-template-areas:"hub hub" "pv grid" "pv2 grid"}
.narrow .layout.gr.gr-bat{grid-template-areas:"hub hub" "pv grid" "pv bat"}
.narrow .layout.gr.gr-bat.has-pv2{grid-template-areas:"hub hub" "pv grid" "pv2 bat"}
/* pv_to_battery: direkt auf dem Handy: Solar und Netz nebeneinander, der Speicher darunter (Solar fließt senkrecht in ihn) */
.narrow .layout.via-bat{grid-template-areas:"hub hub" "pv grid" "bat bat";row-gap:34px}
.narrow .layout.via-bat.has-pv2{grid-template-areas:"hub hub" "pv pv2" "bat bat" "grid grid"}
.narrow .via-bat .mix{order:-1;margin:0 0 12px}
.narrow .hub{max-width:210px}
.narrow .num{font-size:calc(1.5rem*var(--vs,1))}
.narrow .core .num{font-size:calc(1.8rem*var(--vs,1)*var(--hs,1))}
.narrow .core .hico{width:40px;height:40px;border-radius:13px}
.narrow .core .hico ha-icon{--mdc-icon-size:26px}
.narrow .groups{margin-top:26px}
.narrow .groups:not(.gc-fixed){grid-template-columns:repeat(3,minmax(0,1fr))!important}
/* groups_columns: breite Gruppen verteilen ihre Einträge auf mehrere Spalten */
.groups.gc-fixed .its{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));column-gap:16px}
.narrow .consumers{margin-top:26px;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));justify-content:stretch}
/* #119: hoechstens zwei Verbraucher nebeneinander. Die Klasse setzt _fit, wenn die Karte am Handy schon am kleinsten Massstab ist: dann wird nichts anderes kleiner, nur die Kacheln werden lesbar */
.s3d .node.d3slim{grid-template-columns:minmax(0,96px) minmax(0,1fr)}
.s3d.cmp .node.d3slim{grid-template-columns:52px minmax(0,1fr)}
.narrow.c2 .consumers{grid-template-columns:repeat(auto-fit,minmax(max(130px,calc(50% - 8px)),1fr))}
/* compact: Kurzansicht fürs Handy, alles Wichtige auf einen Blick (Erzeuger neben dem Ring, Gruppen ohne Geräteliste) */
.cmp{padding:14px}
.cmp header{margin-bottom:10px}
.cmp .pill{font-size:calc(.66rem*var(--ts,1));padding:4px 9px}
.cmp .banner.show{padding:9px 12px;margin-bottom:12px}
.cmp .b-ico{width:34px;height:34px;border-radius:11px;margin-right:10px}
.cmp .b-ico ha-icon{--mdc-icon-size:20px}
.cmp .b-title{font-size:.92rem}
.wrap.cmp .layout{grid-template-columns:1fr minmax(88px,.8fr) 1fr;grid-template-areas:"pv hub bat" "grid hub bat";gap:10px 12px}
.wrap.cmp .layout.has-pv2{grid-template-areas:"pv hub bat" "pv2 hub bat" "grid hub bat"}
.wrap.cmp .layout.pv2r{grid-template-areas:"pv hub pv2" "grid hub bat"}
.wrap.cmp .layout.pv2r.pv2r-nobat{grid-template-areas:"pv hub pv2" "grid hub pv2"}
.wrap.cmp .layout.via-bat{grid-template-areas:"pv hub grid" "bat hub grid"}
.wrap.cmp .layout.via-bat.has-pv2{grid-template-areas:"pv2 hub grid" "pv hub grid" "bat hub grid"}
.wrap.cmp .layout.via-bat.pv2r{grid-template-areas:"pv hub pv2" "bat hub grid"}
.wrap.cmp .layout.gr{grid-template-areas:"pv hub grid"}
.wrap.cmp .layout.gr.has-pv2{grid-template-areas:"pv hub grid" "pv2 hub grid"}
.wrap.cmp .layout.gr.gr-bat{grid-template-areas:"pv hub grid" "pv hub bat"}
.wrap.cmp .layout.gr.gr-bat.has-pv2{grid-template-areas:"pv hub grid" "pv2 hub bat"}
.wrap.cmp .layout.gr.pv2r{grid-template-areas:"pv hub pv2" "pv hub grid"}
.wrap.cmp .layout.gr.gr-bat.pv2r{grid-template-areas:"pv hub pv2" "bat hub grid"}
.trend{margin:0 0 14px;padding:12px 14px 8px;border-radius:18px;background:linear-gradient(160deg,rgba(var(--ov),.05),rgba(var(--ov),.012)),var(--panel);border:1px solid var(--stroke)}
.trend[hidden]{display:none}
.pchart{margin:0 0 14px;padding:11px 14px 8px;border-radius:18px;background:linear-gradient(160deg,rgba(var(--ov),.05),rgba(var(--ov),.012)),var(--panel);border:1px solid var(--stroke)}
.pchart[hidden]{display:none}
.pc-h{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 12px;margin-bottom:8px;font-size:calc(.72rem*var(--ts,1));color:rgb(var(--mut))}
.pc-h>span:first-child{color:var(--txt);font-weight:650}
.pc-h b{color:var(--txt);font-weight:700}
.pc-bars{display:flex;align-items:flex-end;gap:2px;height:56px}
.pc-bars .pb{flex:1 1 0;min-width:0;border-radius:3px 3px 0 0;background:linear-gradient(180deg,rgb(var(--c)),rgba(var(--c),.45))}
.pc-bars .pb.past{opacity:.4}
.pc-bars .pb.cur{outline:2px solid var(--txt);outline-offset:1px}
.pc-bars .pb.sep,.pc-lab span.sep{margin-left:6px}
.pc-lab{display:flex;gap:2px;margin-top:5px;font-size:calc(.62rem*var(--ts,1));color:rgb(var(--mut));font-variant-numeric:tabular-nums}
.pc-bars.q15,.pc-lab.q15{gap:1px}.pc-bars.q15 .pb{border-radius:2px 2px 0 0}.pc-bars.q15 .pb.cur{outline-width:1.5px;outline-offset:0}.pc-bars.q15 .pb.sep,.pc-lab.q15 span.sep{margin-left:5px}
.pc-lab span{flex:1 1 0;min-width:0;text-align:center;white-space:nowrap;overflow:visible}
.pc-lab span.sep{text-align:left}
.tr-h{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 12px;font-size:calc(.72rem*var(--ts,1));color:rgb(var(--mut))}
.tr-h b{color:var(--txt);font-weight:650}
.tr-leg{display:flex;flex-wrap:wrap;gap:4px 12px}
.tr-leg span{display:inline-flex;align-items:center;gap:5px}
.tr-leg i{width:11px;height:3px;border-radius:2px;background:rgb(var(--c))}
.tr-leg i.a{width:8px;height:8px;background:rgba(var(--c),.5)}
.tr-c{position:relative;height:calc(96px*var(--ts,1));margin-top:10px}
/* #126 (Moosbueffel): Werte an der Mausposition bzw. beim Antippen */
.tr-w{position:relative;touch-action:pan-y}
.tr-cur{position:absolute;top:10px;bottom:0;width:1px;margin-left:-.5px;background:rgba(var(--ov),.45);pointer-events:none}
.tr-tip{position:absolute;bottom:calc(100% - 4px);z-index:5;padding:5px 10px;border-radius:10px;background:var(--panel);border:1px solid rgba(var(--ov),.18);box-shadow:0 6px 18px rgba(0,0,0,.35);color:var(--txt);font-size:calc(.72rem*var(--ts,1));font-weight:600;line-height:1.4;white-space:nowrap;pointer-events:none;font-variant-numeric:tabular-nums}
.tr-tip i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:5px;background:rgb(var(--c))}
.tr-cur[hidden],.tr-tip[hidden]{display:none}
.tr-c svg{position:absolute;top:0;left:0;width:100%;height:100%;overflow:visible}
.tr-g{stroke:rgba(var(--ov),.07);stroke-width:1;vector-effect:non-scaling-stroke}.tr-g.b{stroke:rgba(var(--ov),.14)}
.tr-l{fill:none;stroke-width:2;stroke-linejoin:round;vector-effect:non-scaling-stroke}
.tr-y{position:absolute;left:2px;top:-2px;font-size:calc(.6rem*var(--ts,1));color:rgb(var(--mut))}
.tr-dot{position:absolute;width:7px;height:7px;margin:-3.5px 0 0 -3.5px;border-radius:50%;background:rgb(var(--c));box-shadow:0 0 0 2px rgba(var(--c),.25)}
.tr-x{display:flex;justify-content:space-between;margin-top:5px;font-size:calc(.6rem*var(--ts,1));color:rgb(var(--mut));font-variant-numeric:tabular-nums}
.cmp .trend{display:none}
.cmp .node{padding:10px 11px;border-radius:17px}
.cmp .n-top{font-size:calc(.58rem*var(--ts,1));letter-spacing:.06em}
.cmp .ico{width:24px;height:24px;border-radius:8px;margin-right:6px}
.cmp .ico ha-icon{--mdc-icon-size:14px}
.cmp .val{margin-top:7px}
.cmp .num{font-size:calc(1.2rem*var(--vs,1))}
.cmp .unit{font-size:calc(.68rem*var(--vs,1));margin-left:3px}
.cmp .tag{margin-top:6px;font-size:calc(.54rem*var(--ts,1));padding:2px 7px}
.ts-l .cmp .tag,.ts-xl .cmp .tag,.ts-l.cmp .tag,.ts-xl.cmp .tag{letter-spacing:.02em;max-width:100%;box-sizing:border-box}
/* #194: Schmale Handys (Karte ab etwa 300 px), 3D-Kurzansicht: Kacheln mit Bild über dem Text nutzen mehr Breite, damit Wert und Beschriftung wie „Einspeisung“ im Rahmen bleiben */
.s3d.cmp.narrow .node.d3tall{padding-left:7px;padding-right:7px}
.s3d.cmp.narrow .node.d3tall .tag{letter-spacing:.02em;padding-left:5px;padding-right:5px;max-width:100%;box-sizing:border-box}
.cmp .soc{margin-top:8px;height:7px}
.cmp .soc-row{margin-top:4px;font-size:calc(.66rem*var(--ts,1))}
/* #95 (PV-Joe): die Prognosezeile (compact_forecast) so groß wie die Werte der anderen Kacheln */
.cmp .sub.fco{margin-top:4px;font-size:calc(.66rem*var(--ts,1))}
.cmp:not(.cmpd) .sub:not(.fco),.cmp:not(.cmpd) .soc-row span,.cmp .mix,.cmp .hub-lbl,.cmp .b-sub,.cmp .b-chips,.wrap.cmp .groups .its,.cmp:not(.cmpd) .c-sec{display:none}
/* compact: info (ab Tablet): Kurzansicht mit allen Zeilen in den Kacheln und groesseren Zahlen */
.wrap.cmpd .num,.wrap.cmpd .core .num{font-size:calc(1.7rem*var(--vs,1))}
.wrap.cmpd .cons .num{font-size:calc(1.2rem*var(--vs,1))}
.wrap.cmpd .grp .num{font-size:calc(1.3rem*var(--vs,1))}
.wrap.cmpd .n-top{font-size:calc(.62rem*var(--ts,1))}
.wrap.cmpd .sub,.wrap.cmpd .sub *,.wrap.cmpd .soc-row,.wrap.cmpd .soc-row *{font-size:calc(.66rem*var(--ts,1))}
.wrap.cmpd .sub{margin-top:5px;line-height:1.4}
.cmp .hub{max-width:130px}
.wrap.cmp .bats{gap:10px 0}
.cmp .core .hico{width:24px;height:24px;border-radius:8px;margin-bottom:2px}
.cmp .core .hico ha-icon{--mdc-icon-size:16px}
.cmp .core .num{font-size:calc(1.1rem*var(--vs,1)*var(--hs,1))}
.cmp .sambox{margin-top:30px;padding:24px 8px 8px;border-radius:20px}
.cmp .sam{padding:5px 12px}
.wrap.cmp .consumers,.wrap.cmp .groups{grid-template-columns:repeat(auto-fit,minmax(150px,1fr))!important;gap:8px;justify-content:stretch}
.cmp .cons{padding:8px 10px;border-radius:14px}
.cmp .cons .num{font-size:calc(1rem*var(--vs,1))}
.cmp .grp{padding:8px 10px;border-radius:14px}
.grp.limited,.cmp .grp:not(.rest){cursor:pointer}
.grp.limited .g-hd:after,.cmp .grp:not(.rest) .g-hd:after{content:'›';margin-left:auto;padding-left:6px;color:rgb(var(--mut));font-size:1.1rem;line-height:1}
/* Kurzansicht: Tipp auf eine Gruppe öffnet ein Fenster mit allen Geräten */
.gdlg{padding:0;width:min(92vw,440px);max-height:80vh;border-radius:24px;border:1px solid rgba(var(--c),.5);box-shadow:0 0 0 1px rgba(var(--c),.25),0 24px 60px rgba(0,0,0,.5);background:linear-gradient(160deg,rgba(var(--ov),.06),rgba(var(--ov),.012)),var(--panel);color:var(--txt);font-family:Inter,var(--ha-font-family-body,system-ui),sans-serif;overflow:hidden}
.gdlg::backdrop{background:rgba(0,0,0,.55)}
.d-hd{display:flex;align-items:center;padding:16px 16px 14px 18px;border-bottom:1px solid var(--stroke)}
.d-name{flex:1;min-width:0;font-weight:700;font-size:1.05rem;overflow-wrap:anywhere}
.d-sum{margin-left:10px;font-size:1.35rem;font-weight:750;color:rgb(var(--c));font-variant-numeric:tabular-nums;white-space:nowrap}
.d-x{margin-left:12px;flex:none;width:36px;height:36px;border-radius:50%;border:1px solid var(--stroke);background:rgba(var(--ov),.06);color:var(--txt);font-size:1.2rem;line-height:1;cursor:pointer}
.d-its{padding:8px 10px 14px;overflow:auto;max-height:calc(80vh - 72px);display:flex;flex-direction:column}
.d-it{display:flex;align-items:center;padding:11px 8px;border-radius:12px;font-size:.95rem;color:rgb(var(--mut));cursor:pointer}
.d-it:active{background:rgba(var(--ov),.07)}
.d-it i{flex:none;width:8px;height:8px;border-radius:50%;background:rgba(var(--ov),.2);margin-right:10px}
.d-it.on{color:var(--txt)}
.d-it.on i{background:rgb(var(--c));box-shadow:0 0 0 2px rgba(var(--c),.3)}
.d-it .in{flex:1;min-width:0;overflow-wrap:anywhere}
.d-it b{margin-left:12px;color:var(--txt);font-weight:650;font-variant-numeric:tabular-nums;white-space:nowrap}
.cmp .grp .val{margin-top:4px}
.cmp .grp .num{font-size:calc(1.05rem*var(--vs,1))}
.cmp footer{grid-template-columns:repeat(auto-fit,minmax(95px,1fr));gap:6px;margin-top:12px;padding-top:12px}
footer:empty{display:none}
.cmp .stat{padding:7px 8px;border-radius:12px}
.cmp .stat span{font-size:calc(.52rem*var(--ts,1));letter-spacing:.05em;margin-bottom:3px}
.cmp .stat b{font-size:calc(.9rem*var(--ts,1))}
.ico.logo,.grp .ico.logo{width:auto;height:auto;min-width:0;background:none;box-shadow:none;border-radius:6px}
.ico.logo img{display:block;height:28px;max-width:96px;object-fit:contain;border-radius:5px}
.cons .ico.logo img{height:30px;max-width:80px}
/* animations: always (oder immer) animiert auch bei "Bewegung reduzieren" am Gerät */
@media (prefers-reduced-motion:reduce){.wrap:not(.anim-on) .flow,.wrap:not(.anim-on) .orbit,.wrap:not(.anim-on) .node.on:after,.wrap:not(.anim-on) .live:after,.wrap:not(.anim-on) .cons.on .ico:after,.wrap:not(.anim-on) .grp.on .ico:after{animation-duration:0s!important}}
.anim-off .flow,.anim-off .orbit,.anim-off .node.on:after,.anim-off .live:after,.anim-off .cons.on .ico:after,.anim-off .grp.on .ico:after{animation-duration:0s!important}
.ec-paused,.ec-paused *,.ec-paused *::before,.ec-paused *::after{animation-play-state:paused!important}
`;

class EnergyCockpitFlowCard extends HTMLElement {
  constructor() {
    super();
    this._dec = {};
    this._tw = {};
    this._raf = null;
    this.attachShadow({ mode: 'open' });
  }
  static getStubConfig(hass) {
    // Erste passende Entitäten vorschlagen, damit die Karte nach dem Hinzufügen etwas zeigt
    const ids = hass && hass.states ? Object.keys(hass.states) : [];
    const find = (re) => ids.find((i) => re.test(i)) || '';
    // Bewusst leer: Die Karte startet im Einrichtungsassistenten, der Sensoren vorschlägt und den aktuellen Wert zeigt
    void find; void ids;
    return {};
  }
  static getConfigElement() { return document.createElement('energy-cockpit-flow-card-editor'); }
  setConfig(config) {
    WD.applyTheme(this, config, this._hass);
    // Hybridmodus vor der Normalisierung der alten AC-Konfiguration erkennen.
    const hybrid = !!config && Object.prototype.hasOwnProperty.call(config, 'inverter');
    if (hybrid || this._hybrid) {
      if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; }
      clearTimeout(this._fitT); clearTimeout(this._bFit);
      this._tw = {}; this._links = []; this._mode = null; this._cmp = false;
      this._scale = null; this._forceFit = true; this._hyMode = null;
    }
    this._hybrid = hybrid;
    this._hyConfig = hybrid ? JSON.parse(JSON.stringify(config)) : null;
    if (hybrid) {
      const native = WD.flowHybridUI.nativeConfig(this._hyConfig);
      if (!native) {
        this._c = this._hyConfig;
        this._s3d = false;
        this._dec = WD.decOf(this._c);
        this._build();
        return;
      }
      config = native;
    }
    const gridSet = (g) => !!(g && (g.entity || g.power_import || g.power_export));
    if (!config || (!hybrid && ((!config.pv || !config.pv.entity) && !gridSet(config.grid)))) {
      // Noch nicht eingerichtet: Hinweisfläche statt Fehlermeldung, der Assistent im Editor hilft weiter
      this._c = null;
      WD.setupHint(this, 'flow', config || null);
      return;
    }
    this._c = JSON.parse(JSON.stringify(config));
    // grid.power_import / grid.power_export (optional, #111): zwei Sensoren statt einem mit Vorzeichen. Die Karte rechnet Bezug minus Einspeisung.
    // Für Tippen (Verlauf) und alle Stellen, die nur nach grid.entity fragen, gilt der Bezugssensor als Netz-Sensor
    const gc = this._c.grid;
    if (gc && typeof gc === 'object' && !gc.entity && (gc.power_import || gc.power_export)) { gc._split = true; gc.entity = gc.power_import || gc.power_export; }
    this._dec = WD.decOf(this._c);
    // consumer_groups_sort: leistung (#24): Geräte einer Gruppe nach aktueller Leistung, aktive oben. Reihenfolge je Gruppe merken
    this._gSort = this._c.consumer_groups_sort === 'leistung' || this._c.consumer_groups_sort === 'power';
    this._gOrd = {}; this._gSortT = 0;
    this._dTot = null; this._dTotV = null; this._dLoaded = 0; this._dErr = false;
    // Listen können als Array oder als Objekt {0:…, 1:…} vorliegen (so speichert sie das Formular von Home Assistant)
    const arr = (v) => (Array.isArray(v) ? v : (v && typeof v === 'object' ? Object.keys(v).sort((a, b) => a - b).map((k) => v[k]) : []));
    const used = (x) => x && (x.entity || x.secondary);
    // Speicher: batteries (Liste) hat Vorrang, sonst der einzelne Eintrag battery
    const usedB = (b) => b && (b.power || b.power_charge || b.power_discharge || b.soc);
    // battery ist der erste Speicher, batteries enthält die weiteren (ohne battery: batteries allein)
    const more = arr(this._c.batteries).filter(usedB);
    const first = this._c.battery;
    const bl = more.length ? (usedB(first) ? [first].concat(more) : more) : (first ? [first] : []);
    this._c.batteries = bl;
    // pv.strings und pv2.strings (#101): Lücken aus dem Editor (leere Einträge) fallen weg, die Liste darf auch als Objekt {0:…} vorliegen
    ['pv', 'pv2'].forEach((k) => { const o = this._c[k]; if (o && typeof o === 'object' && o.strings !== undefined) this._c[k] = Object.assign({}, o, { strings: arr(o.strings).filter(used) }); });
    if (bl.length) this._c.battery = bl[0];
    // pv_to_battery: direkt (Speicher vor dem Wechselrichter, z. B. Marstek B2500): nur mit PV-Sensor und Ausgangsleistung des ersten Speichers
    const vb = this._c.pv_to_battery;
    this._via = (vb === 'direkt' || vb === true) && !!(this._c.pv && this._c.pv.entity) && !!(bl[0] && bl[0].power_out);
    this._viaMiss = (vb === 'direkt' || vb === true) && !!(this._c.pv && this._c.pv.entity) && !!bl[0] && !bl[0].power_out;
    // pv2.to_battery: Nummer des Speichers, durch den PV 2 läuft (1 = battery, 2 = erster Eintrag unter batteries, …), z. B. Anker SOLIX Solarbank mit eigenen Modulen
    // und AC-Ladung aus dem Haus (power_in). Der Speicher braucht power_out (AC-Abgabe ins Haus) und gilt als hinter dem Zähler
    const tb = parseInt(this._c.pv2 && this._c.pv2.to_battery, 10);
    this._via2 = this._c.pv2 && this._c.pv2.entity && tb >= 1 && bl[tb - 1] && bl[tb - 1].power_out && !(this._via && tb === 1) ? tb - 1 : -1;
    if (this._via2 >= 0) bl[this._via2].behind_meter = true;
    this._s3d = this._c.style === '3d';
    const pf = WD.palFor(this._c.colors);
    this._pal = pf.pal; this._palSet = pf.set;
    // text_size als Zahl (z. B. 2): Faktor fuer alle Texte und die Zahlen in den Kacheln. gross/sehr_gross bleiben wie bisher
    const tsn = parseFloat(String(this._c.text_size).replace(',', '.'));
    // label_size (optional): Faktor nur fuer die kleinen Texte (Namen, Zusatzwerte, Beschriftungen), unabhaengig von den Zahlen in den Kacheln
    const lsn = parseFloat(String(this._c.label_size).replace(',', '.'));
    this._lsn = !isNaN(lsn) && lsn > 0 ? Math.min(4, Math.max(0.5, lsn)) : 0;
    // home_size (optional, #102): Faktor nur fuer die Zahl ueber dem Haus (und ihre Einheit)
    const hsn = parseFloat(String(this._c.home_size).replace(',', '.'));
    this._hsn = !isNaN(hsn) && hsn > 0 ? Math.min(4, Math.max(0.5, hsn)) : 0;
    // home_label_size / home_percentage_size (optional, #102): Faktor fuer "Hausverbrauch" unter der Zahl bzw. die Prozente (Solar, Batterie, Netz) darueber
    const fac = (v) => { const n = parseFloat(String(v).replace(',', '.')); return !isNaN(n) && n > 0 ? Math.min(4, Math.max(0.5, n)) : 0; };
    this._hls = fac(this._c.home_label_size);
    this._hps = fac(this._c.home_percentage_size);
    // trend (optional, #126): Live-Linie Erzeugung und Verbrauch der letzten Minuten über dem Haus. true = 60, sonst Minuten (15 bis 240). Ohne Option nichts
    const trn = this._c.trend === true ? 60 : parseInt(this._c.trend, 10);
    this._trM = !isNaN(trn) && trn > 0 ? Math.min(240, Math.max(15, trn)) : 0;
    this._tr = []; this._trLoaded = false; this._trDrawn = 0;
    // price_chart (optional, #110): Strompreis je Stunde für heute und morgen als Balken über dem Energiefluss, wie in der Statistik-Karte.
    // true: grid_price (wenn das ein Sensor ist), sonst ein eigener Sensor. Ohne Option nichts
    const pcv = this._c.price_chart, gp = this._c.grid_price;
    this._pcId = pcv === true ? (typeof gp === 'string' && /^sensor\./.test(gp) ? gp : null) : typeof pcv === 'string' && /^sensor\./.test(pcv) ? pcv : null;
    this._pcM = null; this._pcHr = null; this._pcAt = 0; this._pcSt = null;
    // #110 (Wunni73), alles optional: price_chart_interval: 15 zeigt 96 Balken je Tag, price_chart_tibber: true holt die Preise für
    // heute und morgen selbst über tibber.get_prices (alle 15 Minuten), price_chart_under_weather: true setzt die Leiste direkt unter das Wetterband
    this._pcRes = parseInt(this._c.price_chart_interval, 10) === 15 ? 15 : 60;
    this._pcTb = this._c.price_chart_tibber === true; this._tbData = null; this._tbAt = 0; this._tbBusy = false;
    // update_interval (optional, #158): höchstens alle N Sekunden neu zeichnen (1 bis 60), z. B. für langsame Wandpanels. Ohne Angabe wie bisher einmal je Sekunde
    const ui = parseFloat(String(this._c.update_interval === undefined ? '' : this._c.update_interval).replace(',', '.'));
    this._upMs = !isNaN(ui) && ui > 0 ? Math.min(60, Math.max(1, ui)) * 1000 : null;
    this._tsn = !isNaN(tsn) && !/^(normal|gross|sehr_gross)$/.test(String(this._c.text_size)) ? Math.min(4, Math.max(0.5, tsn)) : 0;
    this._c.consumers = arr(this._c.consumers).filter(used);
    // cars (#249): E-Autos in eigenem Abschnitt. Intern Verbraucher mit ev, die nur anzeigen und nie mitzählen (die Wallbox zählt)
    const cars = arr(this._c.cars).filter((x) => x && x.entity).map((x) => ({ name: x.name, entity: x.entity, icon: x.icon || 'mdi:car-electric', color: x.color || '#22c55e', hide_zero: true, _car: true,
      ev: { soc: x.soc, target: x.target, status: x.status, plugged: x.plugged, charging: x.charging, tile: x.tile === true || x.top === true } }));
    if (cars.length) this._c.consumers = cars.concat(this._c.consumers);
    this._topCur = null; this._topPend = 0;
    // grid2 (optional, #29): zweiter Netzzähler, z. B. Wärmepumpe mit eigenem Zähler und Tarif (nur Bezug). Erscheint als Kachel bei den Verbrauchern,
    // zählt zum Hausverbrauch und im Ring zum Netz. Der Preis (price oder price_ct) steht als Kosten pro Stunde in der Kachel
    const g2 = this._c.grid2;
    this._c.grid2 = g2 && typeof g2 === 'object' && typeof g2.entity === 'string' && g2.entity ? g2 : null;
    // Derselbe Sensor bei grid und grid2 würde den Bezug doppelt zählen (zum Beispiel bei einer Zählerkaskade): grid2 gilt dann nicht
    if (this._c.grid2 && this._c.grid && this._c.grid.entity && this._c.grid2.entity === this._c.grid.entity) {
      console.warn('energy-cockpit: grid2 nutzt denselben Sensor wie grid (' + this._c.grid2.entity + ') und wird ignoriert, sonst zählt der Bezug doppelt. Bei zwei Zählern in Reihe siehe docs/ZWEI-ZAEHLER.md.');
      this._c.grid2 = null;
    }
    // #122 grid2.placement: grid: keine Kachel bei den Verbrauchern, der zweite Bezug steht als Zeile in der Netz-Kachel (zwei Netzbezüge auf einen Blick)
    this._g2InGrid = !!(this._c.grid2 && this._c.grid && /^(grid|netz)$/i.test(String(this._c.grid2.placement || '').trim()));
    if (this._c.grid2 && !this._g2InGrid) this._c.consumers.unshift({ entity: g2.entity, name: g2.name || '', icon: g2.icon || 'mdi:heat-pump-outline', color: '#ff5c7a', _g2: true });
    this._c.consumer_groups = arr(this._c.consumer_groups)
      .map((g) => Object.assign({}, g, { items: arr(g && g.items).filter(used) }))
      .filter((g) => g.name || g.items.length);
    this._build();
    if (this._hass) this._update();
  }
  // Höchstens ein Durchlauf je Sekunde: Sensoren melden oft mehrmals pro Sekunde, die Anzeige gewinnt dadurch nichts
  set hass(h) {
    this._hNext = h;
    if (this._hT) return;
    const wait = (this._upMs || (WD.flowUpdateMs === undefined ? 1000 : WD.flowUpdateMs)) - (Date.now() - (this._hLast || 0));
    if (wait > 0) { this._hT = setTimeout(() => { this._hT = null; this._applyHass(this._hNext); }, wait); return; }
    this._applyHass(h);
  }
  _applyHass(h) {
    this._hLast = Date.now();
    WD.applyTheme(this, null, h);
    setLocale(h, this._c);
    if (this._hybrid) {
      this._hass = h;
      const conf = this._c;
      const ready = WD.ensureLang && WD.ensureLang(WD.state.lang);
      this._update();
      if ((this._fsw && (conf.pv?.daily || conf.pv2?.daily)) || conf.grid?.daily_import || conf.grid?.daily_export) this._loadDaily();
      if (ready && typeof ready.then === 'function') ready.then((fresh) => {
        if (fresh && this._hybrid && this._c === conf && this._hass === h) {
          setLocale(h, conf);
          this._build();
        }
      });
      return;
    }
    const run = () => {
      if (this._hybrid) return;
      // Sprache aus Home Assistant erst jetzt bekannt: statische Texte neu aufbauen
      if (this._c && this._bl !== WD.state.lang) this._build();
      this._hass = h;
      if (!this._c) { WD.setupHint(this, 'flow'); return; }
      // #80: Erst mit hass ist die Einheit von pv.forecast bekannt; passt die Anordnung nicht, neu aufbauen
      if (this._c && this._fsw !== undefined && this._fcSwap() !== this._fsw) this._build();
      this._clock();
      this._update();
      this._loadDaily();
      if (this._c && this._c.weather) { if (!this._skyLoading && Date.now() - (this._skyLoaded || 0) > 30 * 60 * 1000) this._loadSky(); this._sky(true); }
      if (this._c && this._c.waste && !this._wLoading && Date.now() - (this._wLoaded || 0) > 30 * 60 * 1000) this._loadWaste();
    };
    const p = WD.ensureLang && WD.ensureLang(WD.state.lang);
    if (p && typeof p.then === 'function') p.then((fresh) => { if (fresh) this._bl = null; run(); }); else run();
  }
  // daily_from_total (optional): Tageswerte aus Gesamtzählern wie im Energie-Dashboard, Änderung seit Mitternacht aus der Langzeitstatistik
  _dailyIds() {
    const c = this._c, ids = [];
    const add = (id) => { if (id && ids.indexOf(id) < 0) ids.push(id); };
    if (c.pv) add(c.pv.daily);
    if (c.pv2) add(c.pv2.daily);
    if (c.grid) { add(c.grid.daily_import); add(c.grid.daily_export); }
    c.batteries.forEach((b) => { add(b.daily_charge); add(b.daily_discharge); });
    if (c.home) add(c.home.daily);
    c.consumers.forEach((x) => { if (x && x.daily) add(x.daily); });
    return ids;
  }
  // #154: Gas, Öl und Wasser ebenfalls aus Gesamtzählern. Eigene Abfrage ohne Umrechnung, damit der Wert in der Einheit des Sensors bleibt (m³, L, kWh)
  _dailyVolIds() {
    const c = this._c, ids = [], add = (id) => { if (id && typeof id === 'string' && ids.indexOf(id) < 0) ids.push(id); };
    const g = c.gas && typeof c.gas === 'object' ? c.gas : null;
    if (g) { add(g.daily); add(g.heating); add(g.hot_water); }
    const L = (v) => (Array.isArray(v) ? v : (v && typeof v === 'object' ? (Object.keys(v).length && Object.keys(v).every((k) => /^\d+$/.test(k)) ? Object.keys(v).map((k) => v[k]) : [v]) : []));
    L(c.water).concat(L(c.water2), L(c.water3)).forEach((w) => { if (w && typeof w === 'object') add(w.daily); });
    return ids;
  }
  // Zustand eines Tageszählers: mit daily_from_total der Wert seit Mitternacht aus der Statistik (Einheit des Sensors bleibt), sonst der Sensor
  _dState(h, id) {
    const c = this._c, v = this._dTotV && id && id in this._dTotV ? this._dTotV[id] : undefined;
    if (!c || !c.daily_from_total || this._dErr || !h.states[id]) return h;
    if (v === undefined || v === null) return { states: {} };
    return { states: { [id]: { state: String(v), attributes: h.states[id].attributes } } };
  }
  async _loadDaily() {
    const c = this._c, h = this._hass;
    if (!c || !c.daily_from_total || !h || !h.callWS || this._dLoading) return;
    const now = new Date(), day = now.toDateString();
    if (this._dDay === day && Date.now() - (this._dLoaded || 0) < 120000) return;
    const ids = this._dailyIds(), vids = this._dailyVolIds();
    if (!ids.length && !vids.length) return;
    this._dLoading = true;
    try {
      const s = new Date(now); s.setHours(0, 0, 0, 0);
      const sum = (r, list) => { const t = {}; list.forEach((id) => { const rows = (r && r[id]) || []; t[id] = rows.length ? rows.reduce((a, x) => a + (x.change > 0 ? x.change : 0), 0) : null; }); return t; };
      const q = (list, extra) => (list.length ? h.callWS(Object.assign({ type: 'recorder/statistics_during_period', start_time: s.toISOString(), period: '5minute', statistic_ids: list, types: ['change'] }, extra)) : Promise.resolve({}));
      const [r, rv] = await Promise.all([q(ids, WD.statUnits(c)), q(vids, {})]);
      this._dTot = sum(r, ids); this._dTotV = sum(rv, vids); this._dErr = false;
    } catch (e) { this._dErr = true; }
    this._dDay = day; this._dLoaded = Date.now(); this._dLoading = false;
    this._update();
  }
  // Müllabfuhr aus dem Abfallkalender: Hinweis-Chip am Vortag / Abholtag
  async _loadWaste() {
    const h = this._hass, w = this._c.waste;
    if (!h || !h.callApi || !w.calendar) return;
    this._wLoading = true;
    try {
      const s = new Date(); s.setHours(0, 0, 0, 0);
      const e = new Date(s.getTime() + 3 * 864e5);
      const ev = await h.callApi('GET', `calendars/${encodeURIComponent(w.calendar)}?start=${encodeURIComponent(s.toISOString())}&end=${encodeURIComponent(e.toISOString())}`);
      this._waste = (ev || []).map((x) => {
        const t = document.createElement('textarea'); t.innerHTML = x.summary || '';
        const lower = t.value.toLowerCase();
        const type = (w.types || []).find((y) => lower.includes(y.match));
        const d = String((x.start && (x.start.date || x.start.dateTime)) || x.start).slice(0, 10).split('-').map(Number);
        return type ? { type, date: new Date(d[0], d[1] - 1, d[2]) } : null;
      }).filter(Boolean);
      this._wLoaded = Date.now();
    } catch (err) {
      console.warn('energy-cockpit-flow-card: waste', err);
      this._wLoaded = Date.now() - 25 * 60 * 1000;
    }
    this._wLoading = false;
    this._wasteChip();
  }
  // Himmelsband (optional, weather): 24 Stunden als Farbstreifen, Punkt = jetzt. Stundenwerte aus weather.get_forecasts, Tageslicht aus sun.sun
  _skyEnt() {
    const w = this._c && this._c.weather, h = this._hass;
    if (!w || !h || !h.states) return null;
    if (typeof w === 'string' && w !== 'auto') return h.states[w] ? w : null;
    return Object.keys(h.states).find((i) => i.indexOf('weather.') === 0) || null;
  }
  async _loadSky() {
    const h = this._hass, id = this._skyEnt();
    if (!h || !id) return;
    this._skyLoading = true;
    let fc = null;
    try {
      const r = await h.callWS({ type: 'call_service', domain: 'weather', service: 'get_forecasts', service_data: { type: 'hourly' }, target: { entity_id: id }, return_response: true });
      const x = r && r.response && r.response[id];
      if (x && Array.isArray(x.forecast)) fc = x.forecast;
    } catch (e) { fc = null; }
    // Ältere Integrationen liefern die Vorhersage noch als Attribut
    if (!fc) { const a = h.states[id] && h.states[id].attributes; if (a && Array.isArray(a.forecast)) fc = a.forecast; }
    this._skyFc = fc; this._skyLoaded = fc ? Date.now() : Date.now() - 25 * 60 * 1000; this._skyLoading = false;
    this._skyKey = null;
    this._sky();
  }
  _sky(onlyIfChanged) {
    const el = this._$('.sky'), h = this._hass, id = this._skyEnt();
    if (!el || !h) return;
    const ws = id && h.states[id];
    if (!ws) { el.hidden = true; return; }
    const sun = h.states['sun.sun'], sa = (sun && sun.attributes) || {};
    const key = [ws.state, ws.attributes.temperature, sa.next_rising, sa.next_setting, this._skyFc && this._skyFc.length].join('|');
    const now = new Date(), minute = now.getHours() * 60 + now.getMinutes();
    if (onlyIfChanged && key === this._skyKey && this._skyMin === minute) return;
    this._skyKey = key; this._skyMin = minute;
    const tod = (v) => { const d = new Date(v); return v && !isNaN(d) ? d.getHours() + d.getMinutes() / 60 : null; };
    const sr = tod(sa.next_rising), ss = tod(sa.next_setting);
    const fmtT = (x) => { let hh = Math.floor(x), mm = Math.round((x - hh) * 60); if (mm === 60) { hh += 1; mm = 0; } return WD.hhmm(new Date(2000, 0, 1, hh, mm)); };
    const COL = { sunny: '#ffc93d', 'clear-night': '#3a4a7a', partlycloudy: 'linear-gradient(#ffc93d 50%,#8d9ab3 50%)', cloudy: '#8d9ab3', fog: '#b7c0cf', rainy: '#4f86d9', pouring: '#2f63c4', snowy: '#cfe3ff', 'snowy-rainy': 'linear-gradient(#cfe3ff 50%,#4f86d9 50%)', lightning: '#8b6fd6', 'lightning-rainy': '#8b6fd6', hail: '#9fc3e8', windy: '#7f95b3', 'windy-variant': '#7f95b3', exceptional: '#e07a5f' };
    const lab = (cnd) => { const k = 'sky.' + cnd, v = T(k); return v === k ? String(cnd || '') : v; };
    const today = now.toDateString(), byHour = {};
    (this._skyFc || []).forEach((f) => { const d = new Date(f.datetime); if (!isNaN(d) && d.toDateString() === today) byHour[d.getHours()] = f; });
    const hasFc = Object.keys(byHour).length > 0;
    const dark = (hr) => sr !== null && ss !== null && (hr + 1 <= sr || hr >= ss);
    let segs = '';
    for (let hr = 0; hr < 24; hr++) {
      const f = byHour[hr], cur = hr === now.getHours();
      let bg;
      if (cur) bg = COL[ws.state] || 'rgba(var(--ov),.3)';
      else if (f && f.condition) bg = COL[f.condition] || 'rgba(var(--ov),.25)';
      else bg = dark(hr) ? 'rgba(var(--ov),.07)' : 'rgba(var(--ov),.2)';
      const op = (cur || f) && dark(hr) ? 0.4 : 1;
      segs += `<i style="background:${bg};opacity:${op}"></i>`;
    }
    this._$('.sky-bar').innerHTML = segs + `<span class="sky-now" style="left:${(minute / 14.4).toFixed(2)}%"></span>`;
    const a = ws.attributes, tu = a.temperature_unit || (h.config && h.config.unit_system && h.config.unit_system.temperature) || '°C';
    const tv = parseFloat(a.temperature);
    this._$('.sky-l').textContent = lab(ws.state) + (isNaN(tv) ? '' : ` · ${nf(tv, 0)} ${tu}`);
    this._$('.sky-r').textContent = sr !== null && ss !== null ? `↑ ${fmtT(sr)}   ↓ ${fmtT(ss)}` : '';
    // Details: Bewölkung, Wind und die nächsten Stunden
    const bits = [];
    if (!isNaN(parseFloat(a.cloud_coverage))) bits.push(`${T('sky.cloud')} <b>${nf(parseFloat(a.cloud_coverage), 0)} %</b>`);
    if (!isNaN(parseFloat(a.wind_speed))) bits.push(`${T('sky.wind')} <b>${nf(parseFloat(a.wind_speed), 0)} ${esc(a.wind_speed_unit || 'km/h')}</b>`);
    const nextH = (this._skyFc || []).filter((f) => new Date(f.datetime) > new Date(now.getTime() - 36e5)).slice(0, 6);
    const rows = nextH.map((f) => {
      const d = new Date(f.datetime), pr = parseFloat(f.precipitation), p = pr > 0 ? ` · ${nf(pr, 1)} mm` : '';
      return `<span><span class="ht">${WD.hhmm(d)}</span><span><b>${isNaN(parseFloat(f.temperature)) ? '' : nf(parseFloat(f.temperature), 0) + '°'}</b> ${esc(lab(f.condition))}${p}</span></span>`;
    }).join('');
    this._$('.sky-det').innerHTML = bits.join(' &nbsp;·&nbsp; ') + (rows ? `<div class="g">${rows}</div>` : (hasFc ? '' : `<div>${T('sky.nofc')}</div>`));
    el.hidden = false;
  }
  // extra / alarm je Kachel (pv, pv2, grid, Speicher): Liste frei waehlbarer Werte und ein Alarm-Sensor
  _xtList(v) { return (Array.isArray(v) ? v : (v && typeof v === 'object' ? Object.keys(v).sort((a, b) => a - b).map((k) => v[k]) : [])).map((x) => (typeof x === 'string' ? { entity: x } : x)).filter((x) => x && typeof x.entity === 'string' && x.entity); }
  _xtAlarm(a) { const x = typeof a === 'string' ? { entity: a } : a; return x && typeof x.entity === 'string' && x.entity ? x : null; }
  _xtHtml(conf) {
    if (!conf || !this._xtC) return '';
    const rows = this._xtList(conf.extra).slice(0, 8), al = this._xtAlarm(conf.alarm);
    if (!rows.length && !al) return '';
    this._xtC.push({ rows, al });
    return `<div class="xt" data-x="${this._xtC.length - 1}">${al ? `<div class="xa" data-e="${esc(al.entity)}" hidden><span class="xat"></span></div>` : ''}${rows.map((r, i) => `<div class="xr" data-i="${i}" data-e="${esc(r.entity)}"><span class="xl">${r.icon ? `<ha-icon icon="${esc(r.icon)}"></ha-icon>` : ''}<span class="xn">${esc(r.name || '')}</span></span><b class="xv">—</b></div>`).join('')}</div>`;
  }
  _xtUpdate() {
    const h = this._hass;
    if (!h || !this._xtC || !this._xtC.length) return;
    this.shadowRoot.querySelectorAll('.xt').forEach((el) => {
      const cfg = this._xtC[+el.dataset.x];
      if (!cfg) return;
      cfg.rows.forEach((r, i) => {
        const row = el.querySelector(`.xr[data-i="${i}"]`), st = h.states && h.states[r.entity];
        if (!row) return;
        // no_name: true oder name: "" zeigt nur den Wert
        const nm = r.no_name === true || r.name === '' ? '' : (r.name || (st && st.attributes && st.attributes.friendly_name) || r.entity);
        if (row.querySelector('.xn').textContent !== nm) row.querySelector('.xn').textContent = nm;
        let txt = '—', warn = false;
        if (st && !['unavailable', 'unknown', ''].includes(st.state)) {
          const v = parseFloat(String(st.state).replace(',', '.'));
          const unit = r.unit !== undefined ? String(r.unit) : (st.attributes && st.attributes.unit_of_measurement) || '';
          if (!isNaN(v) && isFinite(st.state)) {
            const d = r.decimals !== undefined && !isNaN(parseInt(r.decimals)) ? Math.max(0, Math.min(6, parseInt(r.decimals))) : (Number.isInteger(v) ? 0 : (Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : 2));
            txt = nf(v, d) + (unit ? ' ' + unit : '');
            const wa = parseFloat(r.warn_above), wb = parseFloat(r.warn_below);
            warn = (!isNaN(wa) && v > wa) || (!isNaN(wb) && v < wb);
          } else txt = String(st.state) + (r.unit ? ' ' + r.unit : '');
        }
        const b = row.querySelector('.xv');
        if (b.textContent !== txt) b.textContent = txt;
        row.classList.toggle('warn', warn);
      });
      const chip = el.querySelector('.xa'), node = el.closest('.node');
      if (chip && cfg.al) {
        const st = h.states && h.states[cfg.al.entity], s0 = st ? String(st.state) : '';
        let on = false;
        if (st && !['unavailable', 'unknown'].includes(s0)) {
          const list = (v) => (Array.isArray(v) ? v : (v === undefined || v === null ? null : [v])), norm = (x) => String(x).toLowerCase();
          const onL = list(cfg.al.on), okL = list(cfg.al.ok);
          if (onL) on = onL.map(norm).includes(norm(s0));
          else {
            const ok = (okL || ['off', 'ok', 'normal', 'none', 'false', '0', '', 'idle']).map(norm);
            const n = parseFloat(s0);
            on = !ok.includes(norm(s0)) && !(okL === null && !isNaN(n) && n === 0);
          }
        }
        const bin = ['on', 'off', 'true', 'false'].includes(s0.toLowerCase());
        const name = cfg.al.name || T('xt.alarm');
        chip.hidden = !on;
        const txt = on && !bin ? `${name}: ${(st.attributes && st.attributes.friendly_name && cfg.al.show_name) || s0}` : name;
        const at = chip.querySelector('.xat');
        if (at.textContent !== txt) at.textContent = txt;
        if (node) node.classList.toggle('alarm', on);
      }
    });
  }
  // why: Erklaerung in Klartext, regelbasiert. Wer verursacht den Netzbezug, warum liefert die Batterie nichts, warum kein Solar, warum Einspeisung
  _skyLab(cnd) { const k = 'sky.' + cnd, v = T(k); return v === k ? String(cnd || '') : v; }
  _whyOpen(kind, i) {
    const dl = this._$('.wdlg');
    if (!dl || !this._wy) return;
    this._whyK = { k: kind === 'pv' || kind === 'bat' ? kind : 'grid', i: i || 0 };
    this._whyRender();
    if (dl.showModal) dl.showModal(); else dl.setAttribute('open', '');
  }
  _whyRender() {
    const dl = this._$('.wdlg');
    if (!dl) return;
    const html = this._whyHtml();
    if (dl.dataset.h !== html) { dl.dataset.h = html; dl.innerHTML = html; }
  }
  _whyHtml() {
    const c = this._c, h = this._hass, y = this._wy, fW = (v) => this._fW(v), pct = (v) => Math.round(v);
    if (!y || !h) return `<div class="d-hd"><span class="d-name">${T('why.none')}</span><button class="d-x" aria-label="${T('close')}">×</button></div>`;
    const wk = this._whyK || { k: 'grid', i: 0 };
    if (wk.k === 'pv') return this._whyPv();
    if (wk.k === 'bat') return this._whyBat(wk.i);
    const imp = y.gImp > TH, exp = !imp && y.gExp > TH;
    const items = (this._wyItems || []).filter((x) => x.w >= 5).slice().sort((a, b) => b.w - a.w);
    const known = (this._wyItems || []).reduce((a, x) => a + x.w, 0);
    const rest = Math.max(0, y.home - known - y.bmChg - (this._g2Off || 0));
    const now = new Date(), clk = WD.hhmm(now);
    const rowsHtml = (rows) => { const max = Math.max(1, ...rows.map((r) => r.w)); return rows.map((r) => `<div class="wr"><span class="wn">${esc(r.n)}${r.sub ? `<small>${esc(r.sub)}</small>` : ''}</span><span class="wbar"><i style="width:${Math.max(2, Math.round(r.w / max * 100))}%;background:${r.c}"></i></span><span class="wv">${fW(r.w)}</span></div>`).join(''); };
    const col = (x, d) => `rgb(${rgb(x, d)})`;
    const hint = (q, txt, cls) => (txt ? `<div class="wh${cls ? ' ' + cls : ''}"><b>${q}</b><span>${txt}</span></div>` : '');
    let title, sub = '', rows = [], hints = '';
    const bats = y.bats || [];
    const sunSt = h.states['sun.sun'], night = sunSt && sunSt.state === 'below_horizon';
    const wxId = this._skyEnt(), wx = wxId && h.states[wxId];
    const fcT = this._fcSum('forecast_tomorrow');
    const fmtT = (v) => { const d = new Date(v); return isNaN(d) ? '' : WD.hhmm(d); };
    const consRows = () => {
      const r = items.map((x) => ({ n: x.n, w: x.w, c: col(x.c, '167,139,250'), sub: x.top ? T('why.top', { n: x.top.n, w: fW(x.top.w) }) : '' }));
      if (y.bmChg > TH) r.push({ n: T('why.bm'), w: y.bmChg, c: `rgb(${PAL.chg})` });
      if (rest > TH) r.push({ n: T('flow.rest'), w: rest, c: `rgb(${PAL.mut})` });
      return r;
    };
    const coverParts = (withGrid) => {
      const parts = [];
      if (y.pvHome > TH) parts.push(`${T('why.solar')} ${fW(y.pvHome)}`);
      if (y.bDis > TH) parts.push(`${T('why.batt')} ${fW(y.bDis)}`);
      if (withGrid || y.gImp > 0) parts.push(`${T('why.grid')} ${fW(y.gImp)}`);
      return parts.join(' · ');
    };
    if (imp) {
      title = T('why.imp', { w: fW(y.gImp) });
      rows = consRows();
      sub = T('why.cover', { home: fW(y.home), parts: coverParts(true) });
      // Batterie
      if (bats.length) {
        const b = bats.find((x) => x.soc !== null) || bats[0];
        let t = '';
        if (y.bDis > TH && b) t = T('why.bat.dis', { w: fW(y.bDis) });
        else if (b && b.soc !== null && b.soc <= b.reserve + 1) t = T('why.bat.empty', { soc: pct(b.soc), res: pct(b.reserve) });
        else if (b && b.soc !== null) t = T('why.bat.idle', { soc: pct(b.soc) });
        hints += hint(T('why.q.bat'), t);
      }
      // Solar
      if (c.pv) {
        let t = '';
        if (night) {
          const nr = sunSt.attributes && sunSt.attributes.next_rising;
          t = T('why.sun.night', { t: fmtT(nr) }) + (fcT !== null ? T('why.sun.fc', { kwh: nf(fcT, 0) }) : '');
        } else if (y.pv <= 30) {
          t = (y.pv <= TH ? T('why.sun.zero') : T('why.sun.low', { w: fW(y.pv) })) + (wx ? T('why.sun.wx', { cnd: this._skyLab(wx.state) }) : '');
        } else if (y.pvHome < y.home) {
          t = T('why.sun.part', { pv: fW(y.pv), home: fW(y.home) }) + (wx ? T('why.sun.wx', { cnd: this._skyLab(wx.state) }) : '');
        }
        hints += hint(T('why.q.sun'), t);
      }
      if (rest >= 150 && y.home > 0 && rest / y.home >= 0.25) hints += hint(T('why.q.hint'), T('why.rest', { w: fW(rest) }));
    } else if (exp) {
      title = T('why.exp', { w: fW(y.gExp) });
      const chg = bats.reduce((a, x) => a + Math.max(0, x.p || 0), 0);
      rows = [{ n: T('why.row.pv'), w: y.pv, c: `rgb(${PAL.pv})` }, { n: T('why.row.home'), w: y.home, c: `rgb(${PAL.home})` }];
      if (chg > TH) rows.push({ n: T('why.row.chg'), w: chg, c: `rgb(${PAL.chg})` });
      rows.push({ n: T('why.row.exp'), w: y.gExp, c: `rgb(${PAL.exp})` });
      sub = `${T('why.solar')} ${fW(y.pv)} − ${T('why.row.home')} ${fW(y.home)}${chg > TH ? ` − ${T('why.row.chg')} ${fW(chg)}` : ''} = ${T('why.row.exp')} ${fW(y.gExp)}`;
      if (bats.length) {
        const b = bats.find((x) => x.soc !== null) || bats[0];
        let t = '';
        if (chg > TH) t = T('why.charging', { w: fW(chg) });
        else if (b && b.soc !== null && b.soc >= b.maxSoc - 0.5) t = T('why.full', { soc: pct(b.soc) });
        else if (b && b.soc !== null) t = T('why.notfull', { soc: pct(b.soc) });
        hints += hint(T('why.q.feed'), t);
      }
      const sug = ((c.surplus && c.surplus.suggestions) || []).filter((x) => x && x.name && x.power && x.power <= y.gExp);
      if (sug.length) hints += hint(T('why.q.tip'), T('why.tip.sug', { w: fW(y.gExp), names: sug.map((x) => esc(x.name)).join(' / ') }), 'tip');
    } else {
      title = T('why.bal');
      sub = T('why.cover', { home: fW(y.home), parts: coverParts(false) || T('why.solar') + ' ' + fW(y.home) });
      rows = consRows();
      const b0 = bats.find((x) => x.soc !== null) || bats[0], chgB = bats.reduce((a, x) => a + Math.max(0, x.p || 0), 0);
      const pvN = fW(y.pvHome), batN = fW(y.bDis);
      let tb = '';
      if (y.pvHome > TH && y.bDis > TH) tb = T('why.bal.both', { pv: pvN, bat: batN, home: fW(y.home) });
      else if (y.pvHome > TH) tb = T('why.bal.sun', { pv: pvN, home: fW(y.home) });
      else if (y.bDis > TH) tb = T('why.bal.bat', { soc: b0 && b0.soc !== null ? pct(b0.soc) : '–', bat: batN, home: fW(y.home) });
      else tb = T('why.bal.low', { home: fW(y.home) });
      hints += hint(T('why.q.bal'), tb);
      if (y.pvHome > TH && y.bDis > TH) hints += hint(T('why.q.baldis'), T('why.bal.dis', { home: fW(y.home), bat: batN, soc: b0 && b0.soc !== null ? pct(b0.soc) : '–' }));
      if (chgB > TH) hints += hint(T('why.q.balchg'), T('why.bal.chg', { w: fW(chgB) }));
      if (rest >= 150 && y.home > 0 && rest / y.home >= 0.25) hints += hint(T('why.q.hint'), T('why.rest', { w: fW(rest) }));
    }
    return `<div class="d-hd"><span class="d-name">${esc(title)}</span><button class="d-x" aria-label="${T('close')}">×</button></div><div class="wb"><div class="wsub">${esc(T('why.asof', { t: clk }))}${sub ? ' · ' + esc(sub) : ''}</div>${rowsHtml(rows)}${hints}</div>`;
  }
  // --- Warum? fuer Solar und Batterie (#50): derselbe Dialog wie am Netz, regelbasiert aus den Werten der Karte
  _whyFrame(title, sub, rows, hints) {
    const fW = (v) => this._fW(v), clk = WD.hhmm(new Date());
    const max = Math.max(1, ...rows.map((r) => r.w));
    const rowsHtml = rows.map((r) => `<div class="wr"><span class="wn">${esc(r.n)}</span><span class="wbar"><i style="width:${Math.max(2, Math.round(r.w / max * 100))}%;background:${r.c}"></i></span><span class="wv">${fW(r.w)}</span></div>`).join('');
    return `<div class="d-hd"><span class="d-name">${esc(title)}</span><button class="d-x" aria-label="${T('close')}">×</button></div><div class="wb"><div class="wsub">${esc(T('why.asof', { t: clk }))}${sub ? ' · ' + esc(sub) : ''}</div>${rowsHtml}${hints}</div>`;
  }
  _whyHint(q, txt, cls) { return txt ? `<div class="wh${cls ? ' ' + cls : ''}"><b>${q}</b><span>${txt}</span></div>` : ''; }
  _whyPv() {
    const c = this._c, h = this._hass, y = this._wy, fW = (v) => this._fW(v), pct = (v) => Math.round(v);
    const bats = y.bats || [], pv = y.pv || 0;
    const sunSt = h.states['sun.sun'], night = sunSt && sunSt.state === 'below_horizon';
    const wxId = this._skyEnt(), wx = wxId && h.states[wxId];
    const fmtT = (v) => { const d = new Date(v); return isNaN(d) ? '' : WD.hhmm(d); };
    const chg = bats.reduce((a, x) => a + Math.max(0, x.p || 0), 0);
    const toBat = Math.min(chg, Math.max(0, pv - y.pvHome)), toGrid = Math.max(0, Math.min(y.gExp, pv - y.pvHome - toBat));
    const rows = [];
    if (y.pvHome > TH) rows.push({ n: T('why.row.home'), w: y.pvHome, c: `rgb(${PAL.home})` });
    if (toBat > TH) rows.push({ n: T('why.row.chg'), w: toBat, c: `rgb(${PAL.chg})` });
    if (toGrid > TH) rows.push({ n: T('why.row.exp'), w: toGrid, c: `rgb(${PAL.exp})` });
    const title = pv > TH ? T('why.pv.t', { w: fW(pv) }) : T('why.pv.t0');
    const hint = (q, t, cls) => this._whyHint(q, t, cls);
    let hints = '';
    const wxTxt = wx ? T('why.sun.wx', { cnd: this._skyLab(wx.state) }).trim() : '';
    const cloud = wx && wx.attributes && parseFloat(wx.attributes.cloud_coverage);
    const elev = sunSt && sunSt.attributes ? parseFloat(sunSt.attributes.elevation) : NaN;
    // #171: derselbe Wert wie "Solar heute" unten (mit daily_from_total aus der Statistik, mit PV 2 und daily_ac), nicht der rohe Sensor
    const daily = c.pv && c.pv.daily ? (typeof this._dPv === 'number' ? this._dPv : (c.daily_from_total ? null : kwh(h, c.pv.daily, rawUnits(c)))) : null, fcDay = c.pv && c.pv.forecast ? kwh(h, c.pv.forecast, rawUnits(c)) : null;
    const fcT = this._fcSum('forecast_tomorrow');
    if (night) {
      const nr = sunSt.attributes && sunSt.attributes.next_rising;
      hints += hint(T('why.pv.q.low'), T('why.sun.night', { t: fmtT(nr) }) + (fcT !== null ? T('why.sun.fc', { kwh: nf(fcT, 0) }) : ''));
    } else if (pv <= 30 || (daily !== null && fcDay !== null && fcDay > 0 && pv < 150)) {
      const parts = [];
      if (!isNaN(elev) && elev < 10) parts.push(T('why.pv.elev', { deg: nf(Math.max(0, elev), 0) }));
      if (wxTxt) parts.push(wxTxt + (!isNaN(cloud) && cloud > 0 ? T('why.pv.cloud', { pct: nf(cloud, 0) }) : ''));
      hints += hint(T('why.pv.q.low'), (pv <= TH ? T('why.sun.zero') : T('why.sun.low', { w: fW(pv) })) + (parts.length ? ' ' + parts.join(' ') : ''));
    } else if (y.pvHome < y.home && pv > TH && !bats.some((x) => x.p < -TH) && y.gImp > TH) {
      hints += hint(T('why.pv.q.part'), T('why.sun.part', { pv: fW(pv), home: fW(y.home) }) + (wxTxt ? ' ' + wxTxt : ''));
    }
    if (daily !== null) hints += hint(T('why.pv.q.day'), fcDay !== null && fcDay > 0 ? T('why.pv.dayfc', { kwh: nf(daily, 1), fc: nf(fcDay, 0) }) : T('why.pv.day', { kwh: nf(daily, 1) }));
    if (!night && y.gExp > TH && pv > TH) {
      const full = bats.length && bats.every((x) => x.soc !== null && x.soc >= x.maxSoc - 0.5);
      hints += hint(T('why.pv.q.full'), bats.length ? (full ? T('why.pv.full') : '') : T('why.pv.nobat'));
    }
    return this._whyFrame(title, '', rows, hints);
  }
  _whyBat(i) {
    const c = this._c, h = this._hass, y = this._wy, fW = (v) => this._fW(v), pct = (v) => Math.round(v);
    const bats = y.bats || [], b = bats[Math.min(i || 0, Math.max(0, bats.length - 1))];
    if (!b) return `<div class="d-hd"><span class="d-name">${T('why.none')}</span><button class="d-x" aria-label="${T('close')}">×</button></div>`;
    const p = b.p || 0, chg = Math.max(0, p), dis = Math.max(0, -p), pv = y.pv || 0;
    const hint = (q, t, cls) => this._whyHint(q, t, cls);
    const name = b.n || T('flow.battery');
    const title = chg > TH ? T('why.bt.chg', { n: name, w: fW(chg) }) : dis > TH ? T('why.bt.dis', { n: name, w: fW(dis) }) : T('why.bt.idle', { n: name });
    const sub = b.soc !== null ? T('why.bt.lim', { soc: pct(b.soc), res: pct(b.reserve), max: pct(b.maxSoc) }) : '';
    const rows = [];
    let hints = '';
    if (chg > TH) {
      const sun = Math.min(chg, Math.max(0, pv - y.pvHome)), grid = Math.max(0, chg - sun);
      if (sun > TH) rows.push({ n: T('why.bt.row.pv'), w: sun, c: `rgb(${PAL.pv})` });
      if (grid > TH) rows.push({ n: T('why.bt.row.grid'), w: grid, c: `rgb(${PAL.imp})` });
      hints += hint(T('why.bt.q.src'), grid > TH && y.gImp > TH ? T('why.bt.src.grid') : T('why.bt.src.sun'));
    } else if (dis > TH) {
      const items = (this._wyItems || []).filter((x) => x.w >= 5).slice().sort((a, b2) => b2.w - a.w);
      items.slice(0, 6).forEach((x) => rows.push({ n: x.n, w: x.w, c: `rgb(${rgb(x.c, '167,139,250')})` }));
      if (!rows.length) rows.push({ n: T('why.row.home'), w: Math.min(dis, y.home), c: `rgb(${PAL.home})` });
    } else {
      let t = '';
      if (b.soc !== null && b.soc <= b.reserve + 1) t = T('why.bat.empty', { soc: pct(b.soc), res: pct(b.reserve) });
      else if (b.soc !== null && b.soc >= b.maxSoc - 0.5) t = T('why.full', { soc: pct(b.soc) });
      else if (b.soc !== null && y.gExp > TH) t = T('why.notfull', { soc: pct(b.soc) });
      else if (b.soc !== null && y.gImp > TH) t = T('why.bat.idle', { soc: pct(b.soc) });
      else t = T('why.bt.nothing');
      hints += hint(T('why.bt.q.idle'), t);
    }
    return this._whyFrame(title, sub, rows, hints);
  }
  _wasteChip() {
    const el = this._$('.wst'), W = this._waste, w = this._c.waste;
    if (!el || !W) return;
    const now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const mins = now.getHours() * 60 + now.getMinutes();
    const sw = String(w.day_switch || '10:00').split(':').map(Number), rf = String(w.remind_from || '16:00').split(':').map(Number);
    const todayEv = mins < sw[0] * 60 + (sw[1] || 0) ? W.filter((x) => +x.date === +today) : [];
    const tomorrowEv = W.filter((x) => +x.date === today.getTime() + 864e5 || +x.date === +new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1));
    const list = todayEv.length ? todayEv : tomorrowEv;
    if (!list.length) { el.classList.remove('show', 'urgent'); return; }
    const names = [...new Set(list.map((x) => x.type.name))].join(' + ');
    el.style.setProperty('--wc', rgb(list[0].type.color, PAL.mut));
    el.innerHTML = `🗑 ${todayEv.length ? T('waste.today') : T('waste.tomorrow')}: <b>${esc(names)}</b>`;
    el.classList.add('show');
    el.classList.toggle('urgent', !!todayEv.length || mins >= rf[0] * 60 + (rf[1] || 0));
    if (w.nav_path) el.dataset.nav = w.nav_path;
  }
  getCardSize() { return 9; }
  getGridOptions() { return { columns: 'full', min_columns: 6 }; }
  connectedCallback() {
    if (!this._ro && window.ResizeObserver) this._ro = new ResizeObserver(() => this._schedLayout());
    this._observe();
    if (!this._onResize) { this._onResize = () => this._schedLayout(); }
    window.addEventListener('resize', this._onResize);
    if (!this._kaSub) this._kaSub = () => this._kaRender();
    KA.subs.add(this._kaSub);
    this._kaRender();
    this._clockT = setInterval(() => { this._clock(); if (!this._hybrid) { this._wasteChip(); this._sky(); } }, 15000);
    this._clock();
    this._schedLayout();
    // Nicht sichtbar (weggescrollt, anderer Tab, Bildschirm aus): Animationen anhalten, das spart auf Wandtablets Rechenleistung und Akku
    if (!this._io && window.IntersectionObserver) this._io = new IntersectionObserver((en) => { const e = en[en.length - 1]; this._setVis(!!(e && e.isIntersecting)); });
    if (this._io) this._io.observe(this);
    if (!this._onVis) this._onVis = () => this._setVis(this._ioVis !== false, true);
    document.addEventListener('visibilitychange', this._onVis);
  }
  _animOff() { return !!this._c && ['off', 'aus', 'none', false].includes(this._c.animations); }
  // fromDoc: Aufruf durch visibilitychange (Sichtbarkeit im Fenster bleibt, nur der Tab wechselt)
  _setVis(inView, fromDoc) {
    if (!fromDoc) this._ioVis = inView;
    const vis = inView && document.visibilityState !== 'hidden';
    if (vis === this._vis) return;
    this._vis = vis;
    const w = this._$ && this._$('.wrap');
    if (w) w.classList.toggle('ec-paused', !vis);
    if (!vis) {
      // Laufendes Hochzählen sofort auf den Zielwert setzen
      if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; }
      Object.values(this._tw || {}).forEach((t) => { if (t.from !== undefined && t.target !== null && t.numEl) { t.cur = t.target; t.from = undefined; const [n, u] = this._sw(t.target); t.numEl.textContent = n; t.unitEl.textContent = u; } });
    } else this._schedLayout();
  }
  disconnectedCallback() {
    clearTimeout(this._hT); this._hT = null;
    if (this._io) this._io.disconnect();
    if (this._onVis) document.removeEventListener('visibilitychange', this._onVis);
    if (this._ro) this._ro.disconnect();
    window.removeEventListener('resize', this._onResize);
    if (this._kaSub) KA.subs.delete(this._kaSub);
    clearInterval(this._clockT);
    clearTimeout(this._fitT);
  }
  _observe() {
    if (!this._ro || !this.shadowRoot) return;
    this._ro.disconnect();
    // Die Hybrid-Hinweisansicht hat keine stage/node/hub-Elemente. Auch dort die Kartenbreite beobachten.
    if (this._hybrid) this._ro.observe(this);
    this.shadowRoot.querySelectorAll('.stage,.node,.hub,.cons,.grp,.banner,.sky').forEach((el) => this._ro.observe(el));
  }
  _$(s) { return this.shadowRoot.querySelector(s); }
  // keep_awake: 'auto' (nur im Silk-Browser des Echo Show, Standard) | true | false
  _kaRender() {
    const mode = this._c ? this._c.keep_awake : 'auto';
    const want = mode === true || ((mode === undefined || mode === 'auto') && KA.silk);
    if (want) KA.enabled = true;
    const el = this._$('.ka');
    if (!el) return;
    el.classList.toggle('show', want);
    el.classList.toggle('on', want && KA.active);
    el.classList.toggle('wait', want && !KA.active);
    el.textContent = KA.active ? T('ka.on') : T('ka.wait');
  }
  _clock() {
    const el = this._$('.clock');
    if (el && this._c.show_clock !== false) el.textContent = WD.hhmm(new Date());
  }

  // Eigene Farben (colors) gelten nur waehrend _build und _update dieser Karte, danach steht die Standardpalette wieder
  _withPal(fn) {
    if (!this._pal) return fn();
    const keep = Object.assign({}, PAL);
    Object.assign(PAL, this._pal);
    try { return fn(); } finally { Object.assign(PAL, keep); }
  }
  // Nach dem Neuaufbau (z. B. Wechsel in die Kurzansicht) das Himmelsband gleich wieder füllen, sonst bleibt es bis zum nächsten Takt leer
  _build() { if (this._hybrid) return WD.flowHybridUI.update(this, CSS, true); const r = this._withPal(() => this._build0()); if (this._hass && this._c && this._c.weather) this._sky(); return r; }
  _update() { if (this._hybrid) return WD.flowHybridUI.update(this, CSS); return this._withPal(() => { this._update0(); this._xtUpdate(); const w = this._$('.wdlg'); if (w && w.open) this._whyRender(); }); }
  _build0() {
    this._xtC = [];
    const c = this._c;
    this._bl = WD.state.lang;
    if (c.grid2 && c.consumers[0] && c.consumers[0]._g2) c.consumers[0].name = c.grid2.name || T('flow.grid2');
    // Nach dem Laden der Schrift und nach der Anlaufzeit einmal sicher neu einpassen, auch wenn der Maßstab gerade gehalten wird
    const refit = () => { this._forceFit = true; this._schedLayout(); };
    clearTimeout(this._fitT);
    this._fitT = setTimeout(refit, 2500);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refit);
    this._tapM = { hub: c.home || null };
    const node = (k, cls, icon, label, color, ent, extra = '', conf = null, top = '', post = '') => (this._tapM[k] = conf, '') + `
      <div class="node ${cls}" data-k="${k}" data-e="${esc(ent)}" style="--c:${color}">
        ${this._s3d ? `<div class="o3d" data-o="${k}"></div>` : ''}<div class="n-top"><span class="ico"><ha-icon icon="${esc(icon)}"></ha-icon></span><span class="lbl">${esc(label)}</span>${top}</div>
        <div class="val"><span class="num">—</span><span class="unit"></span></div>
        <div class="tag"></div>${extra}<div class="sub"></div>${post}${this._xtHtml(conf)}
      </div>`;
    const links = [];
    let nodes = '';
    const whySet0 = (c.why === true ? ['pv'] : (Array.isArray(c.why) ? c.why : typeof c.why === 'string' ? [c.why] : [])).map((x) => String(x).toLowerCase());
    const pvWhy = whySet0.includes('pv') || whySet0.includes('solar');
    if (c.pv) { nodes += node('pv', 'pv' + (pvWhy ? ' has-why' : ''), c.pv.icon || 'mdi:solar-power-variant', c.pv.name || T('flow.pv'), PAL.pv, c.pv.entity, '', c.pv, pvWhy ? `<span class="why" data-w="pv" data-i="0" role="button" tabindex="0" aria-label="${esc(T('why.aria.pv'))}">?</span>` : ''); if (!this._via) links.push('pv'); }
    const hasPv2 = !!(c.pv2 && c.pv2.entity);
    if (hasPv2) { nodes += node('pv2', 'pv2', c.pv2.icon || 'mdi:solar-panel', c.pv2.name || T('flow.pv2'), PAL.pv, c.pv2.entity, '', c.pv2); if (this._via2 < 0) links.push('pv2'); }
    // solar_thermal (optional, #84): Solarthermie als eigene Kachel links unter Solar. Wärme, zählt nicht zum Strom
    const sth = c.solar_thermal && typeof c.solar_thermal === 'object' && (c.solar_thermal.entity || c.solar_thermal.daily || c.solar_thermal.collector) ? c.solar_thermal : null;
    this._sth = sth;
    if (sth) {
      const ty = String(sth.type || '').toLowerCase();
      const tanks = [].concat(Array.isArray(sth.tanks) ? sth.tanks : [], sth.tank ? [sth.tank] : [], sth.tank2 ? [sth.tank2] : []).map((x) => (typeof x === 'string' ? { entity: x } : x)).filter((x) => x && x.entity).slice(0, 3);
      this._sthTanks = tanks;
      // Temperaturen als Zeilen unter Wärme heute und Strom gespart (ein Klick öffnet den Verlauf des Sensors)
      this._sthTemps = (sth.collector ? [{ k: 'col', e: sth.collector, l: T('sth.collector') }] : []).concat(tanks.map((t, i) => ({ k: 't' + i, e: t.entity, l: t.name || (T('sth.tank') + (tanks.length > 1 ? ' ' + (i + 1) : '')) })));
      const icon = sth.icon || (/^(tube|röhre|roehre|vacuum)/.test(ty) ? 'mdi:view-parallel-outline' : /^(flat|flach)/.test(ty) ? 'mdi:solar-panel' : 'mdi:sun-thermometer');
      const sthH = node('sth', 'util sth', icon, sth.name || T('sth.title'), PAL.sth, sth.entity || sth.daily || sth.collector, '', sth);
      if (sth.line !== false) links.push('sth');
      const pvH = c.pv ? nodes.match(/\n      <div class="node pv[ "][\s\S]*?\n      <\/div>/) : null;
      if (pvH) nodes = nodes.replace(pvH[0], () => `<div class="side side-pv">${pvH[0]}${sthH}</div>`);
      else nodes += `<div class="side side-pv">${sthH}</div>`;
    }
    let gridH = '', batH = '';
    // why: true zeigt das "?" an Netz, Solar und Batterie. why: [grid, pv, battery] (oder ein einzelner Name) nur dort
    const whySet = (c.why === true ? ['grid', 'pv', 'bat'] : (Array.isArray(c.why) ? c.why : typeof c.why === 'string' ? [c.why] : [])).map((x) => ({ netz: 'grid', solar: 'pv', battery: 'bat', batterie: 'bat' }[String(x).toLowerCase()] || String(x).toLowerCase()));
    const whyBtn = (k, i) => (whySet.includes(k) ? `<span class="why" data-w="${k}" data-i="${i || 0}" role="button" tabindex="0" aria-label="${esc(k === 'grid' ? T('why.imp', { w: '' }).replace(/\s+/g, ' ').trim() : T('why.aria.' + k))}">?</span>` : '');
    const hw = (k) => (whySet.includes(k) ? ' has-why' : '');
    this._whyOn = whySet.length > 0;
    if (c.grid) { nodes += (gridH = node('grid', 'grid' + hw('grid'), c.grid.icon || 'mdi:transmission-tower', c.grid.name || T('flow.grid'), PAL.imp, c.grid.entity, '', c.grid, whyBtn('grid'))); links.push('grid'); }
    const tempBox = (b) => `<div class="socbox" data-e="${esc(b.temp)}"><div class="soc-row"><span>${T('flow.temp')}</span><b class="temp-txt">—</b></div></div>`;
    if (c.batteries.length) {
      const nB = c.batteries.length;
      const bHtml0 = c.batteries.map((b, i) => node(this._bk(i), 'bat' + hw('bat'), b.icon || 'mdi:home-battery-outline', b.name || (T('flow.battery') + (nB > 1 ? ' ' + (i + 1) : '')), PAL.bat, (b.tap === 'soc' && b.soc) || b.power || b.power_charge || b.power_discharge,
        // Klick auf Balken und Prozentzahl öffnet den Verlauf des Ladestands, der Rest der Kachel den der Leistung
        `<div class="socbox"${b.soc ? ` data-e="${esc(b.soc)}"` : ''}><div class="soc"><div class="soc-fill"></div><div class="soc-low"></div><div class="soc-high"></div></div><div class="soc-row"><span>${T(b.soc_display === 'nutzbar' ? 'bat.usable_lbl' : 'flow.soc')}</span><b class="soc-txt">—</b></div></div>${b.temp && b.soc_display !== 'nutzbar' ? tempBox(b) : ''}`, b, whyBtn('bat', i),
        // #95 (PV-Joe): bei "nutzbar" stehen Prozent und kWh zusammen, die Temperatur folgt danach
        b.temp && b.soc_display === 'nutzbar' ? tempBox(b) : '')).join('');
      // #75: pv_to_battery ohne power_out wird nicht angewendet, die erste Batterie-Kachel sagt, was fehlt
      const bHtml = this._viaMiss ? bHtml0.replace('<div class="sub"></div>', `<div class="cfgw">${T('flow.via.miss')}</div><div class="sub"></div>`) : bHtml0;
      nodes += (batH = nB > 1 ? `<div class="bats">${bHtml}</div>` : bHtml);
      c.batteries.forEach((b, i) => links.push(this._bk(i)));
      if (this._via) links.push('pvbat');
      if (this._via2 >= 0) links.push(`r:pv2:${this._bk(this._via2)}`);
      // 3D: echte Wege zwischen den Geräten, nicht über das Haus (Speicher hinter dem Zähler hängen am Haus)
      if (this._s3d) c.batteries.forEach((b, i) => {
        if (b.behind_meter === true) return;
        const k = this._bk(i);
        if (c.grid && !b.feed_in_via_home) links.push(`r:${k}:grid`);
        if (this._via && i === 0) return;
        if (c.pv) links.push(`r:pv:${k}`);
        if (c.grid) links.push(`r:grid:${k}`);
      });
    }
    if (this._s3d && c.grid) {
      if (c.pv && !c.pv.feed_in_via_home) links.push('r:pv:grid');
      if (hasPv2 && !c.pv2.feed_in_via_home) links.push('r:pv2:grid');
    }
    // #65: Gas und Wasser stehen rechts unter der Batterie (mit pv_to_battery: direkt unter dem Netz), ohne Batterie an ihrer Stelle
    const gas = c.gas && typeof c.gas === 'object' && (c.gas.entity || c.gas.daily || c.gas.heating || c.gas.hot_water) ? c.gas : null;
    // Heizöl statt Gas: gas.fuel: oil. Gleiche Kachel, Liter statt m³ und Öl als Name
    const oil = !!gas && /^(oil|öl|oel|heizöl|heizoel)$/i.test(String(gas.fuel || '').trim());
    // Wasser: ein Zähler (water: {...}) oder mehrere (water: [{...}, {...}]), dazu water2 und water3 für den Editor. Höchstens 4, je eine Kachel
    const asList = (v) => (Array.isArray(v) ? v : (v && typeof v === 'object' ? (Object.keys(v).length && Object.keys(v).every((k) => /^\d+$/.test(k)) ? Object.keys(v).sort((a, b) => a - b).map((k) => v[k]) : [v]) : []));
    const WK = ['water', 'water2', 'water3', 'water4'];
    const wats = asList(c.water).concat(asList(c.water2), asList(c.water3)).filter((w) => w && typeof w === 'object' && (w.entity || w.daily)).slice(0, 4).map((w, i) => Object.assign({}, w, { _k: WK[i], _i: i }));
    // #246 (Markus): gas.fuel: heatpump zeigt eine Wärmepumpe (Symbol, Name, in 3D das Außengerät statt der Therme). Werte wie bei Gas in kWh
    const hpump = !!gas && /^(heatpump|heat_pump|wärmepumpe|waermepumpe|wp)$/i.test(String(gas.fuel || '').trim());
    this._gas = gas; this._oil = oil; this._hpump = hpump; this._wats = wats;
    // grid_side: right (optional): Netz rechts neben dem Haus, auch in 3D. Nicht mit pv_to_battery: direkt (dort steht das Netz schon rechts)
    const gridRight = !this._via && /^(right|rechts)$/i.test(String(c.grid_side || '').trim());
    const pv2Right = hasPv2 && /^(right|rechts)$/i.test(String(c.pv2_side || (c.pv2 && c.pv2.side) || '').trim());
    let util = '';
    // generator (optional, #229): Generator oder Notstromaggregat als eigene Quelle rechts bei der Batterie. Leistung, Tageswert, Tank, Zusatzwerte.
    // Zählt nur mit add_to_home: true zum berechneten Hausverbrauch; hide_zero: true blendet die Kachel aus, solange er nichts liefert
    const gen = c.generator && typeof c.generator === 'object' && (c.generator.entity || c.generator.daily) ? c.generator : null;
    this._gen = gen;
    if (gen) {
      const fuel = gen.fuel ? `<div class="socbox gen-fuel" data-e="${esc(gen.fuel)}"><div class="soc"><div class="soc-fill"></div></div><div class="soc-row"><span>${esc(gen.fuel_name || T('gen.fuel'))}</span><b class="soc-txt">—</b></div></div>` : '';
      util += node('gen', 'util gen', gen.icon || 'mdi:engine', gen.name || T('gen.title'), PAL.gen, gen.entity || gen.daily, fuel, gen); links.push('gen');
    }
    if (gas) { util += node('gas', 'util gas', gas.icon || (oil ? 'mdi:oil' : hpump ? 'mdi:heat-pump' : 'mdi:fire'), gas.name || T(oil ? 'flow.oil' : hpump ? 'flow.heatpump' : 'flow.gas'), PAL.gas, gas.entity || gas.daily || gas.heating || gas.hot_water, '', gas); links.push('gas'); }
    wats.forEach((w) => { util += node(w._k, 'util water', w.icon || 'mdi:water', w.name || (T('flow.water') + (w._i ? ' ' + (w._i + 1) : '')), PAL.wat, w.entity || w.daily, '', w); links.push(w._k); });
    if (util) {
      const tgt = this._via && gridH ? gridH : !this._via && batH ? batH : '';
      if (tgt) nodes = nodes.replace(tgt, () => `<div class="side side-${this._via ? 'grid' : 'bat'}">${tgt}${util}</div>`);
      else nodes += `<div class="side side-${this._via ? 'grid' : 'bat'}">${util}</div>`;
    }
    // groups_columns: Gruppen pro Reihe (Standard: alle in einer Reihe). Stehen Gruppen untereinander,
    // liefen einzelne Linien durch die oberen Gruppen; ohne ausdrückliches groups_lines gilt dann die Sammel-Linie.
    // ev.tile (#249): E-Auto als eigene Kachel links über Solar. Zeigt nur an und zählt nicht mit
    const isTile = (x) => !!(x && x.ev && typeof x.ev === 'object' && x.ev.tile === true);
    const gc = Math.max(0, parseInt(c.groups_columns, 10) || 0);
    this._gc = gc;
    const nGrp = (c.consumer_groups || []).length + (c.rest !== false && !c.hide_rest && (c.consumer_groups || []).length ? 1 : 0);
    // In der Kurzansicht (compact) brechen Gruppen und Geräte frei um: ebenfalls Sammel-Linie, sofern groups_lines nicht gesetzt ist
    const cmp = !!this._cmp;
    const sam = (c.groups_lines === 'sammel' || (!c.groups_lines && ((gc > 0 && gc < nGrp) || cmp))) &&(c.consumers.some((x) => !isTile(x)) || (c.consumer_groups || []).length > 0);
    this._sam = sam;
    if (sam) links.push('bundle');
    // show_share (optional): Anteil jedes Verbrauchers am Hausverbrauch in Prozent, rechts neben dem Wert
    const showShare = c.show_share === true || String(c.show_share).toLowerCase() === 'true';
    // controls (optional, #178): Bedienelemente in der Kachel (select als Tasten, number als Regler, switch als Schalter). tap_entity: Klick öffnet diese Entität
    const ctlOf = (x) => [].concat(Array.isArray(x.controls) ? x.controls : x.controls && typeof x.controls === 'object' ? Object.keys(x.controls).sort((a, b) => a - b).map((k) => x.controls[k]) : []).map((q) => (typeof q === 'string' ? { entity: q } : q)).filter((q) => q && typeof q.entity === 'string' && /^(select|input_select|number|input_number|switch|input_boolean|button|input_button)\./.test(q.entity)).slice(0, 4);
    this._ctl = c.consumers.map(ctlOf);
    // secondary_position: title (optional, #95 PV-Joe): Zusatzwert und Kosten pro Stunde rechtsbündig in der Titelzeile statt neben den Prozenten
    const secTop = c.secondary_position === 'title';
    // E-Auto oben (optional, #205 MacSnake): ev.top: true stellt den Verbraucher als eigene, hervorgehobene Kachel über den Energiefluss
    const evTopOf = (x) => !!(x && x.ev && typeof x.ev === 'object' && x.ev.top === true);
    this._evTopSet = new Set(c.consumers.map((x, i) => (evTopOf(x) || isTile(x) ? i : -1)).filter((i) => i >= 0));
    let tiles = '';
    const consT = c.consumers.map((x, i) => {
      if (x.entity && (isTile(x) || (!sam && !evTopOf(x)))) links.push('c' + i);
      const ctl = this._ctl[i];
      if (isTile(x)) {
        const tile = node('c' + i, 'evn', x.icon || 'mdi:car-electric', x.name || x.entity, rgb(x.color, '167,139,250'), x.tap_entity || x.entity || x.secondary);
        tiles += this._s3d ? tile.replace(`data-o="c${i}"></div>`, `data-o="c${i}">${WD.D3.car('car' + i)}</div>`) : tile;
        return '';
      }
      return `<div class="cons${x.size === 'gross' || x.size === 'big' ? ' big' : (x.size === 'mittel' || x.size === 'mid' ? ' mid' : '')}${showShare && x.entity ? ' sh' : ''}${ctl.length ? ' has-ctl' : ''}${x.ev && typeof x.ev === 'object' ? ' ev' : ''}${secTop ? ' st' : ''}${evTopOf(x) ? ' evtop' : ''}" data-k="c${i}" data-e="${esc(x.tap_entity || x.entity || x.secondary)}" style="--c:${rgb(x.color, '167,139,250')}">
        ${x.image ? `<span class="ico logo"><img src="${esc(x.image)}" alt=""></span>` : `<span class="ico"><ha-icon icon="${esc(x.icon || 'mdi:power-plug')}"></ha-icon></span>`}
        <div class="c-txt">${secTop ? `<div class="c-tl"><span class="lbl">${esc(x.name || x.entity)}</span><span class="c-sec"></span></div>` : `<span class="lbl">${esc(x.name || x.entity)}</span>`}<span class="val"><span class="num">—</span><span class="unit"></span>${showShare && x.entity ? '<span class="shr"><span class="num">—</span><span class="unit">%</span></span>' : ''}</span></div>
        ${secTop ? '' : '<span class="c-sec"></span>'}${x.ev && typeof x.ev === 'object' ? `<div class="c-ev"><div class="evb"><i class="f"></i><i class="t"></i></div><span class="evt"></span></div>` : ''}${ctl.length ? `<div class="c-ctl" data-ci="${i}">${ctl.map((q, j) => `<div class="ctl" data-cj="${j}"></div>`).join('')}</div>` : ''}</div>`;
    });
    const cons = consT.filter((x, i) => !this._evTopSet.has(i)).join(''), evTop = consT.filter((x, i) => this._evTopSet.has(i)).join('');
    if (tiles) {
      // Die Auto-Kacheln stehen in derselben Spalte wie Solar (und Solarthermie), darüber
      const col = '<div class="side side-pv">';
      const pvN = nodes.match(/\n      <div class="node pv[ "][\s\S]*?\n      <\/div>/);
      if (nodes.includes(col)) nodes = nodes.replace(col, () => col + tiles);
      else if (pvN) nodes = nodes.replace(pvN[0], () => `${col}${tiles}${pvN[0]}</div>`);
      else nodes = `${col}${tiles}</div>` + nodes;
    }
    this._topDirty = true;
    // Kachel "Nicht erfasst" auch bei einzelnen Verbrauchern ohne Gruppen, aber nur wenn show_rest: true oder hide_rest: false ausdrücklich gesetzt ist (#34, #58)
    const restC = c.consumers.some((x) => !isTile(x)) && !(c.consumer_groups || []).length && (c.hide_rest === false || (c.show_rest === true && c.hide_rest !== true)) && c.rest !== false;
    if (restC && !sam) links.push('crest');
    // #95 (PV-Joe): show_share auch bei "Nicht erfasst" und in der Kurzansicht
    const consRest = restC ? `<div class="cons rest${showShare ? ' sh' : ''}" data-k="crest" style="--c:${PAL.mut}">
        <span class="ico"><ha-icon icon="mdi:help-circle-outline"></ha-icon></span>
        <div class="c-txt"><span class="lbl">${esc((c.rest && c.rest.name) || T('flow.rest'))}</span><span class="val"><span class="num">—</span><span class="unit"></span>${showShare ? '<span class="shr"><span class="num">—</span><span class="unit">%</span></span>' : ''}</span></div></div>` : '';
    const G = c.consumer_groups;
    let grps = '';
    if (G.length) {
      grps = G.map((g, i) => {
        if (!sam) links.push('g' + i);
        return `<div class="grp${this._groupLimit() ? ' limited' : ''}" data-k="g${i}" style="--c:${rgb(g.color, '167,139,250')}">
          <div class="g-hd">${g.image ? `<span class="ico logo"><img src="${esc(g.image)}" alt=""></span>` : `<span class="ico"><ha-icon icon="${esc(g.icon || 'mdi:door')}"></ha-icon></span>`}<span class="lbl">${esc(g.name)}</span></div>
          <div class="val"><span class="num">—</span><span class="unit"></span></div>
          <div class="its">${(g.items || []).map((x, j) => `<div class="it" data-i="${i}-${j}" data-e="${esc(x.entity || x.secondary)}"><i></i><span class="in">${esc(this._nm(x))}</span><b></b></div>`).join('')}${g.entity && (g.items || []).length ? `<div class="it grr" data-gr="${i}" data-e="${esc(g.entity)}" style="order:999"><i></i><span class="in">${esc(g.rest_name || T('flow.grest'))}</span><b></b></div>` : ''}</div>
        </div>`;
      }).join('');
      const showRest = c.rest !== false && !c.hide_rest;
      if (showRest) {
        if (!sam) links.push('grest');
        grps += `<div class="grp rest" data-k="grest" style="--c:${PAL.mut}">
          <div class="g-hd"><span class="ico"><ha-icon icon="mdi:help-circle-outline"></ha-icon></span><span class="lbl">${esc((c.rest && c.rest.name) || T('flow.rest'))}</span></div>
          <div class="val"><span class="num">—</span><span class="unit"></span></div>
          <div class="its"><div class="it"><span class="in rest-t"></span></div></div>
        </div>`;
      }
      const nCol = G.length + (showRest ? 1 : 0);
      grps = `<div class="groups${gc ? ' gc-fixed' : ''}" style="grid-template-columns:repeat(${gc ? Math.min(gc, nCol) : nCol},minmax(0,1fr))">${grps}</div>`;
    }
    const d = (k, lbl, color, e) => `<div class="stat${e ? ' fc' : ''}" data-s="${k}"${e ? ` data-e="${esc(e)}" role="button"` : ''} style="--c:${color}"><span><i></i>${lbl}</span><b>—</b></div>`;
    let stats = '';
    // #80 forecast_swap: Unten stehen die Prognosen für heute, morgen und übermorgen nebeneinander, der bisherige Ertrag "Solar heute" wandert
    // in die Solar-Kachel. Nur wenn pv.forecast eine Tagesprognose in kWh (oder Wh) ist
    const fsw = this._fsw = this._fcSwap();
    if (fsw) stats += d('fc0', T('stat.fc0'), PAL.pv, this._fcSwapEntity());
    else if ((c.pv && c.pv.daily) || (c.pv2 && c.pv2.daily)) stats += d('pv', T('stat.pv'), PAL.pv);
    // PV-Prognose für morgen und übermorgen (optional, z. B. Forecast.Solar oder Solcast). Antippen öffnet den Verlauf. Wunsch aus #22
    // #104: Mit Prognosen für die zweite Anlage (pv2.forecast_tomorrow, pv2.forecast_day_after) steht hier die Summe beider Anlagen
    const fe = (k) => (c.pv && c.pv[k]) || (c.pv2 && c.pv2[k]) || '';
    if (fe('forecast_tomorrow')) stats += d('fc1', T(fsw ? 'stat.fc1p' : 'stat.fc1'), PAL.pv, fe('forecast_tomorrow'));
    if (fe('forecast_day_after')) stats += d('fc2', T(fsw ? 'stat.fc2p' : 'stat.fc2'), PAL.pv, fe('forecast_day_after'));
    // #126 (Georg): grid.daily_tiles: false blendet „Bezug heute“ und „Einspeisung heute“ unten aus, z. B. wenn sie mit show_daily schon in der Netz-Kachel stehen
    if (c.grid && c.grid.daily_import && c.grid.daily_tiles !== false) stats += d('imp', T('stat.imp'), PAL.imp);
    if (c.grid && c.grid.daily_export && c.grid.daily_tiles !== false) stats += d('exp', T('stat.exp'), PAL.exp);
    // Tageswert je Verbraucher (optional, #106): eigene Kachel "<Name> heute" mit dem Sensor consumers[].daily (kWh)
    c.consumers.forEach((x, i) => { if (x && x.daily) stats += d('cd' + i, T('stat.cdaily', { n: x.daily_name || x.name || x.entity || x.daily }), rgb(x.color, '167,139,250'), x.daily); });
    // battery_today: split (optional, #95 PV-Joe): Laden und Entladen heute als zwei Kacheln in den Farben battery_charge und battery_discharge
    if (c.batteries.some((b) => b.daily_charge || b.daily_discharge)) {
      const bt = String(c.battery_today !== undefined ? c.battery_today : (c.battery && (c.battery.battery_today !== undefined ? c.battery.battery_today : c.battery.today)) || '').trim().toLowerCase();
      if (bt === 'split' || bt === 'geteilt') { const p = this._pal || PAL; stats += d('batc', T('stat.batc'), p.chg) + d('batd', T('stat.batd'), p.dis); }
      else stats += d('bat', T('stat.bat'), PAL.bat);
    }
    // Hausverbrauch heute: eigener Sensor (home.daily) oder berechnet wie die Autarkie
    if ((c.home && c.home.daily) || (((c.pv && c.pv.daily) || (c.pv2 && c.pv2.daily)) && c.grid && c.grid.daily_import)) stats += d('home', T('stat.home'), PAL.home);
    // #172: Autarkie heute nur, wenn sie sich berechnen lässt (Solar heute und Bezug heute); autarky_today: false blendet sie immer aus
    if (c.autarky_today !== false && ((c.pv && c.pv.daily) || (c.pv2 && c.pv2.daily)) && c.grid && c.grid.daily_import) stats += d('aut', T('stat.aut'), PAL.home);

    this.shadowRoot.innerHTML = `<style>${CSS}</style>
    <ha-card><div class="wrap${this._mode ? ' ' + this._mode : ''}${cmp ? ' cmp' : ''}${this._s3d ? ' s3d' : ''}${c.sky_band === true || c.sky_band === 'show' ? ' skyon' : c.sky_band === false || c.sky_band === 'hide' ? ' skyoff' : ''}${sam ? ' sam-on' : ''}${c.text_size === 'gross' ? ' ts-l' : c.text_size === 'sehr_gross' ? ' ts-xl' : ((this._lsn || this._tsn) > 1.2 ? ' ts-l' : '')}${c.animations === 'always' || c.animations === 'immer' ? ' anim-on' : this._animOff() ? ' anim-off' : ''}${this._vis === false ? ' ec-paused' : ''}"${(this._s3d && WD.D3.roof(c.roof_color)) || this._tsn || this._lsn || this._hsn || this._hls || this._hps || this._palSet ? ` style="${(this._s3d && WD.D3.roof(c.roof_color)) || ''}${this._lsn || this._tsn ? `--ts:${this._lsn || this._tsn};` : ''}${this._tsn ? `--vs:${this._tsn};` : ''}${this._hsn ? `--hs:${this._hsn};` : ''}${this._hls ? `--hls:${this._hls};` : ''}${this._hps ? `--hps:${this._hps};` : ''}${this._palSet ? `--pv:${PAL.pv};--imp:${PAL.imp};--exp:${PAL.exp};--bat:${PAL.bat};--home:${PAL.home};` : ''}"` : ''}>
      <header>
        <div class="title"><span class="live"></span>${esc(c.title || T('flow.title'))}<span class="clock"></span></div>
        <div class="pill ka"></div>
        <div class="pill wst"></div>
        <div class="pill pd" style="--c:${PAL.home}">${T('pill.aut')}<b data-p="aut">—</b></div>
        <div class="pill pd" style="--c:${PAL.exp}">${T('pill.self')}<b data-p="self">—</b></div>
        ${c.nav_path ? `<div class="navbtn" data-nav="${esc(c.nav_path)}">${esc(c.nav_label || T('flow.next'))}</div>` : ''}
      </header>
      ${c.weather ? '<div class="sky" role="button" tabindex="0" hidden><div class="sky-bar"></div><div class="sky-row"><span class="sky-lw"><span class="sky-l"></span><span class="sky-q" aria-hidden="true">?</span></span><span class="sky-r"></span></div><div class="sky-det"></div></div>' : ''}
      ${this._pcId && c.price_chart_under_weather === true ? '<div class="pchart pc-uw" hidden><div class="pc-h"></div><div class="pc-b"></div></div>' : ''}
      <div class="banner"><div class="b-ico"><ha-icon icon="mdi:white-balance-sunny"></ha-icon></div><div class="b-txt"><span class="b-title"></span><span class="b-sub"></span></div><div class="b-chips"></div></div>
      ${this._pcId && c.price_chart_under_weather !== true ? '<div class="pchart" hidden><div class="pc-h"></div><div class="pc-b"></div></div>' : ''}
      ${this._trM && !this._s3d ? `<div class="trend" hidden><div class="tr-h"><b>${T('trend.title', { m: this._trM })}</b><span class="tr-leg"><span style="--c:${PAL.pv}"><i></i>${T('trend.pv')}</span><span style="--c:${PAL.home}"><i></i>${T('trend.home')}</span><span style="--c:${PAL.exp}"><i class="a"></i>${T('trend.sur')}</span><span style="--c:${PAL.imp}"><i class="a"></i>${T('trend.def')}</span></span></div><div class="tr-w"><div class="tr-c" role="img" aria-label="${esc(T('trend.title', { m: this._trM }))}"></div><span class="tr-cur" hidden></span><span class="tr-tip" hidden></span></div><div class="tr-x"></div></div>` : ''}
      ${evTop ? `<div class="ev-top">${evTop}</div>` : ''}
      <div class="stage">
        <svg class="links">${links.map((k) => `<g class="link" data-l="${k}"><path class="track"/><path class="glow"/><path class="flow"/></g>`).join('')}</svg>
        <div class="layout${hasPv2 && !pv2Right ? ' has-pv2' : ''}${pv2Right ? ' pv2r' : ''}${pv2Right && !batH && !util ? ' pv2r-nobat' : ''}${this._via ? ' via-bat' : ''}${gridRight ? ' gr' : ''}${gridRight && (batH || util) ? ' gr-bat' : ''}">
          ${nodes}
          <div class="hub-wrap">
            <div class="hub" data-e="${esc(c.home && c.home.entity)}">
              ${this._s3d ? '<div class="o3d" data-o="home"></div>' : ''}<svg viewBox="0 0 120 120">
                <circle class="orbit" cx="60" cy="60" r="58.5"/>
                <circle class="ring-bg" cx="60" cy="60" r="52"/>
                <circle class="seg" data-g="pv" cx="60" cy="60" r="52" pathLength="100" style="color:rgb(${PAL.pv})"/>
                <circle class="seg" data-g="bat" cx="60" cy="60" r="52" pathLength="100" style="color:rgb(${PAL.dis})"/>
                <circle class="seg" data-g="grid" cx="60" cy="60" r="52" pathLength="100" style="color:rgb(${PAL.imp})"/>
              </svg>
              <div class="core">
                <span class="hico"><ha-icon icon="mdi:home-lightning-bolt-outline"></ha-icon></span>
                <div class="val"><span class="num">—</span><span class="unit"></span></div>
                <div class="hub-lbl">${esc((c.home && c.home.name) || T('flow.home'))}</div>${c.show_cost_rate === true ? '<div class="hub-cost"></div>' : ''}
              </div>
            </div>
            <div class="mix">
              <span style="--c:${PAL.pv}"><i></i>${T('mix.pv')}<b data-m="pv">—</b></span>
              ${c.battery ? `<span style="--c:${PAL.dis}"><i></i>${T('mix.bat')}<b data-m="bat">—</b></span>` : ''}
              <span style="--c:${PAL.imp}"><i></i>${T('mix.grid')}<b data-m="grid">—</b></span>
            </div>
          </div>
        </div>
        ${sam ? `<div class="sambox"><div class="sam" data-k="bundle"><span class="sam-t">${T('flow.cons_total')}</span><b class="sam-w">—</b></div>` : ''}${cons ? `<div class="consumers${c.consumers.some((x) => x.size === 'mittel' || x.size === 'mid') ? ' hm' : ''}">${cons}${consRest}</div>` : ''}
        ${grps}${sam ? '</div>' : ''}
      </div>
      <footer>${stats}</footer>
    </div></ha-card>${cmp || this._groupLimit() ? '<dialog class="gdlg"></dialog>' : ''}${this._whyOn ? '<dialog class="wdlg"></dialog>' : ''}`;

    // pv.kwp / pv2.kwp (optional, #103): Anlagenleistung in kWp. Die Solar-Kachel zeigt rechts neben der Leistung, wie viel Prozent davon gerade erzeugt werden
    [['pv', 'pv'], ['pv2', 'pv2']].forEach(([k, cl]) => { if (this._kwp(c[k]) > 0) this.shadowRoot.querySelectorAll('.node.' + cl + ' .val').forEach((v) => { v.insertAdjacentHTML('beforeend', '<span class="shr kwp-big"><span class="num">—</span><span class="unit">%</span></span>'); }); });
    // show_soc (optional): Ladestand der Batterie (gesamt, nicht "nutzbar") rechts neben der Leistung
    if (c.show_soc === true || String(c.show_soc).toLowerCase() === 'true') this.shadowRoot.querySelectorAll('.node.bat .val').forEach((v) => {
      v.insertAdjacentHTML('beforeend', '<span class="shr soc-big"><span class="num">—</span><span class="unit">%</span></span>');
      const t = v.parentElement.querySelector('.soc-txt'), b = c.batteries[(+(v.parentElement.dataset.k || '').replace(/\D/g, "") || 1) - 1];
      if (t && !(b && b.soc_display === 'nutzbar')) t.parentElement.classList.add('dup');
    });
    this._links = links.map((k) => ({ k, g: this._$(`g[data-l="${k}"]`), el: this._$(`[data-k="${k}"]`) }));
    this._3k = {};
    this._dlg = null;
    const dl = this._$('.gdlg');
    if (dl) dl.addEventListener('close', () => { this._dlg = null; });
    // Nur einmal registrieren: _build läuft bei jeder Konfigurationsänderung erneut
    if (!this._clk) {
      this._clk = true;
      this.shadowRoot.addEventListener('keydown', (e) => { if (this._hybrid) return; if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('.why')) { e.preventDefault(); const b = e.target.closest('.why'); this._whyOpen(b.dataset.w, +b.dataset.i || 0); } });
      this.shadowRoot.addEventListener('click', (e) => {
        if (this._hybrid) return;
        const dlg = this._$('.gdlg');
        if (dlg && dlg.open && (e.target === dlg || e.target.closest('.d-x'))) { dlg.close(); return; }
        const wy = e.target.closest('.why');
        if (wy) { e.stopPropagation(); this._whyOpen(wy.dataset.w, +wy.dataset.i || 0); return; }
        const wdl = this._$('.wdlg');
        if (wdl && wdl.open && (e.target === wdl || e.target.closest('.d-x'))) { wdl.close(); return; }
        const sk = e.target.closest('.sky');
        if (sk) { sk.classList.toggle('open'); return; }
        const nv = e.target.closest('[data-nav]');
        if (nv) { haNavigate(nv.dataset.nav); return; }
        // #178: Bedienelemente in der Verbraucher-Kachel öffnen kein Fenster
        if (e.target.closest('.c-ctl')) { const b = e.target.closest('[data-act]'); if (b) this._ctlAct(b); return; }
        const t = e.target.closest('[data-e]');
        // #247 (Markus): tap_action je Kachel (Solar, Netz, Batterie, Haus, Heizung …), nur auf der Kachel selbst. Ohne Einstellung wie bisher
        { const tile = e.target.closest('.node[data-k], .hub'), tk = tile && (tile.classList.contains('hub') ? 'hub' : tile.dataset.k), tc = tk && this._tapM ? this._tapM[tk] : null;
          if (tc && tc.tap_action && (!t || t === tile) && WD.doAction(this, this._hass, tc.tap_action, tile.dataset.e || null)) { if (dlg && dlg.open) dlg.close(); return; } }
        if (t && t.dataset.e) {
          // Eigenes Fenster liegt ganz oben: vor dem Verlauf von Home Assistant schließen
          if (dlg && dlg.open) dlg.close();
          this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: t.dataset.e }, bubbles: true, composed: true }));
          return;
        }
        const g = dlg && e.target.closest('.grp[data-k^="g"]:not(.rest)');
        if (g) this._openGroup(+g.dataset.k.slice(1));
      });
    }
    this._tw = {};
    this._observe();
    this._clock();
    this._kaRender();
    this._schedLayout();
  }


  // Auto-Fit: skaliert den Karteninhalt so, dass er in die sichtbare Bildschirmhöhe passt
  _fit() {
    const wrap = this._$('.wrap'), card = this._$('ha-card');
    if (!wrap || !card) return 1;
    // Banner fährt ein oder aus, Zahlen zählen hoch: Maßstab halten, danach einmal neu anpassen (sonst zuckt die Karte bei jedem Frame).
    // Laufen ständig neue Werte ein, höchstens alle 5 Sekunden neu anpassen.
    // Nicht halten, wenn sich Breite oder verfügbare Höhe geändert haben oder die Schrift gerade fertig geladen ist,
    // sonst bleibt ein falscher erster Maßstab stehen (iPad: erst klein links, dann groß).
    const now = Date.now();
    const top0 = Math.max(0, this.getBoundingClientRect().top);
    const avail0 = window.innerHeight - top0 - (this._c.fit_margin === undefined ? 8 : this._c.fit_margin);
    const settled = !this._forceFit && card.clientWidth === this._fitW && avail0 === this._fitA;
    this._forceFit = false;
    if (this._scale && settled && now < (this._bUntil || 0)) {
      if (now - (this._holdSince || now) < 5000) return this._scale;
      this._holdSince = now;
    }
    const prev = this._scale;
    wrap.style.transform = ''; wrap.style.width = ''; card.style.height = '';
    wrap.classList.remove('c2');
    const n3d = this._s3d ? [...wrap.querySelectorAll('.node[data-k]')] : [];
    const natural = () => n3d.forEach((n) => { if (n._nat3d) { n.classList.toggle('d3tall', n._nat3d[0]); n.classList.toggle('d3slim', n._nat3d[1]); } });
    natural();
    if (this._c.fit_screen === false) return (this._scale = 1);
    const top = Math.max(0, this.getBoundingClientRect().top);
    const avail = window.innerHeight - top - (this._c.fit_margin === undefined ? 8 : this._c.fit_margin);
    let s = 1;
    const cw = card.clientWidth;
    if (avail > 200 && cw && wrap.offsetHeight > avail) {
      s = Math.max(0.55, avail / wrap.offsetHeight);
      wrap.style.width = (cw / s) + 'px';
      s = Math.max(0.55, Math.min(1, avail / wrap.offsetHeight));
    }
    // #95 (iPad): Das Einpassen macht die Kacheln breiter, das Bild blieb aber ueber dem Text stehen. Nur bei grosser Schrift und
    // nicht am Handy: bei der Endbreite neu einordnen, und nur behalten, wenn die Karte dadurch niedriger wird oder groesser dargestellt werden kann
    if (s < 1 && !this._cmp && wrap.matches('.ts-l:not(.narrow),.ts-xl:not(.narrow)') && n3d.some((n) => n.classList.contains('d3tall'))) {
      const fitS = () => Math.max(0.55, Math.min(1, avail / wrap.offsetHeight));
      const classify = (k) => { wrap.style.width = (cw / k) + 'px'; this._class3d(wrap, n3d, this._mode); };
      wrap.style.width = (cw / s) + 'px';
      const before = wrap.offsetHeight * s;
      classify(s);
      let t = fitS();
      classify(t);
      t = Math.min(t, fitS()); // wird sie schmaler gestellt als zuletzt eingeordnet, dann nur breiter, nie enger
      wrap.style.width = (cw / t) + 'px';
      if (wrap.offsetHeight * t < before - 1 || t > s + 0.01) s = t;
      else natural();
    }
    // Kleine Abweichungen ignorieren: Jede Breitenänderung bricht Kacheln anders um und löst sonst die nächste Anpassung aus.
    // Vergrößern erst ab 4 %, Verkleinern ab 1,5 % (dann läuft wirklich etwas über).
    if (prev && cw === this._fitW && avail === this._fitA && ((s > prev && s - prev < 0.04) || (s < prev && prev - s < 0.015))) s = prev;
    // #119: Erst nach dem Massstab entscheiden, damit zwei Verbraucher je Reihe die uebrige Karte nie verkleinern
    if (s <= 0.551 && wrap.matches('.narrow.ts-l,.narrow.ts-xl')) wrap.classList.add('c2');
    // compact: info: Beim Verbreitern koennen die Verbraucher anders umbrechen, die Karte waere dann unten abgeschnitten. Schrittweise nachfassen
    if (s < 1 && wrap.classList.contains('cmpd')) {
      for (let i = 0; i < 30 && s > 0.55; i++) {
        wrap.style.width = (cw / s) + 'px';
        if (wrap.offsetHeight * s <= avail) break;
        s = Math.max(0.55, s - 0.01);
      }
    }
    if (s < 1) {
      wrap.style.width = (cw / s) + 'px';
      wrap.style.transform = 'scale(' + s + ')';
      card.style.height = Math.ceil(wrap.offsetHeight * s) + 'px';
    } else wrap.style.width = '';
    this._fitW = cw;
    this._fitA = avail;
    return (this._scale = s);
  }

  // Maßstab für ms Millisekunden festhalten und danach einmal neu einpassen
  _holdFit(ms) {
    const now = Date.now();
    if (now >= (this._bUntil || 0)) this._holdSince = now;
    this._bUntil = Math.max(this._bUntil || 0, now + ms);
    clearTimeout(this._bFit);
    this._bFit = setTimeout(() => this._schedLayout(), this._bUntil - now + 20);
  }
  _schedLayout() {
    if (this._lr) return;
    this._lr = requestAnimationFrame(() => { this._lr = null; this._layout(); });
  }
  // 3D: Das Bild steht nur neben dem Text, wenn dort genug Platz bleibt, sonst darüber. Gemessen wird in natürlicher Größe und nur bei neuer Breite, sonst springt die Karte
  _tall3d(wrap, w, mode) {
    const key = `${w}|${mode}`;
    if (wrap._d3Key === key) return;
    wrap._d3Key = key;
    const sw = wrap.style.width;
    wrap.style.width = '';
    const nodes = [...wrap.querySelectorAll('.node[data-k]')];
    this._class3d(wrap, nodes, mode);
    nodes.forEach((n) => { n._nat3d = [n.classList.contains('d3tall'), n.classList.contains('d3slim')]; });
    wrap.style.width = sw;
    this._forceFit = true;
  }
  // Ordnet jede Kachel bei der gerade eingestellten Breite ein: Bild daneben, klein daneben (d3slim) oder darueber (d3tall)
  _class3d(wrap, nodes, mode) {
    nodes.forEach((n) => n.classList.remove('d3tall', 'd3slim'));
    const ts = parseFloat(getComputedStyle(wrap).getPropertyValue('--ts')) || 1;
    // #67: Das Bild neben dem Text wächst mit der Schrift (bis 1,4×), also braucht die Kachel entsprechend mehr Breite
    const need = (this._cmp ? 185 : mode === 'wide' ? 320 : mode === 'narrow' ? 280 : 300) + (ts - 1) * 120 + (Math.min(ts, 1.4) - 1) * (this._cmp ? 52 : 132);
    // #95: Dazwischen eine Stufe: Bild bleibt neben dem Text, waechst aber nicht mit der Schrift. Sonst verdoppelt sich die Kachelhoehe schon durch 0,1 mehr Schrift
    const slim = need - (Math.min(Math.max(ts, 1), 1.4) - 1) * (this._cmp ? 52 : 132);
    nodes.map((n) => n.offsetWidth).forEach((nw, i) => {
      nodes[i].classList.toggle('d3tall', nw > 0 && nw < slim);
      nodes[i].classList.toggle('d3slim', nw >= slim && nw < need);
    });
    // Die Zwischenstufe nur, wenn darin nachgemessen nichts abgeschnitten wird oder ueber den Rand ragt, sonst Bild ueber den Text wie bisher
    nodes.filter((n) => n.classList.contains('d3slim')).forEach((n) => {
      const right = n.getBoundingClientRect().right, pic = n.querySelector('.o3d');
      const cut = [...n.querySelectorAll('*')].some((x) => x !== pic && !(pic && pic.contains(x)) && !x.children.length && x.textContent.trim() && ((x.clientWidth && x.scrollWidth > x.clientWidth + 1) || x.getBoundingClientRect().right > right + 1));
      if (cut) { n.classList.remove('d3slim'); n.classList.add('d3tall'); }
    });
  }
  _layout() {
    if (this._hybrid) return WD.flowHybridUI.layout(this);
    return this._layoutNative();
  }
  _layoutNative() {
    // 3D: Die Linien enden am Ring um das Haus, nicht an der ganzen Hub-Fläche mit der Zahl
    const wrap = this._$('.wrap'), st = this._$('.stage'), hub = this._$(this._s3d ? '.hub .o3d' : '.hub');
    if (!st || !hub) return;
    const w = this.getBoundingClientRect().width;
    if (!w) return;
    const mode = w >= 900 ? 'wide' : w < 600 ? 'narrow' : '';
    if (mode !== this._mode) {
      wrap.classList.remove('wide', 'narrow');
      if (mode) wrap.classList.add(mode);
      this._mode = mode;
    }
    // compact: true/immer | auto (nur auf schmalen Bildschirmen, z. B. Handy) | false/aus (Standard)
    const cm = this._c.compact, cmp = cm === true || cm === 'immer' || cm === 'info' || (cm === 'auto' && mode === 'narrow');
    if (cmp !== !!this._cmp) {
      this._cmp = cmp;
      this._build();
      if (this._hass) this._update();
      return;
    }
    // Am Handy waeren drei Spalten mit allen Zeilen zu eng, dort bleibt es bei der normalen Kurzansicht
    wrap.classList.toggle('cmpd', cm === 'info' && mode !== 'narrow');
    if (this._s3d) this._tall3d(wrap, w, mode);
    const k0 = this._fit();
    const sr = st.getBoundingClientRect();
    const hr = hub.getBoundingClientRect();
    const cx = (hr.left + hr.width / 2 - sr.left) / k0;
    // 3D: Der Ring liegt als Ellipse am Boden, sein Mittelpunkt sitzt am unteren Rand der Zeichnung (Maße aus WD.D3.ring)
    const rs = this._s3d ? hr.width / WD.D3.ring.w / k0 : 0;
    const cy = this._s3d ? (hr.bottom - sr.top) / k0 - WD.D3.ring.bottom * rs : (hr.top + hr.height / 2 - sr.top) / k0;
    const R = this._s3d ? WD.D3.ring.rx * rs : hr.width * 0.465 / k0;
    const Ry = this._s3d ? WD.D3.ring.ry * rs : R;
    // 3D: Die Kacheln neben dem Haus reichen unter den Ring, Linien zu den Verbrauchern müssen unter ihnen durch
    const walls = this._s3d ? [...this.shadowRoot.querySelectorAll('[data-k]')].filter((e) => /^(pv2?|grid|bat\d*)$/.test(e.dataset.k) && e.offsetParent).map((e) => e.getBoundingClientRect()).map((b) => ({ l: (b.left - sr.left) / k0, r: (b.right - sr.left) / k0, b: (b.bottom - sr.top) / k0 })) : [];
    for (const L of this._links) {
      if (L.k === 'pvbat') {
        // Solar -> Speicher: gerade Verbindung zwischen den beiden Kacheln (untereinander oder nebeneinander)
        const a = this._$('[data-k="pv"]'), b = this._$('[data-k="bat"]');
        const set = (d) => L.g.querySelectorAll('path').forEach((p) => p.setAttribute('d', d));
        if (!a || !b || !a.offsetParent || !b.offsetParent) { set(''); continue; }
        const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
        const A = { t: (ra.top - sr.top) / k0, b: (ra.bottom - sr.top) / k0, l: (ra.left - sr.left) / k0, r: (ra.right - sr.left) / k0 };
        const B = { t: (rb.top - sr.top) / k0, b: (rb.bottom - sr.top) / k0, l: (rb.left - sr.left) / k0, r: (rb.right - sr.left) / k0 };
        const ox = Math.min(A.r, B.r) - Math.max(A.l, B.l);
        let d;
        if (B.t >= A.b - 2 && ox > 20) { const x = (Math.max(A.l, B.l) + Math.min(A.r, B.r)) / 2; d = `M${x.toFixed(1)},${A.b.toFixed(1)} L${x.toFixed(1)},${B.t.toFixed(1)}`; }
        else if (B.l >= A.r - 2) { const y = Math.max(B.t + 12, Math.min(B.b - 12, (A.t + A.b) / 2)); d = `M${A.r.toFixed(1)},${y.toFixed(1)} L${B.l.toFixed(1)},${y.toFixed(1)}`; }
        else { set(''); continue; }
        set(d);
        continue;
      }
      if (L.k.startsWith('r:')) {
        const [, from, to] = L.k.split(':');
        const ea = this._$(`[data-k="${from}"]`), eb = this._$(`[data-k="${to}"]`);
        const set = (d) => L.g.querySelectorAll('path').forEach((p) => p.setAttribute('d', d));
        if (!ea || !eb || !ea.offsetParent || !eb.offsetParent) { set(''); continue; }
        const box = (e) => { const b = e.getBoundingClientRect(); return { t: (b.top - sr.top) / k0, b: (b.bottom - sr.top) / k0, l: (b.left - sr.left) / k0, r: (b.right - sr.left) / k0 }; };
        const A = box(ea), B = box(eb), f = (n) => n.toFixed(1);
        const ox = Math.min(A.r, B.r) - Math.max(A.l, B.l), oy = Math.min(A.b, B.b) - Math.max(A.t, B.t);
        // Zwei Linien zum selben Speicher enden versetzt
        const shift = from === 'pv' ? -9 : from === 'grid' ? 9 : 0;
        if (ox > 20 && B.t >= A.b - 2) { const x = (Math.max(A.l, B.l) + Math.min(A.r, B.r)) / 2 + shift; set(`M${f(x)},${f(A.b)} L${f(x)},${f(B.t)}`); continue; }
        if (ox > 20 && A.t >= B.b - 2) { const x = (Math.max(A.l, B.l) + Math.min(A.r, B.r)) / 2 + shift; set(`M${f(x)},${f(A.t)} L${f(x)},${f(B.b)}`); continue; }
        const dir = A.l < B.l ? 1 : -1, ax = dir > 0 ? A.r : A.l, ex = dir > 0 ? B.l : B.r;
        if (oy > 20 && Math.abs(ex - ax) < 90) { const y = (Math.max(A.t, B.t) + Math.min(A.b, B.b)) / 2 + shift; set(`M${f(ax)},${f(y)} L${f(ex)},${f(y)}`); continue; }
        // Quer über die Karte: außen um den Ring herum, als Bogen unter dem Haus
        const clamp = (v, a, b) => Math.max(a + 14, Math.min(b - 14, v));
        const ay = clamp(cy, A.t, A.b), ey = clamp(cy, B.t, B.b) + shift;
        const rx = Math.min(R + 14, Math.abs(cx - ax) - 8, Math.abs(ex - cx) - 8), ry = Ry + 14;
        const lx = cx - dir * rx, hx = cx + dir * rx;
        set(`M${f(ax)},${f(ay)} C${f(ax + dir * 30)},${f(ay)} ${f(lx)},${f(cy - 30)} ${f(lx)},${f(cy)} A${f(rx)},${f(ry)} 0 0 ${dir > 0 ? 0 : 1} ${f(hx)},${f(cy)} C${f(hx)},${f(cy - 30)} ${f(ex - dir * 30)},${f(ey)} ${f(ex)},${f(ey)}`);
        continue;
      }
      if (!L.el) continue;
      if (!L.el.offsetParent) { L.g.querySelectorAll('path').forEach((p) => p.setAttribute('d', '')); continue; }
      const r = L.el.getBoundingClientRect();
      const top = (r.top - sr.top) / k0, bottom = (r.bottom - sr.top) / k0, left = (r.left - sr.left) / k0, right = (r.right - sr.left) / k0;
      const ncx = (left + right) / 2, ncy = (top + bottom) / 2;
      let ax, ay, tx, ty;
      // Erzeuger, Netz und Batterie stehen neben dem Ring: Linie immer seitlich anschließen (nie hinter anderen Kacheln)
      const sideOnly = (this._mode !== 'narrow' || this._cmp) && (['pv', 'pv2', 'grid', 'gas', 'sth', 'gen'].includes(L.k) || L.el.classList.contains('evn') || /^water\d*$/.test(L.k) || /^bat\d*$/.test(L.k));
      if (!sideOnly && top > cy + R * 0.7) { ax = ncx; ay = top; tx = 0; ty = -1; }
      else if (!sideOnly && bottom < cy - R * 0.7) { ax = ncx; ay = bottom; tx = 0; ty = 1; }
      else if (ncx < cx) { ax = right; ay = ncy; tx = 1; ty = 0; }
      else { ax = left; ay = ncy; tx = -1; ty = 0; }
      let ang = Math.atan2(ay - cy, ax - cx);
      // Verbraucher unterhalb: Linie immer aus der Unterseite des Rings führen
      if (ty === -1) ang = Math.max(Math.PI / 2 - 0.6, Math.min(Math.PI / 2 + 0.6, ang));
      const bx = cx + Math.cos(ang) * R, by = cy + Math.sin(ang) * Ry;
      if (ty === -1 && walls.length && (this._mode !== 'narrow' || this._cmp)) {
        const lo = Math.min(ax, bx), hi = Math.max(ax, bx), dir = bx > ax ? 1 : -1;
        const near = walls.filter((w) => w.l < hi && w.r > lo && w.b <= ay), wall = Math.max(-Infinity, ...near.map((w) => w.b));
        if (wall > by) {
          // Waagerecht unter der Kachel bis hinter ihre Kante, dann hoch zum Ring. Weiter entfernte Verbraucher laufen etwas höher, so überlagern sich die Linien weniger
          const rail = wall + (ay - wall) * (0.62 - 0.3 * Math.min(1, (hi - lo) / cx));
          const qx = (dir > 0 ? Math.max(...near.map((w) => w.r)) : Math.min(...near.map((w) => w.l))) + dir * 8;
          const mx = ax + dir * Math.min(60, Math.abs(qx - ax)), f = (n) => n.toFixed(1);
          const d = `M${f(ax)},${f(ay)} C${f(ax)},${f(rail)} ${f(mx - dir * 10)},${f(rail)} ${f(mx)},${f(rail)} L${f(qx)},${f(rail)} C${f(qx + (bx - qx) * 0.5)},${f(rail)} ${f(bx)},${f(by + (rail - by) * 0.6)} ${f(bx)},${f(by)}`;
          L.g.querySelectorAll('path').forEach((p) => p.setAttribute('d', d));
          continue;
        }
      }
      const k = Math.hypot(ax - bx, ay - by) * 0.45;
      const d = `M${ax.toFixed(1)},${ay.toFixed(1)} C${(ax + tx * k).toFixed(1)},${(ay + ty * k).toFixed(1)} ${(bx + Math.cos(ang) * k).toFixed(1)},${(by + Math.sin(ang) * k).toFixed(1)} ${bx.toFixed(1)},${by.toFixed(1)}`;
      L.g.querySelectorAll('path').forEach((p) => p.setAttribute('d', d));
    }
  }

  _anim(key, target, root) {
    const numEl = root.querySelector('.num'), unitEl = root.querySelector('.unit');
    let t = this._tw[key];
    if (target === null) {
      this._tw[key] = { target: null };
      numEl.textContent = '—'; unitEl.textContent = '';
      return;
    }
    if (!t || t.target === null || t.cur === undefined) t = this._tw[key] = { cur: target };
    if (t.target === target && t.numEl === numEl) return;
    // Nur große Sprünge zählen hoch. Jedes Hochzählen schreibt in jedem Bild Text und zwingt das Gerät, neu zu messen und zu zeichnen
    // Nicht hochzählen: Animationen aus, Karte nicht sichtbar oder "Bewegung reduzieren" am Gerät
    const calm = this._animOff() || this._vis === false || (!['always', 'immer'].includes(this._c.animations) && window.matchMedia && window.matchMedia('(prefers-reduced-motion:reduce)').matches);
    if (calm || Math.abs(target - t.cur) < Math.max(50, Math.abs(t.cur) * 0.15)) {
      Object.assign(t, { cur: target, from: undefined, target, numEl, unitEl });
      const [n, u] = this._sw(target);
      if (numEl.textContent !== n) numEl.textContent = n;
      if (unitEl.textContent !== u) unitEl.textContent = u;
      return;
    }
    Object.assign(t, { from: t.cur, target, t0: performance.now(), numEl, unitEl });
    this._holdFit(950);
    if (!this._raf) this._raf = requestAnimationFrame((n) => this._tick(n));
  }
  _tick(now) {
    let running = false;
    for (const t of Object.values(this._tw)) {
      if (t.target === null || t.from === undefined || t.done) continue;
      const p = Math.min(1, (now - t.t0) / 900);
      const e = 1 - Math.pow(1 - p, 3);
      t.cur = t.from + (t.target - t.from) * e;
      const [n, u] = this._sw(t.cur);
      if (t.numEl.textContent !== n) t.numEl.textContent = n;
      if (t.unitEl.textContent !== u) t.unitEl.textContent = u;
      if (p < 1) running = true;
    }
    this._raf = running ? requestAnimationFrame((n) => this._tick(n)) : null;
  }

  // Tagesprognose aus pv.forecast (oder pv2.forecast mit k = 'pv2') in kWh (Einheit Wh, kWh oder MWh), sonst null
  _fcDay(k) {
    const c = this._c, h = this._hass, o = c[k || 'pv'], id = o && o.forecast, st = id && h ? h.states[id] : null;
    const u = st ? String(st.attributes.unit_of_measurement || '') : '';
    if (!/^(k|m)?wh$/i.test(u)) return null;
    const e = num(h, id);
    return e === null ? null : /^mwh$/i.test(u) ? e * 1000 : /^kwh$/i.test(u) ? e : e / 1000;
  }
  // #104: Summe der Tagesprognosen beider Anlagen (nur kWh-Prognosen), sonst null
  _fcDaySum() { const a = this._fcDay('pv'), b = this._fcDay('pv2'); return a === null && b === null ? null : (a || 0) + (b || 0); }
  // #104: Prognose morgen oder übermorgen (key = forecast_tomorrow / forecast_day_after): Summe aus pv und pv2, soweit vorhanden, sonst null
  _fcSum(key) {
    const c = this._c, h = this._hass, raw = rawUnits(c); let t = null;
    ['pv', 'pv2'].forEach((k) => { if (c[k] && c[k][key]) { const v = kwh(h, c[k][key], raw); if (v !== null && v !== undefined) t = (t || 0) + v; } });
    return t;
  }
  // #80: forecast_swap gilt nur mit einer Tagesprognose in Wh/kWh/MWh. Ohne hass (erster Aufbau) zählt die Einstellung allein
  _fcSwapEntity() {
    const c = this._c;
    if (c.forecast_swap !== true) return '';
    // Nur im Hybridmodus darf die DC-Anlage allein die Tagesprognose liefern.
    return (this._hybrid ? ['pv', 'pv2'] : ['pv']).map(k => c[k]?.forecast).find(id => {
      if (!id) return false;
      const st = this._hass?.states?.[id];
      return !st || /^(k|m)?wh$/i.test(String(st.attributes.unit_of_measurement || ''));
    }) || '';
  }
  _fcSwap() { return !!this._fcSwapEntity(); }

  // consumers_top (#76): Von den Einzelverbrauchern nur die N mit der höchsten Leistung zeigen, absteigend sortiert. Damit die Kacheln nicht springen,
  // wechselt die Auswahl oder Reihenfolge erst, wenn sie consumers_top_delay Sekunden (Standard 30) anders bleibt, sofort dagegen, wenn ein
  // ausgeblendeter Verbraucher den kleinsten sichtbaren deutlich übertrifft (mehr als doppelt so viel und mindestens 100 W mehr).
  // Ausgeblendete Verbraucher zählen weiter zum Hausverbrauch und zu "Nicht erfasst"; ihre Linien verschwinden mit der Kachel (_layout)
  // hide_zero: Verbraucher, Gruppen und Gruppeneinträge unter ihrer Schwelle (on_w, Standard 10 W) ausblenden. Damit nichts flackert, muss ein Eintrag
  // hide_zero_delay Sekunden (Standard 30) darunter bleiben, bevor er verschwindet. Er erscheint sofort, sobald er wieder läuft.
  // Beim Laden der Seite verschwinden ruhende Einträge gleich. Ausgeblendete zählen weiter zum Hausverbrauch und zu "Nicht erfasst"
  // #191: hide_zero_groups (Gruppen) und hide_zero_consumers (Einzelverbraucher und Geräte in Gruppen) überschreiben hide_zero je Art; ohne sie gilt hide_zero für alle
  // E-Auto in der Verbraucherkachel (Vorschau): Ladestand als Akku-Balken mit Ziel-Marke. Die Füllung zeigt die Herkunft des Ladestroms (Sonne, Speicher, Netz)
  _evPlug(ev) {
    const h = this._hass, l = Array.isArray(ev.cars) && ev.cars.length ? ev.cars : [ev];
    return l.some((x) => x && typeof x === 'object' && [x.plugged, x.status, x.charging].some((id) => id && h.states[id] && /^(on|true|plugged|plugged_in|plugged_not_charging|connected|dc_connected|ac_connected|charging|ready|waiting)$/i.test(String(h.states[id].state))));
  }
  // Mehrere Autos an einer Wallbox (#205): ev.cars, angezeigt wird das Auto, das gerade lädt (Ladestatus), sonst das angesteckte, sonst das erste
  _evCar(ev) {
    const h = this._hass;
    let car = ev, nm = '';
    if (Array.isArray(ev.cars) && ev.cars.length) {
      const sc = (x) => { const st = (id) => (id && h.states[id] ? String(h.states[id].state) : ''); const a = st(x.charging) + ' ' + st(x.status), b = st(x.plugged) + ' ' + st(x.status);
        return /\b(on|charging|true)\b/i.test(a) ? 2 : /\b(on|plugged|plugged_not_charging|connected|dc_connected|ac_connected|true)\b/i.test(b) ? 1 : 0; };
      let bi = 0, bs = -1; ev.cars.forEach((x, i) => { const v = x && typeof x === 'object' ? sc(x) : -1; if (v > bs) { bs = v; bi = i; } });
      car = ev.cars[bi] || {}; nm = car.name || '';
    }
    return { car, nm };
  }
  // E-Auto als eigene Kachel (#249): Status-Schild, Ladestand und Ladeziel wie bei den Kacheln der Quellen
  _evNode(i, el, ev, on, p) {
    const h = this._hass, { car } = this._evCar(ev);
    const soc = WD.num(h, car.soc), tgt = WD.val(h, car.target, null);
    this._set(`[data-k="c${i}"] .tag`, p === null ? T('tag.offline') : on ? T('car.charging') : this._evPlug(ev) ? T('car.plugged') : T('tag.idle'));
    const row = (l, v) => `<div class="sr"><span>${esc(l)}</span><b>${v}</b></div>`;
    const html = (car.soc ? row(T('car.soc'), soc === null ? '—' : nf(soc, 0) + ' %') : '') + (tgt === null ? '' : row(T('car.target'), nf(tgt, 0) + ' %'));
    const sub = el.querySelector('.sub');
    if (sub && sub._ev !== html) { sub._ev = html; sub.innerHTML = html; }
  }
  _evTile(el, ev, on) {
    const h = this._hass, { car, nm } = this._evCar(ev);
    const soc = WD.num(h, car.soc), tgt = WD.val(h, car.target, null);
    const sp = ev.split && typeof ev.split === 'object' ? ev.split : {};
    const pv = Math.max(0, WD.watt(h, sp.pv) || 0), bat = Math.max(0, WD.watt(h, sp.battery) || 0), gr = Math.max(0, WD.watt(h, sp.grid) || 0), tot = pv + bat + gr;
    const f = el.querySelector('.c-ev .f'), t = el.querySelector('.c-ev .t'), tx = el.querySelector('.c-ev .evt');
    if (!f) return;
    const pct = soc === null ? 0 : Math.max(0, Math.min(100, soc));
    f.style.width = pct + '%';
    let bg = 'linear-gradient(90deg,rgba(34,197,94,.55),rgb(34,197,94))';
    if (on && tot > 0) {
      const a = pv / tot * 100, b = (pv + bat) / tot * 100;
      bg = `linear-gradient(90deg,rgb(var(--pv)) 0 ${a}%,rgb(var(--bat)) ${a}% ${b}%,rgb(var(--imp)) ${b}% 100%)`;
    }
    f.style.background = bg;
    t.style.display = tgt === null ? 'none' : '';
    if (tgt !== null) t.style.left = Math.max(0, Math.min(100, tgt)) + '%';
    el.classList.toggle('evon', !!on);
    tx.textContent = (nm ? nm + ' ' : '') + (soc === null ? '' : `${nf(soc, 0)} %${tgt !== null ? ` → ${nf(tgt, 0)} %` : ''}`);
  }
  _hzOn(kind) {
    const c = this._c; if (!c) return false;
    const b = (v) => v === true || String(v).toLowerCase() === 'true';
    const o = kind === 'g' ? c.hide_zero_groups : kind === 'c' ? c.hide_zero_consumers : undefined;
    if (o !== undefined && o !== null && o !== '') return b(o);
    if (!kind) return b(c.hide_zero) || b(c.hide_zero_groups) || b(c.hide_zero_consumers);
    return b(c.hide_zero);
  }
  _hz(key, below) {
    const m = this._hzS || (this._hzS = {}), now = Date.now();
    let s = m[key];
    if (!s) { s = m[key] = { t: below ? now : 0, h: below }; if (below) this._hzDirty = true; return s.h; }
    const d0 = parseFloat(this._c.hide_zero_delay), dl = (isNaN(d0) ? 30 : Math.max(0, d0)) * 1000;
    if (!below) { s.t = 0; if (s.h) { s.h = false; this._hzDirty = true; } }
    else { if (!s.t) s.t = now; if (!s.h && now - s.t >= dl) { s.h = true; this._hzDirty = true; } }
    return s.h;
  }
  _topCons(pw) {
    const n = parseInt(this._c.consumers_top, 10);
    if (!pw.length) return;
    // E-Auto (Vorschau): hide_zero je Verbraucher, z. B. die Wallbox nur beim Laden zeigen
    const hzX = (this._c.consumers || []).some((x) => x && x.hide_zero === true);
    const hzs = this._hzOn('c') || hzX ? (this._hzS || {}) : null;
    const hzHide = (i) => !!(hzs && hzs['c' + i] && hzs['c' + i].h);
    if (!(n > 0)) {
      // #99: nach einem Neuaufbau (_build setzt _topDirty, z. B. Wechsel in die Kurzansicht) die Ausblendung wieder anwenden
      if ((!this._hzOn('c') && !hzX) || (!this._hzDirty && !this._topDirty)) return;
      this._hzDirty = false; this._topDirty = false;
      pw.forEach((w, i) => { const el = this._$(`[data-k="c${i}"]`); if (el) el.style.display = hzHide(i) ? 'none' : ''; });
      this._schedLayout();
      return;
    }
    const evT = this._evTopSet || new Set();
    const want = pw.map((w, i) => i).filter((i) => !evT.has(i)).sort((a, b) => pw[b] - pw[a] || a - b).slice(0, n);
    const cur = this._topCur, now = Date.now();
    let changed = false;
    if (cur && cur.length === want.length && cur.every((v, j) => v === want[j])) this._topPend = 0;
    else {
      const d0 = parseFloat(this._c.consumers_top_delay), dl = (isNaN(d0) ? 30 : Math.max(0, d0)) * 1000;
      const minShown = cur ? Math.min(...cur.map((i) => Math.max(0, pw[i] === undefined ? 0 : pw[i]))) : 0;
      const jump = !!cur && want.some((i) => !cur.includes(i) && pw[i] > minShown * 2 && pw[i] - minShown >= 100);
      if (!this._topPend) this._topPend = now;
      if (!cur || cur.some((i) => i >= pw.length) || jump || now - this._topPend >= dl) { this._topCur = want; this._topPend = 0; changed = true; }
    }
    if (!changed && !this._topDirty && !((this._hzOn('c') || hzX) && this._hzDirty)) return;
    this._topDirty = false; this._hzDirty = false;
    pw.forEach((w, i) => {
      const el = this._$(`[data-k="c${i}"]`);
      if (!el) return;
      if (evT.has(i)) { el.style.display = hzHide(i) ? 'none' : ''; return; }
      const pos = this._topCur.indexOf(i);
      el.style.display = pos < 0 || hzHide(i) ? 'none' : '';
      el.style.order = pos < 0 ? '' : String(pos);
    });
    const rest = this._$('[data-k="crest"]');
    if (rest) rest.style.order = '999';
    this._schedLayout();
  }

  _link(k, active, forward, color, power) {
    const L = this._links && this._links.find((x) => x.k === k);
    if (!L) return;
    L.g.classList.toggle('on', !!active);
    L.g.classList.toggle('rev', !forward);
    L.g.style.setProperty('--c', color);
    const speed = 22 + 120 * Math.min(1, Math.sqrt(Math.abs(power || 0) / 8000));
    const dur = (18 / speed).toFixed(2) + 's';
    if (L.dur !== dur) { L.dur = dur; L.g.style.setProperty('--d', dur); }
  }

  // Batterie-Prognose: geglättete Leistung (~5 min) -> Uhrzeit "voll um" / "reicht bis"
  _batForecast(bat, soc, b, idx) {
    const c = this._c, h = this._hass, cap = parseFloat((b || c.battery).capacity_kwh);
    const now = Date.now();
    const S = ((this._emaS = this._emaS || [])[idx || 0] = (this._emaS[idx || 0] || {}));
    if (bat !== null) {
      const dt = S.t ? (now - S.t) / 1000 : 0;
      const a = dt > 0 ? 1 - Math.exp(-dt / 300) : 1;
      S.v = S.v === undefined ? bat : S.v + a * (bat - S.v);
      S.t = now;
    }
    if (!cap || soc === null) return '';
    const { reserve, maxSoc } = this._limits(b);
    // Richtungswechsel oder Glättung noch nicht eingeschwungen -> aktuellen Wert nehmen
    const e = S.v || 0;
    const p = bat !== null && (Math.sign(e) !== Math.sign(bat) || Math.abs(e) < Math.abs(bat) * 0.3) ? bat : e;
    const avail = Math.max(0, (soc - reserve) / 100 * cap);
    if (p > 50 && soc < maxSoc - 0.5) {
      const hrs = ((maxSoc - soc) / 100) * cap * 1000 / p;
      if (hrs > 24) return T('bat.usable_slow', { kwh: nf(avail, 1) });
      return T('bat.full_at', { time: clock(now + hrs * 3600e3), dur: fDur(hrs) });
    }
    if (p < -50 && soc > reserve + 0.5) {
      const hrs = avail * 1000 / -p;
      if (hrs > 24) return T('bat.last_24', { kwh: nf(avail, 1) });
      return T('bat.last_until', { time: clock(now + hrs * 3600e3), dur: fDur(hrs) });
    }
    if (soc >= maxSoc - 0.5) return T('bat.full', { kwh: nf(avail, 1) });
    // #52: Reserve als eigene Zeile (vorher "x kWh (bis 15 %)" in einer Zeile, lief auf dem iPad aus der Kachel)
    return reserve > 0 ? T('bat.usable', { kwh: nf(avail, 1), res: Math.round(reserve) }) : T('bat.usable0', { kwh: nf(avail, 1) });
  }

  // Entladegrenze und Maximalladung der Batterie in Prozent: Sensor, Helfer oder fester Wert
  _bk(i) { return i ? 'bat' + (i + 1) : 'bat'; }
  // 3D: Linien nach den echten Wegen. Das Haus bekommt nur, was dort ankommt; Solar lädt direkt den Speicher und speist direkt ein.
  _routes3d(v) {
    const c = this._c, via = this._via && v.bats[0] && v.bats[0].out !== null;
    const noPv1 = !!(c.pv && c.pv.feed_in_via_home);
    const noPv2 = !!(c.pv2 && c.pv2.feed_in_via_home);
    let solar = via ? 0 : v.p1Bat + v.pv2Bat, gridLeft = v.gImp;
    const pvGrid = via || noPv1 ? 0 : v.p1Exp, pv2Grid = via || noPv2 ? 0 : v.p2Exp;
    let expLeft = Math.max(0, v.gExp - pvGrid - pv2Grid);
    const p1ToHome = v.p1Home + (noPv1 ? v.p1Exp : 0);
    this._link('pv', p1ToHome > TH, true, PAL.pv, p1ToHome);
    // #185 (chilisha): Lädt der Speicher aus dem Netz, geht der Strom einer unabhängigen PV 2 über das Haus in den Speicher. Die Hauslinie leuchtet dann auch; Einspeisung hat ihre eigene Linie r:pv2:grid
    const pv2House = (v.p2Home || 0) + (v.pv2Bat || 0) + (noPv2 ? v.p2Exp || 0 : 0);
    this._link('pv2', pv2House > TH, true, PAL.pv, pv2House);
    this._link('r:pv:grid', pvGrid > TH, true, PAL.pv, pvGrid);
    this._link('r:pv2:grid', pv2Grid > TH, true, PAL.pv, pv2Grid);
    v.bats.filter((x) => !x.lead && x.b.behind_meter !== true).forEach((x) => {
      const k = this._bk(x.i), noBat = !!x.b.feed_in_via_home;
      if (via && x.i === 0) {
        const d = noBat ? 0 : Math.min(x.out, expLeft);
        expLeft -= d;
        this._link(`r:${k}:grid`, d > TH, true, PAL.pv, d);
        // #176 (chilisha): beim Laden aus dem Netz läuft die Linie wie in 2D vom Haus zum Speicher
        const acNet = x.out - d - (x.acG || 0);
        if (x.acG > TH) this._link(k, Math.abs(acNet) > TH, acNet >= 0, acNet >= 0 ? (x.p !== null && x.p < -TH ? PAL.dis : PAL.pv) : PAL.imp, Math.abs(acNet));
        else this._link(k, x.out - d > TH, true, x.p !== null && x.p < -TH ? PAL.dis : PAL.pv, x.out - d);
        return;
      }
      const chg = Math.max(0, x.p || 0), dis = Math.max(0, -(x.p || 0));
      const fromPv = Math.min(chg, solar), fromGrid = Math.min(chg - fromPv, gridLeft), toGrid = noBat ? 0 : Math.min(dis, expLeft);
      solar -= fromPv; gridLeft -= fromGrid; expLeft -= toGrid;
      this._link(`r:pv:${k}`, fromPv > TH, true, PAL.pv, fromPv);
      this._link(`r:grid:${k}`, fromGrid > TH, true, PAL.imp, fromGrid);
      this._link(`r:${k}:grid`, toGrid > TH, true, PAL.dis, toGrid);
      this._link(k, dis - toGrid > TH, true, PAL.dis, dis - toGrid);
    });
    // Rest der Einspeisung, den kein Gerät erklärt (zum Beispiel zeitversetzte Sensoren), bleibt an der Hauslinie
    if (gridLeft > TH) this._link('grid', true, true, PAL.imp, gridLeft);
    else if (expLeft > TH) this._link('grid', true, false, PAL.exp, expLeft);
    else this._link('grid', false, true, PAL.imp, 0);
  }
  // #178: Bedienelemente der Verbraucher-Kacheln aus dem Zustand in Home Assistant zeichnen. Neu gezeichnet wird nur, was sich geändert hat (Regler nicht beim Ziehen)
  _ctlUpdate() {
    const h = this._hass;
    if (!h) return;
    (this._ctl || []).forEach((list, i) => list.forEach((q, j) => {
      const el = this._$(`.c-ctl[data-ci="${i}"] .ctl[data-cj="${j}"]`);
      if (!el) return;
      const st = h.states[q.entity], a = (st && st.attributes) || {}, dom = q.entity.split('.')[0];
      const name = q.name || '', s = st ? String(st.state) : 'unavailable', dis = !st || s === 'unavailable';
      if (/select$/.test(dom)) {
        const opts = (Array.isArray(q.options) && q.options.length ? q.options : a.options || []).map(String);
        const sig = 's|' + opts.join('|') + '|' + s + '|' + dis;
        if (el.dataset.sig === sig) return;
        el.dataset.sig = sig;
        el.innerHTML = `${name ? `<span class="ctl-n">${esc(name)}</span>` : ''}<div class="chips">${opts.map((o) => `<button type="button" class="cbtn${o === s ? ' a' : ''}" data-act="sel" data-ent="${esc(q.entity)}" data-v="${esc(o)}"${dis ? ' disabled' : ''}>${esc((q.labels && q.labels[o]) || o)}</button>`).join('')}</div>`;
      } else if (/number$/.test(dom)) {
        const min = +(q.min !== undefined ? q.min : a.min !== undefined ? a.min : 0), max = +(q.max !== undefined ? q.max : a.max !== undefined ? a.max : 100), step = +(q.step || a.step || 1), u = q.unit || a.unit_of_measurement || '';
        const v = parseFloat(s), fmt = (x) => nf(x, step < 1 ? 1 : 0) + (u ? ' ' + u : '');
        const inp = el.querySelector('input');
        if (inp && (this._ctlDrag === inp || (this.shadowRoot.activeElement === inp && Date.now() - (this._ctlAt || 0) < 4000))) return;
        const sig = 'n|' + min + '|' + max + '|' + step + '|' + s + '|' + dis;
        if (el.dataset.sig === sig) return;
        el.dataset.sig = sig;
        el.innerHTML = `<div class="ctl-h"><span>${esc(name || a.friendly_name || '')}</span><b>${isNaN(v) ? '—' : fmt(v)}</b></div><input type="range" min="${min}" max="${max}" step="${step}" value="${isNaN(v) ? min : v}" data-ent="${esc(q.entity)}"${dis ? ' disabled' : ''} style="--p:${isNaN(v) || max <= min ? 0 : ((v - min) / (max - min)) * 100}%"><div class="ctl-r"><span>${fmt(min)}</span><span>${fmt(max)}</span></div>`;
        const r = el.querySelector('input');
        const show = () => { const x = +r.value; r.style.setProperty('--p', (max > min ? ((x - min) / (max - min)) * 100 : 0) + '%'); el.querySelector('.ctl-h b').textContent = fmt(x); };
        r.addEventListener('pointerdown', () => { this._ctlDrag = r; });
        r.addEventListener('input', () => { this._ctlAt = Date.now(); show(); });
        r.addEventListener('change', () => { this._ctlDrag = null; this._ctlAt = Date.now(); h.callService(dom, 'set_value', { entity_id: q.entity, value: +r.value }); });
      } else {
        const on = s === 'on', btn = /button$/.test(dom);
        const sig = 'b|' + s + '|' + dis;
        if (el.dataset.sig === sig) return;
        el.dataset.sig = sig;
        el.innerHTML = `<div class="chips"><button type="button" class="cbtn${on ? ' a' : ''}" data-act="${btn ? 'press' : 'tog'}" data-ent="${esc(q.entity)}"${dis ? ' disabled' : ''}>${esc(name || a.friendly_name || q.entity)}${btn ? '' : ` · ${T(on ? 'ctl.on' : 'ctl.off')}`}</button></div>`;
      }
    }));
  }
  _ctlAct(b) {
    const h = this._hass, ent = b.dataset.ent;
    if (!h || !ent || b.disabled) return;
    const dom = ent.split('.')[0];
    if (b.dataset.act === 'sel') h.callService(dom, 'select_option', { entity_id: ent, option: b.dataset.v });
    else if (b.dataset.act === 'press') h.callService(dom, 'press', { entity_id: ent });
    else h.callService(dom, 'toggle', { entity_id: ent });
  }
  // #65: Gas und Wasser. Großer Wert: Leistung bzw. Durchfluss (entity), sonst der Verbrauch heute. Zählt nicht zum Strom
  _utilUpdate() {
    const h = this._hass, out = {};
    const row = (label, v) => `<div class="sr"><span>${label}</span> <b>${v}</b></div>`;
    const big = (el, n, u) => { const ne = el.querySelector('.num'), ue = el.querySelector('.unit'); if (ne.textContent !== n) ne.textContent = n; if (ue.textContent !== u) ue.textContent = u; };
    // #229 Generator: Leistung groß, „Läuft“ als Schlagwort, Tageswert als Zeile, Tankfüllstand als Balken
    const gn = this._gen;
    if (gn) {
      const el = this._$('[data-k="gen"]');
      if (el) {
        let p = gn.entity ? watt(h, gn.entity) : null;
        if (p !== null && (gn.invert === true || String(gn.invert).toLowerCase() === 'true')) p = -p;
        if (p !== null) p = Math.max(0, p);
        const on = p !== null && p > TH;
        const hide = gn.hide_zero === true && !on;
        if ((el.style.display === 'none') !== hide) { el.style.display = hide ? 'none' : ''; this._schedLayout(); }
        el.classList.toggle('on', on);
        el.style.setProperty('--c', on ? PAL.gen : PAL.mut);
        const dv = gn.daily ? (WD.kwh ? WD.kwh(h, gn.daily) : null) : null;
        if (p !== null) this._anim('gen', p, el);
        else if (dv !== null && dv !== undefined) big(el, this._fk(dv), 'kWh');
        else big(el, '—', '');
        this._set('.gen .tag', p !== null ? (on ? T('gen.run') : T('tag.idle')) : T('tag.today'));
        this._set('.gen .sub', gn.daily && p !== null ? row(T('gen.today'), dv !== null && dv !== undefined ? this._fk(dv) + ' kWh' : '—') : '', true);
        if (gn.fuel) {
          const fs = h.states[gn.fuel], fv = fs ? parseFloat(String(fs.state).replace(',', '.')) : NaN, fu = fs && fs.attributes ? String(fs.attributes.unit_of_measurement || '') : '';
          const pct = fu === '%' || fu === '' ? fv : NaN;
          const fill = el.querySelector('.gen-fuel .soc-fill');
          if (fill) fill.style.width = (isNaN(pct) ? 0 : Math.max(0, Math.min(100, pct))) + '%';
          this._set('.gen-fuel .soc-txt', isNaN(fv) ? '—' : nf(fv, 0) + ' ' + (fu || '%'));
        }
        this._link('gen', on, true, PAL.gen, p !== null ? p : 0);
        out.gen = { p, on };
      }
    }
    const g = this._gas;
    if (g) {
      const oil = this._oil, el = this._$('[data-k="gas"]'), f = parseFloat(String(oil ? (g.kwh_per_l === undefined ? 10 : g.kwh_per_l) : g.kwh_per_m3 || '').replace(',', '.')) || 0;
      const p = g.entity ? watt(h, g.entity) : null;
      const hv = g.heating ? gasVal(this._dState(h, g.heating), g.heating, f, oil) : null, wv = g.hot_water ? gasVal(this._dState(h, g.hot_water), g.hot_water, f, oil) : null, dv = g.daily ? gasVal(this._dState(h, g.daily), g.daily, f, oil) : null;
      const parts = [hv, wv].filter(Boolean), tot = dv || (parts.length ? { kwh: parts.some((x) => x.kwh === null) ? null : parts.reduce((a, x) => a + x.kwh, 0), m3: parts.every((x) => x.m3 !== null) ? parts.reduce((a, x) => a + x.m3, 0) : null } : null);
      // m³ ohne kwh_per_m3: Anzeige in m³
      const lit = (v) => nf(v, v < 10 ? 1 : 0);
      const fmt = (x) => (!x ? '—' : oil && x.m3 !== null ? lit(x.m3) + ' L' : x.kwh !== null ? this._fk(x.kwh) + ' kWh' : x.m3 !== null ? nf(x.m3, 2) + ' m³' : '—');
      const on = p !== null ? p > TH : !!(tot && ((tot.kwh || 0) > 0 || (tot.m3 || 0) > 0));
      el.classList.toggle('on', on);
      el.style.setProperty('--c', on ? PAL.gas : PAL.mut);
      if (p !== null) this._anim('gas', p, el);
      else if (!tot) big(el, '—', '');
      else if (oil && tot.m3 !== null) big(el, lit(tot.m3), 'L');
      else if (tot.kwh !== null) { const t = this._fk(tot.kwh); big(el, t, 'kWh'); }
      else big(el, nf(tot.m3, 2), 'm³');
      // #246 (Markus): gas.status zeigt den Zustand der Heizung aus einem Sensor (z. B. Heizen, Warmwasser, Abtauen, Aus) statt „Heizt“/„Inaktiv“
      const gst = g.status && h && h.states[g.status] ? h.states[g.status] : null, gsv = gst && !['unknown', 'unavailable', ''].includes(gst.state) ? (h.formatEntityState ? h.formatEntityState(gst) : gst.state) : null;
      this._set('.gas .tag', gsv !== null ? esc(gsv) : p !== null ? (p > TH ? T('tag.gas.on') : T('tag.idle')) : T('tag.today'));
      const rows = [];
      if (g.heating) rows.push(row(T('gas.heat'), fmt(hv)));
      if (g.hot_water) rows.push(row(T('gas.hw'), fmt(wv)));
      // Mit Leistung oben: Summe heute als Zeile, außer sie stünde schon als einzige Aufteilung da
      if (p !== null && tot && (g.daily || rows.length !== 1)) rows.push(row(T('gas.today'), fmt(tot)));
      // Preis (optional, #202): Kosten heute aus Preis je kWh (bei m³-Zählern je m³)
      const gpr = WD.price(h, g.cost_per_unit_entity, typeof g.cost_per_unit === 'number' ? g.cost_per_unit * 100 : null, null), gq = tot ? (oil ? tot.m3 : tot.kwh !== null ? tot.kwh : tot.m3) : null;
      if (gpr !== null && gq !== null && tot) rows.push(row(T('fuel.cost'), nf(gq * gpr, 2) + ' ' + cur()));
      this._set('.gas .sub', rows.join(''), true);
      // #246 (Markus): Eine Wärmepumpe verbraucht Strom: die Linie läuft vom Haus zur Wärmepumpe
      this._link('gas', on, !this._hpump, PAL.gas, p !== null ? p : 0);
      out.gas = { p, on };
    }
    // #84 Solarthermie: Leistung (kW oder W) groß, Pumpe als Schlagwort, Wärme heute und gesparter Strom als Zeilen, Temperaturen als Felder
    const st = this._sth;
    if (st) {
      const el = this._$('[data-k="sth"]');
      if (el) {
        const p = st.entity ? watt(h, st.entity) : null;
        const ps = st.pump && h.states[st.pump] ? String(h.states[st.pump].state).toLowerCase() : null;
        const pumpOn = ps === null ? null : /^(on|an|ein|true|running|läuft|laeuft|active|aktiv|heat|heating)$/.test(ps) || (parseFloat(ps.replace(',', '.')) > 0);
        const on = pumpOn !== null ? pumpOn : p !== null && p > TH;
        el.classList.toggle('on', on);
        el.style.setProperty('--c', on ? PAL.sth : PAL.mut);
        const kwh = (id) => { if (!id) return null; const v = WD.kwh ? WD.kwh(h, id) : null; if (v !== null && v !== undefined) return v; const s = h.states[id]; if (!s) return null; const n = parseFloat(String(s.state).replace(',', '.')); if (isNaN(n)) return null; const u = String((s.attributes && s.attributes.unit_of_measurement) || 'kWh'); return /^wh$/i.test(u) ? n / 1000 : /^mwh$/i.test(u) ? n * 1000 : n; };
        const dh = kwh(st.daily), sv = kwh(st.saved);
        if (p !== null) this._anim('sth', p, el);
        else if (dh !== null) big(el, this._fk(dh), 'kWh');
        else big(el, '—', '');
        this._set('.sth .tag', pumpOn !== null ? T(pumpOn ? 'sth.pump.on' : 'sth.pump.off') : p !== null ? (on ? T('sth.on') : T('tag.idle')) : T('tag.today'));
        const rows = [];
        if (st.daily && p !== null) rows.push(row(T('sth.today'), dh !== null ? this._fk(dh) + ' kWh' : '—'));
        if (st.saved) rows.push(row(T('sth.saved'), sv !== null ? this._fk(sv) + ' kWh' : '—'));
        (this._sthTemps || []).forEach((t) => {
          const s = h.states[t.e], n = s ? parseFloat(String(s.state).replace(',', '.')) : NaN;
          rows.push(`<div class="sr st-t${t.k === 'col' ? ' hot' : ''}${t === this._sthTemps[0] && rows.length ? ' st-first' : ''}" data-e="${esc(t.e)}"><span>${esc(t.l)}</span> <b>${isNaN(n) ? '—' : nf(n, 0) + ' °C'}</b></div>`);
        });
        this._set('.sth .sub', rows.join(''), true);
        if (st.line !== false) this._link('sth', on, true, PAL.sth, p !== null ? p : 0);
        out.sth = { p, on };
      }
    }
    out.waters = [];
    (this._wats || []).forEach((w) => {
      const k = w._k, el = this._$(`[data-k="${k}"]`);
      if (!el) return;
      const fl = w.entity ? flowLmin(h, w.entity) : null, dl = w.daily ? waterL(this._dState(h, w.daily), w.daily) : null;
      const fmtL = (l) => (l === null ? '—' : l >= 1000 ? nf(l / 1000, 2) + ' m³' : nf(l, 0) + ' L');
      const on = fl !== null ? fl > 0.05 : (dl || 0) > 0;
      el.classList.toggle('on', on);
      el.style.setProperty('--c', on ? PAL.wat : PAL.mut);
      if (fl !== null) big(el, nf(fl, fl < 10 ? 1 : 0), 'l/min');
      else if (dl !== null) { const [n, u] = fmtL(dl).split(' '); big(el, n, u); }
      else big(el, '—', '');
      this._set(`[data-k="${k}"] .tag`, fl !== null ? (fl > 0.05 ? T('tag.water.on') : T('tag.idle')) : T('tag.today'));
      // Preis (optional, #202): Kosten heute aus Preis je m³
      const wpr = WD.price(h, w.cost_per_m3_entity, typeof w.cost_per_m3 === 'number' ? w.cost_per_m3 * 100 : null, null);
      const wcost = wpr !== null && dl !== null ? row(T('fuel.cost'), nf(dl / 1000 * wpr, 2) + ' ' + cur()) : '';
      this._set(`[data-k="${k}"] .sub`, (fl !== null && dl !== null ? row(T('gas.today'), fmtL(dl)) : '') + wcost, true);
      this._link(k, on, true, PAL.wat, fl !== null ? fl * 100 : 0);
      out.waters.push({ k, fl, on, name: w.name || (T('flow.water') + (w._i ? ' ' + (w._i + 1) : '')) });
    });
    return out;
  }
  // 3D-Objekte: nur neu zeichnen, wenn sich die gerundeten Werte ändern
  _draw3d(v) {
    const D3 = WD.D3, c = this._c, large = !this._cmp, q = (w) => (w === null || w === undefined ? 'x' : Math.round(w / (Math.abs(w) < 200 ? 5 : 25)));
    const put = (k, key, fn) => {
      const el = this._$(`[data-o="${k}"]`);
      if (!el || this._3k[k] === key) return;
      this._3k[k] = key;
      D3.draw(el, fn());
    };
    const solar = (k, cfg, w) => {
      const list = (cfg.strings || []).map((s) => watt(this._hass, s.entity) || 0);
      const strs = list.length ? list : [w / 3, w / 3, w / 3];
      // Ohne peak_w gilt die höchste bisher gesehene Leistung als Maßstab für die Helligkeit
      this._pvMax = Math.max(this._pvMax || 1000, w);
      const peak = (parseFloat(cfg.peak_w) || this._pvMax) / strs.length;
      put(k, [strs.map(q).join(), Math.round(peak), large].join(), () => D3.solar(strs, k, large && !!list.length, peak, cfg.name || T('flow.pv')));
    };
    if (c.pv) solar('pv', c.pv, Math.max(0, v.pv1 || 0));
    if (c.pv2 && c.pv2.entity) solar('pv2', c.pv2, Math.max(0, v.pv2 || 0));
    if (c.grid) { const g = v.grid || 0, approx = this._hybrid && !!this._hyView?.tiles.find(t => t.key === 'grid')?.approximate, show = large && !(this._hybrid && v.grid === null); put('grid', [q(this._hybrid ? v.grid : g), show, ...(this._hybrid ? [approx] : [])].join(), () => D3.meter(g, 'grid', show, (approx ? '≈ ' : '') + this._fW(g), c.grid.name || T('flow.grid'))); }
    v.bats.filter((x) => !x.lead).forEach((x) => {
      const k = this._bk(x.i), p = x.p || 0, grp = [x].concat(x.shared || []);
      const socs = grp.map((o) => (o.soc === null ? null : Math.round(o.soc)));
      const name = grp.map((o, i) => o.b.name || T('flow.battery') + ' ' + (o.i + 1)).join(' · ');
      put(k, [socs.join(), q(p), large].join(), () => D3.stack(socs, p, k, large, name));
      if (grp.length > 1) {
        const el = this._$(`[data-k="${k}"]`);
        el.querySelector('.lbl').textContent = name;
        el.querySelector('.soc-txt').parentElement.classList.remove('dup');
        el.querySelector('.soc-txt').textContent = socs.map((s) => (s === null ? '—' : s + ' %')).join(' / ');
        // Turm: Die zweite Kachel ist ausgeblendet, also stehen beide Temperaturen in der ersten. Ein Tipp öffnet den ersten Sensor.
        const withTemp = grp.filter((o) => o.b.temp);
        if (withTemp.length) {
          if (!el.querySelector('.temp-txt')) el.querySelector('.socbox').insertAdjacentHTML('afterend', `<div class="socbox" data-e="${esc(withTemp[0].b.temp)}"><div class="soc-row"><span>${T('flow.temp')}</span><b class="temp-txt">—</b></div></div>`);
          el.querySelector('.temp-txt').textContent = grp.map((o) => this._temp(o.b.temp)).join(' / ');
        }
      }
    });
    // #65: Gastherme und Wasserzähler
    const u = v.util || {};
    // #84: Solarthermie-Kollektor als 3D-Objekt: leuchtet, wenn die Pumpe läuft oder Leistung kommt. Flach oder Röhre je nach type
    if (u.sth && this._sth) {
      const sp = u.sth.p, ty = /^(tube|röhre|roehre|vacuum)/.test(String(this._sth.type || '').toLowerCase()) ? 'tube' : 'flat';
      this._sthMax = Math.max(this._sthMax || 1000, sp || 0);
      const lvl = u.sth.on ? Math.max(sp || 0, this._sthMax * 0.3) : 0;
      put('sth', [ty, u.sth.on, q(lvl), large].join(), () => D3.solar([lvl], 'sth', false, this._sthMax, this._sth.name || T('sth.title'), ty));
    }
    if (u.gas) { const gp = u.gas.p; put('gas', [u.gas.on, q(gp), large].join(), () => D3[this._hpump ? 'heatpump' : 'boiler'](u.gas.on, 'gas', large, gp !== null ? this._fW(gp) : '', (this._gas && this._gas.name) || T(this._oil ? 'flow.oil' : this._hpump ? 'flow.heatpump' : 'flow.gas'))); }
    (u.waters || []).forEach((wm) => { const fl = wm.fl; put(wm.k, [wm.on, fl === null ? 'x' : Math.round(fl * 2), large].join(), () => D3.wmeter(fl || 0, wm.k, large, fl !== null ? nf(fl, fl < 10 ? 1 : 0) + ' l/min' : '', wm.name)); });
    const form = c.house_style === 'flach' ? 'modern' : 'sattel', s = v.src;
    put('home', [q(v.home), q(s.pv), q(s.bat), q(s.imp), form, large].join(), () => D3.house(v.home, s, 'home', form, large, (c.home && c.home.name) || T('flow.home')));
  }
  _temp(id) {
    const ts = id && this._hass.states[id], tv = ts ? parseFloat(ts.state) : NaN;
    return isNaN(tv) ? '—' : `${nf(tv, 1)} ${ts.attributes.unit_of_measurement || '°C'}`;
  }
  _limits(bb) {
    const h = this._hass, b = bb || (this._c && this._c.battery) || {};
    const lim = (sensor, fixed, def) => {
      const v = val(h, sensor, null);
      if (v !== null && !isNaN(v)) return Math.max(0, Math.min(100, v));
      return typeof fixed === 'number' ? Math.max(0, Math.min(100, fixed)) : def;
    };
    const reserve = lim(b.reserve_soc, b.reserve_pct, 0);
    const maxSoc = Math.max(reserve + 1, lim(b.max_soc, b.max_pct, 100));
    return { reserve, maxSoc };
  }

  // Präsenz-Banner: PV-Überschuss oder hoher Netzbezug (mit Verzögerung gegen Flackern)
  _banner(x) {
    const c = this._c, h = this._hass, el = this._$('.banner');
    if (!el) return;
    const sc = c.surplus || {}, gc = c.grid_alert || {};
    const now = Date.now();
    const price = WD.priceNow(h, c, null), feed = WD.price(h, c.feed_in, c.feed_in_ct, 0);
    // #182: threshold 0 heißt „immer, sobald etwas fließt“ (vorher wurde 0 zu 1000 bzw. 1500)
    const thr = (v, d) => { const n = parseFloat(String(v === undefined || v === null ? '' : v).replace(',', '.')); return isNaN(n) || n < 0 ? d : n; };
    const thrS = thr(sc.threshold, 1500), thrG = thr(gc.threshold, 1000);
    const delayS = thr(sc.delay, 60) * 1000, delayG = thr(gc.delay, 120) * 1000;
    const surOn = sc.enabled !== false && x.gExp > Math.max(thrS ? 0 : 1, this._modeB === 'sur' ? thrS * 0.7 : thrS);
    const impOn = gc.enabled !== false && x.gImp > Math.max(thrG ? 0 : 1, this._modeB === 'imp' ? thrG * 0.7 : thrG);
    this._surT = surOn ? (this._surT || now) : 0;
    this._impT = impOn ? (this._impT || now) : 0;
    let mode = null;
    if (surOn && now - this._surT >= delayS) mode = 'sur';
    else if (impOn && now - this._impT >= delayG) mode = 'imp';
    // Nachprüfen, sobald die Verzögerung abgelaufen ist (auch ohne neue Sensorwerte)
    clearTimeout(this._bT);
    if (!mode && (surOn || impOn)) this._bT = setTimeout(() => this._update(), 5000);
    if (!!mode !== el.classList.contains('show')) {
      // Ein- und Ausblenden dauert 0,6 s: so lange nicht neu skalieren, danach einmal
      this._holdFit(700);
    }
    this._modeB = mode;
    el.classList.toggle('show', !!mode);
    el.classList.toggle('sur', mode === 'sur');
    el.classList.toggle('imp', mode === 'imp');
    if (!mode) return;
    const icon = el.querySelector('ha-icon');
    let title, sub, chips = '';
    if (mode === 'sur') {
      icon.setAttribute('icon', 'mdi:white-balance-sunny');
      title = '☀ ' + T('ban.surplus', { w: this._fW(x.gExp) });
      const gain = price === null ? null : x.gExp / 1000 * Math.max(0, price - feed);
      sub = (x.soc !== null && x.soc >= 95 ? T('ban.batfull') : '') + (gain === null ? T('ban.tonet0') : T('ban.tonet', { gain: nf(gain, 2), cur: cur() }));
      chips = (sc.suggestions || []).map((s) => {
        const st = s.entity && h.states[s.entity];
        const running = st && (st.state === 'on' || (parseFloat(st.state) || 0) > 10);
        if (!running && s.power && s.power > x.gExp) return '';
        return `<span class="chip${running ? ' run' : ''}"><ha-icon icon="${esc(s.icon || 'mdi:power-plug')}"></ha-icon>${running ? '✓ ' + (s.running ? esc(s.running) : T('ban.running', { name: esc(s.name) })) : esc(s.name)}</span>`;
      }).join('');
    } else {
      icon.setAttribute('icon', 'mdi:transmission-tower-import');
      title = '⚡ ' + T('ban.fromgrid', { w: this._fW(x.gImp) });
      const cost = price === null ? null : x.gImp / 1000 * price;
      let why = x.soc !== null && x.soc <= this._limits().reserve + 2 ? T('ban.batempty') : (x.bat !== null && -x.bat > 3000 ? T('ban.batlimit') : '');
      let big = null;
      (c.consumers || []).concat(...(c.consumer_groups || []).map((g) => g.items || [])).forEach((s) => { const w = s.entity ? this._cw(s) : null; if (w && w > 500 && (!big || w > big.w)) big = { n: s.name, w }; });
      if (big) why = (why ? why + ' · ' : '') + `${esc(big.n)}: ${this._fW(big.w)}`;
      sub = (cost === null ? '' : T('ban.cost', { cost: nf(cost, 2), cur: cur() }) + (why ? ' · ' : '')) + why;
    }
    this._set('.b-title', title);
    this._set('.b-sub', sub, true);
    this._set('.b-chips', chips, true);
  }

  _groupLimit() {
    const n = this._c.consumer_groups_limit;
    return Number.isSafeInteger(n) && n > 0 ? n : 0;
  }

  // consumer_groups_sort: leistung. Aktive Geräte (über on_w) nach Leistung absteigend, darunter die übrigen in eingetragener Reihenfolge.
  // Gegen Springen: höchstens alle 10 s neu ordnen, und ein Gerät überholt seinen Vordermann nur mit deutlich mehr Leistung (10 % und 20 W)
  _sortGroup(i, g) {
    const limit = this._groupLimit();
    if (limit) {
      // Nur die Anzeige begrenzen. Summe und Dialog brauchen weiterhin sämtliche Geräte.
      // Gegen Springen wie bei consumer_groups_sort: höchstens alle 10 s neu ordnen, ein Gerät überholt nur mit mehr als 10 % und 20 W
      const items = g.items || [], now = Date.now(), w = items.map((x) => { const v = x.entity ? this._cw(x) : null; return v === null ? -Infinity : v; });
      let ord = this._gOrd[i];
      if (!ord || ord.length !== items.length) {
        ord = items.map((x, j) => j).sort((a, b) => w[b] - w[a]); ord.t = now;
      } else if (now - (ord.t || 0) >= 10000) {
        ord = ord.slice();
        const ahead = (a, b) => (w[b] === -Infinity ? w[a] > -Infinity : w[a] > w[b] * 1.1 && w[a] - w[b] > 20);
        for (let pass = 0; pass < items.length; pass++) {
          let moved = false;
          for (let k = 0; k + 1 < ord.length; k++) { const a = ord[k], b = ord[k + 1]; if (ahead(b, a)) { ord[k] = b; ord[k + 1] = a; moved = true; } }
          if (!moved) break;
        }
        ord.t = now;
      }
      this._gOrd[i] = ord;
      const ranked = ord.map((j) => ({ j }));
      let visible = 0;
      ranked.forEach(({ j }, rank) => {
        const row = this._$(`[data-i="${i}-${j}"]`);
        if (!row) return;
        row.style.order = String(rank);
        row.style.display = !row.classList.contains('off') && visible++ < limit ? '' : 'none';
      });
      return;
    }
    const items = g.items || [], now = Date.now();
    let ord = this._gOrd[i];
    if (ord && ord.length === items.length && now - (ord.t || 0) < 10000) return;
    const p = items.map((x) => { const w = x.entity ? this._cw(x) : null; return w !== null && w > onW(x) ? w : -1; });
    ord = ord && ord.length === items.length ? ord.slice() : items.map((x, j) => j);
    const ahead = (a, b) => (p[b] < 0 ? p[a] >= 0 || false : p[a] >= 0 && p[a] > p[b] * 1.1 && p[a] - p[b] > 20);
    for (let pass = 0; pass < items.length; pass++) {
      let moved = false;
      for (let k = 0; k + 1 < ord.length; k++) {
        const a = ord[k], b = ord[k + 1];
        // Inaktive untereinander: zurück in die eingetragene Reihenfolge
        if (ahead(b, a) || (p[a] < 0 && p[b] < 0 && b < a)) { ord[k] = b; ord[k + 1] = a; moved = true; }
      }
      if (!moved) break;
    }
    ord.t = now;
    this._gOrd[i] = ord;
    ord.forEach((j, n) => { const it = this._$(`[data-i="${i}-${j}"]`); if (it && it.style.order !== String(n)) it.style.order = String(n); });
  }

  // Kurzansicht: Fenster mit allen Geräten einer Gruppe, Werte laufen live mit
  _openGroup(i, updateDialog = null) {
    const g = (this._c.consumer_groups || [])[i], dl = this._$('.gdlg'), h = this._hass;
    if (!g || !dl || !h) return;
    const rows = (g.items || []).map((x, j) => {
      const st = x.entity ? h.states[x.entity] : null;
      if (!updateDialog && x.entity && (!st || st.state === 'unavailable')) return '';
      const o = (this._gSort || this._groupLimit()) && this._gOrd[i] ? this._gOrd[i].indexOf(j) : -1;
      return `<div class="d-it" data-j="${j}" data-e="${esc(x.entity || x.secondary)}"${o >= 0 ? ` style="order:${o}"` : ''}><i></i><span class="in">${esc(this._nm(x))}</span><b></b></div>`;
    }).join('');
    const ico = g.image ? `<span class="ico logo"><img src="${esc(g.image)}" alt=""></span>` : `<span class="ico"><ha-icon icon="${esc(g.icon || 'mdi:door')}"></ha-icon></span>`;
    dl.style.setProperty('--c', rgb(g.color, '167,139,250'));
    const rr = g.entity ? `<div class="d-it" data-j="r" data-e="${esc(g.entity)}" style="order:999"><i></i><span class="in">${esc(g.rest_name || T('flow.grest'))}</span><b></b></div>` : '';
    dl.innerHTML = `<div class="d-hd">${ico}<span class="d-name">${esc(g.name)}</span><b class="d-sum"></b><button class="d-x" aria-label="${T('close')}">×</button></div><div class="d-its">${rows}${rr}</div>`;
    this._dlg = i;
    if (updateDialog) updateDialog(dl); else this._dlgUpd();
    if (dl.showModal) dl.showModal(); else dl.setAttribute('open', '');
  }
  _dlgUpd() {
    const g = (this._c.consumer_groups || [])[this._dlg], dl = this._$('.gdlg'), h = this._hass;
    if (!g || !dl || !h) return;
    let sum = 0, any = false;
    (g.items || []).forEach((x, j) => {
      const p = x.entity ? this._cw(x) : null;
      if (p !== null) { sum += p; any = true; }
      const it = dl.querySelector(`[data-j="${j}"]`);
      if (!it) return;
      let txt = p === null ? '' : this._fW(p);
      const sec = x.secondary && h.states[x.secondary];
      if (!txt && sec && !['unavailable', 'unknown'].includes(sec.state)) {
        txt = `${nf(parseFloat(sec.state) || 0, x.secondary_decimals === undefined ? 1 : x.secondary_decimals)} ${sec.attributes.unit_of_measurement || ''}`.trim();
        if (x.secondary_name) txt = x.secondary_name + ' ' + txt;
      }
      it.classList.toggle('on', (p || 0) > onW(x));
      const b = it.querySelector('b');
      if (b.textContent !== txt) b.textContent = txt;
    });
    const tot = g.entity ? watt(h, g.entity) : null, rr = dl.querySelector('[data-j="r"]');
    if (rr) {
      const rw = tot === null ? null : Math.max(0, tot - sum);
      rr.style.display = rw === null ? 'none' : '';
      rr.classList.toggle('on', (rw || 0) > TH);
      rr.querySelector('b').textContent = rw === null ? '' : this._fW(rw);
    }
    const s = dl.querySelector('.d-sum');
    if (s) s.textContent = tot !== null ? this._fW(tot) : any ? this._fW(sum) : '';
  }

  // Statuskachel (#108): secondary_mode: status, oder ohne Leistungssensor mit einem Schalter oder Binärsensor als secondary
  _statusMode(x) {
    if (!x || x.entity || !x.secondary) return false;
    if (x.secondary_mode === 'status') return true;
    return x.secondary_mode === undefined && /^(input_boolean|binary_sensor|switch|light|fan|lock|cover)\./.test(String(x.secondary));
  }

  // Anzeigename eines Geraets: eigener Name, sonst Name der Entitaet in Home Assistant, zuletzt die Entitaets-ID (#151)
  _nm(x) {
    if (x.name) return x.name;
    const id = x.entity || x.secondary, st = id && this._hass && this._hass.states && this._hass.states[id];
    return (st && st.attributes && st.attributes.friendly_name) || id;
  }

  // Leistung eines Verbrauchers. Mit minus (Differenz, z. B. Zählerkaskade): entity - minus (+ plus), nie negativ. Ohne minus unverändert.
  _cw(x) {
    if (!x || !x.entity) return null;
    const h = this._hass, L = (v) => (Array.isArray(v) ? v : v ? [v] : []);
    let p = watt(h, x.entity);
    // invert (optional): Vorzeichen des Hauptsensors umkehren, wenn er den Verbrauch negativ meldet
    if (p !== null && (x.invert === true || String(x.invert).toLowerCase() === 'true')) p = -p;
    const mi = L(x.minus);
    if (!mi.length || p === null) return p;
    // mehrere Unterzähler möglich: Hauptzähler minus Summe der Unterzähler (plus Summe der Zusatzwerte)
    let s = 0;
    for (let i = 0; i < mi.length; i++) { const m = watt(h, mi[i]); if (m === null) return null; s += m; }
    return Math.max(0, p - s + L(x.plus).reduce((a, id) => a + (watt(h, id) || 0), 0));
  }

  // Leistung formatieren; watt_only: true zeigt immer Watt statt ab 1000 W kW
  _sw(w) { return splitW(w, !!(this._c && this._c.watt_only), this._dec.p); }
  _fW(w) { return fW(w, !!(this._c && this._c.watt_only), this._dec.p); }
  _fk(v) { return fKwh(v, this._dec.e); }
  _fp(v) { return fPct(v, this._dec.q); }

  // kWp aus der Konfiguration (Zahl oder Text mit Komma), 0 = nicht gesetzt
  _kwp(o) { const v = o && typeof o === 'object' ? parseFloat(String(o.kwp).replace(',', '.')) : NaN; return isNaN(v) || v <= 0 ? 0 : v; }
  _set(sel, txt, isHtml, root) {
    const el = root ? root.querySelector(sel) : this._$(sel);
    if (!el) return;
    if (isHtml) { if (el.innerHTML !== txt) el.innerHTML = txt; }
    else if (el.textContent !== txt) el.textContent = txt;
  }

  // price_chart (#110): abgeschlossene Stunden von heute einmal je Stunde aus der Statistik, neu zeichnen bei neuem Preis, neuer Stunde oder nach einer Minute
  _pcTick(h) {
    if (this._pcTb && !this._tbBusy && Date.now() - this._tbAt > 15 * 60000) this._tbLoad(h);
    const st = h && h.states && h.states[this._pcId], now = new Date(), hr = WD.hourKey(now.getTime());
    if (hr !== this._pcHr) {
      this._pcHr = hr;
      const d0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      Promise.resolve(h.callWS({ type: 'recorder/statistics_during_period', start_time: d0.toISOString(), period: 'hour', statistic_ids: [this._pcId], types: ['mean'] }))
        .then((r) => { const o = {}; ((r && r[this._pcId]) || []).forEach((x) => { if (typeof x.mean === 'number') o[WD.hourKey(typeof x.start === 'number' ? x.start : Date.parse(x.start))] = x.mean; }); this._pcM = o; this._pcAt = 0; this._pcDraw(); })
        .catch(() => {});
    }
    const sig = st ? st.state + '|' + st.last_updated : '';
    const el = this.shadowRoot && this.shadowRoot.querySelector('.pchart .pc-h'), fresh = el && !el.innerHTML;
    if (fresh || sig !== this._pcSt || Date.now() - this._pcAt > 60000) { this._pcSt = sig; this._pcDraw(); }
  }
  _pcDraw() {
    const el = this.shadowRoot && this.shadowRoot.querySelector('.pchart');
    if (!el) return;
    this._pcAt = Date.now();
    const r = WD.priceStrip(this._hass, this._pcId, this._pcM, this._pcRes === 15 || this._tbData ? { res: this._pcRes, extra: this._tbData } : undefined);
    el.hidden = !r;
    if (!r) return;
    el.querySelector('.pc-h').innerHTML = r.head;
    el.querySelector('.pc-b').innerHTML = r.body;
  }
  // price_chart_tibber (#110): Preise für heute und morgen über die Aktion tibber.get_prices, die Tibber-Sensoren haben sie nicht als Attribut.
  // Antwort { prices: { "Zuhause": [{ start_time, price }, …] } }, Preis in Euro je kWh. Bei einem Fehler nach 15 Minuten neuer Versuch
  async _tbLoad(h) {
    this._tbBusy = true; this._tbAt = Date.now();
    try {
      const d0 = new Date(); d0.setHours(0, 0, 0, 0);
      const end = new Date(d0.getTime() + 2 * 864e5);
      const r = await h.callWS({ type: 'call_service', domain: 'tibber', service: 'get_prices', service_data: { start: d0.toISOString(), end: end.toISOString() }, return_response: true });
      const homes = (r && r.response && r.response.prices) || (r && r.prices) || {};
      const l = Object.values(homes).find((x) => Array.isArray(x) && x.length);
      if (l) { this._tbData = l; this._pcAt = 0; this._pcDraw(); }
    } catch (e) { /* Tibber nicht eingerichtet: ohne Vorschau wie bisher */ }
    this._tbBusy = false;
  }
  // trend (#126): Proben im Speicher, höchstens eine je 15 Sekunden, älter als das Fenster fällt weg
  _trPush(pv, home) {
    const now = Date.now(), a = this._tr, last = a[a.length - 1];
    const smp = { t: now, pv: Math.max(0, pv || 0), home: Math.max(0, home || 0) };
    if (last && now - last.t < 15000 && a.length > 1 && last.live) a[a.length - 1] = Object.assign(smp, { live: true });
    else a.push(Object.assign(smp, { live: true }));
    const lim = now - this._trM * 60000;
    while (a.length > 2 && a[1].t < lim) a.shift();
    if (!this._trLoaded) this._trLoad();
    if (now - this._trDrawn > 3000) this._trDraw();
  }
  _trIds() {
    const c = this._c, s = new Set(), add = (x) => { if (x && typeof x === 'string') s.add(x); };
    if (c.pv) add(c.pv.entity);
    if (c.pv2) add(c.pv2.entity);
    if (c.grid) { add(c.grid.entity); add(c.grid.power_import); add(c.grid.power_export); }
    c.batteries.forEach((b) => { add(b.power); add(b.power_charge); add(b.power_discharge); add(b.power_out); add(b.power_in); });
    if (c.home) add(c.home.entity);
    if (c.grid2) add(c.grid2.entity);
    return Array.from(s);
  }
  // Erzeugung und Verbrauch aus einem Satz von Zuständen, gleiche Rechnung wie in _update0 (für den Verlauf beim Öffnen)
  _pvHome(h) {
    const c = this._c, inv = (o) => !!o && (o.invert === true || String(o.invert).toLowerCase() === 'true');
    let pv1 = c.pv ? watt(h, c.pv.entity) : null;
    if (pv1 !== null && inv(c.pv)) pv1 = -pv1;
    let pv2 = c.pv2 && c.pv2.entity ? watt(h, c.pv2.entity) : null;
    if (pv2 !== null && inv(c.pv2)) pv2 = -pv2;
    const pv = pv1 === null && pv2 === null ? null : (pv1 || 0) + (pv2 || 0);
    let grid = c.grid ? watt(h, c.grid.entity) : null;
    if (c.grid && c.grid._split) {
      const gi = c.grid.power_import ? watt(h, c.grid.power_import) : null, ge = c.grid.power_export ? watt(h, c.grid.power_export) : null;
      grid = gi === null && ge === null ? null : Math.max(0, gi || 0) - Math.max(0, ge || 0);
    }
    if (grid !== null && c.grid.invert) grid = -grid;
    const seen = {};
    let bat = null, bmDis = 0;
    c.batteries.forEach((b, i) => {
      let p = b.power ? watt(h, b.power) : null;
      if (!b.power && (b.power_charge || b.power_discharge)) {
        const pc = b.power_charge ? watt(h, b.power_charge) : null, pd = b.power_discharge ? watt(h, b.power_discharge) : null;
        p = pc === null && pd === null ? null : (pc || 0) - (pd || 0);
      }
      if (p !== null && b.invert) p = -p;
      let out = null, inAc = 0;
      if ((this._via && i === 0) || i === this._via2) {
        out = watt(h, b.power_out);
        if (out !== null) out = Math.max(0, out);
        if (i === this._via2) { const ai = b.power_in ? watt(h, b.power_in) : null; inAc = ai === null ? 0 : Math.max(0, ai); }
        if (p === null && out !== null) p = i === this._via2 ? Math.max(0, pv2 || 0) + inAc - out : Math.max(0, pv1 || 0) - out;
      }
      const id = b.power || (b.power_charge || b.power_discharge ? `${b.power_charge}|${b.power_discharge}` : '');
      if (id) { if (seen[id]) p = null; else seen[id] = true; }
      if (b.behind_meter === true) { bmDis += i === this._via2 ? (out || 0) : Math.max(0, -(p || 0)); return; }
      if (p !== null) bat = (bat || 0) + p;
    });
    const pv2Via = this._via2 >= 0 ? Math.max(0, pv2 || 0) : 0;
    let home = c.home && c.home.entity ? watt(h, c.home.entity) : null;
    if (home !== null && home < 0) home = null;
    // #229 generator.add_to_home: Leistung des Generators zählt zum berechneten Hausverbrauch (Generator speist am Netzzähler vorbei ins Haus)
    const genIn = this._gen && this._gen.add_to_home === true && this._gen.entity ? Math.max(0, (this._gen.invert === true ? -1 : 1) * (watt(h, this._gen.entity) || 0)) : 0;
    if (home === null) home = Math.max(0, (pv || 0) - pv2Via + (grid || 0) - (bat || 0) + bmDis + genIn);
    else if (c.pv2 && c.pv2.add_to_home) home += Math.max(0, pv2 || 0);
    home += c.grid2 ? Math.max(0, watt(h, c.grid2.entity) || 0) : 0;
    if (pv === null && grid === null && !(c.home && c.home.entity)) return null;
    return { pv: Math.max(0, pv || 0), home: Math.max(0, home) };
  }
  // Verlauf beim Öffnen: Zustände der Sensoren aus dem Recorder, daraus je Schritt Erzeugung und Verbrauch
  async _trLoad() {
    const h = this._hass, c = this._c;
    if (this._trLoaded || !h || !h.callWS) return;
    this._trLoaded = true;
    const ids = this._trIds();
    if (!ids.length) return;
    const end = Date.now(), start = end - this._trM * 60000;
    let r;
    try {
      r = await h.callWS({ type: 'history/history_during_period', start_time: new Date(start).toISOString(), end_time: new Date(end).toISOString(), entity_ids: ids, minimal_response: true, no_attributes: true, significant_changes_only: false });
    } catch (e) { return; }
    if (!r || typeof r !== 'object' || this._c !== c) return;
    const ser = {}, ix = {}, st = {};
    ids.forEach((id) => {
      ser[id] = (Array.isArray(r[id]) ? r[id] : []).map((x) => ({ t: x.lu !== undefined ? x.lu * 1000 : Date.parse(x.last_updated || x.last_changed), s: x.s !== undefined ? x.s : x.state })).filter((x) => !isNaN(x.t)).sort((a, b) => a.t - b.t);
      ix[id] = 0;
    });
    const step = Math.max(15000, this._trM * 250), pts = [], live = this._tr.length ? this._tr[0].t : Infinity;
    for (let t = start; t < Math.min(end, live); t += step) {
      ids.forEach((id) => {
        const L = ser[id];
        while (ix[id] < L.length && L[ix[id]].t <= t) ix[id]++;
        const cur = h.states[id];
        st[id] = { state: ix[id] ? String(L[ix[id] - 1].s) : 'unknown', attributes: (cur && cur.attributes) || {} };
      });
      const v = this._pvHome({ states: st });
      if (v) pts.push({ t, pv: v.pv, home: v.home });
    }
    this._tr = pts.concat(this._tr);
    this._trDraw();
  }
  // #126 (Moosbueffel): Werte der Live-Linie an der Mausposition, auf dem Handy beim Antippen (4 Sekunden)
  _trTip(e) {
    const w = e && e.composedPath ? e.composedPath().find((x) => x.classList && x.classList.contains('tr-w')) : null;
    const box = this._$('.tr-w');
    if (!box) return;
    const cur = box.querySelector('.tr-cur'), tip = box.querySelector('.tr-tip'), a = this._tr;
    const hide = () => { cur.hidden = true; tip.hidden = true; };
    clearTimeout(this._trTipT);
    if (!w || a.length < 2) { if (!tip.hidden) hide(); return; }
    const r = box.getBoundingClientRect(), f = Math.max(0, Math.min(1, (e.clientX - r.left) / (r.width || 1)));
    const span = this._trM * 60000, t1 = Date.now(), t = t1 - span + f * span;
    let p = a[0];
    a.forEach((x) => { if (Math.abs(x.t - t) < Math.abs(p.t - t)) p = x; });
    if (Math.abs(p.t - t) > Math.max(60000, span / 20)) { hide(); return; }
    const x = Math.max(0, Math.min(1, (p.t - (t1 - span)) / span)) * box.offsetWidth, d = p.pv - p.home;
    const ago = Math.round((t1 - p.t) / 60000), li = (col, l, v) => `<div><i style="--c:${col}"></i>${esc(l)} <b>${this._fW(v)}</b></div>`;
    tip.innerHTML = `<div>${clock(p.t)}${ago > 0 ? ` (−${ago} min)` : ''}</div>` + li(PAL.pv, T('trend.pv'), p.pv) + li(PAL.home, T('trend.home'), p.home)
      + (Math.abs(d) >= 1 ? li(d > 0 ? PAL.exp : PAL.imp, T(d > 0 ? 'trend.sur' : 'trend.def'), Math.abs(d)) : '');
    cur.hidden = false; tip.hidden = false;
    cur.style.left = x + 'px';
    const tw = tip.offsetWidth;
    tip.style.left = Math.max(0, Math.min(box.offsetWidth - tw, x - tw / 2)) + 'px';
    if (e.pointerType && e.pointerType !== 'mouse') this._trTipT = setTimeout(hide, 4000);
  }
  _trDraw() {
    const box = this._$('.trend');
    if (!box) return;
    if (!this._trEv && this.shadowRoot) {
      this._trEv = true;
      this.shadowRoot.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') this._trTip(e); });
      this.shadowRoot.addEventListener('pointerdown', (e) => this._trTip(e));
      this.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') this._trTip(null); });
    }
    this._trDrawn = Date.now();
    const a = this._tr;
    box.hidden = a.length < 2;
    if (a.length < 2) return;
    const W = 600, H = 100, span = this._trM * 60000, t1 = Date.now(), t0 = t1 - span;
    const mx = Math.max(500, ...a.map((p) => Math.max(p.pv, p.home))) * 1.08;
    const X = (t) => Math.max(0, Math.min(W, (t - t0) / span * W)).toFixed(1), Y = (v) => (H - v / mx * H).toFixed(1);
    const line = (k) => a.map((p, i) => (i ? 'L' : 'M') + X(p.t) + ',' + Y(p[k])).join(' ');
    const lp = line('pv'), lh = line('home'), x0 = X(a[0].t), xe = X(a[a.length - 1].t);
    const id = this._trId || (this._trId = 'tr' + Math.random().toString(36).slice(2, 8));
    const svg = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><defs><clipPath id="${id}a"><path d="${lh} L${xe},0 L${x0},0 Z"/></clipPath><clipPath id="${id}b"><path d="${lp} L${xe},0 L${x0},0 Z"/></clipPath></defs>`
      + `<line x1="0" y1="${H / 2}" x2="${W}" y2="${H / 2}" class="tr-g"/><line x1="0" y1="${H}" x2="${W}" y2="${H}" class="tr-g b"/>`
      + `<path d="${lp} L${xe},${H} L${x0},${H} Z" style="fill:rgba(${PAL.exp},.3)" clip-path="url(#${id}a)"/><path d="${lh} L${xe},${H} L${x0},${H} Z" style="fill:rgba(${PAL.imp},.32)" clip-path="url(#${id}b)"/>`
      + `<path d="${lp}" class="tr-l" style="stroke:rgb(${PAL.pv})"/><path d="${lh}" class="tr-l" style="stroke:rgb(${PAL.home})"/></svg>`;
    const lastP = a[a.length - 1], dot = (v, col) => `<span class="tr-dot" style="left:${(xe / W * 100).toFixed(2)}%;top:${(Y(v) / H * 100).toFixed(2)}%;--c:${col}"></span>`;
    this._set('.tr-c', svg + `<span class="tr-y">${this._fW(mx / 1.08)}</span>` + dot(lastP.pv, PAL.pv) + dot(lastP.home, PAL.home), true);
    const m = this._trM, nq = m % 4 === 0 ? 4 : m % 3 === 0 ? 3 : 2, q = Array.from({ length: nq }, (_, i) => '−' + Math.round(m * (nq - i) / nq));
    this._set('.tr-x', q.map((x) => `<span>${x}</span>`).join('') + `<span>${T('trend.now')}</span>`, true);
  }
  _update0() {
    const h = this._hass, c = this._c;
    if (!h || !c || !this._$('.stage')) return;
    // invert: Zähler, die Erzeugung als negativen Wert melden (#96)
    const inv = (o) => !!o && (o.invert === true || String(o.invert).toLowerCase() === 'true');
    let pv1 = c.pv ? watt(h, c.pv.entity) : null;
    if (pv1 !== null && inv(c.pv)) pv1 = -pv1;
    let pv2 = c.pv2 && c.pv2.entity ? watt(h, c.pv2.entity) : null;
    if (pv2 !== null && inv(c.pv2)) pv2 = -pv2;
    // Summe aller Erzeuger. Mit pv2 gilt: PV 2 (z. B. Balkonkraftwerk) speist zuerst ins Haus.
    const pv = pv1 === null && pv2 === null ? null : (pv1 || 0) + (pv2 || 0);
    let grid = c.grid ? watt(h, c.grid.entity) : null;
    if (c.grid && c.grid._split) {
      const gi = c.grid.power_import ? watt(h, c.grid.power_import) : null, ge = c.grid.power_export ? watt(h, c.grid.power_export) : null;
      grid = gi === null && ge === null ? null : Math.max(0, gi || 0) - Math.max(0, ge || 0);
    }
    if (grid !== null && c.grid.invert) grid = -grid;
    // Je Speicher Leistung (Laden positiv) und Ladestand; Summe bzw. nach Kapazität gewichteter Mittelwert für Ring und Banner
    const bats = c.batteries.map((b, i) => {
      let p = b.power ? watt(h, b.power) : null;
      // Getrennte Sensoren für Laden und Entladen (z. B. SunEnergyXT): Laden positiv, Entladen negativ
      if (!b.power && (b.power_charge || b.power_discharge)) {
        const pc = b.power_charge ? watt(h, b.power_charge) : null, pd = b.power_discharge ? watt(h, b.power_discharge) : null;
        p = pc === null && pd === null ? null : (pc || 0) - (pd || 0);
        // #168: Klick auf die Kachel öffnet den Sensor, der gerade arbeitet (beim Entladen power_discharge statt immer power_charge)
        if (b.power_charge && b.power_discharge) { const el = this.shadowRoot && this.shadowRoot.querySelector(`.node[data-k="${this._bk(i)}"]`), want = (pd || 0) > (pc || 0) ? b.power_discharge : b.power_charge; if (el && el.dataset.e !== want) el.dataset.e = want; }
      }
      if (p !== null && b.invert) p = -p;
      // pv_to_battery: direkt: Ausgang des vorgeschalteten Speichers; ohne eigenen Leistungssensor ergibt sich Laden = PV-Eingang - Ausgang
      let out = null, inAc = null;
      if ((this._via && i === 0) || i === this._via2) {
        out = watt(h, b.power_out);
        if (out !== null) out = Math.max(0, out);
        // pv2.to_battery: AC-Ladung aus dem Haus (power_in), ohne Sensor 0
        if (i === this._via2) { const ai = b.power_in ? watt(h, b.power_in) : null; inAc = ai === null ? 0 : Math.max(0, ai); }
        if (p === null && out !== null) p = i === this._via2 ? Math.max(0, pv2 || 0) + inAc - out : Math.max(0, pv1 || 0) - out;
      }
      return { b, i, p, out, inAc, soc: num(h, b.soc), cap: parseFloat(b.capacity_kwh) || 0 };
    });
    // Gemeinsamer Leistungssensor (übereinander gestapelte Batterien): zählt nur einmal, beim ersten Speicher mit diesem Sensor
    const sensorSeen = {};
    bats.forEach((x) => {
      const id = x.b.power || (x.b.power_charge || x.b.power_discharge ? `${x.b.power_charge}|${x.b.power_discharge}` : '');
      if (!id) return;
      if (sensorSeen[id]) { x.lead = sensorSeen[id]; x.p = null; (x.lead.shared = x.lead.shared || []).push(x); } else sensorSeen[id] = x;
    });
    // behind_meter: Speicher hinter dem Zähler steht nicht in der Bilanz (eigene Kachel bleibt). Seine Ladung zählt wie ein Gerät im Haus, seine Abgabe als Quelle
    const inBal = bats.filter((x) => x.b.behind_meter !== true);
    const bmChg = bats.reduce((a, x) => (x.b.behind_meter === true ? a + (x.i === this._via2 ? (x.inAc || 0) : Math.max(0, x.p || 0)) : a), 0);
    // pv2.to_battery: PV 2 speist den Speicher, nicht das Haus
    const pv2Via = this._via2 >= 0 ? Math.max(0, pv2 || 0) : 0;
    const bat = inBal.some((x) => x.p !== null) ? inBal.reduce((a, x) => a + (x.p || 0), 0) : null;
    const withSoc = bats.filter((x) => x.soc !== null);
    const wSum = withSoc.reduce((a, x) => a + (x.cap || 1), 0);
    const soc = withSoc.length ? withSoc.reduce((a, x) => a + x.soc * (x.cap || 1), 0) / wSum : null;
    let home = c.home && c.home.entity ? watt(h, c.home.entity) : null;
    // Negativer Verbrauch ist nicht möglich, dann gilt die eigene Berechnung
    if (home !== null && home < 0) home = null;
    // Mit eigenem Sensor gilt dessen Wert, die Abgabe käme sonst im Ring dazu, nicht aber in der Zahl
    const bmDis = home === null ? bats.reduce((a, x) => (x.b.behind_meter === true ? a + (x.i === this._via2 ? (x.out || 0) : Math.max(0, -(x.p || 0))) : a), 0) : 0;
    // #229 generator.add_to_home: Leistung des Generators zählt zum berechneten Hausverbrauch (Generator speist am Netzzähler vorbei ins Haus)
    const genIn = this._gen && this._gen.add_to_home === true && this._gen.entity ? Math.max(0, (this._gen.invert === true ? -1 : 1) * (watt(h, this._gen.entity) || 0)) : 0;
    if (home === null) home = Math.max(0, (pv || 0) - pv2Via + (grid || 0) - (bat || 0) + bmDis + genIn);
    else if (c.pv2 && c.pv2.add_to_home) home += Math.max(0, pv2 || 0);

    // grid2: Bezug des zweiten Zählers. Er steckt nicht im Hauptzähler: Hausverbrauch und Netzanteil im Ring werden um ihn größer
    const g2w = c.grid2 ? Math.max(0, watt(h, c.grid2.entity) || 0) : 0;
    home += g2w;
    // #122: steht grid2 in der Netz-Kachel, fehlt seine Verbraucherkachel; „Nicht erfasst“ zieht ihn deshalb selbst ab
    this._g2Off = this._g2InGrid ? g2w : 0;
    // #216 grid.deadband_w (optional): kleine Netzleistung um 0 W (Speicher mit Nullregelung) nur in der Anzeige als 0 W, ohne Richtung und Animation.
    // Hausverbrauch oben ist schon aus dem Originalwert gerechnet; Antippen öffnet weiter den echten Sensor
    { const db = c.grid ? parseFloat(String(c.grid.deadband_w ?? '').replace(',', '.')) : NaN; if (db > 0 && grid !== null && Math.abs(grid) < db) grid = 0; }
    if (this._trM && !this._s3d) this._trPush(pv, home);
    if (this._pcId) this._pcTick(h);
    const gImpM = Math.max(0, grid || 0), gImp = gImpM + g2w, gExp = Math.max(0, -(grid || 0));
    // Herkunft und Aufteilung je Speicher: lädt der eine, während der andere entlädt, zählt beides
    const bDis = inBal.reduce((acc, x) => acc + Math.max(0, -(x.p || 0)), bmDis), bChg = inBal.reduce((acc, x) => acc + Math.max(0, x.p || 0), 0);
    const pvHome = Math.min(Math.max(0, (pv || 0) - pv2Via), Math.max(0, home - gImp - bDis));
    const tot = pvHome + gImp + bDis;

    this._set('[data-p="aut"]', home > TH ? this._fp(1 - gImp / home) : '—');
    this._set('[data-p="self"]', (pv || 0) > TH ? this._fp(1 - gExp / pv) : '—');

    // Aufteilung je Quelle: PV 2 (Balkonkraftwerk) deckt zuerst das Haus, PV 1 lädt danach die Batterie und speist ein
    const need = Math.max(0, home - gImp - bDis);
    const p2raw = Math.max(0, pv2 || 0), p2 = this._via2 >= 0 ? 0 : p2raw, p1 = Math.max(0, pv1 || 0);
    const p2Home = Math.min(p2, need);
    const p1Home = Math.min(p1, Math.max(0, need - p2Home));
    const p1Bat = Math.min(bChg, Math.max(0, p1 - p1Home));
    const p1Exp = Math.min(gExp, Math.max(0, p1 - p1Home - p1Bat));
    const p2Exp = Math.min(Math.max(0, gExp - p1Exp), Math.max(0, p2 - p2Home));
    const p2Bat = Math.min(Math.max(0, p2 - p2Home - p2Exp), Math.max(0, bChg - p1Bat));
    // Rest ohne Ziel: Hausverbrauch-Sensor, Netz und PV passen kurz nicht zusammen (zeitversetzte Werte). Er bleibt beim Haus, wie der Netz-Rest in 3D (#23)
    const viaOn = this._via && bats[0] && bats[0].out !== null;
    const p1Rest = viaOn ? 0 : Math.max(0, p1 - p1Home - p1Bat - p1Exp), p2Rest = Math.max(0, p2 - p2Home - p2Exp - p2Bat);
    // Zeilen untereinander (Name links, Wert rechts): Haus, Batterie, Netz, Strings, Prognose
    const row = (label, val) => `<div class="sr"><span>${label}</span> <b>${val}</b></div>`;
    const useText = (home_, bat_, exp_) => {
      const use = [];
      if (home_ > TH) use.push(row(T('pv.use.home'), this._fW(home_)));
      if (bat_ > TH) use.push(row(T('pv.use.bat'), this._fW(bat_)));
      if (exp_ > TH) use.push(row(T('pv.use.grid'), this._fW(exp_)));
      return use.join('');
    };
    if (c.pv2 && c.pv2.entity) {
      const el = this._$('[data-k="pv2"]'), on = p2raw > TH;
      el.classList.toggle('on', on);
      this._anim('pv2', pv2, el);
      { const kw = this._kwp(c.pv2); if (kw > 0) this._set('.kwp-big .num', pv2 === null ? '—' : String(Math.min(999, Math.round(Math.max(0, pv2) / (kw * 1000) * 100))), false, el); }
      this._set('.pv2 .tag', pv2 === null ? T('tag.offline') : on ? T('tag.producing') : T('tag.idle'));
      const parts2 = [];
      const u2 = on && c.pv2.show_split !== false ? (this._via2 >= 0 ? row(T('pv.use.store'), this._fW(p2raw)) : useText(p2Home + p2Rest, 0, p2Exp)) : '';
      if (u2) parts2.push(u2);
      (c.pv2.strings || []).forEach((s) => parts2.push(row(esc(s.name || s.entity), this._fW(watt(h, s.entity)))));
      // show_wkwp (#114): erzeugte Watt je installiertem kWp, zusaetzlich zu den Prozent
      if (c.pv2.show_wkwp === true && this._kwp(c.pv2) > 0 && pv2 !== null) parts2.push(row(T('pv.wkwp'), String(Math.round(Math.max(0, pv2) / this._kwp(c.pv2))) + ' W'));
      // #104: Prognose heute der zweiten Anlage, wie bei der ersten
      if (c.pv2.forecast) {
        const f2 = h.states[c.pv2.forecast], u2f = f2 ? String(f2.attributes.unit_of_measurement || '') : '';
        if (/^(k|m)?wh$/i.test(u2f)) { const k2 = this._fcDay('pv2'); if (k2 !== null) parts2.push(row(T('forecast.day'), this._fk(k2) + ' kWh')); }
        else { const w2 = watt(h, c.pv2.forecast); if (w2 !== null) parts2.push(row(T('forecast'), this._fW(w2))); }
      }
      this._set('.pv2 .sub', parts2.join(''), true);
      if (this._via2 < 0) this._link('pv2', on, true, PAL.pv, pv2);
    }
    if (c.pv) {
      const el = this._$('[data-k="pv"]'), on = p1 > TH;
      el.classList.toggle('on', on);
      this._anim('pv', pv1, el);
      { const kw = this._kwp(c.pv); if (kw > 0) this._set('.kwp-big .num', pv1 === null ? '—' : String(Math.min(999, Math.round(Math.max(0, pv1) / (kw * 1000) * 100))), false, el); }
      this._set('.pv .tag', pv1 === null ? T('tag.offline') : on ? T('tag.producing') : T('tag.idle'));
      const parts = [];
      // Wohin die erzeugte Leistung geht: Haus, Batterie, Netz
      if (on && c.pv.show_split !== false) {
        // pv_to_battery: direkt: Der ganze Solarstrom geht in den Speicher, die Aufteilung steht beim Ausgang des Speichers
        const u1 = this._via && bats[0].out !== null ? row(T('pv.use.store'), this._fW(p1)) : useText(p1Home + p1Rest, p1Bat, p1Exp);
        if (u1) parts.push(u1);
      }
      (c.pv.strings || []).forEach((s) => parts.push(row(esc(s.name || s.entity), this._fW(watt(h, s.entity)))));
      if (c.pv.show_wkwp === true && this._kwp(c.pv) > 0 && pv1 !== null) parts.push(row(T('pv.wkwp'), String(Math.round(Math.max(0, pv1) / this._kwp(c.pv))) + ' W'));
      // Prognose: Leistung (W, kW) oder Tagesprognose in kWh (z. B. Solcast "heute")
      // #69: compact_forecast zeigt in der Kurzansicht nur diese Zeile
      const fco = this._cmp && c.compact_forecast === true;
      if (fco) parts.length = 0;
      const fst = c.pv.forecast ? h.states[c.pv.forecast] : null;
      const fUnit = fst ? String(fst.attributes.unit_of_measurement || '') : '';
      if (this._fsw) {
        // #80: Prognose steht unten, hier der bisherige Ertrag von heute
        if (this._dPv !== null && this._dPv !== undefined) parts.push(row(T('stat.pv'), this._fk(this._dPv) + ' kWh'));
      } else if (/^(k|m)?wh$/i.test(fUnit)) {
        const kwh = this._fcDay();
        if (kwh !== null) parts.push(row(T('forecast.day'), this._fk(kwh) + ' kWh'));
      } else {
        const fc = c.pv.forecast ? watt(h, c.pv.forecast) : null;
        if (fc !== null) parts.push(row(T('forecast'), this._fW(fc)));
      }
      this._set('.pv .sub', parts.join(''), true);
      { const se = this._$('.pv .sub'); if (se) se.classList.toggle('fco', fco && parts.length > 0); }
      this._link('pv', on, true, PAL.pv, pv1);
    }
    if (c.grid) {
      // #122 (Mirco): mit grid2.placement: grid steht groß der Bezug beider Zähler, die Zeilen darunter teilen ihn auf
      const gridM = grid; if (this._g2InGrid && grid !== null) grid += g2w;
      const el = this._$('[data-k="grid"]'), on = Math.abs(grid || 0) > TH, imp = (grid || 0) > 0;
      const col = imp ? PAL.imp : PAL.exp;
      el.style.setProperty('--c', on ? col : PAL.mut);
      el.classList.toggle('on', on);
      this._anim('grid', grid === null ? null : Math.abs(grid), el);
      this._set('.grid .tag', grid === null ? T('tag.offline') : Math.abs(grid) < 0.5 ? T('tag.balanced') : imp ? T('tag.import') : T('tag.export'));
      this._link('grid', on, imp, col, grid);
      // co2_intensity (g/kWh, z. B. Electricity Maps) und co2_fossil (%): CO2 des laufenden Netzbezugs (#115)
      // show_cost_rate (optional, #173): Kosten des Netzbezugs und Erlös der Einspeisung in Euro pro Stunde, aus Leistung mal Preis
      const costOn = c.show_cost_rate === true, g = [];
      if (costOn) {
        const gp = WD.priceNow(h, c, null), fp = WD.price(h, c.feed_in, c.feed_in_ct, 0);
        if (this._g2InGrid) { /* Kosten stehen in den beiden Zeilen */ } else if (on && imp && gp > 0) g.push(row(T('cost.rate.cost'), `${nf(Math.abs(grid) / 1000 * gp, 2)} ${cur()}/h`));
        else if (on && !imp && fp > 0) g.push(row(T('cost.rate.earn'), `+${nf(Math.abs(grid) / 1000 * fp, 2)} ${cur()}/h`));
        this._set('.core .hub-cost', gImp > TH && gp > 0 ? `${nf(gImp / 1000 * gp, 2)} ${cur()}/h` : '');
      }
      // #126 (Moosbueffel): grid.show_daily zeigt Bezug und Einspeisung von heute in der Netz-Kachel, wie Solar und Batterie
      if (c.grid.show_daily === true) {
        const raw0 = rawUnits(c), enG = (id) => (c.daily_from_total && !this._dErr && id ? (this._dTot && id in this._dTot ? this._dTot[id] : null) : kwh(h, id, raw0));
        const di = c.grid.daily_import ? enG(c.grid.daily_import) : null, de = c.grid.daily_export ? enG(c.grid.daily_export) : null;
        if (di !== null) g.push(row(T('stat.imp'), `${this._fk(di)} kWh`));
        if (de !== null) g.push(row(T('stat.expd'), `${this._fk(de)} kWh`));
      }
      // #122: zweiter Netzbezug (grid2.placement: grid) als eigene Zeilen: Hauptzähler und zweiter Zähler, mit Kosten pro Stunde zum eigenen Preis
      if (this._g2InGrid) {
        // Kosten pro Stunde je Zeile zum eigenen Tarif; in der Kurzansicht nur die beiden Zeilen ohne Kosten
        const cmpG = !!this._cmp, gpM = WD.priceNow(h, c, null), mW = gridM === null ? null : Math.max(0, gridM);
        const pr2 = WD.price(h, c.grid2.price, c.grid2.price_ct, 0), cost2 = !cmpG && g2w > TH && pr2 > 0 ? ` · ${nf(g2w / 1000 * pr2, 2)} ${cur()}/h` : '';
        const costM = !cmpG && mW !== null && mW > TH && gpM > 0 ? ` · ${nf(mW / 1000 * gpM, 2)} ${cur()}/h` : '';
        if (cmpG) g.length = 0;
        g.unshift(row(esc(c.grid.main_name || T('grid2.main')), mW === null ? '—' : gridM < -TH ? `${T('tag.export')} ${this._fW(-gridM)}` : this._fW(mW) + costM), row(esc(c.grid2.name || T('flow.grid2')), this._fW(g2w) + cost2));
      }
      if ((c.grid.co2_intensity || c.grid.co2_fossil) && !(this._g2InGrid && this._cmp)) {
        const num = (id) => { const st = id && h.states[id], v = st ? parseFloat(st.state) : NaN; return isNaN(v) ? null : v; };
        const ci = num(c.grid.co2_intensity), cf = num(c.grid.co2_fossil);
        if (ci !== null && on && imp) { const gh = Math.abs(grid) / 1000 * ci; g.push(row('CO\u2082', '\u2248 ' + (gh < 1000 ? Math.round(gh) + ' g/h' : this._fk(gh / 1000) + ' kg/h'))); }
        if (cf !== null) g.push(row(T('grid.fossil'), Math.round(cf) + ' %'));
        this._set('.grid .sub', g.join(''), true);
      } else if (costOn || c.grid.show_daily === true || this._g2InGrid) this._set('.grid .sub', g.join(''), true);
      if (this._g2InGrid) { const se = this._$('.grid .sub'); if (se) se.classList.toggle('fco', !!this._cmp && g.length > 0); }
      grid = gridM;
    }
    bats.forEach((x) => {
      const key = this._bk(x.i), el = this._$(`[data-k="${key}"]`);
      if (!el) return;
      // 3D: Batterien an einem gemeinsamen Sensor stehen als Turm in der Kachel des ersten
      if (this._s3d && x.lead) {
        if (el.style.display !== 'none') { el.style.display = 'none'; this._schedLayout(); }
        this._link(key, false, false, PAL.bat, 0);
        return;
      }
      const lead = x.lead || x, grp = [lead].concat(lead.shared || []);
      const bp = lead.p, bs = x.soc, chg = (bp || 0) > 0;
      // Vorgeschalteter Speicher (pv_to_battery: direkt): Strom läuft durch ihn, auch wenn er weder lädt noch entlädt (Durchleitung)
      const via2 = x.i === this._via2 && x.out !== null;
      const via = (this._via && x.i === 0 && x.out !== null) || via2;
      const pin = via2 ? p2raw : via ? Math.max(0, pv1 || 0) : 0, out = via ? x.out : 0, inAc = via2 ? (x.inAc || 0) : 0;
      const net = Math.abs(bp || 0) > TH;
      const through = via && !net && Math.max(pin, out, inAc) > TH;
      const on = net || through;
      const col = through ? PAL.pv : on && chg ? PAL.chg : on ? PAL.dis : PAL.bat;
      el.classList.toggle('on', on);
      el.classList.toggle('charging', net && chg);
      el.style.setProperty('--c', col);
      // big_value: out (nur mit pv_to_battery: direkt): große Zahl ist der Ausgang ins Haus, außer der Speicher lädt (dann die Ladeleistung)
      const bigOut = via && String(x.b.big_value || '').trim().toLowerCase() === 'out' && !(net && chg);
      this._anim(key, bp === null || x.lead ? null : bigOut ? out : Math.abs(bp), el);
      this._set('.tag', bp === null ? T('tag.offline') : through ? T('tag.passthrough') : !net ? T('tag.standby') : chg ? T('tag.charging') : T('tag.discharging'), false, el);
      const fill = el.querySelector('.soc-fill');
      const lm = this._limits(x.b);
      const usable = x.b.soc_display === 'nutzbar' && lm.maxSoc > lm.reserve;
      // nutzbar: 0 % = Entladegrenze, 100 % = Maximalladung
      const shown = bs === null ? null : usable ? Math.max(0, Math.min(100, (bs - lm.reserve) / (lm.maxSoc - lm.reserve) * 100)) : Math.max(0, Math.min(100, bs));
      fill.style.width = (shown === null ? 0 : shown) + '%';
      fill.style.setProperty('--sc', shown !== null && shown < 20 ? PAL.imp : shown !== null && shown < 40 ? PAL.pv : col);
      // show_soc: Gesamt-Ladestand (nicht "nutzbar") rechts neben der Leistung
      if (c.show_soc === true || String(c.show_soc).toLowerCase() === 'true') this._set('.soc-big .num', bs === null ? '—' : String(Math.round(Math.max(0, Math.min(100, bs)))), false, el);
      this._set('.soc-txt', shown === null ? '—' : Math.round(shown) + ' %', false, el);
      if (x.b.temp) this._set('.temp-txt', this._temp(x.b.temp), false, el);
      const lo = el.querySelector('.soc-low'), hi = el.querySelector('.soc-high');
      if (lo) { lo.style.width = (usable ? 0 : lm.reserve) + '%'; lo.style.display = !usable && lm.reserve > 0 ? '' : 'none'; }
      if (hi) { hi.style.width = (usable ? 0 : 100 - lm.maxSoc) + '%'; hi.style.display = !usable && lm.maxSoc < 100 ? '' : 'none'; }
      // Prognose bei gemeinsamem Sensor: Leistung nach Kapazität aufgeteilt
      const capSum = grp.reduce((a, o) => a + o.cap, 0);
      const share = grp.length < 2 ? 1 : capSum > 0 && x.cap > 0 ? x.cap / capSum : 1 / grp.length;
      const tower = this._s3d && grp.length > 1;
      const towerSoc = tower && grp.every((o) => o.soc !== null) ? grp.reduce((a, o) => a + o.soc * (o.cap || 1), 0) / grp.reduce((a, o) => a + (o.cap || 1), 0) : bs;
      const fc = tower ? this._batForecast(bp, towerSoc, Object.assign({}, x.b, { capacity_kwh: capSum }), x.i) : this._batForecast(bp === null ? null : bp * share, bs, x.b, x.i);
      // Ausgang = Haus + Einspeisung; ohne Einspeisung geht alles ins Haus, dann genügt der Ausgang allein
      const outExp = via && !via2 ? Math.min(out, gExp) : 0;
      const split = outExp > TH && out - outExp > TH ? T('bat.split', { home: this._fW(out - outExp), grid: this._fW(outExp) }) : '';
      const subT = via ? T(via2 && x.b.power_in ? 'bat.io' : 'bat.io.pv', { in: this._fW(pin + inAc), out: this._fW(out) }) + (via2 && inAc > TH ? T('bat.in2', { pv: this._fW(pin), ac: this._fW(inAc) }) : '') + split + (fc ? '<br>' + fc : '') : fc;
      const mates = tower ? '' : grp.filter((o) => o !== x).map((o) => esc(o.b.name || T('flow.battery') + ' ' + (o.i + 1))).join(', ');
      // Eigenbedarf des Speichers (self_consumption: Sensor, oder true = berechnet aus Eingang, Entladung, Ausgang und Ladung, nur mit pv_to_battery: direkt)
      const sr = (l, v) => `<div class="sr"><span>${l}</span> <b>${v}</b></div>`;
      const sc0 = x.b.self_consumption;
      let selfW = null;
      if (typeof sc0 === 'string' && sc0.trim() && sc0.trim().toLowerCase() !== 'true') selfW = watt(h, sc0.trim());
      else if ((sc0 === true || String(sc0).toLowerCase() === 'true') && via && bp !== null) selfW = Math.max(0, pin + inAc + Math.max(0, -bp) - out - Math.max(0, bp));
      // #94: Speicher vor dem Wechselrichter lädt aus dem Netz (AC): eigener Sensor (power_in) oder aus der Ladeleistung geschätzt (Ladung minus Solar-Überschuss)
      let acG = 0;
      if (via && !via2) {
        const pi = x.b.power_in ? watt(h, x.b.power_in) : null;
        if (pi !== null) acG = Math.max(0, pi);
        else if ((x.b.power || x.b.power_charge) && bp !== null && bp > TH) acG = Math.max(0, bp - Math.max(0, pin - out));
        if (acG <= TH) acG = 0;
      }
      x.acG = acG;
      // #95 (Wunni73): "Entladung" nur, wenn sie vom Ausgang abweicht, sonst doppelt sie die große Zahl
      const rowsX = (acG ? sr(T('bat.gridchg'), this._fW(acG)) : '') + (bigOut && net && !chg && Math.abs(Math.abs(bp) - out) > TH ? sr(T('tag.discharging'), this._fW(Math.abs(bp))) : '') + (selfW !== null && selfW >= 1 ? sr(T('bat.selfuse'), this._fW(selfW)) : '');
      const subF = rowsX ? (subT ? subT + rowsX : rowsX) : subT;
      this._set('.sub', mates ? T('bat.shared', { name: mates }) + (subF ? '<br>' + subF : '') : subF, true, el);
      if (via2) {
        // PV 2 -> Speicher (Eingang) und Speicher <-> Haus: netzseitig (AC) Abgabe minus Ladung aus dem Haus
        const acNet = out - inAc;
        this._link(`r:pv2:${key}`, pin > TH, true, PAL.pv, pin);
        this._link(key, Math.abs(acNet) > TH, acNet >= 0, acNet >= 0 ? (bp !== null && bp < -TH ? PAL.dis : PAL.pv) : PAL.imp, Math.abs(acNet));
      } else if (via) {
        // Solar -> Speicher (Eingang) und Speicher -> Haus (Ausgang); Ausgang in Batteriefarbe, sobald der Speicher entlädt
        this._link('pvbat', pin > TH, true, PAL.pv, pin);
        // Laden aus dem Netz: Linie läuft vom Haus zum Speicher (Netzfarbe), sonst wie bisher vom Speicher ins Haus
        const acNet1 = out - acG;
        if (acG > TH) this._link(key, Math.abs(acNet1) > TH, acNet1 >= 0, acNet1 >= 0 ? (bp !== null && bp < -TH ? PAL.dis : PAL.pv) : PAL.imp, Math.abs(acNet1));
        else this._link(key, out > TH, true, bp !== null && bp < -TH ? PAL.dis : PAL.pv, out);
      } else this._link(key, on && !x.lead, !chg, col, bp);
    });
    const util = this._utilUpdate();
    if (this._ctl && this._ctl.some((l) => l.length)) this._ctlUpdate();
    if (this._s3d) {
      this._routes3d({ bats, gImp: gImpM, gExp, p1Home: p1Home + p1Rest, p2Home: p2Home + p2Rest, p1Bat, p1Exp, p2Exp, pv2Bat: p2Bat });
      this._draw3d({ pv1, pv2, grid, home, bats, src: { pv: pvHome, bat: bDis, imp: gImp }, util });
    }
    this._banner({ pv, grid, bat, soc, home, gImp: gImpM, gExp });
    // Momentaufnahme fuer die "Warum?"-Erklaerung (why)
    this._wy = { home, pv: pv || 0, pvHome, bDis, bmChg, gImp, gExp, bats: bats.filter((x) => !x.lead).map((x) => Object.assign({ n: x.b.name || T('flow.battery'), p: x.p, soc: x.soc }, this._limits(x.b))) };
    this._anim('home', home, this._$('.core'));
    const sh = { pv: tot ? pvHome / tot : 0, bat: tot ? bDis / tot : 0, grid: tot ? gImp / tot : 0 };
    // home_icon_color: autarkie (optional, #93): Das Haus-Symbol im Ring ist grün bei 100 % Autarkie, gelb von 50 bis 99 %, rot darunter. Ohne Verbrauch bleibt es türkis
    {
      const hi = this._$('.core .hico');
      if (hi) {
        const on = /^(autarkie|autarky|autark)$/i.test(String(c.home_icon_color || '').trim());
        const aut = home > TH ? 1 - gImp / home : null;
        const rgbv = !on || aut === null ? '' : aut >= 0.995 ? PAL.exp : aut >= 0.5 ? PAL.pv : PAL.imp;
        if (rgbv) { if (hi.style.getPropertyValue('--hic') !== rgbv) hi.style.setProperty('--hic', rgbv); } else if (hi.style.getPropertyValue('--hic')) hi.style.removeProperty('--hic');
      }
    }
    // home_color: source (optional): Die Zahl über dem Haus nimmt die Farbe der Quelle mit dem größten Anteil. Erst ab 5 Punkten Vorsprung wechselt die Farbe
    const hn = this._$('.core .num');
    if (hn) {
      let col = '';
      if (c.home_color === 'source' && tot > 0) {
        const lead = ['pv', 'bat', 'grid'].reduce((a, k) => (sh[k] > sh[a] ? k : a), 'pv');
        const keep = this._hc && sh[this._hc] >= sh[lead] - 0.05 ? this._hc : lead;
        this._hc = keep;
        col = `rgb(${keep === 'pv' ? PAL.pv : keep === 'bat' ? PAL.dis : PAL.imp})`;
      } else this._hc = null;
      if (hn.style.color !== col) hn.style.color = col;
    }
    let start = 0;
    ['pv', 'bat', 'grid'].forEach((k) => {
      const seg = this._$(`.seg[data-g="${k}"]`);
      // Der Abstand zum Nachbarn darf einen kleinen Anteil nicht aufbrauchen: Was in der Legende mit mindestens 1 % steht, bleibt als Punkt sichtbar
      const len = sh[k] * 100, full = len > 99.5, gap = full || len < 0.5 ? 0 : Math.min(3, len - 0.05);
      const vis = Math.max(0, len - gap);
      seg.style.strokeDasharray = `${vis.toFixed(2)} ${(100 - vis).toFixed(2)}`;
      seg.style.strokeDashoffset = `${(-(start + gap / 2)).toFixed(2)}`;
      seg.style.opacity = len < 0.5 ? '0' : '1';
      start += len;
      this._set(`[data-m="${k}"]`, tot ? Math.round(sh[k] * 100) + ' %' : '—');
    });
    let sumAll = 0;
    const showShare = c.show_share === true || String(c.show_share).toLowerCase() === 'true';
    this._wyItems = [];
    const pw = c.consumers.map(() => -1);
    c.consumers.forEach((x, i) => {
      const el = this._$(`[data-k="c${i}"]`);
      if (!el) return;
      const secSt = x.secondary && h.states[x.secondary];
      const dec = x.secondary_decimals === undefined ? 1 : x.secondary_decimals;
      let secTxt = secSt && !['unavailable', 'unknown'].includes(secSt.state)
        ? `${nf(parseFloat(secSt.state) || 0, dec)} ${secSt.attributes.unit_of_measurement || ''}`.trim() : '';
      if (x.entity) {
        const p = this._cw(x), on = (p || 0) > onW(x);
        // grid2: Kosten pro Stunde mit dem eigenen Preis
        if (x._g2 && on) { const pr = WD.price(h, c.grid2.price, c.grid2.price_ct, 0); if (pr > 0) secTxt = `${nf(p / 1000 * pr, 2)} ${cur()}/h`; }
        // eigener Preis je Verbraucher (optional): price (Sensor, Euro pro kWh) oder price_ct (Cent pro kWh), zum Beispiel ein Wärmepumpentarif. Ein eigener Zusatzwert (secondary) hat Vorrang
        else if (!x._g2 && !secTxt && on && (x.price || typeof x.price_ct === 'number')) { const pr = WD.price(h, x.price, x.price_ct, 0); if (pr > 0) secTxt = `${nf(p / 1000 * pr, 2)} ${cur()}/h`; }
        // E-Autos aus cars[] und als eigene Kachel zählen nicht mit
        const noSum = x._car || !!(x.ev && typeof x.ev === 'object' && x.ev.tile === true);
        if (!noSum) sumAll += p || 0;
        pw[i] = p || 0;
        // E-Auto: schon beim Anstecken sichtbar (inaktiv, mit Namen), nicht erst beim Laden
        if (this._hzOn('c') || x.hide_zero === true) this._hz('c' + i, (p === null || p <= onW(x)) && !(x.ev && typeof x.ev === 'object' && this._evPlug(x.ev)));
        if (x.ev && typeof x.ev === 'object') { if (x.ev.tile === true) this._evNode(i, el, x.ev, on, p); else this._evTile(el, x.ev, on); }
        if (!noSum) this._wyItems.push({ n: x.name || x.entity, w: p || 0, c: x.color });
        el.classList.toggle('on', on);
        this._anim('c' + i, p, el);
        if (showShare) this._set(`[data-k="c${i}"] .shr .num`, p === null || !(home > TH) ? '—' : String(Math.min(999, Math.round(p / home * 100))));
        // #83: secondary_name steht vor dem Wert des Zusatzsensors, z. B. "SoC eAuto 80 %"
        this._set(`[data-k="c${i}"] .c-sec`, p === null ? T('offline') : secTxt && x.secondary_name ? x.secondary_name + ' ' + secTxt : secTxt);
        this._link('c' + i, on, false, rgb(x.color, '167,139,250'), p);
      } else if (this._statusMode(x)) {
        // Statuskachel (#108): kein Leistungssensor, zeigt EIN, AUS oder Unbekannt. Geht nicht in die Leistungsrechnung ein
        const sv = secSt ? String(secSt.state).trim().toLowerCase() : '';
        const ON = ['on', 'true', 'ein', 'an', 'open', 'offen', 'yes', 'ja', 'active', 'aktiv', 'running', 'heat', 'cool', 'home', 'unlocked'], OFF = ['off', 'false', 'aus', 'closed', 'geschlossen', 'no', 'nein', 'inactive', 'idle', 'standby', 'not_home', 'locked'];
        const isNum = sv !== '' && !isNaN(parseFloat(sv)) && isFinite(sv), unk = !secSt || ['unavailable', 'unknown', 'none', ''].includes(sv);
        const isOn = !unk && (ON.includes(sv) || (isNum && parseFloat(sv) > 0)), isOff = !unk && (OFF.includes(sv) || (isNum && parseFloat(sv) <= 0));
        const txt = unk ? T('status.unknown') : isOn ? T('status.on') : isOff ? T('status.off') : String(secSt.state);
        el.classList.toggle('on', isOn);
        el.style.setProperty('--c', isOn ? PAL.exp : rgb(x.color, '167,139,250'));
        this._set(`[data-k="c${i}"] .num`, txt);
        this._set(`[data-k="c${i}"] .unit`, '');
        this._set(`[data-k="c${i}"] .c-sec`, x.secondary_name || '');
      } else {
        el.classList.add('on');
        const parts = secTxt ? secTxt.split(' ') : ['—'];
        this._set(`[data-k="c${i}"] .num`, parts[0]);
        this._set(`[data-k="c${i}"] .unit`, parts.slice(1).join(' '));
      }
    });
    this._topCons(pw);
    // Kachel "Nicht erfasst" bei einzelnen Verbrauchern (show_rest: true): Hausverbrauch minus Summe der Verbraucher
    const crel = this._$('[data-k="crest"]');
    if (crel) {
      const restW = Math.max(0, home - sumAll - bmChg - (this._g2Off || 0)), restMin = parseFloat(c.rest_min) || 0;
      const show = restMin <= 0 || (home > TH && restW / home * 100 >= restMin), on = show && restW > TH;
      crel.style.display = show ? '' : 'none';
      crel.classList.toggle('on', on);
      this._anim('crest', restW, crel);
      if (showShare) this._set('[data-k="crest"] .shr .num', !(home > TH) ? '—' : String(Math.min(999, Math.round(restW / home * 100))));
      this._link('crest', on, false, PAL.mut, restW);
    }
    const G = c.consumer_groups || [];
    if (G.length) {
      // Einzelverbraucher neben den Gruppen zaehlen ebenfalls als erfasst (sumAll enthaelt hier erst die Einzelverbraucher)
      let known = sumAll, vis = 0;
      G.forEach((g, i) => {
        const el = this._$(`[data-k="g${i}"]`);
        if (!el) return;
        let sum = 0, any = false;
        (g.items || []).forEach((x, j) => {
          const it = this._$(`[data-i="${i}-${j}"]`);
          if (!it) return;
          const st = x.entity ? h.states[x.entity] : null;
          const p = x.entity ? this._cw(x) : null;
          const hzItem = this._hzOn('c') && !!x.entity && this._hz(`i${i}-${j}`, p === null || p <= onW(x));
          it.classList.toggle('off', (!!x.entity && (!st || st.state === 'unavailable')) || hzItem);
          let txt = '';
          if (p !== null) { sum += p; any = true; const sp = this._sw(p); txt = sp[0] + ' ' + sp[1]; }
          const sec = x.secondary && h.states[x.secondary];
          if (!txt && sec && !['unavailable', 'unknown'].includes(sec.state)) {
            const dec = x.secondary_decimals === undefined ? 1 : x.secondary_decimals;
            txt = `${nf(parseFloat(sec.state) || 0, dec)} ${sec.attributes.unit_of_measurement || ''}`.trim();
            if (x.secondary_name) txt = x.secondary_name + ' ' + txt;
          }
          it.classList.toggle('on', (p || 0) > onW(x));
          const b = it.querySelector('b');
          if (b.textContent !== txt) b.textContent = txt;
          // #151: Name der Entität erst setzen, wenn Home Assistant die Zustände geliefert hat (beim Aufbau der Karte fehlen sie noch)
          if (!x.name) { const nn = it.querySelector('.in'), nv = this._nm(x); if (nn && nn.textContent !== nv) nn.textContent = nv; }
        });
        if (this._gSort || this._groupLimit()) this._sortGroup(i, g);
        // #79: Gesamtsensor der Gruppe (entity, z. B. Zwischenzähler). Die Gruppe zeigt dann dessen Wert, die Zeile "Rest" die Differenz
        // zur Summe der Geräte (nie negativ). Erfasst ist dann der Messwert, nicht die Summe: So zählt nichts doppelt
        const tot = g.entity ? watt(h, g.entity) : null, gv = tot !== null ? tot : sum;
        const rr = g.entity ? this._$(`[data-gr="${i}"]`) : null;
        if (rr) {
          const rw = tot === null ? null : Math.max(0, tot - sum), sp = rw === null ? null : this._sw(rw), txt = sp ? sp[0] + ' ' + sp[1] : '';
          rr.style.display = rw === null ? 'none' : '';
          rr.classList.toggle('on', (rw || 0) > TH);
          const b = rr.querySelector('b');
          if (b.textContent !== txt) b.textContent = txt;
        }
        known += gv;
        sumAll += gv;
        const wi = (g.items || []).map((x) => ({ n: this._nm(x), w: x.entity ? (this._cw(x) || 0) : 0 })).filter((x) => x.w > TH).sort((a, b) => b.w - a.w);
        this._wyItems.push({ n: g.name, w: gv, c: g.color, top: wi.length > 1 && wi[0].w >= gv * 0.5 ? wi[0] : null });
        let shown = tot !== null || (g.items || []).some((x) => !x.entity || (h.states[x.entity] && h.states[x.entity].state !== 'unavailable'));
        if (this._hzOn('g') && shown && this._hz('g' + i, !(gv > onW(g)))) shown = false;
        el.style.display = shown ? '' : 'none';
        if (shown) vis++;
        const on = shown && gv > onW(g);
        el.classList.toggle('on', on);
        this._anim('g' + i, any || tot !== null ? gv : null, el);
        this._link('g' + i, on, false, rgb(g.color, '167,139,250'), gv);
      });
      const rel = this._$('[data-k="grest"]');
      const restW = Math.max(0, home - known - bmChg - (this._g2Off || 0));
      const restMin = parseFloat(c.rest_min) || 0;
      const restShow = !!rel && (restMin <= 0 || (home > TH && restW / home * 100 >= restMin));
      if (rel) { rel.style.display = restShow ? '' : 'none'; if (restShow) vis++; }
      if (vis !== this._gVis) {
        this._gVis = vis;
        const gw = this._$('.groups');
        if (gw) gw.style.gridTemplateColumns = `repeat(${Math.max(1, this._gc ? Math.min(this._gc, vis) : vis)},minmax(0,1fr))`;
        this._schedLayout();
      }
      if (rel) {
        const rest = Math.max(0, home - known - bmChg - (this._g2Off || 0));
        const on = rest > TH;
        rel.classList.toggle('on', on);
        this._anim('grest', rest, rel);
        this._link('grest', on, false, PAL.mut, rest);
        this._set('.rest-t', home > TH ? T('flow.restpct', { n: Math.round(Math.min(1, (known + bmChg + (this._g2Off || 0)) / home) * 100) }) : '');
      }
    }
    if (this._sam) {
      const bel = this._$('[data-k="bundle"]');
      if (bel) {
        const on = sumAll > TH;
        bel.classList.toggle('on', on);
        this._set('.sam-w', this._fW(sumAll), true);
        this._link('bundle', on, false, PAL.home, sumAll);
      }
    }
    // daily_from_total: Tageswert aus der Statistik des Gesamtzählers (this._dTot); fällt die Abfrage aus, gilt der Sensorwert wie bisher
    const raw = rawUnits(c), en = (id) => (c.daily_from_total && !this._dErr && id ? (this._dTot && id in this._dTot ? this._dTot[id] : null) : kwh(h, id, raw));
    let dPv = c.pv ? en(c.pv.daily) : null;
    if (c.pv2 && c.pv2.daily) { const d2 = en(c.pv2.daily); if (d2 !== null) dPv = (dPv || 0) + d2; }
    const dImp = c.grid ? en(c.grid.daily_import) : null;
    const dExp = c.grid ? en(c.grid.daily_export) : null;
    // Derselbe Sensor bei mehreren Speichern zählt nur einmal
    const sumBat = (f, list) => [...new Set((list || c.batteries).map((b) => b[f]))].reduce((a, id) => { const v = en(id); return v === null ? a : (a || 0) + v; }, null);
    const dChg = sumBat('daily_charge');
    const dDis = sumBat('daily_discharge');
    const balB = c.batteries.filter((b) => b.behind_meter !== true);
    // pv.daily_ac: Der Tagesertrag zählt nur die Abgabe des Wechselrichters. Die Batterie-Ladung fehlt darin, die Entladung steckt darin
    if (c.pv && c.pv.daily_ac === true && dPv !== null) dPv = Math.max(0, dPv + (sumBat('daily_charge', balB) || 0) - (sumBat('daily_discharge', balB) || 0));
    this._set('[data-s="pv"] b', `${this._fk(dPv)}<small>kWh</small>`, true);
    this._dPv = dPv;
    if (this._fsw) { const f0 = this._fcDaySum(); this._set('[data-s="fc0"] b', `${this._fk(f0)}<small>kWh</small>`, true); }
    if ((c.pv && c.pv.forecast_tomorrow) || (c.pv2 && c.pv2.forecast_tomorrow)) this._set('[data-s="fc1"] b', `${this._fk(this._fcSum('forecast_tomorrow'))}<small>kWh</small>`, true);
    if ((c.pv && c.pv.forecast_day_after) || (c.pv2 && c.pv2.forecast_day_after)) this._set('[data-s="fc2"] b', `${this._fk(this._fcSum('forecast_day_after'))}<small>kWh</small>`, true);
    this._set('[data-s="imp"] b', `${this._fk(dImp)}<small>kWh</small>`, true);
    this._set('[data-s="exp"] b', `${this._fk(dExp)}<small>kWh</small>`, true);
    this._set('[data-s="bat"] b', `+${this._fk(dChg)}<small>/</small> −${this._fk(dDis)}<small>kWh</small>`, true);
    this._set('[data-s="batc"] b', `${this._fk(dChg)}<small>kWh</small>`, true);
    this._set('[data-s="batd"] b', `${this._fk(dDis)}<small>kWh</small>`, true);
    let aut = null, dHome = c.home && c.home.daily ? en(c.home.daily) : null;
    if (dPv !== null && dImp !== null) {
      // #164: Der Speicher aus pv2.to_battery gilt live als hinter dem Zähler. In der Tagesrechnung steckt PV 2 aber im Ertrag, also gehören seine Ladung und Entladung dazu
      const dayB = c.batteries.filter((b, i) => b.behind_meter !== true || i === this._via2);
      const cons = dPv + dImp - (dExp || 0) - (sumBat('daily_charge', dayB) || 0) + (sumBat('daily_discharge', dayB) || 0);
      if (cons > 0) aut = 1 - dImp / cons;
      if (dHome === null && !(c.home && c.home.daily)) dHome = Math.max(0, cons);
    }
    // consumers[].daily: Kachel je Verbraucher. daily_from_home: true zieht den Wert von "Haus heute" ab (zum Beispiel die Wallbox)
    const subN = [];
    let subV = 0;
    c.consumers.forEach((x, i) => {
      if (!x || !x.daily) return;
      const dv = en(x.daily);
      this._set(`[data-s="cd${i}"] b`, `${this._fk(dv)}<small>kWh</small>`, true);
      if (x.daily_from_home === true || String(x.daily_from_home).toLowerCase() === 'true') { subN.push(x.daily_name || x.name || x.entity || x.daily); subV += dv || 0; }
    });
    if (subN.length && dHome !== null) {
      dHome = Math.max(0, dHome - subV);
      this._set('[data-s="home"] > span', '<i></i>' + esc(T('stat.home.excl', { n: subN.join(', ') })), true);
    }
    this._set('[data-s="home"] b', `${this._fk(dHome)}<small>kWh</small>`, true);
    this._set('[data-s="aut"] b', this._fp(aut));
    if (this._dlg !== null && this._dlg !== undefined) this._dlgUpd();
  }
}

if (!customElements.get('energy-cockpit-flow-card')) {
  customElements.define('energy-cockpit-flow-card', EnergyCockpitFlowCard);
  WD.registerCard('energy-cockpit-flow-card', 'flow', 'energy-cockpit', true);
}
})();

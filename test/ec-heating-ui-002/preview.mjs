// Isolated UI prototype. No HA connection, registrations in the product or service actions.
import {buildModel} from '../ec-heating-contract-001/contract.mjs';
import {detailAction,openNativeDetail} from '../ec-heating-contract-002/details.mjs';
import {periodWindow,selectedConsumption} from '../ec-heating-contract-002/periods.mjs';
import {symbolUrl} from './symbols.mjs';
import {rows,schematic} from './layout.mjs';

const WD=globalThis.WD;
let heatpumpSymbolId=0;
const names={heat_source:'Wärmeerzeuger',tank:'Tank',heating_circuit:'Heizkreis',hot_water:'Warmwasser',heater:'Heizstab',pv:'Photovoltaik'};
const labels={generator_temperature:'Kesseltemperatur',electric_power:'Leistung',status:'Status',level:'Füllstand',content:'Inhalt',free:'Frei',capacity:'Fassungsvermögen',height:'Füllhöhe',supply_temperature:'Vorlauf',return_temperature:'Rücklauf',pump_status:'Pumpe',pump_power:'Pumpenleistung',set_temperature:'Solltemperatur',pump_energy:'Pumpenenergie gesamt',volume:'Speichergröße',power:'Istleistung',set_power:'Sollleistung',generation:'Erzeugung',surplus:'Überschuss',heater_pv_power:'PV-Anteil Heizstab'};
const sourceNames={oil:'Ölheizung',gas:'Gasheizung',heat_pump:'Wärmepumpe'};
const colors={heat_source:'249,115,22',tank:'249,115,22',heating_circuit:'239,68,68',hot_water:'59,130,246',heater:'234,179,8',pv:'255,197,61',fuel:'249,115,22',electricity:'59,130,246',delivered_heat:'239,68,68',heater_energy:'234,179,8'};
const periodNames={today:'Heute',week:'Woche',month:'Monat',year:'Jahr'};
const valid=r=>r?.status==='valid';
const statusNames={missing:'Entität fehlt',unavailable:'Nicht verfügbar',invalid:'Ungültiger Wert',unconfigured:'Nicht konfiguriert',incomplete:'Unvollständige Statistik'};
const el=(tag,cls,txt)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(txt!==undefined)a.textContent=txt;return a;};
const valueText=r=>valid(r)?[typeof r.value==='number'?WD.nf(r.value,Number.isInteger(r.value)?0:1):({on:'An',off:'Aus'}[r.value]??r.value),r.unit].filter(Boolean).join(' '):'—';
const row=(label,r,key)=>{const e=el('div','reading');e.dataset.role=key;e.dataset.status=r.status;e.append(el('span','label',label),el('strong',typeof r.value==='number'?'value numeric':'value',valueText(r)));if(!valid(r))e.title=statusNames[r.status]||r.status;return e;};
const css=`
:host{display:block;container-type:inline-size;box-sizing:border-box;color:var(--txt);font:14px/1.35 Inter,system-ui,sans-serif}
*,*::before,*::after{box-sizing:border-box} .shell{background:linear-gradient(145deg,var(--bg0),var(--bg1));border:1px solid var(--stroke);border-radius:20px;padding:16px;min-width:0}
h1,h2,h3,p{margin:0} h1{font-size:20px;margin:0 0 16px;overflow-wrap:anywhere} h2{font-size:15px;margin-bottom:10px} h3{font-size:13px;font-weight:650;margin-bottom:8px}
 .system{--ec-mobile:0;position:relative;display:grid;gap:32px;min-width:0}.system-row{display:grid;grid-template-columns:repeat(var(--count),minmax(0,1fr));gap:24px;min-width:0}.stats-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:10px}
.tile{position:relative;min-width:0;border:1px solid rgba(var(--tint),.24);background:linear-gradient(145deg,rgba(var(--tint),.11),var(--panel));border-radius:14px;padding:13px;overflow-wrap:anywhere;z-index:1}
.reading{display:flex;align-items:baseline;justify-content:space-between;gap:7px;padding:5px 0;border-top:1px solid rgba(var(--ov),.07);min-width:0}.label{color:rgb(var(--mut));font-size:12px;min-width:0;flex:1 1 auto;overflow-wrap:anywhere}.value{font-size:14px;text-align:right;min-width:0;max-width:60%;flex:0 1 auto;font-variant-numeric:tabular-nums;font-weight:700;overflow-wrap:anywhere}.value.numeric{white-space:nowrap;max-width:none;flex:0 0 auto;overflow-wrap:normal}
.visual{display:flex;align-items:center;justify-content:center;gap:8px;margin:0 auto 8px;max-width:100%;height:90px}.visual img{width:120px;height:90px;max-width:100%;object-fit:contain}.visual svg{width:96px;height:96px;display:block;max-width:100%}.visual.hp-visual svg{width:120px;height:90px;overflow:visible}.visual.tank-visual img{width:80px}.note{font-size:12px;color:rgb(var(--mut));margin-top:7px}.warning{font-size:12px;color:var(--txt);margin-top:6px;border-left:3px solid #f59e0b;padding:5px 7px}
.pipes{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:0}.pipe{stroke-width:2.5;stroke-opacity:.9}.pipe.fuel{stroke:#ad8056}.pipe.heat{stroke:#dc8b55}.pipe.return{stroke:#5994c8}.pipe.electric{stroke:#b89a48;stroke-dasharray:4 3}
.legend{display:flex;flex-wrap:wrap;gap:5px 12px;align-items:center;margin-top:8px;font-size:11px;color:rgb(var(--mut))}.legend span{display:inline-flex;align-items:center;gap:5px}.legend i{width:16px;height:0;border-top:2px solid}.legend i.fuel{color:#ad8056}.legend i.heat{color:#dc8b55}.legend i.return{color:#5994c8}.legend i.electric{color:#b89a48;border-top-style:dashed}
.system.no-edges,.system.no-edges .system-row{gap:10px}
.detail{position:absolute;inset:0;border:0;border-radius:inherit;background:transparent;cursor:pointer;color:inherit}.detail:focus-visible{outline:2px solid rgb(var(--tint));outline-offset:2px}.detail-indicator{position:absolute;right:13px;top:10px;color:rgb(var(--mut));font-size:18px}.tile.has-detail h2{padding-right:23px}
.stats{margin-top:18px}.periods{display:flex;flex-wrap:wrap;gap:4px;padding:4px;border:1px solid var(--stroke);border-radius:12px;background:var(--panel);margin-bottom:10px}.periods button{flex:1 1 54px;min-width:0;font:inherit;color:rgb(var(--mut));border:0;background:transparent;padding:7px 4px;cursor:pointer;border-radius:8px}.periods button[aria-pressed=true]{color:var(--txt);background:rgba(var(--ov),.14);font-weight:750}.periods button:focus-visible{outline:2px solid #60a5fa}
.measure{font-size:24px;font-weight:750;line-height:1.15;font-variant-numeric:tabular-nums}.bars{height:56px;display:flex;align-items:end;gap:4px;margin-top:12px}.bar{min-width:0;flex:1;border-radius:3px 3px 0 0;background:rgba(var(--tint),.75)}.bar[data-value="0"]{height:1px!important}.bar-caption{display:flex;justify-content:space-between;gap:6px;color:rgb(var(--mut));font-size:10px;margin-top:4px}.empty{color:rgb(var(--mut));padding:10px 0}
@container(max-width:620px){.shell{padding:10px;border-radius:14px}h1{font-size:18px;margin-bottom:12px}.system{--ec-mobile:1;grid-template-columns:minmax(0,1fr);gap:10px}.system-row{display:contents}.pipes,.legend{display:none}.stats-grid{gap:8px}.tile{padding:10px}.visual{height:68px;margin-bottom:6px}.visual img{height:68px;width:95px}.visual.tank-visual img{width:56px}.visual svg{width:80px;height:80px}.visual.hp-visual svg{width:95px;height:68px}.reading{gap:5px}.value{font-size:13px}.measure{font-size:22px}}
@container(min-width:360px) and (max-width:620px){.system{grid-template-columns:repeat(2,minmax(0,1fr))}.system[data-odd=true] .system-row:last-child>.tile:last-child{grid-column:1/-1}.system .reading{display:grid;grid-template-columns:minmax(0,1fr);gap:1px}.system .value{text-align:left;max-width:100%}.system .visual.tank-visual{gap:4px}.system .visual.tank-visual img{width:42px}.system .visual.tank-visual svg{width:70px;height:70px}}
`;
export class HeatingPreview extends HTMLElement{
  constructor(){super();this.attachShadow({mode:'open'});this.period='today';}
  update(input){this.input=input;this.render();}
  disconnectedCallback(){this.observer?.disconnect();}
  render(){
    const {config,states,hass,now,zone,history={},trends={},preview=false}=this.input;
    WD.setLocale(hass,config);WD.applyTheme(this,config,hass);
    const model=buildModel(config,states),root=this.shadowRoot;
    this.observer?.disconnect();
    root.replaceChildren(el('style','',WD.themeCss()+WD.D3.css+css));
    const box=el('section','shell wrap s3d');box.append(el('h1','',config.title||'Heizung'));root.append(box);
    const grid=el('div','system '+(model.edges.length?'has-edges':'no-edges'));box.append(grid);
    const titleFor=k=>k==='heat_source'?(sourceNames[model.groups[k]?.kind]||names[k]):k==='tank'?(config.heat_source.kind==='oil'?'Öltank':'Gastank'):names[k];
    for(const keys of rows){
      const visible=keys.filter(k=>model.groups[k]);if(!visible.length)continue;
      const rowGrid=el('div','system-row');rowGrid.style.setProperty('--count',String(visible.length));grid.append(rowGrid);
      for(const k of visible){
      const g=model.groups[k];
      const tile=el('article','tile');tile.dataset.group=k;tile.style.setProperty('--tint',colors[k]);tile.append(el('h2','',titleFor(k)));
      const v=el('div',k==='tank'?'visual tank-visual':'visual');
      const icon=k==='heat_source'?g.kind:k==='tank'&&config.heat_source.kind==='gas'?'gas_tank':k;
      if(icon==='heat_pump'){
        // Only a configured, valid and explicit on signal enables the original fan.
        // Electric consumption or a free-text operating label is not a running signal.
        const running=valid(g.values.status)&&g.values.status.value==='on';
        v.classList.add('hp-visual');
        const pre='ec-hp-'+(++heatpumpSymbolId)+'-';
        WD.D3.draw(v,WD.D3.heatpump(running,pre,false,'','Wärmepumpe'));
        v.firstElementChild.setAttribute('data-symbol','heat_pump');
        v.firstElementChild.setAttribute('data-running',String(running));
      }else{
        const img=el('img');img.src=symbolUrl(icon);img.alt='';img.dataset.symbol=icon;v.append(img);
      }
      if(k==='tank'){
        const r=g.values.level,hasLevel=valid(r),ring=el('div','ring');
        v.dataset.level=hasLevel?String(r.value):'unknown';
        ring.innerHTML=WD.donut({glass:true,pct:false,seg:hasLevel?[{v:r.value,rgb:colors.tank},{v:100-r.value,rgb:'100,116,139'}]:[],center:hasLevel?WD.nf(r.value,Number.isInteger(r.value)?0:1):'—',unit:hasLevel?'%':'',label:hasLevel?'Füllstand '+valueText(r):'Füllstand unbekannt'});
        v.append(ring);
      }
      tile.append(v);
      for(const [role,r] of Object.entries(g.values||{}))tile.append(row(role==='generator_temperature'&&g.kind==='heat_pump'?'Erzeugertemperatur':labels[role]||role,r,role));
      for(const [i,t] of (g.temperatures||[]).entries())tile.append(row(t.name||'Temperatur '+(i+1),t.reading,'temperature_'+i));
      if(g.warning)tile.append(el('p','warning','Tankwerte widersprüchlich'));
      if(k==='heater'&&Object.keys(g.energy||{}).length===0&&!Object.keys(g.values||{}).length)continue;
      if(k==='heater'&&g.energy?.total)tile.append(row('Energie gesamt',g.energy.total,'energy_total'));
      if(!preview&&detailAction(config,model,k,states)){
        tile.classList.add('has-detail');const indicator=el('span','detail-indicator','↗');indicator.setAttribute('aria-hidden','true');tile.append(indicator);
        const b=el('button','detail');b.type='button';b.setAttribute('aria-label',titleFor(k)+' – Details öffnen');
        b.addEventListener('click',e=>openNativeDetail({config,model,group:k,states,preview,interaction:e.detail===0?'keyboard':'click',dispatcher:a=>WD.doAction(this,hass,a,null)}));tile.append(b);
      }
      rowGrid.append(tile);
      }
    }
    grid.dataset.odd=String(grid.querySelectorAll('[data-group]').length%2===1);
    if(model.edges.length){
      this.observer=schematic(grid,model,titleFor);
      const legend=el('div','legend');legend.append(el('span','','Schematische Leitungen · keine Flussmessung'));
      const types=new Set(model.edges.flatMap(e=>e.type==='fuel'?['fuel']:['heat','hot_water'].includes(e.type)?['heat','return']:['electric']));
      for(const [type,label] of [['fuel','Brennstoff'],['heat','Vorlauf / Wärme'],['return','Rücklauf'],['electric','Elektrisch']])if(types.has(type)){const item=el('span'),line=el('i',type);line.setAttribute('aria-hidden','true');item.append(line,document.createTextNode(label));legend.append(item);}
      box.append(legend);
    }
    const series=[];
    for(const [k,g] of Object.entries(model.groups.consumption||{})){const kind=k==='fuel'?(config.heat_source.kind==='oil'?'oil':config.heat_source.supply==='tank'?'gas_tank_fuel':'gas'):'energy';series.push([k,{fuel:'Brennstoffverbrauch',electricity:'Heizungsstrom',delivered_heat:'Gelieferte Wärme'}[k],config.consumption[k],kind]);}
    if(Object.keys(model.groups.heater?.energy||{}).length)series.push(['heater_energy','Heizstabenergie',config.heater.energy,'energy']);
    if(series.length){
      const stats=el('section','stats');stats.append(el('h2','','Verbrauch'));
      const selector=el('div','periods');selector.setAttribute('role','group');selector.setAttribute('aria-label','Verbrauchszeitraum');
      for(const [k,label] of Object.entries(periodNames)){const b=el('button','',label);b.type='button';b.dataset.period=k;b.setAttribute('aria-pressed',String(k===this.period));b.onclick=()=>{this.period=k;this.render();this.shadowRoot.querySelector('[data-period="'+k+'"]').focus();};selector.append(b);}
      stats.append(selector);const sg=el('div','stats-grid');const window=periodWindow(this.period,now,zone);
      for(const [k,title,cfg,kind] of series){
        const r=selectedConsumption({config:cfg,states,kind,window,history:history[k]});
        const t=el('article','tile');t.dataset.series=k;t.dataset.status=r.status;t.style.setProperty('--tint',colors[k]);t.append(el('h3','',title),el('div','measure',valueText(r)));
        if(!valid(r))t.append(el('p','note',statusNames[r.status]||r.status));
        if(valid(r)){const trend=trends[k]?.[this.period];if(trend?.unit===r.unit&&Array.isArray(trend.values)&&trend.values.length&&trend.values.every(n=>Number.isFinite(n)&&n>=0)){
          const bars=el('div','bars');bars.setAttribute('role','img');bars.setAttribute('aria-label',trend.values.map(n=>WD.nf(n,1)+' '+r.unit).join(', '));
          const max=Math.max(1,...trend.values);for(const n of trend.values){const bar=el('span','bar');bar.dataset.value=String(n);bar.style.height=(n/max*100)+'%';bar.title=WD.nf(n,1)+' '+r.unit;bars.append(bar);}t.append(bars);const cap=el('p','note','Historie · '+r.unit);t.append(cap);
        }}
        sg.append(t);
      }
      stats.append(sg);box.append(stats);
    }
    if(!Object.keys(model.groups).length)box.append(el('p','empty','Keine Heizungswerte konfiguriert.'));
  }
}
customElements.define('ec-heating-preview',HeatingPreview);

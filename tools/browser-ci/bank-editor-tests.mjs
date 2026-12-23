// Editor im Browser mit derselben ha-form-Schnittstelle wie in test/editor-lists.html.
// Die HA-Komponente wird nachgebildet. Editor, Ereignisse und Karten stammen aus dem Build.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { readFile,writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
const out = process.argv[2], profile = process.argv[3];
assert.ok(['desktop','phone'].includes(profile));
const mobile = profile==='phone', width=mobile?320:1000, style=mobile?'3d':'flach';
const report = {source:process.env.GITHUB_SHA,run:process.env.GITHUB_RUN_ID,attempt:process.env.GITHUB_RUN_ATTEMPT,profile,style,width,passed:[],errors:[]};
const check = (name,got,want=true) => {
  assert.deepEqual(got,want,name+' '+JSON.stringify(got)+' vs '+JSON.stringify(want));
  report.passed.push(name);console.log('OK',name);
};
const browser = await chromium.launch({headless:true});
const page = await browser.newPage({viewport:{width,height:960},isMobile:mobile,hasTouch:mobile,locale:'de-DE'});
page.setDefaultTimeout(7500);
page.on('pageerror',err=>report.errors.push(String(err.stack||err)));
const script = await readFile('dist/energy-cockpit.js');
await page.route('**/*',route=>{
  const u = route.request().url();
  if (u==='http://editor.test/') return route.fulfill({contentType:'text/html',body:'<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{font:14px/1.5 system-ui;color:#222;--secondary-background-color:#eee;--primary-text-color:#222}ha-form{display:block;min-height:10px}</style><script src="/energy-cockpit.js"></script><body></body>'});
  if (u==='http://editor.test/energy-cockpit.js') return route.fulfill({contentType:'application/javascript',body:script});
  report.errors.push(u);return route.abort();
});
const panel=page.locator('details[data-hy-packages]'), main=page.locator('ha-form:not([data-package-index])');
const form=panel.locator('ha-form'), click=(action,root=panel)=>root.locator('[data-package-action="'+action+'"]').click();
const row=i=>panel.locator('div[data-package-index="'+i+'"]');
const open=async()=>{await main.waitFor();if(!await panel.evaluate(p=>p.open))await panel.locator('summary').click();};
const value=(el,d)=>el.evaluate((f,v)=>{f.data=structuredClone(v);f.dispatchEvent(new CustomEvent('value-changed',{detail:{value:v},bubbles:true,composed:true}));},d);
const cfg=()=>page.evaluate(()=>window.config);
const events=()=>page.evaluate(()=>window.events);
const save=async d=>{const before=await events();await value(form,d);await click('apply');await main.waitFor();check('ein Ereignis beim Übernehmen '+before,await events(),before+1);await open();};
try {
 await page.goto('http://editor.test/');
 await page.evaluate(style=>{
  customElements.define('ha-form',class extends HTMLElement {});
  window.hass={language:'de',locale:{language:'de',number_format:'language'},states:{},localize:()=>''};
  window.events=0;
  window.mount=(cfg)=>{
    window.config=structuredClone(cfg);
    const el=document.createElement('energy-cockpit-flow-card-editor');
    document.body.replaceChildren(el);
    window.editor=el;
    el.addEventListener('config-changed',ev=>{window.events++;window.config=structuredClone(ev.detail.config);el.setConfig(window.config);});
    el.hass=window.hass;
    el.setConfig(structuredClone(cfg));
  };
  window.mount({type:'custom:energy-cockpit-flow-card',style,compact:false,pv:{entity:'sensor.pv'},grid:{entity:'sensor.grid'},battery:{name:'Gesamtspeicher',power:'sensor.shunt',soc:'sensor.total',custom:123},untouched:{test:true}});
 },style);
 await main.waitFor();
 check('Standardansicht ohne Paketbedienung',await panel.isHidden());
 check('Bestehende Einzelspeicher im Standardmodus',await main.evaluate(f=>f.schema.some(s=>s.name==='batteries')));
 const base=await cfg();
 const hybrid={...base,pv2:{entity:'sensor.dc',coupling:'dc'},inverter:{entity:'sensor.wr',dc_entity:'sensor.wrdc',mppt_entity:'sensor.mppt',calculated:['ac']}};
 await value(main,hybrid);await open();
 check('Hybrid blendet inkompatible leere Speicherliste aus',await main.evaluate(f=>!f.schema.some(s=>s.name==='batteries')));
 check('Kein leerer Moduleintrag',await cfg(),hybrid);
 await click('add');await form.waitFor();
 check('Sensoren und optionale Werte',await form.evaluate(f=>f.schema.map(s=>s.name)),['name','soc','power','invert','power_charge','power_discharge','capacity_kwh','temp','daily_charge','daily_discharge','alarm','cell_voltages','extra']);
 check('HA-Sensorauswahl',await form.evaluate(f=>f.schema.find(x=>x.name==='power').selector.entity.domain),['sensor']);
 await page.evaluate(()=>window.editor.hass={...window.hass,stamp:321});
 check('HA-Updates erreichen das Paketformular',await form.evaluate(f=>f.hass.stamp),321);
 const n=await events();
 const bad=async (d,pattern)=>{
   await value(form,d);await click('apply');
   check('Eingabe abgelehnt '+pattern, (await panel.locator('[role="alert"]').innerText()).includes(pattern));
 };
 await bad({name:'Leer'},'mindestens');
 await bad({soc:'sensor.s0',capacity_kwh:0},'Kapazität');
 await bad({power:'sensor.shunt'},'bereits');
 await bad({power:'sensor.wr'},'bereits');
 await bad({power_charge:'sensor.in'},'getrennten');
 await bad({power:'sensor.p0',power_charge:'sensor.in',power_discharge:'sensor.out'},'getrennten');
 await click('cancel');check('Abbruch und Fehler ändern nichts',await events(),n);
 const one={name:'Akku 1',soc:'sensor.s0',power:'sensor.p0',cell_voltages:Object.fromEntries(Array.from({length:16},(_,i)=>[i,'sensor.cell_'+(i+1)])),capacity_kwh:14.3,temp:'sensor.t0',daily_charge:'sensor.day',daily_discharge:'sensor.outday',alarm:'binary_sensor.alarm',extra:{0:{entity:'sensor.voltage',name:'Spannung'}}};
 const two={name:'Akku 2',soc:'sensor.s1',power_charge:'sensor.in',power_discharge:'sensor.out',invert:true};
 const three={name:'Akku 3',soc:'sensor.s2'};
 await click('add');await save(one);
 await click('add');await bad({power:'sensor.p0'},'bereits');await save(two);
 await click('add');await save(three);
 const config=await cfg();
 check('Drei Pakete und unveränderter Shunt',config,{...hybrid,battery:{...base.battery,modules:[one,two,three]}});
 await page.evaluate(()=>window.mount(window.config));await open();
 check('Alle Pakete nach erneutem Öffnen',await panel.locator('div[data-package-index]').count(),3);
 check('Kein horizontaler Überlauf der Bedienelemente',await panel.evaluate(p=>p.scrollWidth<=p.clientWidth+1&&p.getBoundingClientRect().right<=innerWidth+1));
 await page.screenshot({path:resolve(out,'packages-'+profile+'.png'),fullPage:true});
 await click('edit',row(1));check('Getrennte Sensoren bleiben erhalten',await form.evaluate(f=>f.data),two);
 await save({...two,name:'Mitte'});
 check('Bearbeiten ohne Seiteneffekt', (await cfg()).battery.modules,[one,{...two,name:'Mitte'},three]);
 await click('remove',row(1));await click('cancel');check('Entfernen abgebrochen', (await cfg()).battery.modules.length,3);
 await click('remove',row(1));await click('confirm');await open();
 check('Lücke ohne Verschieben', (await cfg()).battery.modules,[one,null,three]);
 await click('add');check('Freier Platz wiederverwendet',await form.getAttribute('data-package-index'),'1');await save(two);
 const next=await cfg();
 await value(main,{...next,battery:{...base.battery,soc:'sensor.total2'}});
 check('Paketdaten bleiben bei Änderungen im Hauptformular', (await cfg()).battery.modules,[one,two,three]);
 check('Neuer Shunt-Sensor', (await cfg()).battery.soc,'sensor.total2');
 const beforeAppearance=await cfg();
 const schema=await main.evaluate(f=>{const b=f.schema.find(x=>x.name==='battery').schema;return [f.schema.find(x=>x.name==='consumer_lines').selector.select.options.map(x=>x.value),f.schema.find(x=>x.name==='hybrid_compact_groups').default,b.find(x=>x.name==='modules_compact').default];});
 check('Drei optionale Darstellungsfelder im Karteneditor',schema,[['standard','compact'],false,false]);
 await value(main,{...beforeAppearance,consumer_lines:'compact',hybrid_compact_groups:true,battery:{...beforeAppearance.battery,modules_compact:true}});
 check('Alle Opt-ins speicherbar, Shunt, Module und Zellspannungen unverändert',await cfg(),{...beforeAppearance,consumer_lines:'compact',hybrid_compact_groups:true,battery:{...beforeAppearance.battery,modules_compact:true}});
 await value(main,{...await cfg(),consumer_lines:'standard',hybrid_compact_groups:false,battery:{...(await cfg()).battery,modules_compact:false}});
 check('Alle Optionen deaktivierbar, Originalkonfiguration wiederhergestellt',await cfg(),beforeAppearance);

 const projected=await page.evaluate(()=>{
  const states={};for(const [k,v] of Object.entries({pv:1800,dc:2500,mppt:2400,wrdc:1000,grid:0,wr:900,shunt:1400,total2:61,p0:-120,s0:60,s1:70,s2:80,in:300,out:0})){
    states['sensor.'+k]={state:String(v),attributes:{unit_of_measurement:/^(s[0-2]|total2)$/.test(k)?'%':'W'}};
  }
  const v=window.WD.flowHybridView.project(window.config,states,{width:innerWidth});
  return [v.mode,v.tiles.length,v.lines.filter(l=>l.key==='battery').length,v.batteryBank.power.valueW,v.batteryBank.soc.valuePct,v.batteryBank.modules.map(m=>m.socReading.valuePct),v.home.valueW];
 });
 check('Gesamtleistung einmal in der Hybridansicht',projected,['hybrid',4,1,1400,61,[60,70,80],2700]);
 const advanced={...one,custom:'keep',alarm:{entity:'binary_sensor.alarm',on:['fault']},extra:['sensor.voltage']};
 const object={...hybrid,battery:{...base.battery,modules:{0:advanced,3:three}}};
 await page.evaluate(c=>window.mount(c),object);await open();await click('edit',row(0));
 const d=await form.evaluate(f=>f.data);
 assert.equal(d.cell_voltages['15'].entity,'sensor.cell_16','Zellnummer bleibt beim erneuten Öffnen erhalten');
 assert.equal(await form.evaluate(f=>f.schema.find(x=>x.name==='cell_voltages').schema.at(-1).name),'16','freier Platz für weitere Zelle');
 check('Erweiterter Alarm als Sensor auswählbar',d.alarm,'binary_sensor.alarm');
 check('Kurzer Zusatzwert wird angezeigt',d.extra,[{entity:'sensor.voltage'}]);
 await save({...d,name:'<img src=x>',alarm:'binary_sensor.new'});
 check('Objektform, Lücken und eigene Alarme erhalten',(await cfg()).battery.modules,{0:{...advanced,name:'<img src=x>',alarm:{entity:'binary_sensor.new',on:['fault']}},3:three});
 check('Namen werden als Text ausgegeben',await row(0).locator('img').count(),0);
 for(const index of [0,3]){await click('remove',row(index));await click('confirm');await open();}
 check('Letztes Paket entfernt, Shunt bleibt',await cfg(),hybrid);
 for(const [language,label] of [['en','Battery packs'],['uk','Акумуляторні блоки']]){
   await page.evaluate(lang=>window.mount({...window.config,language:lang}),language);await open();
   check('Sprache '+language,await panel.locator('summary').textContent(),label+' (0)');
 }
 check('Keine Browserfehler',report.errors,[]);
} catch(err) {
 report.errors.push(String(err.stack||err));
 await page.screenshot({path:resolve(out,'error.png'),fullPage:true}).catch(()=>{});
 throw err;
} finally {
 console.log(JSON.stringify({profile,checks:report.passed.length,errors:report.errors}));
 await writeFile(resolve(out,'editor-report.json'),JSON.stringify(report,null,2));
 await browser.close();
}

import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile,mkdir,writeFile } from 'node:fs/promises';
import { resolve,extname,sep } from 'node:path';
import { registerReferenceFont } from './font-diagnostics.mjs';
const root=resolve(process.argv[2]||'.'),out=resolve(process.argv[3]||'review-out');
const part=process.argv[4]||'all';
if(!['all','lifecycle','auxiliary','layout'].includes(part))throw Error('Unbekannter Testbereich: '+part);
const report={part,sourceSha:process.env.GITHUB_SHA,runId:process.env.GITHUB_RUN_ID,attempt:process.env.GITHUB_RUN_ATTEMPT,cases:[],checks:0,failed:0};
await mkdir(out,{recursive:true});
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{try{const p=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://x').pathname));if(!p.startsWith(root+sep))throw Error('path');res.writeHead(200,{'content-type':types[extname(p)]||'application/octet-stream'});res.end(await readFile(p));}catch(e){res.writeHead(404);res.end('not found');}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;const browser=await chromium.launch({headless:true});
function check(row,name,got,want=true){const ok=JSON.stringify(got)===JSON.stringify(want);row.checks.push({name,got,want,ok});report.checks++;if(!ok)report.failed++;console.log((ok?'OK   ':'FAIL ')+row.id+' '+name+' '+JSON.stringify(got)+' / '+JSON.stringify(want));}
async function run(id,width,opts,aux){
 const row={id,checks:[],errors:[]};report.cases.push(row);
 const context=await browser.newContext({locale:'de-DE',timezoneId:'Europe/Berlin',viewport:{width:width,height:1000},deviceScaleFactor:1,isMobile:width<600,hasTouch:width<600,serviceWorkers:'block'});
 await registerReferenceFont(context,'inter',process.env.EC_INTER_FONT);
 await context.route('**/*',async route=>{const u=route.request().url();if(u.startsWith(origin+'/')||u.startsWith('data:')||u.startsWith('blob:'))return route.continue();const icon=/^https:\/\/cdn\.jsdelivr\.net\/npm\/@mdi\/svg@7\.4\.47\/svg\/([a-z0-9-]+)\.svg$/.exec(u);if(icon){try{return await route.fulfill({status:200,contentType:'image/svg+xml',headers:{'access-control-allow-origin':'*'},body:await readFile(new URL('./node_modules/@mdi/svg/svg/'+icon[1]+'.svg',import.meta.url))});}catch(e){row.errors.push(String(e));return route.abort();}}row.errors.push('external: '+u);return route.abort();});
 const page=await context.newPage();page.on('pageerror',e=>row.errors.push(e.stack||String(e)));page.on('response',r=>{if(r.status()>=400)row.errors.push(r.status()+' '+r.url());});
 try{
  await page.clock.setFixedTime(new Date('2026-01-15T14:00:00Z'));
  await page.goto(origin+'/tools/browser-ci/fixtures/flow-hybrid-native.html',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__ecInterLoad?.status==='loaded',{},{timeout:10000});
  await page.evaluate(o=>window.mountNativeHybrid(o),opts);
  await page.waitForFunction(style=>{
   const r=document.querySelector('energy-cockpit-flow-card')?.shadowRoot;
   return style==='3d' ? !!r?.querySelector('.wrap.hy') : r?.querySelector('[data-hy-role="home"]')?.dataset.valueW!==undefined;
  },opts.style||'',{timeout:12000});
  await page.waitForTimeout(300);
  const v=await page.evaluate(()=>{
   const e=document.querySelector('energy-cockpit-flow-card'),r=e.shadowRoot,q=s=>r.querySelector(s),text=s=>q(s)?.textContent.trim()||'',visible=s=>{const x=q(s);return !!x&&!x.hidden&&getComputedStyle(x).display!=='none'&&x.getBoundingClientRect().width>0},notDash=s=>{const t=text(s);return !!q(s)&&t!==''&&t!=='—'},boxes=s=>[...r.querySelectorAll(s)].map(x=>x.getBoundingClientRect()),overlap=(a,b)=>a&&b&&Math.min(a.right,b.right)>Math.max(a.left,b.left)+1&&Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top)+1;
   const line=q('g[data-l="battery"] path.track')?.getBoundingClientRect(),utils=boxes('.side-bat .util');
   return {mode:r.querySelector('.hy')?.dataset.hybridMode,aux:{kwp1:notDash('.node.pv .kwp-big .num'),kwp2:notDash('.node.pv2 .kwp-big .num'),extra:notDash('.node.pv .xt .xv'),temp:notDash('.node.bat .temp-txt'),gas:notDash('[data-k="gas"] .num'),water:notDash('[data-k="water"] .num'),daily:['pv','imp','exp','bat','home'].every(k=>notDash('[data-s="'+k+'"] b')),autHidden:!visible('[data-s="aut"]'),pillHidden:![...r.querySelectorAll('.pill.pd')].some(x=>!x.hidden&&getComputedStyle(x).display!=='none'),batteryClear:!!line&&utils.length===2&&utils.every(u=>!overlap(line,u))},noise:{pv:q('[data-hy-role="pv"]')?.dataset.valueW,dc:q('[data-hy-role="pv2"]')?.dataset.valueW,home:q('[data-hy-role="home"]')?.dataset.valueW,cons:q('[data-k="c0"]')?.dataset.valueW}};
  });
  if(aux)check(row,'Hybridmodus aktiv',v.mode,'hybrid');
  if(v.mode==='hybrid'&&aux){check(row,'kWp berechnet',v.aux.kwp1&&v.aux.kwp2);check(row,'PV Zusatzwert gefüllt',v.aux.extra);check(row,'Batterietemperatur gefüllt',v.aux.temp);check(row,'Gaswert gefüllt',v.aux.gas);check(row,'Wasserwert gefüllt',v.aux.water);check(row,'direkte Tageswerte gefüllt',v.aux.daily);check(row,'Autarkie ausgeblendet',v.aux.autHidden);check(row,'nicht unterstützte Headerwerte ausgeblendet',v.aux.pillHidden);check(row,'Akku-Leitung oberhalb der Nutzkacheln',v.aux.batteryClear);}
  else if(opts.style==='3d')check(row,'3D Hybridmodus aktiv',v.mode,'hybrid');
  if(id==='sensor-noise'){
   check(row,'kleine negative Ruhesensorwerte werden 0 W',v.noise,{pv:'0',dc:'0',home:'0',cons:'0'});
   await page.evaluate(o=>window.mountNativeHybrid({...o,values:{...(o.values||{}),pv:-20,dc:-20,mppt:-20,home:-20,consumer:-20},homeEntity:true,homeValue:-20,consumerValue:-20}),opts);
   await page.waitForTimeout(300);
   const clear=await page.evaluate(()=>{const r=document.querySelector('energy-cockpit-flow-card').shadowRoot;return {pv:r.querySelector('[data-hy-role="pv"]')?.dataset.valueW||'',dc:r.querySelector('[data-hy-role="pv2"]')?.dataset.valueW||'',home:r.querySelector('[data-hy-role="home"]')?.dataset.valueW||'',cons:r.querySelector('[data-k="c0"]')?.dataset.valueW||''};});
   check(row,'deutliche negative Ruhesensorwerte bleiben ungültig',clear,{pv:'',dc:'',home:'',cons:''});
  }
  check(row,'keine Browser-/Ressourcenfehler',row.errors,[]);
 }catch(e){row.errors.push(e.stack||String(e));check(row,'Ausführung vollständig',false);}finally{await context.close();}
}

async function probe(id,width,fn){
 const row={id,checks:[],errors:[]};report.cases.push(row);
 const context=await browser.newContext({locale:'de-DE',timezoneId:'Europe/Berlin',viewport:{width:width,height:1000},deviceScaleFactor:1,isMobile:width<600,hasTouch:width<600,serviceWorkers:'block'});
 await registerReferenceFont(context,'inter',process.env.EC_INTER_FONT);
 await context.route('**/*',async route=>{const u=route.request().url();if(u.startsWith(origin+'/')||u.startsWith('data:')||u.startsWith('blob:'))return route.continue();const icon=/^https:\/\/cdn\.jsdelivr\.net\/npm\/@mdi\/svg@7\.4\.47\/svg\/([a-z0-9-]+)\.svg$/.exec(u);if(icon){try{return await route.fulfill({status:200,contentType:'image/svg+xml',headers:{'access-control-allow-origin':'*'},body:await readFile(new URL('./node_modules/@mdi/svg/svg/'+icon[1]+'.svg',import.meta.url))});}catch(e){row.errors.push(String(e));return route.abort();}}row.errors.push('external: '+u);return route.abort();});
 const page=await context.newPage();page.on('pageerror',e=>row.errors.push(e.stack||String(e)));page.on('response',r=>{if(r.status()>=400)row.errors.push(r.status()+' '+r.url());});
 try{
  await page.clock.setFixedTime(new Date('2026-01-15T14:00:00Z'));
  await page.goto(origin+'/tools/browser-ci/fixtures/flow-hybrid-native.html',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__ecInterLoad?.status==='loaded',{},{timeout:10000});
  await fn(page,row);
  check(row,'keine Browser-/Ressourcenfehler',row.errors,[]);
 }catch(e){row.errors.push(e.stack||String(e));check(row,'Ausführung vollständig',false);try{await page.screenshot({path:resolve(out,'failed-'+id+'.png'),timeout:3000});}catch{}}
 finally{await context.close();}
}
const snapshot=page=>page.evaluate(()=>{
 const e=document.querySelector('energy-cockpit-flow-card'),r=e.shadowRoot,q=s=>r.querySelector(s),t=s=>q(s)?.textContent.trim()??null;
 const hidden=s=>{const x=q(s);return !!x&&(x.hidden||getComputedStyle(x).display==='none'||x.getBoundingClientRect().width===0)};
 const bat=q('[data-s="bat"] b'),small=[...(bat?.querySelectorAll('small')||[])].map(x=>x.textContent);
 return {objects:r.querySelectorAll('.o3d svg').length,treeCount:r.querySelectorAll('[data-o="home"] svg circle[fill="url(#homegr)"]').length,sourceArcs:r.querySelectorAll('[data-o="home"] svg polyline[style*="stroke:rgb("][style*="stroke-width:8"]').length,hasHass:!!e._hass?.states,mode:r.querySelector('.hy')?.dataset.hybridMode,home:q('[data-hy-role="home"]')?.dataset.valueW,temp:t('.temp-txt'),gas:t('[data-k="gas"] .num'),water:t('[data-k="water"] .num'),extra:t('.node.pv .xt .xv'),bat:bat?.textContent??null,small,expectedBat:'+'+e._fk(5.6)+'/ −'+e._fk(4.8)+'kWh',splitCharge:t('[data-s="batc"] b'),splitDischarge:t('[data-s="batd"] b'),expectedCharge:e._fk(5.6)+'kWh',expectedDischarge:e._fk(4.8)+'kWh',mixHidden:hidden('.mix'),autHidden:hidden('[data-s="aut"]')};
});
const mount=(page,o)=>page.evaluate(opts=>{window.mountNativeHybrid(opts);},o);
const waitData=page=>page.waitForFunction(()=>document.querySelector('energy-cockpit-flow-card')?.shadowRoot?.querySelector('[data-hy-role="home"]')?.dataset.valueW==='2700',null,{timeout:10000});
async function lifecycle(id,width,utilities,noTemp,style='flach'){
 await probe(id,width,async(page,row)=>{
  await mount(page,{aux:true,utilities,noTemp,style,configFirst:true,deferHass:true});
  await page.waitForTimeout(400);
  const before=await snapshot(page);
  check(row,'setConfig ohne erstes hass erfolgreich',before.mode==='hybrid'&&!before.hasHass);
  check(row,'Hausleistung vor hass nicht erfunden',before.home,'');
  if(style==='3d')check(row,'3D wartet mit dem Zeichnen auf hass',before.objects,0);
  check(row,'Temperatur/Gas/Wasser vor hass ohne Messwert', [before.temp,before.gas,before.water],[noTemp?null:'—',utilities.includes('gas')?'—':null,utilities.includes('water')?'—':null]);
  check(row,'Nicht unterstützte Herkunftsanzeige bereits vor hass verborgen',before.mixHidden&&before.autHidden);
  await page.evaluate(()=>window.applyNativeHybridHass());
  await waitData(page);
  const after=await snapshot(page);
  check(row,'erstes hass liefert Hausleistung',after.home,'2700');
  check(row,'erstes hass füllt Zusatzsensoren',[after.temp,after.gas,after.water],[noTemp?null:'27,4 °C',utilities.includes('gas')?'320':null,utilities.includes('water')?'4,5':null]);
  check(row,'erstes hass füllt Batterietageswert korrekt',after.bat,after.expectedBat);
  if(style==='3d'){check(row,'3D-Objekte nach erstem hass',after.objects,5+utilities.length);check(row,'Originale Baum-/Strauchgrafiken',after.treeCount,7);check(row,'keine unbelegten 3D-Herkunftsanteile',after.sourceArcs,0);}
  await page.screenshot({path:resolve(out,id+'.png'),fullPage:true});
 });
}
async function auxiliary(style='flach'){
 await probe('daily-markup-'+style,1100,async(page,row)=>{
  await mount(page,{aux:true,style,values:{bat_charge_daily:5.6,bat_discharge_daily:4.8}});await waitData(page);
  const v=await snapshot(page);
  check(row,'kombinierte Tageskachel mit richtigen Zahlen',v.bat,v.expectedBat);
  check(row,'Trennzeichen und Einheit sind echte HTML-Elemente',v.small,['/','kWh']);
  check(row,'keine sichtbaren HTML-Tags',!/[<>]/.test(v.bat||''));
  check(row,'Herkunftslegende vollständig ausgeblendet',v.mixHidden);
  await mount(page,{aux:true,style,batteryToday:'split'});await waitData(page);
  const split=await snapshot(page);
  check(row,'geteilte Tageskacheln bleiben korrekt',[split.splitCharge,split.splitDischarge],[split.expectedCharge,split.expectedDischarge]);
  await mount(page,{aux:true,style,missing:['bat_charge_daily','bat_temp','gas_flow','water_flow']});await waitData(page);
  const missing=await snapshot(page);
  check(row,'fehlende Zusatzsensoren nicht als Nullwert ausgeben',[missing.bat,missing.temp,missing.gas,missing.water],['—','—','—','—']);
  await mount(page,{aux:true,legacy:true,style});
  await page.waitForFunction(()=>{const r=document.querySelector('energy-cockpit-flow-card')?.shadowRoot;return !!r?.querySelector('.mix b[data-m="pv"]')&&!r?.querySelector('.hy')&&r.querySelector('.mix').getBoundingClientRect().height>0;},null,{timeout:10000});
  check(row,'AC-Originallegende bleibt sichtbar',true);
 });
}
async function forecastWhy(style,width){
 await probe('forecast-why-'+style+'-'+width,width,async(page,row)=>{
  const opts={aux:true,utilities:[],style,forecasts:'both',why:true};
  const card=page.locator('energy-cockpit-flow-card'), loc=s=>card.locator(s);
  const state=()=>page.evaluate(()=>{
   const e=document.querySelector('energy-cockpit-flow-card'),r=e.shadowRoot,q=s=>r.querySelector(s),t=s=>q(s)?.textContent.trim()??null;
   const dlg=q('.wdlg.hy-why');
   return {forecasts:['fc0','fc1','fc2'].map(k=>t('[data-s="'+k+'"] b')),expected:[8.9,2,4].map(v=>e._fk(v)+'kWh'),why:[...r.querySelectorAll('[data-hy-why]')].map(b=>b.dataset.hyWhy).sort(),
    sub:['pv','pv2'].map(k=>t('[data-k="'+k+'"] .sub')),open:!!dlg?.open,role:dlg?.dataset.role,info:dlg?.textContent??'',sourceNote:dlg?.textContent.includes(WD.T('hy.no-mix'))??false,
    values:e._hyView?.tiles.map(t=>[t.key,WD.flowHybridView.label(t,n=>e._fW(n).trim())]),mix:e._hyView?.sourceMix,events:window.hyEvents||[]};
  });
  await mount(page,opts);await waitData(page);
  let v=await state();
  check(row,'drei Tagesprognosen mit Umrechnung und Summe',v.forecasts,v.expected);
  check(row,'Tagesertrag je PV bei forecast_swap',v.sub.every(x=>x&&x.includes('kWh')));
  check(row,'vier Fragezeichen für AC/DC, Netz und Akku',v.why,['battery','grid','pv','pv2']);
  await page.evaluate(()=>{window.hyEvents=[];document.querySelector('energy-cockpit-flow-card').addEventListener('hass-more-info',e=>window.hyEvents.push(e.detail.entityId));});
  for(const role of ['pv','pv2','grid','battery']){
   const button=loc('[data-hy-why="'+role+'"]');
   if(role==='battery'){await button.focus();await button.press('Enter');}else await button.click();
   v=await state();
   check(row,role+' eigener offener Dialog',v.open&&v.role===role);
   check(row,role+' tatsächlicher Anschlusswert und keine Herkunftsaufteilung',v.sourceNote&&v.mix===null&&v.info.includes(v.values.find(x=>x[0]===role)[1]));
   if(role==='battery'){
    await page.evaluate(()=>window.updateNativeHybridValues({bat:-600,soc:55}));
    await page.waitForFunction(()=>{const e=document.querySelector('energy-cockpit-flow-card');return e._hyView?.tiles.find(t=>t.key==='battery')?.valueW===-600&&e.shadowRoot.querySelector('.wdlg').textContent.includes('55 %');},null,{timeout:10000});
    v=await state();check(row,'offener Dialog folgt Richtungswechsel und Ladestand',v.open&&v.info.includes(v.values.find(x=>x[0]==='battery')[1])&&v.info.includes('55 %'));
   }
   if(role==='grid')await page.keyboard.press('Escape');else await loc('.wdlg .d-x').click();
   await page.waitForFunction(()=>!document.querySelector('energy-cockpit-flow-card').shadowRoot.querySelector('.wdlg').open);
   check(row,role+' Dialog geschlossen',!(await state()).open);
  }
  check(row,'Fragezeichen lösen keinen Sensorverlauf aus',(await state()).events,[]);
  await loc('[data-s="fc0"]').click();check(row,'Prognose öffnet passenden Sensor',(await state()).events,['sensor.ac_fc']);
  await page.evaluate(()=>window.updateNativeHybridValues({ac_fc:null,dc_fc:null,ac_fc1:null,dc_fc1:null,ac_fc2:null,dc_fc2:null}));
  await page.waitForFunction(()=>document.querySelector('energy-cockpit-flow-card').shadowRoot.querySelector('[data-s="fc0"] b')?.textContent==='—',null,{timeout:10000});
  check(row,'fehlende Prognosen bleiben unbekannt',(await state()).forecasts,['—','—','—']);
  await mount(page,{...opts,forecasts:'dc',why:['battery'],dailyFromTotal:true,configFirst:true});await waitData(page);
  await page.waitForFunction(()=>document.querySelector('energy-cockpit-flow-card')._dTot?.['sensor.pv_daily']===4,null,{timeout:10000});
  v=await state();check(row,'DC allein kann Prognosereihe aktivieren',v.forecasts.every(x=>x&&x!=='—'));check(row,'selektive Fragezeichenkonfiguration',v.why,['battery']);
  check(row,'Tagesertrag aus Statistik statt Gesamtzähler',v.sub.every((x,i)=>x?.includes(i?'3':'4')));
  await mount(page,{...opts,forecastSwap:false,why:false});await waitData(page);
  v=await state();check(row,'ohne Swap Prognose in beiden PV-Kacheln',v.forecasts[0]===null&&v.sub.every(x=>x&&x.includes('kWh')));check(row,'why false zeigt keine Fragezeichen',v.why,[]);
  await mount(page,{...opts,forecasts:'power',configFirst:true,why:false});await waitData(page);
  v=await state();check(row,'Leistungsprognose ist keine Tagesprognose',v.forecasts[0]===null&&v.sub[0]?.includes('W'));
 });
}
async function groupRouting(style,width){
 await probe('group-routing-'+style+'-'+width,width,async(page,row)=>{
  await mount(page,{style,multiRowGroups:true,consumerLines:'compact',animations:true,values:{washer:200}});await waitData(page);
  await page.waitForFunction(()=>{const r=document.querySelector('energy-cockpit-flow-card').shadowRoot;return !!r.querySelector('g[data-l="g5"] .track')?.getAttribute('d');},null,{timeout:10000});
  const read=()=>page.evaluate(()=>{
   const r=document.querySelector('energy-cockpit-flow-card').shadowRoot;
   const groups=[...r.querySelectorAll('.groups [data-k]')].filter(el=>/^g\d+$/.test(el.dataset.k));
   return groups.map((el,i)=>{
    const target=el.getBoundingClientRect(),g=r.querySelector('g[data-l="'+el.dataset.k+'"]'),p=g.querySelector('.track'),matrix=p.getScreenCTM(),length=p.getTotalLength(),first=p.getPointAtLength(0),start=new DOMPoint(first.x,first.y).matrixTransform(matrix);
    const above=groups.filter(other=>other!==el&&other.getBoundingClientRect().bottom<=target.top-1);
    const hits=[];
    for(const other of above){
     const b=other.getBoundingClientRect();
     for(let k=0;k<=Math.ceil(length);k++){const a=p.getPointAtLength(Math.min(k,length)),q=new DOMPoint(a.x,a.y).matrixTransform(matrix);if(q.x>b.left+1&&q.x<b.right-1&&q.y>b.top+1&&q.y<b.bottom-1){hits.push(other.dataset.k);break;}}
    }
    return {key:el.dataset.k,lower:above.length>0,hit:hits,start:Math.abs(start.x-(target.left+target.right)/2)<2&&Math.abs(start.y-target.top)<2,on:g.classList.contains('on')};
   });
  });
  const a=await read();
  check(row,'sechs Verbraucherleitungen vorhanden',a.length,6);
  check(row,'Pfad startet an der eigenen Kachel',a.filter(x=>x.lower).every(x=>x.start));
  check(row,'Leitungen zu tieferen Kacheln kreuzen keine oberen Gruppen',a.filter(x=>x.lower).every(x=>!x.hit.length));
  check(row,'Hauswirtschaft aktiv',a.find(x=>x.key==='g5')?.on,true);
  await page.screenshot({path:resolve(out,'group-routing-'+style+'-'+width+'.png'),fullPage:true});
 });
}
async function cellReview(style,width){
 await probe('cell-details-'+style+'-'+width,width,async(page,row)=>{
  const volt=(v,u='V')=>({state:String(v),attributes:{unit_of_measurement:u,device_class:'voltage'}});
  const a=Array.from({length:16},(_,i)=>'sensor.a_cell_'+(i+1)),b=['sensor.b1','sensor.b2','sensor.b3'];
  const bank={power:'sensor.bat',soc:'sensor.soc',modules:[
   {name:'Paket A',soc:'sensor.soc_a',cell_voltages:a},{name:'Paket B',cell_voltages:b},{name:'Paket C',soc:'sensor.soc_c'}]};
  const bankStates=Object.fromEntries(a.map((id,i)=>[id,volt(i===3?3320:i===9?3300:3310,'mV')]));
  Object.assign(bankStates,{ 'sensor.b1':volt(3.1),'sensor.b2':volt(3.2),'sensor.b3':volt(3.3),'sensor.soc_a':{state:'55',attributes:{unit_of_measurement:'%'}},'sensor.soc_c':{state:'67',attributes:{unit_of_measurement:'%'}} });
  await mount(page,{style,bank,bankStates,configFirst:true});await waitData(page);
  const card=page.locator('energy-cockpit-flow-card'),loc=s=>card.locator(s);
  await page.evaluate(()=>{window.cellEvents=[];document.querySelector('energy-cockpit-flow-card').addEventListener('hass-more-info',e=>window.cellEvents.push(e.detail.entityId));});
  const state=()=>page.evaluate(()=>{
   const e=document.querySelector('energy-cockpit-flow-card'),r=e.shadowRoot,d=r.querySelector('.hy-cells'),cells=[...d.querySelectorAll('.cell-reading')];
   return {open:d.open,pack:d.dataset.moduleIndex,values:cells.map(x=>x.querySelector('b').textContent),high:cells.filter(x=>x.classList.contains('high')).map(x=>Number(x.dataset.cellIndex)),low:cells.filter(x=>x.classList.contains('low')).map(x=>Number(x.dataset.cellIndex)),delta:d.querySelector('.hy-detail-row b')?.textContent,
     cellLabels:cells.map(x=>x.querySelector('span').textContent+' · '+x.querySelector('b').textContent),
     extremeLabels:[...d.querySelectorAll('.hy-detail-row b')].slice(1,3).map(x=>x.textContent),
     count:cells.length,expected:WD.nf(0.02,3)+' V',zero:WD.nf(0,3)+' V',small:WD.nf(0.004,3)+' V',bank:e._hyView.batteryBank.power.valueW,lines:r.querySelectorAll('g.hy-line[data-l="battery"]').length,events:window.cellEvents,fit:d.getBoundingClientRect().width<=innerWidth};
  });
  await loc('.hy-module[data-module-index="0"] .hy-cell-open').click();
  let v=await state();check(row,'Paket A: 16 Zellen, eindeutige Extremwerte', [v.open,v.pack,v.count,v.high,v.low,v.delta],[true,'0',16,[3],[9],v.expected]);check(row,'Gesamtleistung und eine DC-Leitung unverändert',[v.bank,v.lines],[1400,1]);check(row,'Dialog passt Bildschirmbreite',v.fit);
  await page.screenshot({path:resolve(out,'cells-'+style+'-'+width+'.png'),fullPage:true});
  const setCells=entries=>page.evaluate(entries=>{
   const e=document.querySelector('energy-cockpit-flow-card'),h=e._hass;
   e.hass={...h,states:{...h.states,...entries}};
  },entries);
  const waitReading=(index,value)=>page.waitForFunction(({index,value})=>{
   const d=document.querySelector('energy-cockpit-flow-card').shadowRoot.querySelector('.hy-cells');
   return d.querySelector('.cell-reading[data-cell-index="'+index+'"] b')?.textContent===WD.nf(value,3)+' V';
  },{index,value},{timeout:10000});
  await setCells({[a[5]]:volt(3320,'mV'),[a[12]]:volt(3300,'mV')});
  await waitReading(5,3.32);await waitReading(12,3.30);
  v=await state();
  check(row,'Gleichstand: genau ein Maximum und ein Minimum, auch in der Zusammenfassung',
    [v.high,v.low,v.extremeLabels,v.delta],[[3],[9],[v.cellLabels[3],v.cellLabels[9]],v.expected]);
  await setCells(Object.fromEntries(a.map(id=>[id,volt(3310,'mV')])));
  await waitReading(3,3.31);await waitReading(9,3.31);
  v=await state();
  check(row,'Alle Zellen gleich: stabile getrennte Markierungen und null Volt',
    [v.high,v.low,v.extremeLabels,v.delta],[[1],[0],[v.cellLabels[1],v.cellLabels[0]],v.zero]);
  await setCells({[a[3]]:volt(3.314,'V')});await waitReading(3,3.314);
  v=await state();
  check(row,'Gemischte V/mV-Sensoren: kleine Differenz in Volt mit drei Nachkommastellen',
    [v.high,v.low,v.extremeLabels,v.delta],[[3],[0],[v.cellLabels[3],v.cellLabels[0]],v.small]);
  await setCells(Object.fromEntries(a.map(id=>[id,bankStates[id]])));
  await waitReading(3,3.32);await waitReading(9,3.30);
  v=await state();check(row,'Ausgangswerte nach Live-Änderungen wiederhergestellt',
    [v.high,v.low,v.delta],[[3],[9],v.expected]);
  await page.evaluate(()=>{const e=document.querySelector('energy-cockpit-flow-card'),h=e._hass,states={...h.states};delete states['sensor.a_cell_4'];e.hass={...h,states};});
  await page.waitForFunction(()=>document.querySelector('energy-cockpit-flow-card').shadowRoot.querySelector('.hy-cells .cell-reading[data-cell-index="3"] b')?.textContent==='—',null,{timeout:10000});
  v=await state();check(row,'fehlende Zelle: kein falsches Delta oder Extremwert',[v.delta,v.high,v.low],['—',[],[]]);
  await page.evaluate(()=>{const e=document.querySelector('energy-cockpit-flow-card'),h=e._hass,states={...h.states,'sensor.a_cell_4':{state:'3290',attributes:{unit_of_measurement:'mV'}}};e.hass={...h,states};});
  await page.waitForFunction(()=>document.querySelector('energy-cockpit-flow-card').shadowRoot.querySelector('.hy-cells .cell-reading[data-cell-index="3"]')?.classList.contains('low'),null,{timeout:10000});
  v=await state();check(row,'Dialog aktualisiert live den Wechsel des Minimums',v.low,[3]);
  await loc('.hy-cells .d-x').click();check(row,'Dialog schließt',!(await state()).open);
  await loc('.hy-module[data-module-index="1"] .hy-cell-open').focus();await page.keyboard.press('Enter');
  v=await state();check(row,'anderes Paket und Tastaturöffnung',[v.open,v.pack,v.count,v.high,v.low],[true,'1',3,[2],[0]]);
  await page.keyboard.press('Escape');check(row,'Escape schließt Dialog',!(await state()).open);
  await loc('.hy-module[data-module-index="2"] .hy-module-soc').click();check(row,'ohne Zellsensoren bleibt Sensorverlauf erhalten',(await state()).events,['sensor.soc_c']);
 });
}
async function gridDailyReview(style,width){
 await probe('grid-daily-'+style+'-'+width,width,async(page,row)=>{
  const opts={style,configFirst:true,gridDaily:{show_daily:true,daily_import:'sensor.grid_import_daily',daily_export:'sensor.grid_export_daily'}};
  const state=()=>page.evaluate(()=>{
   const e=document.querySelector('energy-cockpit-flow-card'),r=e.shadowRoot,g=r.querySelector('[data-hy-role="grid"]');
   return {rows:[...g.querySelectorAll('.sub .sr')].map(x=>[x.querySelector('span').textContent,x.querySelector('b').textContent]),
    expected:[WD.T('stat.imp'),WD.T('stat.expd')],fmt:[4.1,2.2,0,2].map(v=>e._fk(v)+' kWh'),power:g.dataset.valueW,
    fits:[...g.querySelectorAll('.sub .sr b')].every(x=>{const a=x.getBoundingClientRect(),b=g.getBoundingClientRect();return a.right<=b.right+1&&a.left>=b.left-1&&a.bottom<=b.bottom+1;})};
  });
  const waitRows=(n)=>page.waitForFunction(n=>document.querySelector('energy-cockpit-flow-card').shadowRoot.querySelectorAll('[data-hy-role="grid"] .sub .sr').length===n,n,{timeout:10000});
  await mount(page,{...opts,gridDailyUnits:{grid_import_daily:'Wh',grid_export_daily:'MWh'},values:{grid:500,grid_import_daily:4100,grid_export_daily:0.0022}});
  await waitRows(2);let v=await state();
  check(row,'beide Tageswerte mit Einheitenumrechnung',v.rows,[[v.expected[0],v.fmt[0]],[v.expected[1],v.fmt[1]]]);
  check(row,'Tageswerte bleiben in Netzkachel',v.fits);check(row,'Netzleistung bleibt unverändert',v.power,'500');
  await page.evaluate(()=>window.updateNativeHybridValues({grid:-300,grid_import_daily:0,grid_export_daily:'unavailable'}));await waitRows(1);
  v=await state();check(row,'0 kWh bleibt sichtbar, unbekannte Einspeisung fehlt',v.rows,[[v.expected[0],v.fmt[2]]]);check(row,'Netzrichtung wechselt unabhängig vom Tageswert',v.power,'-300');
  await page.evaluate(()=>window.updateNativeHybridValues({grid_import_daily:null,grid_export_daily:0.0022}));await page.waitForFunction(()=>document.querySelector('energy-cockpit-flow-card').shadowRoot.querySelector('[data-hy-role="grid"] .sub span')?.textContent===WD.T('stat.expd'),null,{timeout:10000});
  v=await state();check(row,'unabhängiger Einspeisewert nach Sensorausfall',v.rows,[[v.expected[1],v.fmt[1]]]);
  await mount(page,{...opts,gridDaily:{...opts.gridDaily,show_daily:false}});await waitData(page);v=await state();check(row,'Schalter aus: keine Tageszeilen',v.rows,[]);
  await mount(page,{...opts,gridDaily:{...opts.gridDaily,daily_export:null}});await waitRows(1);v=await state();check(row,'nur konfigurierter Sensor',v.rows,[[v.expected[0],v.fmt[0]]]);
  await mount(page,{...opts,dailyFromTotal:true,values:{grid_import_daily:12345,grid_export_daily:23456}});await waitRows(2);
  v=await state();check(row,'Gesamtzähler ohne PV-Prognose: Tagesänderung statt Zählerstand',v.rows,[[v.expected[0],v.fmt[3]],[v.expected[1],v.fmt[2]]]);
  await mount(page,{...opts,dailyFromTotal:true,statisticsError:true,values:{grid_import_daily:12345,grid_export_daily:23456}});
  await page.waitForFunction(()=>document.querySelector('energy-cockpit-flow-card')._dErr===true,null,{timeout:10000});
  v=await state();check(row,'bei Statistikfehler keine falschen Tageswerte',v.rows,[]);
 });
}
async function groupFault(style,width,mode){
 await probe('group-partial-'+style+'-'+mode,width,async(page,row)=>{
  await mount(page,{style,animations:true,groupFault:mode,values:{washer:200}});await waitData(page);
  const read=()=>page.evaluate(()=>{
   const r=document.querySelector('energy-cockpit-flow-card').shadowRoot,g=r.querySelector('[data-k="g0"]'),link=r.querySelector('g[data-l="g0"],g[data-l="bundle"]');
   return {value:g.dataset.valueW,partial:g.dataset.incomplete,marker:g.querySelector('.hy-approx')?.textContent,on:link?.classList.contains('on')};
  });
  const wait=async(v)=>page.waitForFunction(v=>document.querySelector('energy-cockpit-flow-card').shadowRoot.querySelector('[data-k="g0"]').dataset.valueW===v,v,{timeout:10000});
  check(row,'bekannte Waschmaschinenlast trotz Sensorausfall',{...await read()},{value:'200',partial:'true',marker:'≥',on:true});
  await page.waitForFunction(()=>{const r=document.querySelector('energy-cockpit-flow-card').shadowRoot;return !!r.querySelector('g[data-l="g0"] .flow,g[data-l="bundle"] .flow')?.getAttribute('d');},null,{timeout:10000});
  const moving=await page.evaluate(async()=>{
   const r=document.querySelector('energy-cockpit-flow-card').shadowRoot,p=r.querySelector('g[data-l="g0"] .flow,g[data-l="bundle"] .flow'),offsets=[];
   for(let i=0;i<5;i++){offsets.push(parseFloat(getComputedStyle(p).strokeDashoffset));await new Promise(r=>setTimeout(r,80));}
   return p.getTotalLength()>0&&Number(getComputedStyle(p).opacity)>0&&offsets.every(Number.isFinite)&&Math.max(...offsets)-Math.min(...offsets)>0.5;
  });
  check(row,'Verbraucherlinie bewegt sich tatsächlich',moving);
  await page.evaluate(()=>window.updateNativeHybridValues({washer:82.8}));await wait('82.8');
  check(row,'Linie folgt echter Lastschwankung',(await read()).on);
  await page.evaluate(()=>window.updateNativeHybridValues({washer:0}));await wait('');
  check(row,'keine Bewegung bei unbekannter Restlast',{...await read()},{value:'',partial:'true',marker:'≥',on:false});
  await page.evaluate(()=>window.updateNativeHybridValues({washer:100,bike:25}));await wait('125');
  check(row,'nach Wiederkehr beide Leistungen vollständig, reine Zusatzzeile ignoriert',{...await read()},{value:'125',partial:'false',marker:'≈',on:true});
 });
}
const geometry=page=>page.evaluate(()=>{
 const r=document.querySelector('energy-cockpit-flow-card').shadowRoot,q=s=>r.querySelector(s),box=e=>{const b=e.getBoundingClientRect();return {l:b.left,t:b.top,r:b.right,b:b.bottom,h:b.height,w:b.width}};
 const main=['pv','pv2','grid','bat'].map(k=>box(q('[data-k="'+k+'"]'))),utilities=[...r.querySelectorAll('.side-bat .util')].map(box);
 const paths=[...r.querySelectorAll('g.hy-line[data-l="battery"] .track,g.hy-line[data-l="mppt"] .track,.hy-rail')];
 const labels=[...r.querySelectorAll('g.hy-line[data-l="battery"] .hy-line-label,g.hy-line[data-l="mppt"] .hy-line-label,.hy-bus-text')].map(box);
 const inside=(p,u)=>p.x>u.l-1&&p.x<u.r+1&&p.y>u.t-1&&p.y<u.b+1;
 const overlap=(a,b)=>Math.min(a.r,b.r)-Math.max(a.l,b.l)>1&&Math.min(a.b,b.b)-Math.max(a.t,b.t)>1;
 const intersections=paths.flatMap(p=>{const m=p.getScreenCTM(),len=p.getTotalLength();if(!m||len<=0)return ['missing'];return utilities.flatMap((u,i)=>{for(let n=0;n<=Math.ceil(len);n++){const a=p.getPointAtLength(Math.min(n,len)),b=new DOMPoint(a.x,a.y).matrixTransform(m);if(inside(b,u))return [i];}return [];});});
 const overflow=[...r.querySelectorAll('.node')].some(n=>[...n.querySelectorAll('.num,.unit,.tag')].some(x=>{const a=box(x),b=box(n);return a.w>0&&(a.r>b.r+2||a.l<b.l-2);}));
 return {objects:r.querySelectorAll('.o3d svg').length,treeCount:r.querySelectorAll('[data-o="home"] svg circle[fill="url(#homegr)"]').length,main,utilities,intersections,paths:paths.length,labelsClear:utilities.every(u=>labels.every(l=>!overlap(l,u))),overflow};
});
const waitPaths=async page=>{await waitData(page);await page.waitForFunction(()=>{const r=document.querySelector('energy-cockpit-flow-card')?.shadowRoot;return !!r?.querySelector('g.hy-line[data-l="battery"] .track')?.getAttribute('d')&&!!r?.querySelector('.hy-rail')?.getAttribute('d');},null,{timeout:10000});await page.waitForTimeout(500);};
async function layoutReview(width,variants,style='flach'){
 await probe('layout-'+style+'-'+width,width,async(page,row)=>{
  await mount(page,{aux:true,style,utilities:[]});await waitPaths(page);
  const base=await geometry(page);
  for(const utilities of variants){
   const label=utilities.join('-');
   await mount(page,{aux:true,style,utilities});await waitPaths(page);
   const v=await geometry(page);
   check(row,label+' alle Medienkacheln vorhanden',v.utilities.length,utilities.length);
   check(row,label+' vier Hauptkacheln nicht vergrössert',v.main.every((n,i)=>Math.abs(n.h-base.main[i].h)<=2));
   row.geometry??={};row.geometry[label]={reference:base,actual:v};
   check(row,label+' Medien unter den vier Hauptkacheln',v.utilities.every(u=>u.t>=Math.max(...v.main.map(n=>n.b))+25));
   check(row,label+' DC-Schiene und Pfade vorhanden',v.paths,3);
   check(row,label+' DC-Pfade ohne Medienkollision',v.intersections,[]);
   check(row,label+' DC-Beschriftungen ohne Medienkollision',v.labelsClear);
   check(row,label+' keine abgeschnittenen Kachelwerte',!v.overflow);
   if(style==='3d'){check(row,label+' alle 3D-Objekte vorhanden',v.objects,5+utilities.length);check(row,label+' Original-Haus mit Bäumen',v.treeCount,7);}
   await page.screenshot({path:resolve(out,'layout-'+style+'-'+width+'-'+label+'.png'),fullPage:true});
  }
 });
}
try{
 if(part==='all'||part==='lifecycle'){
  await lifecycle('ha-start-both',1100,['gas','water'],false);
  await lifecycle('ha-start-phone',393,['gas','water'],false);
  await lifecycle('ha-start-temp-only',1100,[],false);
  await lifecycle('ha-start-gas-only',1100,['gas'],true);
  await lifecycle('ha-start-water-only',1100,['water'],true);
  await lifecycle('ha-start-3d-both',1100,['gas','water'],false,'3d');
  await lifecycle('ha-start-3d-phone',393,['gas','water'],false,'3d');
  await lifecycle('ha-start-3d-temp-only',1100,[],false,'3d');
  await lifecycle('ha-start-3d-gas-only',1100,['gas'],true,'3d');
  await lifecycle('ha-start-3d-water-only',1100,['water'],true,'3d');
 }
 if(part==='all'||part==='auxiliary'){
  await run('aux-2d',1100,{aux:true},true);
  await run('aux-3d',1100,{aux:true,style:'3d'},true);
  await run('sensor-noise',1100,{values:{pv:-1,dc:-2,mppt:-3,grid:0,bat:0,ac:0,wrDc:0,home:-1,consumer:-1},homeEntity:true,homeValue:-1,consumerValue:-1},false);
  await auxiliary();
  await auxiliary('3d');
  await forecastWhy('flach',1100);
  await forecastWhy('3d',393);
  await gridDailyReview('flach',1100);
  await gridDailyReview('3d',393);
  await cellReview('flach',1100);
  await cellReview('3d',393);
  await groupRouting('3d',1100);
  await groupRouting('flach',393);
  await groupFault('flach',1100,'direkt');
  await groupFault('3d',393,'direkt');
  await groupFault('3d',393,'sammel');
 }
 if(part==='all'||part==='layout'){
  await layoutReview(1100,[['gas'],['water'],['gas','water']]);
  await layoutReview(600,[['gas','water']]);
  await layoutReview(393,[['gas','water']]);
  await layoutReview(320,[['gas','water']]);
  await layoutReview(1100,[['gas'],['water'],['gas','water']],'3d');
  await layoutReview(600,[['gas','water']],'3d');
  await layoutReview(393,[['gas','water']],'3d');
  await layoutReview(320,[['gas','water']],'3d');
 }
}finally{await browser.close();await new Promise(r=>server.close(r));await writeFile(resolve(out,'hybrid-review-report.json'),JSON.stringify(report,null,2));}
console.log(JSON.stringify({part,checks:report.checks,failed:report.failed,cases:report.cases.length}));if(report.failed||!report.checks)process.exitCode=1;

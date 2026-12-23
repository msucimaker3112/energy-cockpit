import assert from 'node:assert/strict';
import { chromium, webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile,mkdir,writeFile } from 'node:fs/promises';
import { resolve,extname,sep } from 'node:path';
import { registerReferenceFont } from './font-diagnostics.mjs';
const root=resolve(process.argv[2]),out=resolve(process.argv[3]),profile=process.argv[4],style=process.argv[5];
assert.ok(['desktop','phone'].includes(profile));assert.ok(['flach','3d'].includes(style));
const phone=profile==='phone',width=phone?393:1100;
await mkdir(out,{recursive:true});
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{try{const p=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://a').pathname));if(!p.startsWith(root+sep))throw Error('invalid path');const bytes=await readFile(p);res.writeHead(200,{'content-type':types[extname(p)]||'application/octet-stream'});res.end(bytes);}catch(e){if(!res.headersSent)res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
const browser=await (phone?webkit:chromium).launch({headless:true});
const report={sourceSha:process.env.GITHUB_SHA,runId:process.env.GITHUB_RUN_ID,attempt:process.env.GITHUB_RUN_ATTEMPT,profile,style,engine:phone?'webkit':'chromium',checks:[],errors:[]};
const check=(name,got,want=true)=>{const ok=JSON.stringify(got)===JSON.stringify(want);report.checks.push({name,got,want,ok});console.log((ok?'OK ':'FAIL ')+name+' '+JSON.stringify(got)+' / '+JSON.stringify(want));};
try{
 const ctx=await browser.newContext({locale:'de-DE',timezoneId:'Europe/Berlin',viewport:{width,height:900},deviceScaleFactor:1,hasTouch:phone,isMobile:phone,serviceWorkers:'block'});
 await registerReferenceFont(ctx,'inter',process.env.EC_INTER_FONT);
 await ctx.route('**/*',async route=>{
  const url=route.request().url();
  if(url.startsWith(origin+'/')||url.startsWith('data:')||url.startsWith('blob:'))return route.continue();
  const icon=/^https:\/\/cdn\.jsdelivr\.net\/npm\/@mdi\/svg@7\.4\.47\/svg\/([a-z0-9-]+)\.svg$/.exec(url);
  if(icon){try{return await route.fulfill({status:200,contentType:'image/svg+xml',headers:{'access-control-allow-origin':'*'},body:await readFile(new URL('./node_modules/@mdi/svg/svg/'+icon[1]+'.svg',import.meta.url))});}catch(e){report.errors.push(String(e));return route.abort();}}
  report.errors.push('external: '+url);return route.abort();
 });
 const page=await ctx.newPage();page.on('pageerror',e=>report.errors.push(String(e.stack||e)));page.on('response',r=>{if(r.status()>=400)report.errors.push(r.status()+' '+r.url());});
 const g=sel=>page.locator('energy-cockpit-flow-card').locator(sel);
 const cardReady=async (narrow,groups=narrow,p=page)=>p.waitForFunction(({narrow,groups})=>{const el=document.querySelector('energy-cockpit-flow-card'),r=el?.shadowRoot;return !!(r?.querySelector('g.hy-line .track')?.getAttribute('d')&&r.querySelector('.wrap')?.classList.contains('narrow')===narrow&&r.querySelector('[data-k="g5"]')?.hasAttribute('data-hy-group')===groups);},{narrow,groups},{timeout:12000});
 const state=()=>page.evaluate(()=>{
  const e=document.querySelector('energy-cockpit-flow-card'),r=e.shadowRoot,gs=[...r.querySelectorAll('.grp[data-k^="g"]')],d=r.querySelector('.gdlg.hy-group'),box=x=>{const b=x.getBoundingClientRect();return [Math.round(b.top-r.querySelector('.stage').getBoundingClientRect().top),Math.round(b.height),Math.round(b.width)];};
  return {groups:gs.map(x=>({value:x.dataset.valueW,visible:getComputedStyle(x.querySelector('.its')).display!=='none',group:x.hasAttribute('data-hy-group'),incomplete:x.dataset.incomplete,rect:box(x),color:x.style.getPropertyValue('--c')})),
   paths:gs.map(x=>{const p=r.querySelector('g[data-l="'+x.dataset.k+'"]');return !!p?.querySelector('.track')?.getAttribute('d')&&p.classList.contains('on');}),
   dialog:!!d?.open,rows:d?[...d.querySelectorAll('.d-it')].filter(x=>getComputedStyle(x).display!=='none').map(x=>[x.querySelector('.in').textContent,x.querySelector('b').textContent]):[],
   sum:d?.querySelector('.d-sum')?.textContent,title:d?.querySelector('.d-name')?.textContent,dialogColor:d?.style.getPropertyValue('--c'),
   bank:r.querySelector('[data-slot="battery-bottom"]')?.dataset.valueW,home:e._hyView?.home?.valueW,modules:r.querySelectorAll('.hy-module').length,core:e._hyMode};
 });
 await page.goto(origin+'/tools/browser-ci/fixtures/flow-hybrid-native.html',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__ecInterLoad?.status==='loaded',{},{timeout:10000});
 const bank={name:'Bank',power:'sensor.bat',soc:'sensor.soc',modules:[0,1,2].map(i=>({name:'Akku '+(i+1),soc:'sensor.test_pack'+i+'_soc',power:'sensor.test_pack'+i+'_power',capacity_kwh:10}))};
 const bankStates=Object.fromEntries(bank.modules.flatMap((m,i)=>[[m.soc,{state:String(60+i),attributes:{unit_of_measurement:'%',device_class:'battery'}}],[m.power,{state:String([500,450,450][i]),attributes:{unit_of_measurement:'W',device_class:'power'}}]]));
 const mounted=await page.evaluate(opts=>{const e=window.mountNativeHybrid(opts);return {mode:e._hyView?.mode,issues:e._hyView?.issues||[],width:e.getBoundingClientRect().width};},{style,groupDialog:true,hybridCompactGroups:true,animations:true,why:true,bank,bankStates});
 assert.equal(mounted.mode,'hybrid','Invalid test configuration: '+JSON.stringify(mounted));
 try{await cardReady(phone);}catch(e){const details=await page.evaluate(()=>{const el=document.querySelector('energy-cockpit-flow-card'),r=el?.shadowRoot;return {mode:el?._hyView?.mode,issues:el?._hyView?.issues,cardWidth:el?.getBoundingClientRect().width,wrap:r?.querySelector('.wrap')?.className,paths:r?.querySelectorAll('g.hy-line .track[d]').length,groups:[...(r?.querySelectorAll('.grp')||[])].map(g=>({key:g.dataset.k,group:g.hasAttribute('data-hy-group'),value:g.dataset.valueW}))};});await page.screenshot({path:resolve(out,'initial-error.png'),fullPage:true});throw Error(String(e)+'; '+JSON.stringify(details));}
 const initial=await state();
 check('Hybrid und Hausbilanz', [initial.core,initial.home],['hybrid',2700]);
 check('Sechs Gruppen und Messwerte',initial.groups.map(x=>x.value),['658','1200','1500','74','35','43']);
 check('Teilwert markiert',initial.groups[5].incomplete,'true');
 check('Ansicht und Bedienung',initial.groups.map(x=>[x.visible,x.group]),Array(6).fill([!phone,phone]));
 check('Aktive Verbindung aller Gruppen',initial.paths,Array(6).fill(true));
 check('Drei Zusatzakkus unverändert',[initial.modules,initial.bank],[3,'1400']);
 check('Detailfenster initial geschlossen',initial.dialog,false);
 await page.screenshot({path:resolve(out,'overview.png'),fullPage:true});
 if(phone){
  // Tippen auf die Karte (nicht auf einen versteckten Sensor).
  await g('[data-k="g5"] .g-hd').tap();
  await g('.gdlg.hy-group[open]').waitFor();
  const detail=await state();
  check('Original-Dialog mit Gruppenname',detail.title,'Hauswirtschaft & Außen');
  check('Alle Zeilen einschließlich fehlendem Sensor',detail.rows.map(r=>r[0]),['Waschmaschine','Fahrrad laden','Temperatur']);
  check('Teilwert bleibt Untergrenze',detail.sum?.startsWith('≥ ')&&detail.sum.includes('43'));
  check('Geräteleistung und Zusatzmessung',detail.rows[0][1].includes('43')&&detail.rows[1][1]==='—'&&detail.rows[2][1].includes('27'));
  check('Gruppenkacheln wachsen beim Öffnen nicht',detail.groups.map(x=>x.rect),initial.groups.map(x=>x.rect));
  check('Farbe aus Verbrauchergruppe',detail.dialogColor,initial.groups[5].color);
  await page.screenshot({path:resolve(out,'details.png'),fullPage:true});
  await page.evaluate(()=>window.updateNativeHybridValues({washer:200,bike:25}));
  await page.waitForFunction(()=>{const d=document.querySelector('energy-cockpit-flow-card').shadowRoot.querySelector('.gdlg.hy-group');return d?.querySelector('.d-sum')?.textContent.includes('225');});
  const updated=await state();
  check('Livewerte im offenen Fenster',updated.rows[0][1].includes('200')&&updated.rows[1][1].includes('25')&&updated.sum.startsWith('≈ '));
  check('Anschlussleistung aktualisiert',updated.groups[5].value,'225');
  await g('.gdlg.hy-group .d-x').tap();
  check('Schließen ohne Änderung der Übersicht',(await state()).dialog,false);
  await g('[data-k="g2"] .g-hd').tap();
  await g('.gdlg.hy-group[open]').waitFor();
  const own=await state();
  check('Gesamtsensor öffnet Gruppe statt HA-Verlauf',own.title,'Küche');
  check('Gemessene Summe, keine zusätzliche Addition',own.sum&&!own.sum.startsWith('≈')&&own.sum.includes('1,5'));
  check('Rest nur bei vollständiger Basis',own.rows.length===3&&own.rows[2][1].includes('195'));
  await page.evaluate(()=>{const el=document.querySelector('energy-cockpit-flow-card');window.groupMoreInfo=null;el.addEventListener('hass-more-info',e=>window.groupMoreInfo=e.detail.entityId,{once:true});});
  await g('.gdlg.hy-group [data-j="0"]').tap();
  check('Gerätedetail öffnet echte Entität',await page.evaluate(()=>window.groupMoreInfo),'sensor.frost');
  check('Gruppendialog schließt vor HA-Details',(await state()).dialog,false);
  await g('[data-k="g0"]').focus();await page.keyboard.press('Enter');
  await g('.gdlg.hy-group[open]').waitFor();
  check('Tastatur öffnet richtige Gruppe',(await state()).title,'Heizung & Pumpen');
  await page.keyboard.press('Escape');
  await g('.gdlg.hy-group[open]').waitFor({state:'hidden'});
  check('Escape schließt den Dialog',(await state()).dialog,false);
  await g('[data-k="g0"] .g-hd').tap();
  await g('.gdlg.hy-group[open]').waitFor();
  await page.setViewportSize({width:1100,height:900});
  await cardReady(false);
  const wide=await state();
  check('Breitenwechsel stellt Desktop-Details her',wide.groups.every(x=>x.visible&&!x.group)&&!wide.dialog);
 }else{
  await page.evaluate(()=>{const el=document.querySelector('energy-cockpit-flow-card');window.groupMoreInfo=null;el.addEventListener('hass-more-info',e=>window.groupMoreInfo=e.detail.entityId,{once:true});});
  await g('[data-k="g2"] .g-hd').click();
  check('Desktop-Gesamtsensor bleibt direkt bedienbar',await page.evaluate(()=>window.groupMoreInfo),'sensor.kitchen_total');
  check('Desktop öffnet keinen Gruppendialog',(await state()).dialog,false);
  await page.setViewportSize({width:393,height:900});await cardReady(true);
  check('Breitenwechsel verdichtet nur Gruppen',(await state()).groups.every(x=>!x.visible&&x.group));
  await g('[data-k="g5"]').click();await g('.gdlg.hy-group[open]').waitFor();
  check('Auch Chromium öffnet mobile Gerätedetails',(await state()).title,'Hauswirtschaft & Außen');
  await g('.gdlg.hy-group .d-x').click();
 }
 // Normalansicht: vorhandener Gruppendialog unverändert verwendbar.
 await page.evaluate(style=>!!window.mountNativeHybrid({style,legacy:true,compact:true,groupDialog:true}),style);
 await g('.wrap.cmp').waitFor();
 await g('[data-k="g0"]').click();await g('.gdlg[open]').waitFor();
 check('Nicht-Hybrid weiterhin Originaldialog',await g('.gdlg .d-name').textContent(),'Heizung & Pumpen');
 check('Nicht-Hybrid weiterhin Einzelverbräuche',await g('.gdlg .d-it').count(),2);
 await g('.gdlg .d-x').click();check('Nicht-Hybrid Dialog schließt',await g('.gdlg[open]').count(),0);

 // Compare the unchanged Main with the new default, then exercise all independent combinations.
 await page.setViewportSize({width,height:900});
 const baseOpts={style,groupDialog:true,animations:false,bank,bankStates};
 const snapshot=async(p)=>p.evaluate(()=>{
  const el=document.querySelector('energy-cockpit-flow-card'),r=el.shadowRoot,stage=r.querySelector('.stage'),panel=r.querySelector('.hy-modules'),groups=[...r.querySelectorAll('.grp[data-k^="g"]')],packs=[...panel.querySelectorAll('.hy-module')];
  const rect=x=>{const b=x.getBoundingClientRect(),a=stage.getBoundingClientRect();return [Math.round(b.left-a.left),Math.round(b.top-a.top),Math.round(b.width),Math.round(b.height)];};
  const visible=x=>getComputedStyle(x).display!=='none';
  const lines=groups.map(x=>r.querySelector('g[data-l="'+x.dataset.k+'"] .track').getAttribute('d'));
  return {groups:groups.map(x=>({value:x.dataset.valueW,visible:visible(x.querySelector('.its')),button:x.hasAttribute('data-hy-group'),box:rect(x)})),packs:packs.map(x=>({power:x.querySelector('.hy-module-power').dataset.valueW,caption:[...x.querySelectorAll('.soc-row[data-field="soc"] span')].filter(visible).map(v=>v.textContent).join(''),box:rect(x)})),columns:getComputedStyle(panel).gridTemplateColumns.trim().split(/\s+/).length,lines,home:el._hyView.home.valueW,bank:r.querySelector('[data-slot="battery-bottom"]').dataset.valueW};
 });
 const ref=await ctx.newPage();
 ref.on('pageerror',e=>report.errors.push('reference: '+String(e.stack||e)));
 await ref.route('**/dist/energy-cockpit.js',async route=>route.fulfill({status:200,contentType:'text/javascript; charset=utf-8',body:await readFile(process.env.EC_BASELINE_BUNDLE)}));
 await ref.goto(origin+'/tools/browser-ci/fixtures/flow-hybrid-native.html',{waitUntil:'domcontentloaded'});
 await ref.waitForFunction(()=>window.__ecInterLoad?.status==='loaded',{},{timeout:10000});
 await ref.evaluate(o=>!!window.mountNativeHybrid(o),baseOpts);await cardReady(phone,false,ref);
 const original=await snapshot(ref);await ref.close();
 await page.evaluate(o=>!!window.mountNativeHybrid(o),baseOpts);await cardReady(phone,false);
 const defaults=await snapshot(page);
 check('Ohne neue Optionen: Main-Layout, Texte, Leitungen und Leistungswerte identisch',defaults,original);
 await page.screenshot({path:resolve(out,'default.png'),fullPage:true});
 for(let mask=0;mask<8;mask++){
  const route=!!(mask&1),packs=!!(mask&2),groups=!!(mask&4),opts={...baseOpts,consumerLines:route?'compact':'standard',modulesCompact:packs,hybridCompactGroups:groups};
  await page.evaluate(o=>!!window.mountNativeHybrid(o),opts);await cardReady(phone,phone&&groups);
  const val=await snapshot(page);
  check('Kombination '+mask+' Verbrauchergruppen unabhängig',val.groups.every(g=>g.visible===!(phone&&groups)&&g.button===(phone&&groups)));
  check('Kombination '+mask+' Akkupaket-Layout unabhängig',val.columns===(phone&&packs?3:original.columns)&&val.packs.every(p=>p.caption===(phone&&packs?'SoC':original.packs[0].caption)));
  check('Kombination '+mask+' Linienführung unabhängig',val.lines.every((p,i)=>!!p&&(i<3||(!p.includes('C'))===route)));
  check('Kombination '+mask+' Leistungsbilanz und Messwerte unverändert',[val.home,val.bank,val.groups.map(g=>g.value),val.packs.map(p=>p.power)],[original.home,original.bank,original.groups.map(g=>g.value),original.packs.map(p=>p.power)]);
  if(mask===0)check('Explizit deaktivierte Optionen entsprechen fehlenden Optionen',val,defaults);
  if(mask===7)await page.screenshot({path:resolve(out,'all-options.png'),fullPage:true});
 }
 await ctx.close();
}catch(e){report.errors.push(String(e.stack||e));}
finally{await browser.close();await new Promise(r=>server.close(r));}
await writeFile(resolve(out,'group-dialog-report.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({profile,style,checks:report.checks.length,failed:report.checks.filter(x=>!x.ok).length,errors:report.errors}));
assert.equal(report.errors.length,0);assert.equal(report.checks.length,phone?61:48);assert.ok(report.checks.every(x=>x.ok));

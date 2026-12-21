import { chromium, webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { registerReferenceFont } from './font-diagnostics.mjs';

// Echte SVG-Bewegung prüfen, nicht nur Klassen oder statische Screenshots.
const root=resolve(process.argv[2]||'.'),out=resolve(process.argv[3]),engine=process.argv[4]||'chromium';
if(!['chromium','webkit'].includes(engine))throw Error('Unbekannter Browser: '+engine);
const focus=process.argv[5]||'all';
if(!['all','stop-3d'].includes(focus))throw Error('Unbekannter Testbereich: '+focus);
await mkdir(out,{recursive:true});
const report={engine,focus,sourceSha:process.env.GITHUB_SHA,runId:process.env.GITHUB_RUN_ID,attempt:process.env.GITHUB_RUN_ATTEMPT,cases:[],checks:0,failed:0};
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{
 try{const path=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://a').pathname));if(!path.startsWith(root+sep))throw Error('path');const data=await readFile(path);res.writeHead(200,{'content-type':types[extname(path)]||'application/octet-stream'});res.end(data);}
 catch(e){res.writeHead(404);res.end('not found');}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await ({chromium,webkit}[engine]).launch({headless:true});
const keys=['ac-pv','mppt','grid','battery','inverterAc','inverterDc'];
const initial={pv:520,dc:440,mppt:410,grid:120,bat:-260,ac:310,wrDc:330};
const initWant={'ac-pv':'520',mppt:'410',grid:'120',battery:'260',inverterAc:'310',inverterDc:'330'};
const initDirs={'ac-pv':'normal',mppt:'normal',grid:'normal',battery:'reverse',inverterAc:'normal',inverterDc:'normal'};
const reverse={pv:720,mppt:510,grid:-110,bat:260,ac:-160,wrDc:-170};
const reverseWant={'ac-pv':'720',mppt:'510',grid:'110',battery:'260',inverterAc:'160',inverterDc:'170'};
const reverseDirs={'ac-pv':'normal',mppt:'normal',grid:'reverse',battery:'normal',inverterAc:'reverse',inverterDc:'reverse'};
const approx=['ac-pv','mppt','inverterAc'];
function check(row,name,got,want=true){
 const ok=JSON.stringify(got)===JSON.stringify(want);
 row.checks.push({name,got,want,ok});report.checks++;if(!ok)report.failed++;
 console.log((ok?'OK   ':'FAIL ')+row.id+' '+name+' '+JSON.stringify(got)+' / '+JSON.stringify(want));
}
async function waitLines(page,want,settleMs=800){
 await page.waitForFunction(w=>{
  const r=document.querySelector('energy-cockpit-flow-card')?.shadowRoot;
  return !!r?.querySelector('.hy[data-hybrid-mode="hybrid"]')&&Object.entries(w).every(([k,n])=>{
   const g=r.querySelector('g.hy-line[data-l="'+k+'"]');return g?.dataset.valueW===n&&!!g.querySelector('.flow')?.getAttribute('d');
  });
 },want,{timeout:15000});
 // Native Opazitäts-Transition (.6s) auslaufen lassen, auch beim Wechsel nach 0 W.
 if(settleMs)await page.waitForTimeout(settleMs);
}
async function sample(page){
 return page.evaluate(async keys=>{
  const card=document.querySelector('energy-cockpit-flow-card'),r=card.shadowRoot;
  const entries=Object.fromEntries(keys.map(k=>{
   const g=r.querySelector('g.hy-line[data-l="'+k+'"]'),f=g.querySelector('.flow'),s=getComputedStyle(f);
   return [k,{g, f, o:{status:g.dataset.status,direction:g.dataset.direction,on:g.classList.contains('on'),label:g.querySelector('.hy-line-label').textContent.trim(),duration:parseFloat(s.animationDuration),cssDirection:s.animationDirection,playState:s.animationPlayState,length:f.getTotalLength(),opacity:Number(s.opacity),animationName:s.animationName,offsets:[],opacities:[],playStates:[],durations:[]}}];
  }));
  // Am echten Rendering-Takt messen. Timer-Fallback nur, wenn der Browser
  // einen Frame drosselt (z. B. außerhalb des Viewports); nie die CSS-Zeit setzen.
  const frame=()=>new Promise(resolve=>{
   let raf,timer;
   const done=()=>{cancelAnimationFrame(raf);clearTimeout(timer);resolve();};
   raf=requestAnimationFrame(done);timer=setTimeout(done,100);
  });
  const began=performance.now();
  for(let i=0;i<16;i++){
   await frame();
   for(const {f,o} of Object.values(entries)){
    const cs=getComputedStyle(f);
    o.offsets.push(parseFloat(cs.strokeDashoffset));
    o.opacities.push(Number(cs.opacity));
    o.playStates.push(cs.animationPlayState);
    o.durations.push(parseFloat(cs.animationDuration));
   }
  }
  const lines=Object.fromEntries(Object.entries(entries).map(([k,{o}])=>[k,{...o,moves:o.offsets.every(Number.isFinite)&&Math.max(...o.offsets)-Math.min(...o.offsets)>0.5}]));
  const rail=r.querySelector('.hy-rail'),rs=getComputedStyle(rail);
  return {lines,rail:{d:!!rail.getAttribute('d'),dash:rs.strokeDasharray,animation:rs.animationName},
   tree:!!r.querySelector('[data-o="home"] svg radialGradient#homegr'),
   neutral:card._hyView.sourceMix===null,
   diagnostics:{visibility:document.visibilityState,wrap:r.querySelector('.wrap').className,view:card._vis,elapsedMs:Math.round(performance.now()-began),reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches}};
 },keys);
}
function visibleMotion(l){
 return l.on&&l.opacity>.95&&l.length>0&&l.duration>0&&l.playState==='running'&&l.moves&&
  l.opacities.every(x=>Number.isFinite(x)&&x>.95)&&l.playStates.every(x=>x==='running')&&l.durations.every(x=>x>0);
}
function diagnostic(data){
 return {context:data.diagnostics,lines:Object.fromEntries(keys.map(k=>{
  const l=data.lines[k];return [k,{on:l.on,opacity:l.opacity,rangeOpacity:[Math.min(...l.opacities),Math.max(...l.opacities)],animation:l.animationName,playState:l.playState,states:[...new Set(l.playStates)],duration:l.duration,length:l.length,offsets:l.offsets,moves:l.moves}];
 }))};
}
// WebKit kann beim Einblenden oder Wiederanlauf erst nach dem nächsten
// Compositor-Frame den endgültigen CSS-Zustand liefern. Nicht nur einen
// festen Zeitpunkt prüfen: innerhalb von höchstens vier Sekunden müssen
// ALLE Anschlüsse in ZWEI aufeinanderfolgenden Messfenstern sichtbar laufen.
async function runningSample(page,row,name){
 const began=Date.now();let consecutive=0,last=null;const windows=[];
 do{
  last=await sample(page);windows.push(last);
  const all=keys.every(k=>visibleMotion(last.lines[k]));
  consecutive=all?consecutive+1:0;
  if(!all||windows.length===1)console.log('DIAG '+row.id+' '+name+' window='+windows.length+' '+JSON.stringify(diagnostic(last)));
  if(consecutive===2)break;
 }while(Date.now()-began<4000);
 const stable=consecutive===2&&Date.now()-began<=4000;
 row.samples.push({name:name+' Anlaufdiagnose',elapsedMs:Date.now()-began,stable,windows});
 console.log('ANLAUF '+row.id+' '+name+' '+JSON.stringify({stable,windows:windows.length,elapsedMs:Date.now()-began}));
 return {...last,stable};
}
function moving(row,name,data,dirs,calculated=approx){
 row.samples.push({name,data});
 for(const k of keys){
  const l=data.lines[k];
  check(row,name+' '+k+' sichtbare Bewegung',data.stable&&visibleMotion(l));
  check(row,name+' '+k+' CSS-Richtung',l.cssDirection,dirs[k]);
  check(row,name+' '+k+' berechneten Wert markieren',l.label.startsWith('≈'),calculated.includes(k));
 }
 check(row,name+' keine animierte Topologieschiene',data.rail.d&&data.rail.dash!=='none'&&data.rail.animation==='none');
 check(row,name+' keine Herkunftsaufteilung',data.neutral);
}
function hiddenFlow(l){
 return !l.on&&l.opacity<.02&&l.opacities.every(x=>Number.isFinite(x)&&x<.02);
}
// Übergang ab dem DOM-Update beobachten: die .on-Klasse muss sofort
// verschwinden, die native Opazitäts-Transition (.6s) darf auslaufen.
// Danach müssen zwei vollständige gerenderte Messfenster unsichtbar sein.
async function hiddenSample(page,row,name){
 const began=Date.now();let consecutive=0,last=null;const windows=[];
 let offImmediately=false,allOff=true;
 do{
  last=await sample(page);windows.push(last);
  const off=keys.every(k=>!last.lines[k].on);
  if(windows.length===1)offImmediately=off;
  allOff=allOff&&off;
  const all=keys.every(k=>hiddenFlow(last.lines[k]));
  consecutive=all?consecutive+1:0;
  console.log('STOP-DIAG '+row.id+' '+name+' window='+windows.length+' '+JSON.stringify(diagnostic(last)));
  if(consecutive===2)break;
 }while(Date.now()-began<4000);
 const stable=offImmediately&&allOff&&consecutive===2&&Date.now()-began<=4000;
 row.samples.push({name:name+' Ausblenddiagnose',elapsedMs:Date.now()-began,stable,offImmediately,allOff,windows});
 console.log('AUSBLENDEN '+row.id+' '+name+' '+JSON.stringify({stable,offImmediately,allOff,windows:windows.length,elapsedMs:Date.now()-began}));
 return {...last,stable};
}
function stopped(row,name,data,visible){
 row.samples.push({name,data});
 for(const k of keys){
  const l=data.lines[k];
  check(row,name+' '+k+' '+(visible?'bewegungslos sichtbar':'kein sichtbarer Fluss'),visible ? l.on&&l.opacity>.95&&!l.moves : data.stable&&hiddenFlow(l));
 }
}
try{
 for(const style of (focus==='stop-3d'?['3d']:['flach','3d']))for(const width of [1100,393]){
  const row={id:style+'-'+width,checks:[],errors:[],samples:[]};report.cases.push(row);
  const context=await browser.newContext({locale:'de-DE',timezoneId:'Europe/Berlin',viewport:{width,height:1000},deviceScaleFactor:1,isMobile:width<600,hasTouch:width<600,reducedMotion:'no-preference',serviceWorkers:'block'});
  await registerReferenceFont(context,'inter',process.env.EC_INTER_FONT);
  await context.route('**/*',async route=>{
   const u=route.request().url();
   if(u.startsWith(origin+'/')||u.startsWith('data:')||u.startsWith('blob:'))return route.continue();
   const icon=/^https:\/\/cdn\.jsdelivr\.net\/npm\/@mdi\/svg@7\.4\.47\/svg\/([a-z0-9-]+)\.svg$/.exec(u);
   if(icon){try{return await route.fulfill({status:200,contentType:'image/svg+xml',headers:{'access-control-allow-origin':'*'},body:await readFile(new URL('./node_modules/@mdi/svg/svg/'+icon[1]+'.svg',import.meta.url))});}catch(e){row.errors.push(String(e));return route.abort();}}
   row.errors.push('external: '+u);return route.abort();
  });
  const page=await context.newPage();page.on('pageerror',e=>row.errors.push(e.stack||String(e)));page.on('response',r=>{if(r.status()>=400)row.errors.push(r.status()+' '+r.url());});
  const opts={style,animations:'auto',calculated:['pv','mppt','ac'],values:initial};
  const mount=async o=>{await page.evaluate(opts=>{window.mountNativeHybrid(opts);},o);};
  try{
   await page.goto(origin+'/tools/browser-ci/fixtures/flow-hybrid-native.html',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.__ecInterLoad?.status==='loaded',{},{timeout:15000});
   await mount(opts);await waitLines(page,initWant);
   const a=await runningSample(page,row,'aktive Anschlüsse');moving(row,'aktive Anschlüsse',a,initDirs);
   check(row,'Original-3D-Haus unverändert',a.tree,style==='3d');
   await page.locator('energy-cockpit-flow-card').screenshot({path:resolve(out,row.id+'.png'),timeout:10000});
   // Änderung auf derselben Karte: kein neuer Aufbau nötig.
   // Im Fokuslauf ebenfalls den exakten Ausgangszustand des früheren Fehlers herstellen.
   await page.evaluate(v=>window.updateNativeHybridValues(v),reverse);await waitLines(page,reverseWant);
   moving(row,'Live-Richtungswechsel',await runningSample(page,row,'Live-Richtungswechsel'),reverseDirs);
   await page.evaluate(()=>window.updateNativeHybridValues({pv:0,mppt:'unavailable',grid:0,bat:0,ac:'unknown',wrDc:0}));
   await waitLines(page,{'ac-pv':'0',mppt:'',grid:'0',battery:'0',inverterAc:'',inverterDc:'0'},0);
   const b=await hiddenSample(page,row,'Null und fehlende Werte');stopped(row,'Null und fehlende Werte',b,false);
   check(row,'MPPT fehlend statt Null',b.lines.mppt.label,'—');
   check(row,'PV echte Null mit ≈',b.lines['ac-pv'].label,'≈ 0 W');
   check(row,'Akku echte Null ohne ≈',b.lines.battery.label,'0 W');
   await page.evaluate(v=>window.updateNativeHybridValues(v),initial);await waitLines(page,initWant);
   moving(row,'Wiederkehr gültiger Werte',await runningSample(page,row,'Wiederkehr gültiger Werte'),initDirs);
   if(focus==='stop-3d'){check(row,'keine Browser-/Ressourcenfehler',row.errors,[]);continue;}
   await mount({...opts,inputOnly:true});await waitLines(page,{...initWant,mppt:''});
   const noMppt=await sample(page);row.samples.push({name:'nur PV-Eingang',data:noMppt});
   check(row,'PV-Eingang erzeugt keinen erfundenen MPPT-Fluss',!noMppt.lines.mppt.on&&noMppt.lines.mppt.opacity<.02&&noMppt.lines.mppt.label==='');
   await mount({...opts,animations:false});await waitLines(page,initWant);
   stopped(row,'Animation aus',await sample(page),true);
   await page.emulateMedia({reducedMotion:'reduce'});
   await mount(opts);await waitLines(page,initWant);
   stopped(row,'reduzierte Bewegung / auto',await sample(page),true);
   await mount({...opts,animations:'always'});await waitLines(page,initWant);
   moving(row,'reduzierte Bewegung / always',await runningSample(page,row,'reduzierte Bewegung / always'),initDirs);
   // Normaler Sichtbarkeitsmechanismus, nicht manuell gesetzte CSS-Klasse.
   await page.evaluate(()=>{document.getElementById('host').style.marginTop='2500px';window.scrollTo(0,0);});
   await page.waitForFunction(()=>document.querySelector('energy-cockpit-flow-card')?.shadowRoot.querySelector('.wrap.ec-paused'),null,{timeout:10000});
   const paused=await sample(page);row.samples.push({name:'außerhalb Viewport',data:paused});
   for(const k of keys)check(row,'außerhalb Viewport '+k+' pausiert',paused.lines[k].playState==='paused'&&!paused.lines[k].moves);
   await page.evaluate(()=>{document.getElementById('host').style.marginTop='0';window.scrollTo(0,0);});
   await page.waitForFunction(()=>!document.querySelector('energy-cockpit-flow-card')?.shadowRoot.querySelector('.wrap.ec-paused'),null,{timeout:10000});
   await waitLines(page,initWant);moving(row,'erneut sichtbar',await runningSample(page,row,'erneut sichtbar'),initDirs);
   // Nur die AC-Zahl ausblenden: beide Leitungen bleiben in Bewegung, Detail und Bilanz erhalten.
   await mount({...opts,animations:'always',showAcValue:false});await waitLines(page,initWant);
   const hiddenAc=await runningSample(page,row,'AC-Beschriftung aus');
   check(row,'AC-Beschriftung leer',hiddenAc.lines.inverterAc.label,'');
   check(row,'Gemessene DC-Beschriftung bleibt',hiddenAc.lines.inverterDc.label,a.lines.inverterDc.label);
   check(row,'AC trotz ausgeblendeter Zahl animiert',hiddenAc.stable&&visibleMotion(hiddenAc.lines.inverterAc));
   check(row,'DC weiterhin animiert',hiddenAc.stable&&visibleMotion(hiddenAc.lines.inverterDc));
   check(row,'AC-Richtung unverändert',hiddenAc.lines.inverterAc.cssDirection,initDirs.inverterAc);
   const details=await page.evaluate(()=>{const card=document.querySelector('energy-cockpit-flow-card');return {home:card._hyView.home.valueW,ac:card.shadowRoot.querySelector('g.hy-line[data-l="inverterAc"] title').textContent};});
   check(row,'Hausbilanz bleibt unverändert',details.home,950);
   check(row,'AC-Detail weiterhin mit Näherungszeichen',details.ac.includes('≈ 310 W'));
   await page.evaluate(v=>window.updateNativeHybridValues(v),reverse);await waitLines(page,reverseWant);
   const hiddenReverse=await runningSample(page,row,'AC-Beschriftung aus, Richtungswechsel');
   check(row,'AC bleibt ohne Beschriftung',hiddenReverse.lines.inverterAc.label,'');
   check(row,'AC kehrt Bewegung um',hiddenReverse.stable&&visibleMotion(hiddenReverse.lines.inverterAc)&&hiddenReverse.lines.inverterAc.cssDirection===reverseDirs.inverterAc);
   await mount({...opts,animations:'always',showAcValue:true});await waitLines(page,initWant);
   check(row,'AC-Beschriftung wieder ein', (await sample(page)).lines.inverterAc.label,a.lines.inverterAc.label);
   check(row,'keine Browser-/Ressourcenfehler',row.errors,[]);
  }catch(e){row.errors.push(e.stack||String(e));check(row,'Ausführung vollständig',false);try{await page.screenshot({path:resolve(out,'failed-'+row.id+'.png'),timeout:3000});}catch{}}
  finally{await context.close();}
 }
}finally{await browser.close();await new Promise(r=>server.close(r));await writeFile(resolve(out,'animation-report.json'),JSON.stringify(report,null,2));}
console.log(JSON.stringify({engine,checks:report.checks,failed:report.failed,cases:report.cases.length}));
const expected=focus==='stop-3d'?{cases:2,checks:142}:{cases:4,checks:560};
if(report.failed||report.cases.length!==expected.cases||report.checks!==expected.checks)process.exitCode=1;

import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile,mkdir,writeFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { registerReferenceFont } from './font-diagnostics.mjs';
const root=resolve(process.argv[2]||'.'),out=resolve(process.argv[3]),report={sourceSha:process.env.GITHUB_SHA,runId:process.env.GITHUB_RUN_ID,attempt:process.env.GITHUB_RUN_ATTEMPT,cases:[],checks:0,failed:0};
await mkdir(out,{recursive:true});
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{try {const path=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://a').pathname));if(!path.startsWith(root+sep))throw Error('invalid path');const data=await readFile(path);res.writeHead(200,{'content-type':types[extname(path)]||'application/octet-stream'});res.end(data);}catch(e){res.writeHead(404);res.end('not found');}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true});
const cases=[
 {id:'desktop',w:1592,h:1100,shot:true,opts:{},want:{pv:1800,dc:2500,grid:0,bat:1400,home:2700,mppt:2400,ac:900,wrDc:1000}},
 {id:'phone',w:393,h:1000,shot:true,opts:{},want:{pv:1800,dc:2500,grid:0,bat:1400,home:2700,mppt:2400,ac:900,wrDc:1000}},
 {id:'phone-320',w:320,h:1000,opts:{},want:{pv:1800,dc:2500,grid:0,bat:1400,home:2700,mppt:2400,ac:900,wrDc:1000}},
 {id:'phone-high',w:320,h:1000,opts:{values:{pv:12345,dc:9000,mppt:8740,grid:-2345,bat:6000,ac:2500,wrDc:2740}},want:{pv:12345,dc:9000,grid:-2345,bat:6000,home:12500,mppt:8740,ac:2500,wrDc:2740}},
 {id:'flat',w:1100,h:1000,opts:{flat:true},want:{pv:1800,dc:2500,grid:0,bat:1400,home:2700,mppt:2400,ac:900,wrDc:1000}},
 {id:'output-only',w:393,h:1000,opts:{outputOnly:true},want:{pv:1800,dc:2400,grid:0,bat:1400,home:2700,mppt:2400,ac:900,wrDc:1000}},
 {id:'input-only',w:393,h:1000,opts:{inputOnly:true},want:{pv:1800,dc:2500,grid:0,bat:1400,home:2700,mppt:null,ac:900,wrDc:1000}},
 {id:'missing',w:393,h:1000,opts:{missing:['dc','mppt','grid']},want:{pv:1800,dc:null,grid:null,bat:1400,home:null,mppt:null,ac:900,wrDc:1000}},
 {id:'direct-charge',w:393,h:1000,opts:{values:{pv:0,dc:1000,mppt:950,grid:600,bat:950,ac:0,wrDc:0}},want:{pv:0,dc:1000,grid:600,bat:950,home:600,mppt:950,ac:0,wrDc:0}},
 {id:'reverse',w:393,h:1000,opts:{values:{pv:3000,dc:1200,mppt:1140,grid:-500,bat:2040,ac:-1000,wrDc:-900}},want:{pv:3000,dc:1200,grid:-500,bat:2040,home:1500,mppt:1140,ac:1000,wrDc:900}},
 {id:'calculated',w:1100,h:1000,opts:{calculated:['pv2','ac','dc']},want:{pv:1800,dc:2400,grid:0,bat:1400,home:2700,mppt:2400,ac:900,wrDc:1000}},
 {id:'measured-home-zero',w:1100,h:1000,opts:{homeEntity:true,homeValue:0},want:{pv:1800,dc:2500,grid:0,bat:1400,home:0,mppt:2400,ac:900,wrDc:1000}}
];
// Identische Messwertfälle nochmals im Original-3D-Renderer; flat ist bereits in der normalen Reihe enthalten.
const threeD=cases.filter(c=>c.id!=='flat').map(c=>({...c,id:'3d-'+c.id,opts:{...c.opts,style:'3d'}}));
threeD.push({...threeD[0],id:'3d-modern',w:1100,shot:false,opts:{style:'3d',houseStyle:'flach'}});
threeD.find(c=>c.id==='3d-calculated').opts.calculated=['pv2','ac','dc','grid'];
cases.push(...threeD);
try{
 for(const c of cases){
  const kind=c.id.replace(/^3d-/,'');
  const row={id:c.id,width:c.w,checks:[],errors:[]};report.cases.push(row);
  const context=await browser.newContext({locale:'de-DE',timezoneId:'Europe/Berlin',viewport:{width:c.w,height:c.h},deviceScaleFactor:1,hasTouch:c.w<600,isMobile:c.w<600,serviceWorkers:'block'});
  await registerReferenceFont(context,'inter',process.env.EC_INTER_FONT);
  await context.route('**/*',async route=>{
   const url=route.request().url();
   if(url.startsWith(origin+'/')||url.startsWith('data:')||url.startsWith('blob:'))return route.continue();
   const icon=/^https:\/\/cdn\.jsdelivr\.net\/npm\/@mdi\/svg@7\.4\.47\/svg\/([a-z0-9-]+)\.svg$/.exec(url);
   if(icon){try{return await route.fulfill({status:200,contentType:'image/svg+xml',headers:{'access-control-allow-origin':'*'},body:await readFile(new URL('./node_modules/@mdi/svg/svg/'+icon[1]+'.svg',import.meta.url))});}catch(e){row.errors.push(String(e));return route.abort();}}
   row.errors.push('external: '+url);return route.abort();
  });
  const page=await context.newPage();page.on('pageerror',e=>row.errors.push(e.stack||String(e)));page.on('response',r=>{if(r.status()>=400)row.errors.push(r.status()+' '+r.url());});
  const check=(name,got,want=true)=>{const ok=JSON.stringify(got)===JSON.stringify(want);row.checks.push({name,got,want,ok});report.checks++;if(!ok)report.failed++;console.log((ok?'OK   ':'FAIL ')+c.id+' '+name+' '+JSON.stringify(got)+' / '+JSON.stringify(want));};
  try{
   await page.clock.setFixedTime(new Date('2026-01-15T14:00:00Z'));
   await page.goto(origin+'/tools/browser-ci/fixtures/flow-hybrid-native.html',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.__ecInterLoad?.status==='loaded',{},{timeout:10000});
   await page.evaluate(opts=>window.mountNativeHybrid(opts)&&true,c.opts);
   await page.waitForFunction(()=>{const r=document.querySelector('energy-cockpit-flow-card')?.shadowRoot;return r?.querySelector('.hy[data-hybrid-mode="hybrid"]')&&r.querySelector('g.hy-line .track')?.getAttribute('d')&&r.querySelector('[data-hy-role="home"]')?.dataset.valueW!==undefined;},{},{timeout:12000});
   await page.waitForTimeout(600);
   const v=await page.evaluate(()=>{
    const e=document.querySelector('energy-cockpit-flow-card'),r=e.shadowRoot,q=s=>r.querySelector(s),box=el=>{const b=el.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,r:b.right,b:b.bottom,cx:b.x+b.width/2,cy:b.y+b.height/2};};
    const byRole=k=>q('[data-hy-role="'+k+'"]'),num=el=>el.dataset.valueW===''?null:Number(el.dataset.valueW),g=k=>q('g.hy-line[data-l="'+k+'"]');
    const slots=['pv-top','pv-bottom','grid-top','battery-bottom'].map(s=>box(q('[data-slot="'+s+'"]'))),home=box(q('.hub-wrap')),stage=box(q('.stage'));
    const visible=x=>x.getBoundingClientRect().width>0&&x.getBoundingClientRect().height>0;
    const labels=[...r.querySelectorAll('.hy-line-label,.hy-rail-label')].filter(x=>x.textContent.trim()&&visible(x)).map(x=>({key:x.closest('[data-l]')?.dataset.l||x.getAttribute('class'),text:x.textContent,box:box(x)}));
    const overlap=(a,b)=>Math.min(a.r,b.r)-Math.max(a.x,b.x)>1&&Math.min(a.b,b.b)-Math.max(a.y,b.y)>1;
    const obstacles=[...slots,...[...r.querySelectorAll('.hub-wrap .mix span,.hub .core .val,.hub .core .hico,.hub .hub-lbl,.hub .o3d,.sam')].filter(visible).map(box)];
    const labelCollisions=labels.flatMap((a,i)=>[...labels.slice(i+1).filter(b=>overlap(a.box,b.box)).map(b=>[a.key,b.key]),...obstacles.map((b,j)=>overlap(a.box,b)?[a.key,'layout-'+j]:null).filter(Boolean)]);
    const groupOverflow=[...r.querySelectorAll('.grp .it b')].filter(visible).filter(x=>{const b=box(x),p=box(x.closest('.grp'));return b.r>p.r+1||b.x<p.x-1;}).map(x=>({value:x.textContent,group:x.closest('.grp').dataset.k,box:box(x),parent:box(x.closest('.grp'))}));
    const washer=q('.grp[data-k="g3"] [data-i="3-0"] b')?.textContent;
    return {font:document.fonts.check('16px Inter'),native:!!q('.layout.gr.gr-bat.has-pv2'),objects:r.querySelectorAll('.o3d svg').length,tree:!!q('[data-o="home"] svg radialGradient#homegr'),treeCount:r.querySelectorAll('[data-o="home"] svg circle[fill="url(#homegr)"]').length,sourceArcs:r.querySelectorAll('[data-o="home"] svg polyline[style*="stroke:rgb("][style*="stroke-width:8"]').length,tiles:r.querySelectorAll('.layout>.node').length,slots,home,stage,labels,labelCollisions,groupOverflow,washer,amounts:{pv:num(byRole('pv')),dc:num(byRole('pv2')),grid:num(byRole('grid')),bat:num(byRole('battery')),home:num(byRole('home')),mppt:num(g('mppt')),ac:num(g('inverterAc')),wrDc:num(g('inverterDc'))},homeApprox:!byRole('home').querySelector('.hy-approx').hidden,ringUnknown:e._hyView.sourceMix===null,point:byRole('pv2').dataset.point,mpptText:g('mppt').querySelector('.hy-line-label').textContent,acDir:g('inverterAc').dataset.direction,dcDir:g('inverterDc').dataset.direction,missingGrid:byRole('grid').querySelector('.num').textContent,missingDc:byRole('pv2').querySelector('.num').textContent,linePaths:[...r.querySelectorAll('g.hy-line .track')].every(x=>!!x.getAttribute('d')),overflow:[...r.querySelectorAll('.layout>.node')].some(n=>[...n.querySelectorAll('.num,.unit,.tag')].some(x=>{const b=x.getBoundingClientRect(),p=n.getBoundingClientRect();return b.width&&b.right>p.right+1;}))};
   });
   row.geometry=v;
   check('Inter',v.font);check('natives Raster',v.native);check('vier Kacheln',v.tiles,4);if(c.opts.style==='3d'){
    check('Original-3D-Objekte',v.objects,5);
    check('Original-Haus/Baum-Definition',v.tree);
    check('Originale Baum-/Strauchgrafiken',v.treeCount,7);
    check('keine erfundenen farbigen Herkunftsbögen',v.sourceArcs,0);
   }else{check('normale Ansicht ohne 3D-Objekte',v.objects,0);check('keine 3D-Hausdefinition in normaler Ansicht',v.tree,false);}
   const [pv,dc,grid,bat]=v.slots;
   check('gleich hohe Kacheln',Math.max(...v.slots.map(b=>b.h))-Math.min(...v.slots.map(b=>b.h))<=1);
   check('gleich breite Kacheln',Math.max(...v.slots.map(b=>b.w))-Math.min(...v.slots.map(b=>b.w))<=1);
   check('obere Kacheln ausgerichtet',Math.abs(pv.y-grid.y)<=1);
   check('untere Kacheln ausgerichtet',Math.abs(dc.y-bat.y)<=1);
   check('Haus mittig zwischen den Kacheln',pv.r<=v.home.x&&v.home.r<=grid.x&&dc.r<=v.home.x&&v.home.r<=bat.x&&v.home.cy>pv.cy&&v.home.cy<dc.cy);
   check('AC/DC untereinander',Math.abs(pv.x-dc.x)<=1&&dc.y>pv.b);
   check('Netz/Akku untereinander',Math.abs(grid.x-bat.x)<=1&&bat.y>grid.b);
   check('keine Zahlen ausserhalb der Kacheln',!v.overflow);
   check('Gerätewerte innerhalb ihrer Verbraucherkachel',v.groupOverflow,[]);
   check('Waschmaschinenwert in Hauswirtschaft',v.washer,'43 W');
   if(c.w<600)check('keine Kollisionen der Leitungsbeschriftungen',v.labelCollisions,[]);
   check('korrekte Messwerte',v.amounts,c.want);
   check('Haus nur berechnet markiert',v.homeApprox,c.want.home!==null&&!c.opts.homeEntity);
   check('kein unbelegter Herkunftsring',v.ringUnknown);
   check('reale Anschluss-Pfade',v.linePaths);
   if(c.opts.outputOnly)check('MPPT Messpunkt',v.point,'mppt-output');
   if(c.opts.inputOnly)check('kein erfundener MPPT Ausgang',v.mpptText,'');
   if(kind==='missing'){check('fehlendes Netz statt Null',v.missingGrid,'—');check('fehlende DC-PV statt Null',v.missingDc,'—');
    if(c.opts.style==='3d')check('fehlender Netzwert nicht als Null im 3D-Zähler',await page.evaluate(()=>document.querySelector('energy-cockpit-flow-card').shadowRoot.querySelectorAll('[data-o="grid"] svg text').length),0);
   }
   // Leitungsbeträge sind laut Rechenmodell nicht negativ; die Vorzeichen werden separat durch die Richtung geprüft.
   if(kind==='reverse'){check('WR AC Richtung',v.acDir,'ac-to-inverter');check('WR DC Richtung',v.dcDir,'inverter-to-dc');}
   if(kind==='direct-charge')check('keine direkte DC-Ladung als AC-Hausverbrauch',v.amounts.home,600);
   if(kind==='calculated'){
    check('gemessener MPPT-Ausgang hat Vorrang',v.point,'mppt-output');
    check('berechnete WR-AC-Anschlussleistung mit ≈',await page.evaluate(()=>document.querySelector('energy-cockpit-flow-card').shadowRoot.querySelector('g[data-l="inverterAc"] .hy-line-label').textContent.startsWith('≈')));
    check('gemessene DC-Kachel ohne ≈',await page.evaluate(()=>document.querySelector('energy-cockpit-flow-card').shadowRoot.querySelector('[data-hy-role="pv2"] .hy-approx').hidden));
    if(c.opts.style==='3d')check('berechneter Netzwert auch im 3D-Zähler markiert',await page.evaluate(()=>[...document.querySelector('energy-cockpit-flow-card').shadowRoot.querySelectorAll('[data-o="grid"] svg text')].some(t=>t.textContent.startsWith('≈'))));
   }
   if(c.shot)await page.locator('energy-cockpit-flow-card').screenshot({path:resolve(out,'hybrid-'+c.id+'.png'),timeout:10000});
   if(['desktop','phone','3d-desktop','3d-phone'].includes(c.id)){
    const pvLineState=()=>page.evaluate(()=>{
     const r=document.querySelector('energy-cockpit-flow-card').shadowRoot,g=r.querySelector('g[data-l="ac-pv"]');
     return {label:g.querySelector('.hy-line-label').textContent,value:g.dataset.valueW,direction:g.dataset.direction,
      active:g.classList.contains('on'),title:g.querySelector('title').textContent,path:!!g.querySelector('.track').getAttribute('d'),
      tile:r.querySelector('[data-hy-role="pv"]').dataset.valueW,mppt:r.querySelector('g[data-l="mppt"] .hy-line-label').textContent,
      inverter:r.querySelector('g[data-l="inverterAc"] .hy-line-label').textContent};
    });
    const mountPvLine=async(show)=>{
     await page.evaluate(opts=>window.mountNativeHybrid(opts)&&true,{...c.opts,showPvLineValue:show});
     await page.waitForFunction(show=>{
      const r=document.querySelector('energy-cockpit-flow-card')?.shadowRoot,g=r?.querySelector('g[data-l="ac-pv"]');
      return g?.dataset.valueW==='1800'&&!!g.querySelector('.track')?.getAttribute('d')&&
       !!g.querySelector('.hy-line-label').textContent===show;
     },show,{timeout:8000});
     return pvLineState();
    };
    const before=await pvLineState(),hidden=await mountPvLine(false),shown=await mountPvLine(true);
    check('AC-PV-Zahl optional, Kachel, Detailwert, Leitung und Fluss unverändert',
     [!!before.label,before.active,before.path,hidden,shown],[true,true,true,{...before,label:''},before]);
   }
   if(c.id==='desktop'){
    const gate=async(opts,mode)=>{
     await page.evaluate(opts=>window.mountNativeHybrid(opts)&&true,opts);
     await page.waitForFunction(mode=>document.querySelector('energy-cockpit-flow-card')?.shadowRoot.querySelector('.hy')?.dataset.hybridMode===mode,mode,{timeout:8000});
     return page.evaluate(()=>{const r=document.querySelector('energy-cockpit-flow-card').shadowRoot;return !!r.querySelector('[role="status"]')&&!r.querySelector('.hy-layout,.hub,.hy-line');});
    };
    await page.evaluate(()=>window.mountNativeHybrid({style:'3d'}));
    await page.waitForFunction(()=>{const r=document.querySelector('energy-cockpit-flow-card').shadowRoot;return r.querySelector('.wrap.hy.s3d')&&r.querySelectorAll('.o3d svg').length===5&&r.querySelector('[data-hy-role="home"]')?.dataset.valueW==='2700'&&r.querySelector('g[data-l="inverterAc"] .track')?.getAttribute('d');},null,{timeout:8000});
    check('3D Hybrid ohne AC-Ersatzbilanz',true);
    check('Kurzansicht Hybrid-Gate ohne AC-Ersatzbilanz',await gate({compact:true},'unsupported'));
    check('Info-Kurzansicht ohne AC-Ersatzbilanz',await gate({compact:'info'},'unsupported'));
    check('grid: inverter ohne AC-Ersatzbilanz',await gate({gridMode:'inverter'},'unsupported'));
    check('Ungültiger Block ohne AC-Ersatzbilanz',await gate({invalid:true},'invalid'));
    const auto=async(width,mode)=>{
     await page.evaluate(w=>document.getElementById('host').style.width=w+'px',width);
     await page.waitForFunction(({width,mode})=>{const e=document.querySelector('energy-cockpit-flow-card'),r=e.shadowRoot;return Math.abs(e.getBoundingClientRect().width-width)<=1&&r.querySelector('.hy')?.dataset.hybridMode===mode&&(mode!=='hybrid'||r.querySelector('[data-hy-role="home"]')?.dataset.valueW==='2700'&&r.querySelector('g[data-l="inverterAc"] .track')?.getAttribute('d'));},{width,mode},{timeout:8000});
     return page.evaluate(()=>{const e=document.querySelector('energy-cockpit-flow-card'),r=e.shadowRoot;return {mode:r.querySelector('.hy').dataset.hybridMode,layout:!!r.querySelector('.hy-layout'),home:r.querySelector('[data-hy-role="home"]')?.dataset.valueW||null};});
    };
    await page.evaluate(()=>{document.getElementById('host').style.width='599px';window.mountNativeHybrid({compact:'auto'});});
    check('compact:auto 599px Hinweis',await auto(599,'unsupported'),{mode:'unsupported',layout:false,home:null});
    check('compact:auto 600px normale Ansicht ohne Sensorupdate',await auto(600,'hybrid'),{mode:'hybrid',layout:true,home:'2700'});
    check('compact:auto Rückwechsel 599px ohne Sensorupdate',await auto(599,'unsupported'),{mode:'unsupported',layout:false,home:null});
    check('compact:auto erneute Rückkehr 600px',await auto(600,'hybrid'),{mode:'hybrid',layout:true,home:'2700'});
    await page.evaluate(()=>{const e=document.querySelector('energy-cockpit-flow-card'),cfg=structuredClone(e._hyConfig);window.__ecHybridReturnConfig=structuredClone(cfg);delete cfg.inverter;delete cfg.pv.coupling;delete cfg.pv2.coupling;cfg.compact=false;e.setConfig(cfg);});
    check('Hybrid -> Standard auf derselben Karte',await page.evaluate(()=>{const r=document.querySelector('energy-cockpit-flow-card').shadowRoot;return !r.querySelector('.hy')&&!!r.querySelector('[data-k="pv"]');}));
    await page.evaluate(()=>{const e=document.querySelector('energy-cockpit-flow-card');e.setConfig(window.__ecHybridReturnConfig);delete window.__ecHybridReturnConfig;});
    await page.waitForFunction(()=>document.querySelector('energy-cockpit-flow-card').shadowRoot.querySelector('[data-hy-role="home"]')?.dataset.valueW==='2700',null,{timeout:8000});
    check('Standard -> Hybrid auf derselben Karte',true);
    await page.evaluate(()=>{const e=document.querySelector('energy-cockpit-flow-card'),h=e._hass,s={...h.states};for(const [k,v] of Object.entries({pv:3000,dc:1200,mppt:1140,grid:-500,bat:2040,ac:-1000,wrdc:-900}))s['sensor.'+k]={...s['sensor.'+k],state:String(v)};e.hass={...h,states:s};});
    await page.waitForFunction(()=>{const r=document.querySelector('energy-cockpit-flow-card').shadowRoot;return r.querySelector('[data-hy-role="home"]')?.dataset.valueW==='1500'&&r.querySelector('g[data-l="inverterAc"]')?.dataset.direction==='ac-to-inverter';},null,{timeout:8000});
    check('Live-Wechsel Hauswert und WR-Richtung',true);
    const switchStyle=async style=>{
     await page.evaluate(style=>{const e=document.querySelector('energy-cockpit-flow-card');e.setConfig({...e._hyConfig,style,compact:false});},style);
     await page.waitForFunction(style=>{const r=document.querySelector('energy-cockpit-flow-card').shadowRoot;return !!r.querySelector('.wrap.hy.s3d')===(style==='3d')&&r.querySelectorAll('.o3d svg').length===(style==='3d'?5:0)&&r.querySelector('[data-hy-role="home"]')?.dataset.valueW==='1500'&&r.querySelector('g[data-l="inverterAc"]')?.dataset.direction==='ac-to-inverter';},style,{timeout:8000});
     return true;
    };
    check('Normal zu 3D auf derselben Karte ohne Sensorupdate',await switchStyle('3d'));
    check('3D zu Normal auf derselben Karte ohne Sensorupdate',await switchStyle('flach'));
    await page.evaluate(()=>{const e=document.querySelector('energy-cockpit-flow-card');e.setConfig({...e._hyConfig,language:'en'});e.hass={...e._hass,language:'en',locale:{...e._hass.locale,language:'en'}};});
    await page.waitForFunction(()=>{const r=document.querySelector('energy-cockpit-flow-card').shadowRoot;return r.querySelector('.hy-bus-text')?.textContent==='DC bus';},null,{timeout:10000});
    check('Sprachwechsel echte hybride DC-Schienen-Beschriftung',true);
   }
   check('keine Browser-/Ressourcenfehler',row.errors,[]);
  }catch(e){row.errors.push(e.stack||String(e));check('Ausführung vollständig',false);try{await page.screenshot({path:resolve(out,'failed-'+c.id+'.png'),timeout:3000});}catch{}}
  finally{await context.close();}
 }
 // Ein unveränderter nativer AC-Fall als zusätzliche Kontrolle der Gate-Isolation.
 const context=await browser.newContext({locale:'de-DE',viewport:{width:1100,height:1000}});
 const page=await context.newPage();
 try{await page.goto(origin+'/tools/browser-ci/fixtures/flow-hybrid-native.html');await page.evaluate(()=>window.mountNativeHybrid({legacy:true})&&true);await page.waitForTimeout(600);
 const ok=await page.evaluate(()=>{const e=document.querySelector('energy-cockpit-flow-card'),r=e.shadowRoot;return !r.querySelector('.hy')&&r.querySelectorAll('.o3d svg').length===5&&!!r.querySelector('.layout.gr.gr-bat.has-pv2');});
 report.cases.push({id:'legacy-gate',checks:[{name:'native AC Ansicht unverändert aktiv',ok}]});report.checks++;if(!ok)report.failed++;
 }finally{await context.close();}
}finally{await browser.close();await new Promise(r=>server.close(r));await writeFile(resolve(out,'native-hybrid-report.json'),JSON.stringify(report,null,2));}
console.log(JSON.stringify({checks:report.checks,failed:report.failed,cases:report.cases.length}));if(report.failed)process.exitCode=1;

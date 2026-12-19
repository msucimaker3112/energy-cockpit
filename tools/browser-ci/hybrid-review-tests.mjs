import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile,mkdir,writeFile } from 'node:fs/promises';
import { resolve,extname,sep } from 'node:path';
import { registerReferenceFont } from './font-diagnostics.mjs';
const root=resolve(process.argv[2]||'.'),out=resolve(process.argv[3]||'review-out');
const report={sourceSha:process.env.GITHUB_SHA,runId:process.env.GITHUB_RUN_ID,attempt:process.env.GITHUB_RUN_ATTEMPT,cases:[],checks:0,failed:0};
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
   return {mode:r.querySelector('.hy')?.dataset.hybridMode,aux:{kwp1:notDash('.node.pv .kwp-big .num'),kwp2:notDash('.node.pv2 .kwp-big .num'),extra:notDash('.node.pv .xt .xv'),temp:notDash('.node.bat .temp-txt'),gas:notDash('[data-k="gas"] .num'),water:notDash('[data-k="water"] .num'),daily:['pv','imp','exp','bat','home'].every(k=>notDash('[data-s="'+k+'"] b')),autHidden:!visible('[data-s="aut"]'),pillHidden:![...r.querySelectorAll('.pill.pd')].some(x=>!x.hidden&&getComputedStyle(x).display!=='none'),batteryClear:utils.every(u=>!overlap(line,u))},noise:{pv:q('[data-hy-role="pv"]')?.dataset.valueW,dc:q('[data-hy-role="pv2"]')?.dataset.valueW,home:q('[data-hy-role="home"]')?.dataset.valueW,cons:q('[data-k="c0"]')?.dataset.valueW}};
  });
  if(v.mode==='hybrid'&&aux){check(row,'kWp berechnet',v.aux.kwp1&&v.aux.kwp2);check(row,'PV Zusatzwert gefüllt',v.aux.extra);check(row,'Batterietemperatur gefüllt',v.aux.temp);check(row,'Gaswert gefüllt',v.aux.gas);check(row,'Wasserwert gefüllt',v.aux.water);check(row,'direkte Tageswerte gefüllt',v.aux.daily);check(row,'Autarkie ausgeblendet',v.aux.autHidden);check(row,'nicht unterstützte Headerwerte ausgeblendet',v.aux.pillHidden);check(row,'Akku-Leitung oberhalb der Nutzkacheln',v.aux.batteryClear);}
  else if(opts.style==='3d')check(row,'3D bleibt im 2D-PR getrennt',v.mode,'unsupported');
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
try{await run('aux-2d',1100,{aux:true},true);await run('aux-3d',1100,{aux:true,style:'3d'},true);await run('sensor-noise',1100,{values:{pv:-1,dc:-2,mppt:-3,grid:0,bat:0,ac:0,wrDc:0,home:-1,consumer:-1},homeEntity:true,homeValue:-1,consumerValue:-1},false);}finally{await browser.close();await new Promise(r=>server.close(r));await writeFile(resolve(out,'hybrid-review-report.json'),JSON.stringify(report,null,2));}
console.log(JSON.stringify({checks:report.checks,failed:report.failed,cases:report.cases.length}));if(report.failed)process.exitCode=1;

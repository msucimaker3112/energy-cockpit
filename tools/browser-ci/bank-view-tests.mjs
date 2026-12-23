import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile,mkdir,writeFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { registerReferenceFont } from './font-diagnostics.mjs';
const root=resolve(process.argv[2]),out=resolve(process.argv[3]),group=process.argv[4];
const three=process.argv[5]==='3d';
const layoutFocus=process.argv[6]==='mobile-grid';
if(!['desktop','phone'].includes(group))throw Error('invalid group');
await mkdir(out,{recursive:true});
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{try{const p=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://a').pathname));if(!p.startsWith(root+sep))throw Error('invalid path');const bytes=await readFile(p);res.writeHead(200,{'content-type':types[extname(p)]||'application/octet-stream'});res.end(bytes);}catch(e){if(!res.headersSent)res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true});
const state=(v,unit,device_class)=>({state:String(v),attributes:{unit_of_measurement:unit,device_class}});
const power=v=>state(v,'W','power'),soc=v=>state(v,'%','battery');
const cfg=(n,mode='aggregate')=>{
 const modules=[],bankStates={};
 for(let i=0;i<n;i++){
   const id='sensor.mod'+i, m={name:'Akku '+(i+1),soc:id+'_soc',capacity_kwh:10};
   bankStates[m.soc]=soc(60+i%3*10);
   if(mode!=='soc-only'){m.power=id+'_power';bankStates[m.power]=power(i===0?-120:300);}
   if(i===0&&mode!=='soc-only'){m.temp=id+'_temp';m.extra=[{entity:id+'_voltage',name:'Spannung'}];m.alarm={entity:id+'_alarm',on:['fault']};m.daily_charge=id+'_charge';bankStates[m.temp]=state(27,'°C','temperature');bankStates[id+'_voltage']=state(52.4,'V','voltage');bankStates[id+'_alarm']=state('fault','','');bankStates[m.daily_charge]=state(2.5,'kWh','energy');}
   modules.push(m);
 }
 const bank={name:'Batteriebank',modules};
 if(mode==='aggregate'||mode==='missing'){bank.power='sensor.bat';bank.soc='sensor.soc';}
 if(mode==='missing'){delete bankStates[modules[0].power];delete bankStates[modules[0].soc];}
 return {bank,bankStates};
};
const cases=group==='desktop'?[
 {id:'aggregate-3',w:1200,n:3,mode:'aggregate',p:1400,s:61,shot:true,aux:true},
 {id:'fallback-4',w:900,n:4,mode:'fallback',p:780,s:67.5},
 {id:'empty',w:1000,n:0,mode:'aggregate',p:1400,s:61},
 {id:'many-12',w:1200,n:12,mode:'aggregate',p:1400,s:61},
 {id:'missing-config-first',w:1000,n:3,mode:'missing',p:1400,s:61,configFirst:true}
]:[
 {id:'phone-3',w:393,n:3,mode:'aggregate',p:1400,s:61,shot:true,aux:true},
 {id:'phone-5',w:320,n:5,mode:'fallback',p:1080,s:68,shot:true},
 {id:'phone-6-soc',w:360,n:6,mode:'soc-only',p:null,s:70},
 {id:'phone-30',w:393,n:30,mode:'aggregate',p:1400,s:61},
 {id:'phone-missing',w:320,n:3,mode:'missing',p:1400,s:61,configFirst:true}
];
if(layoutFocus&&group==='phone')cases.splice(1,0,{id:'phone-4-100',w:360,n:4,mode:'aggregate',p:1400,s:61,large:true,fitScreen:true,shot:true});
// Fallback-4: [60,70,80,60] => 67.5, Fallback-5: [60,70,80,60,70] => 68.
// Fall 6: nur SoC, kein Leistungswert und kein Leistungsfeld.
const report={style:three?'3d':'flach',sourceSha:process.env.GITHUB_SHA,runId:process.env.GITHUB_RUN_ID,attempt:process.env.GITHUB_RUN_ATTEMPT,group,cases:[],checks:0,failed:0};
try{
 for(const c of cases){
  const rr={id:c.id,checks:[],layoutChecks:[],errors:[]};report.cases.push(rr);
  const ctx=await browser.newContext({locale:'de-DE',timezoneId:'Europe/Berlin',viewport:{width:c.w,height:1050},deviceScaleFactor:1,hasTouch:c.w<600,isMobile:c.w<600,serviceWorkers:'block'});
  await registerReferenceFont(ctx,'inter',process.env.EC_INTER_FONT);
  await ctx.route('**/*',async route=>{
   const url=route.request().url();
   if(url.startsWith(origin+'/')||url.startsWith('data:')||url.startsWith('blob:'))return route.continue();
   const icon=/^https:\/\/cdn\.jsdelivr\.net\/npm\/@mdi\/svg@7\.4\.47\/svg\/([a-z0-9-]+)\.svg$/.exec(url);
   if(icon){try{return await route.fulfill({status:200,contentType:'image/svg+xml',headers:{'access-control-allow-origin':'*'},body:await readFile(new URL('./node_modules/@mdi/svg/svg/'+icon[1]+'.svg',import.meta.url))});}catch(e){rr.errors.push(String(e));return route.abort();}}
   rr.errors.push('external: '+url);return route.abort();
  });
  const page=await ctx.newPage();page.on('pageerror',e=>rr.errors.push(String(e.stack||e)));page.on('response',r=>{if(r.status()>=400)rr.errors.push(r.status()+' '+r.url());});
  const check=(name,got,want=true)=>{const ok=JSON.stringify(got)===JSON.stringify(want);rr.checks.push({name,got,want,ok});report.checks++;if(!ok)report.failed++;console.log((ok?'OK ':'FAIL ')+c.id+' '+name+' '+JSON.stringify(got)+' / '+JSON.stringify(want));};
  const layoutCheck=(name,got,want=true)=>{const ok=JSON.stringify(got)===JSON.stringify(want);rr.layoutChecks.push({name,got,want,ok});if(!ok)report.failed++;console.log((ok?'OK ':'FAIL ')+c.id+' '+name+' '+JSON.stringify(got)+' / '+JSON.stringify(want));};
  try{
   await page.goto(origin+'/tools/browser-ci/fixtures/flow-hybrid-native.html',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.__ecInterLoad?.status==='loaded',{},{timeout:10000});
   const opts={...cfg(c.n,c.mode),aux:c.aux,configFirst:!!c.configFirst,deferHass:!!c.configFirst,multiRowGroups:layoutFocus&&group==='phone',fitScreen:c.fitScreen,modulesCompact:true};
   if(c.large){opts.bankStates['sensor.mod0_soc']=soc(100);opts.bankStates['sensor.mod0_power']=power(1360);}
   if(three){
    opts.style='3d';
    if(c.configFirst)opts.bank.modules.splice(1,0,{});
   }
   await page.evaluate(o=>!!window.mountNativeHybrid(o),opts);
   if(c.configFirst){check('setConfig before hass retains module count',await page.evaluate(()=>document.querySelector('energy-cockpit-flow-card').shadowRoot.querySelectorAll('.hy-module').length),c.n);await page.evaluate(()=>window.applyNativeHybridHass());}
   await page.waitForFunction(()=>{const e=document.querySelector('energy-cockpit-flow-card');return e?._hass&&e.shadowRoot.querySelector('g.hy-line .track')?.getAttribute('d')&&e._hyView?.home?.valueW===2700;},{},{timeout:12000});
   const v=await page.evaluate(()=>{
    const e=document.querySelector('energy-cockpit-flow-card'),r=e.shadowRoot,q=s=>r.querySelector(s),nodes=[...r.querySelectorAll('.hy-module')],bank=q('[data-hy-role="battery"]'),line=q('g.hy-line[data-l="battery"]'),panel=q('.hy-modules');
    const num=x=>!x||x.dataset.valueW===''?null:Number(x.dataset.valueW);
    const inside=(a,b)=>{const x=a.getBoundingClientRect(),y=b.getBoundingClientRect();return !x.width||(x.right<=y.right+1&&x.left>=y.left-1);};
    return {font:document.fonts.check('16px Inter'),n:nodes.length,main:r.querySelectorAll('.layout>.node:not(.util)').length,lines:r.querySelectorAll('g.hy-line[data-l="battery"]').length,bankPower:num(bank),bankSoc:e._hyView.batteryBank?.soc?.valuePct??61,bankSocText:bank.querySelector('.soc-txt').textContent,point:e._hyView.sourceMix,home:e._hyView.home.valueW,bankLine:num(line),outside:!panel||!q('.stage').contains(panel),panelFits:!panel||inside(panel,q('.wrap')),moduleFits:nodes.every(n=>inside(n,panel)&&[...n.querySelectorAll('.num,.tag,.lbl,.xv,.soc-row b')].every(x=>inside(x,n))),moduleData:nodes.map(n=>({power:num(n.querySelector('.hy-module-power')),soc:n.querySelector('.hy-module-soc')?.dataset.valuePct??null,powerField:!!n.querySelector('.hy-module-power'),socField:!!n.querySelector('.hy-module-soc'),temp:!!n.querySelector('[data-field="temp"]'),extra:!!n.querySelector('.xr'),day:!!n.querySelector('[data-field="daily_charge"]'),alarm:!!n.querySelector('.xa:not([hidden])')})),auxText:nodes[0]?.querySelector('.xv')?.textContent??null,clicked:null};
   });
   const geometry=await page.evaluate(()=>{
    const r=document.querySelector('energy-cockpit-flow-card').shadowRoot,wrap=r.querySelector('.wrap'),panel=r.querySelector('.hy-modules'),nodes=[...r.querySelectorAll('.hy-module')],groups=[...r.querySelectorAll('.groups>.grp')].slice(0,3);
    const narrow=wrap.classList.contains('narrow'),boxes=nodes.map(n=>n.getBoundingClientRect()),g=groups.map(n=>n.getBoundingClientRect()),eq=(a,b)=>Math.abs(a-b)<=1.5;
    const columns=panel?getComputedStyle(panel).gridTemplateColumns.trim().split(/\s+/).length:0;
    const aligned=!nodes.length||(!narrow||columns===3&&g.length===3&&boxes.every((b,i)=>eq(b.left,g[i%3].left)&&eq(b.width,g[i%3].width)&&eq(b.top,boxes[i-i%3].top)&&(i<3||b.top>=boxes[i-i%3-3].bottom-1)));
    const visible=x=>!!x&&x.getBoundingClientRect().width>0&&x.getBoundingClientRect().height>0;
    const socOK=nodes.every(n=>{const row=n.querySelector('[data-field="soc"]');if(!row)return true;
      const full=row.querySelector('.hy-soc-full'),short=row.querySelector('.hy-soc-short'),value=row.querySelector('b');
      if(!narrow)return visible(full)&&!visible(short);
      if(!visible(short)||visible(full)||short.textContent!=='SoC'||!visible(value))return false;
      const a=short.getBoundingClientRect(),b=value.getBoundingClientRect(),p=row.getBoundingClientRect();
      return eq(a.top,b.top)&&a.right<=b.left+1&&a.left>=p.left-1&&b.right<=p.right+1&&value.scrollWidth<=value.clientWidth+1;
    });
    const textFits=nodes.every(n=>{const p=n.getBoundingClientRect();return [...n.querySelectorAll('.num,.unit,.tag,.soc-row b,.xr b,.hy-capacity')].filter(x=>visible(x)&&x.textContent.trim()).every(x=>{
      const range=document.createRange();range.selectNodeContents(x);return [...range.getClientRects()].every(b=>b.left>=p.left-1&&b.right<=p.right+1&&b.top>=p.top-1&&b.bottom<=p.bottom+1);
    });});
    return {narrow,columns,aligned,socOK,textFits,packBoxes:boxes.map(b=>[b.left,b.top,b.width,b.height]),groupBoxes:g.map(b=>[b.left,b.top,b.width,b.height])};
   });
   rr.geometry=geometry;
   layoutCheck('Responsive mode',geometry.narrow,c.w<600);
   layoutCheck('Three equal mobile columns aligned to groups',geometry.aligned);
   layoutCheck('SoC label and percentage on same mobile row; desktop label retained',geometry.socOK);
   layoutCheck('Measurement text inside module cards',geometry.textFits);
   check('Inter',v.font);check('module count',v.n,c.n);check('one bank line',v.lines,1);check('four main tiles',v.main,4);
   check('aggregate power',v.bankPower,c.p);check('aggregate soc',v.bankSoc,c.s);check('net line signed magnitude',v.bankLine,c.p===null?null:Math.abs(c.p));
   check('AC house independent',v.home,2700);check('no source mix',v.point,null);check('module grid outside SVG stage',v.outside);
   check('panel fits',v.panelFits);check('no module value overflow',v.moduleFits);
   check('bank soc text',v.bankSocText,(c.mode==='fallback'||c.mode==='soc-only'?'≈ ':'')+Math.round(c.s)+' %');
   const expected=Array.from({length:c.n},(_,i)=>({power:c.mode==='soc-only'||(c.mode==='missing'&&i===0)?null:i===0?(c.large?1360:-120):300,soc:c.mode==='missing'&&i===0?'':String(c.large&&i===0?100:60+i%3*10),powerField:c.mode!=='soc-only',socField:true,temp:i===0&&c.mode!=='soc-only',extra:i===0&&c.mode!=='soc-only',day:i===0&&c.mode!=='soc-only',alarm:i===0&&c.mode!=='soc-only'}));
   check('individual signed measurements and optional fields',v.moduleData,expected);
   if(c.n&&c.mode!=='soc-only'){
    check('extra voltage',v.auxText?.includes('52')&&v.auxText?.endsWith('V'));
    const event=await page.evaluate(()=>{const e=document.querySelector('energy-cockpit-flow-card'),r=e.shadowRoot;let id=null;e.addEventListener('hass-more-info',ev=>{id=ev.detail.entityId;},{once:true});r.querySelector('.hy-module .hy-module-soc').click();return id;});
    check('individual SOC opens real sensor',event,c.mode==='missing'?null:'sensor.mod0_soc');
   }
   if(three){
    const graphics=await page.evaluate(()=>{
     const e=document.querySelector('energy-cockpit-flow-card'),r=e.shadowRoot;
     const nodes=[...r.querySelectorAll('.hy-module')],bank=r.querySelector('[data-hy-role="battery"]');
     const svgs=nodes.map(n=>n.querySelector('.o3d svg'));
     const ids=svgs.flatMap(svg=>[...svg.querySelectorAll('[id]')].map(n=>n.id));
     const fits=(inner,outer)=>{
      const a=inner.getBoundingClientRect(),b=outer.getBoundingClientRect();
      return a.width>0&&a.height>0&&a.left>=b.left-1&&a.right<=b.right+1&&a.top>=b.top-1&&a.bottom<=b.bottom+1;
     };
     const text=s=>s?.querySelector('text')?.textContent;
     return {
      tree:r.querySelectorAll('[data-o="home"] svg circle[fill="url(#homegr)"]').length,
      bank:text(bank.querySelector('.o3d svg')),indices:nodes.map(n=>Number(n.dataset.moduleIndex)),
      labels:svgs.map(text),names:svgs.map(s=>s.getAttribute('aria-label')),
      pictures:svgs.every((s,i)=>{const p=s.getBoundingClientRect(),label=nodes[i].querySelector('.n-top').getBoundingClientRect(),narrow=r.querySelector('.wrap').classList.contains('narrow');return fits(s,nodes[i])&&(narrow?p.bottom<=label.top+1:p.right<=label.left+1);}),
      ids:ids.length===new Set(ids).size&&svgs.every((s,i)=>[...s.querySelectorAll('[id]')].every(x=>x.id.startsWith('hyMod'+nodes[i].dataset.moduleIndex+'-'))),
      directions:svgs.map(s=>s.querySelector('.d3-band.rev')?'out':s.querySelector('.d3-band')?'in':'idle'),
      motionOff:svgs.every(s=>[...s.querySelectorAll('.d3-band,.d3-lamp')].every(x=>getComputedStyle(x).animationName==='none')),
      stackCount:r.querySelectorAll('.hy-modules .o3d svg').length,
      clear:!nodes.length||nodes[0].getBoundingClientRect().top>=r.querySelector('.stage').getBoundingClientRect().bottom-1
     };
    });
    check('Originalhaus mit Bäumen',graphics.tree,7);
    check('3D-Gesamtwert inklusive Näherungszeichen',graphics.bank,v.bankSocText);
    check('eine Grafik pro Paket',graphics.stackCount,c.n);
    check('Paketgrafiken passen neben bzw. am Handy über den Text',graphics.pictures);
    check('getrennte SVG-Verläufe und Masken',graphics.ids);
    check('Modulpositionen einschließlich Lücken',graphics.indices,expected.map((_,i)=>i+(c.configFirst&&i?1:0)));
    check('Modulnamen',graphics.names,expected.map((_,i)=>'Akku '+(i+1)));
    check('Ladestand je Paket, fehlend ist kein Nullwert',graphics.labels,expected.map(m=>m.soc===''?'—':m.soc+' %'));
    check('Laden und Entladen unabhängig vom Shunt',graphics.directions,expected.map(m=>m.power===null?'idle':m.power<0?'out':'in'));
    check('Animationseinstellung respektiert',graphics.motionOff);
    check('keine Überlagerung mit der Bühne',graphics.clear);
   }
   if(c.shot)await page.screenshot({path:resolve(out,c.id+'.png'),fullPage:true});
   if(c.n&&c.mode==='aggregate'){
    await page.evaluate(()=>{const e=document.querySelector('energy-cockpit-flow-card');e.hass={...e._hass,states:{...e._hass.states,'sensor.mod0_soc':{state:'88',attributes:{unit_of_measurement:'%',device_class:'battery'}}}};});
    await page.waitForFunction(()=>document.querySelector('energy-cockpit-flow-card').shadowRoot.querySelector('.hy-module-soc').dataset.valuePct==='88',{},{timeout:12000});
    check('live module update retains measured bank SOC',await page.evaluate(()=>document.querySelector('energy-cockpit-flow-card')._hyView.batteryBank.soc.valuePct),61);
    if(three){
     const latest=await page.evaluate(()=>{
      const r=document.querySelector('energy-cockpit-flow-card').shadowRoot;
      return ['.hy-module','.hy-module[data-module-index="1"]','[data-hy-bank]'].map(sel=>r.querySelector(sel+' .o3d svg text').textContent);
     });
     check('Aktualisierung nur am betroffenen 3D-Paket',latest,['88 %','70 %','61 %']);
    }
   }
  }catch(e){rr.errors.push(String(e.stack||e));try{await page.screenshot({path:resolve(out,c.id+'-error.png'),fullPage:true});}catch{}}
  finally{await ctx.close();}
  if(rr.errors.length){report.failed+=rr.errors.length;console.error(rr.id,rr.errors);}
 }
}finally{await browser.close();await new Promise(r=>server.close(r));}
await writeFile(resolve(out,'bank-view-report.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({group,cases:report.cases.length,checks:report.checks,failed:report.failed}));
if(report.cases.length!==cases.length||report.failed||report.cases.some((r,i)=>{const c=cases[i];return r.layoutChecks.length!==4||r.layoutChecks.some(x=>!x.ok)||r.checks.length!==14+(three?11+(c.n&&c.mode==='aggregate'?1:0):0)+(c.configFirst?1:0)+(c.n&&c.mode!=='soc-only'?2:0)+(c.n&&c.mode==='aggregate'?1:0);}))process.exitCode=1;

import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';

const [harness,source,out]=process.argv.slice(2).map(p=>resolve(p));
assert.ok(harness&&source&&out);
await mkdir(out,{recursive:true});
const {chromium}=createRequire(resolve(source,'tools/browser-ci/package.json'))('playwright-core');
const root=resolve(harness,'test');
const server=createServer(async(req,res)=>{
  try{
    const path=new URL(req.url,'http://localhost').pathname;
    const reference={'/reference/common.js':'src/common.js','/reference/flow-3d.js':'src/flow-3d.js'}[path];
    const file=reference?resolve(source,reference):resolve(root,'.'+path);
    if(!reference&&!file.startsWith(root+sep)){res.writeHead(403).end();return;}
    const mime={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml'}[extname(file)];
    if(!mime){res.writeHead(404).end();return;}
    res.writeHead(200,{'content-type':mime});res.end(await readFile(file));
  }catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:1280,height:1000},reducedMotion:'reduce'});
const results=[],errors=[];let checks=0;
page.on('pageerror',e=>errors.push(String(e)));
page.on('response',r=>{if(r.status()>=400&&(r.url().includes('/ec-heating-')||r.url().includes('/reference/')))errors.push(r.status()+' '+r.url());});
const check=(actual,expected,msg)=>{assert.deepEqual(actual,expected,msg);checks++;};
const scenario=async(name,fn)=>{const before=checks;try{await fn();results.push({name,pass:true,checks:checks-before});console.log('PASS',name,checks-before);}catch(e){results.push({name,pass:false,error:String(e),checks:checks-before});throw e;}};
const setup=(kind,opts={})=>page.evaluate(([k,o])=>window.ecSetup(k,o),[kind,opts]);
const card=()=>page.locator('ec-heating-preview').first();
const group=k=>card().locator('[data-group="'+k+'"]');
const series=k=>card().locator('[data-series="'+k+'"]');
const reading=(g,r)=>group(g).locator('[data-role="'+r+'"] .value');
const groups=()=>card().locator('[data-group]').evaluateAll(es=>es.map(e=>e.dataset.group));
const allGroups=['tank','heat_source','heating_circuit','pv','heater','hot_water'];
const roleStatus=(g,r)=>group(g).locator('[data-role="'+r+'"]').getAttribute('data-status');
const texts=()=>page.evaluate(()=>({events:window.ecEvents,services:window.ecServices}));
const measure=k=>series(k).locator('.measure').innerText();
const shot=async n=>{await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.querySelectorAll('ec-heating-preview')].flatMap(c=>[...c.shadowRoot.querySelectorAll('img')].map(img=>img.decode())));await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});await page.screenshot({path:resolve(out,n+'.png'),fullPage:true,animations:'disabled'});};
async function layout(width){
  await page.setViewportSize({width,height:900});
  const metrics=await card().evaluate(e=>{
    const host=e.getBoundingClientRect(),tiles=[...e.shadowRoot.querySelectorAll('.tile')];
    return {within:tiles.every(t=>{const r=t.getBoundingClientRect();return r.left>=host.left-1&&r.right<=host.right+1&&t.scrollWidth<=t.clientWidth+1;}),noOverlap:tiles.every((t,i)=>tiles.slice(i+1).every(u=>{const a=t.getBoundingClientRect(),b=u.getBoundingClientRect();return Math.min(a.right,b.right)-Math.max(a.left,b.left)<=1||Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)<=1;})),pageFits:document.documentElement.scrollWidth<=innerWidth+1};
  });
  check(metrics,{within:true,noOverlap:true,pageFits:true},'layout '+width);
}
// Verify actual drawn paths, not just model edge declarations. A path may touch
// source/target boundaries but must not pass through the interior of any tile.
async function geometry(expectedLayout){
  await page.waitForFunction(layout=>{
    const host=document.querySelector('ec-heating-preview'),sys=host.shadowRoot.querySelector('.system'),svg=sys?.querySelector('.pipes');
    if(!svg||svg.dataset.layout!==layout)return false;
    const r=sys.getBoundingClientRect(),v=svg.viewBox.baseVal;
    return Math.abs(v.width-r.width)<.1&&Math.abs(v.height-r.height)<.1;
  },expectedLayout);
  const a=await card().evaluate(e=>{
    const root=e.shadowRoot,sys=root.querySelector('.system'),svg=sys.querySelector('.pipes'),r=svg.getBoundingClientRect();
    const tiles=new Map([...root.querySelectorAll('[data-group]')].map(t=>[t.dataset.group,t.getBoundingClientRect()]));
    const lines=[...svg.querySelectorAll('[data-edge]')];
    const inside=(p,t)=>p.x>t.left+.6&&p.x<t.right-.6&&p.y>t.top+.6&&p.y<t.bottom-.6;
    const on=(p,t)=>p.x>=t.left-1&&p.x<=t.right+1&&p.y>=t.top-1&&p.y<=t.bottom+1&&Math.min(Math.abs(p.x-t.left),Math.abs(p.x-t.right),Math.abs(p.y-t.top),Math.abs(p.y-t.bottom))<1;
    let endpoints=true,clear=true,contained=true;
    for(const g of lines)for(const path of g.querySelectorAll('path')){
      const len=path.getTotalLength(),point=d=>{const p=path.getPointAtLength(d);return {x:r.left+p.x,y:r.top+p.y};};
      if(!len||!on(point(0),tiles.get(g.dataset.from))||!on(point(len),tiles.get(g.dataset.to)))endpoints=false;
      for(let d=0;d<=len;d+=Math.max(1,len/350)){
        const p=point(d);if([...tiles.values()].some(t=>inside(p,t)))clear=false;
        if(p.x<r.left-.5||p.x>r.right+.5||p.y<r.top-.5||p.y>r.bottom+.5)contained=false;
      }
    }
    return {endpoints,clear,contained,nonInteractive:getComputedStyle(svg).pointerEvents==='none',static:lines.every(g=>g.dataset.active==='false'&&[...g.querySelectorAll('path')].every(p=>getComputedStyle(p).animationName==='none')),count:lines.length,pipes:svg.querySelectorAll('path').length};
  });
  return a;
}
const expectedGeo=(count,pipes)=>({endpoints:true,clear:true,contained:true,nonInteractive:true,static:true,count,pipes});
const symbols=()=>card().locator('[data-symbol]').evaluateAll(async es=>{await Promise.all(es.filter(e=>e.tagName==='IMG').map(e=>e.decode()));return es.map(e=>[e.dataset.symbol,e.tagName==='IMG'?e.naturalWidth>0:e.tagName==='svg'&&e.viewBox.baseVal.width>0]);});
async function mobileCompact(columns,withEdges=true){
  if(withEdges)await page.waitForFunction(()=>{const s=document.querySelector('ec-heating-preview').shadowRoot.querySelector('.pipes');return s?.dataset.layout==='mobile'&&!s.querySelector('path');});
  const result=await card().evaluate(e=>{
    const root=e.shadowRoot,g=root.querySelector('.system'),s=root.querySelector('.pipes'),l=root.querySelector('.legend');
    const style=getComputedStyle(g);
    return {columns:style.gridTemplateColumns.trim().split(/\s+/).length,gutter:parseFloat(style.paddingLeft),pipes:s?getComputedStyle(s).display==='none'&&s.querySelectorAll('path').length===0:true,legend:l?getComputedStyle(l).display==='none':true,rows:[...g.querySelectorAll('.system-row')].every(r=>getComputedStyle(r).display==='contents')};
  });
  return {result,expected:{columns,gutter:0,pipes:true,legend:true,rows:true}};
}
const fan=()=>group('heat_source').locator('svg[data-symbol=heat_pump]');
async function fanState(){
  return fan().evaluate(e=>{ const spin=e.querySelector('.d3-spin');return {running:e.dataset.running,spinners:e.querySelectorAll('.d3-spin').length,animation:spin?getComputedStyle(spin).animationName:'none'};});
}
try{
  await page.goto('http://127.0.0.1:'+server.address().port+'/ec-heating-ui-002/index.html');
  await page.waitForFunction(()=>typeof window.ecSetup==='function');
  await scenario('oil desktop and genuine glass donut',async()=>{
    await setup('oil');check(await groups(),allGroups);check(await group('heat_source').locator('img').evaluate(async e=>{await e.decode();return e.naturalWidth>0;}),true);
    check(await group('tank').locator('.visual').getAttribute('data-level'),'62.5');
    check(await group('tank').locator('svg.wdn').count(),1);
    check(await reading('tank','content').innerText(),'1.250 L');
    check(await reading('heater','power').innerText(),'0 W');
    check(await reading('pv','generation').innerText(),'2.057,7 W');
    check(await card().locator('[data-edge][data-active=false]').count(),5);
    check(await texts(),{events:[],services:[]});
    await layout(1280);await shot('01-oil-desktop');
  });
  await scenario('one calendar selector and independent native units',async()=>{
    check(await card().locator('.periods').count(),1);check(await card().locator('[data-period]').count(),4);
    check(await measure('fuel'),'2,4 L');check(await measure('electricity'),'1,2 kWh');
    check(await measure('delivered_heat'),'14 kWh');check(await measure('heater_energy'),'0 kWh');
    await card().locator('[data-period=week]').click();
    check(await measure('fuel'),'11 L');check(await measure('heater_energy'),'4,2 kWh');
    await card().locator('[data-period=month]').click();
    check(await measure('fuel'),'45 L');check(await measure('electricity'),'32 kWh');
    await card().locator('[data-period=year]').click();
    check(await measure('fuel'),'600 L');check(await measure('delivered_heat'),'1.500 kWh');
    check(await card().locator('[aria-pressed=true]').getAttribute('data-period'),'year');
    check(await series('fuel').locator('.bar').count(),5);
    check(await texts(),{events:[],services:[]});
  });
  await scenario('gas grid no tank or fuel connection',async()=>{
    await setup('gasgrid');check(await groups(),allGroups.filter(k=>k!=='tank'));
    check(await measure('fuel'),'2,4 m³');check(await card().locator('[data-edge=fuel]').count(),0);
    check(await group('heat_source').locator('h2').innerText(),'Gasheizung');
  });
  await scenario('gas tank mass remains separate',async()=>{
    await setup('gastank');check(await groups(),allGroups);check(await reading('tank','content').innerText(),'1.250 kg');check(await measure('fuel'),'2,4 kg');check(await measure('electricity'),'1,2 kWh');await shot('02-gas-tank');
  });
  await scenario('heat pump without tank or fuel',async()=>{
    await setup('hp');check(await groups(),allGroups.filter(k=>k!=='tank'));check(await series('fuel').count(),0);check(await reading('heat_source','electric_power').innerText(),'1.800 W');check(await measure('delivered_heat'),'14 kWh');await shot('03-heat-pump');
  });
  await scenario('warm water only and empty configuration',async()=>{
    await setup('water');check(await groups(),['pv','heater','hot_water']);check(await card().locator('[data-edge]').count(),2);check(await series('heater_energy').count(),1);check(await reading('hot_water','temperature_1').innerText(),'55,3 °C');
    await setup('empty');check(await groups(),[]);check(await card().locator('.stats').count(),0);check(await card().locator('[data-edge]').count(),0);check(await card().locator('.empty').count(),1);
  });
  await scenario('invalid and unavailable values are not zero',async()=>{
    await setup('bad');check(await group('tank').locator('.visual').getAttribute('data-level'),'unknown');check(await reading('tank','level').innerText(),'—');check(await roleStatus('tank','level'),'unavailable');check(await measure('fuel'),'—');check(await series('fuel').getAttribute('data-status'),'invalid');check(await series('electricity').getAttribute('data-status'),'unavailable');check(await series('electricity').locator('.bars').count(),0);check(await reading('heater','power').innerText(),'0 W');check(await card().locator('.detail').count(),0);
    await setup('oil',{noLevel:true});check(await group('tank').locator('.visual').getAttribute('data-level'),'62.5');
    await setup('oil',{onlyTotal:true,noLinks:true});check(await measure('heater_energy'),'—');check(await series('heater_energy').getAttribute('data-status'),'missing');check(await card().locator('[data-edge]').count(),0);
  });
  await scenario('only native more-info from real interaction',async()=>{
    await setup('oil');check(await texts(),{events:[],services:[]});
    await group('heat_source').locator('button.detail').click();
    await group('heater').locator('button.detail').focus();await page.keyboard.press('Enter');
    check(await texts(),{events:[{entityId:'sensor.generator'},{entityId:'input_number.heater_set'}],services:[]});
    await setup('oil',{preview:true});check(await card().locator('.detail').count(),0);await group('heater').click();check(await texts(),{events:[],services:[]});
    await setup('oil',{action:{action:'toggle',entity:'switch.ww_pump'}});check(await group('heater').locator('.detail').count(),0);await group('heater').click();check(await texts(),{events:[],services:[]});
  });
  await scenario('mobile narrow and long labels, light and auto themes',async()=>{
    await setup('long');await layout(393);await shot('04-mobile-dark');await layout(320);await shot('05-mobile-320');
    await setup('oil',{theme:'hell'});check(await card().getAttribute('data-theme'),'hell');check(await card().evaluate(e=>getComputedStyle(e).getPropertyValue('--txt').trim()),'#0f172a');await layout(393);await shot('06-mobile-light');
    await setup('oil',{theme:'auto',dark:false});check(await card().getAttribute('data-theme'),'hell');
    await setup('oil',{theme:'auto',dark:true});check(await card().getAttribute('data-theme'),'dunkel');await layout(1280);
  });
  await scenario('all 3D symbols and connected desktop rows',async()=>{
    await setup('oil');await layout(1280);
    check(await symbols(),[['tank',true],['oil',true],['heating_circuit',true],['pv',true],['heater',true],['hot_water',true]]);
    check(await geometry('desktop'),expectedGeo(5,7));
    check(await card().locator('[data-edge=heat] path').evaluateAll(es=>es.map(p=>p.dataset.pipe)),['heat','return']);
    check(await card().locator('[data-edge=hot_water] path').evaluateAll(es=>es.map(p=>p.dataset.pipe)),['heat','return']);
    check(await card().locator('[data-edge=pv] path').getAttribute('data-pipe'),'electric');
    check(await card().locator('[data-edge=immersion] path').getAttribute('data-pipe'),'electric');
    check(await card().locator('[data-edge=fuel] path').getAttribute('data-pipe'),'fuel');
    check(await card().locator('.system-row').count(),2);
    check(await texts(),{events:[],services:[]});
    await setup('gasgrid');check(await symbols(),[['gas',true],['heating_circuit',true],['pv',true],['heater',true],['hot_water',true]]);
    check(await geometry('desktop'),expectedGeo(4,6));await shot('07-gas-grid');
    await setup('gastank');check(await group('tank').locator('img').getAttribute('data-symbol'),'gas_tank');
    await setup('hp');check(await group('heat_source').locator('svg[data-symbol]').getAttribute('data-symbol'),'heat_pump');check(await geometry('desktop'),expectedGeo(4,6));
  });
  await scenario('compact mobile columns, no lateral pipes and collision-free numeric readings',async()=>{
    await setup('long');await layout(393);let compact=await mobileCompact(2);check(compact.result,compact.expected);
    check(await reading('hot_water','temperature_2').innerText(),'46,1 °C');
    check(await groups(),allGroups);
    await layout(320);compact=await mobileCompact(1);check(compact.result,compact.expected);
    check(await reading('hot_water','temperature_2').evaluate(e=>{
      const r=document.createRange();r.selectNodeContents(e);const rects=[...r.getClientRects()];
      return new Set(rects.map(x=>Math.round(x.top))).size===1&&getComputedStyle(e).whiteSpace==='nowrap';
    }),true);
    check(await reading('hot_water','temperature_2').innerText(),'46,1 °C');
    check(await card().locator('.legend').isVisible(),false);
    check(await texts(),{events:[],services:[]});
    await setup('water',{groups:['pv']});await layout(393);compact=await mobileCompact(2,false);check(compact.result,compact.expected);
    check(await group('pv').evaluate(t=>Math.abs(t.getBoundingClientRect().width-t.closest('.system').getBoundingClientRect().width)<1),true);
  });
  await scenario('isolated optional groups and explicitly disabled paths',async()=>{
    await layout(1280);
    await setup('oil',{groups:['tank']});check(await groups(),['tank','heat_source']);check(await geometry('desktop'),expectedGeo(1,1));
    await setup('water',{groups:['pv']});check(await groups(),['pv']);check(await card().locator('.pipes').count(),0);check(await card().locator('.legend').count(),0);check(await card().locator('.system-row').count(),1);
    await setup('oil',{onlyLinks:['hot_water']});check(await geometry('desktop'),expectedGeo(1,2));check(await card().locator('[data-edge=hot_water]').count(),1);
    await setup('oil',{noLinks:true});check(await card().locator('.pipes').count(),0);check(await card().locator('.legend').count(),0);
  });
  await scenario('narrow HA card inside a desktop dashboard',async()=>{
    await layout(1280);await setup('oil',{width:390});
    const compact=await mobileCompact(2);check(compact.result,compact.expected);await layout(1280);
    check(await card().evaluate(e=>Math.round(e.getBoundingClientRect().width)),390);
    await shot('08-narrow-dashboard-card');
    await group('heater').locator('button.detail').click();
    check(await texts(),{events:[{entityId:'input_number.heater_set'}],services:[]});
    await setup('oil');check(await geometry('desktop'),expectedGeo(5,7));
  });
  await scenario('original heat-pump symbol, explicit running status and reduced motion',async()=>{
    await layout(1280);await setup('hp');
    check(await fan().evaluate(e=>{
      const prefix=e.querySelector('defs [id]').id.slice(0,-2),expected=document.createElement('template');
      expected.innerHTML=WD.D3.heatpump(true,prefix,false,'','Wärmepumpe');
      const actual=e.cloneNode(true);actual.removeAttribute('data-symbol');actual.removeAttribute('data-running');
      return actual.outerHTML===expected.content.firstElementChild.outerHTML;
    }),true);
    check(await fanState(),{running:'true',spinners:1,animation:'none'});
    await page.emulateMedia({reducedMotion:'no-preference'});
    check(await fanState(),{running:'true',spinners:1,animation:'d3spin'});
    check(await fan().locator('.d3-spin').evaluate(async e=>{
      const a=e.getAnimations()[0];if(!a)return false;a.pause();await a.ready;
      a.currentTime=0;const start=getComputedStyle(e).transform;
      a.currentTime=225;const end=getComputedStyle(e).transform;
      return start!==end&&a.effect.getTiming().duration===900;
    }),true);
    await layout(393);const compact=await mobileCompact(2);check(compact.result,compact.expected);
    await shot('09-mobile-heat-pump');
    for(const hpStatus of ['off','unknown','unavailable','Heizbetrieb']){
      await setup('hp',{hpStatus});check(await fanState(),{running:'false',spinners:0,animation:'none'});
    }
    await setup('hp',{noHpStatus:true});check(await fanState(),{running:'false',spinners:0,animation:'none'});
    check(await reading('heat_source','electric_power').innerText(),'1.800 W');
    await layout(1280);await shot('10-heat-pump-no-signal');
    await setup('hp');await setup('hp',{append:true,hpStatus:'off'});
    check(await page.locator('ec-heating-preview').evaluateAll(cards=>{const ids=cards.flatMap(c=>[...c.shadowRoot.querySelectorAll('svg[data-symbol=heat_pump] [id]')].map(e=>e.id));return ids.length>0&&new Set(ids).size===ids.length;}),true);
    check(await texts(),{events:[],services:[]});
    await page.emulateMedia({reducedMotion:'reduce'});
  });
  await scenario('two independent cards and no duplicate global SVG ids',async()=>{
    await setup('oil');await setup('gastank',{append:true});check(await page.locator('ec-heating-preview').count(),2);
    const ids=await page.locator('ec-heating-preview').evaluateAll(cards=>cards.flatMap(c=>[...c.shadowRoot.querySelectorAll('svg [id]')].map(e=>e.id)));
    check(new Set(ids).size,ids.length);await page.locator('ec-heating-preview').nth(1).locator('[data-period=month]').click();check(await card().locator('[aria-pressed=true]').getAttribute('data-period'),'today');
    check(errors,[]);check(await texts(),{events:[],services:[]});
  });
}finally{
  await writeFile(resolve(out,'browser.json'),JSON.stringify({runId:process.env.GITHUB_RUN_ID,attempt:process.env.GITHUB_RUN_ATTEMPT,harnessSha:process.env.GITHUB_SHA,referenceSha:process.env.SOURCE_SHA,checks,scenarios:results,errors},null,2));
  await browser.close();await new Promise(r=>server.close(r));
}
assert.equal(results.length,15);assert.equal(checks,138);assert.ok(results.every(x=>x.pass));console.log('PASS: '+results.length+' scenarios, '+checks+' assertions');

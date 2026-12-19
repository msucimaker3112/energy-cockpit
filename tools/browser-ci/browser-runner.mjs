// Browser-Runner: Originalseiten und Sonderformate, keine Produktabhängigkeiten.
if(process.env.GITHUB_ACTIONS==='true'&&(process.env.PLAYWRIGHT||process.env.CHROME||process.env.PORT||process.env.TO))throw Error('Browser and timeout overrides are manual only');
const pw=process.env.PLAYWRIGHT?await import(process.env.PLAYWRIGHT):await import('playwright-core');
const {chromium}=pw.chromium?pw:pw.default;
import { selectCases } from './ci-manifest.mjs';
import { countChangeHint } from './update-manifest.mjs';
import { registerReferenceFont, attachFontDiagnostics } from './font-diagnostics.mjs';
import { observeLayout } from './layout-diagnostics.mjs';
import { captureFit } from './fit-diagnostics.mjs';
import { smoke } from './i2-smoke.mjs';
import { terminal as specialTerminal, evaluate as evaluateSpecial } from './i1-results.mjs';
import { createServer } from 'node:http';
import { readFile, realpath, mkdir, writeFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { performance } from 'node:perf_hooks';
import { execFileSync } from 'node:child_process';
const source = await realpath(process.argv[2]);
const output = resolve(process.argv[3]);
await mkdir(output, { recursive: true });
const spec=await selectCases(source,output,process.argv.slice(4));
const fontMode=spec.fontMode;
const git = (...args) => execFileSync('git', ['-C', source, ...args], {encoding:'utf8'}).trim();
if (git('rev-parse','HEAD') !== spec.sourceSha || git('status','--porcelain')) throw new Error('Source mismatch or dirty checkout');
const report = { schema:1, sourceSha:spec.sourceSha, runId:process.env.GITHUB_RUN_ID, attempt:process.env.GITHUB_RUN_ATTEMPT, harnessSha:process.env.GITHUB_SHA, node:process.version, playwright:process.env.PLAYWRIGHT?'custom':JSON.parse(await readFile(new URL('./node_modules/playwright-core/package.json',import.meta.url),'utf8')).version, timezone:'Europe/Berlin', locale:'de-DE', viewport:{width:1280,height:1000}, clock:spec.cases.some(c=>c.fixedTime)?'scenario-specific':'real', fontMode, selection:spec.selection, retries:0, cases:[], expected:spec.cases.length };
const mdiPackage=JSON.parse(await readFile(new URL('./node_modules/@mdi/svg/package.json',import.meta.url),'utf8'));
if(mdiPackage.version!=='7.4.47')throw new Error('Unexpected MDI SVG package version');
report.iconSource='@mdi/svg@7.4.47 (local, locked)';
const save = () => writeFile(resolve(output,'browser-report.json'), JSON.stringify(report,null,2)+'\n');
await save();
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server = createServer(async (req,res) => {
  try {
    const path = decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
    if(req.method==='GET' && path==='/favicon.ico'){res.writeHead(204).end();return;}
    if (req.method !== 'GET' || !/^\/(?:test|dist)\/[a-zA-Z0-9_./-]+$/.test(path) || path.split('/').includes('..')) {res.writeHead(404).end();return;}
    const file = await realpath(resolve(source,'.'+path));
    if (!file.startsWith(source+sep) || !mime[extname(file)]) {res.writeHead(404).end();return;}
    const body = await readFile(file);
    res.writeHead(200,{'Content-Type':mime[extname(file)],'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}).end(body);
  } catch {res.writeHead(404).end();}
});
let browser;
try {
  await new Promise((ok,fail)=>{server.once('error',fail);server.listen(Number(process.env.PORT||0),'127.0.0.1',ok);});
  const origin='http://127.0.0.1:'+server.address().port;
  browser=await chromium.launch({headless:true,timeout:60000,...(process.env.CHROME?{executablePath:process.env.CHROME}:{})});
  report.browser=browser.version();
  await save();
  for (const c of spec.cases) {
    const started=performance.now();
    const row={id:c.id,path:c.path,query:c.query,timeoutMs:c.timeoutMs,startedAt:new Date().toISOString(),status:'ERROR',console:[],pageErrors:[],requestErrors:[],resultText:'',localIcons:[]};
    row.viewport=c.viewport||report.viewport;
    report.cases.push(row);
    await save();
    let context,page,fontDiagnostics,session,traceStarted=false, phase='context', closing=false;
    const add=(arr,x)=>{if(arr.length<200)arr.push(String(x).slice(0,2000));else row.diagnosticsTruncated=true;};
    let signalFatal;
    const fatal=new Promise(ok=>{signalFatal=ok;});
    const failEvent=(arr,msg,kind)=>{if(!closing){add(arr,msg);signalFatal({fatal:kind});}};
    try {
      context=await browser.newContext({locale:report.locale,timezoneId:report.timezone,viewport:row.viewport,deviceScaleFactor:1,hasTouch:!!c.touch,isMobile:!!c.touch,serviceWorkers:'block'});
      await context.route('**/*',async route=>{
        const url=route.request().url();
        if (url.startsWith(origin+'/') || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
        // The upstream test-only ha-icon shim fetches these versioned MDI SVGs.
        // Serve the same locked package locally, without allowing external browser access.
        const icon=/^https:\/\/cdn\.jsdelivr\.net\/npm\/@mdi\/svg@7\.4\.47\/svg\/([a-z0-9-]+)\.svg$/.exec(url);
        if(icon && route.request().method()==='GET'){
          try{
            const body=await readFile(new URL('./node_modules/@mdi/svg/svg/'+icon[1]+'.svg',import.meta.url));
            if(!row.localIcons.includes(icon[1]))row.localIcons.push(icon[1]);
            return await route.fulfill({status:200,contentType:'image/svg+xml',headers:{'access-control-allow-origin':'*'},body});
          }catch(e){failEvent(row.requestErrors,'Local MDI SVG unavailable: '+icon[1]+' '+String(e),'RESOURCE_ERROR');return route.abort();}
        }
        failEvent(row.requestErrors,'Blocked external request: '+url,'RESOURCE_ERROR');return route.abort();
      });
      await registerReferenceFont(context,fontMode,process.env.EC_INTER_FONT);
      if(c.id==='flow-3d')await context.addInitScript(observeLayout);
      // wizard.html selects its initial progress step in a delayed, scripted click.
      // Observe that click before navigation; do not modify or skip the fixture.
      if(c.resultFormat==='smoke-i2'&&c.path==='test/wizard.html'&&c.id!=='wizard-devices'){
        await context.addInitScript(()=>{
          document.addEventListener('click',ev=>{
            const button=ev.target instanceof Element?ev.target.closest('#host button'):null;
            const step=button?.textContent.trim().match(/^(\d+)\.\s/);
            if(!ev.isTrusted&&step)window.__ecWizardFixtureStep=Number(step[1]);
          },true);
        });
      }
      page=await context.newPage();
      // Date nur für ausdrücklich deklarierte, zeitabhängige Testfälle fixieren; Browser-Timer laufen weiter.
      if(c.fixedTime){
        if(!((['stats-charts','stats-charts-night'].includes(c.id)&&c.path==='test/stats-charts.html')||(c.id==='v0470-big'&&c.path==='test/v0470-big.html')))throw Error('Unexpected fixed-clock case '+c.id);
        row.fixedTime=c.fixedTime;
        await page.clock.setFixedTime(new Date(c.fixedTime));
      }
      if(c.id==='flow-3d'){
        session=await context.newCDPSession(page);await session.send('DOM.enable');await session.send('CSS.enable');
        fontDiagnostics=attachFontDiagnostics(page,session,fontMode);
        await page.exposeBinding('__ecCapturePlatformFonts',({frame},sample)=>{if(frame===page.mainFrame())return fontDiagnostics.enqueue(sample);});
      }
      page.on('pageerror',e=>failEvent(row.pageErrors,e.stack||e.message,'PAGE_ERROR'));
      page.on('crash',()=>failEvent(row.pageErrors,'Browser page crashed','PAGE_ERROR'));
      page.on('console',m=>{if(['warning','error'].includes(m.type()))add(row.console,m.type()+': '+m.text());});
      page.on('requestfailed',r=>failEvent(row.requestErrors,r.url()+' '+(r.failure()?.errorText||''),'RESOURCE_ERROR'));
      page.on('response',r=>{if(r.status()>=400)failEvent(row.requestErrors,r.status()+' '+r.url(),'RESOURCE_ERROR');});
      await context.tracing.start({screenshots:true,snapshots:true,sources:false});
      traceStarted=true;
      phase='navigation';
      const nav=await Promise.race([page.goto(origin+'/'+c.path+(c.query?'?'+c.query:''),{waitUntil:'domcontentloaded',timeout:30000}),fatal]);
      if(nav?.fatal){row.status=nav.fatal;throw new Error('Browser event during navigation');}
      if(!nav||!nav.ok()){row.status='RESOURCE_ERROR';throw new Error('Navigation failed');}
      row.browserClock=await page.evaluate(()=>{const d=new Date();return {local:d.toString(),iso:d.toISOString(),zone:Intl.DateTimeFormat().resolvedOptions().timeZone,year:d.getFullYear(),month:d.getMonth()+1,day:d.getDate()};});
      if(c.fixedTime&&row.browserClock.iso!==c.fixedTime)throw Error('Fixed browser clock mismatch: '+c.id);
      phase='result';
      if(fontMode==='inter'){
        await page.waitForFunction(()=>window.__ecInterLoad?.status==='loaded',null,{timeout:10000});
        row.fontRegistration=await page.evaluate(()=>({status:window.__ecInterLoad?.status,check:document.fonts.check('16px Inter')}));
        if(!row.fontRegistration.check)throw Error('Inter not registered');
      }else row.fontRegistration={status:'system-profile',check:null};
      const special=['edge-json','prices-json','room-json','three-lines','cascade','daily'].includes(c.resultFormat);
      if(c.resultFormat==='smoke-i2'){
        row.expectedAssertions=c.expectedAssertions;
        const result=await Promise.race([smoke(page,c),fatal.then(x=>{throw Error(x.fatal);})]);
        row.evaluations=result.checks;row.smokeObservations=result.observations;
        row.assertions={ok:row.evaluations.filter(x=>x.ok).length,failed:row.evaluations.filter(x=>!x.ok).length};
        row.resultText=row.evaluations.map(x=>(x.ok?'OK ':'FAIL ')+x.name).join('\n');
        row.status=row.assertions.failed===0?'PASS':'ASSERTION_FAILURE';
      }else if(special){
        const done=await Promise.race([page.waitForFunction(specialTerminal,[c.resultFormat,c.expectedAssertions],{timeout:c.timeoutMs,polling:100}).then(()=>({done:true})),fatal]);
        if(done.fatal){row.status=done.fatal;throw new Error('Browser event before completion');}
        row.resultText=await page.locator(c.resultFormat==='three-lines'?'#res':'#out').textContent({timeout:5000});
        row.expectedAssertions=c.expectedAssertions;
        if(c.devicesAssistObservation){
          const editor=page.locator('energy-cockpit-devices-card-editor');
          const button=editor.getByRole('button',{name:'Räume und Geräte aus Bereichen vorschlagen',exact:true});
          const waitStart=performance.now();
          await Promise.race([button.waitFor({state:'visible',timeout:10000}),fatal.then(x=>{throw Error(x.fatal);})]);
          row.devicesAssist=await editor.evaluate(e=>({
            heading:[...e.querySelectorAll('div')].some(x=>x.textContent.trim()==='Assistent'),
            button:[...e.querySelectorAll('button')].map(x=>x.textContent.trim()).filter(x=>x==='Räume und Geräte aus Bereichen vorschlagen'),
            formDefined:!!customElements.get('ha-form'),
            fallback:e.textContent.includes('Das Formular konnte nicht geladen werden.'),
            text:e.textContent
          }));
          row.devicesAssist.waitMs=Math.round(performance.now()-waitStart);
          // Observe the actual config-changed event from a real click on the synthetic fixture.
          await editor.evaluate(e=>{e.addEventListener('config-changed',ev=>{window.__ecI1DeviceConfig=JSON.parse(JSON.stringify(ev.detail.config));},{once:true});});
          await button.click({timeout:5000});
          await page.waitForFunction(()=>window.__ecI1DeviceConfig!==undefined,null,{timeout:5000,polling:100});
          row.devicesAssist.emittedConfig=await page.evaluate(()=>window.__ecI1DeviceConfig);
        }
        row.evaluations=evaluateSpecial(c,row.resultText,row.browserClock,row.devicesAssist);
        row.assertions={ok:row.evaluations.filter(x=>x.ok).length,failed:row.evaluations.filter(x=>!x.ok).length};
        row.status=row.assertions.failed===0?'PASS':'ASSERTION_FAILURE';
      }else{
      const terminal=await Promise.race([page.waitForFunction((format)=> {
        const s=document.getElementById('res')?.textContent||'';
        return s.split(/\r?\n/).some(l=>format==='english-counted'?/^(?:ALL OK|FAIL=\d+) \(\d+\)$/.test(l.trim()):/^(?:ALLE OK|FEHLER(?:\s.*)?|\d+\s+FEHLER)$/.test(l.trim()));
      },c.resultFormat||'german',{timeout:c.timeoutMs,polling:100}).then(()=>({done:true})),fatal]);
      if(terminal.fatal){row.status=terminal.fatal;throw new Error('Browser event before completion');}
      const content=await page.locator('#res').textContent({timeout:5000});
      row.resultText=content||'';
      const lines=row.resultText.split(/\r?\n/).map(x=>x.trim());
      const english=c.resultFormat==='english-counted';
      const pass=lines.filter(x=>english?/^ALL OK \(\d+\)$/.test(x):x==='ALLE OK').length, fail=lines.filter(x=>english?/^FAIL=\d+ \(\d+\)$/.test(x):/^(?:FEHLER(?:\s|$)|\d+\s+FEHLER$)/.test(x)).length;
      row.assertions={ok:lines.filter(x=>/^OK\s+/.test(x)).length,failed:lines.filter(x=>/^FAIL(?:\s|$)/.test(x)).length};
      row.expectedAssertions=(c.monthAssertions?c.monthAssertions[row.browserClock.month-1]:(row.browserClock.month===1?c.januaryAssertions:c.expectedAssertions))+(row.browserClock.day===1?(c.firstDayAdjustment??0):0);
      if(!Number.isInteger(row.expectedAssertions)||row.expectedAssertions<=0)throw new Error('Invalid expected assertion count');
      const counted=english?lines.filter(x=>/^(?:ALL OK|FAIL=\d+) \(\d+\)$/.test(x)):[];
      if(english&&(counted.length!==1||Number(counted[0].match(/\((\d+)\)$/)[1])!==row.assertions.ok)){row.status='INVALID_RESULT';throw new Error('English terminal count mismatch');}
      if(fail>0||row.assertions.failed>0)row.status='ASSERTION_FAILURE';
      else if(pass!==1||row.assertions.ok!==row.expectedAssertions)row.status='INVALID_RESULT';
      else row.status='PASS';
      }
    } catch(e) {
      row.error=String(e.stack||e).slice(0,12000);
      if(row.status==='ERROR')row.status=e.name==='TimeoutError'?(phase==='navigation'?'NAVIGATION_TIMEOUT':'RESULT_TIMEOUT'):'HARNESS_ERROR';
    } finally {
      if(page) {
        try {if(c.resultFormat!=='smoke-i2')row.resultText=await page.locator(['edge-json','prices-json','room-json','cascade','daily'].includes(c.resultFormat)?'#out':'#res').textContent({timeout:1000})||row.resultText;} catch {}
        if(c.id==='flow-3d'&&fontDiagnostics){
          try{
            const d=await page.evaluate(()=>window.__ecE1R1Layout);
            row.layoutDiagnostics={...d,complete:!!d&&d.errors.length===0&&[[320,'normal'],[360,'gross'],[393,'sehr_gross']].every(([w,t])=>d.samples.some(x=>x.width===w&&x.textSize===t&&x.scheduledMs===450&&x.nodes.length>0&&x.wrapClasses.includes('cmp')))};
            row.fontDiagnostics=await fontDiagnostics.finish();
            await writeFile(resolve(output,c.id+'-layout.json'),JSON.stringify(row.layoutDiagnostics,null,2)+'\n');
            await writeFile(resolve(output,c.id+'-fonts.json'),JSON.stringify(row.fontDiagnostics,null,2)+'\n');
            if(!row.fontDiagnostics.complete||!row.layoutDiagnostics.complete)row.status='HARNESS_ERROR';
          }catch(e){row.fontDiagnostics={complete:false,error:String(e)};row.status='HARNESS_ERROR';}
        }
        if(['stats-fit','stats-textsize'].includes(c.id)){
          try{row.fitDiagnostics=await captureFit(page,context,fontMode,c.id==='stats-fit'?1000:390);await writeFile(resolve(output,c.id+'-fit.json'),JSON.stringify(row.fitDiagnostics,null,2)+'\n');if(!row.fitDiagnostics.complete)row.status='HARNESS_ERROR';}
          catch(e){row.fitDiagnostics={complete:false,error:String(e)};row.status='HARNESS_ERROR';}
        }
        if(row.assertions&&row.assertions.ok+row.assertions.failed!==row.expectedAssertions)row.status='INVALID_RESULT';
        if(row.pageErrors.length)row.status='PAGE_ERROR';
        else if(row.requestErrors.length)row.status='RESOURCE_ERROR';
        if(row.status!=='PASS'||c.resultFormat==='smoke-i2'){
          try{await page.screenshot({path:resolve(output,c.id+'.png'),timeout:5000});}catch(e){row.screenshotError=String(e);if(c.resultFormat==='smoke-i2'&&row.status==='PASS')row.status='HARNESS_ERROR';}
        }
      }
      closing=true;
      if(context){
        try{if(traceStarted)await context.tracing.stop(row.status==='PASS'?{}:{path:resolve(output,c.id+'.trace.zip')});}catch(e){row.traceError=String(e);if(row.status==='PASS')row.status='HARNESS_ERROR';}
        try{await context.close();}catch(e){row.closeError=String(e);if(row.status==='PASS')row.status='HARNESS_ERROR';}
      }
      row.durationMs=Math.round(performance.now()-started);
      await save();
      await writeFile(resolve(output,c.id+'-report.json'),JSON.stringify(row,null,2)+'\n');
      console.log(c.id+': '+row.status+' ('+row.durationMs+' ms)'+(row.assertions?' assertions '+row.assertions.ok+'/'+row.expectedAssertions+' OK, '+row.assertions.failed+' failed':''));
      if(row.status!=='PASS'){
        for(const line of row.resultText.split(/\r?\n/).filter(x=>/^(?:(?:FEHLER|FAIL)(?:\s|$)|\d+\s+FEHLER$)/.test(x.trim()))) console.log('  '+line.slice(0,2000));
        for(const err of [...row.pageErrors,...row.requestErrors]) console.log('  '+err.slice(0,2000));
        for(const x of (row.evaluations||[]).filter(x=>!x.ok))console.log('  FAIL '+x.name+' '+JSON.stringify(x.actual)+' expected '+JSON.stringify(x.expected));
        if(row.error)console.log('  '+row.error.slice(0,2000));
      }
    }
  }
} catch(e){report.harnessError=String(e.stack||e).slice(0,12000);}
finally {
  try{if(browser)await browser.close();}catch(e){report.cleanupError=String(e);}
  const closed=new Promise(ok=>server.close(()=>ok()));
  server.closeAllConnections();
  await closed;
  report.finishedAt=new Date().toISOString();
  report.passed=report.cases.filter(c=>c.status==='PASS').length;
  report.success=!report.harnessError&&!report.cleanupError&&report.cases.length===report.expected&&report.passed===report.expected&&git('status','--porcelain')==='';
  await save();
  // A hint does not change any status, count, evidence, or exit code.
  if(!report.harnessError&&!report.cleanupError&&report.cases.length===report.expected&&git('status','--porcelain')===''){
    for(const c of spec.cases){const row=report.cases.find(x=>x.id===c.id);const hint=row&&countChangeHint(c,row,fontMode);if(hint)console.log(hint);}
  }
  // Keep nonzero for both profiles; caller separates advisory result from required CI gate.
  if(!report.success)process.exitCode=1;
}

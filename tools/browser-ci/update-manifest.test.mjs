import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { updateCounts,countedResult,parseArgs,selectPages,countChangeHint,maintenanceChrome } from './update-manifest.mjs';
// Frozen, small fixture with the real beta.7 battery and aggregate totals.
// Do not tie maintenance unit tests to the live manifest that Flo edits.
const c=(id,n,extra={})=>({id,path:'test/'+id+'.html',query:'test=1',timeoutMs:60000,expectedAssertions:n,januaryAssertions:n,resultFormat:'german',...extra});
const cases=[c('stats-battery',13),c('battery-group-fixture',97),c('stats-grid2',15),c('stats-other-fixture',81),c('flow-3d',78),c('edge',17,{resultFormat:'edge-json'}),c('stats-fit',7),c('stats-textsize',17),c('stats-history',33,{januaryAssertions:24,monthAssertions:[24,24,33,33,33,33,33,33,33,33,33,33]}),c('other-group-fixture',1521)];
const part=(id,group,caseIds)=>({id,group,caseIds,nominalChecks:caseIds.reduce((s,id)=>s+cases.find(c=>c.id===id).expectedAssertions,0),timeoutMs:60000*caseIds.length,planningMs:100000*caseIds.length});
const fullParts=[part('S1-1','S1',cases.slice(4).map(c=>c.id)),part('S4-1','S4',cases.slice(0,2).map(c=>c.id)),part('S4-2','S4',cases.slice(2,4).map(c=>c.id))];
const shards=['S1','S4'].map(id=>{const ps=fullParts.filter(p=>p.group===id),caseIds=ps.flatMap(p=>p.caseIds);return {id,caseIds,scenarios:caseIds.length,nominalChecks:ps.reduce((s,p)=>s+p.nominalChecks,0)};});
const current={schema:1,nodeTests:58,cases,fullParts,shards,nominalChecks:1879};
const sourceSha='fixture';
function fixture({oldBattery=false}={}){
  const m=structuredClone(current);
  if(oldBattery){
    const c=m.cases.find(x=>x.id==='stats-battery');c.expectedAssertions=c.januaryAssertions=8;
    m.nominalChecks-=5;m.shards.find(g=>g.id==='S4').nominalChecks-=5;m.fullParts.find(p=>p.id==='S4-1').nominalChecks-=5;
  }
  const clock={year:2026,month:12,day:17,zone:'Europe/Berlin'};
  const r={schema:1,sourceSha,fontMode:'inter',retries:0,finishedAt:'2026-12-17T10:00:00Z',expected:m.cases.length,selection:m.cases.map(c=>c.id),cases:m.cases.map(c=>{
    const n=c.monthAssertions?c.monthAssertions[11]:c.expectedAssertions;
    return {id:c.id,path:c.path,query:c.query,timeoutMs:c.timeoutMs,expectedAssertions:n,browserClock:clock,status:'PASS',pageErrors:[],requestErrors:[],durationMs:10,fontRegistration:{status:'loaded',check:true},assertions:{ok:n,failed:0},resultText:'',evaluations:Array.from({length:n},()=>({ok:true})),fontDiagnostics:{complete:true},layoutDiagnostics:{complete:true},fitDiagnostics:{complete:true}};
  })};
  function count(id,n){
    const x=r.cases.find(x=>x.id===id),c=m.cases.find(x=>x.id===id);
    x.assertions.ok=n;x.status=n===x.expectedAssertions?'PASS':'INVALID_RESULT';
    x.resultText=Array.from({length:n},(_,i)=>'OK fixture '+i).concat(c.resultFormat==='english-counted'?'ALL OK ('+n+')':'ALLE OK').join('\n');
  }
  for(const c of m.cases.filter(c=>['german','english-counted'].includes(c.resultFormat)))count(c.id,r.cases.find(x=>x.id===c.id).expectedAssertions);
  const run=(opts={},single)=>{r.passed=r.cases.filter(x=>x.status==='PASS').length;r.success=r.passed===r.expected;return updateCounts(m,r,single||((id)=>structuredClone(r.cases.find(x=>x.id===id))),{sourceSha,exitCode:r.success?0:1,...opts});};
  return {m,r,count,run,row:id=>r.cases.find(x=>x.id===id)};
}
test('beta.7 +5 reproduces Flo reported counts',()=>{const f=fixture({oldBattery:true});f.count('stats-battery',13);const p=f.run();assert.deepEqual(p.manifest,current);assert.deepEqual(p.changes,[{id:'stats-battery',before:8,after:13}]);});
test('unchanged full run preserves manifest',()=>{const f=fixture();assert.deepEqual(f.run().manifest,current);});
test('multiple additions update all aggregate counts',()=>{const f=fixture();f.count('stats-battery',15);f.count('stats-grid2',18);assert.equal(f.run().manifest.nominalChecks,current.nominalChecks+5);});
test('decrease needs exact explicit approval',()=>{const f=fixture();f.count('stats-battery',12);assert.throws(()=>f.run(),/Decrease/);assert.equal(f.run({allowDecrease:['stats-battery']}).manifest.nominalChecks,current.nominalChecks-1);assert.throws(()=>f.run({allowDecrease:['stats-grid2']}),/Decrease/);});
test('calendar change never extrapolated',()=>{const f=fixture();f.count('stats-history',34);assert.throws(()=>f.run(),/Calendar-dependent/);});
test('terminal parser rejects ambiguous and failed results',()=>{assert.equal(countedResult('OK a\nALL OK (1)','english-counted'),1);for(const s of ['OK a','OK a\nALLE OK\nALLE OK','OK a\nFAIL x\nALLE OK','OK a\nFEHLER 1\nALLE OK'])assert.throws(()=>countedResult(s,'german'));assert.throws(()=>countedResult('OK a\nALL OK (2)','english-counted'));});
test('actual assertion failure rejected',()=>{const f=fixture();f.row('stats-battery').assertions.failed=1;assert.throws(()=>f.run(),/Failed/);});
test('timeout cannot be interpreted as count change',()=>{const f=fixture();f.row('stats-battery').status='RESULT_TIMEOUT';assert.throws(()=>f.run(),/pure count/);});
test('missing and duplicate reports rejected',()=>{const f=fixture();f.r.cases.pop();assert.throws(()=>f.run(),/coverage/);const g=fixture();g.r.cases[0]=g.r.cases[1];assert.throws(()=>g.run(),/coverage/);});
test('individual report mismatch rejected',()=>{const f=fixture();assert.throws(()=>f.run({},()=>({})),/Individual/);});
test('wrong source, wrong exit and cleanup failure rejected',()=>{const f=fixture();assert.throws(()=>f.run({sourceSha:'other'}),/reference run/);assert.throws(()=>f.run({exitCode:1}),/runner result/);f.r.cleanupError='failed';assert.throws(()=>f.run(),/reference run/);});
test('special format change requires adapter review',()=>{const f=fixture();f.row('edge').assertions.ok++;assert.throws(()=>f.run(),/adapter review/);});
test('font, resource and diagnostics failures rejected',()=>{const f=fixture();f.row('stats-battery').requestErrors=['blocked'];assert.throws(()=>f.run(),/Browser/);const g=fixture();g.row('flow-3d').layoutDiagnostics.complete=false;assert.throws(()=>g.run(),/diagnostics/);const h=fixture();h.row('stats-battery').screenshotError='failure';assert.throws(()=>h.run(),/Browser/);});
test('unused approval and invalid CLI rejected',()=>{const f=fixture();assert.throws(()=>f.run({allowDecrease:['stats-battery']}),/Unused/);assert.deepEqual(parseArgs(['--dry-run','--allow-decrease=stats-battery']),{dryRun:true,allowDecrease:['stats-battery'],pages:[]});for(const args of [['--all'],['--dry-run','--dry-run'],['--allow-decrease='],['--allow-decrease=x','--allow-decrease=x']])assert.throws(()=>parseArgs(args));});

function subset(f,pages){
  const {ids}=selectPages(f.m,pages);
  f.r.cases=f.r.cases.filter(x=>ids.includes(x.id));
  f.r.selection=ids;f.r.expected=ids.length;
}
test('exact selected page updates only its count and all aggregates',()=>{
  const f=fixture({oldBattery:true});f.count('stats-battery',13);subset(f,['stats-battery']);
  assert.deepEqual(f.run({pages:['stats-battery']}).manifest,current);
});
test('multiple pages including calendar-independent flow-3d',()=>{
  const f=fixture();f.count('stats-battery',14);f.count('flow-3d',80);subset(f,['stats-battery','flow-3d']);
  const p=f.run({pages:['stats-battery','flow-3d']});assert.equal(p.manifest.nominalChecks,1882);assert.equal(p.changes.length,2);
  assert.deepEqual(p.manifest.cases.find(c=>c.id==='stats-grid2'),current.cases.find(c=>c.id==='stats-grid2'));
});
test('exact names include all scenarios of one HTML page without prefix matches',()=>{
  const m={cases:[c('stats-grid2',15),c('stats-grid2cost',3),c('multi-ac',2,{path:'test/multi.html'}),c('multi-dc',2,{path:'test/multi.html'})]};
  assert.deepEqual(selectPages(m,['stats-grid2']),{ids:['stats-grid2'],runnerArgs:['stats-grid2.html']});
  assert.deepEqual(selectPages(m,['multi']).ids,['multi-ac','multi-dc']);
  for(const pages of [['stats-grid'],['unknown'],[''],['../stats-grid2'],['stats-grid2','stats-grid2.html']])assert.throws(()=>selectPages(m,pages));
});
test('partial evidence may not masquerade as full or different selection',()=>{
  const f=fixture();subset(f,['stats-battery']);assert.throws(()=>f.run(),/coverage/);assert.throws(()=>f.run({pages:['flow-3d']}),/coverage/);
});
test('partial decrease needs explicit selected scenario approval',()=>{
  const f=fixture();f.count('stats-battery',12);subset(f,['stats-battery']);
  assert.throws(()=>f.run({pages:['stats-battery']}),/Decrease/);
  assert.equal(f.run({pages:['stats-battery'],allowDecrease:['stats-battery']}).manifest.nominalChecks,1878);
  assert.throws(()=>f.run({pages:['stats-battery'],allowDecrease:['flow-3d']}),/Unknown/);
});
test('CI gives exact count-only hint and explicit decrease guidance',()=>{
  const f=fixture({oldBattery:true}),c=f.m.cases.find(c=>c.id==='stats-battery');f.count('stats-battery',13);
  assert.equal(countChangeHint(c,f.row(c.id),'inter'),'Sollzahl geändert: stats-battery 8 → 13, zum Übernehmen: node tools/browser-ci/update-manifest.mjs stats-battery');
  f.count(c.id,7);assert.match(countChangeHint(c,f.row(c.id),'inter'),/--allow-decrease=stats-battery$/);
  assert.equal(countChangeHint(c,f.row(c.id),'system'),null);
});
test('CI never suggests updating on true errors or incomplete evidence',()=>{
  const f=fixture({oldBattery:true}),c=f.m.cases.find(c=>c.id==='stats-battery');f.count(c.id,13);
  const x=f.row(c.id);
  for(const patch of [{status:'RESULT_TIMEOUT'},{error:'failure'},{requestErrors:['blocked']},{traceError:'failure'},{screenshotError:'failure'},{assertions:{ok:13,failed:1}},{resultText:'OK only'},{fontRegistration:{check:false}},{status:'ASSERTION_FAILURE'}])assert.equal(countChangeHint(c,{...x,...patch},'inter'),null);
  const g=fixture(),fc=g.m.cases.find(c=>c.id==='flow-3d');g.count(fc.id,79);g.row(fc.id).layoutDiagnostics.complete=false;assert.equal(countChangeHint(fc,g.row(fc.id),'inter'),null);
  const cc=g.m.cases.find(c=>c.id==='stats-history');g.count(cc.id,34);assert.match(countChangeHint(cc,g.row(cc.id),'inter'),/Kalenderabhängigkeit manuell prüfen/);
});
test('CLI accepts Flo exact page names mixed with options',()=>{assert.deepEqual(parseArgs(['stats-battery','flow-3d','--dry-run']),{dryRun:true,allowDecrease:[],pages:['stats-battery','flow-3d']});});

// Both fixed-time smoke scenarios share one HTML page and may not be recounted.
function fixedClockFixture(){
  const page='test/stats-charts.html';
  const dateCases=[
    c('stats-charts',5,{path:page,query:'',timeoutMs:120000,resultFormat:'smoke-i2',fixedTime:'2026-06-15T10:00:00.000Z'}),
    c('stats-charts-night',3,{path:page,query:'',timeoutMs:60000,resultFormat:'smoke-i2',fixedTime:'2026-06-15T01:00:00.000Z'})
  ];
  const ids=dateCases.map(x=>x.id);
  const manifest={schema:3,nodeTests:58,cases:dateCases,shards:[{id:'S3',caseIds:ids,scenarios:2,nominalChecks:8}],fullParts:[{id:'S3-4',group:'S3',caseIds:ids,nominalChecks:8,timeoutMs:180000,planningMs:260000}],nominalChecks:8};
  const rows=dateCases.map(x=>({id:x.id,path:x.path,query:x.query,timeoutMs:x.timeoutMs,fixedTime:x.fixedTime,expectedAssertions:x.expectedAssertions,browserClock:{year:2026,month:6,day:15,zone:'Europe/Berlin',iso:x.fixedTime},status:'PASS',pageErrors:[],requestErrors:[],durationMs:10,fontRegistration:{status:'loaded',check:true},assertions:{ok:x.expectedAssertions,failed:0},evaluations:Array.from({length:x.expectedAssertions},()=>({ok:true}))}));
  const report={schema:1,sourceSha,fontMode:'inter',retries:0,finishedAt:'2026-12-18T07:30:00Z',expected:2,selection:ids,cases:rows,passed:2,success:true};
  const run=()=>updateCounts(manifest,report,id=>structuredClone(rows.find(x=>x.id===id)),{sourceSha,exitCode:report.success?0:1,pages:['stats-charts']});
  return {manifest,rows,report,run};
}
test('stats-charts selection preserves both fixed clocks and strict smoke counts',()=>{
  const f=fixedClockFixture();
  assert.deepEqual(selectPages(f.manifest,['stats-charts']),{ids:['stats-charts','stats-charts-night'],runnerArgs:['stats-charts.html']});
  const p=f.run();assert.deepEqual(p.changes,[]);assert.deepEqual(p.manifest,f.manifest);
});
test('fixed-time smoke count changes and functional failures cannot update the manifest',()=>{
  const f=fixedClockFixture(),night=f.rows[1],spec=f.manifest.cases[1];
  night.assertions.ok=4;night.evaluations.push({ok:true});
  assert.equal(countChangeHint(spec,night,'inter'),null);
  assert.throws(()=>f.run(),/Special result requires adapter review/);
  const g=fixedClockFixture();g.rows[1].assertions.failed=1;g.rows[1].assertions.ok=2;g.rows[1].status='ASSERTION_FAILURE';g.report.passed=1;g.report.success=false;
  assert.equal(countChangeHint(g.manifest.cases[1],g.rows[1],'inter'),null);
  assert.throws(()=>g.run(),/Failed or missing assertions/);
});

// Local Chrome is an explicit path, not a way to relax the strict CI runner.
test('maintenance keeps the Playwright browser by default',()=>{
  assert.equal(maintenanceChrome({}),undefined);
  assert.equal(maintenanceChrome({CHROME:'',GITHUB_ACTIONS:'true'}),undefined);
});
test('maintenance accepts an absolute executable path only in local mode',()=>{
  assert.equal(maintenanceChrome({CHROME:process.execPath}),process.execPath);
  assert.throws(()=>maintenanceChrome({CHROME:process.execPath,GITHUB_ACTIONS:'true'}),/manual only/);
});
test('maintenance rejects other runner overrides even with a valid Chrome path',()=>{
  for(const key of ['PLAYWRIGHT','PORT','TO','EC_SOURCE_DIR','EC_EVIDENCE_DIR','EC_INTER_FONT']){
    assert.throws(()=>maintenanceChrome({CHROME:process.execPath,[key]:'custom'}),new RegExp(key));
  }
});
test('maintenance rejects relative paths, directories and missing executables',()=>{
  const dir=fs.mkdtempSync(join(tmpdir(),'ec-chrome-path-'));
  try{
    assert.throws(()=>maintenanceChrome({CHROME:'chrome'}),/absolute path/);
    assert.throws(()=>maintenanceChrome({CHROME:'   '}),/absolute path/);
    assert.throws(()=>maintenanceChrome({CHROME:dir}),/existing executable file/);
    assert.throws(()=>maintenanceChrome({CHROME:join(dir,'missing')}),/existing executable file/);
  }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('maintenance preserves an executable path with spaces and rejects non-executable files on POSIX',()=>{
  const dir=fs.mkdtempSync(join(tmpdir(),'ec chrome path ')),file=join(dir,'Chrome Browser.exe');
  try{
    fs.writeFileSync(file,'path validation only; this fixture is never executed',{mode:0o700});
    assert.equal(maintenanceChrome({CHROME:file}),file);
    if(process.platform!=='win32'&&process.getuid?.()!==0){
      fs.chmodSync(file,0o600);
      assert.throws(()=>maintenanceChrome({CHROME:file}),/existing executable file/);
    }
  }finally{fs.rmSync(dir,{recursive:true,force:true});}
});

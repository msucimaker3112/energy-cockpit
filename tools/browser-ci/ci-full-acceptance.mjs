// Alle Nachweise unabhängig von den Exitcodes der Prüfjobs zusammenführen.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { inventory, sameInventory } from './ci-inventory.mjs';
const [manifestPath,root,out,source]=process.argv.slice(2);
const m=JSON.parse(fs.readFileSync(manifestPath,'utf8'));
const expectedInventory=inventory(source,m),sourceSha=expectedInventory.sourceSha;
const errors=[],parts=[],seen=new Set(),groups=new Map();
const check=(v,msg)=>{if(!v)throw Error(msg);};
const hash=b=>createHash('sha256').update(b).digest('hex');
const sort=a=>JSON.stringify([...a].sort());
const list=(dir,prefix='')=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(x=>{const rel=prefix+x.name;check(!x.isSymbolicLink(),'Unexpected symlink '+rel);return x.isDirectory()?list(path.join(dir,x.name),rel+'/'):[rel];});
const advisory={id:'system',caseIds:m.fontPolicy.systemCases,nominalChecks:m.cases.filter(c=>m.fontPolicy.systemCases.includes(c.id)).reduce((n,c)=>n+c.expectedAssertions,0)};
const allParts=[...m.fullParts,advisory];
const artifact=p=>'browser-ci-'+p.id+'-'+process.env.GITHUB_RUN_ID+'-attempt-'+process.env.GITHUB_RUN_ATTEMPT;
const expectedHashLines=expectedInventory.originals.map(f=>f.sha256+'  '+f.path);
const expectedHashLogs=expectedInventory.originals.map(f=>f.path+': OK');
let dist=null,nodeSuites=0,system=null;
for(const p of allParts){
  const isSystem=p.id==='system',font=isSystem?'system':'inter';
  const dir=path.join(root,artifact(p)),read=n=>fs.readFileSync(path.join(dir,n)),json=n=>JSON.parse(read(n).toString('utf8')),lines=n=>read(n).toString('utf8').trimEnd().split('\n');
  try{
    const files=list(dir),sums=new Map();
    for(const l of lines('SHA256SUMS')){
      const x=/^([a-f0-9]{64})  \.\/(.+)$/.exec(l);
      check(x&&files.includes(x[2])&&!sums.has(x[2]),'Malformed/duplicate checksum');
      sums.set(x[2],x[1]);
    }
    check(sort([...sums.keys()])===sort(files.filter(x=>x!=='SHA256SUMS')),'Checksum coverage');
    for(const [n,h] of sums)check(hash(read(n))===h,'Checksum mismatch '+n);
    const r=json('browser-report.json'),s=json('ci-summary.json'),inv=json('inventory-report.json');
    check(r.sourceSha===sourceSha&&r.harnessSha===process.env.GITHUB_SHA&&r.runId===process.env.GITHUB_RUN_ID&&r.attempt===process.env.GITHUB_RUN_ATTEMPT&&r.fontMode===font&&r.retries===0&&!r.harnessError&&!r.cleanupError,'Run identity or failure');
    check(s.profile===font&&s.invalid===0&&sort(s.selection)===sort(p.caseIds),'Part summary');
    check(r.cases.length===p.caseIds.length&&sort(r.cases.map(c=>c.id))===sort(p.caseIds)&&sort(r.selection)===sort(p.caseIds),'Case coverage');
    check(inv.sourceSha===sourceSha&&inv.fontMode===font&&sort(inv.selected)===sort(p.caseIds)&&sameInventory(inv.files,expectedInventory.files),'Inventory');
    check(read('source-status.txt').length===0&&read('source-diff.patch').length===0,'Dirty source');
    check(sort(lines('original-sha256.txt'))===sort(expectedHashLines),'Original hash list');
    for(const stage of ['preflight','postflight'])check(sort(lines('original-'+stage+'.log'))===sort(expectedHashLogs),'Original hash result '+stage);
    let actual=0,passed=0,failed=0,passCases=0;
    for(const x of r.cases){
      const c=m.cases.find(c=>c.id===x.id);check(c&&(isSystem||!seen.has(x.id)),'Duplicate case '+x.id);
      check(JSON.stringify(x)===JSON.stringify(json(x.id+'-report.json')),'Individual evidence '+x.id);
      check(c.fixedTime?(x.fixedTime===c.fixedTime&&x.browserClock?.iso===c.fixedTime):x.fixedTime===undefined,'Clock evidence '+x.id);
      const month=x.browserClock?.month,day=x.browserClock?.day;
      check(Number.isInteger(month)&&month>=1&&month<=12&&Number.isInteger(day)&&day>=1&&day<=31,'Calendar '+x.id);
      const n=(c.monthAssertions?c.monthAssertions[month-1]:(month===1?c.januaryAssertions:c.expectedAssertions))+(day===1?(c.firstDayAdjustment??0):0);
      check(Number.isInteger(n)&&n>0&&x.path===c.path&&x.query===c.query&&x.timeoutMs===c.timeoutMs&&x.expectedAssertions===n&&Number.isInteger(x.assertions?.ok)&&Number.isInteger(x.assertions?.failed)&&x.assertions.ok>=0&&x.assertions.failed>=0&&x.assertions.ok+x.assertions.failed===n&&!x.pageErrors?.length&&!x.requestErrors?.length&&!x.error&&!x.traceError&&!x.closeError&&!x.diagnosticsTruncated,'Case integrity or count '+x.id);
      check(x.status===(x.assertions.failed?'ASSERTION_FAILURE':'PASS')&&(isSystem||x.assertions.failed===0),'Case failed '+x.id);
      if(!isSystem)check(x.fontRegistration?.status==='loaded'&&x.fontRegistration.check===true,'Inter missing '+x.id);
      else check(x.fontRegistration?.status==='system-profile','System profile mismatch '+x.id);
      if(!['german','english-counted'].includes(c.resultFormat))check(x.evaluations?.length===n&&x.evaluations.filter(v=>v.ok===true).length===x.assertions.ok,'Adapter count '+x.id);
      if(x.id==='flow-3d')check(x.fontDiagnostics?.complete&&x.layoutDiagnostics?.complete,'Flow font/layout evidence');
      if(['stats-fit','stats-textsize'].includes(x.id))check(x.fitDiagnostics?.complete,'Stats font evidence');
      if(!isSystem)seen.add(x.id);
      actual+=n;passed+=x.assertions.ok;failed+=x.assertions.failed;if(x.status==='PASS')passCases++;
    }
    check(s.expected===actual&&s.ok===passed&&s.failed===failed&&s.actualPassCases===passCases&&r.success===(failed===0)&&s.reportedSuccess===r.success,'Actual count or reported status');
    const exits=lines('exit-codes.tsv');
    const expectedExits=['build\t0','syntax\t0','browser\t'+(failed?1:0),'source-and-evidence\t0',...(p.id==='S1-1'?['node-tests\t0','node-count\t0']:[])];
    check(sort(exits)===sort(expectedExits),'Exit codes');
    if(p.id==='S1-1'){const n=json('node-count.log');check(n.tests===m.nodeTests&&n.pass===m.nodeTests&&n.fail===0&&n.cancelled===0&&n.skipped===0&&n.todo===0,'Node count');nodeSuites++;}
    const dh=hash(read('dist-sha256.txt'));if(dist===null)dist=dh;else check(dist===dh,'Dist differs across jobs');
    if(isSystem){system={ok:true,advisory:true,scenarios:p.caseIds.length,actual,passed,failed,hashes:sums.size};}
    else{
      const g=groups.get(p.group)||{group:p.group,scenarios:0,nominal:0,actual:0};g.scenarios+=p.caseIds.length;g.nominal+=p.nominalChecks;g.actual+=actual;groups.set(p.group,g);
      parts.push({id:p.id,ok:true,scenarios:p.caseIds.length,nominal:p.nominalChecks,actual,hashes:sums.size});
    }
  }catch(e){errors.push(p.id+': '+String(e));if(isSystem)system={ok:false,advisory:true};else parts.push({id:p.id,ok:false});}
}
const dirs=fs.existsSync(root)?fs.readdirSync(root):[];
if(sort(dirs)!==sort(allParts.map(artifact)))errors.push('Artifact set mismatch');
if(seen.size!==m.cases.length||nodeSuites!==1||groups.size!==m.shards.length||parts.length!==m.fullParts.length||parts.reduce((n,p)=>n+(p.nominal||0),0)!==m.nominalChecks||m.shards.some(g=>groups.get(g.id)?.nominal!==g.nominalChecks||groups.get(g.id)?.scenarios!==g.caseIds.length)||!system?.ok)errors.push('Global coverage mismatch');
const report={schema:1,sourceSha,harnessSha:process.env.GITHUB_SHA,runId:process.env.GITHUB_RUN_ID,attempt:process.env.GITHUB_RUN_ATTEMPT,profile:'inter',nominal:m.nominalChecks,actual:parts.reduce((n,p)=>n+(p.actual||0),0),uniqueScenarios:seen.size,nodeTests:nodeSuites===1?m.nodeTests:0,groups:[...groups.values()],parts,system,errors,success:errors.length===0};
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,'full-acceptance.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));if(!report.success)process.exitCode=1;

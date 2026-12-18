// Nachweise unabhängig vom Browser-Exitcode prüfen.
import fs from 'node:fs';
import path from 'node:path';
import { inventory, sameInventory } from './ci-inventory.mjs';
const [manifestPath,output,mode,source]=process.argv.slice(2);
const m=JSON.parse(fs.readFileSync(manifestPath,'utf8'));
const expectedInventory=inventory(source,m);
const get=n=>JSON.parse(fs.readFileSync(path.join(output,n),'utf8'));
const r=get('browser-report.json'),inv=get('inventory-report.json');
const expectedIds=mode.startsWith('--part=')?m.fullParts.find(p=>p.id===mode.slice(7))?.caseIds:mode==='--all'?m.cases.map(c=>c.id):mode==='--system'?m.fontPolicy.systemCases:mode.startsWith('--shard=')?m.shards.find(s=>s.id===mode.slice(8))?.caseIds:null;
if(!expectedIds?.length)throw Error('Unknown or empty expected selection');
const selected=m.cases.filter(c=>expectedIds.includes(c.id)),font=mode==='--system'?'system':'inter';
if(r.sourceSha!==expectedInventory.sourceSha||r.harnessSha!==process.env.GITHUB_SHA||String(r.runId)!==process.env.GITHUB_RUN_ID||String(r.attempt)!==process.env.GITHUB_RUN_ATTEMPT||r.fontMode!==font||r.retries!==0||r.expected!==selected.length||r.cases.length!==selected.length||inv.sourceSha!==expectedInventory.sourceSha||inv.fontMode!==font||!sameInventory(inv.files,expectedInventory.files))throw Error('Manifest, source or run identity mismatch');
const sorted=a=>JSON.stringify([...a].sort());
if(sorted(r.selection)!==sorted(expectedIds)||sorted(inv.selected)!==sorted(expectedIds))throw Error('Selection mismatch');
let ok=0,failed=0,expected=0,invalid=0;
for(let i=0;i<selected.length;i++){
 const c=selected[i],x=r.cases[i],single=get(c.id+'-report.json');
 if(c.fixedTime?(x.fixedTime!==c.fixedTime||x.browserClock?.iso!==c.fixedTime):x.fixedTime!==undefined)throw Error('Clock evidence mismatch: '+c.id);
 const month=x.browserClock?.month,day=x.browserClock?.day;
 const n=(c.monthAssertions?c.monthAssertions[month-1]:(month===1?c.januaryAssertions:c.expectedAssertions))+(day===1?(c.firstDayAdjustment??0):0);
 if(x.id!==c.id||x.path!==c.path||x.query!==c.query||JSON.stringify(single)!==JSON.stringify(x))throw Error('Case identity or individual evidence mismatch: '+c.id);
 if(!Number.isInteger(month)||month<1||month>12||!Number.isInteger(day)||day<1||day>31||!Number.isInteger(n)||n<=0)throw Error('Missing calendar evidence: '+c.id);
 expected+=n;
 if(!x.assertions||x.expectedAssertions!==n||x.assertions.ok+x.assertions.failed!==n){invalid++;continue;}
 ok+=x.assertions.ok;failed+=x.assertions.failed;
 if(c.resultFormat!=='german'&&c.resultFormat!=='english-counted'&&(!Array.isArray(x.evaluations)||x.evaluations.length!==n||x.evaluations.filter(v=>v.ok===true).length!==x.assertions.ok))invalid++;
 if(font==='inter'&&(!x.fontRegistration?.check||x.fontRegistration.status!=='loaded'))invalid++;
 if(c.id==='flow-3d'&&(!x.fontDiagnostics?.complete||!x.layoutDiagnostics?.complete))invalid++;
 if(['stats-fit','stats-textsize'].includes(c.id)&&!x.fitDiagnostics?.complete)invalid++;
 if(x.pageErrors?.length||x.requestErrors?.length||x.error||x.traceError||x.closeError||x.diagnosticsTruncated||!['PASS','ASSERTION_FAILURE'].includes(x.status)||((x.status==='PASS')!==(x.assertions.failed===0)))invalid++;
}
const summary={profile:font,selection:expectedIds,expected,ok,failed,invalid,reportedSuccess:r.success,actualPassCases:r.cases.filter(x=>x.status==='PASS').length,upstreamSelectorCount:inv.selectorCount,excludedByUpstream:inv.files.filter(x=>!x.upstreamSelector).map(x=>x.path)};
fs.writeFileSync(path.join(output,'ci-summary.json'),JSON.stringify(summary,null,2)+'\n');
console.log(JSON.stringify(summary,null,2));
if(r.harnessError||r.cleanupError||invalid||ok+failed!==expected||r.success!==(!r.harnessError&&!r.cleanupError&&summary.actualPassCases===selected.length))throw Error('Incomplete or inconsistent evidence');
// Functional failures are carried by the runner's raw exit code; the independent evidence gate never hides them.

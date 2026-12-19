// Verifiziert die Hybrid-Nachweise unabhängig vom Browser-Job, ohne Tests zu wiederholen.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const [evidence, source, out] = process.argv.slice(2);
if (!evidence || !source || !out) throw Error('Usage: native-hybrid-acceptance.mjs EVIDENCE SOURCE OUT');
const spec = JSON.parse(fs.readFileSync(new URL('./native-hybrid-manifest.json', import.meta.url), 'utf8'));
const git = (...args) => execFileSync('git', ['-C', source, ...args], {encoding:'utf8'});
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const ensure = (ok, msg) => {if (!ok) throw Error(msg);};
const sameSet = (a,b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());
const bytes = name => fs.readFileSync(path.join(evidence,name));
const lines = name => bytes(name).toString('utf8').trimEnd().split('\n');
const sourceSha = git('rev-parse','HEAD').trim();
const result = {schema:1,sourceSha,runId:process.env.GITHUB_RUN_ID,attempt:process.env.GITHUB_RUN_ATTEMPT,checks:0,cases:[],errors:[],success:false};
try {
  ensure(sourceSha===process.env.GITHUB_SHA && !git('status','--porcelain').trim(), 'Wrong or dirty checkout');
  const files=fs.readdirSync(evidence,{withFileTypes:true});
  ensure(files.every(f=>f.isFile()&&!f.isSymbolicLink()),'Unexpected nonregular evidence');
  const sums=new Map();
  for(const l of lines('SHA256SUMS')){
    const m=/^([a-f0-9]{64})  \.\/([^/]+)$/.exec(l);
    ensure(m&&!sums.has(m[2]),'Malformed checksum '+l);
    sums.set(m[2],m[1]);
  }
  ensure(sameSet([...sums.keys()],files.map(f=>f.name).filter(n=>n!=='SHA256SUMS')),'Checksum coverage');
  for(const [name,digest] of sums)ensure(sha(bytes(name))===digest,'Checksum mismatch '+name);
  const sourcePaths=git('ls-files','-z','--','.github/workflows/browser-ci.yml','src','test','tools','dist','package.json').split('\0').filter(Boolean);
  ensure(sourcePaths.includes(spec.fixture)&&sourcePaths.includes('tools/browser-ci/native-hybrid-tests.mjs'),'Missing native fixture/runner');
  const expected=sourcePaths.map(f=>sha(fs.readFileSync(path.join(source,f)))+'  '+f);
  ensure(sameSet(lines('source-sha256.txt'),expected),'Source hash list mismatch');
  ensure(sameSet(lines('source-integrity.log'),sourcePaths.map(f=>f+': OK')),'Source integrity mismatch');
  ensure(bytes('source-status.txt').length===0,'Dirty native source');
  ensure(bytes('head.txt').toString('utf8').trim()===sourceSha,'Wrong source head');
  ensure(sameSet(lines('manifest.txt'),['source_sha='+sourceSha,'run_id='+result.runId,'attempt='+result.attempt]),'Manifest mismatch');
  const r=JSON.parse(bytes('native-hybrid-report.json'));
  ensure(r.sourceSha===sourceSha&&r.runId===result.runId&&r.attempt===result.attempt,'Run identity');
  ensure(r.checks===spec.checks&&r.failed===0&&Array.isArray(r.cases)&&sameSet(r.cases.map(c=>c.id),Object.keys(spec.cases)),'Report count or case coverage');
  ensure(Object.values(spec.cases).reduce((a,b)=>a+b,0)===spec.checks,'Invalid expected count');
  for(const c of r.cases){
    ensure(Array.isArray(c.checks)&&c.checks.length===spec.cases[c.id]&&c.checks.every(v=>v.ok===true&&typeof v.name==='string'&&v.name.length>0)&&!(c.errors||[]).length,'Case failed or incomplete '+c.id);
    ensure(new Set(c.checks.map(v=>v.name)).size===c.checks.length,'Duplicate check '+c.id);
    if(c.id!=='legacy-gate')ensure(c.checks.some(v=>v.name==='Inter'&&v.got===true&&v.want===true),'Inter evidence '+c.id);
    result.cases.push({id:c.id,checks:c.checks.length});
    result.checks+=c.checks.length;
  }
  for(const name of ['hybrid-desktop.png','hybrid-phone.png','hybrid-3d-desktop.png','hybrid-3d-phone.png']){
    const b=bytes(name);
    ensure(b.length>100&&b.subarray(0,8).toString('hex')==='89504e470d0a1a0a','Invalid screenshot '+name);
  }
  ensure(result.checks===spec.checks,'Total count');
  result.success=true;
}catch(e){result.errors.push(String(e));}
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,'native-hybrid-acceptance.json'),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result,null,2));
if(!result.success)process.exitCode=1;

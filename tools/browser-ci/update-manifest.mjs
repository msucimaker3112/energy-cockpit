// Separate maintenance command. Normal browser CI remains strict.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, isAbsolute, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { inventory, sameInventory } from './ci-inventory.mjs';

const requireThat=(ok,message)=>{if(!ok)throw Error(message);};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const sorted=a=>[...a].sort();
const equalIds=(a,b)=>Array.isArray(a)&&same(sorted(a),sorted(b));
const positive=n=>Number.isSafeInteger(n)&&n>0;
const readJSON=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const countedFormats=new Set(['german','english-counted']);
const calendarDependent=c=>c.expectedAssertions!==c.januaryAssertions||c.monthAssertions!==undefined||c.firstDayAdjustment!==undefined;
function expectedAt(c,clock){
  const {year,month,day}=clock||{};
  requireThat(Number.isInteger(year)&&year>=1970&&Number.isInteger(month)&&month>=1&&month<=12&&Number.isInteger(day)&&day>=1&&day<=new Date(Date.UTC(year,month,0)).getUTCDate()&&clock.zone==='Europe/Berlin','Invalid browser clock: '+c.id);
  const n=(c.monthAssertions?c.monthAssertions[month-1]:(month===1?c.januaryAssertions:c.expectedAssertions))+(day===1?(c.firstDayAdjustment??0):0);
  requireThat(positive(n),'Invalid calendar expectation: '+c.id);
  return n;
}
export function countedResult(text,format){
  requireThat(typeof text==='string'&&countedFormats.has(format),'Unsupported counted result');
  const lines=text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  const english=format==='english-counted';
  const good=lines.filter(x=>english?/^ALL OK \(\d+\)$/.test(x):x==='ALLE OK');
  const bad=lines.filter(x=>/^(?:FAIL(?:=|\s|$)|FEHLER(?:\s|$)|\d+\s+FEHLER$)/.test(x));
  const n=lines.filter(x=>/^OK\s+\S/.test(x)).length;
  requireThat(good.length===1&&bad.length===0&&positive(n),'Missing or unsuccessful terminal result');
  if(english)requireThat(Number(good[0].match(/\((\d+)\)$/)[1])===n,'English terminal count mismatch');
  return n;
}
// Exact HTML page names, not prefixes: all scenarios of that page are included.
export function selectPages(manifest,pages=[]){
  const files=pages.map(p=>p.endsWith('.html')?p:p+'.html');
  requireThat(new Set(files).size===files.length,'Duplicate page selection');
  requireThat(files.every(p=>/^[a-zA-Z0-9_-]+\.html$/.test(p)&&manifest.cases.some(c=>c.path==='test/'+p)),'Unknown or invalid page');
  const ids=manifest.cases.filter(c=>!files.length||files.includes(c.path.split('/').pop())).map(c=>c.id);
  requireThat(ids.length>0&&new Set(ids).size===ids.length,'Empty or duplicate scenario selection');
  return {ids,runnerArgs:files.length?files:['--all']};
}
// Only a fully observed count-only mismatch may generate an actionable CI hint.
export function countChangeHint(c,row,fontMode){
  try{
    if(fontMode!=='inter'||!countedFormats.has(c.resultFormat)||row.status!=='INVALID_RESULT'||row.path!==c.path||row.query!==c.query||row.timeoutMs!==c.timeoutMs)return null;
    if(!Array.isArray(row.pageErrors)||row.pageErrors.length||!Array.isArray(row.requestErrors)||row.requestErrors.length||row.error||row.traceError||row.closeError||row.screenshotError||row.diagnosticsTruncated||row.fontRegistration?.status!=='loaded'||row.fontRegistration?.check!==true||!Number.isFinite(row.durationMs)||row.durationMs<0)return null;
    if(c.id==='flow-3d'&&(!row.fontDiagnostics?.complete||!row.layoutDiagnostics?.complete))return null;
    if(['stats-fit','stats-textsize'].includes(c.id)&&!row.fitDiagnostics?.complete)return null;
    const before=expectedAt(c,row.browserClock),after=countedResult(row.resultText,c.resultFormat);
    if(row.expectedAssertions!==before||row.assertions?.failed!==0||row.assertions?.ok!==after||before===after)return null;
    const page=/^test\/([a-zA-Z0-9_-]+)\.html$/.exec(c.path)?.[1];
    if(!page||!/^[a-zA-Z0-9_-]+$/.test(c.id))return null;
    const prefix='Sollzahl geändert: '+c.id+' '+before+' → '+after;
    if(calendarDependent(c))return prefix+'; Kalenderabhängigkeit manuell prüfen.';
    if(after<before)return prefix+'; nur bei beabsichtigter Verringerung: node tools/browser-ci/update-manifest.mjs '+page+' --allow-decrease='+c.id;
    return prefix+', zum Übernehmen: node tools/browser-ci/update-manifest.mjs '+page;
  }catch{return null;}
}
export function updateCounts(manifest,report,readSingle,{sourceSha,allowDecrease=[],exitCode,pages=[]}={}){
  const next=structuredClone(manifest);
  const ids=manifest.cases.map(c=>c.id);
  requireThat(ids.length>0&&new Set(ids).size===ids.length,'Invalid manifest scenarios');
  requireThat(report.schema===1&&report.sourceSha===sourceSha&&report.fontMode==='inter'&&report.retries===0&&typeof report.finishedAt==='string'&&Number.isFinite(Date.parse(report.finishedAt))&&!report.harnessError&&!report.cleanupError,'Invalid or unfinished reference run');
  const selected=selectPages(manifest,pages).ids;
  requireThat(report.expected===selected.length&&equalIds(report.selection,selected)&&Array.isArray(report.cases)&&equalIds(report.cases.map(x=>x.id),selected),'Incomplete or duplicate scenario coverage');
  requireThat(new Set(allowDecrease).size===allowDecrease.length&&allowDecrease.every(id=>selected.includes(id)),'Unknown or duplicate decrease approval');
  const used=new Set(),changes=[];
  let pass=0;
  for(const c of manifest.cases.filter(c=>selected.includes(c.id))){
    const row=report.cases.find(x=>x.id===c.id),n=expectedAt(c,row.browserClock);
    requireThat(same(row,readSingle(c.id))&&row.path===c.path&&row.query===c.query&&row.timeoutMs===c.timeoutMs&&row.expectedAssertions===n,'Individual evidence mismatch: '+c.id);
    requireThat(Array.isArray(row.pageErrors)&&!row.pageErrors.length&&Array.isArray(row.requestErrors)&&!row.requestErrors.length&&!row.error&&!row.traceError&&!row.closeError&&!row.screenshotError&&!row.diagnosticsTruncated&&row.fontRegistration?.status==='loaded'&&row.fontRegistration?.check===true,'Browser or font failure: '+c.id);
    requireThat(Number.isFinite(row.durationMs)&&row.durationMs>=0&&row.assertions?.failed===0&&positive(row.assertions.ok),'Failed or missing assertions: '+c.id);
    if(c.id==='flow-3d')requireThat(row.fontDiagnostics?.complete===true&&row.layoutDiagnostics?.complete===true,'Missing flow diagnostics');
    if(['stats-fit','stats-textsize'].includes(c.id))requireThat(row.fitDiagnostics?.complete===true,'Missing stats diagnostics: '+c.id);
    const actual=row.assertions.ok;
    if(countedFormats.has(c.resultFormat)){
      requireThat(countedResult(row.resultText,c.resultFormat)===actual,'Result count mismatch: '+c.id);
      requireThat(row.status===(actual===n?'PASS':'INVALID_RESULT'),'Not a pure count difference: '+c.id);
    }else{
      requireThat(row.status==='PASS'&&actual===n&&Array.isArray(row.evaluations)&&row.evaluations.length===n&&row.evaluations.every(x=>x.ok===true),'Special result requires adapter review: '+c.id);
    }
    if(row.status==='PASS')pass++;
    if(actual===n)continue;
    requireThat(countChangeHint(c,row,'inter'),'Not a pure count difference: '+c.id);
    requireThat(!calendarDependent(c),'Calendar-dependent count changed; review all variants: '+c.id);
    if(actual<n){
      requireThat(allowDecrease.includes(c.id),'Decrease requires --allow-decrease='+c.id);
      used.add(c.id);
    }
    const target=next.cases.find(x=>x.id===c.id);
    target.expectedAssertions=actual;
    target.januaryAssertions=actual;
    changes.push({id:c.id,before:c.expectedAssertions,after:actual});
  }
  requireThat(used.size===allowDecrease.length,'Unused decrease approval');
  requireThat(report.passed===pass&&report.success===(pass===selected.length)&&exitCode===(report.success?0:1),'Inconsistent runner result');
  const sum=caseIds=>caseIds.reduce((total,id)=>{
    const c=next.cases.find(x=>x.id===id);
    requireThat(c,'Unknown case in partition: '+id);
    return total+c.expectedAssertions;
  },0);
  requireThat(equalIds(next.shards.flatMap(g=>g.caseIds),ids)&&equalIds(next.fullParts.flatMap(p=>p.caseIds),ids),'Invalid partition coverage');
  for(const group of next.shards){
    requireThat(equalIds(next.fullParts.filter(p=>p.group===group.id).flatMap(p=>p.caseIds),group.caseIds),'Invalid group partition: '+group.id);
    group.scenarios=group.caseIds.length;
    group.nominalChecks=sum(group.caseIds);
  }
  for(const part of next.fullParts){
    part.nominalChecks=sum(part.caseIds);
    part.timeoutMs=part.caseIds.reduce((total,id)=>total+next.cases.find(c=>c.id===id).timeoutMs,0);
    part.planningMs=part.timeoutMs+40000*part.caseIds.length;
    requireThat(part.planningMs<=1440000,'Partition must be split explicitly: '+part.id);
  }
  next.nominalChecks=sum(ids);
  return {manifest:next,changes};
}
export function parseArgs(args){
  const result={dryRun:false,allowDecrease:[],pages:[]};
  for(const arg of args){
    if(arg==='--dry-run'&&!result.dryRun)result.dryRun=true;
    else if(/^--allow-decrease=[a-zA-Z0-9_-]+$/.test(arg))result.allowDecrease.push(arg.slice(17));
    else if(/^[a-zA-Z0-9_-]+(?:\.html)?$/.test(arg)&&!arg.startsWith('-'))result.pages.push(arg);
    else throw Error('Unknown or duplicate option: '+arg);
  }
  requireThat(new Set(result.allowDecrease).size===result.allowDecrease.length,'Duplicate decrease approval');
  return result;
}
// The only allowed manual override is an explicitly selected installed browser.
// Keep the locked Playwright runner, font, selection and all evidence checks.
export function maintenanceChrome(env=process.env){
  for(const key of ['PLAYWRIGHT','PORT','TO','EC_SOURCE_DIR','EC_EVIDENCE_DIR','EC_INTER_FONT'])requireThat(!env[key],'Unset custom browser override: '+key);
  const chrome=env.CHROME;
  if(!chrome)return undefined;
  requireThat(env.GITHUB_ACTIONS!=='true','CHROME override is manual only');
  requireThat(isAbsolute(chrome),'CHROME must be an absolute path to an installed browser executable');
  try{
    requireThat(fs.statSync(chrome).isFile(),'Not a file');
    fs.accessSync(chrome,fs.constants.X_OK);
  }catch{throw Error('CHROME must point to an existing executable file');}
  return chrome;
}
async function main(){
  const options=parseArgs(process.argv.slice(2));
  requireThat(process.env.GITHUB_ACTIONS!=='true'||options.dryRun,'Only dry-run is permitted in GitHub Actions');
  const chrome=maintenanceChrome();
  const root=fileURLToPath(new URL('../../',import.meta.url));
  const manifestPath=join(root,'tools/browser-ci/browser-test-manifest.json');
  const original=fs.readFileSync(manifestPath,'utf8'),manifest=JSON.parse(original);
  const selection=selectPages(manifest,options.pages);
  const initial=inventory(root,manifest); // Also rejects unregistered pages and dirty source.
  const evidence=fs.mkdtempSync(join(tmpdir(),'ec-manifest-update-'));
  console.log('Maintenance evidence: '+evidence);
  // Same strict reference runner. It may exit 1 only because old counts no longer match.
  const env={...process.env,EC_SOURCE_DIR:root,EC_EVIDENCE_DIR:evidence};
  if(chrome)env.CHROME=chrome;
  const browserSource=chrome?'installed-chrome':'playwright-chromium';
  console.log('Maintenance browser: '+browserSource);
  const child=spawnSync(process.execPath,[join(root,'tools/browser-tests.mjs'),...selection.runnerArgs],{cwd:root,env,stdio:'inherit'});
  requireThat(!child.error&&!child.signal&&[0,1].includes(child.status),'Reference runner failed to finish');
  const report=readJSON(join(evidence,'browser-report.json')),inv=readJSON(join(evidence,'inventory-report.json'));
  const current=inventory(root,manifest);
  requireThat(current.sourceSha===initial.sourceSha&&sameInventory(current.files,initial.files)&&sameInventory(inv.files,initial.files)&&inv.sourceSha===initial.sourceSha&&inv.fontMode==='inter'&&equalIds(inv.selected,selection.ids),'Source or inventory changed');
  requireThat(report.runId===process.env.GITHUB_RUN_ID&&report.attempt===process.env.GITHUB_RUN_ATTEMPT&&report.harnessSha===process.env.GITHUB_SHA,'Run identity mismatch');
  requireThat(typeof report.browser==='string'&&report.browser.trim(),'Missing browser version');
  const plan=updateCounts(manifest,report,id=>readJSON(join(evidence,id+'-report.json')),{sourceSha:initial.sourceSha,allowDecrease:options.allowDecrease,exitCode:child.status,pages:options.pages});
  const proposed=JSON.stringify(plan.manifest,null,2)+'\n';
  fs.writeFileSync(join(evidence,'proposed-manifest.json'),proposed,{flag:'wx'});
  fs.writeFileSync(join(evidence,'changes.json'),JSON.stringify({sourceSha:initial.sourceSha,selection:selection.ids,browserSource,browserVersion:report.browser,changes:plan.changes,nominalBefore:manifest.nominalChecks,nominalAfter:plan.manifest.nominalChecks},null,2)+'\n',{flag:'wx'});
  console.log(JSON.stringify({changes:plan.changes,nominalBefore:manifest.nominalChecks,nominalAfter:plan.manifest.nominalChecks},null,2));
  if(options.dryRun||!plan.changes.length){console.log(options.dryRun?'Dry run: no repository files written':'Manifest already current');return;}
  requireThat(fs.readFileSync(manifestPath,'utf8')===original,'Manifest changed during run');
  inventory(root,manifest);
  const tempDir=fs.mkdtempSync(join(dirname(manifestPath),'.manifest-update-'));
  const temporary=join(tempDir,'manifest.json');
  try{
    fs.writeFileSync(temporary,proposed,{flag:'wx',mode:fs.statSync(manifestPath).mode&0o777});
    fs.renameSync(temporary,manifestPath);
  }finally{fs.rmSync(tempDir,{recursive:true,force:true});}
  console.log('Manifest updated. Review git diff, commit the change, then run strict CI.');
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
  main().catch(error=>{console.error(error.message);process.exitCode=1;});
}

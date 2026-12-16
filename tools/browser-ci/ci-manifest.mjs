// Vollständige Testliste statt Auswahl nur nach Ergebnistext.
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { inventory } from './ci-inventory.mjs';
const formats=new Set(['german','english-counted','smoke-i2','edge-json','prices-json','room-json','three-lines','cascade','daily']);
export async function selectCases(source,output,args){
  const full=JSON.parse(await readFile(new URL('./browser-test-manifest.json',import.meta.url),'utf8'));
  const ids=full.cases.map(c=>c.id),assigned=full.shards.flatMap(s=>s.caseIds),parts=full.fullParts,partIds=parts.flatMap(p=>p.caseIds);
  const sorted=a=>JSON.stringify([...a].sort()),sum=a=>full.cases.filter(c=>a.includes(c.id)).reduce((n,c)=>n+c.expectedAssertions,0);
  if(!ids.length||new Set(ids).size!==ids.length||sorted(ids)!==sorted(assigned)||sorted(ids)!==sorted(partIds)||sum(ids)!==full.nominalChecks||full.files.some(f=>!full.cases.some(c=>c.path===f.path))||full.cases.some(c=>!full.files.some(f=>f.path===c.path)||!Number.isInteger(c.expectedAssertions)||c.expectedAssertions<1||!Number.isInteger(c.timeoutMs)||c.timeoutMs<1||!formats.has(c.resultFormat)))throw Error('Scenario inventory mismatch');
  if(new Set(parts.map(p=>p.id)).size!==parts.length||new Set(full.shards.map(g=>g.id)).size!==full.shards.length||full.shards.some(g=>g.scenarios!==g.caseIds.length||g.nominalChecks!==sum(g.caseIds)||sorted(parts.filter(p=>p.group===g.id).flatMap(p=>p.caseIds))!==sorted(g.caseIds))||parts.some(p=>p.nominalChecks!==sum(p.caseIds)||p.timeoutMs!==full.cases.filter(c=>p.caseIds.includes(c.id)).reduce((n,c)=>n+c.timeoutMs,0)||p.planningMs!==p.timeoutMs+40000*p.caseIds.length||p.planningMs>1440000))throw Error('Full acceptance partition mismatch');
  const fontMode=args[0]==='--system'?'system':'inter';
  if(!args.length||args.some(a=>a.startsWith('--'))&&args.length!==1)throw Error('Explicit selection required');
  let selection;
  if(args[0]==='--system')selection=full.fontPolicy.systemCases;
  else if(args[0]==='--all')selection=ids;
  else if(args[0].startsWith('--part='))selection=parts.find(p=>p.id===args[0].slice(7))?.caseIds;
  else if(args[0].startsWith('--shard='))selection=full.shards.find(s=>s.id===args[0].slice(8))?.caseIds;
  else if(args.some(a=>a.startsWith('--')))throw Error('Unknown option');
  else {if(args.some(p=>p.trim().length===0))throw Error('Empty filename prefix');if(args.some(p=>!full.cases.some(c=>c.path.split('/').pop().startsWith(p))))throw Error('Unmatched filename prefix');selection=full.cases.filter(c=>args.some(p=>c.path.split('/').pop().startsWith(p))).map(c=>c.id);}
  if(!Array.isArray(selection)||!selection.length||new Set(selection).size!==selection.length||selection.some(id=>!ids.includes(id)))throw Error('Invalid/empty selection');
  const {sourceSha,files}=inventory(source,full);
  await writeFile(resolve(output,'inventory-report.json'),JSON.stringify({sourceSha,files,selected:selection,fontMode,selectorCount:files.filter(x=>x.upstreamSelector).length},null,2)+'\n');
  let cases=full.cases.filter(c=>selection.includes(c.id));
  if(process.env.TO){const t=Number(process.env.TO);if(process.env.GITHUB_ACTIONS==='true'||!Number.isSafeInteger(t)||t<1)throw Error('TO is only allowed as a positive manual timeout override');cases=cases.map(c=>({...c,timeoutMs:t}));}
  return {...full,sourceSha,cases,fontMode,selection};
}

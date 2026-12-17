// Inventar und Prüfsummen werden aus dem tatsächlich ausgecheckten Commit ermittelt.
import { readFileSync, readdirSync, lstatSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const sorted=a=>JSON.stringify([...a].sort());
const sha=b=>createHash('sha256').update(b).digest('hex');
export function inventory(source,m){
  const git=(...args)=>execFileSync('git',['-C',source,...args],{encoding:'utf8'});
  const sourceSha=git('rev-parse','HEAD').trim();
  if((process.env.GITHUB_SHA&&sourceSha!==process.env.GITHUB_SHA)||git('status','--porcelain').trim())throw Error('Source mismatch or dirty checkout');
  const tree=new Map(git('ls-tree','-r','-z','HEAD','--','test','tools/browser-tests.mjs').split('\0').filter(Boolean).map(line=>{
    const i=line.indexOf('\t'),[mode,type,blob]=line.slice(0,i).split(' ');
    return [line.slice(i+1),{mode,type,blob}];
  }));
  const declared=m.files.map(f=>f.path);
  const tracked=[...tree.keys()].filter(p=>/^test\/[^/]+\.html$/.test(p));
  const disk=readdirSync(resolve(source,'test')).filter(p=>p.endsWith('.html')).map(p=>'test/'+p);
  if(!declared.length||new Set(declared).size!==declared.length||sorted(declared)!==sorted(tracked)||sorted(declared)!==sorted(disk))throw Error('HTML inventory mismatch: update manifest when adding or removing pages');
  const read=p=>{
    const e=tree.get(p),f=resolve(source,p);
    if(!e||e.type!=='blob'||!['100644','100755'].includes(e.mode)||!lstatSync(f).isFile())throw Error('Invalid tracked file '+p);
    const bytes=readFileSync(f),gitBlob=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
    if(gitBlob!==e.blob)throw Error('File differs from checked out commit: '+p);
    return {path:p,sha256:sha(bytes),gitBlob,ok:true,upstreamSelector:/ALLE? OK/.test(bytes.toString('utf8'))};
  };
  const files=declared.map(read),originals=[...files,read('tools/browser-tests.mjs')];
  return {sourceSha,files,originals};
}
export function sameInventory(actual,expected){
  return Array.isArray(actual)&&actual.length===expected.length&&new Set(actual.map(f=>f.path)).size===expected.length&&actual.every(f=>f.ok===true&&expected.some(x=>x.path===f.path&&x.gitBlob===f.gitBlob&&x.sha256===f.sha256&&x.upstreamSelector===f.upstreamSelector));
}

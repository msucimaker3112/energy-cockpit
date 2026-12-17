// Test-only font registration and Chromium glyph diagnostics.
import { readFile } from 'node:fs/promises';
export async function registerReferenceFont(context, mode, path) {
  if (mode === 'system') return;
  if (mode !== 'inter' || !path) throw new Error('Invalid font mode or missing local font');
  const bytes = (await readFile(path)).toString('base64');
  await context.addInitScript(base64 => {
    const face = new FontFace('Inter', Uint8Array.from(atob(base64), c => c.charCodeAt(0)), {style:'normal', weight:'100 900'});
    document.fonts.add(face);
    window.__ecInterLoad = {status:'loading'};
    face.load().then(() => {window.__ecInterLoad.status='loaded';}, e => {window.__ecInterLoad={status:'error',error:String(e)};});
  }, bytes);
}
export function attachFontDiagnostics(page, session, mode) {
  const samples=[], errors=[], pending=[];
  async function capture(sample) {
    const record={width:sample.width,textSize:sample.textSize,scheduledMs:sample.scheduledMs,startedAt:new Date().toISOString(),items:[]};
    samples.push(record);
    try {
      const current=await page.evaluate(()=>({width:parseInt(document.getElementById('host')?.style.width,10),size:document.querySelector('#host > energy-cockpit-flow-card')?._c?.text_size||'normal',fontLoad:window.__ecInterLoad||null}));
      record.current=current;
      if(current.width!==sample.width||current.size!==sample.textSize)throw new Error('Scenario changed before CDP capture');
      const {root}=await session.send('DOM.getDocument',{depth:0});
      const {nodeId:card}=await session.send('DOM.querySelector',{nodeId:root.nodeId,selector:'#host > energy-cockpit-flow-card'});
      if(!card)throw new Error('Missing card');
      const {node}=await session.send('DOM.describeNode',{nodeId:card,depth:1,pierce:true});
      const shadow=node.shadowRoots?.[0];
      if(!shadow)throw new Error('Missing shadow root');
      const {nodeIds}=await session.send('DOM.pushNodesByBackendIdsToFrontend',{backendNodeIds:[shadow.backendNodeId]});
      if(!nodeIds[0])throw new Error('Missing shadow node id');
      const targets=sample.nodes.filter(n=>['pv','pv2','grid','bat','bat2'].includes(n.key)).flatMap(n=>n.elements.filter(e=>['tag','val'].some(k=>e.className.split(/\s+/).includes(k))&&e.text).map(e=>({key:n.key,kind:e.className.split(/\s+/).includes('tag')?'tag':'val',text:e.text})));
      record.items=await Promise.all(targets.map(async t=>{
        const {nodeId}=await session.send('DOM.querySelector',{nodeId:nodeIds[0],selector:'.node[data-k="'+t.key+'"] .'+t.kind});
        if(!nodeId)throw new Error('Missing target '+t.key+'/'+t.kind);
        const {fonts}=await session.send('CSS.getPlatformFontsForNode',{nodeId});
        return {...t,fonts};
      }));
      const {nodeId:after}=await session.send('DOM.querySelector',{nodeId:root.nodeId,selector:'#host > energy-cockpit-flow-card'});
      if(after!==card)throw new Error('Scenario changed during CDP capture');
      if(!record.items.length)throw new Error('No glyph measurements');
      record.complete=true;
    } catch(e) {record.complete=false;record.error=String(e);errors.push(record.error);}
    record.finishedAt=new Date().toISOString();
  }
  return {
    enqueue(sample) {const task=capture(sample);pending.push(task);return task;},
    async finish() {
      await Promise.all(pending);
      const targets=[[320,'normal','pv'],[360,'gross','grid'],[393,'sehr_gross','grid']];
      const glyphs=(r,k)=>r.items.filter(i=>i.key===k&&i.kind==='tag').flatMap(i=>i.fonts).filter(f=>f.glyphCount>0);
      const complete=errors.length===0&&targets.every(([w,t,k])=>samples.some(r=>r.complete&&r.width===w&&r.textSize===t&&glyphs(r,k).length>0&&(mode==='system'||(r.current.fontLoad?.status==='loaded'&&glyphs(r,k).some(f=>f.isCustomFont&&/Inter/i.test(f.familyName))))));
      return {mode,complete,samples,errors};
    }
  };
}

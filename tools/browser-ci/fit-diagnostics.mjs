// Read-only geometry/glyph observation after the original terminal marker.
import { readFile } from 'node:fs/promises';
export async function registerFont(context,mode){
  if(mode==='system')return;
  if(mode!=='inter'||!process.env.EC_INTER_FONT)throw Error('Missing reference font');
  const bytes=(await readFile(process.env.EC_INTER_FONT)).toString('base64');
  await context.addInitScript(base64=>{
    const f=new FontFace('Inter',Uint8Array.from(atob(base64),c=>c.charCodeAt(0)),{style:'normal',weight:'100 900'});
    document.fonts.add(f);window.__ecInterLoad='loading';
    f.load().then(()=>window.__ecInterLoad='loaded',()=>window.__ecInterLoad='error');
  },bytes);
}
export async function captureFit(page,context,mode,expectedWidth){
  const data=await page.evaluate(()=>{
    const host=document.getElementById('host'),card=host.querySelector('energy-cockpit-stats-card'),s=card.shadowRoot,m=s.querySelector('.money'),wrap=s.querySelector('.wrap');
    const geom=e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return {text:e.textContent.trim(),clientWidth:e.clientWidth,scrollWidth:e.scrollWidth,left:r.left,right:r.right,width:r.width,fontFamily:c.fontFamily,fontSize:c.fontSize,fontWeight:c.fontWeight,letterSpacing:c.letterSpacing,fit:e.style.getPropertyValue('--fit'),computedFit:c.getPropertyValue('--fit').trim()};};
    const panels=[...m.querySelectorAll('.m')].map(e=>({panel:geom(e),value:geom(e.querySelector('.v')),number:geom(e.querySelector('.num')),unit:geom(e.querySelector('.unit'))}));
    return {hostWidth:host.clientWidth,hostStyleWidth:host.style.width,cardWidth:card.clientWidth,wrapWidth:wrap.clientWidth,transform:getComputedStyle(wrap).transform,money:geom(m),gridColumns:getComputedStyle(m).gridTemplateColumns,rootFont:getComputedStyle(document.documentElement).fontSize,viewport:[innerWidth,innerHeight],interLoad:window.__ecInterLoad||null,panels,over:panels.filter(p=>p.panel.right>m.getBoundingClientRect().right+1||p.panel.scrollWidth>p.panel.clientWidth+1).length};
  });
  const session=await context.newCDPSession(page);
  try{
    await session.send('DOM.enable');await session.send('CSS.enable');
    const {root}=await session.send('DOM.getDocument',{depth:0});
    const {nodeId:card}=await session.send('DOM.querySelector',{nodeId:root.nodeId,selector:'#host > energy-cockpit-stats-card'});
    const {node}=await session.send('DOM.describeNode',{nodeId:card,depth:1,pierce:true});
    const {nodeIds}=await session.send('DOM.pushNodesByBackendIdsToFrontend',{backendNodeIds:[node.shadowRoots[0].backendNodeId]});
    const targets=await session.send('DOM.querySelectorAll',{nodeId:nodeIds[0],selector:'.money .m .num'});
    data.fonts=await Promise.all(targets.nodeIds.map(async nodeId=>(await session.send('CSS.getPlatformFontsForNode',{nodeId})).fonts));
    data.mode=mode;data.complete=data.hostStyleWidth===String(expectedWidth)+'px'&&data.panels.length>=3&&data.fonts.length===data.panels.length&&data.fonts.every(a=>a.some(f=>f.glyphCount>0))&&(mode==='system'||(data.interLoad?.status==='loaded'&&data.fonts.every(a=>a.some(f=>f.glyphCount>0&&f.isCustomFont&&/Inter/i.test(f.familyName)))));
    return data;
  }finally{await session.detach();}
}

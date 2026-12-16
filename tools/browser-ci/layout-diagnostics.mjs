// Observational only: capture DOM geometry shortly before the original 500ms checks.
// No changes to DOM, CSS, timers, product code or original assertion functions.
export function observeLayout() {
  const samples=[], errors=[], seen=new WeakSet();
  Object.defineProperty(window,'__ecE1R1Layout',{value:{samples,errors},configurable:false});
  const rect=x=>{const r=x.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height};};
  // Read-only CSS and rendered text geometry, with no DOM/style changes.
  const metrics=(x,cs)=>{
    const range=document.createRange();range.selectNodeContents(x);
    const text=range.getBoundingClientRect(),box=x.getBoundingClientRect();
    const props=['display','boxSizing','letterSpacing','textTransform','paddingLeft','paddingRight','borderLeftWidth','borderRightWidth','minWidth','maxWidth','width','flexShrink','flexGrow','flexBasis','overflowX','fontStretch','fontVariantNumeric'];
    return {textRect:{left:text.left,right:text.right,width:text.width,height:text.height},textRects:[...range.getClientRects()].map(r=>({left:r.left,right:r.right,width:r.width,height:r.height})),contentWidth:x.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight),textOverflowRight:text.right-box.right,textOverflowLeft:box.left-text.left,css:Object.fromEntries(props.map(k=>[k,cs[k]]))};
  };
  const capture=(card,width,textSize,scheduledMs,mountedAt)=>{
    try{
      if(!card.isConnected)return;
      const root=card.shadowRoot,wrap=root?.querySelector('.wrap');
      if(!wrap)return;
      const nodes=Array.from(root.querySelectorAll('.node[data-k]')).filter(n=>n.offsetParent).map(n=>{
        const b=rect(n);
        const elements=Array.from(n.querySelectorAll('.lbl,.val,.num,.unit,.tag,.soc-row')).filter(x=>x.offsetParent).map(x=>{
          const r=rect(x),cs=getComputedStyle(x),socLimit=x.classList.contains('soc-row')?1.8*Math.max(...[x,...x.children].map(y=>parseFloat(getComputedStyle(y).fontSize)*1.25)):null;
          return {className:x.className,text:x.textContent.trim(),rect:r,scrollWidth:x.scrollWidth,clientWidth:x.clientWidth,fontFamily:cs.fontFamily,fontSize:cs.fontSize,fontWeight:cs.fontWeight,lineHeight:cs.lineHeight,whiteSpace:cs.whiteSpace,overflow:cs.overflow,metrics:metrics(x,cs),socLimit,violations:{width:x.scrollWidth>x.clientWidth+1,right:r.right>b.right+0.5,left:r.left<b.left-0.5,soc:socLimit!==null&&r.height>=socLimit}};
        });
        const nc=getComputedStyle(n);return {key:n.dataset.k,classes:n.className,rect:b,offsetWidth:n.offsetWidth,clientWidth:n.clientWidth,paddingLeft:nc.paddingLeft,paddingRight:nc.paddingRight,elements};
      });
      const sample={width,textSize,scheduledMs,elapsedMs:performance.now()-mountedAt,hostRect:rect(card.parentElement),cardRect:rect(card),wrapClasses:wrap.className,viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio},fonts:{status:document.fonts.status,inter:document.fonts.check('16px Inter')},nodes};
      samples.push(sample);
      if(scheduledMs===350&&[[320,'normal'],[360,'gross'],[393,'sehr_gross']].some(([w,t])=>width===w&&textSize===t))window.__ecCapturePlatformFonts(sample).catch(e=>errors.push(String(e)));
    }catch(e){errors.push(String(e));}
  };
  const observer=new MutationObserver(()=>{
    try{
      const host=document.getElementById('host'),card=host?.querySelector('energy-cockpit-flow-card');
      if(!card||seen.has(card))return;
      seen.add(card);
      const width=parseInt(host.style.width,10),cfg=card._c;
      if(![320,360,393].includes(width)||cfg?.compact!=='immer')return;
      const textSize=cfg.text_size||'normal',mountedAt=performance.now();
      if(samples.length>=40){errors.push('Sample limit');return;}
      for(const ms of [350,450])setTimeout(()=>capture(card,width,textSize,ms,mountedAt),ms);
    }catch(e){errors.push(String(e));}
  });
  observer.observe(document,{subtree:true,childList:true});
}

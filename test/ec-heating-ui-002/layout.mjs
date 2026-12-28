// Original schematic only: paths represent explicit model associations, not measured flow.
const NS='http://www.w3.org/2000/svg';
const svg=(tag,attrs={})=>{const el=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));return el;};
export const rows=[['tank','heat_source','heating_circuit'],['pv','heater','hot_water']];
const pipes={fuel:['fuel'],heat:['heat','return'],hot_water:['heat','return'],immersion:['electric'],pv:['electric']};
const pathStr=points=>points.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join(' ');
export function schematic(container, model, titleFor){
  const overlay=svg('svg',{class:'pipes',role:'img','aria-label':'Schematische Leitungen; keine aktive Flussmessung','pointer-events':'none'});
  container.prepend(overlay);
  const draw=()=>{
    const root=container.getBoundingClientRect();
    if(root.width<=0||root.height<=0)return;
    overlay.setAttribute('viewBox','0 0 '+root.width+' '+root.height);
    overlay.replaceChildren();
    const tiles=new Map([...container.querySelectorAll('[data-group]')].map(e=>{
      const r=e.getBoundingClientRect();
      return [e.dataset.group,{left:r.left-root.left,right:r.right-root.left,top:r.top-root.top,bottom:r.bottom-root.top,x:(r.left+r.right)/2-root.left,y:(r.top+r.bottom)/2-root.top}];
    }));
    const mobile=parseFloat(getComputedStyle(container).paddingLeft)>0;
    let lane=0;
    for(const edge of model.edges){
      const a=tiles.get(edge.from),b=tiles.get(edge.to);if(!a||!b)continue;
      const group=svg('g',{'data-edge':edge.type,'data-from':edge.from,'data-to':edge.to,'data-active':String(edge.active)});
      const title=svg('title');title.textContent=titleFor(edge.from)+' – '+titleFor(edge.to)+' (schematisch)';group.append(title);
      for(const [i,type] of pipes[edge.type].entries()){
        const off=(pipes[edge.type].length===2?(i===0?-3:3):0);let points;
        if(mobile){
          // Dedicated lane outside all cards. Each port has its own vertical offset.
          const x=4+lane*4,port=(lane-3)*6;lane++;
          points=[[a.left,a.y+port],[x,a.y+port],[x,b.y+port],[b.left,b.y+port]];
        }else if(Math.abs(a.y-b.y)<1){
          // Adjacent cards in the same stretched row, directly through the gutter.
          const left=a.x<b.x;points=[[left?a.right:a.left,a.y+off],[left?b.left:b.right,b.y+off]];
        }else{
          // Source to hot water, through the dedicated inter-row channel.
          const down=a.y<b.y,ay=down?a.bottom:a.top,by=down?b.top:b.bottom;
          const mid=(ay+by)/2+off;
          points=[[a.x+off,ay],[a.x+off,mid],[b.x+off,mid],[b.x+off,by]];
        }
        group.append(svg('path',{class:'pipe '+type,d:pathStr(points),fill:'none','stroke-linecap':'round','stroke-linejoin':'round','vector-effect':'non-scaling-stroke','data-pipe':type}));
      }
      overlay.append(group);
    }
    overlay.dataset.layout=mobile?'mobile':'desktop';
  };
  const observer=new ResizeObserver(draw);observer.observe(container);
  for(const node of container.querySelectorAll('[data-group]'))observer.observe(node);
  draw();
  return observer;
}

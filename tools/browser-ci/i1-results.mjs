// I1: read-only adapters for original structured/manual test outputs.
// Numeric expectations are derived from original synthetic inputs, not learned from observed runs.
export function terminal([format,n]){
  if(format==='three-lines'){
    const s=document.getElementById('res')?.textContent||'';
    return s.split(/\r?\n/).filter(l=>/^(OK|FAIL) /.test(l.trim())).length>=n;
  }
  const s=document.getElementById('out')?.textContent||'';
  if(/^FEHLER\s/.test(s))return true;
  if(format.endsWith('-json'))return document.title==='FERTIG';
  if(format==='cascade')return /^Erwartung je Tag:/m.test(s);
  if(format==='daily')return /^Abfrage:/m.test(s);
  return false;
}
export function evaluate(c,text,clock,devicesAssist){
  const checks=[];
  const add=(name,ok,actual,expected)=>checks.push({name,ok:ok===true,actual,expected});
  const eq=(name,a,b)=>add(name,JSON.stringify(a)===JSON.stringify(b),a,b);
  const number=(name,a,b,tol=1e-8)=>add(name,typeof a==='number'&&Number.isFinite(a)&&Math.abs(a-b)<=tol,a,b);
  const lines=text.trim().split(/\r?\n/);
  const q=new URLSearchParams(c.query);
  const expectKeys=(o,keys)=>{if(!o||typeof o!=='object'||Array.isArray(o)||Object.keys(o).sort().join('|')!==keys.slice().sort().join('|'))throw Error('Unexpected output keys');};
  if(c.resultFormat==='three-lines'){
    if(lines.length!==3||lines.some(l=>!/^(OK|FAIL) /.test(l)))throw Error('Expected three original result lines');
    const names=['gleicher Tag: gemerkter Stand ','nächster Tag: halbiert ','nächster Tag: auf 0 korrigiert '];
    lines.forEach((l,i)=>add(names[i],l.startsWith('OK '+names[i]),l,'OK '+names[i]));
  }else if(c.resultFormat==='edge-json'){
    const rows=JSON.parse(text);
    const names=['flow: nur Netz','flow: nur PV','flow: Sensoren fehlen im System','flow: Sensoren nicht verfügbar','flow: nichtnumerische Werte','flow: Gruppen mit fehlenden Entitäten','flow: Verbraucher nur Zusatzwert','flow: ohne Preise, Überschuss','flow: Fehlkonfiguration (leer)','geräte: Raum ohne Geräte','geräte: Gerät nicht verfügbar','geräte: ohne Haus-Sensor, ohne Energie, ohne callWS','geräte: Kanäle und Medien ohne Zusatzfelder','geräte: Fehlkonfiguration (keine Räume)','statistik: nur Pflichtfelder','statistik: Sensoren nicht verfügbar, kein callWS','statistik: Fehlkonfiguration'];
    if(!Array.isArray(rows)||rows.length!==names.length)throw Error('Incomplete edge results');
    rows.forEach((r,i)=>add(names[i],r.name===names[i]&&r.ok===true&&r.thrown===null&&Array.isArray(r.errors)&&r.errors.length===0&&typeof r.text==='string',r,{name:names[i],ok:true,thrown:null,errors:[]}));
  }else if(c.resultFormat==='prices-json'){
    const o=JSON.parse(text);expectKeys(o,['flow','devices','stats','room','preis']);
    const stubs={flow:{},devices:{rooms:[]},stats:{},room:{title:'Raum'}};
    for(const k of Object.keys(stubs)){
      const x=o[k];expectKeys(x,['stub','buttons','startetImAssistenten','karte']);
      eq(k+' stub',JSON.parse(x.stub),stubs[k]);
      if(k==='devices'&&c.devicesAssistObservation){
        eq('devices proposal button after readiness',devicesAssist?.button,['Räume und Geräte aus Bereichen vorschlagen']);
        eq('devices assistant heading after readiness',devicesAssist?.heading,true);
        const rooms=devicesAssist?.emittedConfig?.rooms;
        const ds=Array.isArray(rooms)?rooms.flatMap(r=>Array.isArray(r.devices)?r.devices:[]):[];
        add('devices assistant actual configuration',Array.isArray(rooms)&&rooms.length===1&&rooms[0].name==='Sonstiges'&&ds.length===1&&ds[0].power==='sensor.waschmaschine_leistung'&&ds[0].entity==='sensor.waschmaschine_leistung'&&ds[0].lock===true&&ds[0].type==='dryer',rooms,{oneRoom:'Sonstiges',oneDevice:'sensor.waschmaschine_leistung',lock:true,type:'dryer',excludesPVandGrid:true});
      }else{
        add(k+' Assistent button',typeof x.buttons==='string'&&x.buttons.split('|').some(b=>b.trim()==='Assistent'),x.buttons,'Assistent');
        eq(k+' wizard starts',x.startetImAssistenten,true);
      }
      eq(k+' unconfigured card',x.karte,'Hinweis (nicht eingerichtet)');
    }
    expectKeys(o.preis,['ct','sensor','zahl','keiner']);
    for(const [k,v] of Object.entries({ct:.34,sensor:.30,zahl:.25,keiner:0}))number('price '+k,o.preis[k],v);
  }else if(c.resultFormat==='room-json'){
    const o=JSON.parse(text);expectKeys(o,['opportunity','mix','grid']);
    const money={opportunity:[.272,[.204,.068]],mix:[.2133,[.16,.0533]],grid:[.36,[.27,.09]]};
    for(const k of Object.keys(money)){
      const x=o[k];expectKeys(x,['kwh','netz','batt','pv','pvUeberschuss','cost','dev']);
      for(const [field,v] of Object.entries({kwh:1.2,netz:.5333,batt:.1333,pv:.5333,pvUeberschuss:.4,cost:money[k][0]}))number(k+' '+field,x[field],v,.0000001);
      add(k+' device costs',Array.isArray(x.dev)&&x.dev.length===2&&x.dev.every((v,i)=>typeof v==='number'&&Math.abs(v-money[k][1][i])<1e-7),x.dev,money[k][1]);
    }
  }else if(c.resultFormat==='cascade'){
    const d=clock.day,dim=new Date(clock.year,clock.month,0).getDate(),off=q.has('ohne'),multi=q.has('multi');
    const a=off?10:multi?5:6,ar=off?.34:.24;
    if(lines.length!==(off?5:6))throw Error('Unexpected cascade line count: '+lines.length);
    eq('month header',lines[0],'Monat ('+dim+' Tage, '+(off?'ohne Differenz':'mit Differenz')+'):');
    const row=(name,line,kwh,cost,expectedName)=>{
      const m=/^(.+): ([0-9.]+) kWh, ([0-9.]+) EUR$/.exec(line.trim().replace(/^Unterposten: /,''));
      add(name,!!m&&m[1]===expectedName&&Math.abs(+m[2]-kwh)<1e-7&&Math.abs(+m[3]-cost)<1e-7,line,{name:expectedName,kwh,cost});
    };
    row('first meter',lines[1],a*d,a*d*ar,off?'Z1 gesamt':'Wärmestrom');
    row('household',lines[2],4*d,4*d*.34,'Haushalt (Z2)');
    if(!off)row('child price inheritance',lines[3],2*d,2*d*.24,'Wallbox (erbt 24 ct)');
    const sum=lines[off?3:4],m=/^Summe ([0-9.]+) kWh, ([0-9.]+) EUR$/.exec(sum);
    add('total energy and cost',!!m&&Math.abs(+m[1]-(a+4)*d)<1e-7&&Math.abs(+m[2]-(a*ar+4*.34)*d)<1e-7,sum,{kwh:(a+4)*d,cost:(a*ar+4*.34)*d});
    if(!lines.at(-1).startsWith('Erwartung je Tag:'))throw Error('Missing original expectation text');
  }else if(c.resultFormat==='daily'){
    if(lines.length!==5)throw Error('Unexpected flow-daily line count');
    const enabled=q.has('an'),error=q.has('fehler'),stat=enabled&&!error;
    eq('option echo',lines[0],'daily_from_total='+enabled+(error?' (Statistik faellt aus)':''));
    const vals=stat?[.4,2.5,6]:[1289,1527,9877],labels=['Bezug heute: ','Einspeisung heute: ','PV heute: '];
    labels.forEach((label,i)=>{
      const m=lines[i+1].startsWith(label)&&/^([0-9.,\s\u00a0\u202f]+)\s*kWh$/.exec(lines[i+1].slice(label.length));
      const actual=m?Number(m[1].replace(/[.\s\u00a0\u202f]/g,'').replace(',','.')):null;
      number(label.trim(),actual,vals[i]);
    });
    eq('statistics query and units',lines[4],stat?'Abfrage: 5minute {"energy":"kWh","power":"W"}':'Abfrage: keine');
  }else throw Error('Unsupported I1 result format');
  if(checks.length!==c.expectedAssertions)throw Error('Unexpected evaluated count');
  return checks;
}

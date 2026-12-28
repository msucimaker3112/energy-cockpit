import './preview.mjs';
const main=document.querySelector('#cards');
const now=Date.parse('2026-12-28T08:17:12Z'),zone='Europe/Berlin';
const sensor=(state,unit)=>({state:String(state),attributes:unit?{unit_of_measurement:unit}:{}});
const make=kind=>{
  const config={title:'Heizung & Warmwasser',theme:'dunkel'},states={},trends={};
  const add=(name,value,unit,domain='sensor')=>{const id=domain+'.'+name;states[id]=sensor(value,unit);return id;};
  const per=(name,unit,values)=>Object.fromEntries(['today','week','month','year','total'].map((p,i)=>[p,add(name+'_'+p,values[i],unit)]));
  const history=(unit,values)=>Object.fromEntries(['today','week','month','year'].map((p,i)=>[p,{unit,values:Array.from({length:5},(_,j)=>values[i]/15*(j+1))}]));
  if(kind==='empty')return {config,states,trends,now,zone};
  if(kind!=='water'){
    config.heat_source={kind:kind==='gasgrid'||kind==='gastank'?'gas':kind==='hp'?'heat_pump':'oil',generator_temperature:add('generator',kind==='hp'?39:63.2,'°C'),electric_power:add('electric',kind==='hp'?1800:245,'W'),status:add('status',kind==='hp'?'on':'Heizbetrieb',undefined,kind==='hp'?'binary_sensor':'sensor')};
    config.heat_source.tap_action={action:'more-info',entity:config.heat_source.generator_temperature};
    if(kind==='gasgrid'||kind==='gastank')config.heat_source.supply=kind==='gasgrid'?'grid':'tank';
    if(kind==='oil'||kind==='gastank'||kind==='bad'||kind==='long'){
      const unit=kind==='gastank'?'kg':'L';
      config.tank={level:add('level',62.5,'%'),content:add('content',1250,unit),free:add('free',750,unit),capacity:{value:2000,unit}};
    }
    config.heating_circuit={supply_temperature:add('supply',47.1,'°C'),return_temperature:add('return',37.2,'°C'),pump_power:add('pump_power',34,'W')};
    config.consumption={electricity:per('electricity','kWh',[1.2,8,32,220,900]),delivered_heat:per('heat','kWh',[14,70,260,1500,8000])};
    trends.electricity=history('kWh',[1.2,8,32,220]);trends.delivered_heat=history('kWh',[14,70,260,1500]);
    if(kind!=='hp'){
      const unit=kind==='gasgrid'?'m³':kind==='gastank'?'kg':'L';
      config.consumption.fuel=per('fuel',unit,[2.4,11,45,600,1000]);trends.fuel=history(unit,[2.4,11,45,600]);
    }
  }
  config.hot_water={temperatures:[{name:'T1',entity:add('t1',44.4,'°C')},{name:'T2',entity:add('t2',55.3,'°C')}],set_temperature:add('ww_target',70,'°C','number'),volume:{value:500,unit:'L'},pump_status:add('ww_pump','off',undefined,'switch'),pump_power:add('ww_power',0,'W')};
  config.heater={power:add('heater_power',0,'W'),set_power:add('heater_set',0,'W','input_number'),status:add('heater_status','Wartet auf Energie'),energy:per('heater_energy','kWh',[0,4.2,28,312,3005.254]),tap_action:{action:'more-info',entity:'input_number.heater_set'}};
  trends.heater_energy=history('kWh',[0,4.2,28,312]);
  config.pv={generation:add('pv',2057.7,'W')};
  config.links={fuel:true,heat:true,hot_water:true,immersion:true,pv:true};
  if(kind==='bad'){states['sensor.level'].state='unavailable';states['sensor.electricity_today'].state='unknown';states['sensor.fuel_today'].attributes.unit_of_measurement='W';states['sensor.generator'].state='unavailable';delete states['input_number.heater_set'];}
  if(kind==='long'){config.title='Heizung mit Warmwasserspeicher – ausführliche Anlagenübersicht';config.hot_water.temperatures.push({name:'SehrLangeFühlerbezeichnungOhneTrennstellenFürDenMobiltest',entity:add('longtemp',46.1,'°C')});}
  return {config,states,trends,now,zone};
};
window.ecEvents=[];window.ecServices=[];
document.addEventListener('hass-more-info',e=>window.ecEvents.push(e.detail));
window.ecSetup=(kind='oil',opts={})=>{
  if(!opts.append){main.replaceChildren();window.ecEvents.length=0;window.ecServices.length=0;}
  const input=make(kind);
  if(opts.theme)input.config.theme=opts.theme;
  if(kind==='hp'&&Object.hasOwn(opts,'hpStatus'))input.states[input.config.heat_source.status].state=String(opts.hpStatus);
  if(kind==='hp'&&opts.noHpStatus)delete input.config.heat_source.status;
  if(opts.action)input.config.heater.tap_action=opts.action;
  if(opts.onlyTotal){delete input.config.heater.energy.today;}
  if(opts.noLinks)input.config.links={};
  if(opts.groups){for(const k of ['tank','heating_circuit','hot_water','heater','pv'])if(!opts.groups.includes(k))delete input.config[k];}
  if(opts.onlyLinks)input.config.links=Object.fromEntries(opts.onlyLinks.map(k=>[k,true]));
  if(opts.noLevel){delete input.config.tank.level;}
  input.preview=opts.preview===true;
  input.hass={language:'de-DE',locale:{number_format:'language'},themes:{darkMode:opts.dark!==false},states:input.states,callService:(...a)=>window.ecServices.push(a)};
  const card=document.createElement('ec-heating-preview');if(opts.width)card.style.width=opts.width+'px';main.append(card);card.update(input);return true;
};
window.ecSetup();

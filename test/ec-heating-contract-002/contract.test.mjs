import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildModel} from '../ec-heating-contract-001/contract.mjs';
import {detailAction,openNativeDetail} from './details.mjs';
import {periodWindow,sumRecorderChanges,selectedConsumption} from './periods.mjs';

const ent=(state,unit)=>({state,attributes:unit?{unit_of_measurement:unit}:{}});
const S={
  'sensor.demo_power':ent('0','W'),'sensor.demo_temp':ent('44','°C'),
  'sensor.demo_temp_set':ent('60','°C'),'input_number.demo_set':ent('750','W'),
  'sensor.demo_oil_total':ent('640','L'),'sensor.demo_oil_today':ent('3','L'),
  'sensor.demo_unavailable':ent('unavailable','L'),'sensor.demo_wrong':ent('3','W')
};
const cfg={heat_source:{kind:'oil',generator_temperature:'sensor.demo_temp',tap_action:{action:'more-info',entity:'sensor.demo_temp'}},
  heater:{power:'sensor.demo_power',set_power:'input_number.demo_set',tap_action:{action:'more-info',entity:'input_number.demo_set'}}};
const M=buildModel(cfg,S);
const base={config:cfg,model:M,group:'heater',states:S,interaction:'click',preview:false};
const run=(extra={})=>{const events=[];const opened=openNativeDetail({...base,...extra,dispatcher:a=>events.push(a)});return {events,opened}};
const dt=s=>Date.parse(s);
const win={period:'today',start:dt('2026-12-28T07:00:00Z'),end:dt('2026-12-28T07:15:00Z'),bucketMs:300000};
const meta={unit:'L',stateClass:'total_increasing',hasSum:true};
const rows=(changes=[0,1,2],start=win.start)=>changes.map((change,i)=>({start:start+i*300000,end:start+(i+1)*300000,change}));
const history={statisticId:'sensor.demo_oil_total',meta,rows:rows()};
const choice=(extra={})=>selectedConsumption({config:{total:'sensor.demo_oil_total'},states:S,kind:'oil',window:win,history,...extra});
const cases=[
 ['detail config only selects explicit heater target',()=>assert.deepEqual(detailAction(cfg,M,'heater',S),{action:'more-info',entity:'input_number.demo_set'})],
 ['heater and heating source use different targets',()=>assert.deepEqual(detailAction(cfg,M,'heat_source',S),{action:'more-info',entity:'sensor.demo_temp'})],
 ['native more-info dispatch exactly once',()=>assert.deepEqual(run(),{opened:true,events:[{action:'more-info',entity:'input_number.demo_set'}]})],
 ['keyboard can request same native dialog',()=>assert.deepEqual(run({interaction:'keyboard'}),run())],
 ['preview does not emit actions',()=>assert.deepEqual(run({preview:true}),{events:[],opened:false})],
 ['render/init/unrecognized interactions do not emit',()=>{for(const interaction of [undefined,'render','init','hover'])assert.equal(run({interaction}).opened,false)}],
 ['only allowlisted groups may open details',()=>{for(const group of ['tank','pv','consumption','constructor','__proto__'])assert.equal(run({group}).opened,false)}],
 ['hidden group cannot open details',()=>assert.equal(run({model:{groups:{}}}).opened,false)],
 ['unconfigured option has no inferred target',()=>assert.equal(run({config:{heater:{power:'sensor.demo_power'}}}).opened,false)],
 ['none disables detail action',()=>assert.equal(run({config:{heater:{tap_action:{action:'none',entity:'input_number.demo_set'}}}}).opened,false)],
 ['direct service/toggle/navigation and other actions are never forwarded',()=>{for(const action of ['toggle','perform-action','call-service','navigate','url','fire-dom-event'])assert.deepEqual(run({config:{heater:{tap_action:{action,entity:'input_number.demo_set',service:'switch.turn_on'}}}}),{opened:false,events:[]})}],
 ['malformed/missing target rejected, no fallback sensor',()=>{for(const entity of [null,'','sensor.absent','sensor.bad entity',123])assert.equal(run({config:{heater:{tap_action:{action:'more-info',entity}}}}).opened,false)}],
 ['unavailable entity cannot request dialog',()=>assert.equal(run({states:{...S,'input_number.demo_set':ent('unavailable','W')}}).opened,false)],
 ['extra arbitrary action fields are stripped',()=>{const c={heater:{tap_action:{action:'more-info',entity:'input_number.demo_set',service:'switch.turn_on',data:{x:1}}}};assert.deepEqual(run({config:c}),run())}],
 ['sensor details allowed but no service call',()=>assert.deepEqual(run({group:'heat_source'}),{opened:true,events:[{action:'more-info',entity:'sensor.demo_temp'}]})],
 ['detail proposal never mutates config/model/states',()=>{const before=structuredClone([cfg,M,S]);run();assert.deepEqual([cfg,M,S],before)}],
 ['Berlin winter local midnight plus completed bucket',()=>{const w=periodWindow('today',dt('2026-12-28T07:17:12Z'),'Europe/Berlin');assert.equal(w.start,dt('2026-12-27T23:00:00Z'));assert.equal(w.end,dt('2026-12-28T07:15:00Z'))}],
 ['Berlin spring daylight saving day is 23 hours',()=>{const w=periodWindow('today',dt('2027-03-28T21:59:59Z'),'Europe/Berlin');assert.equal(w.start,dt('2027-03-27T23:00:00Z'));assert.equal(w.end-w.start,23*3600000-300000)}],
 ['Berlin fall daylight saving day is 25 hours',()=>{const w=periodWindow('today',dt('2027-10-31T22:59:59Z'),'Europe/Berlin');assert.equal(w.start,dt('2027-10-30T22:00:00Z'));assert.equal(w.end-w.start,25*3600000-300000)}],
 ['ISO week starts Monday across year boundary',()=>assert.equal(periodWindow('week',dt('2027-01-03T11:00:00Z'),'Europe/Berlin').start,dt('2026-12-27T23:00:00Z'))],
 ['month and year local boundaries independent',()=>{const t=dt('2027-02-15T12:00:00Z');assert.equal(periodWindow('month',t,'Europe/Berlin').start,dt('2027-01-31T23:00:00Z'));assert.equal(periodWindow('year',t,'Europe/Berlin').start,dt('2026-12-31T23:00:00Z'))}],
 ['HA time zone is explicit not host time zone',()=>assert.equal(periodWindow('today',dt('2026-12-28T07:00:00Z'),'America/New_York').start,dt('2026-12-28T05:00:00Z'))],
 ['unknown period or time zone rejected',()=>{assert.throws(()=>periodWindow('total',Date.now(),'Europe/Berlin'));assert.throws(()=>periodWindow('today',Date.now(),'Not/AZone'))}],
 ['just after midnight has no completed bucket',()=>{const t=dt('2026-12-27T23:02:00Z');const w=periodWindow('today',t,'Europe/Berlin');assert.equal(w.start,w.end);assert.equal(sumRecorderChanges(w,[],meta,'oil').status,'missing')}],
 ['complete verified native-unit statistics including zero',()=>{const r=sumRecorderChanges(win,rows(),meta,'oil');assert.deepEqual([r.status,r.value,r.unit,r.source],['valid',3,'L','recorder_change'])}],
 ['zero measured changes remain valid zero',()=>assert.equal(sumRecorderChanges(win,rows([0,0,0]),meta,'oil').value,0)],
 ['ISO and millisecond timestamps accepted deterministically',()=>{const r=rows().map(x=>({...x,start:new Date(x.start).toISOString(),end:new Date(x.end).toISOString()}));assert.equal(sumRecorderChanges(win,r.reverse(),meta,'oil').value,3)}],
 ['missing bucket incomplete not a partial total',()=>{const r=sumRecorderChanges(win,[rows()[0],rows()[2]],meta,'oil');assert.equal(r.status,'incomplete');assert.equal(r.value,null)}],
 ['empty statistics not zero',()=>assert.equal(sumRecorderChanges(win,[],meta,'oil').value,null)],
 ['duplicate, overlapping, malformed, negative or absent change rejected',()=>{for(const r of [[...rows(),rows()[0]],[{...rows()[0],end:rows()[0].end-1}],rows([0,-1,2]),rows([0,null,2]),rows([0,NaN,2]),[{...rows()[0],start:'2026-12-28 07:00'}]])assert.equal(sumRecorderChanges(win,r,meta,'oil').status,'invalid')}],
 ['irrelevant complete outer buckets excluded',()=>assert.equal(sumRecorderChanges(win,[...rows([99],win.start-300000),...rows(),...rows([99],win.end)],meta,'oil').value,3)],
 ['invalid counter class, absent hasSum, or wrong unit rejected',()=>{for(const m of [{...meta,stateClass:'measurement'},{...meta,stateClass:'total'},{...meta,hasSum:false},{...meta,unit:'kWh'}])assert.equal(sumRecorderChanges(win,rows(),m,'oil').status,'invalid')}],
 ['energy and gas use declared original units, no energy conversion',()=>{assert.equal(sumRecorderChanges(win,rows(),{...meta,unit:'Wh'},'energy').unit,'Wh');assert.equal(sumRecorderChanges(win,rows(),{...meta,unit:'m3'},'gas').unit,'m³')}],
 ['overflow rejected instead of Infinity',()=>assert.equal(sumRecorderChanges(win,rows([1e308,1e308,1e308]),meta,'oil').status,'invalid')],
 ['configured direct period value preferred over competing statistics',()=>{const r=choice({config:{today:'sensor.demo_oil_today',total:'sensor.demo_oil_total'},history:{...history,rows:rows([9,9,9])}});assert.deepEqual([r.value,r.source],[3,'period_sensor'])}],
 ['configured failed direct measurement never silently overwritten',()=>assert.equal(choice({config:{today:'sensor.demo_unavailable',total:'sensor.demo_oil_total'}}).status,'unavailable')],
 ['wrong unit direct value remains invalid',()=>assert.equal(choice({config:{today:'sensor.demo_wrong',total:'sensor.demo_oil_total'}}).status,'invalid')],
 ['total state alone never becomes selected period value',()=>{const r=choice({history:undefined});assert.equal(r.status,'missing');assert.equal(r.value,null)}],
 ['statistics must match same counter ID',()=>assert.equal(choice({history:{...history,statisticId:'sensor.other'}}).status,'missing')],
 ['other period not added or substituted',()=>assert.equal(choice({config:{week:'sensor.demo_oil_today'},history:undefined}).status,'unconfigured')],
 ['gas/electric/thermal channels stay separate by caller and role',()=>{assert.equal(choice().unit,'L');assert.equal(choice({kind:'energy'}).status,'invalid')}],
 ['statistics and choice do not mutate inputs',()=>{const before=structuredClone([win,meta,history]);choice();assert.deepEqual([win,meta,history],before)}]
];
for(const [name,fn] of cases)test(name,fn);

const assert=require('node:assert/strict');
const SaveGuard=require('../save.js');
const base={version:2,build:'release',level:0,phase:'shift',money:0,rating:3.5,elapsed:0,spawned:1,lastSpawn:0,shiftOrders:[{chips:1}],stats:{served:0,missed:0,quick:0,burns:0,waste:0,revenue:0,ingredients:0,serviceTime:0,staffUsed:[]},customers:[{id:1,stage:'enter',person:['local','Local'],order:{chips:1},patience:69000,orderIndex:0,slot:-1,born:0,x:7,y:56,path:[[50,83]],target:[50,83],face:'1'}],tickets:[],stationState:Object.fromEntries(['chips','fish','burger'].map(k=>[k,{qty:0,state:'idle',started:0,readyAt:0,owner:true}]))};
const valid=()=>structuredClone(base);
assert(SaveGuard.validate(base,true));
const cases=[
 s=>s.customers[0].person[1]='<img src=x onerror=alert(1)>',
 s=>s.customers[0].person[0]='"><script>',
 s=>s.customers[0].person=['constructor','constructor'],
 s=>s.customers[0].order={'<img src=x>':1},
 s=>s.businessPath='__proto__',
 s=>s.businessPath='cafe',
 s=>s.version=999,
 s=>s.build='tester',
 s=>s.stationState.chips.qty=1e100,
 s=>s.stationState.chips.state='cooking',
 s=>s.stats.served=8,
 s=>s.customers.push({...s.customers[0]}),
 s=>s.customers[0].x=-1,
 s=>s.customers[0].path=Array(81).fill([1,1]),
 s=>s.stats.staffUsed='drink',
 s=>s.shiftOrders=Array(41).fill({chips:1}),
 s=>s.money=-1,
 s=>s.tickets=[{id:1,customerId:1,need:{chips:1},done:{chips:1}}],
 s=>s.bonusMode=true,
 s=>s.equipment=JSON.parse('{"__proto__":1}'),
 s=>s.phase='report'
];
for(const mutate of cases){const s=valid();mutate(s);assert.equal(SaveGuard.parse(JSON.stringify(s),true),null);}
assert.equal(SaveGuard.parse('x'.repeat(250001)),null);
for(const raw of [undefined,null,'{','[]','null','"string"','{"level":0,"money":0,"rating":3.5,"version":99}'])assert.equal(SaveGuard.parse(raw,true),null);
const tester={...base,build:'tester'};
assert(SaveGuard.validate(tester,false));assert(!SaveGuard.validate(tester,true));
const report={...base,phase:'report',customers:[],tickets:[],stats:{...base.stats,served:1,quick:1,revenue:9,ingredients:1},reportSummary:{shiftRating:5,bonus:12,wages:0,overhead:0,cost:1,profit:20}};
assert(SaveGuard.validate(report,true));report.reportSummary.profit='<img src=x onerror=alert(1)>';assert(!SaveGuard.validate(report,true));
console.log('SaveGuard: '+cases.length+' invalid variants, malformed input, report, and build isolation passed');

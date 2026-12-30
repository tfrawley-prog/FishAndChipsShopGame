// Treat browser storage as untrusted. The game has no accounts or remote save service.
// These bounds and allowlists prevent malformed local data reaching HTML or game loops.
// They do NOT make client-side currency or achievements tamper-proof.
const SaveGuard=(()=>{
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 const obj=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
 const num=(n,min,max)=>typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max;
 const int=(n,min,max)=>num(n,min,max)&&Number.isInteger(n);
 const bool=v=>typeof v==='boolean';
 const opt=(v,f)=>v==null||f(v);
 const items=['chips','fish','burger','drink'], jobs=[...items,'waiter'];
 const order=(o,max=12,empty=false)=>obj(o)&&(empty||Object.keys(o).length>0)&&Object.keys(o).every(k=>items.includes(k)&&int(o[k],empty?0:1,max));
 const point=p=>Array.isArray(p)&&p.length===2&&num(p[0],0,100)&&num(p[1],0,100);
 const time=v=>num(v,0,1e9);
 const count=v=>int(v,0,1e8);
 const record=(o,keys,check)=>obj(o)&&Object.keys(o).every(k=>keys.includes(k)&&check(o[k]));
 const roleNames={local:'Local',surfer:'Surfer',tradie:'Tradie',tourist:'Tourist',fisherman:'Fisherman',parent:'Parent',kid:'School kid',oldmate:'Old mate',cyclist:'Cyclist',footy:'Footy fan',hippie:'Hippie',business:'Office worker',diver:'Diver',pirate:'Pirate',alien:'Alien',astronaut:'Astronaut'};
 function validate(s,release=false){
  if(!obj(s)||!int(s.level,0,17)||!num(s.money,0,99999999)||!num(s.rating,0,7))return false;
  if(!opt(s.businessPath,v=>['original','cafe','premium'].includes(v)&&(!release||v==='original')))return false;
  if(release&&(s.version!==2||s.build!=='release'))return false;
  if(!opt(s.equipment,v=>record(v,items,v=>int(v,1,6)))||!opt(s.staff,v=>record(v,jobs,v=>obj(v)&&bool(v.hired)&&bool(v.enabled)))||!opt(s.mastery,v=>record(v,jobs,count)))return false;
  if(s.version!==2)return !release&&(s.version===1||s.version==null)&&s.level<=6;
  if(!['growth','shift','report','complete'].includes(s.phase)||s.level>5&&!s.businessPath&&s.phase!=='growth'||s.phase==='growth'&&(s.level!==6||s.businessPath!=null)||s.phase==='complete'&&s.level!==17)return false;
  if(!opt(s.buildingTier,v=>int(v,0,3))||!opt(s.drinkLevel,v=>int(v,1,6))||!opt(s.trimFinish,v=>['classic','seafoam','ocean','sunset','eucalyptus'].includes(v))||!opt(s.prestige,v=>int(v,0,2))||!opt(s.excellenceStreak,v=>int(v,0,4))||!opt(s.totalServed,count)||!opt(s.id,count))return false;
  if(!['shift','report'].includes(s.phase))return !s.bonusMode;
  if(!time(s.elapsed)||!Array.isArray(s.shiftOrders)||!int(s.shiftOrders.length,1,40)||!s.shiftOrders.every(v=>order(v))||!int(s.spawned,0,s.shiftOrders.length)||!num(s.lastSpawn,-100000,1e9)||!obj(s.stats))return false;
  const stats=s.stats;
  for(const k of ['served','missed','quick','burns','waste','revenue','ingredients'])if(!count(stats[k]))return false;
  for(const k of ['donated','angry','bumps','streak','bestStreak'])if(!opt(stats[k],count))return false;
  if(!time(stats.serviceTime)||stats.served+stats.missed>s.spawned||stats.quick>stats.served||!Array.isArray(stats.staffUsed)||stats.staffUsed.length>5||!stats.staffUsed.every(v=>jobs.includes(v)))return false;
  if(!opt(s.drinkQueue,v=>int(v,0,8))||!opt(s.drinkDue,time)||!opt(s.drinkOwner,v=>v==='0'||v==='1')||!opt(s.staffNext,v=>record(v,jobs,time))||!opt(s.tutorialStep,v=>int(v,0,4))||!opt(s.tutorialCustomer,count))return false;
  if(s.bonusMode===true&&!obj(s.bonusDef))return false;
  if(s.bonusMode===true){
   const b=s.bonusDef;
   if(b.name!=='Midnight munchies'||b.short!=='NIGHT RUSH'||b.day!=='BONUS'||b.start!==1260||b.end!==1380||b.interval!==3400||b.patience!==36000||!Array.isArray(b.orders)||b.orders.length!==8||!b.orders.every(v=>order(v)))return false;
  }
  if(!opt(s.bonusMode,bool)||!opt(s.bonusAvailable,bool)||!opt(s.tutorialActive,bool))return false;
  if(s.phase==='report'){
   const r=s.reportSummary;
   if(!obj(r)||!num(r.shiftRating,0,5)||!count(r.bonus)||!count(r.wages)||!count(r.overhead)||!count(r.cost)||!num(r.profit,-1e8,1e8)||stats.served+stats.missed!==s.shiftOrders.length)return false;
   if(!opt(r.prestigeReview,v=>obj(v)&&['award','loss'].includes(v.type)&&int(v.to,0,2)&&opt(v.from,n=>int(n,0,2))))return false;
   return true;
  }
  if(!Array.isArray(s.customers)||s.customers.length>8||!Array.isArray(s.tickets)||s.tickets.length>8||!obj(s.stationState))return false;
  const ids=new Set(),indices=new Set(),slots=new Set();
  for(const c of s.customers){
   if(!obj(c)||!int(c.id,1,1e8)||ids.has(c.id)||!['enter','counter','waiting','exit'].includes(c.stage)||!Array.isArray(c.person)||c.person.length!==2||!own(roleNames,c.person[0])||c.person[1]!==roleNames[c.person[0]]||!order(c.order)||!int(c.orderIndex,0,s.spawned-1)||indices.has(c.orderIndex)||!num(c.patience,1000,200000)||!int(c.slot,-1,7)||!time(c.born)||!opt(c.taken,time)||!point([c.x,c.y])||!opt(c.target,point)||!opt(c.face,v=>['','1','-1'].includes(v)))return false;
   if(!opt(c.path,v=>Array.isArray(v)&&v.length<=80&&v.every(point))||!['table','seated','angrySeen','bumpSeen','offstage'].every(k=>opt(c[k],bool)))return false;
   if(c.stage==='waiting'){if(c.slot<0||slots.has(c.slot)||!time(c.taken))return false;slots.add(c.slot)}
   ids.add(c.id);indices.add(c.orderIndex);
  }
  const ticketIds=new Set();
  for(const t of s.tickets){
   if(!obj(t)||!ids.has(t.customerId)||t.id!==t.customerId||ticketIds.has(t.id)||!order(t.need)||!order(t.done,12,true)||!Object.keys(t.done).every(k=>own(t.need,k)&&t.done[k]<=t.need[k])||!opt(t.readyAt,time))return false;
   const c=s.customers.find(c=>c.id===t.customerId);
   if(c.stage!=='waiting'||Object.keys(t.need).length!==Object.keys(c.order).length||!Object.keys(t.need).every(k=>t.need[k]===c.order[k]))return false;
   ticketIds.add(t.id);
  }
  if(s.customers.some(c=>c.stage==='waiting'&&!ticketIds.has(c.id)))return false;
  if(s.stats.served+s.stats.missed+s.customers.filter(c=>c.stage!=='exit').length!==s.spawned)return false;
  for(const k of ['chips','fish','burger']){
   const v=s.stationState[k];
   if(!obj(v)||!int(v.qty,0,8)||!['idle','cooking','ready','burn','fire','lifting'].includes(v.state)||!time(v.started)||!time(v.readyAt)||!opt(v.liftAt,time)||!opt(v.owner,bool)||v.state!=='idle'&&v.qty===0||v.state==='lifting'&&!time(v.liftAt)||['cooking','ready','burn','fire'].includes(v.state)&&v.readyAt<=v.started)return false;
  }
  return true;
 }
 function parse(raw,release=false){if(typeof raw!=='string'||raw.length>250000)return null;try{const value=JSON.parse(raw);return validate(value,release)?value:null}catch{return null}}
 return {parse,validate};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=SaveGuard;

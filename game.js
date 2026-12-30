const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const art='assets/art-v07/', floor=$('#floor'),ticketsEl=$('#tickets'),toast=$('#toast'),bell=$('#bell');
const roles=[['local','Local'],['surfer','Surfer'],['tradie','Tradie'],['tourist','Tourist'],['fisherman','Fisherman'],['parent','Parent'],['kid','School kid'],['oldmate','Old mate'],['cyclist','Cyclist'],['footy','Footy fan'],['hippie','Hippie'],['business','Office worker'],['diver','Diver'],['pirate','Pirate'],['alien','Alien'],['astronaut','Astronaut']];
const order=(chips=0,fish=0,burger=0,drink=0)=>Object.fromEntries(Object.entries({chips,fish,burger,drink}).filter(([,n])=>n));
const shifts=[
 {name:'Opening time',short:'OPENING',day:'DAY 1',start:540,end:630,interval:12000,patience:69000,orders:[order(1),order(0,0,0,1),order(1,1),order(1,0,1)]},
 {name:'Morning regulars',short:'MORNING',day:'DAY 1',start:630,end:690,interval:9500,patience:65000,orders:[order(1,0,0,1),order(1,1),order(0,0,1,1),order(2),order(0,1,0,1),order(1,0,1)]},
 {name:'Lunch rush',short:'LUNCH',day:'DAY 1',start:690,end:840,interval:7300,patience:59000,orders:[order(2,1),order(0,0,1,1),order(1,1,0,1),order(2,0,1),order(0,2),order(1,0,0,2),order(1,0,2),order(1,1,0,1)]},
 {name:'After-school crowd',short:'AFTER SCHOOL',day:'DAY 1',start:900,end:975,interval:6200,patience:54000,orders:[order(2,0,0,1),order(1,0,1,1),order(0,0,2,2),order(2,1),order(1,1,0,1),order(2,0,1),order(1,0,0,2),order(0,2,1),order(3),order(1,0,1,1)]},
 {name:'Friday sunset',short:'SUNSET',day:'DAY 2',start:960,end:1110,interval:5200,patience:50000,orders:[order(2,2),order(1,0,2,1),order(1,1,0,1),order(2,0,1),order(0,2,0,2),order(3,0,0,1),order(1,0,2,2),order(2,1,0,1),order(0,1,1),order(2,0,2),order(1,2,0,2),order(2,0,1,1)]},
 {name:'Saturday beach rush',short:'BEACH RUSH',day:'DAY 3',start:660,end:870,interval:4400,patience:47000,orders:[order(2,1,1),order(1,0,2,1),order(3,2),order(2,0,1,2),order(0,2,1,1),order(2,0,2),order(1,2,0,1),order(3,0,0,2),order(1,0,2,2),order(2,1,0,1),order(1,1,1,1),order(3,2,0,1),order(0,0,3,2),order(2,2,1,1)]}
];
const starterShifts=shifts.slice();
let businessPath=null,shiftOrders=shifts[0].orders.slice(),bonusMode=false,bonusDef=null,bonusAvailable=false;
const activeShift=()=>bonusMode?bonusDef:shifts[level]||shifts[0];
const staffDefs=[{kind:'drink',name:'Drinks assistant',threshold:6,cost:65,wage:6,sprite:'local',detail:'Pours drinks for open dockets'},{kind:'chips',name:'Fryer cook',threshold:12,cost:100,wage:10,sprite:'tradie',detail:'Loads, cooks and serves chips'},{kind:'fish',name:'Seafood cook',threshold:8,cost:120,wage:12,sprite:'fisherman',detail:'Handles fish batches'},{kind:'burger',name:'Grill cook',threshold:8,cost:120,wage:12,sprite:'parent',detail:'Handles burger batches'},{kind:'waiter',name:'Waiter',threshold:4,cost:160,wage:15,sprite:'business',detail:'Earns an extra $3 in tips per table meal'}];
const emptyMastery=()=>Object.fromEntries(staffDefs.map(d=>[d.kind,0]));
let mastery=emptyMastery(),staff={},drinkQueue=0,drinkDue=0,staffNext={},phase='menu',hasSession=false,reportSummary=null,savedAt=0,prestige=0,excellenceStreak=0,spawnRetry=0,manageReturnToReport=false,manageReturnToComplete=false,motionOwner=null,navViewport='';
function choosePath(path){if(!Object.hasOwn(branches,path)||RELEASE_BUILD&&path!=='original')return;businessPath=path;shifts.splice(0,shifts.length,...starterShifts,...expansionShifts(path))}
function forecast(sh,rep,n){
 const count=sh.orders.length;if(n===0)return count;
 return Math.max(2,Math.round(count*(.48+.145*Math.max(0,Math.min(7,rep)))));
}
function plan(sh,rep,n){
 const count=bonusMode?sh.orders.length:forecast(sh,rep,n);
 return Array.from({length:count},(_,i)=>({...sh.orders[i%sh.orders.length]}))
}
function staffCap(n=level){return n<3?0:n<6?1:n<12?2:3}
function usingStaff(k){return phase==='shift'&&!bonusMode&&!tutorialActive&&staffCap()>0&&!!staff[k]?.enabled}
function accruedCosts(){return phase==='shift'?((stats.ingredients||0)+(bonusMode?0:staffDefs.filter(d=>stats.staffUsed?.has(d.kind)).reduce((n,d)=>n+d.wage,0))+ (bonusMode?0:({original:6,cafe:12,premium:22}[businessPath]||0))):0}
function availableCash(){return Math.max(0,money-accruedCosts())}
function pending(k){return tickets.reduce((sum,t)=>sum+Math.max(0,(t.need[k]||0)-(t.done[k]||0)),0)}
const defs=[{kind:'chips',name:'Chip Fryer',cap:[3,4,5,6,7,8],cook:[7000,6500,6000,5400,5000,4600],cost:[45,90,160,290,480]},{kind:'fish',name:'Fish Fryer',cap:[2,3,4,5,6,7],cook:[8500,7900,7300,6600,6100,5600],cost:[50,100,175,310,520]},{kind:'burger',name:'Burger Grill',cap:[2,3,4,5,6,7],cook:[6500,6000,5500,5000,4600,4200],cost:[45,90,160,290,480]}];
const cfg=Object.fromEntries(defs.map(d=>[d.kind,{cap:d.cap[0],cook:d.cook[0],green:5500,burn:7500,level:1}]));
const stations={}; $$('.station').forEach(el=>stations[el.dataset.kind]={el,kind:el.dataset.kind,qty:0,state:'idle',started:0,readyAt:0});
let money=0,rating=3.5,id=0,level=0,elapsed=0,spawned=0,lastSpawn=0,customers=[],tickets=[],gameStarted=false,paused=false,reportOpen=false,lastFrame=0,stats={},totalServed=0,soundOn=true,tutorialActive=false,tutorialStep=0,tutorialCustomer=null,saveData=null,frameRunning=false;
const RELEASE_BUILD=false;
// Preserve legacy storage keys so existing shops survive the visual rebrand.
const SAVE=RELEASE_BUILD?'saltwater-release-v1':'saltwater-v09-campaign',BACKUP=SAVE+'-backup',LEGACY=RELEASE_BUILD?null:'saltwater-v08-campaign',PREFS=SAVE+'-sound';
let expectedSave=null,backupAt=-Infinity,storageConflict=false,storageBlocked=false;
function storageMessage(message){const el=$('#storageNotice');el.textContent=message;el.classList.toggle('hidden',!message)}
function loadSave(){
 try{
  expectedSave=localStorage.getItem(SAVE);
  const primary=SaveGuard.parse(expectedSave,RELEASE_BUILD),backup=SaveGuard.parse(localStorage.getItem(BACKUP),RELEASE_BUILD);
  const legacy=LEGACY?SaveGuard.parse(localStorage.getItem(LEGACY)):null;
  saveData=primary||backup||legacy;
  if(!primary&&backup)storageMessage('Recovered your last good save.');
  else if(expectedSave&&!saveData)storageMessage('Saved store could not be read. Start fresh only when ready.');
  soundOn=localStorage.getItem(PREFS)!=='off';
 }catch{storageBlocked=true;storageMessage('Saving is unavailable. Progress may be lost if you leave.')}
 $('#continueGame').classList.toggle('hidden',!saveData);
 $('#soundToggle').setAttribute('aria-pressed',String(soundOn));$('#soundToggle').setAttribute('aria-label','Sound '+(soundOn?'on':'off'));
}
const clamp=(n,a,b,def=a)=>Number.isFinite(n)?Math.max(a,Math.min(b,n)):def;
loadSave();
function saveCheckpoint(){saveSnapshot()}
function saveSnapshot(){
 if(!hasSession||phase==='menu'||storageConflict)return false;
 try{
  const customerData=customers.map(c=>({id:c.id,stage:c.stage,person:c.person,order:c.order,patience:c.patience,table:c.table,orderIndex:c.orderIndex,path:c.path,slot:c.slot,born:c.born,taken:c.taken,seated:c.seated,target:c.target,angrySeen:c.angrySeen,bumpSeen:c.bumpSeen,offstage:c.offstage,x:c.x,y:c.y,face:c.el.style.getPropertyValue('--face')}));
  const state={version:2,build:RELEASE_BUILD?'release':'tester',phase,level,money,rating,prestige,excellenceStreak,totalServed,id,businessPath,mastery,staff,buildingTier,trimFinish,drinkLevel,equipment:Object.fromEntries(defs.map(d=>[d.kind,cfg[d.kind].level])),
   elapsed,spawned,lastSpawn,shiftOrders,bonusMode,bonusDef,bonusAvailable,reportSummary,stats:{...stats,staffUsed:[...(stats.staffUsed||[])]},drinkQueue,drinkDue,drinkOwner:$('#drink').dataset.owner,staffNext,
   tutorialActive,tutorialStep,tutorialCustomer:tutorialCustomer?.id??null,customers:customerData,tickets:tickets.map(t=>({id:t.id,customerId:t.customer.id,need:t.need,done:t.done,readyAt:t.readyAt})),stationState:Object.fromEntries(Object.entries(stations).map(([k,s])=>[k,{qty:s.qty,state:s.state,started:s.started,readyAt:s.readyAt,liftAt:s.liftAt,owner:s.owner}]))};
  const raw=JSON.stringify(state),now=performance.now();
  if(!SaveGuard.parse(raw,RELEASE_BUILD))throw new Error('Invalid save snapshot');
  const current=localStorage.getItem(SAVE);
  if(current!==expectedSave){handleSaveConflict();return false}
  if(current===raw){savedAt=now;return true}
  // Keep a last verified checkpoint; never replace a valid backup with corrupt data.
  if(current&&SaveGuard.parse(current,RELEASE_BUILD)&&now-backupAt>=5000){localStorage.setItem(BACKUP,current);backupAt=now}
  localStorage.setItem(SAVE,raw);expectedSave=raw;saveData=state;
  if(LEGACY)localStorage.removeItem(LEGACY);
  if(storageBlocked||$('#storageNotice').textContent==='Recovered your last good save.'){storageBlocked=false;storageMessage('')}
  savedAt=now;return true;
 }catch(e){if(!storageBlocked){console.warn('Could not save store',e);storageBlocked=true;storageMessage('Unable to save. Keep the game open until saving is restored.')}savedAt=performance.now();return false}
}
function handleSaveConflict(){
 storageConflict=true;paused=true;$('#app').classList.add('paused');
 $('#storageConflict').classList.remove('hidden');
}
window.addEventListener('storage',e=>{if((e.key===SAVE||e.key===null)&&e.newValue!==expectedSave){if(hasSession)handleSaveConflict();else loadSave()}});
$('#reloadStore').onclick=()=>location.reload();
document.addEventListener('visibilitychange',()=>{if(document.hidden){saveSnapshot();clearServiceFeedback()}else lastFrame=performance.now()});
window.addEventListener('pagehide',saveSnapshot);
document.addEventListener('click',()=>{if(hasSession)queueMicrotask(saveSnapshot)});
document.addEventListener('pointerup',()=>{if(hasSession)queueMicrotask(saveSnapshot)});
function restore(){if(!saveData)return;money=Math.floor(clamp(saveData.money,0,99999999));prestige=Math.floor(clamp(saveData.prestige,0,2));excellenceStreak=Math.floor(clamp(saveData.excellenceStreak,0,4));rating=clamp(saveData.rating,0,5+prestige,3.5);totalServed=Math.floor(clamp(saveData.totalServed,0,9999999));id=Math.floor(clamp(saveData.id,0,9999999));level=saveData.level;
 if(saveData.businessPath&&Object.hasOwn(branches,saveData.businessPath))choosePath(saveData.businessPath);
 buildingTier=Math.floor(clamp(saveData.buildingTier,0,renovations.length-1));trimFinish=buildingTier>0&&typeof saveData.trimFinish==='string'&&Object.hasOwn(trimFinishes,saveData.trimFinish)?saveData.trimFinish:'classic';drinkLevel=Math.floor(clamp(saveData.drinkLevel,1,drinksDef.cap.length));updateVenueArt();
 for(const d of staffDefs){mastery[d.kind]=Math.floor(clamp(saveData.mastery?.[d.kind],0,999999));if(saveData.staff?.[d.kind]?.hired)staff[d.kind]={hired:true,enabled:!!saveData.staff[d.kind].enabled}}
 let active=0;for(const d of staffDefs)if(staff[d.kind]?.enabled&&++active>staffCap(saveData.phase==='report'?Math.min(17,level+1):level))staff[d.kind].enabled=false;
 for(const d of defs){let l=Math.floor(clamp(saveData.equipment?.[d.kind],1,d.cap.length));Object.assign(cfg[d.kind],{level:l,cap:d.cap[l-1],cook:d.cook[l-1]})}}
let audioCtx;
function tone(freq=440,dur=.06,type='square',vol=.035){if(!soundOn)return;try{audioCtx ||= new(window.AudioContext||window.webkitAudioContext)();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.value=freq;g.gain.value=vol;o.connect(g);g.connect(audioCtx.destination);o.start();g.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+dur);o.stop(audioCtx.currentTime+dur)}catch{}}
function buzz(ms=25){if(soundOn)try{navigator.vibrate?.(ms)}catch{}}
function say(s,ms=1000){toast.textContent=s;toast.classList.add('show');clearTimeout(say.t);say.t=setTimeout(()=>toast.classList.remove('show'),ms)}
function clockText(m){return Math.floor(m/60)%24+':'+String(m%60).padStart(2,'0')}
function updateHUD(){
 $('#money').textContent=availableCash();$('#rating').textContent=rating.toFixed(1);$('#ratingLabel').textContent=prestige===2?'LEGENDARY':prestige===1?'ICONIC':'RATING';$('#rating').closest('.hud-box').dataset.prestige=String(prestige);
 const sh=activeShift(), resolved=(stats.served||0)+(stats.missed||0), f=reportOpen?1:Math.min(.99,elapsed/(sh.interval*(shiftOrders.length-1)+24000));
 $('#clock').textContent=clockText(Math.round(sh.start+(sh.end-sh.start)*f));
 $('#shiftLabel').textContent=bonusMode?'BONUS · NIGHT':'L'+(level+1)+' · '+sh.short;
 $('#shiftProgress').textContent=resolved+'/'+shiftOrders.length+' CUSTOMERS · '+sh.day;
 $('#shiftBar').style.width=100*resolved/shiftOrders.length+'%';
}
// Separate queue destinations and dynamically route customers around one another.
const door=[7,56],counter=[50,83],exitDoor=[1,56];
const slots=[[27,81],[76,81],[42.5,51],[59,39],[54,64],[40,35],[42,55],[61,61]];
const maxOnFloor=()=>floor.clientHeight<310?4:5;
function place(c,x,y){c.x=x;c.y=y;c.el.style.left=x+'%';c.el.style.top=y+'%';c.el.style.zIndex=String(10+Math.floor(y));c.el.style.setProperty('--depth',String(.77+y*.0028))}
function route(c,points,next,planned){
 c.target=points[points.length-1];c.arrive=next;c.path=planned??navigation.path(c,c.target)??[];c.navRetry=elapsed+280;c.el.classList.toggle('walking',motionOwner===c.id&&c.path.length>0);
}
function bump(c,others){
 if(!others.length)return;const angry=[c,...others].find(o=>o.angrySeen&&!o.bumpSeen&&o.stage!=='exit');
 if(!angry)return;angry.bumpSeen=true;angry.el.classList.add('bumped');setTimeout(()=>angry.el?.classList.remove('bumped'),350);
 if(!bonusMode){rating=Math.max(0,rating-.025);stats.bumps=(stats.bumps||0)+1;say('CUSTOMERS ARE GETTING RESTLESS',900)}
}
function advance(c,dt){
 if(!c.arrive)return;
 if(c.offstage){const p=navigation.nearest(c,...door);if(!p)return;c.offstage=false;c.el.style.visibility='';place(c,...p)}
 if(!c.path.length){
  if(c.target&&Math.hypot(c.target[0]-c.x,c.target[1]-c.y)<.04){c.el.classList.remove('walking');let f=c.arrive;c.arrive=null;f();return}
  if(elapsed<c.navRetry)return;
  c.path=navigation.path(c,c.target)||[];c.navRetry=elapsed+320;if(!c.path.length){c.el.classList.remove('walking');return}
  c.el.classList.add('walking')
 }
 const g=navigation.context(c);
 while(c.path.length&&dt>0){
  const [x,y]=c.path[0],dx=x-c.x,dy=y-c.y,dist=Math.hypot(dx*g.w/100,dy*g.h/100),speed=158;
  if(Math.abs(dx)>.4)c.el.style.setProperty('--face',dx<0?-1:1);
  const f=dist<=speed*dt/1000||dist===0?1:speed*dt/1000/dist,nx=c.x+dx*f,ny=c.y+dy*f;
  if(!navigation.segment(c,c.x,c.y,nx,ny,g)){
   bump(c,navigation.blockers(c,nx,ny,g));c.path=[];c.navRetry=elapsed+200+(c.id%3)*80;c.el.classList.remove('walking');return
  }
  place(c,nx,ny);if(f===1){dt-=dist/speed*1000;c.path.shift()}else dt=0;
 }
 if(!c.path.length&&c.arrive){c.el.classList.remove('walking');let f=c.arrive;c.arrive=null;f()}
}
// A single doorway is a real bottleneck. Give one traveller a right of way while
// the other guests wait for their turn rather than trying to squeeze through.
function reflowCrowd(){
 const g=navigation.geometry(),key=g.w+'x'+g.h;if(key===navViewport)return;navViewport=key;
 const visible=customers.filter(c=>!c.offstage),overlap=visible.some((c,i)=>visible.slice(i+1).some(o=>navigation.intersects(navigation.rect(c,c.x,c.y,g),navigation.rect(o,o.x,o.y,g))));
 if(!overlap)return;
 motionOwner=null;
 for(const c of customers)c.offstage=true;
 for(const c of customers){
  const at=navigation.nearest(c,c.x,c.y);
  if(at){c.offstage=false;c.el.style.visibility='';place(c,...at)}
  else{c.el.style.visibility='hidden';if(!c.arrive&&c.stage==='waiting')route(c,[slots[c.slot]||[43,64]],()=>arriveWaiting(c));else if(!c.arrive&&c.stage==='counter')route(c,[counter],()=>arriveCounter(c))}
  if(c.arrive){c.path=[];c.navRetry=elapsed}
 }
}
function moveCrowd(dt){
 reflowCrowd();let mover=customers.find(c=>c.id===motionOwner&&c.arrive);
 if(!mover){
  motionOwner=null;
  const candidates=customers.filter(c=>c.arrive&&elapsed>=c.navRetry-320).sort((a,b)=>(b.stage==='exit')-(a.stage==='exit')||a.x-b.x||a.id-b.id);
  for(const c of candidates){
   if(c.offstage){mover=c;break}
   const path=navigation.path(c,c.target);
   if(path){c.path=path;mover=c;break}
   c.navRetry=elapsed+400;
  }
  if(mover)motionOwner=mover.id
 }
 for(const c of customers)if(c!==mover)c.el.classList.remove('walking');
 if(!mover)return;
 mover.el.classList.toggle('walking',!!mover.path.length);
 const x=mover.x,y=mover.y;advance(mover,dt);
 if(!mover.arrive||(!mover.path.length&&Math.hypot(x-mover.x,y-mover.y)<.001))motionOwner=null
}
function spawn(){
 const sh=activeShift();if(spawned>=shiftOrders.length||elapsed<spawnRetry||customers.some(c=>['enter','counter'].includes(c.stage)||c.arrive)||customers.filter(c=>c.stage!=='exit').length>=maxOnFloor())return false;
 const i=spawned,p=roles[(i+level*3)%Math.min(roles.length,8+level*2)];
 const c={id:id+1,stage:'enter',person:p,order:{...shiftOrders[i]},patience:Math.round(sh.patience*(1+(bonusMode?0:renovations[buildingTier].patience))),table:false,orderIndex:i,path:[],slot:-1,born:elapsed};
 makeCustomer(c);place(c,...door);
 const path=navigation.free(c,...door)?navigation.path(c,counter):null;
 if(!path){c.el.remove();spawnRetry=elapsed+320;return false}
 id++;spawned++;customers.push(c);route(c,[counter],()=>arriveCounter(c),path);return true;
}
function makeCustomer(c){
 const el=document.createElement('button');el.type='button';el.className='customer';el.dataset.id=c.id;el.setAttribute('aria-label','Customer '+c.person[1]);
 const src=art+'npc-'+c.person[0]+'.webp';
 el.innerHTML='<span class="foot-shadow"></span><span class="walker"><img class="sprite body" src="'+src+'" alt=""><img class="sprite leg left" src="'+src+'" alt=""><img class="sprite leg right" src="'+src+'" alt=""></span><em class="mood"></em><span class="order-bubble">!</span>';
 c.el=el;floor.append(el);el.onclick=()=>{if(c.stage==='counter')takeOrder(c)};
 if(c.stage==='counter')el.classList.add('counter');if(c.stage==='exit')el.classList.add('leaving');if(c.stage==='waiting'&&c.table)el.classList.add('dine-in');if(c.face)el.style.setProperty('--face',c.face);return el;
}
function arriveCounter(c){c.stage='counter';c.born=elapsed;c.el.classList.add('counter');c.el.style.setProperty('--face',1);tone(660,.05);if(tutorialActive&&!tutorialCustomer){tutorialCustomer=c;showTutorialStep(0)}}
function arriveWaiting(c){c.el.style.setProperty('--face',1);c.seated=true}
function arriveExit(c){c.el.remove();customers=customers.filter(x=>x!==c)}
function takeOrder(c){if(!gameStarted||paused||c.stage!=='counter'||(tutorialActive&&c!==tutorialCustomer))return;
 const used=new Set(customers.filter(x=>x!==c&&x.slot>=0&&x.stage!=='exit').map(x=>x.slot)),branch=bonusMode?null:branches[businessPath];
 const wantsTable=branch&&level>=6&&((c.orderIndex%4)<Math.round(branch.service*4)),choices=wantsTable?[6,7,0,1,2,3,4,5]:[0,1,2,3,4,5];
 let chosen=-1,path=null;
 for(const i of choices){if(used.has(i)||!navigation.free(c,...slots[i]))continue;const planned=navigation.path(c,slots[i]);if(planned){chosen=i;path=planned;break}}
 if(chosen<0){say('LET A CUSTOMER THROUGH FIRST');return}
 c.slot=chosen;c.table=chosen>=6;
 c.stage='waiting';c.taken=elapsed;c.el.classList.remove('counter');c.el.classList.toggle('dine-in',c.table);route(c,[slots[chosen]],()=>arriveWaiting(c),path);
 tickets.push({id:c.id,customer:c,need:{...c.order},done:{}});buzz(28);tone(520,.045);say('ORDER #'+c.id+' TAKEN');renderTickets();$('.hint').classList.add('hide');if(tutorialActive&&c===tutorialCustomer){tutorialStep=1;showTutorialStep(1)}
}
function exit(c){c.stage='exit';c.slot=-1;c.el.classList.remove('counter','angry','meal-ready','dine-in');c.el.classList.add('leaving');c.el.onclick=null;
 // Leave through clear centre and below left table, never through furniture.
 route(c,[exitDoor],()=>arriveExit(c));
}
function renderTickets(){const previousScroll=ticketsEl.scrollLeft;ticketsEl.innerHTML='';if(!tickets.length)ticketsEl.innerHTML='<div class="empty"><span>ORDER DOCKETS</span>No open orders.</div>';
 for(const t of tickets){let d=document.createElement('div');d.className='ticket'+(isReady(t)?' ready':'');d.dataset.id=t.id;const total=Object.values(t.need).reduce((a,b)=>a+b,0),done=Object.entries(t.need).reduce((s,[k,n])=>s+Math.min(n,t.done[k]||0),0);
 const items=Object.entries(t.need).map(([k,n])=>{const left=Math.max(0,n-(t.done[k]||0));return '<div class="ticket-item '+(!left?'done':'')+'" aria-label="'+k+' '+left+' remaining"><img src="'+((k==='chips'||k==='drink')?'assets/art-v101/':art)+k+'.webp" alt="'+k+'"><div class="counts">'+(left?'×'+left:'✓')+'</div></div>'}).join('');
 d.innerHTML='<div class="ticket-title"><b>#'+String(t.id).padStart(2,'0')+'</b><span>'+(t.customer.table?'T'+(t.customer.slot-5)+' · ':'')+t.customer.person[1]+'</span></div><div class="ticket-items">'+items+'</div>'+'<div class="ticket-patience"><i></i></div>';ticketsEl.append(d)}ticketsEl.scrollLeft=previousScroll;
}
function isReady(t){return Object.entries(t.need).every(([k,n])=>(t.done[k]||0)>=n)}
function fulfill(kind,n,owner=true){
 let supplied=0,donatedBefore=stats.donated||0;for(let x=0;x<n;x++){let t=tickets.find(t=>(t.done[kind]||0)<(t.need[kind]||0));if(!t){stats.donated=(stats.donated||0)+1;continue}t.done[kind]=(t.done[kind]||0)+1;supplied++}
 if(owner&&!bonusMode)mastery[kind]=(mastery[kind]||0)+supplied;
 completeReadyOrders();
 renderTickets();return {supplied,donated:(stats.donated||0)-donatedBefore};
}
// All completed dockets go out immediately, including table orders.
function completeReadyOrders(){
 let changed=false;
 for(const t of tickets.slice())if(isReady(t)){
  if(t.customer.table&&!bonusMode&&!usingStaff('waiter'))mastery.waiter++;
  completeOrder(t);changed=true
 }
 if(changed)renderTickets()
}
function ringBell(){if($('#shop').classList.contains('pickup-bell')){bell.classList.remove('ring');void bell.offsetWidth;bell.classList.add('ring')}tone(1046,.08,'sine',.055);setTimeout(()=>tone(1318,.11,'sine',.04),70)}
let fxTimer=0,fxLast=-Infinity,fxTotal=0,fxMilestone=0;
function clearServiceFeedback(){clearTimeout(fxTimer);$('#serviceFx').classList.add('hidden');$('#serviceFx').replaceChildren();fxLast=-Infinity;fxTotal=0;fxMilestone=0}
function resetServiceStreak(){stats.streak=0}
function serviceFeedback(reward,quick){
 const streak=quick?Math.max(0,stats.streak||0)+1:0;
 stats.streak=streak;stats.bestStreak=Math.max(stats.bestStreak||0,streak);
 const milestone=quick&&(streak===3||streak===5||streak===8||streak>=10&&streak%5===0)?streak:0;
 const now=performance.now(),box=$('#serviceFx');
 toast.classList.remove('show');clearTimeout(say.t);
 if(now-fxLast>420){fxTotal=0;fxMilestone=0}
 fxTotal+=reward;fxMilestone=Math.max(fxMilestone,milestone);fxLast=now;
 const message=fxMilestone?fxMilestone+' QUICK ORDERS!':quick?'GOOD ON YA!':'ORDER OUT!';
 box.innerHTML='<div class="service-burst '+(fxMilestone?'streak-burst':quick?'quick-burst':'')+'"><img class="burst-star" src="'+art+(quick||fxMilestone?'star.webp':'coin.webp')+'" alt=""><div><b>'+message+'</b><span><img src="'+art+'coin.webp" alt=""> +$'+fxTotal+'</span></div>'+(fxMilestone?'<i class="burst-spark s1">✦</i><i class="burst-spark s2">✦</i><i class="burst-spark s3">✦</i>':'')+'</div>';
 box.classList.remove('hidden');clearTimeout(fxTimer);fxTimer=setTimeout(()=>{box.classList.add('hidden');box.replaceChildren();fxTotal=0;fxMilestone=0},fxMilestone?1800:1150);
 const cashBox=$('#money').closest('.hud-box');cashBox.classList.remove('cash-pop');void cashBox.offsetWidth;cashBox.classList.add('cash-pop');
 if(milestone){const ratingBox=$('#rating').closest('.hud-box');ratingBox.classList.remove('rating-pop');void ratingBox.offsetWidth;ratingBox.classList.add('rating-pop');buzz(65);tone(1568,.12,'sine',.035)}
}
function completeOrder(t){if(!tickets.includes(t))return;const age=elapsed-t.customer.taken,quick=age<22000,price={chips:5,fish:8,burger:10,drink:4},base=Object.entries(t.need).reduce((a,[k,n])=>a+price[k]*n,0),tip=quick?4:0,reward=Math.round((base+tip)*(bonusMode?1.65:(branches[businessPath]?.price||1))+(t.customer.table?3+(usingStaff('waiter')?3:0):0));
 money=Math.min(CASH_LIMIT,money+reward);stats.revenue+=reward;stats.served++;totalServed++;stats.quick+=quick?1:0;stats.serviceTime+=age;if(!bonusMode)rating=Math.min(5+prestige,rating+(quick?.13:.075));ringBell();exit(t.customer);tickets=tickets.filter(x=>x!==t);buzz(50);serviceFeedback(reward,quick);
 if(tutorialActive&&t.customer===tutorialCustomer){tutorialActive=false;tutorialCustomer=null;clearTutorialTarget();$('#tutorial').classList.add('hidden');lastSpawn=elapsed}
}
function allowed(s,auto=false){return gameStarted&&!paused&&(!tutorialActive||s.kind==='chips')&&(auto||!usingStaff(s.kind))}
function pulse(el,kind='ok'){
 el.classList.remove('pulse-ok','pulse-no');void el.offsetWidth;el.classList.add(kind==='ok'?'pulse-ok':'pulse-no');
}
function floatStation(el,copy,kind='cost'){
 const old=el.querySelector('.station-float');if(old)old.remove();const tag=document.createElement('span');tag.className='station-float '+kind;tag.textContent=copy;el.append(tag);setTimeout(()=>tag.remove(),900)
}
function stationTap(s,auto=false){if(!allowed(s,auto)){if(!auto&&usingStaff(s.kind))say('STAFF ARE WORKING THIS STATION');return}
 if(s.state==='fire'){resetStation(s);say('FIRE OUT — BACK TO WORK');pulse(s.el);return}
 if(s.state!=='idle'||(tutorialActive&&tutorialStep!==1)){if(!auto)pulse(s.el,'no');return}
 if(s.qty<cfg[s.kind].cap){s.qty++;const cost=({chips:1,fish:2,burger:2})[s.kind];stats.ingredients+=cost;if(!auto)floatStation(s.el,'−$'+cost);buzz(12);tone(250+s.qty*45,.035);drawStation(s);pulse(s.el);if(tutorialActive){tutorialStep=2;showTutorialStep(2)}}else if(!auto){pulse(s.el,'no');say('BASKET FULL · SWIPE DOWN')}}
function startStation(s,auto=false){if(!allowed(s,auto)){if(!auto&&usingStaff(s.kind))say('STAFF ARE WORKING THIS STATION');return}if(s.state!=='idle'||!s.qty||(tutorialActive&&tutorialStep!==2)){if(!auto){pulse(s.el,'no');if(!s.qty)say('TAP TO LOAD FIRST')}return}
 s.state='cooking';s.started=elapsed;s.readyAt=elapsed+cfg[s.kind].cook*(auto?1.18:1);s.owner=!auto;drawStation(s);pulse(s.el);buzz(28);tone(180,.07);if(tutorialActive){tutorialStep=3;showTutorialStep(3)}}
function collect(s,auto=false){if(!allowed(s,auto))return;if(!['ready','burn'].includes(s.state)||(tutorialActive&&tutorialStep!==4)){if(!auto)pulse(s.el,'no');return}
 const burned=s.state==='burn',qty=s.qty;if(burned){resetServiceStreak();stats.waste+=qty;if(!bonusMode)rating=Math.max(0,rating-.10);say('BURNT BATCH — BINNED');tone(110,.12,'sawtooth')}else{const result=fulfill(s.kind,qty,s.owner!==false&&!auto);if(result.donated){floatStation(s.el,'♥ '+result.donated+' DONATED','donation');say('FRESH EXTRAS TO LOCAL SHELTER',1100)}buzz(45);tone(780,.055)}
 s.state='lifting';s.liftAt=elapsed+380;drawStation(s);pulse(s.el)}
function resetStation(s){Object.assign(s,{qty:0,state:'idle',started:0,readyAt:0,owner:true});drawStation(s)}
function drawStation(s){s.el.dataset.state=s.state;s.el.dataset.qty=s.qty;s.el.dataset.level=String(cfg[s.kind].level);for(const state of ['idle','cooking','ready','burn','fire','lifting'])s.el.classList.toggle(state,state===s.state);s.el.classList.toggle('staffed',usingStaff(s.kind));const food=s.el.querySelector('.station-food'),src=art+'food-'+s.kind+'-'+(['ready','burn','fire','lifting'].includes(s.state)?'cooked':'raw')+'.webp';if(!food.getAttribute('src')||food.getAttribute('src')!==src)food.src=src;
 const strong=s.el.querySelector('strong'),small=s.el.querySelector('small'),bar=s.el.querySelector('.bar i');strong.textContent=s.qty+'/'+cfg[s.kind].cap;
 const labels={idle:s.qty?'LOADED · SWIPE ↓':'TAP TO LOAD',cooking:'COOKING',ready:'READY · SWIPE ↑',burn:'BURNING! SWIPE ↑',fire:'FIRE — TAP!',lifting:'SENDING…'};small.textContent=usingStaff(s.kind)?'STAFF · '+s.state.toUpperCase():labels[s.state];if(s.state==='idle')bar.style.width='0';if(['ready','burn','lifting'].includes(s.state))bar.style.width='100%'}
for(const s of Object.values(stations)){let pointer=null,sy=null;
 s.el.addEventListener('pointerdown',e=>{if(pointer!==null||!e.isPrimary)return;pointer=e.pointerId;sy=e.clientY;s.el.classList.add('pressed');try{s.el.setPointerCapture(e.pointerId)}catch{}});
 const cancel=e=>{if(e.pointerId===pointer){pointer=null;sy=null;s.el.classList.remove('pressed')}};
 s.el.addEventListener('pointercancel',cancel);s.el.addEventListener('lostpointercapture',cancel);
 s.el.addEventListener('pointerup',e=>{if(e.pointerId!==pointer||sy===null)return;const dy=e.clientY-sy;cancel(e);if(dy>28)startStation(s);else if(dy<-28)collect(s);else stationTap(s)});
 s.el.addEventListener('keydown',e=>{if(e.repeat)return;if(e.key==='ArrowDown'){e.preventDefault();startStation(s)}else if(e.key==='ArrowUp'){e.preventDefault();collect(s)}else if(e.key==='Enter'||e.key===' '){e.preventDefault();s.state==='fire'?stationTap(s):s.state==='idle'?stationTap(s):collect(s)}})}
function drawDrink(){const el=$('#drink');el.dataset.level=String(drinkLevel);el.classList.toggle('staffed',usingStaff('drink'));el.classList.toggle('pouring',drinkQueue>0);$('#drinkCount').textContent=drinkQueue?String(drinkQueue):'READY';$('#drinkAction').textContent=usingStaff('drink')?'STAFF · AUTO':drinkQueue?'POURING…':'TAP TO POUR';el.querySelector('.drink-bar i').style.width=drinkQueue?Math.max(0,Math.min(100,100*(1-(drinkDue-elapsed)/drinkTime())))+'%':'0%'}
function pourDrink(auto=false){if(!gameStarted||paused||tutorialActive)return;if(!auto&&usingStaff('drink')){say('STAFF ARE WORKING THIS STATION');return}if(pending('drink')<=drinkQueue){if(!auto){pulse($('#drink'),'no');say('NO DRINKS NEEDED')}return}
 if(drinkQueue>=drinkCapacity()){if(!auto)pulse($('#drink'),'no');return}drinkQueue++;stats.ingredients++;if(!auto)floatStation($('#drink'),'−$1');if(drinkQueue===1){drinkDue=elapsed+drinkTime();$('#drink').dataset.owner=auto?'0':'1'}pulse($('#drink'));drawDrink();buzz(15);tone(600,.035)}
$('#drink').onclick=()=>pourDrink();
function finishDrink(){if(!drinkQueue||elapsed<drinkDue)return;let owner=$('#drink').dataset.owner!=='0';if(pending('drink')>0){fulfill('drink',1,owner);tone(760,.035);buzz(12)}drinkQueue--;drinkDue=elapsed+drinkTime();drawDrink()}
function upgradeRows(box){box.innerHTML='';for(const d of defs){let c=cfg[d.kind],idx=c.level-1,max=idx>=d.cap.length-1,cost=max?0:d.cost[idx],row=document.createElement('div');row.className='upgrade-row';row.innerHTML='<img src="'+art+'equipment-'+d.kind+'.webp" alt=""><b>'+d.name+' <span class="level">LV '+c.level+'</span></b><small>'+ (max?'Fully upgraded':c.cap+' → '+d.cap[idx+1]+' portions<br>'+ (c.cook/1000).toFixed(1)+'s → '+(d.cook[idx+1]/1000).toFixed(1)+'s')+'</small><button '+(max||availableCash()<cost?'disabled':'')+'>'+(max?'MAX':'$'+cost)+'</button>';row.querySelector('button').onclick=()=>buyUpgrade(d);box.append(row)}drinkUpgradeRow(box)}
function staffRows(box){
 const cap=staffCap(reportOpen?level+1:level),active=Object.values(staff).filter(s=>s.enabled).length;
 box.innerHTML='<div class="manager-note">STAFF ON SHIFT '+active+'/'+cap+'<small>Learn a job, then hire someone to help.</small></div>';
 for(const d of staffDefs){
  if(d.kind==='waiter'&&(!businessPath||businessPath==='original'))continue;
  const hired=staff[d.kind]?.hired,enabled=staff[d.kind]?.enabled,skill=mastery[d.kind]||0,locked=!hired&&(cap===0||skill<d.threshold),row=document.createElement('div');
  row.className='upgrade-row staff-row';
  row.innerHTML='<img src="'+art+'npc-'+d.sprite+'.webp" alt=""><b>'+d.name+' <span class="level">'+(enabled?'ON SHIFT':hired?'HIRED':'')+'</span></b><small>'+'$'+d.wage+'/shift · '+d.detail+'<br>'+(hired?'Toggle when you need help':'Mastery '+Math.min(skill,d.threshold)+'/'+d.threshold+' · Hire $'+d.cost)+'</small><button '+(!hired&&(locked||availableCash()<d.cost)||hired&&!enabled&&active>=cap?'disabled':'')+'>'+(hired?(enabled?'BENCH':'ASSIGN'):locked?'LOCKED':'$'+d.cost)+'</button>';
  row.querySelector('button').onclick=()=>{if(hired){if(!enabled&&active>=cap)return;staff[d.kind].enabled=!enabled}else{if(locked||availableCash()<d.cost)return;money-=d.cost;staff[d.kind]={hired:true,enabled:active<cap}}if(!reportOpen&&usingStaff(d.kind))stats.staffUsed.add(d.kind);saveSnapshot();Object.values(stations).forEach(drawStation);drawDrink();updateHUD();updateUpgradeUI();pulse(row);say(hired?(staff[d.kind].enabled?'STAFF ASSIGNED':'STAFF OFF DUTY'):d.name.toUpperCase()+' HIRED')};box.append(row)
 }
}
function growthRows(box){
 box.innerHTML='<button class="coast-preview" type="button"><img src="assets/art-v101/coastal-world.webp" alt=""><span>EXPLORE THE COAST <i>→</i></span></button><div class="growth-road"><div class="growth-stop done"><b>01 · THE LITTLE SHOP</b><small>Shifts 1–6 · build your reputation</small></div><div class="growth-stop '+(businessPath?'done':'next')+'"><b>02 · THE CROSSROADS</b><small>'+(businessPath?branches[businessPath].name:'Unlock the next chapter after shift 6')+'</small></div><div class="growth-stop '+(level>=6?'next':'')+'"><b>03 · EXPAND YOUR BUSINESS</b><small>12 new shifts · '+(businessPath&&businessPath!=='original'?'table service & staff':'bulk orders, new crowds & staff')+'</small></div><div class="growth-stop '+(prestige?'done':'next')+'"><b>✦ COASTAL EXCELLENCE AWARDS</b><small>Earn 6★ then 7★ through consecutive outstanding shifts after the crossroads.</small></div><div class="growth-stop future"><b>04 · FUTURE EXPANSIONS</b><small>New premises, patio, valet & new roles · planned</small></div></div>';
 box.querySelector('.coast-preview').onclick=openCoast;
 if(!businessPath&&reportOpen&&level>=3&&level<5&&!bonusMode){const btn=document.createElement('button');btn.className='primary';btn.textContent='EARLY EXPANSION PERMIT · $250';btn.disabled=money<250||rating<4.4;btn.onclick=()=>{if(money<250||rating<4.4)return;money-=250;openGrowth()};box.append(btn);box.insertAdjacentHTML('beforeend','<small class="path-note">Requires a 4.4★ reputation. Spend earned shop cash to reach the crossroads up to two shifts early.</small>')}
}
function updateUpgradeUI(){
 $('#upgradeCash').textContent='$'+availableCash();$('#reportCash').textContent='$'+money;$('#reservedCosts').textContent=accruedCosts()?'$'+accruedCosts()+' reserved for accrued shift costs':'';
 upgradeRows($('#upgradeList'));upgradeRows($('#reportUpgrades'));staffRows($('#staffList'));staffRows($('#reportStaff'));growthRows($('#growthList'));growthRows($('#reportGrowth'));buildingRows($('#buildingList'));testStoreRows($('#testStoreList'))
}
const managerSections={equipment:['upgradeList','Kitchen'],staff:['staffList','Staff'],growth:['growthList','Growth'],building:['buildingList','Build your shop'],store:['testStoreList','Shop']};
function selectTab(group,tab){
 if(group!=='manage'||tab!=='home'&&!managerSections[tab]||tab==='store'&&!TEST_STORE)return;
 const home=tab==='home';$('.pause-shell').dataset.section=tab;
 $('#managerHome').classList.toggle('hidden',!home);$('#managerDetail').classList.toggle('hidden',home);
 $('#managerBack').classList.toggle('hidden',home);$('#managerHeading').textContent=home?'Your shop':managerSections[tab][1];
 $('#managerIntro').textContent=home?(manageReturnToReport||manageReturnToComplete?'YOUR BUSINESS':'PAUSED'):'YOUR SHOP';
 for(const [key,[id]] of Object.entries(managerSections))$('#'+id).classList.toggle('hidden',key!==tab);
 $('.manager-content').scrollTop=0;
}
$$('#managerHome button[data-tab]').forEach(b=>b.onclick=()=>{if(b.dataset.tab==='building'){venuePreview='overview';buildingRows($('#buildingList'))}selectTab('manage',b.dataset.tab)});
$('#managerBack').onclick=()=>selectTab('manage','home');
function openGrowth(){
 $('#upgradeOverlay').classList.add('hidden');manageReturnToReport=false;phase='growth';hasSession=true;level=6;bonusMode=false;reportOpen=false;paused=true;$('#menu').classList.add('hidden');$('#shiftReport').classList.add('hidden');$('#growthOverlay').classList.remove('hidden');$('#app').classList.add('paused');const box=$('#pathChoices');box.innerHTML='';
 for(const [key,b] of Object.entries(branches)){if(RELEASE_BUILD&&key!=='original')continue;const el=document.createElement('button');el.className='path-choice';el.innerHTML='<img src="assets/art-v101/'+b.image+'" alt=""><span><b>'+b.name+'</b><em>'+b.subtitle+'</em><small>'+b.desc+'</small></span><i>→</i>';el.onclick=()=>{choosePath(key);$('#growthOverlay').classList.add('hidden');beginShift(6)};box.append(el)}saveSnapshot()
}
function buyUpgrade(d){let c=cfg[d.kind],idx=c.level-1;if(idx>=d.cap.length-1||availableCash()<d.cost[idx])return;money-=d.cost[idx];c.level++;c.cap=d.cap[idx+1];c.cook=d.cook[idx+1];drawStation(stations[d.kind]);updateHUD();updateUpgradeUI();saveSnapshot();buzz(60);tone(880,.1);say(d.name.toUpperCase()+' UPGRADED!')}
function openManager(fromReport=false){
 if(!gameStarted&&!reportOpen&&phase!=='complete')return;manageReturnToComplete=phase==='complete';manageReturnToReport=fromReport&&!manageReturnToComplete;paused=true;toast.classList.remove('show');clearServiceFeedback();
 if(manageReturnToComplete)$('#gameOver').classList.add('hidden');
 $('#closeUpgrades span').textContent=manageReturnToComplete||fromReport?'BACK TO RESULTS':'KEEP PLAYING';
 if(fromReport)$('#shiftReport').classList.add('hidden');testPath=businessPath||'starter';testShift=level;selectTab('manage','home');updateUpgradeUI();$('#upgradeOverlay').classList.remove('hidden');$('#app').classList.add('paused')
}
$('#upgradeBtn').onclick=()=>{if(gameStarted&&!reportOpen&&!storageConflict)openManager(false)};
$('#reportManage').onclick=()=>openManager(true);
$('#completeManage').onclick=()=>openManager(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#upgradeOverlay').classList.contains('hidden')&&$('#menuConfirm').classList.contains('hidden')&&$('#coastOverlay').classList.contains('hidden')){e.preventDefault();if($('.pause-shell').dataset.section!=='home')selectTab('manage','home');else $('#closeUpgrades').click()}});
$('#closeUpgrades').onclick=()=>{toast.classList.remove('show');clearTimeout(say.t);$('#upgradeOverlay').classList.add('hidden');if(manageReturnToComplete){manageReturnToComplete=false;showComplete();return}if(manageReturnToReport){manageReturnToReport=false;renderReport();paused=true;return}paused=false;lastFrame=performance.now();$('#app').classList.remove('paused')};
$('#reportToggleDetails').onclick=()=>{const details=$('#reportDetails'),open=details.classList.contains('hidden');details.classList.toggle('hidden',!open);$('#reportToggleDetails').textContent=open?'HIDE SHIFT DETAILS ▴':'VIEW SHIFT DETAILS ▾';$('#reportToggleDetails').setAttribute('aria-expanded',String(open))};
function clearTutorialTarget(){$$('.tutorial-target').forEach(x=>x.classList.remove('tutorial-target'))}
function showTutorialStep(step){clearTutorialTarget();$('#tutorial').classList.remove('hidden');const copy=[['1 · TAKE THE ORDER','Tap the customer at the order bench.','●'],['2 · LOAD THE CHIPS','Tap the chip fryer once to load one portion.','●'],['3 · START COOKING','Swipe down on the fryer to lower the basket.','↓'],['4 · LET THEM COOK','Watch for the green ready indicator!','…'],['5 · SEND THE CHIPS','Swipe up to lift and serve the chips.','↑']][step];$('#tutorialTitle').textContent=copy[0];$('#tutorialText').textContent=copy[1];$('#tutorialGesture').textContent=copy[2];(step===0?tutorialCustomer?.el:stations.chips.el)?.classList.add('tutorial-target')}
function setShopStyle(){
 updateVenueArt();$('#shop').dataset.shift=bonusMode?'night':String(level%6);$('#shop').dataset.path=businessPath||'starter';
 $('#counter span').textContent=businessPath?branches[businessPath].name.toUpperCase():'ORDER RAIL';
 const dineIn=!bonusMode&&level>=6&&!!businessPath&&businessPath!=='original';
 $('#shop').classList.toggle('table-service',dineIn);
 // Counter collection is introduced with casual dine-in. The premium restaurant has table service.
 // The bell is currently decorative; actual customer collection is deferred until dedicated seating gameplay.
 $('#shop').classList.toggle('pickup-bell',dineIn&&businessPath==='cafe');
}
function beginShift(n,tut=false){
 clearServiceFeedback();
 phase='shift';hasSession=true;reportSummary=null;level=n;setShopStyle();elapsed=0;shiftOrders=plan(activeShift(),rating,n);lastSpawn=-99999;spawned=0;spawnRetry=0;motionOwner=null;stats={served:0,missed:0,quick:0,streak:0,bestStreak:0,burns:0,waste:0,donated:0,angry:0,bumps:0,revenue:0,serviceTime:0,ingredients:0,staffUsed:new Set()};drinkQueue=0;drinkDue=0;staffNext={};customers=[];tickets=[];floor.innerHTML='';renderTickets();for(const s of Object.values(stations))resetStation(s);tutorialActive=tut;tutorialStep=0;tutorialCustomer=null;clearTutorialTarget();$('#tutorial').classList.add('hidden');$('.hint').classList.remove('hide');$('#shiftReport').classList.add('hidden');$('#growthOverlay').classList.add('hidden');$('#menu').classList.add('hidden');reportOpen=false;paused=false;gameStarted=true;$('#app').classList.remove('paused');lastFrame=performance.now();for(const d of staffDefs)if(usingStaff(d.kind))stats.staffUsed.add(d.kind);Object.values(stations).forEach(drawStation);drawDrink();updateHUD();say(bonusMode?'BONUS · NIGHT RUSH!':'SHIFT '+(n+1)+' · '+activeShift().name.toUpperCase(),1800);spawn();lastSpawn=0;saveSnapshot();
 if(!frameRunning){frameRunning=true;requestAnimationFrame(loop)}
}
const prestigeNames=['Coastal Award','Coastal Icon','Fry Tide Legend'];
function evaluatePrestige(success,profit){
 if(bonusMode||level<6)return null;
 const previous=prestige,eligible=success>=.95&&stats.served>0&&stats.quick/stats.served>=.72&&stats.burns===0&&(stats.waste+(stats.donated||0))<=2&&profit>0&&rating>=4.8+prestige;
 if(prestige>0&&(success<.7||stats.burns>=3||rating<4.4+prestige)){prestige=Math.max(0,Math.min(prestige-1,Math.floor(rating-4.4)));rating=Math.min(rating,5+prestige);excellenceStreak=0;return {type:'loss',from:previous,to:prestige}}
 if(eligible&&prestige<2){
  excellenceStreak++;
  const needed=prestige===0?3:4;
  if(excellenceStreak>=needed){prestige++;rating=5+prestige;excellenceStreak=0;return {type:'award',to:prestige}}
 }else if(!eligible)excellenceStreak=0;
 return null
}
function prestigeMessage(review){
 const el=$('#prestigeReport'),detail=$('#prestigeDetails');el.classList.add('hidden');detail.textContent='';
 if(level<6&&!prestige)return;
 if(review?.type==='award'){el.classList.remove('hidden');el.dataset.tier=String(prestige);el.innerHTML='<b>✦ '+(review.to===1?'SIX-STAR COASTAL ICON':'SEVEN-STAR FRY TIDE LEGEND')+' ✦</b><small>Coastal excellence award earned!</small>';return}
 if(review?.type==='loss'){el.classList.remove('hidden');el.dataset.tier=String(prestige);el.innerHTML='<b>COASTAL AWARD UNDER REVIEW</b><small>Build up your service again.</small>';return}
 if(prestige===2){detail.textContent='Seven-star Fry Tide Legend • Keep up exceptional service.';return}
 detail.textContent='Coastal award progress '+excellenceStreak+'/'+(prestige===0?3:4)+' outstanding profitable shifts. Serve ≥95%, ≥72% quickly, no burnt batches and ≤2 excess portions.';
}
function finishShift(){
 if(phase!=='shift')return;clearServiceFeedback();
 const sh=activeShift();toast.classList.remove('show');phase='report';reportOpen=true;paused=true;$('#app').classList.add('paused');
 for(const s of Object.values(stations)){if(s.state==='ready'){stats.donated=(stats.donated||0)+s.qty}else if(!['lifting','fire'].includes(s.state))stats.waste+=s.qty}
 const wages=bonusMode?0:staffDefs.filter(d=>stats.staffUsed.has(d.kind)).reduce((n,d)=>n+d.wage,0);
 const success=stats.served/shiftOrders.length,shiftRating=Math.max(0,Math.min(5,5*success-.35*stats.burns)),bonus=bonusMode?0:success>=.9&&shiftRating>=4.5?Math.round(stats.revenue*.25)+10:success>=.75&&shiftRating>=3.5?Math.round(stats.revenue*.1):0;
 const overhead=bonusMode?0:({original:6,cafe:12,premium:22}[businessPath]||0),cost=stats.ingredients+wages+overhead,profit=stats.revenue+bonus-cost;money=Math.min(CASH_LIMIT,Math.max(0,money+bonus-cost));
 bonusAvailable=!bonusMode&&(level+1)%3===0&&rating>=4.3&&shiftRating>=4.5&&level<17;
 const prestigeReview=evaluatePrestige(success,profit);reportSummary={shiftRating,bonus,wages,overhead,cost,profit,prestigeReview};renderReport();saveSnapshot();tone(660,.12,'sine');setTimeout(()=>tone(880,.15,'sine'),130)
}
function renderReport(){
 const sh=activeShift(),{shiftRating,bonus,wages,overhead,cost,profit}=reportSummary;
 $('#reportKicker').textContent=bonusMode?'BONUS · MIDNIGHT MUNCHIES':'SHIFT '+(level+1)+' OF 18 · '+sh.short;
 $('#reportTitle').textContent=shiftRating>=4.5?'Great shift!':shiftRating>=3?'Nice work!':'Keep going!';
 $('#reportStars').innerHTML=Array.from({length:5},(_,i)=>'<img class="report-star '+(i<Math.round(shiftRating)?'earned':'empty-star')+'" src="'+art+'star.webp" alt="" style="--star-delay:'+i*90+'ms">').join('');$('#reportStars').setAttribute('aria-label',Math.round(shiftRating)+' out of 5 stars');
 const hero=[['Customers',stats.served+'/'+shiftOrders.length],['Profit',(profit<0?'−$':'$')+Math.abs(profit)],['Shop rating',rating.toFixed(1)+' ★']];
 $('#reportStats').innerHTML=hero.map(([k,v])=>'<div><b>'+v+'</b><span>'+k+'</span></div>').join('');
 const cells=[['Shift',sh.name],['Walkouts',stats.missed],['Quick orders',stats.quick],['Best quick streak',stats.bestStreak||0],['Burnt batches',stats.burns],['Average service',stats.served?Math.round(stats.serviceTime/stats.served/1000)+'s':'—'],['Food discarded',stats.waste],['Donated portions',stats.donated||0],['Takings','$'+stats.revenue],['Operating costs','−$'+cost],['Unhappy guests',stats.angry||0]];
 const next=shifts[level+1];if(!bonusMode&&next)cells.push(['Next shift forecast',forecast(next,rating,level+1)]);
 $('#reportExtra').innerHTML=cells.map(([k,v])=>'<div><span>'+k+'</span><b>'+v+'</b></div>').join('');
 $('#reportBonus').textContent=bonusMode?'🌙 Night rush · reputation protected':bonus?'✓ Good service bonus +$'+bonus:'Keep guests happy to earn a bonus';
 $('#reportCosts').textContent='Food $'+stats.ingredients+' · Wages $'+wages+' · Overheads $'+overhead;
 prestigeMessage(reportSummary.prestigeReview);
 $('#nightShift').classList.toggle('hidden',!bonusAvailable);$('#nextShift').textContent=level===17?'FINISH CAMPAIGN ✓':level===5&&!businessPath?'CHOOSE YOUR BUSINESS →':'NEXT SHIFT →';
 $('#reportDetails').classList.add('hidden');$('#reportToggleDetails').textContent='VIEW SHIFT DETAILS ▾';$('#reportToggleDetails').setAttribute('aria-expanded','false');
 updateHUD();updateUpgradeUI();$('#menu').classList.add('hidden');$('#shiftReport').classList.remove('hidden')
}
$('#nightShift').onclick=()=>{if(!reportOpen||!bonusAvailable)return;bonusAvailable=false;bonusMode=true;
 bonusDef={name:'Midnight munchies',short:'NIGHT RUSH',day:'BONUS',start:1260,end:1380,interval:3400,patience:36000,orders:[order(2,1),order(1,0,2,1),order(2,0,0,2),order(0,2,1),order(2,1,1),order(1,0,2,2),order(3,2,0,1),order(2,0,2,1)]};
 beginShift(level)
};
$('#nextShift').onclick=()=>{if(!reportOpen)return;bonusMode=false;bonusAvailable=false;
 if(level===5&&!businessPath){openGrowth();return}if(level<17){beginShift(level+1);return}
 showComplete()
};
function showComplete(){phase='complete';reportOpen=false;hasSession=true;$('#menu').classList.add('hidden');$('#shiftReport').classList.add('hidden');$('#gameOverStats').innerHTML='Your coastal business is thriving!<br>Customers served: <b>'+totalServed+'</b><br>Cash left: <b>$'+money+'</b><br>Final rating: <b>'+rating.toFixed(1)+' ★</b>';$('#gameOver h1').textContent='BUSINESS BUILT';$('#gameOver').classList.remove('hidden');gameStarted=false;saveSnapshot()
}
// Confirm and freeze the clock while the player decides. Never leave after a failed save.
let menuWasPaused=false,menuFocus=null;
function requestMainMenu(){
 if(!hasSession||phase==='menu'||storageConflict||!$('#menuConfirm').classList.contains('hidden'))return;
 menuWasPaused=paused;menuFocus=document.activeElement;clearServiceFeedback();paused=true;$('#app').classList.add('paused');toast.classList.remove('show');
 $('#menuConfirmCopy').textContent='Your store will be saved exactly where you left off.';
 $('#menuConfirm').classList.remove('hidden');$('#cancelMenu').focus({preventScroll:true})
}
function cancelMainMenu(){
 $('#menuConfirm').classList.add('hidden');paused=menuWasPaused;lastFrame=performance.now();$('#app').classList.toggle('paused',paused);menuFocus?.focus({preventScroll:true})
}
for(const selector of ['#mainMenuBtn','#reportMenu','#restartGame','#manageMenu','#growthMenu'])$(selector).onclick=requestMainMenu;
$('#cancelMenu').onclick=cancelMainMenu;
$('#confirmMenu').onclick=()=>{if(saveSnapshot())location.reload();else $('#menuConfirmCopy').textContent='Could not save your store. Keep playing or try again.'};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#menuConfirm').classList.contains('hidden')){e.preventDefault();cancelMainMenu()}});
$('#startGame').onclick=()=>{if((saveData||expectedSave)&&!confirm('Start a new campaign? This replaces the saved campaign.'))return;try{if(localStorage.getItem(SAVE)!==expectedSave){loadSave();storageMessage('Store changed in another tab. Please try again.');return}localStorage.removeItem(BACKUP)}catch{}backupAt=performance.now();money=0;buildingTier=0;drinkLevel=1;venuePreview='overview';trimFinish='classic';rating=3.5;prestige=0;excellenceStreak=0;totalServed=0;id=0;businessPath=null;bonusMode=false;mastery=emptyMastery();staff={};shifts.splice(0,shifts.length,...starterShifts);for(const d of defs)Object.assign(cfg[d.kind],{level:1,cap:d.cap[0],cook:d.cook[0]});beginShift(0,true)};
function resumeStore(){
 restore();hasSession=true;
 if(saveData.version!==2){if(level===6&&!businessPath)openGrowth();else beginShift(level,level===0);return}
 bonusMode=!!saveData.bonusMode;bonusDef=saveData.bonusDef||null;bonusAvailable=!!saveData.bonusAvailable;
 if(saveData.phase==='growth'){openGrowth();return}
 if(saveData.phase==='complete'){showComplete();return}
 if(!Array.isArray(saveData.shiftOrders)||!saveData.shiftOrders.length||!saveData.stats||!['shift','report'].includes(saveData.phase)){beginShift(Math.min(level,shifts.length-1),level===0);return}
 phase=saveData.phase;elapsed=Number(saveData.elapsed)||0;spawned=Number(saveData.spawned)||0;lastSpawn=Number(saveData.lastSpawn)||0;shiftOrders=saveData.shiftOrders;stats={donated:0,angry:0,bumps:0,streak:0,bestStreak:0,...saveData.stats,staffUsed:new Set(saveData.stats.staffUsed||[])};reportSummary=saveData.reportSummary;
 drinkQueue=clamp(saveData.drinkQueue,0,drinkCapacity());drinkDue=Number(saveData.drinkDue)||0;$('#drink').dataset.owner=saveData.drinkOwner||'1';staffNext=saveData.staffNext||{};tutorialActive=!!saveData.tutorialActive;tutorialStep=clamp(saveData.tutorialStep,0,4);tutorialCustomer=null;
 setShopStyle();$('#menu').classList.add('hidden');floor.innerHTML='';customers=[];tickets=[];motionOwner=null;
 if(phase==='report'&&reportSummary){reportOpen=true;paused=true;gameStarted=true;$('#app').classList.add('paused');renderReport();saveSnapshot();return}
 for(const data of saveData.customers||[]){
  const c={...data};c.person=roles.find(r=>r[0]===c.person?.[0])||roles[0];makeCustomer(c);
  const p=navigation.nearest(c,c.x,c.y);
  if(p){c.offstage=false;place(c,...p)}else{c.offstage=true;c.el.style.visibility='hidden';place(c,...door)}
  customers.push(c);
 }
 for(const c of customers){
  if(c.stage==='enter')route(c,[counter],()=>arriveCounter(c));
  else if(c.stage==='exit')route(c,[exitDoor],()=>arriveExit(c));
  else if(c.stage==='waiting'&&(!c.seated||c.offstage)){const target=c.target||slots[c.slot]||[43,65];route(c,[target],()=>arriveWaiting(c))}
  else if(c.stage==='counter'&&c.offstage)route(c,[counter],()=>arriveCounter(c))
 }
 for(const info of saveData.tickets||[]){const c=customers.find(c=>c.id===info.customerId&&c.stage==='waiting');if(!c)continue;const t={id:info.id,customer:c,need:info.need,done:info.done,readyAt:info.readyAt};tickets.push(t)}
 for(const [key,s] of Object.entries(stations)){const st=saveData.stationState?.[key];if(st&&['idle','cooking','ready','burn','fire','lifting'].includes(st.state))Object.assign(s,st);else resetStation(s);drawStation(s)}
 tutorialCustomer=customers.find(c=>c.id===saveData.tutorialCustomer)||null;if(tutorialActive&&tutorialCustomer)showTutorialStep(tutorialStep);else $('#tutorial').classList.add('hidden');
 $('.hint').classList.toggle('hide',tickets.length>0||spawned>1);renderTickets();drawDrink();reportOpen=false;paused=false;gameStarted=true;$('#app').classList.remove('paused');lastFrame=performance.now();updateHUD();updateUpgradeUI();saveSnapshot();if(!frameRunning){frameRunning=true;requestAnimationFrame(loop)}
}
$('#continueGame').onclick=()=>{try{resumeStore()}catch(e){console.warn('Saved store could not be restored',e);say('SAVE COULD NOT BE RESTORED');}};
$('#soundToggle').onclick=()=>{soundOn=!soundOn;$('#soundToggle').setAttribute('aria-pressed',String(soundOn));$('#soundToggle').setAttribute('aria-label','Sound '+(soundOn?'on':'off'));try{localStorage.setItem(PREFS,soundOn?'on':'off')}catch{}if(soundOn)tone(660)};
let coastFocus=null;
function openCoast(){coastFocus=document.activeElement;$('#coastOverlay').classList.remove('hidden');$('#closeCoast').focus({preventScroll:true})}
function closeCoast(){$('#coastOverlay').classList.add('hidden');coastFocus?.focus({preventScroll:true});coastFocus=null}
$('#crossroadsCoast').onclick=openCoast;
$('#closeCoast').onclick=closeCoast;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#coastOverlay').classList.contains('hidden')){e.preventDefault();closeCoast()}});

function loop(now){
 if(!gameStarted){frameRunning=false;return}if(paused||document.hidden||storageConflict){lastFrame=now;requestAnimationFrame(loop);return}
 const dt=Math.min(100,Math.max(0,now-lastFrame));lastFrame=now;elapsed+=dt;const sh=activeShift();
 const interval=bonusMode?sh.interval:Math.max(2900,sh.interval*(1.24-rating*.09));if((!tutorialActive&&elapsed-lastSpawn>=interval||tutorialActive&&spawned===0)&&spawn())lastSpawn=elapsed;
 moveCrowd(dt);
 completeReadyOrders(); // also settles any fully cooked dockets from older saves
 for(const c of customers.slice()){if(!['counter','waiting'].includes(c.stage))continue;
  let age=elapsed-(c.stage==='counter'?c.born:c.taken),limit=c.stage==='counter'?Math.max(23000,c.patience*.6):c.patience,ratio= tutorialActive&&c===tutorialCustomer?0:age/limit;
  const mood=c.el.querySelector('.mood');mood.style.setProperty('--patience',Math.max(0,100-ratio*100)+'%');mood.className='mood '+(ratio>.82?'red':ratio>.6?'orange':ratio>.38?'yellow':'green');c.el.classList.toggle('angry',ratio>.75);if(ratio>.75&&!c.angrySeen){c.angrySeen=true;if(!bonusMode){rating=Math.max(0,rating-.045);stats.angry=(stats.angry||0)+1}}
  const docket=ticketsEl.querySelector('.ticket[data-id="'+c.id+'"] .ticket-patience i');if(docket){docket.style.width=Math.max(0,100-ratio*100)+'%';docket.style.background=ratio>.75?'#cf593d':ratio>.45?'#d9a438':'#68ac65'}
  if(ratio>=1){resetServiceStreak();if(!bonusMode)rating=Math.max(0,rating-.25);stats.missed++;tickets=tickets.filter(t=>t.customer!==c);renderTickets();exit(c);say(bonusMode?'CUSTOMER LEFT · BONUS ONLY':'CUSTOMER LEFT · BAD REVIEW ★↓',1200);tone(150,.1,'sawtooth')}
 }
 for(const s of Object.values(stations)){const c=cfg[s.kind];if(s.state==='lifting'&&elapsed>=s.liftAt)resetStation(s);
  else if(s.state==='cooking'){s.el.querySelector('.bar i').style.width=Math.min(100,100*(elapsed-s.started)/(s.readyAt-s.started))+'%';if(elapsed>=s.readyAt){s.state='ready';drawStation(s);tone(900,.06);if(tutorialActive&&s.kind==='chips'&&tutorialStep===3){tutorialStep=4;showTutorialStep(4)}}}
  else if(s.state==='ready'&&!tutorialActive&&elapsed>s.readyAt+c.green){s.state='burn';resetServiceStreak();stats.burns++;drawStation(s);tone(220,.09,'sawtooth')}
  else if(s.state==='burn'&&elapsed>s.readyAt+c.green+c.burn){s.state='fire';stats.waste+=s.qty;if(!bonusMode)rating=Math.max(0,rating-.16);drawStation(s);say('FIRE! TAP THE STATION',1400);tone(100,.2,'sawtooth')}
 }
 // Employees take real open orders, never cook unnecessary food.
 finishDrink();if(drinkQueue)drawDrink();
 if(!tutorialActive&&!bonusMode){for(const d of staffDefs){const k=d.kind;if(!usingStaff(k))continue;
  stats.staffUsed.add(k);if(elapsed<(staffNext[k]||0))continue;staffNext[k]=elapsed+750;
  if(k==='drink'){if(pending(k)>drinkQueue)pourDrink(true)}
  else if(k==='waiter'){/* Extra tips are applied automatically in completeOrder. */}
  else{const s=stations[k];if(s.state==='fire')stationTap(s,true);else if(['ready','burn'].includes(s.state))collect(s,true);else if(s.state==='idle'&&pending(k)>0){const need=Math.min(cfg[k].cap,pending(k));for(let i=s.qty;i<need;i++)stationTap(s,true);if(s.qty)startStation(s,true)}}
 }}
 updateHUD();if(now-savedAt>=1000)saveSnapshot();if(spawned===shiftOrders.length&&stats.served+stats.missed===shiftOrders.length&&!customers.length){finishShift()}
 requestAnimationFrame(loop)
}
if(!TEST_STORE)$('#testStoreTab')?.classList.add('hidden');
Object.values(stations).forEach(drawStation);drawDrink();updateHUD();updateUpgradeUI();

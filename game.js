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
const defs=[{kind:'chips',name:'Chip Fryer',cap:[3,4,5,6],cook:[7000,6500,6000,5400],cost:[45,90,160]},{kind:'fish',name:'Fish Fryer',cap:[2,3,4,5],cook:[8500,7900,7300,6600],cost:[50,100,175]},{kind:'burger',name:'Burger Grill',cap:[2,3,4,5],cook:[6500,6000,5500,5000],cost:[45,90,160]}];
const cfg=Object.fromEntries(defs.map(d=>[d.kind,{cap:d.cap[0],cook:d.cook[0],green:5500,burn:7500,level:1}]));
const stations={}; $$('.station').forEach(el=>stations[el.dataset.kind]={el,kind:el.dataset.kind,qty:0,state:'idle',started:0,readyAt:0});
let money=0,rating=3.5,id=0,level=0,elapsed=0,spawned=0,lastSpawn=0,customers=[],tickets=[],gameStarted=false,paused=false,reportOpen=false,lastFrame=0,stats={},totalServed=0,soundOn=true,tutorialActive=false,tutorialStep=0,tutorialCustomer=null,saveData=null,frameRunning=false;
const SAVE='saltwater-v08-campaign';
try{saveData=JSON.parse(localStorage.getItem(SAVE));if(!saveData||!Number.isInteger(saveData.level)||saveData.level<0||saveData.level>=shifts.length||!Number.isFinite(saveData.money)||!Number.isFinite(saveData.rating))saveData=null}catch{}
if(saveData){$('#continueGame').classList.remove('hidden');$('#startGame span').textContent='NEW CAMPAIGN';}
function saveCheckpoint(next=level){try{if(next>=shifts.length){localStorage.removeItem(SAVE);return}localStorage.setItem(SAVE,JSON.stringify({level:next,money,rating,totalServed,id,equipment:Object.fromEntries(defs.map(d=>[d.kind,cfg[d.kind].level]))}))}catch{}}
function restore(){if(!saveData)return;({money,rating,totalServed,id,level}=saveData);for(const d of defs){let l=Math.max(1,Math.min(4,saveData.equipment?.[d.kind]||1));Object.assign(cfg[d.kind],{level:l,cap:d.cap[l-1],cook:d.cook[l-1]})}}
let audioCtx;
function tone(freq=440,dur=.06,type='square',vol=.035){if(!soundOn)return;try{audioCtx ||= new(window.AudioContext||window.webkitAudioContext)();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.value=freq;g.gain.value=vol;o.connect(g);g.connect(audioCtx.destination);o.start();g.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+dur);o.stop(audioCtx.currentTime+dur)}catch{}}
function buzz(ms=25){if(soundOn)try{navigator.vibrate?.(ms)}catch{}}
function say(s,ms=1000){toast.textContent=s;toast.classList.add('show');clearTimeout(say.t);say.t=setTimeout(()=>toast.classList.remove('show'),ms)}
function clockText(m){return Math.floor(m/60)%24+':'+String(m%60).padStart(2,'0')}
function updateHUD(){
 $('#money').textContent=money;$('#rating').textContent=rating.toFixed(1);
 const sh=shifts[level], resolved=(stats.served||0)+(stats.missed||0), f=reportOpen?1:Math.min(.99,elapsed/(sh.interval*(sh.orders.length-1)+24000));
 $('#clock').textContent=clockText(Math.round(sh.start+(sh.end-sh.start)*f));
 $('#shiftLabel').textContent='L'+(level+1)+' · '+sh.short;
 $('#shiftProgress').textContent=resolved+'/'+sh.orders.length+' CUSTOMERS · '+sh.day;
 $('#shiftBar').style.width=100*resolved/sh.orders.length+'%';
}
// Route graph in normalized coordinates of the actual illustrated shop. Feet follow clear tiles only.
// Left doorway → below left table → centre aisle → counter. Waiting positions branch off centre aisle.
const door=[7,56], entrance=[10,65], junction=[45,65], counter=[50,83];
const slots=[[31,77],[65,78],[48,70],[47,56],[48,43],[57,55]];
function place(c,x,y){c.x=x;c.y=y;c.el.style.left=x+'%';c.el.style.top=y+'%';c.el.style.zIndex=String(10+Math.floor(y));c.el.style.setProperty('--depth',String(.77+y*.0028))}
function route(c,points,next){c.path=points.slice();c.arrive=next;c.el.classList.toggle('walking',!!c.path.length)}
function advance(c,dt){
 while(c.path.length&&dt>0){const [x,y]=c.path[0],dx=x-c.x,dy=y-c.y,w=floor.clientWidth||430,h=floor.clientHeight||470,dist=Math.hypot(dx*w/100,dy*h/100),speed=158;
  if(Math.abs(dx)>.4)c.el.style.setProperty('--face',dx<0?-1:1);
  if(dist<=speed*dt/1000){place(c,x,y);dt-=dist/speed*1000;c.path.shift()}else{let f=speed*dt/1000/dist;place(c,c.x+dx*f,c.y+dy*f);dt=0}
 }
 if(!c.path.length&&c.arrive){c.el.classList.remove('walking');let f=c.arrive;c.arrive=null;f()}
}
function spawn(){
 const sh=shifts[level]; if(spawned>=sh.orders.length||customers.some(c=>['enter','counter'].includes(c.stage))||customers.filter(c=>!['exit'].includes(c.stage)).length>=slots.length+1)return false;
 const i=spawned++,p=roles[(i+level*3)%Math.min(roles.length,8+level*2)];
 const c={id:++id,stage:'enter',person:p,order:{...sh.orders[i]},patience:sh.patience,path:[],slot:-1,born:elapsed};
 let el=document.createElement('button');el.type='button';el.className='customer';el.dataset.id=c.id;el.setAttribute('aria-label','Customer '+p[1]);
 const src=art+'npc-'+p[0]+'.webp';
 el.innerHTML='<span class="foot-shadow"></span><span class="walker"><img class="sprite body" src="'+src+'" alt=""><img class="sprite leg left" src="'+src+'" alt=""><img class="sprite leg right" src="'+src+'" alt=""></span><em class="mood"></em><span class="order-bubble">!</span>';
 c.el=el;floor.append(el);customers.push(c);place(c,...door);el.onclick=()=>takeOrder(c);
 route(c,[entrance,junction,[50,73],counter],()=>{c.stage='counter';c.born=elapsed;el.classList.add('counter');el.style.setProperty('--face',1);tone(660,.05);if(tutorialActive&&!tutorialCustomer){tutorialCustomer=c;showTutorialStep(0)}});
 return true;
}
function takeOrder(c){if(!gameStarted||paused||c.stage!=='counter'||(tutorialActive&&c!==tutorialCustomer))return;
 const used=new Set(customers.filter(x=>x!==c&&x.slot>=0&&x.stage!=='exit').map(x=>x.slot));c.slot=slots.findIndex((_,i)=>!used.has(i));if(c.slot<0){say('WAITING AREA FULL');return}
 c.stage='waiting';c.taken=elapsed;c.el.classList.remove('counter');const [x,y]=slots[c.slot];route(c,[[50,73],[45,Math.min(73,y)],[x,y]],()=>{c.el.style.setProperty('--face',1)});
 tickets.push({id:c.id,customer:c,need:{...c.order},done:{}});buzz(28);tone(520,.045);say('ORDER #'+c.id+' TAKEN');renderTickets();$('.hint').classList.add('hide');if(tutorialActive&&c===tutorialCustomer){tutorialStep=1;showTutorialStep(1)}
}
function exit(c){c.stage='exit';c.slot=-1;c.el.classList.remove('counter','angry');c.el.classList.add('leaving');c.el.onclick=null;
 // Leave through clear centre and below left table, never through furniture.
 route(c,[[45,c.y],[45,65],entrance,door,[1,56]],()=>{c.el.remove();customers=customers.filter(x=>x!==c)});
}
function renderTickets(){ticketsEl.innerHTML='';if(!tickets.length)ticketsEl.innerHTML='<div class="empty"><span>ORDER DOCKETS</span>No open orders.</div>';
 for(const t of tickets){let d=document.createElement('div');d.className='ticket'+(isReady(t)?' ready':'');d.dataset.id=t.id;const total=Object.values(t.need).reduce((a,b)=>a+b,0),done=Object.entries(t.need).reduce((s,[k,n])=>s+Math.min(n,t.done[k]||0),0);
 d.innerHTML='<div class="ticket-title"><b>#'+String(t.id).padStart(2,'0')+'</b><span>'+t.customer.person[1]+'</span></div><div class="ticket-items">'+Object.entries(t.need).map(([k,n])=>'<div class="ticket-item '+((t.done[k]||0)>=n?'done':'')+'"><img src="'+art+k+'.webp" alt="'+k+'"><div class="counts">×'+n+'<small>'+((t.done[k]||0)>=n?'✓':(t.done[k]||0)+'/'+n)+'</small></div></div>').join('')+'</div><div class="ticket-progress"><i style="width:'+done/total*100+'%"></i></div><div class="ticket-patience"><i></i></div>';ticketsEl.append(d)}
}
function isReady(t){return Object.entries(t.need).every(([k,n])=>(t.done[k]||0)>=n)}
function fulfill(kind,n){for(let x=0;x<n;x++){let t=tickets.find(t=>(t.done[kind]||0)<(t.need[kind]||0));if(!t){stats.waste++;continue}t.done[kind]=(t.done[kind]||0)+1}for(const t of tickets.slice())if(isReady(t))completeOrder(t);renderTickets()}
function ringBell(){bell.classList.remove('ring');void bell.offsetWidth;bell.classList.add('ring');tone(1046,.08,'sine',.055);setTimeout(()=>tone(1318,.11,'sine',.04),70)}
function completeOrder(t){if(!tickets.includes(t))return;const age=elapsed-t.customer.taken,quick=age<22000,price={chips:5,fish:8,burger:10,drink:4},base=Object.entries(t.need).reduce((a,[k,n])=>a+price[k]*n,0),tip=quick?4:0,reward=base+tip;
 money+=reward;stats.revenue+=reward;stats.served++;totalServed++;stats.quick+=quick?1:0;stats.serviceTime+=age;rating=Math.min(5,rating+(quick?.13:.075));ringBell();exit(t.customer);tickets=tickets.filter(x=>x!==t);buzz(50);say((quick?'GOOD ON YA! ':'ORDER OUT! ')+'+$'+reward,1200);
 if(tutorialActive&&t.customer===tutorialCustomer){tutorialActive=false;tutorialCustomer=null;clearTutorialTarget();$('#tutorial').classList.add('hidden');lastSpawn=elapsed;say("THAT’S IT! KEEP ’EM HAPPY.",1500)}
}
function allowed(s){return gameStarted&&!paused&&(!tutorialActive||s.kind==='chips')}
function stationTap(s){if(!allowed(s))return;if(s.state==='fire'){stats.burns++;rating=Math.max(0,rating-.15);resetStation(s);say('FIRE OUT — BACK TO WORK');return}
 if(s.state!=='idle'||(tutorialActive&&tutorialStep!==1))return;
 if(s.qty<cfg[s.kind].cap){s.qty++;buzz(12);tone(250+s.qty*45,.035);drawStation(s);if(tutorialActive){tutorialStep=2;showTutorialStep(2)}}}
function startStation(s){if(!allowed(s)||s.state!=='idle'||!s.qty||(tutorialActive&&tutorialStep!==2))return;
 s.state='cooking';s.started=elapsed;s.readyAt=elapsed+cfg[s.kind].cook;drawStation(s);buzz(28);tone(180,.07);if(tutorialActive){tutorialStep=3;showTutorialStep(3)}}
function collect(s){if(!allowed(s)||!['ready','burn'].includes(s.state)||(tutorialActive&&tutorialStep!==4))return;const burned=s.state==='burn',qty=s.qty;
 if(burned){stats.burns++;stats.waste+=qty;rating=Math.max(0,rating-.10);say('BURNT BATCH — BINNED');tone(110,.12,'sawtooth')}else{fulfill(s.kind,qty);buzz(45);tone(780,.055)}
 s.state='lifting';s.liftAt=elapsed+380;drawStation(s)}
function resetStation(s){Object.assign(s,{qty:0,state:'idle',started:0,readyAt:0});drawStation(s)}
function drawStation(s){s.el.dataset.state=s.state;s.el.dataset.qty=s.qty;s.el.className='station '+s.kind+' '+s.state+(s.el.classList.contains('tutorial-target')?' tutorial-target':'');const food=s.el.querySelector('.station-food');food.src=art+'food-'+s.kind+'-'+(['ready','burn','fire','lifting'].includes(s.state)?'cooked':'raw')+'.webp';
 const strong=s.el.querySelector('strong'),small=s.el.querySelector('small'),bar=s.el.querySelector('.bar i');strong.textContent=s.qty+'/'+cfg[s.kind].cap;
 const labels={idle:'tap load · swipe ↓',cooking:'COOKING',ready:'READY · swipe ↑',burn:'BURNING! SWIPE ↑',fire:'FIRE — TAP!',lifting:'SENDING…'};small.textContent=labels[s.state];if(s.state==='idle')bar.style.width='0';if(['ready','burn','lifting'].includes(s.state))bar.style.width='100%'}
for(const s of Object.values(stations)){let sy=null;s.el.addEventListener('pointerdown',e=>{sy=e.clientY;s.el.setPointerCapture(e.pointerId)});s.el.addEventListener('pointercancel',()=>sy=null);s.el.addEventListener('pointerup',e=>{if(sy===null)return;let dy=e.clientY-sy;sy=null;if(dy>28)startStation(s);else if(dy<-28)collect(s);else stationTap(s)});s.el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();s.state==='idle'&&s.qty?startStation(s):['ready','burn'].includes(s.state)?collect(s):stationTap(s)}})}
$('#drink').onclick=()=>{if(!gameStarted||paused||tutorialActive)return;fulfill('drink',1);buzz(15);tone(600,.04);say('DRINK SENT')};
function upgradeRows(box){box.innerHTML='';for(const d of defs){let c=cfg[d.kind],idx=c.level-1,max=idx>=3,cost=max?0:d.cost[idx],row=document.createElement('div');row.className='upgrade-row';row.innerHTML='<img src="'+art+'equipment-'+d.kind+'.webp" alt=""><b>'+d.name+' <span class="level">LV '+c.level+'</span></b><small>'+ (max?'Fully upgraded':c.cap+' → '+d.cap[idx+1]+' portions · '+(c.cook/1000).toFixed(1)+' → '+(d.cook[idx+1]/1000).toFixed(1)+'s')+'</small><button '+(max||money<cost?'disabled':'')+'>'+(max?'MAX':'$'+cost)+'</button>';row.querySelector('button').onclick=()=>buyUpgrade(d);box.append(row)}}
function updateUpgradeUI(){$('#upgradeCash').textContent='$'+money;$('#reportCash').textContent='$'+money;upgradeRows($('#upgradeList'));upgradeRows($('#reportUpgrades'))}
function buyUpgrade(d){let c=cfg[d.kind],idx=c.level-1;if(idx>=3||money<d.cost[idx])return;money-=d.cost[idx];c.level++;c.cap=d.cap[idx+1];c.cook=d.cook[idx+1];drawStation(stations[d.kind]);updateHUD();updateUpgradeUI();if(reportOpen)saveCheckpoint(level+1);buzz(60);tone(880,.1);say(d.name.toUpperCase()+' UPGRADED!')}
$('#upgradeBtn').onclick=()=>{if(!gameStarted||reportOpen)return;paused=true;updateUpgradeUI();$('#upgradeOverlay').classList.remove('hidden');$('#app').classList.add('paused')};
$('#closeUpgrades').onclick=()=>{$('#upgradeOverlay').classList.add('hidden');paused=false;lastFrame=performance.now();$('#app').classList.remove('paused')};
function clearTutorialTarget(){$$('.tutorial-target').forEach(x=>x.classList.remove('tutorial-target'))}
function showTutorialStep(step){clearTutorialTarget();$('#tutorial').classList.remove('hidden');const copy=[['1 · TAKE THE ORDER','Tap the customer at the order bench.','●'],['2 · LOAD THE CHIPS','Tap the chip fryer once to load one portion.','●'],['3 · START COOKING','Swipe down on the fryer to lower the basket.','↓'],['4 · LET THEM COOK','Watch for the green ready indicator!','…'],['5 · SEND THE CHIPS','Swipe up to lift and serve the chips.','↑']][step];$('#tutorialTitle').textContent=copy[0];$('#tutorialText').textContent=copy[1];$('#tutorialGesture').textContent=copy[2];(step===0?tutorialCustomer?.el:stations.chips.el)?.classList.add('tutorial-target')}
function beginShift(n,tut=false){
 level=n;$('#shop').dataset.shift=String(n);elapsed=0;lastSpawn=-99999;spawned=0;stats={served:0,missed:0,quick:0,burns:0,waste:0,revenue:0,serviceTime:0};customers=[];tickets=[];floor.innerHTML='';renderTickets();for(const s of Object.values(stations))resetStation(s);tutorialActive=tut;tutorialStep=0;tutorialCustomer=null;clearTutorialTarget();$('#tutorial').classList.add('hidden');$('.hint').classList.remove('hide');$('#shiftReport').classList.add('hidden');$('#menu').classList.add('hidden');reportOpen=false;paused=false;gameStarted=true;$('#app').classList.remove('paused');lastFrame=performance.now();saveCheckpoint();updateHUD();say('SHIFT '+(n+1)+' · '+shifts[n].name.toUpperCase(),1800);spawn();lastSpawn=0;
 if(!frameRunning){frameRunning=true;requestAnimationFrame(loop)}
}
function finishShift(){
 const sh=shifts[level];toast.classList.remove('show');reportOpen=true;paused=true;$('#app').classList.add('paused');const success=stats.served/sh.orders.length,shiftRating=Math.max(0,Math.min(5,5*success-.35*stats.burns)),bonus=success>=.9&&shiftRating>=4.5?Math.round(stats.revenue*.25)+10:success>=.75&&shiftRating>=3.5?Math.round(stats.revenue*.1):0;
 money+=bonus;$('#reportKicker').textContent='SHIFT '+(level+1)+' OF '+shifts.length+' · COMPLETE';$('#reportTitle').textContent=sh.name;$('#reportStars').textContent='★'.repeat(Math.round(shiftRating))+'☆'.repeat(5-Math.round(shiftRating))+'  '+shiftRating.toFixed(1);
 const cells=[['Served',stats.served+'/'+sh.orders.length],['Walkouts',stats.missed],['Quick orders',stats.quick],['Burnt batches',stats.burns],['Avg service',stats.served?Math.round(stats.serviceTime/stats.served/1000)+'s':'—'],['Wasted portions',stats.waste],['Shift takings','$'+stats.revenue],['Shop rating',rating.toFixed(1)+' ★']];
 $('#reportStats').innerHTML=cells.map(([k,v])=>'<div><span>'+k+'</span><b>'+v+'</b></div>').join('');$('#reportBonus').textContent=bonus?'GREAT SERVICE BONUS  +$'+bonus:'No service bonus this shift · aim for 4.5 stars';
 $('#nextShift').textContent=level===shifts.length-1?'FINISH CAMPAIGN ✓':'NEXT: '+shifts[level+1].name.toUpperCase()+' →';updateHUD();updateUpgradeUI();saveCheckpoint(level+1);$('#shiftReport').classList.remove('hidden');tone(660,.12,'sine');setTimeout(()=>tone(880,.15,'sine'),130)
}
$('#nextShift').onclick=()=>{if(!reportOpen)return;if(level+1<shifts.length)beginShift(level+1);else{$('#shiftReport').classList.add('hidden');$('#gameOverStats').innerHTML='Summer shifts complete!<br>Customers served: <b>'+totalServed+'</b><br>Cash left: <b>$'+money+'</b><br>Final rating: <b>'+rating.toFixed(1)+' ★</b>';$('#gameOver h1').textContent='SUMMER COMPLETE';$('#gameOver').classList.remove('hidden');gameStarted=false}};
$('#reportMenu').onclick=()=>location.reload();$('#restartGame').onclick=()=>location.reload();
$('#startGame').onclick=()=>{money=0;rating=3.5;totalServed=0;id=0;for(const d of defs)Object.assign(cfg[d.kind],{level:1,cap:d.cap[0],cook:d.cook[0]});beginShift(0,true)};
$('#continueGame').onclick=()=>{restore();beginShift(level,level===0)};
$('#soundToggle').onclick=()=>{soundOn=!soundOn;$('#soundToggle').textContent='SOUND: '+(soundOn?'ON':'OFF');if(soundOn)tone(660)};
function loop(now){
 if(!gameStarted){frameRunning=false;return}if(paused){lastFrame=now;requestAnimationFrame(loop);return}
 const dt=Math.min(100,Math.max(0,now-lastFrame));lastFrame=now;elapsed+=dt;const sh=shifts[level];
 if(!tutorialActive&&elapsed-lastSpawn>=sh.interval&&spawn())lastSpawn=elapsed;
 for(const c of customers.slice()){
  advance(c,dt);if(!['counter','waiting'].includes(c.stage))continue;
  let age=elapsed-(c.stage==='counter'?c.born:c.taken),limit=c.stage==='counter'?Math.max(23000,sh.patience*.6):c.patience,ratio= tutorialActive&&c===tutorialCustomer?0:age/limit;
  const mood=c.el.querySelector('.mood');mood.style.setProperty('--patience',Math.max(0,100-ratio*100)+'%');mood.className='mood '+(ratio>.82?'red':ratio>.6?'orange':ratio>.38?'yellow':'green');c.el.classList.toggle('angry',ratio>.75);
  const docket=ticketsEl.querySelector('.ticket[data-id="'+c.id+'"] .ticket-patience i');if(docket){docket.style.width=Math.max(0,100-ratio*100)+'%';docket.style.background=ratio>.75?'#cf593d':ratio>.45?'#d9a438':'#68ac65'}
  if(ratio>=1){rating=Math.max(0,rating-.25);stats.missed++;tickets=tickets.filter(t=>t.customer!==c);renderTickets();exit(c);say('CUSTOMER LEFT · BAD REVIEW ★↓',1200);tone(150,.1,'sawtooth')}
 }
 for(const s of Object.values(stations)){const c=cfg[s.kind];if(s.state==='lifting'&&elapsed>=s.liftAt)resetStation(s);
  else if(s.state==='cooking'){s.el.querySelector('.bar i').style.width=Math.min(100,100*(elapsed-s.started)/(s.readyAt-s.started))+'%';if(elapsed>=s.readyAt){s.state='ready';drawStation(s);tone(900,.06);if(tutorialActive&&s.kind==='chips'&&tutorialStep===3){tutorialStep=4;showTutorialStep(4)}}}
  else if(s.state==='ready'&&!tutorialActive&&elapsed>s.readyAt+c.green){s.state='burn';drawStation(s);tone(220,.09,'sawtooth')}
  else if(s.state==='burn'&&elapsed>s.readyAt+c.green+c.burn){s.state='fire';stats.waste+=s.qty;rating=Math.max(0,rating-.16);drawStation(s);say('FIRE! TAP THE STATION',1400);tone(100,.2,'sawtooth')}
 }
 updateHUD();if(spawned===sh.orders.length&&stats.served+stats.missed===sh.orders.length&&!customers.length){finishShift()}
 requestAnimationFrame(loop)
}
Object.values(stations).forEach(drawStation);updateHUD();updateUpgradeUI();

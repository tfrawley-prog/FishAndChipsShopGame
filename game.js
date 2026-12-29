const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const floor=$('#floor'),ticketsEl=$('#tickets'),toast=$('#toast'),bell=$('#bell');
let money=0,rating=3.5,id=0,elapsed=0,mode='normal',lastSpawn=0,customers=[],tickets=[],gameStarted=false,paused=false,lastFrame=0,served=0,missed=0,firstOrder=true;
let soundOn=true,tutorialActive=false,tutorialStep=0,tutorialCustomer=null;
const cfg={chips:{cap:3,cook:7000,green:5500,burn:7500,level:1},fish:{cap:2,cook:8500,green:5500,burn:7500,level:1},burger:{cap:2,cook:6500,green:5000,burn:7000,level:1}};
const stationNames={chips:'Chip Fryer',fish:'Fish Fryer',burger:'Burger Grill'};
const people=[
 {tag:"SURFER",shirt:"#4d8b8e",skin:"#e4b17f",hair:"#4e382f",acc:""},
 {tag:"TRADIE",shirt:"#d89d37",skin:"#8f5d42",hair:"#c9c0ad",acc:"GOGGLES"},
 {tag:"LOCAL",shirt:"#b65746",skin:"#e4b17f",hair:"#c79a52",acc:"BEARD"},
 {tag:"TOURIST",shirt:"#6d7fa8",skin:"#8f5d42",hair:"#6a432f",acc:"BANDANA"},
 {tag:"KID",shirt:"#6b9c5b",skin:"#e4b17f",hair:"#7d5438",acc:"HELMET"},
 {tag:"OLD MATE",shirt:"#7c6b86",skin:"#8f5d42",hair:"#292826",acc:"GLASSES"},
 {tag:"ASTRONAUT",shirt:"#d55b4d",skin:"#e4b17f",hair:"#b56d43",acc:"HAT"},
 {tag:"CAVEMAN",shirt:"#3d7891",skin:"#8f5d42",hair:"#4e382f",acc:"CAP"},
 {tag:"BOARD SHORTS GUY",shirt:"#d49b43",skin:"#e4b17f",hair:"#c9c0ad",acc:""},
 {tag:"LIFEGUARD",shirt:"#5b8b5c",skin:"#8f5d42",hair:"#c79a52",acc:"GOGGLES"},
 {tag:"FISHERMAN",shirt:"#815f8e",skin:"#e4b17f",hair:"#6a432f",acc:"BEARD"},
 {tag:"SCHOOL KID",shirt:"#bd7047",skin:"#8f5d42",hair:"#7d5438",acc:"BANDANA"},
 {tag:"FOOTY FAN",shirt:"#4d8b8e",skin:"#e4b17f",hair:"#292826",acc:"HELMET"},
 {tag:"CYCLIST",shirt:"#d89d37",skin:"#8f5d42",hair:"#b56d43",acc:"GLASSES"},
 {tag:"BACKPACKER",shirt:"#b65746",skin:"#e4b17f",hair:"#4e382f",acc:"HAT"},
 {tag:"SKATER",shirt:"#6d7fa8",skin:"#8f5d42",hair:"#c9c0ad",acc:"CAP"},
 {tag:"HIPPIE",shirt:"#6b9c5b",skin:"#e4b17f",hair:"#c79a52",acc:""},
 {tag:"COWBOY",shirt:"#7c6b86",skin:"#8f5d42",hair:"#6a432f",acc:"GOGGLES"},
 {tag:"PIRATE",shirt:"#d55b4d",skin:"#e4b17f",hair:"#7d5438",acc:"BEARD"},
 {tag:"NINJA",shirt:"#3d7891",skin:"#8f5d42",hair:"#292826",acc:"BANDANA"},
 {tag:"WIZARD",shirt:"#d49b43",skin:"#e4b17f",hair:"#b56d43",acc:"HELMET"},
 {tag:"KNIGHT",shirt:"#5b8b5c",skin:"#8f5d42",hair:"#4e382f",acc:"GLASSES"},
 {tag:"VIKING",shirt:"#815f8e",skin:"#e4b17f",hair:"#c9c0ad",acc:"HAT"},
 {tag:"ROMAN",shirt:"#bd7047",skin:"#8f5d42",hair:"#c79a52",acc:"CAP"},
 {tag:"PHARAOH",shirt:"#4d8b8e",skin:"#e4b17f",hair:"#6a432f",acc:""},
 {tag:"MUMMY",shirt:"#d89d37",skin:"#8f5d42",hair:"#7d5438",acc:"GOGGLES"},
 {tag:"DETECTIVE",shirt:"#b65746",skin:"#e4b17f",hair:"#292826",acc:"BEARD"},
 {tag:"CHEF",shirt:"#6d7fa8",skin:"#8f5d42",hair:"#b56d43",acc:"BANDANA"},
 {tag:"POSTIE",shirt:"#6b9c5b",skin:"#e4b17f",hair:"#4e382f",acc:"HELMET"},
 {tag:"FIREFIGHTER",shirt:"#7c6b86",skin:"#8f5d42",hair:"#c9c0ad",acc:"GLASSES"},
 {tag:"PARAMEDIC",shirt:"#d55b4d",skin:"#e4b17f",hair:"#c79a52",acc:"HAT"},
 {tag:"COP",shirt:"#3d7891",skin:"#8f5d42",hair:"#6a432f",acc:"CAP"},
 {tag:"MECHANIC",shirt:"#d49b43",skin:"#e4b17f",hair:"#7d5438",acc:""},
 {tag:"GARDENER",shirt:"#5b8b5c",skin:"#8f5d42",hair:"#292826",acc:"GOGGLES"},
 {tag:"BUILDER",shirt:"#815f8e",skin:"#e4b17f",hair:"#b56d43",acc:"BEARD"},
 {tag:"PAINTER",shirt:"#bd7047",skin:"#8f5d42",hair:"#4e382f",acc:"BANDANA"},
 {tag:"MUSICIAN",shirt:"#4d8b8e",skin:"#e4b17f",hair:"#c9c0ad",acc:"HELMET"},
 {tag:"ROCK STAR",shirt:"#d89d37",skin:"#8f5d42",hair:"#c79a52",acc:"GLASSES"},
 {tag:"PUNK",shirt:"#b65746",skin:"#e4b17f",hair:"#6a432f",acc:"HAT"},
 {tag:"BIKER",shirt:"#6d7fa8",skin:"#8f5d42",hair:"#7d5438",acc:"CAP"},
 {tag:"BUSINESSMAN",shirt:"#6b9c5b",skin:"#e4b17f",hair:"#292826",acc:""},
 {tag:"BUSINESSWOMAN",shirt:"#7c6b86",skin:"#8f5d42",hair:"#b56d43",acc:"GOGGLES"},
 {tag:"GRANDMA",shirt:"#d55b4d",skin:"#e4b17f",hair:"#4e382f",acc:"BEARD"},
 {tag:"GRANDPA",shirt:"#3d7891",skin:"#8f5d42",hair:"#c9c0ad",acc:"BANDANA"},
 {tag:"MUM",shirt:"#d49b43",skin:"#e4b17f",hair:"#c79a52",acc:"HELMET"},
 {tag:"DAD",shirt:"#5b8b5c",skin:"#8f5d42",hair:"#6a432f",acc:"GLASSES"},
 {tag:"TODDLER",shirt:"#815f8e",skin:"#e4b17f",hair:"#7d5438",acc:"HAT"},
 {tag:"TEENAGER",shirt:"#bd7047",skin:"#8f5d42",hair:"#292826",acc:"CAP"},
 {tag:"JOGGER",shirt:"#4d8b8e",skin:"#e4b17f",hair:"#b56d43",acc:""},
 {tag:"SWIMMER",shirt:"#d89d37",skin:"#8f5d42",hair:"#4e382f",acc:"GOGGLES"},
 {tag:"SCUBA DIVER",shirt:"#b65746",skin:"#e4b17f",hair:"#c9c0ad",acc:"BEARD"},
 {tag:"SNORKELLER",shirt:"#6d7fa8",skin:"#8f5d42",hair:"#c79a52",acc:"BANDANA"},
 {tag:"SAILOR",shirt:"#6b9c5b",skin:"#e4b17f",hair:"#6a432f",acc:"HELMET"},
 {tag:"CAPTAIN",shirt:"#7c6b86",skin:"#8f5d42",hair:"#7d5438",acc:"GLASSES"},
 {tag:"BEACH CRICKET GUY",shirt:"#d55b4d",skin:"#e4b17f",hair:"#292826",acc:"HAT"},
 {tag:"TENNIS PLAYER",shirt:"#3d7891",skin:"#8f5d42",hair:"#b56d43",acc:"CAP"},
 {tag:"GOLFER",shirt:"#d49b43",skin:"#e4b17f",hair:"#4e382f",acc:""},
 {tag:"BASKETBALLER",shirt:"#5b8b5c",skin:"#8f5d42",hair:"#c9c0ad",acc:"GOGGLES"},
 {tag:"SOCCER PLAYER",shirt:"#815f8e",skin:"#e4b17f",hair:"#c79a52",acc:"BEARD"},
 {tag:"RUGBY PLAYER",shirt:"#bd7047",skin:"#8f5d42",hair:"#6a432f",acc:"BANDANA"},
 {tag:"CRICKETER",shirt:"#4d8b8e",skin:"#e4b17f",hair:"#7d5438",acc:"HELMET"},
 {tag:"REFEREE",shirt:"#d89d37",skin:"#8f5d42",hair:"#292826",acc:"GLASSES"},
 {tag:"BOXER",shirt:"#b65746",skin:"#e4b17f",hair:"#b56d43",acc:"HAT"},
 {tag:"WRESTLER",shirt:"#6d7fa8",skin:"#8f5d42",hair:"#4e382f",acc:"CAP"},
 {tag:"KARATE KID",shirt:"#6b9c5b",skin:"#e4b17f",hair:"#c9c0ad",acc:""},
 {tag:"YOGA GUY",shirt:"#7c6b86",skin:"#8f5d42",hair:"#c79a52",acc:"GOGGLES"},
 {tag:"GYM GUY",shirt:"#d55b4d",skin:"#e4b17f",hair:"#6a432f",acc:"BEARD"},
 {tag:"DISCO DANCER",shirt:"#3d7891",skin:"#8f5d42",hair:"#7d5438",acc:"BANDANA"},
 {tag:"MIME",shirt:"#d49b43",skin:"#e4b17f",hair:"#292826",acc:"HELMET"},
 {tag:"CLOWN",shirt:"#5b8b5c",skin:"#8f5d42",hair:"#b56d43",acc:"GLASSES"},
 {tag:"MAGICIAN",shirt:"#815f8e",skin:"#e4b17f",hair:"#4e382f",acc:"HAT"},
 {tag:"RINGMASTER",shirt:"#bd7047",skin:"#8f5d42",hair:"#c9c0ad",acc:"CAP"},
 {tag:"EXPLORER",shirt:"#4d8b8e",skin:"#e4b17f",hair:"#c79a52",acc:""},
 {tag:"SAFARI GUY",shirt:"#d89d37",skin:"#8f5d42",hair:"#6a432f",acc:"GOGGLES"},
 {tag:"ARCHAEOLOGIST",shirt:"#b65746",skin:"#e4b17f",hair:"#7d5438",acc:"BEARD"},
 {tag:"SCIENTIST",shirt:"#6d7fa8",skin:"#8f5d42",hair:"#292826",acc:"BANDANA"},
 {tag:"DOCTOR",shirt:"#6b9c5b",skin:"#e4b17f",hair:"#b56d43",acc:"HELMET"},
 {tag:"NURSE",shirt:"#7c6b86",skin:"#8f5d42",hair:"#4e382f",acc:"GLASSES"},
 {tag:"VET",shirt:"#d55b4d",skin:"#e4b17f",hair:"#c9c0ad",acc:"HAT"},
 {tag:"TEACHER",shirt:"#3d7891",skin:"#8f5d42",hair:"#c79a52",acc:"CAP"},
 {tag:"LIBRARIAN",shirt:"#d49b43",skin:"#e4b17f",hair:"#6a432f",acc:""},
 {tag:"PHOTOGRAPHER",shirt:"#5b8b5c",skin:"#8f5d42",hair:"#7d5438",acc:"GOGGLES"},
 {tag:"NEWS REPORTER",shirt:"#815f8e",skin:"#e4b17f",hair:"#292826",acc:"BEARD"},
 {tag:"WEATHER GUY",shirt:"#bd7047",skin:"#8f5d42",hair:"#b56d43",acc:"BANDANA"},
 {tag:"MOVIE STAR",shirt:"#4d8b8e",skin:"#e4b17f",hair:"#4e382f",acc:"HELMET"},
 {tag:"STUNTMAN",shirt:"#d89d37",skin:"#8f5d42",hair:"#c9c0ad",acc:"GLASSES"},
 {tag:"SUPERHERO",shirt:"#b65746",skin:"#e4b17f",hair:"#c79a52",acc:"HAT"},
 {tag:"SECRET AGENT",shirt:"#6d7fa8",skin:"#8f5d42",hair:"#6a432f",acc:"CAP"},
 {tag:"ALIEN",shirt:"#6b9c5b",skin:"#e4b17f",hair:"#7d5438",acc:""},
 {tag:"ROBOT",shirt:"#7c6b86",skin:"#8f5d42",hair:"#292826",acc:"GOGGLES"},
 {tag:"ZOMBIE",shirt:"#d55b4d",skin:"#e4b17f",hair:"#b56d43",acc:"BEARD"},
 {tag:"GHOST",shirt:"#3d7891",skin:"#8f5d42",hair:"#4e382f",acc:"BANDANA"},
 {tag:"SKELETON",shirt:"#d49b43",skin:"#e4b17f",hair:"#c9c0ad",acc:"HELMET"},
 {tag:"SANTA",shirt:"#5b8b5c",skin:"#8f5d42",hair:"#c79a52",acc:"GLASSES"},
 {tag:"ELF",shirt:"#815f8e",skin:"#e4b17f",hair:"#6a432f",acc:"HAT"},
 {tag:"SNOWBOARDER",shirt:"#bd7047",skin:"#8f5d42",hair:"#7d5438",acc:"CAP"},
 {tag:"SKI BUM",shirt:"#4d8b8e",skin:"#e4b17f",hair:"#292826",acc:""},
 {tag:"HAWAIIAN SHIRT GUY",shirt:"#d89d37",skin:"#8f5d42",hair:"#b56d43",acc:"GOGGLES"},
 {tag:"GREY NOMAD",shirt:"#b65746",skin:"#e4b17f",hair:"#4e382f",acc:"BEARD"},
 {tag:"FISH & CHIP CRITIC",shirt:"#6d7fa8",skin:"#8f5d42",hair:"#c9c0ad",acc:"BANDANA"}
];
// V0.7 presentation skin: use the illustrated assets without altering the V0.6 economy or order logic.
const art='assets/art-v07/';
const spriteByRole={
 'SURFER':'surfer','TRADIE':'tradie','LOCAL':'local','TOURIST':'tourist','KID':'kid',
 'OLD MATE':'oldmate','ASTRONAUT':'astronaut','FISHERMAN':'fisherman','SCHOOL KID':'kid',
 'FOOTY FAN':'footy','CYCLIST':'cyclist','HIPPIE':'hippie','PIRATE':'pirate','NINJA':'ninja',
 'BUSINESSMAN':'business','BUSINESSWOMAN':'business','GRANDMA':'oldmate','GRANDPA':'oldmate',
 'MUM':'parent','DAD':'parent','TODDLER':'kid','TEENAGER':'kid','SCUBA DIVER':'diver',
 'SNORKELLER':'diver','ALIEN':'alien','ROBOT':'astronaut','SECRET AGENT':'ninja',
 'FISH & CHIP CRITIC':'business','BUILDER':'tradie','MECHANIC':'tradie','BACKPACKER':'tourist',
 'SAILOR':'fisherman','CAPTAIN':'fisherman','LIFEGUARD':'surfer','BOARD SHORTS GUY':'surfer',
 'HAWAIIAN SHIRT GUY':'tourist','GREY NOMAD':'oldmate','SKATER':'kid'
};
const fallbackSprites=['local','surfer','tradie','tourist','fisherman','parent','kid','oldmate','cyclist','business','footy','hippie','diver','penguin'];
function spriteFor(person){
 if(spriteByRole[person.tag])return spriteByRole[person.tag];
 let hash=0;for(const ch of person.tag)hash=(hash*31+ch.charCodeAt(0))>>>0;
 return fallbackSprites[hash%fallbackSprites.length];
}
// Feet are anchored to the artwork. Keep the waiting customers on the clear tiled floor.
const waitingSlots=[[40,53],[55,53],[67,53],[33,67],[47,67],[61,67],[75,67],[26,77],[38,77],[62,77],[75,77],[84,77],[24,46],[79,46],[41,42],[57,42],[68,42],[15,73]];
function positionWaiting(c){
 let used=new Set(customers.filter(x=>x!==c&&x.stage==='waiting').map(x=>x.visualSlot));
 let slot=waitingSlots.findIndex((_,i)=>!used.has(i));if(slot<0)slot=c.id%waitingSlots.length;
 c.visualSlot=slot;const [x,y]=waitingSlots[slot];c.el.style.left=x+'%';c.el.style.top=y+'%';
}
const stations={};
$$('.station').forEach(el=>stations[el.dataset.kind]={el,kind:el.dataset.kind,qty:0,state:'idle',started:0,readyAt:0});

let audioCtx;
function tone(freq=440,dur=.06,type='square',vol=.035){
 if(!soundOn)return;
 try{
  audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();
  const o=audioCtx.createOscillator(),g=audioCtx.createGain();
  o.type=type;o.frequency.value=freq;g.gain.value=vol;o.connect(g);g.connect(audioCtx.destination);
  o.start();g.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+dur);o.stop(audioCtx.currentTime+dur);
 }catch{}
}
function buzz(ms=25){if(!soundOn)return;try{navigator.vibrate?.(ms)}catch{}}
function say(s,ms=900){toast.textContent=s;toast.classList.add('show');clearTimeout(say.t);say.t=setTimeout(()=>toast.classList.remove('show'),ms)}
function updateHUD(){ $('#money').textContent=money; $('#rating').textContent=rating.toFixed(1); let m=9*60+Math.floor(elapsed/1000*2); $('#clock').textContent=`${Math.floor(m/60)%24}:${String(m%60).padStart(2,'0')}` }

function randomOrder(person){
 if(tutorialActive && tutorialCustomer && person===tutorialCustomer.person) return {chips:1};
 let r=Math.random();
 const chaosTags=['ASTRONAUT','CAVEMAN','PIRATE','VIKING','WIZARD','ALIEN','ROBOT','ZOMBIE','SANTA','FISH & CHIP CRITIC','FOOTY FAN','BEACH CRICKET GUY'];
 const silly=chaosTags.includes(person.tag);
 if(r<(silly?.16:.075)){
   let k=['chips','fish','burger'][Math.floor(Math.random()*3)];
   let n=5+Math.floor(Math.random()*4);
   return {[k]:n};
 }
 let o={}, count=1+(Math.random()<.58?1:0)+(Math.random()<.16?1:0);
 for(let i=0;i<count;i++){
   let k=['chips','fish','burger','drink'][Math.floor(Math.random()*4)];
   o[k]=(o[k]||0)+1+(Math.random()<.10?1:0);
 }
 return o;
}
function spawn(){
 if(tutorialActive && tutorialCustomer) return;
 if(customers.filter(c=>c.stage==='counter').length) return;
 let p=people[Math.floor(Math.random()*people.length)];
 let base=rating>=4.5?30000:34000;
 let c={id:++id,stage:'enter',born:performance.now(),patience:mode==='chaos'?19000:mode==='rush'?26000:base,order:null,person:p};
 customers.push(c);
 let el=document.createElement('div');el.className='customer';el.dataset.id=c.id;
 el.innerHTML=`<img class="sprite" src="${art}npc-${spriteFor(p)}.webp" alt=""><em class="mood"></em><span class="tag">${p.tag}</span>`;
 el.setAttribute('aria-label',p.tag+' customer');
 floor.append(el);c.el=el;el.style.left='14%';el.style.top='43%';
 setTimeout(()=>{if(!c.el)return;c.stage='counter';el.classList.add('counter');el.style.left='50%';el.style.top='85%';tone(660,.05);
   if(tutorialActive && !tutorialCustomer){tutorialCustomer=c; showTutorialStep(0);}
 },380);
 attachSwipe(el,c);
}
function attachSwipe(el,c){
 let sy=null;
 el.addEventListener('pointerdown',e=>{sy=e.clientY;el.setPointerCapture(e.pointerId)});
 el.addEventListener('pointerup',e=>{if(sy!=null&&e.clientY-sy>32&&c.stage==='counter')takeOrder(c);sy=null});
}
function takeOrder(c){
 if(tutorialActive && tutorialStep!==0 && c===tutorialCustomer)return;
 c.order=randomOrder(c.person);c.stage='waiting';c.taken=performance.now();c.patience=mode==='chaos'?32000:mode==='rush'?44000:60000;
 c.el.classList.remove('counter');positionWaiting(c);
 tickets.push({id:c.id,customer:c,need:{...c.order},done:{}});
 buzz(28);tone(520,.045);setTimeout(()=>tone(700,.05),55);
 let desc=Object.entries(c.order).map(([k,n])=>`${k.toUpperCase()} ×${n}`).join(' · ');
 say(desc,1300);renderTickets();
 if(firstOrder){firstOrder=false;$('.hint').classList.add('hide')}
 if(tutorialActive && c===tutorialCustomer){tutorialStep=1;setTimeout(()=>showTutorialStep(1),180)}
}
function renderTickets(){
 ticketsEl.innerHTML='';
 if(!tickets.length)ticketsEl.innerHTML='<div class="empty"><span>ORDER DOCKETS</span>No open orders.</div>';
 tickets.forEach(t=>{
   let d=document.createElement('div'),ready=isReady(t);
   d.className='ticket'+(ready?' ready':'');
   const total=Object.values(t.need).reduce((a,b)=>a+b,0);
   const done=Object.entries(t.need).reduce((sum,[k,n])=>sum+Math.min(n,t.done[k]||0),0);
   d.innerHTML=`<div class="ticket-title"><b>#${String(t.id).padStart(2,'0')}</b><span>${t.customer.person.tag}</span></div>
   <div class="ticket-items">${Object.entries(t.need).map(([k,n])=>`<div class="ticket-item ${(t.done[k]||0)>=n?'done':''}" aria-label="${k} ${t.done[k]||0} of ${n}"><img src="${art}${k}.webp" alt="${k}"><div class="counts">×${n}<small>${(t.done[k]||0)>=n?'✓':`${t.done[k]||0}/${n}`}</small></div></div>`).join('')}</div>
   <div class="ticket-progress"><i style="width:${done/total*100}%"></i></div>`;
   ticketsEl.append(d);
 });
}
function isReady(t){return Object.entries(t.need).every(([k,n])=>(t.done[k]||0)>=n)}
function fulfill(kind,n){
 for(let x=0;x<n;x++){
   let t=tickets.find(t=>(t.done[kind]||0)<(t.need[kind]||0));
   if(!t)break;
   t.done[kind]=(t.done[kind]||0)+1;
 }
 renderTickets();autoCompleteOrders();
}
function autoCompleteOrders(){
 tickets.filter(t=>isReady(t)&&!t.completing).forEach((t,i)=>{t.completing=true;setTimeout(()=>completeOrder(t),120+i*230)});
}
function ringBell(){
 bell.classList.remove('ring');void bell.offsetWidth;bell.classList.add('ring');
 tone(1046,.08,'sine',.055);setTimeout(()=>tone(1318,.11,'sine',.04),70);
}
function completeOrder(t){
 if(!tickets.includes(t))return;
 const age=performance.now()-(t.customer.taken||performance.now());
 const quick=age<18000,reward=quick?18:12;
 money+=reward;served++;rating=Math.min(5,rating+(quick?.045:.025));
 ringBell();
 t.customer.el?.classList.add('served');setTimeout(()=>t.customer.el?.remove(),260);
 customers=customers.filter(c=>c!==t.customer);tickets=tickets.filter(x=>x!==t);
 buzz(quick?75:50);say((quick?'NICE! ':'ORDER OUT! ')+`+$${reward}`,1150);renderTickets();updateUpgradeUI();
 if(tutorialActive && t.customer===tutorialCustomer){setTimeout(finishTutorial,700)}
}
function stationTap(s){
 if(tutorialActive && tutorialStep===1 && s.kind!=='chips')return;
 if(tutorialActive && tutorialStep>1 && tutorialStep<4 && s.kind!=='chips')return;
 if(s.state==='fire'){
   s.state='idle';s.qty=0;s.el.className='station '+s.kind;
   say('FIRE OUT — BACK TO WORK');rating=Math.max(0,rating-.25);buzz(120);tone(130,.15,'sawtooth');drawStation(s);return;
 }
 if(s.state!=='idle')return;
 if(s.qty<cfg[s.kind].cap){s.qty++;buzz(12);tone(250+s.qty*45,.035);drawStation(s);
   if(tutorialActive && tutorialStep===1 && s.kind==='chips'){tutorialStep=2;setTimeout(()=>showTutorialStep(2),120)}
 }
}
function startStation(s){
 if(tutorialActive && tutorialStep!==2 && s.kind==='chips')return;
 if(s.state!=='idle'||!s.qty)return;
 s.state='cooking';s.started=performance.now();s.readyAt=s.started+cfg[s.kind].cook;
 s.el.classList.add('cooking');buzz(28);tone(180,.07);drawStation(s);
 if(tutorialActive && tutorialStep===2 && s.kind==='chips'){tutorialStep=3;setTimeout(()=>showTutorialStep(3),120)}

}
function collect(s){
 if(tutorialActive && s.kind==='chips' && tutorialStep!==4 && s.state==='ready')return;
 if(s.state!=='ready'&&s.state!=='burn')return;
 const burnt=s.state==='burn';
 if(burnt){rating=Math.max(0,rating-.07);say('BURNT BATCH — BINNED',1050);buzz(90);tone(110,.12,'sawtooth')}
 else{fulfill(s.kind,s.qty);say(s.kind.toUpperCase()+' SENT');buzz(45);tone(780,.055);
   if(tutorialActive && tutorialStep===4 && s.kind==='chips'){tutorialStep=5;setTimeout(()=>showTutorialStep(5),180)}
 }
 s.qty=0;s.state='idle';s.started=0;s.readyAt=0;s.el.className='station '+s.kind;drawStation(s);
}
function drawStation(s){
 s.el.dataset.state=s.state;s.el.dataset.qty=s.qty;
 const food=s.el.querySelector('.station-food');
 const foodState=['ready','burn','fire'].includes(s.state)?'cooked':'raw';
 if(food)food.src=art+'food-'+s.kind+'-'+foodState+'.webp';
 let strong=s.el.querySelector('strong'),small=s.el.querySelector('small'),bar=s.el.querySelector('.bar i');
 strong.textContent=`${s.qty}/${cfg[s.kind].cap}`;
 if(s.state==='idle'){small.textContent='tap load · swipe ↓';bar.style.width='0'}
 else if(s.state==='cooking'){small.textContent='COOKING'}
 else if(s.state==='ready'){small.textContent='READY · swipe ↑';bar.style.width='100%'}
 else if(s.state==='burn'){small.textContent='BURNING! SWIPE ↑';bar.style.width='100%'}
 else if(s.state==='fire'){small.textContent='🔥 FIRE — TAP!';strong.textContent='🔥'}
}
Object.values(stations).forEach(s=>{
 let sy=null;
 s.el.addEventListener('pointerdown',e=>{sy=e.clientY;s.el.setPointerCapture(e.pointerId)});
 s.el.addEventListener('pointerup',e=>{let dy=e.clientY-sy;if(dy>35)startStation(s);else if(dy<-35)collect(s);else stationTap(s);sy=null});
});
$('#drink').onclick=()=>{if(!gameStarted||paused)return;fulfill('drink',1);buzz(15);tone(600,.04);say('DRINK SENT')};

$$('footer [data-mode]').forEach(b=>b.onclick=()=>{
 $$('footer [data-mode]').forEach(x=>x.classList.remove('active'));b.classList.add('active');mode=b.dataset.mode;say(mode.toUpperCase());
});

const upgradeDefs=[
 {kind:'chips',name:'Chip Fryer',cap:[3,4,5,6],cook:[7000,6500,6000,5400],cost:[45,90,160]},
 {kind:'fish',name:'Fish Fryer',cap:[2,3,4,5],cook:[8500,7900,7300,6600],cost:[50,100,175]},
 {kind:'burger',name:'Burger Grill',cap:[2,3,4,5],cook:[6500,6000,5500,5000],cost:[45,90,160]}
];
function updateUpgradeUI(){
 const box=$('#upgradeList');box.innerHTML='';
 upgradeDefs.forEach(u=>{
   const c=cfg[u.kind],idx=c.level-1,max=c.level>=4,cost=max?0:u.cost[idx];
   let row=document.createElement('div');row.className='upgrade-row';
   row.innerHTML=`<img src="${art}equipment-${u.kind}.webp" alt=""><b>${u.name} <span class="level">LV ${c.level}</span></b>
   <small>Capacity ${c.cap} · ${(c.cook/1000).toFixed(1)} sec cook</small>
   <button ${max||money<cost?'disabled':''}>${max?'MAX':`$${cost}`}</button>`;
   row.querySelector('button').onclick=()=>buyUpgrade(u);
   box.append(row);
 });
}
function buyUpgrade(u){
 const c=cfg[u.kind],idx=c.level-1;if(c.level>=4)return;
 const cost=u.cost[idx];if(money<cost){say('NOT ENOUGH CASH');return}
 money-=cost;c.level++;c.cap=u.cap[c.level-1];c.cook=u.cook[c.level-1];
 drawStation(stations[u.kind]);updateHUD();updateUpgradeUI();buzz(60);tone(660,.06);setTimeout(()=>tone(880,.08),70);say(`${u.name.toUpperCase()} UPGRADED!`,1200);
}
function openUpgrades(){
 paused=true;updateUpgradeUI();$('#upgradeOverlay').classList.remove('hidden');
}
function closeUpgrades(){
 $('#upgradeOverlay').classList.add('hidden');paused=false;lastFrame=performance.now();
}
$('#upgradeBtn').onclick=openUpgrades;
$('#menuUpgrades').onclick=openUpgrades;
$('#closeUpgrades').onclick=closeUpgrades;


function clearTutorialTarget(){
 $$('.tutorial-target').forEach(x=>x.classList.remove('tutorial-target'));
}
function showTutorialStep(step){
 clearTutorialTarget();
 const tut=$('#tutorial'),title=$('#tutorialTitle'),txt=$('#tutorialText'),gesture=$('#tutorialGesture');
 tut.classList.remove('hidden');
 if(step===0){
   title.textContent='1 · TAKE THE ORDER';
   txt.textContent='Swipe DOWN on the customer at the counter to receive their order.';
   gesture.textContent='↓'; tutorialCustomer?.el?.classList.add('tutorial-target');
 }else if(step===1){
   title.textContent='2 · LOAD THE CHIPS';
   txt.textContent='They want 1 chips. TAP the CHIPS station once to load one portion.';
   gesture.textContent='●'; stations.chips.el.classList.add('tutorial-target');
 }else if(step===2){
   title.textContent='3 · START COOKING';
   txt.textContent='Swipe DOWN on CHIPS to lower the fryer and start cooking.';
   gesture.textContent='↓'; stations.chips.el.classList.add('tutorial-target');
 }else if(step===3){
   title.textContent='4 · LET THEM COOK';
   txt.textContent='Wait for the fryer to turn READY. Keep an eye on it!';
   gesture.textContent='…'; stations.chips.el.classList.add('tutorial-target');
 }else if(step===4){
   title.textContent='5 · SEND THE CHIPS';
   txt.textContent='READY! Swipe UP on CHIPS to send the food to the order.';
   gesture.textContent='↑'; stations.chips.el.classList.add('tutorial-target');
 }else{
   title.textContent='ORDER COMPLETE!';
   txt.textContent='The docket fills automatically. The bell rings and the customer leaves.';
   gesture.textContent='✓';
 }
}
function finishTutorial(){
 clearTutorialTarget();$('#tutorial').classList.add('hidden');
 tutorialActive=false;tutorialCustomer=null;lastSpawn=performance.now();
 say("THAT'S IT — KEEP 'EM HAPPY!",1700);tone(660,.06);setTimeout(()=>tone(880,.1),80);
}

$('#startGame').onclick=()=>{
 gameStarted=true;paused=false;tutorialActive=true;tutorialStep=0;tutorialCustomer=null;lastSpawn=performance.now();lastFrame=performance.now();
 $('#menu').classList.add('hidden');buzz(35);tone(440,.05);setTimeout(()=>tone(660,.08),70);spawn();requestAnimationFrame(loop);
};
$('#restartGame').onclick=()=>location.reload();

function endGame(){
 gameStarted=false;
 $('#gameOverStats').innerHTML=`You served <b>${served}</b> customers.<br>You lost <b>${missed}</b> customers.<br>Takings: <b>$${money}</b>`;
 $('#gameOver').classList.remove('hidden');tone(180,.3,'sawtooth',.03);
}
function loop(now){
 if(!gameStarted)return;
 if(paused){lastFrame=now;requestAnimationFrame(loop);return}
 const dt=Math.min(50,now-lastFrame||16);lastFrame=now;elapsed+=dt;
 // Success attracts more people: higher rating slightly accelerates arrivals.
 let ramp=Math.min(2200,elapsed*.014),repBoost=Math.max(0,rating-3.5)*500;
 let interval=(mode==='chaos'?3300:mode==='rush'?5200:8200)-ramp-repBoost;
 if(!tutorialActive && now-lastSpawn>interval&&customers.length<18){spawn();lastSpawn=now}
 customers.slice().forEach(c=>{
   let start=c.stage==='counter'?c.born:c.taken;if(!start)return;
   let age=now-start,limit=c.patience,ratio=age/limit;
   const mood=c.el?.querySelector('.mood');
   if(mood){
     mood.className='mood '+(ratio>.82?'red':ratio>.6?'orange':ratio>.38?'yellow':'green');
     mood.style.setProperty('--patience',Math.max(0,100-ratio*100)+'%');
   }
   if(ratio>.6)c.el?.classList.add('angry');
   if(age>limit){
     rating=Math.max(0,rating-.22);missed++;c.el?.remove();customers=customers.filter(x=>x!==c);
     if(c.stage==='waiting'){tickets=tickets.filter(t=>t.customer!==c);renderTickets()}
     say('CUSTOMER LEFT · BAD REVIEW ★↓',1200);tone(150,.1,'sawtooth');
   }
 });
 Object.values(stations).forEach(s=>{
   if(s.state==='cooking'){
     let p=(now-s.started)/cfg[s.kind].cook;s.el.querySelector('.bar i').style.width=Math.min(100,p*100)+'%';
     if(now>=s.readyAt){s.state='ready';s.el.classList.add('ready');drawStation(s);tone(900,.06);
       if(tutorialActive && tutorialStep===3 && s.kind==='chips'){tutorialStep=4;showTutorialStep(4)}
     }
   }else if(s.state==='ready'&&now>s.readyAt+cfg[s.kind].green){
     s.state='burn';s.el.classList.remove('ready');s.el.classList.add('burn');drawStation(s);tone(220,.1,'sawtooth');
   }else if(s.state==='burn'&&now>s.readyAt+cfg[s.kind].green+cfg[s.kind].burn){
     s.state='fire';s.el.classList.add('fire');rating=Math.max(0,rating-.22);drawStation(s);say('🔥 FIRE! TAP THE STATION',1400);tone(100,.2,'sawtooth');
   }
 });
 updateHUD();
 if(rating<=0){endGame();return}
 requestAnimationFrame(loop);
}
Object.values(stations).forEach(drawStation);
updateHUD();updateUpgradeUI();

const soundToggle=$('#soundToggle');
soundToggle.onclick=()=>{
 soundOn=!soundOn;
 soundToggle.textContent='SOUND: '+(soundOn?'ON':'OFF');
 if(soundOn){tone(660,.05);setTimeout(()=>tone(880,.06),60)}
};

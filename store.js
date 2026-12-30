// V0.9.3: local, simulated purchases for the public prototype ONLY.
// Production must use verified StoreKit transactions; never enable this flag there.
const TEST_STORE = true;
const CASH_LIMIT=99999999;
const drinksDef={name:'Drink Dispenser',cap:[3,4,5,6,7,8],cook:[500,440,380,320,260,200],cost:[35,70,125,220,350]};
const renovations=[
 {name:'Original fit-out',cost:0,patience:0,finish:'Weathered timber'},
 {name:'Fresh fit-out',cost:90,patience:.05,finish:'Paint, new trim and counter'},
 {name:'Coastal upgrade',cost:280,patience:.10,finish:'Refinished timber and brass'},
 {name:'Signature venue',cost:800,patience:.15,finish:'Premium finishes and signage'}
];
// Replace individual assets here as approved artwork arrives. All placeholder
// interiors use the original footprint so customer routing remains correct.
const venueArtwork=Object.fromEntries(['starter','original','cafe','premium'].map(path=>[
 path,renovations.map((_,tier)=>({
  interior:'assets/art-v101/shop.webp',
  exterior:path==='starter'||path==='original'?'assets/art-v101/original-stage-'+tier+'.webp':'assets/art-v101/venue-'+path+'.webp'
 }))
]));
const testProducts=[
 {id:'cash_500',name:'Pocket cash',description:'+$500 shop cash',image:'coin.webp',cash:500},
 {id:'cash_2500',name:'Shop capital',description:'+$2,500 shop cash',image:'coin.webp',cash:2500},
 {id:'cash_10000',name:'Business boost',description:'+$10,000 shop cash',image:'coin.webp',cash:10000},
 {id:'kitchen_max',name:'Kitchen upgrade pack',description:'All four stations to level 6',image:'equipment-burger.webp'},
 {id:'building_max',name:'Renovation pack',description:'Unlock the signature fit-out',image:'logo.webp'},
 {id:'staff_training',name:'Staff training pack',description:'Unlock hiring skills; normal wages apply',image:'npc-business.webp'}
];
const trimFinishes={
 classic:{name:'Classic',color:null,sample:'#9e764e'},
 seafoam:{name:'Sea glass',color:'#59998c',sample:'#59998c'},
 ocean:{name:'Ocean',color:'#285c72',sample:'#285c72'},
 sunset:{name:'Terracotta',color:'#ad6b51',sample:'#ad6b51'},
 eucalyptus:{name:'Eucalypt',color:'#73846a',sample:'#73846a'}
};
let buildingTier=0,drinkLevel=1,venuePreview='overview',trimFinish='classic';
function trimColor(){return trimFinishes[trimFinish]?.color||null}
function applyTrim(){
 const shop=$('#shop'),color=buildingTier>0?trimColor():null;
 if(color)shop.style.setProperty('--renovation',color);else shop.style.removeProperty('--renovation');
}
function changeTrim(finish){
 if(buildingTier<1||!Object.hasOwn(trimFinishes,finish)||trimFinish===finish)return;
 trimFinish=finish;applyTrim();saveSnapshot();updateUpgradeUI();buzz(20);tone(620,.07,'sine');say('TRIM UPDATED')
}
const drinkCapacity=()=>drinksDef.cap[drinkLevel-1];
const drinkTime=()=>drinksDef.cook[drinkLevel-1];
const currentVenue=()=>venueArtwork[businessPath||'starter'][buildingTier];
function updateVenueArt(){
 const shop=$('#shop');
 shop.dataset.building=String(buildingTier);
 for(const img of $$('.pause-banner img,.tile-building img'))img.src=currentVenue().exterior;
 $('.art-backdrop').style.backgroundImage='url("'+currentVenue().interior+'")';
 $('#stations').dataset.building=String(buildingTier);
 $('#shopPlaque').textContent=renovations[buildingTier].name;applyTrim();
}
function setEquipmentLevel(d,l){
 Object.assign(cfg[d.kind],{level:l,cap:d.cap[l-1],cook:d.cook[l-1]});
 drawStation(stations[d.kind]);
}
function settleUpgrade(message){
 updateVenueArt();Object.values(stations).forEach(drawStation);drawDrink();updateHUD();updateUpgradeUI();saveSnapshot();buzz(40);tone(880,.08);say(message);
}
function buyDrinkUpgrade(){
 if(drinkLevel>=drinksDef.cap.length)return;
 const cost=drinksDef.cost[drinkLevel-1];if(availableCash()<cost)return;
 money-=cost;drinkLevel++;settleUpgrade('DRINK DISPENSER UPGRADED!');
}
function buyRenovation(){
 if(buildingTier>=renovations.length-1)return;
 const next=renovations[buildingTier+1];if(availableCash()<next.cost)return;
 money-=next.cost;buildingTier++;settleUpgrade('SHOP RENOVATED!');
}
function drinkUpgradeRow(box){
 const i=drinkLevel-1,max=i===drinksDef.cap.length-1,cost=max?0:drinksDef.cost[i],row=document.createElement('div');row.className='upgrade-row';
 row.innerHTML='<img src="'+art+'equipment-drink.webp" alt=""><b>'+drinksDef.name+' <span class="level">LV '+drinkLevel+'</span></b><small>'+(max?'Fully upgraded':drinksDef.cap[i]+' → '+drinksDef.cap[i+1]+' queued · '+(drinksDef.cook[i]/1000).toFixed(2)+' → '+(drinksDef.cook[i+1]/1000).toFixed(2)+'s')+'</small><button '+(max||availableCash()<cost?'disabled':'')+'>'+(max?'MAX':'$'+cost)+'</button>';
 row.querySelector('button').onclick=buyDrinkUpgrade;box.append(row)
}
function renovationCard(){
 const r=renovations[buildingTier],next=renovations[buildingTier+1];
 return '<div class="studio-upgrade"><div class="studio-level"><img src="'+art+'star.webp" alt=""><div><b>'+r.name+'</b><small>Fit-out '+(buildingTier+1)+' / 4'+(r.patience?' · +'+Math.round(r.patience*100)+'% patience':'')+'</small></div><div class="studio-steps">'+renovations.map((v,i)=>'<i class="'+(i<=buildingTier?'done':'')+'"></i>').join('')+'</div></div>'+(next?'<div class="renovation-offer"><div><b>'+next.name+'</b><small>'+next.finish+'<br>+'+Math.round(next.patience*100)+'% guest patience</small></div><button class="buy-renovation" '+(availableCash()<next.cost?'disabled':'')+'>$'+next.cost+'</button></div>':'<div class="studio-max">✓ Fully renovated</div>')+'</div>';
}
function studioNav(){
 return '<nav class="studio-nav" aria-label="Shop views">'+Object.entries({overview:'Overview',exterior:'Outside',interior:'Inside',kitchen:'Kitchen'}).map(([key,label])=>'<button type="button" data-view="'+key+'" aria-pressed="'+(venuePreview===key)+'" class="'+(venuePreview===key?'active':'')+'">'+label+'</button>').join('')+'</nav>';
}
function buildingRows(box){
 const name=branches[businessPath]?.name||'Fry Tide',v=currentVenue(),color=trimColor();
 if(!['overview','exterior','interior','kitchen'].includes(venuePreview))venuePreview='overview';
 box.innerHTML=studioNav();
 if(venuePreview==='overview'){
  box.insertAdjacentHTML('beforeend','<div class="studio-hero"><img src="'+v.exterior+'" alt="'+name+'"><div><b>'+name+'</b><small>Your coastal business</small></div></div><div class="studio-rooms"><button data-view="exterior"><img src="'+v.exterior+'" alt=""><b>Outside</b><small>Building &amp; garden</small></button><button data-view="interior"><img src="'+v.interior+'" alt=""><b>Inside</b><small>Fit-out &amp; trim</small></button><button data-view="kitchen"><img src="'+art+'equipment-chips.webp" alt=""><b>Kitchen</b><small>Equipment</small></button></div>'+renovationCard());
 }else if(venuePreview==='exterior'){
  box.insertAdjacentHTML('beforeend','<div class="studio-picture exterior-picture" data-tier="'+buildingTier+'"><img src="'+v.exterior+'" alt="'+name+' exterior"><span>OUTSIDE</span></div>'+renovationCard()+'<p class="studio-note">Each fit-out changes the exterior.</p>');
 }else if(venuePreview==='interior'){
  box.insertAdjacentHTML('beforeend','<div class="studio-picture interior-picture" data-tier="'+buildingTier+'"'+(buildingTier>0&&color?' style="--studio-trim:'+color+'"':'')+'><div class="studio-interior-art"><img src="'+v.interior+'" alt="Current shop interior"><div class="studio-trim-preview"></div></div><span>INSIDE</span></div>'+renovationCard()+'<div class="trim-picker"><div><b>Shop trim</b><small>'+(buildingTier===0?'Unlock with your first fit-out':'Choose a colour · included with your fit-out')+'</small></div><div class="trim-options">'+Object.entries(trimFinishes).map(([key,f])=>'<button data-trim="'+key+'" '+(buildingTier===0?'disabled ':'')+'aria-pressed="'+(trimFinish===key)+'" class="'+(trimFinish===key?'selected':'')+'"><i style="--swatch:'+f.sample+'"></i><span>'+f.name+'</span></button>').join('')+'</div></div><p class="studio-note">Your trim colour appears in the working shop.</p>');
 }else{
  box.insertAdjacentHTML('beforeend','<div class="studio-kitchen"><div class="studio-kitchen-head"><b>Your kitchen</b><small>Choose a station to upgrade.</small></div><div class="studio-equipment-list"></div></div>');
  upgradeRows(box.querySelector('.studio-equipment-list'));
 }
 for(const b of box.querySelectorAll('button[data-view]'))b.onclick=()=>{venuePreview=b.dataset.view;buildingRows(box);$('.manager-content').scrollTop=0};
 box.querySelector('.buy-renovation')?.addEventListener('click',buyRenovation);
 for(const b of box.querySelectorAll('[data-trim]'))b.onclick=()=>changeTrim(b.dataset.trim);
}
function productMax(p){
 if(p.cash)return money>=CASH_LIMIT;
 if(p.id==='kitchen_max')return defs.every(d=>cfg[d.kind].level===d.cap.length)&&drinkLevel===drinksDef.cap.length;
 if(p.id==='building_max')return buildingTier===renovations.length-1;
 if(p.id==='staff_training')return staffDefs.every(d=>mastery[d.kind]>=d.threshold);
 return true
}
function simulatePurchase(id){
 if(!TEST_STORE||!hasSession||phase==='menu')return;
 const p=testProducts.find(x=>x.id===id);if(!p||productMax(p))return;
 if(p.cash)money=Math.min(CASH_LIMIT,money+p.cash);
 else if(id==='kitchen_max'){for(const d of defs)setEquipmentLevel(d,d.cap.length);drinkLevel=drinksDef.cap.length}
 else if(id==='building_max')buildingTier=renovations.length-1;
 else if(id==='staff_training')for(const d of staffDefs)mastery[d.kind]=Math.max(mastery[d.kind],d.threshold);
 settleUpgrade('TEST PURCHASE COMPLETE · '+p.name.toUpperCase())
}
let testPath='starter',testShift=0;
function populateTestShifts(){
 const list=testPath==='starter'?starterShifts:expansionShifts(testPath),offset=testPath==='starter'?0:6,sel=$('#testShift');
 if(!sel)return;
 if(testShift<offset||testShift>=offset+list.length)testShift=offset;
 sel.innerHTML=list.map((s,i)=>'<option value="'+(i+offset)+'">Shift '+(i+offset+1)+' · '+s.name+'</option>').join('');
 sel.value=String(testShift);
}
function testStoreRows(box){
 if(!TEST_STORE){box.innerHTML='';return}
 box.innerHTML='<div class="test-banner"><b>TEST STORE</b><small>All test purchases are free. No real payments.</small></div><h3 class="store-heading">Add shop cash</h3><div class="cash-packs"></div><h3 class="store-heading">Upgrade packs</h3><div class="test-packs"></div><h3 class="store-heading">Explore any chapter</h3><div class="test-launch"><label for="testPath">Business</label><select id="testPath"><option value="starter">The little shop</option>'+Object.entries(branches).map(([k,b])=>'<option value="'+k+'">'+b.name+'</option>').join('')+'</select><label for="testShift">Shift</label><select id="testShift"></select><button id="testLaunch" class="primary">JUMP TO SHIFT · FREE</button><small>Keep your money, skills and upgrades. End the current shift and jump to any playable chapter.</small></div>';
 for(const p of testProducts){
  const row=document.createElement('div');row.className=p.cash?'cash-pack':'test-product';
  row.innerHTML='<img src="'+(p.image==='logo.webp'?'assets/art-v101/':art)+p.image+'" alt=""><b>'+p.name+'</b><small>'+p.description+'</small><button data-product="'+p.id+'" '+(productMax(p)?'disabled':'')+'>'+(productMax(p)?'MAX':'FREE')+'</button>';
  row.querySelector('button').onclick=()=>simulatePurchase(p.id);box.querySelector(p.cash?'.cash-packs':'.test-packs').append(row)
 }
 const path=$('#testPath');path.value=testPath;path.onchange=()=>{testPath=path.value;testShift=testPath==='starter'?0:6;populateTestShifts()};
 populateTestShifts();$('#testShift').onchange=e=>{testShift=Number(e.target.value)};$('#testLaunch').onclick=()=>testJump(testPath,testShift)
}
function testJump(path,n){
 if(!TEST_STORE||!hasSession||!['starter',...Object.keys(branches)].includes(path)||!Number.isInteger(n)||(path==='starter'?(n<0||n>5):(n<6||n>17)))return;
 if(!confirm('Jump to shift '+(n+1)+'? '+(phase==='shift'?'Current unfinished orders will be cleared; incurred costs are deducted. ':'')+'Your cash, rating, equipment and renovations are kept.'))return;
 // A test jump does not award profit, reputation or completion bonuses.
 if(phase==='shift')money=availableCash();
 if(path==='starter'){businessPath=null;shifts.splice(0,shifts.length,...starterShifts)}
 else choosePath(path);
 bonusMode=false;bonusAvailable=false;bonusDef=null;excellenceStreak=0;
 let active=0;for(const d of staffDefs)if(staff[d.kind]?.enabled&&((d.kind==='waiter'&&(!businessPath||businessPath==='original'))||++active>staffCap(n)))staff[d.kind].enabled=false;
 manageReturnToReport=false;manageReturnToComplete=false;$('#upgradeOverlay').classList.add('hidden');$('#gameOver').classList.add('hidden');
 beginShift(n,false)
}

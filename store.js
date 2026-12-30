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
 path,renovations.map(()=>({
  interior:'assets/art-v07/shop.webp',
  exterior:path==='starter'||path==='original'?'assets/art-v098/storefront.webp':'assets/art-v09/venue-'+path+'.webp'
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
let buildingTier=0,drinkLevel=1,venuePreview='exterior';
const drinkCapacity=()=>drinksDef.cap[drinkLevel-1];
const drinkTime=()=>drinksDef.cook[drinkLevel-1];
const currentVenue=()=>venueArtwork[businessPath||'starter'][buildingTier];
function updateVenueArt(){
 const shop=$('#shop');
 shop.dataset.building=String(buildingTier);
 $('.art-backdrop').style.backgroundImage='url("'+currentVenue().interior+'")';
 $('#stations').dataset.building=String(buildingTier);
 $('#shopPlaque').textContent=renovations[buildingTier].name;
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
function buildingRows(box){
 const r=renovations[buildingTier],next=renovations[buildingTier+1],name=branches[businessPath]?.name||'Saltwater General Store';
 box.innerHTML='<div class="venue-preview" data-tier="'+buildingTier+'" data-view="'+venuePreview+'"><img src="'+currentVenue()[venuePreview]+'" alt="'+name+'"><span class="venue-preview-tag">'+(venuePreview==='exterior'?'EXTERIOR CONCEPT':'INTERIOR FOOTPRINT')+'</span></div><div class="venue-switch"><button data-view="exterior">Outside</button><button data-view="interior">Inside</button></div><div class="building-current"><b>'+name+'</b><strong>'+r.name+' · '+(buildingTier+1)+'/4</strong><small>'+r.finish+(r.patience?' · +'+Math.round(r.patience*100)+'% guest patience':'')+'</small></div><div class="renovation-steps">'+renovations.map((v,i)=>'<i class="'+(i<=buildingTier?'done':'')+'" title="'+v.name+'">'+(i<=buildingTier?'✓':i+1)+'</i>').join('')+'</div>';
 for(const b of box.querySelectorAll('button[data-view]')){b.classList.toggle('active',b.dataset.view===venuePreview);b.onclick=()=>{venuePreview=b.dataset.view;buildingRows(box)}}
 if(next){const row=document.createElement('div');row.className='renovation-offer';row.innerHTML='<div><b>'+next.name+'</b><small>'+next.finish+' · +'+Math.round(next.patience*100)+'% patience</small></div><button class="buy-renovation" '+(availableCash()<next.cost?'disabled':'')+'>$'+next.cost+'</button>';row.querySelector('button').onclick=buyRenovation;box.append(row)}
 else box.insertAdjacentHTML('beforeend','<div class="manager-note">✓ FULLY RENOVATED</div>');
 box.insertAdjacentHTML('beforeend','<small class="path-note">Preview artwork: shop layout stays the same until the new interiors are designed. Colours and finishes change now.</small>')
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
  row.innerHTML='<img src="'+art+p.image+'" alt=""><b>'+p.name+'</b><small>'+p.description+'</small><button data-product="'+p.id+'" '+(productMax(p)?'disabled':'')+'>'+(productMax(p)?'MAX':'FREE')+'</button>';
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

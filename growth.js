// Saltwater V0.9: authored expansion chapters. Each route has twelve distinct shift briefs.
// No real-money payment or entitlement is implemented; every item uses earned game cash.
const branches={
 original:{name:'Saltwater Original',subtitle:'The legendary corner store',price:1.04,service:0,image:'venue-original.webp',desc:'Bulk takeaway orders, local regulars, beach crowds. Keep the shop that started it all.',events:[
 ['Sunday locals','LOCALS',550,12,'fish'],['Fishing competition','FISHING',650,14,'fish'],['School holidays','HOLIDAYS',690,15,'chips'],['Surf club lunch','SURF CLUB',705,16,'burger'],['Coach arrives','COACH',780,17,'mix'],['Footy finals','FOOTY',930,18,'burger'],['Friday fish night','FISH NIGHT',1000,18,'fish'],['Beach festival','FESTIVAL',680,19,'mix'],['Tourist bus','BUS TOUR',850,20,'chips'],['Local legends','LEGENDS',720,20,'mix'],['Summer carnival','CARNIVAL',900,21,'mix'],['Iconic corner store','LEGENDARY',1000,22,'fish']]},
 cafe:{name:'Saltwater Beach Café',subtitle:'The neighbourhood favourite',price:1.14,service:.5,image:'venue-cafe.webp',desc:'Dine-in tables, burger lunches and drinks. Tap the guests to deliver their completed meals.',events:[
 ['Sunday café opening','CAFÉ',560,11,'drink'],['Breakfast crowd','MORNING',620,13,'drink'],['Patio lunch','PATIO',710,14,'burger'],['Family afternoon','FAMILIES',900,15,'mix'],['Coffee club lunch','CLUB',690,16,'drink'],['Birthday bookings','BIRTHDAY',900,16,'burger'],['Long weekend','WEEKEND',710,17,'mix'],['Beachside brunch','BRUNCH',620,18,'drink'],['Sunset patio','SUNSET',990,19,'fish'],['Tour group','TOUR GROUP',780,19,'mix'],['Packed café','FULL HOUSE',900,20,'burger'],['Beachfront favourite','BEACH CAFÉ',1000,21,'mix']]},
 premium:{name:'Saltwater Seafood House',subtitle:'The premium dining destination',price:1.32,service:.75,image:'venue-premium.webp',desc:'Higher-value seafood meals, attentive table service and less patient diners.',events:[
 ['Seafood house opening','OPENING',660,10,'fish'],['Harbour lunch','HARBOUR',720,12,'fish'],['Special reservation','BOOKINGS',1020,13,'mix'],['Seafood tasting','TASTING',1080,14,'fish'],['Private lunch','PRIVATE',745,15,'mix'],['Sunset bookings','SUNSET',990,15,'fish'],['Celebration night','PARTY',1020,16,'mix'],['Food critic visit','CRITIC',1050,16,'fish'],['Holiday dinner','DINNER',1080,17,'burger'],['Seafood festival','FESTIVAL',960,18,'fish'],['Full reservations','BOOKED OUT',1050,19,'mix'],['Coastal landmark','LANDMARK',1050,20,'mix']]}
};
const patterns={
 fish:[[2,2,0,1],[1,2,0,1],[2,1,1,1],[2,3,0,0],[1,1,0,2],[3,2,0,1]],
 burger:[[1,0,2,2],[2,0,1,1],[1,1,1,1],[2,0,3,1],[1,0,1,2],[2,1,1,0]],
 chips:[[3,1,0,1],[2,0,1,1],[4,0,0,2],[2,2,0,1],[3,0,2,0],[1,1,1,1]],
 drink:[[1,0,1,2],[0,0,1,2],[2,1,0,2],[1,0,2,1],[0,1,1,2],[2,0,0,3]],
 mix:[[2,1,1,1],[1,2,0,2],[2,0,2,1],[3,2,0,1],[1,1,1,2],[2,0,1,3]]
};
function expansionShifts(path){
 const b=branches[path];if(!b)return [];
 return b.events.map(([name,short,start,count,focus],i)=>{
  const pattern=patterns[focus],orders=Array.from({length:count},(_,j)=>{
   const source=pattern[(j+(i%pattern.length))%pattern.length].slice();
   if(i>=7&&j%5===4)source[focus==='fish'?1:focus==='burger'?2:0]++;
   return order(...source);
  });
  return {name,short,day:'DAY '+(4+Math.floor(i/2)),start,end:start+100+Math.min(70,i*5),interval:Math.max(3500,7400-i*300),patience:Math.max(42000,(path==='premium'?53000:62000)-i*1400),orders,path};
 });
}

// Saltwater V0.9: authored expansion chapters. Each route has twelve distinct shift briefs.
// No real-money payment or entitlement is implemented; every item uses earned game cash.
const branches={
 original:{name:'Saltwater Original',subtitle:'The legendary corner store',price:1.04,service:0,image:'venue-original.webp',desc:'Bulk takeaway orders, local regulars, beach crowds. Keep the shop that started it all.',events:[
 ['Sunday locals','LOCALS',550,12,'fish'],['Fishing competition','FISHING',650,14,'fish'],['School holidays','HOLIDAYS',690,15,'chips'],['Surf club lunch','SURF CLUB',705,16,'burger'],['Coach arrives','COACH',780,17,'mix'],['Footy finals','FOOTY',930,18,'burger'],['Friday fish night','FISH NIGHT',1000,18,'fish'],['Beach festival','FESTIVAL',680,19,'mix'],['Tourist bus','BUS TOUR',850,20,'chips'],['Local legends','LEGENDS',720,20,'mix'],['Summer carnival','CARNIVAL',900,21,'mix'],['Iconic corner store','LEGENDARY',1000,22,'fish']]},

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

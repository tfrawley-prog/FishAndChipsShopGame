// Crowd-safe footpoint navigation. Grid routes are rebuilt as guests move.
// The original furniture layout is preserved, while the whole sprite has personal space.
const navigation = (() => {
 const gap=3;
 function geometry(){return {w:floor.clientWidth||430,h:floor.clientHeight||450}}
 function rect(c,x,y,g){
  const depth=.77+y*.0028,ew=c.el?.offsetWidth||45,eh=c.el?.offsetHeight||64;
  const sprite=c.el?.querySelector('.sprite'),aspect=sprite?.naturalWidth&&sprite?.naturalHeight?sprite.naturalWidth/sprite.naturalHeight:ew/eh;
  const width=Math.min(ew,eh*aspect)*depth, height=Math.min(eh,ew/aspect)*depth;
  // NPC raster art uses object-position:bottom; include all visible art and a small buffer.
  return {l:x*g.w/100-width/2-gap/2,r:x*g.w/100+width/2+gap/2,t:y*g.h/100-height-gap/2,b:y*g.h/100+gap/2}
 }
 function intersects(a,b){return a.l<b.r&&a.r>b.l&&a.t<b.b&&a.b>b.t}
 function context(c){
  const g=geometry();g.others=customers.filter(o=>o!==c&&o.el&&!o.offstage).map(o=>({c:o,r:rect(o,o.x,o.y,g)}));return g;
 }
 function staticFree(x,y){
  if(x<.5||x>89||y<31||y>83.2)return false;
  if(x<11.5)return y>=52&&y<=66.5;
  // Collision polygons are the floor footprint of each table, not its full painted perspective.
  if(x>=16&&x<=39&&y>=39&&y<=60)return false;
  if(x>=65&&x<=86.5&&y>=49&&y<=66.5)return false;
  return true
 }
 function blockers(c,x,y,g=context(c)){
  const r=rect(c,x,y,g);return g.others.filter(o=>intersects(r,o.r)).map(o=>o.c)
 }
 function free(c,x,y,g=context(c)){return staticFree(x,y)&&blockers(c,x,y,g).length===0}
 function lineHits(x1,y1,x2,y2,l,t,r,b){
  let lo=0,hi=1;
  for(const [start,delta,min,max] of [[x1,x2-x1,l,r],[y1,y2-y1,t,b]]){
   if(Math.abs(delta)<1e-9){if(start<min||start>max)return false;continue}
   let a=(min-start)/delta,z=(max-start)/delta;if(a>z)[a,z]=[z,a];lo=Math.max(lo,a);hi=Math.min(hi,z);if(lo>hi)return false
  }
  return true
 }
 function segment(c,x1,y1,x2,y2,g=context(c)){
  if(!staticFree(x2,y2))return false;
  // Exact swept collision against the furniture corners; sampling alone can miss a narrow corner.
  for(const [l,t,r,b] of [[.5,31,11.499,51.999],[.5,66.501,11.499,83.2],[16,39,39,60],[65,49,86.5,66.5]])if(lineHits(x1,y1,x2,y2,l,t,r,b))return false;
  const a=rect(c,x1,y1,g),b=rect(c,x2,y2,g),half=Math.max((a.r-a.l)/2,(b.r-b.l)/2),height=Math.max(a.b-a.t,b.b-b.t),foot=gap/2;
  const ax=x1*g.w/100,ay=y1*g.h/100,bx=x2*g.w/100,by=y2*g.h/100;
  for(const o of g.others){const r=o.r;if(lineHits(ax,ay,bx,by,r.l-half+.05,r.t-foot+.05,r.r+half-.05,r.b+height-foot-.05))return false}
  return true
 }
 function path(c,target){
  const g=context(c),[tx,ty]=target;if(!free(c,tx,ty,g))return null;
  if(segment(c,c.x,c.y,tx,ty,g))return [[tx,ty]];
  // Bounded A* on a 2.5%-spaced grid. Connect to the actual, unrounded target.
  const step=2.5,nx=40,ny=40,ix=Math.round(c.x/step),iy=Math.round(c.y/step),start=iy*nx+ix;
  const dist=(x,y)=>Math.hypot((tx-x)*g.w/100,(ty-y)*g.h/100);
  const scores=new Map([[start,0]]),prev=new Map(),open=[{id:start,x:c.x,y:c.y,g:0,f:dist(c.x,c.y)}];
  const dirs=[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]];let visits=0;
  while(open.length&&visits++<1150){
   let best=0;for(let i=1;i<open.length;i++)if(open[i].f<open[best].f)best=i;
   const cur=open[best];open[best]=open[open.length-1];open.pop();
   if(cur.g!==scores.get(cur.id))continue;
   if(dist(cur.x,cur.y)<Math.max(g.w,g.h)*.08&&segment(c,cur.x,cur.y,tx,ty,g)){
    const points=[[tx,ty]];let v=cur.id;while(v!==start){points.unshift([(v%nx)*step,Math.floor(v/nx)*step]);v=prev.get(v)}
    // Remove unnecessary corners while keeping every traversed line safe.
    const smooth=[];let x=c.x,y=c.y,i=0;
    while(i<points.length){let j=points.length-1;while(j>i&&!segment(c,x,y,...points[j],g))j--;smooth.push(points[j]);[x,y]=points[j];i=j+1}
    return smooth
   }
   const cx=cur.id%nx,cy=Math.floor(cur.id/nx);
   for(const [dx,dy] of dirs){
    const px=cx+dx,py=cy+dy;if(px<0||px>=nx||py<0||py>=ny)continue;
    const id=py*nx+px,x=px*step,y=py*step;
    if(!segment(c,cur.x,cur.y,x,y,g))continue;
    const score=cur.g+Math.hypot((x-cur.x)*g.w/100,(y-cur.y)*g.h/100);if(score>=(scores.get(id)??Infinity))continue;
    scores.set(id,score);prev.set(id,cur.id);open.push({id,x,y,g:score,f:score+dist(x,y)})
   }
  }
  return null
 }
 function nearest(c,x,y){
  const g=context(c);if(free(c,x,y,g))return [x,y];
  const choices=[];for(let xx=2.5;xx<=87.5;xx+=2.5)for(let yy=32.5;yy<=82.5;yy+=2.5)if(staticFree(xx,yy))choices.push([xx,yy,Math.hypot((x-xx)*g.w/100,(y-yy)*g.h/100)]);
  choices.sort((a,b)=>a[2]-b[2]);return choices.find(p=>free(c,p[0],p[1],g))?.slice(0,2)||null
 }
 return {geometry,rect,intersects,context,staticFree,free,segment,path,blockers,nearest}
})();

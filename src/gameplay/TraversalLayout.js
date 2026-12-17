// All training objects derive from official ground/platform coordinates;
// no modification of collectible/checkpoint ordering (upgrade from save schema 2).
export function traversalLayout(config){
  const grounds=config.grounds??[], platforms=config.platforms??[];
  const groundAt=x=>grounds.find(g=>x>=g.start&&x<g.end);
  if(config.exploration){
    const e=config.exploration;
    const ladder=e.ladders.map(([index,side])=>{
      const p=platforms[index],edge=p.x+side*p.w/2,x=edge+side*16;
      return {x,top:p.y-p.h/2,bottom:groundAt(x).y,landingX:edge-side*16};
    });
    return {ladder,crate:e.crate,hiding:e.hiding};
  }
  const ladder=platforms.slice(0,2).map(p=>{
    const x=p.x+p.w*.5+18,g=groundAt(x);
    return g&&g.y>p.y?{x,top:p.y-p.h*.5,bottom:g.y,landingX:p.x+p.w*.5-20}:null;
  }).filter(Boolean);
  const broad=grounds.filter(g=>g.end-g.start>=220);
  const crateGround=broad[0];
  const crate=crateGround?{x:crateGround.start+Math.min(290,(crateGround.end-crateGround.start)*.72),y:crateGround.y-19,min:crateGround.start+165,max:crateGround.end-30}:null;
  const hiding=broad.slice(1,5).map(g=>({x:g.start+Math.min(135,(g.end-g.start)*.45),y:g.y,kind:'hide'}));
  return {ladder,crate:crate&&crate.max>crate.min?crate:null,hiding};
}
export const intersects=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
export function findLedge(body, platforms, facing){
  if(!body||body.velocity.y<0)return null;
  const edge=facing>0?body.right:body.left;
  return platforms.map(p=>p.body).filter(b=>b?.enable).find(b=>{
    const target=facing>0?b.left:b.right;
    return Math.abs(edge-target)<=14&&body.top>=b.top-12&&body.top<=b.top+22&&body.bottom>b.top+18&&b.height<100;
  })??null;
}

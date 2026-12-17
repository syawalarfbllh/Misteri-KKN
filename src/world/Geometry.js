// The same world-space rectangles drive the canvas art, overview and Arcade bodies.
export const VIEW = Object.freeze({width:960, height:540});
export function gaps(grounds,type){
  const out=[];
  const sorted=[...grounds].sort((a,b)=>a.start-b.start||b.end-a.end);
  let last=sorted[0];
  for(const next of sorted.slice(1)){
    if(next.start>last.end)out.push({left:last.end,right:next.start,leftY:last.y,rightY:next.y,type});
    if(next.end>last.end)last=next;
  }
  return out;
}
export const groundAt=(level,x)=>level.grounds.find(g=>x>=g.start&&x<g.end);
export function terrain(config){
  const floors=config.grounds.map(g=>({left:g.start,top:g.y,w:g.end-g.start,h:Math.max(220,VIEW.height-g.y+8),kind:'ground'}));
  const ledges=config.platforms.map(p=>({left:p.x-p.w/2,top:p.y-p.h/2,w:p.w,h:p.h,kind:'platform'}));
  return {floors,ledges,pits:gaps(config.grounds,config.chasms?.[0]?.type)};
}
export function bridgeRect(level){
  if(!level.exploration)return null;
  const pit=terrain(level).pits[level.exploration.crossing];
  if(!pit || pit.leftY!==pit.rightY)return null;
  return {left:pit.left,top:pit.leftY,w:pit.right-pit.left,h:18,kind:'bridge'};
}
export function framing(imageW,imageH,levelW,view=VIEW){
  const scale=Math.max(view.width/imageW,view.height/imageH);
  const w=scale*imageW,h=scale*imageH;
  return {scale,y:(view.height-h)/2,factor:Math.max(0,(w-view.width)/Math.max(1,levelW-view.width))};
}
export function zoneIndex(level,x){
  const i=level.exploration?.zones.findLastIndex(z=>x>=z.start)??0;
  return Math.max(0,i);
}

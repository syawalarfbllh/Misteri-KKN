// x coordinates in logical pixels. A landing is always reachable from either side.
// Keep the original six checkpoint IDs and the original collectible order in saves.
export const PORTAL_X=12570;
export const FINISH_X=12770;
const END=12960;
const areas={
  1:['Kebun Tebu','Pasar Sepi','Bendungan'],
  2:['Rumpun Bambu','Telaga Sunyi','Pondok Rotan'],
  3:['Teras Batu','Lorong Abu','Pelataran']
};
// Each row is [take-off edge, gap, height of the next landing]. Leave a
// flat rest area with a ladder and shelter between each pair of sequences.
const runs={
  1:[[6230,103,384],[6550,119,394],[6840,116,378],
     [9430,115,396],[9770,116,382],[10110,132,392],
     [11696,122,380],[12065,132,396]],
  2:[[6210,115,392],[6510,124,378],[6800,128,402],[7980,124,394],
     [8920,116,378],[9240,130,400],[10520,126,382],[10820,138,396],
     [11676,128,374],[11968,134,390],[12265,127,398]],
  3:[[6180,114,382],[6450,132,364],[6730,141,390],[7940,126,374],[8210,142,392],
     [8920,138,376],[9210,128,396],[9500,122,372],[10540,142,392],[10820,135,380],
     [11650,130,358],[11922,144,380],[12212,140,398]]
};
export function extendRoute(id,plan){
  const c=plan.crossing,old=plan.land;
  const first=old[c+1][0],second=old[c+2][0],third=old[c+3][0];
  // 160 px of clear ground for the winch, then a gap over 520 px wide.
  // Beyond it, split two jumps into pairs with an intermediate landing.
  const move=x=>x<first?x:x+560+(x>=second?300:0)+(x>=third?300:0);
  const grounded=v=>Array.isArray(v)?v:move(v);
  plan.land=[];
  old.forEach(([l,r,y],i)=>{
    if(i===c+2||i===c+3){
      const edge=plan.land.at(-1)[1],up=i===c+2;
      plan.land.push([edge+(up?110:124),move(l)-(up?121:115),y+(up?-14:12)]);
    }
    plan.land.push([move(l),move(r)+(i===c?160:0),y]);
  });
  plan.lever=plan.land[c][1]-92;
  for(const rows of [plan.boards,plan.patrol,plan.zones,plan.landmarks])for(const item of rows)item[0]=move(item[0]);
  for(const key of ['coins','flags','hiding'])plan[key]=plan[key].map(grounded);
  for(const [x,w,h] of runs[id]){
    plan.land.at(-1)[1]=x;
    plan.land.push([x+w,END,h]);
  }
  const y=x=>plan.land.find(([left,right])=>x>=left&&x<right)[2];
  plan.relays=[5960,8710,11420];
  areas[id].forEach((name,i)=>{
    const x=plan.relays[i];
    plan.flags.push(x-168);plan.zones.push([x-350,name]);
    plan.landmarks.push([x-292,'lamp'],[x+116,['','house','tree','gate'][id]]);
  });
  const rests=[[],[7330,7920,9000,10660],[7210,7610,9670,10100],[7140,7540,9830,10195]][id];
  rests.forEach((x,i)=>{
    const base=plan.boards.length,h=y(x);
    plan.boards.push([x,h-93,138],[x+147,h-166,122]);
    plan.ladders.push([base,-1]);
    plan.coins.push([base,-27],[base+1,-22],[base+1,29]);
    if(i%2===0)plan.tonics.push([base,27]);
  });
  const hiding=[[],[7130,7680,10430],[7080,7480,10000],[7020,7450,10000]][id];
  plan.hiding.push(...hiding);
  plan.patrol.push([rests[0]+186,114,42+id*3],[rests[3]+95,100,47+id*3]);
  plan.coins.push(5642,6110,rests[0],rests[1],8580,8835,rests[3],11310,12470);
  plan.landmarks.push([rests[0]+224,id===1?'rice':'tree'],[rests[1]+142,id===2?'grave':'fence'],[12420,'lamp']);
  if(id===3)plan.landmarks.push([PORTAL_X,'gate']);
}

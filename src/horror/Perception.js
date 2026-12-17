// Pure geometry, independent of rendering and the Arcade broad phase.
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));

// Clip a finite ray against the interior of an axis-aligned solid.
export function blocked(a,b,solids=[]){
  for(const box of solids){
    let lo=0,hi=1;
    for(const [axis,min,max] of [['x',box.left,box.right],['y',box.top,box.bottom]]){
      const d=b[axis]-a[axis];
      if(!d){if(a[axis]<=min||a[axis]>=max){lo=1;hi=0;break;}continue;}
      const f=(min-a[axis])/d,g=(max-a[axis])/d;
      lo=Math.max(lo,Math.min(f,g));hi=Math.min(hi,Math.max(f,g));
    }
    if(lo<hi)return true;
  }
  return false;
}

export function sense(enemy,target,world){
  const dx=target.x-enemy.x,dy=target.y-enemy.y;
  const distance=Math.hypot(dx,dy);
  const absent=target.hidden||target.safe||target.dead;
  const visible=!absent&&Math.abs(dy)<95&&!blocked(enemy,target,world.solids);
  const illuminated=visible&&Boolean(target.light)&&dx*target.facing<=8&&Math.abs(dy)<22+Math.abs(dx)*.30&&distance<=225;
  const listener=enemy.kind==='pocong';
  const view=(target.crouched?104:218)*world.sensitivity*(world.mist ? .66 : 1);
  const close=distance<42;
  const sees=visible&&(close||(!listener&&distance<=view&&(dx*enemy.facing>=0||illuminated)));
  const looks=enemy.kind==='bayangan'&&visible&&dx*target.facing<=4&&distance<=245;
  const range=target.noise*(listener?405:204)*world.sensitivity;
  const hears=!absent&&target.noise>.15&&distance<=range;
  const lure=world.lure;
  const distracted=Boolean(lure)&&Math.hypot(enemy.x-lure.x,enemy.y-lure.y)<(listener?420:270);
  return {distance,sees,hears,looks,illuminated,distracted,close,visible};
}

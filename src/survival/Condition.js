import {cap} from "kkn:src/survival/Supplies.js";

export const frightened=s=>s.sanity<30;
export const perception=s=>s.curse>=75?1.26:s.curse>=40?1.13:1;
export function noiseOf(s,raw,hidden,protectedZone){
  if(hidden||s.silent>0)return 0;
  return Math.max(raw,!protectedZone&&frightened(s) ? .32 : 0);
}
export function injury(s,fromFall=false){
  if(!fromFall&&s.ward){s.ward=false;return true;}
  s.sanity=cap(s.sanity-(fromFall?12:19));
  if(!fromFall)s.curse=cap(s.curse+7);
  return false;
}
export function relieve(s,kind){
  if(kind==='secret'){s.sanity=cap(s.sanity+25);s.curse=cap(s.curse-25);}
  if(kind==='jamu')s.sanity=cap(s.sanity+8);
  if(kind==='page')s.sanity=cap(s.sanity+6);
}
export function advance(s,delta,env){
  const ms=cap(Number.isFinite(delta)?delta:0,80);
  const {safe,hidden,aura,hunted,near,miasma,light}=env;
  if(env.dead||env.paused||!ms)return;
  const exposed=miasma&&!safe&&!aura&&!hidden;
  const fumes=exposed?Math.max(0,ms-s.lamp)/1000:0;
  s.lamp=cap(s.lamp-ms,18000);s.silent=cap(s.silent-ms,15000);
  const rate=hidden?10:safe?7:aura?3:hunted?(env.guidance?-4:-7):near?(light?-0.6:-1.6):0;
  s.sanity=cap(s.sanity+rate*ms/1000-fumes*18);
  s.curse=cap(s.curse+fumes*13);
}

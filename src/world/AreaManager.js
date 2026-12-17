// Stable save identifiers, independent of translations and screen coordinates.
// Each official area has one flag. Spawn is always a safe anchor, never a raw x/y.
export const AREA_IDS=Object.freeze({
  1:['dusun-wening','kampung-hilir','sawah-sungai','kebun-tebu','pasar-sepi','bendungan'],
  2:['hutan-larangan','rumah-tua','pemakaman','rumpun-bambu','telaga-sunyi','pondok-rotan'],
  3:['desa-bayangan','gerbang-mistis','jalan-pulang','teras-batu','lorong-abu','pelataran']
});
export function writeLocation(snapshot){
  const keys=AREA_IDS[snapshot.level];
  return {
    visited:snapshot.zones.map(i=>keys[i]).filter(Boolean),
    flags:snapshot.checkpoints.map(i=>keys[i]).filter(Boolean),
    spawn:keys[snapshot.checkpoint]??null
  };
}
export function readLocation(data){
  const keys=AREA_IDS[data.level],location=data.location;
  if(!keys||!location||!Array.isArray(location.flags)||!Array.isArray(location.visited))return data;
  const index=key=>keys.indexOf(key),anchor=index(location.spawn);
  return {...data,zones:location.visited.map(index),checkpoints:location.flags.map(index),
    checkpoint:anchor>=0&&location.flags.includes(location.spawn)?anchor:null};
}
export class AreaManager {
  constructor(level,world){
    this.zones=level.exploration.zones;
    this.world=world;
    this.current=null;
  }
  enter(index,grounded){
    const zone=this.zones[index];
    if(this.current!==zone.id){
      const from=this.current;
      this.current=zone.id;
      this.world.bus.emit('area:enter',{from,to:zone.id});
    }
    return grounded&&this.world.collect('zones',index);
  }
}

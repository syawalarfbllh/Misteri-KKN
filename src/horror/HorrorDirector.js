import {clamp} from "kkn:src/horror/Perception.js";
// One environmental cue at a time. All durations are simulation milliseconds.
export class HorrorDirector {
  constructor(bus){
    this.bus=bus;
    this.reset();
    this.off=[
      bus.on('spirit:state',e=>{if(e.state==='chase')this.pressure+=9;}),
      bus.on('player:hit',()=>this.rest(5500)),
      bus.on('world:checkpoint',()=>this.rest(2100)),
      bus.on('area:enter',e=>{if(e.from)this.pressure+=7;}),
      bus.on('world:reset',()=>this.reset())
    ];
  }
  reset(){
    this.elapsed=0;this.pressure=0;this.next=6500;this.serial=0;this.event=null;this.grace=1100;
  }
  rest(ms){
    this.grace=Math.max(this.grace,ms);this.event=null;
    this.pressure=Math.max(0,this.pressure-20);
    this.next=Math.max(this.next,this.elapsed+ms+1200);
  }
  step(dt,{near,pursuers,protectedZone,level,noise}){
    dt=clamp(dt,0,80);
    this.elapsed+=dt;this.grace=Math.max(0,this.grace-dt);
    const change=protectedZone?-21:pursuers?17:near?5+noise*6:-6;
    this.pressure=clamp(this.pressure+dt/1000*change,0,100);
    if(protectedZone||this.grace>0){this.event=null;return;}
    if(this.event&&this.elapsed>=this.event.end)this.event=null;
    if(!this.event&&this.elapsed>=this.next&&near&&!pursuers){
      const type=(this.serial++ + level)%2?'mist':'echo';
      this.event={type,start:this.elapsed,end:this.elapsed+4600};
      this.next=this.elapsed+14800;
      this.bus.emit('horror:cue',{type,at:this.elapsed});
    }
  }
  get current(){
    if(!this.event)return null;
    return this.elapsed-this.event.start<1150?'warning':this.event.type;
  }
  dispose(){this.off.forEach(fn=>fn());}
}

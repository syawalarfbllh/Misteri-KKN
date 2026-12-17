import {clamp,sense} from "kkn:src/horror/Perception.js";
export const STATES={
  patrol:'Patroli',investigate:'Mendengar',alert:'Waspada',chase:'Mengejar',
  search:'Mencari',return:'Kembali',warn:'Hindar!',strike:'Sergap',
  recover:'Lengah',stun:'Silau',watched:'Terpaku'
};
export const ROSTER={
  1:['kunti','pocong','kunti','pocong','kunti','pocong','kunti','kunti','pocong','pocong','kunti'],
  2:['pocong','kunti','kunti','pocong','pocong','kunti','kunti','pocong','kunti','pocong','pocong','kunti'],
  3:['bayangan','kunti','bayangan','pocong','bayangan','kunti','pocong','bayangan','kunti','pocong','bayangan','kunti']
};
export const NAMES={kunti:'Kuntilanak',pocong:'Pocong',bayangan:'Bayangan'};

export class SpiritBrain {
  constructor(spec,bus){
    this.spec=spec;this.bus=bus;
    this.reset();
  }
  reset(){
    this.state='patrol';this.age=0;this.facing=1;this.vx=0;this.lastX=this.spec.home;
    this.lost=0;this.suspicion=0;this.glare=0;this.immune=0;this.lured=0;this.lureId=0;
  }
  enter(state){
    if(state===this.state)return;
    const from=this.state;
    this.age=0;this.state=state;
    this.bus?.emit('spirit:state',{id:this.spec.id,kind:this.spec.kind,from,state});
  }
  step(dt,position,target,world){
    dt=clamp(dt,0,80);
    const {min,max,home,patrol,speed,kind}=this.spec;
    const x=position.x;
    const observation=sense({...position,kind,facing:this.facing},target,world);
    const {sees,hears,looks,illuminated,distracted,distance,visible}=observation;
    const listener=kind==='pocong';
    this.age+=dt;
    this.immune=Math.max(0,this.immune-dt);
    this.lured=Math.max(0,this.lured-dt);
    this.vx=0;
    const move=(to,pace)=>{
      const dx=clamp(to,min,max)-x;
      if(Math.abs(dx)<3)return true;
      this.facing=Math.sign(dx);
      this.vx=this.facing*Math.min(pace,Math.abs(dx)*1000/Math.max(dt,1));
      return false;
    };
    const lock=()=>{this.lastX=clamp(target.x,min,max);this.lost=0;};
    const seen=sees||listener&&hears;
    const keen=world.sensitivity;
    if(this.state==='stun'||this.state==='recover'){
      if(this.age>=(this.state==='stun'?1750:980))this.enter('return');
      return;
    }
    if(looks){
      this.enter('watched');this.suspicion=0;
      return;
    }
    if(this.state==='watched')this.enter('return');
    this.glare=illuminated&&!listener&&this.immune===0?this.glare+dt:0;
    if(this.glare>=260){
      this.enter('stun');this.glare=0;this.immune=3950;this.suspicion=0;return;
    }
    if(this.state==='strike'){
      if(this.age>=235)this.enter('recover');
      else this.vx=this.facing*330;
      return;
    }
    if(this.state==='warn'){
      if(!visible||distance>117){this.enter('search');return;}
      if(this.age>=420/keen)this.enter('strike');
      return;
    }
    if(distracted&&world.lure.id!==this.lureId&&(!sees||listener||distance>86)){
      this.lastX=clamp(world.lure.x,min,max);this.lured=listener?2400:1550;
      this.lureId=world.lure.id;this.suspicion=0;this.enter('investigate');
    }
    if(this.lured>0){move(this.lastX,115*keen);return;}
    if(this.state==='chase'){
      if(seen)lock();else this.lost+=dt;
      // Telegraph earlier for a head-on approach. Direction locks at the
      // warning, leaving time to jump, sprint, dodge or turn around.
      const closing=(target.vx||0)*Math.sign(x-target.x);
      const reach=closing>85?96:58;
      if(visible&&distance<reach&&Math.abs(target.y-position.y)<45&&seen){
        this.facing=Math.sign(target.x-x)||this.facing;this.enter('warn');return;
      }
      const reached=move(this.lastX,(listener?163:kind==='bayangan'?193:151)*keen);
      if(this.lost>1050||reached&&this.lost>150||this.age>5300){
        this.enter('search');this.suspicion=0;
      }
      return;
    }
    if(seen){
      lock();this.facing=Math.sign(target.x-x)||this.facing;
      this.suspicion=clamp(this.suspicion+dt*keen/(distance<65?140:380),0,1);
      this.enter('alert');
      if(this.suspicion>=1-1e-9&&world.allowPursuit){this.enter('chase');this.suspicion=0;}
      return;
    }
    this.suspicion=Math.max(0,this.suspicion-dt/440);
    if(this.state==='alert'&&this.suspicion>0)return;
    if(hears||this.state==='alert'){
      if(hears)lock();
      this.enter('investigate');
    }
    if(this.state==='investigate'){
      if(move(this.lastX,99*keen)||this.age>2400)this.enter('search');
    }else if(this.state==='search'){
      const scan=this.age<680?1:-1;
      this.facing=scan;
      move(this.lastX+scan*36,64);
      if(this.age>1560)this.enter('return');
    }else if(this.state==='return'){
      if(move(home,speed*1.45))this.enter('patrol');
    }else{
      if(move(home+this.facing*patrol/2,speed))this.facing*=-1;
    }
  }
}

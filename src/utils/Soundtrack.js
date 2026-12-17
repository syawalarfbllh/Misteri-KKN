// One reusable media element for the entire game. Changing scenes must not
// decode nine minutes of audio into RAM or leave a second track running.
export const tracks={
  bgm_opening:new URL('../../assets/audio/Opening.mp3',import.meta.url).href,
  bgm_level_1:new URL('../../assets/audio/Level 1.mp3',import.meta.url).href,
  bgm_level_2:new URL('../../assets/audio/Level 2.mp3',import.meta.url).href,
  bgm_level_3:new URL('../../assets/audio/Level 3.mp3',import.meta.url).href
};

// A short original looping metallophone and drone for a failed media request.
// Generate only after a genuine decode/network failure, never to evade autoplay.
export function score(ctx,key){
  const rate=ctx.sampleRate, length=rate*16, buffer=ctx.createBuffer(1,length,rate);
  const data=buffer.getChannelData(0);
  const root=({bgm_opening:110,bgm_level_1:98,bgm_level_2:82.41,bgm_level_3:73.42})[key];
  const notes=[12,19,22,24,19,15,10,7,12,19,22,27,24,19,15,10];
  const tau=2*Math.PI;
  for(let i=0;i<length;i++){
    const t=i/rate;
    data[i]=.074*Math.sin(tau*t*Math.round(root*16)/16)*(.75-.25*Math.cos(tau*t/4))
      +.044*Math.sin(tau*t*Math.round(root*1.5*16)/16);
  }
  notes.forEach((n,j)=>{
    const pitch=root*2**(n/12),start=Math.floor((j+(j%4===1 ? .5 : 0))*rate);
    for(let i=0;i<rate*3;i++){
      const t=i/rate,phase=t*tau*pitch;
      data[(i+start)%length]+=.2*Math.min(t*100,1)*Math.exp(-t*2.2)*
        (Math.sin(phase)+.28*Math.sin(phase*2.71)*Math.exp(-t*3));
    }
  });
  return buffer;
}
export class Soundtrack{
  constructor({create=()=>new Audio(),context=()=>null}={}){
    this.create=create;this.context=context;
    this.key=null;this.el=null;this.volume=.7;this.factor=1;this.enabled=true;
    this.paused=false;this.hidden=false;this.preview=false;this.gesture=false;
    this.state='idle';this.serial=0;this.attempt=false;this.backup=null;
  }
  get audible(){return this.enabled&&this.volume>0&&!this.hidden&&(!this.paused||this.preview);}
  get status(){
    if(!this.enabled)return 'Musik nonaktif';
    if(!this.volume)return 'Volume musik nol';
    if(this.paused&&!this.preview)return 'Musik dijeda';
    return ({playing:'Musik diputar',waiting:'Ketuk untuk memutar musik',loading:'Memuat musik…',
      backup:'Melodi cadangan aktif',error:'Gagal memutar • coba lagi',idle:'Musik siap'})[this.state];
  }
  bind(win,doc){
    // A rejected attempt stays pending until a further real gesture.
    const resume=()=>this.activate();
    for(const name of ['pointerdown','keydown','touchend','click'])
      win.addEventListener(name,resume,{passive:true,capture:true});
    const visibility=()=>{this.hidden=!!doc.hidden;this.sync();};
    doc.addEventListener('visibilitychange',visibility);
    win.addEventListener('pageshow',visibility);
    win.addEventListener('focus',visibility);
  }
  activate(){
    this.gesture=true;
    if(this.state==='error')return;
    this.sync();
  }
  cancel(){
    this.serial++;this.attempt=false;
    if(this.el)this.el.pause();
    if(this.backup){
      this.backup.node.stop();this.backup.node.disconnect();this.backup.gain.disconnect();
      this.backup=null;
    }
  }
  select(key,loop=true){
    if(!tracks[key])return;
    this.paused=false;this.preview=false;
    if(key!==this.key){
      this.cancel();this.key=key;this.failed=false;this.state='waiting';
      if(!this.el){
        try{this.el=this.create();}catch{this.failed=true;}
        if(this.el){
          this.el.preload='metadata';
          this.el.addEventListener('error',()=>{
            if(this.el.error&&this.el.src===tracks[this.key])this.fallback();
          });
        }
      }
      if(this.el)this.el.src=tracks[key];
    }
    if(this.el)this.el.loop=loop;
    this.sync();
  }
  retry(){
    this.gesture=true;this.cancel();this.failed=!this.el;
    if(this.el&&this.key){this.el.src=tracks[this.key];this.el.load();}
    this.state='waiting';this.sync();
  }
  duck(value){
    if(this.factor===value)return;
    this.factor=value;
    try{if(this.el)this.el.volume=this.volume*this.factor;}catch{/* hardware volume */}
    if(this.backup)this.backup.gain.gain.value=this.volume*this.factor;
  }
  setMix(enabled,volume){
    this.enabled=enabled;this.volume=volume;
    this.sync();
  }
  sync(){
    if(!this.key)return;
    if(this.el){
      this.el.muted=!this.enabled||!this.volume;
      try{this.el.volume=this.volume*this.factor;}catch{/* device volume only */}
    }
    if(!this.audible){this.cancel();this.state='waiting';return;}
    if(!this.gesture){this.state='waiting';return;}
    if(this.failed){this.fallback();return;}
    if(this.attempt||(!this.el.paused&&!this.el.ended&&this.state==='playing'))return;
    const request=++this.serial;
    this.state='loading';this.attempt=true;
    const done=()=>{if(this.serial===request){this.attempt=false;this.state=this.el.paused?'waiting':'playing';}};
    const reject=err=>{
      if(request!==this.serial)return;
      this.attempt=false;
      if(err?.name==='NotAllowedError'||err?.name==='AbortError'){this.state='waiting';return;}
      this.fallback();
    };
    try{Promise.resolve(this.el.play()).then(done,reject);}catch(err){reject(err);}
  }
  fallback(){
    this.failed=true;
    if(!this.gesture||!this.audible||!this.key)return;
    if(this.backup){this.backup.gain.gain.value=this.volume*this.factor;this.context();return;}
    this.cancel();
    try{
      const ctx=this.context();
      if(!ctx||ctx.state==='closed')throw Error('Audio output unavailable');
      const node=ctx.createBufferSource(),gain=ctx.createGain();
      node.buffer=score(ctx,this.key);node.loop=true;gain.gain.value=this.volume*this.factor;
      node.connect(gain);gain.connect(ctx.destination);node.start();
      this.backup={node,gain};this.state='backup';
    }catch{this.state='error';}
  }
}

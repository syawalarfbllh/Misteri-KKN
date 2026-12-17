import AudioManager from './AudioManager.js';
import {prefs} from '../ui/Preferences.js';

// Separate session gain from the user's persistent music volume.
export function tensionMix(pressure,pursuers,safe){
  const amount=safe?0:Math.min(1,Math.max(0,pressure/100,pursuers ? .69:0));
  return {amount,duck:1-amount*.28,interval:Math.round(1150-amount*620)};
}
export class Soundscape {
  constructor(s,audio=AudioManager){
    this.s=s;this.audio=audio;this.level=s.currentLevel;
    this.active=new Set();this.note=0;this.beat=0;this.score=0;this.timer=0;this.block=0;
    this.caption=s.add.text(480,206,'',{fontFamily:'Arial,sans-serif',fontSize:'15px',color:'#fff1cc',
      backgroundColor:'#0e1c26',padding:{x:10,y:5}}).setOrigin(.5).setScrollFactor(0).setDepth(112).setVisible(false);
    const bus=s.session.bus;
    this.off=[
      bus.on('spirit:state',ev=>{
        const g=s.ghosts.getChildren()[ev.id];
        if(!g||Math.abs(g.x-s.player.x)>360)return;
        const name={warn:'Geraman',chase:'Langkah mengejar',stun:'Jeritan menjauh'}[ev.state];
        if(name)this.say(name+' dari '+(g.x<s.player.x?'kiri':'kanan'),2);
      }),
      bus.on('horror:cue',ev=>{
        this.say(ev.type==='mist'?'Bisikan di balik kabut':'Bisikan meniru langkahmu',1);
        this.voice(870,1560,.67,.12,'noise');
        this.voice(1560,700,.5,.09,'noise',.39);
      }),
      bus.on('world:checkpoint',()=>this.say('Lonceng pos aman',2)),
      bus.on('world:reset',()=>this.stop())
    ];
    this.silence=()=>this.stop();
    this.visibility=()=>{if(document.hidden)this.stop();};
    document.addEventListener('visibilitychange',this.visibility);
    s.events.on('pause',this.silence);
    s.events.once('shutdown',()=>this.dispose());
  }
  say(line,priority){
    if(!prefs.captions||this.closed||this.timer>0&&this.priority>priority)return;
    this.timer=1580;this.priority=priority;
    this.caption.setText('♪   '+line).setVisible(true);
  }
  context(score){
    const a=this.audio,m=a.music;
    if(this.closed||!m.gesture||m.hidden||m.paused||document.hidden)return null;
    if(score?(!a.musicEnabled||!a.musicVolume||!prefs.adaptive):(!a.sfxEnabled||!a.sfxVolume||!prefs.ambient))return null;
    return a.getAudioContext();
  }
  noise(ctx){
    if(!this.buffer||this.ctx!==ctx){
      this.ctx=ctx;this.buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
      const data=this.buffer.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    }
    return this.buffer;
  }
  // Every short voice and the looping wind own their nodes until end or pause.
  voice(start,end,duration,level,kind='sine',delay=0,score=false){
    const ctx=this.context(score);
    if(!ctx||this.active.size>=16)return;
    const noise=kind==='noise',loop=kind==='wind';
    const gain=ctx.createGain(),at=ctx.currentTime+delay;
    const source=noise||loop?ctx.createBufferSource():ctx.createOscillator();
    const filter=noise||loop?ctx.createBiquadFilter():null;
    const out=this.audio;
    const amp=level*(score?out.musicVolume:out.sfxVolume*prefs.ambient/100);
    if(filter){
      source.buffer=this.noise(ctx);source.loop=loop;
      filter.type='bandpass';filter.Q.value=loop ? .56:1.3;
      source.connect(filter);filter.connect(gain);
    }else{source.type=kind;source.connect(gain);}
    const freq=(filter||source).frequency;
    freq.setValueAtTime(start,at);
    if(!loop)freq.exponentialRampToValueAtTime(end,at+duration);
    gain.connect(ctx.destination);
    gain.gain.setValueAtTime(.00001,at);
    gain.gain.linearRampToValueAtTime(amp,at+(loop ? .58:Math.min(.08,duration*.15)));
    if(!loop)gain.gain.exponentialRampToValueAtTime(.00001,at+duration);
    const node={source,filter,gain};
    this.active.add(node);source.onended=()=>this.release(node);
    source.start(at);
    if(!loop)source.stop(at+duration+.015);
    return node;
  }
  release(node){
    if(!this.active.delete(node))return;
    node.source.onended=null;
    node.source.disconnect();node.filter?.disconnect();node.gain.disconnect();
  }
  foot(fast){
    const hz=[0,352,970,510][this.level]||352;
    this.voice(hz,hz*.51,.113,fast ? .17:.10,'noise');
    this.voice(fast?145:109,56,.085,fast ? .058:.028);
  }
  update(dt,pressure,pursuers,safe){
    if(this.closed)return;
    this.timer-=dt;this.beat-=dt;this.score-=dt;this.block-=dt;
    this.caption.setVisible(prefs.captions&&this.timer>0&&!this.s.player.isDead);
    // Keep sound cues away from a player on the high route.
    this.caption.y=this.s.player.y<268?352:206;
    if(this.block>0)return;
    this.block=90;
    const mix=tensionMix(pressure,pursuers,safe);
    const m=this.audio.music;
    m.duck(prefs.adaptive?mix.duck:1);
    const ctx=this.context(false);
    if(ctx&&!this.wind)this.wind=this.voice([0,250,1640,350][this.level]||300,0,0,this.level===2 ? .054:.055,'wind');
    if(!ctx&&this.wind){
      this.wind.source.stop();this.release(this.wind);this.wind=null;
    }
    if(ctx&&this.wind)this.wind.filter.frequency.setTargetAtTime(
      (this.level===2?1620:290)+80*Math.sin(ctx.currentTime*.57)+mix.amount*130,ctx.currentTime,.23);
    if(mix.amount>=.48&&this.beat<=0){
      this.beat=mix.interval;
      this.voice(91,42,.18,.19);this.voice(74,38,.16,.13,'sine',.17);
      if(!this.heart)this.say('Jantung berdegup cepat',0);
      this.heart=true;
    }else if(mix.amount<.4)this.heart=false;
    if(this.score<=0&&prefs.adaptive&&mix.amount>=.31){
      this.score=mix.interval*(pursuers?1:2);
      const f=[110,82.41,110,130.81][this.note++%4];
      this.voice(f,f*.997,.58,.056*mix.amount,'triangle',0,true);
      if(pursuers)this.voice(f*1.5,f*1.5,.35,.031,'sine',.23,true);
    }
  }
  stop(){
    this.timer=0;this.beat=this.block=this.score=0;this.heart=false;
    for(const node of this.active){node.source.stop();this.release(node);}
    this.wind=null;this.audio.music.duck(1);
    if(this.caption.scene)this.caption.setVisible(false);
  }
  dispose(){
    if(this.closed)return;
    this.closed=true;this.stop();this.buffer=null;
    this.off.forEach(fn=>fn());this.s.events.off('pause',this.silence);
    document.removeEventListener('visibilitychange',this.visibility);
  }
}

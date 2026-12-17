import {Apparitions} from "kkn:src/horror/Apparitions.js";
import Phaser from "kkn:vendor/phaser-adapter.js";
import AudioManager from "kkn:src/utils/AudioManager.js";
import DifficultyManager from "kkn:src/utils/DifficultyManager.js";
import {HorrorDirector} from "kkn:src/horror/HorrorDirector.js";
import {STATES,NAMES} from "kkn:src/horror/SpiritBrain.js";
import {clamp} from "kkn:src/horror/Perception.js";

const aggressive=g=>['chase','warn','strike'].includes(g.brain.state);
const last=(t,value)=>{if(t.text!==value)t.setText(value);};
const audio=(freq,slide,duration=.17,volume=.1)=>AudioManager.playTone(freq,'sine',duration,volume,.001,slide);
export class HuntSystem {
  constructor(scene){
    this.scene=scene;this.director=new HorrorDirector(scene.session.bus);
    this.keyL=scene.input.keyboard.addKey('L');
    this.keyC=scene.input.keyboard.addKey('C');
    this.reset();
    const draw=(x,y,v,sz,color='#f2dfb6')=>scene.add.text(x,y,v,{
      fontFamily:'Arial,sans-serif',fontSize:sz+'px',fontStyle:'bold',color
    }).setOrigin(.5);
    const box=(x,y,call)=>{
      const bg=scene.add.rectangle(x,y,93,44,0x0b151e,.92).setStrokeStyle(1,0x78654b)
        .setInteractive({useHandCursor:true}).on('pointerdown',call);
      const label=draw(x,y-5,'',12);
      const bar=scene.add.rectangle(x-37,y+10,74,4,0xffd077).setOrigin(0,.5);
      this.panel.add([bg,label,scene.add.rectangle(x,y+10,74,4,0x394149),bar]);
      return {bg,label,bar};
    };
    this.panel=scene.add.container(0,0).setScrollFactor(0).setDepth(105);
    this.lamp=box(309,37,()=>this.toggleLamp());
    this.bait=box(309,89,()=>this.throwLure());
    this.levelText=draw(844,83,'',12);
    this.levelBg=scene.add.rectangle(844,85,212,36,0x0c131c,.85).setStrokeStyle(1,0x434747);
    this.panel.add([this.levelBg,this.levelText]);
    this.caution=draw(545,174,'',14).setBackgroundColor('#121624').setPadding(9,5).setVisible(false);
    this.panel.add(this.caution);
    this.apparitions=new Apparitions(scene);
    this.fx=scene.add.graphics().setDepth(8);
    this.tint=scene.add.rectangle(480,270,960,540,0x6c797b,0).setScrollFactor(0).setDepth(12);
    this.signs=scene.ghosts.getChildren().map(()=>scene.add.text(0,0,'',{
      fontFamily:'Arial,sans-serif',fontSize:'12px',color:'#fff0c6',backgroundColor:'#141621',padding:{x:6,y:3}
    }).setDepth(19).setOrigin(.5,1).setVisible(false));
    scene.session.bus.on('spirit:state',ev=>{
      const ghost=scene.ghosts.getChildren()[ev.id];
      if(!ghost||Math.abs(ghost.x-scene.player.x)>360)return;
      if(ev.state==='warn')audio(165,71,.26,.17);
      if(ev.state==='stun')audio(720,211);
      if(ev.state==='chase')audio(204,305,.16,.065);
    });
    scene.session.bus.on('horror:cue',ev=>audio(ev.type==='mist'?160:430,98,.68,.07));
    scene.events.once('shutdown',()=>this.director.dispose());
  }
  get kit(){return this.scene.session.world.state.story.kit;}
  reset(){
    this.light=false;this.charge=100;this.cooldown=0;this.lure=null;this.seq=0;
    this.director.reset();this.beat=0;this.wasGrounded=true;this.landing=0;
    this.apparitions?.reset();this.fx?.clear();this.signs?.forEach(t=>t.setVisible(false));
  }
  available(){
    const s=this.scene;
    return !s.isPaused&&!s.isLevelCompleted&&!s.transitioning&&!s.player.hidden&&!s.player.isDead;
  }
  toggleLamp(){
    if(!this.available())return false;
    if(this.charge<12&&!this.light){this.scene.exploration?.notify('Senter sedang mengisi daya.');return false;}
    this.light=!this.light;audio(this.light?550:310,144,.07);return true;
  }
  throwLure(){
    if(!this.available()||this.cooldown>0)return false;
    const s=this.scene,p=s.player;
    // Rangga leaves a ringing radio behind him while he runs in the facing direction.
    const x=clamp(p.x-p.controller.facing*150,22,s.levelWidth-22);
    this.lure={x,y:p.y,id:++this.seq,time:2800};
    this.cooldown=this.kit==='echo'?5200:8900;audio(884,530,.27);
    s.session.bus.emit('player:lure',{x,id:this.seq});return true;
  }
  safe(){
    const s=this.scene,x=s.player.x;
    return x<270||x>s.levelConfig.goalX-115||
      s.checkpointFlags.some(cp=>Math.abs(x-cp.x)<47)||
      Boolean(s.quest?.onStation());
  }
  canHarm(g){
    return g.brain.state==='strike'&&!this.safe()&&this.director.grace<=0&&!this.scene.isPaused;
  }
  protect(ms=1700){
    this.director.rest(ms);
    for(const g of this.scene.ghosts.getChildren())if(g.active&&aggressive(g))g.brain.enter('recover');
  }
  update(delta){
    const dt=clamp(delta,0,80);
    const s=this.scene,p=s.player,fx=this.fx.clear(),dir=this.director;
    if(p.hidden||p.isDead)this.light=false;
    if(Phaser.Input.Keyboard.JustDown(this.keyL))this.toggleLamp();
    if(Phaser.Input.Keyboard.JustDown(this.keyC))this.throwLure();
    const drain=(this.kit==='light'?-.006:-.010)*(s.quest?.party[0].ready ? .7 : 1);
    this.charge=clamp(this.charge+dt*(this.light?(s.pack?.lit?0:drain):.005),0,100);
    if(!this.charge)this.light=false;
    this.cooldown=Math.max(0,this.cooldown-dt);
    if(this.lure){
      this.lure.time-=dt;
      if(this.lure.time<=0)this.lure=null;
      else{
        const {x,y,time}=this.lure;
        for(const r of [0,25])fx.lineStyle(2,0x69eed7,.67).strokeCircle(x,y,6+(r+time/-19+160)%49);
        fx.fillStyle(0xffcd72).fillCircle(x,y,4);
      }
    }
    const grounded=p.body.blocked.down||p.body.touching.down;
    this.landing=!this.wasGrounded&&grounded&&!p.crouched?170:Math.max(0,this.landing-dt);
    this.wasGrounded=grounded;
    const safe=this.safe(),protectedZone=safe||p.hidden||p.isDead||s.isAuraActive();
    const hero={x:p.x,y:p.body.center.y,vx:p.body.velocity.x,hidden:p.hidden,dead:p.isDead,safe,
      facing:p.controller.facing,crouched:p.crouched,light:this.light,
      noise:p.hidden?0:Math.max(p.noise,this.landing>0 ? .75:0)};
    if(s.quest?.party[2].ready)hero.noise*=.6;
    if(s.pack)hero.noise=s.pack.noise(hero.noise,p.hidden,protectedZone);
    const all=s.ghosts.getChildren();
    const near=all.filter(g=>g.active&&Math.abs(g.x-p.x)<330);
    const pursuing=near.filter(aggressive);
    dir.step(dt,{near:near.length>0,pursuers:pursuing.length,protectedZone,level:s.currentLevel,noise:hero.noise});
    this.apparitions.update(dt,dir,protectedZone,pursuing.length,this.light);
    const factor={easy:.82,normal:1,hard:1.14}[DifficultyManager.current]??1;
    const world={solids:s.interaction.props().filter(o=>o.body.enable).map(o=>o.body),
      sensitivity:factor*(s.pack?.sensitivity??1)*(dir.current==='echo'?1.12:1),mist:dir.current==='mist',lure:this.lure};
    if(this.light){
      const x=p.x+hero.facing*9,y=hero.y;
      fx.fillStyle(0xffe9a2,.17).fillTriangle(x,y,x+hero.facing*225,y-85,x+hero.facing*225,y+85);
      fx.fillStyle(0xfff3be,.13).fillTriangle(x,y,x+hero.facing*181,y-40,x+hero.facing*181,y+40);
      fx.fillStyle(0xfff1ad).fillCircle(x,y,3);
    }
    // Limit active hunts even just outside the camera. Reserve label rows for
    // the interaction prompt and objective before showing enemy states.
    let count=all.filter(g=>g.active&&aggressive(g)).length;
    const occupied=[s.interaction.prompt,...(s.quest?.stations.map(a=>a.flag)??[])].filter(t=>t.visible);
    for(const g of all){
      const tag=this.signs[g.worldId];
      if(!g.active){tag.setVisible(false);continue;}
      const was=aggressive(g);
      world.allowPursuit=dir.grace<=0&&count<(factor>1?2:1);
      g.update(dt,hero,world);
      if(!was&&aggressive(g))count++;
      const ai=g.brain,mode=ai.state;
      const danger=mode==='warn'||mode==='strike';
      const color=danger?'#ff997e':mode==='stun'||mode==='watched'?'#94efcf':'#f9d996';
      const show=near.includes(g)&&!['patrol','return'].includes(mode);
      tag.setVisible(show);
      if(show){
        last(tag,NAMES[g.kind]+' • '+STATES[mode]);tag.setPosition(g.x,g.y-41);
        while(occupied.some(t=>Math.abs(t.x-tag.x)<(t.width+tag.width)/2+5&&
          tag.y>t.y-t.height-4&&tag.y-tag.height<t.y+4))tag.y-=tag.height+5;
        occupied.push(tag);
        if(tag.style.color!==color)tag.setColor(color);
        if(mode==='alert')fx.fillStyle(0xffcf65).fillRect(g.x-19,tag.y+1,38*ai.suspicion,2);
        if(danger){
          const x=g.x,y=g.initialY+33;
          fx.lineStyle(3,0xff795c,.9).lineBetween(x,y,x+ai.facing*78,y);
          fx.fillStyle(0xff9874).fillTriangle(x+ai.facing*78,y,x+ai.facing*69,y-5,x+ai.facing*69,y+4);
        }
      }
    }
    const touch=s.touchControls.enabled;
    last(this.lamp.label,(this.light?'NYALA':'SENTER')+(touch?'':'  L'));
    this.lamp.bar.width=74*this.charge/100;this.lamp.bar.setFillStyle(this.light?0xffcf74:0x88c7b4);
    last(this.bait.label,this.cooldown?'UMPAN '+Math.ceil(this.cooldown/1000)+' dtk':'UMPAN'+(touch?'':'  C'));
    this.bait.bar.width=74*(1-this.cooldown/(this.kit==='echo'?5200:8900));
    const label=p.hidden?'SEMBUNYI':safe?'TITIK AMAN':pursuing.length?'DIKEJAR':dir.pressure>54?'TEGANG':'WASPADA';
    last(this.levelText,label+'    /    Suara '+Math.round(hero.noise*100)+'%');
    const mode=dir.current;
    this.tint.setAlpha(mode==='mist' ? .16:0);
    const cue=mode==='warning'?(dir.event.type==='mist'?'Kabut turun…':'Langkahmu mulai bergema…'):
      mode==='mist'?'Kabut menutupi pandangan hantu':mode==='echo'?'Gema menguat. Berjalanlah merunduk.':'';
    this.caution.setVisible(Boolean(cue));if(cue)last(this.caution,cue);
    this.beat-=dt;
    if(!protectedZone&&dir.pressure>=48&&this.beat<=0){
      audio(89,39,.18,.12);this.beat=1100-6*dir.pressure;
    }
  }
  finish(){this.apparitions.reset();this.panel.setVisible(false);this.signs.forEach(t=>t.setVisible(false));this.fx.clear();this.tint.setVisible(false);}
}

import Phaser from 'phaser';
import {makeArt,keyOf} from './FieldArt.js';
import {trail,inFog} from './Trails.js';
import {collect,consume,loop,NAMES,craft,barter,equip,basket,REQUESTS,contribution} from './Supplies.js';
import {advance,injury,noiseOf,perception,relieve,frightened} from './Condition.js';
import AudioManager from '../utils/AudioManager.js';
import DifficultyManager from '../utils/DifficultyManager.js';

const change=(t,s)=>{if(t.text!==s)t.setText(s);};
const tone=(hz,end)=>AudioManager.playTone(hz,'sine',.16,.08,.001,end);

export class FieldPack {
  constructor(s){
    this.scene=s;
    this.keyI=s.input.keyboard.addKey('I');this.keyX=s.input.keyboard.addKey('X');
    this.layout=trail(s.currentLevel,s.levelConfig);
    this.elapsed=0;this.untilSave=0;this.seen=new Set();this.blocked=null;
    makeArt(s);
    this.items=this.layout.nodes.map(n=>{
      const pic=s.add.image(n.x,n.y-18,keyOf(n.id)).setDepth(6).setScale(1.14);
      s.tweens.add({targets:pic,y:n.y-22,duration:750+n.index*32,repeat:-1,yoyo:true,ease:'Sine.easeInOut'});
      return pic;
    });
    this.baskets=this.layout.baskets.map(n=>{
      const box=s.add.image(n.x,n.y-18,keyOf('besek')).setDepth(5).setScale(1.9);
      const diamond=s.add.graphics().setDepth(6);
      diamond.fillStyle(0x26171e).fillCircle(0,0,9);
      diamond.fillStyle(0xff946e).fillTriangle(-5,0,0,-7,5,0).fillTriangle(-5,0,0,7,5,0);
      diamond.setPosition(n.x,n.y-57);
      s.tweens.add({targets:diamond,y:n.y-52,duration:810,repeat:-1,yoyo:true});
      return {box,diamond};
    });
    this.haze=s.add.graphics().setDepth(3);
    this.glow=s.add.graphics().setDepth(9);
    this.edge=s.add.graphics().setScrollFactor(0).setDepth(55);
    for(let i=0;i<10;i++){
      const w=3*i;
      this.edge.lineStyle(4,0xb52e45,.21-i*.018).strokeRect(w,w,960-w*2,540-w*2);
    }
    this.edge.setVisible(false);this.makeHud();
    this.restore();
    s.session.bus.on('world:collect',e=>{
      if(e.kind==='jamus'||e.kind==='pages')relieve(this.state,e.kind==='pages'?'page':'jamu');
    });
    s.session.bus.on('world:reset',()=>{this.seen.clear();this.pending=null;});
  }
  get state(){return this.scene.session.world.state.survival;}
  get lit(){return this.state.lamp>0;}
  get sensitivity(){return perception(this.state);}
  noise(raw,hidden,safe){return noiseOf(this.state,raw,hidden,safe);}
  atPost(){
    const s=this.scene,p=s.player;
    return !p.isDead&&(p.body.blocked.down||p.body.touching.down)&&
      (p.x<=270||s.checkpointFlags.some(f=>f.active&&Math.abs(f.x-p.x)<47));
  }
  canDeliver(){
    const s=this.scene;
    return Boolean(s.quest&&!s.quest.memory.file.end&&(s.currentLevel!==1||s.quest.memory.warned)&&this.atPost()&&s.player.x>270&&!this.state.helped.includes(s.currentLevel));
  }
  makeHud(){
    const s=this.scene,touch=s.touchControls.enabled;
    this.hud=s.add.container(0,0).setScrollFactor(0).setDepth(108);
    const add=o=>{this.hud.add(o);return o;};
    const label=(x,y,txt,sz,c)=>add(s.add.text(x,y,txt,{fontFamily:'Arial,sans-serif',fontSize:sz+'px',color:c,fontStyle:'bold'}).setOrigin(0,.5));
    const tile=(x,y,w,fn)=>add(s.add.rectangle(x,y,w,43,0x0c1720,.94).setStrokeStyle(1,0x766045)
      .setInteractive({useHandCursor:true}).on('pointerdown',fn)
      .on('pointerover',function(){this.setFillStyle(0x243739,.96);})
      .on('pointerout',function(){this.setFillStyle(0x0c1720,.94);}));
    tile(135,140,242,()=>this.open());
    this.stats=[{x:24,ink:'#a0e3c5',color:0x83d6b5},{x:144,ink:'#ffb098',color:0xee846c}].map(({x,ink,color})=>{
      const text=label(x,133,'',12,ink);
      add(s.add.rectangle(x,149,102,5,0x3c4242).setOrigin(0,.5));
      const bar=add(s.add.rectangle(x,149,102,5,color).setOrigin(0,.5));
      return {text,bar};
    });
    this.statParts=this.hud.list.slice();
    this.opener=tile(309,140,93,()=>this.open());
    add(s.add.image(282,140,keyOf('tas')).setScale(1.22));
    label(302,140,touch?'TAS':'TAS  I',touch?15:13,'#ffe2a6');
    this.bagParts=this.hud.list.slice(-3);
    this.quickButton=tile(844,132,212,()=>this.useQuick());
    this.quickIcon=add(s.add.image(763,132,keyOf('wedang')).setScale(1.3));
    this.quickLabel=label(786,132,'',13,'#ffe2a6');
    this.effect=label(0,170,'',12,'#c5f6da').setOrigin(.5).setBackgroundColor('#102027').setPadding(7,4).setX(844);
    this.effect.setVisible(false);
    this.quickParts=this.hud.list.slice(-4);
  }
  restore(){
    const s=this.scene,v=this.state;
    this.blocked=null;this.untilSave=0;
    this.items.forEach((item,i)=>item.setVisible(!v.taken.includes(i)));
    this.baskets.forEach(({box,diamond},i)=>{
      box.setVisible(!v.sealed.includes(i));diamond.setVisible(box.visible);
    });
    s.hunt.charge=v.charge;s.hunt.cooldown=v.cooldown;
    this.glow.clear();this.refresh();
  }
  sync(){
    this.state.charge=this.scene.hunt.charge;
    this.state.cooldown=this.scene.hunt.cooldown;
  }
  refresh(){
    const v=this.state,q=v.quick;
    [v.sanity,v.curse].forEach((n,i)=>{
      const row=this.stats[i];
      const risk=i?n>=40:n<30;
      change(row.text,(i?'KUTUK ':'WARAS ')+Math.floor(n)+(risk?' !':''));
      row.bar.width=102*n/100;
    });
    if(this.quickIcon.texture.key!==keyOf(q))this.quickIcon.setTexture(keyOf(q));
    change(this.quickLabel,(this.scene.touchControls.enabled?'':'X   ')+NAMES[q]+'   ×'+v.bag[q]);
    const effects=[v.lamp>0?'Api '+Math.ceil(v.lamp/1000)+'s':'',v.silent>0?'Hening '+Math.ceil(v.silent/1000)+'s':'',v.ward?'Rajah':''].filter(Boolean);
    this.effect.setVisible(effects.length>0);change(this.effect,effects.join('  •  '));
    this.edge.setVisible(frightened(v)).setAlpha(.6+.15*Math.sin(this.elapsed/530));
  }
  notice(key,txt){
    if(this.seen.has(key))return;
    this.seen.add(key);this.scene.exploration.notify(txt);
  }
  rewind(){
    loop(this.state);this.restore();
  }
  onHit(){
    if(!injury(this.state))return false;
    const s=this.scene;
    s.hunt.protect(2200);tone(465,855);this.refresh();s.saveProgress();
    s.showFloatingText(s.player.x,s.player.y-62,'RAJAH MELINDUNGI','#ffe592');
    return true;
  }
  onFall(){injury(this.state,true);this.refresh();}
  onSecret(){relieve(this.state,'secret');this.refresh();}
  available(){
    const s=this.scene;
    return !s.isLevelCompleted&&!s.transitioning&&!s.player.isDead&&!s.isPaused;
  }
  open(index=null){
    if(!this.available())return;
    const s=this.scene;
    if(index==='help' ? !this.canDeliver() : index!==null&&!this.isAtBasket(index))return;
    this.pending=index;
    s.isPaused=true;s.saveProgress();s.touchControls.visible(false);
    s.scene.launch('PackScene',{index});s.scene.pause();
  }
  isAtBasket(index){
    const n=this.layout.baskets[index],p=this.scene.player;
    return Boolean(n&&!this.state.sealed.includes(index)&&Math.abs(p.x-n.x)<=38&&Math.abs(p.body.bottom-n.y)<6);
  }
  interact(input,grounded){
    if(!grounded)return false;
    if(this.canDeliver()){
      const s=this.scene,r=REQUESTS[s.currentLevel];
      s.interaction.offer((s.touchControls.enabled?'AKSI':'E')+'   Titipan '+r.name+'  •  '+NAMES[r.item]);
      if(input.actionPressed)this.open('help');
      return true;
    }
    const n=this.layout.baskets.find(b=>this.isAtBasket(b.index));
    if(!n)return false;
    const s=this.scene;
    s.interaction.offer((s.touchControls.enabled?'AKSI':'E')+'   Besek terikat');
    if(input.actionPressed)this.open(n.index);
    return true;
  }
  useQuick(){
    if(!this.available())return;
    const result=this.action('use',this.state.quick);
    this.scene.exploration.notify(result.message);
  }
  action(kind,id,other){
    const s=this.scene,v=this.state;
    if(s.isLevelCompleted||s.player.isDead||s.transitioning)return {ok:false,message:'Perjalanan terhenti.'};
    let result;
    switch(kind){
      case 'craft':result=craft(v,id);break;
      case 'equip':result=equip(v,id);break;
      case 'barter':result=barter(v,id,other,this.atPost());break;
      case 'help':
        if(this.pending!=='help'||!this.canDeliver())return {ok:false,message:'Dekati bendera yang aktif.'};
        result=contribution(v,s.currentLevel);
        if(result.ok)this.pending=null;
        break;
      case 'basket':
        if(id!==this.pending||!this.isAtBasket(id))return {ok:false,message:'Besek di luar jangkauan.'};
        result=basket(v,id,other);
        if(result.ok){
          this.baskets[id].box.setVisible(false);this.baskets[id].diamond.setVisible(false);
          this.pending=null;
        }
        break;
      case 'use':
        result=consume(v,id,{lives:s.playerLives,max:DifficultyManager.settings.lives});
        if(result.heal){s.playerLives++;s.updateHearts();}
        break;
      default:return {ok:false,message:'Aksi tidak dikenal.'};
    }
    if(result.ok){
      this.blocked=null;this.refresh();s.saveProgress();
      s.session.bus.emit('pack:change',{kind,id,other});tone(405,705);
    }else tone(156,90);
    return result;
  }
  controls(){
    if(Phaser.Input.Keyboard.JustDown(this.keyI)){this.open();return;}
    if(Phaser.Input.Keyboard.JustDown(this.keyX))this.useQuick();
  }
  draw(){
    const s=this.scene,p=s.player,v=this.state,t=this.elapsed*.001;
    const g=this.haze.clear(),fx=this.glow.clear(),cut=s.cameras.main.scrollX;
    for(const f of this.layout.fog){
      if(f.left>cut+990||f.right<cut-30)continue;
      const w=f.right-f.left,y=f.bottom;
      g.fillStyle(0x941c47,.26).fillRect(f.left,y-f.height,w,f.height);
      for(let i=0;i<12;i++){
        const x=f.left+Math.round((i*29+t*11)%w),dy=Math.round((i*17+t*21)%46);
        const size=Math.min(13,Math.floor(Math.min(x-f.left,f.right-x)));
        g.fillStyle(0xe14451,.18).fillCircle(x,y-13+5*Math.sin(i+t*2),size);
        g.fillStyle(0xff9783,.9-dy/64).fillRect(x,y-2-dy,2,3);
      }
      for(let x=f.left;x<f.right-4;x+=8)g.fillStyle(0xff715d,.72).fillRect(x,y-f.height,4,1);
      for(const x of [f.left,f.right]){
        g.fillStyle(0x3d2026).fillRect(x-1,y-42,3,42);
        g.fillStyle(0xee6d68).fillTriangle(x-6,y-43,x,y-51,x+6,y-43).fillTriangle(x-6,y-43,x,y-35,x+6,y-43);
        g.fillStyle(0x3c202c).fillCircle(x,y-43,2);
      }
    }
    if(p.hidden||p.isDead)return;
    if(this.lit){
      for(const r of [62,45,28])fx.fillStyle(0xffc267,.075).fillCircle(p.x,p.y,r);
      fx.fillStyle(0xffe196).fillCircle(p.x-p.controller.facing*15,p.y-7+Math.sin(t*4)*2,4);
    }
    if(v.ward)fx.lineStyle(2,0xfbd68b,.7).strokeEllipse(p.x,p.y,48+3*Math.sin(t*4),73);
    if(v.silent>0)fx.lineStyle(1,0x81e5d0,.84).strokeEllipse(p.x,p.body.bottom-2,32+4*Math.cos(t*6),6);
  }
  update(delta){
    const s=this.scene,p=s.player,v=this.state;
    if(s.isPaused||s.isLevelCompleted||s.transitioning)return;
    this.elapsed+=delta;this.draw();
    if(p.isDead)return;
    const danger=inFog(this.layout,p.x,p.body.bottom);
    const near=s.ghosts.getChildren().filter(g=>g.active&&Math.abs(g.x-p.x)<190&&Math.abs(g.y-p.y)<94);
    const hunted=near.some(g=>['chase','warn','strike'].includes(g.brain.state));
    const before=v.curse,wasLow=frightened(v);
    advance(v,delta,{safe:s.hunt.safe(),hidden:p.hidden,aura:s.isAuraActive(),
      guidance:s.quest?.party[1].ready,hunted,near:near.length>0,miasma:danger,light:s.hunt.light});
    if((v.curse>=40&&before<40)||(v.curse>=75&&before<75))this.notice('curse'+perception(v),'Kutukan menguat. Hantu lebih peka. Racik air ruwat.');
    if(frightened(v)&&!wasLow)this.notice('panic','Napasmu terdengar. Minum wedang atau berlindung di pondok.');
    if(this.layout.fog.some(f=>p.x>=f.left-170&&p.x<f.left-20)&&
      (!s.exploration.toast.visible||s.exploration.remaining<2700)){
      this.notice('fog','Lompati kabut merah atau racik pelita di TAS. Kabut mengikis kewarasan dan menambah kutukan.');
    }
    const node=this.layout.nodes.find(n=>!v.taken.includes(n.index)&&!p.hidden&&Math.abs(p.x-n.x)<20&&
      p.body.top<n.y-4&&p.body.bottom>=n.y-30);
    if(!node)this.blocked=null;
    if(node&&this.blocked!==node.index){
      const result=collect(v,node);
      if(result.ok){
        this.items[node.index].setVisible(false);
        s.showFloatingText(p.x,p.y-47,'+'+result.message,'#b5f2c7');tone(628,813);s.saveProgress();
      }else{
        this.blocked=node.index;s.exploration.notify(result.message);
      }
    }
    this.refresh();
    this.untilSave+=delta;
    if(this.untilSave>=5000){this.untilSave=0;if(!s.quest?.timer)s.saveProgress();}
  }
  finish(){this.hud.setVisible(false);this.edge.setVisible(false);this.glow.clear();}
}

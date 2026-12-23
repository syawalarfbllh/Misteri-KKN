import {indexOfTrip,locations} from "./Lintasan.js";
import {prefs,hintKeys} from "../ui/Preferences.js";
import {atSeal,BOOK} from "../encounters/Trials.js";
import DifficultyManager from "../utils/DifficultyManager.js";
import {SEALS} from "./Seals.js";
import {drawRune} from "../world/Secrets.js";
import AudioManager from "../utils/AudioManager.js";

// Campaign-only barriers have real colliders. In practice the extended
// route is open for continuous platforming and time trials.
export class SealRoute {
  constructor(mission){
    this.q=mission;
    const s=this.scene=mission.scene;
    this.spec=SEALS[mission.level];
    this.points=s.levelConfig.exploration.relays;
    this.gates=this.points.map(({x,y},i)=>{
      const block=s.add.zone(x+57,y-130,12,260);
      s.physics.add.existing(block,true);s.physics.add.collider(s.player,block);
      const post=s.add.graphics().setPosition(x,y).setDepth(5);
      post.drawRange=[x-40,x+40];
      post.fillStyle(0x14212a).fillRect(-23,-44,46,44).fillRect(-28,-9,56,9);
      post.fillStyle(0x896542).fillRect(-26,-48,52,6).fillRect(-24,-13,48,4);
      post.fillStyle(0x14212a).fillCircle(0,-60,25).lineStyle(2,0xf8c873).strokeCircle(0,-60,22);
      drawRune(post,s.currentLevel-1,0,-60,0xffda83,12);
      const beam=s.add.graphics().setPosition(x+57,y).setDepth(5);
      beam.drawRange=[x+29,x+86];
      beam.fillStyle(0xff9351,.16).fillRect(-11,-207,22,207).fillStyle(0xffac65,.9).fillRect(-1,-209,2,209);
      for(let k=1;k<8;k++)drawRune(beam,(i+k)%3,0,-26*k,0xffcd7e,5);
      s.tweens.add({targets:beam,alpha:.45,yoyo:true,repeat:-1,duration:950});
      const tag=s.add.text(x,y-110,'',{fontFamily:'Arial,sans-serif',fontSize:'14px',backgroundColor:'#101a22',padding:{x:8,y:4}}).setOrigin(.5).setDepth(16);
      return {block,beam,tag};
    });
    this.sync();
  }
  get done(){return this.q.world.state.relays;}
  get next(){return this.points[this.done];}
  get ready(){return ['goal','gate','verdict'].includes(this.q.target);}
  get active(){return this.ready&&this.next;}
  get trial(){return this.q.world.state.trial;}
  get tripId(){return indexOfTrip(this.q.level,this.done)}
  get trek(){return this.active&&this.done>0&&!this.trial&&!this.q.memory.trip.cleared.includes(this.tripId)?locations[this.tripId]:null}
  get label(){return this.trek?'Telusuri '+this.trek[0]:this.trial?BOOK[this.trial.key].verb:this.done===1?['','Kirim sandi','Pulihkan kaset','Putar jam'][this.q.level]:this.spec.verb+'  '+(this.done+1)+'/3';}
  get hint(){
    if(this.trek)return this.trek[2];
    if(this.trial){
      const b=BOOK[this.trial.key];
      return b.name+' menunggu di '+b.area+'. Dekati pilar dan tekan AKSI atau '+hintKeys('E')+'.\n\n'+b.rules;
    }
    return this.spec.intro+'\n\n'+['','Pemancar ','Bambu ','Pelita '][this.q.level]+(this.done+1)+' di '+this.scene.exploration.data.zones[this.done+3].name+'. Dekati pilar dan tekan '+(this.scene.touchControls.enabled?'AKSI.':hintKeys('E.'));}
  sync(){
    const mark=this.ready+':'+prefs.guided+':'+this.done+':'+(this.trial?.key||'');
    if(this.last===mark)return;
    this.last=mark;
    this.gates.forEach(({block,beam,tag},i)=>{
      const active=i>=this.done;
      block.body.enable=active;beam.setVisible(active);
      tag.setVisible(!prefs.guided||active&&(i!==this.done||!this.ready));tag.setText(this.trial&&i===this.done?'AMBANG':active?['','PEMANCAR','BAMBU','PELITA'][this.q.level]+'  0'+(i+1):'TERBUKA').setColor(active?'#ffdc95':'#9ae1c9');
    });
  }
  near(){
    const p=this.scene.player,a=this.next;
    return a&&Math.abs(a.x-p.x)<66&&Math.abs(p.body.bottom-a.y)<8;
  }
  interact(input){
    if(!this.near())return false;
    const s=this.scene;
    if(!this.ready){
      s.interaction.offer('Selesaikan misi dulu  •  '+this.q.label);
      if(input.actionPressed)this.q.open('journal');
      return true;
    }
    s.interaction.offer((s.touchControls.enabled?'AKSI':'E')+'  •  '+(this.trek?this.label:this.trial?BOOK[this.trial.key].name:this.done===1?this.label:this.spec.action));
    if(input.actionPressed&&!s.isPaused&&!s.player.isDead&&!s.transitioning){
      s.isPaused=true;s.player.setVelocity(0,0);s.saveProgress();s.touchControls.visible(false);
      if(this.trial){s.scene.setVisible(false);s.scene.launch('TrialScene',{campaign:true});}
      else if(this.trek){
        s.activateCheckpoint(s.checkpointFlags[this.done+3]);
        s.scene.launch('JelajahScene')
      }else s.scene.launch('SealScene');
      s.scene.pause();
    }
    return true;
  }
  unlock(index){
    if(index!==this.done||!this.active||this.trial||this.trek)return false;
    const key=atSeal(this.q.level,index);
    if(key){
      this.q.world.state.trial={key,stage:0};
      this.scene.activateCheckpoint(this.scene.checkpointFlags[index+3]);
      this.sync();this.q.refresh();this.scene.saveProgress();
      return true;
    }
    return this.complete();
  }
  advance(key,stage){
    const t=this.trial;
    if(!t||t.key!==key||stage!==t.stage+1||!this.active)return false;
    if(stage===BOOK[key].stages){
      this.q.world.state.trial=null;
      return this.complete();
    }
    t.stage=stage;
    this.scene.saveProgress();
    return true;
  }
  complete(){
    if(this.trek)return false;
    const s=this.scene,index=this.done;
    this.q.world.state.relays++;
    // Even a jump over the previous flag leaves a safe, reachable respawn.
    s.activateCheckpoint(s.checkpointFlags[index+3]);
    if(s.playerLives<DifficultyManager.settings.lives){s.playerLives++;s.updateHearts();}
    s.hunt.charge=Math.min(100,s.hunt.charge+25);
    this.sync();this.q.refresh();s.saveProgress();
    AudioManager.playJamu();return true;
  }
}

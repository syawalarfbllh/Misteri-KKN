import {prefs,hintKeys} from "../ui/Preferences.js";
import Phaser from "../../vendor/phaser-adapter.js";
import {createPlatforms} from "../world/WorldGeometry.js";
import {ROOMS,roomConfig,readSymbol,drawRune} from "../world/Secrets.js";
import Player from "../entities/Player.js";
import {EnvironmentInteraction} from "../gameplay/EnvironmentInteraction.js";
import {TouchControls} from "../ui/TouchControls.js";
import AudioManager from "../utils/AudioManager.js";

// Side rooms have an isolated Arcade world. The campaign is paused at the door.
export default class SecretRoom extends Phaser.Scene{
  constructor(){super('SecretRoom');}
  create(){
    this.scene.bringToTop();
    const s=this.host=this.scene.get('GameScene');
    this.currentLevel=s.currentLevel;
    this.room=ROOMS[this.currentLevel];this.levelConfig=roomConfig(s.levelConfig,this.currentLevel);
    this.levelWidth=960;this.levelHeight=540;this.closing=false;
    this.matched=s.session.world.state.secret?3:0;
    this.physics.world.setBounds(0,0,960,540);
    const pic=this.add.image(480,270,this.levelConfig.bgKey);
    pic.setScale(Math.max(960/pic.width,540/pic.height));
    this.add.rectangle(480,270,960,540,0x070d18,.68).setDepth(1);
    createPlatforms(this);
    this.player=new Player(this,82,355);
    this.interaction=new EnvironmentInteraction(this);
    this.physics.add.collider(this.player,this.platforms);
    this.touchControls=new TouchControls(this,this.player.controls);
    this.keyEsc=this.input.keyboard.addKey('ESC');
    const label=(x,y,v,size,color='#ffe2ae')=>this.add.text(x,y,v,{fontFamily:'Georgia,serif',fontSize:size+'px',color,align:'center',wordWrap:{width:660}}).setOrigin(.5).setDepth(21);
    this.add.rectangle(480,66,572,110,0x10161f,.93).setDepth(19).setStrokeStyle(1,0x927653);
    label(480,35,this.room.name,21);
    this.status=label(480,59,'',14,'#eae2c8');
    const exit=this.add.rectangle(864,34,160,38,0x10161f,.94).setDepth(20).setStrokeStyle(1,0x927653);
    label(864,34,this.touchControls.enabled?'Kembali':'Kembali   [Esc]',15);
    exit.setInteractive({useHandCursor:true}).on('pointerdown',()=>this.close());
    this.runes=this.add.graphics().setDepth(20);
    this.refresh();
  }
  refresh(wrong=false){
    const g=this.runes;g.clear();
    const complete=this.matched===3;
    this.status.setText(complete?'Segel terbuka. Kembali ke jalur utama saat siap.':wrong?'Urutannya keliru. Ikuti lambang dari kiri ke kanan.':hintKeys('Tekan E / AKSI di atas pijakan sesuai urutan lambang.'));
    this.room.sequence.forEach((symbol,i)=>{
      const x=421+i*59;
      g.fillStyle(this.matched>i?0x345b4e:0x2f2930).fillCircle(x,92,17);
      drawRune(g,symbol,x,92,this.matched>i?0x96f6ba:0xffdb8a);
    });
    this.room.boards.forEach(([x,y],i)=>{
      const type=this.room.symbols[i],done=this.room.sequence.slice(0,this.matched).includes(type);
      g.fillStyle(0x12141f,.94).fillCircle(x,y-81,20);
      g.lineStyle(1,done?0x6adbab:0xccaa62).strokeCircle(x,y-81,20);
      drawRune(g,type,x,y-81,done?0x98ffc3:0xffda85,11);
    });
    if(complete&&!this.message?.active){
      this.message=this.add.text(480,456,this.room.reward,{fontFamily:'Georgia,serif',fontSize:'15px',color:'#ffefc1',align:'center',
        backgroundColor:'#0f151c',wordWrap:{width:425},padding:{x:10,y:8}}).setOrigin(.5,0).setDepth(30);
    }
  }
  use(input,grounded){
    if(!grounded||this.matched===3)return false;
    const p=this.player;
    const index=this.room.boards.findIndex(([x,y,w])=>Math.abs(p.x-x)<w/2+3&&Math.abs(p.body.bottom-y)<4);
    if(index<0)return false;
    this.interaction.offer('E / AKSI   Sentuh lambang');
    if(input.actionPressed){
      const old=this.matched;
      this.matched=readSymbol(this.room.sequence,old,this.room.symbols[index]);
      this.refresh(this.matched<=old);
      if(this.matched===3){this.host.exploration.solve();AudioManager.playGoal();}
      else if(this.matched>old)AudioManager.playCoin();
      else if(!prefs.steady)this.cameras.main.shake(90,.002);
    }
    return true;
  }
  update(t,dt){
    if(this.closing)return;
    if(Phaser.Input.Keyboard.JustDown(this.keyEsc)){this.close();return;}
    this.player.update(t,dt);
  }
  close(){
    if(this.closing)return;
    this.closing=true;
    const s=this.host;
    s.isPaused=false;s.touchControls.visible(true);s.input.keyboard.resetKeys();
    s.player.controls.clear();s.interaction.lockout=450;
    this.scene.setVisible(true,'GameScene');this.scene.resume('GameScene');this.scene.stop();
  }
}

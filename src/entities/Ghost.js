import Phaser from "kkn:vendor/phaser-adapter.js";
import {groundAt} from "kkn:src/world/Geometry.js";
import {SpiritBrain,ROSTER} from "kkn:src/horror/SpiritBrain.js";

// Arcade sprite is the contact body. Decisions live in the pure simulation.
export default class Ghost extends Phaser.Physics.Arcade.Sprite {
  constructor(scene,x,y,patrolDistance=160,speed=50,id=0){
    const kind=scene.levelConfig.exploration?ROSTER[scene.currentLevel][id]??'kunti':'kunti';
    super(scene,x,y,kind==='kunti'?'ghost':kind);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.kind=kind;this.worldId=id;
    if(kind==='kunti'){
      this.setScale(.056).setSize(200,950).setOffset(190,80);
    }else this.setScale(2).setSize(9,26).setOffset(3,2);
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.initialX=x;this.initialY=y;this.speed=speed;
    this.setDepth(5);
    const floor=groundAt(scene.levelConfig,x);
    const min=Math.max(x-285,(floor?.start??0)+24);
    const max=Math.min(x+285,(floor?.end??scene.levelWidth)-24);
    this.brain=new SpiritBrain({id,home:x,kind,patrol:patrolDistance,speed,min:Math.min(x,min),max:Math.max(x,max)},scene.session.bus);
    this.beat=id*391;this.setVelocityX(speed);
  }
  update(dt,hero,world){
    const {min,max}=this.brain.spec;
    if(this.x<min||this.x>max)this.body.reset(Phaser.Math.Clamp(this.x,min,max),this.initialY);
    this.brain.step(dt,{x:this.x,y:this.initialY},hero,world);
    const ai=this.brain;
    const moving=Math.abs(ai.vx)>0;
    this.beat+=dt;
    const hop=this.kind==='pocong'&&moving?Math.abs(Math.sin(this.beat/163)):0;
    this.setVelocityX(ai.vx*(hop?0.35+hop:1));
    this.setFlipX(ai.facing<0);
    this.y=this.initialY-(this.kind==='pocong'?hop*14-5:Math.sin(this.beat/450)*3);
    this.setAlpha(this.kind==='bayangan' ? .84:0.94+Math.sin(this.beat/270)*.06);
    if(ai.state==='stun')this.setTint(0x76e4ea);
    else if(ai.state==='warn'||ai.state==='strike')this.setTint(0xff795c);
    else this.clearTint();
  }
  resetPosition(){
    this.brain.reset();
    this.body.reset(this.initialX,this.initialY);
    this.setVelocityX(this.speed);this.setFlipX(false);this.clearTint();
  }
}

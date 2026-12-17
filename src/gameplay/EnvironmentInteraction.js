import {promptFor} from '../ui/MovementHUD.js';
import { traversalLayout, intersects, findLedge } from './TraversalLayout.js';
import { MOVEMENT } from './MovementController.js';
/** Scene adapter for traversal. These props are reset on restart, not saved. */
export class EnvironmentInteraction {
  constructor(scene){
    this.scene=scene;this.player=scene.player;this.layout=traversalLayout(scene.levelConfig);
    this.ladders=this.layout.ladder;this.hides=this.layout.hiding;
    this.active=null;this.ledge=null;this.grabSide=0;this.lockout=0;
    if(this.layout.crate){
      const c=this.layout.crate;
      this.crate=scene.add.rectangle(c.x,c.y,40,38,0x70563c).setStrokeStyle(3,0xb99a67).setDepth(7);
      scene.physics.add.existing(this.crate,true);
      this.coll=scene.physics.add.collider(this.player,this.crate);
      this.crate.setStrokeStyle(3,0x261a1a);
      const detail=scene.add.graphics().setPosition(c.x,c.y).setDepth(8);
      for(let i=-13;i<=13;i+=6){detail.lineStyle(2,0x462e25);detail.lineBetween(i,-14,i,14);}
      detail.lineStyle(3,0xb1804f);detail.strokeRect(-16,-15,32,30);detail.lineBetween(-14,-13,14,13);detail.lineBetween(14,-13,-14,13);
      for(const x of [-16,14])for(const y of [-15,13]){detail.fillStyle(0x281d1c);detail.fillRect(x,y,3,3);}
      this.crateMark=detail;
    }
    this.prompt=scene.add.text(0,0,'',{fontFamily:'Arial, DejaVu Sans, sans-serif',fontSize:'16px',fontStyle:'bold',color:'#f3e6c9',backgroundColor:'#131b17',padding:{x:10,y:8}}).setOrigin(.5,1).setDepth(20);
    this.prompt.setInteractive?.({useHandCursor:true}).on('pointerdown',()=>{
      if(this.prompt.visible&&this.canTap&&!scene.isPaused)this.player.controls.tapped.add('action');
    });
    this.prompt.setVisible(false);
  }
  props(){return [...this.scene.platforms.getChildren(),...(this.crate?[this.crate]:[])];}
  canStand(){
    const b=this.player.body, height=765*this.player.baseScaleY;
    const rect={left:b.left+1,right:b.right-1,top:b.bottom-height,bottom:b.bottom-1};
    return !this.props().some(p=>p.body?.enable&&intersects(rect,p.body));
  }
  snap(x,feet){const p=this.player;p.body.reset(x,p.y+feet-p.body.bottom);}
  setGravity(v){this.player.body.setAllowGravity(v);}
  clear(){this.active=null;this.ledge=null;this.grabSide=0;this.player.hidden=false;this.setGravity(true);this.player.visual?.setVisible(true);this.prompt?.setVisible(false);}
  reset(){this.clear();this.lockout=200;if(this.crate)this.moveCrate(this.layout.crate.x);}
  moveCrate(x){this.crate.setX(x);this.crate.body.updateFromGameObject();this.crateMark.setX(x);}
  offer(text){
    const {line,action}=promptFor(text,this.scene.touchControls?.enabled);
    if(this.prompt.text!==line)this.prompt.setText(line);
    if(this.canTap!==action){
      this.canTap=action;
      if(this.prompt.input)this.prompt.input.enabled=action;
      this.prompt.setBackgroundColor?.(action?'#163f36':'#101d26');
    }
    const cam=this.scene.cameras.main,margin=this.prompt.width/2+6;
    this.prompt.setPosition(Math.max(cam.scrollX+margin,Math.min(cam.scrollX+cam.width-margin,this.player.x)),this.player.y-43).setVisible(true);
  }
  update(input,dt){
    const p=this.player,b=p.body,dir=Number(!!input.right)-Number(!!input.left),grounded=b.blocked.down||b.touching.down;
    this.prompt.setVisible(false);this.lockout=Math.max(0,this.lockout-dt);
    if(p.isDead||p.controller.hurt>0){this.clear();return null;}
    if(this.active==='hidden'){
      this.offer('[E / AKSI] Keluar');
      if(input.actionPressed){this.clear();this.lockout=250;return null;}
      p.setVelocity(0,0);return 'hidden';
    }
    if(this.active==='climb'){
      const l=this.ladder;this.offer('▲ / ▼  Panjat · E lepas');
      if(input.actionPressed||input.left||input.right){this.clear();this.lockout=250;return null;}
      const v=(Number(!!input.down)-Number(!!input.up))*MOVEMENT.climb;
      if(v<0&&b.bottom<=l.top+3){this.snap(l.landingX,l.top-1);this.clear();this.lockout=300;return null;}
      if(v>0&&b.bottom>=l.bottom-2){this.snap(l.x,l.bottom-1);this.clear();this.lockout=250;return null;}
      p.setVelocity(0,v);return 'climb';
    }
    if(this.active==='ledge'){
      this.offer('▲ / LOMPAT  Naik · ▼ / E lepas');
      if(input.down||input.actionPressed){this.clear();this.lockout=450;return null;}
      if(input.up||input.jumpPressed){
        const l=this.ledge;const x=p.controller.facing>0?l.left+18:l.right-18;
        const h=b.height,w=b.width;
        const dest={left:x-w/2,right:x+w/2,top:l.top-h-2,bottom:l.top-1};
        if(!this.props().some(o=>o.body?.enable&&o.body!==l&&intersects(dest,o.body))){
          this.snap(x,l.top-1);this.clear();this.lockout=400;return null;
        }
      }
      p.setVelocity(0,0);return 'ledge';
    }
    if(this.active==='crate'){
      this.offer('[E / AKSI] Lepas · ◀ ▶ Dorong / tarik');
      if(input.actionPressed||input.jumpPressed){this.clear();return null;}
      const c=this.layout.crate,old=this.crate.x;
      const target=Math.max(c.min,Math.min(c.max,old+dir*95*Math.min(dt,50)/1000));
      const destX=p.x+target-old;
      if(dir){
        const dest={left:b.left+target-old,right:b.right+target-old,top:b.top+1,bottom:b.bottom-1};
        if(!this.scene.platforms.getChildren().some(o=>o.body?.enable&&intersects(dest,o.body))){
          this.moveCrate(target);this.snap(destX,this.crate.y+18);
        }
      }
      p.setVelocity(0,0);return 'crate';
    }
    if(this.lockout||p.controller.dodge>0)return null;
    // Interaction precedence is explicit so E cannot trigger two objects.
    if(this.scene.quest?.interact(input,grounded))return null;
    if(this.scene.pack?.interact(input,grounded))return null;
    if(this.scene.exploration?.interact(input,grounded))return null;
    if(this.scene.use?.(input,grounded))return null;
    const h=this.hides.find(h=>Math.abs(p.x-h.x)<34&&Math.abs(b.bottom-h.y)<16&&grounded);
    if(h){this.offer('[E / AKSI] Sembunyi');if(input.actionPressed){this.active='hidden';this.snap(h.x,h.y-1);p.hidden=true;p.visual.setVisible(false);this.setGravity(false);p.setVelocity(0,0);return 'hidden';}}
    const l=this.ladders.find(l=>((Math.abs(p.x-l.x)<25&&b.bottom>=l.top-6&&b.bottom<=l.bottom+12)||(input.down&&Math.abs(p.x-l.landingX)<20&&Math.abs(b.bottom-l.top)<6)));
    if(l){this.offer('Dekati tangga · ▲ / ▼ untuk panjat');if(input.up||(input.down&&b.bottom<=l.top+12)){p.setCrouched(false);if(p.crouched)return null;this.active='climb';this.ladder=l;this.snap(l.x,Math.max(l.top,Math.min(l.bottom,b.bottom)));this.setGravity(false);p.setVelocity(0,input.down?MOVEMENT.climb:-MOVEMENT.climb);return 'climb';}}
    if(p.crouched)return null;
    const crawl=this.scene.levelConfig?.exploration?.crawl;
    const low=this.scene.geometry?.ledges[crawl];
    if(low&&grounded&&b.bottom>low.top+30&&Math.abs(p.x-low.left-low.w/2)<low.w/2+74)
      this.offer('S / ▼  Merunduk atau lompati balok');
    if(this.crate&&grounded&&Math.abs(p.x-this.crate.x)<48&&Math.abs(b.bottom-(this.crate.y+19))<18&&Math.abs(p.x-this.crate.x)>20){
      this.offer('[E / AKSI] Pegang peti');if(input.actionPressed){this.active='crate';this.grabSide=Math.sign(p.x-this.crate.x);this.setGravity(false);this.snap(p.x,this.crate.y+18);p.setVelocity(0,0);return 'crate';}
    }
    if(!grounded&&dir===p.controller.facing&&!input.down){
      const ledge=findLedge(b,this.scene.platforms.getChildren(),p.controller.facing);
      if(ledge){
        this.active='ledge';this.ledge=ledge;this.setGravity(false);
        const x=p.controller.facing>0?ledge.left-b.width/2-2:ledge.right+b.width/2+2;
        this.snap(x,ledge.top+b.height-8);p.setVelocity(0,0);return 'ledge';
      }
    }
    return null;
  }
}

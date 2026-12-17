import { traversalLayout, intersects, findLedge } from './TraversalLayout.js';
import { MOVEMENT } from './MovementController.js';
/** Scene adapter for traversal. These props are reset on restart, not saved. */
export class EnvironmentInteraction {
  constructor(scene){
    this.scene=scene;this.player=scene.player;this.layout=traversalLayout(scene.levelConfig);
    this.ladders=this.layout.ladder;this.hides=this.layout.hiding;
    this.active=null;this.ledge=null;this.grabSide=0;this.lockout=0;
    const g=scene.add.graphics().setDepth(3);
    for(const l of this.ladders){
      g.lineStyle(4,0x70533b,1);g.lineBetween(l.x-9,l.top,l.x-9,l.bottom);g.lineBetween(l.x+9,l.top,l.x+9,l.bottom);
      for(let y=l.top+7;y<l.bottom;y+=13){g.lineStyle(3,0xc0a278,1);g.lineBetween(l.x-9,y,l.x+9,y);}
    }
    for(const h of this.hides){
      const hut=scene.add.graphics().setDepth(12);
      hut.fillStyle(0x161d19,.8);hut.fillRoundedRect(h.x-25,h.y-63,50,63,5);
      hut.lineStyle(2,0x8a8161,.95);hut.strokeRoundedRect(h.x-25,h.y-63,50,63,5);
      hut.lineStyle(2,0x5f5946);for(let i=-16;i<=16;i+=8)hut.lineBetween(h.x+i,h.y-55,h.x+i,h.y-8);
      scene.add.text(h.x,h.y-70,'PERSEMBUNYIAN',{fontSize:'10px',color:'#cfc7a2',backgroundColor:'#171b16'}).setOrigin(.5).setDepth(12);
    }
    if(this.layout.crate){
      const c=this.layout.crate;
      this.crate=scene.add.rectangle(c.x,c.y,40,38,0x70563c).setStrokeStyle(3,0xb99a67).setDepth(7);
      scene.physics.add.existing(this.crate,true);
      this.coll=scene.physics.add.collider(this.player,this.crate);
      this.crateMark=scene.add.text(c.x,c.y,'×',{fontSize:'25px',color:'#c7aa77'}).setOrigin(.5).setDepth(8);
    }
    this.prompt=scene.add.text(0,0,'',{fontFamily:'Arial',fontSize:'13px',color:'#f3e6c9',backgroundColor:'#131b17',padding:{x:7,y:4}}).setOrigin(.5,1).setDepth(20);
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
  offer(text){this.prompt.setPosition(this.player.x,this.player.y-40).setText(text).setVisible(true);}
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
    const h=this.hides.find(h=>Math.abs(p.x-h.x)<34&&Math.abs(b.bottom-h.y)<16&&grounded);
    if(h){this.offer('[E / AKSI] Sembunyi');if(input.actionPressed){this.active='hidden';this.snap(h.x,h.y-1);p.hidden=true;p.visual.setVisible(false);this.setGravity(false);p.setVelocity(0,0);return 'hidden';}}
    const l=this.ladders.find(l=>Math.abs(p.x-l.x)<28&&b.bottom>=l.top-6&&b.bottom<=l.bottom+12);
    if(l){this.offer('Dekati tangga · ▲ / ▼ untuk panjat');if(input.up||(input.down&&b.bottom<=l.top+12)){p.setCrouched(false);if(p.crouched)return null;this.active='climb';this.ladder=l;this.snap(l.x,Math.max(l.top,Math.min(l.bottom,b.bottom)));this.setGravity(false);p.setVelocity(0,input.down?MOVEMENT.climb:-MOVEMENT.climb);return 'climb';}}
    if(p.crouched)return null;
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

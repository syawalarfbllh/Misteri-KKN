export class TouchControls {
  constructor(scene,input){
    this.scene=scene;this.input=input;this.buttons=[];this.owners=new Map();
    this.enabled=scene.game.device.input.touch||new URLSearchParams(window.location.search).has('touch');
    if(!this.enabled)return;
    const missing=Math.max(0,5-scene.input.manager.pointers.length);
    if(missing)scene.input.addPointer(missing);
    for(const [key,label,side,col,row] of [['left','◀','L',0,1],['right','▶','L',1,1],['up','▲','L',1,0],['down','▼','L',0,0],['shift','LARI','R',2,1],['space','LOMPAT','R',0,1],['dodge','HINDAR','R',1,1],['action','AKSI','R',0,0]]){
      const c=scene.add.container().setScrollFactor(0).setDepth(130);
      const bg=scene.add.rectangle(0,0,66,47,0x111814,.83).setStrokeStyle(1,0xa2a27a);
      c.add([bg,scene.add.text(0,0,label,{fontFamily:'Arial',fontSize:'13px',color:'#f2e9d1'}).setOrigin(.5)]);
      c.setSize(66,47).setInteractive();
      c.on('pointerdown',p=>{this.release(p.id);this.owners.set(p.id,key);input.touch[key]=true;bg.setFillStyle(0x5c765a,.95);});
      c.on('pointerup',p=>this.release(p.id));
      c.on('pointerout',p=>this.release(p.id));
      this.buttons.push({key,c,bg,side,col,row});
    }
    this.onUp=p=>this.release(p.id);scene.input.on('pointerup',this.onUp);scene.input.on('pointerupoutside',this.onUp);
    this.onBlur=()=>this.clear();scene.game.events.on('blur',this.onBlur);
    this.onResize=()=>this.layout();scene.scale.on('resize',this.onResize);
    scene.events.once('shutdown',()=>{this.clear();scene.input.off('pointerup',this.onUp);scene.input.off('pointerupoutside',this.onUp);scene.game.events.off('blur',this.onBlur);scene.scale.off('resize',this.onResize);});
    this.layout();
  }
  layout(){const {width,height}=this.scene.scale;for(const b of this.buttons)b.c.setPosition(b.side==='L'?46+b.col*74:width-45-b.col*74,height-32-(1-b.row)*54);}
  release(id){const key=this.owners.get(id);if(!key)return;this.owners.delete(id);if(![...this.owners.values()].includes(key)){this.input.touch[key]=false;this.buttons.find(b=>b.key===key)?.bg.setFillStyle(0x111814,.83);}}
  clear(){for(const id of [...this.owners.keys()])this.release(id);this.input.clear();}
  visible(v){for(const b of this.buttons)b.c.setVisible(v); if(!v)this.clear();}
}

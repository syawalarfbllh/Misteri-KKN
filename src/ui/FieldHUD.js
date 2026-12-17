import {prefs,change} from './Preferences.js';
import Phaser from 'phaser';

// Move the original hit targets together with their labels. No duplicate actions.
export class FieldHUD {
  constructor(s){
    this.s=s;
    const {pack,hunt}=s;
    this.key=s.input.keyboard.addKey('B');
    this.root=s.add.container(0,0).setScrollFactor(0).setDepth(106);
    const panel=s.add.rectangle(185,38,342,48,0x0a1b24,.94).setStrokeStyle(1,0x83704d)
      .setInteractive({useHandCursor:true}).on('pointerdown',()=>this.toggle());
    this.root.add(panel);
    this.values=['#ffe0a0','#a1e4c8','#ffad98'].map((ink,i)=>{
      const x=25+i*112;
      const label=s.add.text(x,20,'',{fontFamily:'Arial,sans-serif',fontSize:'13px',fontStyle:'bold',color:ink});
      const fill=s.add.rectangle(x,44,96,5,[0xffcc70,0x80ddbd,0xf18367][i]).setOrigin(0);
      this.root.add([label,s.add.rectangle(x,44,96,5,0x39454b).setOrigin(0),fill]);
      return {label,fill};
    });
    this.move=[];
    const group=(items,dx,dy)=>items.forEach(o=>this.move.push({o,x:o.x,y:o.y,dx,dy}));
    group(hunt.lamp.parts,-248,52);group(hunt.bait.parts,-130,0);
    group(pack.bagParts,0,-51);group(pack.quickParts,0,-43);
    this.update();
  }
  toggle(){change({compact:!prefs.compact});this.layout();}
  layout(){
    const compact=this.compact=prefs.compact;
    const {hunt,pack,hudRoot,movementHUD}=this.s;
    this.root.setVisible(compact);
    for(const o of [hudRoot,movementHUD.root,...pack.statParts])o.setVisible(!compact);
    for(const {o,x,y,dx,dy} of this.move)o.setPosition(x+(compact?dx:0),y+(compact?dy:0));
    hunt.levelBg.setPosition(compact?667:844,compact?39:85).setDisplaySize(compact?118:212,compact?49:36);
    hunt.levelText.setPosition(compact?667:844,compact?39:83).setAlign('center');
    hunt.levelText.setText(hunt.levelText.text.replace(compact?'    /    ':'\n',compact?'\n':'    /    '));
  }
  update(){
    if(Phaser.Input.Keyboard.JustDown(this.key))this.toggle();
    if(this.compact!==prefs.compact)this.layout();
    if(!this.compact)return;
    const s=this.s,v=s.pack.state;
    const display=(i,label,n)=>{
      const {fill,label:t}=this.values[i];
      if(t.text!==label)t.setText(label);
      fill.width=Math.max(0,Math.min(96,n*.96));
    };
    display(0,'♥ '+s.playerLives+'  Lari '+Math.floor(s.player.controller.stamina),s.player.controller.stamina);
    display(1,'Waras  '+Math.floor(v.sanity),v.sanity);
    display(2,'Kutuk  '+Math.floor(v.curse),v.curse);
  }
}

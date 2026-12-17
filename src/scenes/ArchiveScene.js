import Phaser from "kkn:vendor/phaser-adapter.js";
import {paths,hints,readArchive} from "kkn:src/story/Archive.js";
import {FINALS} from "kkn:src/story/CaseFile.js";
import {icon} from "kkn:src/story/Icons.js";

export default class ArchiveScene extends Phaser.Scene{
  constructor(){super('ArchiveScene');}
  create(){
    this.scene.bringToTop();this.closing=false;
    const got=readArchive(),gold='#ffde9f',mint='#98e5ca';
    this.add.rectangle(480,270,960,540,0x070916,.82).setInteractive();
    this.add.rectangle(480,270,842,472,0x111e26).setStrokeStyle(1,0xb28f54);
    const text=(x,y,str,sz,color,serif=false)=>this.add.text(x,y,str,{
      color,fontStyle:'bold',fontFamily:serif?'Georgia,serif':'Arial,sans-serif',fontSize:sz+'px'
    }).setOrigin(0,.5);
    text(89,76,'Arsip akhir cerita',26,gold,true);
    text(554,77,got.length+' / 5 ditemukan',15,mint);
    this.btn=this.add.rectangle(812,76,115,42,0x263943).setStrokeStyle(1,0x627476)
      .setInteractive({useHandCursor:true}).on('pointerdown',()=>this.close());
    text(812,76,'Tutup',16,'#fff5d2').setOrigin(.5);
    paths.forEach((key,i)=>{
      const y=146+69*i,seen=got.includes(key);
      this.add.rectangle(480,y,784,61,seen?0x224139:0x192c35).setStrokeStyle(1,seen?0x538b7d:0x34454e);
      if(seen)icon(this.add.graphics(),['tape','clock','call','gate','hand'][i],121,y,1.76);
      else text(115,y,'?',23,'#98acb4',true);
      text(160,y-12,seen?FINALS[key][0]:'Akhir '+(i+1)+'   •   Belum ditemukan',17,seen?gold:'#c2c9be',true);
      text(160,y+12,hints[key],14,seen?mint:'#a9babe');
    });
    text(91,477,'Arsip tersimpan di browser ini, terpisah dari tiga slot perjalanan.',14,'#bacac6');
    this.input.keyboard.on('keydown',this.handle,this);
    this.events.once('shutdown',()=>this.input.keyboard.off('keydown',this.handle,this));
  }
  handle(e){if(!e.repeat&&['Escape','KeyA','Enter'].includes(e.code))this.close();}
  close(){
    if(this.closing)return;this.closing=true;
    this.scene.get('TitleScene').input.keyboard.resetKeys();this.scene.resume('TitleScene');this.scene.stop();
  }
}

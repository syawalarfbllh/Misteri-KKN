import {paper,ink,rust,face,type} from "../ui/Notebook.js";
import Phaser from "../../vendor/phaser-adapter.js";
import {isTouch} from "../ui/MobileShell.js";
import {letter,fit,serif} from "../ui/Ink.js";
import AudioManager from "../utils/AudioManager.js";

const story=[
 ['16.30','Studio radio desa','Rekaman terakhir sebelum pulang',
  'Namaku Rangga. Kami berlima lagi KKN di Dusun Wening. Sore ini kami rekaman.\nDi naskah, aku cuma punya satu kalimat. “Nay, kamu jangan ke rumah tua sendiri, ya.”','siaran','rekam'],
 ['17.55','Dusun Wening','Lima orang, lima suara',
  '“Sebelum pulang, absen dulu!” Suara Naya terdengar dari radio Dimas.\nDimas, Sinta, Bayu, aku, lalu Naya. Lengkap. Harusnya kami tinggal pulang ke posko.','prolog','scene0'],
 ['17.56','Jalan ke rumah tua','Ada yang memanggil Naya lagi',
  '“Nay, kamu ke rumah tua sendiri, ya.” Itu suaraku. Tapi kata “jangan” hilang.\n“Oke, Ga. Tunggu di sana.” Aku buru-buru meraih radioku. Dari tadi masih mati.','prolog','scene1'],
 ['17.59','Rumah tua','“Ga, kamu di mana?”',
  '“Aku udah di dalam. Kok gelap banget?” Naya memanggilku lewat radio Dimas.\nLalu terdengar pintu dibanting. “Ga, pintunya dikunci dari luar! Tolong…”','siaran','pintu'],
 ['18.00  →  17.56','Tepi desa','Empat menit yang terulang',
  'Begitu lonceng berbunyi, jamku mundur empat menit. Naya baru saja lewat lagi.\nKali ini aku bisa menyusulnya. Dimas masih di samping peti. Aku harus tanya dia.','prolog','scene2']
];
export default class StoryScene extends Phaser.Scene {
  constructor(){super('StoryScene')}
  create(data={}){
    this.replay=data.replay===true;
    this.touch=isTouch(this);
    this.locked=false;
    AudioManager.playMusic(this,'bgm_opening',true);
    this.add.rectangle(480,270,960,540,0x161c18);
    this.shot=this.add.image(480,158,'prolog','scene0').setDisplaySize(960,316)
      .setInteractive({useHandCursor:true}).on('pointerdown',()=>this.turn(1));
    paper(this,-5,310,970,160,true);
    this.add.rectangle(480,466,876,1,0xb8aa84);
    this.stamp=letter(this,42,338,'',16,rust,'bold');
    this.heading=letter(this,41,371,'',27,ink,'bold',0,face);
    this.copy=this.add.text(42,398,'',{fontFamily:type,fontSize:'20px',lineSpacing:5,color:ink});
    this.pages=letter(this,917,340,'',15,rust,'bold',1);
    this.ticks=this.add.graphics();
    const button=(x,w,label,action,primary=false)=>{
      const button=this.add.rectangle(x,502,w,48,primary?0xf5cb81:0x24372f).setStrokeStyle(1,primary?0xffde99:0x596a55)
        .setInteractive({useHandCursor:true}).on('pointerdown',action)
        .on('pointerover',()=>button.setStrokeStyle(2,0xffde99))
        .on('pointerout',()=>button.setStrokeStyle(1,primary?0xffde99:0x596a55));
      return letter(this,x,502,label,17,primary?'#221b15':'#ecf2ee','bold',.5)
    };
    this.prev=button(127,170,'‹   Menu utama',()=>this.turn(-1));
    this.skip=button(320,188,this.replay?'Tutup prolog':'Lewati cerita',()=>this.index===story.length-1?this.show(0):this.finish());
    this.next=button(803,230,'',()=>this.turn(1),true);
    this.hint=letter(this,551,502,this.touch?'Ketuk gambar':'Spasi untuk lanjut',14,'#afc4ce','normal',.5);
    this.input.keyboard.on('keydown',this.key,this);
    this.events.once('shutdown',()=>this.input.keyboard.off('keydown',this.key,this));
    this.show(0);
  }
  show(i){
    this.index=i;
    const [time,place,name,lines]=story[i];
    this.shot.setTexture(story[i][4],story[i][5]).setDisplaySize(960,316);
    this.stamp.setText(time+'    /    '+place.toUpperCase());
    this.heading.setText(name);
    this.copy.setText(lines).setScale(1);
    this.copy.setScale(Math.min(1,874/this.copy.width,57/this.copy.height));
    this.pages.setText('PROLOG     '+(i+1)+' / '+story.length);
    this.ticks.clear();
    for(let j=0;j<story.length;j++)this.ticks.fillStyle(j<=i?0x9e422a:0xcaba91).fillRoundedRect(791+j*26,364,22,4,2);
    this.prev.setText(i?'‹   Sebelumnya':'‹   Menu utama');
    this.next.setText(i===story.length-1?(this.replay?'Kembali ke menu':'Cari Naya   →'):'Lanjut   →');
    this.skip.setText(i===story.length-1?(this.replay?'Dari awal':'Ulangi prolog'):(this.replay?'Tutup prolog':'Lewati cerita'));
  }
  key(e){
    if(this.locked||e.repeat)return;
    if(['Enter','Space','ArrowRight'].includes(e.code))this.turn(1);
    else if(e.code==='ArrowLeft')this.turn(-1);
    else if(e.code==='Escape')this.finish(true);
  }
  turn(n){
    if(this.locked)return;
    if(this.index+n<0)return this.finish(true);
    if(this.index+n>=story.length)return this.finish();
    AudioManager.playButtonClick();this.show(this.index+n);
  }
  finish(menu=false){
    if(this.locked)return;
    this.locked=true;
    AudioManager.playButtonClick();
    if(menu||this.replay)this.scene.start('TitleScene');
    else this.scene.start('GameScene',{level:1,score:0,mode:'campaign'});
  }
}

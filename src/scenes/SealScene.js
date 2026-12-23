import {page,ink,rust,muted} from "../ui/Notebook.js";
import {CODES,codeIndex} from "../story/Signal.js";
import {connect} from "../story/CaseFile.js";
import Phaser from "../../vendor/phaser-adapter.js";
import {SealPuzzle, SEALS} from "../story/Seals.js";
import AudioManager from "../utils/AudioManager.js";

const cream='#f6e6c6',mint='#9de6ce',gold='#ffd685';
const tone=i=>AudioManager.playTone([330,392,494,587,659,784][i],'sine',.26,.13,.003);

export default class SealScene extends Phaser.Scene {
  constructor(){super('SealScene');}
  create(){
    this.scene.bringToTop();
    const s=this.host=this.scene.get('GameScene');
    const route=this.route=s.quest.seals,level=this.level=s.currentLevel;
    const spec=SEALS[level],p=this.puzzle=new SealPuzzle(level,route.done);
    this.closing=false;this.playing=false;this.flash=-1;this.touch=s.touchControls.enabled;
    this.buttons=[];this.lamps=[];this.timers=[];this.cue=-1;
    this.notebook=null;
    if(p.index===1)return this.createMiddle();
    const text=(x,y,msg,size,col=cream,font='Arial,sans-serif')=>this.add.text(x,y,msg,{
      fontFamily:font,fontSize:size+'px',color:col,align:'center'
    }).setOrigin(.5);
    const rect=(x,y,w,h,fill,line)=>this.add.rectangle(x,y,w,h,fill).setStrokeStyle(1,line);
    const button=(x,y,w,name,action,primary=false)=>{
      const area=rect(x,y,w,50,primary?0x22463f:0x16242c,primary?0x76b9a0:0x425455)
        .setInteractive({useHandCursor:true}).on('pointerdown',action)
        .on('pointerover',()=>area.setFillStyle(0x30534d))
        .on('pointerout',()=>area.setFillStyle(primary?0x22463f:0x16242c));
      const label=text(x,y,name,16,primary?mint:cream);
      return {area,label};
    };
    this.add.rectangle(480,270,960,540,0x030810,.76).setInteractive();
    rect(480,270,836,476,0xe1ae60,0x4e4738);
    rect(480,270,832,472,0x0c161f,0x17232c);
    rect(480,270,814,454,0x101d26,0x344048);
    const sceneName=s.exploration.data.zones[p.index+3].name;
    text(102,72,['','PEMANCAR','BAMBU','PELITA'][level]+'   0'+(p.index+1)+'    /    03',14,gold).setOrigin(0,.5);
    text(855,72,sceneName.toUpperCase(),14,mint).setOrigin(1,.5);
    const g=this.add.graphics();
    g.lineStyle(1,0x486162).lineBetween(100,93,860,93);
    for(let k=0;k<63;k++){
      const h=2+Math.abs(Math.sin(k*.7)*Math.cos(k*.31))*12;
      g.fillStyle(0xaee2cb,.65).fillRect(325+k*5,72-h,2,2*h);
    }
    this.heading=text(480,125,spec.title,31,gold,'Georgia,serif');
    this.instruction=text(480,172,spec.rule,18).setWordWrapWidth(717).setLineSpacing(4);
    const space=p.count===3?178:p.count===4?155:p.count===5?139:128;
    for(let i=0;i<p.count;i++){
      const x=480+(i-(p.count-1)/2)*space;
      const bg=rect(x,286,124,142,0x152b34,0x456467).setInteractive({useHandCursor:true})
        .on('pointerdown',()=>this.press(i));
      const art=this.add.graphics().setPosition(x,275);
      const num=text(x,337,''+(i+1),17,mint);
      this.buttons.push(bg);this.lamps.push({art,num});
    }
    this.info=text(480,391,'',17,mint).setWordWrapWidth(740);
    this.resetButton=button(215,453,214,this.touch?'Ulangi':'Ulangi   [R]',()=>this.reset());
    this.helpButton=button(480,453,240,this.touch?'Petunjuk':'Petunjuk   [H]',()=>this.help());
    this.leave=button(745,453,214,this.touch?'Tutup':'Tutup   [Esc]',()=>this.close(),true);
    this.reset();
    this.input.keyboard.on('keydown',this.key,this);
    this.events.once('shutdown',()=>{this.stopTimers();this.input.keyboard.off('keydown',this.key,this);});
  }
  createMiddle(){
    const lv=this.level,m=this.host.quest.memory;
    const spec=[
      null,
      ['Sandi di jendela','prolog','dimas','Dimas','“Ga, di luar ada yang meniru suara Naya. Coba kirim sandinya sekali lagi. Aku ketuk jendela sesuai urutanmu.”','Pilih jumlah ketukan untuk tiap kelompok.'],
      ['Potongan kaset','warga','laras','Laras','“Ga, suara palsu itu muncul lagi di telaga. Aku nemu tiga potongan pita kaset. Bantu aku sambung sesuai urutan waktu kita rekaman, ya.”','Susun potongan suara menjadi satu kalimat.'],
      ['Jam di gerbang','warga','sari','Mbah Sari','“Lihat jam itu, Nak. Putar kembali ke menit saat Naya pergi. Ingat tulisan di buku tamu dan jam gardu?”','Atur jam, lalu tekan Cocokkan.']
    ][lv];
    this.notebook={pieces:['ke rumah tua','sendiri, ya.','jangan'],order:[2,0,1],placed:[],code:CODES[codeIndex(m)].split(' · ').map(Number),beats:[],minute:1080};
    page(this,382);
    const box=(x,y,w,h,fill,line)=>this.add.rectangle(x,y,w,h,fill).setStrokeStyle(1,line);
    const text=(x,y,value,n,c=cream,a=0,w=809,bold=false)=>{
      const t=this.add.text(x,y,value,{fontFamily:'Arial,"DejaVu Sans",sans-serif',fontSize:n+'px',fontStyle:bold?'bold':'normal',color:c}).setOrigin(a,.5);
      return t.setScale(Math.min(1,w/Math.max(1,t.width)));
    };
    const button=(x,y,w,h,label,fn,hot=false)=>{
      const b=box(x,y,w,h,hot?0x254d3b:0xe4d6b4,hot?0x284a3b:0xb29e73);
      b.setInteractive({useHandCursor:true}).on('pointerdown',fn)
       .on('pointerover',()=>b.setStrokeStyle(2,0xffd892)).on('pointerout',()=>b.setStrokeStyle(1,hot?0x284a3b:0xb29e73));
      const title=text(x,y,label,17,hot?'#fff7df':ink,.5,w-14,true);
      return {bg:b,title};
    };

    const place=this.host.exploration.data.zones[4].name.toUpperCase();
    text(60,62,'Bab '+lv+'   /   '+place,15,'#28513c',0,300,true);
    this.middleClose=button(833,61,134,39,this.touch?'Tutup':'Tutup  [Esc]',()=>this.close());
    box(207,273,298,349,0xfff9ec,0xc2bda8).setAngle(-1.5);
    this.add.image(206,248,spec[1],spec[2]).setDisplaySize(277,277).setAngle(-1.5);
    this.add.rectangle(200,106,112,20,0xc7b890,.83).setAngle(-8);
    text(213,426,spec[3],23,rust,.5,284,true);
    this.heading=text(402,110,spec[0],27,ink,0,490,true);
    const note=(y,str,size,col)=>this.add.text(403,y,str,{fontFamily:'Arial,"DejaVu Sans",sans-serif',fontSize:size+'px',color:col,wordWrap:{width:494},lineSpacing:4});
    this.instruction=note(141,spec[4],18,ink);
    this.directions=text(403,243,spec[5],17,'#28513c',0,489,true);
    box(650,299,496,64,0xe8d6ac,0xb7a479);
    this.readout=text(650,299,'',lv===2?17:24,rust,.5,474,true);
    this.choices=(lv===1?['1 ketukan','2 ketukan','3 ketukan']:lv===2?this.notebook.pieces:['−1 menit','+1 menit','Cocokkan']).map((str,i)=>
      button(480+i*170,373,155,55,(this.touch||lv===1?'':'['+(i+1)+']  ')+str,()=>this.middlePress(i),lv===3&&i===2));
    this.info=note(419,'',17,'#28513c');
    this.info.setWordWrapWidth(493);
    this.middleHelp=button(213,480,307,37,this.touch?'Lihat petunjuk':'Lihat petunjuk   [H]',()=>this.middleHint());
    this.continueButton=button(649,373,493,55,this.touch?'Lanjutkan':'Lanjutkan   [Enter]',()=>this.close(),true);
    this.continueButton.bg.setVisible(false);this.continueButton.title.setVisible(false);
    this.showMiddle();
    this.info.setText(['','Sandi di jurnalmu     '+CODES[codeIndex(m)],'Di radio, peringatan Rangga berubah jadi ajakan.','Lonceng berbunyi pukul enam. Waktu mundur empat menit.'][lv]);
    this.input.keyboard.on('keydown',this.key,this);
    this.events.once('shutdown',()=>{this.stopTimers();this.input.keyboard.off('keydown',this.key,this)});
  }
  showMiddle(){
    const a=this.notebook;
    const shown=[0,1,2].map(i=>a.beats[i]||'–').join('     ·     ');
    this.readout.setText(['',shown,'“Nay, kamu '+a.placed.map(i=>a.pieces[i]).join(' ')+(a.placed.length<3?' …':'')+'”',Math.floor(a.minute/60)+'.'+String(a.minute%60).padStart(2,'0')][this.level]);
    this.readout.setScale(Math.min(1,474/this.readout.width));
  }
  middleHint(){
    if(this.puzzle.won)return;
    this.info.setColor(rust).setText(['','Tekan berurutan sesuai sandi Naya.   '+this.notebook.code.join('  ·  '),'Pilih “jangan”, lalu “ke rumah tua”, dan akhiri dengan “sendiri, ya.”','Mundurkan waktu sampai 17.56. Setelah itu tekan Cocokkan.'][this.level]);
  }
  middlePress(i){
    if(this.puzzle.won||this.closing||i<0||i>2)return;
    const a=this.notebook,n=this.level,m=this.host.quest.memory;
    const wrong=str=>{AudioManager.playTone(197,'triangle',.18,.16,.01,120);this.info.setColor(rust).setText(str)};
    if(n===1){
      const count=i+1;
      if(count!==a.code[a.beats.length])return wrong('Coba '+a.code[a.beats.length]+' ketukan. Sandi Naya   '+a.code.join(' · ')+'.');
      a.beats.push(count);this.showMiddle();
      for(let j=0;j<count;j++)this.later(145*j,()=>AudioManager.playTone(430,'triangle',.11,.15,.001,124));
      if(a.beats.length<3){this.middleHint();return}
    }
    if(n===2){
      const slot=a.placed.length;
      if(i!==a.order[slot])return wrong(['Ingat, Rangga ingin mencegah Naya pergi. Mulai dengan kata larangan.','Lanjutkan dengan tempat yang disebut Rangga.','Akhiri dengan “sendiri, ya.”'][slot]);
      a.placed.push(i);this.showMiddle();tone(i);
      const chosen=this.choices[i];
      chosen.bg.disableInteractive().setFillStyle(0x1c4942);chosen.title.setColor('#fff7e0');
      if(a.placed.length<3){this.info.setColor('#28513c').setText('Pita tersambung   '+a.placed.length+'/3. Pilih potongan berikutnya.');return}
    }
    if(n===3&&i!==2){
      a.minute=Math.max(1070,Math.min(1080,a.minute+(i?1:-1)));
      this.showMiddle();tone(i);return;
    }
    if(n===3&&a.minute!==1076)return wrong('Jamnya belum pas. Kurangi empat menit dari pukul 18.00.');
    if(n===2)connect(m,0,4);
    if(n===3)connect(m,1,2);
    this.puzzle.won=true;
    this.route.unlock(1);
    this.heading.setText(['','Dimas menerima sandi','Rekaman pulih','Jam kembali berdetak'][n]);
    this.instruction.setText(['','“Tunggu, Ga… ada yang balas dari dalam! Aku mau coba buka jendelanya. Jangan putus dulu, ya.”','“Ternyata ada yang sengaja menghapus kata ‘jangan’. Dengar, itu ketukan Naya di seberang telaga. Tapi ada yang ikut mendengarkan.”','“Selama ada orang yang tertinggal, empat menit itu terulang. Ayo, nyalakan pelita terakhir. Temanmu sudah menunggu.”'][n]);
    this.directions.setText(['','Kabar dari rumah tua','Bukti terhubung','Bukti terhubung'][n]);
    this.readout.setText(['','Naya membalas ketukan','Panggilan Naya  +  Kaset latihan','Jam gardu  +  Buku tamu'][n]);
    this.readout.setScale(Math.min(1,472/this.readout.width));
    for(const obj of [...this.choices,this.middleHelp]){obj.bg.disableInteractive().setVisible(false);obj.title.setVisible(false)}
    this.continueButton.bg.setVisible(true);this.continueButton.title.setVisible(true);
    this.info.setColor('#28513c').setText(['','Pergi ke Pintu Air agar Dimas dan Naya bisa menyeberang.','Ikuti suara Naya. Cari jalan keluar dari Rawa Bambu.','Pergi ke Serambi Terakhir untuk memeriksa daftar hadir.'][n]);
  }
  stopTimers(){for(const t of this.timers)t.remove(false);this.timers=[];}
  later(ms,fn){this.timers.push(this.time.delayedCall(ms,fn));}
  reset(){
    if(this.puzzle.won||this.closing)return;
    this.stopTimers();this.puzzle.reset();this.flash=-1;this.cue=-1;
    this.info.setColor(mint).setText(this.level===1?(this.touch?'Ketuk kanal sampai dua angkanya sama. Kanal yang cocok berubah hijau.':'K1 berarti kanal 1. Tekan 1 sampai angkanya sama, lalu lanjut ke kanal berikutnya.'):'Pilih pelita yang ingin kamu ubah. Petunjuk akan menandai langkah berikutnya.');
    if(this.level===2)this.replay();
    this.draw();
  }
  replay(){
    this.playing=true;this.info.setColor(gold).setText('Amati cahaya dan ingat urutannya…');
    this.puzzle.pattern.forEach((key,n)=>{
      this.later(450+690*n,()=>{
        this.flash=key;tone(key);this.draw();
        this.info.setText('Ketukan '+(n+1)+' / '+this.puzzle.pattern.length+'     •     Lentera '+(key+1));
      });
      this.later(925+690*n,()=>{this.flash=-1;this.draw();});
    });
    this.later(450+690*this.puzzle.pattern.length,()=>{
      this.playing=false;this.info.setColor(mint).setText('Giliranmu. Tekan lentera sesuai urutan tadi.');
    });
  }
  help(){
    if(this.puzzle.won||this.closing||this.playing)return;
    this.cue=this.puzzle.hint();this.draw();
    this.info.setColor(gold).setText(this.level===1?'Tekan kanal '+(this.cue+1)+' sampai angkanya '+this.puzzle.pattern[this.cue]+'.':
      'Langkah berikutnya, tekan nomor '+(this.cue+1)+'.');
  }
  press(i){
    if(this.playing||this.closing)return;
    const p=this.puzzle,outcome=p.press(i);
    if(outcome==='ignore')return;
    this.cue=-1;tone(i);this.draw();
    if(outcome==='win'){
      this.route.unlock(p.index);
      this.heading.setText(this.route.trial?this.level===2?'Ada yang mendengar…':this.puzzle.index===0?'Bayanganmu bergerak…':'Gerbang masih terkunci':['','Sinyal tersambung','Ketukan cocok','Pelita menyala'][this.level]);
      this.instruction.setText(this.route.spec.messages[p.index]);
      this.info.setColor(mint).setText(this.route.trial?'Pola tersimpan. '+this.host.quest.label+' untuk membuka jalan.':'Berikutnya   •   '+this.host.quest.label+'  →');
      for(const btn of [this.resetButton,this.helpButton]){btn.area.disableInteractive().setVisible(false);btn.label.setVisible(false);}
      this.leave.area.setX(480);this.leave.label.setX(480).setText(this.touch?'Lanjutkan':'Lanjutkan   [Enter]');
      return;
    }
    if(outcome==='retry'){
      this.playing=true;
      this.info.setColor('#ffb39a').setText('Urutannya berbeda. Amati lagi dari awal.');
      this.later(1150,()=>this.replay());return;
    }
    if(this.level===2){
      this.flash=i;this.draw();
      this.later(220,()=>{if(this.flash===i){this.flash=-1;this.draw();}});
      this.info.setColor(mint).setText('Benar   •   '+p.progress+' dari '+p.pattern.length+' ketukan');
    }else{
      const matches=p.cells.filter((v,k)=>this.level===1?v===p.pattern[k]:v).length;
      this.info.setColor(mint).setText(matches+' / '+p.count+(this.level===1?' kanal selaras':' pelita menyala'));
    }
  }
  draw(){
    const p=this.puzzle;
    this.lamps.forEach(({art:g,num},i)=>{
      const on=p.won||(this.level===1?p.pattern[i]===p.cells[i]:this.level===2?this.flash===i:p.cells[i]);
      this.buttons[i].setFillStyle(on?0x20493f:0x13262f).setStrokeStyle(this.cue===i?3:1,this.cue===i?0xffd685:on?0x86d5b1:0x455967);
      g.clear();
      if(this.level===1){
        for(let k=0;k<=3;k++){
          const y=23-19*k;
          g.fillStyle(k===p.cells[i]?0x90e0cf:0x344d56).fillRect(-26,y-4,52,9);
          if(k===p.pattern[i])for(const x of [-43,32])g.fillStyle(0xffc569).fillRect(x,y-2,11,5);
        }
        num.setText('K'+(i+1)+'    '+p.cells[i]+' → '+p.pattern[i]).setColor(on?mint:gold);
      }else{
        const bright=on?0xffd673:0x4a6263,body=on?0xff9945:0x364950;
        if(on)for(let k=1;k<=4;k++)g.fillStyle(0xffbc51,.07).fillCircle(0,-5,k*12);
        if(this.level===2){
          g.fillStyle(0x997143).fillRect(-3,-49,6,14).fillRect(-20,-38,40,7);
          g.fillStyle(body).fillRect(-21,-28,42,45).fillRect(-25,-23,50,35);
          g.fillStyle(bright).fillRect(-13,-27,26,43).fillRect(-18,21,36,6).fillRect(-3,27,6,10);
          for(const y of [-18,-6,6])g.fillStyle(0x191a20,.32).fillRect(-23,y,46,3);
        }else{
          g.fillStyle(body).fillRect(-26,7,52,9).fillRect(-20,16,40,6).fillRect(-10,22,20,7).fillRect(-19,29,38,5);
          g.fillStyle(bright).fillRect(-31,5,62,4).fillRect(-3,-5,6,10);
          if(on){
            g.fillStyle(body).fillTriangle(-14,-11,5,-44,14,-11).fillCircle(0,-12,14);
            g.fillStyle(0xffed9b).fillTriangle(-7,-8,0,-27,7,-8).fillCircle(0,-9,7);
          }
        }
        num.setColor(on?gold:cream);
      }
    });
  }
  key(e){
    if(e.repeat)return;
    if(this.notebook){
      if(e.code==='Escape'||this.puzzle.won&&['Enter','Space'].includes(e.code))this.close();
      else if(e.code==='KeyH')this.middleHint();
      else if(/^(Digit|Numpad)[123]$/.test(e.code))this.middlePress(+e.code.slice(-1)-1);
      return
    }
    if(e.code==='Escape'||(this.puzzle.won&&['Enter','Space'].includes(e.code)))this.close();
    else if(e.code==='KeyR')this.reset();
    else if(e.code==='KeyH')this.help();
    else if(/^(Digit|Numpad)[1-6]$/.test(e.code))this.press(+e.code.slice(-1)-1);
  }
  close(){
    if(this.closing)return;
    this.closing=true;this.stopTimers();
    const s=this.host;
    s.player.controls.clear();s.touchControls.visible(true);s.interaction.lockout=250;
    s.input.keyboard.resetKeys();s.isPaused=false;s.hunt.protect(1700);
    if(this.puzzle.won&&this.route.trial){
      s.isPaused=true;s.touchControls.visible(false);
      this.scene.setVisible(false,'GameScene');
      this.scene.launch('TrialScene',{campaign:true});
    }else this.scene.resume('GameScene');
    this.scene.stop();
  }
}

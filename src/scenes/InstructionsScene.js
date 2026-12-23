import Phaser from "../../vendor/phaser-adapter.js";
import {isTouch} from "../ui/MobileShell.js";
import {hintKeys} from "../ui/Preferences.js";
import {fit,letter,serif} from "../ui/Ink.js";
import {preparePixels} from "../horror/PixelArt.js";
import AudioManager from "../utils/AudioManager.js";

export default class InstructionsScene extends Phaser.Scene {
  constructor(){super('InstructionsScene');}
  init(data={}){
    this.mode=data.mode||'menu';this.closing=false;this.tab=0;
  }
  create(){
    this.scene.bringToTop();
    if(this.mode!=='pause')AudioManager.playMusic(this,'bgm_opening',true);
    preparePixels(this);
    this.touch=isTouch(this);
    const bg=this.add.image(480,270,'bg_level_1');
    bg.setScale(Math.max(960/bg.width,540/bg.height));
    this.add.rectangle(480,270,960,540,0x06101b,.7).setInteractive();
    const frame=this.add.graphics();
    frame.fillStyle(0x0d1d28,.96).fillRoundedRect(62,36,836,468,18);
    frame.lineStyle(1.5,0xae8750).strokeRoundedRect(62,36,836,468,18);
    this.buttons={};
    if(this.mode==='briefing')this.brief();else this.guide();
    this.input.keyboard.on('keydown',this.key,this);
    this.events.once('shutdown',()=>this.input.keyboard.off('keydown',this.key,this));
  }
  button(id,x,y,w,name,fn,primary=false){
    const bg=this.add.rectangle(x,y,w,50,primary?0xffd488:0x1b313b).setStrokeStyle(1,primary?0xffe6b3:0x576768);
    bg.setInteractive({useHandCursor:true}).on('pointerdown',()=>{AudioManager.playButtonClick();fn();})
      .on('pointerover',()=>bg.setStrokeStyle(2,0xffd986))
      .on('pointerout',()=>bg.setStrokeStyle(1,primary?0xffe6b3:0x576768));
    fit(letter(this,x,y,name,17,primary?'#272016':'#f5eddd','bold',.5),w-22);
    return this.buttons[id]=bg;
  }
  brief(){
    letter(this,110,85,'BAB  01     /     DUSUN WENING',15,'#dbb374','bold');
    letter(this,108,135,'Temui Dimas di dekat peti',35,'#ffedc6','bold',0,serif);
    letter(this,110,181,'Tanyakan ke mana Naya pergi setelah mendengar panggilan di radio.',18);
    this.add.rectangle(480,216,740,1,0x48504c);
    this.add.circle(215,310,82,0x1c393d).setStrokeStyle(1,0x629489);
    this.add.image(214,306,'dimas').setScale(4.6);
    letter(this,215,404,'DIMAS',14,'#9ddcc6','bold',.5);
    const steps=this.touch?[
      ['Tahan  ▶','Berjalan ke kanan.'],
      ['AKSI','Bicara saat dekat dengan Dimas.'],
      ['Ketuk','Pilih bekal, lalu ke warung Bu Ratih.']
    ]:[
      [hintKeys('D')+'  /  →','Berjalan ke kanan.'],
      [hintKeys('E'),'Bicara saat dekat dengan Dimas.'],
      ['1  /  2','Pilih bekal, lalu ke warung Bu Ratih.']
    ];
    steps.forEach(([key,words],i)=>{
      const y=255+60*i;
      this.add.rectangle(413,y,110,42,0x213640).setStrokeStyle(1,0x61736e);
      fit(letter(this,413,y,key,18,'#ffe6a7','bold',.5),99);
      fit(letter(this,490,y,words,17),367);
    });
    this.button('back',194,456,170,'Menu utama',()=>this.returnToMenu());
    this.button('start',697,456,300,this.touch?'Masuk desa':'Masuk desa   [Enter]',()=>this.startLevel1(),true);
  }
  guide(){
    letter(this,103,85,'Cara bermain',32,'#f7dda4','bold',0,serif);
    this.button('back',767,84,180,this.touch?'Kembali':'Kembali   Esc',()=>this.returnToMenu());
    this.tabs=['Mulai','Bergerak','Bekal','Bahaya'].map((name,i)=>
      this.button('tab'+i,196+i*189,157,180,name,()=>this.page(i)));
    this.content=this.add.container(0,0);
    letter(this,480,463,this.touch?'Ketuk judul untuk mengganti panduan.':'←   →    Ganti halaman          Esc    Kembali',14,'#a6c6c0','normal',.5);
    this.page(0);
  }
  page(i){
    this.tab=(i+4)%4;
    this.tabs.forEach((bg,n)=>bg.setFillStyle(n===this.tab?0x416359:0x1b313b));
    const k=(pc,hp)=>this.touch?hp:hintKeys(pc);
    const rows=[
      [
        [k('D  /  →','▶'),'Ikuti panah di kertas Misi. Jarak mengecil saat kamu mendekat.'],
        [k('E','AKSI'),'Bicara atau periksa benda saat perintah muncul.'],
        [k('J','Misi'),'Lihat tugas sekarang, langkah berikutnya dan ringkasan cerita.'],
        [k('Tab','Peta'),'Buka Rute untuk tujuan utama dan Temuan untuk benda tambahan.'],
        [k('K','Bukti'),'Kumpulkan 6 bukti. Hubungkan 3 pasang untuk memutus kutukan.']
      ],[
        [k('A  /  D','◀   ▶'),'Berjalan ke kiri dan kanan.'],
        [k('Spasi','LOMPAT'),'Tahan arah. Tekan lompat dekat patok jingga di setiap tepian.'],
        [k('Shift','LARI'),'Tahan sambil bergerak. Berhenti untuk memulihkan stamina.'],
        [k('W  /  S','NAIK  /  TUNDUK'),'Naik atau turun tangga. Tekan bawah untuk merunduk.'],
        [k('E','AKSI'),'Tarik tuas merah di tepi jurang lebar untuk menurunkan jembatan.']
      ],[
        [k('I','Tas'),'Periksa stok, pakai bekal atau pasang pintasan.'],
        [k('Tab → W','Peta → Warung'),'Racik hanya di warung. Kembali lewat bendera aktif di Peta.'],
        [k('Enter di tas','Pakai'),'Perban memulihkan satu hati. Wedang memulihkan kewarasan.'],
        [k('X di medan','Nama bekal'),'Pakai racikan pintasan yang tampil di bawah layar.'],
        [k('B','Status'),'Periksa koleksi, suara langkah, kewarasan, dan kutukan.']
      ],[
        [k('Q','HINDAR'),'Hindari sergapan saat panah merah muncul.'],
        [k('L','Senter'),'Sorot Kuntilanak. Matikan senter agar baterai terisi kembali.'],
        [k('C','Umpan'),'Pancing Pocong menjauh dengan suara di belakangmu.'],
        [k('E','AKSI'),'Berlindung di pondok bermata hijau. Tekan lagi untuk keluar.'],
        ['Kabut merah','Lompati kabut atau gunakan pelita. Air ruwat mengurangi kutukan.']
      ]
    ][this.tab];
    this.content.removeAll(true);
    rows.forEach(([key,words],j)=>{
      const y=228+j*46;
      this.content.add(this.add.rectangle(480,y,748,42,j%2?0x142833:0x11232d));
      this.content.add(fit(letter(this,186,y,key,15,'#ffd98e','bold',.5),144));
      this.content.add(fit(letter(this,274,y,words,16),570));
    });
  }
  key(e){
    if(e.repeat||this.closing)return;
    if(e.code==='Escape'){this.returnToMenu();return;}
    if(this.mode==='briefing'){
      if(['Space','Enter'].includes(e.code))this.startLevel1();
    }else if(e.code==='ArrowLeft'||e.code==='ArrowRight')this.page(this.tab+(e.code==='ArrowRight'?1:-1));
  }
  startLevel1(){
    if(this.closing)return;
    this.closing=true;
    this.cameras.main.fade(190,0,0,0);
    this.time.delayedCall(210,()=>this.scene.start('GameScene',{level:1,score:0,mode:'campaign'}));
  }
  returnToMenu(){
    if(this.closing)return;
    this.closing=true;
    if(this.mode==='pause'){
      this.scene.get('PauseMenuScene').input.keyboard.resetKeys();
      this.scene.stop();this.scene.resume('PauseMenuScene');return;
    }
    this.scene.start('TitleScene');
  }
}

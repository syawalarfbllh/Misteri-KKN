import {readAlbum,stamps,albumArt} from "../story/Album.js";
import {paths as journal,locations} from "../story/Lintasan.js";
import Phaser from "../../vendor/phaser-adapter.js";
import {paths,hints,readArchive} from "../story/Archive.js";
import {medals,badges,chapter,lastGate,begin,reasons,sideRepository,latest} from "../story/Journey.js";
import {FINALS} from "../story/CaseFile.js";
import {icon} from "../story/Icons.js";
import {backdrop,mint,gold,label} from "../encounters/Arena.js";
import DifficultyManager from "../utils/DifficultyManager.js";
import AudioManager from "../utils/AudioManager.js";
import {isTouch} from "../ui/MobileShell.js";

const names=['Desa','Hutan','Candi'];
const ink=0x0c1824,dim='#abc2c8',trim=0x37525c;
const seals=['tape','clock','call','gate','hand'];
export default class ArchiveScene extends Phaser.Scene{
 constructor(){super('ArchiveScene');}
 create(){
   this.scene.bringToTop();this.closing=false;
   this.got=readArchive();this.earned=badges();this.touch=isTouch(this);
   this.titles=['Akhir   '+this.got.length+'/5','Lencana   '+this.earned.length+'/12','Ulang Bab','Perjalanan+','Album  '+readAlbum().length+'/12'];
   this.tab=0;this.pick=0;this.nodes=[];this.rows=[];this.detail=null;this.pending=null;
   backdrop(this,2,.67);
   this.draw();
   this.input.keyboard.on('keydown',this.handle,this);
   this.events.once('shutdown',()=>this.input.keyboard.off('keydown',this.handle,this));
 }
 keep(node){this.nodes.push(node);return node;}
 txt(x,y,str,n,color='#eee8d7',serif=false,center=false){
   const el=this.keep(label(this,x,y,str,n,color,14,serif));
   return center?el:el.setOrigin(0,.5);
 }
 box(x,y,w,h,fill=ink,edge=trim){
   return this.keep(this.add.rectangle(x,y,w,h,fill,.96).setStrokeStyle(1,edge).setDepth(5));
 }
 art(x,y,key,scale=1.5){icon(this.keep(this.add.graphics().setDepth(12)),key,x,y,scale);}
 link(x,y,w,h,name,fn,yes=false){
   const b=this.box(x,y,w,h,yes?0x204a42:0x192e3b,yes?0x75dbb4:trim);
   this.txt(x,y,name,16,yes?mint:'#f1e7d0',false,true);
   return b.setInteractive({useHandCursor:true}).on('pointerdown',fn);
 }
 row(el,fn){
   const n=this.rows.length;
   this.rows.push({el,fn});
   el.setInteractive({useHandCursor:true}).on('pointerover',()=>this.highlight(n)).on('pointerdown',fn);
 }
 highlight(n){
   if(!this.rows.length)return;
   this.pick=(n+this.rows.length)%this.rows.length;
   this.rows.forEach(({el},i)=>el.setStrokeStyle(this.pick===i?2:1,this.pick===i?0xeabb74:trim));
 }
 goto(i){this.tab=(i+5)%5;this.pick=0;this.detail=null;this.pending=null;this.draw();}
 draw(){
   for(const el of this.nodes)el.destroy();
   this.nodes=[];this.rows=[];
   this.box(480,270,896,498,0x0a1620,0xa58152);
   this.txt(62,57,'Jejak Pulang',29,gold,true);
   this.txt(305,59,'ARSIP REGU    /    DUSUN WENING',13,mint);
   this.btn=this.link(822,58,148,42,this.detail||this.pending?'Kembali':this.touch?'Tutup':'Tutup   [Esc]',()=>this.close());
   this.titles.forEach((t,i)=>{
     const x=141+i*169;
     this.link(x,113,162,46,t,()=>this.goto(i),i===this.tab);
     if(i===this.tab)this.box(x,136,162,2,0xe7bb72,0xe7bb72);
   });
   if(this.pending)this.confirmPage();
   else if(this.tab===0)this.finals();
   else if(this.tab===1)this.medals();
   else if(this.tab===2)this.chapters();
   else if(this.tab===3)this.plus();else this.album();
   this.highlight(this.pick);
   const note=this.pending?'Progres tiga slot utama selalu terpisah.':
     this.touch?'Ketuk tab untuk berpindah. Arsip tersimpan di perangkat ini.':
     '←  →   Tab       ↑  ↓   Pilih       Enter   Buka       Esc   Kembali';
   this.txt(480,495,note,14,dim,false,true);
 }
 album(){
   const got=readAlbum(),stars=stamps();
   if(this.detail){
    const i=this.detail.id;
    if(i>=0){
      const [key,frame]=albumArt[i];
      this.box(480,265,725,224,0xede0be,0xae9464);
      const pic=this.keep(this.add.image(480,265,key,frame).setDepth(7));pic.setScale(Math.min(709/pic.width,212/pic.height));
      this.txt(119,401,journal[i][0]+'    /    '+locations[i>>1][0],18,gold,true);
      const line=this.txt(119,444,journal[i][7],17);line.setWordWrapWidth(724).setLineSpacing(4);
    }else{
      const name=i===-1?'Satu gelas lagi':i===-2?'Jangan matikan radio':'Foto untuk Bu Ratih';
      const msg=i===-1?'Dari balik rak, Bu Ratih mengangkat gelas keenam. “Ini punya Ibu, Ga. Kalian dari tadi absen terus, sampai lupa ngajak Ibu minum.” Untuk pertama kalinya malam itu, tak ada yang takut mendengar suara keenam.':i===-2?'Waktu listrik pasar padam, Dimas sempat ingin membuang radionya. Dari jendela, Naya mengetuk pelan. “Kalau kamu takut, bunyikan sekali. Aku juga takut, kok.” Sejak itu mereka bergantian mengetuk sampai Rangga datang.':'Sebelum berangkat KKN, Naya menyiapkan dua belas lembar kertas foto. “Yang satu buat kita, sisanya buat orang yang rumahnya kita tumpangi.” Di balik lembar terakhir dia menulis, “Bu, lain kali kami ke sini buat liburan.”';
      this.box(188,311,213,213,0xddd8bc);
      const [k,f]=i===-1?['warga','warung']:['prolog',i===-2?'dimas':'naya'];
      this.keep(this.add.image(188,311,k,f).setDepth(7).setDisplaySize(207,207));
      this.txt(320,218,name,25,gold,true);
      this.txt(320,327,msg,18).setWordWrapWidth(540).setLineSpacing(5)
    }
    return
   }
   journal.forEach((page,i)=>{
    const x=164+i%4*211,y=179+Math.floor(i/4)*66,yes=got.includes(i);
    const b=this.box(x,y,204,60,yes?0x20423f:0x111f2a);
    this.txt(x,y-11,'FOTO  '+String(i+1).padStart(2,'0')+(stars.includes(i>>1)?'   ★':''),13,yes?mint:dim,false,true);
    this.txt(x,y+11,page[0],16,yes?gold:dim,true,true);
    if(yes)this.row(b,()=>{this.detail={id:i};this.draw()});
   });
   this.txt(480,363,'Jalur gelap    '+stars.length+'/6 stempel      •      Pilih kartu hijau untuk membaca cerita.',15,mint,false,true);
   [stars.length>=3,stars.length>=6,got.length===12].forEach((yes,i)=>{
    const x=202+i*278,r=this.box(x,416,267,57,yes?0x20423f:0x111f2a);
    this.txt(x,416,yes?['Satu gelas lagi','Jangan matikan radio','Foto untuk Bu Ratih'][i]:['Kumpulkan 3 stempel','Kumpulkan 6 stempel','Lengkapi 12 foto'][i],16,yes?gold:dim,true,true);
    if(yes)this.row(r,()=>{this.detail={id:-1-i};this.draw()});
   })
 }
 finals(){
   if(this.detail){
     const id=this.detail,i=paths.indexOf(id);
     this.box(187,266,216,216,ink,0xc39c5e);
     this.keep(this.add.image(187,266,'epilog',id).setDisplaySize(212,212).setDepth(7));
     this.txt(322,178,'REKAMAN  0'+(i+1)+'    /    PENUTUP',14,mint);
     this.txt(322,215,FINALS[id][0],26,gold,true);
     const recap=FINALS[id][2].replace('{lost}.','Kursi yang kosong itu…');
     const story=this.txt(322,245,recap,17).setOrigin(0).setAlign('left').setWordWrapWidth(547).setLineSpacing(4);
     story.setScale(Math.min(1,129/story.height));
     this.box(480,425,796,72,0x172e38);
     const tip=this.txt(480,425,reasons[id],16,mint,false,true).setWordWrapWidth(755).setLineSpacing(4);
     tip.setScale(Math.min(1,65/tip.height));
     return;
   }
   const last=latest();
   paths.forEach((id,i)=>{
     const seen=this.got.includes(id),y=182+63*i;
     const r=this.box(480,y,836,55,seen?0x1a3536:0x101f2b);
     if(seen)this.keep(this.add.image(102,y,'epilog',id).setDisplaySize(46,46).setDepth(7));else this.txt(102,y,'?',23,dim,true,true);
     this.txt(146,y-11,seen?FINALS[id][0]:'Akhir '+(i+1)+'   •   Belum ditemukan',17,seen?gold:dim,true);
     this.txt(146,y+11,hints[id],14,seen?mint:dim);
     if(seen){
       this.txt(806,y,id===last?'Terakhir   →':'Baca   →',15,mint,false,true);
       this.row(r,()=>{this.detail=id;this.draw();});
     }
   });
 }
 medals(){
   medals.forEach(([id,name,tip,key],i)=>{
     const x=268+424*(i%2),y=178+53*Math.floor(i/2),ok=this.earned.includes(id);
     this.box(x,y,413,49,ok?0x173937:0x12232e);
     if(ok)this.art(x-179,y,key,1.06);else this.txt(x-179,y,'◇',20,'#849ba6',false,true);
     this.txt(x-150,y-10,name,16,ok?gold:'#ccd3d4',true);
     const msg=this.txt(x-150,y+10,tip,13,ok?mint:dim);
     if(msg.width>341)msg.setFontSize(12);
   });
 }
 chapters(){
   const active=sideRepository('replay').load(),gate=lastGate();
   this.txt(64,163,active?'Ada ulangan tersimpan. Memulai ulang bab akan mengganti ulangan ini.':
     'Tamatkan tiap bab dalam cerita utama untuk menyimpan titik awalnya.',14,dim);
   for(let i=0;i<3;i++){
     const n=i+1,x=195+i*285,s=chapter(n);
     const r=this.box(x,285,268,205,0x132636);
     const im=this.keep(this.add.image(x,231,'bg_level_'+n).setDepth(6));
     const ratio=im.width/im.height;
     im.setDisplaySize(260,260/ratio);
     const h=im.height*Math.min(1,ratio*90/260);
     im.setCrop(0,(im.height-h)/2,im.width,h);im.setAlpha(s? .94:.4);
     this.txt(x,302,'0'+n+'   /   '+names[i],21,s?gold:dim,true,true);
     this.txt(x,333,s?(i===0?'Awal perjalanan':i===1?'Alat   •   '+(s.story.kit==='echo'?'Umpan':'Senter'):'Tanda   •   '+(s.story.choice==='proof'?'Kaset':'Lampu')):'Belum tersimpan',14,dim,false,true);
     this.txt(x,363,s?'Ulang dari sini  →':'Terkunci',15,s?mint:dim,false,true);
     if(s)this.row(r,()=>this.ask('replay',n));
   }
   const fill=(x,title,fn)=>{
     const b=this.box(x,432,408,54,fn?0x1e3e3b:0x111f2a);
     this.txt(x,432,title,16,fn?mint:dim,false,true);if(fn)this.row(b,fn);
   };
   fill(269,active?'Lanjut ulangan   •   '+names[active.level-1]:'Belum ada ulangan',active?()=>this.start('replay',active):null);
   fill(691,gate?'Kembali ke keputusan gerbang   →':'Terkunci   •   Putuskan nasib radio',gate?()=>this.ask('gate',3):null);
 }
 plus(){
   const active=sideRepository('plus').load(),allow=this.got.length;
   const pic=this.keep(this.add.image(212,310,'bg_level_3').setDepth(6));
   pic.setScale(298/pic.height);
   const w=pic.height*282/298;
   pic.setCrop((pic.width-w)/2,0,w,pic.height);
   this.box(212,310,286,302,0x172737,0x988359);
   this.txt(393,190,'Sore yang kedua',28,gold,true);
   this.txt(393,231,'“Ga, jamku maju satu menit. Kok kamu sudah\ntahu apa yang akan kukatakan?”   — Naya',17,mint,true).setLineSpacing(5);
   this.txt(393,314,'Mulai dari desa dengan rajah, pelita, perban dan 18 kutukan. Pola boss berubah dan tempo naik 10%. Semua bukti harus dicari kembali.',16).setWordWrapWidth(485).setLineSpacing(5);
   if(!allow){this.txt(393,407,'Temukan satu akhir cerita untuk membuka mode ini.',15,dim);return;}
   const more=(y,msg,fn)=>{
     const b=this.box(633,y,476,45,0x1b3e3c);
     this.txt(633,y,msg,17,mint,false,true);this.row(b,fn);
   };
   if(active)more(389,'Lanjut Perjalanan+   •   '+names[active.level-1],()=>this.start('plus',active));
   more(444,active?'Mulai Perjalanan+ dari awal':'Mulai Perjalanan+   →',()=>this.ask('plus',1));
 }
 ask(kind,level){this.pending={kind,level};this.pick=0;this.draw();}
 confirmPage(){
   const {kind,level}=this.pending;
   this.art(480,206,kind==='gate'?'call':kind==='plus'?'clock':'tape',2.6);
   this.txt(480,267,kind==='gate'?'Panggilan terakhir':kind==='plus'?'Mulai Perjalanan+?':'Ulang dari '+names[level-1]+'?',25,gold,true,true);
   const note=kind==='gate'?'Kembali ke radio dengan bukti dan regu saat pilihan terakhir. Kamu bisa mencoba jawaban lain.':
     kind==='plus'?'Simpanan Perjalanan+ sebelumnya akan diganti. Semua lencana dan akhir cerita tetap tersimpan.':
     'Keputusan dan bekal dari awal bab dipulihkan. Ulangan sebelumnya akan diganti. Kamu bisa lanjut sampai akhir.';
   this.txt(480,333,note,17,dim,false,true).setWordWrapWidth(589).setLineSpacing(6);
   for(const [x,msg,fn] of [[337,'Batal',()=>this.close()],[621,'Mulai',()=>this.start(kind,begin(kind,level,DifficultyManager.settings.lives))]]){
     const b=this.box(x,415,261,54,x===621?0x205246:0x162732);
     this.txt(x,415,msg,17,mint,false,true);this.row(b,fn);
   }
 }
 start(variant,resume){
   if(!resume||this.closing)return;
   this.closing=true;AudioManager.playButtonClick();
   this.scene.stop('TitleScene');this.scene.start('GameScene',{mode:'campaign',variant,level:resume.level,resume,slot:1});
 }
 handle(e){
   if(e.repeat||this.closing)return;
   if(e.code==='Escape'||e.code==='KeyA'){this.close();return;}
   if(e.code==='ArrowRight'||e.code==='ArrowLeft'){
     const n=e.code==='ArrowRight'?1:-1;
     if(this.pending)this.highlight(this.pick+n);else this.goto(this.tab+n);return;
   }
   if(e.code==='ArrowDown')this.highlight(this.pick+1);
   if(e.code==='ArrowUp')this.highlight(this.pick-1);
   if(e.code==='Enter'||e.code==='Space'){
     if(this.detail)this.close();else this.rows[this.pick]?.fn();
   }
 }
 close(){
   if(this.closing)return;
   if(this.detail||this.pending){this.goto(this.tab);return;}
   this.closing=true;
   this.scene.get('TitleScene').input.keyboard.resetKeys();this.scene.resume('TitleScene');this.scene.stop();
 }
}

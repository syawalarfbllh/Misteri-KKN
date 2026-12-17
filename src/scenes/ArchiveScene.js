import Phaser from 'phaser';
import {paths,hints,readArchive} from '../story/Archive.js';
import {medals,badges,chapter,lastGate,begin,reasons,sideRepository,latest} from '../story/Journey.js';
import {FINALS} from '../story/CaseFile.js';
import {icon} from '../story/Icons.js';
import {backdrop,mint,gold,label} from '../encounters/Arena.js';
import DifficultyManager from '../utils/DifficultyManager.js';
import AudioManager from '../utils/AudioManager.js';
import {isTouch} from '../ui/MobileShell.js';

const names=['Desa','Hutan','Candi'];
const ink=0x0c1824,dim='#abc2c8',trim=0x37525c;
const seals=['tape','clock','call','gate','hand'];
export default class ArchiveScene extends Phaser.Scene{
 constructor(){super('ArchiveScene');}
 create(){
   this.scene.bringToTop();this.closing=false;
   this.got=readArchive();this.earned=badges();this.touch=isTouch(this);
   this.titles=['Akhir   '+this.got.length+'/5','Lencana   '+this.earned.length+'/12','Ulang Bab','Perjalanan+'];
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
 goto(i){this.tab=(i+4)%4;this.pick=0;this.detail=null;this.pending=null;this.draw();}
 draw(){
   for(const el of this.nodes)el.destroy();
   this.nodes=[];this.rows=[];
   this.box(480,270,896,498,0x0a1620,0xa58152);
   this.txt(62,57,'Jejak Pulang',29,gold,true);
   this.txt(305,59,'ARSIP REGU    /    ALAS KERAMAT',13,mint);
   this.btn=this.link(822,58,148,42,this.detail||this.pending?'Kembali':this.touch?'Tutup':'Tutup   [Esc]',()=>this.close());
   this.titles.forEach((t,i)=>{
     const x=160+i*213;
     this.link(x,113,205,46,t,()=>this.goto(i),i===this.tab);
     if(i===this.tab)this.box(x,136,205,2,0xe7bb72,0xe7bb72);
   });
   if(this.pending)this.confirmPage();
   else if(this.tab===0)this.finals();
   else if(this.tab===1)this.medals();
   else if(this.tab===2)this.chapters();
   else this.plus();
   this.highlight(this.pick);
   const note=this.pending?'Progres tiga slot utama selalu terpisah.':
     this.touch?'Ketuk tab untuk berpindah. Arsip tersimpan di perangkat ini.':
     '←  →   Tab       ↑  ↓   Pilih       Enter   Buka       Esc   Kembali';
   this.txt(480,495,note,14,dim,false,true);
 }
 finals(){
   if(this.detail){
     const id=this.detail,i=paths.indexOf(id);
     this.art(145,252,seals[i],3.7);
     this.txt(221,195,'REKAMAN  0'+(i+1)+'    /    PENUTUP',14,mint);
     this.txt(221,236,FINALS[id][0],28,gold,true);
     this.txt(221,301,reasons[id],18).setWordWrapWidth(627).setLineSpacing(5);
     this.box(480,406,796,85,0x172e38);
     this.txt(480,405,hints[id],17,mint,true,true);
     return;
   }
   const last=latest();
   paths.forEach((id,i)=>{
     const seen=this.got.includes(id),y=182+63*i;
     const r=this.box(480,y,836,55,seen?0x1a3536:0x101f2b);
     if(seen)this.art(102,y,seals[i],1.5);else this.txt(102,y,'?',23,dim,true,true);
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

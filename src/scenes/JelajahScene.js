import {paper,ink,rust,type,face} from "../ui/Notebook.js";
import {Panel} from "./WarungScene.js";
import {W,H,DIR,X,Y,makeMap,pathTo,taxicab,locations,paths,talents,PanelGame} from "../story/Lintasan.js";
import {terrain} from "../world/Rantau.js";
import {prefs} from "../ui/Preferences.js";
import {readAlbum,albumArt,addPhoto,addStamp,stamps} from "../story/Album.js";
import {GOODS,NAMES} from "../survival/Supplies.js";
import DifficultyManager from "../utils/DifficultyManager.js";
import AudioManager from "../utils/AudioManager.js";

const unit=48,cx=476,cy=278,gold='#ffdb93',ivory='#fff5da',mint='#87f2cf',muted='#c0cfda',rose='#ffa28a';
const keymap={ArrowRight:1,ArrowLeft:-1,ArrowUp:-W,ArrowDown:W,KeyD:1,KeyA:-1,KeyW:-W,KeyS:W};
const ping=(hz=538)=>AudioManager.playTone(hz,'sine',.21,.13,.001,hz*1.35);
const album=readAlbum;
const concept=['Hidupkan jalur listrik','Atur pintu air','Kenali rekaman asli','Cari dua tanda yang sama','Samakan ukiran','Absen regu'];
const risks=['Kabel menyala','Air deras','Alarm studio','Kabut merah','Mata penjaga','Gema merah'];
const benefit=['Tahan satu sergapan.','Isi ulang Kilat saat ini juga.','Lindungi diri selama 24 detik.','Melangkah lebih cepat selama 40 detik.','Redakan semua bahaya selama 30 detik.','Tahan dua sergapan.'];
const hints=[
 'Kabel yang memercik merah berbahaya. Lewati saat biru atau gunakan Kilat.',
 'Air naik bergantian. Tunggu tanda biru sebelum menyeberang atau gunakan Kilat.',
 'Alarm peka pada suara. Ketuk satu petak untuk mengendap lewat alarm, atau pakai Kilat.',
 'Sinta ikut berjalan. Tembus kabut saat biru atau gunakan Kilat untuk melindungi kalian.',
 'Hindari mata merah. Saat kelopak menutup, kamu bisa lewat. Kilat juga bisa menutupnya.',
 'Suara keenam mengejar dari belakang. Terus bergerak atau gunakan Kilat untuk mengusirnya.'
];
const set=(o,t)=>{if(o.text!==String(t))o.setText(t)};
export default class JelajahScene extends Panel{
 constructor(){super('JelajahScene')}
 create(){
  this.scene.bringToTop();this.host=this.scene.get('GameScene');
  // The exploration map is opaque. Pause alone would still paint the chapter underneath.
  const field=this.host,shown=field.sys.isVisible();field.sys.setVisible(false);
  this.events.once("shutdown",()=>{if(shown)field.sys.setVisible(true)});
  this.route=this.host.quest.seals;
  this.id=this.route.tripId;this.t=this.host.quest.memory.trip;this.loc=locations[this.id];
  this.prefix=this.host.player.skinPrefix;this.touch=this.host.touchControls.enabled;
  this.closing=false;this.elapsed=0;this.pad=[];this.walk=[];this.currentDir=0;
  this.puzzle=null;this.modal='';this.cool=0;this.immune=0;this.quick=0;
  this.frozen=0;this.flash=0;this.delay=0;
  const t=this.t;
  if(!t.seed)t.seed=1+Math.floor(Math.random()*2147483645);
  if(t.id!==this.id||!t.used){t.id=this.id;t.area=0;t.point=0;t.used=true;t.dark=false;t.shields=this.baseShield()}
  this.world=this.add.container(0,0);
  this.ui=this.add.container(0,0);
  this.content=this.add.container(0,0).setDepth(20);
  this.input.keyboard.on('keydown',this.keyboard,this);this.input.keyboard.on('keyup',this.release,this);
  this.input.on('pointerdown',this.pressWorld,this);
  this.blur=()=>{if(!this.modal&&!this.closing)this.pauseTrip()};
  this.game.events.on('blur',this.blur);
  this.events.once('shutdown',()=>{
   this.input.keyboard.off('keydown',this.keyboard,this);this.input.keyboard.off('keyup',this.release,this);
   this.input.off('pointerdown',this.pressWorld,this);this.game.events.off('blur',this.blur);
   this.world?.removeAll(true);if(this.textures.exists('dusun-trip'))this.textures.remove('dusun-trip');
  });
  this.setArea();this.intro();this.save();
 }
 rank(i){return this.t.perks.filter(n=>n===i).length}
 baseShield(){return (DifficultyManager.current==='easy'?2:1)+this.rank(1)}
 save(){this.host.saveProgress()}
 get exit(){return this.t.point>=5}
 get dest(){return this.search?this.map.photo:this.map.stops[Math.min(5,this.t.point+1)]}
 get collected(){return this.t.photos.includes(this.part)}
 get task(){return this.search?'Ambil foto kenangan':this.exit?'Ke pintu keluar':this.row[[1,3,4,5,6][this.t.point]]}
 setArea(){
  this.world.removeAll(true);this.ui.removeAll(true);this.currentDir=0;this.failAt=0;this.actionText=null;this.miniPart=-1;
  this.part=this.id*2+this.t.area;this.row=paths[this.part];
  this.map=makeMap(this.t.seed,this.part);
  this.search=false;this.tread=0;this.facing=false;this.travelled=[];this.pad=[];this.walk=[];
  const texture=terrain(this,this.map,this.part,this.t.seed);
  const add=o=>{this.world.add(o);return o};
  add(this.add.rectangle(480,270,960,540,0x08151e));
  this.ground=add(this.add.image(0,0,texture).setOrigin(0).setDisplaySize(W*unit,H*unit));
  this.below=add(this.add.graphics());this.silhouette=add(this.add.ellipse(cx,cy+12,37,12,0x07111d,.63));
  this.follower=add(this.add.image(cx,cy,'sinta').setVisible(false));
  this.actor=add(this.add.image(cx,cy,this.prefix+'stand').setOrigin(.5,.78));
  this.pursuer=add(this.add.image(0,0,'ghost').setVisible(false));
  this.front=add(this.add.graphics());
  this.fog=add(this.add.graphics());
  this.targetText=add(this.add.text(0,0,'',{fontSize:'16px',fontFamily:'Arial',fontStyle:'bold',backgroundColor:'#14232d',color:gold,padding:{x:9,y:5}}).setOrigin(.5,1));
  this.resetPosition();this.hud();this.draw();
 }
 resetPosition(){
  this.pos=this.map.stops[this.t.point];this.px=X(this.pos);this.py=Y(this.pos);this.next=null;this.phase=0;
  this.walk=[];this.travelled=[];this.echo=-1;this.chase=0;this.syncPath();
 }
 syncPath(){
  this.line=pathTo(this.map.floor,this.pos,this.dest);
  if(this.actionText)set(this.actionText,this.task);
 }
 hud(){
  const add=o=>{this.ui.add(o);return o};
  const box=(x,y,w,h,edge=0x44626a,c=0x091822)=>add(this.add.rectangle(x,y,w,h,c,.97).setStrokeStyle(1,edge));
  const txt=(x,y,msg,n,col=ivory,ax=.5,bold=false)=>add(this.add.text(x,y,msg,{fontFamily:'Arial,sans-serif',fontSize:n+'px',fontStyle:bold?'bold':'normal',color:col}).setOrigin(ax,.5));
  this.areas=[];
  const button=(x,y,w,h,msg,f,em=false)=>{
   box(x,y,w,h,em?0xf5d17e:0x576456,em?0xffd374:0x1b3028);
   this.areas.push({x,y,w,h,f});return txt(x,y,msg,17,em?'#211e17':ivory,.5,true)
  };
  box(480,32,964,68,0x786444,0x161e19);
  box(480,498,964,90,0x4e5848,0x121b18);
  const zoneLabel=txt(23,19,this.loc[0]+'    '+(this.t.area+1)+'/2'+(this.t.dark?'   (gelap)':''),15,'#ffda83',0,true);
  const streetLabel=txt(22,44,this.row[0],21,ivory,0,true);
  for(const item of [zoneLabel,streetLabel])item.setScale(Math.min(1,222/item.width));
  add(paper(this,260,2,416,72));
  add(this.add.rectangle(311,7,62,10,0xc5af7b,.88).setAngle(-6));
  this.goalText=txt(281,24,'',15,rust,0,true);
  this.actionText=txt(280,49,this.task,22,ink,0,true);
  this.guardText=txt(745,34,'',16,'#f4e9c7',.5,true);
  button(880,33,124,45,this.touch?'Jeda':'Jeda   Esc',()=>this.pauseTrip());
  this.mapBack=box(858,154,172,143,0xd4bf8e,0x15201b);
  this.mini=add(this.add.graphics());
  this.countText=txt(858,209,'',14,ivory);
  this.followText=button(121,496,205,55,this.touch?'Ikuti jejak':'Ikuti jejak   [F]',()=>this.follow(),true);
  this.albumText=button(309,496,148,55,'Foto',()=>this.toPhoto());
  this.flashText=button(851,496,180,55,'Kilat',()=>this.fire());
  this.toast=txt(572,496,'',17,ivory,.5,true);
  this.toast.setWordWrapWidth(347).setAlign('center');
  this.toastEnd=0;this.note='';
 }
 say(line,ms=3300){this.note=line;this.toastEnd=this.elapsed+ms}
 pressWorld(p){
  if(this.modal||this.closing||this.time.now<this.delay)return;
  for(const b of this.areas)if(Math.abs(p.x-b.x)<=b.w/2&&Math.abs(p.y-b.y)<=b.h/2){b.f();return}
  if(p.y>=82&&p.y<228&&(this.shiftMap?p.x<192:p.x>766)){this.pauseTrip();return}
  if(p.y<=71||p.y>452)return;
  const x=Math.round(this.px+(p.x-this.actor.x)/unit),y=Math.round(this.py+(p.y-this.actor.y)/unit);
  if(x<0||y<0||x>=W||y>=H)return;
  const target=x+y*W;
  const from=this.next??this.pos;
  const options=[target,...DIR.map(d=>target+d)].filter(n=>this.map.floor[n]);
  for(const n of options){
   const path=pathTo(this.map.floor,from,n);
   if(path.length&&path.length<=15){this.walk=path;return}
  }
  this.say('Pilih jalan yang lebih dekat atau tekan Ikuti jejak.',2000);
 }
 follow(){
  const a=pathTo(this.map.floor,this.next??this.pos,this.dest);
  this.walk=a.slice(0,this.t.dark?6:9);
 }
 toPhoto(){
  if(this.collected)return this.showPhoto();
  this.search=!this.search;this.walk=[];if(this.exit&&!this.search)return this.finishArea();this.syncPath();
  this.say(this.search?'Ikuti panah hijau. Pilih Ke misi untuk kembali.':'Ikuti jejak emas ke tujuan.');
 }
 fire(){
  if(this.cool>0){this.say('Kilat sedang terisi. Tunggu tanda biru untuk lewat.',1800);return}
  const perfect=this.map.encounters.some(e=>taxicab(e.p,this.pos)<=2&&this.unsafe(e));
  this.flash=prefs.reduced?0:580;this.immune=Math.max(3900,this.immune);this.cool=(9500-this.rank(0)*1200)*(perfect ? .64 : 1);this.chase=0;this.echo=-1;this.travelled=[];
  ping(perfect?885:660);this.say(perfect?'Pas! Kilat terisi 36% lebih cepat.':'Kilat aktif. Aman selama hampir 4 detik.',1550)
 }
 keyboard(e){
  if(this.closing||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
  if(this.modal){
   if(e.code==='KeyH'&&this.modal==='puzzle')return this.hint();
   return super.keyboard(e);
  }
  if(e.code==='Escape'||e.code==='KeyJ')return this.pauseTrip();
  if(e.code==='Space'||e.code==='KeyE')return this.fire();
  if(e.code==='KeyF')return this.follow();
  if(e.code==='KeyP')return this.toPhoto();
  const dir=keymap[e.code];if(dir){this.walk=[];this.pad=this.pad.filter(d=>d!==dir);this.pad.push(dir);this.currentDir=dir}
 }
 release(e){this.pad=this.pad.filter(d=>d!==keymap[e.code])}
 overlay(mode,label,name,back,txt){
  this.pad=[];this.currentDir=0;this.walk=[];this.modal=mode;
  this.page(label,name,back,txt);
  this.content.addAt(this.add.rectangle(480,270,960,540,0x171c17,.86),0);
 }
 resumePlay(){
  this.content.removeAll(true);this.modal='';this.delay=this.time.now+130;this.pad=[];this.walk=[];this.currentDir=0;
  if(this.exit&&!this.search)return this.finishArea();
  this.syncPath();this.draw()
 }
 intro(){
  if(this.exit)return this.finishArea();
  const t=this.t,second=t.area===1;
  this.overlay('intro','Penelusuran di '+this.loc[0],this.row[0],()=>this.leave(),'Ke jalur utama');
  const [key,frame]=[['prolog','dimas'],['warga','wiryo'],['warga','laras'],['prolog','sinta'],['prolog','bayu'],['prolog','naya']][this.id];
  this.snapshot(198,237,260,key,frame,this.loc[1],'Pesan lewat radio');
  this.text(196,456,'Bagian '+(t.area+1)+' dari 2',17,mint,true,.5,300);
  this.box(131,481,124,6,0x315c47);this.box(264,481,124,6,t.area?0x315c47:0xb5a47d);
  const caption=second?['Suara dari jendela mulai terdengar. Tinggal hidupkan genset di bengkel.','Aku lihat mereka di seberang. Pasang tali supaya mereka bisa menyeberang.','Ini gudangnya. Cari pita yang ada suara hujannya, ya.','Aku ikut ke pulau. Kita cari tanda dari tas Naya.','Foto jamnya ketemu. Kita bersihkan dulu.','Tinggal satu serambi lagi. Aku masih dengar ada yang ikut menjawab.'][this.id]:this.loc[2];
  this.paragraph(395,106,516,112,'“'+caption+'”',20);
  this.box(655,220,518,1,0xb6a482);
  this.text(396,245,t.point?'Lanjutkan dari sini':'Mulai dari sini',16,gold,true);
  this.text(394,279,this.task,26,ink,true,0,510,true);
  const help=t.dark?'Di jalur gelap, gema mengejarmu. Tekan Kilat jika sudah dekat.':hints[this.id];
  const teach=this.touch?'Ketuk “Ikuti jejak” untuk berjalan ke arah panah emas.':'Tekan F untuk mengikuti panah emas, atau gunakan tombol arah.';
  const tips=this.put(this.add.graphics());
  tips.fillStyle(0x795321).fillCircle(410,329,16).lineStyle(2.5,0xffdf8e);
  tips.lineBetween(402,329,418,329).lineBetween(418,329,411,322).lineBetween(418,329,411,336);
  tips.fillStyle(0x9a412e).fillCircle(410,392,16).fillStyle(0xffedc8)
    .fillTriangle(414,380,402,394,414,393).fillTriangle(418,390,406,404,407,390);
  this.paragraph(441,308,463,55,teach,18);
  this.paragraph(441,368,463,62,help,17);
  this.button(572,466,351,58,t.point?'Lanjutkan pencarian':'Masuk '+this.row[0],()=>this.resumePlay(),true);
  this.button(841,466,145,58,'Buka tas',()=>this.supplies(true));
  this.enter=this.actions[0][1];
 }
 pauseTrip(){
  this.overlay('pause',this.loc[0].toUpperCase()+'    /    PENELUSURAN DIJEDA',this.row[0]+'   ·   '+this.t.point+'/5 selesai',()=>this.resumePlay(),'Lanjutkan');
  this.mapLarge();
  this.text(544,113,this.task,22,gold,true,0,363,true);
  this.paragraph(545,148,368,105,hints[this.id]+' Foto hijau memberi satu tameng.',17);
  this.paragraph(545,258,365,75,'Kilat '+this.rank(0)+'   •   Pelindung '+this.rank(1)+'   •   Langkah '+this.rank(2)+'\nTersimpan di penanda terakhir.',15,mint);
  this.button(728,350,366,46,'Lanjutkan perjalanan',()=>this.resumePlay(),true);
  this.button(728,408,366,46,'Pakai bekal',()=>this.supplies(false));
  this.button(728,466,366,46,'Kembali ke pilar',()=>this.leave());
  this.enter=this.actions[0][1];
 }
 mapLarge(){
  this.box(275,282,467,365,0x0c1c26,0x516566);
  const m=this.put(this.add.graphics());this.drawMap(m,56,118,7.42,true);
  for(const [x,c,n] of [[74,0xffffff,'Kamu'],[210,0xf0b957,'Misi'],[342,0x2a9872,'Foto']]){
    this.put(this.add.circle(x,490,7,c).setStrokeStyle(1,0x765838));this.text(x+15,490,n,16,ink,true);
  }
 }
 supplies(intro){
  const back=()=>intro?this.intro():this.pauseTrip();
  this.overlay('stock','TAS RANGGA   /   KHUSUS PENELUSURAN','Pakai satu bekal',back);
  this.paragraph(42,94,861,60,'Efek di sini berlaku selama penelusuran. Kamu bisa meracik lagi dengan kembali ke pilar lalu membuka Peta → Warung.',17,muted);
  GOODS.forEach((k,i)=>{
   const x=42+442*(i%2),y=158+118*Math.floor(i/2),count=this.host.pack.state.bag[k];
   this.text(x,y+5,benefit[i],16,mint,false,0,418);
   this.button(x+213,y+52,426,54,NAMES[k]+'   × '+count,()=>{
    if(!this.host.pack.state.bag[k]||i===1&&!this.cool||[0,5].includes(i)&&this.t.shields>=9){
      this.subtext.setText(!count?'Stok kosong. Racik di warung Bu Ratih.':i===1?'Kilat sudah terisi penuh.':'Pelindung masih penuh.');return
    }
    this.host.pack.state.bag[k]--;
    if(i===0||i===5)this.t.shields=Math.min(10,this.t.shields+(i===5?2:1));
    if(i===1)this.cool=0;
    if(i===2)this.immune+=24000;
    if(i===3)this.quick+=40000;
    if(i===4)this.frozen+=30000;
    this.host.pack.refresh();this.save();this.say(NAMES[k]+' terpakai. '+benefit[i]);this.resumePlay()
   },count>0,false,k);
  });
  this.subtext=this.text(480,514,'Setiap pemakaian mengurangi stok di tas.',16,gold,false,.5);
 }
 showPhoto(){
  this.overlay('photo','ALBUM KKN   /   '+album().length+' DARI 12 FOTO',this.row[0],()=>this.resumePlay(),'Tutup');
  const [key,frame]=albumArt[this.part];this.box(480,217,692,235,0xffefdb);this.photo(480,215,678,224,key,frame);
  this.paragraph(148,355,676,72,this.row[7],19);
  this.text(150,470,'Foto tersimpan di Jejak Pulang',17,mint,true);
  this.button(731,468,278,51,'Lanjutkan',()=>this.resumePlay(),true);this.enter=this.actions[0][1];
 }
 arrive(){
  const t=this.t;
  if(!this.collected&&this.pos===this.map.photo){
   t.photos.push(this.part);t.shields=Math.min(10,t.shields+1);
   addPhoto(this.part);
   this.search=false;this.save();ping(720);this.showPhoto();return
  }
  if(!this.search&&this.pos===this.dest&&!this.exit){
   if(t.point===1||t.point===3){
    this.puzzle=new PanelGame(this.id,this.part,t.point+1,t.seed);
    this.replayCue();this.panel();return
   }
   this.stamp();return
  }
  this.syncPath()
 }
 stamp(){
  this.puzzle=null;this.t.point++;this.failAt=0;this.immune=Math.max(1900,this.immune);this.cool=0;
  this.travelled=[];this.echo=-1;this.walk=[];this.pad=[];this.currentDir=0;
  this.syncPath();this.save();ping(614);
  if(this.exit)return this.finishArea();
  this.say(this.t.point===1?this.row[2]:this.t.point===3?'Sudah dibawa. '+this.task+'.':'Berhasil! Jejak tersimpan.',this.t.point===1?5400:2600);
  this.resumePlay()
 }
 finishArea(){
  const last=this.t.area===1;
  if(last&&this.t.dark)addStamp(this.id);
  this.overlay('reward',this.loc[0]+'   /   '+this.row[0],last?'Semua tugas selesai':'Pilih jalan ke area kedua',()=>this.leave(),'Ke pilar');
  this.paragraph(50,104,864,94,last?this.loc[1]+'   ·   “'+this.loc[3]+'”':'Sekarang kita bisa ke '+paths[this.part+1][0]+'. Mau lewat jalan yang mana?',22);
  if(last){
   if(this.id===5){
    this.box(480,309,804,182,0x152f38,0x6ca59b);
    this.text(480,264,'Regu sudah lengkap',26,gold,true,.5,745,true);
    this.text(480,305,'Fokus +1 saat menghadapi Penjaga Kutukan.',18,mint,false,.5);
    this.button(480,362,398,48,'Lanjut ke pelita terakhir',()=>this.reward(-1),true);
    this.enter=this.actions[0][1];
   }else{
   this.text(49,223,'Pilih satu kemampuan untuk perjalanan berikutnya',15,mint,true);
   talents.forEach(([label,tip],i)=>{
    const n=this.rank(i);const x=185+i*294;
    this.box(x,340,271,170,0x142c37,0x50706f);
    this.text(x,285,label+'  ·  '+n+'/3',21,gold,true,.5,251,true);
    this.paragraph(x-115,311,238,54,tip,16,muted);
    if(n<3)this.button(x,392,240,44,'Pilih '+label,()=>this.reward(i),true);
    else this.text(x,392,'Maksimal',17,mint,true,.5);
   });
   }
  }else{
   const next=dark=>{
    this.t.area=1;this.t.point=0;this.t.dark=dark;
    this.t.shields=Math.min(10,Math.max(this.baseShield(),this.t.shields)+(dark?0:1));
    this.cool=0;this.save();this.setArea();this.intro()
   };
   for(const i of [0,1]){
    const x=261+i*435;
    this.box(x,308,416,215,i?0x27222e:0x132c34,i?0x92666a:0x476868);
    this.text(x,236,i?'Jalur gelap':'Jalur terang',25,i?rose:mint,true,.5,370,true);
    this.paragraph(x-177,265,354,86,i?'Gema akan mengejarmu dalam kabut. Sampai di tujuan untuk mendapat stempel album.':'Jalan terlihat jelas. Kamu juga mendapat satu tameng tambahan.',17,muted);
    this.button(x,379,368,48,i?'Tantang gema':'Lanjut lewat jalur terang',()=>next(!!i),!i);
   }
   this.enter=this.actions[0][1];
  }
  if(!this.collected)this.button(215,476,328,44,'Cari foto dulu   ·   Opsional',()=>{
   this.search=true;this.content.removeAll(true);this.modal='';this.delay=this.time.now+140;this.syncPath();this.draw()
  });
  this.text(900,479,(last&&this.t.dark?'Stempel diterima   ·   ':'')+'Album '+album().length+'/12    •    Stempel '+stamps().length+'/6',17,mint,true,1,365)
 }
 reward(i){
  if(this.closing||!this.exit||this.t.area!==1||this.t.cleared.includes(this.id)||this.rank(i)>=3)return;
  if(i>=0)this.t.perks.push(i);this.t.cleared.push(this.id);this.t.used=false;
  this.route.sync();this.host.quest.refresh();this.save();this.leave(true)
 }
 leave(win=false){
  if(this.closing)return;this.closing=true;
  const s=this.host;this.save();s.player.controls.clear();s.input.keyboard.resetKeys();
  if(win)this.scene.launch('SealScene');
  else{
    s.isPaused=false;s.touchControls.visible(true);s.interaction.lockout=320;s.hunt.protect(2000);
    s.exploration.notify('Progres tersimpan. Tekan AKSI atau E di pilar ini untuk melanjutkan.');
    this.scene.resume('GameScene')
  }
  this.scene.stop()
 }
 replayCue(){this.cueTime=0;this.sounded=-1}
 panel(){
  const g=this.puzzle;
  this.overlay('puzzle',this.row[0].toUpperCase()+'    /    TUJUAN '+(this.t.point+1)+' DARI 5',concept[this.id],()=>{this.resetPosition();this.puzzle=null;this.resumePlay()},'Ke penanda');
  this.paragraph(56,101,853,75,this.loc[4],19);
  this.box(480,214,854,81,0x142c38,0x51757a);
  this.readout=this.text(480,g.id<=1?198:214,g.clueText,this.id===4?29:22,gold,true,.5,817);
  if(g.id===1){
    this.box(480,232,606,12,0x324653);
    for(let i=0;i<15;i++)this.box(200+40*i,232,37,10,i<g.value?0x78d9e0:0x233541);
    this.box(180+40*g.target,232,4,26,0xffd272)
  }
  if(g.id===0){
    this.box(480,233,679,2,0x6a797b);
    g.value.forEach((v,i)=>{
      const x=480+(i-2)*170;
      if(v)this.put(this.add.circle(x,233,18,0xffc269,.15));
      this.put(this.add.circle(x,233,9,v?0xffd486:0x0b161c).setStrokeStyle(1,v?0xffeabc:0x668184));
    })
  }
  const n=g.buttons.length,space=Math.min(264,851/n);
  this.tiles=[];
  g.buttons.forEach((label,i)=>{
   const x=480+(i-(n-1)/2)*space,active=g.id===0&&g.value[i]||g.id===3&&(g.value[i]||g.open===i)||g.id===4&&g.value[i]===g.goal[i];
   this.button(x,319,space-10,82,label,()=>{g.press(i);if(g.solved)this.stamp();else this.panel()},active);
   if(g.id===4)this.content.list.at(-1).setFontSize(33);
   this.tiles.push(x);
  });
  this.feedback=this.text(480,397,g.note||'Butuh bantuan? Buka Petunjuk untuk melihat langkah berikutnya.',17,g.note?gold:muted,false,.5,838);
  this.button(221,466,331,49,this.touch?'Petunjuk':'Petunjuk   [H]',()=>this.hint());
  if(g.id===2)this.button(738,466,329,49,'Putar ulang',()=>{this.replayCue();this.panel()});
  this.cueBar=this.box(-60,352,86,5,0x83ecd6);
 }
 hint(){
  const i=this.puzzle.suggest();
  this.feedback.setText('Coba tombol '+(i+1)+' dari kiri.');this.cueBar.x=this.tiles[i];
  if(this.id===2){this.cueTime=99999;set(this.readout,this.puzzle.clueText)}
 }
 drawMap(g,ox,oy,k,big=false){
  g.clear();const floor=this.map.floor;
  const at=(p,c,r)=>g.fillStyle(c).fillCircle(ox+X(p)*k,oy+Y(p)*k,r);
  if(big){
   for(let p=0;p<floor.length;p++)if(floor[p])g.fillStyle(0x435e67).fillRect(ox+X(p)*k-k*.5,oy+Y(p)*k-k*.5,k+.3,k+.3);
   for(const e of this.map.encounters)at(e.p,0xfa816a,2.7)
  }
  for(const p of this.line)at(p,this.search?0x7fdac0:0xefbc66,big?2.4:1.35);
  for(let i=0;i<this.map.stops.length;i++)at(this.map.stops[i],i<=this.t.point?0x71979a:0x536168,big?5:2.5);
  if(!this.collected)at(this.map.photo,0x6dffba,big?6:3.4);
  if(!this.exit)at(this.map.stops[this.t.point+1],0xffbe55,big?6:3.8);
  at(this.pos,0x091822,big?7:5);at(this.pos,0xffffff,big?5.5:3.6);
 }
 draw(){
  // Clamp the camera to the playable area and let Rangga walk to its edge.
  const dx=Math.max(960-(W-.5)*unit,Math.min(unit/2,476-unit*this.px));
  const dy=Math.max(454-(H-.5)*unit,Math.min(66+unit/2,278-unit*this.py));
  const atX=p=>dx+X(p)*unit,atY=p=>dy+Y(p)*unit;
  const cx=dx+unit*this.px,cy=dy+unit*this.py;
  this.actor.setPosition(cx,cy);this.silhouette.setPosition(cx,cy+12);
  this.shiftMap=cx>608&&cy<328;
  const mx=this.shiftMap?-756:0;
  this.mapBack.x=this.countText.x=858+mx;this.mini.x=mx;
  this.ground.setPosition(dx-unit/2,dy-unit/2);
  const below=this.below.clear(),front=this.front.clear(),wave=prefs.reduced?0:Math.sin(this.elapsed*.004);
  const col=this.search?0x8bffd7:0xffda81;
  if(this.miniPos!==this.pos||this.miniKey!==this.dest||this.miniPart!==this.part){
   this.drawMap(this.mini,787,91,2.44);this.miniPos=this.pos;this.miniKey=this.dest;this.miniPart=this.part;
  }
  for(let i=0;i<Math.min(14,this.line.length);i++){
   const p=this.line[i],x=atX(p),y=atY(p);
   const a=i?this.line[i-1]:this.pos,u=X(p)-X(a),v=Y(p)-Y(a);
   const x0=i?atX(a):cx,y0=i?atY(a):cy;
   below.lineStyle(3.6,0x15110d,.75).lineBetween(x0,y0,x,y);
   below.lineStyle(2,col,.74).lineBetween(x0,y0,x,y);
   // Arrows turn with the path and retain direction even without colour.
   if(i%2===0||this.line[i+1]-p!==p-a){
    for(const [w,tint] of [[6,0x201a17],[3.4,col]]){
      below.lineStyle(w,tint,.98);
      for(const k of [-1,1])below.lineBetween(x+4*u,y+4*v,x-4*u+6*v*k,y-4*v+6*u*k);
    }
   }
  }
  const drawMarker=(p,color,star)=>{
   const x=atX(p),y=atY(p);if(x<-65||y<-60||x>1020||y>610)return;
   below.fillStyle(color,.2).fillCircle(x,y,33+wave*2).fillStyle(0x11212a).fillCircle(x,y,20).lineStyle(2,color).strokeCircle(x,y,20);
   if(star){below.fillStyle(color).fillTriangle(x-10,y,x+10,y,x,y-13).fillTriangle(x-10,y,x+10,y,x,y+13)}
   else below.lineStyle(2,color).strokeRect(x-10,y-8,20,16).strokeCircle(x,y,5)
  };
  if(!this.exit&&!this.search)drawMarker(this.map.stops[this.t.point+1],0xffc567,true);
  if(!this.collected)drawMarker(this.map.photo,0x69fbbb,false);
  let target=this.dest,xx=atX(target),yy=atY(target);
  const marker=xx>100&&xx<848&&yy>130&&yy<456;
  this.targetText.setVisible(marker).setPosition(xx,yy-30);
  if(marker)set(this.targetText,this.task);
  for(const e of this.map.encounters){
   const x=atX(e.p),y=atY(e.p);
   if(x<-40||y<-40||x>1000||y>580)continue;
   const danger=this.unsafe(e),red=danger?0xff735f:0x70d6e5;
   below.fillStyle(red,.13).fillCircle(x,y,31+wave*3).fillStyle(0x091828,.95).fillCircle(x,y,21).lineStyle(2,red).strokeCircle(x,y,20);
   if(!danger){below.lineStyle(3,red).lineBetween(x-9,y,x-2,y+7).lineBetween(x-2,y+7,x+9,y-7);continue}
   if(e.type==='spirit'||e.type==='shadow'||e.type==='echo'){
    below.fillStyle(red).fillEllipse(x,y,29,14).fillStyle(0x141824).fillCircle(x,y,6).fillStyle(0xffebce).fillCircle(x,y-2,2)
   }else if(e.type==='spark')below.fillStyle(red).fillTriangle(x+4,y-15,x-10,y+2,x+3,y).fillTriangle(x-4,y+15,x+10,y-3,x-4,y-1);
   else for(let i=-1;i<=1;i++)below.lineStyle(2.5,red).lineBetween(x-10,y+7*i,x+10,y+7*i-3);
  }
  if(this.id===3&&(this.t.area||this.t.point)&&this.travelled.length){
   const s=this.travelled.at(-2)??this.travelled[0];this.follower.setVisible(true).setPosition(atX(s),atY(s)-9).setDisplaySize(39,39);
  }else this.follower.setVisible(false);
  this.pursuer.setVisible(this.echo>=0);
  if(this.echo>=0){
   const x=atX(this.echo),y=atY(this.echo);
   this.pursuer.setPosition(x,y-8+wave*3).setScale(58/this.pursuer.height).setTint(0xffab99);
   front.fillStyle(0xf8373a,.17).fillCircle(x,y,31).lineStyle(1.5,0xff8372,.7).strokeCircle(x,y,27);
  }
  const tx=this.prefix+(this.next!==null?'run_'+(1+(Math.floor(this.elapsed/103)%5)):'stand');
  if(this.actor.texture.key!==tx)this.actor.setTexture(tx);
  this.actor.setScale(58/this.actor.height).setFlipX(this.facing);
  if(this.t.dark){
   const fog=this.fog.clear(),reach=this.immune>0||this.frozen?394:152;
   for(let j=0;j<14;j++)fog.lineStyle(68,0x010916,Math.min(.88,.17+j*.125)).strokeCircle(cx,cy,reach+33+65*j);
  }
  if(this.immune>0||this.frozen>0)front.lineStyle(2,0x81e8d7,.8).strokeCircle(cx,cy-7,32+wave);
  if(this.flash>0)front.lineStyle(4,0xffe5ae,this.flash/650).strokeCircle(cx,cy,215-this.flash*.32);
  if(!prefs.reduced&&prefs.weather)for(let i=0;i<(this.game.picture.light?8:29);i++){
   const x=(i*613+30*Math.sin(this.elapsed*.0008+i))%960,y=(i*181+this.elapsed*.012)%540;
   front.fillStyle(this.id===4?0xfcd4ad:0xffdc74,.36+Math.sin(i+this.elapsed*.001)*.21).fillCircle(x,y,i%2?1:2)
  }
  set(this.guardText,'Tameng  '+this.t.shields);
  this.actionText.setScale(Math.min(1,372/this.actionText.width));
  const hop=this.line[0]-this.pos;
  const which=d=>d===1?'kanan':d===-1?'kiri':d===W?'bawah':d===-W?'atas':'';
  let remaining=1;
  while(remaining<this.line.length&&this.line[remaining]-this.line[remaining-1]===hop)remaining++;
  const turn=remaining<this.line.length?which(this.line[remaining]-this.line[remaining-1]):'';
  const way=this.line.length?remaining+' petak ke '+which(hop):'Di tujuan';
  set(this.goalText,(this.search?'Foto opsional':'Tugas '+Math.min(5,this.t.point+1)+' dari 5')+'    /    '+way);
  set(this.countText,'Perbesar peta');
  set(this.albumText,this.search?'Ke misi':this.collected?'Lihat foto':this.touch?'Cari foto':'Foto   [P]');
  set(this.flashText,this.cool?'Kilat   '+Math.ceil(this.cool/1000)+' dtk':this.touch?'Kilat':'Kilat   Spasi');
  const threat=this.map.encounters.find(e=>this.line.slice(0,3).includes(e.p)&&this.unsafe(e));
  let message=threat?(threat.type==='spirit'?'Penunggu':risks[this.id])+'! Tunggu biru atau tekan Kilat.':this.elapsed<this.toastEnd?this.note:
   this.immune||this.frozen?'Aman   ·   '+Math.ceil(Math.max(this.immune,this.frozen)/1000)+' dtk':this.quick?'Langkah cepat   ·   '+Math.ceil(this.quick/1000)+' dtk':this.echo>=0?'Gema mengikuti jejakmu. Gunakan Kilat.':this.touch?'Ketuk jalan untuk melangkah.':'Tombol arah atau klik jalan.';
  if(!threat&&this.elapsed>=this.toastEnd&&!this.immune&&!this.frozen&&!this.quick&&this.echo<0){
    message=this.walk.length||this.next!==null?(turn?'Lalu belok ke '+turn+'.':'Ikuti panah sampai tujuan.'):this.tread===0?(this.touch?'Ketuk Ikuti jejak untuk mulai.':'Tekan F untuk mulai berjalan.'):(this.touch?'Ketuk Ikuti jejak lagi atau pilih jalan.':'Tekan F lagi atau pakai tombol arah.');
  }
  if(threat)message=this.cool?'Berhenti dulu. Tunggu tanda biru.':(this.touch?'Ketuk Kilat untuk lewat dengan aman.':'Bahaya! Tekan Spasi untuk memakai Kilat.');
  if(this.cool)this.flashText.setColor('#bfcec3');
  else this.flashText.setColor(threat?'#ffcd68':'#fff3db');
  set(this.toast,message);
  this.toast.setScale(Math.min(1,69/this.toast.height));

  this.toast.setColor(threat?rose:ivory);
 }
 unsafe(e){
  if(this.immune||this.frozen)return false;
  if(e.type==='tide')return Math.floor((this.elapsed+180*Y(e.p))/1730)%2===0;
  const p=(this.elapsed+e.phase)%3900;
  return p<(DifficultyManager.current==='easy'?1450:DifficultyManager.current==='hard'||this.host.session.variant==='plus'?2550:1990);
 }
 hurt(){
  if(this.immune||this.frozen)return;
  this.immune=3400;this.travelled=[];this.echo=-1;ping(130);
  if(this.t.shields>0){this.t.shields--;this.say('Tameng menahan sergapan.',2200);this.save();return}
  this.t.faults++;this.failAt++;this.t.shields=this.baseShield()+Math.min(this.failAt,2);this.cool=0;this.save();this.resetPosition();
  this.say('Kembali ke penanda. Lewati bahaya saat biru atau pakai Kilat.',3500)
 }
 tickWalk(dt){
  if(this.next===null){
   const d=this.pad.at(-1)||this.currentDir;this.currentDir=0;
   const n=d?this.pos+d:this.walk.shift();
   if(n==null||!this.map.floor[n]||taxicab(n,this.pos)!==1)return;
   this.next=n;this.phase=0;this.sneak=!this.walk.length&&!this.pad.length;
   if(Math.abs(n-this.pos)===1)this.facing=n<this.pos;
  }
  this.phase+=dt*.0042*(1+.05*this.rank(2)+(this.quick ? .27 : 0));
  const progress=Math.min(1,this.phase);
  this.px=X(this.pos)+(X(this.next)-X(this.pos))*progress;
  this.py=Y(this.pos)+(Y(this.next)-Y(this.pos))*progress;
  if(this.phase>=1){
   this.travelled.push(this.pos);
   if(this.travelled.length>16)this.travelled.shift();
   this.pos=this.next;this.next=null;this.tread++;
   if(this.map.encounters.some(e=>e.p===this.pos&&this.unsafe(e)&&!(e.type==='sound'&&this.sneak))){this.hurt();if(this.pos===this.map.stops[this.t.point])return}
   this.arrive()
  }
 }
 update(time,dt){
  if(this.closing)return;
  dt=Math.min(80,dt);
  if(this.modal==='puzzle'&&this.id===2){
   const g=this.puzzle,i=Math.floor(this.cueTime/875);
   if(i<g.sequence.length){
    const n=g.sequence[i];if(this.sounded!==i){this.sounded=i;ping([245,355,490,680][n])}
    set(this.readout,(i+1)+' / '+g.sequence.length+'     ·     '+g.buttons[n]);
    this.cueBar.x=this.tiles[n]
   }else if(this.cueTime<90000){set(this.readout,g.clueText);this.cueBar.x=-70}
   this.cueTime+=dt
  }
  if(this.modal)return;
  this.elapsed+=dt;
  for(const key of ['immune','flash','cool','frozen','quick'])this[key]=Math.max(0,this[key]-dt);
  if((this.id===5||this.t.dark)&&!this.frozen&&!this.immune&&this.travelled.length>=8){
   if(this.echo<0)this.echo=this.travelled.at(-8);
   this.chase+=dt;
   if(this.chase>(this.t.dark?310:340)){
    this.chase=0;const path=pathTo(this.map.floor,this.echo,this.pos);
    this.echo=path[0]??this.pos;
    if(this.echo===this.pos)this.hurt()
   }
  }
  this.tickWalk(dt);
  if(!this.modal)this.draw();
 }
}


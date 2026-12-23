import {paper,ink,rust,face,type} from "../ui/Notebook.js";
import {prefs} from "../ui/Preferences.js";
import Phaser from "../../vendor/phaser-adapter.js";
import {RAW,GOODS,NAMES,RECIPES,named,limit,craft,equip,REQUESTS} from "../survival/Supplies.js";
import {keyOf} from "../survival/FieldArt.js";
import AudioManager from "../utils/AudioManager.js";

const cream='#fff3df',mint='#99e7c9',muted='#b8ced1',gold='#ffda90';
const witnesses={
 wiryo:{name:'Pak Wiryo',job:'Penjaga gardu',title:'Empat menit yang sama',
   line:'“Dulu anak saya pernah ketinggalan di hutan. Tiap lonceng jam enam bunyi, jam di gardu balik ke 17.56. Baru berhenti setelah kami jemput dia.”',
   ask:'Kenapa sore ini terulang?',answers:['Ada yang tertinggal.','Baterai jamnya habis.'],correct:0,
   tip:'Ingat, jam kembali normal saat anak Pak Wiryo pulang.',
   next:'“Dimas bilang radionya putus-putus. Nyalakan pemancar di kebun tebu. Nanti kalau dia sudah di jendela, ulangi sandinya.”',
   request:'Aku masih harus jaga sampai pagi. Ada wedang buat menghangatkan badan?'},
 laras:{name:'Laras',job:'Penyiar radio desa',title:'Satu kata yang hilang',
   line:'“Ga, ini salinan siaran tadi sore. Coba dengar.”\n\nKaset  ·  “Nay, kamu jangan ke rumah tua sendiri, ya.”\nRadio  ·  “Nay, kamu ke rumah tua sendiri, ya.”',
   ask:'Kata apa yang hilang di radio?',answers:['Sendiri','Jangan','Kamu'],correct:1,
   tip:'Dengarkan lagi bagian setelah kata “kamu”.',
   next:'“Pantas Naya pergi. Ada yang motong rekamanmu. Coba panggil dia dari radio di depan rumah tua. Siapa tahu Dimas sudah berhasil buka jendelanya.”',
   request:'Studio masih harus buka malam ini. Boleh minta rajah buat jaga-jaga?'},
 sari:{name:'Mbah Sari',job:'Penjaga gerbang candi',title:'Absen sebelum pulang',
   line:'“Dengar itu, Nak. Dari tadi cuma bisa bilang ‘Rangga’. Dulu kami selalu absen sebelum pulang. Yang asli bisa menyebut semua nama sekaligus. Gema itu cuma bisa meniru satu.”',
   ask:'Bagaimana cara menguji suara itu?',answers:['Suruh panggil aku lagi.','Minta sebut kelima nama.'],correct:1,
   tip:'Satu nama bisa ditiru. Coba ingat kebiasaan warga saat pulang.',
   next:'“Turunkan dulu jembatan di kanan. Nyalakan pelita supaya Naya bisa melihat jalan ke gerbang. Nanti beri dia tanda, ya.”',
   request:'Masih ada bekas kutukan di pintu candi. Punya air ruwat untuk membersihkannya?'}
};
const orders=['','wedang','rajah','ruwat'];
const hosts=['','wiryo','laras','sari'];

export class Panel extends Phaser.Scene{
 snapshot(x,y,size,texture,frame,name,desc){
  const h=size+79,mid=y+29;
  this.put(this.add.rectangle(x+2,mid+3,size+20,h,0x30180b,.22).setAngle(-1.5));
  this.put(this.add.rectangle(x,mid,size+20,h,0xfffcf0).setAngle(-1.5));
  this.photo(x,y,size,size,texture,frame).setAngle(-1.5);
  this.put(this.add.rectangle(x-6,y-size/2-2,94,21,0xb9a578,.75).setAngle(-7));
  this.text(x,y+size/2+20,name,22,ink,true,.5,size,true);
  this.text(x,y+size/2+47,desc,15,muted,true,.5,size);
 }
 initPanel(){
  this.closing=false;
  this.add.image(480,270,'boot_cover').setDisplaySize(960,540);
  this.add.rectangle(480,270,960,540,0x04111c,.91);
  this.content=this.add.container(0,0);
  this.input.keyboard.on('keydown',this.keyboard,this);
  this.events.once('shutdown',()=>this.input.keyboard.off('keydown',this.keyboard,this));
 }
 keyboard(e){
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||this.closing)return;
  if(e.code==='Escape')return this.back();
  const index=Number(e.code.replace(/^(Digit|Numpad)/,''))-1;
  if(Number.isInteger(index))this.actions[index]?.[1]();
  if(e.code==='Enter'&&this.enter)this.enter();
 }
 page(section,title,back,backLabel='‹  Kembali'){
  this.needle=null;this.content.removeAll(true);this.actions=[];this.enter=null;this.back=back;this.backLabel=backLabel;
  this.heading=title;this.message='';
  this.book=['WarungScene','JelajahScene'].includes(this.sys.settings.key);
  if(this.book){
    this.put(paper(this,6,4,948,532,true));
    this.box(480,81,879,1,0x998767);
    this.box(43,43,5,44,0x9f4633);
    this.text(59,29,section,14,gold,true,0,684);
    this.text(58,56,title,26,cream,true,0,680,true);
  }else{
    this.box(480,76,886,1,0x545750);
    this.text(38,22,section,13,gold,true,0,685);
    this.text(37,49,title,28,cream,true,0,685,true);
  }
  this.button(843,40,160,40,backLabel,back,false,true);
 }
 reader(){return {title:this.heading,message:this.message,actions:[...this.actions,[this.backLabel,this.back]]}}
 put(o){this.content.add(o);return o}
 color(c){
  if(!this.book)return c;
  if(['#ffdb93','#ffda90','#ffa28a','#ffc29c'].includes(c))return rust;
  if(['#87f2cf','#99e7c9','#c0cfda','#b8ced1'].includes(c))return '#265744';
  return c==='#fff6e0'?c:ink;
 }
 box(x,y,w,h,c,line){
  if(this.book&&w>20&&h>40&&![0x0c1c26,0xfff6df,0x284a3b,0xdccca6].includes(c)){
   c=0xe4d6b4;line=0xbeab83;
  }
  const b=this.put(this.add.rectangle(x,y,w,h,c));
  if(line)b.setStrokeStyle(1,line);return b
 }
 text(x,y,str,size=17,color=cream,bold=false,ax=0,max=860,serif=false){
  color=this.color(color);
  const t=this.put(this.add.text(x,y,str,{fontFamily:this.book?(serif?face:type):serif?'Georgia,serif':'Arial,"DejaVu Sans",sans-serif',fontSize:size+'px',fontStyle:bold?'bold':'normal',color}).setOrigin(ax,.5));
  return t.setScale(Math.min(1,max/Math.max(1,t.width)))
 }
 paragraph(x,y,w,h,str,sz=19,color=cream){
  color=this.color(color);
  const t=this.put(this.add.text(x,y,str,{fontFamily:'Arial,"DejaVu Sans",sans-serif',fontSize:sz+'px',wordWrap:{width:w},lineSpacing:5,color}));
  while(t.height>h&&sz>13)t.setFontSize(--sz);
  this.message+=str+'\n';return t;
 }
 photo(x,y,w,h,texture,frame){
  const o=this.put(this.add.image(x,y,texture,frame));o.setScale(Math.min(w/o.width,h/o.height));return o;
 }
 button(x,y,w,h,label,fn,main=false,back=false,icon=null){
  const n=this.actions.length+1;
  const go=()=>{if(this.closing)return;AudioManager.playButtonClick();fn()};
  if(!back)this.actions.push([label,go]);
  if(this.book){
   const b=this.put(this.add.rectangle(x,y,w,h,main?0x284a3b:0xe2d3ae,main?1:.96)).setStrokeStyle(1,main?0x244335:0xbba883);
   b.setInteractive({useHandCursor:true}).on('pointerdown',go).on('pointerover',()=>b.setFillStyle(main?0x35634d:0xf5d387)).on('pointerout',()=>b.setFillStyle(main?0x284a3b:0xe2d3ae));
   if(!back){
    this.put(this.add.circle(x-w/2+21,y,12,main?0xf5e9cd:0xbca77b));
    this.text(x-w/2+21,y,''+n,14,ink,true,.5,20);
   }
   if(icon)this.photo(x-w/2+52,y,31,31,keyOf(icon));
   this.text(x+(icon?31:back?0:13),y,label,back?16:18,main?'#fff6e0':ink,true,.5,w-(icon?78:back?13:48));
   return;
  }
  const outline=main?0xffe4a5:0x4c6772;
  const b=this.box(x,y,w,h,main?0xf1c47f:0x132d3a,outline);
  b.setInteractive({useHandCursor:true}).on('pointerdown',go).on('pointerover',()=>b.setStrokeStyle(2,0xffdb92)).on('pointerout',()=>b.setStrokeStyle(1,outline));
  if(!back)this.text(x-w/2+16,y,''+n,13,main?'#79532a':mint,true,.5,20);
  if(icon)this.photo(x-w/2+44,y,31,31,keyOf(icon));
  this.text(x+(icon?27:back?0:7),y,label,17,main?'#152634':cream,true,.5,w-(icon?76:back?18:40));
 }
}

export default class WarungScene extends Panel{
 constructor(){super('WarungScene')}
 create({site}){
  this.scene.bringToTop();this.host=this.scene.get('GameScene');this.q=this.host.quest;
  this.level=this.q.level;this.v=this.q.memory.village;this.bag=this.q.world.state.survival;this.site=site;
  this.order=orders[this.level];this.npc=witnesses[site];this.initPanel();
  if(site==='warung')this.shop();else if(this.v[site])this.result();else this.ask();
 }
 save(){this.host.pack.refresh();this.host.saveProgress()}
 close(){
  if(this.closing)return;this.closing=true;
  if(this.site==='warung'&&this.q.target==='warung')this.q.act('warung','visit');
  const s=this.host;s.player.controls.clear();s.interaction.lockout=280;s.input.keyboard.resetKeys();
  s.isPaused=false;s.touchControls.visible(true);s.hunt.protect(1600);s.saveProgress();
  this.scene.resume('GameScene');this.scene.stop();
 }
 portrait(title,back=()=>this.close()){
  const a=this.npc;
  this.page('BAB '+this.level+'   /   '+(a?'CERITA WARGA':'WARUNG BU RATIH'),title,back,!a&&title==='Naya lewat sini, Bu?'?'Keluar warung':undefined);
  this.snapshot(210,271,320,'warga',this.site,a?.name||'Bu Ratih',a?.job||'Pemilik warung');
  this.message=(a?.name||'Bu Ratih')+'\n';
 }
 shop(){
  const first=this.q.target==='warung',asked=witnesses[hosts[this.level]];
  this.portrait(first?'Naya lewat sini, Bu?':'Mau bawa bekal apa?');
  this.paragraph(416,104,500,120,first?'“Tadi Naya ambil lima bungkus nasi, lalu lari ke rumah tua. Kalau mau hubungi dia, pakai radio di gardu. Lewati jurang di kanan warung, ya.”':'“Sini, istirahat dulu. Kalau mau meracik, bawa bahannya ke sini. Nanti tinggal buka Peta untuk kembali ke bendera.”');
  const target=this.v.orders.includes(this.level)?'Pesanan warga sudah diantar.':asked.name+' butuh '+NAMES[this.order].toLowerCase()+'. Antar untuk bonus 20 koin.';
  const r=REQUESTS[this.level];
  const team=this.bag.helped.includes(this.level)?'Titipan regu sudah diterima.':r.name+' juga butuh '+NAMES[r.item].toLowerCase()+' di bendera.';
  this.paragraph(416,223,500,64,first?'Kamu boleh langsung berangkat. Bahan dan racikan di sini hanya bekal tambahan.':'Opsional. '+target+' '+team,17,mint);
  const kit=this.v.kits.includes(this.level);
  this.button(669,320,504,46,'Racik bekal',()=>this.recipes(),!first);
  if(!kit)this.button(669,376,504,46,'Ambil bahan gratis',()=>this.gift());
  else this.text(670,376,'Paket bahan bab ini sudah kamu ambil.',16,muted,false,.5,488);
  this.button(669,432,504,46,first?'Ke radio gardu':'Lanjutkan perjalanan',()=>this.close(),first);
  this.enter=()=>this.close();
  const tip=first?'Begitu keluar, kamu punya 90 detik untuk menghubungi Naya.':'Waktu berhenti selama kamu di warung.';
  this.text(669,489,tip,16,gold,false,.5,500);this.message+=tip;
 }
 gift(){
  if(this.v.kits.includes(this.level))return;
  const received={};
  for(const id of RAW){
   const count=Math.min(2,limit(id)-this.bag.bag[id]);
   if(count){received[id]=count;this.bag.bag[id]+=count}
  }
  if(Object.keys(received).length){this.v.kits.push(this.level);this.save()}
  this.portrait('Bekal dari Bu Ratih',()=>this.shop());
  this.paragraph(416,138,490,180,Object.keys(received).length?'“Ini buat di jalan, Ga. Kalau sempat, tolong antar pesanan tetangga, ya.”\n\nMasuk ke tas\n'+named(received):'Tas bahanmu penuh. Racik sesuatu dulu, lalu ambil paketnya.');
  this.button(669,371,504,48,'Pilih resep',()=>this.recipes(),true);
  this.button(669,431,504,48,'Kembali ke warung',()=>this.shop());
 }
 recipes(){
  this.portrait('Pilih racikan',()=>this.shop());
  this.paragraph(415,103,511,45,RAW.map(id=>NAMES[id]+'  '+this.bag.bag[id]).join('     ·     '),16,mint);
  GOODS.forEach((id,i)=>{
   const order=!this.v.orders.includes(this.level)&&this.order===id;
   this.button(669,168+58*i,504,49,NAMES[id]+'   ·   '+RECIPES[id].effect+(order?'   •   Pesanan':!this.bag.helped.includes(this.level)&&id===REQUESTS[this.level].item?'   •   Titipan':''),()=>this.mix(id),order,false,id)
  });
  this.text(669,499,'Bekal jadi bisa dipakai di jalan dan saat penelusuran.',16,muted,false,.5,495);
 }
 mix(id,done=0,hint=''){
  const recipe=RECIPES[id],list=Object.entries(recipe.cost).flatMap(([id,n])=>Array(n).fill(id));
  this.page('WARUNG BU RATIH   /   RACIK BEKAL',NAMES[id],()=>this.recipes());
  this.box(209,301,344,410,0x102832,0x53727a);
  this.put(this.add.circle(209,210,86,0x1b3a41).setStrokeStyle(1,0xae956b));
  this.photo(209,210,119,119,keyOf(id));
  this.text(209,336,NAMES[id]+'   ·   '+this.bag.bag[id]+'/3 di tas',21,gold,true,.5,320,true);
  this.paragraph(60,369,304,122,recipe.detail,17,cream);
  this.text(416,118,'BAHAN YANG DIBUTUHKAN',14,mint,true);
  this.text(416,157,named(recipe.cost),24,cream,true,0,492,true);
  this.message+=named(recipe.cost)+'\n';
  for(let i=0;i<list.length;i++){
   const x=418+165*i;
   this.box(x+76,213,149,52,i<done?0x205148:0x162d37,i===done?0xf1c37b:0x487276);
   this.photo(x+28,213,32,32,keyOf(list[i]));this.text(x+51,213,NAMES[list[i]],17,i<done?mint:cream,true);
  }
  const missing=Object.entries(recipe.cost).filter(([k,n])=>this.bag.bag[k]<n).map(([k,n])=>(n-this.bag.bag[k])+' '+NAMES[k]);
  const blocked=this.bag.bag[id]>=3?'Slot penuh. Pakai satu dulu.':missing.length?'Kurang '+missing.join(' dan ')+'. Cari di jalan atau ambil paket bahan.':'';
  const msg=blocked||hint||(done<list.length?'Masukkan '+NAMES[list[done]].toLowerCase()+' ke dalam racikan.':'Bahan lengkap. Racikan bisa dibuat.');
  this.paragraph(417,258,494,63,msg,17,blocked||hint?'#ffbe99':mint);
  if(blocked){this.button(664,374,492,53,'Pilih resep lain',()=>this.recipes());this.button(664,441,492,53,'Ke warung',()=>this.shop());return}
  if(done<list.length){
   RAW.forEach((k,i)=>this.button(537+252*(i%2),359+66*Math.floor(i/2),238,54,NAMES[k]+'   × '+this.bag.bag[k],()=>k===list[done]?this.mix(id,done+1):this.mix(id,done,'Masukkan '+NAMES[list[done]].toLowerCase()+' dulu. Bahanmu masih utuh.'),false,false,k));
   this.text(666,488,'Bahan baru terpakai setelah kamu menekan Racik.',15,muted,false,.5,493);
  }else{
   const safe=prefs.reduced||prefs.steady;
   this.box(665,323,488,15,0x2a4350,0x557080);
   this.box(665,323,120,15,0x339580,0x98f0d0);
   this.needle=this.box(665,323,6,33,0xffdf93);this.startMix=this.time.now;
   const tip=safe?'Bu Ratih membantu menghemat satu bahan.':'Tekan Racik di area hijau untuk menghemat satu bahan.';
   this.text(666,368,tip,16,mint,false,.5,490);this.message+=tip;
   this.button(664,431,492,55,'Racik '+NAMES[id].toLowerCase(),()=>this.finishMix(id),true);
   this.text(666,486,'Racikan selalu jadi, meski kamu melewatkan bonus.',15,muted,false,.5,489);
  }
 }
 update(t){
  if(this.needle&&!prefs.reduced&&!prefs.steady)this.needle.x=665+235*Math.sin((t-this.startMix)*.003);

 }
 finishMix(id){
  if(this.closing||this.site!=='warung'||this.q.nearby()!=='warung'||!this.needle)return;
  const result=craft(this.bag,id,true);
  if(!result.ok)return this.mix(id,0,result.message);
  const tidy=this.needle&&Math.abs(this.needle.x-665)<=60;
  const first=Object.keys(RECIPES[id].cost)[0];
  if(tidy)this.bag.bag[first]++;
  equip(this.bag,id);this.save();AudioManager.playTone(615,'sine',.25,.14,.001,870);
  this.portrait(tidy?'Hemat 1 '+NAMES[first].toLowerCase()+'!':'Racikan siap dibawa',()=>this.recipes());
  const delivery=this.order===id&&!this.v.orders.includes(this.level);
  this.paragraph(416,135,495,178,NAMES[id]+' sudah masuk tas dan terpasang di pintasan. '+(delivery?'Simpan satu untuk '+witnesses[hosts[this.level]].name+'. Serahkan saat kalian bertemu di jalan.':'Pakai lewat tas atau tekan X saat diperlukan.')+'\n\n'+RECIPES[id].detail);
  this.button(669,371,504,48,'Kembali ke warung',()=>this.shop(),true);
  this.button(669,432,504,48,'Racik lagi',()=>this.recipes());
 }
 ask(feedback=''){
  const a=this.npc;
  this.portrait(a.title);
  this.paragraph(415,102,502,143,a.line,18);
  this.paragraph(415,251,502,55,a.ask,19,gold);
  if(feedback)this.paragraph(415,290,502,44,feedback,16,mint);
  a.answers.forEach((label,i)=>this.button(669,358+59*i,504,49,label,()=>{
    if(i!==a.correct)return this.ask(a.tip);
    this.q.act(this.site,'understood');this.result();
  }));
 }
 result(){
  const a=this.npc;this.portrait('Petunjuk dari '+a.name);
  this.paragraph(415,103,501,120,a.next,18);
  this.paragraph(415,229,502,54,'Petunjuk tersimpan di menu Bukti. '+(this.v.orders.includes(this.level)?'Pesanan sudah diterima.':'Kamu juga bisa membantu '+a.name+'.'),17,mint);
  if(!this.v.orders.includes(this.level)){
   this.paragraph(415,286,502,70,'“'+a.request+'”',16,muted);
   const count=this.bag.bag[this.order];
   this.button(669,382,504,48,count?'Serahkan 1 '+NAMES[this.order]+'  ·  Bonus 20 koin':'Cara membuat '+NAMES[this.order],()=>this.deliver())
  }else this.paragraph(415,305,501,106,'“Terima kasih, Ga. Hati-hati di jalan.”\nKewarasan bertambah 15. Bonus 20 koin masuk saat bab selesai.',18,gold);
  this.button(669,458,504,52,this.q.target==='bridge'?'Cari tuas jembatan':this.q.target==='cabin'?'Cari radio Naya':'Lanjutkan perjalanan',()=>this.close(),true);
  this.enter=()=>this.close();
 }
 deliver(){
  if(this.v.orders.includes(this.level)||!this.v[this.site])return this.result();
  if(!this.bag.bag[this.order]){
   this.portrait('Pesanan warga',()=>this.result());
   this.paragraph(415,150,501,185,'Racik '+NAMES[this.order].toLowerCase()+' di warung Bu Ratih dengan '+named(RECIPES[this.order].cost)+'.\n\nBuka Peta untuk pergi ke warung dan kembali ke bendera aktif. Setelah itu, temui '+this.npc.name+'. Kamu juga bisa langsung melanjutkan misi utama.');
   return this.button(669,420,504,52,'Mengerti',()=>this.result(),true);
  }
  this.bag.bag[this.order]--;this.bag.sanity=Math.min(100,this.bag.sanity+15);
  this.v.orders.push(this.level);this.save();this.result()
 }
}

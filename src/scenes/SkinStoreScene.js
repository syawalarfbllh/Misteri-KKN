import Phaser from "../../vendor/phaser-adapter.js";
import AudioManager from "../utils/AudioManager.js";
import SkinManager, {SKINS,sparks,rupiah} from "../utils/SkinManager.js";
import {prefs} from "../ui/Preferences.js";
import {isTouch} from "../ui/MobileShell.js";

const gold='#ffda91',cream='#fff4df',dim='#b5cacf',mint='#94e7c7',ink='#13222b';
const status=s=>s.id===SkinManager.getEquipped()?'Dipakai':SkinManager.isOwned(s.id)?'Milikmu':s.special?rupiah(s.price)+'  ·  Demo':s.price+' koin';

function stage(scene){
 if(scene.textures.exists('wardrobe'))return;
 const surface=document.createElement('canvas');
 surface.width=680;surface.height=878;
 const ctx=surface.getContext('2d'),src=scene.textures.get('boot_cover').getSourceImage();
 ctx.scale(2,2);
 const w=src.height*340/439;
 ctx.drawImage(src,src.width*.685-w/2,0,w,src.height,0,0,340,439);
 const fog=ctx.createLinearGradient(0,0,0,439);
 for(const [y,c] of [[0,'#071721f7'],[.18,'#0a212aaa'],[.46,'#11232b73'],[.62,'#071725b2'],[.74,'#081822ff'],[1,'#091821ff']])fog.addColorStop(y,c);
 ctx.fillStyle=fog;ctx.fillRect(0,0,340,439);
 const glow=ctx.createRadialGradient(170,159,10,170,159,156);
 glow.addColorStop(0,'#d9e8cc8c');glow.addColorStop(.7,'#93c2c031');glow.addColorStop(1,'#143f3b00');
 ctx.fillStyle=glow;ctx.fillRect(0,0,340,325);
 ctx.strokeStyle='#ebcb815b';ctx.lineWidth=.8;
 for(const radius of [118,123]){
  ctx.beginPath();ctx.arc(170,166,radius,0,Math.PI*2);ctx.stroke()
 }
 ctx.fillStyle='#edce88';
 for(let i=0;i<20;i++){
  const a=i*Math.PI/10;ctx.save();ctx.translate(170+Math.cos(a)*120.5,166+Math.sin(a)*120.5);
  ctx.rotate(a+Math.PI/4);const w=i%5===0?6:2;ctx.fillRect(-w/2,-w/2,w,w);ctx.restore()
 }
 scene.textures.addCanvas('wardrobe',surface);
}
export default class Store extends Phaser.Scene{
 constructor(){super('SkinStoreScene')}
 create(data={}){
  AudioManager.playMusic(this,'bgm_opening',true);
  this.idx=SKINS[data.idx]?data.idx:SKINS.findIndex(s=>s.id===SkinManager.getEquipped());
  this.confirm=false;this.moving=false;this.fireflies=SkinManager.demo;this.touch=isTouch(this);
  this.add.image(480,270,'boot_cover').setDisplaySize(960,540);
  this.add.rectangle(480,270,960,540,0x030e18,.89);
  this.add.rectangle(480,69,896,1,0x516063,.86);
  this.content=this.add.container(0,0);stage(this);
  this.input.keyboard.on('keydown',this.key,this);
  this.events.once('shutdown',()=>this.input.keyboard.off('keydown',this.key,this));
  this.draw()
 }
 back(){
  if(this.confirm){this.confirm=false;this.draw();return}
  this.scene.start('TitleScene')
 }
 key(e){
  if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
  const k=e.code;
  if(k==='Escape')return this.back();
  if(k==='Enter'||k==='NumpadEnter')return this.apply();
  if(k==='Space')return this.motion();
  if(k==='KeyD'&&!this.confirm)return this.toggleDemo();
  const d={ArrowUp:-1,ArrowDown:1,ArrowLeft:-1,ArrowRight:1}[k];
  if(d)this.cycle(d)
 }
 cycle(d){this.select(this.idx+d)}
 select(i){
  this.idx=(i+SKINS.length)%SKINS.length;this.confirm=false;this.draw()
 }
 motion(){this.moving=!this.moving;this.motionStart=this.time.now;this.draw(this.note)}
 toggleDemo(sku){this.scene.start('KasirScene',{sku,idx:this.idx})}
 apply(){
  const s=SKINS[this.idx];
  if(SkinManager.isOwned(s.id)){
   SkinManager.equip(s.id);return this.draw('Skin ini akan kamu pakai saat bermain.')
  }
  if(s.special)return this.toggleDemo(s.id);
  if(SkinManager.coins<s.price){
   this.confirm=false;return this.draw('Kurang '+(s.price-SkinManager.coins)+' koin. Selesaikan satu bab untuk mendapat koin.')
  }
  if(!this.confirm){this.confirm=true;return this.draw('Beli '+s.name+' dengan '+s.price+' koin dan langsung pakai?')}
  this.confirm=false;
  const result=SkinManager.buy(s.id);
  this.draw(result==='poor'?'Koinmu belum cukup.':'Berhasil! '+s.name+' sekarang dipakai.')
 }
 draw(note=''){
  this.note=note;
  const group=this.content;group.removeAll(true);
  const put=o=>{group.add(o);return o};
  const txt=(x,y,str,size=17,color=cream,bold=false,anchor=.5,max=880,serif=false)=>{
   const t=put(this.add.text(x,y,str,{fontFamily:serif?'Georgia,serif':'Arial,sans-serif',fontSize:size+'px',fontStyle:bold?'bold':'normal',color,align:'center'}).setOrigin(anchor,.5));
   return t.setScale(Math.min(1,max/Math.max(t.width,1)))
  };
  const rect=(x,y,w,h,bg,line,opacity=1)=>{const b=put(this.add.rectangle(x,y,w,h,bg,opacity));if(line)b.setStrokeStyle(1,line);return b};
  const btn=(x,y,w,h,label,fn,hot=false,chosen=false,sz=16)=>{
   const bg=hot?0xf2ca82:chosen?0x254445:0x112733;
   const outline=hot||chosen?0xffd48d:0x415760;
   const b=rect(x,y,w,h,bg,outline);
   b.setInteractive({useHandCursor:true}).on('pointerdown',()=>{AudioManager.playButtonClick();fn()})
    .on('pointerover',()=>b.setStrokeStyle(2,0xffd87f)).on('pointerout',()=>b.setStrokeStyle(1,outline));
   if(label)txt(x,y,label,sz,hot?ink:cream,hot,.5,w-16);
  };
  const s=SKINS[this.idx];
  const strip=(y,str,width)=>{
   txt(399,y,str,13,gold,true,0);
   rect(399+width+(529-width)/2,y,529-width,1,0x4b5654);
  };
  btn(93,35,122,40,'‹  Kembali',()=>this.back());
  txt(172,35,'Koleksi skin',27,cream,true,0,335,true);
  btn(676,35,198,40,'Fitur premium  ·  Demo',()=>this.toggleDemo(),false,false,15);
  {
   put(this.add.image(809,35,'coin').setDisplaySize(23,23));
   txt(831,35,SkinManager.coins.toLocaleString('id-ID')+' koin',17,gold,true,0,98);
  }
  put(this.add.image(202,302.5,'wardrobe').setDisplaySize(340,439));
  rect(202,302.5,340,439,0x000000,0x8a7c5e,0);
  txt(202,107,s.special?'SKIN SPESIAL':'JAS ALMAMATER',13,gold,true);
  put(this.add.ellipse(202,369,174,17,0x021017,.83).setStrokeStyle(1,0xb4935f,.7));
  this.fx=put(this.add.graphics());
  this.model=put(this.add.image(202,369,'skin_'+s.id+'_stand')).setOrigin(.5,.96).setScale(.624);
  txt(202,405,s.name,25,cream,true,.5,321,true);
  txt(202,436,s.desc,16,dim,false,.5,316);
  btn(202,484,280,43,this.moving?'Hentikan gerakan':'Lihat gerakan'+(this.touch?'':'   [Spasi]'),()=>this.motion());
  {
   strip(92,'ALMAMATER KAMPUS',168);
   strip(365,'SKIN SPESIAL    /    PEMBAYARAN SIMULASI',338);
   SKINS.forEach((v,i)=>{
    const special=v.special,chosen=this.idx===i,x=special?529+(i-5)*269:663.5,y=special?407:130+i*49;
    const w=special?260:529,h=special?59:44,l=x-w/2;
    btn(x,y,w,h,'',()=>this.select(i),false,chosen);
    rect(l+3,y,chosen?5:3,h-2,chosen?0xf7ce87:v.accent);
    if(special){
     put(this.add.image(l+36,y,'crest_'+v.id).setDisplaySize(48,48));
     put(this.add.circle(l+36,y,24,0x000000,0).setStrokeStyle(1,v.accent));
     txt(l+71,y-11,v.name,17,cream,true,0,182);
     txt(l+71,y+12,status(v),15,SkinManager.isOwned(v.id)?mint:gold,false,0);
    }else{
     put(this.add.circle(l+34,y,19,i===0?0xf8f5e7:0x06151e).setStrokeStyle(1,chosen?0xeaca88:0x48606b));
     const logo=put(this.add.image(l+34,y,'logo_'+v.id));logo.setScale((i===0?30:34)/Math.max(logo.height,logo.width));
     txt(l+66,y,v.desc,17,chosen?gold:cream,true,0,316);
     txt(l+w-19,y,status(v),15,SkinManager.isOwned(v.id)?mint:gold,true,1);
    }
   });
   const active=s.id===SkinManager.getEquipped(),owned=SkinManager.isOwned(s.id);
   this.primary=active?'Sedang dipakai':owned?'Pakai skin ini':s.special?'Beli  ·  '+rupiah(s.price)+'  (simulasi)':this.confirm?'Ya, beli & pakai':'Beli & pakai  ·  '+s.price+' koin';
   const prompt=this.confirm?note:note||(active?'Pilih skin lain untuk melihat tampilannya.':owned?'Skin ini sudah jadi milikmu.':s.special?'Pembayaran simulasi untuk tugas sekolah. Tanpa tagihan.':'Koin masuk saat bab selesai. Tiap koin bernilai 2, bonus bab 30.');
   txt(663,457,prompt,15,note?gold:dim,false,.5,523);
   if(this.confirm)btn(481,498,164,48,'Batal',()=>this.back());
   if(active){
    rect(663.5,498,529,48,0x173832,0x578372);
    txt(663,498,this.primary,18,mint,true)
   }else btn(this.confirm?752:663.5,498,this.confirm?352:529,48,this.primary,()=>this.apply(),true,false,18);
  }
 }
 reader(){
  const s=SKINS[this.idx];
  return {title:s.name+'  ·  '+status(s),
   message:s.desc+'\n'+(this.note||'Saldomu '+SkinManager.coins+' koin. Semua harga rupiah hanya simulasi.'),
   actions:[...(this.confirm?[]:[['‹  Skin sebelumnya',()=>this.cycle(-1)],['Skin berikutnya  ›',()=>this.cycle(1)]]),
    [this.primary,()=>this.apply()],['Fitur premium · Demo',()=>this.toggleDemo()],[this.moving?'Hentikan gerakan':'Lihat gerakan',()=>this.motion()],[this.confirm?'Batal':'Kembali',()=>this.back()]]}
 }
 update(t){
  let pose='stand',lift=0;
  if(this.moving){
   const ms=(t-this.motionStart)%2870;
   if(ms<1485)pose='run_'+(1+Math.floor(ms/99)%5);
   else if(ms<2065){pose='jump';lift=34*Math.sin(Math.PI*(ms-1485)/580)}
   else if(ms<2315)pose='land'
  }
  const id=SKINS[this.idx].id,key='skin_'+id+'_'+pose;
  if(this.model.texture.key!==key)this.model.setTexture(key).setOrigin(.5,.96);
  this.model.y=369-lift-(prefs.steady||this.moving?0:1+Math.sin(t*.003));
  sparks(this.fx,id,prefs.steady?1120:t,202,246-lift,4.15,this.fireflies)
 }
}

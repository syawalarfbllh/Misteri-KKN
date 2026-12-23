import Phaser from "../../vendor/phaser-adapter.js";
import {keyOf} from "../survival/FieldArt.js";
import {RAW,GOODS,NAMES,RECIPES,named,BUNDLES,REQUESTS,limit} from "../survival/Supplies.js";

const gold='#ffdd9b',pale='#edf0dd',teal='#97dac6',muted='#b4c4c7',pink='#ffa28a';
const serif='Georgia,serif';
export default class PackScene extends Phaser.Scene{
  constructor(){super('PackScene');}
  create({index=null}={}){
    this.scene.bringToTop();
    this.host=this.scene.get('GameScene');
    this.pack=this.host.pack;this.v=this.pack.state;
    this.touch=this.host.touchControls.enabled;
    this.closing=false;this.index=index;
    this.add.rectangle(480,270,960,540,0x02070b,.81).setInteractive();
    this.pane=this.add.container(0,0);
    this.controls={};
    this.selected=this.pack.lastSelection||GOODS.find(id=>this.v.bag[id]>0)||'perban';
    this.trade=false;this.offer=0;this.receive=1;
    this.render();
    this.input.keyboard.on('keydown',this.key,this);
    this.events.once('shutdown',()=>this.input.keyboard.off('keydown',this.key,this));
  }
  addPart(o){this.pane.add(o);return o;}
  rect(x,y,w,h,color,edge){
    const o=this.addPart(this.add.rectangle(x,y,w,h,color));
    return edge?o.setStrokeStyle(1,edge):o;
  }
  icon(x,y,id,scale){
    return this.addPart(this.add.image(x,y,keyOf(id)).setScale(scale));
  }
  text(x,y,value,size,color=pale,center=false,face='Arial,sans-serif',width=0){
    const t=this.addPart(this.add.text(x,y,value,{fontFamily:face,fontSize:size+'px',color,
      align:center?'center':'left',lineSpacing:3})).setOrigin(center ? .5 : 0,.5);
    if(width){
      t.setWordWrapWidth(width);
      t.setOrigin(center ? .5 : 0,0);
    }
    return t;
  }
  hit(id,btn,fn){
    this.controls[id]=btn;
    const color=btn.fillColor;
    return btn.setInteractive({useHandCursor:true})
      .on('pointerover',()=>btn.setFillStyle(0x354f50)).on('pointerout',()=>btn.setFillStyle(color))
      .on('pointerdown',()=>{if(!this.closing)fn();});
  }
  button(id,x,y,w,h,txt,fn,primary=false){
    const bg=this.rect(x,y,w,h,primary?0x29534a:0x202f37,primary?0x93c7a3:0x516266);
    this.hit(id,bg,fn);this.text(x,y,txt,15,primary?'#fff1c9':pale,true);
    return bg;
  }
  render(message='',ok=true){
    this.pane.removeAll(true);this.controls={};
    const help=this.index==='help',basket=!help&&this.index!==null;
    this.rect(480,270,900,488,0x101b23,0xcba368);
    this.rect(480,270,888,476,0x0e1920,0x354544);
    this.rect(480,95,840,1,0x4e554b);
    this.rect(480,459,840,1,0x4e554b);
    this.icon(83,64,basket?'besek':'tas',1.8);
    this.text(116,63,help?'Titipan regu':basket?'Besek terikat':'Tas Rangga',28,gold,false,serif);
    const v=this.v;
    this.text(360,63,'WARAS   '+Math.floor(v.sanity),15,teal);
    this.text(500,63,'KUTUK   '+Math.floor(v.curse),15,pink);
    this.text(637,63,'HATI   '+this.host.playerLives,15,gold);
    for(const [x,value,color] of [[361,v.sanity,0x82daba],[501,v.curse,0xeb8778]]){
      this.rect(x+51,82,102,4,0x384c50);
      this.rect(x+value*.51,82,value*1.02,4,color);
    }
    this.button('close',836,63,132,42,this.touch?'Tutup':'Tutup    Esc',()=>this.close());
    if(help)this.helpView();
    else if(basket)this.basketView();
    else{
      this.slots();
      this.rect(709,279,386,332,0x15262d,0x3c5357);
      if(this.trade)this.tradeView();else this.recipeView();
    }
    const hint=help?'Titipan bersifat opsional. Lengkapi tiga titipan untuk membuka pesan tambahan di epilog.':basket?'Pilih dengan hati-hati. Keputusanmu bertahan saat waktu berulang.':
      this.trade?(this.touch?'Ketuk bahan di kiri dan pilih gantinya di kanan.':'B   pilih bahan     •     1–3   pilih ganti     •     Enter   tukar     •     R   kembali'):
      this.touch?'Ketuk bahan untuk barter. Pilih bekal untuk dipakai.':
        '1–6   pilih bekal     •     Enter   pakai     •     X   pintasan     •     B   barter';
    this.feedback=this.text(480,482,message||hint,14,message?(ok?teal:pink):muted,true);
  }
  slots(){
    const v=this.v;
    this.text(60,122,'BAHAN',14,teal);
    this.text(238,122,this.pack.atPost()?'Barter tersedia di pos ini':'Barter di awal atau bendera',13,muted);
    RAW.forEach((id,i)=>{
      const x=111+111*i,chosen=this.trade&&this.offer===i;
      const bg=this.rect(x,179,102,78,chosen?0x30413b:0x182930,chosen?0xffcf82:0x394b4d);
      this.hit(id,bg,()=>this.pickRaw(i));
      this.icon(x-21,165,id,1.55);
      this.text(x+20,167,v.bag[id]+'/9',14,v.bag[id]?gold:muted,true);
      for(let n=0;n<9;n++)this.rect(x-40+n*10,213,8,3,n<v.bag[id]?0xf3c575:0x375158);
      this.text(x,198,NAMES[id],15,pale,true);
    });
    this.text(60,241,'BEKAL JADI',14,teal);
    this.text(233,241,'Pintasan   •   '+NAMES[v.quick]+(v.bag[v.quick]?'':'  (habis)'),14,gold);
    GOODS.forEach((id,i)=>{
      const x=129+148*(i%3),y=303+97*Math.floor(i/3);
      const chosen=!this.trade&&id===this.selected;
      const bg=this.rect(x,y,138,88,chosen?0x293f3f:0x18272e,chosen?0xefbe71:0x3e4e4d);
      this.hit(id,bg,()=>this.pickItem(i));
      this.icon(x,y-12,id,1.84);
      if(!this.touch)this.text(x-56,y-27,String(i+1),12,muted);
      this.text(x+44,y-26,'×'+v.bag[id],14,v.bag[id]?gold:muted,true);
      if(id===v.quick)this.rect(x-64,y,4,64,0x83ccaf);
      if(v.bag[id]>0)this.rect(x+46,y-11,22,3,0x82daba);
      this.text(x,y+26,NAMES[id],15,chosen?gold:pale,true);
    });
  }
  available(id){
    return Math.min(limit(id)-this.v.bag[id],...Object.entries(RECIPES[id].cost).map(([k,n])=>Math.floor(this.v.bag[k]/n)));
  }
  recipeView(){
    const id=this.selected,v=this.v,info=RECIPES[id];
    this.icon(571,165,id,3);
    this.text(622,146,NAMES[id],24,gold,false,serif);
    this.text(622,179,'Tersimpan   '+v.bag[id]+' / '+limit(id),15,teal);
    this.description=this.text(539,210,info.detail,16,pale,false,'Arial,sans-serif',339);
    this.text(539,293,'RESEP WARUNG',12,muted);
    const capacity=this.available(id);
    const status=v.bag[id]>=limit(id)?'Tas penuh':capacity?'Bahan cukup':'Bahan kurang';
    this.capacity=this.text(810,293,status,14,capacity?teal:pink,true);
    for(let n=0;n<limit(id);n++)this.rect(808+n*31,179,25,6,n<v.bag[id]?0x82daba:0x405557);
    Object.entries(info.cost).forEach(([key,n],i)=>{
      const x=553+i*168;
      this.icon(x,324,key,1.1);
      this.text(x+19,324,NAMES[key]+'  '+v.bag[key]+'/'+n,15,v.bag[key]<n?pink:teal);
    });
    this.text(709,362,this.host.quest?'Racik hanya di warung Bu Ratih.':'Warung tersedia di mode cerita.',16,gold,true);
    if(v.bag[id]){
      this.button('use',616,412,156,45,this.touch?'Pakai':'Pakai   Enter',()=>this.act('use'),true);
      this.button('equip',793,412,174,45,v.quick===id?'Pintasan aktif':this.touch?'Pasang pintasan':'Pintasan   X',()=>this.act('equip'));
    }else this.text(709,409,'Belum ada '+NAMES[id].toLowerCase()+' di tas.',16,muted,true);
  }
  tradeView(){
    const id=RAW[this.offer];
    this.text(539,144,'Barter di pos',24,gold,false,serif);
    this.text(539,181,'Tukar 2 '+NAMES[id]+' dengan satu bahan.',16,pale);
    this.text(539,208,this.pack.atPost()?'Kamu berada di pos.':'Datangi awal rute atau bendera aktif.',14,this.pack.atPost()?teal:pink);
    this.others().forEach((key,i)=>{
      const y=253+i*49,selected=key===RAW[this.receive];
      const bg=this.rect(709,y,340,42,selected?0x304941:0x1d3036,selected?0xb8bb81:0x39545b);
      this.hit('want'+i,bg,()=>this.pickReceive(i));
      this.text(557,y,this.touch?'•':String(i+1),15,gold);this.icon(596,y,key,1.23);
      this.text(623,y,NAMES[key],16,selected?gold:pale);
      this.text(770,y,this.v.bag[key]+'/9',15,muted);
    });
    this.button('back',607,407,137,45,'Bekal',()=>{this.trade=false;this.render();});
    this.button('barter',787,407,184,45,this.touch?'Tukar':'Tukar   Enter',()=>this.act('barter'),true);
  }
  helpView(){
    const level=this.host.currentLevel,{item,name,text}=REQUESTS[level];
    const have=this.v.bag[item]>0,cost=RECIPES[item].cost;
    this.rect(222,278,325,328,0x162c30,0x476365);
    this.icon(222,208,item,5.8);
    this.text(222,293,NAMES[item],23,gold,true,serif);
    this.text(222,328,'Tersimpan   '+this.v.bag[item]+' / 3',15,pale,true);
    this.text(222,387,'TITIPAN REGU     '+this.v.helped.length+' / 3',14,teal,true);
    this.text(418,136,'Pesan dari '+name,24,gold,false,serif);
    this.description=this.text(419,167,text,17,pale,false,serif,471);
    this.text(419,273,have?'Berikan satu dari tasmu.':'Bawa '+named(cost)+' ke warung Bu Ratih.',16,muted);
    this.text(419,305,'Waras +20    •    Kutukan −15',16,teal);
    if(have)this.button('deliver',658,362,475,50,'Titipkan '+NAMES[item]+(this.touch?'':'     Enter'),()=>this.deliver(),true);
    else this.text(658,362,'Buka Peta → Warung. Bawa bekal jadi ke sini.',17,gold,true);
    this.button('later',658,416,475,40,'Simpan untuk nanti',()=>this.close());
  }
  deliver(){
    const r=this.pack.action('help');
    if(!r.ok){this.render(r.message,false);return;}
    this.host.exploration.notify(r.message);this.close();
  }
  basketView(){
    this.rect(239,279,358,331,0x2a2026,0x70443e);
    this.rect(239,251,319,1,0x765546);
    this.icon(239,182,'besek',5.8);
    this.text(239,278,'Benang merah',23,gold,true,serif);
    this.text(239,312,'“Ada yang meninggalkan bekal ini di jalan. Kalau benangnya kau tarik, ia akan ikut pulang.”',17,'#ead3bf',true,serif,298);
    this.text(448,135,'ISI BESEK',13,teal);
    this.text(448,168,named(BUNDLES[this.index]),19,gold,false,serif);
    this.text(448,200,'Garam di tas   '+this.v.bag.garam+' / 9',15,muted);
    const choices=[['grab','Ambil langsung','Kutukan +24'],['clean','Putuskan ikatan','Gunakan 1 garam'],['return','Kembalikan','Tanpa bekal, kutuk −20 dan waras +15']];
    choices.forEach(([key,title,note],i)=>{
      const y=255+i*72;
      const bg=this.rect(674,y,452,62,0x1f3237,0x50666a);
      this.hit(key,bg,()=>this.chooseBasket(key));
      this.text(465,y,String(i+1),21,gold);
      this.text(503,y-11,title,17,pale);
      this.text(503,y+12,note,14,i===0?pink:teal);
    });
  }
  others(){return RAW.filter((_,i)=>i!==this.offer);}
  pickRaw(i){this.trade=true;this.offer=i;this.receive=(i+1)%4;this.render();}
  pickReceive(i){this.receive=RAW.indexOf(this.others()[i]);this.render();}
  pickItem(i){this.trade=false;this.selected=GOODS[i];this.pack.lastSelection=this.selected;this.render();}
  act(kind){
    const r=kind==='barter'?this.pack.action('barter',RAW[this.offer],RAW[this.receive]):this.pack.action(kind,this.selected);
    this.render(r.ok&&kind==='barter'?'Diterima   '+r.message:r.message,r.ok);
  }
  chooseBasket(key){
    const r=this.pack.action('basket',this.index,key);
    if(!r.ok){this.render(r.message,false);return;}
    this.host.exploration.notify(r.message);this.close();
  }
  key(e){
    if(e.repeat||this.closing)return;
    const k=e.code;
    if(k==='Escape'||k==='KeyI'){this.close();return;}
    const n=/^Digit[1-6]$/.test(k)?Number(k.slice(-1))-1:-1;
    if(this.index==='help'){if(k==='Enter')this.deliver();return;}
    if(this.index!==null){
      if(n>=0&&n<3)this.chooseBasket(['grab','clean','return'][n]);
      return;
    }
    if(k==='KeyB'){this.pickRaw(this.trade?(this.offer+1)%4:0);return;}
    if(this.trade){
      if(n>=0&&n<3)this.pickReceive(n);
      if(k==='Enter')this.act('barter');
      if(k==='KeyR'){this.trade=false;this.render();}
      return;
    }
    if(n>=0)this.pickItem(n);
    const d={ArrowUp:-3,ArrowDown:3,ArrowLeft:-1,ArrowRight:1}[k];
    if(d)this.pickItem((GOODS.indexOf(this.selected)+d+6)%6);
    if(k==='KeyR')this.render('Racik hanya di warung Bu Ratih. Buka Peta untuk ke sana.');
    if(k==='Enter')this.act('use');
    if(k==='KeyX')this.act('equip');
  }
  close(){
    if(this.closing)return;
    this.closing=true;
    const s=this.host;
    this.pack.pending=null;s.player.controls.clear();s.input.keyboard.resetKeys();
    s.interaction.lockout=250;s.touchControls.visible(true);
    if(Number.isInteger(this.index))s.hunt.protect(1150);
    s.isPaused=false;s.saveProgress();
    this.scene.resume('GameScene');this.scene.stop();
  }
}

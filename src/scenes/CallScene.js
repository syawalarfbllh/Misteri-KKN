import Phaser from "../../vendor/phaser-adapter.js";
import {Call,speakers} from "../story/Call.js";
import {icon} from "../story/Icons.js";
import {backdrop,label,button,mint,gold} from "../encounters/Arena.js";
import AudioManager from "../utils/AudioManager.js";

export default class CallScene extends Phaser.Scene{
 constructor(){super('CallScene');}
 create({choice}){
   this.scene.bringToTop();
   this.radio=this.scene.get('RadioScene');this.closing=false;
   this.call=new Call(choice);this.cursor=0;
   const q=this.radio.mission,touch=this.radio.touch;
   const lost=q.party.filter(p=>p.missing);
   const clue=choice==='off'&&lost.length?'Hilang kontak dengan '+lost.map(p=>p.name).join(', ')+'. Mereka akan tertinggal.':
     choice==='bait'&&!q.party[3].ready?'Naya tidak membawa tali. Kamu akan tertinggal.':this.call.route.hint;
   backdrop(this,3,.82);
   const box=(x,y,w,h,color,line)=>this.add.rectangle(x,y,w,h,color,.96).setDepth(3).setStrokeStyle(1,line);
   box(480,270,882,482,0x0c1824,0xb3925d);
   label(this,79,70,'HT  04     /     GERBANG  CANDI',14,mint).setOrigin(0,.5);
   this.back=button(this,775,72,226,touch?'Ubah keputusan':'Ubah pilihan  [Esc]',()=>this.leave(false));
   label(this,480,118,this.call.route.name,30,gold,30,true);
   label(this,480,155,clue,16,'#e4d0b4');
   this.wave=this.add.graphics().setDepth(6);
   this.progress=label(this,480,217,'',14,mint);
   box(480,266,804,61,0x132b34,0x39656a);
   this.clue=label(this,480,266,'',19,'#fff0cb',30,true);
   this.tiles=speakers.map(([name,symbol],i)=>{
     const x=166+157*i;
     const tile=box(x,371,143,113,0x1a2939,0x476471).setInteractive({useHandCursor:true})
       .on('pointerover',()=>this.select(i)).on('pointerdown',()=>this.send(i));
     this.add.image(x,355,'prolog',name.toLowerCase()).setDisplaySize(68,68).setDepth(10);
     const tag=label(this,x,401,(touch?'':(i+1)+'   ')+name,16);
     return {tile,tag};
   });
   this.info=label(this,480,466,'',16,mint);
   this.showClue();
   this.input.keyboard.on('keydown',this.key,this);
   this.events.once('shutdown',()=>this.input.keyboard.off('keydown',this.key,this));
 }
 showClue(){
   const t=this.call;
   this.progress.setText('SINYAL   '+(t.index+1)+' / '+t.route.seq.length+'    •    Suara siapa ini?');
   this.clue.setText('“'+t.clue+'”');
   this.info.setColor(mint).setText('Pilih nama yang cocok. Jawaban terakhir mengunci keputusan.');
   this.select(this.cursor);
 }
 select(i){
   this.cursor=(i+5)%5;
   this.tiles.forEach(({tile,tag},j)=>{
     const used=this.call.route.seq.slice(0,this.call.index).includes(j),on=j===this.cursor;
     tile.setFillStyle(used?0x163f39:on?0x203244:0x121f2e).setStrokeStyle(on?2:1,on?0xfbc680:used?0x6ec8a7:0x3b525c);
     tag.setColor(used?mint:on?gold:'#ebe2d0');
   });
 }
 send(i){
   if(this.closing)return;
   const t=this.call,res=t.press(i);
   if(res==='wrong'){
     AudioManager.playTone(160,'triangle',.23,.12,.001,82);
     this.info.setColor('#ffa797').setText(t.misses>=2?'Petunjuk dari radio   •   '+speakers[t.current][0]:'Itu suara gema. Baca kembali petunjuk di atas.');
     return;
   }
   if(res==='invalid')return;
   AudioManager.playTone(385+75*t.index,'sine',.32,.12,.001,820);
   if(res==='done')this.leave(true);else this.showClue();
 }
 key(e){
   if(e.repeat||this.closing)return;
   if(e.code==='Escape')this.leave(false);
   if(e.code==='ArrowRight'||e.code==='KeyD')this.select(this.cursor+1);
   if(e.code==='ArrowLeft'||e.code==='KeyA')this.select(this.cursor-1);
   if(/^Digit[1-5]$/.test(e.code))this.send(+e.code.slice(-1)-1);
   if(e.code==='Enter'||e.code==='Space')this.send(this.cursor);
 }
 update(now){
   const g=this.wave.clear(),idx=this.call.index;
   for(let i=0;i<95;i++){
     const h=2+Math.abs(Math.sin(i*.41+now*.003)*Math.cos(i*.09+idx)*14);
     g.fillStyle(i/95<idx/this.call.route.seq.length?0xf3c673:0x79cfbe,.92).fillRect(200+i*6,188-h/2,3,h);
   }
 }
 leave(commit){
   if(this.closing)return;
   this.closing=true;
   const r=this.radio;
   r.covered=false;r.input.keyboard.resetKeys();
   this.scene.resume('RadioScene');this.scene.stop();
   if(commit&&r.mission.act('verdict',this.call.choice)==='decided')r.close();
   else r.renderPage('verdict');
 }
}

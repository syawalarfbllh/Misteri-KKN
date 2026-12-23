import Phaser from "../../vendor/phaser-adapter.js";
import {prefs,bind,change,qualityModes,qualityNames,DEFAULT_KEYS,KEY_LABELS} from "../ui/Preferences.js";
import {isTouch} from "../ui/MobileShell.js";
import {storage} from "../core/Storage.js";

const options=[
  ['compact','Ringkas status pemain'],['captions','Teks petunjuk suara'],
  ['reduced','Kurangi kilatan'],['steady','Kamera stabil'],
  ['weather','Cuaca & partikel'],['adaptive','Musik adaptif'],
  ['ambient','Volume suasana'],['guided','Panduan & dialog otomatis'],
  ['quality','Kualitas gambar']
];
const controls=Object.entries(KEY_LABELS);
const help='Panah untuk memilih   •   Enter untuk mengubah   •   Esc untuk kembali';
export default class PreferencesScene extends Phaser.Scene {
  constructor(){super('PreferencesScene');}
  create({returnTo='TitleScene'}={}){
    this.scene.bringToTop();
    this.owner=returnTo;this.col=0;this.row=0;this.capture=false;this.rows=[[],[]];
    const touch=isTouch(this);
    this.help=touch?'Ketuk nilai untuk mengubahnya. Pemetaan tombol memerlukan papan ketik.':help;
    this.add.rectangle(480,270,960,540,0x050e16,.94).setInteractive();
    this.add.rectangle(480,270,900,500,0x0c1c24).setStrokeStyle(1,0x90764b);
    const txt=(x,y,t,sz=16,color='#f3e8d0',anchor=0)=>this.add.text(x,y,t,{fontFamily:'Arial,sans-serif',fontSize:sz+'px',color}).setOrigin(anchor,.5);
    txt(66,59,'Pengaturan bermain',29);
    const button=(x,y,t,fn)=>txt(x,y,t,15,'#ffda93',.5).setBackgroundColor('#213942').setPadding(16,11)
      .setInteractive({useHandCursor:true}).on('pointerdown',fn);
    button(838,59,'KEMBALI',()=>this.close());
    this.add.rectangle(480,96,830,1,0x425352);
    txt(67,120,'TAMPILAN DAN SUARA',14,'#85debe');
    txt(530,120,'TOMBOL KARAKTER',14,'#85debe');
    this.note=txt(480,492,this.help,14,'#c8dccf',.5);
    const select=(col,i,direction=1)=>{
      this.col=col;this.row=i;this.capture=false;this.activate(direction);
    };
    [options,controls].forEach((items,c)=>items.forEach(([id,title],i)=>{
      const left=c?518:57,w=c?384:425,y=155+i*36;
      const box=this.add.rectangle(left+w/2,y,w,34,0x152833).setInteractive({useHandCursor:true})
        .on('pointerdown',()=>select(c,i));
      const label=txt(left+12,y,title);
      const value=txt(left+w-(id==='ambient'?70:17),y,'',15,'#8ee1cb',id==='ambient' ? .5:1);
      this.rows[c].push({id,box,label,value});
      if(id==='ambient'){
        for(const dir of [-1,1]){
          const x=left+w-70+dir*49;
          txt(x,y,dir<0?'−':'+',21,'#ffda93',.5).setPadding(10,5).setInteractive({useHandCursor:true})
            .on('pointerdown',(p,x,y,e)=>{e?.stopPropagation();select(c,i,dir);});
        }
      }
    }));
    button(681,59,'Reset tombol',()=>this.resetKeys());
    this.refresh();
    this.input.keyboard.on('keydown',this.key,this);
    this.events.once('shutdown',()=>this.input.keyboard.off('keydown',this.key,this));
  }
  resetKeys(){
    change({keys:DEFAULT_KEYS});this.capture=false;this.refresh('Tombol karakter kembali ke pengaturan awal.');
  }
  refresh(note){
    this.rows.forEach((list,c)=>list.forEach(({id,value,box},i)=>{
      const sel=c===this.col&&i===this.row;
      box.setFillStyle(sel?0x304a49:0x152833).setStrokeStyle(1,sel?0xe4bc71:0x172e38);
      const picture=this.game.picture;
      const image=qualityNames[picture.mode]+(picture.mode==='auto'?' ('+qualityNames[picture.actual]+')':'');
      value.setText(id==='quality'?image:c?(sel&&this.capture?'Tekan tombol':prefs.keys[id]):id==='ambient'?prefs.ambient+'%':prefs[id]?'Aktif':'Mati')
        .setColor(sel?'#ffe0a0':(c||prefs[id])?'#9ee6c6':'#bcc9cd');
    }));
    this.note.setText(note||(storage.persistent?this.help:'Perubahan berlaku selama sesi ini saja.'));
  }
  activate(dir=1){
    const {id}=this.rows[this.col][this.row];
    if(this.col){
      this.capture=true;this.refresh('Pilih A D E G N Q S T U V W Y Z, Spasi atau Shift. Esc untuk batal.');return;
    }
    if(id==='quality'){
      const n=qualityModes.indexOf(this.game.picture.mode);
      const quality=qualityModes[(n+dir+qualityModes.length)%qualityModes.length];
      change({quality});this.game.picture.select(quality);
      const tips={low:'Ringan  •  960 × 540. Efek cuaca lebih sedikit, gerakan dan petunjuk tetap lengkap.',
        hd:'HD  •  1280 × 720. Pilih Ringan jika permainan tersendat.',
        full:'Full HD  •  1920 × 1080. Membutuhkan lebih banyak daya grafis.',
        auto:'Otomatis  •  Kualitas turun bila gerakan sering tersendat.'};
      this.refresh(tips[quality]);return;
    }
    change({[id]:id==='ambient'?prefs.ambient+dir*10:!prefs[id]});
    this.refresh();
  }
  key(ev){
    if(ev.repeat||ev.ctrlKey||ev.metaKey||ev.altKey)return;
    const k=ev.key;
    if(this.capture){
      if(k==='Escape'){this.capture=false;this.refresh();return;}
      const error=bind(controls[this.row][0],k===' '?'SPACE':k.toUpperCase());
      this.capture=!!error;this.refresh(error||'Tombol disimpan. Gunakan arah panah sebagai alternatif.');return;
    }
    if(k==='Escape'){this.close();return;}
    if(k==='Enter'||k===' '){this.activate();return;}
    if(k==='Backspace'){this.resetKeys();return;}
    if(['-','+','='].includes(k)){this.col=0;this.row=6;this.activate(k==='-'?-1:1);return;}
    if(k==='ArrowLeft'||k==='ArrowRight')this.col=k==='ArrowLeft'?0:1;
    const n=this.rows[this.col].length;
    this.row=Math.min(this.row,n-1);
    if(k==='ArrowUp'||k==='ArrowDown')this.row=(this.row+n+(k==='ArrowUp'?-1:1))%n;
    this.refresh(!this.col&&this.rows[0][this.row].id==='quality'?'Tekan Enter untuk mengganti kualitas. Pilih Ringan bila permainan tersendat.':this.row===6&&!this.col?'Gunakan − dan + untuk mengatur suasana. Volume mengikuti pengaturan efek.':this.col?'Enter untuk memilih tombol baru. Backspace memulihkan semua tombol.':null);
  }
  close(){
    this.scene.get(this.owner).input.keyboard.resetKeys();
    this.scene.stop();this.scene.resume(this.owner);
  }
}

import Phaser from "../../vendor/phaser-adapter.js";
import {CARDS,LINKS,discovered,connect} from "../story/CaseFile.js";
import {icon} from "../story/Icons.js";
import {describe,CODES,codeIndex} from "../story/Signal.js";
import AudioManager from "../utils/AudioManager.js";

const gold='#ffda91',jade='#9ee4ce',gray='#b9c8c9',cream='#f5ead1',ink='#362631';
const serif='Georgia,serif';
const positions=CARDS.map((_,i)=>[139+(i%3)*174,i<3?193:372]);
const titles=['Papan bukti','Regu KKN','Riwayat'];
export default class CaseScene extends Phaser.Scene{
  constructor(){super('CaseScene');}
  create({radio=false}={}){
    this.scene.bringToTop();this.host=this.scene.get('GameScene');this.q=this.host.quest;
    this.radio=radio;this.closing=false;this.touch=this.host.touchControls.enabled;
    this.m=this.q.memory;this.f=this.m.file;
    this.tab=0;this.choice=null;this.focus=-1;this.cursor=0;this.result=-1;
    this.add.rectangle(480,270,960,540,0x080910,.84).setInteractive();
    this.surface=this.add.container(0,0);
    this.draw();
    this.input.keyboard.on('keydown',this.key,this);
    this.events.once('shutdown',()=>this.input.keyboard.off('keydown',this.key,this));
  }
  addTo(o){this.surface.add(o);return o;}
  box(x,y,w,h,c,b){
    const o=this.addTo(this.add.rectangle(x,y,w,h,c));if(b)o.setStrokeStyle(1,b);return o;
  }
  text(x,y,str,n=15,c=cream,middle=false,width=0,font='Arial,sans-serif'){
    const o=this.addTo(this.add.text(x,y,str,{fontFamily:font,fontSize:n+'px',fontStyle:'bold',lineSpacing:4,color:c,align:middle?'center':'left'}));
    if(width)o.setWordWrapWidth(width);
    return o.setOrigin(middle ? .5 : 0,width?0:.5);
  }
  hit(btn,id,fn){
    this.controls[id]=btn;
    btn.setInteractive({useHandCursor:true}).on('pointerdown',()=>{if(!this.closing)fn();});
  }
  draw(message=''){
    this.surface.removeAll(true);this.controls={};
    this.box(480,270,912,498,0x101e25,0xb9a06b);
    this.box(480,270,898,484,0x101e25,0x33434b);
    this.text(51,61,'Suara Keenam',25,gold,false,0,serif);
    titles.forEach((label,i)=>{
      const x=332+i*149,on=i===this.tab;
      const b=this.box(x,62,141,43,on?0x285048:0x192c34,on?0x92c8b0:0x48565d);
      this.hit(b,'tab'+i,()=>{this.tab=i;this.draw();});this.text(x,62,label,16,on?jade:cream,true);
    });
    const close=this.box(840,62,137,43,0x24333c,0x52636b);
    this.hit(close,'close',()=>this.close());this.text(840,62,this.radio?(this.f.links.length===3?'Pilih akhir  ›':'Ke gerbang'):this.touch?'Tutup':'Tutup   Esc',15,cream,true);
    this.box(480,94,858,1,0x4c5954);
    if(this.tab===0)this.evidence();
    if(this.tab===1)this.teamView();
    if(this.tab===2)this.history();
    this.box(480,461,855,1,0x4c5954);
    this.hint=this.text(480,485,message||(this.touch?'Ketuk dua bukti untuk menghubungkannya. Ketuk lagi untuk melepas pilihan.':'1–6   Pilih bukti      •      Panah + Enter   Pilih      •      Tab   Ganti halaman      •      Esc   Tutup'),14,gray,true);
    if(this.hint.width>844)this.hint.setFontSize(12);
    if(this.tab===1)this.hint.setText('Serahkan titipan di bendera untuk menambah kepercayaan Dimas, Sinta atau Bayu.');
    if(this.tab===2)this.hint.setText('Saat kembali ke permainan, buka MISI untuk membaca sandi atau memutar waktu.');
  }
  evidence(){
    const have=discovered(this.m),count=this.f.links.length;
    this.box(313,277,526,334,0x362c2b,0xa78056);
    const g=this.addTo(this.add.graphics());
    for(let i=0;i<18;i++)g.fillStyle(i%2?0x694735:0x463835,.24).fillRect(53,113+i*18,520,10);
    for(let i=0;i<230;i++)g.fillStyle(0xd0996b,.18).fillRect(54+(i*233)%516,114+(i*137)%322,2+i%3,1);
    const hot=[];
    CARDS.forEach((card,i)=>{
      const [x,y]=positions[i],open=have[i],on=this.choice===i;
      const done=this.f.links.some(k=>LINKS[k].pair.includes(i));
      this.box(x+4,y+5,150,121,0x221e20);
      const tile=this.box(x,y,150,121,open?(done?0xb9dbcb:0xf1dfb3):0x302b2a,open?0x9d7950:0x786454);
      if(on||this.cursor===i&&this.focus!==-1)tile.setStrokeStyle(3,on?0xff8a59:0xffcc78);
      this.hit(tile,'card'+i,()=>this.pick(i));
      const art=this.addTo(this.add.graphics());
      if(open)icon(art,card.icon,x,y-16,2.2);
      else this.text(x,y-14,'?',32,'#ab977d',true,0,serif);
      this.text(x-57,y-44,String(i+1),13,open?'#795543':'#ac9881',true);
      const title=this.text(x,y+20,open?card.title:'Belum ada',15,open?ink:'#e0c79e',true,0,serif);
      if(title.width>144)title.setFontSize(13);
      this.text(x,y+42,open?card.source:'CARI PETUNJUK',11,open?'#715341':'#a49482',true);
      hot.push([x,y+(i<3?58:-58),done,on]);
    });
    const string=this.addTo(this.add.graphics());
    for(const k of this.f.links){
      const [i,j]=LINKS[k].pair,[x,y]=hot[i],[end,bottom]=hot[j];
      const bend=k===2?-26:k===1?20:0;
      for(const [width,color,offset] of [[5,0x21171a,2],[2.5,[0xf48460,0xffca67,0x85e1c5][k],0]]){
        string.lineStyle(width,color).beginPath().moveTo(x,y+offset);
        for(let j=1;j<=24;j++){
          const t=j/24;
          string.lineTo(x+(end-x)*t,y+(bottom-y)*t+4*t*(1-t)*bend+offset);
        }
        string.strokePath();
      }
    }
    for(const [x,y,done,on] of hot){
      string.fillStyle(0x23161c,.66).fillCircle(x+2,y+3,6).fillStyle(done?0xcd3f2c:on?0xfbb746:0x855b40).fillCircle(x,y,6);
      string.fillStyle(0xffddae).fillCircle(x-1,y-2,2);
    }
    this.box(751,277,316,334,0x162b32,0x41545d);
    this.text(611,137,'BUKTI  '+have.filter(Boolean).length+'/6      •      TERHUBUNG  '+count+'/3',14,jade);
    this.box(750,159,279,1,0x41545d);
    let title='Siapa suara keenam?',body='Pilih dua kartu yang menjelaskan kejadian yang sama. Baca isinya untuk menemukan kaitan. Pilih kartu gelap untuk melihat lokasi.';
    const available=LINKS.findIndex((item,k)=>!this.f.links.includes(k)&&item.pair.every(i=>have[i]));
    if(available>=0&&count<3){
      title=LINKS[available].title;
      body=['Cari dua rekaman ucapan Rangga. Pilih kartu panggilan, lalu kartu kaset untuk membandingkan keduanya.',
        'Cari dua bukti yang sama-sama menyebut jam 17.56. Pilih kartu jam dan buku tamu.',
        'Pilih dua kartu kuning yang menjelaskan kelemahan suara palsu. Apa yang tertulis di prasasti dan apa yang kamu dengar di gerbang?'][available];
    }else if(count<3){
      title='Bukti tersimpan';
      body='Belum ada pasangan baru. Teruskan misi utama untuk menemukan bukti lainnya. Kartu hijau sudah terhubung.';
    }
    if(this.result>=0){title=LINKS[this.result].title;body=LINKS[this.result].result;}
    else if(this.focus>=0){
      const i=this.focus,c=CARDS[i];
      title=c.title;body=have[i]?c.detail:c.hint+(i===1||i===3||i===4?' Dua catatan di level itu juga cukup.':'');
    }else if(count===3){title='Satu tarikan napas';body='Sebutkan lima nama di gerbang untuk memutus kutukan dan memulangkan semua teman.';}
    const heading=this.text(611,175,title,19,gold,false,282,serif);
    this.detail=this.text(611,182+heading.height,body,15,cream,false,276);
    const line=347;
    if(this.detail.y+this.detail.height>line-2)this.detail.setFontSize(14);
    this.box(750,line,279,1,0x41545d);
    const next=LINKS.find((_,k)=>!this.f.links.includes(k))?.title;
    this.text(611,366,next&&next!==title?'Pertanyaan berikutnya':'Langkah berikutnya',13,jade);
    const todo=!next?(this.f.end?'Lanjut ke posko terakhir.':'Kembali ke gerbang dan pilih “Sebut lima nama”.'):
      next!==title?next:this.choice!==null?'Pilih kartu pasangannya.':available>=0?'Pilih dua kartu kuning yang berkaitan.':'Ikuti penanda misi untuk melanjutkan cerita.';
    this.text(611,384,todo,16,gold,false,278,serif);
  }
  pick(i){
    if(this.tab!==0||!CARDS[i])return;
    this.focus=this.cursor=i;this.result=-1;
    if(!discovered(this.m)[i]){this.choice=null;this.draw('Petunjuk ini belum ditemukan. Lokasinya tertulis di sebelah kanan.');return;}
    const solved=this.f.links.find(k=>LINKS[k].pair.includes(i));
    if(solved!==undefined){this.choice=null;this.result=solved;this.draw('Kaitan sudah ditemukan. Pilih kartu lain untuk melanjutkan.');return;}
    if(this.f.end){this.draw('Keputusan di gerbang sudah diambil. Bukti masih bisa dibaca.');return;}
    if(this.choice===i){this.choice=null;this.draw();return;}
    if(this.choice===null){
      this.choice=i;
      const pair=LINKS.find(row=>row.pair.includes(i)).pair.find(j=>j!==i);
      this.draw(discovered(this.m)[pair]?'Dipilih • '+CARDS[i].title+'. '+(this.radio?'Pilih '+CARDS[pair].title+' untuk melengkapinya.':'Sekarang pilih kartu pasangannya.'):'Pasangannya belum ada. Lanjutkan misi utama dulu.');
      return;
    }
    const k=connect(this.m,this.choice,i);
    this.choice=null;
    if(typeof k==='number'){
      this.result=k;this.host.saveProgress();this.q.refresh();
      this.host.session.bus.emit('case:link',{pair:k});AudioManager.playCoin();
      this.draw(this.f.links.length===3?'Bukti lengkap! Kembali ke gerbang dan pilih “Sebut lima nama”.':'Bukti terhubung. Pilih kartu hijau untuk membaca kembali kesimpulan.');
    }else{AudioManager.playTone(155,'sine',.17,.12);this.draw('Kedua kartu ini menjawab pertanyaan berbeda. Coba lagi tanpa kehilangan bukti.');}
  }
  teamView(){
    const m=this.m,w=this.host.session.world.state;
    this.q.party.forEach((friend,i)=>{
      const x=261+(i%2)*438,y=187+Math.floor(i/2)*171;
      this.box(x,y,419,153,0x172c33,friend.missing?0xc35d51:0x44565a);
      this.box(x-157,y,75,126,0x102129);
      this.addTo(this.add.image(x-157,y+1,friend.id).setScale(3.4));
      this.text(x-105,y-50,friend.name,21,gold,false,0,serif);
      for(let n=0;n<3;n++)this.box(x+111+n*30,y-50,24,9,n<friend.trust?0x8cdbc0:0x40545b);
      const off=i<3&&i>=this.q.level||i===3&&!m.choice;
      const status=off?(i===3?'Dicari di rumah tua':i===2?'Menunggu di candi':'Menunggu di hutan'):friend.action;
      this.text(x-105,y-23,status,15,friend.missing?'#ff9980':jade);
      const message=friend.ready?friend.gift:friend.missing?(i+1===this.q.level&&!this.f.end?'Titip bekal di bendera sebelum berangkat.':'Cari cara menolongnya di gerbang.'):
        i===3?(this.f.naya==='quiet'?'Radio ditutup. Tali tidak disiapkan.':'Bicarakan rasa takutmu di rumah tua.'):
        w.survival.helped.includes(i+1)?'Titipan sampai. Kontak pulih.':off?'Akan bergabung di level berikutnya.':
        this.f.jobs[i]==='search'?'Cari '+friend.object.toLowerCase()+' '+friend.spot+'.':'Bantu penyelidikan atau titipkan bekal.';
      this.text(x-105,y-5,message,15,cream,false,295);
    });
    this.text(480,447,'Kepercayaan   •   0 berisiko hilang kontak   /   2–3 bantuan aktif',13,gray,true);
  }
  history(){
    const m=this.m;
    const lines=[
      ['01    Panggilan','Naya mendengar suaraku menyuruhnya pergi ke rumah tua. Aku belum menyentuh radio.'],
      ['02    Desa',!m.heard?'Temukan radio gardu di kanan.':(m.warned?'Dimas percaya pada pesan Naya.':'Sampaikan sandi kepada Dimas setelah memutar waktu.')+' Sandi '+CODES[codeIndex(m)]+'.'],
      ['03    Hutan',m.choice?'Tanda Naya adalah '+(m.choice==='guide'?'lampu teras.':'suara kaset.')+(m.file.naya==='truth'?' Tali merah sudah disiapkan.':''):'Hubungi Naya melalui radio rumah tua.'],
      ['04    Candi',m.rescued?'Naya mengenali tanda kita. '+(this.f.end?'Keputusan terakhir sudah diambil.':'Putuskan nasib radio di gerbang.'):'Ulangi tanda dari rumah tua di gerbang candi.'],
      ['Misi sekarang',this.q.seals.active?this.q.label+' di '+this.host.exploration.data.zones[this.q.seals.done+3].name+'. Ikuti penanda emas.':describe(m,this.q.level)]
    ];
    lines.forEach(([name,str],i)=>{
      const y=137+i*67;
      this.box(480,y+3,852,60,i===4?0x24433e:0x192e36);
      this.text(69,y+3,name,16,i===4?jade:gold);
      this.text(265,y-17,str,15,cream,false,620);
    });
  }
  key(e){
    if(e.repeat||this.closing)return;
    const code=e.code;
    if(code==='Escape'||code==='KeyK'){this.close();return;}
    if(code==='Tab'){e.preventDefault?.();this.tab=(this.tab+1)%3;this.draw();return;}
    if(this.tab!==0)return;
    if(/^Digit[1-6]$/.test(code))this.pick(Number(code.slice(-1))-1);
    if(code==='Enter'||code==='Space')this.pick(this.cursor);
    const d={ArrowRight:1,ArrowLeft:-1,ArrowDown:3,ArrowUp:-3}[code];
    if(d){this.cursor=(this.cursor+6+d)%6;this.focus=this.cursor;this.result=-1;this.draw();}
  }
  close(){
    if(this.closing)return;this.closing=true;
    const s=this.host;s.saveProgress();s.input.keyboard.resetKeys();s.player.controls.clear();
    if(this.radio){
      const r=this.scene.get('RadioScene');r.renderPage('verdict');r.covered=false;
      this.scene.resume('RadioScene');
    }else{
      s.isPaused=false;s.interaction.lockout=260;s.touchControls.visible(true);this.scene.resume('GameScene');
    }
    this.scene.stop();
  }
}

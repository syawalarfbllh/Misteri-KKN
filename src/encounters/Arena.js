import {hintKeys,prefs} from "../ui/Preferences.js";
import {Effigy} from "./Effigy.js";
import {POSTS,FLOOR,RUN,EXIT,ATTACK} from "./Trials.js";
import {drawRune} from "../world/Secrets.js";
export const gold='#ffda8d',mint='#9debcf';
const honey=0xffce72,green=0x7ef2ca,red=0xff7353;
export function label(s,x,y,value,size,color='#f6ebcf',depth=30,serif=false){
  return s.add.text(x,y,value,{fontFamily:serif?'Georgia,serif':'Arial,sans-serif',
    fontSize:size+'px',align:'center',color}).setOrigin(.5).setScrollFactor(0).setDepth(depth);
}
export function button(s,x,y,width,txt,fn,depth=36,lit=false){
  const normal=lit?0x244e45:0x10212c;
  const bg=s.add.rectangle(x,y,width,45,normal,.99).setStrokeStyle(1.5,lit?0x8ae0b9:0x8b8665)
    .setDepth(depth).setScrollFactor(0).setInteractive({useHandCursor:true})
    .on('pointerover',()=>bg.setFillStyle(0x365856)).on('pointerout',()=>bg.setFillStyle(normal))
    .on('pointerdown',fn);
  const text=label(s,x,y,txt,16,lit?mint:gold,depth+1);
  return {bg,text,show(v){bg.setVisible(v);text.setVisible(v);}};
}
export function backdrop(s,level,alpha){
  const image=s.add.image(480,270,'bg_level_'+level).setScrollFactor(0);
  image.setScale(Math.max(960/image.width,540/image.height));
  s.add.rectangle(480,270,960,540,0x040917,alpha).setDepth(1).setScrollFactor(0);
  return image;
}
function symbol(g,n,x,y,c){
  g.lineStyle(3,c);
  if(n===1||n===3){
    const d=n===1?-1:1;
    g.lineBetween(x,y-d*8,x,y+d*8).lineBetween(x,y+d*8,x-7,y).lineBetween(x,y+d*8,x+7,y);
  }else{
    const d=n===2?1:-1;
    g.lineBetween(x-d*8,y,x+d*8,y).lineBetween(x+d*8,y,x,y-7).lineBetween(x+d*8,y,x,y+7);
  }
}
function glyphRow(g,items,x,y,highlight,clue){
  const w=items.length*31;
  g.fillStyle(0x08121e,.94).fillRoundedRect(x-w/2-6,y-17,w+12,34,7);
  items.forEach((k,i)=>{
    const xx=x+(i-(items.length-1)/2)*31;
    if(highlight===i)g.fillStyle(0x36645c).fillRect(xx-14,y-14,28,28);
    if(clue===i)g.lineStyle(2,honey).strokeRect(xx-14,y-14,28,28);
    if(i<=highlight||highlight<0)symbol(g,k,xx,y,highlight===i?green:0xffedc0);
    else g.fillStyle(0x536073).fillCircle(xx,y,2);
  });
}
function glow(g,x,y,col,sz){
  for(let i=1;i<=4;i++)g.fillStyle(col,.09).fillCircle(x,y,sz*i*.25);
}
function fixed(s,z){return s.add.graphics().setDepth(z).setScrollFactor(0);}
export class Arena {
  constructor(s){
    this.scene=s;
    const t=s.model,mirror=t.key==='mirror',forest=t.key==='forest';
    this.pic=backdrop(s,t.spec.bg,mirror? .69:.50);
    this.hero=new Effigy(s,t.key,480,mirror?185:208,mirror?1.03:1.70);
    this.ambient=fixed(s,2);this.marks=fixed(s,5);this.fx=fixed(s,12);
    this.outfit=s.player.skinPrefix;
    this.shadows=POSTS.map(x=>s.add.sprite(x,277,this.outfit+'stand').setScale(.17).setOrigin(.5,.96).setAlpha(.84).setScrollFactor(0).setDepth(6).setVisible(false));
    const base=fixed(s,2);
    const rim=forest?0x8bcb9c:mirror?0x94baf4:0xc47b58;
    for(const d of [-1,1]){
      const side=d===-1?0:960;
      for(let i=0;i<7;i++){
        const x=side-d*(7+i*17),y=FLOOR-260+i*21;
        base.fillStyle(0x050e19,.79).fillRect(x-9,y,19,FLOOR-y);
        base.fillStyle(0x142031).fillRect(x-10,y,20,5);
        for(let j=1;j<5;j++)base.fillStyle(rim,.3).fillRect(x-11,y-j*4,22,1);
      }
    }
    base.fillStyle(0x07101b).fillRect(0,FLOOR,960,152);
    for(let j=0;j<7;j++)for(let i=-1;i<18;i++){
      const x=i*57+(j%2)*26,y=FLOOR+3+j*22;
      base.fillStyle(j%3?0x1a2430:0x202b35,.96-j*.14).fillRect(x,y,55,20);
      base.fillStyle(rim,.36-j*.05).fillRect(x,y,55,2);
      for(let k=0;k<6;k++)base.fillStyle(0x07101b,.38).fillRect(x+(k*29+i*11+67)%43,y+3+(k*7+i*3+35)%14,9,2);
    }
    base.fillStyle(rim).fillRect(0,FLOOR,960,3);
    const hud=fixed(s,25);
    hud.fillStyle(0x080f1b,.96).fillRect(12,10,936,55).lineStyle(1,0x88734c).strokeRect(12,10,936,55);
    label(s,34,37,t.spec.name,20,gold,30,true).setOrigin(0,.5);
    label(s,680,37,'FOKUS',13,mint).setOrigin(1,.5);
    this.head=label(s,448,36,'',15);
    this.task=label(s,480,87,'',18,gold).setBackgroundColor('#0b1420').setPadding(12,5);
    this.info=label(s,480,443,'',16).setBackgroundColor('#0a1520').setPadding(9,6).setWordWrapWidth(s.touch?355:439).setLineSpacing(3);
    this.help=label(s,480,497,'',14,mint);
    this.options=button(s,883,37,106,'Jeda',()=>s.pauseTrial());
    this.replay=button(s,842,102,178,s.touch?'Lihat ulang':'Lihat ulang  [H]',()=>s.replay());
    this.replay.show(false);
    this.status=fixed(s,27);
  }
  draw(t,p){
    const s=this.scene,g=this.marks.clear(),fx=this.fx.clear(),b=this.ambient.clear(),ui=this.status.clear();
    const esc=t.mode==='escape',time=t.total,cam=s.cameras.main,forest=t.key==='forest',mirror=t.key==='mirror';
    const hot=t.mode==='warning'?t.progress:t.mode==='impact'?1:t.mode==='listen'?t.noise/100:0;
    cam.scrollX=esc?Math.max(0,Math.min(p.x-302,2260)):0;
    const left=cam.scrollX;
    this.pic.x=480-left*.106;
    this.hero.visible(!esc);
    if(!esc)this.hero.paint(time,t.mode!=='sleep',t.stage,hot);
    const coat=forest?green:mirror?0x80bdff:0xff9160;
    for(let j=1;j<64;j++){
      const x=(j*173+1090+Math.sin(time/940+j)*12-left*.27)%970;
      const y=380-((time*(.011+(j%5)*.003)+j*137)%329);
      b.fillStyle(coat,.37+(j%6)*.095).fillRect(x,y,j%3+1,j%3+1);
    }
    for(let j=0;j<4;j++){
      const x=((j*275+1080-left*.42)%1100)-70,y=101+(j%3)*35;
      b.fillStyle(0x18222c).fillRect(x-1,0,2,y);
      glow(b,x,y,coat,33);
      b.fillStyle(0x231624).fillRect(x-10,y-15,20,32).fillRect(x-4,y+15,8,9);
      b.fillStyle(coat).fillRect(x-7,y-11,14,24).fillStyle(0xffedac).fillRect(x-3,y-9,6,20);
    }
    const stage=Math.min(t.stage+1,t.spec.stages);
    this.head.setText((s.campaign?'FASE  ':'LATIHAN  ')+stage+'  /  '+t.spec.stages);
    for(let i=0;i<t.limit;i++){
      const x=698+i*25,y=37,col=i<t.life?green:0x556371;
      ui.fillStyle(col).fillTriangle(x,y-9,x+8,y,x-8,y).fillTriangle(x,y+9,x+8,y,x-8,y);
      if(i>=t.life)ui.fillStyle(0x111923).fillCircle(x,y,5);
    }
    if(t.shield>0){
      ui.lineStyle(8,red,.52*t.shield/1200).strokeRect(4,4,952,532);
      p.visual.setAlpha(.55+.4*Math.abs(Math.sin(time*.014)));
    }else p.visual.setAlpha(1);
    const act=s.touch?'AKSI':'E',duck=s.touch?'TUNDUK':'S / ↓',jump=s.touch?'LOMPAT':'Spasi';
    let task='',info='',help=s.touch?'Gunakan tombol arah dan AKSI':'A / D   Bergerak     •     E   Aksi     •     Esc   Jeda';
    const meter=(f,c)=>{
      ui.fillStyle(0x030915,.95).fillRect(303,106,354,11);
      ui.fillStyle(c).fillRect(307,109,346*f,5);
    };
    if(!esc)for(const [i,x] of POSTS.entries()){
      const focus=t.near===i,active=forest&&i===t.bell;
      const col=active?honey:focus?green:0xc5b89b;
      if(focus)g.fillStyle(green,.16).fillRect(x-57,FLOOR-61,114,61);
      g.fillStyle(col).fillRect(x-59,FLOOR-2,118,4);
      if(forest){
        const y=289;
        if(active)glow(g,x,y,honey,48);
        g.lineStyle(3,0x382a2b).lineBetween(x,227,x,y-26);
        g.fillStyle(0x17131e).fillRect(x-10,y-29,20,12).fillRect(x-20,y-18,40,36);
        g.fillStyle(active?honey:0x61736a).fillRect(x-16,y-16,32,29).fillRect(x-22,y+12,44,5).fillCircle(x,y+21,4);
        g.fillStyle(active?0xbf6e32:0x303f47).fillRect(x-16,y-11,32,4).fillRect(x-16,y+6,32,3);
        if(active){
          g.fillStyle(0xfff0ba).fillRect(x-12,y-15,5,26);
          g.fillTriangle(x-12,229,x+12,229,x,241);
        }
      }else if(!mirror){
        const y=292,lit=t.mode==='runes';
        g.fillStyle(0x151625).fillCircle(x,y,26).lineStyle(2,lit?honey:0x54606d).strokeCircle(x,y,25);
        drawRune(g,t.runes[i],x,y,lit?(focus?green:honey):0x898897,13);
      }
    }
    this.replay.show(mirror&&t.mode==='choose'&&s.screen==='play');
    if(forest){
      const sleeping=t.mode==='sleep',listening=t.mode==='listen';
      task=sleeping?'Terlelap   •   Bunyikan lonceng emas':listening?'Ia mendengar   •   Tahan '+duck:'Mata akan membuka   •   Tahan '+duck;
      info=sleeping?(t.near===t.bell?act+'   Bunyikan lonceng':'Dekati lonceng emas '+(p.x<POSTS[t.bell]?'→':'←')):listening?'Kecurigaan   '+Math.round(t.noise)+'%':'Bergerak pelan sambil menunduk.';
      meter(listening?t.noise/100:sleeping?1-t.progress:t.progress,listening?red:sleeping?green:honey);
    }else if(mirror){
      const a=t.clones;
      task=t.mode==='watch'?'Amati gerak Rangga':'Bayangan mana yang berbeda?';
      glyphRow(ui,a.ref,480,124,t.beat,t.ally?a.column:-1);
      this.shadows.forEach((sprite,i)=>{
        const x=POSTS[i],k=a.copies[i][t.beat],beat=(t.progress*a.ref.length)%1;
        g.fillStyle(0x111825,.89).fillEllipse(x,278,91,11);
        const step=Math.sin(beat*Math.PI);
        sprite.setVisible(true).setTexture(this.outfit+(k===1?'jump':k===0||k===2?'run_'+(1+Math.floor(beat*5)):k===3?'land':'stand'))
          .setFlipX(k===0).setPosition(x+(k===2?1:k===0?-1:0)*step*19,278-(k===1?step*40:0));
        const scale=.17;
        sprite.setScale(scale);
        glyphRow(fx,a.copies[i],x,300,t.beat,t.ally?a.column:-1);
      });
      info=t.mode==='watch'?'Baca tanda dari kiri ke kanan.':'Dekati peniru yang salah, lalu tekan '+act+'.';
    }else if(esc){
      task='Lari ke gerbang   →   '+Math.min(100,Math.floor(p.x*100/EXIT))+'%';
      meter(Math.min(1,p.x/EXIT),green);
      const next=RUN.find(([x])=>x+29>p.x);
      info=!next?'Terus ke kanan!':next[1]==='root'?jump+'   Lompati akar':duck+'   Tunduk di bawah bilah';
      help=s.touch?'LARI   •   LOMPAT   •   TUNDUK':'D   Maju     •     Shift   Lari     •     S   Tunduk';
      const wall=t.wall-left;
      if(wall>-50){
        fx.fillStyle(0x641622,.65).fillRect(0,65,Math.max(0,wall),323);
        for(let i=0;i<43;i++)fx.fillStyle(i%3===1?red:0xc73439,.7).fillRect(wall-17+Math.sin(i+time*.012)*13,88+i*7,19,13);
      }
      for(const [x,type] of RUN){
        const X=x-left;if(X< -60||X>1020)continue;
        const y=FLOOR-(type==='root'?0:35),dir=type==='root'?-1:1;
        g.fillStyle(red,.22).fillRect(X-29,FLOOR-62,58,62);
        if(type==='blade')g.fillStyle(0x251523).fillRect(X-24,142,48,y-165).fillStyle(0xda644e).fillRect(X-22,143,3,y-165);
        for(let i=-1;i<=1;i++){
          const h=X+i*17,b=type==='root'?y:y-31;
          g.fillStyle(red).fillTriangle(h-10,b,h+8,b,h+1,b+dir*30);
          g.fillStyle(0xffd994).fillTriangle(h-8,b,h-4,b,h+1,b+dir*30);
        }
      }
      const xx=EXIT-left;
      g.fillStyle(0x8affe2,.28).fillRect(xx-25,173,100,215);
      for(const dx of [-31,75])g.fillStyle(honey).fillRect(xx+dx,164,8,224);
      g.fillStyle(green).fillRect(xx-51,164,155,10);
    }else if(t.mode==='runes'){
      task='Rantai melemah   •   Ikuti urutan';
      const count=t.order.length;
      for(let j=0;j<count;j++){
        const x=480+(j-(count-1)/2)*53,y=149;
        ui.fillStyle(0x0b131e).fillCircle(x,y,21).lineStyle(2,j===t.stepIndex?honey:0x626761).strokeCircle(x,y,21);
        drawRune(ui,t.order[j],x,y,j<t.stepIndex?green:j===t.stepIndex?honey:0xc2b698,11);
      }
      meter(1-t.progress,green);
      info=act+'   Pilih lambang yang dilingkari emas.';
    }else{
      const warn=t.mode==='warning',impact=t.mode==='impact';
      task=warn?ATTACK[t.attack]:impact?'Serangan lewat':'Bersiap menghindar';
      if(warn||impact){
        const roots=t.attack==='roots',wave=t.attack==='wave';
        const x=roots?t.targetX-86:0,w=roots?172:960;
        const y=FLOOR-(roots?90:wave?25:66),h=roots?90:wave?25:31;
        fx.fillStyle(red,impact&&!prefs.reduced? .65:.22).fillRect(x,y,w,h).lineStyle(2,red).strokeRect(x,y,w,h);
        for(let j=0;j<w-14;j+=21)fx.lineStyle(2,0xffbc83,.75).lineBetween(x+j,y+h,x+j+14,y);
        if(warn)meter(t.progress,red);
        info=roots?'Jauhi bidang merah.':wave?jump+'   Lompat sebelum garis penuh.':duck+'   Tetap menunduk sampai bilah lewat.';
      }else info='Perhatikan tanda serangan di atas.';
      help=s.touch?'Gunakan HINDAR untuk mengelak':'Spasi   Lompat     •     S   Tunduk     •     Q   Hindar';
    }
    this.task.setText(hintKeys(task));
    const color=t.notice?"#ffb5a3":"#f8ead1";
    if(this.info.style.color!==color)this.info.setColor(color);
    this.info.setText(hintKeys(t.notice||info));
    this.help.setText(hintKeys(help));
  }
}

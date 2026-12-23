import {hintKeys} from "../ui/Preferences.js";
import {CODES,codeIndex} from "../story/Signal.js";
import {page,skyline,line,prose,tab,ink,rust,muted,face} from "../ui/Notebook.js";
import {bearing,directions} from "../ui/Guide.js";
import Phaser from "../../vendor/phaser-adapter.js";
import {bridgeRect,zoneIndex} from "../world/Geometry.js";
import {LEVEL_CONFIGS} from "../config/levels.js";

export default class RouteMap extends Phaser.Scene{
  constructor(){super('RouteMap');}
  create(){
    this.scene.bringToTop();
    this.parentGame=this.scene.get('GameScene');this.closing=false;
    const s=this.parentGame,exp=s.exploration,model=exp.data,world=s.session.world.state;
    const touch=s.touchControls.enabled;
    const q=s.quest;
    const r=q?bearing(q,s.player,touch,hintKeys('E')):null;
    const dest=q?q.targetX:!world.bridgeOpen?model.switch.x:s.levelConfig.goalX;
    const where=x=>model.zones[zoneIndex(s.levelConfig,x)]?.name||'Posko';
    const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
    const px=x=>70+820*clamp(x/s.levelWidth,0,1);
    const me=px(s.player.x),goal=dest==null?null:px(dest);
    const dot=(g,x,y,color,r)=>g.fillStyle(0xfff3d3).fillCircle(x,y,r+2).fillStyle(color).fillCircle(x,y,r);
    const here=where(s.player.x),atGoal=goal!==null&&(r?r.near:Math.abs(s.player.x-dest)<29);
    const draw=(mode='route',chapter=s.currentLevel)=>{
      this.children.removeAll(true);
      const buttons=[['Rute',()=>draw()],['Temuan',()=>draw('items')],['Catatan',()=>draw('pages')],['Tutup peta',()=>this.close()]];
      const m=mode==='route'?here+'  •  '+(r?.where||'')+'\n'+(r?.prompt||'Ikuti jalan ke posko.'):mode==='items'?'Besek dan bukti bisa diambil sambil berjalan. Kumpulkan dua catatan untuk membuka ruang rahasia.':'';
      this.mobile={title:mode==='pages'?'Catatan tambahan':mode==='items'?'Temuan':(r?.title||'Peta perjalanan'),message:m,actions:buttons};
      page(this);
      line(this,64,65,'Peta perjalanan',28,ink,'bold',0,300,face);
      tab(this,421,63,114,'Rute',()=>draw(),mode==='route',41);
      tab(this,563,63,148,'Temuan',()=>draw('items'),mode==='items',41);
      tab(this,702,63,112,'Catatan',()=>draw('pages'),mode==='pages',41);
      tab(this,835,63,122,touch?'Tutup':'Tutup  Tab',()=>this.close(),false,41);
      this.add.rectangle(480,96,830,1,0xb6a582);
      if(mode==='pages'){
        const names=['','Desa','Hutan','Candi'];
        for(let i=1;i<=3;i++)tab(this,174+226*(i-1),137,215,'Bab '+i+'    '+names[i],i===s.currentLevel||Object.hasOwn(world.archive,i)?()=>draw('pages',i):null,chapter===i);
        const found=chapter===s.currentLevel?world.pages:world.archive[chapter]||[];
        line(this,891,137,found.length+' dari 3',17,rust,'bold',1);
        LEVEL_CONFIGS[chapter].exploration.pages.forEach((p,i)=>{
          const y=201+93*i,known=found.includes(i);
          this.mobile.message+=(known?p.title+' — '+p.body:p.hint)+'\n';
          line(this,68,y,known?p.title:'Catatan '+(i+1),19,known?ink:muted,'bold',0,207,face);
          prose(this,290,y-12,known?p.body:p.hint,593,70,18);
          this.add.rectangle(480,y+65,826,1,0xc7b995);
        });
        line(this,66,473,'Dua catatan membuka ruang rahasia. Kamu tetap bisa pulang tanpa mencarinya.',17,muted);
        return;
      }
      line(this,65,122,mode==='items'?'Temuan di sekitar jalur':r?.title||'Capai posko',23,ink,'bold',0,550,face);
      line(this,892,122,mode==='items'?'Kegiatan tambahan':r?.where||'Latihan',18,rust,'bold',1);
      const g=skyline(this);
      g.fillStyle(0x384b3c).fillRect(66,215,827,25);
      const bx=bridgeRect(s.levelConfig);
      for(const pit of s.geometry.pits){
        const x=px(pit.left),w=px(pit.right)-x;
        g.fillStyle(0x1d302a).fillRect(x,206,w,34);
        if(Math.abs(bx.left-pit.left)<1){
          g.fillStyle(world.bridgeOpen?0xeec278:0xe18465);
          if(world.bridgeOpen)g.fillRect(x,206,w,4);
          else {g.fillRect(x,188,3,21);g.fillRect(x+w-3,188,3,21)}
        }
      }
      const mark=(x,y,label,col)=>{
        const lx=clamp(x,120,838),w=110;
        g.lineStyle(2,col).lineBetween(x,222,lx,y);
        g.fillStyle(col).fillRect(lx-w/2,y-15,w,30);
        line(this,lx,y,label,16,'#fff6dd','bold',.5,w-10);
      };
      if(mode==='route'){
        if(goal!==null){
          g.lineStyle(3,0xffd26e);
          for(let x=Math.min(me,goal);x<Math.max(me,goal)-1;x+=11)g.lineBetween(x,222,Math.min(Math.max(me,goal),x+6),222);
          if(!atGoal){
            const near=Math.abs(me-goal)<16;
            mark(goal,173,'Tujuan',0x993b2e);dot(g,goal,near?205:222,0xaf3423,6);
          }
        }
        mark(me,261,atGoal?'Di tujuan':'Kamu',0x1d4736);dot(g,me,222,0x146347,6);
        const target=dest==null?'Buka Misi':where(dest);
        line(this,65,305,here+(here===target?'':'   →   '+target),19,rust,'bold',0,820);
        const info=q?directions(q,touch?'AKSI':hintKeys('E'),CODES[codeIndex(q.memory)]).replace('Pilih “Putar waktu” di bawah','Buka Misi dan pilih “Putar waktu”'):world.bridgeOpen?'Jembatan sudah terbuka. Terus ke kanan menuju posko.':'Dekati tuas merah dan turunkan jembatan. Lanjut ke posko di kanan.';
        prose(this,65,324,info,827,63,18);
      }else{
        for(const b of s.pack?.layout.fog||[])g.fillStyle(0xfa958b).fillRect(px(b.left),236,px(b.right)-px(b.left),4);
        for(const b of s.pack?.layout.baskets||[])if(!s.pack.state.sealed.includes(b.index))dot(g,px(b.x),230,0x8a352a,4);
        model.pages.forEach((p,i)=>{if(!world.pages.includes(i))g.fillStyle(0xffde79).fillRect(px(p.x)-4,201,8,13)});
        const door=px(exp.door.x);
        g.lineStyle(3,0xeac2ff).strokeRect(door-5,200,10,14);
        if(q?.needsObject)dot(g,px(q.job.x),204,0x17967d,5);
        dot(g,me,222,0x146347,6);
        const pairs=[[0x146347,'Kamu'],[0xf7cb42,'Catatan'],[0xc690e3,'Ruang rahasia'],[0x8a352a,'Besek'],[0xe16d5a,'Kabut'],[0x17967d,'Bukti']];
        pairs.forEach(([t,label],i)=>{const x=[74,186,325,530,657,775][i];dot(g,x,270,t,7);line(this,x+15,270,label,16,ink,'bold')});
        line(this,66,312,world.secret?'Segel sudah dibuka':world.pages.length>=2?'Ruang rahasia sudah terbuka':'Cari dua catatan untuk membuka ruang rahasia',19,ink,'bold');
        prose(this,66,342,(q?.needsObject?'Bukti di jalur ini berupa '+q.job.object.toLowerCase()+'. ':'')+'Buka Catatan untuk membaca isi atau petunjuk lokasinya.',821,44,17);
      }
      this.add.rectangle(480,390,828,1,0xac9c80);
      line(this,65,413,'Pindah ke bendera',18,ink,'bold');
      line(this,271,413,s.checkpointFlags.some(cp=>exp.canTravel(cp.id))?'Pilih bendera aktif untuk langsung pindah.':'Aktifkan bendera di jalan lalu berdiri di tempat aman.',15,muted,'normal',0,450);
      if(q&&exp.canVisitShop())buttons.push(['Ke warung',()=>this.shop()]);
      if(q)tab(this,818,413,140,touch?'Ke warung':'Ke warung  W',exp.canVisitShop()?()=>this.shop():null,false,33,15);
      for(const cp of s.checkpointFlags){
        const ok=exp.canTravel(cp.id),x=132+139*cp.id;
        if(ok)buttons.push(['Ke bendera '+(cp.id+1)+' • '+where(cp.x),()=>this.travel(cp.id)]);
        if(!cp.active){
          g.lineStyle(1.7,0x8c7c60).lineBetween(x-21,455,x-21,476).fillStyle(0xab9b78).fillTriangle(x-21,455,x-6,459,x-21,465);
          line(this,x+10,465,''+(cp.id+1),18,muted,'bold',.5);
          continue;
        }
        tab(this,x,465,132,'',ok?()=>this.travel(cp.id):null,ok,51);
        line(this,x,455,'Bendera '+(cp.id+1),14,ok?'#e2dcc2':muted,'normal',.5);
        line(this,x,474,cp.active?where(cp.x):'Belum aktif',15,ok?'#fff6da':muted,'bold',.5,121);
      }
    };
    draw();
    this.input.keyboard.on('keydown',this.onKey,this);
    this.events.once('shutdown',()=>this.input.keyboard.off('keydown',this.onKey,this));
  }
  onKey(e){
    if(e.repeat)return;
    if(e.code==='Tab'||e.code==='Escape'){e.preventDefault();this.close();}
    if(e.code==='KeyW')this.shop();
    if(/^Digit[123456]$/.test(e.code))this.travel(Number(e.code.slice(-1))-1);
  }
  shop(){if(!this.closing&&this.parentGame.exploration.visitShop())this.close();}
  travel(id){if(!this.closing&&this.parentGame.exploration.travel(id))this.close();}
  close(){
    if(this.closing)return;
    this.closing=true;
    const s=this.parentGame;
    s.isPaused=false;s.touchControls.visible(true);s.player.controls.clear();
    s.input.keyboard.resetKeys();this.scene.resume('GameScene');this.scene.stop();
  }
}

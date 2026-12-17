// Pure simulation. The scene supplies movement from Arcade and renders this
// model. Timers only run while accepting input. Positions are logical pixels.
export const FLOOR=388;
export const POSTS=[234,480,726];
export const EXIT=3070;
export const RUN=[
  [515,'root'],[850,'blade'],[1220,'root'],[1540,'root'],
  [1915,'blade'],[2310,'root'],[2610,'blade'],[2880,'root']
];
export const BOOK={
  forest:{
    name:'Penghuni Hutan',area:'Telaga Sunyi',verb:'Redakan penghuni',level:2,seal:1,stages:3,bg:2,
    story:'“Rangga, ini Sinta. Ada yang mendengar langkahmu. Bunyikan tiga lonceng supaya aku bisa menuntun Naya keluar.”',
    rules:'Saat matanya terbuka, tahan TUNDUK dan bergerak pelan. Saat terlelap, dekati lonceng emas lalu tekan AKSI.',
    boon:'Sinta menahan suara langkahmu. Penghuni lebih lambat curiga.',
    ending:'“Aku menemukannya, Ga! Tapi di belakang Naya ada dua orang yang wajahnya sama persis denganmu.”'
  },
  mirror:{
    name:'Bayangan Rangga',area:'Teras Batu',verb:'Kenali si peniru',level:3,seal:0,stages:3,bg:3,
    story:'Bayu berbisik di radio. “Ada yang mencuri suaramu di hutan. Ia hafal wajahmu, tapi selalu salah meniru satu gerakan.”',
    rules:'Bandingkan gerak tiga bayangan dengan contoh di atas. Dekati satu bayangan yang berbeda, lalu tekan AKSI. Amati lagi jika ragu.',
    boon:'Bayu memberi tanda pada kolom gerakan yang perlu dibandingkan.',
    ending:'Bayangan itu lepas dari kakimu. Dari balik gerbang terdengar suaramu sendiri memanggil nama Naya.'
  },
  guardian:{
    name:'Penjaga Kutukan',area:'Pelataran',verb:'Putuskan kutukan',level:3,seal:2,stages:4,bg:3,
    story:'Dari radio terdengar suara Naya. “Penjaga mengikat gerbang dengan tiga rantai. Putuskan ikatannya. Aku akan menunggu di radio.”',
    rules:'Hindari serangan sesuai tanda. Saat rantai melemah, sentuh lambang berurutan dengan AKSI. Sesudah rantai ketiga, lari ke gerbang.',
    boon:'Naya menahan gerbang lebih lama saat kamu merangkai lambang.',
    ending:'Gerbang terbuka. Di seberang jurang, radio kembali menyala. Sekarang kamu bisa memanggil Naya dengan tanda yang kalian sepakati.'
  }
};
export const IDS=Object.keys(BOOK);
export const atSeal=(level,index)=>IDS.find(k=>BOOK[k].level===level&&BOOK[k].seal===index);
export function readTrial(value,level,done){
  const key=atSeal(level,done);
  if(!key||value?.key!==key)return null;
  return {key,stage:Number.isInteger(value.stage)&&value.stage>=0&&value.stage<BOOK[key].stages?value.stage:0};
}
const plans=[['roots'],['roots','wave'],['blade','roots','wave']];
export const ATTACK={roots:'Keluar dari garis merah',wave:'Lompat sebelum garis penuh',blade:'Tahan TUNDUK'};
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const closest=(x,a)=>a.findIndex(t=>Math.abs(x-t)<=60);
export const SIGNS=['kiri','lompat','kanan','tunduk'];
export function reflections(stage,seed){
  const n=stage+2,wrong=(seed+stage*2)%3;
  const ref=Array.from({length:n},(_,i)=>(i+stage+seed+(i===3?2:0))%4);
  const column=(seed*3+stage+1)%n;
  const copies=POSTS.map((_,j)=>ref.map((v,i)=>j===wrong&&i===column?(v+1+stage)%4:v));
  return {ref,copies,column,wrong};
}
export class Trial {
  constructor(key,{difficulty='normal',stage=0,seed=0,ally=false,curse=0,plus=false}={}){
    this.key=key;this.spec=BOOK[key];this.stage=readTrial({key,stage},this.spec.level,this.spec.seal).stage;
    this.plus=plus;if(plus)seed+=7;
    this.seed=Math.abs(Math.floor(seed))%120;this.ally=ally;
    this.limit={easy:5,normal:3,hard:2}[difficulty]||3;
    this.speed={easy:.80,normal:1,hard:1.14}[difficulty]||1;
    if(this.plus)this.speed*=1.10;
    this.pressure=clamp(curse,0,100)/100;this.total=0;this.hits=0;this.retries=0;
    this.life=this.limit;this.won=false;this.failed=false;this.setup();
  }
  setup(){
    this.clock=0;this.notice='';this.noteMs=0;this.shield=0;this.noise=0;
    this.stepIndex=0;this.pattern=0;this.targetX=0;this.outcome='';
    if(this.key==='forest'){
      this.bell=(this.plus?[0,2,1]:[2,0,1])[this.stage];this.phase('wake',1800);
    }else if(this.key==='mirror'){
      this.clones=reflections(this.stage,this.seed);this.replay();
    }else if(this.stage===3){
      this.wall=-165;this.passed=new Set();this.phase('escape',0);
    }else{
      this.order=[[1],[2,0],[0,2,1]][this.stage].map(i=>(i+this.seed)%3);
      this.runes=POSTS.map((_,i)=>(i+this.stage+this.seed*2)%3);
      this.phase('ready',1450);
    }
  }
  phase(mode,time){
    this.mode=mode;this.span=time;this.left=time;this.serial=(this.serial||0)+1;
  }
  get progress(){return this.span?clamp(1-this.left/this.span,0,1):0;}
  get beat(){return this.mode==='watch'?Math.min(this.clones.ref.length-1,Math.floor(this.progress*this.clones.ref.length)):-1;}
  replay(){if(this.key==='mirror'&&!this.failed&&!this.won)this.phase('watch',this.clones.ref.length*1070);}
  message(text,time=1300){this.notice=text;this.noteMs=time;}
  hit(msg){
    if(this.shield>0||this.won||this.failed)return;
    this.hits++;this.life--;this.shield=1200;this.message(msg);
    if(!this.life)this.failed=true;
  }
  retry(){
    if(!this.failed)return false;
    this.retries++;this.failed=false;this.life=this.limit;this.setup();return true;
  }
  clear(){
    if(this.won||this.failed)return;
    if(++this.stage===this.spec.stages){this.won=true;this.phase('won',0);return;}
    this.setup();
  }
  tick(delta,p){
    if(this.failed||this.won||!(delta>0))return;
    const dt=Math.min(60,delta),speed=this.speed;
    this.total+=dt;this.clock+=dt;this.left=Math.max(0,this.left-dt*speed);
    this.noteMs=Math.max(0,this.noteMs-dt);this.shield=Math.max(0,this.shield-dt);
    if(!this.noteMs)this.notice='';
    this.near=p.ground?closest(p.x,POSTS):-1;
    if(this.key==='forest')this.listen(dt,p);
    else if(this.key==='mirror')this.observe(p);
    else if(this.mode==='escape')this.escape(dt,p);
    else this.defend(p);
  }
  listen(dt,p){
    if(this.mode==='wake'&&!this.left)this.phase('listen',2150+this.stage*280);
    if(this.mode==='listen'){
      const silent=p.ground&&p.duck;
      const loud=p.fast||!p.ground;
      const gain=(this.ally ? .72 : 1)*(1+this.pressure*.20);
      this.noise=clamp(this.noise+dt*(silent?-.14:(loud ? .17 : .093)*gain),0,100);
      if(this.noise>=100){
        this.hit('Terdengar! Tahan TUNDUK saat mata terbuka.');
        this.phase('sleep',4450);this.noise=0;return;
      }
      if(!this.left){this.phase('sleep',4750-this.stage*200);this.noise=0;}
    }else if(this.mode==='sleep'){
      if(p.act&&this.near===this.bell){this.clear();return;}
      if(!this.left)this.phase('wake',1540);
    }
    if(p.act)this.message(this.mode!=='sleep'?'Tunggu sampai matanya terpejam.':'Pilih lonceng yang bercahaya.',800);
  }
  observe(p){
    if(this.mode==='watch'){
      if(!this.left)this.phase('choose',0);
      return;
    }
    if(!p.act)return;
    if(this.near===-1){this.message('Berdiri tepat di bawah salah satu bayangan.');return;}
    if(this.near===this.clones.wrong)this.clear();
    else if(!this.shield){
      this.hit('Gerakannya sama. Cari satu gerakan yang berbeda.');
      this.replay();
    }
  }
  defend(p){
    if(this.mode==='ready'&&!this.left){
      this.attack=(this.plus?[...plans[this.stage]].reverse():plans[this.stage])[this.pattern];this.targetX=p.x;
      this.phase('warning',this.attack==='roots'?1730:1850);return;
    }
    if(this.mode==='warning'&&!this.left){
      const avoid=this.attack==='roots'?Math.abs(this.targetX-p.x)>86:
        this.attack==='wave'?p.feet<FLOOR-25:p.ground&&p.duck;
      if(!avoid&&!p.dodge)this.hit(this.attack==='wave'?'Tahan LOMPAT sedikit sebelum garis penuh.':ATTACK[this.attack]+'.');
      this.phase('impact',490);return;
    }
    if(this.mode==='impact'&&!this.left){
      if(++this.pattern<plans[this.stage].length)this.phase('ready',650);
      else{this.pattern=0;this.phase('runes',5900+this.stage*2110+(this.ally?2200:0));}
      return;
    }
    if(this.mode!=='runes')return;
    if(p.act&&this.near>=0){
      if(this.runes[this.near]===this.order[this.stepIndex]){
        if(++this.stepIndex===this.order.length){this.clear();return;}
        this.message('Tepat. Lanjutkan ke lambang berikutnya.',780);
      }else{this.hit('Lambang keliru. Ikuti urutan dari kiri.');}
    }else if(p.act)this.message('Dekati alas lambang untuk menyentuhnya.',800);
    if(!this.left){this.phase('ready',980);this.message('Rantai mengencang. Hindari serangan berikutnya.');}
  }
  escape(dt,p){
    this.wall+=dt*.148*this.speed;
    if(p.x<this.wall+22){
      this.hit('Kabut menyusulmu! Terus ke kanan.');
      this.wall=p.x-214;
    }
    for(const [x,type] of RUN){
      if(this.passed.has(x)||Math.abs(p.x-x)>29)continue;
      const safe=type==='root'?p.feet<FLOOR-30:p.ground&&p.duck;
      if(!safe&&!p.dodge){
        this.hit(type==='root'?'Lompati akar yang menyala.':'Tunduk saat melewati bilah.');
        this.passed.add(x);
      }
    }
    if(p.x>=EXIT)this.clear();
  }
}

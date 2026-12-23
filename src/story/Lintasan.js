// Maps are generated once per save from a seed. All gameplay positions are tile indices.
export const W=59,H=43,DIR=[1,W,-1,-W],X=p=>p%W,Y=p=>Math.floor(p/W);
export const taxicab=(a,b)=>Math.abs(X(a)-X(b))+Math.abs(Y(a)-Y(b));
export const indexOfTrip=(level,relay)=>2*(level-1)+relay-1;
export const locations=[
 ['Pasar Sepi','Dimas','Ga, aku di bawah jendela. Naya takut buka. Genset di pasar mati, suaramu putus-putus. Bisa nyalain lagi?',
 'Listrik nyala! Aku tempel radionya di jendela. Kirim sandinya sekarang, Ga.',
 'Ketuk sakelar untuk mengubah lampu itu dan tetangga di kiri dan kanannya. Buat semua lampu menyala.'],
 ['Pintu Air','Pak Wiryo','Dimas sudah sama Naya. Tapi air naik sampai ke pematang. Kita alirkan ke sawah dulu supaya mereka bisa lewat.',
 'Airnya surut. Dua anak itu sudah sampai di tepi hutan. Nyalakan pemancar terakhir supaya mereka bisa menghubungi Laras.',
 'Atur tinggi air sampai tepat di garis emas. Batasnya 0 sampai 15. Ketuk katup untuk menambah atau mengurangi air.'],
 ['Studio Lama','Laras','Aku yakin kaset aslinya masih ada. Tadi listrik padam pas aku salin. Bantu aku cari gulungan pita yang tercecer, ya.',
 'Nah, ini suara aslimu. Potongannya masih berantakan. Susun di pemutar dekat telaga, nanti kita dengarkan bareng.',
 'Ingat urutan bunyi yang muncul. Ketuk tombol dari bunyi yang pertama. Kalau lupa, minta petunjuk.'],
 ['Rawa Bambu','Sinta','Tadi Naya lari waktu lihat dua orang mirip kamu. Aku ikuti yang bawa tali tas robek. Itu tas yang kita jahit bareng kemarin.',
 'Ketemu! Dia masih pakai tas yang kita jahit. Bunyikan bambu terakhir. Biar Naya tahu kita ada di sebelah mana.',
 'Cari dua tanda yang sama di balik daun. Buka semua pasangan. Daun tetap terbuka kalau cocok.'],
 ['Lorong Abu','Bayu','Tiap kita belok, jam di dinding ikut berputar. Aku nemu foto sebelum lonceng bunyi. Kita samakan ukirannya dulu, ya.',
 'Ukirannya sudah sama persis dengan foto. Jam yang paling besar masih jalan. Mundurkan jarumnya ke sebelum lonceng bunyi.',
 'Samakan arah panah batu dengan contoh di atas. Ketuk batu untuk memutarnya searah jarum jam.'],
 ['Serambi Terakhir','Naya','Ga, aku masih di balik gerbang. Tadi pas aku absen ada enam yang jawab. Cek siapa saja yang benar-benar ikut KKN, ya.',
 'Cuma ada lima tas. Suara keenam itu masih di luar. Nyalakan pelita terakhir dan hadapi penjaga. Aku tunggu tandamu di balik gerbang.',
 'Dengar petunjuk dari temanmu. Ketuk nama orang yang dimaksud. Perhatikan siapa yang sedang bicara.']
];
// Each stop gives a new instruction, a small story beat or a puzzle.
export const paths=[
 ['Los sayur','Cari kunci kios','Naya nitip kunci ke tukang sayur. Ada gantungan cabai.','Buka kios listrik','Ambil sekring','Hidupkan gardu los','Cek kabel di gang','Dulu kami rebutan bayar gorengan. Sekarang semua kios sepi.'],
 ['Gang penjahit','Temui Pak Wiryo','Listrik ke rumah tua lewat bengkel. Cari kabel yang dibalut kain.', 'Sambung kabel','Ambil bensin genset','Nyalakan genset','Uji radio pasar','Di foto pembukaan KKN, Dimas pakai dua jaket karena takut masuk angin.'],
 ['Pematang','Cek tinggi air','Air sampai ke lutut. Ikuti garis putih di batu, Ga.','Buka pintu sawah','Cari engkol besi','Turunkan air parit','Seberangi titian','Naya menulis nama kami di papan penunjuk sawah. Katanya biar kami berhenti nyasar.'],
 ['Tepi bendungan','Ambil tali tambang','Tambatkan ke batang kelapa. Nanti Dimas dan Naya bisa berpegangan.', 'Atur pintu timur','Ikat ujung tambang','Buka saluran utama','Kirim kabar ke gardu','Kami pernah menunggu hujan reda di sini. Bayu malah sibuk menampung air pakai helm.'],
 ['Ruang siaran','Cari buku siaran','Ada catatan tangan Laras. “Simpan pita cadangan di lemari biru.”','Uji nada pembuka','Ambil pita cadangan','Cek nada akhir','Ke ruang arsip','Laras minta kami rekam salam buat warga. Naya selalu tertawa sebelum gilirannya.'],
 ['Gudang arsip','Nyalakan perekam','Ada suara hujan sebelum kalimatmu. Ambil pita yang ada suara hujannya.', 'Cocokkan siaran','Temukan gulungan asli','Uji kepala kaset','Bawa kaset ke Laras','Lembar jadwal piket ditempel di pintu. Nama Rangga muncul tiga kali gara-gara kalah suit.'],
 ['Tepi telaga','Jemput Sinta','Aku ikut dari belakang. Kalau kabutnya merah, tunggu di tepi dulu.', 'Periksa daun terlipat','Cari benang tas','Buka ikatan bambu','Seberangi rakit','Kami pernah latihan naik rakit di sini. Baru dua langkah, sandal Sinta sudah hanyut.'],
 ['Pulau rotan','Cek bekas jahitan','Benangnya biru! Aku yang beli waktu ke pasar. Naya pasti lewat sini.', 'Cocokkan simpul','Temukan sandal Naya','Buka pagar rotan','Temui Naya','Jahitan di tas Naya miring. Aku yang pegang senternya dan ketiduran di tengah jalan.'],
 ['Halaman batu','Periksa jam kecil','Aneh. Semua jam menghadap ke kiri, kecuali yang ada di foto Bayu.', 'Putar batu pertama','Bersihkan foto','Susun batu kedua','Ikuti jejak abu','Bayu sempat memotret jam candi sebelum kami masuk. Di latar belakangnya ada lima bayangan.'],
 ['Ruang dupa','Ambil foto Bayu','Di balik fotonya tertulis “jam pulang”. Angkanya tertutup abu.', 'Cek arah mata angin','Ambil kain pembersih','Buka kunci jam','Bawa foto ke lorong','Waktu pertama survei, kami janji pulang bareng. Nggak ada yang boleh naik motor sendirian.'],
 ['Tangga persembahan','Ambil daftar hadir','Aku taruh di bawah batu. Kalau ada yang ngaku ikut, cek barang yang dibawanya.', 'Periksa suara pertama','Kumpulkan kartu nama','Periksa suara kedua','Buka jalan ke serambi','Lima tanda tangan di daftar hadir. Tinta biru punya Naya, empat lainnya hitam.'],
 ['Pelataran dalam','Hitung tas regu','Tasnya lima. Kenapa ada enam gelas teh di atas meja?', 'Kenali suara ketiga','Ambil radio regu','Kenali suara terakhir','Kembali ke pelita','Di foto terakhir, kami duduk berlima menghadap kamera. Gelas keenam ternyata milik Bu Ratih.']
];
export const talents=[
 ['Kilat','Kilat siap 1,2 detik lebih cepat.'],
 ['Tameng','Satu tameng ekstra di tiap area.'],
 ['Langkah','Gerak 5% lebih cepat tiap tingkat.']
];
export function cleanTrip(raw,lev=3){
 const t=raw||{},int=(a,top)=>Number.isInteger(a)&&a>=0?Math.min(top,a):0;
 const perks=Array.isArray(t.perks)?t.perks.slice(0,lev*2).filter(v=>[0,1,2].includes(v)):[];
 const photos=Array.from({length:lev*4},(_,i)=>i).filter(i=>Array.isArray(t.photos)&&t.photos.includes(i));
 return {seed:int(t.seed,2147483647),perks,photos,
  cleared:Array.from({length:lev*2},(_,i)=>i).filter(i=>Array.isArray(t.cleared)&&t.cleared.includes(i)),
  id:int(t.id,5),area:int(t.area,1),point:int(t.point,5),dark:t.dark===true,
  faults:int(t.faults,99999),shields:int(t.shields,10),used:t.used===true};
}
export function randomize(seed){
 let n=(seed||1)>>>0;
 return max=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return Math.floor((n/4294967296)*max)}
}
export function pathTo(floor,start,goal){
 if(!floor[start]||!floor[goal])return [];
 const prev=new Int32Array(W*H).fill(-1),q=[start];prev[start]=start;
 for(let i=0;i<q.length;i++){
   const p=q[i];if(p===goal)break;
   for(const d of DIR)if(floor[p+d]&&prev[p+d]===-1){prev[p+d]=p;q.push(p+d)}
 }
 if(prev[goal]===-1)return [];
 const path=[];
 for(let i=goal;i!==start;i=prev[i])path.push(i);
 return path.reverse();
}
function distances(floor,start){
 const dist=new Int32Array(W*H).fill(-1),q=[start];dist[start]=0;
 for(let i=0;i<q.length;i++){
  const p=q[i];
  for(const d of DIR)if(floor[p+d]&&dist[p+d]<0){dist[p+d]=dist[p]+1;q.push(p+d)}
 }
 return dist;
}
export function makeMap(seed,area){
 const rng=randomize((seed^Math.imul(194671,area+13))>>>0);
 const floor=new Uint8Array(W*H),nodes=[],edges=[];
 for(let y=1;y<H;y+=4)for(let x=1;x<W;x+=4){
  const p=x+y*W;nodes.push(p);if(x>1)edges.push([p,-1]);if(y>1)edges.push([p,-W]);
 }
 // A randomized spanning tree plus shortcuts. Every side path has a way back.
 const parent=new Map(nodes.map(p=>[p,p]));
 function root(p){while(p!==parent.get(p)){parent.set(p,parent.get(parent.get(p)));p=parent.get(p)}return p}
 for(const p of nodes)floor[p]=1;
 while(edges.length){
   const [p,d]=edges.splice(rng(edges.length),1)[0],a=root(p),b=root(p+4*d);
   if(a===b&&rng(100)>23)continue;
   parent.set(a,b);
   for(let i=1;i<4;i++)floor[p+d*i]=1;
 }
 const stops=[nodes[rng(nodes.length)]],seen=new Set(stops),road=[];
 for(let i=0;i<5;i++){
  const start=stops.at(-1),dist=distances(floor,start);
  const candidates=nodes.filter(n=>dist[n]>=48&&dist[n]<=68&&!seen.has(n)&&stops.every(p=>taxicab(p,n)>10));
  let best=null,rank=-Infinity,route=[];
  for(const n of (candidates.length?candidates:nodes.filter(n=>!seen.has(n)))){
   const r=pathTo(floor,start,n);
   const score=-Math.abs(dist[n]-57)+rng(8)-r.filter(p=>seen.has(p)).length*1.55+Math.min(9,...stops.map(p=>taxicab(n,p)/3));
   if(score>rank){rank=score;best=n;route=r}
  }
  stops.push(best);for(const p of route){road.push(p);seen.add(p)}
 }
 const spurs=nodes.map(p=>({p,dist:Math.min(...road.map(n=>taxicab(p,n)))}))
  .filter(({p,dist})=>dist>=4&&dist<=8&&DIR.filter(d=>floor[p+d]).length===1&&road.slice(32,-32).some(n=>taxicab(p,n)<=10));
 const photo=spurs.length?spurs[rng(spurs.length)].p:nodes.find(p=>!seen.has(p));
 const encounters=[],keep=new Set([...stops,photo]);
 for(let i=15;i<road.length-5;i+=14+rng(10)){
  const p=road[i];
  if([...keep].some(n=>taxicab(p,n)<5))continue;
  keep.add(p);
  const type=i%3===0?'spirit':['spark','tide','sound','fog','shadow','echo'][area>>1];
  encounters.push({p,type,phase:rng(3600)});
 }
 return {floor,stops,photo,encounters,road};
}

const absens=[
 ['Aku yang membeli lima nasi bungkus sebelum ke rumah tua.','Naya','Di warung, Bu Ratih bilang aku lewat sebelum kamu.'],
 ['Aku yang mengetuk jendela pakai sandi dari radio.','Dimas','Rangga mengirim sandinya dari pasar kepadaku.'],
 ['Kukira kasetku hilang. Untung Laras menyimpan salinannya.','Sinta','Aku menemani Bayu dan sempat ikut mencari Naya di rawa.'],
 ['Aku yang memotret jam sebelum semuanya terulang.','Bayu','Aku memandumu di Lorong Abu.']
];
const shuffle=(r,a)=>{for(let i=a.length-1;i>0;i--){const j=r(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const arrow=['↑','→','↓','←'];
const tones=['Hujan','Angin','Lonceng','Petir'];
export class PanelGame{
 constructor(id,part,step,seed){
  const r=randomize(seed+part*291+step*17803);
  this.id=id;this.moves=0;this.hard=part%2;this.stage=this.hard*2+(step===4?1:0);
  this.note='';this.solved=false;this.open=-1;
  if(id===0){
   this.value=Array(5).fill(true);
   for(const i of shuffle(r,[0,1,2,3,4]).slice(0,this.stage+2))this.toggle(i);
   if(this.value.every(Boolean)){this.toggle(0);this.toggle(2)}
  }else if(id===1){
   this.flow=[[3,-2],[4,-3],[5,-3],[7,-4]][this.stage];this.target=[5,6,7,9][this.stage];this.value=0;
  }else if(id===2){
   this.sequence=Array.from({length:3+this.stage},()=>r(4));this.value=[];
  }else if(id===3){
   this.cards=shuffle(r,[0,1,2,0,1,2]);this.value=Array(6).fill(false);
  }else if(id===4){
   this.goal=Array.from({length:4},()=>r(4));this.value=this.goal.map(n=>(n+1+r(3))%4);
  }else{
   const [q,yes,hint]=absens[this.stage];this.question=q;this.yes=yes;this.clue=hint;
   this.names=shuffle(r,['Dimas','Bayu','Sinta','Rangga','Naya']);
  }
 }
 toggle(i){for(let j=0;j<5;j++)if(Math.abs(i-j)<=1)this.value[j]=!this.value[j]}
 get buttons(){
  return [
   ()=>this.value.map(v=>v?'Nyala':'Mati'),
   ()=>this.flow.map(v=>(v>0?'+':'−')+Math.abs(v)),
   ()=>tones,
   ()=>this.cards.map((n,i)=>this.value[i]||this.open===i?['Akar','Batu','Air'][n]:'?'),
   ()=>this.value.map(n=>arrow[n]),()=>this.names
  ][this.id]();
 }
 get clueText(){
  return [
   ()=>this.value.filter(Boolean).length+' dari 5 lampu menyala',
   ()=>'Air  '+this.value+'     /     Sasaran  '+this.target,
   ()=>'Pita  '+this.sequence.map((n,i)=>i<this.value.length?tones[n]:'○').join('    '),
   ()=>'Pasangan  '+this.value.filter(Boolean).length/2+' / 3',
   ()=>'Contoh      '+this.goal.map(n=>arrow[n]).join('       '),
   ()=>this.question
  ][this.id]();
 }
 suggest(){
  if(this.id===0){
   for(let mask=1;mask<32;mask++){
    const ids=[0,1,2,3,4].filter(k=>mask&(1<<k));
    ids.forEach(k=>this.toggle(k));const ok=this.value.every(Boolean);ids.forEach(k=>this.toggle(k));
    if(ok)return ids[0]
   }
  }
  if(this.id===1){
   const q=[[this.value,[]]],seen=new Set([this.value]);
   for(const [v,path] of q){
    if(v===this.target)return path[0];
    this.flow.forEach((d,i)=>{if(v+d>=0&&v+d<=15&&!seen.has(v+d)){seen.add(v+d);q.push([v+d,[...path,i]])}})
   }
  }
  if(this.id===2)return this.sequence[this.value.length];
  if(this.id===3)return this.cards.findIndex((n,i)=>!this.value[i]&&(this.open<0||this.open!==i&&n===this.cards[this.open]));
  if(this.id===4)return this.value.findIndex((n,i)=>n!==this.goal[i]);
  return this.names.indexOf(this.yes);
 }
 press(i){
  if(this.solved||!this.buttons[i])return;
  this.moves++;this.note='';
  switch(this.id){
   case 0:this.toggle(i);this.solved=this.value.every(Boolean);break;
   case 1:{
    const v=this.value+this.flow[i];
    if(v<0||v>15){this.note='Batas air 0 sampai 15. Coba katup sebelahnya.';return}
    this.value=v;this.solved=v===this.target;break;
   }
   case 2:
    if(i!==this.sequence[this.value.length])this.note='Nada itu kurang pas. Lanjutkan dari tanda kosong.';
    else this.value.push(i);
    this.solved=this.value.length===this.sequence.length;break;
   case 3:
    if(this.value[i]||i===this.open)return;
    if(this.open===-1)this.open=i;
    else{
     if(this.cards[i]===this.cards[this.open])this.value[i]=this.value[this.open]=true;
     else this.note='Daun '+(this.open+1)+' menyimpan '+this.buttons[this.open]+'. Daun '+(i+1)+' menyimpan '+['Akar','Batu','Air'][this.cards[i]]+'.';
     this.open=-1;
    }
    this.solved=this.value.every(Boolean);break;
   case 4:
    this.value[i]=(this.value[i]+1)%4;this.solved=this.value.every((n,j)=>this.goal[j]===n);break;
   case 5:this.solved=this.names[i]===this.yes;if(!this.solved)this.note=this.clue;
  }
 }
}

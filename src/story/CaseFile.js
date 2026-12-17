// Persistent facts only. Team readiness is derived from each promise and its
// actual delivery, so retrying a chapter cannot award trust a second time.
export const JOBS=[
  {id:'dimas',name:'Dimas',x:2862,object:'Jam gardu',spot:'sesudah balok rendah di desa',color:0xf4b65f,
    task:'Jam gardu rusak saat lonceng berbunyi. Bisa periksa jarumnya? Aku akan menjaga radio dan memandu Naya.',
    find:'Jarum jam berhenti di 17.56. Di belakangnya ada ukiran “Satu tertinggal, empat menit terulang.”',
    gift:'Dimas menghemat baterai senter 30%.',wait:'Menjaga pemancar desa',act:'Memperbaiki senter'},
  {id:'sinta',name:'Sinta',x:2434,object:'Kaset latihan',spot:'di kanan radio rumah tua',color:0x89dec7,
    task:'Kaset latihan siaran kita jatuh dekat rumah tua. Cari kaset itu, ya. Aku tandai jalan pulang.',
    find:'Suara Rangga di kaset utuh berbunyi “Naya, jangan ke rumah tua sendirian.” Ada bekas potongan tepat di kata “jangan”.',
    gift:'Sinta mengurangi tekanan saat dikejar.',wait:'Menandai pohon di hutan',act:'Menuntunmu lewat radio'},
  {id:'bayu',name:'Bayu',x:1912,object:'Prasasti',spot:'setelah jurang kedua di candi',color:0xd0b0fb,
    task:'Gerbang ini dulu dipakai untuk menghitung orang yang pulang. Baca prasasti sesudah jurang kedua. Aku akan memeriksa jalan lain.',
    find:'Di bawah lima telapak tangan ada petunjuk. “Gema hanya bisa memanggil satu nama. Jawablah dengan semua nama dalam satu tarikan napas.”',
    gift:'Bayu meredam suara langkah dan pendaratan 40%.',wait:'Memeriksa jalan setapak',act:'Menandai jalur senyap'}
];
export const PEOPLE=[...JOBS,{id:'naya',name:'Naya',gift:'Naya menyiapkan tali di gerbang.',wait:'Menunggu di rumah tua',color:0xeb9292}];
export const CARDS=[
  {icon:'call',title:'Panggilan Naya',source:'RADIO DESA',detail:'Naya dengar suaraku memanggil, “Naya, ke rumah tua sendirian.” Aku tidak pernah menyuruhnya pergi.',hint:'Dengarkan radio gardu di desa.'},
  {icon:'clock',title:'Jam gardu',source:'DESA',detail:JOBS[0].find,hint:'Periksa jam sesudah balok rendah di desa.'},
  {icon:'paper',title:'Buku tamu',source:'RUMAH TUA',detail:'Naya membaca tulisan di buku tamu. Setiap satu orang hilang, lonceng pukul enam mengulang empat menit terakhir.',hint:'Hubungi Naya di radio rumah tua.'},
  {icon:'hand',title:'Prasasti',source:'CANDI',detail:JOBS[2].find,hint:'Baca prasasti setelah jurang kedua di candi.'},
  {icon:'tape',title:'Kaset latihan',source:'HUTAN',detail:JOBS[1].find,hint:'Periksa kaset di sebelah kanan radio rumah tua.'},
  {icon:'gate',title:'Gema gerbang',source:'GERBANG',detail:'Suara keenam mencoba menyebut kami berlima. Setiap kali selesai mengucapkan satu nama, ia harus mulai dari awal.',hint:'Berikan tanda yang tepat di gerbang.'}
];
export const LINKS=[
  {pair:[0,4],title:'Siapa yang memanggil Naya?',result:'Gema memotong kata “jangan” dari rekaman Rangga. Itu sebabnya Naya menurut.'},
  {pair:[1,2],title:'Kenapa sore ini berulang?',result:'Selama ada yang tertinggal, lonceng mengembalikan desa ke 17.56. Kita harus pulang bersama.'},
  {pair:[3,5],title:'Bagaimana menghentikan gema?',result:'Gema gagal menyebut lima nama sekaligus. Di gerbang, sebut semua nama dalam satu tarikan napas.'}
];
export const OBJECT_CARD=[1,4,3];
export const VERDICTS=['off','bait','names'];
export const defaultFile=()=>({jobs:['new','new','new'],proof:[],links:[],naya:null,end:null,returned:[]});
const indexes=(list,limit)=>Array.isArray(list)?[...new Set(list.filter(x=>Number.isInteger(x)&&x>=0&&x<limit))]:[];
export function discovered(m){
  const c=m.file;
  return [m.heard,c.proof.includes(0),!!m.choice,c.proof.includes(2),c.proof.includes(1),m.rescued];
}
export function cleanFile(raw,m,level){
  const file=defaultFile(),state={...m,file};
  const eligible=i=>i<level&&(i!==0||m.warned);
  file.proof=indexes(raw?.proof,3).filter(eligible);
  file.jobs=file.jobs.map((_,i)=>{
    const j=raw?.jobs?.[i];
    if(!eligible(i))return 'new';
    if(j==='shared'&&file.proof.includes(i))return j;
    return ['away','search'].includes(j)?j:'new';
  });
  if(m.choice&&['truth','quiet'].includes(raw?.naya))file.naya=raw.naya;
  const available=discovered(state);
  file.links=indexes(raw?.links,3).filter(k=>LINKS[k].pair.every(i=>available[i]));
  if(m.rescued&&VERDICTS.includes(raw?.end)&&(raw.end!=='names'||file.links.length===3))file.end=raw.end;
  if(file.end)file.returned=indexes(raw?.returned,4).filter(i=>i>0);
  return file;
}
export function team(m,helped=[]){
  const c=m.file;
  return PEOPLE.map((person,i)=>{
    const choice=c.jobs[i],delivery=helped.includes(i+1);
    const trust=i===3?(c.naya==='truth'?3:c.naya==='quiet'?0:1):
      1+(choice==='shared'?1:choice==='away'?-1:0)+(delivery?1:0);
    const missing=i<3&&trust===0;
    const ready=trust>=2;
    const action=missing?'Hilang kontak':ready?person.act||'Mengikat tali di gerbang':
      i===3?(m.rescued?'Menunggu di balik gerbang':m.choice?'Menuju gerbang':'Mencari jalan pulang'):
      choice==='away'?'Kembali lewat bendera':choice==='search'?person.wait:
      i===0&&!m.warned?'Menunggu di dekat peti':person.wait;
    return {...person,trust,missing,ready,action};
  });
}
export function decision(m,level,kind,value){
  const f=m.file,i=level-1;
  if(f.end)return 'invalid';
  if(kind==='naya'&&level===2&&m.choice&&!f.naya&&['truth','quiet'].includes(value)){
    f.naya=value;return value;
  }
  if(kind==='verdict'&&level===3&&m.rescued&&VERDICTS.includes(value)){
    if(value==='names'&&f.links.length!==3)return 'needClues';
    f.end=value;return 'decided';
  }
  if(!JOBS[i]||(level===1&&!m.warned))return 'invalid';
  if(kind==='friend'&&f.jobs[i]==='new'&&['search','away'].includes(value)){
    f.jobs[i]=value;return value;
  }
  if(kind==='object'&&!['shared','away'].includes(f.jobs[i])&&['share','keep'].includes(value)){
    if(!f.proof.includes(i))f.proof.push(i);
    f.jobs[i]=value==='share'?'shared':'away';return value;
  }
  return 'invalid';
}
// Two notes can reconstruct the chapter object if the player missed it.
// They count as evidence, not as helping the companion.
export function fromNotes(m,level,pages,archive){
  if(m.file.end)return false;
  let added=false;
  for(let i=0;i<level;i++){
    const ids=i+1===level?pages:archive[i+1];
    if((i>0||m.warned)&&!m.file.proof.includes(i)&&indexes(ids,3).length>=2){
      m.file.proof.push(i);added=true;
    }
  }
  return added;
}
export function connect(m,a,b){
  const have=discovered(m);
  if(m.file.end||a===b||![a,b].every(i=>Number.isInteger(i)&&have[i]))return 'invalid';
  const index=LINKS.findIndex(link=>link.pair.includes(a)&&link.pair.includes(b));
  if(index<0)return 'wrong';
  if(m.file.links.includes(index))return 'known';
  m.file.links.push(index);return index;
}
export function finale(m,helped=[]){
  const group=team(m,helped);
  const lost=group.filter(p=>p.missing).map(p=>p.name);
  if(m.file.end==='names'&&m.file.links.length===3)return 'together';
  if(m.file.end==='bait')return group[3].ready?'rope':'alone';
  return lost.length?'empty':'home';
}
export const FINALS={
 home:['Sisa suara','Kamu mematikan radio. Di posko, Sinta menyodorkan daftar hadir. Kali ini kelima pulpen bergerak. Jam melewati pukul enam.','Saat kalian hendak tidur, radio tanpa baterai di rak berbisik, “Besok, kita berlima lagi, ya?”'],
 empty:['Kursi kosong','Kamu mematikan radio sebelum semua teman menjawab. Di posko masih ada kursi kosong. Kopi di depannya belum dingin.','Belum kembali — {lost}.\nLonceng berdentang. Jam dinding kembali menunjuk 17.56. Kali ini kamu tahu siapa yang harus dicari.'],
 alone:['Nama yang tertinggal','Kamu memanggil gema dengan suaramu sendiri. Empat temanmu lolos. Saat kamu melangkah, gerbang menutup dan suaramu berpindah ke dalam radio.','Naya membuka daftar hadir. Di samping nama Rangga ada satu kalimat baru. “Kalau dengar suaraku, jangan datang sendirian.”'],
 rope:['Simpul merah','Kamu memancing gema menjauh. Saat gerbang menutup, tali merah menegang di pinggangmu. Naya menarikmu keluar. “Untung kamu cerita soal suara itu.”','Kalian berlima tiba di posko. Naya menyimpan potongan tali merah di saku. Dari balik simpul yang belum dibuka terdengar seseorang bernapas.'],
 together:['Pulang berlima','“Rangga, Naya, Dimas, Sinta, Bayu.” Kamu mengucapkan kelima nama dalam satu napas. Gema tersangkut pada nama pertama. Gerbang terbuka untuk semua.','Pukul 18.01. Untuk pertama kalinya jarum jam bergerak maju. Naya mengangkat radio. “Satu pesan terakhir, Ga. Besok kamu yang masak.”']
};
export function endingText(m,helped){
  const id=finale(m,helped),[title,intro,last]=FINALS[id];
  const lost=team(m,helped).filter(p=>p.missing).map(p=>p.name).join(', ');
  const sign=m.choice==='proof'?'Naya menyimpan kaset itu.':'Lampu menerangi kolom tanda tangan.';
  const letter=helped.length===3?'\n“Tiga bendera, tiga bekal. Terima kasih, Ga.”':'';
  return {id,title,intro,last:last.replace('{lost}',lost)+'\n\n'+sign+letter};
}

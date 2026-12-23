// One route drives the HUD, journal, map and pause screen.
// The current index is derived from the restored world, never from clicks.
const steps={
 1:['Temui Dimas','Tanya Bu Ratih','Hubungi Naya dari gardu','Putar waktu','Beri sandi ke Dimas','Turunkan jembatan','Temui Pak Wiryo','Pemancar pertama','Kirim sandi ke Dimas','Pemancar terakhir','Masuk posko desa'],
 2:['Temui Laras','Hubungi Naya','Turunkan jembatan','Ikuti ketukan pertama','Pulihkan rekaman','Ikuti ketukan terakhir','Masuk posko hutan'],
 3:['Temui Mbah Sari','Turunkan jembatan','Pelita pertama','Atur jam di lorong','Pelita terakhir','Kirim tanda ke Naya','Pilih cara pulang','Masuk posko terakhir']
};
const why=[
 [],
 ['Naya pergi setelah mendengar suaramu. Dimas tadi melihatnya.','Dimas melihat Naya melewati warung. Bu Ratih tahu cara menghubunginya.','Naya terkunci di rumah tua. Cuma radio gardu yang bisa menjangkaunya.','Kamu sudah tahu sandi Naya. Ulangi sore ini agar Dimas bisa menjemputnya lebih awal.','Naya hanya mau membuka jendela kalau mendengar sandinya.','','Dimas pergi lewat sawah. Pak Wiryo bisa menyambungkan radio kalian.'],
 ['Dimas dan Naya melihat orang yang mirip kamu. Laras menyimpan rekaman suaramu yang asli.','Dengar kabar Naya dan sepakati cara mengenali Rangga yang asli.'],
 ['Mbah Sari tahu cara membedakan suara temanmu dan suara palsu.']
];
export function planFor(q){
 const m=q.memory,b=q.level,seal=q.seals,rows=steps[b],target=q.target;
 if(target==='bridge'){
   const index=rows.indexOf('Turunkan jembatan'),title=rows[index];
   const reason=['','Jalan ke Pak Wiryo terputus. Tuasnya ada di kanan radio gardu.','Jalur ke rumpun bambu terputus. Cari tuas setelah rumah tua.','Jalan menuju pelita terputus. Cari tuas di kanan Mbah Sari.'][b];
   return {rows,index,title,zone:'Jembatan',reason,chapter:['','Desa','Hutan','Candi'][b],total:rows.length,number:index+1};
 }
 const index=seal.active?[0,7,3,2][b]+seal.done:target==='goal'?rows.length-1:
   target==='dimas'?(m.heard?4:0):({warung:1,tower:2,rewind:3,wiryo:6,laras:0,cabin:1,sari:0,gate:5,verdict:6})[target]??0;
 if(seal.trek){
   const title='Telusuri '+seal.trek[0],list=rows.slice();list[index]=title;
   return {rows:list,index,title,zone:q.scene.levelConfig.exploration.zones[3+seal.done].name,reason:seal.trek[1]+' meminta bantuan. '+['Hidupkan genset pasar agar suara Dimas terdengar jelas.','Turunkan air supaya Dimas dan Naya bisa lewat.','Cari potongan kaset untuk mendengar pesan asli Rangga.','Ikuti jejak tas Naya sampai ke seberang rawa.','Cocokkan ukiran dengan foto jam sebelum lonceng berbunyi.','Periksa siapa yang menjawab saat regu diabsen.'][seal.tripId],chapter:['','Desa','Hutan','Candi'][b],total:list.length,number:index+1};
 }
 const zone=seal.active?q.scene.levelConfig.exploration.zones[3+seal.done].name:'';
 const title=seal.active?(seal.trial?seal.label:rows[index]+' · '+zone):rows[index];
 const middle=seal.active&&!seal.trial&&seal.done===1;
 const reason=middle?['','Dimas sudah sampai di jendela. Dia meminta sandi Naya.','Laras menemukan bagian yang hilang dari rekamanmu.','Waktu berhenti lagi. Mbah Sari memintamu mengatur jam.'][b]:why[b][index]||(seal.active?['','Dimas perlu memberi kabar dari rumah tua.','Naya mengetuk bambu untuk menunjukkan jalan keluar.','Terangi jalan agar Naya bisa melihat gerbang.'][b]:
   target==='gate'?'Naya menunggu tanda yang kalian sepakati.':target==='verdict'?'Lihat papan bukti untuk memutus kutukan, atau pilih jalan keluar lain.':'Jalur aman. Temui regumu di posko.');
 return {rows,index,title,zone,reason,chapter:['','Desa','Hutan','Candi'][b],total:rows.length,number:index+1};
}
export function directions(q,action,code){
  const m=q.memory,seal=q.seals,plan=planFor(q);
  const use='Tekan '+action;
  if(seal.active){
    if(seal.trek)return use+' di pilar emas untuk masuk. Ikuti panah dan tuntaskan lima tugas di setiap area. Progres tersimpan di tiap penanda.';
    if(seal.trial)return use+' di pilar '+plan.zone+' untuk melanjutkan tantangan. '+seal.hint.split('\n').at(-1);
    if(seal.done===1)return 'Dekati pilar emas di '+plan.zone+'. '+use+'. '+['','Pilih jumlah ketukan sesuai sandi '+code+'.','Susun tiga potongan suara sampai terdengar seperti peringatan asli Rangga.','Mundurkan jam empat menit dari pukul enam sore.'][q.level];
    return 'Cari pilar emas di '+plan.zone+'. '+use+' di dekatnya. '+seal.spec.rule+' Gunakan tombol Petunjuk jika perlu.';
  }
  switch(q.target){
    case 'bridge':return 'Dekati tuas merah di tepi jurang. '+use+' atau ketuk tuas. Tunggu kedua sisi jembatan menyatu, lalu berjalan ke kanan.';
    case 'warung':return 'Lompati peti lalu dekati warung sebelum jurang pertama. '+use+' untuk bicara. Meracik bekal boleh dilewati.';
    case 'wiryo':return 'Seberangi jembatan dan lewati balok rendah. Cari bapak berpeci setelah jam gardu. '+use+' untuk bicara.';
    case 'laras':return 'Lompati jurang pertama. Cari perempuan berjaket kuning setelah bendera. '+use+' untuk mendengar rekaman.';
    case 'sari':return 'Lompati dua jurang. Cari nenek berlantera setelah prasasti. '+use+' untuk bicara.';
    case 'dimas':return m.heard?'Kembali ke Dimas di samping peti. '+use+' lalu pilih sandi Naya, '+code+'.':
      'Dekati Dimas, pria berkacamata di samping peti. '+use+' untuk bicara. Pilih satu alat agar bisa mencari Naya.';
    case 'tower':return 'Lompati jurang pertama dari warung. Cari radio di tanah setelah bendera pertama, sebelum jurang kedua. '+use+' untuk mendengar sandi Naya.';
    case 'rewind':return 'Sandi Naya sudah tersimpan. Pilih “Putar waktu” di bawah. Kamu akan kembali ke peti saat Dimas masih di sana.';
    case 'cabin':return 'Lewati dua jurang. Cari radio di tanah di depan rumah tua. '+use+' lalu sepakati tanda dengan Naya.';
    case 'gate':return 'Terus ke kanan sampai kamu melihat radio di depan gerbang. '+use+' lalu pilih tanda yang disepakati, '+(m.choice==='proof'?'bunyi kaset.':'cahaya lampu teras.');
    case 'verdict':return use+' di radio gerbang. Pilih cara membawa regu pulang. Hubungkan tiga pasang bukti jika ingin mencoba pilihan “Sebut lima nama”.';
    default:return 'Ikuti penanda emas sampai posko. Berjalan masuk untuk '+(q.level===3?'melihat akhir cerita.':'melanjutkan ke bab berikutnya.');
  }
}

// One current instruction, shared by the world, map and mission page.
export function bearing(q,p,touch=false,key='E'){
 const step=planFor(q),s=q.scene,exp=s.exploration,a=q.target,seal=q.seals;
 const site=a==='bridge'?exp.data.switch:seal.active?seal.next:q.site;
 const dx=q.targetX==null?0:q.targetX-p.x;
 const above=!!site&&Math.abs(dx)<(seal.active?66:45)&&p.body.bottom<site.y-14;
 const near=!!(a==='bridge'?exp.nearLever():seal.active?seal.near():site?q.nearby()===a:a==='goal'&&Math.abs(dx)<32);
 const dir=near||above||Math.abs(dx)<1?0:Math.sign(dx),meters=Math.max(1,Math.ceil(Math.abs(dx)/32));
 const where=above?'Di bawah':dir?(dir>0?'Kanan  ':'Kiri  ')+meters+' m':a==='rewind'?'':'Di sini';
 const use=touch?'Ketuk AKSI':'Tekan '+key;
 const title=a==='rewind'?'Putar waktu ke 17.56':seal.active&&!seal.trek&&!seal.trial?
  [[''],['Nyalakan pemancar','Kirim sandi ke Dimas','Sambungkan radio'],['Tiru ketukan Naya','Susun rekaman','Ikuti suara bambu'],['Nyalakan pelita','Putar jarum jam','Terangi gerbang']][q.level][seal.done]:
  a==='gate'&&!seal.active?(q.memory.choice==='proof'?'Putar kaset untuk Naya':'Nyalakan lampu teras'):step.title;
 const spot=seal.active?seal.trek?seal.trek[0]:'Pilar emas':({dimas:'Dimas',warung:'Bu Ratih',wiryo:'Pak Wiryo',laras:'Laras',sari:'Mbah Sari',tower:'Radio gardu',cabin:'Radio Naya',gate:'Gerbang',verdict:'Radio',bridge:'Tuas merah',goal:'Posko'})[a]||'';
 let prompt=seal.active?'Pilar emas di '+step.zone:({
  dimas:q.memory.heard?'Temui Dimas lagi di dekat peti':'Anak berkacamata di samping peti',
  warung:p.x<245?'Lompati peti di depan Dimas':'Cari warung beratap merah',
  tower:'Radio ada di bawah gardu kedua',wiryo:'Cari bapak berpeci di dekat jam',
  laras:'Cari jaket kuning setelah bendera',cabin:'Cari radio di depan rumah tua',
  sari:'Cari nenek yang membawa lentera',gate:'Cari radio di depan gerbang',
  bridge:'Cari tuas merah di tepi jurang',verdict:'Kembali ke radio gerbang',goal:'Masuk lewat pintu posko',
  rewind:touch?'Ketuk kertas misi di atas':'Buka misi dengan J lalu tekan Enter'
 })[a];
 if(above)prompt='Turun ke tanah di bawah penanda';
 else if(near)prompt=seal.active?use+' di pilar emas':a==='bridge'?exp.motion?'Tunggu jembatan turun':use+' untuk menarik tuas':a==='goal'?'Jalan masuk ke posko':use+' di dekat '+spot;
 return {...step,title,site,near,above,dir,where,spot,prompt};
}

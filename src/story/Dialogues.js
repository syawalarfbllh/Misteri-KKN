import {CODES,codeIndex,describe,objective} from "./Signal.js";
import {JOBS,team} from "./CaseFile.js";

export function dialogue(m,level,site,helped=[]){
  const code=CODES[codeIndex(m)],f=m.file,i=level-1,job=JOBS[i];
  const friends=team(m,helped),lost=friends.filter(p=>p.missing).map(p=>p.name);
  if(site==='recap'){
    const signal=m.choice==='proof'?'memutar kaset latihan':'menyalakan lampu teras';
    const head=level===1?'Kenapa aku mencari Naya?':level===2?'Siapa yang memanggil Naya?':'Bagaimana kami bisa pulang?';
    let text='Naya dengar suaraku di radio dan pergi ke rumah tua. Padahal radioku mati. Pukul enam, waktu mundur empat menit. Aku bisa menyusulnya. Dimas tadi melihat dia lewat.';
    if(m.kit)text='Dimas menyusul Naya lewat sawah. Aku harus memperingatkan Naya lewat radio gardu. Kalau terlambat, lonceng berbunyi dan aku kembali ke awal sore itu.';
    if(m.heard)text='Naya terkunci di rumah tua. Dia hanya berani membuka jendela kalau mendengar ketukan '+code+'. '+(m.warned?'Dimas sudah tahu sandinya. Aku harus menjaga sambungan radio.':'Kalau waktu berulang, aku bisa memberi tahu Dimas sebelum dia berangkat.');
    if(level===2)text=m.village.laras?'Kata “jangan” hilang dari rekamanku. Pantas Naya pergi ke rumah tua. Dimas sudah menolongnya, tapi ada seseorang yang mirip aku di sana. Aku harus menghubungi Naya.':'Dimas berhasil menolong Naya. Masalahnya, dia juga melihat orang yang mirip aku di rumah tua. Laras menyimpan rekaman suaraku yang asli.';
    if(m.choice)text='Naya sudah aman bersama Dimas. Orang yang meniru suaraku masih mengikuti mereka. Supaya Naya tahu mana Rangga yang asli, aku berjanji akan '+signal+' di gerbang candi.';
    if(level===3&&m.village.sari)text='Gema itu hanya bisa meniru satu nama. Kalau kami menyebut lima nama sekaligus, kami bisa memutus kutukan. '+(m.rescued?'Naya mengenali tandaku. Tinggal memilih cara pulang.':'Di gerbang nanti, aku harus '+signal+'.');
    if(m.file.end)text=({bait:'Aku memancing gema ke arahku agar teman-teman bisa keluar.',off:'Aku sudah mematikan radio. Semoga tidak ada yang tertinggal.',names:'Kami menyebut kelima nama sekaligus untuk menghentikan gema.'}[m.file.end]||'')+' Sekarang aku harus mencapai posko.';
    return {name:'Catatan Rangga',actor:'rangga',title:head,text,options:[['journal','Lihat langkah berikutnya'],['close','Lanjut bermain']]};
  }
  if(site==='journal'){
    const goal=objective(m,level);
    const memory=m.choice==='proof'?'Di gerbang, putar kaset supaya Naya tahu itu kamu.':
      m.choice==='guide'?'Di gerbang, nyalakan lampu teras sebagai tanda untuk Naya.':
      m.heard?'Sandi Naya sudah tercatat. Ketuk '+code+'.':
      m.kit?'Saat lonceng berbunyi, waktu kembali ke 17.56. Isi tas aman, tapi kutukan naik 18 poin.':'Siapa yang meniru suaraku di radio? Dimas mungkin sempat melihat Naya.';
    return {name:'Jurnal Rangga',title:'Langkah berikutnya',text:describe(m,level)+'\n\n'+memory,
      options:[...(goal==='rewind'?[['rewind','Putar waktu ke 17.56']]:[]),['guide','Panduan menghadapi hantu'],['close','Kembali ke perjalanan']]};
  }
  if(site==='guide')return {name:'Buku lapangan',title:'Selamat sampai posko',
    text:'Kuntilanak • Sorot dengan senter atau masuk pondok.\nPocong • Merunduk atau bunyikan umpan di belakangmu.\nBayangan • Tatap agar berhenti. Saat panah merah muncul, hindari sergapannya.',
    options:[['journal','Buka jurnal'],['close','Kembali ke perjalanan']]};
  if(site==='dimas'&&!m.kit)return {name:'Dimas',title:'Naya lewat mana, Dim?',
    text:'“Tadi dia lewat warung. Katanya kamu nunggu di rumah tua. Lho, kok kamu malah di sini?”\n\n“Aku susul lewat sawah. Kamu tanya Bu Ratih, ya. Nih, bawa salah satu.”',
    options:[['light','Bawa baterai supaya senter tahan lama'],['echo','Bawa pemancar agar umpan cepat siap']]};
  if(site==='tower')return {name:'Naya',actor:'naya',title:'Suara di balik pintu',
    text:'“Ga, aku terkunci di rumah tua. Ada yang manggil dari luar. Suaranya persis kayak kamu.”\n\n“Suruh Dimas ketuk jendela. Sandinya '+code+'. Kalau dengar itu, baru aku berani buka.”',
    options:[['rewind','Putar waktu dan kembali ke Dimas'],['remember','Cek urutan misi dulu']]};
  if(site==='dimas')return {name:'Dimas',title:'Kembali ke pukul 17.56',
    text:'“Naya terkunci? Dia kan baru lewat, Ga.”\n“Ya udah, aku susul. Tadi kamu bilang aku mesti ketuk jendelanya berapa kali?”',
    options:CODES.map(v=>[v,'Ketuk   '+v])};
  if(site==='friend')return {name:job.name,actor:job.id,title:['Jam yang berhenti','Rekaman kemarin','Pesan di batu'][i],
    text:'“'+job.task+'”\n\nKalau dia pergi sendiri, kamu mendapat rajah pelindung, tapi bisa kehilangan kontak. Titipkan bekal di bendera untuk membantunya.',
    options:[['search','Bagi tugas  •  Aku periksa '+job.object.toLowerCase()],['away','Biarkan dia pergi sendiri  •  Dapat rajah'],['close','Putuskan nanti']]};
  if(site==='object')return {name:job.name,actor:job.id,title:job.object,
    text:job.find+'\n\n'+(f.jobs[i]==='search'?'“Gimana, Ga? Ketemu?”':'“Ga? Kamu masih di sana?”'),
    options:[['share','Kabari '+job.name+'  •  Dapat bantuan regu'],['keep','Rahasiakan  •  Rajah, risiko hilang kontak'],['close','Tinggalkan dulu']]};
  if(site==='cabin')return {name:'Naya',actor:'naya',title:'Aku sudah di luar, Ga',
    text:'“Ga, aku sama Dimas. Kami sudah di tepi hutan. Tapi ada satu orang lagi yang mukanya mirip kamu.”\n\n“Nanti di gerbang candi, kasih tanda, ya. Biar aku tahu mana kamu yang asli.”',
    options:[['guide','Nyalakan lampu teras  •  Isi ulang senter'],['proof','Putar kaset latihan  •  Simpan rekaman']]};
  if(site==='naya')return {name:'Naya',actor:'naya',title:'Ujung tali merah',
    text:'“Kamu takut, Ga? Aku juga. Masih ingat tali jemuran merah di posko? Aku bawa, lho. Nanti pegang ujungnya, ya. Kalau kamu terseret, aku bisa tarik.”',
    options:[['truth','“Iya, Nay. Bawa talinya, ya.”  •  Siapkan tali'],['quiet','Tenangkan diri sendiri  •  Tanpa tali, kutukan −25'],['close','Jawab nanti di radio ini']]};
  if(site==='verdict'){
    const count=f.links.length;
    return {name:'Naya',actor:'naya',title:'Satu panggilan terakhir',
      text:(lost.length?'Belum ada jawaban dari '+lost.join(', ')+'. Kalau radio dimatikan, kita pulang tanpa mereka.':'“Ga, kita sudah berlima. Terus… siapa yang barusan jawab?”')+
        '\n\n'+(friends[3].ready?'Tali merah di tanganmu menegang. Naya siap menarikmu kalau kamu jadi umpan.':'Kamu tak punya tali pengaman. Kalau kamu jadi umpan, kamu tak bisa ikut pulang.'),
      options:[['off','Matikan radio dan pulang sekarang'],['bait','Pancing gema agar teman-teman lolos'],['names',count===3?'Sebut lima nama  •  Putuskan kutukan':'Putuskan kutukan  •  Cocokkan bukti ('+count+'/3)']]};
  }
  return {name:'Suara keenam',actor:'bayangan',title:'Di balik gerbang',
    text:'“Rangga… Rangga…” Suara itu hanya bisa mengulang namaku. Naya menunggu di balik gerbang. Tanda apa yang tadi kami sepakati?',
    options:[['tape','Putar kaset latihan'],['knock','Ketuk tiang tiga kali'],['lamp','Nyalakan lampu teras']]};
}

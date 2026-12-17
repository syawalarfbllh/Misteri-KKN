import {CODES,codeIndex,describe,objective} from "kkn:src/story/Signal.js";
import {JOBS,team} from "kkn:src/story/CaseFile.js";

export function dialogue(m,level,site,helped=[]){
  const code=CODES[codeIndex(m)],f=m.file,i=level-1,job=JOBS[i];
  const friends=team(m,helped),lost=friends.filter(p=>p.missing).map(p=>p.name);
  if(site==='journal'){
    const goal=objective(m,level);
    const memory=m.choice==='proof'?'Tanda untuk Naya di gerbang adalah bunyi kaset.':
      m.choice==='guide'?'Tanda untuk Naya di gerbang adalah lampu teras.':
      m.heard?'Sandi Naya tersimpan. Ketuk '+code+'.':
      m.kit?'Lonceng pukul 18.00 memutar waktu ke 17.56. Tas tetap ada. Kutukan naik 18 poin.':'Naya hilang setelah mendengar suaramu. Cari tahu siapa yang memanggilnya.';
    return {name:'Jurnal Rangga',title:'Langkah berikutnya',text:describe(m,level)+'\n\n'+memory,
      options:[...(goal==='rewind'?[['rewind','Putar waktu ke 17.56']]:[]),['guide','Panduan menghadapi hantu'],['close','Kembali ke perjalanan']]};
  }
  if(site==='guide')return {name:'Buku lapangan',title:'Selamat sampai posko',
    text:'Kuntilanak • Sorot dengan senter atau masuk pondok.\nPocong • Merunduk atau bunyikan umpan di belakangmu.\nBayangan • Tatap agar berhenti. Saat panah merah muncul, hindari sergapannya.',
    options:[['journal','Buka jurnal'],['close','Kembali ke perjalanan']]};
  if(site==='dimas'&&!m.kit)return {name:'Dimas',title:'Empat menit sebelum magrib',
    text:'“Ga, Naya pergi setelah kamu panggil. Bukan kamu? Kalau begitu, siapa yang bicara di radio?”\n\n“Coba radio gardu di kanan. Setiap pukul enam, waktu mundur empat menit. Bawa salah satu alat ini.”',
    options:[['light','Baterai cadangan  •  Senter lebih awet'],['echo','Pemancar ganda  •  Umpan lebih cepat siap']]};
  if(site==='tower')return {name:'Naya',actor:'naya',title:'Jangan biarkan aku pergi',
    text:'“Kudengar suaramu, Ga. Katamu, ke rumah tua sendirian. Sekarang pintunya terkunci. Kalau waktu mundur lagi, minta Dimas menyusulku.”\n\n“Biar Dimas percaya, ketuk sandi kita.   '+code+'”',
    options:[['rewind','Ingat sandi dan putar waktu'],['remember','Simpan di jurnal dan jelajahi desa dulu']]};
  if(site==='dimas')return {name:'Dimas',title:'Kembali ke pukul 17.56',
    text:'“Naya baru saja lewat. Kamu bilang dia terkurung di rumah tua? Kalau begitu, kita masih bisa mengejarnya.”\n\n“Tunggu. Buktikan bahwa itu pesan Naya. Apa sandinya?”',
    options:CODES.map(v=>[v,'Ketuk   '+v])};
  if(site==='friend')return {name:job.name,actor:job.id,title:['Jam yang berhenti','Rekaman kemarin','Pesan di batu'][i],
    text:'“'+job.task+'”\n\nJika berpisah, kamu ditawari rajah. Temanmu bisa hilang kontak. Titipan di bendera membantunya kembali.',
    options:[['search','Bagi tugas  •  Aku periksa '+job.object.toLowerCase()],['away','Suruh dia pergi sendiri  •  Dapat pelindung'],['close','Putuskan nanti']]};
  if(site==='object')return {name:job.name,actor:job.id,title:job.object,
    text:job.find+'\n\n'+(f.jobs[i]==='search'?'“Bagaimana hasilnya, Ga? Aku menunggu kabarmu.”':'“Kamu menemukan sesuatu? Kabari aku, Ga.”'),
    options:[['share','Kabari '+job.name+'  •  Dapat bantuan regu'],['keep','Rahasiakan  •  Rajah, risiko hilang kontak'],['close','Tinggalkan dulu']]};
  if(site==='cabin')return {name:'Naya',actor:'naya',title:'Ada dua Rangga',
    text:'“Pesanmu sampai. Aku keluar lewat jendela. Buku tamu di sini bilang, tiap ada yang tertinggal, empat menit terakhir akan terulang.”\n\n“Aku dengar dua suaramu. Beri aku tanda di gerbang candi.”',
    options:[['guide','Sepakati lampu teras  •  Isi ulang senter'],['proof','Sepakati bunyi kaset  •  Simpan suara']]};
  if(site==='naya')return {name:'Naya',actor:'naya',title:'Janji di ujung tali',
    text:'“Kamu juga masih dengar suara itu, Ga? Kalau kamu takut terseret ke balik gerbang, aku bisa mengikatkan tali merah di jalan masuk. Kamu tinggal pegang ujungnya.”',
    options:[['truth','Jujur tentang rasa takut  •  Siapkan tali'],['quiet','Tutup radio dan tenangkan diri  •  Kutukan −25'],['close','Jawab nanti di radio ini']]};
  if(site==='verdict'){
    const count=f.links.length;
    return {name:'Naya',actor:'naya',title:'Satu panggilan terakhir',
      text:(lost.length?'Hilang kontak dengan '+lost.join(', ')+'. Mematikan radio akan meninggalkan mereka.':'Semua temanmu menjawab. Gema masih mengikuti radio.')+
        '\n\n'+(friends[3].ready?'Naya memegang tali merah. Jika kamu jadi umpan, ia bisa menarikmu pulang.':'Tanpa tali Naya, menjadi umpan berarti kamu akan tertinggal.'),
      options:[['off','Matikan radio dan pulang dengan yang ada'],['bait','Pancing gema agar teman-teman lolos'],['names',count===3?'Sebut lima nama  •  Putuskan kutukan':'Buka papan bukti  •  '+count+'/3 hubungan']]};
  }
  return {name:'Suara keenam',actor:'bayangan',title:'Di balik gerbang',
    text:'“Rangga… Rangga…” Suara itu berulang. Ia mencoba menyebut nama kedua, tapi selalu gagal.\n\nDari balik gerbang, Naya menunggu tanda yang kalian sepakati di rumah tua. Apa tandanya?',
    options:[['tape','Putar bunyi pita kaset'],['knock','Ketuk tiang tiga kali'],['lamp','Nyalakan lampu teras']]};
}

import {CODES,codeIndex,describe,objective} from './Signal.js';

export function dialogue(m,level,site){
  const code=CODES[codeIndex(m)];
  if(site==='journal'){
    const goal=objective(m,level);
    const memory=m.choice==='proof'?'Di balik gerbang, putar bunyi pita kaset.':
      m.choice==='guide'?'Di balik gerbang, nyalakan lampu teras.':
      m.heard?'Sandi Naya tersimpan. Ketuk '+code+'.':
      m.kit?'Lonceng pukul 18.00 memutar waktu ke 17.56. Isi tas bertahan. Kutukan naik 18 poin.':'Ambil HT dari Dimas. Ingatanmu akan bertahan saat waktu berulang.';
    return {name:'Catatan Rangga',title:'Jejak sinyal',text:describe(m,level)+'\n\n'+memory,
      options:[...(goal==='rewind'?[['rewind','Putar waktu ke 17.56']]:[]),['guide','Panduan menghadapi hantu'],['close','Kembali ke perjalanan']]};
  }
  if(site==='guide')return {name:'Buku lapangan',title:'Selamat sampai posko',
    text:'Kuntilanak • Sorot dengan senter atau masuk pondok.\nPocong • Merunduk atau bunyikan umpan di belakangmu.\nBayangan • Tatap agar berhenti. Saat tanda merah muncul, hindari arah sergapannya.',
    options:[['journal','Buka jurnal'],['close','Kembali ke perjalanan']]};
  if(site==='dimas'&&!m.kit)return {name:'Dimas',title:'Sebelum lonceng',
    text:'“Naya pergi sendiri. Radio gardu menangkap suaranya, tapi setiap jam enam kita kembali ke sore ini. Bawa HT ini. Pilih satu modifikasi sebelum berangkat.”',
    options:[['light','Baterai cadangan  •  Senter lebih awet'],['echo','Pemancar ganda  •  Umpan lebih cepat siap']]};
  if(site==='tower')return {name:'Suara Naya',title:'Pesan dari esok hari',
    text:'“Rangga? Aku terjebak di rumah tua. Tolong, sebelum aku berangkat, minta Dimas ikut. Dia tahu ini aku kalau mendengar sandi kita.”\n\nKetukan terdengar jelas.   '+code,
    options:[['rewind','Ingat sandi dan putar waktu'],['remember','Simpan di jurnal dan jelajahi desa dulu']]};
  if(site==='dimas')return {name:'Dimas',title:'Sore yang sama',
    text:'“Kamu bilang baru saja bicara dengan Naya? Dia bahkan belum berangkat. Kalau itu memang dia, coba ulangi ketukan HT kami.”',
    options:CODES.map(v=>[v,'Ketuk   '+v])};
  if(site==='cabin')return {name:'Naya',title:'Dua suara dari hutan',
    text:'“Dimas sudah bersamaku. Ada suara lain menirukanmu dari gerbang. Supaya kami tahu mana Rangga yang asli, pilih satu tanda. Nanti ulangi di gerbang.”',
    options:[['guide','Nyalakan lampu teras  •  Isi ulang senter'],['proof','Putar pita kaset  •  Simpan rekaman suara']]};
  return {name:'Dua suara',title:'Siapa yang memanggil?',
    text:'Dari kedua sisi gerbang terdengar suaramu sendiri. Yang satu memanggil Naya. Yang lain menyuruhmu pulang. Tanda apa yang telah kalian sepakati di rumah tua?',
    options:[['tape','Putar bunyi pita kaset'],['knock','Ketuk tiang tiga kali'],['lamp','Nyalakan lampu teras']]};
}

export const speakers=[
 ['Dimas','clock','Aku yang mengetuk jendela rumah tua pakai sandi Naya.'],
 ['Sinta','tape','Aku yang menemani Bayu ke hutan. Kaset latihan itu jatuh dari tasku.'],
 ['Bayu','gate','Aku yang mengecek jalan ke candi. Sinta tadi menemaniku di hutan.'],
 ['Naya','hand','Aku yang meminta tanda di rumah tua.'],
 ['Rangga','call','Aku memegang radio ini. Suara keenam meminjam suaraku.']
];
export const routes={
 off:{name:'Tutup saluran',seq:[3,4],hint:'Kenali Naya dan dirimu, lalu tutup sambungan.'},
 bait:{name:'Umpan terakhir',seq:[2,3,4],hint:'Cari Bayu dan Naya, lalu gunakan suaramu untuk memancing gema.'},
 names:{name:'Absen terakhir',seq:[4,3,0,1,2],hint:'Sebut lima nama tanpa memberi celah untuk gema.'}
};
export class Call{
 constructor(choice){
   if(!Object.hasOwn(routes,choice))throw Error('Panggilan tidak valid');
   this.choice=choice;this.route=routes[choice];this.index=0;this.misses=0;
 }
 get done(){return this.index===this.route.seq.length;}
 get current(){return this.route.seq[this.index];}
 get clue(){return this.done?'Seluruh sinyal terhubung.':speakers[this.current][2];}
 press(id){
   if(this.done||!speakers[id]||!Number.isInteger(id))return 'invalid';
   if(id!==this.current){this.misses++;return 'wrong';}
   this.index++;return this.done?'done':'right';
 }
}

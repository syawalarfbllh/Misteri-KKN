// The three stages use the same input (number or tap) but different rules.
// Keeping the puzzle model free of Phaser allows exhaustive solution tests.
const dials=[[2,1,3],[1,3,2,3],[3,2,3,1,2]];
const echoes=[[1,0,2],[2,0,3,1],[0,3,1,2,1,3]];
const presses=[[0,2],[0,1,3],[0,1,3,5]];
export const SEALS=[null,{
  title:'Frekuensi yang hilang',action:'Setel radio',verb:'Atur frekuensi',
  intro:'HT posko mendadak bisu. Sambungkan tiga pemancar agar pesan Dimas sampai ke hutan.',
  rule:'Tekan tiap kanal sampai garis cahaya sejajar dengan tanda emas. Setelah 3, kanal kembali ke 0.',
  messages:[
    'Dimas • “Aku dengar suara kita sedang absen. Tapi rekaman ini dibuat besok pagi.”',
    'Rangga • “Ada yang menyahut sesudah nama Naya. Suaranya persis suaraku.”',
    'Dimas • “Sinyalnya datang dari rumah tua. Kalau tiba di hutan, cari radio di sana.”'
  ]
},{
  title:'Gema di balik daun',action:'Dengarkan gema',verb:'Tirukan gema',
  intro:'Naya menandai jalan keluar dengan ketukan. Ulangi polanya di tiga penanda hutan.',
  rule:'Perhatikan urutan lentera yang menyala. Saat giliranmu, tekan lentera dalam urutan yang sama.',
  messages:[
    'Naya • “Aku mengetuk batang bambu dari seberang. Akhirnya kamu mendengarku.”',
    'Rangga • “Ada dua jejak kaki di tanah. Salah satunya berjalan mundur, meniru langkahku.”',
    'Naya • “Jangan ikuti jejak itu. Lewat posko, lalu cari tiga pelita di jalan menuju candi.”'
  ]
},{
  title:'Pelita penjaga',action:'Nyalakan pelita',verb:'Pulihkan pelita',
  intro:'Tiga baris pelita menjaga gerbang. Nyalakan semuanya agar Naya bisa menemukan jalan pulang.',
  rule:'Nyalakan semua pelita. Setiap tombol membalik keadaan pelita itu dan tetangga di kiri dan kanan.',
  messages:[
    'Rangga • “Di bawah satu pelita ada dua bayanganku. Yang satu terus bergerak saat aku berhenti.”',
    'Rangga • “Bayangan itu berlari ke gerbang. Aku harus sampai di sana sebelum ia menemukan Naya.”',
    'Naya • “Pelita terakhir menyala, tapi gerbang belum terbuka. Ga, ada yang menjaga ketiga rantainya!”'
  ]
}];
function flip(cells,index){
  for(let i=Math.max(0,index-1);i<=Math.min(cells.length-1,index+1);i++)cells[i]^=1;
}
export class SealPuzzle{
  constructor(level,index){
    this.level=level;this.index=index;
    this.count=level===2?Math.min(3+index,4):level===3&&index===2?6:3+index;
    this.pattern=level===1?dials[index]:level===2?echoes[index]:presses[index];
    this.reset();
  }
  reset(){
    this.cells=Array(this.count).fill(this.level===3?1:0);
    if(this.level===3)for(const k of this.pattern)flip(this.cells,k);
    this.moves=0;this.progress=0;this.won=false;
  }
  press(i){
    if(this.won||!Number.isInteger(i)||i<0||i>=this.count)return 'ignore';
    this.moves++;
    if(this.level===1){
      this.cells[i]=(this.cells[i]+1)%4;
      this.won=this.cells.every((v,k)=>v===this.pattern[k]);
    }else if(this.level===2){
      if(i!==this.pattern[this.progress]){this.progress=0;return 'retry';}
      this.won=++this.progress===this.pattern.length;
    }else{
      flip(this.cells,i);this.won=this.cells.every(Boolean);
    }
    return this.won?'win':'next';
  }
  hint(){
    if(this.won)return -1;
    if(this.level===1)return this.cells.findIndex((v,k)=>v!==this.pattern[k]);
    if(this.level===2)return this.pattern[this.progress];
    // Flipping a lamp twice cancels. Search by move count for a shortest hint.
    let best=null;
    for(let mask=1;mask<(1<<this.count);mask++){
      const test=[...this.cells],keys=[];
      for(let j=0;j<this.count;j++)if(mask&(1<<j)){flip(test,j);keys.push(j);}
      if(test.every(Boolean)&&(!best||keys.length<best.length))best=keys;
    }
    return best[0];
  }
}

import {Panel} from "./WarungScene.js";
import SkinManager,{SKINS,products,checkout,rupiah,methods} from "../utils/SkinManager.js";
import AudioManager from "../utils/AudioManager.js";

const gold='#ffda90',cream='#fff2de',mint='#95e7c9',dim='#bfd0d4';
const diary=[
 ['16.30','Tes mikrofon','siaran','rekam','Rangga sudah salah baca tiga kali. Tiap aku ketawa, dia ikut ketawa. Kata Laras, kalau begini terus, acara radio lima menit ini baru selesai tahun depan.'],
 ['17.55','Lima bungkus nasi','prolog','scene0','Bu Ratih titip lima bungkus nasi. Dimas minta bagian yang sambalnya dobel. Sudah kutulis namanya di bungkusnya. Kalau sampai ketukar, pasti dia protes semalaman.'],
 ['17.56','Suara yang kukenal','prolog','scene1','Kupikir Rangga masih beres-beres di rumah tua. Begitu dia panggil, aku langsung jalan. Harusnya aku tanya dulu kenapa dia minta aku datang sendiri.'],
 ['17.59','Di balik pintu','siaran','pintu','Kutarik gagangnya sampai telapak tanganku perih. Dari luar, Rangga tanya apa aku lapar. Dari radio, Rangga juga bicara. Yang ini hampir menangis.'],
 ['Menjelang malam','Ketukan di jendela','siaran','selamat','Dimas mengetuk sandi yang kami pakai kalau pulang kemalaman ke posko. Begitu lihat dia, aku malah ingat satu hal. “Dim, nasimu ketinggalan di dalam.”'],
 ['Malam hari','Nanti, kalau sudah pulang','prolog','scene2','Besok aku mau putar bagian saat kami semua tertawa di studio. Biar itu yang jadi penutup siaran. Tapi malam ini, aku ingin dengar lima suara itu langsung, tanpa radio.']
];
const product=id=>products.find(p=>p.id===id);
export default class KasirScene extends Panel{
 constructor(){super('KasirScene')}
 create(data={}){
  this.idx=data.idx??0;this.direct=!!product(data.sku);
  this.initPanel();
  if(this.direct)this.select(data.sku);else this.catalog();
 }
 exit(){this.closing=true;this.scene.start('SkinStoreScene',{idx:this.idx})}
 screen(title,back,step='TOKO PREMIUM'){
  this.page('SIMULASI   /   '+step,title,back);
  const note='Demo tugas sekolah. Tanpa uang asli, akun, atau tagihan.';
  this.box(480,513,880,1,0x424f52);
  this.text(480,528,note,14,dim,false,.5,844);this.message=note+'\n'
 }
 catalog(){
  this.direct=false;
  this.screen('Fitur premium',()=>this.exit());
  this.photo(214,217,352,172,'siaran','rekam');
  this.text(215,311,'Catatan Naya',25,gold,true,.5,334,true);
  this.paragraph(51,343,340,95,'Baca cerita di balik siaran KKN lewat enam halaman bergambar. Ada bocoran cerita sampai bab dua.',17);
  this.text(51,471,'Saldo demo    '+rupiah(checkout.balance),18,mint,true,0,329);
  this.text(427,111,'KOLEKSI   /   AKSES SEKALI BELI',14,mint,true);
  const list=[products[3],products[2],products[0],products[1]];
  list.forEach((p,i)=>{
   const owned=checkout.has(p.id);
   const cost=owned?(p.special?'Pakai':p.id==='glow'?checkout.glow?'Matikan':'Aktifkan':'Baca'):rupiah(p.price);
   this.button(673,164+68*i,493,55,p.name+'     ·     '+cost,()=>this.select(p.id),i===0)
  });
  this.button(673,455,493,49,'Riwayat transaksi  ·  '+checkout.history.length,()=>this.history());
  this.message+='Saldo demo '+rupiah(checkout.balance)
 }
 select(id){
  const p=this.item=product(id);
  if(checkout.has(id)){
   if(id==='album')return this.diary(0);
   if(id==='glow'){checkout.glow=!checkout.glow;return this.catalog()}
   this.idx=SKINS.findIndex(v=>v.id===id);SkinManager.equip(id);return this.exit()
  }
  this.screen('Pilih metode pembayaran',()=>this.direct?this.exit():this.catalog(),'LANGKAH 1 DARI 2');
  this.card(p);
  this.text(430,139,'TOTAL SIMULASI',14,mint,true);
  this.text(430,188,rupiah(p.price),38,cream,true,0,466,true);
  this.button(668,273,490,58,'Dompet Dusun   ·   Saldo '+rupiah(checkout.balance),()=>this.review(0),true);
  this.button(668,346,490,58,'Bank Wening   ·   Transfer virtual',()=>this.review(1));
  this.paragraph(426,406,487,76,'Kedua metode ini fiktif. Kamu bisa mengecek pesanan dan membatalkannya di langkah berikutnya.',16,dim);
 }
 card(p){
  this.box(211,297,347,390,0x102531,0x5e6b62);
  if(p.special){
   this.put(this.add.ellipse(210,332,174,18,0x06151c));
   this.photo(211,227,225,226,'skin_'+p.id+'_stand');
  }else if(p.id==='album'){
   this.photo(211,217,344,190,'siaran','rekam');
   this.text(211,311,'6 HALAMAN    /    BUKU HARIAN',13,mint,true,.5,317);
  }else{
   this.photo(211,226,220,210,'skin_'+SkinManager.getEquipped()+'_stand');
   for(let i=0;i<8;i++){
    const x=210+Math.cos(i*Math.PI/4)*95,y=224+Math.sin(i*Math.PI/4)*83;
    this.put(this.add.circle(x,y,13,0xffce48,.19));this.put(this.add.circle(x,y,4,0xffdc78))
   }
  }
  this.text(211,375,p.name,25,gold,true,.5,322,true);
  this.message+=p.name+'   ·   '+rupiah(p.price)+'\n';
  this.paragraph(63,409,300,69,p.desc,16,dim);
 }
 review(n){
  const p=this.item;this.method=methods[n];
  this.screen('Periksa pesanan',()=>this.select(p.id),'LANGKAH 2 DARI 2');
  this.card(p);
  this.rows([['Metode',this.method],['Harga',rupiah(p.price)],['Biaya admin','Rp0'],['Total simulasi',rupiah(p.price)]]);
  this.button(668,382,491,55,'Simulasikan bayar   ·   '+rupiah(p.price),()=>this.pay(),true);
  this.button(668,449,491,48,'Batalkan pesanan',()=>this.direct?this.exit():this.catalog())
 }
 rows(rows){
  rows.forEach(([k,v],i)=>{
   const y=140+54*i;
   this.text(427,y,k,16,dim,false,0,153);
   this.text(911,y,v,18,i===rows.length-1?gold:cream,true,1,304);
   this.box(669,y+26,487,1,0x324751);this.message+=k+'   '+v+'\n';
  })
 }
 pay(){
  if(this.busy)return;this.busy=true;
  const row=checkout.purchase(this.item.id,this.method);
  this.busy=false;
  if(!row)return this.catalog();
  AudioManager.playTone(784,'sine',.28,.14,.003,1175);
  this.receipt(row)
 }
 receipt(row,old=false){
  const p=product(row.id);
  this.screen(old?'Rincian transaksi':'Simulasi berhasil',()=>old?this.history():this.catalog(),'STRUK DIGITAL');
  this.card(p);
  this.rows([['No. struk',row.number],['Metode',row.method],['Jumlah',rupiah(row.price)],['Status','Berhasil  ·  Simulasi']]);
  if(old)this.button(668,394,491,53,'Kembali ke riwayat',()=>this.history(),true);
  else{
   if(p.special)this.idx=SKINS.findIndex(v=>v.id===p.id);
   this.button(668,381,491,54,p.special?'Skin terpasang  ·  Lihat karakter':p.id==='glow'?'Efek aktif  ·  Lihat karakter':'Baca Catatan Naya',()=>p.id==='album'?this.diary(0):this.exit(),true);
   this.button(668,449,491,48,'Riwayat transaksi',()=>this.history());
  }
 }
 history(){
  const rows=checkout.history;
  this.screen('Riwayat transaksi',()=>this.catalog(),'STRUK DI PERANGKAT INI');
  if(!rows.length)this.paragraph(49,135,804,100,'Belum ada transaksi. Pilih produk dan selesaikan simulasi untuk melihat struk.');
  rows.forEach((r,i)=>this.button(480,141+i*68,860,53,product(r.id).name+'     /     '+rupiah(r.price)+'     /     '+r.method+'     /     '+r.number,()=>this.receipt(r,true)));
  if(rows.length)this.button(480,452,484,49,'Ulangi demo dari awal',()=>this.resetPrompt())
 }
 resetPrompt(){
  this.screen('Ulangi demo pembayaran?',()=>this.history());
  this.paragraph(146,161,662,133,'Semua struk dan akses premium akan dihapus dari perangkat ini. Saldo simulasi akan kembali ke Rp50.000. Koin, almamater, dan progres cerita tetap tersimpan.',20);
  this.button(480,339,550,55,'Batal  ·  Simpan pembelian',()=>this.history(),true);
  this.button(480,409,550,48,'Ya, hapus struk dan ulangi demo',()=>{checkout.reset();this.catalog()})
 }
 diary(i){
  if(!checkout.has('album'))return this.catalog();
  const [stamp,title,key,frame,writing]=diary[i];
  this.page('CATATAN NAYA   /   HALAMAN '+(i+1)+' DARI 6     ·     '+stamp,title,()=>this.catalog());
  this.photo(480,205,759,248,key,frame);
  this.box(480,329,756,2,0xc39559);
  this.paragraph(103,347,754,96,writing,18);
  if(i>0)this.button(268,485,327,51,'‹   Halaman sebelumnya',()=>this.diary(i-1));
  this.button(686,485,342,51,i===5?'Tutup catatan':'Halaman berikutnya   ›',()=>i===5?this.catalog():this.diary(i+1),true);
 }
}

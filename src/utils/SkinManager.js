import { storage } from "../core/Storage.js";
// ============================================================
// FILE: src/utils/SkinManager.js
// Ekonomi skin karakter — koin hasil permainan bisa dibelanjakan:
// - Dompet koin tersimpan di localStorage
// - Tiap level tuntas: koin yang dikumpulkan masuk dompet (+bonus)
// - Skin dibeli sekali, dipakai bebas, pilihan tersimpan
// ============================================================

const KEY_COINS = 'kkn_skin_coins';
const KEY_OWNED = 'kkn_skin_owned';
const KEY_EQUIPPED = 'kkn_skin_equipped';

/** Katalog skin — id 'default' selalu dimiliki */

export const SKINS=[
 ['default','STT-NF','STT Terpadu Nurul Fikri',0,0x78aeec],
 ['ui','UI','Universitas Indonesia',160,0xffcf35],
 ['itb','ITB','Institut Teknologi Bandung',200,0x4adcd5],
 ['ugm','UGM','Universitas Gadjah Mada',240,0xd5af76],
 ['unpad','Unpad','Universitas Padjadjaran',280,0x93a8ee],
 ['shadow','Penunggu Malam','Topeng berukir dan nyala biru',12000,0x55e0de],
 ['blood','Penari Ritual','Selendang merah dan jejak bara',18000,0xff714c]
].map(([id,name,desc,price,accent],i)=>({id,name,desc,price,accent,special:i>=5}));
export function sparks(g,id,t,x,y,k,demo){
 g.clear();
 const night=id==='shadow',dance=id==='blood';
 if(night||dance){
  for(let i=0;i<10;i++){
   const u=(t*(night?.00051:.00071)+i*.317)%1,a=t*.003+i*2.4,side=i%2?1:-1;
   const px=x+k*side*(10+Math.sin(a)*5+u*5),py=y+k*(29-u*56);
   const v=Math.sin(Math.PI*u),sz=k*(.67+v*.53),c=night?0x42f3de:0xff6632;
   g.fillStyle(c,.105*v).fillCircle(px,py,sz*3.4).fillStyle(c,.19*v).fillCircle(px,py,sz*2);
   if(night){
    g.fillStyle(c,.9*v).fillTriangle(px-sz,py,px+sz*Math.sin(a)*2,py-sz*4,px+sz,py).fillCircle(px,py,sz);
    g.fillStyle(0xd2ffff,v).fillCircle(px,py,sz*.5);
   }else{
    const dx=sz*1.7*Math.sin(a),dy=sz*1.7*Math.cos(a);
    g.lineStyle(sz*1.2,c,v).lineBetween(px-dx,py-dy,px+dx,py+dy);
    g.fillStyle(0xffda6c,v).fillCircle(px,py,sz*.64);
   }
  }
 }
 if(demo)for(let i=0;i<5;i++){
   const a=t*.0014+i*Math.PI*.4,px=x+Math.cos(a)*k*24,py=y+Math.sin(a)*k*20;
   g.fillStyle(0xffce48,.14).fillCircle(px,py,k*3.5);
   g.fillStyle(0xffdf80,.98).fillCircle(px,py,k);
 }
}
/** Bonus koin tambahan setiap kali menyelesaikan satu level */
export const GOAL_COIN_BONUS = 30;

export const products=[
 ...SKINS.filter(s=>s.special),
 {id:'glow',name:'Kunang-kunang',price:5000,desc:'Lingkaran cahaya emas yang mengikuti karaktermu.'},
 {id:'album',name:'Catatan Naya',price:8000,desc:'Enam halaman bergambar dari sudut pandang Naya.'}
];
export const methods=['Dompet Dusun','Bank Wening'];
export const rupiah=n=>'Rp'+n.toLocaleString('id-ID');
const receiptKey='kkn_simulated_purchases_13',fxKey='kkn_simulated_fireflies_13';
export const checkout={
 get history(){
  const rows=storage.readJSON(receiptKey,[]);
  return !Array.isArray(rows)?[]:rows.filter((r,i)=>r&&products.some(s=>s.id===r.id&&s.price===r.price)&&methods.includes(r.method)&&/^KKN-[0-9]+$/.test(r.number)&&rows.findIndex(a=>a?.id===r.id)===i);
 },
 get balance(){return 50000-this.history.reduce((n,r)=>n+(r.method===methods[0]?r.price:0),0)},
 has(id){return this.history.some(r=>r.id===id)},
 purchase(id,method){
  const p=products.find(s=>s.id===id),rows=this.history;
  if(!p||!methods.includes(method)||this.has(id)||(method===methods[0]&&p.price>this.balance))return null;
  const receipt={id,method,price:p.price,number:'KKN-'+String(Date.now()).slice(-8)+(rows.length+1)};
  storage.writeJSON(receiptKey,[receipt,...rows]);
  if(p.special)SkinManager.equip(id);
  if(id==='glow')this.glow=true;
  return receipt
 },
 get glow(){return this.has('glow')&&storage.getItem(fxKey)==='on'},
 set glow(active){storage.setItem(fxKey,active?'on':'off')},
 reset(){
  if(SKINS.some(s=>s.special&&s.id===storage.getItem(KEY_EQUIPPED)))SkinManager.equip('default');
  storage.removeItem(receiptKey);storage.removeItem(fxKey)
 }
};
const SkinManager = {
  get demo(){return checkout.glow},
  /** Baca dompet koin */
  get coins() {
    const v = parseInt(storage.getItem(KEY_COINS), 10);
    return Number.isFinite(v) && v > 0 ? v : 0;
  },

  /** Tambah koin ke dompet */
  addCoins(amount) {
    const delta = Number.isFinite(amount) ? Math.round(amount) : 0;
    const next = Math.max(0, Math.min(Number.MAX_SAFE_INTEGER, this.coins + delta));
    storage.setItem(KEY_COINS, String(next));
    return next;
  },

  /** Belanjakan koin; false bila dompet tidak cukup */
  spendCoins(amount) {
    if (!Number.isFinite(amount) || amount < 0 || this.coins < amount) return false;
    this.addCoins(-amount);
    return true;
  },

  /** Daftar id skin yang sudah dimiliki (selalu termasuk 'default') */
  getOwned() {
    try {
      const arr = JSON.parse(storage.getItem(KEY_OWNED) || '[]');
      return Array.isArray(arr) ? [...new Set(arr.filter(id => SKINS.some(s => !s.special && s.id === id)))] : [];
    } catch (e) {
      return [];
    }
  },

  isOwned(id) {
    return id === 'default' || (SKINS.some(s=>s.special&&s.id===id)?checkout.has(id):this.getOwned().includes(id));
  },

  /** Skin yang sedang dipakai */
  getEquipped() {
    const id = storage.getItem(KEY_EQUIPPED);
    return this.isOwned(id) ? id : 'default';
  },

  /** Pakai skin (hanya bila dimiliki); mengembalikan id yang aktif */
  equip(id) {
    if (!this.isOwned(id)) return this.getEquipped();
    storage.setItem(KEY_EQUIPPED, id);
    return id;
  },

  /**
   * Beli skin: potong dompet, catat kepemilikan, dan langsung dipakai.
   * @returns {'purchased'|'owned'|'poor'}
   */
  buy(id) {
    const skin = SKINS.find(s => s.id === id);
    if (!skin) return 'poor';
    if (skin.special) return 'premium';
    if (this.isOwned(id)) return 'owned';
    if (!this.spendCoins(skin.price)) return 'poor';

    const owned = this.getOwned();
    owned.push(id);
    storage.setItem(KEY_OWNED, JSON.stringify(owned));
    this.equip(id);
    return 'purchased';
  },

  /** Prefiks kunci tekstur frame animasi untuk skin aktif ('' = default) */
  framePrefix(id = this.getEquipped()) {
    return 'skin_' + id + '_';
  }
};

export default SkinManager;

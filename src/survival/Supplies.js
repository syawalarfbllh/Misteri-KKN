// All values that can affect the next decision are plain serializable data.
// Inventory slots are dedicated to a single item. No quest item lives here.
export const RAW=['sirih','kain','damar','garam'];
export const GOODS=['perban','wedang','pelita','langkah','ruwat','rajah'];
export const NAMES={
  sirih:'Sirih',kain:'Kain',damar:'Damar',garam:'Garam',
  perban:'Perban',wedang:'Wedang',pelita:'Pelita',langkah:'Tapak senyap',ruwat:'Air ruwat',rajah:'Rajah jaga'
};
export const RECIPES={
  perban:{cost:{sirih:1,kain:1},detail:'Pulihkan satu hati setelah terluka atau jatuh.',effect:'+1 hati'},
  wedang:{cost:{sirih:2},detail:'Pulihkan 40 poin kewarasan. Di bawah 30, napas Rangga terdengar oleh hantu.',effect:'+40 waras'},
  pelita:{cost:{damar:1,kain:1},detail:'Tembus kabut merah tanpa terkena efeknya selama 18 detik. Baterai senter juga terjaga.',effect:'Pelita 18 dtk'},
  langkah:{cost:{kain:2,damar:1},detail:'Redam langkah, suara mendarat dan napas selama 15 detik. Hantu masih bisa melihatmu.',effect:'Hening 15 dtk'},
  ruwat:{cost:{garam:1,sirih:1},detail:'Kurangi 32 poin kutukan. Hantu lebih peka saat kutukan mencapai 40 dan 75.',effect:'−32 kutukan'},
  rajah:{cost:{garam:2,damar:1},detail:'Pasang pelindung sekali pakai. Rajah menahan satu sergapan hantu. Jurang tetap berbahaya.',effect:'Rajah terpasang'}
};
export const limit=id=>RAW.includes(id)?9:GOODS.includes(id)?3:0;
export const cap=(v,max=100)=>Math.max(0,Math.min(max,v));
const num=(v,fallback,max=100)=>Number.isFinite(v)?cap(v,max):fallback;
const all=[...RAW,...GOODS];
const starter={sirih:2,kain:2,damar:1,garam:1,wedang:0};
const cleanBag=bag=>Object.fromEntries(all.map(id=>[id,Math.floor(num(bag?.[id],starter[id]??0,limit(id)))]));
const quickKey=id=>GOODS.includes(id)?id:'perban';
function base(v){
  const helped=[1,2,3].filter(level=>Array.isArray(v?.helped)&&v.helped.includes(level));
  return {helped,bag:cleanBag(v?.bag),sanity:num(v?.sanity,100),curse:num(v?.curse,0),
    ward:v?.ward===true,quick:quickKey(v?.quick)};
}
export function fresh(entry){
  return {...base(entry),entry:base(entry),taken:[],sealed:[],lamp:0,silent:0,charge:100,cooldown:0};
}
const cleanIds=(v,max)=>Array.isArray(v)?[...new Set(v.filter(n=>Number.isInteger(n)&&n>=0&&n<max))]:[];
export function cleanSurvival(v,level=3){
  const state={...base(v),entry:base(v?.entry),taken:cleanIds(v?.taken,12),sealed:cleanIds(v?.sealed,2),
    lamp:num(v?.lamp,0,18000),silent:num(v?.silent,0,15000),charge:num(v?.charge,100),cooldown:num(v?.cooldown,0,8900)};
  state.helped=state.helped.filter(n=>n<=level);
  state.entry.helped=state.helped.filter(n=>n<level);
  return state;
}
export function nextChapter(v){
  return fresh({...v,sanity:cap(v.sanity+30),curse:cap(v.curse-10)});
}
export function restartChapter(v){
  return fresh({...v.entry,quick:v.quick});
}
export function loop(v){
  // Satchels regrow. Decisions at the two red baskets survive the bell.
  v.curse=cap(v.curse+18);v.sanity=cap(v.sanity+20);
  v.lamp=v.silent=v.cooldown=0;v.charge=100;v.taken=[];
}
export const named=items=>Object.entries(items).map(([id,n])=>n+' '+NAMES[id]).join('  +  ');
const fail=reason=>({ok:false,message:reason});
const success=message=>({ok:true,message});
function transaction(s,cost,reward){
  // Validate both sides before spending anything, even when a bundle contains several items.
  for(const [id,n] of Object.entries(cost))if(s.bag[id]<n)return fail('Kurang '+(n-s.bag[id])+' '+NAMES[id]+'.');
  for(const [id,n] of Object.entries(reward))if(s.bag[id]+n-(cost[id]||0)>limit(id))
    return fail('Slot '+NAMES[id]+' penuh. Gunakan atau tukar dulu.');
  for(const [id,n] of Object.entries(cost))s.bag[id]-=n;
  for(const [id,n] of Object.entries(reward))s.bag[id]+=n;
  return success(named(reward));
}
export function craft(s,id,atWarung=false){
  if(!atWarung)return fail('Bekal hanya bisa diracik di warung Bu Ratih.');
  if(!GOODS.includes(id))return fail('Resep tidak tersedia.');
  const result=transaction(s,RECIPES[id].cost,{[id]:1});
  return result.ok?success(NAMES[id]+' siap dipakai.'):result;
}
export function barter(s,give,receive,atPost){
  if(!atPost)return fail('Tukar bahan di awal rute atau dekat bendera aktif.');
  if(!RAW.includes(give)||!RAW.includes(receive)||give===receive)return fail('Pilih dua bahan berbeda.');
  return transaction(s,{[give]:2},{[receive]:1});
}
export function equip(s,id){
  if(!s.bag[id])return fail('Pilih bekal yang ada di tas.');
  if(!GOODS.includes(id))return fail('Pilih hasil racikan.');
  s.quick=id;return success(NAMES[id]+' dipasang di pintasan.');
}
export function consume(s,id,health){
  if(!GOODS.includes(id)||!s.bag[id])return fail('Bekal habis. Racik di warung Bu Ratih.');
  switch(id){
    case 'perban':
      if(!(health?.lives>0&&health.lives<health.max))return fail('Tidak ada luka yang bisa diobati.');
      break;
    case 'wedang':
      if(s.sanity>=100)return fail('Kewarasan masih penuh.');
      s.sanity=cap(s.sanity+40);break;
    case 'pelita':
      if(s.lamp>0)return fail('Pelita masih menyala.');
      s.lamp=18000;break;
    case 'langkah':
      if(s.silent>0)return fail('Tapak senyap masih aktif.');
      s.silent=15000;break;
    case 'ruwat':
      if(s.curse<=0)return fail('Kamu bebas dari kutukan.');
      s.curse=cap(s.curse-32);break;
    case 'rajah':
      if(s.ward)return fail('Rajah masih terpasang.');
      s.ward=true;break;
  }
  s.bag[id]--;
  return {...success(RECIPES[id].effect),heal:id==='perban'?1:0};
}
export function collect(s,node){
  if(!node||!RAW.includes(node.id)||!Number.isInteger(node.index)||node.index<0||node.index>=12||
     ![1,2].includes(node.count)||s.taken.includes(node.index))return fail('Sudah diambil.');
  const result=transaction(s,{},{[node.id]:node.count});
  if(result.ok)s.taken.push(node.index);
  return result;
}
export const BUNDLES=[{sirih:2,kain:2,damar:1},{garam:2,damar:2,kain:1}];
export function basket(s,index,action){
  if(![0,1].includes(index)||s.sealed.includes(index))return fail('Besek ini sudah diperiksa.');
  if(!['grab','clean','return'].includes(action))return fail('Pilihan tidak tersedia.');
  if(action==='return'){
    s.sanity=cap(s.sanity+15);s.curse=cap(s.curse-20);
  }else{
    const result=transaction(s,action==='clean'?{garam:1}:{},BUNDLES[index]);
    if(!result.ok)return result;
    if(action==='grab')s.curse=cap(s.curse+24);
  }
  s.sealed.push(index);
  return success({grab:'Bekal diambil. Kutukan bertambah.',clean:'Garam memutus ikatan. Bekal tersimpan.',
    return:'Besek dikembalikan. Bisikan mereda.'}[action]);
}

// One optional request per chapter. Deductions and the delivery share a transaction.
export const REQUESTS={
  1:{name:'Dimas',item:'perban',text:'“Aku akan menyusul Naya lewat pematang. Ada pecahan genting di sana. Bisa titip perban di bendera ini?”'},
  2:{name:'Sinta',item:'pelita',text:'“Api di teras rumah sudah padam. Bayu belum kembali. Tinggalkan pelita supaya bisa kutandai jalan pulang.”'},
  3:{name:'Bayu',item:'langkah',text:'“Ada yang meniru suara sandal di belakangku. Aku perlu pembalut kaki supaya bisa lewat tanpa terdengar.”'}
};
export function contribution(s,level){
  if(![1,2,3].includes(level)||s.helped.includes(level))return fail('Titipan sudah diterima.');
  const {item,name}=REQUESTS[level];
  if(!s.bag[item])return fail('Racik '+NAMES[item].toLowerCase()+' di warung Bu Ratih dulu.');
  const cost={[item]:1};
  const paid=transaction(s,cost,{});
  if(!paid.ok)return paid;
  s.helped.push(level);s.sanity=cap(s.sanity+20);s.curse=cap(s.curse-15);
  return success(name+' menerima '+NAMES[item].toLowerCase()+'.  •  Titipan '+s.helped.length+'/3');
}

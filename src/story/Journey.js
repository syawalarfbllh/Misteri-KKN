// Persistent collection and separate checkpoints for each kind of replay.
import {storage} from "../core/Storage.js";
import {sanitizeSnapshot} from "../core/WorldState.js";
import {fresh} from "../survival/Supplies.js";
import {readArchive,recordEnding} from "./Archive.js";
import {finale,team} from "./CaseFile.js";

const key='kkn_jejak_v1_',levels=[1,2,3];
export const variants=['replay','gate','plus'];
export const medals=[
 ['desa','Pukul 17.56','Bawa sandi melewati putaran waktu.','clock'],
 ['hutan','Jejak lentera','Tuntaskan perjalanan di hutan.','tape'],
 ['candi','Lepas dari kabut','Capai posko terakhir.','gate'],
 ['sepi','Tanpa suara','Redakan Penghuni tanpa cedera.','hand'],
 ['kaca','Mata jeli','Kenali semua peniru tanpa salah pilih.','call'],
 ['rantai','Tak tersentuh','Lewati empat fase Penjaga tanpa cedera.','gate'],
 ['surat','Sembilan catatan','Kumpulkan semua catatan dalam satu cerita.','paper'],
 ['simpul','Benang merah','Hubungkan ketiga pasang bukti.','tape'],
 ['regu','Saling percaya','Buat keempat teman siap membantu.','hand'],
 ['titip','Tiga titipan','Kirim satu bekal di setiap bab.','paper'],
 ['fajar','Sesudah magrib','Tamatkan Perjalanan+.','clock'],
 ['lima','Semua kemungkinan','Temukan kelima akhir cerita.','call']
];
export const reasons={
 home:'Kamu menunggu semua teman menjawab sebelum mematikan radio. Kalian pulang berlima. Namun, gema itu masih bisa meniru suaramu.',
 empty:'Sambungan terputus ketika ada teman yang belum menjawab. Lonceng mengulang sore itu.',
 alone:'Kamu memancing gema tanpa tali pengaman. Keempat temanmu selamat. Sekarang hanya radio yang bisa membawa suaramu pulang.',
 rope:'Kamu mengaku takut terseret dan meminta Naya membawa tali. Berkat tali itu, dia bisa menarikmu keluar.',
 together:'Dari tiga pasang bukti, kamu tahu gema hanya bisa menyebut satu nama. Saat kamu menyebut kelimanya sekaligus, kutukan itu pun putus.'
};
export function badges(store=storage){
 const list=store.readJSON(key+'medals',[]);
 return medals.map(row=>row[0]).filter(id=>(Array.isArray(list)&&list.includes(id))||(id==='lima'&&readArchive(store).length===5));
}
export function award(ids,store=storage){
 const prior=badges(store),added=medals.map(row=>row[0]).filter(id=>ids.includes(id)&&!prior.includes(id));
 if(added.length)store.writeJSON(key+'medals',[...prior,...added]);
 return added;
}
export function bossMedal(t,initialStage,store=storage){
 if(!t?.won||initialStage!==0||t.hits||t.retries)return [];
 return award([{forest:'sepi',mirror:'kaca',guardian:'rantai'}[t.key]],store);
}
export function sideRepository(kind,store=storage){
 if(!variants.includes(kind))throw Error('Jalur tidak dikenal');
 const id=key+'run_'+kind;
 return {activeSlot:1,
   load(){
     const s=store.readJSON(id);
     if(!s||!levels.includes(s.level)||kind==='gate'&&s.level!==3)return null;
     return {...sanitizeSnapshot(s),completed:levels.filter(n=>n<s.level)};
   },
   write(_slot,s){const v=sanitizeSnapshot(s);store.writeJSON(id,v);return v;},
   clear(){store.removeItem(id);}
 };
}
export function chapter(level,store=storage){
 if(!levels.includes(level))return null;
 const v=store.readJSON(key+'chapter_'+level);
 return v?.level===level&&!v.story?.file?.end?sanitizeSnapshot(v):null;
}
export function rememberStart(session,resumed,store=storage){
 if(session.variant||session.mode!=='campaign')return;
 const s=session.world.snapshot();
 if(resumed&&(s.checkpoint!==null||s.relays||s.story.file.end||
   s.level===1&&s.story.kit||s.level===2&&s.story.choice||s.level===3&&s.story.rescued||
   s.story.file.jobs[s.level-1]!=='new'||s.pages.length||s.coins.length||s.survival.taken.length))return;
 store.writeJSON(key+'start_'+session.slot+'_'+s.level,s);
}
export function bookmark(s,store=storage){
 if(s.level!==3||s.relays!==3||!s.story.rescued||s.story.file.end)return false;
 store.writeJSON(key+'gate',sanitizeSnapshot(s));return true;
}
export function lastGate(store=storage){
 const s=store.readJSON(key+'gate');
 if(s?.level!==3||s.relays!==3||!s.story?.rescued||s.story?.file?.end)return null;
 return sanitizeSnapshot(s);
}
export function begin(kind,level,lives,store=storage){
 if(!variants.includes(kind))return null;
 let s;
 if(kind==='plus'){
   if(!readArchive(store).length)return null;
   s=sanitizeSnapshot({level:1,lives,survival:fresh({ward:true,curse:18,bag:{pelita:1,perban:1}})});
 }else s=kind==='gate'?lastGate(store):chapter(level,store);
 if(!s)return null;
 s.lives=lives;
 sideRepository(kind,store).write(1,s);
 return s;
}
export function finishChapter(session,store=storage){
 if(session.mode!=='campaign'||session.finished)return [];
 const s=session.world.snapshot(),m=s.story,j=s.level;
 if((j===1&&!m.warned)||(j===2&&!m.choice)||(j===3&&!m.file.end))return [];
 if(!session.variant){
   const start=store.readJSON(key+'start_'+session.slot+'_'+j);
   if(start?.level===j&&!start.story?.file?.end)store.writeJSON(key+'chapter_'+j,start);
   store.removeItem(key+'start_'+session.slot+'_'+j);
 }
 const ids=[['desa','hutan','candi'][j-1]];
 if(j===3){
   const before=readArchive(store).length;
   const id=finale(m,m.file.returned);
   recordEnding(id,store);
   if(before===4&&readArchive(store).length===5)ids.push('lima');
   if(m.file.links.length===3)ids.push('simpul');
   if(m.file.returned.length===3)ids.push('titip');
   if(team(m,m.file.returned).every(p=>p.ready))ids.push('regu');
   if(s.pages.length===3&&[1,2].every(i=>s.archive[i]?.length===3))ids.push('surat');
   if(session.variant==='plus')ids.push('fajar');
   store.setItem(key+'last',id);
 }
 const added=award(ids,store);
 if(ids.includes('lima')&&!added.includes('lima'))added.push('lima');
 return added;
}
export const latest=(store=storage)=>store.getItem(key+'last');

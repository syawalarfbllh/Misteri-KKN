import {cleanTrip} from "./Lintasan.js";
import {PORTAL_X} from "../config/LongRoute.js";
// One accelerated night. Knowledge persists. The local countdown runs only
// between leaving the warung and hearing Naya at the watch post.
import {cleanFile,decision} from "./CaseFile.js";
export const DURATION=90000;
export const CODES=['2 · 1 · 3','3 · 2 · 1','1 · 3 · 2'];
export const PLACES={
  dimas:{level:1,x:149,label:'Dimas',hint:'Temui Dimas di samping peti awal.'},
  warung:{level:1,x:548,label:'Warung Bu Ratih',hint:'Lompati peti dan singgah di warung beratap merah sebelum jurang.'},
  wiryo:{level:1,x:3570,label:'Pak Wiryo',hint:'Turunkan jembatan. Temui Pak Wiryo setelah jam gardu.'},
  laras:{level:2,x:1210,label:'Laras',hint:'Temui Laras setelah bendera pertama di hutan.'},
  sari:{level:3,x:2398,label:'Mbah Sari',hint:'Temui Mbah Sari di tepi jalan setelah prasasti.'},
  tower:{level:1,x:2046,label:'Radio gardu',hint:'Periksa HT di tanah, sesudah tangga gardu kedua dan sebelum jembatan.'},
  cabin:{level:2,x:2265,label:'HT rumah tua',hint:'Periksa radio di depan rumah tua, sesudah jurang kedua.'},
  verdict:{level:3,x:PORTAL_X,label:'Keputusan',hint:'Putuskan nasib radio di gerbang. Buka BUKTI untuk menghubungkan petunjuk sebelum memilih.'},
  gate:{level:3,x:PORTAL_X,label:'HT gerbang',hint:'Periksa radio di Pelataran, tepat di depan gerbang candi.'}
};
export function cleanStory(value,level=1){
  const v=value&&typeof value==='object'?value:{};
  const kit=['echo','light'].includes(v.kit)?v.kit:level>1?'light':null;
  const loops=kit?Math.max(0,Math.min(999,Number.isInteger(v.loops)?v.loops:0)):0;
  const heard=level>1||Boolean(kit&&v.heard===true);
  const warned=level>1||Boolean(heard&&loops>0&&v.warned===true);
  const choice=level>1&&['guide','proof'].includes(v.choice)?v.choice:level===3?'guide':null;
  const remaining=Number.isFinite(v.remaining)?Math.ceil(v.remaining):DURATION;
  const state={kit,heard,warned,loops,choice,pendingRewind:heard&&!warned&&(loops===0||v.pendingRewind===true),rescued:level===3&&v.rescued===true,
    remaining:warned||!kit?DURATION:Math.max(0,Math.min(DURATION,remaining))};
  // Older files that already passed a location resume at their existing step.
  const visited=v.village;
  const old=visited==null;
  state.village={
    warung:level>1||heard||loops>0||visited?.warung===true||(old&&!!kit),
    wiryo:level>1||visited?.wiryo===true||(old&&warned),
    laras:level>2||visited?.laras===true||!!choice,
    sari:visited?.sari===true||state.rescued||(old&&level===3&&!!v.choice),
    kits:[1,2,3].filter(i=>i<=level&&visited?.kits?.includes?.(i)),
    orders:[1,2,3].filter(i=>i<=level&&visited?.orders?.includes?.(i))
  };
  state.trip=cleanTrip(v.trip,level);
  state.file=cleanFile(v.file,state,level);
  return state;
}
export const codeIndex=m=>m.kit==='echo'?1:0;
export function objective(m,level){
  if(level===1){
    if(m.warned)return m.village.wiryo?'goal':'wiryo';
    if(!m.kit||m.heard&&!m.pendingRewind&&m.loops>0)return 'dimas';
    return !m.village.warung?'warung':m.heard?'rewind':'tower';
  }
  if(level===2&&!m.village.laras)return 'laras';
  if(level===3&&!m.village.sari)return 'sari';
  return level===2?(m.choice?'goal':'cabin'):(!m.rescued?'gate':m.file.end?'goal':'verdict');
}
export function clock(m){
  const time=18*3600-Math.ceil(m.remaining/375);
  return [Math.floor(time/3600),Math.floor(time/60)%60,Math.floor(time%60)]
    .map(n=>String(n).padStart(2,'0')).join('.');
}
export function runClock(m,level,dt){
  if(level!==1||objective(m,level)!=='tower')return false;
  m.remaining=Math.max(0,m.remaining-Math.max(0,dt));
  return !m.remaining;
}
export function rewind(m){
  m.loops=Math.min(999,m.loops+1);m.pendingRewind=false;m.remaining=DURATION;
}
export function objectiveLabel(m,level){
  const target=objective(m,level);
  return {warung:'Temui Bu Ratih',wiryo:'Bicara dengan Pak Wiryo',laras:'Dengarkan kaset Laras',sari:'Temui Mbah Sari',dimas:m.heard?'Peringatkan Dimas':'Bicara dengan Dimas',tower:'Cari radio gardu',
    rewind:'Putar waktu di jurnal',cabin:'Selidiki rumah tua',gate:'Panggil Naya',verdict:'Pilih di gerbang',goal:'Capai posko'}[target];
}
export function describe(m,level){
  const key=objective(m,level);
  if(key==='rewind')return 'Buka jurnal dan putar waktu agar Dimas sempat menyusul Naya.';
  if(key==='goal')return ['','Jaga sambungan radio sampai Dimas berhasil menghubungi Naya.',
    'Ikuti suara ketukan Naya agar bisa lolos dari hutan.',
    'Keputusanmu tersimpan. Capai posko di ujung kanan untuk melihat akibatnya.'][level];
  return PLACES[key].hint;
}
// All state transitions are checked here, including stale UI choices.
export function choose(m,level,site,value){
  const key=objective(m,level);
  if(key==='rewind'&&site==='journal'&&value==='rewind')return 'rewind';
  if(['friend','object','naya','verdict'].includes(site))return decision(m,level,site,value);
  if(key!==site)return 'invalid';
  if(site==='dimas'){
    if(!m.kit&&['light','echo'].includes(value)){m.kit=value;return 'start';}
    if(m.heard&&m.loops){
      if(value!==CODES[codeIndex(m)])return 'wrong';
      m.warned=true;m.remaining=DURATION;return 'warned';
    }
  }
  if(site==='warung'&&value==='visit'){m.village.warung=true;return 'visit'}
  if(['wiryo','laras','sari'].includes(site)&&value==='understood'){
    m.village[site]=true;
    // Every witness discloses the same chapter clue that can also be found in the field.
    const slot=level-1;
    if(!m.file.proof.includes(slot))m.file.proof.push(slot);
    return 'understood';
  }
  if(site==='tower'&&['rewind','remember'].includes(value)){
    m.heard=true;m.pendingRewind=true;return value;
  }
  if(site==='cabin'&&['guide','proof'].includes(value)){m.choice=value;return 'choice';}
  if(site==='gate'){
    if(value!==(m.choice==='proof'?'tape':'lamp'))return 'wrong';
    m.rescued=true;return 'rescue';
  }
  return 'invalid';
}

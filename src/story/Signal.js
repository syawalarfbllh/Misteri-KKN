import {PORTAL_X} from "kkn:src/config/LongRoute.js";
// One accelerated night. Knowledge persists. The local countdown runs only
// between accepting the radio and warning Dimas in the village.
import {cleanFile,decision} from "kkn:src/story/CaseFile.js";
export const DURATION=90000;
export const CODES=['2 · 1 · 3','3 · 2 · 1','1 · 3 · 2'];
export const PLACES={
  dimas:{level:1,x:149,label:'Dimas',hint:'Temui Dimas di samping peti awal.'},
  tower:{level:1,x:2046,label:'Radio gardu',hint:'Periksa HT di tanah, sesudah tangga gardu kedua dan sebelum jembatan.'},
  cabin:{level:2,x:2265,label:'HT rumah tua',hint:'Periksa radio di depan rumah tua, sesudah jurang kedua.'},
  verdict:{level:3,x:PORTAL_X,label:'Keputusan',hint:'Putuskan nasib radio di gerbang. Buka BUKTI untuk menghubungkan petunjuk sebelum memilih.'},
  gate:{level:3,x:PORTAL_X,label:'HT gerbang',hint:'Periksa radio di Pelataran, sesudah jurang terakhir.'}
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
  state.file=cleanFile(v.file,state,level);
  return state;
}
export const codeIndex=m=>m.kit==='echo'?1:0;
export function objective(m,level){
  if(level===1){
    if(m.warned)return 'goal';
    if(!m.kit||m.heard&&!m.pendingRewind&&m.loops>0)return 'dimas';
    return m.heard?'rewind':'tower';
  }
  return level===2?(m.choice?'goal':'cabin'):(!m.rescued?'gate':m.file.end?'goal':'verdict');
}
export function clock(m){
  const time=18*3600-Math.ceil(m.remaining/375);
  return [Math.floor(time/3600),Math.floor(time/60)%60,Math.floor(time%60)]
    .map(n=>String(n).padStart(2,'0')).join('.');
}
export function runClock(m,level,dt){
  if(level!==1||!m.kit||m.warned)return false;
  m.remaining=Math.max(0,m.remaining-Math.max(0,dt));
  return !m.remaining;
}
export function rewind(m){
  m.loops=Math.min(999,m.loops+1);m.pendingRewind=false;m.remaining=DURATION;
}
export function objectiveLabel(m,level){
  const target=objective(m,level);
  return {dimas:m.heard?'Peringatkan Dimas':'Bicara dengan Dimas',tower:'Cari radio gardu',
    rewind:'Putar waktu di jurnal',cabin:'Selidiki rumah tua',gate:'Panggil Naya',verdict:'Pilih di gerbang',goal:'Capai posko'}[target];
}
export function describe(m,level){
  const key=objective(m,level);
  if(key==='rewind')return 'Buka jurnal dan putar waktu agar Dimas sempat menyusul Naya.';
  if(key==='goal')return ['','Dimas sudah mendengar pesanmu. Ikuti jalan ke posko di kanan.',
    'Sinyal Naya terlacak. Teruskan perjalanan ke posko di kanan.',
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

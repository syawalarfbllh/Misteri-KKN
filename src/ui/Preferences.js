import {storage} from "../core/Storage.js";

export const DEFAULT_KEYS=Object.freeze({a:'A',d:'D',w:'W',s:'S',space:'SPACE',shift:'SHIFT',dodge:'Q',action:'E'});
export const KEY_LABELS={a:'Kiri',d:'Kanan',w:'Naik / lompat',s:'Merunduk',space:'Lompat',shift:'Lari',dodge:'Hindar',action:'Interaksi'};
const allowed=new Set([...'ADEGNQSTUVWYZ','SPACE','SHIFT']);
export const qualityModes=['auto','low','hd','full'];
export const qualityNames={auto:'Otomatis',low:'Ringan',hd:'HD',full:'Full HD'};
// Do not turn a dropped frame, a dialog or a hidden tab into a quality change.
// Only sustained pressure in an active game counts. The cap never oscillates.
export class QualityMonitor {
  constructor(){this.reset()}
  reset(){this.frames=0;this.late=0;this.total=0}
  sample(dt){
    if(!Number.isFinite(dt)||dt<=0||dt>250){this.reset();return false}
    this.frames++;this.total+=dt;
    if(dt>24)this.late++;
    if(this.total<2200||this.frames<20)return false;
    const lower=this.late>this.frames*.52;
    this.reset();return lower;
  }
}
const defaults={quality:'auto',guided:true,compact:true,captions:true,weather:true,adaptive:true,reduced:false,steady:false,ambient:60};
const id='kkn_presentasi_v1';
export function validate(raw){
  const result={...defaults,keys:{...DEFAULT_KEYS}};
  if(!raw||typeof raw!=='object')return result;
  for(const k of Object.keys(defaults)){
    if(k==='quality'){if(qualityModes.includes(raw[k]))result[k]=raw[k]}
    else if(k==='ambient'&&Number.isFinite(raw[k]))result[k]=Math.min(100,Math.max(0,Math.round(raw[k])));
    else if(k!=='ambient'&&typeof raw[k]==='boolean')result[k]=raw[k];
  }
  const names=Object.keys(DEFAULT_KEYS),list=names.map(k=>raw.keys?.[k]);
  if(list.every(k=>allowed.has(k))&&new Set(list).size===names.length)
    result.keys=Object.fromEntries(names.map(k=>[k,raw.keys[k]]));
  return result;
}
export const prefs=validate(storage.readJSON(id));
export function change(options){
  const next=validate({...prefs,...options});
  if(!options.keys)next.keys=prefs.keys;
  Object.assign(prefs,next);
  storage.writeJSON(id,prefs);
}
export function bind(action,key){
  if(!Object.hasOwn(DEFAULT_KEYS,action)||!allowed.has(key))return 'Tombol ini dicadangkan. Pilih huruf lain.';
  const duplicate=Object.keys(prefs.keys).find(k=>k!==action&&prefs.keys[k]===key);
  if(duplicate)return 'Sudah dipakai untuk '+KEY_LABELS[duplicate].toLowerCase()+'. Coba lagi.';
  change({keys:{...prefs.keys,[action]:key}});
  return '';
}
export function hintKeys(line){
  return line.replace(/\b(A|D|W|S|Spasi|Shift|Q|E)\b/g,t=>{
    const key=Object.keys(DEFAULT_KEYS).find(k=>DEFAULT_KEYS[k]===(t==='Spasi'?'SPACE':t.toUpperCase()));
    const name=prefs.keys[key];
    return name==='SPACE'?'Spasi':name==='SHIFT'?'Shift':name;
  });
}

import {storage} from "../core/Storage.js";
const key='kkn_album_wening_15';
export const albumArt=[
 ['prolog','scene0'],['bg_level_1'],['boot_cover'],['siaran','pintu'],
 ['siaran','rekam'],['prolog','scene2'],['bg_level_2'],['prolog','scene1'],
 ['bg_level_3'],['siaran','selamat'],['bg_outpost'],['siaran','jendela']
];
const ids=(k,n)=>{
 const rows=storage.readJSON(k,[]);
 return Array.from({length:n},(_,i)=>i).filter(i=>Array.isArray(rows)&&rows.includes(i));
};
export const readAlbum=()=>ids(key,12);
export const stamps=()=>ids(key+'_malam',6);
export function addPhoto(n){if(Number.isInteger(n)&&n>=0&&n<12)storage.writeJSON(key,[...new Set([...readAlbum(),n])])}
export function addStamp(n){if(Number.isInteger(n)&&n>=0&&n<6)storage.writeJSON(key+'_malam',[...new Set([...stamps(),n])])}

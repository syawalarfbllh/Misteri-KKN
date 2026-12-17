import {FINALS} from "kkn:src/story/CaseFile.js";
import {storage} from "kkn:src/core/Storage.js";

const key='kkn_suara_keenam_endings_v1';
export const paths=Object.keys(FINALS);
export const hints={
  home:'Apakah semua teman menjawab sebelum radio dimatikan?',
  empty:'Apa akibat memutus sambungan ketika ada yang hilang?',
  alone:'Bagaimana jika kamu menghadapi gema tanpa pengaman?',
  rope:'Satu percakapan jujur dapat menyelamatkanmu.',
  together:'Pecahkan tiga kaitan sebelum mengambil keputusan.'
};
export function readArchive(store=storage){
  const saved=store.readJSON(key,[]);
  return paths.filter(id=>Array.isArray(saved)&&saved.includes(id));
}
export function recordEnding(id,store=storage){
  const list=readArchive(store);
  if(!paths.includes(id)||list.includes(id))return false;
  store.writeJSON(key,[...list,id]);return true;
}

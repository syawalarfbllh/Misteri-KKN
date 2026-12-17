import { WORLD_BOUNDS } from "kkn:src/core/GameRules.js";
const finite = x => typeof x === 'number' && Number.isFinite(x);
const record = v => v && typeof v === 'object' && !Array.isArray(v);
const inRange = (v, min, max) => finite(v) && v >= min && v <= max;
const point = p => record(p) && inRange(p.x, 0, WORLD_BOUNDS.width) && inRange(p.y, 0, WORLD_BOUNDS.height);
const validGround = p => record(p) && inRange(p.start, 0, WORLD_BOUNDS.width) && inRange(p.end, 0, WORLD_BOUNDS.width) && p.end > p.start && inRange(p.y, 0, WORLD_BOUNDS.height);
const validPlatform = p => point(p) && finite(p.w) && p.w > 0 && p.w <= WORLD_BOUNDS.width && finite(p.h) && p.h > 0 && p.h <= WORLD_BOUNDS.height;
const validGhost = p => point(p) && finite(p.patrol) && p.patrol >= 0 && p.patrol <= WORLD_BOUNDS.width && finite(p.speed) && p.speed >= 0 && p.speed <= 1000;
const validChasm = p => record(p) && inRange(p.left,0,WORLD_BOUNDS.width) && inRange(p.right,0,WORLD_BOUNDS.width) && p.right>p.left && inRange(p.leftY,0,WORLD_BOUNDS.height) && inRange(p.rightY,0,WORLD_BOUNDS.height);
/** Structural/coordinate checks; not a guarantee of level reachability. */
export function validateLevel(config) {
  const errors=[];
  if (!record(config)) return ['Konfigurasi bukan objek'];
  if (!['bg_level_1','bg_level_2','bg_level_3'].includes(config.bgKey)) errors.push('bgKey tidak dikenal');
  if (!point(config.spawnPoint)) errors.push('spawnPoint tidak valid');
  if (!point({x:config.goalX,y:config.goalY})) errors.push('goal tidak valid');
  if (!inRange(config.groundY,0,WORLD_BOUNDS.height)) errors.push('groundY tidak valid');
  if (!Number.isInteger(config.ambientColor)||!inRange(config.ambientColor,0,0xffffff)) errors.push('ambientColor tidak valid');
  if (typeof config.title!=='string'||typeof config.description!=='string') errors.push('judul/deskripsi tidak valid');
  for (const [field,validator] of Object.entries({grounds:validGround,platforms:validPlatform,ghosts:validGhost,coins:point,jamus:point,checkpoints:point,chasms:validChasm})) {
    const arr=config[field];
    if (!Array.isArray(arr)) errors.push(`${field} harus array`);
    else if (arr.length>2000 || (field==='grounds' && arr.length===0)) errors.push(`${field} jumlah tidak valid`);
    else arr.forEach((item,id)=>{if(!validator(item))errors.push(`${field}[${id}] tidak valid`);});
  }
  return errors;
}
export function assertValidLevel(config) {
  const errors=validateLevel(config);
  if(errors.length) throw new Error(errors.slice(0,5).join('; '));
  return config;
}

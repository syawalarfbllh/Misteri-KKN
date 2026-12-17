import {hintKeys,prefs} from './Preferences.js';

// Use the same targets, clock and pit edges as the simulation.
export function nextStep(q,playerX,goalX,practice=false){
  let title=practice?'Capai posko di ujung jalur':'Uji jalur ke posko';
  let target=goalX,seconds=null;
  if(q){
    title=q.label;
    target=q.targetX;
    if(q.timer)seconds=Math.ceil(q.memory.remaining/1000);
    if(q.target==='rewind')title='Buka jurnal untuk putar waktu';
    if(q.target==='dimas'&&!q.memory.heard)title='Temui Dimas di dekat peti';
  }
  const dx=target==null?0:target-playerX;
  const direction=Math.abs(dx)<=38?0:Math.sign(dx);
  return {title,direction,seconds};
}
export function remaining(n){
  return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
}
export function movementHint(s){
  const p=s.player,q=s.quest,touch=s.touchControls.enabled,x=p.x;
  if(s.interaction.prompt.visible||p.isDead||p.hidden||s.exploration?.toast.visible)return '';
  const ground=p.body.blocked.down||p.body.touching.down;
  const dir=p.controller.facing;
  const i=s.geometry.pits.findIndex(g=>dir>0?g.left-x>0&&g.left-x<166:x-g.right>0&&x-g.right<166);
  if(ground&&i>=0&&!(i===s.levelConfig.exploration?.crossing&&s.session.world.state.bridgeOpen)){
    if(p.body.bottom>=s.geometry.pits[i].leftY-24)
      return touch?'Tahan arah dan LOMPAT sebelum patok jingga.':hintKeys('Tahan '+(dir<0?'A':'D')+' + Spasi sebelum patok jingga.');
  }
  if(q?.target==='rewind')return touch?'Ketuk misi di atas, lalu pilih putar waktu.':'Tekan J, lalu pilih putar waktu.';
  if(s.currentLevel!==1||!ground)return '';
  if(q?.target==='dimas'){
    if(x<111)return touch?'Tahan ▶ untuk mendekati Dimas.':hintKeys('Tahan D atau → untuk mendekati Dimas.');
    if(x>187)return touch?'Kembali ke Dimas di kiri.':hintKeys('Tahan A atau ← untuk kembali ke Dimas.');
  }
  if(x<160&&!q)return touch?'Tahan ▶ untuk berjalan.':'Gunakan '+hintKeys('A dan D')+' untuk berjalan.';
  if(x>=160&&x<249)return touch?'Lompati peti dengan ▶ dan LOMPAT.':hintKeys('Tahan D dan tekan Spasi untuk melompati peti.');
  if(x>=249&&x<356)return touch?'Gunakan NAIK di tangga untuk mencari catatan.':hintKeys('Tekan W di tangga untuk mencari catatan.');
  if(x>548&&x<640)return 'Pondok bermata hijau adalah tempat berlindung.';
  return '';
}
// Show only the applicable input scheme. A tap on the prompt also counts as an action.
export function promptFor(text,touch){
  const prefix=touch?'AKSI':hintKeys('E');
  const cleaned=text.replace(/^\[?E \/ AKSI\]?\s*/, 'E   ');
  if(/^(E|AKSI)\s/.test(cleaned)){
    const rest=cleaned.replace(/^(E|AKSI)[\s•]+/,'');
    return {action:true,line:prefix+'   '+(touch?rest:hintKeys(rest))};
  }
  const words=touch?cleaned.replace('S / ▼','TUNDUK').replace(/\bE\b/g,'AKSI'):
    hintKeys(cleaned.replace('▲ / LOMPAT','W / Spasi'));
  return {action:false,line:words};
}
export function showTools(s){
  return !prefs.compact||!s.quest||!!s.quest.memory.kit||s.currentLevel!==1||s.player.x>210||s.hunt.light||s.hunt.cooldown>0;
}

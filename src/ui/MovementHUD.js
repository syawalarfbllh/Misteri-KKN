import {hintKeys,prefs} from "./Preferences.js";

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
  if(p.isDead||p.hidden)return '';
  if(q?.target==='rewind')return touch?'Ketuk Misi lalu pilih Putar waktu.':'Tekan J, lalu Enter untuk memutar waktu.';
  const bridge=s.exploration;
  if(bridge&&!bridge.world.state.bridgeOpen&&!bridge.motion&&x>bridge.span.left-282&&x<=bridge.span.left){
    if(bridge.nearLever())return '';
    return p.body.bottom<bridge.span.top-12?'Turun ke tanah di dekat tuas merah.':'Dekati tuas merah untuk menurunkan jembatan.';
  }
  if(p.approach)return touch?'Lompatan siap. Tahan arah sampai mendarat.':'Lompatan siap. Terus tahan arah.';
  if(s.interaction.prompt.visible)return '';
  const ground=p.body.blocked.down||p.body.touching.down;
  const dir=p.controller.facing;
  const i=s.geometry.pits.findIndex(g=>dir>0?g.left-x>0&&g.left-x<166:x-g.right>0&&x-g.right<166);
  if(ground&&i>=0&&i!==s.levelConfig.exploration?.crossing){
    const gap=s.geometry.pits[i],total=gap.count||1;
    if(p.body.bottom>=(dir>0?gap.leftY:gap.rightY)-24){
      const count=total>1?'Lompat '+(dir>0?gap.order:total+1-gap.order)+'/'+total+'   ·   ':'';
      return count+(touch?'Arah + LOMPAT dekat patok jingga.':hintKeys('Tahan '+(dir<0?'A':'D')+' + Spasi dekat patok jingga.'));
    }
  }

  if(!ground)return '';
  if(q&&prefs.guided){
    const dx=q.targetX-x;
    if(!q.seals.active&&q.site&&Math.abs(dx)<92&&p.body.bottom<q.site.y-12)
      return 'Turun ke tanah di bawah penanda emas.';
    if(q.target==='dimas'&&x>320)return touch?'Ketuk Misi lalu pilih Kembali ke Dimas.':'Tekan J lalu pilih Kembali ke Dimas.';
    if(q.seals.active&&Math.abs(dx)<69&&p.body.bottom<q.seals.next.y-10)return 'Turun ke tanah di dekat pilar emas.';
    if(q.seals.active&&Math.abs(dx)<340)return touch?'Dekati pilar emas. Ketuk AKSI.':hintKeys('Dekati pilar emas. Tekan E.');
    if(q.target==='warung'&&x>600)return 'Warung terlewat. Cari atap merah di kiri, dekat peti.';
    if(q.target==='warung'&&x>260)return 'Temui Bu Ratih di warung beratap merah.';
    if(q.target==='tower'&&x>1170&&x<1800)return 'Terus ke radio di bawah gardu kedua.';
    if(q.target==='tower'&&x>2084)return 'Radio terlewat. Kembali ke kiri.';
    if(q.target==='tower'&&x>1799&&x<2008)return touch?'Sentuh AKSI di radio sebelum jurang.':hintKeys('Tekan E di radio sebelum jurang.');
    if(q.target==='tower'&&x>405&&x<674)return touch?'Lompati jurang di depan warung.':hintKeys('Lompati jurang di depan warung.');
    if(q.target==='cabin'&&x>2303)return 'Kembali ke radio di kiri rumah tua.';
    if(q.target==='gate'&&!q.seals.active&&x>q.targetX+38)return 'Kembali ke radio di kiri posko.';
    if(q.target!=='dimas'&&x<255&&x>85)return touch?'Tahan ▶ dan LOMPAT melewati peti.':hintKeys('Tahan D dan Spasi untuk melompati peti.');
    if(q.target==='laras'&&x<550)return 'Temui Laras setelah bendera pertama.';
    if(q.target==='sari'&&x<550)return 'Cari Mbah Sari setelah prasasti.';
  }
  if(s.currentLevel!==1)return '';
  if(q?.target==='dimas'){
    if(x<=111)return touch?'Tahan ▶ untuk mendekati Dimas.':hintKeys('Tahan D atau → untuk mendekati Dimas.');
    if(x>=187)return touch?'Kembali ke Dimas di kiri.':hintKeys('Tahan A atau ← untuk kembali ke Dimas.');
  }
  if(x<160&&!q)return touch?'Tahan ▶ untuk berjalan.':'Gunakan '+hintKeys('A dan D')+' untuk berjalan.';
  if(x>=160&&x<249)return touch?'Lompati peti dengan ▶ dan LOMPAT.':hintKeys('Tahan D dan tekan Spasi untuk melompati peti.');
  if(x>=249&&x<356&&q?.target!=='dimas')return 'Catatan di atas opsional. Lanjut ke kanan.';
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

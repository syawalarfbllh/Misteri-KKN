// Static foreground, logotype and lantern prepared once. All scenery is decorative.
function canvas(scene,id,w,h,paint){
  if(!scene.textures.exists(id)){
    const el=document.createElement('canvas');el.width=w;el.height=h;
    paint(el.getContext('2d'));scene.textures.addCanvas(id,el);
  }
  return scene.add.image(0,0,id).setOrigin(0);
}
function logo(c){
  const glow=c.createLinearGradient(0,16,0,116);
  glow.addColorStop(0,'#fff2cd');glow.addColorStop(.64,'#f7d9a5');glow.addColorStop(1,'#d49356');
  c.font='bold 127px Georgia, "Times New Roman", serif';
  c.textAlign='center';
  const scale=294/(2*c.measureText('K').width+c.measureText('N').width);
  c.save();c.translate(171,0);c.scale(scale,1);
  let edge=-152/scale;
  for(const ch of 'KKN'){
    const w=c.measureText(ch).width;
    c.fillStyle='#69352d';c.fillText(ch,edge+w/2,109);
    c.fillStyle=glow;c.fillText(ch,edge+w/2,105);
    edge+=w+5/scale;
  }
  c.restore();
  c.globalCompositeOperation='destination-out';c.fillStyle='rgba(0,0,0,.36)';
  for(let k=0;k<540;k++)c.fillRect(17+k*87.39%309,14+k*71.31%99,k%4===0?2:1,1);
}

export function cover(s){
  const mark=canvas(s,'dusk-print',684,240,c=>{c.scale(2,2);logo(c)}).setScale(.5).setPosition(52,48).setDepth(3);
  return {mark};
}

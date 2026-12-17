// Static foreground, logotype and lantern prepared once. All scenery is decorative.
function canvas(scene,id,w,h,paint){
  if(!scene.textures.exists(id)){
    const el=document.createElement('canvas');el.width=w;el.height=h;
    paint(el.getContext('2d'));scene.textures.addCanvas(id,el);
  }
  return scene.add.image(0,0,id).setOrigin(0);
}
function shade(c){
  const gold='#ffda85',black='#080f18';
  const grad=c.createLinearGradient(0,0,705,0);
  [[0,'#060d17fa'],[.24,'#081221ee'],[.49,'#0a1320cd'],[.77,'#18132538'],[1,'#0b162000']].forEach(([p,k])=>grad.addColorStop(p,k));
  c.fillStyle=grad;c.fillRect(0,0,960,540);
  const fog=c.createLinearGradient(0,250,0,540);
  fog.addColorStop(0,'#050c1700');fog.addColorStop(1,'#030b16ec');
  c.fillStyle=fog;c.fillRect(0,250,960,290);
  const poly=(color,...pts)=>{
    c.fillStyle=color;c.beginPath();c.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    c.closePath();c.fill();
  };
  let seed=17;
  const rand=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
  const leaf=(x,y,a,r,color)=>{
    c.save();c.translate(x,y);c.rotate(a);
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(r*.42,-r*.17,r,r*.13);
    c.quadraticCurveTo(r*.38,r*.06,0,0);c.fillStyle=color;c.fill();c.restore();
  };
  // A bamboo canopy and hanging fronds frame the sunset.
  poly(black,980,-8,974,34,897,31,813,53,778,48,726,56,781,35,819,38,910,7);
  for(const [x,y,a] of [[804,42,1.45],[779,39,2.68],[893,22,.98],[933,27,1.67],[960,40,1.77],[859,29,3.1],[955,107,2],[743,0,1.45],[961,227,1.54]]){
    for(let j=0;j<9;j++)leaf(x,y,a+rand()*1.8-.9,30+rand()*64,'#0c141c');
  }
  // Distant birds.
  for(let i=0;i<7;i++){
    const x=525+rand()*135,y=78+rand()*58,k=2+rand()*4;
    poly('#2c2331',x-k*2,y-k,x,y-k*.4,x+k*2,y-k*1.25,x+k,y-k*.24,x,y+k*.5,x-k,y-k*.25);
  }
  // Timber post and tied red fabric on the trail below.
  poly('#08121a',420,540,587,490,698,476,796,460,967,391,967,550);
  poly('#161d24',795,482,801,299,814,293,811,480);
  poly('#754838',799,471,801,299,805,296,802,479);
  poly('#352320',734,329,905,313,899,327,907,346,734,362,744,344);
  poly('#86563a',734,329,905,313,901,317,741,333);
  poly('#17202a',739,334,899,319,895,327,901,345,736,361,745,343);
  c.save();c.translate(820,338);c.rotate(-.091);c.font='bold 14px Georgia,serif';c.fillStyle='#d9b88a';c.textAlign='center';c.fillText('ALAS KERAMAT',0,5,142);
  c.fillStyle='#9d7849';c.fillRect(-70,-1,3,3);c.fillRect(67,-1,3,3);c.restore();
  poly('#9a3d35',799,366,816,370,814,379,798,375);
  poly('#ce624f',800,370,765,369,739,385,717,382,739,392,770,378,799,374);
  poly('#7f302c',801,372,770,381,751,404,739,407,757,406,775,387,803,375);
  for(let i=0;i<158;i++){
    const x=465+rand()*510,y=524-(x-465)*.19+rand()*30;
    for(let j=0;j<4;j++)leaf(x,y,3.8+rand()*1.7,10+rand()*(x>830?90:47),i%2?'#060d16':'#0b1720');
  }
  c.fillStyle=gold;c.fillRect(854,37,1,84);
  c.fillStyle='#211722';c.fillRect(852,37,2,85);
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
function lantern(c){
  const r=c.createRadialGradient(84,84,1,84,84,84);
  r.addColorStop(0,'#ffed99f0');r.addColorStop(.35,'#ff8a32a0');r.addColorStop(1,'#ff6a2500');
  c.fillStyle=r;c.fillRect(0,0,168,168);
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
  const iron='#241b21';
  c.strokeStyle=iron;c.lineWidth=3;c.beginPath();c.arc(84,48,7,0,Math.PI*2);c.stroke();
  rect(64,60,40,48,iron);rect(68,64,32,39,'#fa9b43');rect(71,66,26,34,'#ffdc71');
  rect(75,76,18,24,'#fff3ab');rect(80,82,8,17,'#ffffdc');
  for(const x of [73,93])rect(x,62,2,43,'#763a25');
  rect(59,57,50,6,iron);rect(66,52,36,5,iron);rect(72,49,24,3,iron);
  rect(62,106,44,4,iron);rect(69,110,30,4,iron);rect(82,114,4,15,'#6b2625');rect(80,126,8,12,'#962c27');
}
export function cover(s){
  canvas(s,'dusk-frame',960,540,shade).setDepth(1);
  const lamp=canvas(s,'dusk-lamp',168,168,lantern).setPosition(853,120).setOrigin(.5,41/168).setDepth(2);
  const mark=canvas(s,'dusk-print',342,120,logo).setPosition(58,72).setDepth(3);
  return {lamp,mark};
}

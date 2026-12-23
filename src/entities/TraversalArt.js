// Articulated traversal poses. One logical unit = one world pixel.
// Hip, shoulder, wrist and boot centres are in foot-relative space.
// The rung interval matches the ladder drawn by Landscape.
const palettes={
 default:['#233f69','#416195','#13213a'],ui:['#e7aa10','#ffe06a','#985809'],
 itb:['#05677f','#1fadc6','#06344c'],ugm:['#be966a','#edcd9b','#72472e'],
 unpad:['#20386a','#455d9e','#10203f'],shadow:['#172238','#414965','#101327'],blood:['#971722','#df4334','#580d22']
};
const tau=2*Math.PI,mod=(x,n)=>(x%n+n)%n,lerp=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);
const cap=t=>Math.max(0,Math.min(1,t));
function drawPose(scene,id,mode,n){
 const [coat,light,shade]=palettes[id]||palettes.default;
 const dancer=id==='blood',mask=id==='shadow',skin=mask?'#b97c50':'#efad75';
 const ink='#140f1a',shoe=dancer?skin:mask?'#302634':'#673323',pant=dancer?'#98492a':mask?'#272332':'#302934';
 const c=document.createElement('canvas');c.width=336;c.height=352;
 const a=c.getContext('2d');a.scale(4,4);a.translate(42,73);a.lineCap='round';a.lineJoin='round';
 const path=(ps,c,w=1)=>{a.beginPath();ps.forEach(([x,y],i)=>i?a.lineTo(x,y):a.moveTo(x,y));a.strokeStyle=c;a.lineWidth=w;a.stroke()};
 const poly=(ps,c,w=1,edge=ink)=>{a.beginPath();ps.forEach(([x,y],i)=>i?a.lineTo(x,y):a.moveTo(x,y));a.closePath();a.fillStyle=c;a.fill();a.strokeStyle=edge;a.lineWidth=w;a.stroke()};
 const circle=(x,y,r,c)=>{a.fillStyle=c;a.beginPath();a.arc(x,y,r,0,tau);a.fill()};
 const bone=(p,q,w,col,hi)=>{path([p,q],ink,w+1.4);path([p,q],col,w);path([[p[0]-w*.22,p[1]-.8],[q[0]-w*.22,q[1]-.8]],hi,w*.21)};
 const side=mode!=='climb';
 function leg(h,k,f,flip=1){
  const alt=dancer?'#d38435':'#49404b';
  bone(h,k,6,pant,alt);bone(k,[f[0],f[1]-3.1],4.9,pant,alt);
  if(dancer||mask)path([[f[0]-2.3,f[1]-4],[f[0]+2.3,f[1]-4]],'#d9a74a',1.35);
  a.save();a.translate(...f);a.scale(flip,1);
  poly([[-2.8,-4],[1.5,-4],[4.8,-2.9],[5,-.55],[-2.5,-.55]],shoe,.84);
  path([[-2,-1],[4.4,-1]],dancer?'#edb683':'#191522',.9);path([[0,-3.4],[2.5,-2.6]],'#d88b48',.68);a.restore();
 }
 function arm(h,e,f){
  bone(h,e,4.7,coat,light);bone(e,f,4.2,coat,light);
  const u=lerp(f[0],e[0],.34),v=lerp(f[1],e[1],.34);
  path([[u,v],[lerp(f[0],e[0],.28),lerp(f[1],e[1],.28)]],mask||dancer?'#e7bc57':'#e6d8c1',4.3);
  circle(...f,2.76,ink);circle(...f,2.08,skin);circle(f[0]-.8,f[1]-.8,.8,'#ffdc9d');
 }
 const portrait=scene.textures.get('skin_'+id+'_stand').getSourceImage();
 function head(x,y,angle){
  a.save();a.translate(x,y);a.rotate(angle);
  if(side){
   const collar=mask?149:dancer?139:124;
   const px=mask?174:dancer?170:164;
   const scale=mask?.14:dancer?.14:.144;
   a.scale(scale,scale);a.translate(-px,-collar);
   a.beginPath();a.moveTo(68,0);a.lineTo(232,0);a.lineTo(232,collar);a.lineTo(px+11,collar+3);
   a.lineTo(px-16,collar+2);a.lineTo(px-30,collar-9);a.lineTo(96,collar-9);
   if(dancer){a.lineTo(126,132);a.lineTo(128,154);a.lineTo(85,154);}
   a.lineTo(68,100);a.closePath();a.clip();a.drawImage(portrait,0,0);
  }else{
   // Back view. Hair, crown and hood have separate silhouettes.
   const base=mask?'#242034':'#291b24';
   circle(0,-9,9.3,ink);circle(0,-9,8.5,base);
   for(const d of [-1,1]){circle(d*8.4,-6,1.55,skin);circle(d*7.9,-6,1.1,'#b66649')}
   if(dancer||mask){
    circle(0,-10,7,base);path([[-8,-11],[0,-8],[8,-11]],'#dcb054',1.4);
    if(dancer){
     circle(0,-8,6,ink);circle(1,-9,5,'#36212a');
     for(let i=0;i<=8;i++){const t=i*Math.PI/8;circle(9*Math.cos(t),-10-9*Math.sin(t),2,'#d99835');circle(9*Math.cos(t),-11-9*Math.sin(t),1,'#ffde76')}
     for(const d of [-1,1])for(let j=0;j<7;j++)circle(d*(8+Math.sin(j)*.7),-10+j*1.8,1.18,'#fff0b2');
    }else poly([[-8,-14],[0,-20],[8,-14],[1,-10]],'#77502c',1,'#e2b459');
   }else{
    poly([[-7,-3],[-10,-8],[-8,-8],[-11,-12],[-7,-12],[-9,-16],[-4,-15],[-3,-19],[1,-18],[6,-20],[5,-17],[10,-15],[8,-13],[11,-9],[8,-9],[7,-3],[3,-1],[1,-2],[-2,0],[-2,-2]],base);
    for(const i of [-6,-2,2,5])path([[i-2,-13],[i+1,-15],[i+2,-16]],'#543842',1.2);
    path([[-5,-7],[-1,-5],[6,-7]],'#42303a',1);
   }
  }
  a.restore();
 }
 function trunk(h,t){
  const [x,y]=h,[u,v]=t;
  poly([[x-7,y+2],[x-5,y-4],[u-7,v+1],[u-4,v-2],[u+4,v-2],[u+6,v+1],[x+6,y+2]],coat);
  path([[u-4,v],[x-4,y-1]],light,1.6);
  path([[u+3,v+1],[x+3,y+1]],shade,1.4);
  if(side&&!dancer&&!mask){
    poly([[u-1,v-1],[u+4,v],[u+3,v+6]],'#fff6de',.5);
    path([[u+2,v],[u+3,v+5]],ink,1.4);
    circle(x+3,y-2,.74,'#eaca68');
  }else if(!side&&!mask&&!dancer){
    path([[u-4,v],[u,v+2],[u+4,v]],shade,1);
    path([[u,v+3],[x,y]],shade,.6);
  }
  if(mask||dancer){
    path([[u-6,v+2],[u,v+4],[u+6,v+2]],'#f2bf56',1.5);
    path([[x-5,y-1],[x+5,y-1]],mask?'#16ada8':'#f3b336',2.8);
    poly([[x-7,y],[x+6,y],[x+7,y+6],[x,y+4],[x-7,y+5]],shade,.8,'#d99238');
    circle(x,y-1,1.5,'#edbd6a');
   }
 }
 if(mode==='climb'){
  // A hand stays fixed to one rung through the support phase, then
  // travels two rungs while the opposite hand bears weight.
  const d=n*22/16,wave=Math.sin(d*tau/22);
  const anchor=(o,b)=>{
   const t=mod(d+o,22);
   return [b+t-22*smooth(cap((t-11)/11)),Math.max(0,Math.sin((t-11)*Math.PI/11))];
  };
  const h=[wave*1.6,-25],u=[wave,-39];
  for(const k of [-1,1]){
   const [foot,lift]=anchor(k===1?11:0,-12);
   leg([h[0]+k*3,-25],[k*(5+lift*5),foot-11],[k*5,foot],k);
  }
  trunk(h,u);head(u[0],-40,.055*wave);
  for(const k of [-1,1]){
   const [wrist,lift]=anchor(k===-1?11:0,-55);
   arm([u[0]+k*5,-39],[k*(10.7+lift*3),-39+(wrist+46)*.56],[k*9,wrist]);
  }
 }else if(mode==='hang'||mode==='over'){
  const hanging=mode==='hang',t=hanging?0:n/12,f=smooth(t),sw=hanging?Math.sin(tau*n/16):0;
  const high=cap((t-.72)/.28);
  const hip=[-4+2.4*sw+4*Math.sin(f*Math.PI),-19+6*Math.sin(f*Math.PI)-6*f],u=[-4+6*f,-29+4*Math.sin(f*Math.PI)-11*f];
  const lift=Math.sin(Math.PI*f);
  const top=smooth(cap(t/.92)),forward=smooth(cap((t-.18)/.82));
  const hand=[lerp(11-29*forward,1,high),lerp(-48*(1-top)+1,-21,high)];
  leg([hip[0]+2,hip[1]],[5+8*lift,-16-7*lift],[3+4*lift,-5-14*lift]);
  const elbow=(k)=>[(u[0]+hand[0])*.5-4+k,(u[1]+hand[1])*.5+2*Math.sin(t*Math.PI)];
  arm([u[0]+4,u[1]],elbow(5),[hand[0]+3,hand[1]]);
  trunk(hip,u);
  leg([hip[0]-3,hip[1]],[-1+sw*2+8*lift,-11-3*lift],[-8+sw*3+8*f,-.5-4*lift]);
  head(u[0]-1,u[1]-.5,-.23+.34*f+.025*sw);
  arm([u[0]-5,u[1]+1],hanging?[6.5+sw,-30]:elbow(-3+9*(1-f)),[hand[0],hand[1]-1]);
 }else{
  const t=n/16,wave=Math.sin(t*tau),crawling=mode==='low',evade=mode==='slide';
  const rise=mode==='standup'?n/6:0;
  const stride=crawling?wave*9:0;
  const hip=[-6+3*rise,-10-rise*14+Math.abs(wave)*1.7],u=[3-rise*3,-16-rise*22+Math.abs(wave)*1.6];
  if(evade){hip[0]=-5;hip[1]=-8;u[0]=6;u[1]=-15-Math.sin(t*Math.PI)*3}
  leg([hip[0]+3,hip[1]],[10-4*rise,-11-rise*5],[evade?16:6-stride,-Math.max(0,-Math.cos(t*tau)*3)*(crawling?1:0)]);
  arm([u[0]+2,u[1]+2],[11,-10-rise*14],[15-rise*5,-8-rise*12]);
  trunk(hip,u);
  leg([hip[0]-2,hip[1]],[4-7*rise+stride*.55,-8-rise*6],[evade?-16:-7+stride,-Math.max(0,Math.cos(t*tau)*3)*(crawling?1:0)]);
  head(u[0]+(1-rise)*3,u[1],(1-rise)*.46);
  arm([u[0]-3,u[1]+1],[-6-stride*.5,-7-rise*17],[evade?-12:2-stride*.87-9*rise,-3-rise*14]);
 }
 return c;
}
export function traversalPose(p,dt){
 const env=p.scene.interaction,act=p.motionState;
 const foot=p.crouched?p.y+(795-p.displayOriginY)*p.baseScaleY:p.body.bottom;let mode,n=0,x=p.x,y=foot,flip=p.flipX;
 p.swing=(p.swing||0)+dt;
 if(act==='climb'&&env.ladder){
  const l=env.ladder,dist=l.top+3-foot;
  const i=Math.round(dist*16/22);
  mode='climb';n=mod(i,16);flip=false;x=l.x;
  y=l.top+3-i*22/16;
 }else if(act==='mantle'&&env.transfer){
  const move=env.transfer,t=move.down?1-move.phase:move.phase;
  mode='over';n=Math.round(t*12);flip=move.endX<move.startX;
  const v=smooth(cap((n/12-.18)/.82));
  x=lerp(move.startX,move.endX,v);
  y=lerp(move.startY,move.endY,smooth(cap(n/12/.92)));
 }else if(act==='ledge'){
  mode='hang';n=Math.floor(p.swing/78)%16;
  y=env.ledge.top+48;
  x=flip?env.ledge.right+10:env.ledge.left-10;
 }else if(act==='dodge'){
  mode='slide';n=Math.min(15,Math.round((190-p.controller.dodge)/13));
 }else if(p.crouched){
  const travel=Math.abs(p.body.velocity.x);
  if(travel>4){mode='low';p.steps=((p.steps||0)+travel*dt/1000)%34;n=Math.floor(p.steps*16/34)}
  else mode='rest';
  p.rise=106;
 }else if(p.rise>0&&p.body.onFloor()){
  p.rise=Math.max(0,p.rise-dt);mode='standup';n=Math.round((106-p.rise)*6/106);
 }else{p.rise=0;return false}
 const textures=p.scene.textures,key=p.skinPrefix+mode+n;
 if(!textures.exists(key))textures.addCanvas(key,drawPose(p.scene,p.outfit,mode,n));
 p.visual.setTexture(key).setScale(.25).setOrigin(.5,73/88).setRotation(0).setFlipX(flip).setPosition(x,y);
 return true;
}

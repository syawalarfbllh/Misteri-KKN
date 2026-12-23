// Original pixel scenery, painted once per scene. Static layers are sliced into
// small textures so even a 12960 px level works on GPUs with a 2048 px limit.
import {groundAt,terrain} from "./Geometry.js";
import {traversalLayout} from "../gameplay/TraversalLayout.js";
const PALETTES={
  1:{rock:['#15141e','#221d27','#362830','#473238','#61413d','#87574a'],rim:['#422c27','#63532d','#989339','#c5bb50','#ffdd82'],leaf:['#132124','#25342c','#47552d','#827a32'],light:'#ffca68',mist:'#548099',wood:['#21161b','#4e302a','#925536','#bc7540','#f7bb65']},
  2:{rock:['#08121a','#101e25','#142b31','#1f393e','#304548','#4b6662'],rim:['#153731','#215647','#3b8861','#7abb7a','#cef4ab'],leaf:['#061a21','#0e302d','#185144','#387660'],light:'#a4f5c9',mist:'#56cfd3',wood:['#0b171c','#243434','#4e5541','#958058','#e1c382']},
  3:{rock:['#130e1d','#221829','#312233','#453142','#67404b','#935759'],rim:['#422235','#633145','#995353','#c57861','#ffb578'],leaf:['#1f1124','#372033','#673442','#994037'],light:'#ff996f',mist:'#e64f55',wood:['#1c1126','#402236','#72404c','#ba6759','#ffb370']}
};
function rng(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);}
function brush(c,seed){
  const random=rng(seed),n=(a,b)=>a+Math.floor(random()*(b-a+1));
  function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h));}
  function line(x,y,X,Y,w,color){
    const steps=Math.max(1,Math.abs(X-x),Math.abs(Y-y));
    for(let i=0;i<=steps;i+=1)rect(x+(X-x)*i/steps,y+(Y-y)*i/steps,w,w,color);
  }
  function glow(x,y,size,color){
    const gradient=c.createRadialGradient(x,y,0,x,y,size);
    gradient.addColorStop(0,color+'bf');gradient.addColorStop(.35,color+'45');gradient.addColorStop(1,color+'00');
    rect(x-size,y-size,2*size,2*size,gradient);
  }
  return {n,rect,line,glow};
}
export function paintLandscape(c,level,id){
  const t=PALETTES[id],{rect,line,n,glow}=brush(c,1024+id),{floors,ledges,pits}=terrain(level);
  const {wood:w,rim:r,leaf:f,rock:a}=t;
  const {ladder,hiding}=traversalLayout(level);
  const exp=level.exploration;
  function lamp(x,y){
    rect(x-3,y-90,7,90,w[0]);rect(x-2,y-88,2,88,w[2]);rect(x-9,y-88,36,5,w[1]);
    line(x+2,y-66,x+18,y-84,3,w[1]);rect(x+19,y-86,1,11,w[0]);
    lantern(x+19,y-65);
  }
  function lantern(x,y){
    glow(x,y,42,'#ffad44');rect(x-7,y-8,15,16,'#512228');rect(x-5,y-8,11,16,'#f38128');
    rect(x-3,y-7,7,14,'#ffca51');rect(x-1,y-6,3,12,'#fff2ae');
    for(const dy of [-10,8])rect(x-6,y+dy,13,3,'#291e20');
    rect(x,y+11,2,6,'#b24b2d');glow(x,y,15,'#ffbd44');
  }
  function leaves(x,y,m=1){
    for(let j=0;j<17*m;j++){
      const dx=n(-22,22)*m,dy=n(-21,0)*m,col=f[n(0,2)];
      line(x,y,x+dx,y+dy,2,col);
      for(let k=0;k<4;k++)rect(x+dx+n(-4,2),y+dy+n(-4,1),n(2,7),n(2,5),col);
      if(j%3===0)rect(x+dx,y+dy-4,4,2,f[3]);
    }
  }
  function shelter(x,y,small){
    const half=small?26:99,height=small?65:110,base=y-height;
    rect(x-half,base,half*2,height,'#0e141c');
    for(let i=-half+2;i<half-2;i+=6){rect(x+i,base,5,height-4,w[1]);rect(x+i,base,1,height-6,w[2]);}
    rect(x-half,base,half*2,height,'#070e16a0');
    for(let j=0;j<(small?17:46);j+=3){
      const ww=half+10-Math.floor(j*(small?1.48:1.68));
      rect(x-ww,base-j,ww*2,3,w[0]);rect(x-ww,base-j,ww*2,1,w[2]);
      for(let k=-ww+2;k<ww;k+=7)rect(x+k,base-j,3,2,w[1]);
    }
    rect(x-half-10,base+1,half*2+20,4,w[0]);rect(x-half-9,base+1,half*2+18,1,w[3]);
    for(const xx of [x-half,x+half-4]){rect(xx,base+5,5,height-5,w[1]);rect(xx,base+5,1,height-5,w[3]);}
    if(!small){rect(x-18,y-68,36,68,'#0c151c');for(const dx of [-61,61]){rect(x+dx-14,y-74,28,29,'#99572d');rect(x+dx-12,y-72,24,25,'#e5a556');for(let l=-8;l<=8;l+=8)rect(x+dx+l,y-72,2,26,w[0]);}return;}
    rect(x-17,y-53,34,53,'#060b11');rect(x-16,y-51,15,51,w[1]);
    for(let i=-15;i<-2;i+=4)rect(x+i,y-49,1,48,w[2]);
    rect(x-3,y-25,2,2,w[4]);rect(x+2,y-51,14,2,w[2]);
    rect(x-9,base-6,18,12,'#193330');rect(x-6,base-2,12,5,'#99ddd0');rect(x-2,base-3,4,7,'#163536');rect(x-1,base-1,2,2,'#c4fbee');
  }
  function pillar(x,y,h){
    const foot=y-h;
    rect(x-13,foot,26,h,a[1]);rect(x-9,foot,12,h,a[2]);
    for(let u=y;u>foot;u-=16){rect(x-14,u-2,28,2,a[0]);rect(x-14,u-3,28,1,a[4]);}
    for(let i=0;i<5;i++){const k=22-i*3;rect(x-k,foot-7*i,k*2,7,a[1]);rect(x-k,foot-7*i,k*2,2,a[4]);}
    for(let i=0;i<3;i++)rect(x-20+i*3,y-8*(i+1),40-i*6,7,a[3]);
    rect(x-3,foot-39,6,11,a[2]);rect(x-1,foot-42,2,4,a[4]);
  }
  // Deep background in a gap is deliberately never a bright, horizontal surface.
  for(const pit of pits){
    const x=pit.left,y=Math.max(pit.leftY,pit.rightY),sz=pit.right-x;
    const haze=c.createLinearGradient(0,y-24,0,540);
    haze.addColorStop(0,'#04071100');haze.addColorStop(.45,'#060812ba');haze.addColorStop(1,'#040610');
    rect(x,y-24,sz,540-y+24,haze);
    for(let i=0;i<45;i++)rect(x+n(0,sz-12),n(y+60,538),n(2,11),1,t.mist+'33');
    // Deep water, bamboo roots and embers remain below the walkable rims.
    c.save();c.beginPath();c.rect(x,y+24,sz,540-y-24);c.clip();
    if(id===1){
      const river=c.createLinearGradient(0,y+56,0,540);
      river.addColorStop(0,'#11304a00');river.addColorStop(.6,'#12415caa');river.addColorStop(1,'#050f21');
      rect(x,y+56,sz,156,river);
      for(let k=0;k<sz/3;k++){
        const u=x+n(0,sz),v=n(y+84,539);
        rect(u,v,n(3,18),1,k%4?'#6fc5d245':'#ebb16a7a');
      }
    }else if(id===2){
      for(let k=0;k<sz/11;k++){
        const u=x+n(0,sz),v=n(y+44,533),lean=n(-22,22);
        line(u,540,u+lean,v,n(3,7),'#061522');
        for(let j=0;j<3;j++)line(u+lean,v+10*j,u+lean+n(-20,20),v+10*j-12,2,'#123440');
      }
    }else{
      for(let k=0;k<sz/55;k++)glow(x+n(0,sz),542,58,'#a5282b');
      for(let k=0;k<sz/4;k++)rect(x+n(0,sz),n(y+42,540),2,n(1,4),k%4?'#e2603990':'#f59c62c0');
    }
    c.restore();
    for(const side of [-1,1]){
      const edge=side<0?pit.right:pit.left,top=side<0?pit.rightY:pit.leftY;
      for(let k=0;k<15;k++){
        const len=n(13,100),u=edge+side*n(0,6);
        line(u,top+12,u+side*n(3,8),top+len,n(1,2),a[n(1,3)]);
      }
      if(exp&&pit===pits[exp.crossing])continue;
      const x0=edge-side*12;
      rect(x0-2,top-32,5,32,w[0]);rect(x0-1,top-31,2,30,w[2]);
      for(let dy=-31;dy<-13;dy+=7)rect(x0-2,top+dy,5,3,'#ff9453');
      rect(x0-3,top-34,7,3,'#ffd892');glow(x0,top-32,12,'#ff904a');
      // Frayed ropes point DOWN, entirely below the edge.
      line(x0,top-8,edge+side*12,top+23,2,w[2]);line(edge+side*12,top+23,edge+side*10,top+51,1,w[3]);
    }
  }
  for(const g of floors){
    for(let x=g.left+24;x<g.left+g.w-24;x+=n(35,85))leaves(x,g.top,n(6,13)/10);
  }
  for(const {kind,x,y} of exp?.landmarks??[]){
    if(kind==='lamp')lamp(x,y);
    if(kind==='fence'||kind==='rice'){
      for(let j=-47;j<=47;j+=4){
        if(kind==='rice'){const dx=n(-6,6),h=n(21,37);line(x+j,y,x+j+dx,y-h,2,f[2]);rect(x+j+dx,y-h,3,6,'#e4a44c');}
        else if((j+47)%28===0)rect(x+j,y-34,5,34,w[1]);
      }
      if(kind==='fence')for(const dy of [12,27])rect(x-46,y-dy,95,4,w[1]);
    }
    if(kind==='house')shelter(x,y,false);
    if(kind==='tree'){
      for(let j=0;j<11;j++){
        const xx=x+n(-26,24),lean=n(-25,32),h=n(110,230);
        line(xx,y,xx+lean,y-h,n(3,6),f[n(0,1)]);leaves(xx+lean,y-h,1.4);
        for(let u=0;u<h;u+=24)rect(xx+lean*u/h-1,y-u,7,2,f[2]);
      }
    }
    if(kind==='gate'){pillar(x-47,y,132);pillar(x+47,y,132);}
    if(kind==='grave')for(let j=0;j<3;j++){
      const xx=x-33+j*34,h=n(22,40);
      rect(xx-9,y-h,18,h,a[2]);rect(xx-6,y-h-5,12,5,a[3]);rect(xx-10,y-h,20,2,a[4]);rect(xx-6,y-h+5,2,12,a[4]);rect(xx-12,y-6,24,6,a[3]);
    }
  }
  // Back posts show how each elevated path is held up. Their subdued colour
  // distinguishes scenery from the bright, traversable top.
  for(const b of ledges){
    for(const xx of [b.left+12,b.left+b.w-16]){
      const floor=groundAt(level,xx);if(!floor)continue;
      const h=floor.y-b.top;
      if(id===3){rect(xx-2,b.top,12,h,a[1]);rect(xx,b.top,3,h,a[3]);for(let i=24;i<h;i+=22)rect(xx-3,b.top+i,14,3,a[2]);}
      else{
        rect(xx-1,b.top,8,h,w[0]);rect(xx,b.top,5,h,w[1]);rect(xx+1,b.top,1,h,w[2]);
        for(let i=29;i<h;i+=23)rect(xx-1,b.top+i,8,2,w[2]);
        line(xx+1,b.top+Math.min(h-2,46),xx+(xx<b.left+b.w/2?28:-24),b.top+12,4,w[1]);
      }
    }
    if(b.top<260&&id!==3){
      rect(b.left+10,b.top-23,b.w-20,3,w[1]);
      for(let k=12;k<b.w-8;k+=23)rect(b.left+k,b.top-27,3,27,w[1]);
    }
  }
  for(const h of hiding)shelter(h.x,h.y,true);
  for(const l of ladder){
    for(let d of [-10,8]){rect(l.x+d-1,l.top-3,5,l.bottom-l.top+3,w[0]);rect(l.x+d,l.top-3,3,l.bottom-l.top+3,w[3]);}
    for(let y=l.top+2;y<l.bottom-2;y+=11){rect(l.x-12,y,25,5,w[0]);rect(l.x-12,y,25,3,w[3]);rect(l.x-12,y,25,1,w[4]);}
  }
  // Draw floor faces clipped exactly to each solid. Tiny grass blades stay
  // on the solid side of each lip. The highlight starts at physics top.
  for(const b of floors){
    const {left:x,top:y,w:width,h}=b;
    c.save();c.beginPath();c.rect(x,y,width,h);c.clip();
    rect(x,y,width,h,a[0]);
    for(let v=0;v<h;){
      const ht=id===3?21:n(10,26);
      for(let u=-n(1,38);u<width;){
        const len=id===3?45:n(13,57),col=n(1,3),dy=id===3?0:n(0,4);
        let px=x+u,py=y+v+dy;
        const pad=id===3?1:n(2,5);
        rect(px+pad,py,len-pad*2,ht-1,a[col]);rect(px,py+pad,len-2,ht-pad*2,a[col]);
        rect(px+pad,py,len-pad*2,2,a[col+1]);rect(px+1,py+pad,2,ht-pad*2,a[col+1]);
        rect(px+pad,py+ht-4,len-pad*2,3,a[1]);
        for(let j=0;j<len/3;j++)rect(px+n(1,len-1),py+n(2,ht-2),n(1,4),n(1,2),a[n(0,4)]);
        u+=len;
      }
      v+=ht;
    }
    const shadow=c.createLinearGradient(0,y,0,544);shadow.addColorStop(0,'#08071400');shadow.addColorStop(.45,'#05081463');shadow.addColorStop(1,'#040611ec');
    rect(x,y,width,h,shadow);
    for(let j=0;j<width;j+=n(5,14)){
      const drop=n(6,22);rect(x+j,y,12,drop,r[0]);rect(x+j,y,11,drop-4,r[1]);
      if(id!==3&&n(0,3)===1){
        const aX=x+j+5,len=n(20,71);line(aX,y+3,aX-4,y+len,1,f[1]);
        for(let u=10;u<len;u+=5){rect(aX+n(-6,0),y+u,n(3,6),3,f[n(1,2)]);}
      }
    }
    rect(x,y,width,7,r[2]);rect(x,y,width,3,r[3]);rect(x,y,width,1,r[4]);
    for(let j=0;j<width;j+=n(2,6)){
      rect(x+j,y+n(1,6),n(2,7),n(1,4),r[n(1,4)]);
      if(id===3&&j%5===0)rect(x+j,y,1,10,r[0]);
    }
    for(const dx of [x,x+width-3]){rect(dx,y,3,15,r[4]);rect(dx,y+15,2,20,r[2]);}
    c.restore();
    if(id!==3)for(let i=9;i<width-10;i+=n(5,17)){
      for(let k=0;k<6;k++)line(x+i,y+1,x+i+n(-6,6),y-n(1,8),1,r[n(1,3)]);
    }
    // Keep the walkable edge visible even through grass at the boundary.
    rect(x,y,width,1,r[4]);
  }
  for(const b of ledges){
    const {left:x,top:y,w:width,h}=b;
    rect(x,y,width,h,w[0]);rect(x,y,width,2,w[4]);
    for(let u=0;u<width;u+=id===3?26:17){
      const ww=Math.min(width-u,id===3?25:16);
      rect(x+u,y+2,ww,h-5,w[2]);rect(x+u,y+3,ww,2,w[3]);
      rect(x+u,y+h-7,ww,4,w[1]);rect(x+u+2,y+6,Math.max(0,ww-5),1,w[1]);
      if(ww>8)rect(x+u+3,y+5,2,2,w[4]);
    }
    for(let d of [5,width-10]){rect(x+d,y+1,6,h-2,w[0]);rect(x+d+2,y+3,2,2,w[4]);rect(x+d+2,y+h-6,2,2,w[3]);}
    if(id===2)for(let i=6;i<width-4;i+=n(6,16)){rect(x+i,y+1,n(3,9),3,r[2]);rect(x+i,y+1,3,n(5,12),r[1]);}
    if(id===3)rect(x,y+4,width,1,'#e68161');
  }
  if(exp&&Number.isInteger(exp.crawl)){
    const b=ledges[exp.crawl];const x=b.left+b.w/2;
    for(const dx of [-8,0,8]){line(x+dx-3,b.top+26,x+dx,b.top+29,2,'#fed788');line(x+dx,b.top+29,x+dx+3,b.top+26,2,'#fed788');}
  }
}
export function installLandscape(scene){
  // Render in two strips to keep individual canvas dimensions below 8192.
  // The brush is seeded identically on both sides of the seam.
  const canvas=document.createElement('canvas'),keys=[];
  const strip=7000;
  for(let i=0;i<scene.levelWidth;i+=1000){
    const left=Math.floor(i/strip)*strip;
    if(i===left){
      canvas.width=Math.min(strip,scene.levelWidth-left);canvas.height=scene.levelHeight;
      const ctx=canvas.getContext('2d');ctx.translate(-left,0);
      paintLandscape(ctx,scene.levelConfig,scene.currentLevel);
    }
    const key='kkn-landscape-'+scene.sys.settings.key+'-'+i;
    const tile=document.createElement('canvas');tile.width=Math.min(1000,scene.levelWidth-i);tile.height=canvas.height;
    tile.getContext('2d').drawImage(canvas,left-i,0);
    scene.textures.addCanvas(key,tile);keys.push(key);
    scene.add.image(i,0,key).setOrigin(0).setDepth(2);
  }
  canvas.width=canvas.height=1;
  scene.events.once('shutdown',()=>keys.forEach(k=>{if(scene.textures.exists(k))scene.textures.remove(k);}));
}

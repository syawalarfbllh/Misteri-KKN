// Illustrated terrain, baked once per area. 32 px tiles fit a 2048 px GPU texture.
import {randomize,W,H,DIR} from "../story/Lintasan.js";
const palettes=[
 ['#101b26','#564844','#695644','#89604c','#ad7656','#f5c781','#3b5557','#658268'],
 ['#09212b','#485250','#6b6552','#215167','#28627a','#a6d6bc','#2a5752','#689669'],
 ['#151b2b','#4c4551','#605662','#603739','#935345','#f1c673','#364257','#656783'],
 ['#0a2128','#394c42','#546058','#133d40','#205754','#bee78f','#1c4d45','#487558'],
 ['#1c1b2f','#484459','#605c72','#41394e','#60526a','#f2be82','#413959','#7b607c'],
 ['#211520','#554042','#665052','#642c37','#863843','#ffb56b','#502c3a','#854553']
];
export function terrain(scene,map,area,seed){
 const key='dusun-trip';if(scene.textures.exists(key))scene.textures.remove(key);
 const size=32,tex=scene.textures.createCanvas(key,W*size,H*size),c=tex.context;
 const r=randomize(seed+area*719+12),id=area>>1;
 const [bg,a,b,low,high,sun,leaf,top]=palettes[id],pond=id===1||id===3;
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 const dot=(x,y,k,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,k,0,Math.PI*2);c.fill()};
 function glow(x,y,rad,color){
  const g=c.createRadialGradient(x,y,1,x,y,rad);g.addColorStop(0,color+'85');g.addColorStop(.35,color+'37');g.addColorStop(1,color+'00');rect(x-rad,y-rad,2*rad,2*rad,g);
 }
 const tree=(x,y,sz)=>{
  dot(x+2,y+2,sz+1,'#04191ec0');
  for(let u=0;u<7;u++){
   const dx=x+r(sz+1)-sz/2,dy=y+r(sz+1)-sz/2,v=r(5)+sz*.41;
   dot(dx,dy,v,leaf);dot(dx-1,dy-2,v*.78,r(3)?leaf:top);
   rect(dx-1,dy-v,3,1,top);rect(dx-3,dy-v+2,2,1,top);
  }
  if(id===5||id===0)for(let i=0;i<6;i++)rect(x+r(14)-7,y+r(13)-7,2,1,r(2)?'#e18e64':'#d64a37');
 };
 const shrine=(x,y)=>{
  rect(x-11,y-4,23,16,'#111b24');rect(x-9,y,19,9,low);
  rect(x-8,y,17,1,high);rect(x-4,y+1,8,10,'#182333');rect(x-2,y+2,4,5,sun);
  for(let i=0;i<6;i++){
   const h=4+2*i;rect(x-h,y-12+2*i,2*h+1,2,i%2?high:low);
   rect(x-h,y-12+2*i,2,1,sun);
  }
  rect(x-15,y-2,31,2,'#111722');rect(x-1,y-15,3,4,sun);
  glow(x,y+5,29,sun);
 };
 const roof=(x,y)=>{
  rect(x-14,y-12,29,27,'#091722');rect(x-12,y-9,25,22,low);
  for(let i=0;i<4;i++){
    rect(x-10+i*6,y+6,3,5,i%2?sun:high);
    rect(x-10+i*6,y+8,3,1,low);
  }
  for(let i=0;i<7;i++){
   let w=Math.min(15,10+i);rect(x-w,y-13+i*2,2*w+1,2,i%2?low:high);
   for(let j=0;j<6;j++)rect(x-w+j*5,y-13+i*2,1,2,'#48293588');
  }
  rect(x-13,y-14,27,2,'#be7856');rect(x-15,y,31,3,'#1d2731');
  if(r(2))glow(x+7,y+7,32,'#ffab53');
 };
 const rack=(x,y)=>{
  rect(x-13,y-13,26,27,'#0b1723');rect(x-12,y-12,24,22,'#3b3c4a');rect(x-12,y-12,24,2,'#83818a');
  for(let i=0;i<3;i++){
   const sy=y-8+6*i;rect(x-10,sy,20,5,'#102132');
   for(let j=0;j<6;j++)rect(x-9+j*3,sy+r(2),2,4,[low,high,top,'#a28369'][r(4)]);
  }
  if(!r(4)){rect(x-9,y+8,8,1,'#8be5c2');glow(x-5,y+8,14,'#5abfac')}
 };
 rect(0,0,W*size,H*size,bg);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const p=j*W+i,x=i*size,y=j*size;
  if(map.floor[p]){
   rect(x,y,32,32,a);
   const stone=id===4||id===5||id===2;
   if(stone)for(let k=0;k<4;k++)for(let m=0;m<2;m++){
    rect(x+16*m,y+8*k,15,7,r(3)?b:a);rect(x+16*m,y+8*k,15,1,'#c3bab226');
   }
   for(let k=0;k<28;k++)rect(x+r(30),y+r(30),1+r(3),1,r(2)?'#d9b29533':'#0a142744');
   if(!stone)for(let k=0;k<6;k++)rect(x+2+r(25),y+2+r(25),3+r(3),2,b);
   for(const d of DIR)if(!map.floor[p+d]){
    const v=Math.abs(d)===W,xx=x+(d===1?29:0),yy=y+(d===W?29:0);
    rect(xx,yy,v?32:3,v?3:32,'#09192799');
    rect(xx+(d===1?2:0),yy+(d===W?2:0),v?32:1,v?1:32,'#e2c1898a');
   }
  }else if(pond){
   rect(x,y,32,32,low);
   for(let j=0;j<18;j++)rect(x+r(27),y+r(31),1+r(6),1,r(2)?'#b8e8d22b':'#071d3044');
   if(!r(4)){dot(x+r(16)+7,y+12,5,leaf);dot(x+13,y+16,3,top);rect(x+12,y+13,2,2,sun)}
  }else {
   for(let k=0;k<60;k++)rect(x+r(31),y+r(31),1+r(2),2,r(3)?'#192a34':leaf+'59');
  }
 }
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const p=j*W+i,x=i*size+16,y=j*size+16;
  if(map.floor[p])continue;
  const bank=DIR.some(d=>map.floor[p+d]),v=r(100);
  if(id===0&&v<42)roof(x,y);
  else if(id===2&&v<68)rack(x,y);
  else if(id>=4&&v<29)shrine(x,y);
  else if(!pond||v<(id===3?46:12))tree(x,y,bank?10+r(3):13+r(5));
  if(pond&&bank&&v%3===1){
   for(let k=0;k<8;k++){
    const sx=x+r(23)-11,sy=y+r(8),h=6+r(14);
    rect(sx,sy-h,1,h,top);rect(sx-1,sy-h,2,5,k%2?'#d6aa69':leaf);
   }
  }
  if(bank&&r(11)===2){
   rect(x-2,y-5,4,17,'#402d27');rect(x-5,y-8,10,10,'#a74736');rect(x-3,y-8,6,10,sun);
   rect(x-6,y-10,12,2,'#523a28');rect(x-5,y+1,10,2,'#423328');glow(x,y-4,56,'#ffc06b');
  }
 }
 tex.refresh();return key;
}

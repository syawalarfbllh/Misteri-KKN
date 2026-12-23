// Kertas lapangan. Make the grain once per size, with a fixed seed (does not use gameplay RNG).
export const ink='#252c2a',rust='#93362a',muted='#5d5545',paperText='#fff3d8';
export const face='Georgia, "DejaVu Serif", serif', type='Arial, "DejaVu Sans", sans-serif';
// Reuse one small sheet of grain instead of issuing up to 95,000 fillRect
// calls while the player opens a new kind of dialogue for the first time.
let fibre;
function grain(){
 if(fibre)return fibre;
 fibre=document.createElement('canvas');fibre.width=fibre.height=256;
 const pen=fibre.getContext('2d');
 let seed=693;
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<3113;i++){
   pen.fillStyle=i%2?'#88521113':'#ffffff47';
   pen.fillRect(rnd()*256,rnd()*256,.6+rnd()*2.8,.4+rnd()*1.4);
 }
 return fibre;
}
export function paper(s,x,y,w,h,lined=false){
 const id='memo-'+w+'-'+h+'-'+Number(lined);
 if(!s.textures.exists(id)){
  const a=document.createElement('canvas');a.width=w*2;a.height=h*2;
  const c=a.getContext('2d');c.scale(2,2);
  let seed=329;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const edge=()=>rnd()*1.5+.35;
  c.beginPath();c.moveTo(1,2);
  for(let i=0;i<w-9;i+=6)c.lineTo(i,edge());
  c.lineTo(w-3,2);
  for(let i=2;i<h-10;i+=7)c.lineTo(w-edge(),i);
  c.lineTo(w-2,h-2);
  for(let i=w-4;i>6;i-=5)c.lineTo(i,h-edge()*1.42);
  c.lineTo(1,h-4);
  for(let i=h-7;i>4;i-=6)c.lineTo(edge(),i);
  c.closePath();c.clip();
  const color=c.createLinearGradient(0,0,w,h);
  color.addColorStop(0,'#efe1bf');color.addColorStop(.46,'#fff5da');color.addColorStop(1,'#efdeb6');
  c.fillStyle=color;c.fillRect(0,0,w,h);
  if(lined){
   c.fillStyle='#62643d1c';for(let i=16;i<h;i+=27)c.fillRect(0,i,w,.7);
  }
  const tile=grain();
  for(let dx=0;dx<w;dx+=128)for(let dy=0;dy<h;dy+=128)c.drawImage(tile,dx,dy,128,128);
  s.textures.addCanvas(id,a);
 }
 return s.add.image(x,y,id).setOrigin(0).setDisplaySize(w,h);
}
export function page(s,fold=0){
 s.add.rectangle(480,270,960,540,0x0b110f,.82).setInteractive();
 s.add.rectangle(480,274,906,496,0x080906,.78).setAngle(-.5);
 s.add.rectangle(480,268,894,486,0xab956a).setAngle(.92);
 paper(s,31,22,898,496,true);
 if(fold){
  for(let i=1;i<=14;i++)s.add.rectangle(fold-i,269,1,485,0x56422a,(15-i)*.007);
  s.add.rectangle(fold,269,1.5,485,0x6b5a40,.43);
  s.add.rectangle(fold+2,269,2,485,0xfffef2,.9);
  for(let i=0;i<7;i++){
   const y=82+62*i;
   s.add.circle(fold-9,y,3.7,0x705235);s.add.circle(fold+9,y,3.7,0x705235);
   s.add.rectangle(fold,y,21,3,0x544f44);s.add.rectangle(fold,y-.8,20,1,0xc7c4b4);
  }
 }
}
export function line(s,x,y,v,sz=18,color=ink,weight='normal',anchor=0,max=0,font=type){
 const t=s.add.text(x,y,v,{fontFamily:font,fontSize:sz+'px',color,fontStyle:weight}).setOrigin(anchor,.5);
 if(max&&t.width>max)t.setScale(max/t.width);
 return t;
}
export function prose(s,x,y,words,width,height,sz=19,color=ink){
 const t=s.add.text(x,y,words,{fontFamily:type,fontSize:sz+'px',color,wordWrap:{width},lineSpacing:4});
 while(t.height>height&&sz>15)t.setFontSize(--sz);
 t.setScale(Math.min(1,height/t.height));return t;
}
export function tab(s,x,y,w,label,fn,main=false,h=44,sz=16){
 const bg=s.add.rectangle(x,y,w,h,main?0x234638:0xdbcda9,main?1:.66).setStrokeStyle(1,main?0x1f332c:0xb49b74);
 if(fn)bg.setInteractive({useHandCursor:true}).on('pointerdown',fn)
  .on('pointerover',()=>bg.setFillStyle(main?0x33624f:0xe8c480)).on('pointerout',()=>bg.setFillStyle(main?0x234638:0xdbcda9,main?1:.66));
 const lbl=line(s,x,y,label,sz,fn?(main?paperText:ink):'#746951','bold',.5,w-12);
 return {bg,lbl};
}
// Ink landscape across the route map. Waypoints are projected independently.
export function skyline(s){
 const g=s.add.graphics();
 g.fillStyle(0xd6aa65,.7).fillCircle(731,172,31);
 for(let j=0;j<2;j++){
  g.fillStyle([0xaca580,0x71836a][j],.58);
  let last=192;
  for(let x=66;x<893;x++){
   const height=Math.sin(x*.022+j)*14+Math.cos(x*.05-j*4)*4;
   const y=Math.floor(176+j*12+height-17*Math.exp(-(((x-264)/54)**2))+Math.sin(3*x)*2);
   g.fillRect(x,y,1,216-y);last=y;
  }
 }
 g.fillStyle(0x425c4b);
 const tree=(x,y,k)=>{g.fillRect(x-1,y-k,3,k);for(let i=0;i<3;i++)g.fillTriangle(x-k*.24,y-k*(.15+i*.21),x,y-k*(.72+i*.21),x+k*.24,y-k*(.15+i*.21))};
 for(let i=0;i<44;i++)tree(73+i*18.8,211,11+Math.abs(Math.sin(i*.8))*17);
 for(let i=0;i<4;i++){
  const x=128+i*54,y=199+Math.sin(i*2)*6;
  g.fillRect(x-17,y-14,34,19).fillTriangle(x-25,y-13,x-2,y-29,x+24,y-13);
  g.fillStyle(0xe3c580).fillRect(x-8,y-10,5,6).fillRect(x+5,y-10,5,6).fillStyle(0x425c4b);
 }
 for(let i=0;i<9;i++)tree(389+i*23,214,26+Math.abs(Math.cos(i*1.7))*23);
 for(let i=0;i<3;i++){
  const x=786+34*i,h=i===1?54:30;
  for(let j=0;j<5;j++)g.fillRect(x-(16-j*3),209-h*(j+1)/5,32-j*6,h/5+1);
  g.fillRect(x-1,203-h,3,9);
 }
 g.fillRect(66,205,827,11);
 return g;
}

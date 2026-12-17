// Pixel symbols used both on evidence cards and at the terrain anchor.
export function icon(g,type,x,y,u=2){
  const ink=0x352531,floor=0x633a33,gold=0xffc361,paper=0xf8e4b4,red=0xc74c40,teal=0x69b5ac;
  const r=(a,b,w,h,c)=>g.fillStyle(c).fillRect(x+(a-12)*u,y+(b-12)*u,w*u,h*u);
  const dot=(a,b,d,c)=>g.fillStyle(c).fillCircle(x+(a-12)*u,y+(b-12)*u,d*u);
  if(type==='clock'){
    dot(12,12,11,ink);dot(12,12,9,gold);dot(12,12,8,paper);
    for(let j=0;j<12;j++)dot(12+6.5*Math.sin(j*Math.PI/6),12-6.5*Math.cos(j*Math.PI/6),.65,ink);
    r(11,11,2,6,ink);for(let j=0;j<=4;j++)r(11-Math.floor(j/2),11-j,1.6,2,red);
  }else if(type==='tape'){
    r(0,4,24,16,ink);r(1,5,22,13,red);r(2,6,20,8,paper);
    r(6,9,12,3,ink);
    for(const p of [6,18]){dot(p,10.5,3,ink);dot(p,10.5,1.4,gold);}
    r(6,16,12,3,floor);r(8,17,8,1,paper);
  }else if(type==='call'){
    r(5,5,14,18,ink);r(15,0,2,6,ink);r(7,3,5,3,red);r(7,7,10,14,floor);
    r(8,8,8,5,teal);r(9,9,5,1,paper);r(8,15,8,1,ink);r(8,18,8,1,ink);
    for(const a of [2,21])for(let j=0;j<3;j++)r(a,8+j*3,1,2,gold);
  }else if(type==='gate'){
    for(const a of [3,16]){r(a,7,5,15,ink);r(a+1,7,2,14,red);r(a-1,19,7,3,ink);r(a-1,9,7,2,floor);}
    r(0,4,24,3,ink);r(2,3,20,2,red);r(5,1,14,2,ink);r(10,5,4,4,gold);
    for(let i=0;i<3;i++)r(8+i,18-i*3,3,2,teal);
  }else if(type==='hand'){
    r(3,4,18,18,ink);r(6,1,12,4,ink);r(5,5,14,15,0x506062);r(7,3,10,3,0x506062);
    for(let j=0;j<4;j++)r(8+j*2.5,6+Math.abs(j-1),1.5,7,gold);
    r(8,12,9,4,gold);r(6,10,2,4,gold);r(9,16,6,2,gold);
  }else{
    r(3,1,18,22,ink);r(5,2,15,19,red);r(7,3,12,17,paper);
    for(let j=0;j<4;j++)r(8,5+j*3,9-j,1,0x8e6051);
    r(14,15,4,7,red);r(15,16,2,2,gold);
  }
}

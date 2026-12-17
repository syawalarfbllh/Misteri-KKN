// Original, small pixel masks. The renderer moves the headdress, ribbons,
// hands and eye light independently; no external sprites or remote URLs.
const colors={
  forest:['#05151a','#0b2727','#16433c','#326655','#88ad6d','#fee79a','#60faba'],
  guardian:['#170d20','#361529','#793134','#bb5737','#ffb54d','#ffeaa8','#ff593c'],
  mirror:['#090d1f','#161a39','#292c54','#454f87','#948acc','#c6f5ff','#6ce9ff']
};
function carve(scene,key){
  const id='effigy-'+key;
  if(scene.textures.exists(id))return id;
  const canvas=document.createElement('canvas');canvas.width=161;canvas.height=125;
  const ctx=canvas.getContext('2d');ctx.translate(80,65);
  const [ink,shade,stone,mid,trim,bone,fire]=colors[key];
  const forest=key==='forest',mirror=key==='mirror';
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h);};
  // Integer scan-line spans keep silhouette and small carvings crisp.
  function poly(c,...a){
    const ys=a.filter((_,i)=>i%2);
    for(let y=Math.min(...ys);y<Math.max(...ys);y++){
      const xs=[];
      for(let i=0;i<a.length;i+=2){
        const j=(i+2)%a.length;
        if((a[i+1]<=y)!==(a[j+1]<=y))xs.push(Math.round(a[i]+(a[j]-a[i])*(y-a[i+1])/(a[j+1]-a[i+1])));
      }
      xs.sort((x,z)=>x-z);
      for(let i=0;i<xs.length-1;i+=2)rect(xs[i],y,xs[i+1]-xs[i]+1,1,c);
    }
  }
  const gem=(x,y,w,h,c)=>poly(c,x,y-h,x+w,y,x,y+h,x-w,y);
  for(let side of [1,-1]){
    ctx.save();ctx.scale(side,1);ctx.translate(side===1?0:-1,0);
    poly(ink,0,-35,22,-30,35,-16,42,15,65,29,36,29,44,47,19,35,13,54,0,32);
    for(let i=0;i<7;i++){
      const x=21+i*3;
      poly(i%2?ink:shade,x,-15,x+8,8,x+8+i*3,38-i*4,x-1,16);
    }
    if(forest){
      // Forked, vine-wrapped antlers and budding leaves.
      poly(ink,13,-13,31,-23,43,-36,40,-57,48,-48,50,-33,60,-36,68,-54,67,-35,61,-29,76,-32,62,-22,42,-22,26,-8);
      poly(mid,18,-15,44,-32,43,-48,47,-38,47,-28,62,-34,65,-41,64,-32,50,-24,40,-25,30,-14);
      poly(trim,26,-18,47,-32,41,-25,35,-18);
      for(let i=0;i<5;i++){
        const x=38+i*6,y=-20-(i%2)*3,l=12+(i*13)%27;
        rect(x,y,1,l,stone);gem(x,y+l,2,5,i%2?trim:mid);
        gem(x+3,y+l-5,1,2,fire);
      }
      for(let i=0;i<6;i++){
        const x=3+i*4,y=-37+i*3;
        poly(ink,x-5,y+9,x-1,y-10,x+7,y-17,x+6,y+3);
        poly(i%2?stone:mid,x-2,y+5,x+2,y-10,x+5,y-12,x+4,y-1);
      }
    }else if(!mirror){
      // Flame crest, gilt temple tiers, ear ornaments and tassels.
      for(let i=0;i<4;i++){
        const x=23+i*5,y=-13+7*i;
        poly(ink,x-5,y+10,x+19,y-12,x+24,y-28,x+29,y-11,x+11,y+14);
        poly(i%2?mid:trim,x,y+8,x+24,y-22,x+24,y-11,x+10,y+6);
        poly(shade,x+7,y+6,x+23,y-13,x+14,y+4);
      }
      poly(ink,0,-64,10,-52,15,-38,19,-46,27,-23,31,-13,0,-8);
      for(let i=0;i<4;i++){
        const x=9+i*5,y=-48+i*9;
        poly(mid,0,y-5,x-3,y,x,y+5,0,y+7);
        poly(trim,0,y-6,x,y-1,x+1,y+1,0,y-2);
        rect(0,y+3,x,2,shade);gem(x-3,y+1,2,2,bone);
      }
      for(let i=0;i<3;i++){
        const x=32+i*5,h=14+(i%2)*8;
        rect(x,4,1,h,trim);gem(x,h+4,3,6,mid);gem(x,h+4,1,3,bone);
      }
    }
    if(mirror){
      poly(ink,0,-43,18,-37,27,-22,37,-6,26,-10,30,3,21,0,16,19,0,34);
      for(let i=0;i<5;i++){
        const x=i*6,y=-38+i*5;
        poly(i%2?shade:stone,x-7,y+2,x+6,y-6,x+12,y+21,x+1,y+10);
        poly(mid,x+1,y-2,x+5,y-4,x+10,y+10);
      }
      poly(stone,0,29,24,11,49,18,34,26,21,49,0,38);
      poly(mid,0,32,31,14,40,17,16,26);
      for(let i=0;i<6;i++)rect(12+i*5,23+i%3*5,2,15-i,ink);
      poly(shade,0,-8,20,-6,15,15,0,23);
      poly(ink,0,1,25,-7,12,9,0,10);
      poly(mid,0,16,14,10,3,18);
      for(let i=0;i<10;i++)rect(24+i%3*5,-23+i*6,8+i%4*5,2,i%3===1?fire:shade);
    }else{
      poly(ink,0,-21,24,-20,30,-9,24,14,14,26,0,36);
      poly(forest?trim:mid,0,-18,21,-16,23,-7,20,14,11,24,0,31);
      poly(forest?'#b8c98c':stone,0,-13,17,-9,17,4,8,15,5,24,0,27);
      poly(stone,21,4,27,-10,23,12,9,25,12,14);
      poly(ink,0,1,8,-3,23,-7,19,4,12,8,4,6);
      poly(shade,3,0,14,-2,21,-5,17,1,6,4);
      poly(ink,0,9,6,12,13,10,17,13,11,22,0,26);
      poly(ink,0,-5,4,6,0,9);
      poly(bone,13,11,17,10,15,20,12,24);
      poly(bone,5,14,8,14,7,19);
      poly(forest?shade:trim,0,-10,5,-5,20,-10,24,-17,15,-14,6,-18);
      poly(forest?bone:mid,5,-8,17,-12,18,-11,6,-6);
      for(let i=0;i<3;i++)rect(21-i*3,6+i*3,3,1,trim);
      for(let i=0;i<6;i++){
        const x=1+i*4,y=34-i*2;
        gem(x,y,3,4,mid);gem(x,y-1,1,2,bone);
      }
      gem(0,-14,6,9,ink);gem(0,-14,4,6,trim);gem(0,-14,2,4,fire);
      gem(0,37,6,8,ink);gem(0,37,4,5,trim);gem(0,37,2,3,bone);
    }
    ctx.restore();
  }
  scene.textures.addCanvas(id,canvas).setFilter(1);
  return id;
}
export class Effigy{
  constructor(s,key,x,y,scale){
    this.key=key;this.x=x;this.y=y;this.scale=scale;
    this.ring=s.add.graphics().setDepth(2);
    this.mask=s.add.image(x,y,carve(s,key)).setScale(scale).setDepth(3);
    this.face=s.add.graphics().setDepth(4);
    this.paint(0,true,0);
  }
  visible(on){
    for(const a of [this.ring,this.mask,this.face])a.setVisible(on);
  }
  paint(time,open,stage,heat=0){
    const k=this.key,t=time/1000,forest=k==='forest',m=k==='mirror';
    const color=m?0x93edff:forest?0x85ffc3:0xffb655;
    const accent=heat>.65?0xff664d:color;
    const scale=this.scale*(1+.012*Math.sin(t*2.4)+heat*.026);
    const x=this.x+Math.sin(t*.91)*scale*1.6,y=this.y+scale*(Math.sin(t*1.88)*2.25-heat*2);
    this.mask.setPosition(x,y).setScale(scale);
    const b=this.ring.clear().setPosition(x,y).setScale(scale);
    const g=this.face.clear().setPosition(x,y).setScale(scale);
    for(let i=5;i>=1;i--)b.fillStyle(accent,.032).fillCircle(0,0,36+6*i);
    b.lineStyle(.65,color,.4).strokeCircle(0,0,51).strokeCircle(0,0,54);
    for(let i=0;i<36;i++){
      const a=t*.09+i*Math.PI/18,R=i%3===0?59:55;
      b.lineStyle(i%3===0?1:.5,color,.66).lineBetween(51*Math.sin(a),51*Math.cos(a),R*Math.sin(a),R*Math.cos(a));
      if(i%3===0)b.fillStyle(color,.86).fillCircle(56*Math.sin(a),56*Math.cos(a),1.05);
    }
    for(const d of [-1,1]){
      const xx=d*10,yy=m?2:1;
      if(open){
        for(let r=3;r>0;r--)g.fillStyle(accent,.12).fillCircle(xx,yy,2+r*1.65);
        g.fillStyle(accent).fillTriangle(d*5,yy+1,d*16,yy-2,d*12,yy+3);
        g.fillStyle(0xfffcdc).fillRect(xx-1,yy-1,3,3);
      }else g.lineStyle(1.3,0x577069).lineBetween(5*d,2,16*d,0);
      if(m)continue;
      // Hanging wrists follow the shoulders, knuckles close during a strike.
      const hx=(54-heat*7)*d,hy=23+Math.sin(t*2+d)*4+heat*9;
      b.lineStyle(5,0x101421).lineBetween(d*26,16,hx,hy);
      b.lineStyle(1,accent,.54).lineBetween(d*26,13,hx,hy-2);
      g.fillStyle(0x100f1b).fillCircle(hx,hy,9);
      g.lineStyle(1.5,accent,.65).lineBetween(hx-d*6,hy-6,hx+d*5,hy-4);
      for(let a=0;a<4;a++){
        const px=hx+d*(a*4-6),py=hy+11+Math.sin(a)*5;
        const end=px+d*(1+heat*2);
        g.lineStyle(3.4,0x151529).lineBetween(px,hy,end,py);
        g.fillStyle(accent,.85).fillTriangle(end-1.3,py-2,end+1.3,py-2,end-d*2,py+4);
      }
    }
    if(k==='guardian')for(let i=0;i<3;i++)g.fillStyle(i<stage?0x421d27:0xffdd96).fillCircle(0,-25-i*8,1.9);
  }
}

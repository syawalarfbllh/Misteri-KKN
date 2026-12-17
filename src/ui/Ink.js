// Shared pictograms. Local line geometry keeps them legible without emoji fonts.
export const sans='Arial, "DejaVu Sans", sans-serif';
export const serif='Georgia, "Times New Roman", serif';
export const gold=0xf6ce84, ivory=0xffefcc, mint=0x8ee3c6;
export function icon(scene,id,x,y,size=24,ink=gold){
  const g=scene.add.graphics().setPosition(x,y).setScale(size/24);
  const line=(...xy)=>{
    for(let i=2;i<xy.length;i+=2)g.lineBetween(xy[i-2],xy[i-1],xy[i],xy[i+1]);
  };
  g.lineStyle(1.85,ink,1).fillStyle(ink,1);
  switch(id){
    case 'play':g.fillTriangle(-6,-9,-6,9,9,0);break;
    case 'right':line(-3,-6,3,0,-3,6);break;
    case 'back':line(2,-7,-5,0,2,7);line(-5,0,9,0);break;
    case 'route':
      g.strokeCircle(-7,6,3).strokeCircle(7,-6,3);line(-4,6,4,6,7,3,4,0,-4,0,-7,-3,-4,-6,4,-6);break;
    case 'guide':
      line(0,8,-5,6,-10,6,-10,-8,-5,-8,0,-6,5,-8,10,-8,10,6,5,6,0,8,0,-6);break;
    case 'settings':
      for(const [i,j] of [[-7,-4],[0,4],[7,-1]]){
        line(-10,i,j-3,i);line(j+3,i,10,i);g.strokeCircle(j,i,2.6);
      }break;
    case 'save':g.strokeRoundedRect(-9,-9,18,18,3);line(-5,-9,-5,-3,4,-3,4,-9);line(-5,9,-5,2,5,2,5,9);break;
    case 'flag':line(-7,10,-7,-10,2,-8,8,-10,8,1,2,3,-7,1);break;
    case 'boss':line(-9,-9,6,6,8,9,5,7,-9,-6,-9,-9);line(-8,8,8,-8,8,-5,2,1);line(-8,3,-3,8);line(3,8,8,3);break;
    case 'shirt':line(-9,-6,-4,-9,-2,-6,2,-6,4,-9,10,-5,8,0,5,-1,6,9,-6,9,-5,-1,-8,0,-10,-5,-9,-6);break;
    case 'sound':line(-10,4,-10,-4,-6,-4,0,-9,0,9,-6,4,-10,4);line(4,-5,6,0,4,5);line(7,-8,10,0,7,8);break;
    case 'star':line(0,-10,3,-3,10,-2,5,3,6,10,0,6,-6,10,-5,3,-10,-2,-3,-3,0,-10);break;
    case 'map':line(-10,-7,-3,-10,4,-7,10,-10,10,7,4,10,-3,7,-10,10,-10,-7);line(-3,-10,-3,7);line(4,-7,4,10);break;
    case 'pack':g.strokeRoundedRect(-8,-6,16,16,4).strokeRoundedRect(-5,2,10,7,1);
      line(-3,-6,-3,-10,3,-10,3,-6);line(-4,-2,4,-2);break;
    case 'pause':g.fillRoundedRect(-7,-8,5,16,1).fillRoundedRect(2,-8,5,16,1);break;
    case 'flash':line(-4,-8,4,-8,4,-4,2,0,2,9,-2,9,-2,0,-4,-4,-4,-8);line(-4,-5,4,-5);g.rotation=.62;break;
    case 'radio':g.strokeRoundedRect(-7,-5,14,15,2);line(-4,-5,-4,-11);line(-4,-1,4,-1);line(-4,2,4,2);g.fillCircle(2,6,1.2);break;
    case 'pin':g.strokeCircle(0,-2,5);line(-5,-2,0,8,5,-2);g.fillCircle(0,-2,1.5);break;
    case 'arrow':line(-8,0,8,0,1,-7);line(8,0,1,7);break;
    case 'steps':for(let j=0;j<3;j++)g.fillRect(-9+j*7,4-j*5,4,6+j*5);break;
    case 'heart':g.fillCircle(-4,-3,5).fillCircle(4,-3,5).fillTriangle(-9,-2,9,-2,0,9);break;
    default:g.strokeCircle(0,0,9).fillCircle(0,0,3);
  }
  return g;
}

export function letter(s,x,y,words,sz=16,color='#faedd5',weight='normal',anchor=0,family=sans){
  return s.add.text(x,y,words,{fontFamily:family,fontSize:sz+'px',fontStyle:weight,color}).setOrigin(anchor,.5);
}
export function fit(t,max){
  t.setScale(Math.min(1,max/Math.max(1,t.width)));return t;
}
export function set(t,v,max){
  if(t.text!==v){t.setText(v);if(max)fit(t,max);}
}

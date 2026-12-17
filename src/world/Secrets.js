import {groundAt} from './Geometry.js';

export const ROOMS={
  1:{x:3000,name:'Lumbung Terkunci',symbols:[0,1,2],sequence:[0,2,1],
    reward:'Di bawah karung padi tersimpan kartu KKN Naya, bertanggal dua puluh tahun lalu.',
    boards:[[228,314,144],[440,236,144],[713,314,164]],ladders:[[0,-1],[2,1]]},
  2:{x:3294,name:'Paviliun Akar',symbols:[2,0,1],sequence:[1,0,2],
    reward:'Di balik akar tertulis lima nama. Nama Rangga dicoret berkali-kali.',
    boards:[[220,310,130],[461,310,140],[651,230,146]],ladders:[[0,-1],[1,-1]]},
  3:{x:3194,name:'Ruang Gema',symbols:[1,2,0],sequence:[2,1,0],
    reward:'Suara dalam kaset itu datang dari balik dinding. Gerbang memantulkan masa lalu.',
    boards:[[240,310,144],[440,232,132],[648,310,150]],ladders:[[0,-1],[2,1]]}
};
export function roomConfig(level,id){
  const room=ROOMS[id],y=404;
  const platforms=room.boards.map(([x,top,w])=>({x,y:top+9,w,h:18}));
  return {bgKey:level.bgKey,ambientColor:0xffffff,grounds:[{start:0,end:960,y}],platforms,chasms:[],
    exploration:{ladders:room.ladders,hiding:[],crate:null,landmarks:[
      {x:40,y,kind:'lamp'},{x:864,y,kind:['','rice','tree','gate'][id]},{x:914,y,kind:'lamp'}
    ]}};
}
export function doorPoint(level,id){
  const {x}=ROOMS[id];
  return {x,y:groundAt(level,x).y};
}
export function readSymbol(order,index,symbol){
  if(index>=order.length)return index;
  return symbol===order[index]?index+1:(symbol===order[0]?1:0);
}
export function drawRune(g,type,x,y,color,r=9){
  g.lineStyle(2,color);
  if(type===0)g.strokeCircle(x,y,r);
  if(type===1)g.strokeTriangle(x,y-r,x-r,y+r,x+r,y+r);
  if(type===2){g.lineBetween(x,y-r,x+r,y);g.lineBetween(x+r,y,x,y+r);g.lineBetween(x,y+r,x-r,y);g.lineBetween(x-r,y,x,y-r);}
}

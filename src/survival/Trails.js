// Field supplies can sit on a floor or an existing platform. The data provide
// a stable order for the 12 plant/supply IDs and the two decisions per chapter.
import {groundAt} from "kkn:src/world/Geometry.js";
const layout={
  1:{ground:[413,748,1158,1330,1574,1950,2410,2900,3455,4192],
     upper:[[2,18],[8,30]],baskets:[808,3598],fog:[[476,646],[1640,1812]]},
  2:{ground:[407,592,1122,1342,1610,1950,2380,3080,3674,4420],
     upper:[[4,35],[10,26]],baskets:[659,4073],fog:[[1290,1470],[3758,3930]]},
  3:{ground:[400,595,1102,1358,1536,1920,2330,3030,3518,4270],
     upper:[[4,-32],[9,32]],baskets:[666,3620],fog:[[1280,1460],[2112,2272],[3010,3150]]}
};
export function trail(level,config){
  const plan=layout[level];
  const floor=x=>groundAt(config,x).y;
  const ids=['sirih','kain','garam','damar','sirih','kain','sirih','damar','garam','kain','garam','damar'];
  const points=plan.ground.map(x=>({x,y:floor(x),count:1}));
  for(const [slot,offset] of plan.upper){
    const p=config.platforms[slot];
    points.push({x:p.x+offset,y:p.y-p.h/2,count:2});
  }
  return {
    nodes:points.map((p,index)=>({...p,index,id:ids[index]})),
    baskets:plan.baskets.map((x,index)=>({index,x,y:floor(x)})),
    fog:[...plan.fog,[5100,5240],[7810,7950],[10500,10640]].map(([left,right])=>({left,right,bottom:floor(left),height:48}))
  };
}
export function inFog(data,x,feet){
  return data.fog.some(f=>x>=f.left&&x<f.right&&feet>f.bottom-f.height&&feet<=f.bottom+3);
}

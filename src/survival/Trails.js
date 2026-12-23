// Field supplies can sit on a floor or an existing platform. The data provide
// a stable order for the 12 plant/supply IDs and the two decisions per chapter.
import {groundAt} from "../world/Geometry.js";
const layout={
  1:{ground:[413,748,1158,1330,1574,1950,2970,3460,4315,5352],
     upper:[[2,18],[8,30]],baskets:[808,4458],fog:[[1640,1812],[4640,4770]]},
  2:{ground:[407,592,1122,1342,1610,1950,2380,3640,4534,5580],
     upper:[[4,35],[10,26]],baskets:[659,4933],fog:[[1290,1470],[4618,4790]]},
  3:{ground:[400,595,1102,1358,1536,1920,2330,3590,4378,5430],
     upper:[[4,-32],[9,32]],baskets:[666,4480],fog:[[1280,1460],[2112,2272],[3570,3710]]}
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
    fog:[...plan.fog,level===1?[7470,7590]:level===2?[7310,7420]:[7300,7420]].map(([left,right])=>({left,right,bottom:floor(left),height:48}))
  };
}
export function inFog(data,x,feet){
  return data.fog.some(f=>x>=f.left&&x<f.right&&feet>f.bottom-f.height&&feet<=f.bottom+3);
}

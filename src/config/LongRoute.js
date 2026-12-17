// The original 4,860 px and its pickup IDs remain in place. A row specifies
// [area, three gap starts, their widths, new floor heights, scenic landmark].
// Each sector has a lower path, a raised cache and a skippable high crossing.
const sectors={
  1:[
    ['Kebun Tebu',[570,1420,2130],[114,116,118],[386,400,390],'rice'],
    ['Pasar Sepi',[680,1480,2190],[120,118,122],[402,386,398],'house'],
    ['Bendungan',[530,1370,2080],[122,124,120],[388,400,390],'fence']
  ],
  2:[
    ['Rumpun Bambu',[630,1500,2170],[124,120,126],[384,398,388],'tree'],
    ['Telaga Sunyi',[520,1370,2100],[124,128,126],[402,388,402],'grave'],
    ['Pondok Rotan',[700,1440,2210],[128,122,130],[390,402,390],'house']
  ],
  3:[
    ['Teras Batu',[540,1380,2090],[126,128,130],[386,398,382],'gate'],
    ['Lorong Abu',[690,1470,2180],[130,132,126],[396,380,396],'grave'],
    ['Pelataran',[570,1410,2130],[132,126,134],[380,396,386],'gate']
  ]
};
export const PORTAL_X=12580;
export const FINISH_X=12770;
export function extendRoute(id,plan){
  plan.relays=[];
  sectors[id].forEach(([name,cuts,gaps,heights,kind],i)=>{
    const x=4860+i*2700,previous=plan.land.at(-1),floor=previous[2];
    const [a,b,c]=cuts,[u,v,w]=gaps,[h1,h2,h3]=heights;
    previous[1]=x+a;
    plan.land.push([x+a+u,x+b,h1],[x+b+v,x+c,h2],[x+c+w,x+2700,h3]);
    plan.zones.push([x,name]);
    plan.flags.push(x+960);
    plan.relays.push(x+1140);
    const base=plan.boards.length;
    const rise=x+c-257,drop=x+c+w+215;
    plan.boards.push([x+235,floor-94,144],[x+417,floor-170,128],
      [rise,h2-94,156],[rise+166,h2-166,132],
      [x+c+Math.floor(w/2)+40,h2-166,154],[drop,h3-94,156]);
    plan.ladders.push([base,-1],[base+2,-1]);
    if(i===2){
      // The last jump lands on clear ground at the radio, well before the outpost.
      plan.boards.splice(-2);
    }else plan.ladders.push([base+5,1]);
    plan.patrol.push([x+295,125,39+id*5+i*3],[rise-35,116,45+id*5+i*2]);
    plan.hiding.push(x+100,x+b+v+82);
    plan.coins.push(x+182,[base,-28],[base+1],x+a+u+42,x+b-76,[base+2,-18],[base+3],...(i===2?[x+c+w+30]:[[base+4],[base+5,24],x+c+w+75]));
    plan.tonics.push([base,29],i===2?[base+2,34]:[base+5,-26]);
    plan.landmarks.push([x+45,'lamp'],[x+342,kind],[x+870,'lamp'],[x+1280,kind],
      [rise-34,id===3?'gate':id===1?'fence':'tree'],[i===2?x+c-125:drop,'lamp']);
  });
  if(id===3)plan.landmarks.push([PORTAL_X,'gate']);
  return plan;
}

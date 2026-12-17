import {extendRoute,FINISH_X} from "kkn:src/config/LongRoute.js";
import {AREA_IDS} from "kkn:src/world/AreaManager.js";
import { gaps,groundAt } from "kkn:src/world/Geometry.js";
export const CHASM_DEFAULT_TYPES={1:'bridge_collapse',2:'cliff_fracture',3:'temple_ruin'};
// Each row is authored in logical pixels. Platform rows use [centre X, surface Y, width].
// Items refer to ground X or to a platform index and horizontal offset.
function route(id,plan){
  extendRoute(id,plan);
  const grounds=plan.land.map(([start,end,y])=>({start,end,y}));
  const platforms=plan.boards.map(([x,top,w,h=18])=>({x,y:top+h/2,w,h}));
  function position(place,lift=0){
    if(Array.isArray(place)){
      const [index,dx=0]=place,p=platforms[index];
      return {x:p.x+dx,y:p.y-p.h/2-lift};
    }
    return {x:place,y:groundAt({grounds},place).y-lift};
  }
  const cfg={
    title:plan.title,description:plan.description,bgKey:'bg_level_'+id,
    ambientColor:0xffffff,groundY:grounds[0].y,grounds,platforms,
    spawnPoint:position(88,40),chasms:gaps(grounds,CHASM_DEFAULT_TYPES[id]),
    ghosts:plan.patrol.map(([x,patrol,speed])=>({...position(x,36),patrol,speed})),
    coins:plan.coins.map(at=>position(at,27)),jamus:plan.tonics.map(at=>position(at,34)),
    checkpoints:plan.flags.map(x=>position(x)),goalX:FINISH_X,goalY:position(FINISH_X).y,
    exploration:{
      relays:plan.relays.map(x=>position(x)),
      zones:plan.zones.map(([start,name],i)=>({start,name,id:AREA_IDS[id][i]})),
      pages:plan.pages.map(([at,title,body,hint])=>({...position(at,30),title,body,hint})),
      crossing:plan.crossing,switch:position(plan.lever),ladders:plan.ladders,
      hiding:plan.hiding.map(x=>position(x)),crawl:plan.crawl,
      crate:{x:220,y:grounds[0].y-19,min:145,max:278},
      landmarks:plan.landmarks.map(([x,kind])=>({...position(x),kind}))
    }
  };
  return cfg;
}
export const LEVEL_CONFIGS={
  1:route(1,{
    title:'DESA KKN',description:'Telusuri jalan kampung sampai ke pematang. Cari lembar catatan Naya.',
    zones:[[0,'Dusun Wening'],[1310,'Kampung Hilir'],[3280,'Sawah & Sungai']],
    land:[[0,994,392],[1110,2130,402],[2256,3160,402],[3280,4030,386],[4146,4860,396]],
    boards:[[426,300,144],[616,226,128],[806,300,112],
      [1430,310,156],[1620,232,138],[1844,308,158],
      [2496,310,146],[2706,342,116,20],[2860,310,136],
      [3510,294,124],[3710,222,148],[3870,294,112],[4420,304,140]],
    flags:[1226,2346,3370],ladders:[[0,-1],[2,1],[3,-1],[5,1],[6,-1],[9,-1],[12,1]],
    patrol:[[1510,150,38],[1910,140,44],[2530,134,40],[3650,170,44],[4430,162,48]],
    coins:[302,[0,23],[2,-20],913,1290,[3,22],[4,-36],[5,-42],2460,[6],[8,-20],3080,[9,18],[11],4265,[12,-32]],
    tonics:[[0,-28],[3,-32], [6,-45], [9,-26],[12,28]],
    pages:[
      [[1],'Daftar hadir','Jam gardu mati tepat saat Naya belum menandatangani daftar hadir.','Naiki tangga di dekat peti, lalu lompat ke loteng.'],
      [[4,26],'Pesan Naya','Di balik jam tertulis “Empat menit untuk mencari yang tertinggal.” Tuas di kanan membuka jembatan.','Lihat loteng di atas patroli pertama.'],
      [[10],'Jejak di lumpur','Jejak Naya menuju hutan. Jarum jam di pematang juga berhenti di 17.56.','Periksa gardu tinggi sesudah bendera ketiga.']
    ],
    lever:[5,34],crossing:1,crawl:7,hiding:[705,1458,2588,3810,4376],
    landmarks:[[24,'lamp'],[892,'fence'],[1140,'lamp'],[2010,'lamp'],[2300,'fence'],[3030,'rice'],[3350,'rice'],[3940,'lamp'],[4230,'rice'],[4570,'lamp']]
  }),
  2:route(2,{
    title:'HUTAN LARANGAN',description:'Ikuti jejak menuju rumah tua. Di balik akar ada jalur lain.',
    zones:[[0,'Hutan Larangan'],[1890,'Rumah Tua'],[3536,'Pemakaman']],
    land:[[0,872,400],[998,1758,384],[1890,2600,402],[2728,3402,402],[3536,4206,388],[4336,4860,398]],
    boards:[[406,310,128],[610,232,138],[1206,292,126],[1418,214,134],[1560,292,102],
      [2090,310,138],[2280,234,152],[2440,310,106],[2930,342,110,20],[3140,312,134],
      [3730,298,126],[3928,224,126],[4034,298,98],[4544,306,132]],
    flags:[1070,2818,3592],ladders:[[0,-1],[2,-1],[5,-1],[7,1],[9,1],[10,-1],[13,-1]],crawl:8,
    patrol:[[1280,148,49],[1540,112,54],[2210,174,46],[3160,180,58],[3870,152,56],[4504,144,50]],
    coins:[290,[0,24],748,1034,[2], [3,-32],[4],1990,[5,28],[6,-42], [7,-28],2940,[9,-30],3363,[10,24],[12],4414,[13,-24]],
    tonics:[[0,-24],[2,-40],[5,-26],[9,28],[10,-26],[13,24]],
    pages:[
      [[1],'Sobekan peta','Sinta menandai tempat latihan siaran. Pita kaset tersangkut di cabang pohon.','Cari cabang tertinggi sebelum jurang pertama.'],
      [[6,26],'Buku tamu','“Jika ada yang hilang, empat menit akan terulang.” Di bawahnya terselip potongan pita.','Intip bagian atas rumah panggung.'],
      [[11],'Batu tanpa nama','Di balik batu ada secarik kertas naskah siaran. “Naya, jangan ke rumah tua sendirian.”','Naik ke pelataran di atas pemakaman.']
    ],
    lever:[7,22],crossing:2,hiding:[542,1195,2080,3030,3990,4550],
    landmarks:[[110,'tree'],[710,'tree'],[1020,'lamp'],[1630,'tree'],[2220,'house'],[2520,'lamp'],[2860,'tree'],[3290,'tree'],[3715,'grave'],[3830,'grave'],[4100,'grave'],[4440,'lamp']]
  }),
  3:route(3,{
    title:'DUNIA MISTIS',description:'Lintasi bayangan desa dan gerbang candi. Temukan jalan pulang.',
    zones:[[0,'Desa Bayangan'],[1804,'Gerbang Mistis'],[3420,'Jalan Pulang']],
    land:[[0,822,394],[952,1670,378],[1804,2484,394],[2616,3284,394],[3420,4100,380],[4236,4860,400]],
    boards:[[414,302,142],[610,224,130],[1160,288,124],[1360,212,122],[1490,288,102],
      [2004,300,128],[2170,222,126],[2320,300,110],[2800,334,116,20],[3054,304,138],
      [3612,288,140],[3800,210,124],[3932,288,106],[4434,308,142]],
    flags:[1026,2708,3470],ladders:[[0,-1],[2,-1],[5,-1],[7,1],[9,-1],[10,-1],[13,1]],crawl:8,
    patrol:[[676,126,52],[1320,188,60],[2110,152,57],[3000,160,61],[3830,154,65],[4480,144,62]],
    coins:[292,[0,-30],734,986,[2,22],[3,-38], [4],1862,[5,-26],[6,34],[7,-24],2800,[9,-20],3138,[10,24],[12],4310,[13,-28]],
    tonics:[[0,28],[2,-26],[5,24],[9,28],[10,-30],[13,28]],
    pages:[
      [[1],'Foto berdua','Kami berlima berdiri di depan lima cap tangan. Di kaca ada orang keenam.','Periksa puncak reruntuhan di dekat pintu masuk.'],
      [[6,-28],'Tulisan di batu','Panggil semua nama dalam satu tarikan napas. Gema tidak mampu melakukannya.','Naik ke atas ambang gerbang merah.'],
      [[11],'Pita kaset','Gema gagal mengucapkan dua nama berturut-turut. Bayu melingkari lima cap tangan di peta.','Cari undakan tertinggi di Jalan Pulang.']
    ],
    lever:[7,28],crossing:2,hiding:[548,1222,2020,2900,3722,4386],
    landmarks:[[140,'gate'],[720,'lamp'],[1092,'grave'],[1580,'lamp'],[1910,'gate'],[2412,'lamp'],[2740,'grave'],[3070,'gate'],[3598,'lamp'],[4026,'grave'],[4338,'gate'],[4560,'lamp']]
  })
};

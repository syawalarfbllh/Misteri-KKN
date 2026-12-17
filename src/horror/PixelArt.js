// Tiny original sprites. Each row is a strip of logical pixels.
const palette={
  k:'#100f19',s:'#272336',d:'#454255',m:'#776d75',g:'#98928f',p:'#cbc5a9',
  w:'#f6ead0',f:'#df9661',t:'#925336',h:'#67333a',r:'#e04538',y:'#ffca5c',
  b:'#273c52',a:'#476884',c:'#79cfc1',e:'#cefee2',u:'#69213d',v:'#a04456'
};
const sprites={
  pocong:[
    '......kg..gk....','......kpggpk....','.......kppk.....','.....kkggggk....',
    '....kgpwwwpgk...','....kpggggwpk...','...kgpssssgpgk..','...kpgkkkkspgk..',
    '...kgkrkkrkgpk..','...kgskkkksgpk..','...kggskksgppk..','....kgpppppgk...',
    '....kdgmmmggk...','...kgpppppppgk..','..kgpwwppgpppgk.','..kgpgpggppgpgk.',
    '..kgppgppgpgpgk.','..kmgppgpppgpgk.','...kgppgpgppgk..','...kdgggggggmk..',
    '...kggpppgppgk..','...kgpgppgpgmk..','...kmgpgpgppgk..','....kgppggpgk...',
    '....kggppgpdk...','.....kmggpgk....','.....kgggggk....','......kgggk.....',
    '.....kmgpgmk....','....kkggppgkk...'
  ],
  bayangan:[
    '......kkk.......','....kksskkk.....','...ksskkkkkk....','...kskkkkkkkk...',
    '..kskkkkkkksk...','..kskkkkkkksk...','..kkkkkkkkkkk...','...kkyykkyyk....',
    '....kkkkkkk.....','....kskkkkk.....','.....kuukk......','...kkvruukkk....',
    '..ksskuuuuksks..','.ksskkskkkskkk..','.kskkkskkskkksk.','.kkkkskskskkksk.',
    '.kkkskskkskkksk.','.kkkkskkkskkskk.','kkskkskkkskkskk.','kskkkkskkskkksk.',
    'kk.kkskkkskk.kk.','k..kkkkskkks..k.','...kskkkkksk....','...kkskkkskk....',
    '...kskk.kksk....','...kskk.kksk....','...kkk..kkks....','..kkss..kkskk...',
    '..ksk...kk..kk..','..kk....ks...k..'
  ],
  dimas:[
    '.....kkkkkk.....','....ksddsskk....','...ksdssssssk...','...ksskkksksk...',
    '...ktktffftkk...','...ktfffffffk...','...kffkkffkkk...','...ktftffftfk...',
    '....ktffttfk....','.....kttttk.....','...kkakttkakk...','..kbbaakkaarbk..',
    '..kabbayyaaabk..','..kaakayaypabk..','..kbakcyyapabk..','..kbakabpaabbk..',
    '..kbbkaeeaabbk..','..ktfkabpaabtk..','..kffkbbbbbfkk..','...kkkddddkkk...',
    '....kddsdsdk....','....kdsksddk....','....kdsksdsk....','....kdsksdsk....',
    '....kssksdsk....','....ksk.kkdk....','....kdk..ksk....','...kssk..kssk...',
    '...kppk..kppk...','...kkkk..kkkk...'
  ],
  radio:[
    '...p............','...m............','...m............','...m......kk....',
    '...g......kk....','..kkk.....kmk...','.kkdkkkkkkkkkk..','.kdgdddddddddk..',
    '.kdkeeeccckyk...','.kskcccccskdk...','.kddddddddddk...','.kskkkkkkkkdk...',
    '.ksdddddddddk...','.kskkkkkkkkdk...','.ksdddddddddk...','.kskkkkkkkkdk...',
    '.ksdddddddddk...','.kkkkkkkkkkkk...'
  ]
};
export function preparePixels(scene){
  for(const [name,rows] of Object.entries(sprites)){
    if(scene.textures.exists(name))continue;
    const tile=document.createElement('canvas');tile.width=16;tile.height=rows.length;
    const ctx=tile.getContext('2d');
    rows.forEach((row,y)=>[...row].forEach((key,x)=>{
      if(palette[key]){ctx.fillStyle=palette[key];ctx.fillRect(x,y,1,1);}
    }));
    scene.textures.addCanvas(name,tile).setFilter(1);
  }
}

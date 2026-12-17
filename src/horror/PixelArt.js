// Tiny original sprites. Each row is a strip of logical pixels.
const palette={
  k:'#100f19',s:'#272336',d:'#454255',m:'#776d75',g:'#98928f',p:'#cbc5a9',
  w:'#f6ead0',f:'#df9661',t:'#925336',h:'#67333a',r:'#e04538',y:'#ffca5c',
  b:'#273c52',a:'#476884',c:'#79cfc1',e:'#cefee2',o:'#50a99a',l:'#bb8cd4',n:'#3e596c',j:'#ce9a50',z:'#f5af83',i:'#985648',u:'#69213d',v:'#a04456'
};
const legs=['...ktkkkkkktk...','...kkddddddkk...','....kdssssdkk...','....kdskksdk....','....kdskksdk....','....kdkkksdk....','...kssk..ksk....','...kssk..kssk...','..kpppk..kpppk..','..kkkkk..kkkkk..'];
const sprites={
  naya:[
    '......kkkkkk....','.....khhhihik...','....khihhhhhhk..','...khihhhkhhhhk.',
    '...khhhkkzzkhhk.','...khkkzzzzzzhk.','...khzzkzzzkzhk.','...khzzkzzzkzhk.',
    '...khizzfffzihk.','...khhizzzzhhhk.','...khhktfftkhhk.','..khhkrwwwrrkhk.',
    '..khkrvrrrvrrkk.','...krrvwvwvrrrk.','...krsvwgwvwwrk.','...krsveeevrvsk.',
    '...kwkvrtvrvkwk.','...kzkrvrvrrkzk.','...kzkrrrrrrkzk.','...kkvrvwwvrvkk.',...legs],
  sinta:[
    '......kkkkk.....','....kkoooook....','...kocccccoook..','...kccoooooook..',
    '..kcoonnnnnook..','..kookftfftfkok.','..konffkffkfkok.','..kooffkffkfkok.',
    '..kncoftfftook..','..knncoooocook..','..konnncooonok..','..konoooonnnok..',
    '..kncocoocoonk..','..kancoonnocnak.','..kaakoeeookbak.','..kbbkceeyykbak.',
    '..kbbkccopkkbbk.','..kffknnnnnkffk.','..kffkaaaabkffk.','...kkbbbaaabkk..',...legs],
  bayu:[
    '....kkkkkkk.....','...klllvvvvk....','...klvvvvvvkk...','..kwwllwwllllkk.',
    '..ksddssssskk...','..kssitfttitk...','..kstfffffffk...','..kttkkffkkfk...',
    '...ktfkffkftk...','...ktftfftftk...','....kitffttk....','....kakttkak....',
    '...kllajjalak...','..klvlavvalvlk..','..kvvlvvvvllvk..','..kvvkveevkvvk..',
    '..kddkgeegkddk..','..kffklllvkffk..','..kffkvvvvkffk..','...kkvlllvvkk...',...legs],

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

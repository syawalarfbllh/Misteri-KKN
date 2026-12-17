// Pixel art drawn once, shared by the world, bag, shortcuts and trade controls.
const inks={
  k:'#0f141b',b:'#613527',d:'#986038',c:'#c38c50',h:'#ecb66a',y:'#ffdb87',w:'#fff1c4',
  m:'#91e5d0',g:'#4fa184',v:'#295b52',s:'#839399',l:'#c2c7b6',a:'#41657a',r:'#b23e40',p:'#f67c5e',
  t:'#5e4876',i:'#b29adc',f:'#ecba6c'
};
export const keyOf=id=>'field-'+id;
function paint(ctx,id){
  const rect=(x,y,w,h,t)=>{ctx.fillStyle=inks[t];ctx.fillRect(x,y,w,h);};
  const pane=(x,y,w,h,t)=>{
    rect(x+1,y,w-2,h,'k');rect(x,y+1,w,h-2,'k');rect(x+1,y+1,w-2,h-2,t);
  };
  const run=(x,y,rows)=>rows.forEach((line,j)=>[...line].forEach((c,i)=>{
    if(inks[c])rect(x+i,y+j,1,1,c);
  }));
  if(id==='sirih'){
    run(2,1,[
      '..........kkkkkkk','........kkgggggmk','......kkggggmmgvk','.....kgggggmmggvk',
      '....kgggggmmgggvk','...kgggggmmggvgvk','..kgggvgmmggvgvvk','..kggvvmgggvvgvvk',
      '.kggvvmgggvvggvvk','.kgvvmggvvgggvvk','.kgvmgvvggggvvvk','.kgmgvgggggvvvk',
      '.kmgvgggggvvvk','.kmgvvvvvvvvk','kymkkvvvvvkk','kyk..kkkkk','kyk','kk'
    ]);
    run(13,10,['.....kkkk','...kkggmk','..kggmmvk','.kggmgvk','kgmmvvk','kmvvkk','kkkk']);
  }else if(id==='kain'||id==='perban'){
    pane(2,10,20,10,'s');rect(4,14,16,3,'l');rect(4,16,16,1,'w');
    pane(3,5,18,10,'l');rect(5,6,14,2,'w');rect(5,12,14,2,'s');
    rect(8,6,3,13,id==='kain'?'a':'r');rect(9,6,1,11,id==='kain'?'m':'p');
    if(id==='perban'){pane(11,6,11,11,'r');rect(13,10,7,3,'w');rect(15,8,3,7,'w');}
    else run(13,7,['.a.a.','a.m.a','.a.a.']);
  }else if(id==='damar'){
    run(2,2,[
      '...........kk','.........kkhyk','.......kkhhwyk','......kchhwwyhk','.....kcdhhyhhck',
      '.....kcdhyyhhck','....kcdhyyhccdk','...kchyyyyhccdk','..kchyyyhhcccdk','..khywhhhcdddbk',
      '.khywyyhccdddbk','.kchhhyhcdddbk','.kddccccdddbk','..kbbddddbbk','...kkkkkkkk'
    ]);
    run(12,12,['....kkk','...khyhk','..khywhk','.kchyyck','kchhhcdk','kccddbk','.kkkkk']);
  }else if(id==='garam'){
    pane(2,11,20,8,'d');rect(4,16,16,2,'b');rect(3,12,18,2,'h');rect(5,19,14,2,'k');
    run(3,3,['.......kkk','......kwwlk','.....kwwllk','...kkwwwwlsk','..kwwwwwllsk',
      '.kwwwwllwllsk','kwwwwwwlllsssk','kwwwwlllllssssk','kllllllsssssask']);
  }else if(id==='wedang'||id==='ruwat'){
    const drink=id==='wedang';
    pane(8,2,8,5,'c');rect(9,3,6,1,'y');pane(7,6,10,5,'l');
    pane(5,9,14,12,drink?'b':'a');rect(6,11,12,7,drink?'d':'g');
    rect(7,10,10,2,drink?'h':'m');rect(7,11,2,5,'w');rect(9,19,6,1,'s');
    run(10,12,drink?['..w..','.wyw.','wycyw','.wyw.','..w..']:['..m..','.mmm.','mwwwm','.mwm.','..m..']);
    if(drink)run(14,4,['....kgkk','..kgggk','.kmggk','kmvvk','kkk']);
  }else if(id==='pelita'){
    pane(7,1,10,8,'b');rect(9,3,6,4,'k');pane(4,6,16,4,'c');pane(5,9,14,10,'r');
    rect(7,10,10,8,'p');rect(8,13,8,5,'h');rect(10,12,4,6,'y');rect(11,10,1,3,'y');
    rect(11,14,2,4,'w');pane(4,18,16,4,'c');rect(7,19,10,1,'y');
  }else if(id==='langkah'){
    for(const [x,y] of [[2,7],[13,1]])run(x,y,[
      '.kkkkkk.','kyyhhcck','khwyyhck','kccchhck','kcmggmck','kgmggmgk','kcgmmgck','kchmgcck',
      '.khmgck.','.kcggdk.','.kcyhdk.','.kchhdk.','.kdddbk.','..kkkk..'
    ]);
  }else if(id==='rajah'){
    pane(7,1,10,5,'r');pane(4,4,16,16,'r');rect(6,6,12,12,'y');rect(7,7,10,10,'b');
    run(8,7,['...yy...','..y..y..','.y.ww.y.','y..ww..y','.y.ww.y.','..y..y..','...yy...','...yy...']);
    rect(11,19,2,3,'h');rect(10,21,4,2,'p');
  }else if(id==='besek'){
    pane(2,8,20,12,'d');rect(3,11,18,7,'c');
    for(let x=3;x<20;x+=4){rect(x,11,2,3,'h');rect(x+2,14,2,3,'d');}
    pane(1,5,22,6,'c');rect(3,6,18,1,'y');rect(10,6,4,13,'r');
    run(7,2,['.kkk..kkk.','kpppkkpppk','krprpprprk','.krrpprrk.','..kkrrkk..']);
    rect(11,10,2,5,'y');rect(10,12,4,1,'y');
  }else if(id==='tas'){
    pane(7,1,10,6,'c');rect(9,3,6,3,'k');pane(1,10,22,10,'d');pane(3,5,18,17,'d');
    rect(5,11,14,9,'c');pane(2,5,20,8,'c');rect(4,6,15,2,'h');pane(9,10,6,5,'y');
    rect(8,16,8,3,'b');rect(9,16,6,1,'h');
  }
}
export function makeArt(scene){
  for(const id of ['sirih','kain','garam','damar','perban','wedang','pelita','langkah','ruwat','rajah','besek','tas']){
    if(scene.textures.exists(keyOf(id)))continue;
    const tile=document.createElement('canvas');tile.width=tile.height=24;
    paint(tile.getContext('2d'),id);
    scene.textures.addCanvas(keyOf(id),tile).setFilter(1);
  }
}

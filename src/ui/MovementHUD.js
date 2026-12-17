export class MovementHUD {
  constructor(scene){
    this.scene=scene;this.root=scene.add.container(16,151).setScrollFactor(0).setDepth(102);
    this.bg=scene.add.rectangle(0,0,190,36,0x0e1613,.84).setOrigin(0).setStrokeStyle(1,0x526048);
    this.fill=scene.add.rectangle(9,22,172,5,0x9bb981).setOrigin(0);
    this.text=scene.add.text(9,5,'',{fontFamily:'Arial',fontSize:'11px',color:'#e3e4ca'});
    this.root.add([this.bg,this.fill,this.text]);
    this.hint=scene.add.text(0,0,'',{fontFamily:'Arial',fontSize:'14px',color:'#eedfc2',backgroundColor:'#152018',padding:{x:10,y:6},wordWrap:{width:430},align:'center'}).setOrigin(.5,0).setScrollFactor(0).setDepth(110);
    this.steps=[{test:p=>p.motionState==='walk'||p.motionState==='sprint',text:'A / D · Bergerak perlahan, lalu coba LARI dengan Shift.'},
      {test:p=>p.motionState==='sprint',text:'Shift · Lari cepat menguras stamina.'},
      {test:p=>p.motionState==='jump',text:'Spasi · Tahan untuk melompat tinggi.'},
      {test:p=>p.motionState==='crouch',text:'S / ▼ · Merunduk untuk bergerak pelan.'},
      {test:p=>p.motionState==='dodge',text:'Q · Hindar cepat saat di tanah.'},
      {test:p=>p.motionState==='crate',text:'Dekati peti, E untuk pegang; A/D untuk dorong atau tarik.'},
      {test:p=>p.motionState==='climb',text:'Dekati tangga; W/▲ untuk memanjat. E untuk lepas.'},
      {test:p=>p.motionState==='ledge',text:'Dekati tepi pijakan saat jatuh; tahan arah menuju tepi lalu ▲/Spasi untuk naik.'},
      {test:p=>p.motionState==='hidden',text:'Dekati tempat persembunyian, E untuk masuk dan keluar.'}];
    this.done=new Set();this.timer=0;this.hint.setVisible(scene.currentLevel===1);
  }
  update(dt){
    const p=this.scene.player;const c=p.controller;
    const labels={idle:'SIAP',walk:'JALAN',sprint:'LARI',crouch:'MERUNDUK',jump:'LOMPAT',fall:'JATUH',dodge:'HINDAR',hurt:'TERLUKA',climb:'PANJAT',ledge:'BERPEGANG',hidden:'SEMBUNYI',crate:'PEGANG PETI'};
    this.fill.width=172*c.stamina/100;this.fill.setFillStyle(c.stamina<24?0xc37c61:0x9bb981);
    this.text.setText('STAMINA '+Math.round(c.stamina)+'%  ·  '+(labels[p.motionState]||'SIAP'));
    if(this.scene.currentLevel!==1)return;
    for(let i=0;i<this.steps.length;i++)if(this.steps[i].test(p))this.done.add(i);
    this.timer+=dt;
    const next=this.steps.findIndex((_,i)=>!this.done.has(i));
    const {width,height}=this.scene.scale;
    this.hint.setPosition(width/2,Math.max(194,height-120));
    this.hint.setText(next<0?'Latihan mekanik selesai. Lanjutkan perjalanan ke posko.':this.steps[next].text);
    // Tutorial is guidance only, never blocks progress.
    this.hint.setVisible(next>=0?this.timer<55000:this.timer<60000);
  }
  hide(){this.hint.setVisible(false);}
}

import {hintKeys} from '../ui/Preferences.js';
export class MovementHUD {
  constructor(scene){
    this.scene=scene;this.root=scene.add.container(17,72).setScrollFactor(0).setDepth(102);
    this.bg=scene.add.rectangle(0,0,236,36,0x0e1613,0).setOrigin(0);
    this.fill=scene.add.rectangle(9,23,216,5,0x9bb981).setOrigin(0);
    this.text=scene.add.text(9,5,'',{fontFamily:'Arial',fontSize:'11px',color:'#e3e4ca'});
    this.root.add([this.bg,scene.add.rectangle(9,23,216,5,0x454342).setOrigin(0),this.fill,this.text]);
    this.hint=scene.add.text(0,0,'',{fontFamily:'Arial',fontSize:'14px',color:'#eedfc2',backgroundColor:'#152018',padding:{x:10,y:6},wordWrap:{width:364},align:'center'}).setOrigin(.5,0).setScrollFactor(0).setDepth(110);
    this.triedHide=false;
    this.timer=0;this.hint.setVisible(scene.currentLevel===1);
  }
  update(dt){
    const p=this.scene.player;const c=p.controller;
    const labels={idle:'SIAP',walk:'JALAN',sprint:'LARI',crouch:'MERUNDUK',jump:'LOMPAT',fall:'JATUH',dodge:'HINDAR',hurt:'TERLUKA',climb:'PANJAT',ledge:'BERPEGANG',hidden:'SEMBUNYI',crate:'PEGANG PETI'};
    this.fill.width=216*c.stamina/100;this.fill.setFillStyle(c.stamina<24?0xc37c61:0x9bb981);
    this.text.setText('STAMINA '+Math.round(c.stamina)+'%  ·  '+(labels[p.motionState]||'SIAP'));
    if(this.scene.currentLevel!==1)return;
    if(p.hidden)this.triedHide=true;
    this.timer+=dt;

    const {width,height}=this.scene.scale;
    this.hint.setPosition(width/2,Math.max(194,height-75));
    const touch=this.scene.touchControls.enabled;
    let tip=touch?'Gunakan tombol arah. Tahan LOMPAT untuk melompat tinggi.':'A / D untuk berjalan. Tahan Spasi untuk lompat tinggi.';
    if(p.x>155)tip=touch?'AKSI untuk memegang peti, lalu gunakan arah.':'Tekan E untuk mendorong peti atau lompat melewatinya.';
    if(p.x>292)tip=touch?'Naik tangga dengan ▲. Cari catatan di jalur atas.':'Naiki tangga dengan W. Cari catatan di jalur atas.';
    if(p.x>560)tip=this.triedHide?'Buka peta untuk membaca kembali catatan.':'Pondok bermata hijau adalah tempat bersembunyi.';
    if(p.x>800)tip=touch?'Tahan ▶ dan LOMPAT sebelum patok jingga.':'Tahan D dan Spasi sebelum patok jingga.';
    if(this.scene.quest?.target==='dimas'&&p.x<260)tip=touch?'Dekati Dimas di dekat peti dan ketuk AKSI.':'Dekati Dimas di dekat peti lalu tekan E.';
    if(this.scene.quest?.target==='goal'&&p.x<190)tip='Bicara lagi dengan Dimas untuk menyelidiki jam gardu.';
    this.hint.setText(hintKeys(tip));
    // Tutorial is guidance only, never blocks progress.
    this.hint.setVisible(this.timer<32000 && !this.scene.interaction.prompt.visible && !p.isDead && p.x<1060 && !this.scene.exploration?.toast.visible);
  }
  hide(){this.hint.setVisible(false);}
}

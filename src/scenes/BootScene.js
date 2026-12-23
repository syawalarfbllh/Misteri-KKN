import {SKINS} from "../utils/SkinManager.js";
import Phaser from "../../vendor/phaser-adapter.js";
const bgDesaUrl = "./assets/world/desa.png";
const bgHutanUrl = "./assets/world/hutan.png";
const bgMistisUrl = "./assets/world/candi.png";
const bgOutpostUrl = "./assets/background/Moonlit KKN Village Outpost.png";
const characterUrl = "./assets/karakter/CHARACTER.jpg";
const playerAnimUrl = "./assets/karakter/animasi_loncat.jpeg";
const ghostUrl = "./assets/karakter/GHOST.png";
const coinUrl = "./assets/object/COIN.png";
const jamuUrl = "./assets/object/JAMU.png";
const sinkholeUrl = "./assets/environment/Moonlit Pixel-Art Sinkhole.png";
const poskoUrl = "./assets/environment/posko kkn.png";
const pijakanUrl = "./assets/environment/pijakan.png";
const coverUrl = "./assets/art/sampul.webp";

/**
 * BootScene:
 * Memuat semua aset untuk 3 Level game Misteri KKN:
 * - Level 1: Latar Desa (desa.png)
 * - Level 2: Latar Hutan Angker (hutan.png)
 * - Level 3: Latar Dunia Mistis (candi.png)
 * - Entitas & Objek: Karakter, Hantu, Koin, Jamu, Posko, dan Pijakan Resmi (pijakan.png)
 */
// Eight whole-body poses on each 4 × 2 sheet. World physics uses the separate,
// invisible player body. All visible feet use the same point in texture space.
const sheets={
 student:[[102,13,287,501],[43,28,336,490],[93,33,313,494],[69,31,316,495],[41,33,380,494],[100,35,311,489],[34,23,315,373],[32,114,339,468]],
 shadow:[[68,16,309,493],[29,40,350,478],[44,46,320,489],[41,38,336,489],[26,43,370,474],[54,43,322,480],[21,31,352,387],[26,110,341,479]],
 blood:[[62,8,312,486],[35,17,331,471],[85,13,309,478],[67,13,320,477],[34,19,365,465],[57,15,307,471],[31,9,348,377],[27,83,344,465]]
};
const jacket={
 default:[[8,16,37],[30,54,92],[76,107,154]],
 ui:[[115,65,9],[255,202,16],[255,238,113]],
 itb:[[7,41,56],[8,122,147],[70,189,201]],
 ugm:[[79,49,32],[200,170,127],[254,229,195]],
 unpad:[[8,11,34],[35,45,94],[79,101,171]]
};
// The cobalt fabric is authored as the palette mask. Preserve ink outlines,
// sleeve highlights, white cuffs, tie, and brass buttons across every pose.
function tailor(ctx,id){
 const {width,height}=ctx.canvas,im=ctx.getImageData(0,0,width,height),p=im.data;
 const [dark,mid,bright]=jacket[id];
 for(let i=0;i<p.length;i+=4){
   const r=p[i],g=p[i+1],b=p[i+2];
   if(!p[i+3]||b<12||b<=r*1.45||b<=g*1.27)continue;
   const v=(b-45)/120,amount=Math.min(1,Math.max(0,(b-12)/36));
   const f=Math.min(1,Math.max(0,v)),h=Math.max(0,Math.min(1,(v-1)*2.1));
   for(let j=0;j<3;j++){
     const tone=dark[j]*(1-f)+mid[j]*(f-h)+bright[j]*h;
     p[i+j]=Math.max(0,tone*amount);
   }
 }
 ctx.putImageData(im,0,0);
}
// Pocket coordinates in each original cell. Covered pockets stay covered.
const pocket=[[235,222,25,32,0],[246,224,20,26,.34],[245,226,17,23,.49],
 [249,224,17,22,.38],null,[237,225,16,21,.52],[231,193,16,20,.44],[249,296,17,19,.67]];
function badge(ctx,logo,id,pose){
 if(!pocket[pose])return;
 const [x,y,w,h,a]=pocket[pose];
 ctx.save();ctx.translate(x,y);ctx.rotate(a);
 if(id==='default'){
  ctx.fillStyle='#eeeef0';ctx.fillRect(-w/2-1,-h/2-1,w+2,h+2);
  ctx.drawImage(logo,-w*.49,-h*.41,w*.98,h*.82);
 }else{
  if(id==='ui'){
   ctx.fillStyle='#152958';ctx.beginPath();ctx.ellipse(0,0,w*.57,h*.55,0,0,Math.PI*2);ctx.fill();
  }
  ctx.drawImage(logo,-w/2,-h/2,w,h);
 }
 ctx.restore();
}
function makeSkins(scene){
 const textures=scene.textures,poseKeys=['stand','run_1','run_2','run_3','run_4','run_5','jump','land'];
 const logo=id=>textures.get('logo_'+id).getSourceImage();
 for(const skin of SKINS){
  const id=skin.id,sheet=skin.special?id:'student',src=textures.get('atlas_'+sheet).getSourceImage();
  sheets[sheet].forEach(([x,y,r,b],i)=>{
   const w=r-x,h=b-y;
   const el=document.createElement('canvas');el.width=320;el.height=400;
   const ctx=el.getContext('2d',{willReadFrequently:true});
   const height=[378,356,362,360,354,362,281,292][i];
   const scale=Math.min(height/h,306/w);
   const mx=160-scale*(r+x)/2,my=(i===6?338:384)-b*scale;
   ctx.imageSmoothingQuality='high';
   ctx.save();ctx.translate(mx,my);ctx.scale(scale,scale);
   ctx.drawImage(src,(i%4)*384+x-2,(i>>2)*512+y-2,w+4,h+4,x-2,y-2,w+4,h+4);
   if(!skin.special){
    tailor(ctx,id);badge(ctx,logo(id),id,i);
   }
   ctx.restore();textures.addCanvas('skin_'+id+'_'+poseKeys[i],el);
   if(skin.special&&i===0){
    const icon=document.createElement('canvas');icon.width=icon.height=160;
    const c=icon.getContext('2d');
    c.beginPath();c.arc(80,80,80,0,Math.PI*2);c.clip();
    c.fillStyle=id==='shadow'?'#164353':'#612832';c.fillRect(0,0,160,160);
    c.drawImage(el,id==='shadow'?90:78,0,177,177,0,0,160,160);
    textures.addCanvas('crest_'+id,icon);
   }
  });
 }
 for(const name in sheets)textures.remove('atlas_'+name);
}

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    const { width, height } = this.scale;
    const W = width, H = height;

    // ---- Latar: Cover.jpeg menutupi seluruh layar (cover-fit) ----
    // Gambar hanya ditambahkan SETELAH file selesai dimuat agar tidak
    // muncul placeholder '?' di frame-frame pertama.
    let coverImgRef = null;
    const showCover = () => {
      if (coverImgRef) return;
      const src = this.textures.get('boot_cover').getSourceImage();
      const img = this.add.image(W / 2, H / 2, 'boot_cover').setDepth(-1);
      const scale = Math.max(W / src.width, H / src.height);
      img.setScale(scale);
      coverImgRef = img;
    };
    this.load.once('filecomplete-image-boot_cover', showCover);

    // ---- Lapisan gelap agar teks terbaca ----
    this.add.rectangle(W / 2, H / 2, W, H, 0x05070a, 0.62);

    // ---- Palet konsisten dengan TitleScene (parchment & emas pudar) ----
    const C = { text: '#d8d0ba', dim: '#dbcdaa', accent: '#e3c87f' };
    const serif = 'Georgia, "Times New Roman", serif';

    // ---- Judul game ----
    this.add.text(W / 2, H * 0.34, 'SEBUAH PETUALANGAN DARI INDONESIA', {
      fontFamily: serif, fontSize: '14px', color: C.dim, letterSpacing: 4
    }).setOrigin(0.5);

    this.add.text(W / 2, H * 0.43, 'MISTERI KKN', {
      fontFamily: serif, fontSize: Math.min(64, W * 0.09) + 'px',
      fontStyle: 'bold', color: C.text,
      stroke: '#000000', strokeThickness: 5,
      shadow: { offsetX: 3, offsetY: 4, color: '#000000', fill: true }
    }).setOrigin(0.5);

    this.add.text(W / 2, H * 0.52, 'PANGGILAN KEENAM', {
      fontFamily: serif, fontSize: '13px', color: C.dim, letterSpacing: 3
    }).setOrigin(0.5);

    // ---- Progress bar ----
    const barW = Math.min(420, W * 0.6);
    const barH = 10;
    const barX = W / 2 - barW / 2;
    const barY = H * 0.68;
    const frame = this.add.graphics();
    frame.fillStyle(0x000000, 0.55);
    frame.fillRect(barX - 3, barY - 3, barW + 6, barH + 6);
    frame.lineStyle(1, 0xb39b62, 0.9);
    frame.strokeRect(barX - 3, barY - 3, barW + 6, barH + 6);
    this.barFill = this.add.graphics();

    // ---- Label progres + tips berputar ----
    this.loadingText = this.add.text(W / 2, barY + 34, 'MEMUAT ASET PERMAINAN...', {
      fontFamily: serif, fontSize: '15px', color: C.text, letterSpacing: 2
    }).setOrigin(0.5);

    const TIPS = [
      'Ikuti penanda emas untuk melanjutkan cerita.',
      'Jamu Tolak Bala melindungi sementara.',
      'Klik/tekan layar untuk mengaktifkan suara.',
      'Ketuk misi untuk melihat urutan langkah.'
    ];
    const tip = Phaser.Utils.Array.GetRandom(TIPS);
    this.add.text(W / 2, H * 0.86, tip, {
      fontFamily: serif, fontSize: '16px', color: C.text, fontStyle: 'italic'
    }).setOrigin(0.5);

    // ---- Update progress bar setiap file selesai ----
    this.load.on('progress', (v) => {
      this.barFill.clear();
      this.barFill.fillStyle(0xe3c87f, 1);
      this.barFill.fillRect(barX, barY, Math.max(2, barW * v), barH);
      this.loadingText.setText(v < 1
        ? 'MEMUAT ASET... ' + Math.round(v * 100) + '%'
        : 'HAMPIR SIAP...');
    });

    this.load.on('complete', () => {
      this.loadingText.setText('MEMUAT SELESAI');
      this.barFill.clear();
      this.barFill.fillStyle(0xe3c87f, 1);
      this.barFill.fillRect(barX, barY, barW, barH);
    });

    // ---- 1. Muat cover dulu (agar langsung tampil di frame ini) ----
    this.load.image('boot_cover', coverUrl);
    this.load.image('warga',"./assets/art/warga.webp");
    this.load.image('kampung',"./assets/art/kampung.webp");
    this.load.image('siaran',"./assets/art/siaran.webp");
    this.load.image('epilog',"./assets/art/epilog.webp");
    this.load.image('prolog',"./assets/art/prolog.webp");

    // 2. Background untuk 3 Level & Outpost
    this.load.image('bg_level_1', bgDesaUrl);   // Level 1: Suasana Desa KKN
    this.load.image('bg_level_2', bgHutanUrl);  // Level 2: Hutan Angker & Gaib
    this.load.image('bg_level_3', bgMistisUrl); // Level 3: Dunia Mistis Menuju Posko
    this.load.image('bg_outpost', bgOutpostUrl); // Pemandangan Posko KKN Desa Malam

    // 3. Karakter Utama
    this.load.image('character_raw', characterUrl);
    // Sprite sheet animasi: 6 pose (jalan A/B/C/D + mendarat + lompat)
    this.load.image('player_anim_raw', playerAnimUrl);
    this.load.image('atlas_student',"./assets/art/almamater.webp");
    this.load.image('atlas_shadow',"./assets/art/penunggu-malam.webp");
    this.load.image('atlas_blood',"./assets/art/penari-ritual.webp");
    this.load.image('logo_default',"./assets/kampus/nf.png");
    this.load.image('logo_ui',"./assets/kampus/ui.png");
    this.load.image('logo_itb',"./assets/kampus/itb.png");
    this.load.image('logo_ugm',"./assets/kampus/ugm.png");
    this.load.image('logo_unpad',"./assets/kampus/unpad.png");

    // 4. Karakter Hantu / Musuh
    this.load.image('ghost_raw', ghostUrl);

    // 5. Objek Koleksi (Koin & Jamu)
    this.load.image('coin_raw', coinUrl);
    this.load.image('jamu_raw', jamuUrl);

    // 6. Rintangan Lubang / Jurang (Sinkhole)
    this.load.image('sinkhole', sinkholeUrl);

    // 7. Posko KKN (Tujuan Akhir)
    this.load.image('posko_raw', poskoUrl);

    // 8. Pijakan Resmi Lingkungan
    this.load.image('pijakan_raw', pijakanUrl);

  }

  create() {
    // Ekstraksi transparansi untuk seluruh entitas dan objek
    this.processAllTextures();
    const broadcast=this.textures.get('siaran');
    ['rekam','pintu','selamat'].forEach((id,i)=>broadcast.add(id,0,0,[2,419,838][i],1254,412));
    broadcast.add('jendela',0,148,838,905,412);
    const people=this.textures.get('kampung');
    const crops=[[7,10,620,614],[760,40,351,574],[143,637,369,611],[756,652,337,596]];
    ['warung','wiryo','laras','sari'].forEach((id,i)=>{
      this.textures.get('warga').add(id,0,2+(i%2)*627,2+Math.floor(i/2)*627,622,622);
      people.add(id,0,...crops[i]);
    });
    const endArt=this.textures.get('epilog');
    ['gate','home','empty','alone','rope','together'].forEach((name,i)=>{
      endArt.add(name,0,(i%3)*512+3,Math.floor(i/3)*512+3,506,506);
    });
    const art=this.textures.get('prolog');
    const im=art.getSourceImage(),kx=im.width/1254,ky=im.height/1254;
    const frame=(name,x,y,w,h)=>art.add(name,0,Math.round(x*kx),Math.round(y*ky),Math.round(w*kx),Math.round(h*ky));
    [1,418,838].forEach((y,i)=>frame('scene'+i,0,y,1254,412));
    frame('naya',62,425,370,370);
    frame('dimas',332,95,240,240);
    frame('sinta',535,111,180,180);
    frame('bayu',705,115,173,173);
    frame('rangga',94,7,310,310);

    // Masuk ke Tampilan Pembuka (Opening Screen)
    this.scene.start('TitleScene');
  }

  processAllTextures() {
    // 1. Karakter Mahasiswa
    this.extractTransparentTexture('character_raw', 'player', {
      cropX: 180,
      cropY: 20,
      cropW: 430,
      cropH: 810,
      isBg: (r, g, b) => r >= 235 && g >= 235 && b >= 235
    });

    // 1b. Frame animasi karakter dari sprite sheet grid 6x2 (12 pose).
    // PENTING: sheet punya DUA baris (gap putih di y≈384-402) — crop wajib
    // satu sel saja, jika tidak dua karakter bertumpuk ikut terbawa.
    // Baris 2 (y 396-764) = siklus lari 6 frame;
    // Baris 1 kolom 5 (melayang) = pose lompat; kolom 3 (jongkok) = mendarat.
    const frameDefs = [
      // Siklus lari — baris 2, kolom 1..6
      { key: 'player_run_1', cropX: 32, cropY: 396, cropW: 172, cropH: 368 },
      { key: 'player_run_2', cropX: 268, cropY: 396, cropW: 168, cropH: 368 },
      { key: 'player_run_3', cropX: 500, cropY: 396, cropW: 168, cropH: 368 },
      { key: 'player_run_4', cropX: 724, cropY: 396, cropW: 172, cropH: 368 },
      { key: 'player_run_5', cropX: 948, cropY: 396, cropW: 172, cropH: 368 },
      { key: 'player_run_6', cropX: 1172, cropY: 396, cropW: 168, cropH: 368 },
      // Pose lompat — baris 1 kolom 5 (telapak melayang 37px dari tanah)
      { key: 'player_jump', cropX: 948, cropY: 24, cropW: 172, cropH: 368 },
      // Pose mendarat — baris 1 kolom 3 (kepala turun 33px = jongkok)
      { key: 'player_land', cropX: 500, cropY: 24, cropW: 168, cropH: 368 }
    ];
    frameDefs.forEach(f => {
      this.extractTransparentTexture('player_anim_raw', f.key, {
        cropX: f.cropX,
        cropY: f.cropY,
        cropW: f.cropW,
        cropH: f.cropH,
        isBg: (r, g, b) => r >= 235 && g >= 235 && b >= 235
      });
    });

    makeSkins(this);

    // 2. Hantu Kuntilanak
    this.extractTransparentTexture('ghost_raw', 'ghost', {
      cropX: 300,
      cropY: 40,
      cropW: 580,
      cropH: 1190,
      isBg: (r, g, b) => r >= 235 && g >= 235 && b >= 235
    });

    // 3. Koin Emas
    this.extractTransparentTexture('coin_raw', 'coin', {
      cropX: 340,
      cropY: 180,
      cropW: 820,
      cropH: 680,
      isBg: (r, g, b) => r >= 235 && g >= 235 && b >= 235
    });

    // 4. Botol Jamu
    this.extractTransparentTexture('jamu_raw', 'jamu', {
      cropX: 250,
      cropY: 160,
      cropW: 690,
      cropH: 930,
      isBg: (r, g, b) => r >= 235 && g >= 235 && b >= 235
    });

    // Small world icons share high-quality reductions. The originals still
    // serve the shop and epilogue. Gameplay uses the same display dimensions.
    for(const [key,w,h] of [['coin',54,48],['jamu',60,78]]){
      const tile=document.createElement('canvas');tile.width=w;tile.height=h;
      const c=tile.getContext('2d');c.imageSmoothingQuality='high';
      c.drawImage(this.textures.get(key).getSourceImage(),0,0,w,h);
      this.textures.addCanvas('field-'+key,tile);
    }

    // 5. Posko KKN
    const poskoRaw = this.textures.get('posko_raw').getSourceImage();
    if (poskoRaw) {
      this.extractTransparentTexture('posko_raw', 'posko', {
        cropX: 0,
        cropY: 0,
        cropW: poskoRaw.width,
        cropH: poskoRaw.height,
        isBg: (r, g, b) => r >= 200 && g >= 200 && b >= 200 && Math.abs(r - g) <= 18 && Math.abs(g - b) <= 18
      });
    }

    // 6. Pijakan Lingkungan (Crop presisi 536x200 dari area aktif pijakan.png)
    const rawPijakan = this.textures.get('pijakan_raw').getSourceImage();
    if (rawPijakan) {
      const canvas = document.createElement('canvas');
      canvas.width = 536;
      canvas.height = 200;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(rawPijakan, 70, 72, 536, 200, 0, 0, 536, 200);

      if (this.textures.exists('pijakan')) {
        this.textures.remove('pijakan');
      }
      this.textures.addCanvas('pijakan', canvas);
    }

    // 7. Hati Nyawa (digambar prosedural — gaya RPG klasik)
    this.createHeartTexture();
    // All cropped sprites have their own backing canvas. Release the source sheets.
    for(const key of ["character_raw","player_anim_raw","ghost_raw","coin_raw","jamu_raw","posko_raw","pijakan_raw"])
      if(this.textures.exists(key))this.textures.remove(key);
  }

  /**
   * Menggambar ikon hati pixel-classic ke tekstur 'hati' (32x30).
   * Bentuk hati simetris dengan outline gelap & kilau kecil,
   * sesuai ikon nyawa pada RPG pada umumnya.
   */
  createHeartTexture() {
    const size = 32;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    const cx = size / 2;
    const topY = 8;
    const bottomY = 27;

    // Bentuk hati: dua lengkung atas + segitiga bawah
    ctx.beginPath();
    ctx.moveTo(cx, bottomY);
    ctx.bezierCurveTo(cx - 16, topY + 8, cx - 12, topY - 4, cx, topY + 5);
    ctx.bezierCurveTo(cx + 12, topY - 4, cx + 16, topY + 8, cx, bottomY);
    ctx.closePath();

    // Isi merah tua khas nyawa RPG
    const grad = ctx.createLinearGradient(0, 4, 0, 28);
    grad.addColorStop(0, '#d8434e');
    grad.addColorStop(1, '#8f1f2b');
    ctx.fillStyle = grad;
    ctx.fill();

    // Outline gelap
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#2b0a0e';
    ctx.stroke();

    // Kilau kecil di lobus kiri atas
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.ellipse(cx - 6, 12, 2.6, 1.8, -0.5, 0, Math.PI * 2);
    ctx.fill();

    if (this.textures.exists('hati')) {
      this.textures.remove('hati');
    }
    this.textures.addCanvas('hati', canvas);
  }

  extractTransparentTexture(sourceKey, targetKey, { cropX, cropY, cropW, cropH, isBg }) {
    const rawImage = this.textures.get(sourceKey).getSourceImage();
    if (!rawImage) return;

    const canvas = document.createElement('canvas');
    canvas.width = cropW;
    canvas.height = cropH;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(rawImage, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);

    const imgData = ctx.getImageData(0, 0, cropW, cropH);
    const data = imgData.data;

    const totalPixels = cropW * cropH;
    const visited = new Uint8Array(totalPixels);
    const queue = new Int32Array(totalPixels);
    let head = 0;
    let tail = 0;

    // Masukkan piksel tepian luar jika memenuhi kriteria background
    const checkAndPush = (x, y) => {
      const idx = y * cropW + x;
      if (!visited[idx]) {
        visited[idx] = 1;
        const pIdx = idx * 4;
        if (isBg(data[pIdx], data[pIdx + 1], data[pIdx + 2])) {
          queue[tail++] = idx;
        }
      }
    };

    for (let x = 0; x < cropW; x++) {
      checkAndPush(x, 0);
      checkAndPush(x, cropH - 1);
    }
    for (let y = 1; y < cropH - 1; y++) {
      checkAndPush(0, y);
      checkAndPush(cropW - 1, y);
    }

    // BFS Flood Fill ultra-cepat
    while (head < tail) {
      const idx = queue[head++];
      data[idx * 4 + 3] = 0; // Ubah alfa piksel background menjadi 0

      const cx = idx % cropW;
      const cy = (idx / cropW) | 0;

      if (cx > 0) checkAndPush(cx - 1, cy);
      if (cx < cropW - 1) checkAndPush(cx + 1, cy);
      if (cy > 0) checkAndPush(cx, cy - 1);
      if (cy < cropH - 1) checkAndPush(cx, cy + 1);
    }

    ctx.putImageData(imgData, 0, 0);

    if (this.textures.exists(targetKey)) {
      this.textures.remove(targetKey);
    }
    this.textures.addCanvas(targetKey, canvas);
  }
}

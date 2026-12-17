import Phaser from 'phaser';
const bgDesaUrl = new URL('../../assets/background/latar level 3.png', import.meta.url).href;
const bgHutanUrl = new URL('../../assets/background/latar level 1.png', import.meta.url).href;
const bgMistisUrl = new URL('../../assets/background/latar level 2.png', import.meta.url).href;
const bgOutpostUrl = new URL('../../assets/background/Moonlit KKN Village Outpost.png', import.meta.url).href;
const characterUrl = new URL('../../assets/karakter/CHARACTER.jpg', import.meta.url).href;
const playerAnimUrl = new URL('../../assets/karakter/animasi_loncat.jpeg', import.meta.url).href;
const skin1Url = new URL('../../assets/karakter/skin-1.jpeg', import.meta.url).href;
const skin2Url = new URL('../../assets/karakter/skin-2.jpeg', import.meta.url).href;
const ghostUrl = new URL('../../assets/karakter/GHOST.png', import.meta.url).href;
const coinUrl = new URL('../../assets/object/COIN.png', import.meta.url).href;
const jamuUrl = new URL('../../assets/object/JAMU.png', import.meta.url).href;
const sinkholeUrl = new URL('../../assets/environment/Moonlit Pixel-Art Sinkhole.png', import.meta.url).href;
const poskoUrl = new URL('../../assets/environment/posko kkn.png', import.meta.url).href;
const pijakanUrl = new URL('../../assets/environment/pijakan.png', import.meta.url).href;
const coverUrl = new URL('../../assets/environment/Cover.jpeg', import.meta.url).href;
const audioOpeningUrl = new URL('../../assets/audio/Opening.mp3', import.meta.url).href;
const audioLevel1Url = new URL('../../assets/audio/Level 1.mp3', import.meta.url).href;
const audioLevel2Url = new URL('../../assets/audio/Level 2.mp3', import.meta.url).href;
const audioLevel3Url = new URL('../../assets/audio/Level 3.m4a', import.meta.url).href;

/**
 * BootScene:
 * Memuat semua aset untuk 3 Level game Misteri KKN:
 * - Level 1: Latar Desa (latar level 3.png)
 * - Level 2: Latar Hutan Angker (latar level 1.png)
 * - Level 3: Latar Dunia Mistis (latar level 2.png)
 * - Entitas & Objek: Karakter, Hantu, Koin, Jamu, Posko, dan Pijakan Resmi (pijakan.png)
 * - Audio: Opening, Level 1, Level 2, Level 3
 */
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
    const C = { text: '#d8d0ba', dim: '#8a8574', accent: '#e3c87f' };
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

    this.add.text(W / 2, H * 0.52, 'TEROR MAHASISWA DI BATAS DESA KERAMAT', {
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
      'Waspada jangan-jangan itu kuntilanak...',
      'Jamu Tolak Bala melindungi sementara.',
      'Klik/tekan layar untuk mengaktifkan suara.',
      'Posko KKN adalah tujuan akhir - jangan tersesat.'
    ];
    const tip = Phaser.Utils.Array.GetRandom(TIPS);
    this.add.text(W / 2, H * 0.86, tip, {
      fontFamily: serif, fontSize: '12px', color: C.dim, fontStyle: 'italic'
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

    // 2. Background untuk 3 Level & Outpost
    this.load.image('bg_level_1', bgDesaUrl);   // Level 1: Suasana Desa KKN
    this.load.image('bg_level_2', bgHutanUrl);  // Level 2: Hutan Angker & Gaib
    this.load.image('bg_level_3', bgMistisUrl); // Level 3: Dunia Mistis Menuju Posko
    this.load.image('bg_outpost', bgOutpostUrl); // Pemandangan Posko KKN Desa Malam

    // 3. Karakter Utama
    this.load.image('character_raw', characterUrl);
    // Sprite sheet animasi: 6 pose (jalan A/B/C/D + mendarat + lompat)
    this.load.image('player_anim_raw', playerAnimUrl);
    // Sprite sheet skin beli-able (satu baris, 6 figur per sheet)
    this.load.image('skin_shadow_raw', skin1Url);
    this.load.image('skin_blood_raw', skin2Url);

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

    // 9. Musik Latar Asli (BGM dari assets/audio)
    this.load.audio('bgm_opening', audioOpeningUrl);
    this.load.audio('bgm_level_1', audioLevel1Url);
    this.load.audio('bgm_level_2', audioLevel2Url);
    this.load.audio('bgm_level_3', audioLevel3Url);
  }

  create() {
    // Ekstraksi transparansi untuk seluruh entitas dan objek
    this.processAllTextures();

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

    // 1c. Frame animasi SKIN — sheet grid 6x2, crop WAJIB satu sel baris-atas
    // (gap antar baris: skin-1 y≈430-462, skin-2 y≈436-464), jika tidak dua
    // karakter bertumpuk ikut terbawa. Figur baris-atas ~380px, semua kaki
    // sejajar di garis dasar ~430. Pose: F3 jongkok = mendarat,
    // F5 telapak melayang = lompat (urutan sama dengan sheet utama).
    const SKIN_SHEETS = [
      {
        raw: 'skin_shadow_raw', prefix: 'skin_shadow_',
        // skin-1: baris-atas y 48-430, gap kolom di 236/500/768/1028/1292
        frames: [
          { key: 'stand', cropX: 36, cropY: 40, cropW: 200, cropH: 400 },
          { key: 'run_1', cropX: 312, cropY: 40, cropW: 188, cropH: 400 },
          { key: 'run_2', cropX: 572, cropY: 40, cropW: 196, cropH: 400 },
          { key: 'run_3', cropX: 836, cropY: 40, cropW: 192, cropH: 400 },
          { key: 'run_4', cropX: 1096, cropY: 40, cropW: 196, cropH: 400 },
          { key: 'run_5', cropX: 1360, cropY: 40, cropW: 192, cropH: 400 },
          { key: 'land', cropX: 572, cropY: 40, cropW: 196, cropH: 400 },  // F3 jongkok
          { key: 'jump', cropX: 1096, cropY: 40, cropW: 196, cropH: 400 }  // F5 melayang
        ]
      },
      {
        raw: 'skin_blood_raw', prefix: 'skin_blood_',
        // skin-2: baris-atas y 50-436, gap kolom di 232/504/776/1032/1300
        frames: [
          { key: 'stand', cropX: 40, cropY: 44, cropW: 192, cropH: 404 },
          { key: 'run_1', cropX: 312, cropY: 44, cropW: 192, cropH: 404 },
          { key: 'run_2', cropX: 576, cropY: 44, cropW: 200, cropH: 404 },
          { key: 'run_3', cropX: 840, cropY: 44, cropW: 192, cropH: 404 },
          { key: 'run_4', cropX: 1096, cropY: 44, cropW: 204, cropH: 404 },
          { key: 'run_5', cropX: 1368, cropY: 44, cropW: 188, cropH: 404 },
          { key: 'land', cropX: 576, cropY: 44, cropW: 200, cropH: 404 },  // F3 jongkok
          { key: 'jump', cropX: 1096, cropY: 44, cropW: 204, cropH: 404 }  // F5 melayang
        ]
      }
    ];
    SKIN_SHEETS.forEach(sh => {
      sh.frames.forEach(f => {
        this.extractTransparentTexture(sh.raw, sh.prefix + f.key, {
          cropX: f.cropX,
          cropY: f.cropY,
          cropW: f.cropW,
          cropH: f.cropH,
          isBg: (r, g, b) => r >= 235 && g >= 235 && b >= 235
        });
      });
    });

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

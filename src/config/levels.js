// ============================================================
// FILE: src/config/levels.js
// Sumber kebenaran (source of truth) konfigurasi 3 Level
// game Misteri KKN. Dipakai oleh GameScene & Level Editor.
// File ini juga bisa di-generate ulang otomatis oleh Level
// Editor melalui tombol "Export Kode".
//
// Dunia 4860px (3 panel latar): rute lebih panjang, lebih banyak
// hantu, dan titik aman (checkpoint) di sepanjang perjalanan.
// ============================================================

// Tipe dekorasi jurang default per level (dipakai saat chasms
// diturunkan otomatis dari celah antar segmen tanah)
export const CHASM_DEFAULT_TYPES = {
  1: 'bridge_collapse', // Jembatan bambu runtuh (Desa)
  2: 'cliff_fracture',  // Tebing retak (Hutan Angker)
  3: 'temple_ruin'      // Retakan ubin candi (Dunia Mistis)
};

export const LEVEL_CONFIGS = {
  1: {
    title: 'LEVEL 1 • DESA KKN (SORE)',
    bgKey: 'bg_level_1',
    description: 'Selamat datang di desa KKN. Kumpulkan perbekalan sebelum malam tiba.',
    ambientColor: 0xfffcf5,
    groundY: 373,
    spawnPoint: { x: 100, y: 320 },
    grounds: [
      // Jalur desa bertingkat mengikuti teras gubuk dan tanggul sawah
      { start: 0, end: 450, y: 368 },
      { start: 450, end: 920, y: 373 },
      { start: 1030, end: 1450, y: 373 },
      { start: 1450, end: 1900, y: 368 },
      { start: 2020, end: 2700, y: 373 },
      { start: 2700, end: 2980, y: 370 },
      // Perpanjangan rute: sawah pinggir & gang kampung menuju posko
      { start: 3100, end: 3620, y: 373 },
      { start: 3620, end: 4180, y: 368 },
      { start: 4180, end: 4860, y: 370 }
    ],
    chasms: [
      { left: 920, right: 1030, leftY: 373, rightY: 373, type: 'bridge_collapse' }, // Celah jembatan bambu runtuh
      { left: 1900, right: 2020, leftY: 368, rightY: 373, type: 'bridge_collapse' },
      { left: 2980, right: 3100, leftY: 370, rightY: 373, type: 'bridge_collapse' } // Jembatan sawah putus
    ],
    platforms: [
      { x: 420, y: 285, w: 100, h: 28 },
      { x: 720, y: 285, w: 100, h: 28 },
      { x: 1380, y: 285, w: 100, h: 28 },
      { x: 1620, y: 285, w: 100, h: 28 },
      { x: 2260, y: 285, w: 100, h: 28 },
      { x: 2650, y: 285, w: 100, h: 28 },
      { x: 3200, y: 285, w: 100, h: 28 },
      { x: 4300, y: 285, w: 100, h: 28 }
    ],
    ghosts: [
      { x: 1450, y: 320, patrol: 140, speed: 42 },
      { x: 2500, y: 320, patrol: 150, speed: 45 },
      { x: 1150, y: 320, patrol: 130, speed: 40 },
      { x: 3400, y: 320, patrol: 170, speed: 46 },
      { x: 4400, y: 320, patrol: 180, speed: 50 }
    ],
    coins: [
      { x: 240, y: 340 },
      { x: 420, y: 245 },
      { x: 600, y: 345 },
      { x: 720, y: 245 },
      { x: 1200, y: 345 },
      { x: 1380, y: 245 },
      { x: 1620, y: 245 },
      { x: 1780, y: 340 },
      { x: 2260, y: 245 },
      { x: 2400, y: 345 },
      { x: 2820, y: 342 },
      { x: 3350, y: 345 },
      { x: 3600, y: 345 },
      { x: 4450, y: 345 },
      { x: 3200, y: 245 },
      { x: 4300, y: 245 }
    ],
    jamus: [
      { x: 420, y: 195 },
      { x: 1620, y: 195 },
      { x: 2650, y: 195 },
      { x: 3200, y: 195 },
      { x: 4300, y: 195 }
    ],
    // Titik aman: aktif saat disentuh, respawn di bendera terakhir
    checkpoints: [
      { x: 1180, y: 373 },
      { x: 2140, y: 368 },
      { x: 3220, y: 370 }
    ],
    goalX: 4670,
    goalY: 370
  },
  2: {
    title: 'LEVEL 2 • HUTAN ANGKER (MALAM)',
    bgKey: 'bg_level_2',
    description: 'Malam tiba di hutan berkabut. Waspadai jurang gelap & gangguan gaib.',
    ambientColor: 0xd8e6f8,
    groundY: 368,
    spawnPoint: { x: 100, y: 315 },
    grounds: [
      // Jalur hutan mengikuti kontur bukit, bebatuan, dan akar beringin
      { start: 0, end: 350, y: 365 },
      { start: 350, end: 780, y: 352 },     // Gundukan batu dan bukit hutan
      { start: 905, end: 1350, y: 372 },
      { start: 1350, end: 1700, y: 356 },   // Punggung akar beringin
      { start: 1835, end: 2200, y: 376 },   // Lembah hutan berkabut
      { start: 2200, end: 2500, y: 356 },   // Tebing batu menuju posko
      { start: 2630, end: 3130, y: 368 },
      // Perpanjangan rute: lumpurqa gelap & punggungan batu
      { start: 3260, end: 3890, y: 372 },
      { start: 4020, end: 4460, y: 356 },
      { start: 4460, end: 4860, y: 368 }
    ],
    chasms: [
      { left: 780, right: 905, leftY: 352, rightY: 372, type: 'cliff_fracture' },
      { left: 1700, right: 1835, leftY: 356, rightY: 376, type: 'cliff_fracture' },
      { left: 2500, right: 2630, leftY: 356, rightY: 368, type: 'cliff_fracture' },
      { left: 3130, right: 3260, leftY: 368, rightY: 372, type: 'cliff_fracture' }, // Retakan lumpur
      { left: 3890, right: 4020, leftY: 372, rightY: 356, type: 'cliff_fracture' }  // Jurang punggungan
    ],
    platforms: [
      { x: 400, y: 285, w: 100, h: 28 },
      { x: 640, y: 285, w: 100, h: 28 },
      { x: 1120, y: 285, w: 100, h: 28 },
      { x: 1420, y: 285, w: 100, h: 28 },
      { x: 2050, y: 285, w: 100, h: 28 },
      { x: 2320, y: 285, w: 100, h: 28 },
      { x: 2780, y: 285, w: 100, h: 28 },
      { x: 3550, y: 285, w: 100, h: 28 },
      { x: 4300, y: 285, w: 100, h: 28 }
    ],
    ghosts: [
      { x: 1250, y: 320, patrol: 150, speed: 52 },
      { x: 2150, y: 320, patrol: 160, speed: 56 },
      { x: 1600, y: 315, patrol: 140, speed: 50 },
      { x: 2950, y: 320, patrol: 170, speed: 54 },
      { x: 3700, y: 320, patrol: 180, speed: 58 },
      { x: 4300, y: 315, patrol: 190, speed: 60 }
    ],
    coins: [
      { x: 250, y: 337 },
      { x: 400, y: 245 },
      { x: 640, y: 245 },
      { x: 1000, y: 344 },
      { x: 1120, y: 245 },
      { x: 1420, y: 245 },
      { x: 1580, y: 328 },
      { x: 1950, y: 348 },
      { x: 2050, y: 245 },
      { x: 2320, y: 245 },
      { x: 2440, y: 328 },
      { x: 2780, y: 245 },
      { x: 2900, y: 344 },
      { x: 3400, y: 344 },
      { x: 3700, y: 344 },
      { x: 4450, y: 340 },
      { x: 3550, y: 245 },
      { x: 4300, y: 245 }
    ],
    jamus: [
      { x: 400, y: 195 },
      { x: 1420, y: 195 },
      { x: 2320, y: 195 },
      { x: 2780, y: 195 },
      { x: 3550, y: 195 },
      { x: 4300, y: 195 }
    ],
    checkpoints: [
      { x: 1030, y: 372 },
      { x: 1960, y: 376 },
      { x: 3380, y: 372 }
    ],
    goalX: 4670,
    goalY: 368
  },
  3: {
    title: 'LEVEL 3 • DUNIA MISTIS (MAGHRIB)',
    bgKey: 'bg_level_3',
    description: 'Wilayah keramat candi kuno langit merah. Bertahanlah menuju Posko KKN!',
    ambientColor: 0xffe6db,
    groundY: 368,
    spawnPoint: { x: 100, y: 300 },
    grounds: [
      // Jalur candi kuno bertingkat: pelataran teras candi dan jalan batu
      { start: 0, end: 280, y: 350 },       // Teras gerbang awal candi
      { start: 280, end: 720, y: 368 },     // Lantai batu pelataran depan (TIDAK melayang!)
      { start: 845, end: 1250, y: 352 },    // Teras kuil tinggi
      { start: 1250, end: 1650, y: 368 },   // Pelataran tengah
      { start: 1780, end: 2150, y: 352 },   // Teras kuil dalam
      { start: 2150, end: 2550, y: 368 },   // Jalan batu menuju altar
      { start: 2680, end: 3180, y: 355 },   // Altar posko keramat
      // Perpanjangan rute: lorong pilar & undakan altar terakhir
      { start: 3305, end: 4030, y: 368 },
      { start: 4155, end: 4520, y: 352 },
      { start: 4520, end: 4860, y: 355 }
    ],
    chasms: [
      { left: 720, right: 845, leftY: 368, rightY: 352, type: 'temple_ruin' },
      { left: 1650, right: 1780, leftY: 368, rightY: 352, type: 'temple_ruin' },
      { left: 2550, right: 2680, leftY: 368, rightY: 355, type: 'temple_ruin' },
      { left: 3180, right: 3305, leftY: 355, rightY: 368, type: 'temple_ruin' }, // Retakan lorong pilar
      { left: 4030, right: 4155, leftY: 368, rightY: 352, type: 'temple_ruin' }  // Jurang altar terakhir
    ],
    platforms: [
      { x: 380, y: 270, w: 100, h: 28 },
      { x: 600, y: 270, w: 100, h: 28 },
      { x: 1080, y: 270, w: 100, h: 28 },
      { x: 1380, y: 270, w: 100, h: 28 },
      { x: 2000, y: 270, w: 100, h: 28 },
      { x: 2280, y: 270, w: 100, h: 28 },
      { x: 2800, y: 270, w: 100, h: 28 },
      { x: 3450, y: 270, w: 100, h: 28 },
      { x: 3900, y: 270, w: 100, h: 28 },
      { x: 4400, y: 270, w: 100, h: 28 }
    ],
    ghosts: [
      { x: 1200, y: 300, patrol: 150, speed: 58 },
      { x: 2150, y: 300, patrol: 160, speed: 64 },
      { x: 650, y: 315, patrol: 140, speed: 52 },
      { x: 2900, y: 310, patrol: 170, speed: 60 },
      { x: 3700, y: 315, patrol: 180, speed: 62 },
      { x: 4350, y: 310, patrol: 200, speed: 66 }
    ],
    coins: [
      { x: 220, y: 322 },
      { x: 380, y: 230 },
      { x: 600, y: 230 },
      { x: 950, y: 324 },
      { x: 1080, y: 230 },
      { x: 1380, y: 230 },
      { x: 1520, y: 340 },
      { x: 1900, y: 324 },
      { x: 2000, y: 230 },
      { x: 2280, y: 230 },
      { x: 2450, y: 340 },
      { x: 2800, y: 230 },
      { x: 3250, y: 327 },
      { x: 3550, y: 327 },
      { x: 3900, y: 230 },
      { x: 4000, y: 327 },
      { x: 4400, y: 230 },
      { x: 4600, y: 327 }
    ],
    jamus: [
      { x: 380, y: 180 },
      { x: 1380, y: 180 },
      { x: 2000, y: 180 },
      { x: 2800, y: 180 },
      { x: 3900, y: 180 },
      { x: 4400, y: 180 }
    ],
    checkpoints: [
      { x: 970, y: 352 },
      { x: 1900, y: 352 },
      { x: 3430, y: 368 }
    ],
    goalX: 4670,
    goalY: 355
  }
};

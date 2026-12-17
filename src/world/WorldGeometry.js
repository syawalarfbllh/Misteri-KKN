import Phaser from 'phaser';

// Legacy environment renderer, extracted so WorldScene can be replaced incrementally.
/**
 * Menampilkan tiga panel panorama dari aset asli.
 */
export function createBackground(scene) {
  const bgWidth = scene.levelWidth / 3; // tidak menyisakan celah 12px pada ujung dunia

  const bg1 = scene.add.image(0, 0, scene.levelConfig.bgKey)
    .setOrigin(0, 0)
    .setDisplaySize(bgWidth, scene.levelHeight)
    .setScrollFactor(1)
    .setDepth(0);

  const bg2 = scene.add.image(bgWidth, 0, scene.levelConfig.bgKey)
    .setOrigin(0, 0)
    .setDisplaySize(bgWidth, scene.levelHeight)
    .setFlipX(true)
    .setScrollFactor(1)
    .setDepth(0);

  // Panel ketiga: tanpa flip agar tepi kanan tidak menyambung pola dengan panel 1
  const bg3 = scene.add.image(bgWidth * 2, 0, scene.levelConfig.bgKey)
    .setOrigin(0, 0)
    .setDisplaySize(bgWidth, scene.levelHeight)
    .setScrollFactor(1)
    .setDepth(0);

  if (scene.levelConfig.ambientColor) {
    bg1.setTint(scene.levelConfig.ambientColor);
    bg2.setTint(scene.levelConfig.ambientColor);
    bg3.setTint(scene.levelConfig.ambientColor);
  }
}

/**
 * Perpanjangan visual dunia untuk layar penuh:
 * area di atas y=0 (langit malam) dan di bawah y=540 (bumi gelap)
 * diisi warna senada agar tidak tampak ruang kosong saat
 * viewport lebih tinggi dari desain 960x540.
 */
export function createWorldExtents(scene) {
  scene.add.rectangle(scene.levelWidth / 2, -900, scene.levelWidth, 1800, 0x101820).setDepth(-1);
  scene.add.rectangle(scene.levelWidth / 2, scene.levelHeight + 900, scene.levelWidth, 1800, 0x05070a).setDepth(-1);
}

/**
 * Platform & Lantai Segmen Solid Dua Arah:
 * Mengikuti kontur visual lingkungan spesifik di tiap level:
 * - Kepala membentur dari bawah
 * - Mendarat & berdiri di atas permukaan
 * - Menahan benturan samping
 */
export function createPlatforms(scene) {
  scene.platforms = scene.physics.add.staticGroup();

  const groundThickness = 220;
  const grounds = scene.levelConfig.grounds || [{ start: 0, end: scene.levelWidth, y: 373 }];

  grounds.forEach(seg => {
    const width = seg.end - seg.start;
    const centerX = seg.start + width / 2;
    const segY = seg.y !== undefined ? seg.y : (scene.levelConfig.groundY || 373);

    const groundCol = scene.add.rectangle(
      centerX,
      segY + groundThickness / 2,
      width,
      groundThickness,
      0x000000,
      0
    );
    scene.physics.add.existing(groundCol, true);
    groundCol.body.checkCollision.none = false;
    groundCol.body.checkCollision.up = true;
    groundCol.body.checkCollision.down = true;
    groundCol.body.checkCollision.left = true;
    groundCol.body.checkCollision.right = true;
    scene.platforms.add(groundCol);
  });

  const platformList = scene.levelConfig.platforms || [];
  platformList.forEach(p => {
    addPlatform(scene, p.x, p.y, p.w, p.h);
  });
}

/**
 * Menambahkan pijakan melayang solid dua arah
 * menggunakan aset resmi pijakan.png dengan hitbox presisi pada rumput.
 */
export function addPlatform(scene, x, y, width, height) {
  const img = scene.add.image(x, y, 'pijakan');
  img.setDisplaySize(width, height);
  img.setDepth(3);

  const grassOffsetY = height * 0.16;
  const surfaceY = y - height / 2 + grassOffsetY;
  const bodyHeight = height - grassOffsetY;
  const bodyWidth = width * 0.94;

  const collider = scene.add.rectangle(
    x,
    surfaceY + bodyHeight / 2,
    bodyWidth,
    bodyHeight,
    0x000000,
    0
  );

  scene.physics.add.existing(collider, true);

  collider.body.checkCollision.none = false;
  collider.body.checkCollision.up = true;
  collider.body.checkCollision.down = true;
  collider.body.checkCollision.left = true;
  collider.body.checkCollision.right = true;

  scene.platforms.add(collider);
}

/**
 * Desain Tampilan Lubang/Jurang Alami:
 * - Membuat celah jurang terlihat jelas sebagai lubang yang dalam agar tidak
 *   menyaru dengan gambar latar belakang yang menerus.
 * - Menggunakan dinding tebing organik, rongga kedalaman bertingkat, patahan
 *   jembatan/akar/batu sesuai tema level, serta kabut/air lembut di dasar
 *   jurang — tanpa kotak polos dan tanpa merusak pemandangan latar di atasnya.
 */
export function createChasms(scene) {
  const chasms = scene.levelConfig.chasms || [];
  const g = scene.add.graphics();
  g.setDepth(2);

  const THEMES = {
    bridge_collapse: {
      pitOuter: 0x090b0f,
      pitInner: 0x040608,
      wallDark: 0x2d1e13,
      wallMid: 0x4b321f,
      rimHighlight: 0x628532,
      plankColor: 0x855424,
      plankDark: 0x4e3015,
      mistColor: 0x7ea6bd,
      mistAlpha: 0.16
    },
    cliff_fracture: {
      pitOuter: 0x06090d,
      pitInner: 0x030507,
      wallDark: 0x1a1714,
      wallMid: 0x2c241d,
      rimHighlight: 0x5c8056,
      plankColor: 0x3a2618,
      plankDark: 0x23160d,
      mistColor: 0x9ab4cf,
      mistAlpha: 0.14
    },
    temple_ruin: {
      pitOuter: 0x08070b,
      pitInner: 0x030305,
      wallDark: 0x202127,
      wallMid: 0x393b42,
      rimHighlight: 0x78615b,
      plankColor: 0x4b4d55,
      plankDark: 0x2b2c32,
      mistColor: 0x8c5a63,
      mistAlpha: 0.15
    }
  };

  const defaultType = scene.currentLevel === 1
    ? 'bridge_collapse'
    : (scene.currentLevel === 2 ? 'cliff_fracture' : 'temple_ruin');

  chasms.forEach(ch => {
    const left = ch.left;
    const right = ch.right;
    const gapW = Math.max(24, right - left);
    const leftY = ch.leftY !== undefined ? ch.leftY : (scene.levelConfig.groundY || 373);
    const rightY = ch.rightY !== undefined ? ch.rightY : (scene.levelConfig.groundY || 373);
    const wallBottomY = Math.min(scene.levelHeight - 28, Math.max(leftY, rightY) + 140);
    const bottomY = scene.levelHeight;
    const theme = THEMES[ch.type || defaultType] || THEMES[defaultType];

    // 1. Rongga jurang organik (taper & bertakik mengikuti kontur tebing)
    g.fillStyle(theme.pitOuter, 0.72);
    g.fillPoints([
      { x: left - 2, y: leftY + 2 },
      { x: right + 2, y: rightY + 2 },
      { x: right + 5, y: rightY + 46 },
      { x: right - 2, y: wallBottomY - 22 },
      { x: right - 8, y: bottomY - 12 },
      { x: left + 8, y: bottomY - 12 },
      { x: left + 2, y: wallBottomY - 22 },
      { x: left - 5, y: leftY + 46 }
    ], true);

    // Bayangan terdalam di tengah celah
    const inset = Math.min(18, gapW * 0.18);
    g.fillStyle(theme.pitInner, 0.84);
    g.fillPoints([
      { x: left + inset, y: leftY + 14 },
      { x: right - inset, y: rightY + 14 },
      { x: right - inset * 0.6, y: wallBottomY - 24 },
      { x: right - inset * 1.1, y: bottomY - 18 },
      { x: left + inset * 1.1, y: bottomY - 18 },
      { x: left + inset * 0.6, y: wallBottomY - 24 }
    ], true);

    // 2. Dinding tebing patahan kiri & kanan (berakhir menyatu dengan kabut/air bawah)
    g.fillStyle(theme.wallDark, 0.94);
    g.fillPoints([
      { x: left - 18, y: leftY + 1 },
      { x: left + 3, y: leftY + 2 },
      { x: left + 8, y: leftY + 34 },
      { x: left + 2, y: leftY + 76 },
      { x: left + 6, y: wallBottomY - 10 },
      { x: left - 4, y: wallBottomY + 8 },
      { x: left - 16, y: wallBottomY + 4 }
    ], true);
    g.fillPoints([
      { x: right + 18, y: rightY + 1 },
      { x: right - 3, y: rightY + 2 },
      { x: right - 8, y: rightY + 34 },
      { x: right - 2, y: rightY + 76 },
      { x: right - 6, y: wallBottomY - 10 },
      { x: right + 4, y: wallBottomY + 8 },
      { x: right + 16, y: wallBottomY + 4 }
    ], true);

    // Lapisan tebing bagian atas yang sedikit lebih terang
    g.fillStyle(theme.wallMid, 0.92);
    g.fillPoints([
      { x: left - 15, y: leftY + 2 },
      { x: left + 2, y: leftY + 2 },
      { x: left + 5, y: leftY + 26 },
      { x: left - 4, y: leftY + 56 },
      { x: left - 15, y: leftY + 56 }
    ], true);
    g.fillPoints([
      { x: right + 15, y: rightY + 2 },
      { x: right - 2, y: rightY + 2 },
      { x: right - 5, y: rightY + 26 },
      { x: right + 4, y: rightY + 56 },
      { x: right + 15, y: rightY + 56 }
    ], true);

    // Garis tepi alami di bibir kiri & kanan agar batas pijakan terbaca jelas
    g.fillStyle(theme.rimHighlight, 0.95);
    g.fillRoundedRect(left - 18, leftY - 2, 21, 5, 2);
    g.fillRoundedRect(right - 3, rightY - 2, 21, 5, 2);

    // 3. Detail tematik per jenis jurang
    if ((ch.type || defaultType) === 'bridge_collapse') {
      // Papan/gelondong jembatan bambu patah menjorok ke celah
      g.fillStyle(theme.plankColor, 0.95);
      g.fillPoints([
        { x: left - 10, y: leftY - 2 },
        { x: left + 16, y: leftY },
        { x: left + 13, y: leftY + 6 },
        { x: left - 10, y: leftY + 5 }
      ], true);
      g.fillPoints([
        { x: right + 10, y: rightY - 2 },
        { x: right - 16, y: rightY },
        { x: right - 13, y: rightY + 6 },
        { x: right + 10, y: rightY + 5 }
      ], true);

      // Papan miring terputus menggantung ke bawah
      g.fillStyle(theme.plankDark, 0.92);
      g.fillPoints([
        { x: left + 1, y: leftY + 5 },
        { x: left + 13, y: leftY + 14 },
        { x: left + 9, y: leftY + 18 },
        { x: left - 2, y: leftY + 9 }
      ], true);
      g.fillPoints([
        { x: right - 1, y: rightY + 5 },
        { x: right - 13, y: rightY + 14 },
        { x: right - 9, y: rightY + 18 },
        { x: right + 2, y: rightY + 9 }
      ], true);

      // Tonggak pagar bambu patah di kedua bibir jembatan (14px)
      g.fillStyle(theme.plankColor, 0.95);
      g.fillRect(left - 6, leftY - 14, 4, 14);
      g.fillRect(right + 2, rightY - 14, 4, 14);
      g.lineStyle(1.5, theme.plankDark, 0.9);
      g.strokeLineShape(new Phaser.Geom.Line(left - 4, leftY - 11, left + 5, leftY - 5));
      g.strokeLineShape(new Phaser.Geom.Line(right + 4, rightY - 11, right - 5, rightY - 5));

      // Riak air lembut di dasar celah jembatan
      g.lineStyle(1.5, theme.mistColor, 0.25);
      g.strokeLineShape(new Phaser.Geom.Line(left + 12, bottomY - 34, right - 12, bottomY - 34));
      g.strokeLineShape(new Phaser.Geom.Line(left + 22, bottomY - 22, right - 22, bottomY - 22));
    } else if ((ch.type || defaultType) === 'cliff_fracture') {
      // Akar pohon menjuntai di dinding tebing hutan
      g.lineStyle(2, theme.plankColor, 0.9);
      g.strokeLineShape(new Phaser.Geom.Line(left + 1, leftY + 4, left + 7, leftY + 34));
      g.strokeLineShape(new Phaser.Geom.Line(left - 4, leftY + 6, left + 2, leftY + 44));
      g.strokeLineShape(new Phaser.Geom.Line(right - 1, rightY + 4, right - 7, rightY + 34));
      g.strokeLineShape(new Phaser.Geom.Line(right + 4, rightY + 6, right - 2, rightY + 44));

      // Tonggak kayu / batu kecil di tepi jurang hutan
      g.fillStyle(theme.plankColor, 0.95);
      g.fillRect(left - 6, leftY - 12, 4, 12);
      g.fillRect(right + 2, rightY - 12, 4, 12);
    } else {
      // Pecahan ubin andesit candi menjorok di kedua sisi retakan
      g.fillStyle(theme.plankColor, 0.95);
      g.fillPoints([
        { x: left - 12, y: leftY - 2 },
        { x: left + 11, y: leftY },
        { x: left + 7, y: leftY + 7 },
        { x: left - 12, y: leftY + 6 }
      ], true);
      g.fillPoints([
        { x: right + 12, y: rightY - 2 },
        { x: right - 11, y: rightY },
        { x: right - 7, y: rightY + 7 },
        { x: right + 12, y: rightY + 6 }
      ], true);

      // Sisa patok batu candi rendah di tepi retakan
      g.fillStyle(theme.plankDark, 0.95);
      g.fillRect(left - 7, leftY - 12, 6, 12);
      g.fillRect(right + 1, rightY - 12, 6, 12);
      g.fillStyle(theme.rimHighlight, 0.8);
      g.fillRect(left - 7, leftY - 12, 6, 2);
      g.fillRect(right + 1, rightY - 12, 6, 2);
    }

    // 4. Kabut lembut di bagian bawah celah agar menyatu natural dengan latar bawah
    g.fillStyle(theme.mistColor, theme.mistAlpha);
    g.fillEllipse(left + gapW / 2, bottomY - 28, gapW * 0.88, 36);
    g.fillStyle(theme.mistColor, theme.mistAlpha * 0.7);
    g.fillEllipse(left + gapW / 2, bottomY - 46, gapW * 0.65, 22);
  });
}

/**
 * Penanda Tujuan Akhir: Posko KKN (Proporsional & Seimbang)
 */
export function createGoal(scene) {
  const goalX = scene.levelConfig.goalX || 3050;
  const goalY = scene.levelConfig.goalY || scene.levelConfig.groundY || 370;

  scene.posko = scene.add.image(goalX, goalY, 'posko');
  scene.posko.setOrigin(0.5, 1);
  scene.posko.setDisplaySize(170, 85);
  scene.posko.setDepth(2);

  scene.poskoGoalZone = scene.add.zone(goalX, goalY - 45, 80, 80);
  scene.physics.add.existing(scene.poskoGoalZone, true);

  scene.tweens.add({
    targets: scene.posko,
    alpha: { from: 0.92, to: 1 },
    duration: 1200,
    yoyo: true,
    repeat: -1
  });

  scene.add.text(goalX, goalY - 96, '🏁 POSKO KKN', {
    fontSize: '11px',
    color: '#fbbf24',
    fontStyle: 'bold',
    fontFamily: 'sans-serif',
    backgroundColor: 'rgba(5, 10, 20, 0.75)',
    padding: { x: 5, y: 2 }
  }).setOrigin(0.5).setDepth(3);
}


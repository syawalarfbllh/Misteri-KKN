import Phaser from 'phaser';
import AudioManager from '../utils/AudioManager.js';
import DifficultyManager from '../utils/DifficultyManager.js';

/**
 * Entitas Karakter Mahasiswa KKN
 * Menggunakan frame animation dari sprite sheet (assets/karakter/animasi_loncat.jpeg)
 * yang diekstrak BootScene menjadi tekstur terpisah:
 * - Jalan: player_run_1..4 diputar bergantian mengikuti kecepatan lari
 * - Lompat: player_jump tampil selama berada di udara
 * - Mendarat: player_land tampil sejenak saat menyentuh tanah
 * - Diam: seni berdiri asli ('player') dengan napas halus prosedural
 * Di atas frame tetap diberi polish prosedural: squash & stretch mendarat,
 * regangan lompat, condongan arah lari, dan benturan kepala pijakan.
 */
import SkinManager from '../utils/SkinManager.js';

export default class Player extends Phaser.Physics.Arcade.Sprite {
  /**
   * @param {Phaser.Scene} scene
   * @param {number} x
   * @param {number} y
   */
  constructor(scene, x, y) {
    super(scene, x, y, 'player');

    scene.add.existing(this);
    scene.physics.add.existing(this);

    // Skala proporsional karakter mahasiswa (~59px tinggi visual agar seimbang dengan pintu & pohon)
    this.baseScaleX = 0.073;
    this.baseScaleY = 0.073;
    this.setScale(this.baseScaleX, this.baseScaleY);

    // Hitbox Arcade Physics presisi (selebar tubuh, pas di telapak sepatu)
    this.setSize(240, 765);
    this.setOffset(95, 30);
    this.setCollideWorldBounds(false);
    this.setBounce(0.0);

    // Sembunyikan sprite fisika langsung, visual ditampilkan melalui objek terpisah
    this.setAlpha(0);

    // Visual memakai Sprite agar tekstur bisa diganti-ganti per frame animasi
    this.visual = scene.add.sprite(x, y, 'player');
    this.visual.setScale(this.baseScaleX, this.baseScaleY);
    this.visual.setDepth(10);

    // Frame animasi hasil ekstraksi BootScene dari sprite sheet grid 6x2.
    // Figur satu sel ~333px tinggi — skala dinaikkan agar tinggi visualnya
    // SAMA dengan pose diam ('player', crop 810px × 0.073 ≈ 59px).
    this.hasAnimFrames = scene.textures.exists('player_run_1');
    // Skin aktif menentukan prefiks kunci frame ('' = karakter asli)
    this.skinPrefix = SkinManager.framePrefix();
    this.animScale = 0.177; // 333px × 0.177 ≈ 59px ≈ 810px × 0.073
    this.skinScale = 0.155; // figur skin ~383px × 0.155 ≈ 59px (satu sel grid 6x2)
    // Ubah ke true bila ternyata pose sheet menghadap kiri (membalik logika flip)
    this.animFacesLeft = false;
    this.runTimer = 0;       // pemilih frame lari
    this.landFrameTimer = 0; // sisa durasi pose mendarat

    // Kecepatan & status kontrol
    this.moveSpeed = 210;
    this.jumpForce = 440; // Lompatan seimbang (~100px ketinggian maksimal)
    this.isDead = false;
    this.invulnerable = false;   // masa kebal setelah terkena hit (i-frames)
    this.invulnBlinkTween = null;

    // Timer & variabel animasi prosedural
    this.idleTimer = 0;
    this.walkTimer = 0;
    this.wasInAir = false;
    this.landingSquash = 0;
    this.headBumpCooldown = 0;

    // Input kontrol (Keyboard Panah & WASD + Spasi)
    this.cursors = scene.input.keyboard.createCursorKeys();
    this.keyW = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
    this.keyA = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.keyS = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
    this.keyD = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    this.keySpace = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
  }

  update(time, delta) {
    const dt = delta || 16.6;

    if (this.headBumpCooldown > 0) {
      this.headBumpCooldown -= dt;
    }

    if (this.isDead) {
      if (this.visual) {
        this.visual.setPosition(this.x, this.y);
      }
      return;
    }

    // 1. Pembacaan Input Kontrol
    const isLeftPressed = this.cursors.left.isDown || this.keyA.isDown;
    const isRightPressed = this.cursors.right.isDown || this.keyD.isDown;
    const isJumpPressed = this.cursors.up.isDown || this.keyW.isDown || this.keySpace.isDown;
    const isJumpJustDown = Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
                           Phaser.Input.Keyboard.JustDown(this.keyW) ||
                           Phaser.Input.Keyboard.JustDown(this.keySpace);

    // Gerakan Horizontal
    if (isLeftPressed) {
      this.setVelocityX(-this.moveSpeed);
      this.setFlipX(true);
    } else if (isRightPressed) {
      this.setVelocityX(this.moveSpeed);
      this.setFlipX(false);
    } else {
      this.setVelocityX(0);
    }

    // Gerakan Lompat
    const onGround = this.body.blocked.down || this.body.touching.down;
    if (isJumpJustDown && onGround) {
      this.setVelocityY(-this.jumpForce);
      AudioManager.playJump();
    }

    // Variable Jump khas Mario
    if (!isJumpPressed && this.body.velocity.y < -120) {
      this.setVelocityY(this.body.velocity.y * 0.5);
    }

    // 2. Pembaruan Animasi Prosedural Karakter
    this.updateProceduralAnimation(dt, onGround);
  }

  /**
   * Logika Animasi:
   * 1. Pilih frame sesuai state (lari / lompat / mendarat / idle)
   * 2. Tambahkan polish prosedural (squash & stretch, condong) di atasnya
   * tanpa memodifikasi hitbox fisik atau mengganggu collision.
   */
  updateProceduralAnimation(dt, onGround) {
    if (!this.visual) return;

    const vx = this.body.velocity.x;
    const vy = this.body.velocity.y;
    const moving = Math.abs(vx) > 10;

    // Deteksi momen mendarat (transisi dari udara ke tanah/pijakan)
    if (onGround && this.wasInAir) {
      this.landingSquash = 1.0;
      this.landFrameTimer = 200; // pose mendarat tampil sejenak saat menyentuh
    }
    this.wasInAir = !onGround;

    if (this.landingSquash > 0) {
      this.landingSquash = Math.max(0, this.landingSquash - dt * 0.009);
    }
    if (this.landFrameTimer > 0) {
      this.landFrameTimer -= dt;
    }

    let visualOffsetY = 0;
    let targetRotation = 0;
    let scaleModX = 1.0;
    let scaleModY = 1.0;

    // ====== 1. PILIH FRAME ANIMASI SESUAI STATE (dengan prefiks skin) ======
    if (this.hasAnimFrames) {
      const p = this.skinPrefix;
      let newKey = null;

      if (!onGround) {
        newKey = p ? p + 'jump' : 'player_jump';
      } else if (this.landFrameTimer > 0) {
        newKey = p ? p + 'land' : 'player_land';
      } else if (moving) {
        // Kecepatan ganti frame mengikuti kecepatan lari (±10-14 fps)
        this.runTimer += dt * (0.011 + Math.abs(vx) * 0.00003);
        const seq = p
          ? [p + 'run_1', p + 'run_2', p + 'run_3', p + 'run_4', p + 'run_5']
          : ['player_run_1', 'player_run_2', 'player_run_3',
             'player_run_4', 'player_run_5', 'player_run_6'];
        newKey = seq[Math.floor(this.runTimer) % seq.length];
      } else {
        this.runTimer = 0;
        // Diam: skin pakai frame stand-nya, default pakai pose asli + napas
        newKey = p ? p + 'stand' : 'player';
      }

      if (newKey && this.visual.texture.key !== newKey &&
          this.scene.textures.exists(newKey)) {
        this.visual.setTexture(newKey);
      }

      // Arah hadap: flip bila arah gerak berlawanan dengan hadap pose sheet
      this.visual.setFlipX(this.flipX !== this.animFacesLeft);
    } else {
      this.visual.setFlipX(this.flipX);
    }

    // ====== 2. POLISH PROSEDURAL DI ATAS FRAME ======
    if (!onGround) {
      if (vy < -30) {
        // Melompat ke atas: regangan vertikal & condong arah lompatan
        scaleModY = 1.05;
        scaleModX = 0.96;
        if (Math.abs(vx) > 20) {
          targetRotation = (vx > 0 ? 1 : -1) * 0.06;
        }

        // Kepala membentur pijakan dari bawah (Mario style bump)
        if (this.body.blocked.up) {
          scaleModY = 0.96;
          scaleModX = 1.04;
          visualOffsetY = 1.0;

          if (this.headBumpCooldown <= 0) {
            AudioManager.playHeadBump();
            this.headBumpCooldown = 280;
          }
        }
      } else if (vy > 40) {
        // Jatuh ke bawah: postur sedikit menggumpal bersiap mendarat
        scaleModY = 0.97;
        scaleModX = 1.03;
        if (Math.abs(vx) > 20) {
          targetRotation = (vx > 0 ? 1 : -1) * 0.02;
        }
      }
    } else {
      if (moving) {
        // Condong ke depan & pantulan vertikal ritmis mengikuti langkah
        targetRotation = (vx > 0 ? 1 : -1) * 0.035;
        scaleModY = 1.0 + Math.abs(Math.sin(this.runTimer * Math.PI)) * 0.015;
      } else {
        // Diam (Idle): pernafasan naik-turun halus
        this.idleTimer += dt * 0.0035;
        visualOffsetY = Math.sin(this.idleTimer) * 1.2;
        scaleModY = 1.0 + Math.sin(this.idleTimer) * 0.014;
        scaleModX = 1.0 - Math.sin(this.idleTimer) * 0.007;
        targetRotation = 0;
      }

      // Kompresi lentur saat baru mendarat
      if (this.landingSquash > 0) {
        scaleModY -= 0.06 * this.landingSquash;
        scaleModX += 0.05 * this.landingSquash;
      }
    }

    // Interpolasi rotasi visual secara halus
    this.visual.rotation = Phaser.Math.Linear(this.visual.rotation, targetRotation, 0.2);

    // Terapkan skala & posisi — skala dinormalkan per jenis tekstur agar
    // tinggi figur konsisten: pose asli (810px), frame default (368px),
    // dan frame skin satu-baris (~800px) semuanya ≈ 59px
    const texKey = this.visual.texture.key;
    const isIdleTex = texKey === 'player';
    const isSkinFrame = texKey.indexOf('skin_') === 0;
    const frameScale = isSkinFrame ? this.skinScale : this.animScale;
    const baseX = isIdleTex ? this.baseScaleX : frameScale;
    const baseY = isIdleTex ? this.baseScaleY : frameScale;
    this.visual.setScale(baseX * scaleModX, baseY * scaleModY);
    this.visual.setPosition(this.x, this.y + visualOffsetY);
  }

  /**
   * Terima satu hit dari hantu.
   * Mengembalikan true bila damage benar-benar diterima
   * (false bila sedang mati / masih kebal / i-frames).
   * Selama masa kebal karakter berkedip dan tidak bisa disentuh lagi.
   */
  takeHit(onDone) {
    if (this.isDead || this.invulnerable) return false;

    AudioManager.playHurt();

    // Dorongan mundur ke arah lawan
    const knockbackX = this.flipX ? 140 : -140;
    this.setVelocity(knockbackX, -220);

    this.invulnerable = true;

    // Durasi kebal mengikuti tingkat kesulitan aktif
    const totalMs = DifficultyManager.settings.iframes * 1000;

    if (this.visual) {
      this.visual.rotation = this.flipX ? 0.18 : -0.18;
      this.visual.setTint(0xff5555);

      // Kedip i-frames sepanjang totalMs (tiap siklus kedip = 180ms)
      const cycles = Math.max(2, Math.round(totalMs / 180));
      this.invulnBlinkTween = this.scene.tweens.add({
        targets: this.visual,
        alpha: { from: 0.25, to: 1.0 },
        duration: 90,
        yoyo: true,
        repeat: cycles - 1,
        onComplete: () => {
          this.invulnerable = false;
          this.invulnBlinkTween = null;
          if (this.visual) {
            this.visual.setAlpha(1.0);
            this.visual.clearTint();
          }
          if (onDone) onDone();
        }
      });
    } else if (onDone) {
      this.scene.time.delayedCall(totalMs, () => {
        this.invulnerable = false;
        if (onDone) onDone();
      });
    }

    return true;
  }

  /**
   * Kompatibilitas: efek lama saat terkena gangguan gaib.
   * Kini mendelegasikan ke takeHit (sistem 3 nyawa).
   */
  triggerGhostHit(callback) {
    this.takeHit(callback);
  }

  /**
   * Efek saat pemain jatuh ke lubang / jurang
   */
  die(callback) {
    if (this.isDead) return;
    this.isDead = true;

    AudioManager.playFall();

    this.setVelocity(0, -180);

    if (this.visual) {
      this.visual.setTint(0xff4444);
    }

    if (callback) {
      this.scene.time.delayedCall(500, callback);
    }
  }

  /**
   * Reset status & visual pemain saat respawn
   */
  respawn(x, y) {
    this.isDead = false;
    this.invulnerable = false;
    this.wasInAir = false;
    this.landingSquash = 0;
    this.idleTimer = 0;
    this.walkTimer = 0;
    this.runTimer = 0;
    this.landFrameTimer = 0;

    // Hentikan kedipan i-frames yang mungkin masih berjalan
    if (this.invulnBlinkTween) {
      this.invulnBlinkTween.stop();
      this.invulnBlinkTween = null;
    }

    this.setPosition(x, y);
    this.setVelocity(0, 0);

    if (this.visual) {
      this.visual.clearTint();
      this.visual.setAlpha(1.0);
      this.visual.rotation = 0;
      this.visual.setScale(this.baseScaleX, this.baseScaleY);
      this.visual.setPosition(x, y);
    }
  }

  destroy(fromScene) {
    if (this.visual) {
      this.visual.destroy();
      this.visual = null;
    }
    super.destroy(fromScene);
  }
}

import {traversalPose} from "./TraversalArt.js";
import {prefs} from "../ui/Preferences.js";
import Phaser from "../../vendor/phaser-adapter.js";
import { MovementController } from "../gameplay/MovementController.js";
import { PlayerInput } from "../gameplay/PlayerInput.js";
import AudioManager from "../utils/AudioManager.js";
import DifficultyManager from "../utils/DifficultyManager.js";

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
import SkinManager,{sparks} from "../utils/SkinManager.js";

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
    this.setCollideWorldBounds(true);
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
    this.outfit=SkinManager.getEquipped();
    this.special=['shadow','blood'].includes(this.outfit);
    this.skinScale=.154;
    this.visual.setTexture(this.skinPrefix+'stand').setScale(this.skinScale);
    this.fireflies=SkinManager.demo;if(this.special||this.fireflies)this.glints=scene.add.graphics().setDepth(9);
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

    this.controller = new MovementController();
    this.controls = new PlayerInput(scene);
    this.crouched = false;
    this.hidden = false;
    this.motionState = 'idle';
    this.noise = 0;
  }

  setCrouched(value) {
    if (value === this.crouched) return;
    if (!value && this.scene.interaction && !this.scene.interaction.canStand()) return;
    this.crouched = value;
    // The lower edge stays anchored at the feet (offset + height = 795).
    this.setSize(240, value ? 440 : 765, false);
    this.setOffset(95, value ? 355 : 30);
  }

  assistJump(input,grounded){
    const s=this.scene,dir=Number(input.right)-Number(input.left);
    if(!s.quest||!prefs.guided||s.session.variant==='plus'||DifficultyManager.current==='hard'||
       this.controller.hurt||s.interaction.active||input.down||input.dodgePressed||!dir){
      this.approach=null;this.arc=null;return;
    }
    // Queue one early press only while the same direction is held.
    // A brief phone tap can produce a full jump without moving the player automatically.
    if(this.arc){
      if(this.arc!==dir||this.body.velocity.y>=0)this.arc=null;
      else input.jumpHeld=true;
    }
    if(!grounded||this.approach?.dir!==dir)this.approach=null;
    const distance=g=>dir>0?g.left-this.x:this.x-g.right;
    if(grounded&&input.jumpPressed){
      const gap=s.geometry.pits.find((g,i)=>distance(g)>=-7&&distance(g)<=166&&
        this.body.bottom>=(dir>0?g.leftY:g.rightY)-25&&
        s.levelConfig.exploration.crossing!==i);
      if(gap)this.approach={dir,gap};
      else if(s.interaction.crate&&Math.abs(this.x-s.interaction.crate.x)<120)this.arc=dir;
    }
    if(!this.approach)return;
    const d=distance(this.approach.gap);
    if(d>166||d< -8){this.approach=null;return}
    input.jumpPressed=d<=41;
    input.jumpHeld=input.jumpPressed;
    if(input.jumpPressed){this.arc=dir;this.approach=null}
  }
  update(time, delta) {
    const dt = Math.min(50, delta || 16.6);
    this.headBumpCooldown = Math.max(0, this.headBumpCooldown - dt);
    if (this.isDead) {
      this.visual?.setPosition(this.x, this.y);
      return;
    }
    const input = this.controls.read();
    const grounded = this.body.blocked.down || this.body.touching.down;
    this.assistJump(input,grounded);
    const tunnel=this.scene.interaction?.crawlAssist(input);
    const toLadder=input.down&&this.scene.interaction?.ladders.some(l=>Math.abs(this.x-l.landingX)<20&&Math.abs(this.body.bottom-l.top)<6);
    this.setCrouched(!this.scene.interaction?.active && (tunnel||!!input.down&&grounded&&!toLadder) && this.controller.dodge<=0);
    const locked = this.scene.interaction?.update(input, dt);
    const result = this.controller.step(input, {
      grounded, vx:this.body.velocity.x, vy:this.body.velocity.y, crouched:this.crouched, locked
    }, dt);
    if (!locked) this.setVelocity(result.vx,result.vy);
    this.setFlipX(this.controller.facing<0);
    if (result.jumped) AudioManager.playJump();
    this.motionState = result.state;
    this.noise = locked==='hidden'?0:locked==='crate'?0.5:result.state==='sprint'||result.state==='dodge'?1:result.state==='crouch'?0.12:Math.abs(this.body.velocity.x)>12?0.4:0;
    this.updateProceduralAnimation(dt, grounded && !result.jumped);
  }

  /**
   * Logika Animasi:
   * 1. Pilih frame sesuai state (lari / lompat / mendarat / idle)
   * 2. Tambahkan polish prosedural (squash & stretch, condong) di atasnya
   * tanpa memodifikasi hitbox fisik atau mengganggu collision.
   */
  updateProceduralAnimation(dt, onGround) {
    if (!this.visual) return;

    if(traversalPose(this,dt)){
      this.landFrameTimer=this.landingSquash=0;this.wasInAir=false;
      if(this.glints){
        this.glints.setVisible(!this.hidden&&!this.isDead).setAlpha(this.visual.alpha);
        sparks(this.glints,this.outfit,prefs.steady?1120:this.scene.time.now,this.visual.x,this.visual.y-25,1,this.fireflies);
      }
      return;
    }
    this.visual.setOrigin(.5,.5);
    const vx = this.body.velocity.x;
    const vy = this.body.velocity.y;
    const moving = Math.abs(vx) > 10;

    // Deteksi momen mendarat (transisi dari udara ke tanah/pijakan)
    if (onGround && this.wasInAir) {
      this.landingSquash = 1.0;
      this.landFrameTimer = moving ? 65 : 105; // pose mendarat tampil sejenak saat menyentuh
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
        newKey = p + 'jump';
      } else if (this.landFrameTimer > 0) {
        newKey = p + 'land';
      } else if (moving) {
        // Kecepatan ganti frame mengikuti kecepatan lari (±10-14 fps)
        const frames=5;
        this.runTimer += dt*Math.min(.0038,Math.abs(vx)/85000)*frames;
        const seq=[p+'run_1',p+'run_2',p+'run_3',p+'run_4',p+'run_5'];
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

    if (this.motionState==='sprint') targetRotation=this.controller.facing*.095;
    if(this.motionState==='crate') targetRotation=this.controller.facing*.08;
    // Interpolasi rotasi visual secara halus
    this.visual.rotation = Phaser.Math.Linear(this.visual.rotation, targetRotation, 0.2);

    // Terapkan skala & posisi — skala dinormalkan per jenis tekstur agar
    // tinggi figur konsisten: pose asli (810px), frame default (368px),
    // dan setiap skin (378px) semuanya ≈ 59px
    const texKey = this.visual.texture.key;
    const isIdleTex = texKey === 'player';
    const isSkinFrame = texKey.indexOf('skin_') === 0;
    const frameScale = isSkinFrame ? this.skinScale : this.animScale;
    const baseX = isIdleTex ? this.baseScaleX : frameScale;
    const baseY = isIdleTex ? this.baseScaleY : frameScale;
    this.visual.setScale(baseX * scaleModX, baseY * scaleModY);
    // Ground poses share one baseline even while easing out of a landing.
    const baseline=onGround&&!this.crouched&&this.motionState!=='dodge'?(1-scaleModY)*26:0;
    this.visual.setPosition(this.x, this.y + visualOffsetY+baseline);
    if(this.glints){
      this.glints.setVisible(this.visual.visible&&!this.hidden&&!this.isDead).setAlpha(this.visual.alpha);
      sparks(this.glints,this.outfit,prefs.steady?1120:this.scene.time.now,this.x,this.visual.y,1,this.fireflies);
    }
  }

  /**
   * Terima satu hit dari hantu.
   * Mengembalikan true bila damage benar-benar diterima
   * (false bila sedang mati / masih kebal / i-frames).
   * Selama masa kebal karakter berkedip dan tidak bisa disentuh lagi.
   */
  takeHit(onDone, sourceX) {
    if (this.isDead || this.invulnerable || this.hidden || this.controller.dodge>0) return false;
    this.scene.interaction?.clear();
    this.controller.interrupt();

    AudioManager.playHurt();

    // Dorongan mundur ke arah lawan
    const knockbackX = Number.isFinite(sourceX) ? (sourceX < this.x ? 140 : -140) : (this.flipX ? 140 : -140);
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
        alpha: { from: prefs.reduced ? .9:.35, to: 1.0 },
        duration: prefs.reduced?totalMs:90,
        yoyo: !prefs.reduced,
        repeat: prefs.reduced?0:cycles - 1,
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
    this.scene.interaction?.clear();
    this.controller.interrupt();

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
    this.approach=null;this.arc=null;
    this.scene.interaction?.clear();
    this.controller.reset();
    this.controls.clear();
    this.crouched=false;this.hidden=false;this.motionState='idle';this.rise=0;this.steps=0;this.visual.setOrigin(.5);
    this.setSize(240,765,false);this.setOffset(95,30);this.body.setAllowGravity(true);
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

    this.body.reset(x, y);
    this.setVelocity(0, 0);

    if (this.visual) {
      this.visual.clearTint();
      this.visual.setAlpha(1.0);
      this.visual.rotation = 0;
      this.visual.setTexture(this.skinPrefix+'stand').setScale(this.skinScale);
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

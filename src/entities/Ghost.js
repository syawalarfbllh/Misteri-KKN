import Phaser from 'phaser';

/**
 * Entitas Musuh / Gangguan Gaib (Hantu Kuntilanak)
 * Melayang dan berpatroli bolak-balik di area tertentu dengan hitbox yang adil dan presisi.
 */
export default class Ghost extends Phaser.Physics.Arcade.Sprite {
  /**
   * @param {Phaser.Scene} scene
   * @param {number} x
   * @param {number} y
   * @param {number} patrolDistance Jarak jangkauan patroli horizontal (px)
   * @param {number} speed Kecepatan gerak patroli (px/s)
   */
  constructor(scene, x, y, patrolDistance = 160, speed = 50) {
    super(scene, x, y, 'ghost');

    scene.add.existing(this);
    scene.physics.add.existing(this);

    // Skala visual proporsional (~66px tinggi, sedikit lebih ramping & seimbang)
    this.setScale(0.056);

    // Hitbox Arcade yang adil & presisi:
    // Hanya mencakup inti tubuh dan kepala, TIDAK mencakup helaian rambut melayang di samping
    // agar pemain tidak terkena damage secara tidak adil.
    this.setSize(200, 950);
    this.setOffset(190, 80);

    // Hantu melayang
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);

    this.initialX = x;
    this.initialY = y;
    this.startX = x - patrolDistance / 2;
    this.endX = x + patrolDistance / 2;
    this.speed = speed;
    this.direction = 1;

    this.setVelocityX(this.speed);
    this.setDepth(4);

    // Efek gaib: transparansi berdenyut halus
    this.setAlpha(0.85);
    scene.tweens.add({
      targets: this,
      alpha: { from: 0.70, to: 0.92 },
      duration: 1300 + Math.random() * 300,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Efek melayang naik-turun lembut (levitation wave)
    scene.tweens.add({
      targets: this,
      y: y - 6,
      duration: 1000 + Math.random() * 300,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }

  update() {
    if (!this.body) return;

    // Perilaku patroli horizontal bolak-balik
    if (this.direction === 1 && this.x >= this.endX) {
      this.direction = -1;
      this.setVelocityX(-this.speed);
      this.setFlipX(true);
    } else if (this.direction === -1 && this.x <= this.startX) {
      this.direction = 1;
      this.setVelocityX(this.speed);
      this.setFlipX(false);
    }
  }

  resetPosition() {
    this.x = this.initialX;
    this.y = this.initialY;
    this.direction = 1;
    this.setVelocityX(this.speed);
    this.setFlipX(false);
  }
}

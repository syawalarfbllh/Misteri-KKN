// ============================================================
// FILE: src/scenes/SkinStoreScene.js
// Toko Skin — gaya RPG klasik, senada dengan TitleScene:
// - Kartu skin berisi pratinjau figur asli (tekstur stand dari sheet)
// - Beli dengan koin dompet (SkinManager) atau pakai yang dimiliki
// - Saldo, status (TERJUAL/TERPAKAI), dan notifikasi koin kurang
// ============================================================
import Phaser from "kkn:vendor/phaser-adapter.js";
import AudioManager from "kkn:src/utils/AudioManager.js";
import SkinManager, { SKINS } from "kkn:src/utils/SkinManager.js";

const C = {
  text: '#d8d0ba',
  dim: '#8a8574',
  gold: '#e3c87f',
  goldSoft: 0xb39b62,
  green: '#9cc98a',
  danger: '#c96a5a',
  panel: 0x0c0e12,
  line: 0x4a4436
};

export default class SkinStoreScene extends Phaser.Scene {
  constructor() {
    super('SkinStoreScene');
  }

  create() {
    const { width, height } = this.scale;

    AudioManager.playMusic(this, 'bgm_opening', true);
    this.input.once('pointerdown', () => AudioManager.unlockAudio(this));

    this.add.rectangle(width / 2, height / 2, width, height, 0x05070a, 0.96).setDepth(0);

    // Judul & saldo dompet
    this.add.text(width / 2, 64, 'TOKO SKIN', {
      fontFamily: 'Georgia, serif', fontSize: '34px', color: C.gold,
      stroke: '#000000', strokeThickness: 4
    }).setOrigin(0.5).setDepth(5);

    this.add.text(width / 2, 104, 'Belanjakan koin dari perjalananmu', {
      fontFamily: 'Georgia, serif', fontSize: '14px', color: C.dim
    }).setOrigin(0.5).setDepth(5);

    this.walletText = this.add.text(width / 2, 136, '', {
      fontFamily: 'Georgia, serif', fontSize: '17px', color: '#ffd76a',
      stroke: '#000000', strokeThickness: 3
    }).setOrigin(0.5).setDepth(5);

    // ===== Pratinjau skin terpilih (kiri) =====
    const previewX = Math.max(150, width / 2 - 390);
    const previewY = height / 2 + 30;

    this.previewBox = this.add.rectangle(previewX, previewY, 220, 320, C.panel, 0.9)
      .setStrokeStyle(1, C.goldSoft).setDepth(3);

    this.preview = this.add.image(previewX, previewY + 14, 'player')
      .setScale(0.155, 0.155).setDepth(4);

    this.previewName = this.add.text(previewX, previewY - 124, '', {
      fontFamily: 'Georgia, serif', fontSize: '17px', color: C.gold, fontStyle: 'bold'
    }).setOrigin(0.5).setDepth(5);

    this.previewDesc = this.add.text(previewX, previewY + 128, '', {
      fontFamily: 'Georgia, serif', fontSize: '12px', color: C.dim,
      align: 'center', lineSpacing: 4
    }).setOrigin(0.5, 0).setDepth(5);

    // ===== Kartu skin (tengah-kanan) =====
    const cardX = width / 2 + 70;
    const cardTop = 190;
    const cardH = 132;
    this.cardViews = [];

    SKINS.forEach((skin, i) => {
      const y = cardTop + i * (cardH + 20);
      const card = this.add.container(cardX, y).setDepth(4);

      const bg = this.add.rectangle(0, 0, 580, cardH, C.panel, 0.9)
        .setStrokeStyle(1, C.line);
      const name = this.add.text(-255, -44, skin.name, {
        fontFamily: 'Georgia, serif', fontSize: '18px', color: C.text, fontStyle: 'bold'
      }).setOrigin(0, 0.5);
      const desc = this.add.text(-255, -10, skin.desc, {
        fontFamily: 'Georgia, serif', fontSize: '12px', color: C.dim, lineSpacing: 3
      }).setOrigin(0, 0);
      const price = this.add.text(140, -44, '', {
        fontFamily: 'Georgia, serif', fontSize: '15px', color: '#ffd76a'
      }).setOrigin(0, 0.5);

      const btnBg = this.add.rectangle(190, 38, 150, 34, 0x14161c, 1)
        .setStrokeStyle(1, C.goldSoft);
      const btnText = this.add.text(190, 38, '', {
        fontFamily: 'Georgia, serif', fontSize: '13px', color: C.gold, fontStyle: 'bold'
      }).setOrigin(0.5);

      card.add([bg, name, desc, price, btnBg, btnText]);
      card.setSize(580, cardH);
      card.setInteractive({ useHandCursor: true });
      card.on('pointerover', () => this.showPreview(skin.id));
      card.on('pointerdown', () => this.showPreview(skin.id));

      btnBg.setInteractive({ useHandCursor: true });
      btnBg.on('pointerover', () => btnBg.setFillStyle(0x22252e, 1));
      btnBg.on('pointerout', () => btnBg.setFillStyle(0x14161c, 1));
      btnBg.on('pointerdown', () => this.onCardAction(skin.id));

      this.cardViews.push({ skin, bg, price, btnBg, btnText });
    });

    // Notifikasi hasil aksi
    this.noticeText = this.add.text(width / 2, height - 100, '', {
      fontFamily: 'Georgia, serif', fontSize: '14px', color: C.danger
    }).setOrigin(0.5).setDepth(6);

    // Kembali ke menu utama (klik atau ESC)
    const backBtn = this.add.text(width / 2, height - 54, 'KEMBALI [ESC]', {
      fontFamily: 'Georgia, serif', fontSize: '15px', color: C.dim, letterSpacing: 2
    }).setOrigin(0.5).setInteractive({ useHandCursor: true }).setDepth(6);
    backBtn.on('pointerover', () => backBtn.setColor(C.gold));
    backBtn.on('pointerout', () => backBtn.setColor(C.dim));
    backBtn.on('pointerdown', () => this.goBack());
    this.input.keyboard.on('keydown-ESC', () => this.goBack());

    this.refresh();
    this.showPreview(SkinManager.getEquipped());
  }

  /** Tampilkan skin di panel pratinjau kiri */
  showPreview(id) {
    const skin = SKINS.find(s => s.id === id);
    if (!skin) return;

    const texKey = 'skin_' + id + '_stand';
    const tex = this.textures.exists(texKey) ? texKey : 'player';
    this.preview.setTexture(tex);
    this.previewName.setText(skin.name);
    this.previewDesc.setText(skin.desc);
    this.previewBox.setStrokeStyle(1, skin.accent || C.goldSoft);
  }

  /** Aksi kartu: beli bila belum dimiliki, pakai bila sudah */
  onCardAction(id) {
    AudioManager.playButtonClick();

    if (!SkinManager.isOwned(id)) {
      const result = SkinManager.buy(id);
      if (result === 'purchased') {
        AudioManager.playGoal();
        this.noticeText.setColor(C.green).setText('Skin dibeli dan langsung dipakai!');
      } else {
        const skin = SKINS.find(s => s.id === id);
        const need = skin.price - SkinManager.coins;
        this.noticeText.setColor(C.danger)
          .setText('Koin kurang ' + need + ' - kumpulkan lagi di perjalanan!');
      }
    } else if (SkinManager.getEquipped() !== id) {
      SkinManager.equip(id);
      this.noticeText.setColor(C.green).setText('Skin dipakai!');
    } else {
      this.noticeText.setColor(C.dim).setText('Skin ini sudah kamu pakai.');
    }

    this.refresh();
    this.showPreview(SkinManager.getEquipped());
  }

  /** Perbarui saldo, harga, dan label tombol semua kartu */
  refresh() {
    const equipped = SkinManager.getEquipped();
    this.walletText.setText('KOIN: ' + SkinManager.coins);

    this.cardViews.forEach(v => {
      const owned = SkinManager.isOwned(v.skin.id);
      const equippedNow = equipped === v.skin.id;

      v.price.setText(owned ? '' : v.skin.price + ' KOIN');
      v.btnText.setText(equippedNow ? 'TERPAKAI' : (owned ? 'PAKAI' : 'BELI'));
      v.btnText.setColor(
        equippedNow ? C.green : (owned ? C.gold : (SkinManager.coins >= v.skin.price ? '#ffd76a' : C.dim))
      );
      v.bg.setStrokeStyle(1, equippedNow ? 0x9cc98a : C.line);
    });
  }

  goBack() {
    AudioManager.playButtonClick();
    this.cameras.main.fade(220, 0, 0, 0);
    this.time.delayedCall(240, () => this.scene.start('TitleScene'));
  }
}

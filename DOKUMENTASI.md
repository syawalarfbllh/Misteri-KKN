# 📖 DOKUMENTASI LENGKAP — MISTERI KKN

> **Game 2D Horror Adventure Platformer bertema KKN (Kuliah Kerja Nyata) di desa terpencil Indonesia**
> Dibangun dengan **Phaser 3.88** + **Vite 6**, siap di-deploy ke web dan dikemas menjadi APK Android via Capacitor.
> Versi dokumentasi: 1.0 • Terakhir diperbarui: 31 Oktober 2026

> [!IMPORTANT]
> **Untuk UTS Pemrograman Game:** dokumen **Game Design Document (GDD)** yang
> memuat **Idea, Feedback Loop, Cerita, dan Pengaturan Kesulitan** tersedia di
> file [GDD.md](GDD.md) — beserta pemetaan tiap syarat ke file implementasinya.

---

## 📑 Daftar Isi

1. [Ringkasan Project](#1-ringkasan-project)
2. [Teknologi yang Digunakan](#2-teknologi-yang-digunakan)
3. [Struktur Direktori](#3-struktur-direktori)
4. [Arsitektur Game](#4-arsitektur-game)
5. [Alur Permainan (Game Flow)](#5-alur-permainan-game-flow)
6. [Detail Setiap Scene](#6-detail-setiap-scene)
7. [Entitas: Player & Ghost](#7-entitas-player--ghost)
8. [Konfigurasi Level](#8-konfigurasi-level)
9. [Sistem Audio (AudioManager)](#9-sistem-audio-audiomanager)
10. [Pipeline Aset & Pemrosesan Tekstur](#10-pipeline-aset--pemrosesan-tekstur)
11. [Kontrol Permainan](#11-kontrol-permainan)
12. [Sistem Skor & Koleksi](#12-sistem-skor--koleksi)
13. [Instalasi & Menjalankan Project](#13-instalasi--menjalankan-project)
14. [Build Produksi & Deployment](#14-build-produksi--deployment)
15. [Packaging APK Android (Capacitor)](#15-packaging-apk-android-capacitor)
16. [Panduan Kolaborasi Tim (Git)](#16-panduan-kolaborasi-tim-git)
17. [Referensi API Kode](#17-referensi-api-kode)
18. [Level Editor (Edit Game Langsung di Website)](#18-level-editor-edit-game-langsung-di-website)
19. [Catatan Pengembangan & Ide Lanjutan](#19-catatan-pengembangan--ide-lanjutan)

---

## 1. Ringkasan Project

**Misteri KKN** adalah game platformer 2D bergaya horor tradisional Indonesia. Pemain berperan sebagai mahasiswa KKN yang harus melintasi 3 zona bahaya di Desa Alas Keramat:

| Level | Zona | Suasana | Tantangan Utama |
|---|---|---|---|
| 1 | **Desa KKN** | Sore, sawah & gubuk bambu | Celah jembatan bambu runtuh, 2 hantu |
| 2 | **Hutan Angker** | Malam berkabut | Jurang tebing retak, hantu lebih cepat |
| 3 | **Dunia Mistis** | Maghrib, pelataran candi kuno | Retakan ubin candi, hantu tercepat |

**Tujuan akhir**: mencapai **Posko KKN** di ujung kanan setiap level, mengumpulkan koin & jamu tolak bala, menghindari Kuntilanak, dan tidak terperosok jurang.

**Karakteristik teknis penting:**
- Resolusi game tetap **960×540 (landscape)** dengan mode `Phaser.Scale.FIT` — otomatis menyesuaikan layar apa pun.
- Panjang tiap level **3240 px** dengan kamera dinamis (follow + deadzone).
- Fisika **Arcade Physics** dengan gravitasi `y = 950`.
- Seluruh animasi karakter bersifat **prosedural** (squash & stretch via transformasi) — tanpa sprite sheet.
- Audio BGM memakai file musik asli; **SFX disintesis langsung** lewat Web Audio API (tanpa file eksternal).

---

## 2. Teknologi yang Digunakan

| Komponen | Teknologi | Versi | Fungsi |
|---|---|---|---|
| Game Engine | Phaser | ^3.88.2 | Rendering canvas, fisika arcade, input, audio, tween |
| Bundler | Vite | ^6.2.0 | Dev server, bundling produksi, HMR |
| Bahasa | JavaScript (ES Module) | — | `"type": "module"` di package.json |
| Audio SFX | Web Audio API | — | Sintesis osilator realtime |
| Persistensi | localStorage | — | Menyimpan pengaturan audio |
| (Opsional) | Capacitor | — | Packaging APK Android |

### Script NPM

| Script | Perintah | Fungsi |
|---|---|---|
| `dev` | `npm run dev` | Menjalankan dev server di `http://localhost:3000` |
| `build` | `npm run build` | Build produksi ke folder `dist/` (dengan sourcemap) |
| `preview` | `npm run preview` | Melakukan preview hasil build |

---

## 3. Struktur Direktori

```text
KKN/
├── .gitignore                  # Mengabaikan node_modules, dist, file log
├── index.html                  # Entry HTML: viewport mobile-ready, container #game-container
├── package.json                # Metadata & dependensi (phaser, vite)
├── vite.config.js              # Base './', port 3000, assetsInclude m4a/mp3
├── README.md                   # Dokumentasi ringkas & panduan tim
├── DOKUMENTASI.md              # File ini — dokumentasi teknis lengkap
├── assets/
│   ├── audio/                  # Musik latar asli
│   │   ├── Opening.mp3         #   BGM menu, story, dan ending
│   │   ├── Level 1.mp3         #   BGM Level 1 (Desa)
│   │   ├── Level 2.mp3         #   BGM Level 2 (Hutan)
│   │   └── Level 3.m4a         #   BGM Level 3 (Candi)
│   ├── background/             # Latar belakang level
│   │   ├── latar level 1.png   #   Latar desa (dipakai Level 1 & slide cerita)
│   │   ├── latar level 2.png   #   Latar hutan (dipakai Level 2 & slide cerita)
│   │   ├── latar level 3.png   #   Latar mistis (dipakai Level 3 & slide cerita)
│   │   └── Moonlit KKN Village Outpost.png   # Posko (title screen & epilog)
│   ├── karakter/
│   │   ├── CHARACTER.jpg       # Sprite mahasiswa KKN (diproses jadi tekstur 'player')
│   │   └── GHOST.png           # Sprite Kuntilanak (diproses jadi tekstur 'ghost')
│   ├── environment/
│   │   ├── Moonlit Pixel-Art Sinkhole.png  # Dimuat dengan key 'sinkhole' (belum dipakai)
│   │   ├── pijakan.png         #   Pijakan melayang (di-crop presisi 536×200)
│   │   ├── posko kkn.png       #   Gambar posko tujuan akhir (key 'posko')
│   │   └── Posko.jpg           #   (ada di folder, belum dimuat oleh kode)
│   └── object/
│       ├── COIN.png            # Koin emas (diproses jadi tekstur 'coin')
│       └── JAMU.png            # Botol jamu (diproses jadi tekstur 'jamu')
├── dist/                       # Hasil build produksi (di-generate)
└── src/
    ├── main.js                 # Bootstrap: guard HMR, init Phaser.Game
    ├── config.js               # GameConfig: resolusi, fisika, daftar scene
    ├── entities/
    │   ├── Player.js           # Karakter mahasiswa (gerak, lompat, animasi prosedural)
    │   └── Ghost.js            # Musuh Kuntilanak (patroli bolak-balik)
    ├── scenes/
    │   ├── BootScene.js        # Preload aset + ekstraksi transparansi tekstur
    │   ├── TitleScene.js       # Menu utama (judul, partikel, 4 tombol)
    │   ├── StoryScene.js       # Cerita pembuka 3 bab (typewriter)
    │   ├── InstructionsScene.js# Petunjuk permainan (mode 'menu' & 'briefing')
    │   ├── GameScene.js        # Gameplay inti + konfigurasi 3 level
    │   ├── AudioSettingsScene.js # Modal pengaturan audio (overlay)
    │   ├── EndingScene.js      # Epilog 3 bab + rekap skor + predikat
    │   └── LevelEditorScene.js # Level Editor (edit tanah/objek langsung di game)
    ├── editor/
    │   └── editorStore.js      # Penyimpanan override level (localStorage) + generator kode
    └── utils/
        └── AudioManager.js     # Singleton: BGM, SFX sintesis, localStorage
```

> ⚠️ **Catatan penamaan**: `latar level 1.png` dipakai sebagai latar **Level 1 (Desa)** pada key `bg_level_1` — penomoran nama file dan penomoran level sudah sesuai pemetaan di BootScene, tapi tetap hati-hati saat mengganti aset agar tidak tertukar.

---

## 4. Arsitektur Game

### 4.1 Diagram Alur Scene

```mermaid
flowchart TD
    A[main.js] --> B[BootScene]
    B -->|preload semua aset + proses tekstur| C[TitleScene]
    C -->|MULAI PETUALANGAN| D[StoryScene]
    C -->|PETUNJUK PERMAINAN| E[InstructionsScene mode menu]
    C -->|PENGATURAN SUARA| G[AudioSettingsScene overlay]
    D -->|selesai / lewati| E2[InstructionsScene mode briefing]
    E2 -->|MULAI LEVEL 1| F[GameScene level 1]
    E -->|KEMBALI| C
    F -->|capai Posko| F2[GameScene level 2]
    F2 -->|capai Posko| F3[GameScene level 3]
    F3 -->|capai Posko| H[EndingScene]
    H -->|MAIN LAGI| F
    H -->|MENU UTAMA| C
    F -.->|tekan M / tombol gear| G
```

### 4.2 Konfigurasi Inti (`src/config.js`)

| Parameter | Nilai | Keterangan |
|---|---|---|
| `type` | `Phaser.AUTO` | Renderer otomatis (WebGL → fallback Canvas) |
| `width` × `height` | 960 × 540 | Resolusi desain landscape 16:9 |
| `parent` | `game-container` | Elemen DOM tujuan canvas |
| `backgroundColor` | `#0f171e` | Biru malam berkabut |
| `scale.mode` | `Phaser.Scale.FIT` | Canvas menyesuaikan ukuran layar |
| `scale.autoCenter` | `CENTER_BOTH` | Canvas selalu di tengah |
| `physics.gravity.y` | 950 | Gravitasi arcade (px/s²) |
| `physics.debug` | false | Matikan debug body (ubah ke `true` untuk debugging hitbox) |

Urutan registrasi scene: `BootScene → TitleScene → StoryScene → InstructionsScene → GameScene → AudioSettingsScene → EndingScene`. Scene pertama yang auto-start adalah **BootScene** (indeks pertama array).

### 4.3 Bootstrap Aman (`src/main.js`)

```js
function initGame() {
  if (window.__PHASER_GAME__) return;   // Guard anti-duplicate (aman dari HMR Vite)
  const game = new Phaser.Game(GameConfig);
  window.__PHASER_GAME__ = game;
}
```
Game instance disimpan di `window.__PHASER_GAME__` agar tidak membuat dua canvas saat hot-reload.

---

## 5. Alur Permainan (Game Flow)

1. **BootScene** — layar "Memuat Seluruh Level & Aset Permainan...", memuat 4 background, 2 karakter, 3 objek, 1 pijakan, dan 4 musik. Setelah selesai, tekstur mentah diproses (crop + hapus background putih via BFS flood-fill) lalu langsung masuk TitleScene.
2. **TitleScene** — opening screen horor: background posko ber-zoom halus, vignette, 22 partikel kunang-kunang, kabut bergerak, judul "MISTERI KKN", dan 4 tombol menu. BGM Opening mengalun.
3. **StoryScene** — 3 bab cerita pembuka dengan efek **typewriter** (24 ms/karakter). Klik kotak dialog / tekan `SPASI`/`ENTER`: jika teks belum selesai → langsung tampilkan penuh; jika sudah → pindah bab. Ada tombol "LEWATI CERITA".
4. **InstructionsScene (briefing)** — panduan singkat 4 kartu sebelum main. Tekan `SPASI`/`ENTER` atau klik "MULAI LEVEL 1".
5. **GameScene** — gameplay inti per level (detail Bab 6 & 8).
6. Setelah Level 3 selesai → **EndingScene**: 3 epilog + rekap skor + predikat (`SURVIVOR KKN` / `MAHASISWA PEMBERANI` ≥120 poin / `MAHASISWA TELADAN` ≥250 poin). Tersedia "MAIN LAGI" dan "MENU UTAMA".

**Siklus kegagalan di GameScene:** pemain tersentuh hantu atau terperosok jurang → efek kamera shake/flash → knockback/animasi mati → fade → **reset progres level itu** (koin & jamu kembali, hantu reset posisi, skor dikembalikan ke skor awal level) → respawn di titik awal level. **Tidak ada sistem nyawa/hati** — kegagalan hanya mengulang level saat ini.

---

## 6. Detail Setiap Scene

### 6.1 BootScene (`src/scenes/BootScene.js`)

| Aspek | Detail |
|---|---|
| Tugas | Preload 14 aset + memproses 6 tekstur prosedural |
| Key background | `bg_level_1` (desa), `bg_level_2` (hutan), `bg_level_3` (candi), `bg_outpost` (posko) |
| Key entitas | `character_raw` → `player`, `ghost_raw` → `ghost`, `coin_raw` → `coin`, `jamu_raw` → `jamu`, `posko_raw` → `posko`, `pijakan_raw` → `pijakan`, `sinkhole` |
| Key audio | `bgm_opening`, `bgm_level_1`, `bgm_level_2`, `bgm_level_3` |

Metode penting:
- `extractTransparentTexture(sourceKey, targetKey, opts)` — memotong area sprite dari gambar mentah, lalu menghapus piksel background (umumnya putih ≥ RGB 235) dengan **BFS flood-fill dari tepi** agar lubang di dalam sprite tidak ikut terhapus. Hasilnya tekstur canvas transparan.
- `processAllTextures()` — memanggil ekstraksi untuk player, ghost, coin, jamu, posko; serta crop manual `pijakan.png` pada koordinat `(70, 72)` ukuran **536×200**.

### 6.2 TitleScene (`src/scenes/TitleScene.js`)

- BGM: `bgm_opening` (loop) + unlock audio context pada klik pertama.
- Background `bg_outpost` dengan tween zoom 1.12 → 1.16 (yoyo, 5.5 s).
- Vignette gelap berlapis + kabut bawah bergerak + 22 partikel orbs (hijau `0x6ee7b7` / kuning `0xfde047`).
- Judul bergaya serif emas dengan stroke merah tua + efek mengambang.
- Tombol menu (container interaktif, hover memperbesar 1.04× + ubah warna aksen):
  1. `MULAI PETUALANGAN` → StoryScene
  2. `PETUNJUK PERMAINAN` → InstructionsScene (mode `menu`)
  3. `PENGATURAN SUARA` → AudioSettingsScene (launch overlay)
  4. `KELUAR` → modal konfirmasi keluar (info menutup tab)
- Footer versi: `v1.0.0 • 2D Indonesian Horror Adventure Platformer • Phaser 3`.

### 6.3 StoryScene (`src/scenes/StoryScene.js`)

- 3 slide: **BAB I** (kedatangan di desa, aktor `player`), **BAB II** (jurang runtuh & teror, aktor `ghost`), **BAB III** (misi menuju posko, aktor `posko`).
- Letterbox sinematik atas-bawah, indikator titik `● ○ ○`, panel dialog "parchment" dengan hiasan sudut emas.
- Typewriter 24 ms/karakter; klik dialog / `SPASI` / `ENTER` untuk percepat atau lanjut.
- Tombol: `LANJUT` dan `LEWATI CERITA`. Setelah selesai → InstructionsScene mode `briefing`.

### 6.4 InstructionsScene (`src/scenes/InstructionsScene.js`)

Dua mode via `init(data)`:
- `mode: 'menu'` — judul "PETUNJUK LENGKAP PERMAINAN", tombol kembali ke menu.
- `mode: 'briefing'` — judul "PANDUAN SINGKAT SEBELUM LEVEL 1", tombol "MULAI LEVEL 1" + shortcut `SPASI`/`ENTER`.

Memuat 4 kartu panduan: **Kontrol Gerakan** (biru), **Jurang & Gangguan Gaib** (merah), **Item Bekal** (kuning), **Misi/Menang/Kalah** (hijau) — lengkap dengan keycap visual dan tips.

### 6.5 GameScene (`src/scenes/GameScene.js`) — Scene Inti (~963 baris)

Alur `create()`:
1. Mainkan BGM sesuai level.
2. Reset status koleksi (`totalCoins`, `collectedCoins`, `totalJamus`, `collectedJamus`, `isLevelCompleted`).
3. Dunia: lebar **3240 px**, tinggi 540, batas fisika +250 px ke bawah (untuk deteksi jatuh).
4. `createBackground()` — 2 panel background 1620 px (panel kedua di-flip X) membentuk panorama mulus, di-tint `ambientColor` per level.
5. `createPlatforms()` — grup statis: **ground segmen** (persegi transparan 220 px tebal, solid 4 arah) mengikuti array `grounds` konfigurasi level + **pijakan melayang** via `addPlatform()` (aset `pijakan`, hitbox presisi di area rumput, offset atas 16% tinggi, lebar body 94%).
6. `createChasms()` — menggambar **dekorasi bibir jurang** per tema level dengan Graphics (kayu bambu patah untuk Level 1, tanah & akar lumut untuk Level 2, batu andesit candi untuk Level 3). Area celah itu sendiri sengaja **tidak diberi kotak/overlay** agar background asli terlihat natural.
7. `createGoal()` — gambar `posko` (170×85, origin bawah) + zone fisika 80×80 + label "POSKO KKN" + tween berkedip halus.
8. Instansiasi `Player`, collider dengan platform.
9. `createGhosts()` — grup Ghost + `overlap` → `handlePlayerHitGhost`.
10. `createCollectibles()` — grup koin (18×16 px) & jamu (20×26 px) dengan tween mengambang; overlap memakai **cek presisi manual** (`checkCoinOverlap` jarak titik-ke-AABB radius 6.5 px; `checkJamuOverlap` AABB 14×20 px) agar hanya terambil saat benar-benar disentuh. Overlap zone posko → `reachGoal`.
11. `setupCamera()` — follow player lerp 0.08, deadzone 60×30, bounds 0–3240.
12. `createHUD()` — panel kiri-atas: judul level, statistik skor/koin/jamu, petunjuk kontrol, tombol `SUARA`.

Alur `update()`:
- `M` → buka pengaturan suara; `1`/`2`/`3` → lompat ke level itu (pintasan pengujian, skor 0).
- Jika level selesai: `SPASI`/`ENTER` → level berikutnya atau EndingScene; `R` → ulang level.
- `R` saat bermain → `resetLevelProgress()` (respawn tanpa restart scene).
- Update player & semua hantu; deteksi jatuh: `player.y > 560` → `handlePlayerFall()`.

Kegagalan & penyelesaian:
- `handlePlayerHitGhost()` — shake kamera + flash merah + teks melayang "TERKENA GANGGUAN GAIB!" + knockback player, lalu reset.
- `reachGoal()` — flash putih, fanfare, panel hasil (skor, koin, jamu) + tombol lanjut. Level 3 → "LIHAT CERITA PENUTUP".
- `switchLevel()` — fade → `scene.restart({level, score})` menjaga skor antar level.
- `resetLevelProgress()` — kembalikan skor ke `levelStartScore`, aktifkan kembali semua koin/jamu, reset posisi hantu, respawn player.

### 6.6 AudioSettingsScene (`src/scenes/AudioSettingsScene.js`)

Modal overlay (di-launch, bukan menggantikan scene): panel 540×390 dengan dua seksi — **BGM** dan **SFX**. Tiap seksi punya: toggle AKTIF/MATI, slider bar (klik langsung untuk set volume), tombol `-`/`+` (langkah 10%), label persen. Perubahan langsung tersimpan ke localStorage. Tutup via tombol `SIMPAN & TUTUP`, `ESC`, atau `ENTER` → `scene.resume(returnTo)`.

### 6.7 EndingScene (`src/scenes/EndingScene.js`)

- Fanfare `playVictory()` + BGM opening setelah 800 ms; background posko tint hangat fajar `0xffe4cc`.
- 3 epilog: tiba di posko → kelompok selamat bersatu → laporan akhir (slide ke-3 menampilkan **panel statistik**).
- Predikat akhir berdasarkan skor: ≥250 tiga bintang, ≥120 dua bintang, selain itu satu bintang (SURVIVOR KKN).
- Slide terakhir menyembunyikan tombol LANJUT dan menampilkan `MAIN LAGI` (ke GameScene level 1, skor 0) dan `MENU UTAMA`.

---

## 7. Entitas: Player & Ghost

### 7.1 Player (`src/entities/Player.js`)

Turunan `Phaser.Physics.Arcade.Sprite` dengan **teknik dual-layer**: sprite fisika disembunyikan (`alpha 0`) dan visual digambar oleh objek image terpisah (`this.visual`) — sehingga animasi squash/stretch tidak mengubah hitbox fisika.

| Properti | Nilai | Keterangan |
|---|---|---|
| `baseScaleX/Y` | 0.073 | Tinggi visual ±59 px |
| Hitbox (`setSize`) | 240×765, offset (95, 30) | Presisi selebar tubuh |
| `moveSpeed` | 210 px/s | Kecepatan jalan |
| `jumpForce` | 440 px/s | Ketinggian lompat maks ±100 px |

**Mekanik gerak:**
- Input: `A`/`D`/panah + lompat `W`/`↑`/`SPASI`.
- **Variable jump ala Mario**: jika tombol lompat dilepas saat `velocity.y < -120`, kecepatan vertikal dipotong 50% → lompatan pendek.
- Deteksi tanah: `body.blocked.down || body.touching.down`.

**Animasi prosedural** (`updateProceduralAnimation`):

| Kondisi | Efek Visual |
|---|---|
| Idle | Nafas naik-turun halus (sin, amplitudo 1.2 px, skala Y ±1.4%) |
| Jalan | Ayunan langkah ritmis, condong depan 0.04 rad, bob 1.8 px |
| Lompat | Stretch vertikal (Y 1.04, X 0.97) + kemiringan arah |
| Jatuh | Kompresi ringan (Y 0.98, X 1.02) |
| Head bump | Kepala membentur pijakan dari bawah: kompresi + SFX thump (cooldown 280 ms) |
| Mendarat | Squash (Y −5%, X +4%) yang meluruh |
| Kena hantu | `triggerGhostHit()`: knockback (±100, −200), kelap-kelip merah 5×, rotasi kejut |

Metode lain: `die()` (jatuh ke jurang: tint merah, lompat kecil ke atas, SFX), `respawn(x, y)` (reset semua state & visual), `destroy()` (bersihkan objek visual).

### 7.2 Ghost (`src/entities/Ghost.js`)

Turunan sprite fisika, **tanpa gravitasi & immovable** (melayang).

| Properti | Nilai | Keterangan |
|---|---|---|
| Skala | 0.056 | Tinggi visual ±66 px |
| Hitbox | 200×950, offset (190, 80) | Hanya inti tubuh + kepala, **tidak termasuk rambut samping** (adil untuk pemain) |
| Patroli | `startX`–`endX` = x ± patrolDistance/2 | Bolak-balik horizontal |
| Kecepatan | 42–64 px/s (naik tiap level) | Dikonfigurasi per level |

Efek gaib: alpha berdenyut 0.70→0.92 dan gelombang melayang vertikal ±6 px (tween yoyo). Metode `resetPosition()` dipakai saat level diulang.

---

## 8. Konfigurasi Level

Seluruh data level ada di konstanta `LEVEL_CONFIGS` (atas file GameScene.js). Skema tiap level:

```js
{
  title, bgKey, description, ambientColor,
  groundY,                       // tinggi tanah default
  spawnPoint: { x, y },          // titik respawn
  grounds: [{ start, end, y }],  // segmen tanah solid (px)
  chasms: [{ left, right, leftY, rightY, type }],  // celah jurang + tema dekorasi
  platforms: [{ x, y, w, h }],   // pijakan melayang (aset pijakan.png)
  ghosts: [{ x, y, patrol, speed }],
  coins: [{ x, y }], jamus: [{ x, y }],
  goalX, goalY                   // posisi Posko KKN
}
```

### Ringkasan Data Level

| Parameter | Level 1 — Desa KKN (Sore) | Level 2 — Hutan Angker (Malam) | Level 3 — Dunia Mistis (Maghrib) |
|---|---|---|---|
| `bgKey` | `bg_level_1` | `bg_level_2` | `bg_level_3` |
| `ambientColor` | `0xfffcf5` (hangat senja) | `0xd8e6f8` (dingin berkabut) | `0xffe6db` (merah maghrib) |
| Segmen tanah | 6 segmen | 7 segmen | 7 segmen |
| Jurang | 2 (`bridge_collapse`) | 3 (`cliff_fracture`) | 3 (`temple_ruin`) |
| Pijakan | 6 | 7 | 7 |
| Hantu | 2 (speed 42–45) | 2 (speed 52–56) | 2 (speed 58–64) |
| Koin | 11 (×10 poin = 110) | 12 (×10 = 120) | 12 (×10 = 120) |
| Jamu | 3 (×50 = 150) | 4 (×50 = 200) | 4 (×50 = 200) |
| Skor maks level | **260** | **320** | **320** |
| Tujuan (`goalX`) | 3050 | 3050 | 3050 |

> 💡 **Skor maksimal seluruh game = 900 poin** (260+320+320). Ambang predikat ending: 250 (tiga bintang) dan 120 (dua bintang) — dicapai berdasarkan akumulasi skor lintas level.

---

## 9. Sistem Audio (AudioManager)

Singleton (`export default new AudioManager()`) di `src/utils/AudioManager.js`.

### 9.1 BGM (file musik asli)

| Key | File | Dipakai di |
|---|---|---|
| `bgm_opening` | Opening.mp3 | Title, Story, Instructions, Ending |
| `bgm_level_1` | Level 1.mp3 | GameScene Level 1 |
| `bgm_level_2` | Level 2.mp3 | GameScene Level 2 |
| `bgm_level_3` | Level 3.m4a | GameScene Level 3 |

`playMusic(scene, key, loop)` — jika lagu yang sama sedang berjalan, hanya menyesuaikan volume (anti-restart saat pindah scene); jika berbeda, hentikan yang lama lalu putar baru.

### 9.2 SFX (sintesis Web Audio API)

Semua SFX dihasilkan `playTone(freq, type, duration, startVol, endVol, freqSlideTo)` — osilator + gain envelope eksponensial, **tanpa file audio eksternal**:

| Metode | Karakter Suara | Parameter |
|---|---|---|
| `playJump()` | Spring chirp naik | sine 200→460 Hz, 0.14 s |
| `playHeadBump()` | Thump benturan | square 130→75 Hz, 0.09 s |
| `playCoin()` | Chime ganda | sine 987.77 Hz + 1318.51 Hz (delay 70 ms) |
| `playJamu()` | Arpeggio 4 nada | triangle C5-E5-G5-C6 (75 ms/jeda) |
| `playHurt()` | Distorsi horor | sawtooth 160→45 Hz, 0.28 s |
| `playFall()` | Terperosok (pitch turun) | sawtooth 280→35 Hz, 0.5 s |
| `playButtonClick()` | Klik UI | sine 850→550 Hz, 0.04 s |
| `playGoal()` | Fanfare 4 nada | triangle 440-554-659-880 Hz |
| `playVictory()` | Fanfare tamat 5 nada | sine C5-E5-G5-C6-E6 |
| `playGameOver()` | Kekalahan horor | sawtooth A3 turun 4 nada |

### 9.3 Persistensi & Unlock

- Pengaturan tersimpan di `localStorage`: `kkn_music_enabled`, `kkn_music_volume` (default 0.7), `kkn_sfx_enabled`, `kkn_sfx_volume` (default 0.8).
- **Auto-unlock AudioContext** pada interaksi pertama (`pointerdown`/`keydown`/`touchstart` global) — mengikuti kebijakan autoplay browser.

---

## 10. Pipeline Aset & Pemrosesan Tekstur

Aset mentah berupa JPG/PNG **dengan latar solid** (bukan PNG transparan). BootScene mengubahnya menjadi sprite game siap pakai:

```mermaid
flowchart LR
    A[Gambar mentah JPG/PNG] -->|load.image| B[Tekstur raw]
    B -->|crop koordinat| C[Canvas offscreen]
    C -->|isBg deteksi piksel putih| D[BFS Flood-Fill dari tepi]
    D -->|alpha = 0| E[putImageData]
    E -->|textures.addCanvas| F[Tekstur final]
```

**Mengapa BFS flood-fill (bukan ganti semua piksel terang)?** Agar area berwarna sama dengan background yang berada **di dalam** siluet (mis. celah antar kaki) tidak ikut bolong — hanya piksel yang terhubung ke tepi luar yang di-transparansi-kan. Implementasinya dioptimalkan dengan `Uint8Array` (visited) dan `Int32Array` (queue) sehingga sangat cepat.

Parameter crop yang terpasang (koordinat piksel pada gambar mentah):

| Tekstur | cropX | cropY | cropW | cropH | Kriteria background |
|---|---|---|---|---|---|
| `player` | 180 | 20 | 430 | 810 | RGB ≥ 235 |
| `ghost` | 300 | 40 | 580 | 1190 | RGB ≥ 235 |
| `coin` | 340 | 180 | 820 | 680 | RGB ≥ 235 |
| `jamu` | 250 | 160 | 690 | 930 | RGB ≥ 235 |
| `posko` | 0 | 0 | full | full | abu terang ≥ 200 & kanal saling dekat (±18) |
| `pijakan` | crop manual: `drawImage(raw, 70, 72, 536, 200)` — tanpa ekstraksi alpha | | | | |

> ⚠️ Jika mengganti gambar karakter/objek dengan file baru, **sesuaikan ulang koordinat crop** di `BootScene.processAllTextures()` — nilai ini spesifik terhadap komposisi gambar saat ini.

---

## 11. Kontrol Permainan

### Gameplay

| Aksi | Tombol |
|---|---|
| Jalan kiri | `A` atau `←` |
| Jalan kanan | `D` atau `→` |
| Lompat (variable jump) | `W`, `↑`, atau `SPASI` |
| Ulang level / respawn | `R` |
| Pengaturan suara | `M` |

### Pintasan Pengujian (di GameScene)

| Tombol | Fungsi |
|---|---|
| `1` / `2` / `3` | Lompat langsung ke Level 1/2/3 (skor direset 0) |
| `SPASI` / `ENTER` | Lanjut level setelah menang / mulai Level 1 dari briefing |

### Menu & Narasi

| Konteks | Tombol |
|---|---|
| Story/Ending: percepat teks | klik kotak dialog, `SPASI`, atau `ENTER` |
| Instructions briefing: mulai | `SPASI` / `ENTER` |
| Audio settings: tutup | `ESC` / `ENTER` |

---

## 12. Sistem Skor & Koleksi

| Item | Nilai | Efek |
|---|---|---|
| Koin | +10 poin | SFX chime + teks melayang `+10` |
| Jamu | +50 poin | SFX arpeggio + teks `+50 JAMU!` |
| Posko | penyelesaian level | Fanfare + panel hasil |

- Skor **mengalir antar level** lewat `scene.restart({ level, score })`.
- `R` / kegagalan mengembalikan skor ke nilai awal level (`levelStartScore`).
- HUD realtime: `SKOR: n | KOIN: x/y | JAMU: x/y`.
- Predikat ending: ≥250 = MAHASISWA TELADAN & PENAKLUK TEROR DESA • ≥120 = MAHASISWA PEMBERANI • sisanya = SURVIVOR KKN.

---

## 13. Instalasi & Menjalankan Project

**Prasyarat:** Node.js ≥ 18 (disarankan LTS), npm.

```bash
# 1. Instal dependensi
npm install

# 2. Jalankan dev server (http://localhost:3000, host 0.0.0.0 → bisa diakses dari HP di jaringan sama)
npm run dev

# 3. Preview hasil build produksi
npm run build
npm run preview
```

Port & host diatur di `vite.config.js` (`server.port: 3000`, `host: '0.0.0.0'`, `open: false`).

---

## 14. Build Produksi & Deployment

```bash
npm run build
```

- Output: folder `dist/` — `assetsDir: 'assets'`, **sourcemap aktif** (memudahkan debugging; hapus `sourcemap: true` di vite.config.js jika ingin bundle lebih kecil).
- **`base: './'`** (path relatif) membuat `dist/` bisa di-host di subfolder mana pun (GitHub Pages, Netlify, Vercel, atau dibuka via server statis di WebView).
- Deploy cukup dengan mengunggah seluruh isi `dist/` ke hosting statis.

---

## 15. Packaging APK Android (Capacitor)

Struktur project sudah kompatibel 100%: viewport mobile-friendly di `index.html` (fullscreen, no-zoom, `viewport-fit=cover`) dan aset path relatif. Langkah packaging:

```bash
# 1. Instal Capacitor
npm install @capacitor/core @capacitor/cli @capacitor/android

# 2. Inisialisasi (web-dir menunjuk ke hasil build Vite)
npx cap init "Misteri KKN" "com.misterikkn.game" --web-dir dist

# 3. Build web + sinkron ke project Android
npm run build
npx cap add android
npx cap copy

# 4. Buka di Android Studio untuk build APK/AAB
npx cap open android
```

Di Android Studio: **Build → Build Bundle(s)/APK(s) → Build APK(s)**. Untuk Play Store gunakan Build AAB + signing release.

---

## 16. Panduan Kolaborasi Tim (Git)

### Push perdana (laptop 1)
```bash
git init
git add .
git commit -m "feat: inisialisasi fondasi dasar phaser 3 misteri kkn"
git branch -M main
git remote add origin <URL_REPOSITORY_GITHUB>
git push -u origin main
```

### Setup laptop teman (laptop 2)
```bash
git clone <URL_REPOSITORY_GITHUB>
cd KKN
npm install
npm run dev
```

### Alur kerja harian (best practice)
```bash
git pull origin main                       # selalu tarik sebelum coding
git checkout -b fitur-musuh-pocong         # kerjakan di branch fitur
# ...coding...
git add .
git commit -m "feat: menambahkan rintangan pocong"
git push origin fitur-musuh-pocong         # lalu buka Pull Request di GitHub
```

**Pembagian kerja yang disarankan berdasarkan arsitektur file:**

| Area | File yang disentuh |
|---|---|
| Level design | `LEVEL_CONFIGS` di `src/scenes/GameScene.js` |
| Konten cerita | array `slides` di `StoryScene.js` & `EndingScene.js` |
| Visual & UI scene | `TitleScene.js`, `InstructionsScene.js`, `AudioSettingsScene.js` |
| Mekanik karakter | `src/entities/Player.js` |
| Musuh | `src/entities/Ghost.js` |
| Audio | `src/utils/AudioManager.js` + `assets/audio/` |
| Aset | `BootScene.js` (crop) + `assets/` |

---

## 17. Referensi API Kode

### `Player` (`src/entities/Player.js`)

| Metode | Deskripsi |
|---|---|
| `constructor(scene, x, y)` | Buat sprite fisika (tersembunyi) + objek visual terpisah |
| `update(time, delta)` | Baca input, atur velocity, panggil animasi prosedural |
| `triggerGhostHit(callback)` | Mati kena hantu: knockback + kelap-kelip merah, panggil callback setelahnya |
| `die(callback)` | Mati terperosok: tint merah + SFX, callback 500 ms |
| `respawn(x, y)` | Reset seluruh state & visual ke titik spawn |

### `Ghost` (`src/entities/Ghost.js`)

| Metode | Deskripsi |
|---|---|
| `constructor(scene, x, y, patrolDistance=160, speed=50)` | Buat hantu melayang + tween alpha & levitasi |
| `update()` | Balik arah saat mencapai batas patroli |
| `resetPosition()` | Kembali ke posisi & arah awal |

### `AudioManager` (`src/utils/AudioManager.js`)

| Metode | Deskripsi |
|---|---|
| `unlockAudio(scene?)` | Resume AudioContext (kebijakan autoplay) |
| `playMusic(scene, key, loop=true)` | Putar BGM anti-duplikat |
| `stopMusic(scene?)` | Hentikan & hancurkan BGM aktif |
| `setMusicVolume(v)` / `setSfxVolume(v)` | Set volume 0–1 + simpan localStorage |
| `setMusicEnabled(b)` / `setSfxEnabled(b)` | Toggle on/off + simpan |
| `playJump/HeadBump/Coin/Jamu/Hurt/Fall/ButtonClick/Goal/Victory/GameOver()` | SFX sintesis |

### `GameScene` (metode kunci)

| Metode | Deskripsi |
|---|---|
| `createBackground()` | Panorama 2 panel (panel ke-2 flipX) + tint ambient |
| `createPlatforms()` / `addPlatform(x,y,w,h)` | Ground segmen & pijakan hitbox presisi |
| `createChasms()` | Dekorasi bibir jurang per tema level |
| `createGoal()` | Posko + zone finish + label |
| `createGhosts()` / `createCollectibles()` | Spawn musuh, koin, jamu + overlap handler |
| `checkCoinOverlap` / `checkJamuOverlap` | Validasi sentuhan presisi sebelum collect |
| `collectCoin` / `collectJamu` | Tambah skor, SFX, teks melayang |
| `reachGoal()` | Selesaikan level, tampilkan panel hasil |
| `switchLevel(target, score)` | Restart scene ke level lain membawa skor |
| `resetLevelProgress()` | Reset item & respawn tanpa reload scene |
| `handlePlayerHitGhost` / `handlePlayerFall` | Dua jalur kegagalan pemain |

---

## 18. Level Editor (Edit Game Langsung di Website)

Level Editor memungkinkan kamu mengedit **background, tanah, pijakan, hantu, koin, jamu, titik spawn, dan Posko** secara visual langsung di dalam game — tanpa menyentuh kode.

### Cara Masuk
Menu Utama → tombol **LEVEL EDITOR (DEV)** (ungu, di bawah KELUAR).

### Fitur Editor

| Fitur | Cara Pakai |
|---|---|
| Pindah objek | Drag objek (snap otomatis ke grid 10px) |
| Atur panjang tanah | Drag tepi kiri/kanan persegi tanah |
| Naik-turun tanah | Drag badan tanah vertikal, atau tombol Y ±10 di panel properti |
| Ganti background | Chip BG: Desa/Hutan/Candi di panel kiri atas |
| Nada warna ambient | Chip Senja/Kabut/Maghrib |
| Patroli hantu | Drag hantu + atur PATR ±20 & SPD ±5 di panel properti; garis pink = jangkauan |
| Tambah objek | Tombol + TANAH / + PIJAKAN / + HANTU / + KOIN / + JAMU di bawah (muncul di tengah layar) |
| Hapus objek | Pilih objek → tombol DELETE atau 🗓 HAPUS di panel properti |
| Geser layar | Drag kanan/tengah mouse, panah/WASD, atau klik minimap bawah |
| Zoom | Scroll roda mouse (memusat ke kursor) |
| Ganti level | Chip LEVEL 1/2/3 atau tombol angka 1/2/3 |
| Uji langsung | Tombol UJI MAIN (T) — mainkan level hasil editan |

### Penyimpanan
- **Autosave**: setiap perubahan langsung tersimpan ke `localStorage` (key `kkn_level_overrides_v1`) dan **otomatis dipakai oleh GameScene** saat level dimainkan.
- **RESET LEVEL / RESET SEMUA**: kembalikan ke konfigurasi asli kode.

### Membuat Perubahan Menjadi Permanen (2 cara)
1. **Export Kode**: tombol 💾 EXPORT KODE menghasilkan isi file `src/config/levels.js` lengkap — salin-tempel (atau Download) ke file tersebut, lalu perubahan menjadi permanen di source code dan tidak lagi bergantung localStorage.
2. **Import JSON**: tombol 📥 IMPORT JSON menerima format `{ "1": {...}, "2": {...}, "3": {...} }` untuk berbagi konfigurasi antar developer.

### Arsitektur Editor
```text
src/config/levels.js      # LEVEL_CONFIGS default (sumber kebenaran kode)
src/editor/editorStore.js # override localStorage + deriveChasms + generator kode
src/scenes/LevelEditorScene.js # UI editor visual
GameScene.init()          # memuat level via EditorStore.getLevel()
```

> Catatan: `chasms` (jurang) tidak perlu diedit manual — otomatis diturunkan dari celah antar segmen tanah (`deriveChasms`) setiap kali tanah diubah, dengan tema dekorasi per level (jembatan bambu / tebing hutan / ubin candi).

---

## 19. Catatan Pengembangan & Ide Lanjutan

### Potensi masalah / hal yang perlu diperhatikan
- **Portabilitas aset**: nama file mengandung **spasi & huruf kapital** (`latar level 1.png`, `CHARACTER.jpg`). Berjalan baik di Windows & Vite, tapi berisiko pada sistem case-sensitive saat refactor — pertimbangkan menyeragamkan ke `kebab-case`.
- **Koordinat crop ter-hardcode** di BootScene; mengganti gambar sumber tanpa menyetel ulang crop akan menghasilkan sprite terpotong salah.
- **Aset belum terpakai**: `assets/environment/Posko.jpg` dan key tekstur `sinkhole` dimuat tetapi tidak digambar di scene manapun (siap dipakai untuk fitur mendatang).
- `README.md` menulis `cd KKN` pada panduan clone — sesuaikan nama folder repo aktual.

### Ide pengembangan berikutnya
- [ ] Sistem nyawa/HP atau power-up kebal sementara setelah kena hantu.
- [ ] Checkpoint tengah level agar tidak selalu respawn dari awal.
- [ ] Sprite sheet animasi sungguhan untuk kualitas visual lebih tinggi.
- [ ] Kontrol sentuh (virtual joystick + tombol lompat) untuk versi APK.
- [ ] High score persisten di localStorage + tampil di TitleScene.
- [ ] Loading bar progres nyata di BootScene (saat ini teks statis).
- [ ] Efek parallax multi-layer pada background level.

---

*Dokumentasi ini dihasilkan dari pembacaan menyeluruh seluruh file sumber project (7 scene, 2 entitas, 1 utilitas, konfigurasi build, dan struktur aset).*

# GAME DESIGN DOCUMENT (GDD)

## Misteri KKN: Malam di Alas Keramat

> **Mata Kuliah:** Pemrograman Game
> **Jenis Dokumen:** Game Design Document (GDD)
> **Engine:** Phaser 3 (HTML5 / JavaScript)
> **Genre:** 2D Side-Scroller Horror Adventure Platformer
> **Platform:** Web Browser (Desktop)
> **Versi Dokumen:** 1.0

---

## 1. IDEA (Ide / Konsep Inti)

### 1.1 High Concept

> **"Mahasiswa KKN terakhir yang tersisa harus melintasi desa keramat,
> hutan angker, dan candi kuno — dengan satu tujuan: selamat sampai Posko."**

*Misteri KKN* adalah game platformer horor 2D di mana pemain berperan sebagai
mahasiswa KKN yang terpisah dari regunya saat fenomena gaib melanda Desa Alas
Keramat. Pemain harus menyeberangi jurang-jurang maut, menghindari teror
Kuntilanak yang berpatroli, mengumpulkan koin bekal dan botol jamu penolak
bala, serta mencapai Posko KKN di ujung setiap zona bahaya.

### 1.2 Premis

Tahun 2024. Sebuah tim mahasiswa diterjunkan untuk program KKN di Desa Alas
Keramat — wilayah terpencil di kaki pegunungan mistis. Tepat saat senja,
kabut pekat turun dan seluruh warga lenyap. Kekuatan gaib meretakkan tanah,
jembatan ambruk menjadi jurang, dan sosok Kuntilanak bangkit meneror siapa
saja yang berani melangkah. Pemain adalah perwakilan regu yang harus bertahan
hidup melintasi 3 zona bahaya untuk berkumpul kembali di Posko Utama.

### 1.3 Inspirasi & Referensi

| Sumber | Elemen yang Diambil |
|---|---|
| Classic Mario / platformer klasik | Lompat antar pijakan, koin, progres kiri→kanan |
| RPG klasik (JRPG menu style) | Menu navigasi selektor, sistem nyawa (hati), checkpoint |
| Game horor ringan (indie horror) | Atmosfer malam, kabut, suara gaib, tint warna per level |
| Folklor Indonesia | Kuntilanak sebagai musuh, jamu sebagai item penolak bala |

### 1.4 Design Pillars (Pilar Desain)

1. **Ketegangan Sederhana** — bahaya yang mudah dipahami (jurang & hantu)
   tapi tetap menegangkan berkat atmosfer.
2. **Progres yang Adil** — checkpoint memastikan kegagalan tidak mengulang
   perjalanan dari nol.
3. **Kontrol Responsif** — lompat, jalan, dan respawn terasa instan tanpa jeda.
4. **Identitas Lokal** — setting KKN, jamu, kuntilanak, dan posko memberi
   rasa khas Indonesia.

### 1.5 Unique Selling Points (USP)

- 🇮🇩 **Folklor Indonesia**: musuh utama Kuntilanak, item jamu tolak bala.
- 🎓 **Setting KKN**: narasi kehidupan mahasiswa yang relatable.
- 🏕️ **3 Zona Atmosfer**: Desa sore → Hutan malam berkabut → Candi langit merah.
- ⚙️ **Difficulty Preset**: MUDAH / SEDANG / SULIT yang mengubah nyawa,
  kecepatan musuh, dan durasi kebal.

### 1.6 Fitur Gameplay Utama

| Fitur | Deskripsi |
|---|---|
| Lompat & Jalan | Kontrol A/D + W atau Spasi, fisika arcade |
| Nyawa (Hati) | Jumlah hati mengikuti tingkat kesulitan |
| Koin Bekal | Koleksi skor di sepanjang rute |
| Botol Jamu | Koleksi langka bernilai tinggi |
| Kuntilanak | Musuh berpatroli horizontal dengan hitbox adil |
| Jurang | Celah antar tanah; jatuh = kehilangan nyawa |
| Checkpoint | Bendera titik aman; respawn terdekat saat gagal |
| Level Editor | Mode dev untuk mengedit level langsung di dalam game |
| Pause Menu | JEDA: lanjut, suara, kesulitan, bantuan, ulang, keluar |
| Pengaturan Suara | Volume & toggle musik/SFX, tersimpan permanen |

---

## 2. FEEDBACK LOOP

### 2.1 Core Gameplay Loop (Loop Utama)

Loop yang diulang pemain terus-menerus selama bermain:

```mermaid
flowchart TD
    A[Spawn / Respawn] --> B[Jalan & Lompat melintasi rute]
    B --> C{Risiko di depan?}
    C -- Jurang --> D[Lompati dengan tepat]
    C -- Kuntilanak --> E[Hindari / lewati celah patroli]
    D --> F[Kumpulkan koin & jamu]
    E --> F
    F --> G[Capai CHECKPOINT<br/>progres tersimpan]
    G --> B
    B --> H[Capai POSKO = Level Selesai]
    H --> I[Reward: skor + narasi cerita]
    I --> J{Masih ada level?}
    J -- Ya --> A
    J -- Tidak --> K[Cerita Penutup / Epilog]
```

**Siklus risiko–imbalan:** setiap langkah membawa risiko (jurang/hantu) dengan
imbalan (koin/jamu). Checkpoint mengunci progres sehingga pemain selalu maju,
tidak pernah mundur ke awal — menciptakan dorongan *"sekali lagi"* yang sehat.

### 2.2 Short-Term Feedback (Umpan Balik Instan)

Setiap aksi pemain mendapat respons **visual + audio + HUD** dalam waktu
kurang dari 1 detik:

| Aksi / Kejadian | Umpan Balik Visual | Umpan Balik Audio | Umpan Balik HUD |
|---|---|---|---|
| Ambil koin | Koin hilang, +skor mengambang | Nada lonceng emas (chime) | Counter koin naik, skor naik |
| Ambil jamu | Kilat lembut, +skor besar | Arpeggio penolak bala | Counter jamu naik |
| Kena hantu | Kedip merah, kamera goyah + flash merah, teks "NYAWA -1" | Nada kejut frekuensi rendah | Hati berkurang, jadi redup |
| Jatuh ke jurang | Layar pudar gelap, teks "SISA NYAWA" | Nada terperosok (descending) | Hati berkurang |
| Capai checkpoint | Kain bendera menyala emas + denyut cahaya + teks "CHECKPOINT" | Nada magis | — |
| Selesai level | Panel "LEVEL SELESAI" + statistik | Fanfare mistis | Skor akhir dirangkum |
| Kena dari belakang saat kebal | Karakter tidak berkedip (i-frames aktif) | — | — |

### 2.3 Long-Term Feedback (Progres Jangka Panjang)

1. **Progres Cerita**: Level 1 → 2 → 3 membuka bab cerita baru (cutscene).
2. **Skor Persisten Antar Level**: skor dibawa dari level ke level;
   mengulang level hanya mengembalikan skor ke titik awal level itu.
3. **Checkpoint dalam Level**: kegagalan tidak mengulang dari spawn awal.
4. **Pengaturan Tersimpan**: kesulitan, volume, dan toggle suara disimpan di
   `localStorage` — preferensi pemain dihargai antar sesi.
5. **Badge Penutup**: peringkat akhir ("SURVIVOR KKN") mengikuti performa.

### 2.4 Loop Negatif (Anti-Frustrasi)

- **I-frames (durasi kebal)**: sesudah kena hit, pemain kebal sementara —
  mencegah kematian beruntun yang tidak adil.
- **Hitbox adil**: hitbox kuntilanak hanya menutupi inti tubuh, bukan
  helaian rambut — kerusakan tidak terasa "curang".
- **Respawn cepat**: layar pudar 280ms, langsung tampil di checkpoint.

---

## 3. CERITA (Story)

### 3.1 Sinopsis

Tahun 2024, tim mahasiswa KKN tiba di Desa Alas Keramat. Senja datang
bersama kabut beraroma dupa — warga lenyap, rumah terkunci rapat. Kekuatan
gaib meretakkan tanah dan memutus jembatan. Dari hutan angker, Kuntilanak
penunggu desa bangkit berpatroli. Satu per satu regu terpisah. Pemain,
perwakilan terakhir yang tersisa, harus melintasi tiga zona bahaya — Desa,
Hutan Angker, dan Pelataran Candi Kuno — menuju satu-satunya tempat aman:
Posko Utama KKN.

### 3.2 Struktur Naratif (Cutscene In-Game)

Narasi disajikan sebagai cutscene interaktif sebelum dan sesudah gameplay
(panel dialog bergaya parchment, teks muncul per karakter, lanjut dengan
Spasi/klik).

**PROLOG — 3 BAB (sebelum Level 1):**

| Bab | Judul | Latar | Isi |
|---|---|---|---|
| I | KEDATANGAN DI DESA ALAS KERAMAT | Latar Desa | Tim KKN tiba; senja kabut dupa; warga lenyap mengunci rumah |
| II | JURANG RUNTUH & TEROR GAIB | Latar Hutan | Tanah retak, jembatan ambruk jadi jurang; Kuntilanak bangkit berpatroli |
| III | MISI BERTAHAN MENUJU POSKO KKN | Latar Candi | Misi pemain: lintasi 3 zona, kumpulkan bekal & jamu, capai Posko |

**GAMEPLAY — 3 LEVEL (inti permainan):**

| Level | Judul | Suasana | Tantangan Baru |
|---|---|---|---|
| 1 | DESA KKN (SORE) | Cahaya senja hangat | Tutorial natural: jurang jembatan, hantu lambat |
| 2 | HUTAN ANGKER (MALAM) | Malam berkabut biru | Lebih banyak jurang, hantu lebih cepat & rapat |
| 3 | DUNIA MISTIS (MAGHRIB) | Langit merah keramat | Rute tersulit, hantu terbanyak & tercepat |

**EPILOG — 3 BAB (sesudah Level 3):**

| Bab | Judul | Isi |
|---|---|---|
| I | FAJAR MENYINGSING DI POSKO KKN | Pemain tiba di posko; fajar merekah, kabut & aura mistis sirna |
| II | KELOMPOK KKN SELAMAT BERSATU | Pintu terbuka, regu bersatu; jamu & bekal menyelamatkan semua |
| III | LAPORAN AKHIR & PENGHARGAAN | Rekapitulasi skor, koin, jamu + badge "SURVIVOR KKN" |

### 3.3 Tokoh & Unsur

| Tokoh/Unsur | Peran |
|---|---|
| **Pemain** (Mahasiswa KKN) | Protagonis; mencari jalan selamat ke posko |
| **Kuntilanak** | Antagonis; patroli gaib penjaga wilayah keramat |
| **Posko KKN** | Simbol keselamatan; goal akhir tiap level |
| **Koin Bekal** | Perbekalan yang menjadi skor |
| **Botol Jamu** | Penolak bala; nilai tertinggi |

### 3.4 Peran Cerita terhadap Gameplay

- Cerita **membingkai** gameplay (prolog menjelaskan mengapa, epilog menutup).
- Tiap level = satu **babak lokasi** dalam cerita; atmosfer visual & audio
  berubah sesuai narasi (warna ambient, musik latar, tipe jurang).
- Koleksi (koin/jamu) memiliki **justifikasi naratif** sebagai bekal
  keselamatan regu — bukan sekadar angka.

---

## 4. PENGATURAN KESULITAN (DIFFICULTY LEVEL)

### 4.1 Tiga Tingkat Kesulitan

Dapat dipilih di **Menu Utama** (item "TINGKAT KESULITAN") maupun **Menu Jeda
saat bermain** (item "TINGKAT"), diputar mudah → sedang → sulit dengan Enter
atau tombol panah. Pilihan tersimpan permanen (`localStorage`).

| Parameter | 🟢 MUDAH | 🟡 SEDANG (default) | 🔴 SULIT |
|---|---|---|---|
| Jumlah nyawa (hati) | **5** | **3** | **2** |
| Kecepatan kuntilanak | **70%** | **100%** | **135%** |
| Durasi kebal (i-frames) | **2,8 detik** | **2,0 detik** | **1,4 detik** |
| Deskripsi in-game | 5 nyawa, hantu lambat, kebal lebih lama | 3 nyawa, hantu dengan kecepatan standar | 2 nyawa, hantu cepat & kebal sesaat |

### 4.2 Parameter yang Terpengaruh

1. **Nyawa** — jumlah ikon hati di HUD dan stamina pemain bertahan.
2. **Kecepatan musuh** — kecepatan patroli dasar tiap kuntilanak dikalikan
   pengali tingkat; rute lebih lambat di MUDAH, agresif di SULIT.
3. **Grace period** — durasi kebal setelah kena hit menyesuaikan; pemain
   MUDAH punya waktu jauh lebih banyak untuk lepas dari bahaya.

### 4.3 Filosofi Desain Kesulitan

- **MUDAH** untuk pemain baru / penonton cerita — fokus menjelajah narasi.
- **SEDANG** sebagai pengalaman yang dimaksudkan desainer (intended
  experience) — keseimbangan risiko dan imbalan.
- **SULIT** untuk replay value — hantu agresif memaksa rute lompatan presisi;
  hanya 2 nyawa menjadikan checkpoint sangat berharga.

### 4.4 Implementasi

- Preset terpusat: `src/utils/DifficultyManager.js` (persisten, API `settings`,
  `cycle()`, `label`).
- Dipakai di: `GameScene.js` (nyawa awal, pengali kecepatan hantu),
  `Player.js` (durasi i-frames), `TitleScene.js` & `PauseMenuScene.js`
  (pemilihan tingkat).

---

## 5. PEMENUHAN SYARAT UTS (MAPPING)

| Syarat UTS | Status | Lokasi di Project |
|---|---|---|
| **Idea** | ✅ Terpenuhi | Dokumen ini §1; implementasi `src/config/levels.js`, seluruh scene |
| **Feedback Loop** | ✅ Terpenuhi | Dokumen ini §2; implementasi `GameScene.js` (HUD, floating text, checkpoint), `AudioManager.js` (SFX/BGM), `Player.js` (i-frames) |
| **Cerita** | ✅ Terpenuhi | Dokumen ini §3; implementasi `StoryScene.js` (3 bab prolog), `EndingScene.js` (3 bab epilog), narasi level |
| **Pengaturan Kesulitan** | ✅ Terpenuhi | Dokumen ini §4; implementasi `DifficultyManager.js` + integrasi Title/Pause/Game/Player |

---

## 6. LAMPIRAN: KONTROL & ALUR BERMAIN

### 6.1 Kontrol

| Tombol | Aksi |
|---|---|
| `A` / `D` | Jalan kiri / kanan |
| `W` / `Spasi` | Lompat |
| `R` | Ulangi level |
| `ESC` / `P` | Menu jeda (JEDA) |
| `1` `2` `3` | Pindah level cepat (mode pengujian) |
| `M` | Pengaturan suara cepat |
| `↑ ↓` + `Enter` | Navigasi menu |

### 6.2 Aturan Menang & Kalah

- **Menang level**: menyentuh zona Posko KKN di ujung rute.
- **Tamat game**: menyelesaikan Level 3 → Epilog → badge penutup.
- **Kalah (sementara)**: nyawa habis → level diulang dari awal dengan
  nyawa penuh; jatuh ke jurang → -1 nyawa + respawn di checkpoint.

---

*Dokumen ini dibuat sebagai pemenuhan syarat File Game Design Document pada
UTS mata kuliah Pemrograman Game. Seluruh klaim merujuk pada implementasi
nyata di repositori ini.*

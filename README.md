# MISTERI KKN 2.0 — The Forgotten Village
## v0.2.0 Core Gameplay Engine | Tahap 2 dari 10

Proyek Phaser 3.90.0 + JavaScript, kelanjutan dari KKNDES.zip. Versi ini memperdalam gameplay dengan kontrol berbasis akselerasi, stamina, dodge, crouch, tangga, ledge grab, peti, persembunyian, kamera dinamis, serta tutorial dan input sentuh. Tiga level, aset, toko skin, save slot dan level editor asli dipertahankan. Ini bukan game overhaul final. Desain survival horror semi-open world dijelaskan di `docs/DESIGN-BLUEPRINT.md`.

## Cara menjalankan (paling mudah; tanpa npm install)

1. Ekstrak ZIP sampai terlihat `package.json`, `play.html`, `assets`, `src`, `scripts`, `vendor`.
2. Pastikan Node.js 18+ terpasang (Node 22 disarankan; pengujian menggunakan 22.16.0).
3. Buka terminal di folder proyek (Windows: PowerShell/CMD; macOS/Linux: Terminal).
4. Jalankan `npm run play` atau `node scripts/serve.mjs`.
5. Buka **http://127.0.0.1:3000/** di Chrome/Edge/Firefox terbaru. Biarkan terminal tetap berjalan. Tekan Ctrl+C untuk menghentikan server.

Windows: `START-GAME.bat` dapat digunakan sebagai alternatif. Server hanya menerima koneksi dari komputer sendiri. Jika port 3000 sudah dipakai, PowerShell: `$env:PORT=3001; npm run play`; macOS/Linux: `PORT=3001 npm run play`. Buka port yang sesuai.

Jangan membuka `play.html` lewat double-click (file://): ES modules dan pemuatan aset memerlukan HTTP. Jalur preview memakai Phaser ESM yang sudah disertakan, tidak memerlukan internet atau dependensi tambahan. Ini bukan hasil bundling Vite. Simpan progres tetap terikat origin browser, termasuk host dan port; gunakan alamat yang konsisten.

## Pengembangan dengan Vite

```sh
npm ci
npm run dev
npm run build
npm run preview
```

Dependensi Vite membutuhkan akses npm saat instalasi pertama. `npm run build` menghasilkan `dist/` apabila berhasil. ZIP tidak menyertakan `node_modules`, `.git`, maupun `dist` lama agar tidak membingungkan versi. Instalasi npm dan build Vite baru **belum terverifikasi dalam lingkungan pengerjaan** karena DNS registry diblokir; gunakan jalur preview di atas. Pengujian browser v0.2 terhambat executable Chromium yang tidak tersedia; uji otomatis dan HTTP dicatat di docs/TEST-REPORT-v0.2.md.

## Kontrol versi ini

| Tombol | Fungsi |
|---|---|
| A/D atau panah kiri/kanan | Bergerak |
| W / panah atas / Spasi | Lompat (tahan lebih tinggi); W/▲ dekat tangga untuk naik |
| Shift + arah | Sprint, menggunakan stamina |
| S / panah bawah | Crouch; turun saat di tangga; lepas ledge |
| Q | Dodge di tanah, menggunakan stamina (cooldown) |
| E | Pegang/lepas peti, masuk/keluar persembunyian, lepas tangga |
| A/D saat memegang peti | Dorong/tarik |
| W / Spasi ketika bergantung | Naik ke pijakan |
| ESC / P | Jeda |
| M | Pengaturan suara |
| R | Ulang level (progres level di-reset) |
| 1/2/3 | Pindah level **hanya di mode UJI EDITOR** |

Kontrol virtual otomatis pada perangkat sentuh (disarankan landscape). Pada desktop, tambahkan `?touch=1` pada URL untuk menampilkan tombol virtual.

## Tiga mode

- **Mulai Petualangan / Lanjutkan Perjalanan:** campaign resmi; pilih `SLOT CERITA: 1/3` untuk berpindah slot (1 → 2 → 3). Mulai baru dengan slot berisi progres akan meminta konfirmasi; hanya slot itu yang dihapus. Checkpoint, item, skor, nyawa, kematian dan musuh yang disapu disimpan. Restart dari checkpoint terakhir, bukan posisi persis saat keluar. Efek aura/combo dan posisi patroli bersifat sementara.
- **Latihan Level:** pilih level resmi bebas; rating dan hadiah koin global tetap diperoleh, tetapi tidak mengubah campaign. Menamatkan latihan dan memilih bermain lagi juga tetap dalam mode latihan.
- **Level Editor → Test Play:** memakai konfigurasi custom, tanpa campaign save, rating, dan hadiah dompet. Tekan ESC lalu kembali ke menu untuk kembali ke editor. Tuntas level juga kembali ke editor. Untuk menguji hasil edit di campaign, ekspor konfigurasi level ke source secara sadar, bukan melalui localStorage.

Rating, toko skin, dan pengaturan audio/difficulty masih global antar slot. Save v1 dari game lama, jika tersedia pada origin yang sama, dipindahkan satu kali ke slot 1. Level yang tersimpan dan daftar level selesai dipertahankan, skor lama di-reset karena tidak membedakan skor level berjalan dan skor sebelumnya. Data v1 tetap ada sebagai cadangan. Slot 2/3 tidak berubah. Apabila browser memblokir localStorage, game menggunakan memori sementara; progres hilang setelah refresh.

## Tes dan debugging

```sh
npm run check
npm test
```

Tidak membutuhkan paket tambahan. Buka `http://127.0.0.1:3000/?debug=1` untuk merekam event sesi. Saat berada di GameScene, Developer Tools → Console:

```js
const scene = window.__PHASER_GAME__.scene.getScene('GameScene');
scene.session.world.snapshot();
scene.session.trace.snapshot();
```

Mode editor juga merekam event secara otomatis. Trace maksimal 80 event per sesi; tidak dikirim ke server mana pun.

## Dokumentasi

- `docs/CHANGELOG-v0.2.md` — perubahan nyata dan batasan.
- `docs/CORE-GAMEPLAY.md` — rancangan mekanik, tuning, dan langkah pengujian.
- `docs/ARCHITECTURE.md` — struktur, data contract, dan keputusan teknis.
- `docs/DESIGN-BLUEPRINT.md` — konsep story, dunia dan target gameplay tahap berikutnya.
- `docs/TEST-REPORT-v0.2.md` — hasil pengujian otomatis dan checklist manual.
- Dokumen v0.1 dipertahankan sebagai historis (termasuk README-v0.1.md).
- `docs/GDD-original.md`, `docs/DOKUMENTASI-original.md`, `docs/README-original.md` — dokumen proyek lama sebagai referensi; bukan representasi v0.1.
- `ASSET-CREDITS.md` — sumber aset/ketentuan yang diketahui.

**Catatan:** fitur survival, musuh reaktif, time loop, puzzle, NPC, dan sembilan area belum diimplementasikan pada tahap ini. Tahap 2 dimulai setelah foundation diuji pada komputer pengguna.

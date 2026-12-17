# Changelog — v0.1.0 Foundation

## Implementasi

- Ekstrak WorldGeometry dari GameScene (kira-kira 376 baris rendering legacy). GameScene tetap adapter gameplay sementara.
- Tambah GameRules, EventBus, WorldState, GameSession, SafeStorage, DebugTrace, SaveRepository v2, LevelValidator, tes tanpa dependensi tambahan.
- Tiga save slot selectable dari menu utama, progres campaign terpisah per slot; restore checkpoint, skor, nyawa, kematian, item dan hantu yang telah dikalahkan; migrasi key lama ke slot 1.
- Mode campaign/practice/editor berbeda; mode editor tidak memberi rating/dompet dan tidak menulis save cerita. Latihan tidak mengubah campaign; reward resmi tetap berlaku. Mode dipertahankan saat transisi/replay/ending. Editor override tidak memengaruhi level resmi.
- Batasi debug switch 1/2/3 pada mode editor. Cegah progress level mundur akibat tombol ulang setelah selesai. Bekukan fisika pada hasil level dan saat transisi.
- Reset aura HUD pada setiap scene; reset tween checkpoint; hentikan update hantu nonaktif; guard pengambilan item saat mati/tuntas; hit pertama combo x1; perbaiki reset physics body saat respawn; hapus SFX jatuh ganda; guard menu konfirmasi/transisi; fallback storage; validasi import level; kecilkan celah panorama.
- Local preview `play.html`, script `npm run play`, launcher Windows, vendor Phaser ESM berlisensi MIT. Tidak memasukkan dist lama agar build stale tidak disangka versi baru.

## Keputusan dan batasan

Versi lama disimpan utuh pada ZIP asli yang diberikan pengguna (SHA256: `002643f09adf2fd0f136ac7488b5b008078f9304f12cbf9fd87ec709af44769c`). Salinan kerja tidak menyunting arsip tersebut. Tidak ada salinan kedua ZIP original di dalam paket baru untuk menghindari pembengkakan ukuran. Semua aset visual/audio lama dipertahankan. Tiga level legacy dan aturan selesai mencapai posko tetap dipakai sampai redesign Tahap 3/7; tidak ada skor minimum baru. Rating/wallet masih global. Pemain belum bisa bermain di HP dengan kontrol virtual. Save lokal memiliki batas kompatibilitas saat layout level resmi berubah.

Instalasi npm terhambat DNS (`EAI_AGAIN` pada registry.npmjs.org) dan pengujian Chromium diblokir `ERR_BLOCKED_BY_ADMINISTRATOR`. Build Vite serta full playthrough belum dinyatakan lulus. Preview HTTP lokal berhasil; tes core dan pemeriksaan sintaks/referensi lulus. Lihat TEST-REPORT.md.

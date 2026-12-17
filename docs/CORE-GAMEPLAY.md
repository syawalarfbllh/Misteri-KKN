# Core Gameplay Engine v0.2
## Arsitektur
- PlayerInput mengubah keyboard dan virtual touch menjadi state dan edge per frame. MovementController menerima input, status collision Arcade, delta; output velocity/state. Delta dibatasi 50 ms agar frame lambat tidak melompat terlalu jauh.
- EnvironmentInteraction mengorkestrasi aksi berdasarkan konteks (hide, climb, ledge, crate), melakukan lock, menonaktifkan gravity selama traversal terikat, lalu clear/reset pada akhir aksi, hit atau mati. TraversalLayout menghasilkan objek pada area resmi tanpa mengubah ID koleksi.
- Player mengaplikasikan hasil gerak, membuat collider crouch dengan kaki tetap, dan memisahkan visual dari body. GameScene mengintegrasikan HUD, overlap, damage, camera follow, respawn, save dan pause.
- TouchControls memiliki pemilik pointer per tombol; state dibersihkan ketika pointer lepas, keluar, blur, pause/shutdown. MovementHUD menampilkan stamina dan status serta langkah tutorial opsional berbasis tindakan aktual.
## Parameter tuning
| Sistem | Nilai |
|---|---|
| Jalan / sprint / crouch | 210 / 325 / 105 px/s |
| Akselerasi tanah / udara | 1800 / 1100 px/s² |
| Rem | 2300 px/s² |
| Lompatan / gravity | 455 px/s / 950 px/s² |
| Coyote / jump buffer | 100 / 125 ms |
| Sprint drain / regenerasi | 23 / 19 per detik |
| Recovery exhaustion | Stamina >= 25 |
| Dodge | 440 px/s; 190 ms; cooldown 650 ms; biaya 24 |
| Panjat / gerak peti | 145 / 95 px/s |
| Hit lock | 180 ms |
## Interaksi dan save
Peti solid dapat dipindah dalam satu lantai; pegang dengan E dari sisi peti, berjalan ke kiri/kanan, tekan E lagi. Tangga di sisi pijakan; tekankan W/▲ dekat tangga; S/▼ turun, E/arah horizontal melepas. Saat jatuh menghadap tepi, otomatis bergantung; W atau spasi untuk naik, S atau E lepas. Dekati persembunyian dan tekan E untuk masuk/keluar; visual pemain disembunyikan dan ghost hit ditolak. Stamina, peti, lock, posisi traversal, status dodge/hide bersifat sementara. Save memakai checkpoint dan koleksi persisten v0.1; tidak menyimpan posisi fisika.
## Tahap 3 selanjutnya
Desain area baru dan navigasi, integrasi traversal menjadi puzzle/jalur alternatif yang benar-benar dibutuhkan. Sistem persepsi musuh, stealth penuh, investigasi dan loop cerita masih tahap lanjut; belum diklaim ada di v0.2.

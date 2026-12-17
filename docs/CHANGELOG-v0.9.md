# v0.9.0 • Gema Senja

17 Desember 2026 · [Perbandingan dengan v0.8](https://github.com/syawalarfbllh/Misteri-KKN/compare/v0.8...v0.9) · [Panduan](TAHAP-9.md)

## Penambahan

- [Atmosphere](../src/world/Atmosphere.js) menggambar kabut, hujan, partikel, bayangan, cahaya senter dan bendera. Menu menampilkan penggalan transmisi radio. Prolog dan epilog memakai pembesaran latar dengan arah bergantian.
- [Soundscape](../src/utils/Soundscape.js) menyintesis langkah, angin, hujan, bisikan tanpa kata, detak dan lapisan nada. Petunjuk teks menyebut arah ancaman. Musik merendah saat bahaya meningkat dan pada fase tertentu di arena.
- [FieldHUD](../src/ui/FieldHUD.js) mengatur dua tampilan status. [Tas](../src/scenes/PackScene.js) menghitung jumlah racikan yang bisa dibuat dari stok dan ruang tersisa. [Radio](../src/scenes/RadioScene.js) menyesuaikan ukuran dan animasi potret dengan kartu pembicara.
- [Pengaturan](../src/scenes/PreferencesScene.js) menyediakan kontrol kamera, kilatan, cuaca, petunjuk suara, musik adaptif, volume suasana dan pemetaan ulang delapan tombol.

## Perbaikan dan kompatibilitas

- Panel kiri yang sebelumnya mencapai sekitar 162 piksel dari tepi atas kini berakhir sekitar 111 piksel dalam mode ringkas. Tombol asli dipindah bersama labelnya. Baris kewarasan dan stamina dipisahkan saat peninjauan hasil render.
- Kecepatan langkah mengikuti pergerakan dan jumlah pose tiap skin. Posisi kaki saat mendarat dikoreksi tanpa memindahkan badan fisika.
- Bantuan, prompt medan, ruang rahasia dan petunjuk arena mengikuti tombol baru. Pemetaan ganda serta tombol pintasan yang bentrok ditolak.
- Pengurangan volume sementara tidak menimpa volume musik pengguna. Suara latar penjelajahan dibersihkan ketika permainan dijeda atau ditutup.
- Pemeriksaan paket luring kini memeriksa keberadaan titik masuk serta kesetaraan isi paket. Batas lama yang mengunci jumlah modul ke 81 dihapus.
- Skema simpanan tetap **8**. Panjang tiga bab, lima akhir cerita, tiga boss, lencana dan Perjalanan+ tetap tersedia. Tidak ada musik, gambar atau layanan daring pihak ketiga yang ditambahkan.

Lihat [laporan uji](TEST-REPORT-v0.9.md) untuk bukti dan keterbatasan.

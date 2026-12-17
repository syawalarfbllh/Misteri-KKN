# Hasil pengujian • Jejak Pulang v0.8

17 Desember 2026 · [Beranda](../README.md) · [Panduan teknis](TEKNIS-v0.8.md)

## Hasil otomatis

| Bagian | Hasil | Bukti |
| --- | --- | --- |
| Tes JavaScript | 219 lulus, 0 gagal. Mencakup 26 kasus baru untuk Tahap 8. | [Log unit](TEST-OUTPUT-v0.8.txt) dan [tes fitur](../tests/jejak.test.js) |
| Sintaks dan referensi | 79 file di src serta 233 referensi modul dan aset diperiksa. | [Log pemeriksaan](CHECK-OUTPUT-v0.8.txt) |
| Simulasi Phaser | 43 skenario termasuk 9 perjalanan tiga bab. Mode desktop dan kontrol sentuh diuji melalui masukan simulasi. | [Log Phaser](PHASER-OUTPUT-v0.8.txt) |
| Radio dan simpanan | Uji pembatalan, pilihan salah, kartu nama, pemunculan di gerbang, Ulang Bab dan Perjalanan+ berjalan dengan tiga slot cerita tetap sama. | [Skenario Jejak Pulang](../scripts/qa/jejak.cjs) |
| Audio | Empat MP3 lolos dekode penuh, pemeriksaan sinyal, permintaan HEAD, empat rentang byte valid dan satu rentang di luar berkas. | [Log audio](AUDIO-OUTPUT-v0.8.txt) |
| Luring | 81 modul, empat MP3, 15 gambar. Skenario investigasi mencapai Pulang berlima dari muatan HTML mandiri. Konten modul dan media identik pada paket Windows terpisah. | [Log HTML](OFFLINE-OUTPUT-v0.8.txt) |
| Web | Verifikasi integritas ZIP dan respons HTTP lokal untuk 110 file beserta halaman utama. Isi tiap respons dibandingkan dengan ZIP. | [Log web](DEPLOY-CHECK-v0.8.txt) |

Sembilan simulasi cerita mencapai **Sisa suara** empat kali, **Kursi kosong** sekali, **Nama yang tertinggal** sekali, **Simpul merah** sekali dan **Pulang berlima** dua kali. Dua mode masukan ikut menguji pembatalan panggilan serta pengiriman ulang. Data contoh dipakai untuk membuka koleksi dan menguji pintasan tanpa menimpa simpanan orang yang bermain.

Pengujian model boss menggunakan tindakan ideal pada tiga tingkat kesulitan, masing-masing di cerita dan Perjalanan+. Simulasi Phaser memakai mesin fisika dan Canvas dengan lingkungan browser tiruan. Logika rute, penghalang, arena, pemuatan ulang dan transisi adegan diperiksa. Waktu pemain manusia dan tingkat kesulitan yang dirasakan belum diukur.

## Pemeriksaan lanjutan pada perangkat

Runtime Chromium tidak tersedia di lingkungan uji. Skrip Playwright disertakan untuk uji lanjutan. Pengujian belum memverifikasi pengunduhan ZIP melalui akun pengguna, suara yang terdengar dari speaker, sentuhan fisik, izin layar penuh atau performa pada Windows, Android dan iOS.

| Langkah uji manual | Hasil yang diharapkan |
| --- | --- |
| Ekstrak ZIP Windows, putuskan internet, buka index.html dan klik menu | Judul Jejak Pulang tampil dan musik mulai terdengar. |
| Tekan F, buka pengaturan suara, pilih Uji Musik lalu kembali | Layar penuh atau mode fokus aktif, musik tidak bertumpuk. |
| Buka di HP mendatar, tahan gerak sambil melompat | Tombol dapat digunakan bersamaan tanpa menggulir halaman. |
| Pilih Latihan Boss dan periksa tiap arena | Latihan tidak mengubah slot cerita. |
| Batalkan jawaban terakhir di gerbang lalu pilih jalur berbeda | Keputusan sebelumnya belum terkunci dan baru tercatat sesudah jawaban benar terakhir. |
| Dari Jejak Pulang, coba Ulang Bab lalu Perjalanan+ | Progres cerita asli tetap bisa dilanjutkan dan label mode sesuai pilihan. |

## Demo singkat untuk dosen

1. Buka menu utama dan tekan **A**. Tunjukkan petunjuk lencana, tab Ulang Bab dan syarat membuka Perjalanan+.
2. Pilih **Latihan Boss → Bayangan Rangga**. Amati gerakan, dekati peniru yang berbeda lalu tekan **E**. Tekan **H** untuk melihat ulang.
3. Buka [panduan Tahap 8](TAHAP-8.md) untuk melihat keputusan akhir dari profil uji. Lihat [riwayat](RIWAYAT.md) untuk membandingkan kode tiap tahap.

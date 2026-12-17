# Hasil pengujian · Penjaga Kutukan

17 Desember 2026 · Misteri KKN v0.7 · Node.js 24.24.0, Phaser 3.90.0, Canvas lokal, Python 3 dan FFmpeg.

## Hasil yang diperiksa

| Pengujian | Hasil | Bukti |
| --- | --- | --- |
| Aturan game | 193 lulus, 0 gagal, termasuk 18 tes baru. Mencakup 360 pola bayangan, batas fase, perlindungan setelah serangan, urutan, simpanan dan jejak gerak | [Log unit](TEST-OUTPUT-v0.7.txt) |
| Kode | 76 berkas JavaScript lolos pemeriksaan sintaks dan 213 referensi lokal ditemukan | [Log kode](CHECK-OUTPUT-v0.7.txt) |
| Phaser | 41 skenario utama lulus, termasuk kontrol sentuh simulasi, latihan, pemuatan ulang dan 9 perjalanan lengkap | [Log Phaser](PHASER-OUTPUT-v0.7.txt) |
| Kesulitan tambahan | Latihan tiga lawan di Mudah dan Sulit selesai tanpa terkena serangan. Efek gema, senter, pengejaran dan titik aman diperiksa terpisah | [Log kesulitan](DIFFICULTY-OUTPUT-v0.7.txt) |
| Pemulihan pengejaran | Rantai ketiga selesai melalui status tombol keyboard, keluar, baca kembali slot, gagal, ulangi, keluar lagi, tuntaskan dan pastikan gerbang hanya terbuka sekali | [Log pemulihan](RESUME-OUTPUT-v0.7.txt) |
| Musik dan HTTP | Empat MP3 lolos dekode penuh dan pemeriksaan lima detik awal, HEAD, 4 rentang valid dan 1 rentang di luar berkas. Mode lokal dan LAN diperiksa lewat loopback | [Log audio](AUDIO-OUTPUT-v0.7.txt) dan [server](HTTP-OUTPUT-v0.7.txt) |
| HTML mandiri | 78 modul, 15 gambar dan 4 MP3 tertanam. Jalur investigasi sampai Pulang berlima lulus dari muatan HTML. CRC ZIP Windows dan kesamaan isi HTML lulus | [Log offline](OFFLINE-OUTPUT-v0.7.txt) |
| Web | Pemeriksaan CRC, muatan HTTP semua berkas dibandingkan dengan ZIP, referensi lokal, tipe konten dan pemetaan Phaser | [Log deploy](DEPLOY-CHECK-v0.7.txt) |

Dari sembilan perjalanan, empat mencapai Sisa suara, satu mencapai akhir dengan anggota tertinggal, satu mencapai Nama yang tertinggal, satu Simpul merah dan dua Pulang berlima. Pemain uji memecahkan teka-teki dengan fungsi petunjuk. Saat memasuki arena, pengendali uji membaca status pola dan memberi masukan ke kontrol pemain tanpa mengubah posisi, fokus atau status kemenangan. Pengujian pemulihan memakai data awal tersendiri untuk mencapai keadaan spesifik.

Satu jalur HTML offline pada tingkat Sedang mencatat 17,6 detik, 15,7 detik dan 45,5 detik waktu aktif untuk tiga lawan. Durasi ini mengukur simulasi 60 langkah per detik dengan keputusan otomatis, termasuk satu pemutaran ulang pola bayangan. Durasi pemain sungguhan dan tingkat kesulitan yang dirasakan perlu diukur melalui uji bermain.

## Mengulang pengujian

Dari direktori proyek, jalankan perintah berikut. Pengujian Phaser memerlukan Node.js 24 dan @napi-rs/canvas 0.1.100. Paket tersebut hanya diperlukan oleh perangkat uji. FFmpeg dengan dukungan libwebp dan libmp3lame diperlukan untuk membuat HTML dan memeriksa audio. Di Windows gunakan python atau py bila python3 tidak tersedia.

```sh
npm test
npm run check
npm run test:audio
python3 scripts/qa/preview_server.py
npm install --no-save --package-lock=false @napi-rs/canvas@0.1.100
npm run test:phaser
node scripts/qa/phaser.cjs scripts/qa/difficulty.cjs
node scripts/qa/phaser.cjs scripts/qa/guardian-resume.cjs
python3 scripts/standalone.py --out ../rilis
python3 scripts/release.py --out ../rilis
```

Untuk mempercepat simulasi utama, setel variabel lingkungan KKN_FAST ke 1. Pengambilan gambar memakai KKN_SHOTS berisi alamat folder yang sudah tersedia. Pengujian tambahan muatan HTML di PowerShell menggunakan perintah berikut.

```powershell
$env:KKN_HTML="../rilis/Misteri-KKN-v0.7-Main-Langsung.html"
$env:LVL="2"
$env:DONATE="1"
$env:INVESTIGATE="1"
node scripts/qa/phaser.cjs scripts/qa/campaign.cjs
```

## Batas dan uji perangkat yang disarankan

Pengujian menjalankan Phaser dengan DOM tiruan, penyimpanan memori dan pembacaan gambar lokal. Sebagian besar frame pengujian utama melewati render. Gambar contoh berasal dari render Canvas terpisah. Pengujian audio memeriksa data dan mekanisme pemutaran. Keluaran speaker serta izin otomatis browser belum diperiksa.

- Windows fisik, unduh HTML di Edge atau Chrome dan buka dari folder Unduhan. Klik menu, periksa musik, tekan F, lalu masuk latihan. Periksa bahwa mengecilkan layar atau berpindah tab saat pertarungan menjeda arena.
- HP fisik, buka versi web secara mendatar. Uji dua jari saat berlari dan merunduk, ketukan singkat, ukuran huruf dan tampilan tombol dekat tepi layar.
- Coba simpan dari pilar, tutup tab, lalu buka kembali pada alamat yang sama. Periksa izin penyimpanan lokal jika slot tidak muncul.
- Belum ada pengukuran FPS, pengujian tautan unduh dari akun pengguna atau pengujian hosting publik. Izin untuk aset lama, terutama musik, perlu dipastikan sebelum distribusi publik.

Arsip sumber v0.6.1 dipertahankan terpisah. SHA-256 sebelum dan sesudah pekerjaan sama, aaedcd4bcf46afe127e0745afd84ba57dd2888686dae1118b1a29d1a4473ed41.

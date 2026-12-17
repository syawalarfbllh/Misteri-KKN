# Laporan pengujian Misteri KKN v0.3.0

Tanggal pengujian 16 Desember 2026. Lingkungan pengujian memakai Node.js 24.24.0, Python 3.12, Phaser 3.90.0 dari direktori vendor dan Canvas melalui @napi-rs/canvas 0.1.100.

| Pemeriksaan | Hasil | Bukti |
| --- | --- | --- |
| Unit, geometri, migrasi, sentuhan dan kontrol layar penuh | 65 lulus, 0 gagal | [TEST-OUTPUT-v0.3.txt](TEST-OUTPUT-v0.3.txt) |
| Sintaks JS dan referensi lokal | 45 modul dan 124 referensi lulus | [CHECK-OUTPUT-v0.3.txt](CHECK-OUTPUT-v0.3.txt) |
| Simulasi Phaser | 20 skenario lulus | [PHASER-OUTPUT-v0.3.txt](PHASER-OUTPUT-v0.3.txt) |
| Server Node biasa dan Wi-Fi | 8 respons game per mode dan pemeriksaan pemblokiran metadata proyek, melalui loopback | [HTTP-OUTPUT-v0.3.txt](HTTP-OUTPUT-v0.3.txt) |
| Paket siap hosting | Uji CRC, jalur, tipe JS dan perbandingan byte semua file melalui HTTP lokal | [DEPLOY-CHECK-v0.3.txt](DEPLOY-CHECK-v0.3.txt) |

## Apa yang dijalankan

- Tiga uji permukaan membaca kembali tekstur yang dibuat Phaser. Pada 58 bidang, persegi panjang badan fisika diperiksa dan warna sisi kiri, tengah, kanan di batas atas diambil sebagai sampel. Seluruh kolom pada 14 celah diperiksa pada dua ketinggian tepi. Pengecekan menemukan garis tertutup rumput di Hutan Larangan. Sesudah lapisan garis digambar paling akhir, ketiganya lulus.
- Tiga uji jalur utama mulai dari spawn dengan input terprogram. Karakter berjalan dan melompati peti serta celah, menghindar dan merunduk sampai posko. Setiap level mengaktifkan tiga bendera dan tiga zona tanpa kehilangan nyawa pada skenario ini. Uji jalur utama memakai mode Latihan dengan logika fisika pada langkah 60 Hz dan melewatkan gambar antarframe untuk efisiensi.
- Tiga uji jalur atas memulai pemain di kaki tangga pilihan. Karakter naik, berjalan dan melompat sehingga sembilan lembar terambil dan tiga tuas aktif. Tiga uji peta memeriksa render di lokasi terpilih dan keluar dari peta. Tiga uji status mencakup jatuh, terbukanya jembatan, berjalan di atas jembatan, perjalanan cepat, muat ulang dan reset.
- Tiga skenario pintu memakai posisi uji di pintu dan dua catatan untuk memeriksa akses. Setelah masuk, pemain berpindah dari pintu ruang samping ke semua simbol dengan input biasa. Uji memastikan penghargaan hanya masuk sekali dan bisa keluar lalu berkunjung kembali.
- Satu skenario membuka lima scene pendukung. Satu skenario sentuh memakai input simultan, ketukan singkat, merunduk, peta, jeda, kembali ke menu dan memilih latihan. Uji unit tambahan menyimulasikan pointer yang dibatalkan, perpindahan jari, status tab, API layar penuh standar, metode WebKit, penolakan akses dan penguncian orientasi.
- Paket web memakai play.html sebagai index.html, modul ES serta Phaser lokal. Skrip rilis mengekstrak ZIP dan menyajikan salinan tersebut di server sementara lokal, termasuk uji permintaan ke akar situs.

## Cara mengulangi

Di folder proyek, jalankan perintah berikut untuk pemeriksaan dasar.

```sh
npm test
npm run check
python3 scripts/qa/preview_server.py
```

Simulasi tambahan opsional memakai Node 24 dan dependensi khusus uji. Menjalankan game biasa cukup dengan npm run play.

```sh
npm install --no-save --package-lock=false @napi-rs/canvas@0.1.100
npm run test:phaser
python3 scripts/release.py
```

Variabel lingkungan KKN_SHOTS dapat diarahkan ke folder sementara untuk menulis hasil render kanvas. Tampilan tombol HTML berada pada lapisan terpisah dan tidak masuk dalam gambar Canvas.

## Verifikasi yang masih diperlukan

Pengujian dijalankan dengan Phaser Canvas dan Arcade Physics, pemuatan tekstur lokal, penyimpanan dalam memori dan DOM simulasi. Chromium lengkap tidak tersedia pada lingkungan uji. Uji ini belum mencakup browser nyata, WebGL, kebijakan audio otomatis, perenderan CSS di perangkat, kinerja HP, koneksi dari HP lain, perilaku layar penuh aktual, atau hosting publik. Tampilan fokus menyesuaikan area halaman yang tersedia dan tidak menjamin bilah browser bisa hilang. Perintah Wi-Fi tetap berjalan ketika sistem membatasi pembacaan alamat jaringan secara otomatis.

Sebelum demo, gunakan jaringan yang sama atau tautan hosting. Periksa hal berikut di perangkat sasaran.

- Buka game di Android atau iPhone. Uji tombol Layar penuh, rotasi, area kamera depan dan kembali ke ukuran biasa.
- Jalankan latihan, tahan kanan sambil melompat, panjat, merunduk, masuk ruang rahasia, buka peta, lalu kembali ke menu dengan sentuhan.
- Tinggalkan tab saat berjalan, lalu pastikan permainan utama dijeda dan arah tidak tersangkut ketika kembali.
- Uji audio setelah ketukan pertama dan coba muat ulang progres kampanye dari alamat yang sama.
- Periksa izin distribusi aset lama sebelum menjadikan situs publik.

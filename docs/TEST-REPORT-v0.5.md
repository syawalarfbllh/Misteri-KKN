# Laporan pengujian Misteri KKN v0.5.0

**16 Desember 2026 · Tahap 5**

Seluruh pengujian otomatis lulus pada Node.js 24.24.0, Python 3 dan Phaser 3.90.0 dari paket proyek. Simulasi memakai Arcade Physics, Canvas melalui @napi-rs/canvas 0.1.100, aset lokal dan waktu permainan terkontrol. Hasil ini memeriksa apakah aturan berjalan dan tujuan bisa dicapai. Kenyamanan, tingkat kesulitan dan daya tarik bagi pemain masih memerlukan uji langsung.

| Pemeriksaan | Hasil dan bukti |
| --- | --- |
| Aturan permainan | [125 lulus dan 0 gagal](TEST-OUTPUT-v0.5.txt), termasuk 34 uji bertahan hidup |
| Sintaks dan rujukan | [60 berkas JavaScript dan 160 rujukan lokal](CHECK-OUTPUT-v0.5.txt) |
| Simulasi | [31 skenario Phaser lulus](PHASER-OUTPUT-v0.5.txt) |
| Server demo | [Konfigurasi lokal dan LAN](HTTP-OUTPUT-v0.5.txt) lewat loopback, masing-masing delapan respons game dan pembatasan akses metadata proyek |
| ZIP web | [CRC, akar situs, semua respons HTTP, kesamaan isi, tipe JavaScript dan peta impor Phaser](DEPLOY-CHECK-v0.5.txt) |

## Cakupan Tahap 5

- [Uji aturan](../tests/survival.test.js) mencakup biaya keenam resep, barang penuh, pembayaran garam, penggunaan berulang, barter di luar pos, pengaruh napas dan kutukan, masa aktif di batas frame, titipan, pemulihan, perpindahan level serta impor simpanan. Satu uji menjalankan 2.500 tindakan berurutan dengan nilai awal acak tetap dan memeriksa batas stok dan kondisi setiap langkah.
- [Tiga simulasi lapangan](../scripts/qa/survival.cjs) menempatkan karakter secara langsung pada 36 titik bahan, enam besek dan tujuh zona berkabut. Penguji memeriksa ketinggian pijakan, keputusan yang dibatalkan dan diambil, pemulihan di pondok, suara 32%, rajah ketika kontak paksa, ruang rahasia dan isolasi Latihan. Saat memeriksa koordinat, kabut di candi dipindahkan dari pintu pondok. Pengujian sekarang memeriksa batas pondok dan kabut.
- [Dua simulasi tas](../scripts/qa/pack.cjs) memakai tata letak desktop dan sentuh. Pengujian memanggil penangan tombol serta peristiwa pointer Phaser, memeriksa tinggi deskripsi, pilihan barang, perubahan stok, penolakan transaksi, efek pelita dan perban, hilangnya tombol arah saat panel dibuka, jeda waktu, muat ulang, pengulangan waktu serta ulang level.
- [Empat perjalanan cerita](../scripts/qa/campaign.cjs) menguji jalur baterai dan cahaya serta jalur pemancar dan kaset. Masing-masing dijalankan tanpa titipan dan dengan ketiga titipan. Keempat simulasi mencapai epilog tanpa kematian. Pesan regu muncul hanya pada kedua perjalanan lengkap. Gerak menuju tujuan menggunakan pengendali permainan. Skrip juga memanggil fungsi panel dan pergantian level. Pada cabang pemancar, penguji mempersingkat sisa hitungan pertama untuk memicu lonceng dan memuat ulang slot sebelum putaran berikutnya.
- Sebanyak 22 skenario lainnya mencakup gerakan sentuh, pijakan, jurang, jalur atas dan bawah, keadaan dunia, peta, catatan, jembatan, ruang rahasia, layar pendukung, perburuan, misi dan pengulangan waktu. Lihat [metode Tahap 4](TEST-REPORT-v0.4.md) dan [Tahap 3](TEST-REPORT-v0.3.md).

## Menjalankan ulang pengujian

Dari direktori source yang berisi package.json, jalankan perintah berikut untuk tes dasar.

```sh
npm test
npm run check
python3 scripts/qa/preview_server.py
```

Untuk simulasi, gunakan Node.js 24 dan pasang dependensi pengujian Canvas. Pemain yang membuka paket web tidak memerlukan dependensi ini.

```sh
npm install --no-save --package-lock=false @napi-rs/canvas@0.1.100
npm run test:phaser
python3 scripts/release.py
```

Atur variabel lingkungan KKN_SHOTS ke direktori sementara sebelum pengujian untuk menyimpan gambar. Contoh hasil render yang disertakan meliputi [desa](pratinjau/v0.5/village.png), [tas](pratinjau/v0.5/pack-bag.png), [barter](pratinjau/v0.5/pack-trade.png), [pelita](pratinjau/v0.5/pack-light.png), [besek](pratinjau/v0.5/pack-basket.png) dan [titipan](pratinjau/v0.5/titipan1.png). Gambar berasal dari Canvas Phaser. Tombol arah dan layar penuh berada di lapisan HTML yang terpisah.

## Keterbatasan dan pemeriksaan sebelum presentasi

Simulasi memakai DOM tiruan, penyimpanan dalam memori dan audio nonaktif. Beberapa skenario melewati penggambaran antarframe. Pengujian HTTP berjalan di komputer yang sama. Browser nyata, WebGL, suara, layar penuh, HP fisik, koneksi Wi-Fi antargawai dan hosting publik belum diverifikasi. Lakukan [uji pemain dan perangkat](PLAYTEST-v0.5.md) untuk mencatat hasil sesungguhnya. Periksa juga izin aset warisan sebelum menyebarkan game secara publik.

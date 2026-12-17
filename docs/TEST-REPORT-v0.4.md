# Laporan pengujian Misteri KKN v0.4.0

16 Desember 2026. Pengujian memakai Node.js 24.24.0, Python 3, Phaser 3.90.0 dari vendor proyek, Arcade Physics dan @napi-rs/canvas 0.1.100. Hasil ini mengukur fungsi program. Daya tarik dan kesulitan bagi pemain manusia masih perlu dievaluasi.

| Pemeriksaan | Hasil | Log |
| --- | --- | --- |
| Uji unit dan aturan permainan | 91 lulus, 0 gagal. Termasuk 14 uji ancaman dan 12 uji misi baru | [Uji Node](TEST-OUTPUT-v0.4.txt) |
| Sintaks dan resolusi berkas | 54 modul JavaScript, 146 rujukan lokal | [Pemeriksaan statis](CHECK-OUTPUT-v0.4.txt) |
| Simulasi Phaser | 24 skenario lulus | [Simulasi](PHASER-OUTPUT-v0.4.txt) |
| Server pratinjau | Dua konfigurasi, masing-masing 8 respons beserta pengecekan bahwa metadata proyek tidak disajikan | [HTTP](HTTP-OUTPUT-v0.4.txt) |
| ZIP web | CRC, akar situs, setiap file melalui HTTP, kecocokan byte dan tipe modul | [Pemeriksaan rilis](DEPLOY-CHECK-v0.4.txt) |

## Skenario baru

- **campaign 1** berjalan dengan masukan gerak terprogram dari awal desa hingga posko terakhir. Penguji memilih baterai, memutar waktu dari radio, mencoba sandi salah lalu benar, memilih cahaya teras dan memeriksa teks epilog. Skenario memeriksa jam dan ancaman berhenti saat dialog.
- **campaign 2** mengaktifkan tata letak sentuh, melewati Dimas dan kembali lewat jurnal, lalu memakai pemancar. Skenario mempersingkat sisa waktu pertama untuk memicu lonceng, menyimpan pesan pada putaran berikutnya, memuat ulang slot sebelum memutar waktu dari jurnal, memilih kaset dan memeriksa epilog berbeda. Kedua jalur mencapai epilog tanpa kematian dalam simulasi ini. Pengujian jalur memakai pengendali gerak game, pilihan panel serta pemanggilan fungsi pergantian level saat hasil muncul.
- **haunt** menempatkan Rangga di dekat hantu untuk memeriksa silau, pengisian baterai, pengalih suara, peringatan sergapan, kontak fisik yang mengurangi satu nyawa, masa aman dan perlindungan bendera. Urutan keadaan musuh tercetak di log.
- **loop** memeriksa navigasi menu, prolog, petunjuk, posko terkunci dan efek lonceng. Pengujian memindahkan karakter ke titik terpilih, memicu koleksi jamu dan pengusiran hantu, lalu mengulangi kedua aksi setelah lonceng. Hadiah tetap 100 poin. Bendera, catatan dan jembatan bertahan.

Dua puluh skenario lainnya menjalankan pemeriksaan v0.3 untuk kontrol sentuh, permukaan dan jurang, jalur bawah, jalur atas, peta, jembatan, perjalanan cepat, penyimpanan, ruang rahasia dan layar pendukung. Detail metode ada di [laporan sebelumnya](TEST-REPORT-v0.3.md).

## Perbaikan yang diverifikasi

Ketika pilihan lampu dan panduan menggunakan kode yang sama, dialog rumah tua bisa membuka panduan. Pemilihan kini memperhitungkan halaman aktif. Arah pandang dan sorot senter diuji dari kedua sisi. Riwayat pengulangan sebelum mendengar radio tidak bisa langsung memenuhi syarat sandi. Tata letak label hantu menghindari petunjuk interaksi. Ambang kecurigaan menghitung toleransi kecil untuk pembulatan desimal waktu.

## Mengulang pengujian

Jalankan dari direktori proyek hasil ekstrak.

```sh
npm test
npm run check
python3 scripts/qa/preview_server.py
```

Simulasi tambahan memerlukan Node.js 24 serta paket Canvas khusus pengujian. Paket tersebut tidak diperlukan untuk bermain atau menyajikan ZIP web.

```sh
npm install --no-save --package-lock=false @napi-rs/canvas@0.1.100
npm run test:phaser
python3 scripts/release.py
```

Atur KKN_SHOTS ke direktori sementara sebelum pengujian untuk menyimpan hasil render. Contoh [desa](pratinjau/v0.4/village.png), [senter](pratinjau/v0.4/senter.png), [radio gardu](pratinjau/v0.4/gardu.png) dan [gerbang](pratinjau/v0.4/gate.png) berasal dari Canvas Phaser. Tombol HTML sentuh dan layar penuh berada di lapisan terpisah sehingga tidak tampak di gambar.

## Batas pengujian dan pemeriksaan perangkat

Simulasi memakai DOM tiruan, penyimpanan dalam memori, pemuatan gambar lokal dan audio nonaktif. Beberapa skenario melewati penggambaran antarframe agar pengujian lebih cepat. Server diuji lewat loopback, termasuk saat konfigurasi Wi-Fi dipilih. Chrome jarak jauh tidak dapat menjangkau server lokal. Belum ada pengujian di peramban nyata, WebGL, HP fisik, jaringan antarperangkat, hosting publik atau bersama pemain manusia.

- Uji sentuhan bersamaan sambil berjalan dan melompat. Ketuk MISI, AKSI, SENTER dan UMPAN lalu periksa apakah karakter berhenti saat dialog terbuka.
- Periksa proporsi kamera, layar penuh, mode fokus, rotasi, bilah browser serta area aman layar HP.
- Uji suara setelah interaksi pertama, matikan efek dan periksa apakah peringatan visual masih terlihat.
- Keluar ke menu dan muat ulang sebelum serta setelah lonceng. Uji tab yang kehilangan fokus.
- Gunakan [lembar uji pemain](PLAYTEST-v0.4.md) untuk mencatat kebingungan dan bagian yang terasa monoton. Periksa izin distribusi aset lama terutama audio sebelum publikasi.

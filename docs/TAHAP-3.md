# Tahap 3 • Dunia, eksplorasi dan kontrol HP

Rilis v0.3.0 dikembangkan dari v0.2.0. Tujuan desainnya agar pemain bisa membaca medan, memilih rute, menyelidiki petunjuk dan kembali ke area sebelumnya tanpa kehilangan perubahan yang sudah dilakukan.

## Dari gambar ke medan yang dapat dimainkan

Setiap level sepanjang 4.860 piksel memakai kamera 960 × 540 dengan skala seragam. Phaser FIT mempertahankan proporsi 16:9 dan memperlihatkan seluruh bidang. Tiga gambar 2.172 × 724 menampilkan pemandangan jauh. Kamera menggeser panorama lebih lambat dari pemain. Rasio gambar dipertahankan dan tepi kanan panorama berakhir di batas kamera terakhir. Detail dan prompt ImageGen tercantum di [PROMPTS-v0.3.md](PROMPTS-v0.3.md).

`src/config/levels.js` menentukan rentang horizontal tanah dan ketinggian permukaannya. Pijakan memakai titik tengah, tinggi permukaan dan lebar. `src/world/Geometry.js` menghitung persegi panjang solid dan celah sebagai selisih antarsegmen. `src/world/WorldGeometry.js` membuat badan statis Arcade dari hasil ini. `src/world/Landscape.js` menggambar medan, garis pijakan, tangga, vegetasi, tebing dan patok pada koordinat itu. Garis tepi paling atas digambar terakhir agar tetap terbaca di antara rumput. Kanvas medan dipotong menjadi tekstur selebar maksimal 1.000 piksel dan dilepas saat keluar dari scene.

Kedua patok jingga menandai bahaya. Ujung lantai pada setiap patok sesuai dengan batas tumbukan. Tiang penyangga, atap pondok, pohon, lampu, rerumputan dan asap merupakan dekorasi. Permukaan bertepi terang adalah pijakan. Jembatan yang diaktifkan mengubah gambar, peta dan badan fisik sekaligus.

| Level | Area berurutan | Jurang | Pijakan atas | Posisi X jembatan | Ruang samping |
| --- | --- | ---: | ---: | --- | --- |
| Desa KKN | Dusun Wening, Kampung Hilir, Sawah & Sungai | 4 | 13 | 2130–2256 | Lumbung Terkunci |
| Hutan Larangan | Hutan Larangan, Rumah Tua, Pemakaman | 5 | 14 | 2600–2728 | Paviliun Akar |
| Dunia Mistis | Desa Bayangan, Gerbang Mistis, Jalan Pulang | 5 | 14 | 2484–2616 | Ruang Gema |

![Tepi jurang Desa KKN](pratinjau/desa.png)

![Jembatan penghubung setelah tuas dibuka](pratinjau/hutan.png)

![Desa Bayangan](pratinjau/candi.png)

## Pilihan pemain

Setiap level mempunyai tiga zona dalam satu rute horizontal berkesinambungan. Jalur bawah memuat patroli, peti, lorong rendah dan jurang. Jalur atas memberi akses ke petunjuk, jamu, koin dan tuas. Tiga catatan bernilai 50, 50 dan 150 poin menurut urutan pengambilan. Satu catatan di level yang sama mengaktifkan tuas melalui E atau AKSI. Dua catatan membuka akses ke satu ruang rahasia. Setelah masuk, pemain perlu berpindah antarplatform lalu menyentuh simbol dalam urutan yang terlihat. Pemecahan memberi 200 poin satu kali dan menampilkan fragmen cerita. Pintu dapat dikunjungi lagi. Tujuan utama tetap posko sehingga penyelidikan bisa dilewati.

Peta melalui Tab atau PETA menunjukkan lokasi pemain, garis tanah, sisa halaman, bendera, pintu dan tuas. Pemain bisa membaca jurnal atau kembali ke salah satu bendera yang sudah aktif di level itu saat berpijak dan bebas dari interaksi, luka atau gerakan menghindar. Scene utama berhenti saat peta atau ruang samping terbuka.

![Peta dan jurnal](pratinjau/peta.png)

![Lumbung Terkunci](pratinjau/lumbung.png)

## Progres dan pembaruan

- `AreaManager` melacak perpindahan dengan ID teks stabil, mencatat kunjungan ketika kaki menyentuh permukaan dan menyiarkan `area:enter`. Satu bendera per zona menentukan posisi kembali. Posisi melayang atau berada di tengah jurang tidak dipakai untuk melanjutkan permainan.
- `SaveRepository` menyimpan skema 3 di `kkn_save_slot_v3_1` sampai `kkn_save_slot_v3_3`. Slot skema 2 pada alamat dan profil browser yang sama diimpor sekali bila slot baru masih kosong. Kunci slot v2 dipertahankan, termasuk setelah menamatkan atau menghapus slot v3. Posisi koleksi, patroli dan bendera lama telah bergeser. ID angka lama disaring menurut jumlah objek yang valid dan dipetakan ke layout baru. Untuk menguji dari awal gunakan Latihan atau slot kosong.
- `WorldState` menyimpan halaman, kunjungan, jembatan, segel dan data dasar. `GameSession` membawa arsip catatan ke level berikutnya. Selama nyawa tersisa, jatuh mengembalikan pemain ke bendera terakhir. R, ulangi level atau kehabisan nyawa mengulang eksplorasi level berjalan. Urutan simbol yang belum lengkap diulang saat keluar ruang. Penyelesaian level terakhir mengosongkan slot aktif beserta jurnal kampanye itu. Rating dan dompet tetap global seperti versi sebelumnya.
- Mode latihan terpisah dari progres cerita, tetapi tetap bisa mendapat rating dan hadiah. Uji editor mendukung medan berdasarkan koordinat kustom. Rahasia dan jurnal khusus kampanye dinonaktifkan dalam uji editor untuk menghindari referensi ke platform yang telah dipindah atau dihapus.

## HP dan layar penuh

Kontrol DOM pada `TouchControls.js` memakai identitas tiap sentuhan. Dua ibu jari dapat digunakan bersamaan. Input pendek direkam untuk frame berikutnya. Ketika peta muncul, game berhenti, HP diputar, atau sentuhan dibatalkan, kontrol dilepaskan. `MobileShell.js` mengelola tombol layar penuh, permintaan rotasi mendatar, mode fokus dan jeda saat tab permainan utama tersembunyi. `mobile.css` menangani tinggi viewport dinamis dan ruang untuk tepi layar. `game.webmanifest` memberi nama, ikon dan preferensi tampilan mandiri pada browser yang mendukung. Editor dan opsi Keluar ditampilkan dalam mode desktop.

Jalankan `npm run play:hp` untuk demo lokal pada jaringan tepercaya. Mode ini melayani file permainan untuk IPv4 lokal. Server biasa tetap terbatas ke komputer sendiri. Setelah publikasi, gunakan tautan hosting di HP. Lihat README untuk langkah lengkap.

## Batas tahap

Tiga rute ini membentuk sembilan zona dan tiga ruang terpisah. Perpindahan bebas antarbab, NPC interaktif, percabangan akhir cerita, AI persepsi penuh dan sistem loop belum diimplementasikan. Durasi dan tingkat kesulitan masih perlu dievaluasi bersama pemain. Game web belum menyediakan penyimpanan cloud, instalasi APK atau jaminan bisa dijalankan offline. Lihat [laporan uji](TEST-REPORT-v0.3.md).

## Arsip dasar v0.2

Arsip sebelumnya disimpan terpisah agar ukuran unduhan v0.3 tetap wajar. Nilai SHA-256 yang diperiksa saat penyusunan rilis ini tercantum di bawah.

- `Misteri-KKN-v0.2-Core-Gameplay.zip` — `2d600ad84115cbf8af34797f9b6a9dd8843549f4c7407955e2043056b5938e52`
- `Misteri-KKN-v0.2-Web-Deploy.zip` — `765e74082242e336fb9c1998901fce698680569cd995f52043d468abd64014f6`

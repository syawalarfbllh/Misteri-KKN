# Misteri KKN — Panggilan Keenam
Versi 0.17.1 • Permainan petualangan satu pemain dalam bahasa Indonesia.

Rangga dan empat temannya sedang KKN di Dusun Wening. Sore itu Naya mendengar suara Rangga di radio dan pergi ke rumah tua. Padahal radio Rangga mati. Saat lonceng berbunyi, empat menit terakhir terulang. Pemain perlu mencari Naya dan membawa regu pulang.

## Jika gerakan tersendat

Tekan **Esc** saat berjalan, lalu pilih **Pengaturan → Tampilan dan kontrol → Kualitas gambar**. Di menu utama, tombol **O** juga langsung membuka tampilan dan kontrol. Klik baris kualitas atau pilih dengan tombol panah, lalu tekan Enter untuk berganti mode. Perubahan langsung berlaku. Kembali ke permainan dengan Esc.

| Mode | Cara kerja |
| --- | --- |
| Otomatis | Mulai dari HD pada layar yang cukup besar dengan WebGL. Pada layar kecil atau Canvas, langsung memakai Ringan. Jika banyak frame terlambat selama bermain, mode HD otomatis beralih ke Ringan. |
| Ringan | 960 × 540. Kabut hias, hujan dan partikel dikurangi. Pilihan pertama untuk laptop yang tersendat. |
| HD | 1280 × 720. Resolusi tetap. |
| Full HD | 1920 × 1080. Resolusi tetap dengan beban grafis paling tinggi. |

Untuk mengurangi efek lebih jauh, matikan **Cuaca & partikel** di layar yang sama. Petunjuk jurang, indikator bahaya, musuh, dan interaksi tetap tersedia. Mode gambar hanya mengubah penggambaran. Kontrol, ukuran area yang terlihat dan jarak lompatan tetap sama. Pilihan kualitas disimpan bila browser mengizinkan penyimpanan lokal. Pada HTML yang dibuka langsung dari file, simpanan versi lain belum tentu tersedia karena nama atau alamat file berbeda.

## Mulai dari satu petunjuk

- **Di jalan**, ikuti kertas misi di atas layar. Saat tujuan ada di bawah pijakan, turun dulu. Begitu dekat dengan orang atau benda yang dituju, tekan **E** atau ketuk **AKSI**.
- **Kalau lupa alurnya**, buka kertas misi atau tekan **J**. Halaman kiri memuat langkah sebelumnya, sekarang, dan berikutnya. Halaman kanan menjelaskan alasannya. Dari sini, pilih **Ringkasan cerita** atau tekan **R** untuk membaca kembali kejadian terakhir.
- **Kalau tersesat**, buka **Peta** dengan **Tab**. Pilih **Rute** untuk melihat posisimu dan tujuan utama. **Temuan** memuat benda dan bahaya, sedangkan **Catatan** memuat petunjuk rahasia per bab. Pencarian tambahan ini boleh dilewati.
- **Saat menelusuri lokasi**, baca pesan temanmu dan lihat tugas pertama di sebelah potretnya. Tekan **F** atau pilih **Ikuti jejak**. Angka petak menunjukkan jarak sampai belokan berikutnya atau tujuan jika jalurnya lurus. Tekan lagi untuk melanjutkan. Ketuk peta kecil untuk melihat jalur lengkap.

## Gerak Rangga

- **Tangga**. Tahan **W** untuk naik. Dari atas, dekati ujung tangga lalu tahan **S** untuk berbalik dan turun. Tekan **E** untuk melepaskan pegangan.
- **Tepi pijakan**. Saat jatuh dekat tepi, tahan arah ke pijakan untuk meraih tepinya. Saat bergelantungan tekan **Spasi** untuk menarik badan ke atas atau **S** untuk melepas pegangan.
- **Jongkok**. Tahan **S** di tanah dan gunakan arah kiri atau kanan untuk bergerak rendah. Lepaskan saat sudah ada ruang untuk berdiri.
- Di layar sentuh gunakan **NAIK** dan **TUNDUK** sesuai petunjuk di dekat karakter. Semua kostum memakai gerak tangan dan kaki yang mengikuti anak tangga, tepi pijakan, atau tanah.

## Rintangan dan jembatan

Setiap bab sepanjang 12.960 piksel. Jarak antarpijakan dan ketinggiannya berubah sepanjang jalan. Beberapa bagian memerlukan dua atau tiga lompatan beruntun, lalu ada tempat untuk berhenti dan bersiap lagi.

| Bab | Jurang untuk dilompati | Lokasi tuas | Langkah di MISI |
| --- | ---: | --- | --- |
| Desa KKN | 13 | Di kanan radio gardu, setelah memberi sandi ke Dimas | 6 dari 11 |
| Hutan Larangan | 17 | Setelah rumah tua, seusai menghubungi Naya | 3 dari 7 |
| Dunia Mistis | 19 | Di kanan Mbah Sari, sebelum pelita pertama | 2 dari 8 |

- **Lompatan beruntun.** Tahan arah dan tekan Spasi atau LOMPAT di dekat patok jingga. Tahan tombol untuk melompat lebih jauh. Lepas setelah mendarat, lalu tekan lagi di tepi berikutnya. Saat panduan aktif, garis putus-putus dan penanda hijau membantu memperkirakan tempat mendarat. Angka seperti **Lompat 1/3** menunjukkan urutan lompatan.
- **Turunkan jembatan.** Berdiri di dekat tuas merah. Tekan **E**, pilih **AKSI**, atau ketuk tuas. Tunggu kedua sisi bertemu dan lampu menjadi hijau, lalu berjalan ke seberang. Catatan rahasia tetap opsional. Tuas hanya berfungsi dari dekat. Perjalanan cepat tidak dapat melewati jembatan yang masih tertutup.
- **Melanjutkan simpanan.** Jembatan yang sudah diturunkan tetap terbuka. Jika simpanan lama sudah mencapai bendera di seberang atau melewati tahap ini, game mempertahankan akses ke sana. Gunakan slot kosong untuk mencoba semua rintangan dari awal.

## Penelusuran

Pada **mode cerita**, pilar kedua dan ketiga setiap bab membuka lokasi yang harus dijelajahi sebelum menyelesaikan teka-teki pilar. Masuk lewat tombol AKSI atau E. Setiap lokasi punya dua area dan lima tujuan per area. Mode latihan level tetap bisa dipakai untuk berlatih gerakan.

| Bab | Lokasi | Tugas regu |
| --- | --- | --- |
| Desa | Pasar Sepi | Pulihkan listrik agar Dimas bisa menerima sandi. |
| Desa | Pintu Air | Turunkan air supaya Dimas dan Naya bisa menyeberang. |
| Hutan | Studio Lama | Cari rekaman asli dan cocokkan urutan suara. |
| Hutan | Rawa Bambu | Ikuti Sinta dan cari jejak tas Naya. |
| Candi | Lorong Abu | Cocokkan ukiran dengan foto jam milik Bayu. |
| Candi | Serambi Terakhir | Kenali suara keempat anggota regu sebelum melawan penjaga. |

### Kontrol di peta penelusuran

- **Bergerak** dengan tombol panah atau WASD. Ketuk jalan yang dekat untuk berjalan ke sana. Pilih **Ikuti jejak** atau tekan **F** untuk mengikuti jalur beberapa petak. Posisi pemain berwarna putih. Jejak emas mengarah ke tugas berikutnya.
- **Kilat** dengan Spasi, E atau tombol di layar. Hindari tanda merah dan tunggu centang biru. Gunakan Kilat dalam jarak dua petak dari tanda merah untuk mempercepat pengisian ulang. Di studio, satu ketukan pendek ke petak alarm juga bisa meredam langkah.
- **Jeda** dengan Esc atau J untuk melihat peta besar, memakai bekal jadi atau kembali ke pilar. Progres disimpan di setiap tujuan yang selesai. Kalau kehabisan tameng dan tersergap, kamu kembali ke penanda. Saat masuk dari pilar yang sama, kamu melanjutkan dari tujuan terakhir yang selesai.
- **Petunjuk** dengan H saat mengerjakan teka-teki. Semua suara penting juga ditampilkan lewat tulisan.
- **Cari foto** dengan P. Ikuti jejak hijau untuk memperoleh satu tameng dan foto kenangan. Tekan lagi untuk kembali ke jalur misi. Kamu juga bisa memilih **Cari foto dulu** ketika menyelesaikan area.
- Pada awal area kedua, pilih **Jalur terang** untuk pandangan luas dan tambahan tameng, atau **Jalur gelap** untuk tantangan kabut dan pengejar. Jalur gelap memberi satu stempel unik per lokasi. Kedua pilihan meneruskan cerita yang sama dan tidak mengunci akhir tertentu.
- Setelah menuntaskan lima lokasi pertama, pilih satu peningkatan setiap kali. **Kilat**, **Tameng** atau **Langkah** berlaku untuk penelusuran berikutnya sampai tamat. Lokasi keenam memberikan satu poin fokus tambahan saat melawan Penjaga Kutukan.
- Buka **Simpanan & latihan → Jejak Pulang → Album**. Ada tiga cerita tambahan untuk 3 stempel, 6 stempel, dan 12 foto. Album disimpan lintas slot di browser ini. Penghitung dalam permainan menunjukkan foto dari perjalanan yang sedang berlangsung.
- Permainan baru menghasilkan jalur berbeda. Melanjutkan simpanan memakai peta yang sama. Slot lama tetap bisa dimuat. Pakai slot kosong jika ingin mencoba semua lokasi dari awal.

### Panduan cerita dan arena

- Ikuti panah dan jarak di panel MISI. Petunjuk arah menggunakan perkiraan jarak horizontal di dunia game. Ketika waktunya terbatas, jarak dan hitung mundur tampil berdampingan.
- Di tiga bab utama ada 49 jurang untuk dilompati dan 3 celah jembatan. Saat **Panduan & dialog otomatis** aktif, terus berjalan untuk lewat di bawah balok rendah. Di mode Mudah atau Sedang, tahan arah dan ketuk lompat saat sudah dekat patok jingga. Game mengatur waktu lepas landas jika kamu menekan sedikit lebih awal. Bantuan lompatan ini tidak berlaku saat menghadapi bos, di mode Sulit, atau di Perjalanan+.
- Dalam cerita utama, jika nyawa habis di tingkat Mudah atau Sedang, kamu kembali ke bendera terakhir dengan nyawa penuh. Sebelum bendera pertama, kamu kembali ke awal jalur. Item yang dipakai tetap terpakai. Mode Sulit dan Perjalanan+ mempertahankan penalti ulang bab.
- Di tengah setiap bab, petunjuk dari percakapan dipakai untuk mengirim sandi, menyusun potongan rekaman, dan mengatur jam. Untuk membuka petunjuk, tekan **H** atau pilih tombol di layar. Perhatikan hasilnya sebelum melanjutkan.
- Jumlah **Bukti** di arena menunjukkan kartu yang sudah ditemukan dari enam kartu. Buka **Bukti** untuk melihat tiga pasang hubungan. Kartu kuning masih bisa dipasangkan. Kartu hijau bisa dibaca lagi. Pesanan warga dan titipan teman dicatat terpisah.
- Cerita, warung, lima akhir, koleksi almamater, dan simulasi pembelian tetap tersedia. Gunakan slot kosong untuk memulai perjalanan baru tanpa menghapus slot lama. Pengaturan dan simpanan tersimpan di browser yang sama jika penyimpanan lokal diizinkan.

## Pasang di GitHub Pages

1. Ekstrak ZIP ke satu folder. Pastikan `index.html` berada sejajar dengan folder `assets`, `src`, dan `vendor`.
2. Unggah isi folder hasil ekstraksi ke direktori utama repositori. Jika memakai halaman unggah GitHub, unggah folder `src` terlebih dahulu, lalu unggah `assets`, `vendor`, dan berkas lainnya pada unggahan kedua. Pertahankan nama folder serta huruf besar dan kecil.
3. Di repositori, buka **Settings → Pages**. Pilih **Deploy from a branch**, lalu cabang yang memuat game, misalnya **main**, dan direktori **/ (root)**. Simpan.
4. Setelah proses publikasi selesai, buka alamat Pages yang ditampilkan GitHub. Uji **Mulai cerita** dan periksa apakah ilustrasi serta musik muncul sesudah interaksi pertama.

Semua aset dan Phaser disertakan. Game tidak memerlukan server aplikasi, instalasi npm, API key, atau langkah build. Berkas `index.html` memakai modul JavaScript yang perlu dibuka lewat HTTP atau HTTPS. Untuk uji lokal dengan Python 3, buka terminal di folder hasil ekstraksi dan jalankan `python -m http.server 8000 --bind 127.0.0.1`, lalu buka [halaman lokal](http://127.0.0.1:8000/). Untuk bermain dengan klik ganda, gunakan HTML offline terpisah.

## Mulai bermain

- Pilih **Mulai cerita**. Jika sudah ada simpanan, pilih **Lanjutkan cerita**. Prolog bisa ditonton lagi melalui **Simpanan & latihan → Tonton ulang prolog** tanpa menghapus progres.
- Kamu bermain sebagai Rangga. Dari titik awal, berjalanlah ke kanan menuju Dimas di samping peti. Saat pertama kali mendekat, dialog utama terbuka otomatis. Bila ditutup, tekan **E** atau **AKSI** di dekat tokoh.
- Pilih satu alat, lompati peti, lalu singgah di warung beratap merah. Waktu 90 detik baru dimulai saat kamu meninggalkan warung. Lompat melewati jurang pertama dan cari radio di bawah gardu kedua. Dengar sandi Naya, putar waktu, lalu beri tahu Dimas.
- Buka **MISI** di tengah atas atau tekan **J** untuk memeriksa urutan dan membaca arahan. Pilih **Ringkasan cerita** atau tekan **R** saat panel MISI terbuka untuk mengingat kejadian terakhir. Waktu berhenti selama membaca. Tanda emas menunjukkan tujuan utama. Buka **Peta** untuk melihat zona dan memakai bendera yang sudah aktif.
- Bukti dan bantuan teman bersifat opsional untuk menamatkan permainan. Keduanya bisa mengubah akhir cerita.
- Di HP, putar layar mendatar agar arena lebih luas. Saat layar tegak, panel tambahan memudahkan membaca prolog, dialog, warung, toko, dan misi.

| Aksi | Papan ketik | Layar sentuh |
| --- | --- | --- |
| Bergerak | A / D atau panah kiri dan kanan | ◀ / ▶ |
| Melompati jurang | Tahan arah dan Spasi sampai mendarat | Tahan arah dan LOMPAT |
| Interaksi | E | AKSI atau ketuk perintah |
| Merunduk dan memanjat | S / W | TUNDUK / NAIK |
| Lari dan menghindar | Shift / Q | LARI / HINDAR |
| Misi, peta, tas | J / Tab / I | MISI / Peta / Tas |
| Senter dan umpan | L / C | Senter / Umpan |
| Jeda | Esc | Jeda |

## Warung dan warga

**Hanya warung Bu Ratih yang bisa meracik.** Tas menyimpan bahan, menunjukkan kebutuhan resep, memakai bekal jadi dan memasang pintasan. Barter 2 banding 1 untuk bahan mentah tersedia di awal rute atau bendera aktif. Titipan regu di bendera hanya menerima barang jadi. Bahan mentah tidak akan diambil sebagai pengganti.

Setelah mengaktifkan bendera, berdirilah di tanah yang aman dan buka **Peta → Ke warung** atau Tab lalu W. Temui Bu Ratih dengan E atau AKSI. Sesudah meracik, buka Peta dan ketuk bendera aktif untuk kembali. Perjalanan cepat ke warung ditutup selama misi radio berbatas waktu dan saat menunggu putaran waktu.

| Bekal | Di jalan utama | Di peta penelusuran |
| --- | --- | --- |
| Perban | Pulihkan satu hati | Tambah satu tameng |
| Wedang | Pulihkan 40 kewarasan | Isi Kilat |
| Pelita | Lindungi dari kabut selama 18 detik | Kebal selama 24 detik |
| Tapak senyap | Redam langkah selama 15 detik | Percepat langkah selama 40 detik |
| Air ruwat | Turunkan kutukan 32 poin | Redakan bahaya selama 30 detik |
| Rajah jaga | Tahan satu sergapan | Tambah dua tameng |

Efek penelusuran yang memakai hitungan detik berakhir kalau kamu keluar ke pilar. Tiap penggunaan menghabiskan satu barang dari persediaan yang sama.

- Bu Ratih berada di warung dekat awal setiap bab. Ambil paket bahan gratis sekali per bab sesuai ruang di tas. Pilih **Racik bekal**, pilih resep, lalu masukkan bahan sesuai urutan. Nomor di tombol bisa ditekan di papan ketik.
- Menekan **Racik** saat penanda di area hijau menghemat satu bahan. Racikan tetap jadi jika meleset. Sebelum menekan Racik kamu dapat membatalkan tanpa kehilangan bahan. Dalam pengaturan minim gerakan, penanda tetap di tengah.
- Gunakan racikan lewat **Tas** atau tekan **X** untuk memakai bekal yang baru dibuat. Simpan satu untuk pesanan warga jika ingin bonus.
- Di desa, Pak Wiryo menjelaskan mengapa waktu terulang. Di hutan, Laras memutar salinan rekaman. Di jalan menuju candi, Mbah Sari memberi petunjuk untuk mengenali suara palsu. Jawaban yang keliru bisa dicoba lagi.
- Pesanan opsional berupa wedang untuk Pak Wiryo, rajah untuk Laras, dan air ruwat untuk Mbah Sari. Bicara lagi dengan mereka untuk menyerahkan barang. Tiap pesanan hanya dihitung sekali per bab. Kewarasan naik hingga 15 poin dan bonus 20 koin masuk saat bab cerita utama selesai.

## Demo kelas dan toko

Seluruh alur pembayaran berjalan lokal di perangkat. Semua nominal rupiah, saldo, metode, dan struk bersifat fiktif. Game tidak meminta data rekening, membuat tagihan, atau terhubung ke penyedia pembayaran. Cerita utama dan kelima akhir cerita dapat dicapai tanpa membuka produk premium.

1. Pilih **Skin & toko** di menu utama. Pilih **Penunggu Malam** atau **Penari Ritual** lalu tekan **Beli**. Pilihan **Fitur premium · Demo** juga memuat efek kunang-kunang dan enam halaman **Catatan Naya**.
2. Pilih **Dompet Dusun** dengan saldo simulasi Rp50.000 atau **Bank Wening** untuk contoh transfer virtual. Periksa harga, metode, dan total. Coba batalkan untuk memperlihatkan saldo tetap.
3. Ulangi dan tekan **Simulasikan bayar**. Periksa struk, lihat skin yang terpasang, aktifkan efek, atau baca catatan sesuai produk. Riwayat menyimpan satu struk per produk. Saldo Dompet Dusun hanya berkurang untuk pembayaran dengan dompet tersebut.
4. Untuk presentasi berikutnya, buka **Fitur premium · Demo → Riwayat transaksi → Ulangi demo dari awal**. Konfirmasi untuk menghapus struk dan akses premium. Simpanan cerita, koin dan almamater tetap ada.

| Produk | Harga |
| --- | --- |
| STT Terpadu Nurul Fikri | Gratis |
| UI, ITB, UGM, Unpad | 160, 200, 240, 280 koin |
| Penunggu Malam | Rp12.000 simulasi |
| Penari Ritual | Rp18.000 simulasi |
| Kunang-kunang | Rp5.000 simulasi |
| Catatan Naya | Rp8.000 simulasi |

Koin di arena menambah skor. Dompet menerima 2 koin per keping yang terkumpul ditambah 30 koin saat menyelesaikan satu bab utama, serta bonus pesanan bila ada. Mode uji editor tidak memberi hadiah. Skin tidak mengubah kemampuan karakter. Skin spesial yang dibuka dengan koin pada versi sebelumnya perlu dibuka lagi melalui simulasi. Pilihan almamater dan saldo lama tetap dibaca bila penyimpanan browser sama.

## Pengaturan dan data

- Resolusi render normal 1920 × 1080. Gaya pixel art dipertahankan di arena. Tambahkan `?quality=low` pada akhir alamat untuk 960 × 540. Gunakan `?canvas=1` jika GPU bermasalah.
- **Pengaturan → Tampilan dan kontrol → Panduan & dialog otomatis** mengatur penanda tambahan dan percakapan otomatis. Panel MISI tetap tersedia.
- Simpanan, kontrol, koin dan skin disimpan di browser jika diizinkan. HTML offline dan GitHub Pages dapat mempunyai simpanan terpisah.
- Untuk mencoba seluruh adegan baru dari awal, gunakan slot kosong. Progres lama bisa melewati pertemuan yang sudah terlewat.

## Pemeriksaan opsional
 
Baca [catatan uji main](UJI-MAIN.md) untuk melihat hasil simulasi, cara menguji tuas dan batas pengujian.

Untuk pengujian logika tanpa membuka game, jalankan `node tests/cerita.mjs`, `node tests/jelajah.mjs`, `node tests/rintangan.mjs`, `node tests/navigasi.mjs` dan `node tests/performa.mjs` dari direktori utama dengan Node.js 20 atau lebih baru. Skrip memeriksa cerita, pilihan, simpanan, enam resep, transaksi simulasi, arah tujuan, jarak lompatan dan status ketiga jembatan. Permainan di browser bisa langsung dijalankan tanpa Node.

## Struktur proyek

- `src/config/LongRoute.js` mengatur panjang bab, lebar jurang, ketinggian pijakan dan posisi objek.
- `src/world/Exploration.js` menangani tuas, gerakan jembatan dan benturan dengan kedua sisinya.
- `src/story/Lintasan.js` mengatur peta, urutan tugas, petunjuk, tantangan dan simpanan penelusuran.
- `src/scenes/JelajahScene.js` memproses input, bahaya, kamera, efek bekal dan pilihan jalur.
- `src/world/Rantau.js` menggambar medan tiap lokasi.
- `src/story/Album.js` menyimpan foto dan stempel. `src/scenes/ArchiveScene.js` menampilkan album.
- `src/ui/Guide.js` menyelaraskan arah tujuan, alasan dan urutan langkah pada kertas misi, peta serta jurnal.
- `src/ui/Notebook.js` menggambar halaman, foto, kertas dan penanda untuk percakapan dan penelusuran.
- `src/entities/TraversalArt.js` menggambar dan menyimpan pose per kostum. `src/gameplay/EnvironmentInteraction.js` mengatur saat tangan dan kaki berpindah tumpuan.
- `src/scenes/StoryScene.js` mengatur lima adegan pembuka.
- `src/scenes/RadioScene.js` mengatur percakapan dan daftar langkah.
- `src/scenes/WarungScene.js` mengatur dialog warga, pesanan dan racikan.
- `src/scenes/KasirScene.js` dan `src/utils/SkinManager.js` mengatur harga, simulasi, struk, dan catatan Naya.
- `src/config.js` mengatur kualitas gambar, ukuran kanvas dan daftar adegan.
- `src/world/WorldGeometry.js` menyaring objek di luar kamera saat menggambar. `src/ui/Preferences.js` menyimpan pilihan kualitas dan memantau kelancaran mode otomatis.
- `assets/art/` berisi sampul, adegan pembuka dan penutup, serta lembar animasi karakter dalam format WebP.
- `assets/kampus/` berisi lima logo yang dimuat dari paket lokal.
- `src/scenes/BootScene.js` menyiapkan setiap pose, warna kain dan emblem. `src/scenes/SkinStoreScene.js` menampilkan katalog serta pratinjau.
- `vendor/` berisi Phaser 3.90.0. Lisensi MIT Phaser tercantum di `index.html`.

## Sumber identitas kampus

Game ini dibuat secara independen. Jas adalah interpretasi ilustratif untuk karakter game. Nama dan logo dipakai untuk mengenali pilihan almamater. Tidak ada pernyataan kerja sama atau dukungan dari kampus. Logo diperkecil untuk antarmuka dan emblem pada jas.

- [STT Terpadu Nurul Fikri](https://pmb.nurulfikri.ac.id/img/sttnf.png) · [Identitas kampus](https://nurulfikri.ac.id/sttnf/profil-sttnf/identitas/) · [Referensi jas](https://nurulfikri.ac.id/wp-content/uploads/2025/11/KernelPanic404.jpg)
- [Universitas Indonesia](https://enrollment.ui.ac.id/assets/logo-only.png)
- [Institut Teknologi Bandung](https://itb.ac.id/assets/images/Logo_ITB%4010x.png)
- [Lambang Universitas Gadjah Mada, Yogyakarta](https://commons.wikimedia.org/wiki/File:UNIVERSITAS_GADJAH_MADA,_YOGYAKARTA.png) oleh Universitas Gadjah Mada, Yogyakarta, melalui Wikimedia Commons. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Ukuran disesuaikan untuk game.
- [Universitas Padjadjaran](https://amadi.unpad.ac.id/assets/img/unpad.png)

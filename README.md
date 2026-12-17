# Misteri KKN • Penjaga Kutukan

**v0.7 · Tahap 7 · 17 Desember 2026**

## Cara paling cepat di Windows

Kalau ingin langsung bermain, unduh HTML **Main-Langsung** atau ekstrak **Windows-Offline.zip** dengan **Ekstrak Semua**. Buka file HTML itu dari folder Unduhan memakai Edge atau Chrome. Pilih **Mulai Petualangan**. Klik satu kali di menu untuk mengaktifkan audio dan tekan **F** untuk layar penuh. Keduanya memuat permainan yang sama. Kode sumber dan paket hosting disediakan terpisah.

Bila tautan ZIP gagal, cari “Misteri-KKN-v0.7” di daftar file tersimpan ChatGPT pada akun yang sama dan unduh kembali. Selesai mengunduh, periksa bahwa ekstensi file berakhir dengan .html atau .zip. Unduhan yang belum selesai tidak bisa dibuka.

## Langsung mencoba Tahap 7

Pilih **Latihan Boss** di menu utama lalu tekan **1**, **2** atau **3**. Di layar sentuh, ketuk kartu lawan. Untuk demo singkat, mulai dari Bayangan Rangga. Amati satu gerakan yang berbeda, dekati penirunya lalu tekan **E**. Tekan **H** untuk menonton ulang.

![Menu latihan dengan tiga topeng](docs/pratinjau/v0.7/latihan.png)

Ketiga lawan juga menghadang Rangga di jalur cerita sesudah teka-teki tertentu. Di Telaga Sunyi, dengarkan Sinta. Di Teras Batu, perhatikan gerakan Rangga. Di Pelataran, putuskan tiga rantai sebelum lari ke gerbang. [Panduan Tahap 7](docs/TAHAP-7.md) menjelaskan bantuan teman dan cara melanjutkan dari fase terakhir.

## Cerita

Setiap sore Naya memanggil empat nama di radio. Rangga biasanya menjawab dengan nama kelima, “Naya! Lengkap.” Hari ini seseorang mendahuluinya. Suaranya persis seperti Rangga. Radio Rangga masih di dalam tas.

Kamu punya empat menit waktu cerita sebelum lonceng magrib memutar waktu. Temui Dimas di peti, cari radio gardu dan dengarkan pesan Naya. Apa yang terjadi jika salah satu teman tidak ikut pulang?

![Segel pertama di Kebun Tebu](docs/pratinjau/v0.6.1/trail1.png)

Setiap bab kini memiliki enam area dengan enam bendera. Selesaikan tiga segel di paruh kedua perjalanan. Dekati pilar bercahaya, tekan **E** atau **AKSI**, lalu ikuti petunjuk. Setel kanal radio di desa, ikuti ketukan lentera di hutan dan pulihkan pelita di candi. Gunakan **H** jika buntu. Lihat [perubahan, peta dan cara melanjutkan](docs/JALUR-PANJANG.md).

## Mulai bermain

- Pilih slot kosong lalu **Mulai Petualangan** untuk mengalami ketiga bab. Nama teman di atas karakter menandai percakapan. Tekan **E** atau **AKSI** saat berdiri di dekatnya.
- Ikuti **MISI** untuk tujuan utama. Buka **BUKTI** untuk menyambungkan petunjuk, melihat kepercayaan regu atau membaca riwayat. Keduanya menghentikan hitungan waktu.
- **Latihan Level** langsung membuka medan tanpa cerita dan tanpa mengubah perjalanan. Untuk memahami misi sebelumnya, baca [catatan Tahap 6](docs/TAHAP-6.md). [Panduan bercabang](docs/RUTE-CERITA-v0.6.1.md) berisi jawaban dan akhir cerita.
- **Arsip akhir cerita** di menu utama menyimpan lima kemungkinan akhir. Judul akhir yang belum ditemukan tetap dirahasiakan. Progres tersimpan di browser yang dipakai.

## Agar musik terdengar

Klik, ketuk atau tekan tombol saat menu terlihat. Jika musik masih tidak terdengar, pilih **Pengaturan Suara → Uji Musik** atau tekan **U** di panel suara. Tombol ini mengaktifkan musik dan mengembalikan volume ke 65% jika sebelumnya nol. Atur volume musik dan efek secara terpisah. Di dalam game, gunakan M atau buka MENU dan pilih Pengaturan Suara.

Periksa juga izin suara situs, status tab, keluaran Bluetooth dan volume media perangkat. Di beberapa HP, volume fisik mengatur kerasnya lagu. Musik berhenti saat halaman disembunyikan atau menu jeda dibuka. Jika panel suara dibuka melalui menu jeda, tombol uji dapat memutar contoh lagu selama panel aktif. Bila pemutaran MP3 gagal karena jaringan atau dekode, game mencoba memainkan melodi cadangan dan menampilkan status di panel suara.

## Cara menjalankan source

1. Ekstrak folder lengkap. Buka terminal di folder yang berisi `package.json` dan `play.html`.
2. Dengan Node.js 22 atau 24, jalankan `npm run play`. Di Windows bisa juga memakai `START-GAME.bat`. Phaser sudah ada di `vendor/`.
3. Buka **http://127.0.0.1:3000/** di browser modern. Bila port terpakai, pada Mac atau Linux jalankan `PORT=3001 npm run play`. Di PowerShell atur `$env:PORT=3001` lalu jalankan perintah biasa.
4. Pilih **Latihan Level** untuk langsung masuk tanpa mengubah slot cerita, atau pilih slot kosong lalu **Mulai Petualangan**. Gunakan Ctrl+C untuk menghentikan server.

Halaman index.html dan play.html pada proyek ini memakai modul ES dan perlu dibuka lewat server HTTP. HTML Main-Langsung sudah mandiri. Untuk mengembangkan dengan Vite, gunakan `npm ci` lalu `npm run dev`. Jalur Vite memakai `index.html`. Untuk melihat tombol layar sentuh di desktop, buka **http://127.0.0.1:3000/?touch=1**. Pada HP gunakan posisi mendatar.

## Main dari HP dan layar penuh

- **Jika sudah dihosting**, buka tautan game di browser HP. Untuk tampilan paling lebar, putar HP mendatar lalu ketuk **Layar penuh** di menu utama. Saat bermain, ketuk ikon empat sudut di sebelah kiri PETA. Ketuk lagi untuk memperkecil. Di komputer gunakan F saat tombol tersedia.
- **Untuk demo lokal**, sambungkan HP dan laptop ke Wi-Fi pribadi yang sama. Dari folder source jalankan `npm run play:hp`. Buka alamat bertanda **Dari HP** di browser ponsel. Bila ada beberapa alamat, pilih IPv4 Wi-Fi laptop. Jika deteksi otomatis dibatasi, lihat IPv4 di pengaturan jaringan komputer. Contoh bentuk alamatnya `http://192.168.1.12:3000/`. Gunakan alamat komputer sendiri. Alamat 127.0.0.1 hanya untuk perangkat yang menjalankan server. Jaringan dengan isolasi antarklien dapat mencegah koneksi. Tekan Ctrl+C sesudah demo.
- **Kontrol dua ibu jari**. Tahan arah di kiri, gunakan LOMPAT, HINDAR, LARI, atau TUNDUK di kanan. NAIK untuk tangga dan tepi pijakan. AKSI untuk peti, pintu, persembunyian, tuas dan lambang. Tekan PETA saat berpijak untuk perjalanan cepat. Tekan MENU untuk jeda atau mengulang. Saat posisi tegak bidang permainan lebih kecil dan kontrol ada di bawahnya.
- **Jika browser membatasi layar penuh**, tombol beralih ke Mode Fokus. Bilah browser mungkin tetap terlihat. Coba membuka langsung di browser utama atau gunakan Tambahkan ke Layar Utama bila tersedia. Jika dipasang dalam iframe, aktifkan izin fullscreen pada pembungkus. Penguncian orientasi bersifat opsional. Simpanan dalam browser dan pintasan dapat berbeda. Game memerlukan akses ke file web saat mulai.
- Pada perangkat hybrid, tambahkan `?touch=0` ke URL untuk antarmuka desktop termasuk editor. Gunakan `?touch=1` untuk memaksa tampilan sentuh. Posisi tegak didukung dengan 16:9 tetap. Layar yang lebih lebar atau tinggi dapat memiliki bidang gelap di tepi.

## Demo untuk dosen

1. Buka **Latihan Boss**, pilih satu kartu dan peragakan satu fase. Tekan Esc, pilih **Daftar lawan** lalu kembali ke menu. Tunjukkan **Pengaturan Suara → Uji Musik**. Mulai petualangan. Perhatikan musik berpindah dari pembuka ke desa.
2. Temui Dimas, pilih alat dan buka jurnal. Tunjukkan bahwa jam berhenti saat membaca. Cari radio sebelum jembatan. Dengarkan ketukan, putar waktu, lalu berikan sandi kepada Dimas.
3. Bicara lagi dengan Dimas untuk membagi tugas. Cari jam gardu yang ditandai lingkaran hijau. Buka **BUKTI → Regu KKN** sebelum dan sesudah membagikan informasi. Setel pemancar di tiga segel sesudah sawah.
4. Di hutan, temui Sinta di dekat peti dan cari radio rumah tua. Pilih tanda khusus dengan Naya. Dengarkan tawarannya dan periksa kaset di kanan radio. Tirukan ketukan di tiga penanda. Di penanda kedua, bunyikan tiga lonceng ketika Penghuni Hutan tertidur.
5. Di candi, temui Bayu lalu teliti prasasti. Nyalakan pelita. Hadapi Bayangan Rangga di pilar pertama dan Penjaga Kutukan di pilar ketiga. Setelah jurang terakhir, ulangi tanda di gerbang dan buka papan bukti dari dialog terakhir. Coba satu pasangan keliru, lalu hubungkan kartu yang menjawab pertanyaan sama. Pilih tindakan dan capai posko.
6. Periksa **Arsip akhir cerita**. Gunakan [lembar evaluasi](docs/PLAYTEST-v0.6.md) untuk menguji pemahaman cerita, pilihan, kontrol dan audio di perangkat lain.

## Kontrol

| Keyboard | HP | Kegunaan |
| --- | --- | --- |
| A, D atau panah kiri dan kanan | ◀ ▶ | Berjalan dan mengatur arah pandang |
| Shift, Spasi, Q | LARI, LOMPAT, HINDAR | Berlari, melompat lebih tinggi jika ditahan, menghindari sergapan |
| W dan S | NAIK dan TUNDUK | Memanjat, turun, merunduk |
| E | AKSI | Interaksi dengan tokoh, radio, peti, pondok, tuas, pintu, besek atau titipan |
| I atau Esc untuk menutup | TAS atau Tutup | Membuka atau menutup tas |
| 1–6 atau panah di tas | Pilih ikon racikan | Melihat resep, efek dan sisa bahan |
| R dan Enter di resep | Racik satu dan Pakai | Membuat dan memakai satu racikan |
| X di resep | Pasang di pintasan | Memilih barang pintasan |
| X saat di dunia | Ikon barang kanan atas | Langsung memakai satu barang |
| B berulang, 1–3, Enter | Ketuk bahan asal, pengganti dan Tukar | Barter saat berpijak di awal rute atau bendera aktif. R kembali ke resep |
| 1–3 di besek, Enter di titipan | Ketuk pilihan | Memutuskan tindakan. Esc atau Tutup untuk menunda |
| J | Ketuk baris misi di atas | Jurnal misi, sandi, panduan hantu dan pilihan putar waktu saat tersedia |
| K | BUKTI | Buka atau tutup papan bukti dan informasi anggota |
| 1–6 atau panah dan Enter di papan | Ketuk dua kartu | Hubungkan dua petunjuk. Pilih kartu gelap untuk petunjuk lokasi |
| Tab di papan | Ketuk nama halaman | Pindah antara Papan bukti, Regu KKN dan Riwayat |
| U saat sandi tampil | Dengar sandi | Putar ulang ketukan. Titik pada layar mengikuti ketukan |
| U di Pengaturan Suara | Uji Musik | Aktifkan musik dan ulangi lagu saat ini |
| A di menu utama | Arsip akhir cerita | Buka koleksi akhir yang telah ditemukan |
| L | SENTER | Menyalakan atau mematikan senter. Saat mati, baterai terisi kembali |
| C | UMPAN | Menaruh pengalih suara di belakang Rangga |
| 1–3 atau panah dan Enter | Ketuk jawaban | Memilih jawaban dalam dialog |
| 1–6, H dan R di panel segel | Ketuk tombol, Petunjuk, Ulangi | Pilih simbol, minta langkah berikutnya atau ulangi teka-teki |
| 1–3 di Latihan Boss | Ketuk kartu | Memilih lawan tanpa mengubah progres cerita |
| H saat memilih bayangan | Lihat ulang | Mengulang contoh dan gerak tiga bayangan |
| Enter di panel arena | Mulai, Lanjut atau Ulangi fase | Melanjutkan sesuai isi panel |
| Tab | PETA | Melihat tujuan, membaca catatan dan berpindah ke bendera aktif |
| Esc atau P | MENU atau Tutup | Jeda atau tutup panel. M untuk suara saat bermain di komputer |
| F | Layar penuh | Beralih tampilan jika tersedia |
| R saat di dunia | Ulangi di menu jeda | Mengulang level dan mengembalikan bekal awal level itu. Ingatan misi dipertahankan |

## Publikasi web

Ekstrak paket **Misteri-KKN-v0.7-Web-Deploy.zip**. Tempatkan `index.html`, `assets/`, `src/`, `vendor/` dan berkas pendampingnya di direktori yang sama pada hosting statis. Bila platform menerima ZIP game HTML5, unggah ZIP web dengan `index.html` di akar. Pertahankan huruf besar dan spasi pada nama berkas. Uji hasil unggahan di browser lain. Pastikan server mengenali audio/mpeg dan sebaiknya mendukung permintaan bagian berkas MP3 (HTTP 206). Tidak ada akun game yang perlu disiapkan. Simpanan terikat pada browser, perangkat dan alamat situs.

Untuk uji lokal paket web, buka terminal di folder hasil ekstrak lalu jalankan `python3 -m http.server 8080 --bind 127.0.0.1`. Buka **http://127.0.0.1:8080/**. Periksa izin aset warisan, khususnya audio, sebelum distribusi publik. Rujuk [kredit aset](ASSET-CREDITS.md).

## Dokumentasi dan pengujian

- [Panduan arena dan perubahan Tahap 7](docs/TAHAP-7.md)
- [Karakter, sistem bukti, musik dan simpanan v0.6](docs/TAHAP-6.md)
- [Aturan bekal, kutukan, titipan dan migrasi simpanan](docs/TAHAP-5.md)
- [AI, cerita, kontrol dan simpanan v0.4](docs/TAHAP-4.md)
- [Perubahan, desain area dan kompatibilitas](docs/TAHAP-3.md)
- [Pengujian, perintah dan batas verifikasi](docs/TEST-REPORT-v0.7.md)
- [Prompt tiga panorama baru](docs/PROMPTS-v0.3.md)
- [Rencana desain jangka panjang](docs/DESIGN-BLUEPRINT.md) dan [README v0.5](docs/README-v0.5.md)

Gunakan `npm test` dan `npm run check` untuk verifikasi dasar. Jalankan `python3 scripts/release.py` untuk membentuk kembali kedua ZIP di direktori sejajar dengan folder proyek. Dokumen versi sebelumnya dipertahankan sebagai riwayat.

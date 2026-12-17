# Misteri KKN • Bekal Terakhir

**v0.5.0 · Tahap 5 · 16 Desember 2026**

Damar terakhir di tas bisa menyalakan pelita untuk Rangga. Di hutan, Sinta juga butuh pelita untuk menuntun Bayu pulang. Pilih kapan memakai bekal, kapan memutar lewat jalur atas dan apa yang berani kamu ambil dari besek berbenang merah.

![Menu tas, biaya bahan dan efek pelita](docs/pratinjau/v0.5/pack-bag.png)

**Mulai Petualangan** menjalankan cerita tiga level tentang pencarian Naya. Untuk mencoba semua titipan regu, pilih slot kosong sejak desa. **Latihan Level** memungkinkan kamu mencoba racikan dan bahaya di setiap level tanpa mengubah simpanan cerita. Panduan lengkap tersedia di [Tahap 5](docs/TAHAP-5.md) dan [laporan uji](docs/TEST-REPORT-v0.5.md).

## Uji cepat

1. Masuk ke desa lalu tekan **I** atau ketuk **TAS**. Pilih **Pelita** dan **Racik satu**. Bekal awal sudah cukup.
2. Pasang pelita di pintasan. Tutup tas, lewati peti dan cari patok merah di bawah pijakan kayu. Gunakan **X** atau ketuk ikon pelita di kanan atas sebelum melewati kabut. Angka kutukan akan tetap saat pelita menyala.
3. Dekati besek pertama, tekan **E** atau **AKSI** dan baca ketiga akibatnya. Untuk membawa isinya tanpa menambah kutukan, pilih **Putuskan ikatan**. Satu garam akan terpakai.

## Cara menjalankan source

1. Ekstrak folder lengkap. Buka terminal di folder yang berisi `package.json` dan `play.html`.
2. Dengan Node.js 22 atau 24, jalankan `npm run play`. Di Windows bisa juga memakai `START-GAME.bat`. Phaser sudah ada di `vendor/`.
3. Buka **http://127.0.0.1:3000/** di browser modern. Bila port terpakai, pada Mac atau Linux jalankan `PORT=3001 npm run play`. Di PowerShell atur `$env:PORT=3001` lalu jalankan perintah biasa.
4. Pilih **Latihan Level** untuk langsung masuk tanpa mengubah slot cerita, atau pilih slot kosong lalu **Mulai Petualangan**. Gunakan Ctrl+C untuk menghentikan server.

File HTML memakai modul ES dan perlu dibuka lewat server HTTP. Untuk mengembangkan dengan Vite, gunakan `npm ci` lalu `npm run dev`. Jalur Vite memakai `index.html`. Untuk melihat tombol layar sentuh di desktop, buka **http://127.0.0.1:3000/?touch=1**. Pada HP gunakan posisi mendatar.

## Main dari HP dan layar penuh

- **Jika sudah dihosting**, buka tautan game di browser HP. Untuk tampilan paling lebar, putar HP mendatar lalu ketuk **Layar penuh** di menu utama. Saat bermain, ketuk ikon empat sudut di sebelah kiri PETA. Ketuk lagi untuk memperkecil. Di komputer gunakan F saat tombol tersedia.
- **Untuk demo lokal**, sambungkan HP dan laptop ke Wi-Fi pribadi yang sama. Dari folder source jalankan `npm run play:hp`. Buka alamat bertanda **Dari HP** di browser ponsel. Bila ada beberapa alamat, pilih IPv4 Wi-Fi laptop. Jika deteksi otomatis dibatasi, lihat IPv4 di pengaturan jaringan komputer. Contoh bentuk alamatnya `http://192.168.1.12:3000/`. Gunakan alamat komputer sendiri. Alamat 127.0.0.1 hanya untuk perangkat yang menjalankan server. Jaringan dengan isolasi antarklien dapat mencegah koneksi. Tekan Ctrl+C sesudah demo.
- **Kontrol dua ibu jari**. Tahan arah di kiri, gunakan LOMPAT, HINDAR, LARI, atau TUNDUK di kanan. NAIK untuk tangga dan tepi pijakan. AKSI untuk peti, pintu, persembunyian, tuas dan lambang. Tekan PETA saat berpijak untuk perjalanan cepat. Tekan MENU untuk jeda atau mengulang. Saat posisi tegak bidang permainan lebih kecil dan kontrol ada di bawahnya.
- **Jika browser membatasi layar penuh**, tombol beralih ke Mode Fokus. Bilah browser mungkin tetap terlihat. Coba membuka langsung di browser utama atau gunakan Tambahkan ke Layar Utama bila tersedia. Jika dipasang dalam iframe, aktifkan izin fullscreen pada pembungkus. Penguncian orientasi bersifat opsional. Simpanan dalam browser dan pintasan dapat berbeda. Game memerlukan akses ke file web saat mulai.
- Pada perangkat hybrid, tambahkan `?touch=0` ke URL untuk antarmuka desktop termasuk editor. Gunakan `?touch=1` untuk memaksa tampilan sentuh. Posisi tegak didukung dengan 16:9 tetap. Layar yang lebih lebar atau tinggi dapat memiliki bidang gelap di tepi.

## Demo untuk dosen

1. Pilih slot kosong dan **Mulai Petualangan**. Di dekat peti pertama, tekan E atau AKSI untuk bicara dengan Dimas. Pilih baterai atau pemancar. Jam desa berjalan dari 17.56. Tunjukkan bahwa waktu berhenti saat membuka tas.
2. Ikuti uji cepat di atas. Bandingkan melintasi kabut dengan pelita dan tanpa pelita. Coba ketuk satu bahan di dalam tas saat berdiri di bendera aktif. Dua bahan sejenis dapat ditukar dengan satu bahan lain.
3. Cari radio di bawah gardu kedua sebelum jembatan. Simpan sandinya lalu putar waktu. Tunjukkan bahwa bahan di jalan muncul kembali, isi tas tetap dan besek yang sudah dipilih menghilang. Periksa sandi di jurnal, lalu beri peringatan kepada Dimas.
4. Dekati bendera aktif. Gunakan E atau AKSI untuk menitipkan perban kepada Dimas sebelum menuju posko. Di hutan, titipkan pelita untuk Sinta dan sepakati tanda dengan Naya lewat radio rumah tua. Di candi, titipkan tapak senyap untuk Bayu. Ulangi tanda Naya di radio gerbang sebelum jurang terakhir.
5. Terus ke posko dan baca epilog kedua. Bandingkan dengan permainan tanpa titipan di slot lain. Gunakan [lembar uji pemain](docs/PLAYTEST-v0.5.md) untuk mencatat apakah dampak setiap pilihan mudah dipahami.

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
| L | SENTER | Menyalakan atau mematikan senter. Saat mati, baterai terisi kembali |
| C | UMPAN | Menaruh pengalih suara di belakang Rangga |
| 1–3 atau panah dan Enter | Ketuk jawaban | Memilih jawaban dalam dialog |
| Tab | PETA | Melihat tujuan, membaca catatan dan berpindah ke bendera aktif |
| Esc atau P | MENU atau Tutup | Jeda atau tutup panel. M untuk suara saat bermain di komputer |
| F | Layar penuh | Beralih tampilan jika tersedia |
| R saat di dunia | Ulangi di menu jeda | Mengulang level dan mengembalikan bekal awal level itu. Ingatan misi dipertahankan |

## Publikasi web

Ekstrak paket **Misteri-KKN-v0.5-Web-Deploy.zip**. Tempatkan `index.html`, `assets/`, `src/`, `vendor/` dan berkas pendampingnya di direktori yang sama pada hosting statis. Bila platform menerima ZIP game HTML5, unggah ZIP web dengan `index.html` di akar. Pertahankan huruf besar dan spasi pada nama berkas. Uji hasil unggahan di browser lain. Tidak ada layanan server game atau akun yang perlu disiapkan. Simpanan terikat pada browser, perangkat dan alamat situs.

Untuk uji lokal paket web, buka terminal di folder hasil ekstrak lalu jalankan `python3 -m http.server 8080 --bind 127.0.0.1`. Buka **http://127.0.0.1:8080/**. Periksa izin aset warisan, khususnya audio, sebelum distribusi publik. Rujuk [kredit aset](ASSET-CREDITS.md).

## Dokumentasi dan pengujian

- [Aturan bekal, kutukan, titipan dan migrasi simpanan](docs/TAHAP-5.md)
- [AI, cerita, kontrol dan simpanan v0.4](docs/TAHAP-4.md)
- [Perubahan, desain area dan kompatibilitas](docs/TAHAP-3.md)
- [Pengujian, perintah dan batas verifikasi](docs/TEST-REPORT-v0.5.md)
- [Prompt tiga panorama baru](docs/PROMPTS-v0.3.md)
- [Rencana desain jangka panjang](docs/DESIGN-BLUEPRINT.md) dan [README v0.4](docs/README-v0.4.md)

Gunakan `npm test` dan `npm run check` untuk verifikasi dasar. Jalankan `python3 scripts/release.py` untuk membentuk kembali kedua ZIP di direktori sejajar dengan folder proyek. Dokumen versi sebelumnya dipertahankan sebagai riwayat.

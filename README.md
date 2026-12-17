# Misteri KKN • Sinyal Magrib

**v0.4.0 · Tahap 4 · 16 Desember 2026**

Rangga menemukan nama Naya di daftar hadir, tetapi Naya menghilang. Setiap kali lonceng berbunyi, sore yang sama dimulai lagi. Bawa pesan dari radio gardu ke Dimas sebelum Naya berangkat. Apa yang kamu pilih di rumah tua akan menentukan cara mengenali suara temanmu di gerbang.

![Rangga bertemu Dimas di Dusun Wening](docs/pratinjau/v0.4/village.png)

**Mulai Petualangan** membuka cerita di tiga level. Pilih slot kosong untuk mengalaminya dari awal. **Latihan Level** membuka rute dengan hantu dan alat baru tanpa syarat cerita. Untuk melihat perubahan program, baca [Tahap 4](docs/TAHAP-4.md). Untuk mengulang pemeriksaan, buka [laporan uji](docs/TEST-REPORT-v0.4.md).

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

1. Pilih **Mulai Petualangan**. Di dekat peti pertama, dekati Dimas dan tekan E atau AKSI. Pilih baterai atau pemancar. Amati jam mulai berjalan dari 17.56.
2. Lompat melewati peti. Ikuti tanda tujuan pada peta. Tahan tombol lompat sesaat sebelum patok jingga di tepi jurang pertama. Lewati bendera dan hadapi Kuntilanak dengan senter. Coba merunduk untuk mengecilkan suara langkah.
3. Di bawah gardu kedua, periksa radio sebelum jembatan. Simpan sandi, buka jurnal, lalu putar waktu. Amati skor, bendera dan catatan yang tetap tersimpan. Periksa sandi di jurnal dan jawab pertanyaan Dimas. Gunakan peta untuk kembali ke bendera yang telah diaktifkan.
4. Pergilah ke posko. Di hutan, cari radio rumah tua setelah jurang kedua dan sepakati tanda dengan Naya. Di candi, ulangi tanda itu di radio gerbang sebelum jurang terakhir. Terus ke posko untuk melihat epilog.
5. Untuk membandingkan pilihan lain, gunakan slot kosong. Untuk mencoba hantu tanpa mengikuti cerita, gunakan **Latihan Level**. Uji lapangan dan pertanyaan untuk pemain tersedia di [lembar playtest](docs/PLAYTEST-v0.4.md).

## Kontrol

| Keyboard | HP | Kegunaan |
| --- | --- | --- |
| A, D atau panah kiri dan kanan | ◀ ▶ | Berjalan dan mengatur arah pandang |
| Shift, Spasi, Q | LARI, LOMPAT, HINDAR | Berlari, melompat lebih tinggi jika ditahan, menghindari sergapan |
| W dan S | NAIK dan TUNDUK | Memanjat, turun, merunduk |
| E | AKSI | Berbicara, menggunakan radio, peti, pondok, tuas atau pintu |
| J | Ketuk baris misi di atas | Jurnal misi, sandi, panduan hantu dan pilihan putar waktu saat tersedia |
| L | SENTER | Menyalakan atau mematikan senter. Saat mati, baterai terisi kembali |
| C | UMPAN | Menaruh pengalih suara di belakang Rangga |
| 1–3 atau panah dan Enter | Ketuk jawaban | Memilih jawaban dalam dialog |
| Tab | PETA | Melihat tujuan, membaca catatan dan berpindah ke bendera aktif |
| Esc atau P | MENU atau Tutup | Jeda atau tutup panel. M untuk suara saat bermain di komputer |
| F | Layar penuh | Beralih tampilan jika tersedia |
| R | Ulangi di menu jeda | Mengulang perolehan di level saat ini. Ingatan misi dipertahankan |

## Publikasi web

Ekstrak paket **Misteri-KKN-v0.4-Web-Deploy.zip**. Tempatkan `index.html`, `assets/`, `src/`, `vendor/` dan berkas pendampingnya di direktori yang sama pada hosting statis. Bila platform menerima ZIP game HTML5, unggah ZIP web dengan `index.html` di akar. Pertahankan huruf besar dan spasi pada nama berkas. Uji hasil unggahan di browser lain. Tidak ada layanan server game atau akun yang perlu disiapkan. Simpanan terikat pada browser, perangkat dan alamat situs.

Untuk uji lokal paket web, buka terminal di folder hasil ekstrak lalu jalankan `python3 -m http.server 8080 --bind 127.0.0.1`. Buka **http://127.0.0.1:8080/**. Periksa izin aset warisan, khususnya audio, sebelum distribusi publik. Rujuk [kredit aset](ASSET-CREDITS.md).

## Dokumentasi dan pengujian

- [AI, cerita, kontrol dan simpanan v0.4](docs/TAHAP-4.md)
- [Perubahan, desain area dan kompatibilitas](docs/TAHAP-3.md)
- [Pengujian, perintah dan batas verifikasi](docs/TEST-REPORT-v0.4.md)
- [Prompt tiga panorama baru](docs/PROMPTS-v0.3.md)
- [Rencana desain jangka panjang](docs/DESIGN-BLUEPRINT.md) dan [README v0.3](docs/README-v0.3.md)

Gunakan `npm test` dan `npm run check` untuk verifikasi dasar. Jalankan `python3 scripts/release.py` untuk membentuk kembali kedua ZIP di direktori sejajar dengan folder proyek. Dokumen versi sebelumnya dipertahankan sebagai riwayat.

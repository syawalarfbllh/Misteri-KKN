# Misteri KKN • Jejak yang Hilang

**v0.3.0 — Tahap 3, dunia dan eksplorasi**  
Game platformer horor dua dimensi dengan Phaser 3.90.0 dan JavaScript. Rangga mengikuti catatan Naya dari perkampungan sampai ke gerbang dunia lain. Untuk menyelesaikan setiap level, capai posko di kanan. Untuk menyelidiki hilangnya Naya, pilih jalur atas dan buka ruang tersembunyi.

![Tepi jurang di Dusun Wening](docs/pratinjau/desa.png)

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

## Demo singkat untuk dosen

1. Coba Desa KKN. Tahan D dan Spasi untuk melewati peti. Panjat tangga pertama dengan W. Dari ujung kanan gardu, lompat ke loteng dan sentuh lembar bercap merah.
2. Buka peta dengan Tab untuk membaca catatan dan melihat rute. Periksa tepi jurang yang ditandai patok jingga. Lompati celah sebelum patok dengan menahan arah dan Spasi.
3. Sesudah bendera pertama, naik lagi untuk mengambil catatan kedua. Dekati tuas di ujung kanan jalur atas dan tekan E. Periksa jembatan di peta lalu lewati lewat bawah.
4. Tekan S sambil berjalan di bawah balok bertanda panah. Cari pintu berlambang wajik sesudahnya. Aktifkan tiap simbol dengan E dari atas pijakan mengikuti urutan pada layar. Esc kembali ke jalur utama.
5. Saat berpijak, buka peta lalu tekan 1, 2 atau 3 untuk kembali ke bendera aktif. Di jalur utama terus ke kanan sampai ke posko. Catatan dan segel bersifat opsional.

## Kontrol

| Masukan | Fungsi |
| --- | --- |
| A, D atau panah kiri dan kanan | Jalan |
| Shift, Spasi, Q | Lari, lompat tinggi bila ditahan, hindari hantu |
| W dan S atau panah vertikal | Naik atau turun tangga. S untuk merunduk |
| E atau AKSI | Pegang atau lepas peti, sembunyi, tarik tuas, masuk pintu atau aktifkan lambang |
| Tab atau PETA | Peta, jurnal, perjalanan cepat |
| Esc, P, M | Menu jeda, atau pengaturan suara dengan M. Esc juga menutup peta atau ruang rahasia |
| R | Mulai ulang level dan hapus progres di level tersebut |
| Sentuh | Gunakan arah, NAIK, TUNDUK, LARI, LOMPAT, HINDAR, AKSI dan tombol di bagian atas |

## Publikasi web

Ekstrak paket **Misteri-KKN-v0.3-Web-Deploy.zip**. Tempatkan `index.html`, `assets/`, `src/`, `vendor/` dan berkas pendampingnya di direktori yang sama pada hosting statis. Bila platform menerima ZIP game HTML5, unggah ZIP web dengan `index.html` di akar. Pertahankan huruf besar dan spasi pada nama berkas. Uji hasil unggahan di browser lain. Tidak ada layanan server game atau akun yang perlu disiapkan. Simpanan terikat pada browser, perangkat dan alamat situs.

Untuk uji lokal paket web, buka terminal di folder hasil ekstrak lalu jalankan `python3 -m http.server 8080 --bind 127.0.0.1`. Buka **http://127.0.0.1:8080/**. Periksa izin aset warisan, khususnya audio, sebelum distribusi publik. Rujuk [kredit aset](ASSET-CREDITS.md).

## Dokumentasi dan pengujian

- [Perubahan, desain area dan kompatibilitas](docs/TAHAP-3.md)
- [Pengujian, perintah dan batas verifikasi](docs/TEST-REPORT-v0.3.md)
- [Prompt tiga panorama baru](docs/PROMPTS-v0.3.md)
- [Rencana desain jangka panjang](docs/DESIGN-BLUEPRINT.md) dan [README v0.2](docs/README-v0.2.md)

Gunakan `npm test` dan `npm run check` untuk verifikasi dasar. Jalankan `python3 scripts/release.py` untuk membentuk kembali kedua ZIP di direktori sejajar dengan folder proyek. Dokumen versi sebelumnya dipertahankan sebagai riwayat.

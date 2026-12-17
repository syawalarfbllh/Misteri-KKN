# Satu tujuan di layar · v0.9.1

[Beranda](../README.md) · [Riwayat](RIWAYAT.md) · [Perbandingan kode dengan v0.9](https://github.com/syawalarfbllh/Misteri-KKN/compare/v0.9...v0.9.1)

**17 Desember 2026 · Perbaikan antarmuka Tahap 9**

Pemain baru cukup mengetahui cara mendekati Dimas dan berbicara dengannya. Setelah menerima bekal, pemain mendapat petunjuk menuju radio. Tiga bab, pilihan cerita, lima akhir, tingkat kesulitan dan sistem simpanan dari Gema Senja tetap tersedia.

## Perubahan yang terlihat

| v0.9 | v0.9.1 |
| --- | --- |
| ![Layar utama v0.9](pratinjau/v0.9/title.png) | ![Layar utama v0.9.1](pratinjau/v0.9.1/utama.png) |
| Hingga sebelas pilihan bersaing di layar pertama. | **Mulai cerita**, **Pilihan bermain**, **Cara bermain** dan **Pengaturan**. Tombol pertama menjadi **Lanjutkan cerita** jika slot aktif terisi. |

**Pilihan bermain** menampung slot, latihan level, latihan boss, Jejak Pulang, toko pakaian dan editor level di desktop. Jika slot berisi progres, pemain bisa memilih **Mulai cerita baru**. Game menampilkan slot dan bab yang akan dihapus, dengan **Batal** sebagai pilihan awal. Memilih slot lain tidak menghapus isinya.

**Pengaturan** menyatukan kesulitan, musik dan suara, tampilan dan kontrol. **Cara bermain** dapat dibuka lagi dari menu jeda. Pemain bisa membaca bagian Mulai, Bergerak, Bekal atau Bahaya tanpa membiarkan waktu misi berkurang.

## Demo singkat untuk dosen

1. Pilih slot kosong melalui **Pilihan bermain → Pilih simpanan**. Pilih **Mulai cerita** dan ikuti prolog.
2. Pilih **Masuk desa**, tahan **D** atau tombol arah kanan. Saat perintah bicara muncul, tekan **E** atau ketuk teks itu. Pilih bekal dari Dimas.
3. Perhatikan perubahan tujuan, arah panah dan waktu di bagian atas. Buka **Jeda** untuk melihat lokasi radio berikutnya. Buka **Cara bermain**, lalu kembali dan periksa bahwa waktu tidak berubah.
4. Lanjutkan, buka **Status** dan tutup lagi. Buka **Peta**, **Tas** atau klik **Misi** untuk melihat rincian. Di dekat jurang, perhatikan petunjuk melompat sebelum patok jingga.
5. Pilih **Jeda → Simpan dan keluar**. Pastikan nomor slot dan bab muncul di tombol **Lanjutkan cerita**. Buka kembali untuk memeriksa progres misi.

| Langkah awal di HP | Tampilan saat pertama masuk desa |
| --- | --- |
| ![Panduan awal Dimas di mode sentuh](pratinjau/v0.9.1/awal.png) | ![Panel misi pertama di desktop](pratinjau/v0.9.1/misi.png) |
| **Setelah menerima bekal** | **Membaca petunjuk saat jeda** |
| ![Alat, waktu tersisa dan perintah di dekat peti](pratinjau/v0.9.1/radio-gardu.png) | ![Panel jeda dan petunjuk radio gardu](pratinjau/v0.9.1/jeda.png) |

Pratinjau ini berasal dari render Canvas di profil uji. Tombol browser seperti layar penuh dan tombol gerak sentuh berada di luar Canvas sehingga tidak tampak di gambar.

## Membaca layar permainan

- **Kiri atas** menunjukkan nyawa dan stamina. Ketuk **Status** atau tekan **B** untuk melihat kewarasan, kutukan, suara langkah, catatan, koin, jamu, skor dan kematian. Pengaturan ringkas tersimpan di browser.
- **Tengah atas** menunjukkan satu tujuan dan arah mendatar ke sasaran. Ikon lokasi mengganti panah ketika pemain sudah dekat atau tujuan tidak memiliki posisi. Klik panel misi atau tekan **J** untuk membuka jurnal. Panah menunjukkan arah, jadi pemain tetap perlu mencari tangga dan pijakan yang aman.
- **Sisa 1:30** berarti tersedia satu menit tiga puluh detik untuk misi awal. Saat sisa waktu tinggal 15 detik, warna angka berubah. Pukul 18.00 di cerita menandai perulangan waktu. Jika sudah mengingat sandi, buka jurnal untuk memutar waktu.
- **Kanan atas** memuat Peta, Tas dan Jeda. Tombol layar penuh memiliki area tersendiri. Peringatan pengejaran tetap muncul walau panel Status tertutup.
- **Bagian bawah** menampilkan saran gerakan dan alat. Dalam tampilan ringkas, senter, umpan, bekal cepat dan bukti muncul setelah pemain menerima bekal, mulai menggunakan peralatan atau menjauhi titik awal. Angka bukti menghitung hubungan yang sudah dibuat di papan bukti.
- **Di atas Rangga** ada perintah yang mengikuti tombol pilihan pemain. Teks aksi berlatar hijau bisa diketuk. Petunjuk gerak biasa cukup dibaca. Menekan **R** di medan meminta konfirmasi mengulang bab.

## Menjalankan game

| Perangkat | Petunjuk |
| --- | --- |
| Windows luring | Ekstrak [paket Windows](https://github.com/syawalarfbllh/Misteri-KKN/archive/refs/heads/windows-v0.9.1.zip), buka **index.html** di Edge atau Chrome dan pertahankan folder **media** di lokasi semula. |
| Pengembangan lokal | Ekstrak [sumber](https://github.com/syawalarfbllh/Misteri-KKN/archive/refs/heads/v0.9.1.zip) dan jalankan `npm run play` di akar proyek dengan Node.js 24. Buka [localhost](http://127.0.0.1:3000/). |
| HP melalui Wi-Fi yang sama | Jalankan `npm run play:hp` di laptop pada jaringan tepercaya. Buka alamat LAN dari terminal di HP. Gunakan orientasi mendatar. Matikan server dengan Ctrl+C setelah selesai. |
| Hosting | Ekstrak [paket web](https://github.com/syawalarfbllh/Misteri-KKN/archive/refs/heads/web-v0.9.1.zip). Sajikan isi folder melalui HTTP atau HTTPS dengan `index.html`, `assets`, `src` dan `vendor` di akar situs. |

## Catatan implementasi

[TitleScene](../src/scenes/TitleScene.js) membangun daftar tindakan sesuai perangkat dan slot. [TitleArt](../src/ui/TitleArt.js) menyiapkan ornamen pada panorama desa. [InstructionsScene](../src/scenes/InstructionsScene.js) membedakan pengantar tiga langkah dan panduan yang dapat dibuka kembali. [PauseMenuScene](../src/scenes/PauseMenuScene.js) menggunakan tujuan dan petunjuk dari cerita yang sedang dimainkan.

[FieldHUD](../src/ui/FieldHUD.js) menggabungkan informasi dari dunia, misi, ancaman, tas dan pemain ke satu lapisan. [MovementHUD](../src/ui/MovementHUD.js) membaca posisi sasaran, sisa waktu misi dan geometri jurang dari simulasi. [EnvironmentInteraction](../src/gameplay/EnvironmentInteraction.js) mengirim aksi sentuh ke input pemain. Setiap area tekan pada HUD memakai faktor gulir nol agar tetap sejajar dengan tombol ketika kamera mengikuti Rangga.

## Pengujian

| Pemeriksaan | Hasil |
| --- | --- |
| [Tes unit](TEST-OUTPUT-v0.9.1.txt) | 233 lulus. Termasuk arah tujuan, pembulatan waktu, tombol hasil pemetaan ulang, petunjuk jurang dan kemunculan alat. |
| [Skenario Phaser](PHASER-OUTPUT-v0.9.1.txt) | 47 skenario mencakup navigasi, mode sentuh, eksplorasi, latihan, penyelidikan, tiga bab dan lima akhir. |
| [Area ketuk dan navigasi](NAVIGASI-v0.9.1.txt) | Uji tambahan Phaser memeriksa koordinat tombol saat awal, di sisi Dimas dan sesudah kamera bergeser. Alur simpan di slot kedua, batal hapus dan lanjut dijalankan ulang sesudah perbaikan. |
| [HTML luring](OFFLINE-v0.9.1.txt) | 88 modul, 15 gambar, empat MP3 dan satu simulasi kampanye sampai akhir kebersamaan. Isi modul dan media di folder Windows cocok dengan HTML tunggal. |
| [Impor](CHECK-v0.9.1.txt), [audio](AUDIO-v0.9.1.txt), [paket web](DEPLOY-CHECK-v0.9.1.txt) | Pemeriksaan referensi berkas, dekode dan permintaan sebagian untuk empat MP3, serta pencocokan berkas ZIP dengan respons HTTP lokal. |

Tes Phaser menggunakan Node.js dan Canvas dengan simulasi browser. Pengujian koordinat menjalankan fungsi pemeriksaan area sentuh Phaser. Layar sentuh fisik, tampilan tombol browser, pemutaran melalui speaker, dan layar penuh di Windows, Android atau iOS belum diuji langsung. Kemudahan bermain belum diukur melalui uji pemain baru. Simpanan lokal bisa terpisah bila browser, alamat situs atau lokasi file berubah. Izin aset lama dibahas di [kredit aset](../ASSET-CREDITS.md).

### Menjalankan ulang

Gunakan Node.js 24, Python 3.11+ dan FFmpeg dengan libwebp serta libmp3lame. Perintah pengujian Phaser kini juga memasukkan kedua skenario area ketuk sehingga totalnya 49 skenario. Gunakan direktori keluaran di luar sumber.

```sh
npm test
npm run check
npm run test:audio
npm install --no-save --package-lock=false @napi-rs/canvas
npm run test:phaser
python scripts/standalone.py --out ../rilis
python scripts/offline-folder.py ../rilis/Misteri-KKN-v0.9.1-Main-Langsung.html
python scripts/qa/verify-folder.py ../rilis/Misteri-KKN-v0.9.1-Main-Langsung.html
python scripts/release.py --out ../rilis
```

SHA-256 HTML tunggal v0.9.1 yang diuji adalah `75e6b47acb06e5f18dc48c8f9c198dbb1043d3bc4294cc66adf83108288aecf3`. Hasil rakitan ulang dapat berbeda sesuai versi alat pengode media.

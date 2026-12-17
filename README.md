# Misteri KKN • Gema Senja

**Proyek mata kuliah Pemrograman Game · Tahap 9 · v0.9.0 · 17 Desember 2026**

[Unduh game Windows](https://github.com/syawalarfbllh/Misteri-KKN/archive/refs/heads/windows-v0.9.zip) · [Semua versi](docs/RIWAYAT.md) · [Panduan Tahap 9](docs/TAHAP-9.md) · [Pengujian](docs/TEST-REPORT-v0.9.md) · [Pengembangan dan hosting](docs/TEKNIS-v0.9.md)

![Menu utama dan panorama Desa Alas Keramat](docs/pratinjau/v0.9/title.png)

> “Naya, ke rumah tua sendirian.”

Naya mengenali suara Rangga dari radio. Namun saat pesan itu terdengar, radio Rangga masih di dalam tas.

Setiap kali lonceng berbunyi pukul 18.00, jam Rangga kembali ke 17.56. Sebagai Rangga, kamu harus mencari Naya dan menyelidiki mengapa ada enam suara di radio padahal regu KKN hanya beranggotakan lima orang. Ingat sandinya, cari potongan rekaman yang hilang dan putuskan siapa yang bisa kamu percaya.

## Main di laptop Windows

1. **[Unduh ZIP Windows v0.9](https://github.com/syawalarfbllh/Misteri-KKN/archive/refs/heads/windows-v0.9.zip)**. Klik kanan ZIP, pilih **Extract All** atau **Ekstrak Semua**, kemudian buka folder hasil ekstraksi.
2. Klik dua kali **index.html** dengan Microsoft Edge atau Chrome. Biarkan folder **media** di samping file tadi. Paket ini tidak memerlukan instalasi atau koneksi internet setelah diunduh.
3. Pilih **Mulai Petualangan**. Temui Dimas di sebelah peti lalu tekan **E**. Jika waktu berulang, gunakan sandi yang kamu dengar sebelumnya.

Bila unduhan langsung gagal, buka [cabang Windows](https://github.com/syawalarfbllh/Misteri-KKN/tree/windows-v0.9) lalu pilih **Code → Download ZIP**. Kalau sudah mengunduh seluruh proyek dari cabang utama, buka **windows/index.html** setelah mengekstrak semua berkas.

**Musik** mulai setelah interaksi pertama. Jika masih sunyi, pilih **Pengaturan Suara → Uji Musik** lalu periksa volume media perangkat.

**Di HP**, buka alamat game yang sudah dihosting di browser, putar layar mendatar lalu ketuk tombol layar penuh. Saat browser membatasi layar penuh, game memakai mode fokus. Untuk mencoba melalui Wi-Fi dari laptop, ikuti [panduan jaringan lokal](docs/TEKNIS-v0.9.md).

## Gema Senja

Ada dua petunjuk saat bahaya mendekat. Bunyi langkah dan detak jantung berubah mengikuti situasi. Jika suara dimatikan, teks seperti **Langkah mengejar dari kiri** membantu menentukan arah lari.

| Saat menjelajah Hutan Larangan | Saat berbicara dengan Dimas |
| --- | --- |
| ![Hujan, senter dan panel status](docs/pratinjau/v0.9/hutan.png) | ![Pilihan bekal dalam dialog radio](docs/pratinjau/v0.9/dimas.png) |

- Tekan **O** di layar utama atau menu jeda untuk mengatur tombol, cuaca, teks suara, volume suasana, gerak kamera dan kilatan.
- Tekan **B** atau ketuk panel nyawa untuk melihat skor dan jumlah koleksi. Ulangi untuk kembali ke panel ringkas.
- Buka **Tas** untuk melihat bahan yang masih kurang dan jumlah racikan yang bisa dibuat.
- Pilih **Jejak Pulang** untuk melihat lima akhir cerita, 12 lencana, Ulang Bab dan Perjalanan+ dari [Tahap 8](docs/TAHAP-8.md).

## Kontrol bawaan

| Aksi | Keyboard |
| --- | --- |
| Berjalan dan menunduk | A/D atau ←/→, S atau ↓ |
| Melompat, berlari, menghindar | Spasi / W / ↑, Shift, Q |
| Berinteraksi, misi, papan bukti | E, J, K |
| Peta, tas, gunakan bekal cepat | Tab, I, X |
| Senter dan umpan | L, C |
| Jeda, suara, layar penuh | Esc / P, M, F saat tombol layar penuh terlihat |
| Tampilan dan kontrol, panel status | O di menu utama atau jeda, B di medan |
| Jejak Pulang | ← → pindah tab, ↑ ↓ pilih baris, Enter buka, Esc kembali |
| Radio terakhir | 1–5 atau ← → lalu Enter. Esc untuk mengganti pilihan sebelum jawaban terakhir. |

Di layar sentuh, gunakan tombol dan kartu pada layar. Progres disimpan di browser perangkatmu. Browser, alamat situs atau lokasi file lokal yang berbeda dapat memiliki data simpanan terpisah.

## Untuk dosen

- Ikuti [demo singkat Tahap 9](docs/TAHAP-9.md#demo-untuk-dosen) dan periksa [perubahan kode](docs/CHANGELOG-v0.9.md).
- Buka **Latihan Boss** untuk mencoba Penghuni Hutan, Bayangan Rangga atau Penjaga Kutukan tanpa menyelesaikan tiga bab terlebih dahulu.
- Bandingkan [kode Tahap 8 dan 9](https://github.com/syawalarfbllh/Misteri-KKN/compare/v0.8...v0.9) dan lihat [riwayat dari prototipe](docs/RIWAYAT.md). File hasil perakitan di folder `windows` dapat diabaikan saat membaca perubahan kode.
- Periksa [logika radio](src/story/Call.js), [sistem lencana dan simpanan](src/story/Journey.js), [simulasi boss](src/encounters/Trials.js) serta [pengujian fitur baru](tests/senja.test.js).
- Baca [hasil uji dan batasannya](docs/TEST-REPORT-v0.9.md) serta [asal aset dan lisensi](ASSET-CREDITS.md).

## Menjalankan kode sumber

Gunakan Node.js 24 dari folder proyek. Pratinjau lokal menggunakan Phaser yang sudah disertakan di dalam repositori.

```sh
npm run play
```

Buka [alamat lokal](http://127.0.0.1:3000/) sambil membiarkan terminal aktif. [Panduan teknis](docs/TEKNIS-v0.9.md) menjelaskan cara menguji, memperbarui paket Windows dan memasang paket web.

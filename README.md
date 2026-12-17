# Misteri KKN • Jejak Pulang

**Proyek mata kuliah Pemrograman Game · Tahap 8 · v0.8.0 · 17 Desember 2026**

[Unduh game Windows](https://github.com/syawalarfbllh/Misteri-KKN/archive/refs/heads/windows-v0.8.zip) · [Semua versi](docs/RIWAYAT.md) · [Panduan Tahap 8](docs/TAHAP-8.md) · [Pengujian](docs/TEST-REPORT-v0.8.md) · [Pengembangan dan hosting](docs/TEKNIS-v0.8.md)

![Menu utama dan panorama Desa Alas Keramat](docs/pratinjau/v0.8/menu.png)

> “Naya, ke rumah tua sendirian.”

Naya mengenali suara Rangga dari radio. Namun saat pesan itu terdengar, radio Rangga masih di dalam tas.

Pukul 17.56, lonceng desa berbunyi terlalu cepat. Sebagai Rangga, kamu harus mencari Naya dan menyelidiki mengapa ada enam suara di radio padahal regu KKN hanya beranggotakan lima orang. Ingat sandinya, cari potongan rekaman yang hilang dan putuskan siapa yang bisa kamu percaya.

## Main di laptop Windows

1. **[Unduh ZIP Windows v0.8](https://github.com/syawalarfbllh/Misteri-KKN/archive/refs/heads/windows-v0.8.zip)**. Klik kanan ZIP, pilih **Extract All** atau **Ekstrak Semua**, kemudian buka folder hasil ekstraksi.
2. Klik dua kali **index.html** dengan Microsoft Edge atau Chrome. Biarkan folder **media** di samping file tadi. Paket ini tidak memerlukan instalasi atau koneksi internet setelah diunduh.
3. Pilih **Mulai Petualangan**. Temui Dimas di sebelah peti lalu tekan **E**. Jika waktu berulang, gunakan sandi yang kamu dengar sebelumnya.

Bila unduhan langsung gagal, buka [cabang Windows](https://github.com/syawalarfbllh/Misteri-KKN/tree/windows-v0.8) lalu pilih **Code → Download ZIP**. Kalau sudah mengunduh seluruh proyek dari cabang utama, buka **windows/index.html** setelah mengekstrak semua berkas.

**Musik** mulai setelah interaksi pertama. Jika masih sunyi, pilih **Pengaturan Suara → Uji Musik** lalu periksa volume media perangkat.

**Di HP**, buka alamat game yang sudah dihosting di browser, putar layar mendatar lalu ketuk tombol layar penuh. Saat browser membatasi layar penuh, game memakai mode fokus. Untuk mencoba melalui Wi-Fi dari laptop, ikuti [panduan jaringan lokal](docs/TEKNIS-v0.8.md).

## Apa yang baru di Tahap 8?

| Radio di gerbang | Mengulang perjalanan |
| --- | --- |
| ![Pilihan lima nama pada radio terakhir](docs/pratinjau/v0.8/radio.png) | ![Ulang bab dari Desa, Hutan atau Candi](docs/pratinjau/v0.8/bab.png) |
| Kenali siapa yang mengirim pesan dari petunjuk tertulis. Jawaban terakhir mengunci keputusanmu. | Ulangi bab dengan bekal saat bab itu dimulai atau kembali langsung ke pilihan gerbang. |

Tekan **A** di menu utama untuk membuka **Jejak Pulang**. Baca akibat dari lima akhir yang bisa ditemukan, cek syarat 12 lencana dan buka **Perjalanan+** setelah tamat sekali. Pola lawan berubah dan tempo boss naik 10%. Tiga slot cerita utama disimpan terpisah dari mode tambahan.

## Kontrol

| Aksi | Keyboard |
| --- | --- |
| Berjalan dan menunduk | A/D atau ←/→, S atau ↓ |
| Melompat, berlari, menghindar | Spasi / W / ↑, Shift, Q |
| Berinteraksi, misi, papan bukti | E, J, K |
| Peta, tas, gunakan bekal cepat | Tab, I, X |
| Senter dan umpan | L, C |
| Jeda, suara, layar penuh | Esc / P, M, F saat tombol layar penuh terlihat |
| Jejak Pulang | ← → pindah tab, ↑ ↓ pilih baris, Enter buka, Esc kembali |
| Radio terakhir | 1–5 atau ← → lalu Enter. Esc untuk mengganti pilihan sebelum jawaban terakhir. |

Di layar sentuh, gunakan tombol dan kartu pada layar. Progres disimpan di browser perangkatmu. Browser, alamat situs atau lokasi file lokal yang berbeda dapat memiliki data simpanan terpisah.

## Untuk dosen

- Buka **Latihan Boss** untuk mencoba Penghuni Hutan, Bayangan Rangga atau Penjaga Kutukan tanpa menyelesaikan tiga bab terlebih dahulu.
- Bandingkan [kode Tahap 7 dan 8](https://github.com/syawalarfbllh/Misteri-KKN/compare/cdc937801d69e9a51ea9c91a81310ca1a7235e72...v0.8) dan lihat [riwayat dari prototipe](docs/RIWAYAT.md). File hasil perakitan di folder `windows` dapat diabaikan saat membaca perubahan kode.
- Periksa [logika radio](src/story/Call.js), [sistem lencana dan simpanan](src/story/Journey.js), [simulasi boss](src/encounters/Trials.js) serta [pengujian fitur baru](tests/jejak.test.js).
- Baca [hasil uji dan batasannya](docs/TEST-REPORT-v0.8.md) serta [asal aset dan lisensi](ASSET-CREDITS.md).

## Menjalankan kode sumber

Gunakan Node.js 24 dari folder proyek. Pratinjau lokal menggunakan Phaser yang sudah disertakan di dalam repositori.

```sh
npm run play
```

Buka [alamat lokal](http://127.0.0.1:3000/) sambil membiarkan terminal aktif. [Panduan teknis](docs/TEKNIS-v0.8.md) menjelaskan cara menguji, memperbarui paket Windows dan memasang paket web.

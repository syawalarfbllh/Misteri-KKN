# Misteri KKN v0.6.1 · Jalur Panjang

17 Desember 2026

Rangga mengikuti suara Naya melewati desa, hutan dan candi. Setiap bab sekarang memiliki enam area. Tiga area pertama berisi penyelidikan lama, percakapan tim, peralatan, catatan dan ruang rahasia. Tiga area berikutnya menguji kemampuan pemain mengikuti sinyal, mengingat pola dan membuka jalan. Lima akhir cerita dari Suara Keenam tetap tersedia.

## Perubahan yang bisa dimainkan

| Ukuran | v0.6 | v0.6.1 |
| --- | ---: | ---: |
| Jarak dari titik awal ke pusat posko per bab | 4.582 px | 12.682 px |
| Lebar peta setiap bab | 4.860 px | 12.960 px |
| Area dalam tiga bab | 9 | 18 |
| Bendera per bab | 3 | 6 |
| Jurang dalam tiga bab | 14 | 41 |
| Patroli dalam tiga bab | 17 | 35 |
| Segel baru pada jalur cerita | 0 | 9 |

| Bab | Area baru | Tantangan setiap bab |
| --- | --- | --- |
| Desa | Kebun Tebu, Pasar Sepi, Bendungan | Samakan tinggi indikator dengan garis emas pada setiap kanal pemancar. |
| Hutan | Rumpun Bambu, Telaga Sunyi, Pondok Rotan | Amati lentera, lalu ulangi ketukan. Angka dan cahaya tetap tersedia jika suara dimatikan. |
| Candi | Teras Batu, Lorong Abu, Pelataran | Setiap pelita yang ditekan juga membalik keadaan tetangganya. Nyalakan semuanya, lalu cari radio setelah jurang terakhir. |

![Rute dan perjalanan cepat](pratinjau/v0.6.1/route.png)

## Cara bermain

Pilih **Mulai Petualangan** untuk bermain dengan cerita. Pada bab pertama, batas 90 detik hanya berlangsung dari saat mengambil alat sampai Dimas menerima peringatan. Tidak ada batas waktu untuk memecahkan segel. Semua teka-teki dapat diselesaikan tanpa audio. Pilih **Latihan Level** untuk menguji medan tanpa dialog atau segel.

1. Ikuti arah MISI, buka jurnal dengan J jika butuh petunjuk, dan gunakan Tab untuk melihat peta. Di HP, ketuk MISI atau PETA.
2. Sentuh bendera dan dekati pilar di depan garis cahaya. Gunakan E atau AKSI. Jika masih ada tujuan dari bagian pertama bab, selesaikan dulu. Peta dapat dipakai untuk kembali ke bendera yang sudah aktif saat pemain berpijak.
3. Klik atau ketuk tombol, atau tekan nomor yang sesuai. Pilih Petunjuk atau H untuk melihat langkah berikutnya. Pada pola lentera, tunggu giliranmu. Salah urutan akan memutar contoh kembali.
4. Dalam panel, R mengulangi susunan dan Esc menutup. **R saat berjalan mengulang satu level penuh.** Susunan yang belum selesai akan diulang saat panel dibuka kembali.
5. Saat segel terbuka, progres tersimpan di bendera setempat. Pemain mendapat hingga satu nyawa jika belum penuh dan isi senter bertambah hingga 25 poin. Tekan Enter atau Lanjutkan. Jika semua nyawa habis, level dimulai ulang sesuai aturan lama.

![Kanal radio](pratinjau/v0.6.1/seal1-2.png)
![Lentera hutan](pratinjau/v0.6.1/seal2-2.png)
![Pelita penjaga](pratinjau/v0.6.1/seal3-2.png)

## Teknis dan kompatibilitas

- src/config/LongRoute.js menambahkan geometri setelah jalur lama. Setiap area memiliki jalur bawah dan pijakan tinggi untuk mengambil koin dan jamu. Batas tanah yang sama menentukan gambar, jurang, peta dan tabrakan. Latar lama dipertahankan. Kanvas medan dirender per bagian hingga 7.000 piksel lalu dibagi menjadi tekstur hingga 1.000 piksel.
- src/story/Seals.js memisahkan aturan teka-teki dari tampilan. SealRoute.js menghubungkan pilar, tabrakan, jurnal, hadiah dan penyimpanan. SealScene.js mengelola tombol, masukan keyboard, petunjuk, pengulangan dan jeda dunia.
- Peta memuat enam tujuan perjalanan cepat. Selama peta terbuka, tombol 1–6 memilih bendera yang telah aktif. Jarak baru tidak menambah waktu yang diperlukan untuk tantangan lonceng di awal desa.
- Data slot skema 6 dibaca sekali dan disalin ke skema 7 saat penyimpanan yang sama tersedia. Slot asal tetap utuh. ID koin, jamu, patroli, catatan, area dan bendera lama dipertahankan. Segel mulai dari nol pada save lama. Progres teka-teki tidak dibawa ke bab berikutnya.
- Membuka dokumen HTML lokal, alamat server berbeda atau profil browser lain dapat menghasilkan lokasi penyimpanan berbeda. Gunakan file yang sama di lokasi yang tetap. Tidak ada sinkronisasi antarperangkat. Jika penyimpanan diblokir, data hanya ada di memori sesi.
- Paket HTML offline menggunakan salinan gambar WebP dan lagu MP3 64 kbps untuk menekan ukuran unduhan. Halaman merangkai modul dan aset melalui URL Blob lokal saat dibuka. Tidak ada CDN atau permintaan ke server untuk menjalankan game. Versi source dan Web Deploy mempertahankan kualitas aset v0.6.

[Pengujian dan batas verifikasi](TEST-REPORT-v0.6.1.md) · [Panduan dengan jawaban dan akhir permainan](RUTE-CERITA-v0.6.1.md)

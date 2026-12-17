# Tahap 7 · Penjaga Kutukan

Misteri KKN v0.7 · 17 Desember 2026

Rangga mendengar langkah kedua setiap kali berlari. Di Telaga Sunyi, ia tahu ada sesuatu yang mendengarkan. Di teras candi ia menemukan tiga salinan dirinya. Salah satunya meniru gerak yang keliru. Di ujung jalur, suara Naya menuntunnya melewati penjaga. Sesudah lolos, pemain masih harus menentukan nasib radio.

Ketiga pertemuan dipasang pada pilar yang sudah ada di Jalur Panjang. Desa memberi ruang untuk mengenal gerak, radio, waktu dan penyelidikan. Tim dapat menunjukkan fitur baru lewat **Latihan Boss** tanpa perlu menamatkan dua bab terlebih dahulu.

## Cara bermain

| Pertemuan | Titik masuk cerita | Yang diuji | Bantuan jika teman siap |
| --- | --- | --- | --- |
| Penghuni Hutan | Bab II, Telaga Sunyi, segel 2 | Tiga lonceng dan suara langkah | Sinta memperlambat kenaikan kecurigaan sebesar 28% |
| Bayangan Rangga | Bab III, Teras Batu, segel 1 | Tiga putaran dengan 2, 3 lalu 4 gerakan | Bayu menandai kolom yang harus dibandingkan |
| Penjaga Kutukan | Bab III, Pelataran, segel 3 | Tiga rantai dan satu pengejaran | Naya menambah waktu untuk menyusun lambang setara 2,2 detik pada kesulitan Sedang |

Teman siap bila kepercayaan mencapai dua poin. Status regu bisa dibaca di **BUKTI → Regu KKN**. Latihan memakai pola baru tanpa bantuan regu atau tekanan kutukan. Fase dalam cerita memakai pola yang ditentukan oleh alat, pilihan dan jumlah putaran waktu. Pemain dapat menyelesaikan semuanya tanpa bantuan.

### 1. Dengarkan sebelum bergerak

![Penghuni Hutan mendengarkan](pratinjau/v0.7/forest-listen-0.png)

Tahan S atau TUNDUK saat mata mulai terbuka. Rangga boleh bergerak pelan sambil menunduk. Saat mata terpejam, dekati lonceng bertanda panah dan tekan E atau AKSI sambil berpijak. Mata akan terbuka lagi jika terlalu lambat. Berdiri tegak menambah kecurigaan. Melompat dan berlari menambahnya lebih cepat. Kutukan penuh menaikkan laju kecurigaan sebesar 20%.

### 2. Cari satu gerakan yang keliru

![Bandingkan contoh dengan baris di bawahnya](pratinjau/v0.7/mirror-choose-2.png)

Perhatikan rangkaian panah di atas. Kiri dan kanan menunjukkan arah gerak. Atas menandakan lompat, bawah menandakan tunduk. Tepat satu dari tiga bayangan salah meniru satu gerakan. Saat muncul pertanyaan, berdirilah di bawah bayangan yang berbeda dan tekan E atau AKSI. Gunakan H atau **Lihat ulang** tanpa penalti. Waktu memilih tidak dibatasi. Salah pilih mengurangi satu fokus dan memutar ulang rangkaian itu.

### 3. Buka jalan, lalu lari

![Lambang pertama yang dicari berada dalam lingkaran emas](pratinjau/v0.7/guardian-runes-2.png)

Jauhi bidang merah sebelum akar menyerang. Tunduk saat bilah melintas. Saat garis merah hampir penuh untuk gelombang, tahan lompat. Q atau HINDAR juga dapat dipakai tepat sebelum serangan. Saat rantai melemah, baca baris atas dari kiri ke kanan dan datangi lambang yang sesuai di lantai. Tekan E atau AKSI pada setiap alas. Jika waktunya habis, pemain menghadapi pola serangan lagi dan urutan benar dalam fase itu tetap tercatat.

![Pengejaran terakhir](pratinjau/v0.7/escape.png)

Sesudah rantai ketiga, gerak ke kanan. Perhatikan petunjuk di bawah karakter. Ada lima kelompok akar untuk dilompati dan tiga bilah untuk dilewati sambil tunduk. Penghalang kabut terus maju. Shift atau LARI membantu mengejar jarak setelah melakukan kesalahan. Layar berhenti sejenak sebelum pengejaran agar pemain bisa membaca perintah.

## Jeda, gagal dan simpanan

- Mudah memberi 5 fokus, Sedang 3, Sulit 2. Laju waktu pola dan kecepatan kabut berturut-turut 80%, 100% dan 114%. Fokus terpisah dari nyawa cerita. Kesalahan memberi perlindungan 1,2 detik dari pengurangan fokus berikutnya.
- Tekan Esc, P atau **Jeda** untuk berhenti. **Kembali ke pilar** mengizinkan pemain menjelajah lagi. Dekati pilar yang sama dan tekan E untuk kembali ke awal fase aktif. Tombol R di luar arena tetap mengulang bab dan mereset segel bab tersebut.
- Saat fokus habis, pilih **Ulangi fase**. Posisi, sisa waktu, urutan parsial dan fokus diatur ulang. Fase sebelumnya tetap selesai. Penyelesaian pertemuan membuka gerbang satu kali dan memberi hadiah segel biasa.
- Slot cerita menyimpan jenis lawan dan nomor fase setelah teka-teki serta setiap pergantian fase. Bila game ditutup, buka **Lanjutkan Perjalanan** dan dekati pilar dari bendera terakhir. Latihan Boss berdiri sendiri, sedangkan Latihan Level tetap membuka jalur tanpa segel.
- Skema simpanan 8 mengimpor slot versi sebelumnya satu kali jika data masih ada pada alamat situs dan profil browser yang sama. Gerbang lama yang sudah terbuka tetap terbuka. Untuk melihat lawan yang terlewat, pilih latihan. HTML dengan nama atau lokasi berbeda dapat memiliki ruang simpanan terpisah. Mode privat atau penyimpanan diblokir dapat menghilangkan progres setelah ditutup.

## Catatan implementasi

| Berkas | Tanggung jawab |
| --- | --- |
| src/encounters/Trials.js | Aturan fokus, jadwal serangan, tiga pola, bantuan, pengejaran dan validasi fase |
| src/encounters/Effigy.js dan Arena.js | Topeng piksel, gerakan tangan, sorot mata, tanda bahaya dan kamera |
| src/scenes/TrialSelect.js dan TrialScene.js | Menu latihan, pemain fisik, tombol sentuh, jeda, pengulangan dan perpindahan scene |
| src/story/SealRoute.js dan src/scenes/SealScene.js | Menahan gerbang sampai menang, menangani interaksi ulang dan hadiah |
| src/core/WorldState.js dan src/systems/SaveRepository.js | Menyimpan hanya pasangan jenis lawan dan fase yang cocok dengan bab dan jumlah segel |
| src/horror/Apparitions.js dan HuntSystem.js | Menyimpan jejak gerak maksimal 1,75 detik, memunculkan gema terlambat dan kabut yang bergerak |

Gema meniru posisi, pose dan arah Rangga dengan jeda 1,05 detik. Senter membuatnya lebih samar. Saat dikejar, terselubung atau berada di titik aman, bayangan menghilang. Perpindahan jauh membersihkan jejak. Efek ini tidak memiliki bentuk fisik yang dapat melukai pemain. Musik mengikuti bab. Perubahan fase memiliki tanda visual serta nada sehingga tantangan bisa diselesaikan tanpa suara.

Ketiga bab, sembilan segel, rute panjang, bekal, investigasi dan lima akhir dari versi sebelumnya tetap tersedia. Tidak ada akhir keenam. Lihat [laporan pengujian](TEST-REPORT-v0.7.md) untuk bukti yang bisa diulang dan batas verifikasi.

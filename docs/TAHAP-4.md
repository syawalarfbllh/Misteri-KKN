# Tahap 4 • Sinyal Magrib

**Misteri KKN v0.4.0 · 16 Desember 2026**

Tahap ini menggabungkan dua sasaran proyek. [Arsitektur](ARCHITECTURE.md) meminta musuh dengan mesin keadaan, persepsi dan pengatur kejadian horor. [Rancangan permainan](DESIGN-BLUEPRINT.md) meminta satu bagian cerita utuh dengan misi, dialog dan pengulangan waktu yang dapat dievaluasi pemain. Keduanya berjalan di tiga level resmi v0.3. Mode Latihan mempertahankan akses langsung untuk mencoba medan dan perilaku hantu.

## Yang berubah saat dimainkan

![Pilihan bekal dalam percakapan dengan Dimas](pratinjau/v0.4/dimas.png)

| Lokasi | Keputusan pemain | Akibat yang terlihat |
| --- | --- | --- |
| Desa, dekat peti | Ambil baterai atau pemancar dari Dimas | Senter lebih hemat atau umpan lebih cepat pulih. Jam mulai berjalan dan sandi bergantung pada alat |
| Radio di bawah gardu | Langsung putar waktu atau simpan pesan untuk nanti | Jurnal menyimpan sandi. Pilihan kedua dapat diteruskan lewat jurnal sampai lonceng berbunyi |
| Desa setelah waktu berulang | Sampaikan ketukan kepada Dimas | Jawaban salah memberi petunjuk dan bisa diulang. Jawaban benar menghentikan pengulangan dan membuka posko |
| Rumah tua di hutan | Sepakati cahaya teras atau suara pita kaset | Lampu mengisi baterai. Kaset menyimpan bukti. Tanda tercatat di jurnal |
| Gerbang candi | Pilih suara atau cahaya yang telah disepakati | Jawaban yang benar membuka perjalanan terakhir dan menentukan teks epilog kedua |

Salah satu dari dua hasil cerita muncul setelah posko terakhir. Pemain tidak perlu mengumpulkan semua koin, catatan atau segel. Di mode cerita, posko memberikan arahan apabila syarat misi belum terpenuhi. Bila Dimas terlewat, berdirilah di tempat berpijak setelah melewati peti dan buka jurnal. Pilih **Kembali ke Dimas di awal desa**. Bendera yang sudah aktif tetap bisa dipakai.

## Lonceng, ingatan dan waktu

Empat menit waktu cerita, dari 17.56 hingga 18.00, berlangsung selama 90 detik simulasi aktif. Jam berjalan hanya di level pertama setelah mengambil alat dan sebelum Dimas menerima pesan. Membaca jurnal, membuka peta, dialog, jeda dan berada di ruang rahasia menghentikan simulasi utama. Waktu perangkat tidak menentukan kemajuan. Jika pemain kehabisan waktu sebelum mendengar pesan, putaran berikutnya tetap meminta pemain mencari radio. Jika pesan baru ditemukan setelah beberapa putaran, satu pengulangan baru tetap diperlukan sebelum Dimas bisa menerima sandi.

| Kejadian | Dipertahankan | Diatur kembali |
| --- | --- | --- |
| Lonceng atau pilihan putar waktu | Ingatan, alat, skor, koin, catatan, area, bendera aktif, jembatan, segel, kematian dan riwayat hadiah | Posisi ke awal desa, jam, nyawa, peti, hantu, jamu, aura, baterai, umpan, pengali skor dan ancaman |
| Ulang level saat bermain | Ingatan misi, sisa waktu aktif, arsip sebelumnya dan skor awal level | Perolehan level, medan interaktif, posisi, nyawa dan riwayat hadiah level |
| Muat simpanan | Progres cerita, sisa waktu pada simpanan, skor, nyawa, koleksi, area dan bendera | Posisi ke bendera tersimpan atau awal, energi alat, status sesaat, posisi hantu, aura dan kombo |

Jamu dan hantu yang muncul kembali setelah lonceng hanya memberi poin sekali per ID selama putaran level yang sama. Catatan dan koin yang sudah diambil tetap hilang. Selesai level memindahkan simpanan ke bab berikutnya. Selesai level ketiga mengosongkan slot seperti pada versi sebelumnya. Mengulang dari layar hasil menggunakan Latihan.

## Bertahan menghadapi hantu

![Peringatan sergapan dan suara umpan](pratinjau/v0.4/sergap.png)

| Hantu | Perilaku | Tindakan yang dapat dicoba |
| --- | --- | --- |
| Kuntilanak | Melihat ke arah hadapnya, memeriksa bunyi dan mengejar posisi terakhir | Arahkan senter sekitar 0,26 detik untuk membuatnya silau selama 1,75 detik. Masuk pondok atau putus pandangannya |
| Pocong | Melompat menuju sumber suara. Bisa mengenali pemain yang sangat dekat | Merunduk, gunakan umpan lalu menjauh. Cahaya tidak membuatnya silau |
| Bayangan | Bergerak cepat saat pemain berpaling. Terpaku jika dilihat dari jarak dekat | Hadapilah sampai ada kesempatan lewat. Gunakan jurnal untuk memeriksa pesan di gerbang |

Kondisi dasar memakai pandangan 218 piksel, berkurang menjadi 104 saat pemain merunduk. Jarak dengar maksimum Pocong 405 piksel dan hantu lain 204 piksel, dikalikan intensitas suara dan kepekaan. Langkah biasa menghasilkan 40%, berlari dan menghindar 100%, merunduk 12%. Pendaratan biasa memberi lonjakan singkat. Benda padat di antara pemain dan hantu menghalangi pandangan. Cahaya efektif hingga 225 piksel di depan Rangga. Baterai bertahan sekitar 10 detik atau 16,7 detik dengan modifikasi, lalu memerlukan 20 detik untuk terisi dari kosong. Umpan berada 150 piksel di belakang sejauh batas dunia mengizinkan, berbunyi selama 2,8 detik, dan bisa dipakai lagi setelah 8,9 detik atau 5,2 detik dengan pemancar.

Saat waspada, indikator kuning menunjukkan kecurigaan. Hantu mengunci arah ketika panah merah muncul. Pada tingkat sedang tanpa gema, peringatan berlangsung 420 milidetik. Serangan aktif sekitar 235 milidetik dan diikuti pemulihan. Hanya kontak selama sergapan yang mengurangi nyawa. Jamu mengusir hantu lewat sentuhan selama aura aktif. Awal rute, sekitar bendera, titik dialog dan posko melindungi pemain. Sistem membatasi pengejar aktif menjadi satu pada Mudah dan Sedang, dua pada Sulit.

Pengatur suasana menghitung tekanan dari jarak, kejaran, suara dan kejadian permainan. Tekanan tinggi memberi detak peringatan. Saat hantu dekat dan belum mengejar, kabut mengurangi jarak pandang atau gema meningkatkan kepekaan. Setiap kejadian dimulai dengan peringatan 1,15 detik, berdurasi total 4,6 detik dan berjarak setidaknya 14,8 detik dari awal kejadian sebelumnya. Bendera dan kehilangan nyawa memberi kelonggaran. Penanda visual tetap tersedia ketika suara dimatikan.

## Peta kode

| Berkas | Tanggung jawab |
| --- | --- |
| `src/horror/Perception.js` | Potongan garis pandang dengan badan fisik, cahaya, suara, tatapan dan umpan |
| `src/horror/SpiritBrain.js` | Mesin keadaan tiap musuh, memori posisi terakhir dan batas jelajah |
| `src/horror/HorrorDirector.js` | Tekanan, masa aman dan jadwal efek sesuai waktu simulasi dan EventBus |
| `src/horror/HuntSystem.js`, `src/entities/Ghost.js` | Integrasi Arcade, alat, hitbox, indikator, audio dan tombol sentuh |
| `src/story/Signal.js`, `Dialogues.js` | Aturan waktu, validasi pilihan, objektif, teks dan petunjuk |
| `src/story/FieldMission.js`, `src/scenes/RadioScene.js` | Interaksi, pemulihan dunia, jeda dan tampilan dialog |
| `src/core/WorldState.js`, `GameSession.js`, `src/systems/SaveRepository.js` | Salinan data, pergantian level, pembatasan mode dan migrasi slot |

## Kompatibilitas dan batas

Tiga slot menggunakan kkn_save_slot_v4_1 sampai kkn_save_slot_v4_3. Pada alamat situs, browser dan profil yang sama, setiap slot v3 diimpor sekali ketika v4 belum ada. Jika slot v3 sudah dihapus setelah impor v2, slot v2 tidak dimunculkan lagi. Slot lama tetap tersimpan. Simpanan lama di level dua atau tiga memakai baterai dan menganggap pesan Dimas selesai. Di level tiga petunjuk lampu menjadi pilihan bawaan bila tanda belum pernah dipilih. Untuk melihat seluruh cerita, gunakan slot kosong.

Pilihan dialog, bendera dan perpindahan level memicu simpan. Selama jam aktif, progres juga direkam kira-kira setiap lima detik. Muat ulang paksa dapat menghilangkan perubahan sejak simpan terakhir. Penyimpanan bergantung pada browser. Jika penyimpanan ditolak, permainan bisa berjalan sementara di memori. Belum ada sinkronisasi akun.

Versi ini mencakup tiga jenis hantu, satu rangkaian misi dan dua variasi teks epilog. Hantu bergerak di area patrolinya sendiri, tanpa pencarian jalur lintas jurang. Bayangan menanggapi tatapan, sementara tiruan suara hadir dalam dialog. Dimas belum menjadi pendamping yang ikut berjalan. Sistem kepercayaan, kerajinan, pertarungan bos dan lima akhir cerita masih termasuk rencana jangka panjang. Tingkat kesulitan, keterbacaan dan daya tarik perlu dinilai melalui [uji pemain](PLAYTEST-v0.4.md).

## Arsip sebelum perubahan

Kedua ZIP v0.3 tetap terpisah dan tidak ditimpa. Nilai SHA-256 saat diperiksa ulang adalah sebagai berikut.

| Berkas | SHA-256 |
| --- | --- |
| Misteri-KKN-v0.3-World-Exploration.zip | `bf6816e00d05badb992501602a016d5d1370e51b78e103cfec47e8da6721df2d` |
| Misteri-KKN-v0.3-Web-Deploy.zip | `aad5604f85647e3c61abfd3610ce6a75814e141860ab3f542ac20dfa944b16da` |

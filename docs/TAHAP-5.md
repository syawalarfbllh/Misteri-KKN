# Tahap 5 • Bekal Terakhir

**Misteri KKN v0.5.0 · 16 Desember 2026**

Saat Rangga menemukan besek pertama, garam di tasnya bisa dipakai untuk membuka ikatan atau disimpan sebagai bahan air ruwat. Mengambil bekal tanpa garam membuat hantu lebih mudah menemukan Rangga jika kutukannya melewati ambang berikutnya. Pemain bisa mengabaikan besek, mencari bahan di jalur atas, atau mengembalikan besek untuk memulihkan diri. Ketiga level tetap bisa diselesaikan tanpa menyerahkan titipan.

![Rangga menyalakan pelita di kabut desa](pratinjau/v0.5/pack-light.png)

## Bekal dan racikan

Rangga memulai permainan dengan dua sirih, dua kain, satu damar, satu garam dan satu wedang. Tas mempunyai sepuluh slot tetap. Empat slot bahan menampung masing-masing sembilan unit. Enam slot racikan menampung masing-masing tiga unit. Jurnal, sandi dan bukti cerita disimpan terpisah. Wedang menjadi pintasan awal.

Tekan **I** atau ketuk **TAS**. Pilih resep untuk melihat bahan yang dimiliki dan yang diperlukan. Gunakan **R** untuk membuat satu, **Enter** untuk memakai satu atau **X** untuk memasangnya di pintasan. Pintasan memakai satu barang saat X ditekan di luar tas. Menetapkan pintasan tidak menghabiskan barang. Pada HP, ketuk tombol dengan fungsi yang sama. Saat tas atau pilihan besek dibuka, waktu, musuh dan durasi efek berhenti.

| Tombol | Racikan | Bahan | Akibat |
| --- | --- | --- | --- |
| 1 | Perban | 1 sirih dan 1 kain | Memulihkan satu hati yang hilang. Tidak bisa membangkitkan pemain yang sudah mati. |
| 2 | Wedang | 2 sirih | Menambah 40 kewarasan. |
| 3 | Pelita | 1 damar dan 1 kain | Selama 18 detik, kabut merah tidak melukai Rangga dan senter tidak menghabiskan baterai. Senter tetap harus dinyalakan jika diperlukan. |
| 4 | Tapak senyap | 2 kain dan 1 damar | Meredam napas, langkah dan pendaratan selama 15 detik. Hantu tetap bisa melihat Rangga. |
| 5 | Air ruwat | 1 garam dan 1 sirih | Mengurangi 32 kutukan. |
| 6 | Rajah jaga | 2 garam dan 1 damar | Menahan satu sergapan dan memberi waktu aman 2,2 detik. Jatuh ke jurang tetap mengurangi nyawa. |

**Perhatikan posisi tombol R.** Di panel barter, R kembali ke resep. Saat dunia permainan aktif, R mengulang level. Saat suatu efek masih aktif atau pemulihan tidak diperlukan, barang yang dicoba tidak habis.

## Menjelajahi medan

Setiap level mempunyai sepuluh titik bahan di tanah dan dua titik di atas pijakan. Masing-masing titik atas memberi dua garam atau dua damar. Sentuh bahan untuk mengambilnya. Jika slot tidak cukup, barang tetap di tempat. Di awal rute atau dekat bendera aktif, berdirilah di tanah dan pilih bahan dalam tas untuk menukar dua unit sejenis dengan satu unit bahan pilihan lain. Tombol B mengganti penawaran, 1–3 memilih pengganti dan Enter menyelesaikan tukar. Transaksi memeriksa stok dan kapasitas sebelum mengubah tas.

| Level | Titik bahan | Besek | Jalur berkabut | Titipan saat berdiri di bendera aktif |
| --- | --- | --- | --- | --- |
| Desa | 12 | 2 | 2 | Perban untuk Dimas, sesudah Dimas menerima peringatan |
| Hutan | 12 | 2 | 2 | Pelita untuk Sinta |
| Candi | 12 | 2 | 3 | Tapak senyap untuk Bayu |

Dua patok merah membatasi setiap area kabut. Lompati area itu atau gunakan jalur atas jika tersedia. Saat kaki Rangga masuk ke lapisan setinggi 48 piksel di atas tanah, setiap detik paparan mengurangi 18 kewarasan dan menambah 13 kutukan. Pelita dan aura jamu mencegah paparan. Kabut merah ini berbeda dari perubahan jarak pandang sesaat pada perburuan v0.4. Buka peta untuk memeriksa bahaya dan besek yang tersisa.

### Memeriksa besek terikat

![Pilihan saat menemukan besek](pratinjau/v0.5/pack-basket.png)

Tekan **E** atau **AKSI** di dekat besek. Besek pertama berisi dua sirih, dua kain dan satu damar. Besek kedua berisi dua garam, dua damar dan satu kain. Pilih salah satu tindakan.

- **Ambil langsung** memberi seluruh isi dan menambah 24 kutukan.
- **Putuskan ikatan** membayar satu garam sebelum menerima isi. Kutukan tetap.
- **Kembalikan** mengurangi 20 kutukan dan menambah 15 kewarasan. Rangga melepaskan seluruh isi.
- **Tutup** menunda keputusan. Jika bahan kurang atau kapasitas tidak cukup, besek tetap tersedia dan tidak ada bahan yang hilang.

### Memilih siapa yang dibantu

![Permintaan Dimas di bendera](pratinjau/v0.5/titipan1.png)

Gunakan **E** atau **AKSI** di bendera aktif setelah syarat pada tabel terpenuhi. Jika racikan tersedia, Rangga menyerahkan satu. Jika belum ada, panel menawarkan peracikan langsung dengan biaya resep yang sama. Setiap penerima hanya menerima satu kali per level dan memberi pemulihan 20 kewarasan serta pengurangan 15 kutukan. Lengkapi semua titipan sebelum keluar dari tiap level untuk mendapatkan pesan dari ketiga teman di epilog kedua. Pesan ini melengkapi kedua pilihan cerita v0.4. Lima akhir pada rancangan jangka panjang masih di luar cakupan versi ini.

## Kewarasan dan kutukan

Dua indikator masing-masing memiliki rentang 0–100. Kewarasan mulai dari 100 dan kutukan dari 0. Kewarasan di bawah 30 memunculkan tepi merah. Di luar perlindungan dan persembunyian, suara napas mencapai sedikitnya 32% meskipun Rangga diam. Kewarasan nol tidak mematikan Rangga. Kutukan dari 40 hingga kurang dari 75 mengalikan kepekaan hantu dengan 1,13. Mulai 75, pengalinya 1,26. Ini ikut mengubah pendengaran, jarak pandang, kecepatan mengejar dan waktu peringatan. Tingkat kesulitan dan peristiwa gema juga memengaruhi kepekaan.

| Keadaan | Perubahan kewarasan |
| --- | --- |
| Bersembunyi di pondok | +10 per detik |
| Awal rute, sekitar bendera, stasiun dialog atau posko | +7 per detik |
| Aura jamu | +3 per detik |
| Dikejar atau menghadapi sergapan di dekat hantu | −7 per detik |
| Hantu dekat dan belum mengejar | −1,6 per detik atau −0,6 dengan senter menyala |
| Terkena sergapan tanpa rajah | −19 dan tambahan 7 kutukan |
| Jatuh ke jurang | −12 |
| Menemukan halaman atau jamu | +6 untuk halaman atau +8 untuk jamu |
| Memecahkan teka-teki ruang rahasia | +25 dan pengurangan 25 kutukan |

Laju per detik pada lima baris pertama memakai kondisi pertama yang cocok. Dampak kabut merah dihitung terpisah. Nilai dibatasi setelah setiap perubahan. Efek yang ditampilkan dalam detik dibulatkan ke atas.

## Apa yang bertahan setelah waktu berubah

| Peristiwa | Dampak |
| --- | --- |
| Lonceng atau putar waktu di desa | Tas, rajah dan keputusan besek bertahan. Bahan biasa muncul lagi. Kewarasan +20, kutukan +18. Pelita dan tapak senyap berakhir, baterai penuh dan umpan siap. Bahan tidak memberi skor. |
| Habis nyawa atau ulang level | Tas, rajah, kewarasan, kutukan dan riwayat bantuan kembali ke kondisi masuk level. Titipan dan besek level ini bisa dicoba lagi. Pilihan pintasan dan ingatan misi bertahan. |
| Pindah ke level berikutnya | Tas, rajah, pilihan pintasan dan bantuan regu dibawa. Kewarasan +30, kutukan −10. Durasi sementara berakhir. |
| Lanjut dari simpanan | Mulai di titik penyimpanan yang berlaku. Isi tas, status, durasi tersisa, baterai, waktu tunggu umpan, besek, bantuan dan titik bahan mengikuti data tersimpan. Posisi sementara hantu tidak disimpan. |
| Menuntaskan candi | Slot perjalanan aktif dikosongkan sesuai perilaku kampanye v0.4. Riwayat bantuan dibawa ke epilog. |

Jam desa masih berjalan selama 90 detik aktif sejak menerima alat hingga memberi peringatan kepada Dimas. Lihat [aturan misi sebelumnya](TAHAP-4.md). Mode Latihan menjalankan mekanik bertahan hidup tanpa misi titipan dan tanpa menyimpan progres kampanye. Mode editor tidak memasang sistem bekal.

## Perubahan program dan simpanan

- [Supplies.js](../src/survival/Supplies.js) menyimpan resep, batas slot, transaksi, pemberian, validasi data dan aturan pergantian level. [Condition.js](../src/survival/Condition.js) menghitung kondisi, suara, perlindungan dan waktu paparan.
- [Trails.js](../src/survival/Trails.js) menggunakan tinggi tanah dan pijakan level untuk menempatkan barang dan bahaya. Jika medan berubah, periksa kembali koordinat dan indeks pijakan. [FieldArt.js](../src/survival/FieldArt.js) menggambar 12 ikon piksel.
- [FieldPack.js](../src/survival/FieldPack.js) menghubungkan aturan ke dunia, HUD dan penyimpanan. [PackScene.js](../src/scenes/PackScene.js) menangani resep, barter, besek dan titipan ketika adegan utama dijeda. Perburuan memakai nilai kepekaan dan suara yang dihitung dari kondisi Rangga.
- [SaveRepository.js](../src/systems/SaveRepository.js) memakai kunci kkn_save_slot_v5_1 sampai kkn_save_slot_v5_3. Saat slot belum pernah diimpor, sistem mencari data valid dari v4, v3 lalu v2 dengan menghormati tanda penghapusan versi sebelumnya. Data v1 yang memenuhi syarat tetap bisa masuk slot pertama. Sumber lama tidak ditimpa. Simpanan lama mendapat tas awal. Untuk menyelesaikan ketiga titipan, mulailah dari desa karena level yang sudah terlewati tidak mendapat titipan otomatis.
- Penyimpanan berada di browser pada alamat situs yang sama. Berganti protokol, domain, port, browser atau perangkat bisa menghasilkan slot kosong. Tidak ada sinkronisasi akun. Gunakan slot berbeda untuk membandingkan permainan.

## Cadangan v0.4

Kedua arsip v0.4 dipertahankan terpisah. Nilai SHA-256 berikut diperiksa sebelum dan sesudah pengembangan.

| Berkas | SHA-256 |
| --- | --- |
| Misteri-KKN-v0.4-Sinyal-Magrib.zip | `d6eb469b50354c3bf69a4200eafa1051142a6bc56789c66a86feb5a553154dae` |
| Misteri-KKN-v0.4-Web-Deploy.zip | `6387109c3b29c343c59c732972d8e585f5e02ff381581a3938b4c935c5219099` |

Baca [laporan pengujian](TEST-REPORT-v0.5.md) untuk mengetahui batas verifikasi. Sebelum memublikasikan versi web, tinjau [kredit dan izin aset](../ASSET-CREDITS.md).

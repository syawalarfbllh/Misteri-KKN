# Suara Keenam • Catatan pengembangan v0.6.0

**17 Desember 2026**

## Tujuan cerita

Lima mahasiswa KKN punya kebiasaan mengabsen teman lewat radio. Satu sore, radio menyuruh Naya pergi sendirian dengan suara Rangga. Pemain melihat bahwa radio Rangga masih tersimpan. Pertanyaan pertama langsung muncul dari kejadian itu. Siapa yang memanggil Naya?

Bab desa mengajarkan cara memanfaatkan waktu yang berulang. Di hutan, tujuan berubah menjadi mengenali suara teman di antara tiruan. Di candi, pemain menghadapi akibat keputusan yang dibuat sejak desa. Motif absen lima nama kembali pada penutup. Pembuka, sembilan catatan lapangan, ruang rahasia, percakapan, petunjuk perjalanan dan epilog ditulis agar menceritakan kejadian yang sama.

![Pembukaan](pratinjau/v0.6/intro0.png)

## Informasi yang bisa dibaca kembali

- **MISI** atau J menampilkan satu tindakan berikutnya, lokasi, sandi atau tanda yang diperlukan. Kesalahan menjawab memberi petunjuk. Pemain bisa mencoba lagi.
- **BUKTI** atau K membuka enam kartu. Pilih dua kartu yang menjawab pertanyaan sama. Kartu gelap memberi petunjuk lokasi. Pasangan keliru tidak menghapus kartu. Pasangan benar dihubungkan oleh benang. Pilih kartu hijau untuk membaca kesimpulannya lagi.
- **Regu KKN** memperlihatkan kepercayaan, kegiatan, risiko dan manfaat yang sedang aktif. **Riwayat** merangkum cerita dan tujuan. Pada HP, semua halaman dapat diakses dengan mengetuk nama halaman.
- Buka peta untuk meninjau letak medan, catatan dan objek penyelidikan yang tersedia. Dua catatan berbeda di satu level juga bisa menyusun bukti benda level itu. Menemukan bukti melalui catatan tidak otomatis menyelesaikan tugas teman.
- Ketukan pada radio gardu memakai sandi alat pilihan. Tekan U atau ketuk area ketukan untuk mengulang suara dan titik visual. Teks sandi tetap terbaca meski efek suara dinonaktifkan.

## Hubungan dan jadwal karakter

Jadwal mengikuti peristiwa cerita. Teman di peti menunggu sampai pemain menerima tugas. Saat mencari bukti, rekan berpindah ke sekitar bendera kedua. Rekan yang sudah membantu dapat terlihat dekat posko. Keputusan pergi sendiri bisa menghilangkan karakter dari medan. Naya berkomunikasi lewat radio di rumah tua dan gerbang. Karakter berpindah di antara lokasi yang telah ditentukan. Mereka belum memiliki sistem pencarian jalan mandiri.

| Rekan | Kapan bisa ditemui | Tugas dan pengaruh ketika dipercaya |
| --- | --- | --- |
| Dimas | Peti awal desa setelah menerima sandi | Periksa jam gardu. Konsumsi baterai berkurang 30% saat senter menyala. |
| Sinta | Peti awal hutan | Periksa kaset. Saat dikejar, kewarasan turun empat poin per detik dari sebelumnya tujuh. Kabut merah tetap berbahaya. |
| Bayu | Peti awal candi | Periksa prasasti. Suara langkah dan pendaratan turun 40%. Napas panik masih dapat terdengar. |
| Naya | Radio rumah tua setelah memilih tanda | Cara menjawab tawarannya menentukan kesiapan alat bantu di gerbang. |

Kepercayaan Dimas, Sinta dan Bayu mulai dari satu. Mengabari teman tentang temuan memberi satu poin. Memilih berpisah atau merahasiakan bukti mengurangi satu poin dan memberi rajah selama masih ada tempat. Jika pilihan itu berbenturan dengan titipan yang sudah diterima, titipan tetap dihitung. Masing-masing titipan menambah satu poin. Pada nol, kontak terputus. Pada satu, teman terhubung. Pada dua atau tiga, bantuannya aktif. Naya memiliki jalur percakapan tersendiri. Statusnya memengaruhi keputusan akhir secara langsung.

![Kondisi regu](pratinjau/v0.6/party.png)

## Batas keputusan

Tujuan utama dapat diselesaikan tanpa memecahkan seluruh papan. Setiap bantuan bersifat opsional. Ketika gerbang mengajukan keputusan terakhir, pemain bisa menutup percakapan, mencari bukti di level saat ini dan kembali. Kaitan lengkap membuka pilihan tambahan. Sebelum meninggalkan tiap level, selesaikan tugas lokal atau ambil dua catatan bila ingin membuka seluruh kartu. Setelah pindah level, pemain tidak dapat kembali ke medan sebelumnya dalam kampanye yang sama.

Keputusan yang sudah dipilih tetap berlaku saat mengulang level. Jika pemain mengulang sebelum menetapkan keputusan gerbang, titipan di level itu perlu diberikan lagi sesuai aturan bekal. Begitu nasib radio dipilih, sistem mencatat titipan yang sudah diterima dan mengunci hasil agar pengulangan tidak mengubah epilog. Kampanye selesai setelah mencapai posko terakhir. Lihat [panduan jawaban](RUTE-CERITA-v0.6.md) hanya bila siap membaca bocoran.

## Perubahan kode

| Modul | Tanggung jawab |
| --- | --- |
| [CaseFile.js](../src/story/CaseFile.js) | Validasi keputusan, status anggota, enam kartu, tiga kaitan dan hasil akhir |
| [Signal.js](../src/story/Signal.js) dan [Dialogues.js](../src/story/Dialogues.js) | Urutan tujuan, sandi, percakapan, syarat dan pilihan |
| [FieldMission.js](../src/story/FieldMission.js) | Posisi karakter dan benda, penanda misi, pesan situasional, interaksi dan hadiahnya |
| [CaseScene.js](../src/scenes/CaseScene.js) dan [RadioScene.js](../src/scenes/RadioScene.js) | Papan, halaman regu dan riwayat, jeda bertingkat saat membuka papan dari gerbang |
| [HuntSystem.js](../src/horror/HuntSystem.js) dan [Condition.js](../src/survival/Condition.js) | Dukungan Dimas, Sinta dan Bayu diterapkan dalam perhitungan per frame |
| [Archive.js](../src/story/Archive.js) dan [ArchiveScene.js](../src/scenes/ArchiveScene.js) | Koleksi akhir yang ditemukan dan petunjuk akhir yang terkunci |
| [Soundtrack.js](../src/utils/Soundtrack.js) dan [AudioManager.js](../src/utils/AudioManager.js) | Pemutaran lagu, pemulihan, melodi cadangan dan efek suara |

## Perbaikan musik latar

Pada v0.5, fungsi pemutar mengisi permintaan tertunda dan memanggil pembuka kunci. Saat konteks aktif, pembuka kunci dapat memanggil pemutar yang sama lagi tanpa henti. Sementara itu, pemutaran yang belum berhasil bisa menghapus permintaan tertunda dan pendengar interaksi pertama sudah dilepas. Keduanya merupakan jalur kegagalan pada kode. Kondisi browser pemain saat melaporkan masalah belum bisa diamati langsung.

v0.6 memakai satu elemen audio HTML yang digunakan kembali untuk pembuka dan ketiga level. Pemuatan awal Phaser tidak lagi mendekode semua lagu ke memori. Suara efek memakai konteks Web Audio. Pengaturan noAudio di konfigurasi Phaser hanya menonaktifkan pemutar bawaan Phaser. Pemutar proyek berjalan terpisah.

- Permintaan musik dipertahankan sampai pengguna berinteraksi. Jika browser menolak, interaksi berikutnya mencoba lagi. Penyelesaian asinkron lagu lama tidak boleh mengganti status lagu baru.
- Menu jeda menyimpan posisi lagu. Saat tab disembunyikan, pemutar berhenti. Pemutar memeriksa lagi saat halaman aktif dengan tetap menghormati pengaturan jeda, volume dan tombol mati.
- **Uji Musik** memulai kembali lagu adegan aktif, mengaktifkan musik dan memulihkan volume jika nol. Pengaturan yang dipilih disimpan. Beberapa perangkat mengatur volume media lewat tombol perangkat.
- Lagu asli pembuka, desa dan hutan tetap MP3. Musik candi dikonversi dari AAC dalam M4A menjadi MP3 112 kbps, 44,1 kHz dengan penyesuaian +4 dB. M4A dipertahankan di source. Kegagalan media dapat memicu melodi cadangan jika Web Audio tersedia. Kebijakan izin suara perangkat tetap berlaku.
- Server demo melayani permintaan sebagian berkas serta memberi kode 416 untuk rentang di luar berkas. Server hosting pihak ketiga perlu diuji secara terpisah. Periksa izin distribusi aset lama di [kredit](../ASSET-CREDITS.md).

## Simpanan dan cadangan

Tiga slot kini memakai kunci kkn_save_slot_v6_1 sampai kkn_save_slot_v6_3. Setiap slot v6 yang belum pernah diimpor mencari simpanan v5, v4, v3 lalu v2. Migrasi lama dari v1 tetap tersedia dengan syaratnya. Penghapusan slot yang sudah ditandai tidak menghidupkan kembali simpanan lama. Simpanan lama yang dimulai di hutan atau candi mungkin belum memiliki bukti yang dibutuhkan untuk membuka setiap akhir. Gunakan slot baru dari desa untuk pengalaman lengkap.

Koleksi akhir disimpan melalui kkn_suara_keenam_endings_v1 di penyimpanan lokal. Pemain bisa melihatnya melalui **Arsip akhir cerita** di menu utama. Koleksi tidak terhapus saat menamatkan atau memulai ulang kampanye. Menghapus data situs atau mengganti perangkat dapat menghilangkan akses ke koleksi. Belum ada sinkronisasi daring.

Kedua arsip v0.5 dipertahankan terpisah. SHA-256 sumber awal dan ZIP web tercatat di bawah.

| Berkas | SHA-256 |
| --- | --- |
| Misteri-KKN-v0.5-Bekal-Terakhir.zip | `cad008536e0dae282f937c8d4077ceaddb16d15c2b91a8a9d660e763a7e4e0bf` |
| Misteri-KKN-v0.5-Web-Deploy.zip | `9e9e590d0fd4c38a20c31351f8cc31684628190c32798c40772acb3c08790423` |

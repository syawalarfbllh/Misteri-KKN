# Uji main Misteri KKN v0.17.1

## Cakupan

Dua perjalanan otomatis di mesin Phaser menggunakan Canvas dan masukan simulasi. Dialog dipercepat. Hasil ini menguji apakah jalurnya bisa diselesaikan. Durasi simulasi tidak mewakili waktu bermain manusia.

| Paket | Jalur yang diuji | Hasil |
| --- | --- | --- |
| Kode sumber | Tampilan 1280 × 720, papan ketik, jalur gelap, upaya melompat di setiap jembatan sebelum menarik tuas | Ketiga percobaan menyeberang tertahan. Mendapat 12 foto dan 6 stempel. Mencapai epilog Pulang Berlima dan kredit. |
| HTML mandiri | Tampilan 960 × 540, kontrol sentuh simulasi, bantuan arah | Mencapai epilog Simpul Merah. |
| Antarmuka | Ketuk Rute, Temuan, Catatan, misi, ringkasan dan panduan | Halaman terbuka dan dapat ditutup untuk kembali ke permainan. |
| Gerakan | Naik dan turun tangga, meraih tepi, mengangkat badan, jongkok dan bergerak rendah | Posisi akhir kembali ke pijakan. Lima pose diperiksa pada tujuh kostum. |

Pengujian memakai perangkat lunak. Perangkat sentuh fisik, pengalaman pemain baru, audio di browser, serta situs GitHub Pages yang sudah diterbitkan belum diuji pada versi ini.

## Pengujian gerak di desa

Dua berkas HTML dijalankan dengan Phaser dan Canvas perangkat lunak. Tiap pengujian memakai masukan arah dan lompat yang sama selama 112 frame di sekitar jurang pertama. Pencatatan waktu memaksa pembacaan piksel setelah setiap frame. Pengujian ini tidak mengukur FPS laptop atau akselerasi grafis di Chrome.

| Versi dan mode | Objek per frame, rata-rata | Potongan medan per frame | Median waktu per frame dalam simulasi |
| --- | ---: | ---: | ---: |
| 0.17.0 bawaan, 1920 × 1080 | 278,4 | 13 | 61,9 ms |
| 0.17.1 otomatis pada Canvas, 960 × 540 | 77,6 | 2 | 12,1 ms |
| 0.17.1 Full HD manual, 1920 × 1080 | 81,6 | 2 | 84,1 ms |

Dalam ketiga pengujian, posisi Rangga, posisi horizontal kamera dan status gerakan identik di semua frame. Ada 54 frame berjalan, 29 naik dan 29 turun. Full HD tetap berat pada pengujian ini. Jumlah objek yang lebih sedikit tidak menjamin waktu gambar lebih singkat pada resolusi yang sama. Angka waktu berasal dari satu rangkaian uji dan dapat berubah mengikuti beban komputer.

Penggantian mode dicoba saat di menu dan ketika permainan dijeda. Pengujian otomatis mengamati sembilan posisi kamera dari desa hingga posko dan memastikan jembatan, tanah dan penanda yang masuk layar tetap digambar. Pengendali resolusi WebGL diuji dengan simulasi panggilan. Tampilan langsung di GPU fisik belum diuji.

## Pemeriksaan yang bisa diulang

Jalankan perintah berikut dari folder utama dengan Node.js 20 atau lebih baru.

```sh
node tests/cerita.mjs
node tests/jelajah.mjs
node tests/rintangan.mjs
node tests/navigasi.mjs
node tests/performa.mjs
```

Kelima skrip menguji logika permainan. Simulasi perjalanan lengkap di atas dijalankan terpisah saat menyiapkan paket.

## Uji dengan pemain baru

1. Berikan slot kosong. Sesudah prolog, minta pemain menceritakan alasan Rangga mencari Naya dan menunjukkan siapa yang akan ia temui.
2. Biarkan pemain memilih alat dan menemui Bu Ratih. Amati apakah ia memahami bahwa meracik bekal boleh dilewati.
3. Seusai mendengar sandi di gardu, minta pemain menjelaskan mengapa perlu memutar waktu dan siapa yang memerlukan sandi itu.
4. Di jembatan, periksa apakah kertas misi, peta dan jurnal sama-sama mengarahkan pemain ke tuas. Coba berjalan melewati jembatan setelah kedua sisinya menyatu.
5. Di Pasar Sepi, amati apakah pemain dapat menemukan kunci kios dan mengikuti belokan tanpa bantuan. Minta ia beralih mencari foto lalu kembali ke tujuan utama.
6. Amati perpindahan tangan dan kaki di tangga dekat peti, termasuk saat berhenti di tengah dan turun. Uji meraih tepi, naik ke atas, jongkok dan merayap di bawah balok.
7. Catat lokasi saat pemain berhenti, kalimat yang ia baca, dan apa yang ia kira harus dilakukan. Hindari memberi tahu tombolnya sebelum ia selesai mencoba.

# Pengujian Gema Senja v0.9.0

17 Desember 2026 · [Panduan demo](TAHAP-9.md) · [Cara mengulang pengujian](TEKNIS-v0.9.md) · [Beranda](../README.md)

## Hasil

| Pemeriksaan | Hasil yang diamati | Bukti |
| --- | --- | --- |
| Unit dan integrasi | 227 lulus, 0 gagal. Delapan tes baru mencakup validasi preferensi, benturan tombol, pergantian input, tingkat bahaya, volume, teks suara, mute dan pelepasan sumber suara. | [Log Node](TEST-OUTPUT-v0.9.txt) |
| Kode sumber | 84 berkas JavaScript lolos pemeriksaan sintaks dan 262 rujukan lokal ditemukan. | [Pemeriksaan impor](CHECK-v0.9.txt) |
| Phaser dan simulasi Canvas | 43 skenario regresi lulus. Sembilan permainan kampanye melewati ketiga bab dan mencakup kelima akhir cerita. Latihan boss, peta, jembatan, bekal, rahasia, simpanan, radio dan Perjalanan+ ikut diuji. | [Log regresi](PHASER-OUTPUT-v0.9.txt) |
| Fitur Tahap 9 | Dua skenario baru lulus dengan masukan desktop dan sentuh yang disimulasikan. Pengujian arena juga diulang di kedua mode setelah perubahan petunjuk tombol dan volume boss. | [Log tambahan](PRESENTASI-v0.9.txt) |
| Musik | Empat MP3 berhasil didekode penuh. Permintaan HEAD, empat rentang byte dan respons 416 untuk rentang tidak valid diperiksa lewat server lokal. | [Pengukuran sinyal](AUDIO-v0.9.txt) |
| HTML mandiri | 86 modul, 15 gambar dan empat MP3. Kampanye hasil rakitan mencapai **Pulang berlima** melalui tiga bab dan tiga boss. | [Log luring](OFFLINE-v0.9.txt) |
| Windows | CRC ZIP valid. HTML dalam ZIP lokal identik dengan file tunggal. Modul dan 19 aset pada index.html beserta empat potong media GitHub cocok dengan muatan HTML tunggal. | [Skrip pembanding](../scripts/qa/verify-folder.py) |
| Hosting | CRC valid. Seluruh 115 berkas dan halaman akar merespons HTTP 200 di server lokal dengan isi sama. Tipe JavaScript serta audio/mpeg sesuai. | [Log web](DEPLOY-CHECK-v0.9.txt) |
| Simpanan | Tiga slot contoh ditulis memakai SaveRepository v0.8. Setelah tombol dan volume diubah di v0.9, pembacaan ketiganya identik dengan v0.8 pada penyimpanan uji yang sama. | [Kode penyimpanan](../src/systems/SaveRepository.js) |

Log regresi dan log tambahan disimpan terpisah. Dua pengulangan arena sudah termasuk dalam kelompok regresi. Skrip `scripts/qa/run.cjs` kini menjalankan 45 skenario berbeda. Pemeriksaan HTML mandiri adalah pengujian terpisah.

## Perbaikan saat pengujian

- Jarak teks di panel nyawa diperbaiki sesudah memeriksa hasil render. Tombol H dicadangkan untuk mengulang pola boss. Petunjuk arena dan segel diperbarui agar mengikuti tombol pemain.
- Skenario interaksi kini mendekatkan Rangga ke Dimas dahulu. Tes pembesaran latar menunggu pergantian tween dan memeriksa posisi pada waktu tertentu agar kecepatan mesin uji tidak menentukan hasil.

## Batas pengujian

- Pengujian Phaser menggunakan Canvas native dengan DOM simulasi dan langkah waktu terkontrol. Mode sentuh mensimulasikan masukan. Chromium yang dibutuhkan Playwright tidak terpasang di lingkungan uji. Tampilan WebGL, orientasi, layar penuh, performa HP dan kompatibilitas Edge di laptop fisik masih perlu diuji di perangkat.
- Pemeriksaan audio mencakup data MP3 serta simulasi rangkaian Web Audio. Keseimbangan suara di speaker, izin autoplay, audio Bluetooth, serta perpindahan ke aplikasi lain belum diverifikasi pada perangkat fisik.
- Teks suara memberi petunjuk peristiwa penting. Bisikan dibuat dengan sintesis tanpa kata. Dialog tetap berupa teks. Pilihan pengurangan kilatan masih menyisakan animasi bahaya.
- Simpanan bergantung pada browser dan alamat halaman atau lokasi file. Penyimpanan yang diblokir hanya berlaku dalam sesi berjalan. Salinan ZIP hasil GitHub dapat memiliki nama folder dan metadata berbeda dari ZIP lokal.

## Identitas berkas langsung

`Misteri-KKN-v0.9-Main-Langsung.html` berukuran 14.509.536 byte. SHA-256 untuk HTML tunggal adalah `b5a39dc43837530134b2938f9bb81c04adc17399854eb1b811c9bff73544efa7`.

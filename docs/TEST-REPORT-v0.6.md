# Pengujian Misteri KKN v0.6.0

**17 Desember 2026 · Node.js 24.24.0 · Phaser 3.90.0 · @napi-rs/canvas 0.1.100 · Python 3 · FFmpeg**

## Ringkasan

| Pemeriksaan | Hasil |
| --- | --- |
| [Aturan, penyimpanan dan musik](TEST-OUTPUT-v0.6.txt) | 158 tes lulus, 0 gagal. Termasuk 24 tes investigasi dan 9 tes audio baru |
| [Pemeriksaan kode](CHECK-OUTPUT-v0.6.txt) | 66 berkas JavaScript dan 181 rujukan lokal |
| [Simulasi Phaser](PHASER-OUTPUT-v0.6.txt) | 39 skenario lulus. Sembilan perjalanan penuh mencapai lima akhir |
| [Server demo](HTTP-OUTPUT-v0.6.txt) | Mode lokal dan LAN sama-sama diuji di loopback. Delapan respons game per mode dan pembatasan akses metadata |
| [Berkas musik](AUDIO-OUTPUT-v0.6.txt) | Empat MP3 didekode penuh setelah diunduh dari server demo. Permintaan HEAD, empat rentang, batas tidak sah dan jenis media diperiksa untuk tiap lagu |
| [Paket web](DEPLOY-CHECK-v0.6.txt) | Integritas ZIP, halaman utama, setiap berkas melalui HTTP, isi per byte, tipe JavaScript, musik dan rujukan modul |

## Apa yang diuji dalam game

- [Kampanye](../scripts/qa/campaign.cjs) menjalankan gerakan Rangga dari awal desa sampai posko terakhir. Penguji memeriksa tujuan terkunci, jurnal, putar waktu, salah sandi, tanda yang benar dan keputusan gerbang. Cabang pemancar mempersingkat sisa hitungan pertama untuk memicu lonceng dan memuat ulang simpanan sebelum putaran berikutnya. Skrip memberi masukan terprogram dan memanggil fungsi pergantian level setelah syarat terpenuhi.
- Empat perjalanan menguji pilihan alat dan tanda dengan serta tanpa tiga titipan. Tiga perjalanan lain memicu kehilangan kontak dan kedua konsekuensi pilihan menjadi umpan. Dua perjalanan terakhir mengunjungi ketiga rekan serta tiga objek melalui gerakan karakter, menyelesaikan titipan, mencoba kaitan keliru, memasangkan seluruh bukti dan memeriksa akhir lengkap.
- [Investigasi](../scripts/qa/investigation.cjs) menempatkan Rangga di titik tertentu untuk menguji status teman, pemulihan lewat titipan, dua lembar catatan, menunda jawaban Naya, menyimpan bukti sendiri, membuka kembali keputusan setelah memuat slot, jeda bertingkat, tombol sentuh, kontrol papan, teks setiap kartu dan penghematan baterai.
- [Adegan cerita](../scripts/qa/story.cjs) menguji batas teks tiga adegan awal dan lima pasang epilog dengan kondisi yang disiapkan. Skrip memeriksa penyimpanan arsip, pengaturan suara, kunci lagu adegan dan status jeda. Pemeriksaan lainnya mempertahankan pengujian v0.5 untuk gerak, jurang, rute atas, peta, rahasia, ancaman, tas dan ketahanan.
- [Tes investigasi](../tests/investigation.test.js) menguji 15 kemungkinan pasangan berbeda, pencegahan pemberian berulang, validasi bukti, konsekuensi, impor v5 dan penyimpanan arsip secara terpisah.

## Apa yang dibuktikan tentang musik

Pengujian media menggunakan FFmpeg pada isi MP3 sebenarnya. Angka menunjukkan rata-rata sinyal digital sebelum pengaturan volume pemutar dan perangkat. Nilai ini tidak mengukur kenyaringan di speaker.

| Lagu | Rata-rata sepanjang lagu | Rata-rata lima detik awal |
| --- | --- | --- |
| Pembuka | −16,2 dB | −22,8 dB |
| Desa | −21,6 dB | −25,4 dB |
| Hutan | −20,8 dB | −21,8 dB |
| Candi | −21,8 dB | −21,7 dB |

[Tes pemutar](../tests/soundtrack.test.js) memakai objek media dan konteks audio tiruan untuk mengendalikan waktu penyelesaian pemutaran. Cakupan mencakup interaksi pertama ditolak lalu diulang, hasil asinkron dari lagu lama, pinjam pakai satu pemutar di semua adegan, volume nol, aktivasi melalui Uji Musik, perubahan fokus, jeda dan status melodi cadangan. Data gelombang melodi cadangan diperiksa agar memiliki energi dan tidak melebihi amplitudo maksimum.

## Batas verifikasi

Phaser dijalankan melalui Canvas dan Arcade Physics dengan aset lokal, waktu terkendali, DOM tiruan, penyimpanan dalam memori serta sebagian penggambaran antarframe dilewati. Lingkungan ini tidak memiliki keluaran audio browser. Simulasi tidak dapat mengonfirmasi suara benar-benar keluar dari speaker atau perilaku izin pemutaran pada HP tertentu. Pemeriksaan HTTP dilakukan di satu komputer. WebGL, koneksi Wi-Fi lintas perangkat, browser nyata, layar penuh, hosting publik dan pemahaman cerita oleh pemain manusia belum diuji. Gunakan [lembar uji lapangan](PLAYTEST-v0.6.md).

## Mengulang pemeriksaan

Dari direktori source, gunakan Node.js 24 dan Python 3. Uji media membutuhkan FFmpeg yang tersedia di PATH. Instal Canvas hanya untuk simulasi.

```sh
npm test
npm run check
python3 scripts/qa/preview_server.py
npm run test:audio
npm install --no-save --package-lock=false @napi-rs/canvas@0.1.100
npm run test:phaser
python3 scripts/release.py
```

Variabel lingkungan KKN_SHOTS dapat diarahkan ke direktori sementara untuk menyimpan render. Gambar pada [papan bukti](pratinjau/v0.6/board.png), [radio](pratinjau/v0.6/naya.png), [desa](pratinjau/v0.6/village.png) dan [riwayat](pratinjau/v0.6/history.png) diambil dari Canvas Phaser. Lapisan HTML untuk kontrol HP dan layar penuh tidak ikut di-render.

Baca [kredit dan izin distribusi](../ASSET-CREDITS.md) sebelum menempatkan paket di situs publik.

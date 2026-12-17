# Pengujian Jalur Panjang · 17 Desember 2026

Pengujian menggunakan Node.js 24.24.0, Phaser 3.90.0 lokal, Canvas @napi-rs/canvas 0.1.100, Python 3 dan FFmpeg. Angka durasi berasal dari simulasi tetap 60 langkah per detik.

## Jarak dan waktu

| Rute latihan | Langkah v0.6 | Langkah v0.6.1 | Waktu lama | Waktu baru |
| --- | ---: | ---: | ---: | ---: |
| Desa | 1.264 | 3.477 | 21,1 dtk | 58,0 dtk |
| Hutan | 1.245 | 3.458 | 20,8 dtk | 57,6 dtk |
| Candi | 1.247 | 3.462 | 20,8 dtk | 57,7 dtk |

Skrip bergerak ke kanan, melompati jurang, merunduk dan menghindari hantu. Ketiga rute mencapai posko tanpa kematian, melewati enam area dan mengaktifkan semua bendera. Pengukuran memakai indeks langkah terakhir pada log dan dibulatkan. Percakapan, segel, pengumpulan barang, percobaan ulang dan variasi kemampuan pemain tidak termasuk. Waktu bermain manusia belum diukur.

## Bukti pengujian

- [175 tes unit dan aturan game](TEST-OUTPUT-v0.6.1.txt) mencakup keabsahan geometri, batas save, pemulihan slot lama, semua segel, penanganan kesalahan, petunjuk dan konfigurasi pelita.
- [Pemeriksaan sintaks dan rujukan lokal](CHECK-OUTPUT-v0.6.1.txt) memeriksa modul sumber dan tautan aset.
- [Simulasi Phaser terbaru](PHASER-OUTPUT-v0.6.1.txt) dan [pembanding v0.6](PHASER-OUTPUT-v0.6.txt) menyimpan jejak perjalanan. Total 39 skenario lulus. Pengujian mencakup menu, kontrol sentuh simulasi, permukaan, jurang, bekal, peta, simpan dan lanjut, gerbang, petunjuk, alur kampanye lengkap dan kelima akhir. Skenario khusus investigasi menggunakan progres segel yang sudah disiapkan untuk mengisolasi dialog. Skenario kampanye berjalan melewati seluruh rute dengan masukan gerak dan teka-teki.
- [Paket offline](OFFLINE-OUTPUT-v0.6.1.txt) menguji hasil bundel, menjalankan pembuat URL Blob untuk 72 modul, memeriksa 15 gambar dan mendekode empat MP3. Kampanye dengan pilihan pemancar, titipan dan bukti lengkap dimainkan dari bundel sampai akhir bersama regu. Pemeriksaan kedua menghasilkan HTML identik. Perbedaan ukuran ZIP berasal dari pembaruan kredit di dalam arsip.
- [Server lokal](HTTP-OUTPUT-v0.6.1.txt), [audio](AUDIO-OUTPUT-v0.6.1.txt) dan [paket web](DEPLOY-CHECK-v0.6.1.txt) memeriksa MIME, permintaan parsial, dekode, integritas ZIP, semua berkas hasil ekstraksi dan isi respons HTTP.
- Masalah yang diperbaiki saat tes meliputi tombol nomor 6 yang terlewat pada pelita terakhir, serta serangan saat baru menutup panel besek. Panel besek memberi waktu aman 1,15 detik.

## Mengulang tes dari folder proyek

Pengujian Phaser membutuhkan pustaka Canvas. Perintah pembuatan paket memerlukan Python 3 dan FFmpeg dengan libwebp serta libmp3lame. Keluaran sengaja ditempatkan di luar folder proyek.

```sh
npm test
npm run check
npm run test:audio
python3 scripts/qa/preview_server.py
npm install --no-save --package-lock=false @napi-rs/canvas@0.1.100
npm run test:phaser
python3 scripts/standalone.py --out ../rilis
python3 scripts/release.py --out ../rilis
```

Contoh untuk menguji berkas offline melalui PowerShell setelah pembuatan paket

```powershell
$env:KKN_HTML="../rilis/Misteri-KKN-v0.6.1-Main-Langsung.html"
$env:LVL="2"
$env:DONATE="1"
$env:INVESTIGATE="1"
node scripts/qa/phaser.cjs scripts/qa/campaign.cjs
```

## Batas pemeriksaan

Simulasi memakai Phaser dengan Canvas dan DOM tiruan. Sebagian besar frame tak terlihat dilewati dalam pengujian otomatis dengan KKN_FAST=1. Tangkapan layar diambil dari pengujian terpisah dengan render aktif. Pengujian offline membaca aset langsung dari bundel dan menggantikan pemuat gambar browser. Tidak ada pengujian klik unduh dari akun pengguna, Edge atau Chrome pada Windows fisik, sentuhan HP fisik, izin audio, keluaran speaker, mode layar penuh asli atau server publik. Periksa izin aset warisan sebelum publikasi.

# Menjalankan, menguji dan merakit v0.9

[Beranda](../README.md) · [Riwayat](RIWAYAT.md) · [Hasil pengujian](TEST-REPORT-v0.9.md)

## Pilih cara menjalankan

| Kebutuhan | Cara |
| --- | --- |
| Laptop pribadi | Ekstrak [ZIP Windows](https://github.com/syawalarfbllh/Misteri-KKN/archive/refs/heads/windows-v0.9.zip). Buka **index.html** tanpa memindahkan folder media. |
| Membaca atau mengubah kode | Unduh [sumber](https://github.com/syawalarfbllh/Misteri-KKN/archive/refs/heads/v0.9.zip). Pakai Node.js 24 dan jalankan `npm run play`. Buka [localhost](http://127.0.0.1:3000/). |
| HP di Wi-Fi yang sama | Di laptop, jalankan `npm run play:hp` dan buka alamat LAN yang tercetak di terminal pada browser HP. Izinkan akses jaringan privat di Windows bila diminta. Akhiri server dengan Ctrl+C. Gunakan jaringan tepercaya. |
| Hosting statis | Ekstrak [ZIP web](https://github.com/syawalarfbllh/Misteri-KKN/archive/refs/heads/web-v0.9.zip) lalu unggah isi folder hasil ekstraksi sehingga `index.html`, `assets`, `src` dan `vendor` berada di akar situs. |

Repositori dan situs permainan memiliki alamat berbeda. Untuk mengaktifkan GitHub Pages dari repositori ini, pemilik dapat memilih **Settings → Pages → Deploy from a branch**, memilih cabang **web-v0.9** dan folder **/ (root)**, lalu menyimpan. Gunakan URL yang ditampilkan GitHub setelah deployment berhasil. Halaman web memerlukan HTTP atau HTTPS, modul ES JavaScript dan tipe media audio/mpeg. Untuk pemutaran lokal dari file, pilih edisi Windows.

## Tampilan dan audio

Saat GameScene dibuat, FieldHUD mengatur ulang posisi tombol asli dan memakai bilah stamina yang sama dengan pengendali pemain. Atmosphere menempatkan cahaya relatif terhadap pemain dan bendera aktif. Kabut dan cuaca digambar di belakang pijakan. Dekorasi depan berada di tepi bawah layar. Laju pembaruan cuaca dibatasi sekitar 30 kali per detik. Kontak kaki dan kilatan tidak memengaruhi tabrakan.

HuntSystem meneruskan tekanan, jumlah pengejar dan status aman ke Soundscape. Fungsi `tensionMix` menghitung jeda detak dan pengali musik. Pengali kembali ke 1 saat aman atau jeda. Suara pendek dilepas saat selesai. Saat jeda, tab disembunyikan atau adegan ditutup, loop dan bunyi terjadwal ikut dihentikan. Musik asli dan melodi cadangan berbagi pengali volume yang sama.

PreferencesScene memvalidasi pilihan lewat `src/ui/Preferences.js`. Data masuk ke `kkn_presentasi_v1` dan berlaku di semua slot pada browser serta alamat yang sama. Tombol karakter berubah saat input berikutnya dibaca. Panah tetap aktif. Huruf H dicadangkan untuk mengulang contoh saat melawan Bayangan Rangga.

## Bagaimana satu keputusan disimpan

1. `src/story/FieldMission.js` memeriksa kondisi misi serta menghubungkan radio, bukti dan gerbang.
2. `RadioScene` memeriksa apakah jalur lima nama sudah boleh dimainkan. Jika buktinya kurang, pemain diarahkan ke `CaseScene`.
3. `src/story/Call.js` menyimpan urutan penutur, jawaban dan jumlah kesalahan. `CallScene` menampilkan petunjuk. Tombol kembali membatalkan panggilan tanpa mengubah keputusan.
4. Jawaban terakhir menyimpan salinan sebelum keputusan. Aturan `CaseFile.js` menghitung akibat dari keputusan dan kondisi regu. Setelah sampai di posko, `Journey.js` merekam akhir dan lencana. `EndingScene` menjelaskan hasilnya.
5. `GameSession.js` memisahkan repositori simpanan utama dari data mode tambahan. Pengali kesulitan Perjalanan+ hanya diterapkan pada simulasi boss di `src/encounters/Trials.js`.

Simpanan utama memakai kunci `kkn_save_slot_v8_1` hingga `kkn_save_slot_v8_3`. Kunci `kkn_jejak_v1_` menampung koleksi dan simpanan mode tambahan. Arsip akhir tetap menggunakan `kkn_suara_keenam_endings_v1`. Semua data ini bersifat lokal. Tidak ada sinkronisasi akun atau jaminan penyimpanan permanen untuk halaman file lokal.

## Uji dan pembuatan paket

Jalankan dari akar sumber. Tes unit dan pemeriksaan impor menggunakan Node.js tanpa paket tambahan. Pengujian Canvas memakai Node.js 24 dan `@napi-rs/canvas`. Untuk pemeriksaan audio dan perakitan HTML diperlukan Python 3.11+ serta FFmpeg dengan libwebp dan libmp3lame.

```sh
npm test
npm run check
npm run test:audio
npm install --no-save --package-lock=false @napi-rs/canvas
npm run test:phaser
```

Setelah mengubah sumber, rakit ulang edisi luring sebelum membuat ZIP sumber dan web. Folder tujuan harus berada di luar proyek.

```sh
python scripts/standalone.py --out ../rilis
python scripts/offline-folder.py ../rilis/Misteri-KKN-v0.9-Main-Langsung.html
python scripts/qa/verify-folder.py ../rilis/Misteri-KKN-v0.9-Main-Langsung.html
python scripts/release.py --out ../rilis
```

**Uji browser opsional.** Jika Playwright dan Chromium tersedia, jalankan `node scripts/qa/browser.cjs`. Variabel lingkungan `CHROMIUM` dapat diisi dengan lokasi executable. Skrip membuat profil sementara dan menggunakan data contoh untuk membuka fitur pascatamat. Lihat [status pengujian](TEST-REPORT-v0.9.md) sebelum menyimpulkan dukungan perangkat.

## Aset

Phaser disertakan bersama [lisensi MIT](../vendor/PHASER-LICENSE.txt). Gambar, musik dan komponen lain dijelaskan dalam [kredit](../ASSET-CREDITS.md). Izin publikasi dari pemilik proyek tidak memverifikasi lisensi pihak ketiga untuk setiap aset lama. Periksa ketentuan asal aset sebelum penggunaan di luar proyek.

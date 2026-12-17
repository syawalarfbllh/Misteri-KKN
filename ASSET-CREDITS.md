# Kredit aset Misteri KKN v0.9.1

- Menu v0.9.1 memadukan panorama desa yang sudah ada dengan lentera, daun, papan nama dan huruf yang digambar dalam `src/ui/TitleArt.js`. Ikon di `src/ui/Ink.js` digambar dengan Phaser. Pratinjau v0.9.1 berasal dari pengujian Canvas.

- Gema Senja memakai kembali aset proyek. Kode di `src/world/Atmosphere.js` menggambar cuaca, cahaya, dedaunan dan debu. `src/utils/Soundscape.js` menyintesis angin, hujan, langkah, bisikan tanpa kata, detak dan lapisan musik. Pratinjau Tahap 9 berasal dari render Phaser dengan profil uji.

- Jejak Pulang memakai kembali panorama asli proyek dan ikon bukti. Grafik gelombang radio, kartu lencana dan antarmuka dibuat dengan Phaser. Tangkapan layar v0.8 diambil dari permainan dengan profil uji.

- Ketiga topeng, mahkota, mata, rantai, lonceng dan rintangan arena digambar dengan Canvas atau Phaser dalam src/encounters. Efek gema memakai ulang animasi pemain dengan siluet bergaris. Nada peringatan dibuat lewat sintesis. Tahap 7 memakai panorama dan musik bab yang sudah ada.

- Pilar, simbol, indikator frekuensi, lentera dan pelita dibuat dalam kode Phaser untuk perluasan Jalur Panjang. Bunyi interaksi memakai nada sintesis. Versi HTML offline mengompresi salinan PNG ke WebP dan musik ke MP3 stereo 64 kbps. Aset sumber tidak ditimpa.

- Tahap 6 menambahkan karakter Naya, Sinta dan Bayu di `src/horror/PixelArt.js` serta ikon papan bukti di `src/story/Icons.js`. Gambar dibuat dengan kode Canvas dan Phaser untuk proyek ini.
- Lagu pembuka dan ketiga lagu level berasal dari KKNDES. Level 3 dikonversi dari M4A ke MP3 menggunakan FFmpeg dengan penguatan 4 dB. M4A asli tetap disimpan di source. Konversi format tidak mengubah kepemilikan atau izin distribusi.
- Melodi cadangan 16 detik di `src/utils/Soundtrack.js` dan ketukan sandi di `src/scenes/RadioScene.js` disusun secara terprogram untuk game ini.

- Ikon enam racikan, empat bahan, tas dan besek digambar per piksel di `src/survival/FieldArt.js`. Kabut merah, penanda jalur dan efek bekal digambar oleh Phaser. Versi ini memakai kembali panorama, karakter dan audio dari versi sebelumnya.

- Sprite Dimas, radio HT, Pocong dan Bayangan digambar per piksel dalam kode di `src/horror/PixelArt.js`. Sorot senter, umpan, kabut, penanda sergapan dan panel dialog digambar dengan Phaser. Nada peringatan, detak dan sinyal baru disintesis oleh AudioManager.

- Ketiga panorama di `assets/world/` dibuat untuk proyek ini dengan ImageGen. Di paket source, prompt tersimpan di `docs/PROMPTS-v0.3.md`. Tim dapat mengganti tiap PNG dengan gambar lain berasio 3 banding 1.
- Permukaan tanah, pijakan, penanda jurang, vegetasi dekat, jembatan, ikon peta, tuas, pondok kecil dan lambang ruang rahasia digambar secara terprogram. Kodenya berada di `src/world/` dan `src/scenes/`.
- Aset karakter, item, audio, bangunan posko, gambar pembuka dan berkas warisan lainnya berasal dari proyek KKNDES.zip yang diberikan pengguna. Panorama lama hanya disimpan di paket source.
- GDD asli menyebut Soulpotion Games (Adventure Character Pack), Admurin (Dead Forest Parallax), Enjl (Haunted Forest Parallax) dan Yonomonoton (Pocong Dark Pixel). Daftar itu belum memastikan asal setiap file. Tim perlu memeriksa izin distribusi aset lama, khususnya audio, sebelum rilis publik.
- Phaser 3.90.0 oleh Phaser Studio Inc. dan Richard Davey. Lisensi MIT disertakan di `vendor/PHASER-LICENSE.txt`. Distribusi ESM dipakai dengan adapter lokal.

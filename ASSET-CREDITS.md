# Kredit aset Misteri KKN v0.5

- Ikon enam racikan, empat bahan, tas dan besek digambar per piksel di `src/survival/FieldArt.js`. Kabut merah, penanda jalur dan efek bekal digambar oleh Phaser. Versi ini memakai kembali panorama, karakter dan audio dari versi sebelumnya.

- Sprite Dimas, radio HT, Pocong dan Bayangan digambar per piksel dalam kode di `src/horror/PixelArt.js`. Sorot senter, umpan, kabut, penanda sergapan dan panel dialog digambar dengan Phaser. Nada peringatan, detak dan sinyal baru disintesis oleh AudioManager.

- Ketiga panorama di `assets/world/` dibuat untuk proyek ini dengan ImageGen. Di paket source, prompt tersimpan di `docs/PROMPTS-v0.3.md`. Tim dapat mengganti tiap PNG dengan gambar lain berasio 3 banding 1.
- Permukaan tanah, pijakan, penanda jurang, vegetasi dekat, jembatan, ikon peta, tuas, pondok kecil dan lambang ruang rahasia digambar secara terprogram. Kodenya berada di `src/world/` dan `src/scenes/`.
- Aset karakter, item, audio, bangunan posko, gambar pembuka dan berkas warisan lainnya berasal dari proyek KKNDES.zip yang diberikan pengguna. Panorama lama hanya disimpan di paket source.
- GDD asli menyebut Soulpotion Games (Adventure Character Pack), Admurin (Dead Forest Parallax), Enjl (Haunted Forest Parallax) dan Yonomonoton (Pocong Dark Pixel). Daftar itu belum memastikan asal setiap file. Tim perlu memeriksa izin distribusi aset lama, khususnya audio, sebelum rilis publik.
- Phaser 3.90.0 oleh Phaser Studio Inc. dan Richard Davey. Lisensi MIT disertakan di `vendor/PHASER-LICENSE.txt`. Distribusi ESM dipakai dengan adapter lokal.

# Design blueprint — Misteri KKN: The Forgotten Village

**Status: rancangan Tahap 1, belum implementasi gameplay baru.**

## Visi dan pilar

Rangga (22 tahun, mahasiswa IT) datang ke desa untuk KKN bersama empat anggota. Seorang anggota hilang menjelang maghrib; jalan pulang berulang dan desa berubah. Pemain menyelidiki peristiwa lama, melindungi teman, dan memutus kutukan. Identitas horor Indonesia, estetika 2D, posko sebagai tempat pulang dan loop tetap dipertahankan.

Pilar: (1) eksplorasi dengan pilihan risiko nyata; (2) horror survival, bukan pembantaian hantu; (3) investigasi dengan petunjuk konsisten; (4) progres melalui pengetahuan lintas loop; (5) tindakan pemain menentukan konsekuensi. Target 60–120 menit first playthrough, 3 chapter, 9 area, 3 encounter utama, 5 ending, dengan target disesuaikan berdasarkan playtesting. Target platform awal desktop; mobile setelah kontrol utama stabil.

## Struktur cerita dan dunia

| Chapter | Area | Fungsi gameplay / konflik |
|---|---|---|
| I — Desa normal | Posko KKN | Safe house, jurnal, penyimpanan, crafting, anggota tim, tutorial |
| I | Permukiman | Dialog, aktivitas KKN, kesaksian bertentangan, barter |
| I | Sawah & sungai | Pencarian teman hilang; jalur alternatif dan kejadian mistis |
| II — Desa berubah | Hutan Larangan | Loop rute, cahaya dan stealth, puzzle jalan, encounter Penghuni Hutan |
| II | Rumah terlantar | Catatan lama, sakelar, persembunyian, puzzle investigasi |
| II | Pemakaman | Musuh peka suara, bukti sejarah, pilihan menyelamatkan NPC |
| III — Dunia lain | Desa Bayangan | Versi alternatif desa, NPC palsu, encounter Bayangan Rangga |
| III | Gerbang mistis | Puncak investigasi, puzzle dan Penjaga Kutukan |
| III | Jalan pulang | Escape sequence dan resolusi bercabang |

Graph: posko ↔ desa ↔ sawah ↔ hutan ↔ rumah / pemakaman ↔ desa bayangan ↔ gerbang ↔ jalan pulang. Shortcut terbuka setelah menemukan informasi/peralatan. Lokasi yang tidak membutuhkan progress tetap dapat dikunjungi kembali.

## Sistem utama

Core loop: persiapan di posko → eksplorasi → temukan petunjuk/perbekalan → bertahan/menentukan pilihan → kembali, crafting atau buka area → loop berikut. Status: health, stamina, sanity, battery, curse. Time loop mereset jadwal NPC, posisi musuh, perbekalan umum dan kejadian sementara, tetapi mempertahankan pengetahuan, bukti yang telah dicatat, dan progress cerita permanen. Agar tidak repetitif, checkpoint cerita membuka shortcut dan dialog baru; tidak perlu mengulang tutorial. Jam kejadian dan ambang curse merupakan parameter tuning, bukan fakta cerita final.

| Musuh | Persepsi / respons | Counterplay |
|---|---|---|
| Kuntilanak | Stalker: line of sight, chase, search | Senter, bersembunyi, memutus line of sight |
| Pocong | Listener: suara, hop, investigate | Crouch, pengalih suara |
| Tuyul | Mencuri perbekalan non-quest | Menjaga barang, merebut kembali |
| Genderuwo | Brute: telegraph, serangan area | Dodge, jalur alternatif |
| Bayangan | Mimic: menyamar sebagai teman | Verifikasi informasi di jurnal |
| Penjaga Kutukan | Multi-phase guardian | Puzzle arena, defensif dan timing |

AI ditargetkan FSM dengan persepsi visual/suara, waypoint, dan memori lokasi terakhir. Utility scoring dan Horror Director dapat memilih kejadian dalam batas cooldown/area aman. Tidak ada jumpscare acak tanpa batas. Ancaman harus punya telegraph yang bisa dibaca dan counterplay yang wajar.

## NPC dan progres

Rangga (teknologi), Naya (kesehatan), Dimas (teknik), Sinta (sosial), Bayu (navigasi); Kepala Desa dan Mbah Suro sebagai NPC informasi. Nama tambahan dan detail plot adalah keputusan desain usulan. Trust, quest flag, jadwal dan status companion memengaruhi dialog, bantuan, akses dan ending. Quest utama: orientasi KKN; hilangnya teman; mencari bukti; mengungkap loop; membuka gerbang; menentukan nasib kelompok. Side quest: laporan hilang, listrik padam, warga tanpa nama, suara sumur, pesan HT, jamu, foto berubah, teman terlupakan.

Poin progres dari quest/investigasi, bukan grinding. Skill tree: Survival, Stealth, Investigation; membuka cara baru menghadapi situasi. Inventory slot/stack, equipment, crafting (perban, jamu, obor, alat pengalih), barter. Quest item tidak dapat dicuri/hilang tanpa recovery agar tidak softlock.

## Puzzle dan akhir

Puzzle lingkungan, listrik, simbol, suara, waktu, investigasi, companion, world-switch; setiap puzzle memiliki petunjuk yang bisa dibaca ulang di jurnal. Evidence Board menghubungkan kesaksian, foto, catatan, rekaman, dan peta. Satu mekanik pembeda utama per encounter: Penghuni Hutan (stealth), Bayangan Rangga (observasi), Penjaga Kutukan (puzzle/evade). Ending: Bad (loop berlanjut), Normal (pulang), Good (kelompok selamat), Dark (keputusan memperparah kutukan), True (misteri terbuka dan kutukan terputus). Flag dan prioritas ending akan ditetapkan sebelum Tahap 8.

## Arah artistik dan aksesibilitas

Pixel art sinematik dengan palet sore hangat → malam dingin → dunia bayangan kontras terbatas; latar berlapis, foreground, cahaya diegetik, kabut dan ambience. Sprite dan skala harus konsisten; aset lama dievaluasi ulang mulai vertical slice. HUD minimal: status utama, misi, quick-slot. Jurnal dan inventory menggunakan layer UI terpisah; pengaturan subtitle, volume, intensitas kilatan, key remapping ditargetkan Tahap 9. Utamakan kejelasan collider dan informasi bahaya. UI lama masih dipakai pada v0.1.

## Quality gate

Tahap 2 kontrol nyaman; Tahap 3 navigasi dan state area stabil; Tahap 4 vertical slice utuh (termasuk quest/dialog/loop minimal yang dipercepat), lalu evaluasi keseruan dengan pemain; Tahap 5–8 integrasi mekanik dan konten; Tahap 9 konsistensi aset/UX; Tahap 10 uji full playthrough semua ending. Kompleksitas dinilai dari interaksi sistem, bukan jumlah menu. Jika fitur tidak berkontribusi ke pilar, sederhanakan atau hapus. Tidak mengklaim durasi, performa, atau replayability sebelum diuji.

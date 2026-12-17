# Test report — Foundation v0.1.0

## Lingkungan dan hasil

Node.js 22.16.0, npm 10.9.2, Linux container. Phaser 3.90.0 berasal dari ZIP original. Pengujian core menggunakan Node Test Runner, bukan mock browser gameplay.

| Pemeriksaan | Hasil |
|---|---|
| Syntax JavaScript | PASS — 31 file src |
| Local import / asset reference | PASS — 86 referensi |
| Unit/integration tests (core domain) | PASS — 16/16, 0 gagal |
| Local preview server | PASS — HTTP 200 HTML, module, vendor, audio, gambar; file di luar allowlist ditolak |
| npm ci | BLOCKED — EAI_AGAIN registry.npmjs.org |
| Vite production build | NOT RUN — dependensi belum terpasang |
| Chromium browser smoke test | BLOCKED — ERR_BLOCKED_BY_ADMINISTRATOR saat navigasi |
| Full gameplay / visual regression / FPS / mobile | NOT RUN — membutuhkan browser pengguna |

Tes otomatis mencakup event subscription & cleanup, idempotensi pengambilan item, checkpoint revisit, sanitasi snapshot, storage fallback, isolasi 3 slot, migrasi legacy, save rusak/unknown schema, restore state, reset level, isolasi practice/editor, complete sekali, final slot clear, rating thresholds, debug trace, validator level. Jalankan `npm run check` dan `npm test` untuk mengulang.

## Checklist pengujian manual (wajib sebelum Tahap 2)

Gunakan preview di browser terbaru dengan localStorage diizinkan, origin yang sama. Jangan menggunakan data save penting untuk pengujian reset; pilih slot kosong. Catat browser, OS, ukuran viewport dan error console.

| ID | Langkah | Expected result | Status |
|---|---|---|---|
| M01 | Buka preview; klik/tekan tombol | Boot sampai TitleScene, aset dan suara tersedia | Belum diuji |
| M02 | Pilih slot 1; Mulai Petualangan; selesaikan intro/briefing | Level 1 tampil, HUD mode cerita slot 1 | Belum diuji |
| M03 | Jalan dengan A/D dan lompat W/Spasi; ambil koin pertama | Movement lama bekerja; +10 pertama, combo berikut meningkat | Belum diuji |
| M04 | Saat campaign, tekan 2/3 | Tetap pada level yang sama | Belum diuji |
| M05 | Ambil koin/jamu, aktifkan checkpoint, catat skor, gunakan ESC -> kembali ke menu -> Lanjutkan | Checkpoint, item yang sudah diambil, nyawa dan skor pulih; item tidak didapat lagi | Belum diuji |
| M06 | Ganti slot 2, mulai baru; kembali ke slot 1 | Progres slot 1 utuh, slot 2 terpisah | Belum diuji |
| M07 | Di Level Editor, buat modifikasi kecil lalu Test Play | Layout custom hanya di test; HUD UJI EDITOR | Belum diuji |
| M08 | Selesaikan level editor; Enter | Kembali ke editor; rating/wallet/campaign tidak berubah | Belum diuji |
| M09 | Latihan Level 2, tuntas, pilih ulang/lanjut; kembali menu | Campaign tetap sama, reward latihan resmi tercatat | Belum diuji |
| M10 | Ambil jamu, pindah level/restart, ambil jamu lagi | Aura bar tidak rusak; tidak ada error reference | Belum diuji |
| M11 | Jatuh dari jurang, respawn di checkpoint; ulang level R | Nyawa & kematian berubah benar, reset skor/item sesuai level start | Belum diuji |
| M12 | Capai posko resmi; pilih lanjut/ulang; selesaikan level 3 | Progress maju sekali, ulang selesai tidak merusak save, akhir menghapus slot terkait | Belum diuji |
| M13 | Import JSON editor salah (mis. grounds bukan array) | Pesan error, tidak mengubah konfigurasi | Belum diuji |
| M14 | Toko skin, audio, difficulty, kembali menu dan resize | Fitur legacy tetap bekerja dan teks dapat dibaca | Belum diuji |

## Gate release

Core dan server pass; browser/full gameplay gate masih OPEN. Versi ini diberikan sebagai kandidat foundation untuk validasi pengguna, bukan release final yang dijamin bebas bug. Jika terjadi error, kirim screenshot DevTools Console dan langkah reproduksi. Collision alignment, ketercapaian semua lompatan, serta balancing belum dipastikan; diprioritaskan pada Tahap 2–3. Penyelesaian level tetap menggunakan posko (belum quest gating).

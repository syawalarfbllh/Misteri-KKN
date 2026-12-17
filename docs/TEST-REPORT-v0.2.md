# Test report — v0.2.0
## Hasil otomatis
- `npm test`: 36/36 lulus (16 regresi foundation, 20 tes Tahap 2). Tes meliputi movement rules, stamina, dodge, buffer/coyote, crouch cap, interaction reset, layout tiga level, ledge detection, dan adapter interaksi menggunakan body mock.
- `npm run check`: 37 file JavaScript, 93 referensi modul/aset lokal lulus.
- HTTP preview dan web deploy: lihat hasil pemeriksaan paket/HTTP di DEPLOY-CHECK-v0.2.txt.
- Tes browser dilakukan percobaan launch via Playwright + /usr/bin/chromium; gagal sebelum halaman dimuat karena executable /usr/lib/chromium/chromium tidak tersedia (exit 127). Tidak ada klaim screenshot atau full playthrough lulus.
- Build Vite belum diuji (dependensi instalasi tidak tersedia). Deploy statis memakai runtime Phaser vendor offline, bukan bundling Vite.
## Checklist acceptance manual (PENDING, bukan lulus)
1. Buka via HTTP; pilih Latihan Level 1; coba A/D, sprint dan pelepasan, coyote, lompat tap/hold, buffer sebelum mendarat. Pastikan semua jurang dapat dilalui.
2. Bandingkan tinggi collider crouch, pastikan tidak bisa berdiri di bawah platform, lalu coba dodge dan stamina.
3. Dekati peti di lantai pertama, E, dorong/tarik, E lepas dan melompati peti. Ulang setelah restart.
4. Naiki tangga pertama dekat platform; turun dari sisi tangga; uji ledge saat jatuh pada tepi dan drop tanpa tersangkut.
5. Masuk/keluar persembunyian, tabrak hantu saat hide/dodge dan setelah efek habis; health dan knockback; respawn checkpoint, reset level, lanjutkan campaign.
6. Uji semua level, goal/ending, save slot, editor, shop, mode practice, pause dan restart.
7. HP landscape: tekan dua tombol sekaligus, lepas dari luar tombol, pause/resume, rotate, ganti level; cek keterbacaan UI. Portrait hanya fallback FIT.
8. Publikasi: upload web ZIP ke host statis (mis. itch.io HTML), browser desktop/mobile; konsol tidak boleh ada pageerror.
## Kesimpulan
Lulus pengujian logika, adapter mock, dan static check. Kualitas feel movement, collider aktual Arcade, visual, audio, kontrol sentuh asli, serta menyelesaikan tiga level masih memerlukan sesi QA browser langsung. Belum siap disebut rilis final, tetapi paket disiapkan untuk demo progress.

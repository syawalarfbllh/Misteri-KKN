# Changelog — v0.2.0 Core Gameplay Engine
## Ditambahkan
- MovementController terpisah, akselerasi/deselerasi, air control, coyote jump 100 ms, input buffer 125 ms, tinggi lompat variabel.
- Sprint 325 px/s, stamina 0–100, recovery, exhaustion threshold, crouch dengan collider pendek dan perlindungan bangun di bawah objek.
- Dodge 190 ms, cooldown 650 ms, biaya 24 stamina, kebal hit hantu saat dodge aktif. Knockback menjauh dari hantu, lock kontrol setelah hit, state respawn bersih.
- Tangga dengan input naik/turun; ledge grab saat turun dekat pijakan; aksi dorong/tarik peti terbatas segmen; persembunyian dengan proteksi sentuhan hantu.
- HUD stamina/state, prompt aksi, latihan kontekstual level 1, tombol sentuh multi-pointer; kamera look-ahead halus.
- Animasi state memakai sprite lama dan perubahan prosedural, hitbox terpisah dari visual.
- 20 tes baru, bersama 16 regresi v0.1. Schema save tetap 2, aset lama tidak diganti.
## Keputusan dan batasan
Layout training diturunkan dari geometri level lama agar kompatibel dengan save/ID item; peti berupa obstacle horizontal bukan simulasi rigid body; persembunyian bukan sistem persepsi penuh, noise 0–1 baru sinyal untuk AI berikutnya. Animasi khusus menggunakan pose dan transformasi lama, bukan sprite sheet baru. Kontrol sentuh tersedia sebagai implementasi, belum terverifikasi perangkat asli. Tutorial opsional dan tidak mengunci jalan. AI patrol, konten cerita dan peta lama dipertahankan. Tahap 3+ belum dilaksanakan. Baca laporan pengujian.
Backup v0.1 asli dipertahankan di Library, salinan lokal di direktori baseline, SHA256 bb75c582058ca75d723945158d8f65da005ffdd4363f567f8cc101aaa7cc2168 (tidak diubah).

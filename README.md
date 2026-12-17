# Misteri KKN · Gema Senja

**Pemrograman Game · Tahap 9 · v0.9.1 · 17 Desember 2026**

[Unduh game Windows](https://github.com/syawalarfbllh/Misteri-KKN/archive/refs/heads/windows-v0.9.1.zip) · [Paket web](https://github.com/syawalarfbllh/Misteri-KKN/archive/refs/heads/web-v0.9.1.zip) · [Kode sumber](https://github.com/syawalarfbllh/Misteri-KKN/archive/refs/heads/v0.9.1.zip) · [Semua versi](docs/RIWAYAT.md)

![Empat pilihan di layar utama Desa Alas Keramat](docs/pratinjau/v0.9.1/utama.png)

> “Naya, ke rumah tua sendirian.”

Naya mengenali suara Rangga dari radio. Namun saat pesan itu terdengar, radio Rangga masih di dalam tas. Mengapa ada **enam suara** di radio padahal regu KKN hanya beranggotakan lima orang?

## Baru pertama kali main?

1. [Unduh ZIP Windows](https://github.com/syawalarfbllh/Misteri-KKN/archive/refs/heads/windows-v0.9.1.zip). Klik kanan lalu pilih **Ekstrak Semua**. Buka **index.html** di Edge atau Chrome. Biarkan folder **media** di sebelahnya.
2. Pilih **Mulai cerita**. Setelah prolog, pilih **Masuk desa**. Tahan **D** atau **→** sebentar sampai perintah bicara muncul di atas Rangga.
3. Tekan **E** atau klik perintah itu. Pilih satu bekal dari Dimas. Ikuti panah ke radio gardu dan lompati peti dengan **D + Spasi**. Waktu yang tersisa terlihat di panel misi.
4. Kalau bingung, klik **Misi** atau tekan **J**. Untuk berhenti, pilih **Jeda → Simpan dan keluar**. Saat kembali ke slot yang sama, tombol pertama menjadi **Lanjutkan cerita**.

![Misi pertama, arah tujuan, kesehatan dan petunjuk berjalan](docs/pratinjau/v0.9.1/misi.png)

**Jika tautan ZIP gagal**, buka [cabang Windows](https://github.com/syawalarfbllh/Misteri-KKN/tree/windows-v0.9.1) dan pilih **Code → Download ZIP**. Di paket sumber, game luring ada di `windows/index.html`.

**Di HP**, buka [versi web yang disajikan lewat server](docs/ANTARMUKA-v0.9.1.md#menjalankan-game), putar layar mendatar dan pilih layar penuh. Gunakan **▶** untuk mendekati Dimas, lalu ketuk **AKSI** atau teks interaksi di atas karakter. Jika browser membatasi layar penuh, game menawarkan mode fokus.

## Di mana letak fiturnya?

| Kebutuhan | Tempatnya |
| --- | --- |
| Ganti slot atau mulai lagi | **Pilihan bermain → Pilih simpanan**. Gunakan slot kosong untuk mempertahankan cerita yang sedang berjalan. |
| Berlatih dan melihat koleksi | **Pilihan bermain** memuat latihan level, latihan boss, Jejak Pulang, toko pakaian dan editor di desktop. |
| Belajar saat bermain | **Jeda → Cara bermain**. Pilih Mulai, Bergerak, Bekal atau Bahaya. Waktu misi berhenti selama jeda. |
| Mempermudah permainan | **Pengaturan → Kesulitan**. Pilih Mudah untuk lima nyawa dan hantu yang lebih lambat. |
| Menyesuaikan kontrol, efek dan cuaca | **Pengaturan → Tampilan dan kontrol** atau tekan **O** saat di menu atau jeda. |
| Mengecek musik | Setelah interaksi pertama, pilih **Pengaturan → Musik dan suara → Uji Musik**. |
| Mengecek kondisi Rangga | Klik **Status** atau tekan **B** untuk melihat kewarasan, kutukan, koleksi dan skor. |

## Kontrol bawaan di laptop

| Aksi | Tombol |
| --- | --- |
| Jalan, naik, turun dan menunduk | A / D atau ← / →, W / S atau ↑ / ↓ |
| Lompat, lari, hindar | Spasi, Shift, Q |
| Interaksi, misi, bukti | E, J, K |
| Peta, tas, pakai bekal cepat | Tab, I, X |
| Senter, umpan | L, C |
| Jeda, suara, layar penuh | Esc atau P, M, F saat tombol layar penuh tersedia |
| Pilih menu, buka, kembali | ↑ / ↓, Enter, Esc |

Progres disimpan di browser. Gunakan browser, alamat atau lokasi berkas yang sama untuk melanjutkan. Simpanan di laptop dan HP tidak tersinkron otomatis.

## Untuk dosen dan pengembang

- [Lihat demo, perubahan antarmuka, hasil uji dan keterbatasan](docs/ANTARMUKA-v0.9.1.md) atau [bandingkan v0.9 dengan v0.9.1](https://github.com/syawalarfbllh/Misteri-KKN/compare/v0.9...v0.9.1).
- Jalankan `npm run play` di akar sumber dengan Node.js 24, lalu buka [localhost](http://127.0.0.1:3000/).
- Periksa [aturan petunjuk](src/ui/MovementHUD.js), [HUD](src/ui/FieldHUD.js), [pengujian navigasi](scripts/qa/navigasi.cjs) dan [pengujian area ketuk](scripts/qa/sentuh.cjs).
- Baca [Gema Senja](docs/TAHAP-9.md), [Jejak Pulang](docs/TAHAP-8.md) dan [kredit aset](ASSET-CREDITS.md) untuk memahami versi sebelumnya.

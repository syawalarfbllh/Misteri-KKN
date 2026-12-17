# 🎮 Misteri KKN (2D Horror Adventure Platformer)

Game 2D horror adventure platformer bertema KKN (Kuliah Kerja Nyata) di desa terpencil Indonesia. Dikembangkan menggunakan **Phaser 3** dan bundler modern **Vite**, siap untuk di-deploy ke web maupun di-packaging menjadi **APK Android** (menggunakan Capacitor).

---

## 📁 Struktur Direktori Project

```text
KKN/
├── .gitignore              # Mengabaikan node_modules, dist, dan file log
├── index.html              # Entry point HTML dengan viewport landscape mobile-ready
├── package.json            # Daftar dependensi & script (Phaser 3, Vite)
├── vite.config.js          # Konfigurasi Vite (base path relatif untuk hybrid mobile)
├── README.md               # Dokumentasi project & panduan tim
└── src/
    ├── main.js             # Inisialisasi game instance Phaser
    ├── config.js           # Konfigurasi game (resolusi 960x540 landscape, Arcade physics)
    ├── scenes/
    │   ├── BootScene.js    # Preload & pembuatan tekstur placeholder procedural
    │   └── GameScene.js    # Arena level, platform statis, lubang (pit), dan kamera dinamis
    └── entities/
        └── Player.js       # Class modular karakter mahasiswa KKN (gerak, lompat, respawn)
```

---

## 🕹️ Kontrol Permainan (Prototype)

| Aksi | Tombol Keyboard |
|---|---|
| **Gerak Kiri** | `A` atau Tombol Panah Kiri (`←`) |
| **Gerak Kanan** | `D` atau Tombol Panah Kanan (`→`) |
| **Lompat** | `W`, `Spasi`, atau Tombol Panah Atas (`↑`) |

*Catatan: Mekanik lompatan dilengkapi fitur variable jump (seperti Mario Bros); semakin lama tombol ditekan, semakin tinggi lompatannya.*

---

## 🚀 Cara Menjalankan Game Secara Lokal

1. Pastikan dependensi sudah terinstal:
   ```bash
   npm install
   ```

2. Jalankan development server lokal:
   ```bash
   npm run dev
   ```

3. Buka URL yang muncul di terminal (biasanya `http://localhost:3000` atau port yang ditentukan) di Google Chrome / Edge / browser pilihanmu.

4. Untuk membuat build siap produksi:
   ```bash
   npm run build
   ```
   Hasil build akan tersimpan di folder `dist/`.

---

## 👥 Panduan Kolaborasi Tim via GitHub (2 Laptop)

Agar project dapat dikerjakan bersama teman tanpa konflik:

### 1. Inisialisasi & Push Perdana (Laptop 1)
```bash
git init
git add .
git commit -m "feat: inisialisasi fondasi dasar phaser 3 misteri kkn"
git branch -M main
git remote add origin <URL_REPOSITORY_GITHUB_KAMU>
git push -u origin main
```

### 2. Setup di Laptop Teman (Laptop 2)
```bash
git clone <URL_REPOSITORY_GITHUB_KAMU>
cd KKN
npm install
npm run dev
```

### 3. Alur Kerja Sehari-hari (Best Practices)
- **Tarik perubahan terbaru sebelum mulai coding:**
  ```bash
  git pull origin main
  ```
- **Buat branch fitur saat menambah fitur baru:**
  ```bash
  git checkout -b fitur-musuh-pocong
  # Kerjakan kode...
  git add .
  git commit -m "feat: menambahkan rintangan pocong"
  git push origin fitur-musuh-pocong
  ```
- Buat **Pull Request (PR)** di GitHub untuk di-review bersama sebelum di-merge ke `main`.

---

## 📱 Persiapan Menuju APK Android (Capacitor)

Struktur project ini sudah dirancang kompatibel 100% dengan Capacitor:
- Viewport pada `index.html` sudah mobile-friendly (fullscreen, no zoom, safe-area).
- `vite.config.js` menggunakan `base: './'` sehingga semua aset ter-load dengan path relatif di WebView Android.
- Ketika siap melakukan packaging APK nantinya, langkah yang dilakukan cukup:
  ```bash
  npm install @capacitor/core @capacitor/cli @capacitor/android
  npx cap init "Misteri KKN" "com.misterikkn.game" --web-dir dist
  npm run build
  npx cap add android
  npx cap copy
  npx cap open android
  ```


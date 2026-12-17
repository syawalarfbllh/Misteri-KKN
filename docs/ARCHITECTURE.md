# Technical design — Foundation v0.1.0

## Prinsip

Phaser 3.90 + Arcade Physics dan JavaScript ESM dipertahankan agar integrasi aset dan game lama tetap ekonomis. Refactor dilakukan bertahap, bukan rewrite menyeluruh sebelum vertical slice. World renderer lama diekstrak dari GameScene; state dan persistence dipisahkan dari Phaser. Desain data-driven: map lama di `config/levels.js`; validator menjaga struktur konfigurasi. Framework tidak digunakan dalam core, sehingga core dapat diuji menggunakan Node Test Runner.

```text
src/
  core/
    GameRules.js      versi, mode, ID level/slot, batas dunia
    EventBus.js       event per sesi, subscription dan teardown
    WorldState.js     state serializable dan validasi snapshot
    GameSession.js    lifecycle campaign/practice/editor
    Storage.js        adapter storage + fallback memori
    DebugTrace.js     ring buffer event (opt-in / editor)
  systems/
    SaveRepository.js schema v2, slot, migration, persist
  world/
    WorldGeometry.js  renderer + collider dunia legacy
  data/
    LevelValidator.js validasi struktur data level
  config/             konfigurasi level dan balancing
  entities/           Player dan Ghost legacy
  scenes/             Phaser scene + gameplay adapter
  editor/             sandbox override dan export/import
  utils/              rating, audio, difficulty, skin
scripts/              local preview server dan checker
vendor/               Phaser 3.90 ESM + lisensi MIT
```

## Lifecycle dan arus data

```text
Title (active slot) / Level Select / Editor
       | level, mode, slot, resume
       v
GameScene.init -> GameSession -> WorldState
       |                       |
       | create / restore      | collect, checkpoint, defeat, reset
       v                       v
Phaser objects + WorldGeometry EventBus -> DebugTrace
       | sync vitals + save/complete
       v
SaveRepository -> SafeStorage -> localStorage atau memori
```

Mode dan izin dikunci di GameSession. Mode editor membaca override, dua mode resmi hanya menggunakan konfigurasi dari source. `GameScene` menerapkan restore ke objek nyata: disable collectible yang sudah diambil, disable hantu yang disapu, aktifkan bendera, respawn. Level selesai hanya diproses sekali per sesi; campaign maju ke level berikut, slot campaign terakhir dihapus saat cerita selesai; replay hasil campaign masuk practice. Editor selalu keluar ke LevelEditorScene.

## Save schema 2

Contoh data `kkn_save_slot_v2_1`:

```json
{
  "schema": 2, "level": 1, "levelStartScore": 0, "score": 110,
  "lives": 2, "deaths": 1, "checkpoint": 0,
  "coins": [0, 1], "jamus": [0], "ghosts": [1], "checkpoints": [0],
  "completed": [], "savedAt": 1797422400000, "migrated": false
}
```

ID objek adalah indeks stabil dalam konfigurasi resmi. Untuk perubahan struktur map tahap 3, schema/save compatibility harus direvisi; jangan reuse indeks yang telah berubah tanpa migrasi. `levelStartScore` membedakan skor carry-over dan skor level aktif. `checkpoint` adalah indeks titik terakhir yang disentuh. Array menyimpan ID unik. Nyawa disesuaikan dengan preset difficulty yang sedang berlaku. `savedAt` metadata waktu. Snapshot diambil saat mulai level, checkpoint, keluar melalui menu, restart, hit yang tidak mematikan, dan setelah respawn jatuh. Save bukan autosave tiap frame atau saat tab ditutup paksa. WorldState tidak menyimpan instance Phaser, tween, velocity, combo, aura, dan posisi patroli.

Rating dan skin masih global dari format lama. Migrasi legacy: pertahankan level/daftar selesai, reset skor ambigu, simpan data v1 utuh di key lama. Tidak ada backend atau cloud sync.

## Kontrak ke tahap berikut

- Tahap 2: pisahkan PlayerController dari visual/physics adapter; implement movement state dan tuning; test coyote, jump buffer, sprint/crouch/climb/dodge secara independen. Pertahankan kontrak sesi.
- Tahap 3: WorldManager/AreaManager; ID string yang stabil, transit area, spawn point, dan persistence area; migrasi schema untuk state lokasi.
- Tahap 4: AI FSM, perception, dan horror director menerima event dan waktu simulasi; bukan localStorage langsung.
- Tahap 5–8: quest, NPC, loop, evidence dan ending menggunakan serializable state; eksplisit bedakan loop-local dengan persistent memory. Jangan menggabungkan semua ke GameScene.
- Tahap 9: UI dan audiovisual menggunakan read-only snapshots dan events.

GameScene masih mengelola HUD, collectibles, collision callback, life dan alur kemenangan. Refactor lanjut pada fase sesuai roadmap. Validasi data bersifat struktur dan koordinat, bukan pembuktian bahwa setiap lompatan dapat dicapai. Debug trace lokal tidak mengubah state game.

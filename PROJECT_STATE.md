# PROJECT_STATE — IQ Robotik Park (game edukasi robotik)

Terakhir diperbarui: 14 Des 2026 · Versi: v0.3 (hub + Bengkel Garis + Lab Listrik + watermark IQROBOTIC)

## Lokasi
- Game baru (artifact, privat): https://claude.ai/artifact/XBdQcmR8yAxAd7qMLiWbWr (slug f46e08c2-e3eb-4e42-a3cd-303ae5ab5d83)
- Source code terbaru: dokumen Project `iqpark/index.html` (satu file HTML, tanpa library eksternal selain Google Fonts)
- Game lama (referensi, publik, tidak diubah): https://claude.ai/artifact/8H7j21WuJnM5nhjq5PA71w ("Jalur Garis robot")

## Perubahan v0.3 (14 Des 2026)
- Bangunan plaza disesuaikan dengan kurikulum 12 level di iqrobotic.my.id/level, masing-masing berpapan "LV n":
  BENGKEL GARIS (LV 5, buka), LAB LISTRIK (LV 2, buka), STUDIO LOGIKA (LV 4, dibangun), ROBOT CERDAS (LV 7, dibangun).
- Patung plaza diganti maskot IQ biru (gaya maskot website). Maskot yang sama menjadi mentor berekspresi di Lab Listrik (idle/senang/khawatir/berpikir).
- Watermark "IQROBOTIC" tampil tetap di pojok kanan bawah semua layar, juga digambar di kanvas lintasan dan papan rangkai.
- Game ke-2 **Lab Listrik**: papan pin 7×4, komponen dipasang di celah antar-pin (seret atau ketuk laci → ketuk celah). Listrik disimulasikan dengan analisis simpul (hukum Ohm + Kirchhoff, LED Vf 2 V + 15 Ω, lampu 60 Ω, motor 30 Ω, baterai 0,5 Ω internal). Arus terlihat sebagai titik kuning bergerak (+ → −). Ketuk komponen = alat ukur V/mA + tombol Balik/Lepas/ON-OFF/Ganti.
  1 Lampu Pertama (rangkaian tertutup) · 2 Saklar · 3 LED Aman (9 V, pilih 100/330/1k Ω; 100 Ω → LED putus 61 mA, 1k → redup 7 mA, 330 → 20 mA lulus) · 4 Dua Lampu (seri redup 25 mA → harus paralel) · 5 Roda Robot (6 V, motor + saklar + LED indikator + 220 Ω; motor harus berputar maju).
  Bintang: −1 jika LED putus/korsleting, −1 jika kabel melebihi batas (par). Total bintang plaza 27 (12 + 15).
- Semua 5 tantangan diuji otomatis lewat hook `window.__LAB` dan lulus; korsleting, LED terbalik, dan seri vs paralel memicu pesan mentor yang tepat. Tidak ada error konsol. Tap-to-place diuji di layar 390 px.

## GitHub
- Pengguna memilih menyimpan setiap perubahan ke GitHub lewat **browser bawaan** (login manual; formulir login otomatis tidak tersedia di komputer ini). Rencana repo: privat `iq-robotik-park`, isi: index.html, PROJECT_STATE.md, README.md.
- Status 14 Des: menunggu pengguna login GitHub di browser bawaan. Alternatif yang lebih andal: hubungkan GitHub di pengaturan claude.ai.

## Konsep
"Game dalam game" ala Roblox: pemain menjalankan avatar robot di plaza **IQ Robotik Park**. Tiap bangunan = satu mini-game.
- Lihat daftar bangunan v0.3 di atas.

Arah visual: bengkel/workshop nyata. Plaza ubin, meja rakit hijau (cutting mat), papan kayu lapis, pita masking kuning untuk pilihan level, pintu rolling (shutter) sebagai transisi, stempel "LULUS" untuk kemenangan. Font: Bungee (papan nama), Kalam (catatan tangan), Nunito (isi). Warna: oranye IQ #ff5a1f, kuning pita #ffd23f, tinta #1b1a17, PCB #1f6b4a.
Tidak ada emoji sebagai aset, tidak ada gradient ungu, tidak ada confetti, dan tidak ada kuis pilihan ganda.

## Gameplay Bengkel Garis (4 level, mekanik bertambah)
Tahap: RAKIT → (KALIBRASI) → PROGRAM → UJI
1. **Oval Pertama**: rakit robot dengan seret-lepas (papan otak, baterai, 2 motor, 2 roda yang butuh motor dulu, roda bebas, 2 sensor IR). Kabel teranimasi saat robot dinyalakan. Program = tenaga roda kiri/kanan (-100..100) untuk tiap keadaan sensor, dengan gambar posisi garis dan pratinjau lintasan gerak.
2. **Lantai Kayu**: lantai gelap. Ambang 50 membuat lantai terbaca sebagai garis. Pemain menyeret robot, membaca angka sensor, lalu menyetel ambang (valid kira-kira 11–37).
3. **Siku 90°**: pasang sensor ke-3 (tabel jadi 8 keadaan); tikungan siku melatih putar di tempat (satu roda mundur).
4. **Sirkuit Juara**: tikungan jepit membuat ○○○. Tanpa "Ingatan" (ulangi belokan terakhir) robot **selalu gagal**; dengan ingatan lulus. Ingatan hanya bisa dipakai dengan 3 sensor (pada 2 sensor ○○ ambigu).

Umpan balik gagal: menyebut keadaan sensor saat robot keluar + diagnosis (arah belok terbalik, belok kurang tajam, lantai terbaca garis, robot diam/berputar), tombol "Perbaiki aturan ini" langsung menyorot baris aturan.
Bintang: berdasar waktu satu putaran (L1 9,5/13,5 dtk; L2 10/14,5; L3 11,5/16,5; L4 14/20 untuk 3★/2★).
Suara: disintesis WebAudio (snap komponen, boot, dengung motor mengikuti kecepatan, menang/gagal, shutter). Bisa dimatikan.
Simpan progres: localStorage key `iqr-park-v1`.

## Hasil uji (headless Chrome, Playwright)
- Simulasi: semua level bisa diselesaikan dengan aturan yang masuk akal. L1 at 240 = 8,2 dtk (3★). L2 gagal di ambang 50, lulus di 25. L3 lulus 3 sensor @140/200. L4 tanpa ingatan gagal (4/4), dengan ingatan lulus pada 120–240.
- UI end-to-end diuji: jalan di plaza → masuk bengkel, seret-lepas, rakit lewat ketukan, nyalakan, program, uji gagal + diagnosis, uji menang + stempel + buka level 2, kalibrasi salah lalu benar. Tidak ada error konsol.
- Layout dicek di 1366×800 dan 390×844 (potret HP).
- Belum diuji: perangkat sentuh sungguhan, Safari iOS, performa di HP murah, suara di perangkat nyata. Google Fonts diblokir di lingkungan uji, jadi screenshot memakai font cadangan.

## Skor rubrik (penilaian internal, jujur)
v0.2: 75/100. v0.3: Edukasi 18/20 · Gameplay 16/20 · Art 12/15 · Animasi 11/15 · UI/UX 8/10 · Progresi 8/10 · Suara 3/5 · Teknis 4/5 = **80/100**. Belum mencapai target 85.
Kekurangan utama: mentor baru ada di Lab Listrik (belum di Bengkel Garis); papan rangkai kecil di HP potret; belum diuji di perangkat nyata; papan sirkuit belum bisa dioperasikan dengan keyboard.

## Bug/known issues
- Tab tahap (RAKIT/PROGRAM/UJI) masih berbentuk tab biasa; bisa diganti panel fisik.
- Pada layar HP, hasil uji ada di bawah dan harus discroll (sudah ada auto-scroll).
- Hook uji `window.__IQR` masih ada (tidak berbahaya, bisa dihapus saat rilis).

## Langkah berikutnya (prioritas)
1. Mentor NPC di bengkel (mis. "Pak Tono" atau robot kecil) yang memandu langkah pertama lewat aksi, bukan teks panjang.
2. Mode tantangan bebas + papan juara lokal per lintasan; replay ghost terbaik.
3. Game ke-3: Studio Logika (Level 4: logika & sensor) atau Robot Cerdas (Level 7).
4. Persiapan Play Store: bundel font lokal (tanpa internet), bungkus dengan Capacitor (Android), orientasi lanskap, ikon & splash, simpan progres di Preferences, uji di HP Android murah, kebijakan privasi (tanpa data pribadi), rating usia anak (Families policy).
5. Sinkronkan nama komponen dengan isi kit IQ Robot Kit sebenarnya.

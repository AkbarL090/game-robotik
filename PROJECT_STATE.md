# PROJECT_STATE — IQ Robotik Park (game edukasi robotik)

Terakhir diperbarui: 2 Jan 2027 · Versi: v1.5 uji coba (petunjuk berbayar nilai)

## Perubahan v1.5 (2 Jan 2027, permintaan pemilik: anak yang kesulitan diberi petunjuk, dibayar dengan nilainya)
- **Petunjuk** (`src/29-petunjuk.js`): tombol di bawah pemandu pada semua misi Level 1-6 kecuali misi Evaluasi. Dua tingkat per bagian misi: Petunjuk (-5 nilai), lalu Cara lengkap (-10 nilai). Pertanyaan pilihan ganda hanya punya Petunjuk. Harga ada di `HRG`.
- Potongan hanya untuk misi itu. Nilai lulus tidak turun di bawah 60; bintang dan XP tidak berkurang. Yang sudah dibeli tetap terbuka sampai misinya lulus (`S.hp`), lalu direset, jadi mengulang tanpa petunjuk bisa mendapat nilai penuh (yang disimpan nilai terbaik).
- **Petunjuk keselamatan GRATIS** (`gr`): listrik rumah, tempat terbang drone, password dan rahasia di foto.
- Setelah 3 kali gagal, tombolnya menjadi "Butuh petunjuk?" dan bergoyang.
- Isi petunjuk dihitung dari soal yang sedang tampil (`PTK[game][misi]()`), termasuk rute Level 1 (dicari otomatis) dan gambar rangkaian Level 2. Kalau mengubah misi, sesuaikan juga PTK-nya; uji dengan `__IQR.ptk()`.
- Jumlah petunjuk dikirim ke guru sebagai angka ketiga di `det` (`nilai.gagal.petunjuk`), tampil di rincian siswa dan Excel. Aturan Firestore tidak berubah.
- Uji: Level 3-6 dimainkan sampai tamat sambil membaca semua petunjuk; Level 1-2 diselesaikan dengan mengikuti petunjuknya; 1366x768 dan 390x844. Belum: suara untuk petunjuk (teks saja), HP sungguhan, anak-anak sungguhan. Angka 5 dan 10 adalah usulan Claude.

## Perubahan v1.4 (1 Jan 2027, disetujui pemilik: admin yang mendaftarkan guru)
- **Ruang Guru** = `guru.html` (berdiri sendiri, tidak ikut build.py): https://akbarl090.github.io/game-robotik/guru.html . Guru masuk dengan akun Google yang sudah didaftarkan admin. Isi: buku nilai per siswa per level, misi yang paling sering gagal, rincian siswa, unduh Excel, isi nama siswa, tutup/buka kelas, keluarkan siswa, panduan mengajar per pertemuan modul. Tombol "Lihat contoh kelas" jalan tanpa login.
- **Admin** (tab Admin di halaman yang sama): daftarkan sekolah (kode 2-8 huruf/angka) -> daftarkan guru (email Google) -> salin undangan. Sekolah atau guru bisa dihentikan; kelas sekolah yang dihentikan tidak menerima nilai baru. Ini dasar langganan sekolah nanti.
- **Pengurus (v1.4.1, permintaan pemilik):** peran di bawah admin untuk kawan yang mengurus web. Admin mengangkat lewat tab Admin > Pengurus (email Google + nama), lalu Salin undangan. Pengurus bisa menambah, menghentikan, dan mengaktifkan sekolah serta guru. TIDAK bisa melihat nilai siswa, mengubah kelas guru, atau mengangkat/menghentikan pengurus. Admin bisa menghentikan pengurus kapan saja. Data: `pengurus/{email}` {nama, aktif, t}.
- **Menambah admin:** hanya lewat konsol Firebase > Firestore > koleksi `admin` > Add document, ID = email Google huruf kecil. Jangan menulis email admin di repo publik.
- **Kode kelas resmi** `SEKOLAH-KELAS` (mis. SDMP-5A), dibuat guru. Siswa mengisi kode + **nomor absen** di PAPAN PERINGKAT game. Kode yang tidak terdaftar ditolak.
- **Nama asli siswa tidak pernah dikirim ke server.** Nama yang diisi guru hanya tersimpan di peramban guru itu; pindah laptop berarti mengisi lagi. Server hanya menyimpan nomor absen, nama robot, XP, nilai, dan jumlah gagal.
- Data Firestore: `admin/{email}`, `guru/{email}` {nama, sekolah, aktif, t}, `sekolah/{KODE}` {nama, aktif, t}, `kelas/{KODE}` {nama, g, aktif, t}, `kelas/{KODE}/rapor/{uid}` {absen, robot, xp, det, t}; `players/{uid}` tetap papan peringkat publik. Format `det`: `level:nilai.gagal,nilai.gagal;...`.
- Aturan `firestore.rules` SUDAH diterbitkan ke proyek iq-robotik-park (terakhir 1 Jan 2027 23:24, termasuk pengurus). Login Google dinyalakan; domain `akbarl090.github.io` diizinkan. Mengubah aturan: edit berkas, uji di emulator, tempel di konsol > Rules > Publish.
- `26-nilai.js` mencatat jumlah gagal per misi di `S.gg`. Tab KEMAJUAN di game dihapus (pindah ke Ruang Guru).
- Uji: di Firebase asli, permintaan tanpa login dan siswa tanpa kode resmi ditolak, login Google aktif (1 Jan 2027). 84 uji aturan dan alur penuh admin -> guru -> siswa -> nilai di emulator, tanpa error. Excel dibuka di LibreOffice. Level 1-6 dimainkan ulang otomatis. Login Google asli, pendaftaran sekolah, dan pendaftaran guru sudah dicoba pemilik (1 Jan 2027). **Belum:** HP sungguhan, Safari, kelas sungguhan.
- Panduan mengajar Level 1-2 belum dikaitkan ke pertemuan karena modulnya belum ada.

## Perubahan v1.3 (1 Jan 2027, permintaan pemilik)
- **Level 6 dibuat ulang: ROBOT CERDAS** (id tetap `lf`, file 73a-cerdas.js misi 1-5, 73b-cerdas.js misi 6-9) sesuai "Modul IQ Robotik Level 6" + "Modul Praktikum Level 6" (16 pertemuan). Menggantikan Bengkel Garis. 9 misi:
  1 Jalur IoT (P1) · 2 Simulator Arduino (P2-3, termasuk Cari 4 Kesalahan) · 3 Papan Listrik Aman (P4-5, 6 kabel + multimeter) · 4 Lampu IoT (P6-7, relay, Blynk, timer) · 5 Rumah Pintar (P8, batas 300/400, password, rahasia di foto) · 6 Robot Ping IoT (P9-10, V0-V6, pengaman 3 detik, manual/otomatis) · 7 Lomba Line Follower (P11-13, rubrik 30/30/20/20) · 8 Robot Humanoid (P14-15) · 9 Evaluasi 4 pos (P16).
- **Keselamatan 220 V:** di game, siswa hanya memegang papan tanpa tegangan; yang menyambung dan menyalakan selalu instruktur. Jangan ubah pesan ini.
- Line follower memakai simulasi fisika sederhana yang meniru program modul (ikut garis, persimpangan(), putar()). Angka modul 130 / lamaTengah 600 stabil; 170-180 butuh sekitar 300. Cek tabelnya lewat `__CERDAS.sim(rute,cepat,lamaTengah)`.
- Nama Level 7 (terkunci) diganti dari "Robot Cerdas" menjadi **Lab AI** supaya tidak kembar.
- Bengkel Garis lama (30-lf.js) dilepas dari permainan; masih ada di riwayat GitHub (commit 4a4799f). Kemajuan lama Level 6 dipindah ke `S.g.lfLama`; pemain mulai dari misi 1, XP tetap.
- **Suara Level 6 belum direkam** (server gratis ElevenLabs sedang penuh). Naskah 9 kalimat (332 kredit, sisa jatah 375) sudah siap: jalankan alat/daftar.py, berkas `lv6`. Sementara ini kalimat pembuka Level 6 tidak bersuara, kecuali misi 7; pujian dan ajakan tetap bersuara.
- Uji: 9 misi tamat otomatis di 1366x768 dan 390x844 tanpa error. Belum: HP sungguhan, kesulitan dengan siswa.

## Perubahan v1.2 (1 Jan 2027, permintaan pemilik)
- **Sasaran kelas:** Level 1-2 = TK & SD kelas 1; Level 3-6 = SD kelas 2-6 (`g.kls` di 20-hub.js; tampil di PETA GAME dan di depan gedung).
- **Level 4 dibuat ulang: MOBIL ROBOT** (id tetap `logic`, 50-logic.js) sesuai "Modul IQ Robotik Level 4" + "Modul Praktikum Level 4". 9 misi: Mobil Bata (P1), Saklar DPDT (P2-3), Lomba Mobil Switch (P4, rubrik 40/20/20/20), Blok & Driver (P5-6), Mobil Arduino (P7-8), Kartu Rute (P9), Mobil Ping (P10-13, TRIG 10 ECHO 9, rubrik 40/20/20/20), Kode Teks (P14-15), Evaluasi 4 pos (P16).
- **Level 5 dibuat ulang: DRONE & MOBIL** (id tetap `drone`, 72-drone.js misi 1-3, 72-mobil.js misi 4-9) sesuai "Modul IQ Robotik Level 5" + "Modul Praktikum Level 5". 9 misi: Kenal Drone, Kalibrasi & Remote, Terbang Aman, Traffic Light Lanjut, Running LED, Mobil Beroda, Mobil Kendali HP, Lomba Mobil Ping (rubrik 35/20/15/15/15), Evaluasi 3 pos.
- Kemajuan lama Level 4 dan 5 dipindah ke `S.g.logicLama` / `S.g.droneLama`; pemain mulai dari misi 1, XP tetap.
- **Suara pemandu = rekaman** (ElevenLabs, suara "Shofi", model eleven_v4), BUKAN lagi suara bawaan perangkat. 116 kalimat, 6 berkas di `suara/`, indeks di `src/24-suara.js`, pemutar di `src/25-pemain.js`. Kalimat tanpa rekaman memakai pujian/ajakan umum. Musik mengecil saat pemandu bicara.
  - **LISENSI:** paket gratis ElevenLabs = tidak boleh untuk tujuan komersial dan wajib mencantumkan elevenlabs.io (sudah tampil di layar nama dan PETA GAME). Sebelum dijual ke sekolah / Play Store berbayar: rekam ulang dengan paket berbayar.
  - Kuota Jan 2027 tersisa 375 dari 10.000 kredit (1 kredit per huruf).
  - Menambah rekaman (folder `alat/`, jalan di /home/claude/suara): `daftar.py` mengumpulkan kalimat -> rekam teksnya per berkas -> `potong.py <berkas> <hasil.json>` memotong lewat pengenalan suara lokal (faster-whisper) -> `periksa.py` mendengarkan ulang tiap potongan -> `pasang.py` menulis 24-suara.js -> `build.py`.
  - Jangan pernah menaruh kunci API di halaman. Nama siswa tidak dikirim ke ElevenLabs.
- Uji: Level 1-6 dimainkan sampai tamat otomatis tanpa error; Level 4 dan 5 di 1366x768 dan 390x844, tata letak 844x390 dan 820x1180; perpindahan data lama; sertifikat. Rekaman dicek dengan pengenalan suara. Belum: HP sungguhan, Safari, didengar guru, kesulitan dengan siswa.

## Perubahan v1.1 (1 Jan 2027, permintaan pemilik)
- **Level 7-12 DIKUNCI.** Gedung tetap terlihat bergembok. Membuka level: naikkan `BUKA` di `src/20-hub.js` (sekarang 6), lalu build. Kode ke-6 game itu utuh dan kemajuan lama pemain tidak dihapus; sertifikat lama Level 7-12 tetap bisa dibuka dari PETA GAME.
- **Nilai 0-100** (`src/26-nilai.js`), disimpan di `S.nl[game][misi]` sebagai nilai terbaik. 3 bintang 90-100, 2 bintang 75-89, 1 bintang 60-74, tiap gagal -3 tanpa turun rentang. Nilai level = rata-rata misinya. Predikat dari rubrik modul: Mahir >=85, Cukup >=70, di bawahnya Mulai berkembang (batas angkanya usulan Claude, belum disahkan pemilik). Permainan lama tanpa nilai dihitung dari bintang (90/75/60).
  Tampil di: kotak hasil, tab misi, papan nama gedung, PETA GAME, sertifikat. Sejak v1.4 dikirim ke guru kalau siswa bergabung dengan kode kelas.
- **Level 3 dibuat ulang: LAB ARDUINO** (id tetap `lampu`, file 73-lampu.js) sesuai dua dokumen pemilik "Modul IQ Robotik Level 3" dan "Modul Praktikum Level 3" (16 pertemuan). 9 misi:
  1 Bagian Robot (P1,4) · 2 LED Seri & Paralel (P2-3, breadboard dengan penghitung jalur) · 3 Rakit Robot (P5,7) · 4 Uji Motor (P6) · 5 Kode Resistor (P8) · 6 Running LED (P9-10, pin 2-9) · 7 Lomba Traffic Light (P11-13, 4 babak + juri, rubrik 40/15/15/15/15) · 8 Multimeter (P14-15) · 9 Evaluasi (P16, 10 soal acak dari 3 pos, lulus >=70).
  Kemajuan Level 3 versi lama dipindah ke `S.g.lampuLama`, pemain mulai lagi dari misi 1; XP tetap.
- Sertifikat akhir sekarang untuk Level 1 sampai 6 (kunci `akhir6`); saat 12 level dibuka kembali memakai `semua`.
- Aturan Firestore tidak berubah di versi ini (`prog` tetap cocok; L3 = "9/27").
- Uji: Level 1-6 dimainkan sampai tamat otomatis tanpa error; Level 3 di 1366x768 dan 390x844, tata letak 844x390 dan 820x1180. Belum diuji: HP sungguhan, Safari, kesulitan dengan siswa.
- Catatan: video promosi (claude/VIDEO_PROMO.md) menampilkan AI, lengan robot, dan pabrik yang kini terkunci.

## Lokasi
- Main (publik): https://akbarl090.github.io/game-robotik/ · Repo: https://github.com/AkbarL090/game-robotik
- Artifact (privat): https://claude.ai/artifact/XBdQcmR8yAxAd7qMLiWbWr (slug f46e08c2-e3eb-4e42-a3cd-303ae5ab5d83)
- **Kode sumber sekarang dipecah di folder `src/`**. JANGAN edit `index.html` langsung; ubah `src/`, lalu jalankan `python3 build.py`. Skrip itu berhenti kalau ada nama fungsi/variabel yang bentrok antar modul.
- File yang wajib ikut terbit: index.html, suara/*.mp3 (6 file), three-iqr.js (mesin 3D, 557 KB), font-*.woff2 (5 file). Tidak ada lagi ketergantungan ke Google Fonts.

## Keputusan pemilik (26 Des 2026)
- Total 12 game = 12 level kurikulum revisi Des 2026, satu game per level. **Semua game harus 2.5D atau 3D.**
- Sasaran: TK sampai SD (lihat v1.2). Perangkat: HP Android menengah ke atas, laptop/PC lab, tablet.
- Sertifikat tiap game tamat (12) + 1 sertifikat akhir. Penanda tangan: Mohd Iqbal, S.T., M.Kom (Pimpinan IQ Robotic). Status "sertifikat game saja", bukan sertifikat kelulusan kelas.
- **Nama lengkap siswa hanya disimpan di perangkat**, tidak dikirim ke server. Papan peringkat tetap memakai nama robot.
- Masa uji: gratis untuk semua. Setelah matang: akses dengan kode sekolah.
- Alat guru yang diminta: dasbor kemajuan per kelas, kode kelas resmi, panduan mengajar per game. Tidak perlu tes awal/akhir.
- Suara pemandu: rekaman ElevenLabs sejak v1.2 (sebelumnya suara bawaan perangkat).

## Peta 12 game (Level 1-6 buka: 46 misi, 138 bintang; Level 7-12 terkunci)
| Lv | Game | File | Isi tantangan |
|---|---|---|---|
| 1 | Kota Mini | 71-kota.js | balok, kartu arah, cari kartu salah, jembatan |
| 2 | Lab Listrik (2.5D) | 40-lab.js | rangkaian, saklar, LED aman, paralel, roda robot |
| 3 | Lab Arduino | 73-lampu.js | 9 misi sesuai Modul Level 3, lihat v1.1 di atas |
| 4 | Mobil Robot | 50-logic.js | 9 misi sesuai Modul Level 4, lihat v1.2 |
| 5 | Drone & Mobil | 72-drone.js, 72-mobil.js | 9 misi sesuai Modul Level 5, lihat v1.2 |
| 6 | Robot Cerdas | 73a-cerdas.js, 73b-cerdas.js | 9 misi sesuai Modul Level 6, lihat v1.3 |
| 7 | Lab AI (2.5D) | 70-ai.js | beri label, contoh keliru, contoh beragam, pilih sensor, tiga tempat sampah |
| 8 | Lengan Robot | 74-lengan.js | gigi & torsi, gerak servo, ambil & taruh, rekam gerak, beban berat |
| 9 | Kode Lanjut | 75-kode.js | ulangan, ulangan bersarang, interupsi, penjadwalan RTOS, mesin keadaan |
| 10 | Gudang AGV | 76-agv.js | odometri, PID, rute terpendek, dua AGV, jadwal + isi daya |
| 11 | Pabrik Pintar | 77-pabrik.js | logika PLC, waktu tunda, ambang kamera AI, K3, keseimbangan lini |
| 12 | Lab Profesor | 78-profesor.js | percobaan adil, fusi sensor, overfitting, SLAM, riset akhir + makalah |

## Perubahan v1.0 (26 Des 2026)
- Enam game baru: L3, L8, L9, L10, L11, L12, masing-masing 5 tantangan. Alat bersama ada di `28-alat.js` (`regGame`, penggeser, kode isian, grafik, waktu simulasi).
- Sertifikat akhir "ke-12 level" keluar setelah semua game tamat.
- Hadiah avatar baru: Hijau Jalan (L3), Roda Gigi (L8), Hijau Kode (L9), Radar (L10), Helm Proyek (L11), Topi Wisuda (L12).
- HP tegak: panggung permainan tetap terlihat di atas saat panel digulir (berlaku di semua game).
- **Firebase** (izin pemilik 26 Des 2026): batas XP 8000, bintang 180, kolom baru `prog` = "lulus/bintang" untuk 12 game. Diuji langsung: data benar 200; bintang berlebih, prog ngawur, nama panjang, dan data orang lain 403. Data uji sudah dihapus.
- **Tab KEMAJUAN** di Papan Juara: tabel kelas × 12 level untuk guru, memakai nama robot. Siapa pun yang tahu kode kelas bisa melihatnya.

## Hasil uji v1.0 (Chrome tanpa layar, otomatis)
- Ke-12 game dimainkan sampai tamat pada versi yang diterbitkan, tanpa error. Game baru lewat tombol, penggeser, dan ketukan asli. Drone lewat nilai tuas; Lab Listrik, sebagian Studio Logika dan Robot Cerdas lewat hook uji.
- Layar baru dicek di 390×844, 844×390, 820×1180, 1366×768.
- **Belum diuji**: HP/tablet sungguhan, Safari/iPad, suara pemandu, hasil cetak, dan anak-anak sungguhan (tingkat kesulitan L9–L12 adalah perkiraan).

## Perubahan v0.7 (26 Des 2026)
- **Perbaikan penting:** Bengkel Garis rusak di v0.4 sampai v0.6 (terbit 14–26 Des). Dua fungsi bernama sama (`renderProg`) membuat panel PROGRAM kosong, jadi pemain baru tidak bisa menamatkannya. Uji lama tidak menangkapnya karena memakai data yang sudah terisi. Pencegahan: build.py menolak nama bentrok, dan tiap game sekarang diuji dari nol.
- **Layar nama**: pemain mengisi nama lengkap sebelum main; satu perangkat bisa dipakai banyak siswa (GANTI PEMAIN), progres terpisah. Data pemain lama otomatis dipindah ke pemain pertama.
- **Sertifikat** PNG (simpan/cetak A4) otomatis saat game tamat; bisa dibuka lagi dari PETA GAME.
- **Plaza 3D** (three.js, gaya kartun bergaris tinta), 12 gedung, avatar 3D, NPC, drone patroli. PETA GAME untuk memilih game langsung.
- **Kota Mini** (5 tantangan): susun balok, ke sekolah, dua tujuan, cari kartu salah, jembatan + rumah.
- **Drone** (5 misi): arah putar baling-baling, melayang, empat arah, lima gerbang, kirim paket melawan angin dengan baterai. Kendali dua tuas sentuh atau keyboard (WASD + panah).
- Kualitas gambar 3D turun otomatis kalau perangkat lambat. Tanpa WebGL: Lab Listrik, Studio Logika, Bengkel Garis, Robot Cerdas tetap jalan lewat PETA GAME; Kota Mini dan Drone bertanda "Butuh 3D".
- Tata letak baru untuk HP mendatar (papan kiri, panel kanan).

## Hasil uji v0.7 (Chrome tanpa layar, otomatis)
- 6 game dimainkan sampai tamat dari pemain baru, sertifikat keluar, tidak ada error. Kota Mini dan Bengkel Garis lewat klik/geser asli; Drone lewat nilai tuas; Lab Listrik, sebagian Studio Logika dan Robot Cerdas lewat hook uji yang memanggil fungsi yang sama.
  Pengecualian: Robot Cerdas level 5 dicek lewat ketepatan (kilap+berat = 100%), tidak sampai layar menang.
- Layar dicek: 1366×768, 820×1180, 390×844, 844×390. Simpanan pemain lama terbaca. Mode tanpa 3D dicek.
- **Belum diuji**: HP/tablet sungguhan (kelancaran 3D, suara pemandu, tuas sentuh dua jari), Safari/iPad, hasil cetak di printer.

## Batas yang perlu diingat
- Skor papan peringkat dihitung di perangkat pemain, jadi masih bisa dicurangi oleh yang paham teknis. Validasi di server perlu paket Firebase berbayar.
- Nilai dan nomor absen dikirim dari perangkat siswa: siswa bisa salah mengisi nomor absen atau curang. Guru bisa mengeluarkan siswa yang salah masuk. Untuk latihan, bukan nilai rapor resmi.
- Satu perangkat bisa dipakai bergantian lewat GANTI PEMAIN; tiap pemain punya uid, kode kelas, dan rapor sendiri. Kemajuan TIDAK ikut pindah ke perangkat lain: siswa yang main di dua perangkat punya dua rapor dengan nomor absen sama.
- Tanpa WebGL hanya Lab Listrik yang jalan (dari level yang terbuka).

## Langkah berikutnya
1. Uji dengan siswa sungguhan di HP Android dan PC lab, catat tantangan yang macet.
2. Setelah Ruang Guru dicoba satu sekolah: kunci level berdasarkan kode sekolah (langganan).
3. Keputusan pemilik yang belum dijawab: alur cerita, buku komponen, kaitan ke IQ Robot Kit, lomba mingguan, tanggal target.
4. Pembungkusan Play Store.

---
# Riwayat

## Perubahan v0.6 (14 Des 2026)
- **Game ke-4 Robot Cerdas** (kurikulum Level 7, AI dasar): robot pemilah sampah belajar dari contoh dengan k-tetangga terdekat (k=3). Layar: ban berjalan + robot pemindai + tempat sampah, dan "PETA OTAK ROBOT" (2 sensor = 2 sumbu, contoh = titik berwarna, saat ujian garis ke 3 contoh terdekat).
  Barang: daun, sisa apel, kulit pisang (organik); botol, gelas, kantong (plastik); kaleng aluminium, paku, tutup botol (logam). Sensor: warna, kilap, berat, magnet, bentuk.
  1 Ajari Robot (beri label 6 contoh, lulus ≥80%) · 2 Contoh Keliru (3 label salah → 50%; harus diperbaiki, lulus ≥90%) · 3 Contoh Beragam (robot hanya kenal daun & botol → 90%; pilih 4 contoh beragam, lulus 100%) · 4 Pilih Sensor (plastik vs logam, 12 ujian, lulus ≥95%; jebakan: magnet+berat 92% karena kaleng aluminium tidak bermagnet) · 5 Tiga Tempat Sampah (label 9 + pilih sensor, lulus ≥85%).
  Semua angka diuji otomatis lewat `window.__AI` (acc, loo, label, feat). Bintang: 100% = 3, ≥90% = 2.
- Gedung ROBOT CERDAS kini buka. Total bintang 57 (12+15+15+15). Suku cadang baru "Biru Neon AI" (tamatkan Robot Cerdas). Tema musik baru "ai".
- **Papan peringkat online** (tombol PERINGKAT di plaza):
  - Firebase proyek **iq-robotik-park** (akun Google AkbarL), dibuat 14 Des 2026: Anonymous Auth aktif; Firestore Standard, lokasi asia-southeast2 (Jakarta), mode production; aturan keamanan di file `firestore.rules` (baca publik; tulis hanya dokumen milik sendiri; validasi nama ≤12, kode kelas `^[A-Z0-9]{2,8}-[A-Z0-9]{1,8}$`, XP ≤3000, bintang ≤57). Google Analytics, Gemini, dan Developer Program dimatikan.
  - Web app "IQ Robotik Park Web"; config di kode: apiKey AIzaSyDvIHkJXSzPpV3syW2wcd7hgL7Fl6hVf_w, projectId iq-robotik-park (kunci web Firebase memang publik; keamanan ada di rules).
  - Klien tanpa SDK (REST): identitytoolkit signUp → token; securetoken refresh; Firestore PATCH `players/{uid}` (name, kelas, sekolah=awalan kode, xp, lv, stars, ava, t). Sinkron otomatis setelah dapat XP, simpan garasi, dan masuk plaza.
  - Tab KELAS SAYA (masukkan kode kelas dari tutor, mis. SDMP-5A; urut XP; baris sendiri disorot; tombol hapus data) dan ANTAR-SEKOLAH (urut rata-rata XP per pemain; jumlah pemain & kelas).
  - Catatan: di dalam pratinjau claude.ai papan tidak bisa memuat (aturan keamanan pratinjau memblokir koneksi luar); berjalan di GitHub Pages dan nanti di aplikasi Play Store.
  - Belum ada: daftar kode kelas resmi (sekarang kode bebas asal formatnya benar), dasbor guru, validasi skor di server (perlu Cloud Functions / paket Blaze), filter kata kasar pada nama.

## Perubahan v0.5 (14 Des 2026)
- **Musik v0.4.1**: semua tema kunci mayor (I–V–vi–IV), tempo 112–136, bass memantul, tepuk tangan, melodi di tiap tempat (lebih pelan di Lab & Logika).
- **RPG offline** (tahap A dari dokumen IDE_LEADERBOARD_MULTIPLAYER_RPG.md):
  - XP: lulus tantangan pertama kali +40, +20 per bintang baru. Level: XP kumulatif 60·(L−1)·L (LV2=120, LV3=360, LV4=720, LV5=1200). Pemain lama dimigrasi otomatis dari bintang yang sudah ada.
  - Gelar mengikuti fase kurikulum: Perakit Pemula (1–2), Teknisi Dasar (3–4), Insinyur Muda (5–6), Ahli Robot (7–8), Profesor Robot (9+).
  - **Kartu pemain** di plaza (potret avatar, nama, LV, gelar, bar XP); ketuk untuk membuka **Garasi Avatar**.
  - **Garasi**: nama robot (maks 12 huruf/angka), 4 slot: Badan (6 warna), Kepala (Kotak/Bulat/Layar Lebar/Helm Balap), Antena (Bola LED/Baling-baling/Petir/Sensor Ganda), Penggerak (Rantai/Roda/Melayang). Terbuka dari LV, dari menamatkan game (Lab→Putih Lab & Petir, Logika→Sensor Ganda, Bengkel Garis→Helm Balap), atau 30 bintang (Melayang). Garasi terbuka otomatis setelah MULAI untuk pemain baru.
  - Saat lulus: tulisan "+XP" melayang; saat naik level / dapat suku cadang: layar "NAIK LEVEL n!" dengan suku cadang baru, partikel, dan tombol "Pakai di garasi".
  - Nama robot tampil di atas avatar di plaza.

## Perubahan v0.4 (14 Des 2026)
- **Layar pembuka**: judul huruf-per-huruf jatuh, maskot muncul, tombol MULAI (sekaligus membuka izin audio browser). Setelah MULAI, kamera menyapu dari tampilan seluruh plaza ke avatar.
- **Lobby lebih hidup**: 3 robot NPC berkeliaran dan sesekali memberi tips dalam balon kata; daun jatuh dari pohon; kupu-kupu; bayangan awan; cahaya hangat dan kilau di depan pintu yang buka; papan nama berpendar; debu langkah avatar; panah kuning di atas gedung misi berikutnya + panah di tepi layar jika gedung di luar layar; catatan "MISI BERIKUTNYA" kiri bawah (urutan: Lab Listrik → Studio Logika → Bengkel Garis).
- **Animasi masuk gedung**: avatar berjalan masuk pintu sambil memudar dan kamera zoom ke pintu, lalu pintu rolling. Saat kembali, avatar keluar dari pintu gedung itu.
- **Animasi masuk layar game**: bar atas jatuh, papan permainan memantul masuk, panel kayu meluncur, pita level jatuh berurutan, maskot meloncat.
- **Musik generatif** (WebAudio, tanpa file dan tanpa lagu berhak cipta), tema berbeda: plaza (riang, ada melodi), Bengkel Garis (cepat), Lab Listrik (tenang), Studio Logika (bip-bip). Tombol musik ♪ terpisah dari tombol efek suara. Musik meredup sesaat saat menang.
- **Partikel global** (kanvas #fx): bintang + cincin dari stempel LULUS; percikan + asap saat LED putus; percikan biru saat saklar; debu saat robot gagal; debu roda, bintang +1 saat ambil baterai, percikan saat menabrak di Studio Logika. Dimatikan otomatis jika perangkat meminta "reduced motion".
- **Game ke-3 Studio Logika** (kurikulum Level 4): pemrograman blok (Maju, Belok kiri/kanan, Ambil, Ulangi n, Selama belum sampai, Jika…selain itu dengan sensor: dinding di depan / jalan kanan terbuka / lantai ada baterai). Blok bisa bersarang; ketuk "+ taruh blok di sini" untuk memilih tempat. Robot gudang berjalan per petak, blok yang sedang jalan disorot, sinar sensor terlihat. Kecepatan 1×/2×/4×.
  1 Urutan (par 8) · 2 Ulangi (maks 8 blok, solusi 6) · 3 Sensor Jarak (2 ruang; program hafalan lulus Ruang A tapi menabrak di Ruang B) · 4 Ambil Baterai (2 ruang, dok menolak jika baterai tertinggal) · 5 Labirin (aturan tangan kanan, Jika bersarang, 2 ruang).
  Semua solusi diuji otomatis lewat `window.__LG.sim()` dan lulus di semua ruang. Bintang: ≤ par blok = 3, ≤ par+3 = 2.
- Total bintang plaza: 42 (12 + 15 + 15). Bangunan ROBOT CERDAS (LV 7) masih "segera".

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
- Repo: **https://github.com/AkbarL090/game-robotik** (PUBLIK sejak 14 Des 2026, branch main).
- Link main (GitHub Pages, otomatis ikut terbarui tiap commit ke main, jeda ±1 menit): **https://akbarl090.github.io/game-robotik/** Isi: index.html, PROJECT_STATE.md, README.md. Commit pertama 14 Des 2026 (v0.3).
- Cara simpan perubahan: lewat Chrome pengguna (ekstensi Claude in Chrome, sudah login sebagai AkbarL090) → buka github.com/AkbarL090/game-robotik/upload/main → unggah file dari workspace dengan alat file_upload → commit ke main. Tidak perlu menyalin isi file manual.

## Konsep
"Game dalam game" ala Roblox: pemain menjalankan avatar robot di plaza **IQ Robotik Park**. Tiap bangunan = satu mini-game.
- Lihat daftar bangunan v0.3 di atas.

Arah visual: bengkel/workshop nyata. Plaza ubin, meja rakit hijau (cutting mat), papan kayu lapis, pita masking kuning untuk pilihan level, pintu rolling (shutter) sebagai transisi, stempel "LULUS" untuk kemenangan. Font: Bungee (papan nama), Kalam (catatan tangan), Nunito (isi). Warna: oranye IQ #ff5a1f, kuning pita #ffd23f, tinta #1b1a17, PCB #1f6b4a.
Tidak ada emoji sebagai aset, tidak ada gradient ungu, tidak ada confetti, dan tidak ada kuis pilihan ganda.

## Gameplay Bengkel Garis, DILEPAS sejak v1.3 (4 level, mekanik bertambah)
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
v0.2: 75/100. v0.3: 80/100. v0.4: Edukasi 18/20 · Gameplay 17/20 · Art 13/15 · Animasi 13/15 · UI/UX 8/10 · Progresi 9/10 · Suara 4/5 · Teknis 4/5 = **86/100** (penilaian sendiri, belum diuji pemain sungguhan).
Kekurangan utama: mentor baru ada di Lab Listrik (belum di Bengkel Garis); papan rangkai kecil di HP potret; belum diuji di perangkat nyata; papan sirkuit belum bisa dioperasikan dengan keyboard.

## Bug/known issues
- Tab tahap (RAKIT/PROGRAM/UJI) masih berbentuk tab biasa; bisa diganti panel fisik.
- Pada layar HP, hasil uji ada di bawah dan harus discroll (sudah ada auto-scroll).
- Hook uji `window.__IQR` masih ada (tidak berbahaya, bisa dihapus saat rilis).

## Langkah berikutnya (prioritas)
1. Mentor NPC di bengkel (mis. "Pak Tono" atau robot kecil) yang memandu langkah pertama lewat aksi, bukan teks panjang.
2. Mode tantangan bebas + papan juara lokal per lintasan; replay ghost terbaik.
3. ~~Game ke-4 Robot Cerdas~~ (selesai v0.6). Plaza bisa diperluas untuk level kurikulum lain (1, 3, 6, 8–12).
4. Persiapan Play Store: bundel font lokal (tanpa internet), bungkus dengan Capacitor (Android), orientasi lanskap, ikon & splash, simpan progres di Preferences, uji di HP Android murah, kebijakan privasi (tanpa data pribadi), rating usia anak (Families policy).
5. Sinkronkan nama komponen dengan isi kit IQ Robot Kit sebenarnya.

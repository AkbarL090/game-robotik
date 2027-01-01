# Game Robotik — IQ Robotik Park

Game belajar robotik 3D dari IQ Robotic School, "game dalam game": pemain mengisi nama, merakit avatar robot, lalu menjelajah plaza berisi 12 gedung yang mengikuti 12 level kurikulum IQ Robotic.

**Main:** https://akbarl090.github.io/game-robotik/

## 12 game, satu untuk tiap level

Level 1 sampai 6 sudah terbuka. Level 7 sampai 12 masih terkunci. Level 1–2 untuk TK dan SD kelas 1, Level 3–6 untuk SD kelas 2–6. Setiap misi dan level punya nilai 0–100. Siswa yang kesulitan bisa membeli petunjuk dengan nilai misinya.

1. Kota Mini: balok dan kartu arah
2. Lab Listrik: rangkaian listrik dengan simulasi hukum Ohm
3. Lab Arduino: LED, rakit robot, motor, resistor, Running LED, traffic light, multimeter
4. Mobil Robot: mobil bata, saklar DPDT, mobil Arduino, kartu rute, mobil ping, kode teks
5. Drone & Mobil: drone, traffic light lanjut, Running LED, mobil beroda, mobil kendali HP, mobil ping
6. Robot Cerdas: jalur IoT, simulator, papan listrik aman, lampu IoT, rumah pintar, robot ping IoT, line follower, humanoid
7. Lab AI: melatih AI memilah sampah
8. Lengan Robot: gigi, servo, dan rekam gerak
9. Kode Lanjut: ulangan, interupsi, penjadwalan, mesin keadaan
10. Gudang AGV: odometri, PID, rute, dan jadwal
11. Pabrik Pintar: PLC, kamera AI, keselamatan, dan lini produksi
12. Lab Profesor: percobaan, fusi sensor, SLAM, dan riset akhir

Setiap game yang tamat memberi sertifikat atas nama pemain, ditambah satu sertifikat akhir. Nama lengkap hanya disimpan di perangkat pemain.

## Ruang Guru

https://akbarl090.github.io/game-robotik/guru.html

Guru yang sudah didaftarkan IQ Robotic masuk dengan akun Google, membuat kode kelas, lalu melihat nilai siswa, misi yang paling sering gagal, dan panduan mengajar. Siswa bergabung dengan kode kelas dan nomor absen. Nama asli siswa tidak dikirim ke server.

## Suara pemandu
Rekaman di folder `suara/` dibuat dengan ElevenLabs (https://elevenlabs.io), paket gratis: wajib mencantumkan sumber dan tidak boleh dipakai untuk tujuan komersial. Sebelum game dijual, buat ulang rekamannya dengan paket berbayar.

## Untuk pengembang
- Kode ada di `src/`. Rakit dengan `python3 build.py`, hasilnya `index.html`.
- Buka lewat server lokal (`python3 -m http.server`), bukan klik dua kali `index.html`, supaya rekaman suara bisa dimuat.
- `three-iqr.js` berisi mesin 3D three.js (lisensi MIT). Font: Bungee, Kalam, Nunito (lisensi SIL OFL).
- `guru.html` berdiri sendiri; `firestore.rules` adalah aturan keamanan basis datanya.
- Catatan lengkap: `PROJECT_STATE.md`

© IQ Robotic School · Batam

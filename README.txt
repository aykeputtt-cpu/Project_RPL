SISTEM PENGADUAN FASILITAS KAMPUS - UNIVERSITAS SULAWESI BARAT

Cara menjalankan:
1. Ekstrak seluruh isi folder.
2. Buka index.html melalui browser atau jalankan dengan Live Server di Visual Studio Code.
3. Gunakan akun demo berikut:
   - Mahasiswa: mahasiswa / 123456
   - Admin: admin / admin123
   - Petugas: petugas / petugas123

Pembaruan tampilan:
- Dashboard admin/petugas mengikuti referensi: sidebar marun dengan ikon menu,
  profil pengguna di kanan atas, banner sambutan, kartu statistik, grafik kategori,
  tabel pengaduan terbaru, dan tabel pengaduan masuk.
- Statistik dan grafik dihitung dari data pengaduan yang tersimpan di browser.
- Foto gedung Unsulbar menjadi watermark di bagian bawah sidebar dan aksen banner.
- Logo Unsulbar ditampilkan pada identitas sidebar dan halaman login.
- Navigasi sidebar dapat diciutkan melalui tombol menu di bagian atas.

Catatan:
Aplikasi ini merupakan prototipe frontend HTML, CSS, dan JavaScript. Data disimpan
pada localStorage browser yang digunakan dan belum tersambung ke server/database.


Pembaruan integrasi database:
- Login mahasiswa, admin, dan petugas menggunakan PHP API dan tabel users pada database MySQL pengaduan_kampus.
- Sesi login diperiksa melalui backend/api/session.php dan diakhiri melalui backend/api/logout.php.
- Pastikan backend/config/database.php sudah tersedia dan berisi konfigurasi koneksi MySQL Anda.
- Jalankan aplikasi melalui Laragon: http://localhost/pengaduan-kampus-html/
- Jangan membuka index.html langsung atau menggunakan Live Server untuk pengujian login PHP.
- Pada tahap ini, fitur pengaduan, kategori, statistik, dan riwayat masih menggunakan localStorage. Integrasi bagian tersebut dilakukan berikutnya.
- Hapus backend/seed_users.php setelah akun demo berhasil dibuat.

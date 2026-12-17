PENGADUAN KAMPUS - INTEGRASI MYSQL

1. PASTIKAN KONFIGURASI LAMA TETAP ADA
   File backend/config/database.php harus tetap menggunakan konfigurasi MySQL lokal Anda.
   File tersebut sengaja tidak disertakan dalam ZIP karena berisi kata sandi database.
   Jangan menimpa atau menghapus file konfigurasi yang sudah berhasil dipakai.

2. MIGRASI STATUS (WAJIB, CUKUP SEKALI)
   Buka HeidiSQL atau phpMyAdmin, pilih database pengaduan_kampus, lalu jalankan isi:
   database/migration_status.sql
   Perintah ini hanya menambah pilihan status 'ditindaklanjuti' pada dua kolom status.
   Tabel dan data lama tidak dihapus.

3. SALIN PROYEK
   Ekstrak folder pengaduan-kampus-html ke C:\laragon\www\
   Jika folder lama sudah ada, buat salinan/backup dahulu. Gabungkan file baru ini dengan folder lama.
   Pertahankan backend/config/database.php milik Anda.

4. JALANKAN
   Nyalakan Apache dan MySQL di Laragon.
   Buka http://localhost/pengaduan-kampus-html/

5. AKUN UJI (jika akun tersebut masih ada di tabel users)
   mahasiswa / 123456
   admin / admin123
   petugas / petugas123

FITUR YANG SUDAH DIHUBUNGKAN
- Login dan sesi PHP.
- Data kategori dibaca dari MySQL.
- Mahasiswa membuat pengaduan dan mengunggah foto (maksimal 2 MB; JPG/PNG/WEBP).
- Daftar, detail, dan riwayat pengaduan dibaca dari MySQL.
- Admin/petugas memperbarui status dan menyimpan catatan tindak lanjut.
- Admin mengelola kategori; kategori yang sudah dipakai tidak dapat dihapus.
- Data pengguna admin dibaca dari tabel users.

CATATAN
- Folder backend/uploads digunakan untuk menyimpan bukti foto. Pastikan folder dapat ditulisi oleh Apache.
- Data lokal lama di localStorage tidak otomatis dipindahkan ke MySQL. Pengaduan baru setelah integrasi akan masuk ke MySQL.
- Uji setiap peran menggunakan akun masing-masing setelah migrasi database.

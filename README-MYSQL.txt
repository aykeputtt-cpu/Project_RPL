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

5. AKUN PENGUJIAN
   Login sekarang memakai pilihan peran + email aktif + kata sandi.
   Gunakan email, kata sandi, dan peran yang benar-benar tersimpan pada tabel users.
   Akun demo lama yang hanya memiliki username belum dapat dipakai sebelum kolom email diisi.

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


6. MIGRASI LOGIN MENGGUNAKAN EMAIL
   - Backup database terlebih dahulu.
   - Pastikan kolom users.email sudah diisi email aktif yang benar untuk SEMUA akun.
   - Buka database/migration_login_email.sql dan jalankan pemeriksaan nomor 1 dan 2.
   - Jika masih ada email kosong atau duplikat, perbaiki datanya di tabel users. Contoh untuk satu akun: UPDATE users SET email='alamat-aktif@contoh.com' WHERE id=ID_AKUN; Ganti alamat dan ID dengan data asli. Jangan gunakan email contoh tersebut sebagai email sungguhan.
   - Setelah bersih, jalankan perintah ALTER TABLE dan CREATE TABLE pada bagian 3 dan 4.
   - Peran yang dipilih di halaman login harus sama dengan kolom users.role.

7. AKTIFKAN NOTIFIKASI EMAIL LOGIN
   - Salin backend/config/mail.example.php menjadi backend/config/mail.php.
   - Isi kredensial SMTP pengirim. Untuk Gmail gunakan App Password, bukan password Gmail biasa.
   - Gmail: aktifkan Verifikasi 2 Langkah, lalu buat App Password di pengaturan Akun Google.
   - Jangan unggah backend/config/mail.php ke GitHub dan jangan bagikan App Password.
   - Server harus dapat mengakses smtp.gmail.com melalui port 587 (TLS).
   - Jika SMTP gagal atau belum dikonfigurasi, login tetap berhasil dan tidak ada peringatan di layar; detail kegagalan hanya dicatat di error log PHP.

8. FORMAT LOGIN BARU
   - Pilih peran: Mahasiswa / Petugas / Admin.
   - Masukkan email aktif yang sama dengan users.email.
   - Masukkan kata sandi akun tersebut.
   - Setelah login berhasil, notifikasi dikirim ke email pengguna dan catatan disimpan di login_logs.


9. PENDAFTARAN AKUN (HALAMAN MASUK / DAFTAR)
   - Halaman login sekarang memiliki dua tab: "Masuk" dan "Daftar".
   - Tautan "Daftar" juga tersedia di navigasi halaman beranda.
   - Form daftar: nama lengkap, email aktif, kata sandi (minimal 8 karakter, harus berisi huruf dan angka), dan ulangi kata sandi.
   - Endpoint baru: backend/api/register.php. Tidak ada perubahan struktur database; data disimpan ke tabel users
     (kolom nama, username, email, password, role). Kata sandi disimpan dalam bentuk hash.
   - Akun hasil pendaftaran SELALU berperan Mahasiswa. Akun Petugas dan Admin tidak bisa dibuat dari halaman publik;
     buat langsung di tabel users (password harus berupa hash dari password_hash() PHP).
   - Kolom username diisi otomatis dari bagian depan email (dibuat unik). Login tetap memakai email.
   - Setelah daftar berhasil, pengguna diarahkan ke tab Masuk dengan email dan peran Mahasiswa sudah terisi.
   - Jika pendaftaran gagal dengan pesan "gagal diproses", lihat error log PHP. Penyebab umum: tabel users
     punya kolom lain yang wajib diisi (NOT NULL tanpa nilai bawaan), misalnya NIM.

10. PERBAIKAN TAMPILAN HALAMAN LOGIN / DAFTAR
   - Gaya halaman ini ada di file login.css (satu folder dengan index.html). File ini dimuat otomatis oleh app.js
     setelah style.css, sehingga style.css Anda tidak perlu diubah. Wajib disalin bersama app.js.
   - Gaya dibatasi pada .login-page, sehingga formulir di dashboard tidak terpengaruh.
   - Jika tampilan belum berubah, tekan Ctrl+F5 untuk membersihkan cache browser.

11. PESAN KESALAHAN LOGIN
   - Email tidak terdaftar      : "Email tidak ditemukan."
   - Kata sandi salah           : "Password yang Anda masukkan salah."
   - Peran tidak sesuai akun    : "Peran yang dipilih tidak sesuai dengan akun ini." (diperiksa setelah kata sandi benar)
   - Peran/email/kata sandi kosong atau email tidak valid: "Pilih peran, masukkan email yang valid, dan isi kata sandi."

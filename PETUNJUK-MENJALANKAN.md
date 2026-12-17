# Petunjuk Menjalankan (Laragon, Windows)

## 1. Salin proyek
Cadangkan folder lama dan database, lalu ekstrak ke `C:\laragon\www\pengaduan-kampus-html`.
Jika Anda sudah punya `backend/config/database.php` atau `mail.php` yang berfungsi, pertahankan.
Nyalakan Apache dan MySQL di Laragon.

## 2. Database (pilih salah satu)
**Sudah punya database `pengaduan_kampus` (data lama dipertahankan):**
1. Jalankan `database/migration_status.sql` (jika belum pernah).
2. Jalankan `database/migration_login_email.sql` (jika belum pernah). Jalankan pemeriksaan nomor 1 dan 2
   lebih dulu dan perbaiki email yang kosong/ganda. Jika muncul "Duplicate key name", migrasi sudah pernah dijalankan.

**Database masih kosong:** jalankan `database/schema.sql` di HeidiSQL/phpMyAdmin.

Sesuaikan username dan kata sandi MySQL di `backend/config/database.php`.

## 3. Akun
Email di tabel `users` adalah tujuan notifikasi, jadi pakai email aktif yang bisa Anda buka.
- Ubah email akun lama: `UPDATE users SET email='email-anda@contoh.com' WHERE id=1;`
- Buat akun baru (Terminal Laragon, di folder proyek): `php backend/tools/buat_akun.php`

Akun demo di `README.txt` (mahasiswa/123456 dst.) sudah tidak berlaku.

## 4. SMTP Gmail
1. Aktifkan Verifikasi 2 Langkah pada akun Google pengirim, lalu buat **App Password**.
2. Salin `backend/config/mail.example.php` menjadi `backend/config/mail.php`.
3. Isi `username` dan `from_email` dengan alamat Gmail pengirim, `password` dengan App Password.
4. Uji: `php backend/tools/uji_email.php email-yang-ada-di-tabel-users`

## 5. Jalankan
Buka `http://localhost/pengaduan-kampus-html/` (jangan pakai Live Server atau buka index.html langsung).
Pilih peran, masukkan email dan kata sandi.

## Jika email gagal
| Pesan | Perbaikan |
|---|---|
| Konfigurasi SMTP belum tersedia / masih nilai contoh | Lengkapi `mail.php` |
| `535` Username and Password not accepted | Gunakan App Password, cek alamat pengirim |
| certificate verify failed | Aktifkan baris `cafile` di `mail.php` dan sesuaikan lokasi `cacert.pem` |
| Connection refused / timed out | Cek firewall/antivirus/jaringan; atau ganti `port` 465 dan `encryption` `ssl` |
| Ekstensi openssl belum aktif | Laragon: Menu > PHP > Extensions > openssl |

Jangan bagikan atau unggah `database.php` dan `mail.php`.

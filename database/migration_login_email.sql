-- MIGRASI LOGIN EMAIL + RIWAYAT LOGIN
-- Database: pengaduan_kampus
-- Jalankan pemeriksaan pertama. Pastikan setiap akun memiliki email aktif dan unik.

-- 1. Cari akun yang emailnya kosong atau NULL. Perbaiki hasilnya sebelum lanjut.
SELECT id, nama, username, email, role
FROM users
WHERE email IS NULL OR TRIM(email) = '';

-- 2. Cari email duplikat. Setiap alamat email harus hanya dipakai satu akun.
SELECT LOWER(TRIM(email)) AS email_normal, COUNT(*) AS jumlah
FROM users
WHERE email IS NOT NULL AND TRIM(email) <> ''
GROUP BY LOWER(TRIM(email))
HAVING COUNT(*) > 1;

-- 3. Setelah dua pemeriksaan di atas tidak menghasilkan baris, rapikan email menjadi huruf kecil.
UPDATE users SET email = LOWER(TRIM(email));

-- 4. Setelah itu jalankan: 
ALTER TABLE users MODIFY email VARCHAR(254) NOT NULL;
ALTER TABLE users ADD UNIQUE KEY uq_users_email (email);

-- 5. Tabel catatan login berhasil. Aman dijalankan setelah migrasi email.
CREATE TABLE IF NOT EXISTS login_logs (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    email VARCHAR(254) NOT NULL,
    role VARCHAR(20) NOT NULL,
    ip_address VARCHAR(45) NULL,
    user_agent VARCHAR(500) NULL,
    login_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_login_logs_user_time (user_id, login_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

<?php
// Contoh konfigurasi saja. Salin/ubah menjadi database.php bila belum punya.
// Jangan membagikan file database.php karena berisi kredensial lokal.
$host = '127.0.0.1';
$dbname = 'pengaduan_kampus';
$username = 'root';
$password = 'GANTI_DENGAN_PASSWORD_MYSQL_LOKAL';

try {
    $pdo = new PDO(
        "mysql:host={$host};dbname={$dbname};charset=utf8mb4",
        $username,
        $password,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]
    );
} catch (PDOException $e) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['success' => false, 'message' => 'Koneksi database gagal. Periksa backend/config/database.php.']);
    exit;
}

<?php
// Membuat akun baru. Pakai: php backend/tools/buat_akun.php
if (PHP_SAPI !== "cli") { http_response_code(403); exit; }
require __DIR__ . "/../config/database.php";

function tanya(string $label): string {
    echo $label . ": ";
    return trim((string)fgets(STDIN));
}
$nama = tanya("Nama lengkap");
$username = tanya("Username");
$email = strtolower(tanya("Email aktif"));
$role = strtolower(tanya("Peran (mahasiswa/petugas/admin)"));
$password = tanya("Kata sandi (minimal 8 karakter, terlihat saat diketik)");

if ($nama === "" || $username === "" || !filter_var($email, FILTER_VALIDATE_EMAIL)
    || !in_array($role, ["mahasiswa", "petugas", "admin"], true) || strlen($password) < 8) {
    exit("Data tidak valid. Akun tidak dibuat.\n");
}
try {
    $q = $pdo->prepare("INSERT INTO users (nama, username, email, password, role) VALUES (?, ?, ?, ?, ?)");
    $q->execute([$nama, $username, $email, password_hash($password, PASSWORD_DEFAULT), $role]);
    echo "Akun berhasil dibuat.\n";
} catch (PDOException $e) {
    echo "Gagal: " . $e->getMessage() . "\n";
    exit(1);
}

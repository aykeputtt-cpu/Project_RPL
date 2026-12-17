<?php
/**
 * Pendaftaran akun baru.
 * Akun yang dibuat lewat halaman publik SELALU berperan "mahasiswa".
 * Akun petugas dan admin tidak bisa dibuat dari sini (dibuat langsung oleh admin di database).
 */
header("Content-Type: application/json; charset=utf-8");
require_once __DIR__ . "/../config/database.php";

function registerFail(int $code, string $message): void {
    http_response_code($code);
    echo json_encode(["success" => false, "message" => $message]);
    exit;
}

if (($_SERVER["REQUEST_METHOD"] ?? "") !== "POST") {
    registerFail(405, "Metode tidak diizinkan.");
}

$data = json_decode(file_get_contents("php://input"), true);
if (!is_array($data)) {
    $data = [];
}

$nama = trim((string) preg_replace('/\s+/u', " ", (string) ($data["nama"] ?? "")));
$email = strtolower(trim((string) ($data["email"] ?? "")));
$password = (string) ($data["password"] ?? "");
$confirm = (string) ($data["password_confirm"] ?? "");

$namaLength = function_exists("mb_strlen") ? mb_strlen($nama, "UTF-8") : strlen($nama);
if ($namaLength < 3 || $namaLength > 100) {
    registerFail(422, "Nama lengkap harus 3 sampai 100 karakter.");
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 254) {
    registerFail(422, "Masukkan alamat email yang valid.");
}
if (strlen($password) < 8) {
    registerFail(422, "Kata sandi minimal 8 karakter.");
}
if (strlen($password) > 72) {
    registerFail(422, "Kata sandi maksimal 72 karakter.");
}
if (!preg_match('/[A-Za-z]/', $password) || !preg_match('/\d/', $password)) {
    registerFail(422, "Kata sandi harus mengandung huruf dan angka.");
}
if (!hash_equals($password, $confirm)) {
    registerFail(422, "Konfirmasi kata sandi tidak sama.");
}

try {
    $check = $pdo->prepare("SELECT 1 FROM users WHERE email = ? LIMIT 1");
    $check->execute([$email]);
    if ($check->fetchColumn()) {
        registerFail(409, "Email sudah terdaftar. Silakan masuk atau gunakan email lain.");
    }

    // Kolom users.username tetap diisi (unik) agar kompatibel dengan struktur tabel lama.
    $local = strtolower(explode("@", $email)[0]);
    $base = substr(preg_replace('/[^a-z0-9._-]/', "", $local), 0, 30);
    if ($base === "") {
        $base = "user";
    }
    $username = $base;
    $exists = $pdo->prepare("SELECT 1 FROM users WHERE username = ? LIMIT 1");
    for ($i = 0; $i < 5; $i++) {
        $exists->execute([$username]);
        if (!$exists->fetchColumn()) {
            break;
        }
        $username = $base . "_" . bin2hex(random_bytes(2));
    }

    $insert = $pdo->prepare(
        "INSERT INTO users (nama, username, email, password, role) VALUES (?, ?, ?, ?, 'mahasiswa')"
    );
    $insert->execute([$nama, $username, $email, password_hash($password, PASSWORD_DEFAULT)]);

    http_response_code(201);
    echo json_encode([
        "success" => true,
        "message" => "Pendaftaran berhasil. Silakan masuk menggunakan email dan kata sandi Anda.",
        "email" => $email,
    ]);
} catch (PDOException $e) {
    // 23000 = pelanggaran constraint unik; bisa terjadi bila dua pendaftaran masuk bersamaan.
    if ($e->getCode() === "23000") {
        registerFail(409, "Email sudah terdaftar. Silakan masuk atau gunakan email lain.");
    }
    error_log("Pendaftaran gagal: " . $e->getMessage());
    registerFail(500, "Pendaftaran gagal diproses. Coba lagi beberapa saat.");
}

<?php
session_start();
header("Content-Type: application/json; charset=utf-8");
require_once __DIR__ . "/../config/database.php";
require_once __DIR__ . "/../lib/mailer.php";

$data = json_decode(file_get_contents("php://input"), true) ?: [];
$email = strtolower(trim($data["email"] ?? ""));
$password = $data["password"] ?? "";
$role = trim($data["role"] ?? "");
$allowedRoles = ["mahasiswa", "petugas", "admin"];

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $password === "" || !in_array($role, $allowedRoles, true)) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Pilih peran, masukkan email yang valid, dan isi kata sandi."]);
    exit;
}

$stmt = $pdo->prepare("SELECT id, nama, username, email, password, role FROM users WHERE email = ? LIMIT 1");
$stmt->execute([$email]);
$user = $stmt->fetch();

// Urutan pemeriksaan: email -> kata sandi -> peran.
// Peran baru diperiksa setelah kata sandi benar agar peran akun tidak terbuka bagi orang yang tidak punya kata sandinya.
if (!$user) {
    http_response_code(404);
    echo json_encode(["success" => false, "message" => "Email tidak ditemukan."]);
    exit;
}
if (!password_verify($password, $user["password"])) {
    http_response_code(401);
    echo json_encode(["success" => false, "message" => "Password yang Anda masukkan salah."]);
    exit;
}
if ($user["role"] !== $role) {
    http_response_code(403);
    echo json_encode(["success" => false, "message" => "Peran yang dipilih tidak sesuai dengan akun ini."]);
    exit;
}

session_regenerate_id(true);
$_SESSION["user_id"] = (int) $user["id"];
$_SESSION["nama"] = $user["nama"];
$_SESSION["username"] = $user["email"];
$_SESSION["email"] = $user["email"];
$_SESSION["role"] = $user["role"];

// Catat login sukses. Kegagalan pencatatan tidak membatalkan autentikasi.
try {
    $log = $pdo->prepare("INSERT INTO login_logs (user_id, email, role, ip_address, user_agent) VALUES (?, ?, ?, ?, ?)");
    $log->execute([
        (int) $user["id"], $user["email"], $user["role"],
        substr($_SERVER["REMOTE_ADDR"] ?? "", 0, 45),
        substr($_SERVER["HTTP_USER_AGENT"] ?? "", 0, 500)
    ]);
} catch (Throwable $e) {
    error_log("Gagal menyimpan login_logs: " . $e->getMessage());
}

$notificationSent = false;
try {
    $notificationSent = sendLoginNotification($user, $_SERVER["REMOTE_ADDR"] ?? "-", date("d-m-Y H:i:s"));
} catch (Throwable $e) {
    error_log("Notifikasi login gagal: " . $e->getMessage());
}

echo json_encode([
    "success" => true,
    "message" => "Login berhasil.",
    "notification_sent" => $notificationSent,
    "user" => [
        "id" => (int) $user["id"],
        "nama" => $user["nama"],
        "email" => $user["email"],
        "role" => $user["role"]
    ]
]);

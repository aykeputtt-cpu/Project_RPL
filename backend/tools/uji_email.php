<?php
// Uji kirim email. Pakai: php backend/tools/uji_email.php email-di-tabel-users
if (PHP_SAPI !== "cli") { http_response_code(403); exit; }
require __DIR__ . "/../config/database.php";
require __DIR__ . "/../lib/mailer.php";

$email = strtolower(trim($argv[1] ?? ""));
$stmt = $pdo->prepare("SELECT nama, email, role FROM users WHERE email = ? LIMIT 1");
$stmt->execute([$email]);
$user = $stmt->fetch();
if (!$user) {
    exit("Email tidak ditemukan di tabel users.\n");
}
if (sendLoginNotification($user, "uji-terminal", date("d-m-Y H:i:s"))) {
    echo "BERHASIL: server SMTP menerima email untuk {$user['email']}. Periksa Inbox/Spam.\n";
    exit(0);
}
echo "GAGAL: " . ($GLOBALS["mailer_last_error"] ?? "penyebab tidak diketahui") . "\n";
exit(1);

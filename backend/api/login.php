<?php
session_start();
header("Content-Type: application/json; charset=utf-8");
require_once __DIR__ . "/../config/database.php";

$data = json_decode(file_get_contents("php://input"), true);
$username = trim($data["username"] ?? "");
$password = $data["password"] ?? "";

if ($username === "" || $password === "") {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Username dan password wajib diisi."]);
    exit;
}

$stmt = $pdo->prepare("SELECT id, nama, username, password, role FROM users WHERE username = ? LIMIT 1");
$stmt->execute([$username]);
$user = $stmt->fetch();

if (!$user) {
    http_response_code(401);
    echo json_encode(["success" => false, "message" => "Username yang Anda masukkan salah."]);
    exit;
}
if (!password_verify($password, $user["password"])) {
    http_response_code(401);
    echo json_encode(["success" => false, "message" => "Kata sandi yang Anda masukkan salah."]);
    exit;
}

session_regenerate_id(true);
$_SESSION["user_id"] = (int) $user["id"];
$_SESSION["nama"] = $user["nama"];
$_SESSION["username"] = $user["username"];
$_SESSION["role"] = $user["role"];

echo json_encode([
    "success" => true,
    "message" => "Login berhasil.",
    "user" => [
        "id" => (int) $user["id"],
        "nama" => $user["nama"],
        "username" => $user["username"],
        "role" => $user["role"]
    ]
]);

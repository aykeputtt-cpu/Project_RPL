<?php
session_start();
header("Content-Type: application/json; charset=utf-8");

if (empty($_SESSION["user_id"])) {
    http_response_code(401);
    echo json_encode(["success" => false, "message" => "Belum login."]);
    exit;
}

echo json_encode([
    "success" => true,
    "user" => [
        "id" => (int) $_SESSION["user_id"],
        "nama" => $_SESSION["nama"] ?? "",
        "username" => $_SESSION["email"] ?? $_SESSION["username"] ?? "",
        "email" => $_SESSION["email"] ?? $_SESSION["username"] ?? "",
        "role" => $_SESSION["role"] ?? ""
    ]
]);

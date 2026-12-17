<?php
/** Pengirim email SMTP sederhana untuk notifikasi login. */
function sendLoginNotification(array $user, string $ip, string $loginTime): bool {
    $configFile = __DIR__ . "/../config/mail.php";
    if (!is_file($configFile)) {
        error_log("Konfigurasi SMTP belum tersedia: buat backend/config/mail.php dari mail.example.php");
        return false;
    }
    $mail = require $configFile;
    foreach (["host", "port", "encryption", "username", "password", "from_email", "from_name"] as $key) {
        if (!isset($mail[$key]) || $mail[$key] === "") {
            error_log("Konfigurasi SMTP tidak lengkap: " . $key);
            return false;
        }
    }

    $host = (string)$mail["host"];
    $port = (int)$mail["port"];
    $encryption = strtolower((string)$mail["encryption"]);
    $remote = ($encryption === "ssl" ? "ssl://" : "") . $host . ":" . $port;
    $socket = @stream_socket_client($remote, $errno, $errstr, 15, STREAM_CLIENT_CONNECT);
    if (!$socket) {
        error_log("SMTP connect gagal: {$errstr} ({$errno})");
        return false;
    }
    stream_set_timeout($socket, 15);

    try {
        smtpExpect($socket, [220]);
        smtpCommand($socket, "EHLO pengaduan-kampus.local", [250]);
        if ($encryption === "tls") {
            smtpCommand($socket, "STARTTLS", [220]);
            if (!stream_socket_enable_crypto($socket, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) {
                throw new RuntimeException("Negosiasi TLS SMTP gagal.");
            }
            smtpCommand($socket, "EHLO pengaduan-kampus.local", [250]);
        } elseif ($encryption !== "ssl") {
            throw new RuntimeException("Enkripsi SMTP harus ssl atau tls.");
        }

        smtpCommand($socket, "AUTH LOGIN", [334]);
        smtpCommand($socket, base64_encode((string)$mail["username"]), [334]);
        smtpCommand($socket, base64_encode((string)$mail["password"]), [235]);
        smtpCommand($socket, "MAIL FROM:<" . $mail["from_email"] . ">", [250]);
        smtpCommand($socket, "RCPT TO:<" . $user["email"] . ">", [250, 251]);
        smtpCommand($socket, "DATA", [354]);

        $roleLabels = ["mahasiswa" => "Mahasiswa", "petugas" => "Petugas", "admin" => "Admin"];
        $subject = "Notifikasi Login - Sistem Pengaduan Fasilitas Kampus";
        $body = "Halo " . ($user["nama"] ?? "Pengguna") . ",\r\n\r\n" .
            "Kami mendeteksi login berhasil ke Sistem Pengaduan Fasilitas Kampus Universitas Sulawesi Barat.\r\n\r\n" .
            "Nama: " . ($user["nama"] ?? "-") . "\r\n" .
            "Email: " . $user["email"] . "\r\n" .
            "Peran: " . ($roleLabels[$user["role"]] ?? $user["role"]) . "\r\n" .
            "Waktu: {$loginTime}\r\n" .
            "Alamat IP: {$ip}\r\n\r\n" .
            "Jika aktivitas ini bukan dilakukan oleh Anda, segera hubungi administrator kampus.\r\n\r\n" .
            "Pesan ini dikirim otomatis. Mohon tidak membalas email ini.";
        $headers = "From: " . mbEncode((string)$mail["from_name"]) . " <" . $mail["from_email"] . ">\r\n" .
            "To: <" . $user["email"] . ">\r\n" .
            "Subject: " . mbEncode($subject) . "\r\n" .
            "MIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit\r\n";
        $message = $headers . "\r\n" . str_replace("\n.", "\n..", str_replace("\r\n", "\n", $body));
        $message = str_replace("\n", "\r\n", $message);
        fwrite($socket, $message . "\r\n.\r\n");
        smtpExpect($socket, [250]);
        smtpCommand($socket, "QUIT", [221]);
        fclose($socket);
        return true;
    } catch (Throwable $e) {
        error_log("SMTP error: " . $e->getMessage());
        fclose($socket);
        return false;
    }
}

function smtpCommand($socket, string $command, array $expected): string {
    fwrite($socket, $command . "\r\n");
    return smtpExpect($socket, $expected);
}
function smtpExpect($socket, array $expected): string {
    $response = "";
    do {
        $line = fgets($socket, 515);
        if ($line === false) throw new RuntimeException("Koneksi SMTP terputus.");
        $response .= $line;
    } while (isset($line[3]) && $line[3] === "-");
    $code = (int)substr($response, 0, 3);
    if (!in_array($code, $expected, true)) throw new RuntimeException("Respons SMTP tidak sesuai: " . trim($response));
    return $response;
}
function mbEncode(string $value): string {
    return "=?UTF-8?B?" . base64_encode($value) . "?=";
}

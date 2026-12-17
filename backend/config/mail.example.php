<?php
// Salin file ini menjadi mail.php, lalu isi sesuai akun SMTP pengirim.
// Untuk Gmail gunakan host smtp.gmail.com, port 587, encryption tls.
// Gunakan App Password Google (bukan password login Gmail biasa).
return [
    "host" => "smtp.gmail.com",
    "port" => 587,
    "encryption" => "tls", // tls untuk 587 atau ssl untuk 465
    "username" => "alamatpengirim@gmail.com",
    "password" => "ISI_APP_PASSWORD_GMAIL",
    "from_email" => "alamatpengirim@gmail.com",
    "from_name" => "Sistem Pengaduan Kampus UNSULBAR",
];

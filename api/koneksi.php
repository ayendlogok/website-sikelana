<?php


$host = "localhost";
$user = "root";       
$pass = "";           
$db   = "db_sikelana";
mysqli_report(MYSQLI_REPORT_OFF);

try {
    $conn = new mysqli($host, $user, $pass, $db);

    if ($conn->connect_error) {
        header('Content-Type: application/json');
        echo json_encode(["status" => "error", "message" => "Koneksi database gagal: " . $conn->connect_error]);
        exit;
    }
} catch (Exception $e) {
    header('Content-Type: application/json');
    echo json_encode(["status" => "error", "message" => "Database tidak ditemukan / Error: " . $e->getMessage()]);
    exit;
}
?>

<?php

session_start();
header('Content-Type: application/json');

include 'koneksi.php';

$action = isset($_GET['action']) ? $_GET['action'] : '';


if ($action === 'check') {
    if (isset($_SESSION['admin_logged_in']) && $_SESSION['admin_logged_in'] === true) {
        echo json_encode(['status' => 'success', 'user' => $_SESSION['admin_email']]);
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Not logged in']);
    }
    exit;
}


if ($action === 'logout') {
    session_destroy();
    echo json_encode(['status' => 'success', 'message' => 'Berhasil logout']);
    exit;
}


if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    
    $input_json = file_get_contents('php://input');
    $data = json_decode($input_json, true);

    $email = $data['email'] ?? '';
    $password = $data['password'] ?? '';
    
    
    $hashed_password = md5($password);
    
   
    $stmt = $conn->prepare("SELECT * FROM admin WHERE email = ? AND password = ?");
    $stmt->bind_param("ss", $email, $hashed_password);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows > 0) {
        $user = $result->fetch_assoc();
        $_SESSION['admin_logged_in'] = true;
        $_SESSION['admin_email'] = $user['email'];
        echo json_encode(['status' => 'success', 'message' => 'Login berhasil']);
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Email atau password salah']);
    }
    
    $stmt->close();
}
?>

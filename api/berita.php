<?php

session_start();
header('Content-Type: application/json');

include 'koneksi.php';

$action = isset($_GET['action']) ? $_GET['action'] : '';
$method = $_SERVER['REQUEST_METHOD'];


if ($action !== 'get_all' && $action !== 'get_single' && $method !== 'GET') {
    if (!isset($_SESSION['admin_logged_in']) || $_SESSION['admin_logged_in'] !== true) {
        echo json_encode(['status' => 'error', 'message' => 'Unauthorized']);
        exit;
    }
}


if ($method === 'GET' && $action === 'get_all') {
    $sql = "SELECT * FROM berita ORDER BY date DESC, id DESC";
    $result = $conn->query($sql);
    $data = [];
    if($result) {
        while($row = $result->fetch_assoc()) {
            $data[] = $row;
        }
    }
    echo json_encode(['status' => 'success', 'data' => $data]);
    exit;
}

if ($method === 'GET' && $action === 'get_single') {
    $id = isset($_GET['id']) ? intval($_GET['id']) : 0;
    $stmt = $conn->prepare("SELECT * FROM berita WHERE id = ?");
    $stmt->bind_param("i", $id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if($result->num_rows > 0) {
        echo json_encode(['status' => 'success', 'data' => $result->fetch_assoc()]);
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Berita tidak ditemukan']);
    }
    $stmt->close();
    exit;
}


if ($method === 'POST' && $action === 'create') {
    $title = $_POST['title'] ?? '';
    $author = $_POST['author'] ?? '';
    $date = $_POST['date'] ?? date('Y-m-d');
    $content = $_POST['content'] ?? '';
    
    $imagePath = '';
    
    
    if (isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
        $uploadDir = '../uploads/';
        
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0755, true);
        }
        
        $fileName = time() . '_' . basename($_FILES['image']['name']);
        
        
        $fileName = preg_replace("/[^a-zA-Z0-9.\-_]/", "", $fileName);
        $targetPath = $uploadDir . $fileName;
        
        if (move_uploaded_file($_FILES['image']['tmp_name'], $targetPath)) {
            $imagePath = 'uploads/' . $fileName;
        } else {
            echo json_encode(['status' => 'error', 'message' => 'Gagal mengupload gambar']);
            exit;
        }
    }
    
    $stmt = $conn->prepare("INSERT INTO berita (title, content, image, date, author) VALUES (?, ?, ?, ?, ?)");
    $stmt->bind_param("sssss", $title, $content, $imagePath, $date, $author);
    if($stmt->execute()){
        echo json_encode(['status' => 'success', 'message' => 'Berita berhasil ditambahkan']);
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Gagal menyimpan ke database']);
    }
    $stmt->close();
    exit;
}


if ($method === 'POST' && $action === 'update') {
    $id = intval($_POST['id'] ?? 0);
    $title = $_POST['title'] ?? '';
    $author = $_POST['author'] ?? '';
    $date = $_POST['date'] ?? date('Y-m-d');
    $content = $_POST['content'] ?? '';
    
    
    $stmt_old = $conn->prepare("SELECT image FROM berita WHERE id = ?");
    $stmt_old->bind_param("i", $id);
    $stmt_old->execute();
    $result_old = $stmt_old->get_result();
    $old_data = $result_old->fetch_assoc();
    $stmt_old->close();
    
    $imagePath = $old_data ? $old_data['image'] : '';
    

    if (isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
        $uploadDir = '../uploads/';
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0755, true);
        }
        
        $fileName = time() . '_' . basename($_FILES['image']['name']);
        $fileName = preg_replace("/[^a-zA-Z0-9.\-_]/", "", $fileName);
        $targetPath = $uploadDir . $fileName;
        
        if (move_uploaded_file($_FILES['image']['tmp_name'], $targetPath)) {
            
            if(!empty($imagePath) && file_exists('../' . $imagePath)) {
                @unlink('../' . $imagePath);
            }
            $imagePath = 'uploads/' . $fileName;
        }
    }
    
    $stmt = $conn->prepare("UPDATE berita SET title=?, content=?, image=?, date=?, author=? WHERE id=?");
    $stmt->bind_param("sssssi", $title, $content, $imagePath, $date, $author, $id);
    if($stmt->execute()){
        echo json_encode(['status' => 'success', 'message' => 'Berita berhasil diupdate']);
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Gagal mengupdate database']);
    }
    $stmt->close();
    exit;
}


if ($method === 'POST' && $action === 'delete') {
    $input_json = file_get_contents('php://input');
    $data = json_decode($input_json, true);
    
    $id = isset($data['id']) ? intval($data['id']) : 0;
    
    
    $stmt_old = $conn->prepare("SELECT image FROM berita WHERE id = ?");
    $stmt_old->bind_param("i", $id);
    $stmt_old->execute();
    $result_old = $stmt_old->get_result();
    $old_data = $result_old->fetch_assoc();
    $stmt_old->close();

    $stmt = $conn->prepare("DELETE FROM berita WHERE id = ?");
    $stmt->bind_param("i", $id);
    if($stmt->execute()){
        
        if($old_data && !empty($old_data['image']) && file_exists('../' . $old_data['image'])) {
            @unlink('../' . $old_data['image']);
        }
        
        echo json_encode(['status' => 'success', 'message' => 'Berita berhasil dihapus']);
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Gagal menghapus berita']);
    }
    $stmt->close();
    exit;
}
?>

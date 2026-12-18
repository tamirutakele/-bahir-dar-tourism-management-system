<?php
require __DIR__ . '/cors.php';
require __DIR__ . '/db.php';
require __DIR__ . '/session.php';

function fail(int $code, string $msg): void
{
    http_response_code($code);
    echo json_encode(['error' => $msg]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    fail(405, 'Use POST.');
}

require_admin($pdo);

$destId = (int)($_POST['destination_id'] ?? 0);
$check  = $pdo->prepare('SELECT image FROM destinations WHERE id = ?');
$check->execute([$destId]);
$dest = $check->fetch();
if (!$dest) {
    fail(404, 'Destination not found.');
}

if (!isset($_FILES['image']) || $_FILES['image']['error'] !== UPLOAD_ERR_OK) {
    fail(400, 'Choose a photo to upload (maximum 2 MB).');
}

$file = $_FILES['image'];
if ($file['size'] > 2 * 1024 * 1024) {
    fail(400, 'The photo is too big. Maximum is 2 MB.');
}

// Detect the real file type from its content, not from its name.
$finfo   = new finfo(FILEINFO_MIME_TYPE);
$mime    = $finfo->file($file['tmp_name']);
$allowed = [
    'image/jpeg' => 'jpg',
    'image/png'  => 'png',
    'image/webp' => 'webp',
];
if (!isset($allowed[$mime])) {
    fail(400, 'Only jpg, png and webp photos are allowed.');
}

$dir = __DIR__ . '/uploads';
if (!is_dir($dir)) {
    mkdir($dir, 0755, true);
}

// A random name, so nobody can overwrite another file or guess a path.
$name = bin2hex(random_bytes(8)) . '.' . $allowed[$mime];
if (!move_uploaded_file($file['tmp_name'], $dir . '/' . $name)) {
    fail(500, 'Could not save the photo.');
}

// Remove the old photo, if there was one.
if (!empty($dest['image'])) {
    $old = $dir . '/' . basename($dest['image']);
    if (is_file($old)) {
        unlink($old);
    }
}

$upd = $pdo->prepare('UPDATE destinations SET image = ? WHERE id = ?');
$upd->execute([$name, $destId]);

echo json_encode(['ok' => true, 'image' => $name]);
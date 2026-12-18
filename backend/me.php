<?php
require __DIR__ . '/cors.php';
require __DIR__ . '/db.php';
require __DIR__ . '/session.php';

$id = current_user_id();
if ($id === null) {
    echo json_encode(null);
    exit;
}

$stmt = $pdo->prepare('SELECT id, full_name, email, role FROM users WHERE id = ?');
$stmt->execute([$id]);
echo json_encode($stmt->fetch() ?: null);
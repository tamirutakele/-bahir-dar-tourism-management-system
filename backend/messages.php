<?php
require __DIR__ . '/cors.php';
require __DIR__ . '/db.php';
require __DIR__ . '/session.php';
header('Content-Type: application/json');

// Only an admin may read the messages.
$s = $pdo->prepare('SELECT role FROM users WHERE id = ?');
$s->execute([(int)($_SESSION['user_id'] ?? 0)]);
if ($s->fetchColumn() !== 'admin') {
    http_response_code(403);
    echo json_encode(['error' => 'Admins only.']);
    exit;
}

$rows = $pdo->query('SELECT * FROM messages ORDER BY id DESC')->fetchAll(PDO::FETCH_ASSOC);
echo json_encode($rows);
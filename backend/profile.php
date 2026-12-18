<?php
require __DIR__ . '/cors.php';
require __DIR__ . '/db.php';
require __DIR__ . '/session.php';
header('Content-Type: application/json');

function fail(int $code, string $msg): void
{
    http_response_code($code);
    echo json_encode(['error' => $msg]);
    exit;
}

$id = (int)($_SESSION['user_id'] ?? 0);
if ($id < 1) fail(401, 'Please log in first.');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $d = json_decode(file_get_contents('php://input'), true) ?? [];
    $action = $d['action'] ?? '';

    if ($action === 'update_name') {
        $name = trim($d['full_name'] ?? '');
        if ($name === '') fail(400, 'Name is required.');
        $s = $pdo->prepare('UPDATE users SET full_name = ? WHERE id = ?');
        $s->execute([$name, $id]);
        echo json_encode(['ok' => true]);
        exit;
    }

    if ($action === 'change_password') {
        $current = $d['current'] ?? '';
        $new = $d['new'] ?? '';
        if (strlen($new) < 8) fail(400, 'New password needs at least 8 characters.');

        $s = $pdo->prepare('SELECT password FROM users WHERE id = ?');
        $s->execute([$id]);
        if (!password_verify($current, (string)$s->fetchColumn())) {
            fail(403, 'Current password is wrong.');
        }
        $s = $pdo->prepare('UPDATE users SET password = ? WHERE id = ?');
        $s->execute([password_hash($new, PASSWORD_DEFAULT), $id]);
        session_regenerate_id(true);
        echo json_encode(['ok' => true]);
        exit;
    }

    fail(400, 'Unknown action.');
}

$s = $pdo->prepare('SELECT full_name, email FROM users WHERE id = ?');
$s->execute([$id]);
echo json_encode($s->fetch());
<?php
session_set_cookie_params([
    'lifetime' => 0,
    'path'     => '/',
    'httponly' => true,
    'samesite' => 'Lax',
]);
session_start();

function current_user_id(): ?int
{
    return isset($_SESSION['user_id']) ? (int)$_SESSION['user_id'] : null;
}

function require_login(): int
{
    $id = current_user_id();
    if ($id === null) {
        http_response_code(401);
        echo json_encode(['error' => 'Please log in first.']);
        exit;
    }
    return $id;
}

function require_admin(PDO $pdo): int
{
    $id = require_login();
    $stmt = $pdo->prepare('SELECT role FROM users WHERE id = ?');
    $stmt->execute([$id]);
    if ($stmt->fetchColumn() !== 'admin') {
        http_response_code(403);
        echo json_encode(['error' => 'Admins only.']);
        exit;
    }
    return $id;
}
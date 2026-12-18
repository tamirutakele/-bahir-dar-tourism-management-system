<?php
require __DIR__ . '/cors.php';
require __DIR__ . '/db.php';
require __DIR__ . '/session.php';

$data  = json_decode(file_get_contents('php://input'), true) ?? [];
$email = strtolower(trim($data['email'] ?? ''));
$pass  = $data['password'] ?? '';

$stmt = $pdo->prepare('SELECT id, full_name, email, password, role FROM users WHERE email = ?');
$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user || !password_verify($pass, $user['password'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Wrong email or password.']);
    exit;
}

session_regenerate_id(true);
$_SESSION['user_id'] = (int)$user['id'];

unset($user['password']);
echo json_encode($user);
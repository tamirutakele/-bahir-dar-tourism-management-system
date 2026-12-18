<?php
require __DIR__ . '/cors.php';
require __DIR__ . '/db.php';
require __DIR__ . '/session.php';

$data  = json_decode(file_get_contents('php://input'), true) ?? [];
$name  = trim($data['full_name'] ?? '');
$email = strtolower(trim($data['email'] ?? ''));
$pass  = $data['password'] ?? '';

if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($pass) < 6) {
    http_response_code(400);
    echo json_encode(['error' => 'Enter a name, a valid email and a password of 6+ characters.']);
    exit;
}

$exists = $pdo->prepare('SELECT 1 FROM users WHERE email = ?');
$exists->execute([$email]);
if ($exists->fetch()) {
    http_response_code(409);
    echo json_encode(['error' => 'This email is already registered.']);
    exit;
}

$stmt = $pdo->prepare(
    "INSERT INTO users (full_name, email, password, role)
     VALUES (?, ?, ?, 'tourist') RETURNING id, full_name, email, role"
);
$stmt->execute([$name, $email, password_hash($pass, PASSWORD_DEFAULT)]);
$user = $stmt->fetch();

session_regenerate_id(true);
$_SESSION['user_id'] = (int)$user['id'];

http_response_code(201);
echo json_encode($user);
<?php
require __DIR__ . '/cors.php';
require __DIR__ . '/db.php';
header('Content-Type: application/json');

// Creates the table the first time, if it is missing.
$pdo->exec("CREATE TABLE IF NOT EXISTS messages (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)");

function fail(int $code, string $msg): void
{
    http_response_code($code);
    echo json_encode(['error' => $msg]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail(405, 'Use POST.');

$d = json_decode(file_get_contents('php://input'), true) ?? [];
$name = trim($d['full_name'] ?? '');
$email = trim($d['email'] ?? '');
$message = trim($d['message'] ?? '');

if ($name === '' || $message === '') fail(400, 'Fill in all fields.');
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) fail(400, 'Enter a valid email.');
if (strlen($name) > 100 || strlen($email) > 150 || strlen($message) > 2000) {
    fail(400, 'Text is too long.');
}

$s = $pdo->prepare('INSERT INTO messages (full_name, email, message) VALUES (?, ?, ?)');
$s->execute([$name, $email, $message]);
echo json_encode(['ok' => true]);
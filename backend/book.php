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

$userId     = require_login();
$data       = json_decode(file_get_contents('php://input'), true) ?? [];
$packageId  = (int)($data['package_id'] ?? 0);
$people     = (int)($data['people'] ?? 1);
$travelDate = trim($data['travel_date'] ?? '');

if ($people < 1 || $people > 20) {
    fail(400, 'Number of people must be from 1 to 20.');
}

// The date must be a real date written as YYYY-MM-DD.
$parsed = DateTime::createFromFormat('Y-m-d', $travelDate);
if (!$parsed || $parsed->format('Y-m-d') !== $travelDate) {
    fail(400, 'Choose a valid travel date.');
}
if ($travelDate < date('Y-m-d')) {
    fail(400, 'The travel date cannot be in the past.');
}

$pkg = $pdo->prepare('SELECT price FROM tour_packages WHERE id = ?');
$pkg->execute([$packageId]);
$package = $pkg->fetch();
if (!$package) {
    fail(400, 'Package not found.');
}

$stmt = $pdo->prepare(
    'INSERT INTO bookings (user_id, package_id, travel_date, people)
     VALUES (?, ?, ?, ?) RETURNING id, travel_date, people'
);
$stmt->execute([$userId, $packageId, $travelDate, $people]);
$booking = $stmt->fetch();

$booking['total'] = (float)$package['price'] * $people;

http_response_code(201);
echo json_encode($booking);
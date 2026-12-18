<?php
require __DIR__ . '/cors.php';
require __DIR__ . '/db.php';
require __DIR__ . '/session.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Use POST.']);
    exit;
}

$userId    = require_login();
$data      = json_decode(file_get_contents('php://input'), true) ?? [];
$bookingId = (int)($data['booking_id'] ?? 0);

// The booking must belong to the logged-in user.
$stmt = $pdo->prepare('SELECT status FROM bookings WHERE id = ? AND user_id = ?');
$stmt->execute([$bookingId, $userId]);
$booking = $stmt->fetch();

if (!$booking) {
    http_response_code(404);
    echo json_encode(['error' => 'Booking not found.']);
    exit;
}

if ($booking['status'] === 'cancelled') {
    http_response_code(409);
    echo json_encode(['error' => 'This booking is already cancelled.']);
    exit;
}

// A paid booking cannot be cancelled here.
$paid = $pdo->prepare("SELECT 1 FROM payments WHERE booking_id = ? AND payment_status = 'paid'");
$paid->execute([$bookingId]);
if ($paid->fetch()) {
    http_response_code(409);
    echo json_encode(['error' => 'A paid booking cannot be cancelled. Please contact the admin.']);
    exit;
}

$upd = $pdo->prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?");
$upd->execute([$bookingId]);

echo json_encode(['ok' => true, 'status' => 'cancelled']);
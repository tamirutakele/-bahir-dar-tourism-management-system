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

$userId    = require_login();
$data      = json_decode(file_get_contents('php://input'), true) ?? [];
$bookingId = (int)($data['booking_id'] ?? 0);
$method    = $data['method'] ?? '';

if (!in_array($method, ['cash', 'telebirr', 'bank'], true)) {
    fail(400, 'Choose a valid payment method.');
}

// The booking must belong to the logged-in user. The amount is
// calculated here from the database: price x number of people.
$stmt = $pdo->prepare(
    'SELECT b.status, (p.price * b.people) AS total
       FROM bookings b
       JOIN tour_packages p ON p.id = b.package_id
      WHERE b.id = ? AND b.user_id = ?'
);
$stmt->execute([$bookingId, $userId]);
$booking = $stmt->fetch();

if (!$booking) {
    fail(404, 'Booking not found.');
}
if ($booking['status'] === 'cancelled') {
    fail(409, 'A cancelled booking cannot be paid.');
}

$paid = $pdo->prepare(
    "SELECT 1 FROM payments WHERE booking_id = ? AND payment_status = 'paid'"
);
$paid->execute([$bookingId]);
if ($paid->fetch()) {
    fail(409, 'This booking is already paid.');
}

// Two changes that must happen together: the payment and the new status.
$pdo->beginTransaction();
try {
    $ins = $pdo->prepare(
        "INSERT INTO payments (booking_id, amount, payment_method, payment_status)
         VALUES (?, ?, ?, 'paid')"
    );
    $ins->execute([$bookingId, $booking['total'], $method]);

    $upd = $pdo->prepare("UPDATE bookings SET status = 'confirmed' WHERE id = ?");
    $upd->execute([$bookingId]);

    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    fail(500, 'Payment could not be saved.');
}

echo json_encode(['ok' => true, 'amount' => $booking['total']]);
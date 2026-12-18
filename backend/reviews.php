<?php
require __DIR__ . '/cors.php';
require __DIR__ . '/db.php';
require __DIR__ . '/session.php';

$adminId = require_admin($pdo);

function fail(int $code, string $msg): void
{
    http_response_code($code);
    echo json_encode(['error' => $msg]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stats = $pdo->query(
        "SELECT
           (SELECT COUNT(*) FROM users)    AS users,
           (SELECT COUNT(*) FROM bookings) AS bookings,
           (SELECT COUNT(*) FROM reviews WHERE status = 'pending') AS pending_reviews,
           (SELECT COUNT(*) FROM payments WHERE payment_status = 'paid') AS payments,
           (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE payment_status = 'paid') AS revenue"
    )->fetch();

    $bookings = $pdo->query(
        "SELECT b.id, b.booking_date, b.status,
                u.full_name, u.email,
                p.package_name, p.price, d.name AS destination,
                (SELECT pay.payment_status FROM payments pay
                  WHERE pay.booking_id = b.id ORDER BY pay.id DESC LIMIT 1) AS payment_status
           FROM bookings b
           JOIN users u         ON u.id = b.user_id
           JOIN tour_packages p ON p.id = b.package_id
           JOIN destinations d  ON d.id = p.destination_id
          ORDER BY b.id DESC"
    )->fetchAll();

    $destinations = $pdo->query('SELECT id, name FROM destinations ORDER BY name')->fetchAll();
    $users = $pdo->query('SELECT id, full_name, email, role, created_at FROM users ORDER BY id')->fetchAll();

    $reviews = $pdo->query(
        "SELECT r.id, r.rating, r.comment, r.review_date, r.status,
                u.full_name, d.name AS destination
           FROM reviews r
           JOIN users u        ON u.id = r.user_id
           JOIN destinations d ON d.id = r.destination_id
          ORDER BY (r.status = 'pending') DESC, r.id DESC"
    )->fetchAll();

    $payments = $pdo->query(
        "SELECT pay.id, pay.booking_id, pay.amount, pay.payment_method,
                pay.payment_status, pay.payment_date,
                u.full_name, p.package_name
           FROM payments pay
           JOIN bookings b      ON b.id = pay.booking_id
           JOIN users u         ON u.id = b.user_id
           JOIN tour_packages p ON p.id = b.package_id
          ORDER BY pay.id DESC"
    )->fetchAll();

    echo json_encode([
        'stats'        => $stats,
        'bookings'     => $bookings,
        'destinations' => $destinations,
        'users'        => $users,
        'payments'     => $payments,
        'reviews'      => $reviews,
    ]);
    exit;
}

$data   = json_decode(file_get_contents('php://input'), true) ?? [];
$action = $data['action'] ?? '';

if ($action === 'add_destination') {
    $name = trim($data['name'] ?? '');
    if ($name === '') {
        fail(400, 'Destination name is required.');
    }
    $stmt = $pdo->prepare(
        'INSERT INTO destinations (name, location, description) VALUES (?, ?, ?) RETURNING id'
    );
    $stmt->execute([$name, trim($data['location'] ?? ''), trim($data['description'] ?? '')]);
    http_response_code(201);
    echo json_encode($stmt->fetch());
    exit;
}

if ($action === 'add_package') {
    $destId = (int)($data['destination_id'] ?? 0);
    $name   = trim($data['package_name'] ?? '');
    $price  = $data['price'] ?? '';
    $days   = (int)($data['duration_days'] ?? 0);

    if ($name === '' || !is_numeric($price) || (float)$price < 0 || $days < 1) {
        fail(400, 'Enter a package name, a price of 0 or more, and at least 1 day.');
    }
    $d = $pdo->prepare('SELECT 1 FROM destinations WHERE id = ?');
    $d->execute([$destId]);
    if (!$d->fetch()) {
        fail(400, 'Choose a destination.');
    }
    $stmt = $pdo->prepare(
        'INSERT INTO tour_packages (destination_id, package_name, price, duration_days)
         VALUES (?, ?, ?, ?) RETURNING id'
    );
    $stmt->execute([$destId, $name, $price, $days]);
    http_response_code(201);
    echo json_encode($stmt->fetch());
    exit;
}

if ($action === 'set_booking_status') {
    $bookingId = (int)($data['booking_id'] ?? 0);
    $status    = $data['status'] ?? '';
    if (!in_array($status, ['pending', 'confirmed', 'cancelled'], true)) {
        fail(400, 'Invalid status.');
    }
    $stmt = $pdo->prepare('UPDATE bookings SET status = ? WHERE id = ?');
    $stmt->execute([$status, $bookingId]);
    if ($stmt->rowCount() === 0) {
        fail(404, 'Booking not found.');
    }
    echo json_encode(['ok' => true]);
    exit;
}

if ($action === 'set_user_role') {
    $targetId = (int)($data['user_id'] ?? 0);
    $role     = $data['role'] ?? '';

    if (!in_array($role, ['tourist', 'admin'], true)) {
        fail(400, 'Invalid role.');
    }
    if ($targetId === $adminId) {
        fail(400, 'You cannot change your own role.');
    }
    $stmt = $pdo->prepare('UPDATE users SET role = ? WHERE id = ?');
    $stmt->execute([$role, $targetId]);
    if ($stmt->rowCount() === 0) {
        fail(404, 'User not found.');
    }
    echo json_encode(['ok' => true]);
    exit;
}

if ($action === 'set_review_status') {
    $reviewId = (int)($data['review_id'] ?? 0);
    $status   = $data['status'] ?? '';
    if (!in_array($status, ['pending', 'approved', 'rejected'], true)) {
        fail(400, 'Invalid status.');
    }
    $stmt = $pdo->prepare('UPDATE reviews SET status = ? WHERE id = ?');
    $stmt->execute([$status, $reviewId]);
    if ($stmt->rowCount() === 0) {
        fail(404, 'Review not found.');
    }
    echo json_encode(['ok' => true]);
    exit;
}

fail(400, 'Unknown action.');
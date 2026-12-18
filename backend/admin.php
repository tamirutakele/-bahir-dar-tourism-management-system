<?php
require __DIR__ . '/cors.php';
require __DIR__ . '/db.php';
require __DIR__ . '/session.php';

// If any query fails, send the real error as JSON so the page can show it.
set_exception_handler(function (Throwable $e) {
    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode(['error' => 'Server error: ' . $e->getMessage()]);
});

function fail(int $code, string $msg): void
{
    http_response_code($code);
    echo json_encode(['error' => $msg]);
    exit;
}

require_admin($pdo);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $d = json_decode(file_get_contents('php://input'), true) ?? [];
    $action = $d['action'] ?? '';

    if ($action === 'add_destination') {
        $name = trim($d['name'] ?? '');
        if ($name === '') fail(400, 'Name is required.');
        $s = $pdo->prepare('INSERT INTO destinations (name, location, description) VALUES (?, ?, ?)');
        $s->execute([$name, trim($d['location'] ?? ''), trim($d['description'] ?? '')]);
        echo json_encode(['ok' => true]);
        exit;
    }

    if ($action === 'add_package') {
        $destId = (int)($d['destination_id'] ?? 0);
        $name   = trim($d['package_name'] ?? '');
        $price  = (float)($d['price'] ?? 0);
        $days   = (int)($d['duration_days'] ?? 0);
        if ($destId < 1 || $name === '' || $price < 0 || $days < 1) {
            fail(400, 'Fill in all package fields correctly.');
        }
        $s = $pdo->prepare('INSERT INTO tour_packages (destination_id, package_name, price, duration_days) VALUES (?, ?, ?, ?)');
        $s->execute([$destId, $name, $price, $days]);
        echo json_encode(['ok' => true]);
        exit;
    }

    if ($action === 'update_destination') {
        $id   = (int)($d['id'] ?? 0);
        $name = trim($d['name'] ?? '');
        if ($id < 1 || $name === '') fail(400, 'Name is required.');
        $s = $pdo->prepare('UPDATE destinations SET name = ?, location = ?, description = ? WHERE id = ?');
        $s->execute([$name, trim($d['location'] ?? ''), trim($d['description'] ?? ''), $id]);
        echo json_encode(['ok' => true]);
        exit;
    }

    if ($action === 'update_package') {
        $id    = (int)($d['id'] ?? 0);
        $name  = trim($d['package_name'] ?? '');
        $price = (float)($d['price'] ?? 0);
        $days  = (int)($d['duration_days'] ?? 0);
        if ($id < 1 || $name === '' || $price < 0 || $days < 1) {
            fail(400, 'Fill in all package fields correctly.');
        }
        $s = $pdo->prepare('UPDATE tour_packages SET package_name = ?, price = ?, duration_days = ? WHERE id = ?');
        $s->execute([$name, $price, $days, $id]);
        echo json_encode(['ok' => true]);
        exit;
    }

    if ($action === 'delete_package') {
        $id = (int)($d['id'] ?? 0);
        $c = $pdo->prepare('SELECT COUNT(*) FROM bookings WHERE package_id = ?');
        $c->execute([$id]);
        if ((int)$c->fetchColumn() > 0) {
            fail(409, 'This package has bookings, so it cannot be deleted.');
        }
        $s = $pdo->prepare('DELETE FROM tour_packages WHERE id = ?');
        $s->execute([$id]);
        echo json_encode(['ok' => true]);
        exit;
    }

    if ($action === 'delete_destination') {
        $id = (int)($d['id'] ?? 0);
        $c = $pdo->prepare('SELECT COUNT(*) FROM tour_packages WHERE destination_id = ?');
        $c->execute([$id]);
        if ((int)$c->fetchColumn() > 0) {
            fail(409, 'This destination still has packages. Delete its packages first.');
        }
        $c = $pdo->prepare('SELECT COUNT(*) FROM reviews WHERE destination_id = ?');
        $c->execute([$id]);
        if ((int)$c->fetchColumn() > 0) {
            fail(409, 'This destination has reviews, so it cannot be deleted.');
        }
        $s = $pdo->prepare('DELETE FROM destinations WHERE id = ?');
        $s->execute([$id]);
        echo json_encode(['ok' => true]);
        exit;
    }

    if ($action === 'set_user_role') {
        $role = $d['role'] ?? '';
        if (!in_array($role, ['tourist', 'admin'], true)) fail(400, 'Invalid role.');
        $s = $pdo->prepare('UPDATE users SET role = ? WHERE id = ?');
        $s->execute([$role, (int)($d['user_id'] ?? 0)]);
        echo json_encode(['ok' => true]);
        exit;
    }

    if ($action === 'set_review_status') {
        $status = $d['status'] ?? '';
        if (!in_array($status, ['pending', 'approved', 'rejected'], true)) fail(400, 'Invalid status.');
        $s = $pdo->prepare('UPDATE reviews SET status = ? WHERE id = ?');
        $s->execute([$status, (int)($d['review_id'] ?? 0)]);
        echo json_encode(['ok' => true]);
        exit;
    }

    if ($action === 'set_booking_status') {
        $status = $d['status'] ?? '';
        if (!in_array($status, ['pending', 'confirmed', 'cancelled'], true)) fail(400, 'Invalid status.');
        $s = $pdo->prepare('UPDATE bookings SET status = ? WHERE id = ?');
        $s->execute([$status, (int)($d['booking_id'] ?? 0)]);
        echo json_encode(['ok' => true]);
        exit;
    }

    fail(400, 'Unknown action.');
}

// GET: send everything the Admin page needs.
$stats = $pdo->query(
    "SELECT
        (SELECT COUNT(*) FROM users) AS users,
        (SELECT COUNT(*) FROM bookings) AS bookings,
        (SELECT COUNT(*) FROM reviews WHERE status = 'pending') AS pending_reviews,
        (SELECT COUNT(*) FROM payments WHERE payment_status = 'paid') AS payments,
        (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE payment_status = 'paid') AS revenue"
)->fetch();

$bookings = $pdo->query(
    "SELECT b.id, b.booking_date, b.travel_date, b.people, b.status,
            u.full_name, u.email,
            p.package_name, p.price, (p.price * b.people) AS total,
            d.name AS destination,
            (SELECT pay.payment_status FROM payments pay
              WHERE pay.booking_id = b.id ORDER BY pay.id DESC LIMIT 1) AS payment_status
       FROM bookings b
       JOIN users u ON u.id = b.user_id
       JOIN tour_packages p ON p.id = b.package_id
       JOIN destinations d ON d.id = p.destination_id
      ORDER BY b.id DESC"
)->fetchAll();

$users = $pdo->query(
    'SELECT id, full_name, email, role, created_at FROM users ORDER BY id'
)->fetchAll();

$payments = $pdo->query(
    "SELECT pay.id, pay.booking_id, pay.amount, pay.payment_method,
            pay.payment_status, pay.payment_date,
            u.full_name, p.package_name
       FROM payments pay
       JOIN bookings b ON b.id = pay.booking_id
       JOIN users u ON u.id = b.user_id
       JOIN tour_packages p ON p.id = b.package_id
      ORDER BY pay.id DESC"
)->fetchAll();

$reviews = $pdo->query(
    "SELECT r.id, r.rating, r.comment, r.status,
            u.full_name, d.name AS destination
       FROM reviews r
       JOIN users u ON u.id = r.user_id
       JOIN destinations d ON d.id = r.destination_id
      ORDER BY r.id DESC"
)->fetchAll();

$destinations = $pdo->query(
    'SELECT id, name FROM destinations ORDER BY name'
)->fetchAll();

// Contact messages sent by visitors, newest first.
$messages = $pdo->query(
    'SELECT id, full_name, email, message, created_at
       FROM messages
      ORDER BY id DESC'
)->fetchAll();

// For the Manage tab: every destination with its packages.
$manageDest = $pdo->query(
    'SELECT id, name, location, description FROM destinations ORDER BY name'
)->fetchAll();

$managePkg = $pdo->query(
    'SELECT p.id, p.destination_id, p.package_name, p.price, p.duration_days,
            (SELECT COUNT(*) FROM bookings b WHERE b.package_id = p.id) AS bookings
       FROM tour_packages p
      ORDER BY p.id'
)->fetchAll();

foreach ($manageDest as &$md) {
    $md['packages'] = array_values(array_filter(
        $managePkg,
        fn($p) => (int)$p['destination_id'] === (int)$md['id']
    ));
}
unset($md);

echo json_encode([
    'stats'        => $stats,
    'bookings'     => $bookings,
    'users'        => $users,
    'payments'     => $payments,
    'reviews'      => $reviews,
    'destinations' => $destinations,
    'messages'     => $messages,
    'manage'       => $manageDest,
]);
<?php
require __DIR__ . '/db.php';
require __DIR__ . '/session.php';
require __DIR__ . '/ticket_code.php';

$userId = require_login();
$q = $pdo->prepare("SELECT role FROM users WHERE id = ?");
$q->execute([$userId]);
if ($q->fetchColumn() !== 'admin') {
    http_response_code(403);
    exit('Admins only');
}

$code = trim($_GET['code'] ?? '');
$message = '';
if ($code !== '') {
    $id = (int)(explode('-', $code)[1] ?? 0);
    $message = 'INVALID ticket';
    if (hash_equals(ticket_code($id), $code)) {
        $s = $pdo->prepare(
            "SELECT u.full_name, p.package_name, b.people, b.travel_date
               FROM bookings b
               JOIN users u ON u.id = b.user_id
               JOIN tour_packages p ON p.id = b.package_id
              WHERE b.id = ? AND b.status <> 'cancelled'
                AND EXISTS (SELECT 1 FROM payments
                             WHERE booking_id = b.id AND payment_status = 'paid')"
        );
        $s->execute([$id]);
        if ($r = $s->fetch()) {
            $message = "VALID: {$r['full_name']}, {$r['package_name']}, "
                     . "{$r['people']} people, date: " . ($r['travel_date'] ?: 'not set');
        }
    }
}
?>
<!DOCTYPE html>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Check ticket</title>
<body style="font-family: Arial; max-width: 500px; margin: 40px auto; padding: 0 16px">
<h2>Check a ticket</h2>
<form>
  <input name="code" placeholder="BDT-..." required style="padding: 10px; width: 65%">
  <button style="padding: 10px 20px">Check</button>
</form>
<h3><?= htmlspecialchars($message, ENT_QUOTES, 'UTF-8') ?></h3>
</body>
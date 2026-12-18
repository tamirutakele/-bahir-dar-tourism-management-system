<?php
require __DIR__ . '/db.php';
require __DIR__ . '/session.php';
require __DIR__ . '/ticket_code.php';

$userId = require_login();

$stmt = $pdo->prepare(
    "SELECT b.id, b.travel_date, b.people, u.full_name, p.package_name,
            pay.amount, pay.payment_method
       FROM bookings b
       JOIN users u ON u.id = b.user_id
       JOIN tour_packages p ON p.id = b.package_id
       JOIN payments pay ON pay.booking_id = b.id AND pay.payment_status = 'paid'
      WHERE b.user_id = ? AND b.status <> 'cancelled'
      ORDER BY b.id DESC"
);
$stmt->execute([$userId]);
$rows = [];
foreach ($stmt->fetchAll() as $r) {
    $rows[$r['id']] = $r; // one ticket per booking
}

function e($v): string
{
    return htmlspecialchars((string)$v, ENT_QUOTES, 'UTF-8');
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>My tickets</title>
<style>
  body { font-family: Arial, sans-serif; background: #f1f5f9; padding: 20px; }
  .box { max-width: 480px; margin: 0 auto 24px; background: #fff; padding: 24px; border-radius: 14px; border-top: 6px solid #0f766e; text-align: center; }
  .qr img, .qr canvas { margin: 0 auto; }
  @media print { button { display: none; } .box { break-inside: avoid; } }
</style>
</head>
<body>
<?php if (!$rows): ?>
  <div class="box">You have no paid bookings yet.</div>
<?php endif; ?>

<?php foreach ($rows as $r): $code = ticket_code($r['id']); ?>
  <div class="box">
    <h2>Bahir Dar Tourism</h2>
    <p><b><?= e($r['package_name']) ?></b></p>
    <p>Tourist: <?= e($r['full_name']) ?></p>
    <p>People: <?= e($r['people']) ?> | Date: <?= e($r['travel_date'] ?: 'not set') ?></p>
    <p>Paid: <?= number_format((float)$r['amount'], 2) ?> ETB (<?= e($r['payment_method']) ?>)</p>
    <div class="qr" data-code="<?= e($code) ?>"></div>
    <p><b><?= e($code) ?></b></p>
  </div>
<?php endforeach; ?>

<p style="text-align:center"><button onclick="window.print()">Print / Save as PDF</button></p>

<script src="qrcode.min.js"></script>
<script>
document.querySelectorAll('.qr').forEach(function (el) {
  new QRCode(el, { text: el.dataset.code, width: 160, height: 160 });
});
</script>
</body>
</html>
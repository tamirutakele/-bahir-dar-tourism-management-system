<?php
require __DIR__ . '/cors.php';
require __DIR__ . '/db.php';
require __DIR__ . '/session.php';

$userId = require_login();

$stmt = $pdo->prepare(
    "SELECT b.id, b.booking_date, b.travel_date, b.people, b.status,
            p.package_name, p.price,
            (p.price * b.people) AS total,
            d.name AS destination,
            (SELECT pay.payment_status FROM payments pay
              WHERE pay.booking_id = b.id ORDER BY pay.id DESC LIMIT 1) AS payment_status
       FROM bookings b
       JOIN tour_packages p ON p.id = b.package_id
       JOIN destinations d  ON d.id = p.destination_id
      WHERE b.user_id = ?
      ORDER BY b.id DESC"
);
$stmt->execute([$userId]);

echo json_encode($stmt->fetchAll());
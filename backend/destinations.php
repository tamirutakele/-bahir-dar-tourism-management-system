<?php
require __DIR__ . '/cors.php';
require __DIR__ . '/db.php';

$sql = "SELECT d.id, d.name, d.location, d.description, d.image,
               p.id AS package_id, p.package_name, p.price, p.duration_days
        FROM destinations d
        LEFT JOIN tour_packages p ON p.destination_id = d.id
        ORDER BY d.name, p.id";

echo json_encode($pdo->query($sql)->fetchAll());
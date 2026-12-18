<?php
require __DIR__ . '/db.php';

$pdo->exec("CREATE TABLE IF NOT EXISTS messages (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)");

echo "The messages table is ready.";
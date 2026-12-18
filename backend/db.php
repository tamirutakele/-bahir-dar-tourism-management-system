<?php

// Load private PostgreSQL configuration
$configFile = __DIR__ . '/config.local.php';

if (!file_exists($configFile)) {
    error_log('Database configuration file is missing.');

    http_response_code(500);
    header('Content-Type: application/json');

    echo json_encode([
        'success' => false,
        'error' => 'Database configuration is missing.'
    ]);

    exit;
}

$config = require $configFile;

$host     = $config['host'];
$port     = $config['port'];
$dbname   = $config['dbname'];
$username = $config['username'];
$password = $config['password'];

try {

    $pdo = new PDO(
        "pgsql:host=$host;port=$port;dbname=$dbname",
        $username,
        $password,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false
        ]
    );

} catch (PDOException $e) {

    error_log("Database connection error: " . $e->getMessage());

    http_response_code(500);
    header('Content-Type: application/json');

    echo json_encode([
        'success' => false,
        'error' => 'Database connection failed.'
    ]);

    exit;
}
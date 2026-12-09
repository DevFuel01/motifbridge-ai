<?php
/**
 * MotifBridge AI - CLI Database Seed & Verification Helper
 * Run via CLI: php database/seed.php
 */

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit('This setup helper may only be executed from the command line.');
}

require_once dirname(__DIR__) . '/config/config.php';

$host = mb_config('db_host', '127.0.0.1');
$port = mb_config('db_port', '3306');
$user = mb_config('db_user', 'root');
$pass = mb_config('db_pass', '');
$sqlPath = __DIR__ . '/database.sql';

if (!is_file($sqlPath)) {
    fwrite(STDERR, "Error: database/database.sql not found.\n");
    exit(1);
}

try {
    $pdo = new PDO("mysql:host={$host};port={$port};charset=utf8mb4", $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    ]);
    $sql = file_get_contents($sqlPath);
    if ($sql === false) {
        throw new RuntimeException('Unable to read database.sql.');
    }
    $pdo->exec($sql);
    echo "MotifBridge AI database schema and curated seed data imported successfully.\n";
} catch (Throwable $e) {
    fwrite(STDERR, 'Database setup failed: ' . $e->getMessage() . "\n");
    exit(1);
}

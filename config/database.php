<?php
/**
 * MotifBridge AI - PDO Database Connection Helper
 */

declare(strict_types=1);

require_once __DIR__ . '/config.php';

function mb_db(): PDO
{
    static $pdo = null;

    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $host = mb_config('db_host', '127.0.0.1');
    $port = mb_config('db_port', '3306');
    $name = mb_config('db_name', 'motifbridge_ai');
    $user = mb_config('db_user', 'root');
    $pass = mb_config('db_pass', '');

    $dsn = sprintf('mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4', $host, $port, $name);

    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ];

    try {
        $pdo = new PDO($dsn, $user, $pass, $options);
    } catch (PDOException $e) {
        error_log('[MotifBridge DB] Connection failed: ' . $e->getMessage());
        throw new RuntimeException('Database connection unavailable. Please verify database setup.');
    }

    return $pdo;
}

function mb_db_available(): bool
{
    try {
        mb_db()->query('SELECT 1');
        return true;
    } catch (Throwable) {
        return false;
    }
}

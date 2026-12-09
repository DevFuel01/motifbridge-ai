<?php
/**
 * MotifBridge AI - Protected Admin Pure-PHP MySQL Database Backup Utility
 * Works on any XAMPP or cPanel shared host without requiring shell exec or mysqldump.
 */
declare(strict_types=1);

require_once dirname(__DIR__, 2) . '/includes/bootstrap.php';

mb_require_method('POST');
$admin = mb_require_admin();
$body = !empty($_POST) ? $_POST : mb_get_json_body();
mb_require_csrf(!empty($_POST) ? null : $body);

try {
    $pdo = mb_db();
    $tables = $pdo->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN);

    mb_log_admin_audit($admin['id'], 'database_backup_exported', 'system', null, ['tables' => count($tables)]);

    $filename = 'motifbridge_backup_' . gmdate('Ymd_His') . '.sql';
    header('Content-Type: application/sql; charset=utf-8');
    header('Content-Disposition: attachment; filename="' . $filename . '"');
    header('X-Content-Type-Options: nosniff');

    echo "-- MotifBridge AI Database Backup\n";
    echo "-- Generated UTC: " . gmdate('Y-m-d H:i:s') . "\n";
    echo "-- Exported by Admin: " . $admin['email'] . "\n";
    echo "SET NAMES utf8mb4;\nSET FOREIGN_KEY_CHECKS = 0;\n\n";

    foreach ($tables as $table) {
        $safeTable = str_replace('`', '', (string)$table);
        $createRow = $pdo->query("SHOW CREATE TABLE `{$safeTable}`")->fetch(PDO::FETCH_NUM);
        if (!$createRow || empty($createRow[1])) {
            continue;
        }
        echo "-- --------------------------------------------------------\n";
        echo "-- Table structure for `{$safeTable}`\n";
        echo "DROP TABLE IF EXISTS `{$safeTable}`;\n";
        echo $createRow[1] . ";\n\n";

        $rows = $pdo->query("SELECT * FROM `{$safeTable}`")->fetchAll(PDO::FETCH_ASSOC);
        if (empty($rows)) {
            continue;
        }

        $cols = array_keys($rows[0]);
        $colList = implode(', ', array_map(static fn ($c) => '`' . str_replace('`', '', (string)$c) . '`', $cols));

        foreach ($rows as $row) {
            $vals = [];
            foreach ($cols as $col) {
                $val = $row[$col];
                if ($val === null) {
                    $vals[] = 'NULL';
                } elseif (is_int($val) || is_float($val)) {
                    $vals[] = (string)$val;
                } else {
                    $vals[] = $pdo->quote((string)$val);
                }
            }
            echo "INSERT INTO `{$safeTable}` ({$colList}) VALUES (" . implode(', ', $vals) . ");\n";
        }
        echo "\n";
    }

    echo "SET FOREIGN_KEY_CHECKS = 1;\n";
    exit;
} catch (Throwable $e) {
    mb_log_error('api.admin.backup', $e->getMessage());
    mb_json_error('Database backup export failed.', 500);
}

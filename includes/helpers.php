<?php
/**
 * MotifBridge AI - Common Backend Helpers
 */

declare(strict_types=1);

function mb_json_response(array $payload, int $statusCode = 200): never
{
    if (!headers_sent()) {
        http_response_code($statusCode);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
    }
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function mb_json_error(string $message, int $statusCode = 400, array $extra = []): never
{
    mb_json_response(array_merge([
        'ok'    => false,
        'error' => $message,
    ], $extra), $statusCode);
}

function mb_require_method(string|array $methods): void
{
    $allowed = is_array($methods) ? $methods : [$methods];
    $current = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
    if (!in_array($current, $allowed, true)) {
        mb_json_error('Method not allowed.', 405);
    }
}

function mb_get_json_body(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        mb_json_error('Invalid JSON request payload.', 400);
    }
    return $decoded;
}

function mb_e(?string $value): string
{
    return htmlspecialchars((string)$value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function mb_str_clean(mixed $value, int $maxLength = 500): string
{
    $str = trim((string)$value);
    $str = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $str) ?? '';
    if (mb_strlen($str) > $maxLength) {
        $str = mb_substr($str, 0, $maxLength);
    }
    return $str;
}

function mb_slugify(string $text): string
{
    $slug = strtolower(trim($text));
    $slug = preg_replace('/[^a-z0-9]+/', '-', $slug) ?? '';
    $slug = trim($slug, '-');
    return $slug !== '' ? $slug : 'item-' . bin2hex(random_bytes(4));
}

function mb_client_ip(): string
{
    return (string)($_SERVER['REMOTE_ADDR'] ?? '127.0.0.1');
}

function mb_log_error(string $context, string $message): void
{
    $logDir = MOTIFBRIDGE_ROOT . '/storage/logs';
    if (!is_dir($logDir)) {
        @mkdir($logDir, 0750, true);
    }
    $line = sprintf("[%s] [%s] %s\n", date('Y-m-d H:i:s'), $context, $message);
    @file_put_contents($logDir . '/app.log', $line, FILE_APPEND | LOCK_EX);
}

function mb_log_activity(int $userId, string $type, string $summary, ?int $targetId = null): void
{
    try {
        $stmt = mb_db()->prepare(
            'INSERT INTO user_activity_log (user_id, activity_type, summary, target_id) VALUES (:uid, :t, :s, :tid)'
        );
        $stmt->execute([
            ':uid' => $userId,
            ':t'   => mb_str_clean($type, 60),
            ':s'   => mb_str_clean($summary, 255),
            ':tid' => $targetId,
        ]);
    } catch (Throwable $e) {
        mb_log_error('activity', $e->getMessage());
    }
}

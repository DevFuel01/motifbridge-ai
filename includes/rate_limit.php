<?php
/**
 * MotifBridge AI - File-Backed Sliding Window Rate Limiter
 */

declare(strict_types=1);

function mb_rate_limit_check(string $bucket, ?int $maxRequests = null, ?int $windowSeconds = null): array
{
    $defaultMax = function_exists('mb_get_app_setting')
        ? (int)mb_get_app_setting('ai_rate_limit_max', mb_config('ai_rate_limit_max', 15))
        : (int)mb_config('ai_rate_limit_max', 15);
    $max = $maxRequests ?? max(3, $defaultMax);
    $window = $windowSeconds ?? (int)mb_config('ai_rate_limit_window', 300);

    $dir = MOTIFBRIDGE_ROOT . '/storage/rate_limits';
    if (!is_dir($dir)) {
        @mkdir($dir, 0750, true);
    }

    $identity = isset($_SESSION['user_id'])
        ? 'u_' . (int)$_SESSION['user_id']
        : 'ip_' . sha1(mb_client_ip());

    $file = $dir . '/' . preg_replace('/[^a-zA-Z0-9_\-]/', '_', $bucket . '_' . $identity) . '.json';
    $now = time();

    $fh = @fopen($file, 'c+');
    if ($fh === false) {
        return ['allowed' => true, 'remaining' => $max, 'retry_after' => 0];
    }

    flock($fh, LOCK_EX);
    $raw = stream_get_contents($fh);
    $timestamps = json_decode($raw ?: '[]', true);
    if (!is_array($timestamps)) {
        $timestamps = [];
    }

    $cutoff = $now - $window;
    $timestamps = array_values(array_filter($timestamps, static fn ($t) => is_int($t) && $t > $cutoff));

    if (count($timestamps) >= $max) {
        $oldest = min($timestamps);
        $retryAfter = max(1, ($oldest + $window) - $now);
        flock($fh, LOCK_UN);
        fclose($fh);
        return [
            'allowed'     => false,
            'remaining'   => 0,
            'retry_after' => $retryAfter,
        ];
    }

    $timestamps[] = $now;
    ftruncate($fh, 0);
    rewind($fh);
    fwrite($fh, json_encode($timestamps));
    fflush($fh);
    flock($fh, LOCK_UN);
    fclose($fh);

    return [
        'allowed'     => true,
        'remaining'   => max(0, $max - count($timestamps)),
        'retry_after' => 0,
    ];
}

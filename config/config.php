<?php
/**
 * MotifBridge AI - Configuration Loader
 * Supports .env files, server environment variables, and config/local.php (for cPanel).
 */

declare(strict_types=1);

if (!defined('MOTIFBRIDGE_ROOT')) {
    define('MOTIFBRIDGE_ROOT', dirname(__DIR__));
}

/**
 * Parse a simple KEY=VALUE .env file without external dependencies.
 */
function mb_load_env_file(string $path): array
{
    if (!is_file($path) || !is_readable($path)) {
        return [];
    }

    $values = [];
    $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if ($lines === false) {
        return [];
    }

    foreach ($lines as $line) {
        $trimmed = trim($line);
        if ($trimmed === '' || str_starts_with($trimmed, '#')) {
            continue;
        }
        $pos = strpos($trimmed, '=');
        if ($pos === false) {
            continue;
        }
        $key = trim(substr($trimmed, 0, $pos));
        $val = trim(substr($trimmed, $pos + 1));

        if ($val !== '' && (($val[0] === '"' && str_ends_with($val, '"')) || ($val[0] === "'" && str_ends_with($val, "'")))) {
            $val = substr($val, 1, -1);
        }
        $values[$key] = $val;
    }

    return $values;
}

function mb_config(?string $key = null, mixed $default = null): mixed
{
    static $config = null;

    if ($config === null) {
        $envFile = mb_load_env_file(MOTIFBRIDGE_ROOT . '/.env');
        $localPhp = [];
        $localPath = MOTIFBRIDGE_ROOT . '/config/local.php';
        if (is_file($localPath) && is_readable($localPath)) {
            $loaded = require $localPath;
            if (is_array($loaded)) {
                $localPhp = $loaded;
            }
        }

        $resolve = static function (string $envKey, string $localKey, mixed $fallback) use ($envFile, $localPhp): mixed {
            if (array_key_exists($localKey, $localPhp) && $localPhp[$localKey] !== '') {
                return $localPhp[$localKey];
            }
            if (array_key_exists($envKey, $envFile) && $envFile[$envKey] !== '') {
                return $envFile[$envKey];
            }
            $sysVal = getenv($envKey);
            if ($sysVal !== false && $sysVal !== '') {
                return $sysVal;
            }
            return $fallback;
        };

        $toBool = static fn (mixed $v): bool => is_bool($v) ? $v : in_array(strtolower((string)$v), ['1', 'true', 'yes', 'on'], true);

        $config = [
            'app_name'               => (string)$resolve('APP_NAME', 'app_name', 'MotifBridge AI'),
            'app_env'                => (string)$resolve('APP_ENV', 'app_env', 'development'),
            'app_debug'              => $toBool($resolve('APP_DEBUG', 'app_debug', false)),
            'app_url'                => rtrim((string)$resolve('APP_URL', 'app_url', 'http://localhost/MotifBridgeAI'), '/'),

            'db_host'                => (string)$resolve('DB_HOST', 'db_host', '127.0.0.1'),
            'db_port'                => (string)$resolve('DB_PORT', 'db_port', '3306'),
            'db_name'                => (string)$resolve('DB_NAME', 'db_name', 'motifbridge_ai'),
            'db_user'                => (string)$resolve('DB_USER', 'db_user', 'root'),
            'db_pass'                => (string)$resolve('DB_PASS', 'db_pass', ''),

            'gemini_api_key'         => (string)$resolve('GEMINI_API_KEY', 'gemini_api_key', ''),
            'gemini_model'           => (string)$resolve('GEMINI_MODEL', 'gemini_model', 'gemini-3.5-flash-lite'),
            'gemini_fallback_models' => (string)$resolve('GEMINI_FALLBACK_MODELS', 'gemini_fallback_models', 'gemini-2.5-flash,gemini-4-hydrogen,gemini-3.1-flash-lite'),
            'gemini_api_base_url'    => rtrim((string)$resolve('GEMINI_API_BASE_URL', 'gemini_api_base_url', 'https://generativelanguage.googleapis.com/v1'), '/'),
            'gemini_timeout_seconds' => max(10, (int)$resolve('GEMINI_TIMEOUT_SECONDS', 'gemini_timeout_seconds', 45)),

            'session_lifetime'       => max(900, (int)$resolve('SESSION_LIFETIME', 'session_lifetime', 86400)),
            'ai_rate_limit_max'      => max(3, (int)$resolve('AI_RATE_LIMIT_MAX', 'ai_rate_limit_max', 15)),
            'ai_rate_limit_window'   => max(60, (int)$resolve('AI_RATE_LIMIT_WINDOW', 'ai_rate_limit_window', 300)),
            'max_upload_mb'          => max(1, min(15, (int)$resolve('MAX_UPLOAD_MB', 'max_upload_mb', 8))),
        ];
    }

    if ($key === null) {
        return $config;
    }

    return $config[$key] ?? $default;
}

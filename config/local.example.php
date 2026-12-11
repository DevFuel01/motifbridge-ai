<?php
/**
 * MotifBridge AI - Environment-Aware Local & cPanel Configuration Template
 *
 * Copy this file to config/local.php and fill in your credentials.
 * Never commit config/local.php to version control (it is gitignored).
 */

$host = strtolower((string)($_SERVER['HTTP_HOST'] ?? ''));
$isLocal = ($host !== '' && (str_starts_with($host, 'localhost') || str_starts_with($host, '127.0.0.1')))
    || (PHP_SAPI === 'cli' && (PHP_OS_FAMILY === 'Windows' || str_contains(strtolower(__DIR__), 'xampp')));

$isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
    || (isset($_SERVER['SERVER_PORT']) && (int)$_SERVER['SERVER_PORT'] === 443)
    || strtolower((string)($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '')) === 'https';

if ($isLocal) {
    return [
        'app_name'               => 'MotifBridge AI',
        'app_env'                => 'development',
        'app_debug'              => false,
        'app_url'                => 'http://localhost/MotifBridgeAI',

        'db_host'                => '127.0.0.1',
        'db_port'                => '3306',
        'db_name'                => 'motifbridge_ai',
        'db_user'                => 'root',
        'db_pass'                => '',

        'gemini_api_key'         => 'YOUR_GEMINI_API_KEY',
        'gemini_model'           => 'gemini-3.5-flash-lite',
        'gemini_fallback_models' => 'gemini-2.5-flash,gemini-4-hydrogen,gemini-3.1-flash-lite',
        'gemini_api_base_url'    => 'https://generativelanguage.googleapis.com/v1',
        'gemini_timeout_seconds' => 45,
    ];
}

return [
    'app_name'               => 'MotifBridge AI',
    'app_env'                => 'production',
    'app_debug'              => false,
    'app_url'                => ($isHttps ? 'https' : 'http') . '://innovart.devfuel.com.ng',

    'db_host'                => 'localhost',
    'db_port'                => '3306',
    'db_name'                => 'YOUR_CPANEL_DB_NAME',
    'db_user'                => 'YOUR_CPANEL_DB_USER',
    'db_pass'                => 'YOUR_CPANEL_DB_PASSWORD',

    'gemini_api_key'         => 'YOUR_GEMINI_API_KEY',
    'gemini_model'           => 'gemini-3.5-flash-lite',
    'gemini_fallback_models' => 'gemini-2.5-flash,gemini-4-hydrogen,gemini-3.1-flash-lite',
    'gemini_api_base_url'    => 'https://generativelanguage.googleapis.com/v1',
    'gemini_timeout_seconds' => 45,

    'session_lifetime'       => 86400,
    'ai_rate_limit_max'      => 15,
    'ai_rate_limit_window'   => 300,
    'max_upload_mb'          => 8,
];

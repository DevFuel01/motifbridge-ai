<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/bootstrap.php';
require_once dirname(__DIR__) . '/includes/gemini.php';

mb_require_method('GET');

mb_json_response([
    'ok'                => true,
    'app'               => mb_config('app_name', 'MotifBridge AI'),
    'organization'      => 'DevFuel Technologies Ltd.',
    'php_version'       => PHP_VERSION,
    'db_connected'      => mb_db_available(),
    'gemini_configured' => mb_gemini_is_configured(),
    'gemini_model'      => mb_gemini_model(),
    'timestamp'         => gmdate('c'),
]);

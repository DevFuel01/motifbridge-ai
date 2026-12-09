<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/bootstrap.php';
require_once dirname(__DIR__) . '/includes/gemini.php';

mb_require_method('GET');

mb_json_response([
    'ok'                => true,
    'authenticated'     => mb_current_user() !== null,
    'user'              => mb_current_user(),
    'csrf_token'        => mb_csrf_token(),
    'gemini_configured' => mb_gemini_is_configured(),
    'gemini_model'      => mb_gemini_model(),
    'db_available'      => mb_db_available(),
]);

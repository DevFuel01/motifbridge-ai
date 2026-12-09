<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/bootstrap.php';

mb_require_method('POST');
$body = mb_get_json_body();
mb_require_csrf($body);

mb_logout_user();
mb_start_session();

mb_json_response([
    'ok'         => true,
    'csrf_token' => mb_csrf_token(),
    'message'    => 'You have been signed out.',
]);

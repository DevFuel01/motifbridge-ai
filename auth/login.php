<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/bootstrap.php';

mb_require_method('POST');
$body = mb_get_json_body();
mb_require_csrf($body);

try {
    $user = mb_login_user(
        (string)($body['email'] ?? ''),
        (string)($body['password'] ?? '')
    );

    mb_json_response([
        'ok'         => true,
        'user'       => $user,
        'csrf_token' => mb_csrf_token(),
        'message'    => 'Signed in successfully.',
    ]);
} catch (InvalidArgumentException $e) {
    mb_json_error($e->getMessage(), 401);
} catch (Throwable $e) {
    mb_log_error('auth.login', $e->getMessage());
    mb_json_error('Sign in failed due to a server issue. Please try again.', 500);
}

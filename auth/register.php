<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/bootstrap.php';

mb_require_method('POST');
$body = mb_get_json_body();
mb_require_csrf($body);

try {
    $user = mb_register_user(
        (string)($body['full_name'] ?? ''),
        (string)($body['email'] ?? ''),
        (string)($body['password'] ?? ''),
        (string)($body['organization'] ?? '')
    );

    mb_json_response([
        'ok'         => true,
        'user'       => $user,
        'csrf_token' => mb_csrf_token(),
        'message'    => 'Account created successfully. Welcome to MotifBridge AI!',
    ], 201);
} catch (InvalidArgumentException $e) {
    mb_json_error($e->getMessage(), 422);
} catch (Throwable $e) {
    mb_log_error('auth.register', $e->getMessage());
    mb_json_error('Registration could not be completed right now. Please try again.', 500);
}

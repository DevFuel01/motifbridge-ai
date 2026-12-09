<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/bootstrap.php';
require_once dirname(__DIR__) . '/includes/rate_limit.php';

mb_require_method('POST');
$body = mb_get_json_body();
mb_require_csrf($body);

$rate = mb_rate_limit_check('password_reset', 5, 600);
if (!$rate['allowed']) {
    mb_json_error('Too many password reset attempts. Please wait before trying again.', 429);
}

$email = strtolower(trim((string)($body['email'] ?? '')));
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    mb_json_error('Please enter a valid email address.', 422);
}

try {
    $pdo = mb_db();
    $stmt = $pdo->prepare('SELECT id, full_name, email FROM users WHERE email = :email LIMIT 1');
    $stmt->execute([':email' => $email]);
    $user = $stmt->fetch();

    $devToken = null;
    if ($user) {
        $rawToken = bin2hex(random_bytes(24));
        $tokenHash = hash('sha256', $rawToken);
        $expiresAt = date('Y-m-d H:i:s', time() + 1800); // 30 minutes

        $ins = $pdo->prepare(
            'INSERT INTO password_resets (user_id, token_hash, expires_at) VALUES (:uid, :thash, :exp)'
        );
        $ins->execute([
            ':uid'   => (int)$user['id'],
            ':thash' => $tokenHash,
            ':exp'   => $expiresAt,
        ]);

        // Attempt optional PHP mail() when configured in production; safely provide dev token only on localhost development
        if (mb_config('app_env') === 'development') {
            $devToken = $rawToken;
        } else {
            $resetLink = mb_config('app_url') . '/#reset-password?token=' . urlencode($rawToken);
            @mail(
                $email,
                'MotifBridge AI — Password Reset Instructions',
                "Hello {$user['full_name']},\n\nUse this secure link within 30 minutes to reset your MotifBridge AI password:\n{$resetLink}\n\nIf you did not request this, you may safely ignore this email."
            );
        }
    }

    // Generic message prevents account enumeration
    $resp = [
        'ok'      => true,
        'message' => 'If an account matches that email, a password reset token has been generated (valid for 30 minutes).',
    ];
    if ($devToken !== null) {
        $resp['dev_reset_token'] = $devToken;
        $resp['dev_note'] = 'Local development mode: use this token directly in the Reset Password form below.';
    }
    mb_json_response($resp);
} catch (Throwable $e) {
    mb_log_error('auth.forgot_password', $e->getMessage());
    mb_json_error('Password reset request could not be processed right now.', 500);
}

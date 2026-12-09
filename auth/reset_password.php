<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/bootstrap.php';

mb_require_method('POST');
$body = mb_get_json_body();
mb_require_csrf($body);

$rawToken = trim((string)($body['token'] ?? ''));
$newPassword = (string)($body['new_password'] ?? '');

if (strlen($rawToken) < 20) {
    mb_json_error('Invalid or missing reset token.', 422);
}
if (strlen($newPassword) < 8) {
    mb_json_error('New password must be at least 8 characters long.', 422);
}

try {
    $pdo = mb_db();
    $hash = hash('sha256', $rawToken);

    $stmt = $pdo->prepare(
        'SELECT id, user_id, expires_at, used_at FROM password_resets WHERE token_hash = :thash LIMIT 1'
    );
    $stmt->execute([':thash' => $hash]);
    $row = $stmt->fetch();

    if (!$row || !empty($row['used_at']) || strtotime((string)$row['expires_at']) < time()) {
        mb_json_error('This password reset token is invalid or has expired.', 422);
    }

    $pdo->beginTransaction();
    $pwHash = password_hash($newPassword, PASSWORD_DEFAULT);
    $pdo->prepare('UPDATE users SET password_hash = :pw WHERE id = :uid')->execute([
        ':pw'  => $pwHash,
        ':uid' => (int)$row['user_id'],
    ]);
    $pdo->prepare('UPDATE password_resets SET used_at = NOW() WHERE id = :id')->execute([':id' => (int)$row['id']]);
    $pdo->commit();

    mb_log_activity((int)$row['user_id'], 'password_reset', 'Updated account password securely');
    mb_create_notification(
        (int)$row['user_id'],
        'security',
        'Account Password Updated',
        'Your MotifBridge AI account password was recently changed. If you did not request this, please contact support immediately.',
        '#creations'
    );

    mb_json_response([
        'ok'      => true,
        'message' => 'Your password has been updated. You can now sign in with your new password.',
    ]);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    mb_log_error('auth.reset_password', $e->getMessage());
    mb_json_error('Unable to reset password right now.', 500);
}

<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/bootstrap.php';

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

try {
    $pdo = mb_db();

    if ($method === 'POST') {
        $body = mb_get_json_body();
        mb_require_csrf($body);
        $action = (string)($body['action'] ?? 'verify');

        if ($action === 'resend') {
            $user = mb_require_auth();
            $rawToken = bin2hex(random_bytes(24));
            $pdo->prepare('UPDATE users SET email_verification_token = :tok WHERE id = :uid')->execute([
                ':tok' => hash('sha256', $rawToken),
                ':uid' => $user['id'],
            ]);

            $resp = [
                'ok'      => true,
                'message' => 'A fresh email verification token has been generated.',
            ];
            if (mb_config('app_env') === 'development') {
                $resp['dev_verify_token'] = $rawToken;
            } else {
                $link = mb_config('app_url') . '/auth/verify_email.php?token=' . urlencode($rawToken);
                @mail($user['email'], 'Verify your MotifBridge AI Email', "Click to verify: {$link}");
            }
            mb_json_response($resp);
        }

        $rawToken = trim((string)($body['token'] ?? ''));
        if (strlen($rawToken) < 20) {
            mb_json_error('Invalid verification token.', 422);
        }

        $stmt = $pdo->prepare('SELECT id FROM users WHERE email_verification_token = :tok LIMIT 1');
        $stmt->execute([':tok' => hash('sha256', $rawToken)]);
        $row = $stmt->fetch();
        if (!$row) {
            mb_json_error('Verification token is invalid or already used.', 422);
        }

        $pdo->prepare('UPDATE users SET email_verified_at = NOW(), email_verification_token = NULL WHERE id = :id')
            ->execute([':id' => (int)$row['id']]);
        mb_log_activity((int)$row['id'], 'email_verified', 'Verified account email address');
        mb_create_notification(
            (int)$row['id'],
            'security',
            'Email Address Verified',
            'Your MotifBridge AI account email address has been verified.',
            '#creations'
        );

        mb_json_response(['ok' => true, 'message' => 'Email address verified successfully!']);
    }

    if ($method === 'GET' && !empty($_GET['token'])) {
        $rawToken = trim((string)$_GET['token']);
        $stmt = $pdo->prepare('SELECT id FROM users WHERE email_verification_token = :tok LIMIT 1');
        $stmt->execute([':tok' => hash('sha256', $rawToken)]);
        $row = $stmt->fetch();
        if ($row) {
            $pdo->prepare('UPDATE users SET email_verified_at = NOW(), email_verification_token = NULL WHERE id = :id')
                ->execute([':id' => (int)$row['id']]);
            header('Location: ../index.php?verified=1#creations');
            exit;
        }
        header('Location: ../index.php?verified=0#creations');
        exit;
    }

    mb_json_error('Invalid verification request.', 400);
} catch (Throwable $e) {
    mb_log_error('auth.verify_email', $e->getMessage());
    mb_json_error('Unable to verify email right now.', 500);
}

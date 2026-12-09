<?php
/**
 * MotifBridge AI - Lightweight Session Authentication
 */

declare(strict_types=1);

function mb_current_user(): ?array
{
    $userId = $_SESSION['user_id'] ?? null;
    if (!is_int($userId) && !ctype_digit((string)$userId)) {
        return null;
    }

    static $cachedUser = null;
    static $cachedId = null;

    $id = (int)$userId;
    if ($cachedId === $id && $cachedUser !== null) {
        return $cachedUser;
    }

    try {
        $stmt = mb_db()->prepare(
            'SELECT id, full_name, display_name, email, role, account_status, suspended_reason, preferred_language,
                    notification_prefs, organization, avatar_path, bio, country,
                    artistic_interests, creative_discipline, is_portfolio_public, privacy_json,
                    email_verified_at, accessibility_prefs, created_at
             FROM users WHERE id = :id LIMIT 1'
        );
        $stmt->execute([':id' => $id]);
        $user = $stmt->fetch();
        if (!$user || ($user['account_status'] ?? 'active') === 'suspended') {
            unset($_SESSION['user_id']);
            return null;
        }
        $user['id'] = (int)$user['id'];
        $user['is_portfolio_public'] = (bool)($user['is_portfolio_public'] ?? true);
        $user['email_verified'] = !empty($user['email_verified_at']);
        $user['preferred_language'] = (string)($user['preferred_language'] ?: 'en');
        if (is_string($user['accessibility_prefs'])) {
            $decoded = json_decode($user['accessibility_prefs'], true);
            $user['accessibility_prefs'] = is_array($decoded) ? $decoded : null;
        }
        if (is_string($user['privacy_json'])) {
            $decodedP = json_decode($user['privacy_json'], true);
            $user['privacy_json'] = is_array($decodedP) ? $decodedP : null;
        }
        $nPrefs = mb_default_notification_prefs();
        if (is_string($user['notification_prefs'])) {
            $decodedN = json_decode($user['notification_prefs'], true);
            if (is_array($decodedN)) {
                $nPrefs = array_merge($nPrefs, $decodedN);
            }
        }
        $user['notification_prefs'] = $nPrefs;
        $cachedUser = $user;
        $cachedId = $id;
        return $user;
    } catch (Throwable $e) {
        mb_log_error('auth', $e->getMessage());
        return null;
    }
}

function mb_require_auth(): array
{
    $user = mb_current_user();
    if ($user === null) {
        mb_json_error('Please sign in to perform this action.', 401);
    }
    return $user;
}

function mb_require_admin(): array
{
    $user = mb_require_auth();
    if (($user['role'] ?? '') !== 'admin') {
        mb_json_error('Administrator privileges are required for this operation.', 403);
    }
    return $user;
}

function mb_register_user(string $fullName, string $email, string $password, string $organization = ''): array
{
    $fullName = mb_str_clean($fullName, 120);
    $email = strtolower(trim($email));
    $organization = mb_str_clean($organization, 160);

    if (mb_strlen($fullName) < 2) {
        throw new InvalidArgumentException('Full name must be at least 2 characters.');
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        throw new InvalidArgumentException('Please enter a valid email address.');
    }
    if (strlen($password) < 8) {
        throw new InvalidArgumentException('Password must be at least 8 characters long.');
    }

    $pdo = mb_db();
    $check = $pdo->prepare('SELECT id FROM users WHERE email = :email LIMIT 1');
    $check->execute([':email' => $email]);
    if ($check->fetch()) {
        throw new InvalidArgumentException('An account with this email already exists.');
    }

    $hash = password_hash($password, PASSWORD_DEFAULT);
    $verifyToken = bin2hex(random_bytes(24));
    $defaultPrivacy = json_encode([
        'show_country'        => true,
        'show_bio'            => true,
        'allow_comments'      => true,
        'opt_out_ai_training' => true,
    ]);
    $stmt = $pdo->prepare(
        'INSERT INTO users (full_name, display_name, email, password_hash, role, account_status, preferred_language, notification_prefs, organization, is_portfolio_public, privacy_json, email_verification_token)
         VALUES (:full_name, :display_name, :email, :password_hash, :role, "active", "en", :nprefs, :organization, 1, :privacy, :vtok)'
    );
    $stmt->execute([
        ':full_name'     => $fullName,
        ':display_name'  => $fullName,
        ':email'         => $email,
        ':password_hash' => $hash,
        ':role'          => 'creator',
        ':nprefs'        => json_encode(mb_default_notification_prefs()),
        ':organization'  => $organization !== '' ? $organization : null,
        ':privacy'       => $defaultPrivacy,
        ':vtok'          => hash('sha256', $verifyToken),
    ]);

    $newId = (int)$pdo->lastInsertId();
    session_regenerate_id(true);
    $_SESSION['user_id'] = $newId;
    mb_log_activity($newId, 'account_created', 'Joined MotifBridge AI Creative Workspace');
    mb_create_notification(
        $newId,
        'welcome',
        'Welcome to MotifBridge AI!',
        'Your creative workspace is active. Generate deterministic patterns, analyze artwork with Gemini AI, or customize your creator profile anytime.',
        '#creations'
    );

    return [
        'id'                  => $newId,
        'full_name'           => $fullName,
        'display_name'        => $fullName,
        'email'               => $email,
        'role'                => 'creator',
        'organization'        => $organization !== '' ? $organization : null,
        'is_portfolio_public' => true,
        'email_verified'      => false,
        'dev_verify_token'    => mb_config('app_env') === 'development' ? $verifyToken : null,
    ];
}

function mb_login_user(string $email, string $password): array
{
    $email = strtolower(trim($email));
    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $password === '') {
        throw new InvalidArgumentException('Please enter a valid email and password.');
    }

    $stmt = mb_db()->prepare(
        'SELECT id, full_name, display_name, email, password_hash, role, account_status, suspended_reason, preferred_language,
                notification_prefs, organization, avatar_path, bio, country,
                artistic_interests, creative_discipline, is_portfolio_public, privacy_json, email_verified_at, accessibility_prefs
         FROM users WHERE email = :email LIMIT 1'
    );
    $stmt->execute([':email' => $email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, (string)$user['password_hash'])) {
        throw new InvalidArgumentException('Invalid email or password.');
    }
    if (($user['account_status'] ?? 'active') === 'suspended') {
        $reason = trim((string)($user['suspended_reason'] ?? ''));
        throw new InvalidArgumentException(
            'This account has been suspended by a platform administrator.' . ($reason !== '' ? " Reason: {$reason}" : '')
        );
    }

    session_regenerate_id(true);
    $_SESSION['user_id'] = (int)$user['id'];
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));

    unset($user['password_hash']);
    $user['id'] = (int)$user['id'];
    $user['is_portfolio_public'] = (bool)($user['is_portfolio_public'] ?? true);
    $user['email_verified'] = !empty($user['email_verified_at']);
    $user['preferred_language'] = (string)($user['preferred_language'] ?: 'en');
    if (is_string($user['privacy_json'])) {
        $user['privacy_json'] = json_decode($user['privacy_json'], true);
    }
    if (is_string($user['notification_prefs'])) {
        $user['notification_prefs'] = array_merge(mb_default_notification_prefs(), json_decode($user['notification_prefs'], true) ?: []);
    } else {
        $user['notification_prefs'] = mb_default_notification_prefs();
    }
    return $user;
}

function mb_logout_user(): void
{
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(
            session_name(),
            '',
            time() - 42000,
            $params['path'],
            $params['domain'],
            $params['secure'],
            $params['httponly']
        );
    }
    session_destroy();
}

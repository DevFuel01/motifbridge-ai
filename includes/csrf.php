<?php
/**
 * MotifBridge AI - CSRF Protection
 */

declare(strict_types=1);

function mb_csrf_token(): string
{
    if (empty($_SESSION['csrf_token']) || !is_string($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function mb_verify_csrf(?string $providedToken = null): bool
{
    $expected = $_SESSION['csrf_token'] ?? '';
    if (!is_string($expected) || $expected === '') {
        return false;
    }

    $token = $providedToken;
    if ($token === null) {
        $token = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? ($_POST['_csrf'] ?? null);
    }

    if (!is_string($token) || $token === '') {
        return false;
    }

    return hash_equals($expected, $token);
}

function mb_require_csrf(?array $jsonBody = null): void
{
    $token = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? ($_POST['_csrf'] ?? ($jsonBody['_csrf'] ?? null));
    if (!mb_verify_csrf(is_string($token) ? $token : null)) {
        mb_json_error('Invalid or expired security token. Please refresh and try again.', 403);
    }
}

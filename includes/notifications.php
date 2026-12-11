<?php
/**
 * MotifBridge AI - Notifications, Runtime App Settings, AI Telemetry/Cache & Admin Audit Helpers
 */

declare(strict_types=1);

function mb_default_notification_prefs(): array
{
    return [
        'welcome'             => true,
        'project_saved'       => true,
        'processing'          => true,
        'ai_complete'         => true,
        'community'           => true,
        'featured_collection' => true,
        'security'            => true,
    ];
}

/**
 * Create a persistent non-promotional notification if the user has that category enabled.
 */
function mb_create_notification(
    int $userId,
    string $category,
    string $title,
    string $message,
    ?string $actionHash = null
): void {
    $allowed = ['welcome', 'project_saved', 'processing', 'ai_complete', 'community', 'featured_collection', 'security'];
    if (!in_array($category, $allowed, true)) {
        return;
    }

    try {
        $pdo = mb_db();
        $pStmt = $pdo->prepare('SELECT notification_prefs FROM users WHERE id = :uid LIMIT 1');
        $pStmt->execute([':uid' => $userId]);
        $rawPrefs = $pStmt->fetchColumn();
        $prefs = mb_default_notification_prefs();
        if (is_string($rawPrefs) && $rawPrefs !== '') {
            $decoded = json_decode($rawPrefs, true);
            if (is_array($decoded)) {
                $prefs = array_merge($prefs, $decoded);
            }
        }
        // Account security alerts always remain enabled unless explicitly disabled
        if (empty($prefs[$category])) {
            return;
        }

        $stmt = $pdo->prepare(
            'INSERT INTO notifications (user_id, category, title, message, action_hash)
             VALUES (:uid, :cat, :title, :msg, :hash)'
        );
        $stmt->execute([
            ':uid'   => $userId,
            ':cat'   => $category,
            ':title' => mb_str_clean($title, 180),
            ':msg'   => mb_str_clean($message, 500),
            ':hash'  => $actionHash ? mb_str_clean($actionHash, 120) : null,
        ]);
    } catch (Throwable $e) {
        mb_log_error('notifications', $e->getMessage());
    }
}

/**
 * Read runtime setting from app_settings table with graceful fallback to config/default.
 */
function mb_get_app_setting(string $key, mixed $default = null): mixed
{
    static $settingsCache = null;

    if ($settingsCache === null) {
        $settingsCache = [];
        try {
            $rows = mb_db()->query('SELECT setting_key, setting_value FROM app_settings')->fetchAll();
            foreach ($rows as $row) {
                $settingsCache[(string)$row['setting_key']] = $row['setting_value'];
            }
        } catch (Throwable $e) {
            // Table may not exist yet during first install; fall back cleanly
        }
    }

    return array_key_exists($key, $settingsCache) ? $settingsCache[$key] : $default;
}

/**
 * Write an immutable RBAC audit log record for administrative operations.
 */
function mb_log_admin_audit(
    int $adminUserId,
    string $action,
    ?string $targetType = null,
    ?int $targetId = null,
    ?array $details = null
): void {
    try {
        $stmt = mb_db()->prepare(
            'INSERT INTO admin_audit_logs (admin_user_id, action, target_type, target_id, details_json, ip_address)
             VALUES (:uid, :act, :tt, :tid, :det, :ip)'
        );
        $stmt->execute([
            ':uid' => $adminUserId,
            ':act' => mb_str_clean($action, 80),
            ':tt'  => $targetType ? mb_str_clean($targetType, 60) : null,
            ':tid' => $targetId,
            ':det' => $details ? json_encode($details, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) : null,
            ':ip'  => mb_str_clean((string)($_SERVER['REMOTE_ADDR'] ?? ''), 45),
        ]);
    } catch (Throwable $e) {
        mb_log_error('admin_audit', $e->getMessage());
    }
}

/**
 * Record AI API request telemetry (latency, model, status, cache hit, failure codes).
 */
function mb_log_ai_usage(
    string $endpoint,
    ?string $model,
    string $aiStatus,
    int $responseTimeMs,
    bool $cachedHit = false,
    ?string $errorCode = null,
    string $languageCode = 'en'
): void {
    $validStatuses = ['live', 'cached', 'fallback', 'unavailable', 'error', 'quota_exceeded'];
    if (!in_array($aiStatus, $validStatuses, true)) {
        $aiStatus = 'error';
    }
    try {
        $user = function_exists('mb_current_user') ? mb_current_user() : null;
        $ip = (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown');
        $stmt = mb_db()->prepare(
            'INSERT INTO ai_usage_logs
             (user_id, endpoint, model, ai_status, error_code, response_time_ms, cached_hit, language_code, ip_hash)
             VALUES (:uid, :ep, :mod, :st, :ec, :ms, :ch, :lang, :iph)'
        );
        $stmt->execute([
            ':uid'  => $user ? (int)$user['id'] : null,
            ':ep'   => mb_str_clean($endpoint, 60),
            ':mod'  => $model ? mb_str_clean($model, 80) : null,
            ':st'   => $aiStatus,
            ':ec'   => $errorCode ? mb_str_clean($errorCode, 60) : null,
            ':ms'   => max(0, $responseTimeMs),
            ':ch'   => $cachedHit ? 1 : 0,
            ':lang' => mb_str_clean($languageCode, 10),
            ':iph'  => substr(hash('sha256', $ip), 0, 16),
        ]);
    } catch (Throwable $e) {
        mb_log_error('ai_telemetry', $e->getMessage());
    }
}

/**
 * Check per-user daily live AI quota from app_settings.
 */
function mb_ai_check_daily_quota(): array
{
    $limit = max(5, (int)mb_get_app_setting('ai_daily_user_quota', 60));
    try {
        $user = function_exists('mb_current_user') ? mb_current_user() : null;
        $pdo = mb_db();
        if ($user) {
            $stmt = $pdo->prepare(
                'SELECT COUNT(*) FROM ai_usage_logs
                 WHERE user_id = :uid AND ai_status = "live" AND created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)'
            );
            $stmt->execute([':uid' => (int)$user['id']]);
        } else {
            $ipHash = substr(hash('sha256', (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown')), 0, 16);
            $stmt = $pdo->prepare(
                'SELECT COUNT(*) FROM ai_usage_logs
                 WHERE user_id IS NULL AND ip_hash = :iph AND ai_status = "live" AND created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)'
            );
            $stmt->execute([':iph' => $ipHash]);
        }
        $used = (int)$stmt->fetchColumn();
        return ['allowed' => $used < $limit, 'used' => $used, 'limit' => $limit];
    } catch (Throwable $e) {
        return ['allowed' => true, 'used' => 0, 'limit' => $limit];
    }
}

/**
 * Server-side AI cache lookup by SHA-256 key (active TTL entries).
 */
function mb_ai_cache_get(string $cacheKey): ?array
{
    try {
        $stmt = mb_db()->prepare(
            'SELECT model, response_json FROM ai_cache WHERE cache_key = :ck AND expires_at > NOW() LIMIT 1'
        );
        $stmt->execute([':ck' => $cacheKey]);
        $row = $stmt->fetch();
        if (!$row) {
            return null;
        }
        $decoded = json_decode((string)$row['response_json'], true);
        if (!is_array($decoded)) {
            return null;
        }
        return ['model' => (string)$row['model'], 'data' => $decoded];
    } catch (Throwable $e) {
        return null;
    }
}

/**
 * Stale-while-unavailable cache fallback: if upstream AI is temporarily busy or quota-capped,
 * reuse a previously stored real Gemini response for the exact same prompt/image hash.
 */
function mb_ai_cache_get_stale(string $cacheKey): ?array
{
    try {
        $stmt = mb_db()->prepare(
            'SELECT model, response_json FROM ai_cache WHERE cache_key = :ck LIMIT 1'
        );
        $stmt->execute([':ck' => $cacheKey]);
        $row = $stmt->fetch();
        if (!$row) {
            return null;
        }
        $decoded = json_decode((string)$row['response_json'], true);
        if (!is_array($decoded)) {
            return null;
        }
        return ['model' => (string)$row['model'], 'data' => $decoded];
    } catch (Throwable $e) {
        return null;
    }
}

/**
 * Store a successful AI result in server-side cache with TTL from app_settings (default 24h).
 */
function mb_ai_cache_set(string $cacheKey, string $endpoint, string $model, array $data): void
{
    $ttl = max(60, min(604800, (int)mb_get_app_setting('ai_cache_ttl_seconds', 86400)));
    try {
        $stmt = mb_db()->prepare(
            'INSERT INTO ai_cache (cache_key, endpoint, model, response_json, expires_at)
             VALUES (:ck, :ep, :mod, :json, DATE_ADD(NOW(), INTERVAL :ttl SECOND))
             ON DUPLICATE KEY UPDATE model = VALUES(model), response_json = VALUES(response_json), expires_at = VALUES(expires_at)'
        );
        $stmt->bindValue(':ck', $cacheKey, PDO::PARAM_STR);
        $stmt->bindValue(':ep', mb_str_clean($endpoint, 60), PDO::PARAM_STR);
        $stmt->bindValue(':mod', mb_str_clean($model, 80), PDO::PARAM_STR);
        $stmt->bindValue(':json', json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), PDO::PARAM_STR);
        $stmt->bindValue(':ttl', $ttl, PDO::PARAM_INT);
        $stmt->execute();
    } catch (Throwable $e) {
        mb_log_error('ai_cache', $e->getMessage());
    }
}

/**
 * Multilingual AI instruction snippet preserving authentic African cultural terminology.
 */
function mb_ai_language_directive(string $langCode): string
{
    $map = [
        'en' => 'English',
        'ha' => 'Hausa',
        'yo' => 'Yoruba',
        'ig' => 'Igbo',
        'fr' => 'French',
    ];
    $code = strtolower(trim($langCode));
    if (!isset($map[$code]) || $code === 'en') {
        return '';
    }
    $langName = $map[$code];
    return "\nLANGUAGE REQUIREMENT: Write all descriptive prose, explanations, and suggestions naturally in {$langName}. Keep all JSON property keys in English. CRITICAL CULTURAL RULE: Never translate traditional African heritage terms blindly (preserve original terms such as Adire, Adire Eleko, Aso-Oke, Sanyan, Etu, Alaari, Kente, Adwinasa, Bògòlanfini, Ndebele, Sona, Ucu, Babban Riga) and explain them clearly in {$langName} when mentioned.";
}

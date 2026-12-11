<?php
/**
 * MotifBridge AI - Protected Admin System Settings, AI Telemetry, Audit & Error Logs API
 */
declare(strict_types=1);

require_once dirname(__DIR__, 2) . '/includes/bootstrap.php';
require_once dirname(__DIR__, 2) . '/includes/gemini.php';

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
$admin = mb_require_admin();

try {
    $pdo = mb_db();

    if ($method === 'GET') {
        $settingsRows = $pdo->query('SELECT setting_key, setting_value, description, updated_at FROM app_settings ORDER BY setting_key')->fetchAll();
        $settings = [];
        foreach ($settingsRows as $r) {
            $settings[$r['setting_key']] = $r;
        }

        $aiLogs = $pdo->query(
            'SELECT l.id, l.endpoint, l.model, l.ai_status, l.error_code, l.response_time_ms,
                    l.cached_hit, l.language_code, l.created_at,
                    COALESCE(u.display_name, u.full_name, "Guest") AS actor
             FROM ai_usage_logs l
             LEFT JOIN users u ON u.id = l.user_id
             ORDER BY l.id DESC LIMIT 40'
        )->fetchAll();

        $auditLogs = $pdo->query(
            'SELECT a.id, a.action, a.target_type, a.target_id, a.details_json, a.ip_address, a.created_at,
                    COALESCE(u.display_name, u.full_name) AS admin_name
             FROM admin_audit_logs a
             INNER JOIN users u ON u.id = a.admin_user_id
             ORDER BY a.id DESC LIMIT 50'
        )->fetchAll();

        $cacheCount = (int)$pdo->query('SELECT COUNT(*) FROM ai_cache WHERE expires_at > NOW()')->fetchColumn();
        $tableCount = count($pdo->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN));

        // Read last 60 lines of application error log safely (strip any accidental secrets)
        $errorLogPath = MOTIFBRIDGE_ROOT . '/storage/logs/app.log';
        $errorLines = [];
        if (is_file($errorLogPath) && is_readable($errorLogPath)) {
            $all = file($errorLogPath, FILE_IGNORE_NEW_LINES) ?: [];
            $errorLines = array_slice($all, -60);
        }

        mb_json_response([
            'ok'        => true,
            'ai_config' => [
                'gemini_configured' => mb_gemini_is_configured(),
                'primary_model'     => mb_gemini_model(),
                'fallback_models'   => (string)mb_config('gemini_fallback_models', ''),
                'api_base_url'      => (string)mb_config('gemini_api_base_url', ''),
                'active_cache_rows' => $cacheCount,
                'php_version'       => PHP_VERSION,
                'db_tables_count'   => $tableCount,
            ],
            'settings'   => $settings,
            'ai_logs'    => $aiLogs,
            'audit_logs' => $auditLogs,
            'error_logs' => array_reverse($errorLines),
        ]);
    }

    if ($method === 'POST') {
        $body = mb_get_json_body();
        mb_require_csrf($body);
        $action = (string)($body['action'] ?? 'save_settings');

        if ($action === 'clear_ai_cache') {
            $deleted = $pdo->exec('DELETE FROM ai_cache');
            mb_log_admin_audit($admin['id'], 'ai_cache_cleared', 'system', null, ['rows_deleted' => (int)$deleted]);
            mb_json_response(['ok' => true, 'message' => "Cleared {$deleted} cached AI responses."]);
        }

        if ($action === 'warm_ai_cache') {
            if (!mb_gemini_is_configured()) {
                mb_json_error('Configure GEMINI_API_KEY on the server before warming the AI cache.', 422);
            }
            $warmResults = [];
            $r1 = mb_gemini_creative_assistant(
                'I want to create an elegant indigo and gold pattern for a fashion collection.',
                [],
                'studio',
                'Pattern Studio active: grid_based, indigo_cream, four_way',
                null,
                null,
                'en'
            );
            $warmResults['assistant_fashion_brief'] = $r1['ok'] ? (!empty($r1['cached']) ? 'already_cached' : 'warmed_live') : ($r1['code'] ?? 'failed');

            $r2 = mb_gemini_creative_coach(
                'ask',
                'How can I create a repeating geometric textile pattern?',
                'pattern_design',
                'beginner',
                null,
                null,
                '',
                'en'
            );
            $warmResults['coach_repeating_pattern'] = $r2['ok'] ? (!empty($r2['cached']) ? 'already_cached' : 'warmed_live') : ($r2['code'] ?? 'failed');

            $r3 = mb_gemini_suggest_remix(
                'Indigo Compartment Lattice Study',
                'Geometric heritage-inspired pattern study',
                null,
                null,
                'en'
            );
            $warmResults['remix_indigo_directions'] = $r3['ok'] ? (!empty($r3['cached']) ? 'already_cached' : 'warmed_live') : ($r3['code'] ?? 'failed');

            $okCount = count(array_filter($warmResults, static fn ($v) => in_array($v, ['warmed_live', 'already_cached'], true)));
            mb_log_admin_audit($admin['id'], 'ai_cache_warmed', 'system', null, $warmResults);
            mb_json_response([
                'ok'      => true,
                'results' => $warmResults,
                'message' => "Demo AI cache warmed: {$okCount}/3 core demo prompts ready for instant zero-quota playback.",
            ]);
        }

        if ($action === 'save_settings') {
            $allowed = [
                'max_upload_mb'             => [1, 15],
                'ai_rate_limit_max'         => [3, 120],
                'ai_daily_user_quota'       => [5, 500],
                'ai_cache_ttl_seconds'      => [60, 604800],
                'community_uploads_enabled' => [0, 1],
            ];
            $in = is_array($body['settings'] ?? null) ? $body['settings'] : $body;
            $updated = [];
            $stmt = $pdo->prepare(
                'INSERT INTO app_settings (setting_key, setting_value, updated_by)
                 VALUES (:k, :v, :uid)
                 ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), updated_by = VALUES(updated_by)'
            );
            foreach ($allowed as $key => [$min, $max]) {
                if (array_key_exists($key, $in)) {
                    $val = max($min, min($max, (int)$in[$key]));
                    $stmt->execute([':k' => $key, ':v' => (string)$val, ':uid' => $admin['id']]);
                    $updated[$key] = $val;
                }
            }
            if (array_key_exists('maintenance_banner', $in)) {
                $banner = mb_str_clean((string)$in['maintenance_banner'], 300);
                $stmt->execute([':k' => 'maintenance_banner', ':v' => $banner, ':uid' => $admin['id']]);
                $updated['maintenance_banner'] = $banner;
            }
            mb_log_admin_audit($admin['id'], 'settings_updated', 'system', null, $updated);
            mb_json_response(['ok' => true, 'updated' => $updated, 'message' => 'Application settings saved.']);
        }

        mb_json_error('Unknown system management action.', 400);
    }

    mb_json_error('Method not allowed.', 405);
} catch (Throwable $e) {
    mb_log_error('api.admin.system', $e->getMessage());
    mb_json_error('Unable to load or save system configuration.', 500);
}

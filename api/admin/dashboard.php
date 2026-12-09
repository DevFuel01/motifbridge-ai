<?php
/**
 * MotifBridge AI - Protected Admin Dashboard Live DB Statistics & Activity API
 */
declare(strict_types=1);

require_once dirname(__DIR__, 2) . '/includes/bootstrap.php';

mb_require_method('GET');
$admin = mb_require_admin();

try {
    $pdo = mb_db();

    $stats = [
        'total_users'           => (int)$pdo->query('SELECT COUNT(*) FROM users')->fetchColumn(),
        'active_users'          => (int)$pdo->query('SELECT COUNT(*) FROM users WHERE account_status = "active"')->fetchColumn(),
        'suspended_users'       => (int)$pdo->query('SELECT COUNT(*) FROM users WHERE account_status = "suspended"')->fetchColumn(),
        'total_artworks'        => (int)$pdo->query('SELECT COUNT(*) FROM artworks WHERE approval_status != "removed"')->fetchColumn(),
        'community_submissions' => (int)$pdo->query('SELECT COUNT(*) FROM artworks WHERE is_community_upload = 1 AND approval_status != "removed"')->fetchColumn(),
        'featured_artworks'     => (int)$pdo->query('SELECT COUNT(*) FROM artworks WHERE is_featured = 1 AND approval_status = "approved"')->fetchColumn(),
        'total_creations'       => (int)$pdo->query('SELECT COUNT(*) FROM saved_creations')->fetchColumn(),
        'pattern_creations'     => (int)$pdo->query('SELECT COUNT(*) FROM saved_creations WHERE creation_type = "pattern"')->fetchColumn(),
        'remix_creations'       => (int)$pdo->query('SELECT COUNT(*) FROM saved_creations WHERE creation_type = "remix"')->fetchColumn(),
        'design_concepts'       => (int)$pdo->query('SELECT COUNT(*) FROM saved_creations WHERE creation_type = "design_concept"')->fetchColumn(),
        'total_analyses'        => (int)$pdo->query('SELECT COUNT(*) FROM artwork_analyses')->fetchColumn(),
        'coach_sessions'        => (int)$pdo->query('SELECT COUNT(*) FROM coach_sessions')->fetchColumn(),
        'total_stories'         => (int)$pdo->query('SELECT COUNT(*) FROM cultural_stories')->fetchColumn(),
        'open_reports'          => (int)$pdo->query('SELECT COUNT(*) FROM content_reports WHERE status = "open"')->fetchColumn(),
        'open_takedowns'        => (int)$pdo->query('SELECT COUNT(*) FROM takedown_requests WHERE status IN ("open","under_review")')->fetchColumn(),
        'total_searches'        => (int)$pdo->query('SELECT COUNT(*) FROM search_logs')->fetchColumn(),
    ];

    $aiSummary = $pdo->query(
        'SELECT
            COUNT(*) AS total_calls,
            SUM(ai_status = "live") AS live_calls,
            SUM(cached_hit = 1) AS cache_hits,
            SUM(ai_status IN ("error","unavailable","quota_exceeded")) AS failed_calls,
            ROUND(AVG(CASE WHEN response_time_ms > 0 THEN response_time_ms END)) AS avg_latency_ms
         FROM ai_usage_logs'
    )->fetch() ?: [];

    $aiByEndpoint = $pdo->query(
        'SELECT endpoint, COUNT(*) AS calls, SUM(cached_hit = 1) AS cached,
                SUM(ai_status IN ("error","unavailable","quota_exceeded")) AS failures,
                ROUND(AVG(response_time_ms)) AS avg_ms
         FROM ai_usage_logs
         GROUP BY endpoint
         ORDER BY calls DESC'
    )->fetchAll();

    $recentActivity = $pdo->query(
        'SELECT a.id, a.activity_type, a.summary, a.created_at,
                COALESCE(u.display_name, u.full_name) AS actor_name, u.email AS actor_email
         FROM user_activity_log a
         INNER JOIN users u ON u.id = a.user_id
         ORDER BY a.created_at DESC, a.id DESC
         LIMIT 20'
    )->fetchAll();

    mb_json_response([
        'ok'              => true,
        'admin'           => ['id' => $admin['id'], 'display_name' => $admin['display_name'] ?: $admin['full_name'], 'email' => $admin['email']],
        'stats'           => $stats,
        'ai_summary'      => [
            'total_calls'    => (int)($aiSummary['total_calls'] ?? 0),
            'live_calls'     => (int)($aiSummary['live_calls'] ?? 0),
            'cache_hits'     => (int)($aiSummary['cache_hits'] ?? 0),
            'failed_calls'   => (int)($aiSummary['failed_calls'] ?? 0),
            'avg_latency_ms' => (int)($aiSummary['avg_latency_ms'] ?? 0),
            'by_endpoint'    => $aiByEndpoint,
        ],
        'recent_activity' => $recentActivity,
    ]);
} catch (Throwable $e) {
    mb_log_error('api.admin.dashboard', $e->getMessage());
    mb_json_error('Unable to load admin dashboard statistics.', 500);
}

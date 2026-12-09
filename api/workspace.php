<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/bootstrap.php';

mb_require_method('GET');
$user = mb_require_auth();

try {
    $pdo = mb_db();
    $uid = $user['id'];

    $countOf = static function (string $sql, array $params) use ($pdo): int {
        $st = $pdo->prepare($sql);
        $st->execute($params);
        return (int)$st->fetchColumn();
    };

    $stats = [
        'creations_count'   => $countOf('SELECT COUNT(*) FROM saved_creations WHERE user_id = :u', [':u' => $uid]),
        'patterns_count'    => $countOf('SELECT COUNT(*) FROM saved_creations WHERE user_id = :u AND creation_type = "pattern"', [':u' => $uid]),
        'remixes_count'     => $countOf('SELECT COUNT(*) FROM saved_creations WHERE user_id = :u AND creation_type = "remix"', [':u' => $uid]),
        'analyses_count'    => $countOf('SELECT COUNT(*) FROM artwork_analyses WHERE user_id = :u', [':u' => $uid]),
        'favorites_count'   => $countOf('SELECT COUNT(*) FROM user_favorites WHERE user_id = :u', [':u' => $uid]),
        'uploads_count'     => $countOf('SELECT COUNT(*) FROM artworks WHERE created_by = :u AND is_community_upload = 1', [':u' => $uid]),
        'collections_count' => $countOf('SELECT COUNT(*) FROM user_collections WHERE user_id = :u', [':u' => $uid]),
        'coach_sessions'    => $countOf('SELECT COUNT(*) FROM coach_sessions WHERE user_id = :u', [':u' => $uid]),
    ];

    // Learning progress breakdown
    $lpStmt = $pdo->prepare(
        'SELECT session_type, topic, COUNT(*) AS cnt FROM coach_sessions WHERE user_id = :u GROUP BY session_type, topic'
    );
    $lpStmt->execute([':u' => $uid]);
    $learningTopics = $lpStmt->fetchAll();

    // Recent Activity timeline
    $actStmt = $pdo->prepare(
        'SELECT id, activity_type, summary, target_id, created_at FROM user_activity_log WHERE user_id = :u ORDER BY created_at DESC LIMIT 15'
    );
    $actStmt->execute([':u' => $uid]);
    $activities = $actStmt->fetchAll();

    // Favorite Artworks
    $favStmt = $pdo->prepare(
        'SELECT a.id, a.title, a.discipline, a.region, a.image_path, a.demo_key, a.likes_count, a.favorites_count
         FROM user_favorites uf
         INNER JOIN artworks a ON a.id = uf.artwork_id
         WHERE uf.user_id = :u
         ORDER BY uf.created_at DESC LIMIT 24'
    );
    $favStmt->execute([':u' => $uid]);
    $favorites = $favStmt->fetchAll();

    // User's own community uploads
    $upStmt = $pdo->prepare(
        'SELECT id, title, discipline, region, image_path, visibility, likes_count, favorites_count, ai_training_opt_out, created_at
         FROM artworks WHERE created_by = :u AND is_community_upload = 1 ORDER BY created_at DESC'
    );
    $upStmt->execute([':u' => $uid]);
    $uploads = $upStmt->fetchAll();

    // User Collections
    $colStmt = $pdo->prepare(
        'SELECT c.id, c.name, c.description, c.is_public, c.created_at,
                (SELECT COUNT(*) FROM saved_creations sc WHERE sc.collection_id = c.id AND sc.user_id = :u2) AS item_count
         FROM user_collections c WHERE c.user_id = :u ORDER BY c.created_at DESC'
    );
    $colStmt->execute([':u' => $uid, ':u2' => $uid]);
    $collections = $colStmt->fetchAll();

    mb_json_response([
        'ok'                => true,
        'user'              => $user,
        'stats'             => $stats,
        'learning_progress' => [
            'total_sessions' => $stats['coach_sessions'],
            'topics'         => $learningTopics,
            'milestones'     => [
                ['label' => 'First Pattern Created', 'done' => $stats['patterns_count'] > 0],
                ['label' => 'Artwork Analyzed', 'done' => $stats['analyses_count'] > 0],
                ['label' => 'Creative Coach Engaged', 'done' => $stats['coach_sessions'] > 0],
                ['label' => 'Collection Organized', 'done' => $stats['collections_count'] > 0],
            ],
        ],
        'activities'        => $activities,
        'favorites'         => $favorites,
        'uploads'           => $uploads,
        'collections'       => $collections,
    ]);
} catch (Throwable $e) {
    mb_log_error('api.workspace', $e->getMessage());
    mb_json_error('Unable to load Creative Workspace dashboard.', 500);
}

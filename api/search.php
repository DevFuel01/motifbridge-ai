<?php
/**
 * MotifBridge AI - Unified Cross-Entity Search & Discovery Intelligence
 * Searches across: Artworks, Artistic Traditions, Cultural Stories, Artists/Creators,
 * Pattern Categories, Public/Personal Creative Projects, and Learning Resources.
 */
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/bootstrap.php';

mb_require_method('GET');

$lessonsCatalog = [
    ['id' => 'lesson_adire', 'title' => 'Understanding Grid & Resist Geometry (Adire Study)', 'topic' => 'pattern_design', 'summary' => 'How compartmentalized square grids, comb lines, and stippling establish indigo-and-cream rhythm.'],
    ['id' => 'lesson_kente', 'title' => 'Narrow-Strip Loom Rhythm & Staggered Alignment (Kente Logic)', 'topic' => 'composition', 'summary' => 'Learn modular weft blocks, warp stripe proportions, and syncopated checkerboard contrast.'],
    ['id' => 'lesson_symmetry', 'title' => 'Symmetry Groups in African Visual Geometry', 'topic' => 'symmetry', 'summary' => 'Explore bilateral mirror lines, four-way reflection, and concentric rotational beadwork lattices.'],
    ['id' => 'lesson_color', 'title' => 'Earth, Indigo & Polychrome Color Harmony', 'topic' => 'color_theory', 'summary' => 'Balance deep natural indigo, fired terracotta, muted gold, clay ochre, and high-contrast neutrals.'],
    ['id' => 'lesson_tactile', 'title' => 'Designing High-Contrast & Tactile-Ready Patterns', 'topic' => 'techniques', 'summary' => 'Translate dense visual motifs into clear raised-relief contours and 3D heightmaps for accessible art.'],
];

try {
    $pdo = mb_db();
    $user = mb_current_user();

    // Metadata endpoint: Popular searches (real DB search_logs) & User recent searches
    if (!empty($_GET['meta'])) {
        $popRows = $pdo->query(
            'SELECT query_text, COUNT(*) AS hits
             FROM search_logs
             WHERE CHAR_LENGTH(query_text) >= 2
             GROUP BY query_text
             ORDER BY hits DESC, MAX(created_at) DESC
             LIMIT 8'
        )->fetchAll();

        $recent = [];
        if ($user) {
            $rStmt = $pdo->prepare(
                'SELECT query_text, MAX(created_at) AS last_at
                 FROM search_logs
                 WHERE user_id = :uid
                 GROUP BY query_text
                 ORDER BY last_at DESC
                 LIMIT 8'
            );
            $rStmt->execute([':uid' => $user['id']]);
            $recent = array_map(static fn ($r) => (string)$r['query_text'], $rStmt->fetchAll());
        }

        mb_json_response([
            'ok'               => true,
            'popular_searches' => array_map(static fn ($r) => ['query' => (string)$r['query_text'], 'count' => (int)$r['hits']], $popRows),
            'recent_searches'  => $recent,
        ]);
    }

    $q = mb_str_clean($_GET['q'] ?? '', 120);
    $scope = strtolower(trim((string)($_GET['scope'] ?? 'all')));
    $region = mb_str_clean($_GET['region'] ?? '', 80);
    $suggestOnly = !empty($_GET['suggest']);

    if ($q === '' || mb_strlen($q) < 1) {
        mb_json_response([
            'ok'          => true,
            'query'       => '',
            'total'       => 0,
            'suggestions' => ['Adire', 'Kente', 'Bògòlanfini', 'Beadwork', 'Indigo', 'Mandala', 'Pottery', 'Symmetry'],
            'results'     => [
                'artworks'   => [],
                'stories'    => [],
                'traditions' => [],
                'artists'    => [],
                'categories' => [],
                'projects'   => [],
                'lessons'    => [],
            ],
        ]);
    }

    $like = '%' . $q . '%';

    // Lightweight autocomplete suggestions
    if ($suggestOnly) {
        $sugg = [];
        $aS = $pdo->prepare('SELECT title FROM artworks WHERE visibility = "public" AND approval_status = "approved" AND title LIKE :q LIMIT 4');
        $aS->execute([':q' => $like]);
        foreach ($aS->fetchAll(PDO::FETCH_COLUMN) as $t) $sugg[] = (string)$t;

        $stS = $pdo->prepare('SELECT cultural_tradition FROM cultural_stories WHERE cultural_tradition LIKE :q1 OR title LIKE :q2 LIMIT 4');
        $stS->execute([':q1' => $like, ':q2' => $like]);
        foreach ($stS->fetchAll(PDO::FETCH_COLUMN) as $t) $sugg[] = (string)$t;

        $cS = $pdo->prepare('SELECT name FROM categories WHERE name LIKE :q LIMIT 4');
        $cS->execute([':q' => $like]);
        foreach ($cS->fetchAll(PDO::FETCH_COLUMN) as $t) $sugg[] = (string)$t;

        $sugg = array_values(array_unique(array_filter($sugg)));
        mb_json_response(['ok' => true, 'query' => $q, 'suggestions' => array_slice($sugg, 0, 8)]);
    }

    $results = [
        'artworks'   => [],
        'stories'    => [],
        'traditions' => [],
        'artists'    => [],
        'categories' => [],
        'projects'   => [],
        'lessons'    => [],
    ];

    // 1. Artworks
    if ($scope === 'all' || $scope === 'artworks') {
        $sql = 'SELECT id, title, subtitle, discipline, region, country, pattern_type, image_path, ownership_type
                FROM artworks
                WHERE approval_status = "approved" AND (visibility = "public" OR created_by = :uid)
                  AND (title LIKE :q1 OR subtitle LIKE :q2 OR description LIKE :q3 OR discipline LIKE :q4 OR region LIKE :q5 OR community LIKE :q6)';
        $params = [
            ':uid' => $user ? (int)$user['id'] : -1,
            ':q1' => $like, ':q2' => $like, ':q3' => $like, ':q4' => $like, ':q5' => $like, ':q6' => $like,
        ];
        if ($region !== '') {
            $sql .= ' AND region = :reg';
            $params[':reg'] = $region;
        }
        $sql .= ' ORDER BY is_featured DESC, view_count DESC LIMIT 12';
        $st = $pdo->prepare($sql);
        $st->execute($params);
        $results['artworks'] = $st->fetchAll();
    }

    // 2. Cultural Stories & 3. Artistic Traditions
    if ($scope === 'all' || $scope === 'stories' || $scope === 'traditions') {
        $sql = 'SELECT id, slug, title, discipline, region, country, cultural_tradition, community, summary
                FROM cultural_stories
                WHERE title LIKE :q1 OR summary LIKE :q2 OR cultural_tradition LIKE :q3 OR community LIKE :q4 OR technique LIKE :q5 OR country LIKE :q6';
        $params = [':q1' => $like, ':q2' => $like, ':q3' => $like, ':q4' => $like, ':q5' => $like, ':q6' => $like];
        if ($region !== '') {
            $sql .= ' AND region = :reg';
            $params[':reg'] = $region;
        }
        $sql .= ' LIMIT 10';
        $st = $pdo->prepare($sql);
        $st->execute($params);
        $storyRows = $st->fetchAll();
        if ($scope === 'all' || $scope === 'stories') {
            $results['stories'] = $storyRows;
        }
        if ($scope === 'all' || $scope === 'traditions') {
            $seenTrad = [];
            foreach ($storyRows as $sr) {
                $tradName = (string)$sr['cultural_tradition'];
                if ($tradName !== '' && !isset($seenTrad[$tradName])) {
                    $seenTrad[$tradName] = true;
                    $results['traditions'][] = [
                        'story_id'   => (int)$sr['id'],
                        'tradition'  => $tradName,
                        'region'     => $sr['region'],
                        'country'    => $sr['country'],
                        'community'  => $sr['community'],
                        'discipline' => $sr['discipline'],
                    ];
                }
            }
        }
    }

    // 4. Artists & Creators (curated studios + public creator accounts)
    if ($scope === 'all' || $scope === 'artists') {
        $aSt = $pdo->prepare(
            'SELECT id, name, role_title, region, country, specialty, "studio" AS kind
             FROM artists
             WHERE name LIKE :q1 OR specialty LIKE :q2 OR region LIKE :q3 OR bio LIKE :q4
             LIMIT 6'
        );
        $aSt->execute([':q1' => $like, ':q2' => $like, ':q3' => $like, ':q4' => $like]);
        $studios = $aSt->fetchAll();

        $uSt = $pdo->prepare(
            'SELECT id, COALESCE(display_name, full_name) AS name, creative_discipline AS role_title, country, artistic_interests AS specialty, "creator" AS kind
             FROM users
             WHERE is_portfolio_public = 1 AND account_status = "active"
               AND (full_name LIKE :q1 OR display_name LIKE :q2 OR creative_discipline LIKE :q3 OR artistic_interests LIKE :q4 OR country LIKE :q5)
             LIMIT 6'
        );
        $uSt->execute([':q1' => $like, ':q2' => $like, ':q3' => $like, ':q4' => $like, ':q5' => $like]);
        $results['artists'] = array_merge($studios, $uSt->fetchAll());
    }

    // 5. Pattern Categories
    if ($scope === 'all' || $scope === 'categories') {
        $cSt = $pdo->prepare(
            'SELECT id, slug, name, category_type, description
             FROM categories
             WHERE name LIKE :q1 OR description LIKE :q2
             LIMIT 10'
        );
        $cSt->execute([':q1' => $like, ':q2' => $like]);
        $results['categories'] = $cSt->fetchAll();
    }

    // 6. Creative Projects (Public showcase + signed-in user's own projects)
    if ($scope === 'all' || $scope === 'projects') {
        $pSt = $pdo->prepare(
            'SELECT sc.id, sc.title, sc.creation_type, sc.seed, sc.description, sc.visibility,
                    COALESCE(u.display_name, u.full_name) AS creator_name, sc.user_id
             FROM saved_creations sc
             INNER JOIN users u ON u.id = sc.user_id
             WHERE (sc.visibility = "public" OR sc.is_public_showcase = 1 OR sc.user_id = :uid)
               AND (sc.title LIKE :q1 OR sc.description LIKE :q2 OR sc.seed LIKE :q3)
             ORDER BY sc.created_at DESC LIMIT 8'
        );
        $pSt->execute([':uid' => $user ? (int)$user['id'] : -1, ':q1' => $like, ':q2' => $like, ':q3' => $like]);
        $results['projects'] = $pSt->fetchAll();
    }

    // 7. Learning Resources (AI Creative Coach lessons)
    if ($scope === 'all' || $scope === 'lessons') {
        $qLow = mb_strtolower($q);
        foreach ($lessonsCatalog as $les) {
            if (str_contains(mb_strtolower($les['title'] . ' ' . $les['summary'] . ' ' . $les['topic']), $qLow)) {
                $results['lessons'][] = $les;
            }
        }
    }

    $total = 0;
    foreach ($results as $arr) {
        $total += count($arr);
    }

    // Record real search for Popular & Recent Searches
    if (mb_strlen($q) >= 2 && empty($_GET['no_log'])) {
        try {
            $logSt = $pdo->prepare(
                'INSERT INTO search_logs (user_id, query_text, scope, result_count) VALUES (:uid, :qt, :sc, :rc)'
            );
            $logSt->execute([
                ':uid' => $user ? (int)$user['id'] : null,
                ':qt'  => $q,
                ':sc'  => mb_str_clean($scope, 40),
                ':rc'  => $total,
            ]);
        } catch (Throwable $e) {
            // Non-critical search analytics error
        }
    }

    mb_json_response([
        'ok'      => true,
        'query'   => $q,
        'scope'   => $scope,
        'total'   => $total,
        'results' => $results,
    ]);
} catch (Throwable $e) {
    mb_log_error('api.search', $e->getMessage());
    mb_json_error('Unified search is temporarily unavailable.', 500);
}

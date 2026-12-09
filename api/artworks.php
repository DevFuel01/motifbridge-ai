<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/bootstrap.php';

mb_require_method('GET');

try {
    $pdo = mb_db();
    $user = mb_current_user();
    $uid = $user ? $user['id'] : 0;

    $favSet = [];
    $likeSet = [];
    if ($user) {
        $fStmt = $pdo->prepare('SELECT artwork_id FROM user_favorites WHERE user_id = :uid');
        $fStmt->execute([':uid' => $uid]);
        foreach ($fStmt->fetchAll(PDO::FETCH_COLUMN) as $fid) {
            $favSet[(int)$fid] = true;
        }
        $lStmt = $pdo->prepare('SELECT artwork_id FROM artwork_likes WHERE user_id = :uid');
        $lStmt->execute([':uid' => $uid]);
        foreach ($lStmt->fetchAll(PDO::FETCH_COLUMN) as $lid) {
            $likeSet[(int)$lid] = true;
        }
    }

    if (isset($_GET['id']) && ctype_digit((string)$_GET['id'])) {
        $id = (int)$_GET['id'];
        $stmt = $pdo->prepare(
            'SELECT a.*, ar.name AS artist_name, ar.role_title AS artist_role, ar.country AS artist_country,
                    COALESCE(u.display_name, u.full_name) AS uploader_name, u.id AS uploader_user_id, u.is_portfolio_public AS uploader_public
             FROM artworks a
             LEFT JOIN artists ar ON ar.id = a.artist_id
             LEFT JOIN users u ON u.id = a.created_by
             WHERE a.id = :id AND a.approval_status != "removed" AND (a.visibility = "public" OR a.created_by = :uid)
             LIMIT 1'
        );
        $stmt->execute([':id' => $id, ':uid' => $uid]);
        $artwork = $stmt->fetch();
        if (!$artwork) {
            mb_json_error('Artwork not found or set to private.', 404);
        }

        $pdo->prepare('UPDATE artworks SET view_count = view_count + 1 WHERE id = :id')->execute([':id' => $id]);

        $artwork['id'] = (int)$artwork['id'];
        $artwork['artist_id'] = $artwork['artist_id'] ? (int)$artwork['artist_id'] : null;
        $artwork['uploader_user_id'] = $artwork['uploader_user_id'] ? (int)$artwork['uploader_user_id'] : null;
        $artwork['view_count'] = (int)$artwork['view_count'] + 1;
        $artwork['favorites_count'] = (int)$artwork['favorites_count'];
        $artwork['likes_count'] = (int)($artwork['likes_count'] ?? 0);
        $artwork['is_featured'] = (bool)$artwork['is_featured'];
        $artwork['is_demo_sample'] = (bool)$artwork['is_demo_sample'];
        $artwork['is_community_upload'] = (bool)($artwork['is_community_upload'] ?? false);
        $artwork['ai_training_opt_out'] = (bool)($artwork['ai_training_opt_out'] ?? true);
        $artwork['is_favorited'] = isset($favSet[$artwork['id']]);
        $artwork['is_liked'] = isset($likeSet[$artwork['id']]);
        $artwork['is_owner'] = ($uid > 0 && $artwork['uploader_user_id'] === $uid);
        $artwork['allow_download'] = (bool)($artwork['allow_download'] ?? true);
        $artwork['ai_generated_disclosure'] = (bool)($artwork['ai_generated_disclosure'] ?? false);
        $artwork['usage_permissions'] = is_string($artwork['usage_permissions'] ?? null)
            ? (json_decode((string)$artwork['usage_permissions'], true) ?: ['allow_download' => true, 'allow_remix' => true, 'allow_commercial' => false, 'require_attribution' => true])
            : ['allow_download' => (bool)($artwork['allow_download'] ?? true), 'allow_remix' => true, 'allow_commercial' => false, 'require_attribution' => true];

        $relStmt = $pdo->prepare(
            'SELECT id, title, discipline, region, image_path, medium, demo_key
             FROM artworks
             WHERE id != :id AND visibility = "public" AND (discipline = :disc OR region = :reg)
             ORDER BY (discipline = :disc2) DESC, favorites_count DESC
             LIMIT 3'
        );
        $relStmt->execute([
            ':id'    => $id,
            ':disc'  => $artwork['discipline'],
            ':disc2' => $artwork['discipline'],
            ':reg'   => $artwork['region'],
        ]);
        $related = $relStmt->fetchAll();
        foreach ($related as &$r) {
            $r['id'] = (int)$r['id'];
        }
        unset($r);

        mb_json_response([
            'ok'               => true,
            'artwork'          => $artwork,
            'related_artworks' => $related,
        ]);
    }

    $where = ['a.approval_status = "approved"', '(a.visibility = "public" OR a.created_by = :viewer_uid)'];
    $params = [':viewer_uid' => $uid];

    $filters = [
        'region'        => 'a.region',
        'discipline'    => 'a.discipline',
        'pattern_type'  => 'a.pattern_type',
        'color_palette' => 'a.color_palette',
        'medium'        => 'a.medium',
        'country'       => 'a.country',
    ];

    foreach ($filters as $paramKey => $column) {
        if (!empty($_GET[$paramKey])) {
            $where[] = "{$column} = :{$paramKey}";
            $params[":{$paramKey}"] = mb_str_clean($_GET[$paramKey], 100);
        }
    }

    if (!empty($_GET['featured'])) {
        $where[] = 'a.is_featured = 1';
    }
    if (!empty($_GET['demo_only'])) {
        $where[] = 'a.is_demo_sample = 1';
    }

    $collection = (string)($_GET['collection'] ?? 'all');
    $orderBy = 'a.is_featured DESC, a.id ASC';
    if ($collection === 'featured') {
        $where[] = '(a.is_featured = 1 OR a.collection_tag = "featured")';
    } elseif ($collection === 'trending') {
        $orderBy = '(a.likes_count * 4 + a.favorites_count * 3 + a.view_count) DESC, a.id ASC';
    } elseif ($collection === 'recent') {
        $orderBy = 'a.id DESC';
    } elseif ($collection === 'community') {
        $where[] = 'a.is_community_upload = 1';
        $orderBy = 'a.created_at DESC';
    } elseif ($collection === 'favorites') {
        if ($user && !empty($favSet)) {
            $favIds = implode(',', array_keys($favSet));
            $where[] = "a.id IN ({$favIds})";
        } else {
            $where[] = '1=0';
        }
    }

    if (!empty($_GET['q'])) {
        $q = '%' . mb_str_clean($_GET['q'], 120) . '%';
        $where[] = '(a.title LIKE :q1 OR a.subtitle LIKE :q2 OR a.description LIKE :q3 OR a.region LIKE :q4 OR a.discipline LIKE :q5 OR a.country LIKE :q6)';
        $params[':q1'] = $q;
        $params[':q2'] = $q;
        $params[':q3'] = $q;
        $params[':q4'] = $q;
        $params[':q5'] = $q;
        $params[':q6'] = $q;
    }

    $sql = 'SELECT a.*, ar.name AS artist_name, ar.role_title AS artist_role,
                   COALESCE(u.display_name, u.full_name) AS uploader_name, u.id AS uploader_user_id
            FROM artworks a
            LEFT JOIN artists ar ON ar.id = a.artist_id
            LEFT JOIN users u ON u.id = a.created_by
            WHERE ' . implode(' AND ', $where) . '
            ORDER BY ' . $orderBy;
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $rows = $stmt->fetchAll();

    foreach ($rows as &$row) {
        $row['id'] = (int)$row['id'];
        $row['artist_id'] = $row['artist_id'] ? (int)$row['artist_id'] : null;
        $row['uploader_user_id'] = $row['uploader_user_id'] ? (int)$row['uploader_user_id'] : null;
        $row['view_count'] = (int)$row['view_count'];
        $row['favorites_count'] = (int)$row['favorites_count'];
        $row['likes_count'] = (int)($row['likes_count'] ?? 0);
        $row['is_featured'] = (bool)$row['is_featured'];
        $row['is_demo_sample'] = (bool)$row['is_demo_sample'];
        $row['is_community_upload'] = (bool)($row['is_community_upload'] ?? false);
        $row['is_favorited'] = isset($favSet[$row['id']]);
        $row['is_liked'] = isset($likeSet[$row['id']]);
        $row['allow_download'] = (bool)($row['allow_download'] ?? true);
        $row['ai_generated_disclosure'] = (bool)($row['ai_generated_disclosure'] ?? false);
        $row['usage_permissions'] = is_string($row['usage_permissions'] ?? null)
            ? (json_decode((string)$row['usage_permissions'], true) ?: null)
            : null;
    }
    unset($row);

    $facets = [
        'regions'        => $pdo->query('SELECT DISTINCT region FROM artworks WHERE visibility = "public" ORDER BY region')->fetchAll(PDO::FETCH_COLUMN),
        'disciplines'    => $pdo->query('SELECT DISTINCT discipline FROM artworks WHERE visibility = "public" ORDER BY discipline')->fetchAll(PDO::FETCH_COLUMN),
        'pattern_types'  => $pdo->query('SELECT DISTINCT pattern_type FROM artworks WHERE visibility = "public" ORDER BY pattern_type')->fetchAll(PDO::FETCH_COLUMN),
        'color_palettes' => $pdo->query('SELECT DISTINCT color_palette FROM artworks WHERE visibility = "public" ORDER BY color_palette')->fetchAll(PDO::FETCH_COLUMN),
        'mediums'        => $pdo->query('SELECT DISTINCT medium FROM artworks WHERE visibility = "public" ORDER BY medium')->fetchAll(PDO::FETCH_COLUMN),
    ];

    mb_json_response([
        'ok'       => true,
        'count'    => count($rows),
        'artworks' => $rows,
        'facets'   => $facets,
    ]);
} catch (Throwable $e) {
    mb_log_error('api.artworks', $e->getMessage());
    mb_json_error('Unable to load artworks right now.', 500);
}

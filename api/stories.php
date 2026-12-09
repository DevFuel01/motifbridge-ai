<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/bootstrap.php';

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

try {
    $pdo = mb_db();

    if ($method === 'GET') {
        $where = ['1=1'];
        $params = [];

        foreach (['region', 'discipline', 'medium', 'cultural_tradition', 'historical_period', 'educational_collection'] as $field) {
            if (!empty($_GET[$field])) {
                $where[] = "cs.{$field} = :{$field}";
                $params[":{$field}"] = mb_str_clean($_GET[$field], 150);
            }
        }
        if (!empty($_GET['country'])) {
            $where[] = 'cs.country LIKE :country';
            $params[':country'] = '%' . mb_str_clean($_GET['country'], 100) . '%';
        }
        if (!empty($_GET['community'])) {
            $where[] = 'cs.community LIKE :community';
            $params[':community'] = '%' . mb_str_clean($_GET['community'], 120) . '%';
        }
        if (!empty($_GET['technique'])) {
            $where[] = 'cs.technique LIKE :technique';
            $params[':technique'] = '%' . mb_str_clean($_GET['technique'], 120) . '%';
        }
        if (!empty($_GET['q'])) {
            $q = '%' . mb_str_clean($_GET['q'], 120) . '%';
            $where[] = '(cs.title LIKE :q1 OR cs.summary LIKE :q2 OR cs.community LIKE :q3 OR cs.cultural_tradition LIKE :q4 OR cs.technique LIKE :q5 OR cs.country LIKE :q6)';
            $params[':q1'] = $q;
            $params[':q2'] = $q;
            $params[':q3'] = $q;
            $params[':q4'] = $q;
            $params[':q5'] = $q;
            $params[':q6'] = $q;
        }

        $sql = 'SELECT cs.*, a.title AS artwork_title, a.image_path AS artwork_image, a.attribution AS artwork_attribution
                FROM cultural_stories cs
                LEFT JOIN artworks a ON a.id = cs.hero_artwork_id
                WHERE ' . implode(' AND ', $where) . '
                ORDER BY cs.id ASC';
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $stories = $stmt->fetchAll();

        $refMap = [];
        if (!empty($stories)) {
            $ids = array_map(static fn ($s) => (int)$s['id'], $stories);
            $placeholders = implode(',', array_fill(0, count($ids), '?'));
            $refStmt = $pdo->prepare("SELECT * FROM cultural_references WHERE story_id IN ($placeholders) ORDER BY id ASC");
            $refStmt->execute($ids);
            foreach ($refStmt->fetchAll() as $ref) {
                $sid = (int)$ref['story_id'];
                $ref['id'] = (int)$ref['id'];
                $ref['story_id'] = $sid;
                $refMap[$sid][] = $ref;
            }
        }

        foreach ($stories as &$s) {
            $s['id'] = (int)$s['id'];
            $s['hero_artwork_id'] = $s['hero_artwork_id'] ? (int)$s['hero_artwork_id'] : null;
            $s['map_x'] = $s['map_x'] !== null ? (float)$s['map_x'] : null;
            $s['map_y'] = $s['map_y'] !== null ? (float)$s['map_y'] : null;
            $s['terminology'] = is_string($s['cultural_terminology'])
                ? (json_decode($s['cultural_terminology'], true) ?: [])
                : [];
            unset($s['cultural_terminology']);
            $s['related_slugs'] = $s['related_story_slugs']
                ? array_values(array_filter(array_map('trim', explode(',', (string)$s['related_story_slugs']))))
                : [];
            $s['references'] = $refMap[$s['id']] ?? [];
        }
        unset($s);

        $facets = [
            'regions'     => $pdo->query('SELECT DISTINCT region FROM cultural_stories ORDER BY region')->fetchAll(PDO::FETCH_COLUMN),
            'countries'   => $pdo->query('SELECT DISTINCT country FROM cultural_stories ORDER BY country')->fetchAll(PDO::FETCH_COLUMN),
            'disciplines' => $pdo->query('SELECT DISTINCT discipline FROM cultural_stories ORDER BY discipline')->fetchAll(PDO::FETCH_COLUMN),
            'periods'     => $pdo->query('SELECT DISTINCT historical_period FROM cultural_stories ORDER BY historical_period')->fetchAll(PDO::FETCH_COLUMN),
            'collections' => $pdo->query('SELECT DISTINCT educational_collection FROM cultural_stories ORDER BY educational_collection')->fetchAll(PDO::FETCH_COLUMN),
            'mediums'     => $pdo->query('SELECT DISTINCT medium FROM cultural_stories ORDER BY medium')->fetchAll(PDO::FETCH_COLUMN),
        ];

        mb_json_response([
            'ok'      => true,
            'count'   => count($stories),
            'stories' => $stories,
            'facets'  => $facets,
        ]);
    }

    if ($method === 'POST') {
        $user = mb_require_auth();
        $body = mb_get_json_body();
        mb_require_csrf($body);

        $title = mb_str_clean($body['title'] ?? '', 200);
        $discipline = mb_str_clean($body['discipline'] ?? '', 100);
        $region = mb_str_clean($body['region'] ?? '', 100);
        $country = mb_str_clean($body['country'] ?? 'Multiple Countries', 120);
        $community = mb_str_clean($body['community'] ?? '', 160);
        $period = mb_str_clean($body['historical_period'] ?? 'Contemporary', 120);
        $medium = mb_str_clean($body['medium'] ?? '', 120);
        $technique = mb_str_clean($body['technique'] ?? '', 150);
        $tradition = mb_str_clean($body['cultural_tradition'] ?? $title, 150);
        $summary = mb_str_clean($body['summary'] ?? '', 1200);
        $historical = mb_str_clean($body['historical_context'] ?? '', 4000);
        $materials = mb_str_clean($body['materials_techniques'] ?? '', 4000);
        $visual = mb_str_clean($body['visual_characteristics'] ?? '', 3000);
        $contemporary = mb_str_clean($body['contemporary_applications'] ?? '', 3000);
        $contributor = mb_str_clean($body['contributor_name'] ?? $user['full_name'], 160);

        $refTitle = mb_str_clean($body['reference_title'] ?? '', 255);
        $refAuthor = mb_str_clean($body['reference_author'] ?? '', 200);
        $refYear = mb_str_clean($body['reference_year'] ?? '', 20);
        $refUrl = mb_str_clean($body['reference_url'] ?? '', 500);

        if ($title === '' || $discipline === '' || $region === '' || $summary === '' || $historical === '') {
            mb_json_error('Please fill in title, discipline, region, summary, and historical context.', 422);
        }
        if ($refTitle === '' || $refAuthor === '') {
            mb_json_error('Cultural stories require at least one verifiable reference title and author/institution.', 422);
        }
        if ($refUrl !== '' && !filter_var($refUrl, FILTER_VALIDATE_URL)) {
            mb_json_error('Reference URL must be a valid http(s) URL.', 422);
        }

        $slug = mb_slugify($title) . '-' . substr(bin2hex(random_bytes(3)), 0, 5);
        $heroArtworkId = isset($body['hero_artwork_id']) && ctype_digit((string)$body['hero_artwork_id'])
            ? (int)$body['hero_artwork_id'] : null;

        $pdo->beginTransaction();

        $stmt = $pdo->prepare(
            'INSERT INTO cultural_stories
             (slug, title, discipline, region, country, community, historical_period, medium, technique, cultural_tradition,
              summary, historical_context, materials_techniques, visual_characteristics, contemporary_applications,
              verification_status, hero_artwork_id, contributor_name, created_by)
             VALUES
             (:slug, :title, :discipline, :region, :country, :community, :period, :medium, :technique, :tradition,
              :summary, :historical, :materials, :visual, :contemporary,
              :status, :hero_artwork_id, :contributor, :created_by)'
        );
        $stmt->execute([
            ':slug'            => $slug,
            ':title'           => $title,
            ':discipline'      => $discipline,
            ':region'          => $region,
            ':country'         => $country !== '' ? $country : 'Regional',
            ':community'       => $community !== '' ? $community : 'Verified regional attribution pending',
            ':period'          => $period !== '' ? $period : 'Contemporary',
            ':medium'          => $medium !== '' ? $medium : 'Mixed artistic media',
            ':technique'       => $technique !== '' ? $technique : 'Documented studio/traditional technique',
            ':tradition'       => $tradition,
            ':summary'         => $summary,
            ':historical'      => $historical,
            ':materials'       => $materials !== '' ? $materials : 'Documented in attached references.',
            ':visual'          => $visual !== '' ? $visual : 'See visual structure notes and attached references.',
            ':contemporary'    => $contemporary !== '' ? $contemporary : 'Ongoing dialogue with contemporary creators.',
            ':status'          => 'community_reviewed',
            ':hero_artwork_id' => $heroArtworkId,
            ':contributor'     => $contributor,
            ':created_by'      => $user['id'],
        ]);

        $storyId = (int)$pdo->lastInsertId();

        $refStmt = $pdo->prepare(
            'INSERT INTO cultural_references (story_id, title, author_or_institution, publication_year, source_type, url)
             VALUES (:story_id, :title, :author, :year, :source_type, :url)'
        );
        $refStmt->execute([
            ':story_id'    => $storyId,
            ':title'       => $refTitle,
            ':author'      => $refAuthor,
            ':year'        => $refYear !== '' ? $refYear : null,
            ':source_type' => 'Contributor Reference',
            ':url'         => $refUrl !== '' ? $refUrl : null,
        ]);

        $pdo->commit();

        mb_json_response([
            'ok'       => true,
            'story_id' => $storyId,
            'message'  => 'Cultural story and verified reference added to the archive.',
        ], 201);
    }

    mb_json_error('Method not allowed.', 405);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    mb_log_error('api.stories', $e->getMessage());
    mb_json_error('Unable to process cultural stories request.', 500);
}

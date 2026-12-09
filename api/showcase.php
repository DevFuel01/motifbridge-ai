<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/bootstrap.php';

mb_require_method('GET');

try {
    $stmt = mb_db()->query(
        'SELECT sc.id, sc.creation_type, sc.title, sc.description, sc.seed, sc.config_json, sc.preview_data, sc.created_at,
                u.full_name AS creator_name, u.organization AS creator_org
         FROM saved_creations sc
         INNER JOIN users u ON u.id = sc.user_id
         WHERE sc.is_public_showcase = 1
         ORDER BY sc.created_at DESC
         LIMIT 9'
    );
    $rows = $stmt->fetchAll();

    foreach ($rows as &$r) {
        $r['id'] = (int)$r['id'];
        $r['config'] = json_decode((string)$r['config_json'], true);
        unset($r['config_json']);
    }
    unset($r);

    mb_json_response(['ok' => true, 'showcase' => $rows]);
} catch (Throwable $e) {
    mb_log_error('api.showcase', $e->getMessage());
    mb_json_error('Unable to load Creative Showcase.', 500);
}

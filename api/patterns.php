<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/bootstrap.php';

mb_require_method('GET');

try {
    $stmt = mb_db()->query(
        'SELECT id, title, description, pattern_type, seed, config_json, palette_name, symmetry, complexity, is_featured, created_at
         FROM patterns
         WHERE is_public = 1
         ORDER BY is_featured DESC, id ASC
         LIMIT 30'
    );
    $rows = $stmt->fetchAll();

    foreach ($rows as &$r) {
        $r['id'] = (int)$r['id'];
        $r['is_featured'] = (bool)$r['is_featured'];
        $r['config'] = json_decode((string)$r['config_json'], true);
        unset($r['config_json']);
    }
    unset($r);

    mb_json_response(['ok' => true, 'patterns' => $rows]);
} catch (Throwable $e) {
    mb_log_error('api.patterns', $e->getMessage());
    mb_json_error('Unable to load pattern presets.', 500);
}

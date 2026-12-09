<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/bootstrap.php';

mb_require_method('GET');

try {
    $pdo = mb_db();

    if (isset($_GET['id']) && ctype_digit((string)$_GET['id'])) {
        $stmt = $pdo->prepare('SELECT * FROM artists WHERE id = :id LIMIT 1');
        $stmt->execute([':id' => (int)$_GET['id']]);
        $artist = $stmt->fetch();
        if (!$artist) {
            mb_json_error('Artist profile not found.', 404);
        }
        $artist['id'] = (int)$artist['id'];
        $artist['is_verified'] = (bool)$artist['is_verified'];

        $artStmt = $pdo->prepare('SELECT id, title, discipline, region, image_path, medium FROM artworks WHERE artist_id = :aid ORDER BY id ASC');
        $artStmt->execute([':aid' => $artist['id']]);
        $artist['artworks'] = $artStmt->fetchAll();

        mb_json_response(['ok' => true, 'artist' => $artist]);
    }

    $rows = $pdo->query('SELECT * FROM artists ORDER BY id ASC')->fetchAll();
    foreach ($rows as &$r) {
        $r['id'] = (int)$r['id'];
        $r['is_verified'] = (bool)$r['is_verified'];
    }
    unset($r);

    mb_json_response(['ok' => true, 'artists' => $rows]);
} catch (Throwable $e) {
    mb_log_error('api.artists', $e->getMessage());
    mb_json_error('Unable to load artist profiles.', 500);
}

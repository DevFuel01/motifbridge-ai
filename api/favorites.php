<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/bootstrap.php';

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
$user = mb_require_auth();

try {
    $pdo = mb_db();

    if ($method === 'GET') {
        $stmt = $pdo->prepare('SELECT artwork_id FROM user_favorites WHERE user_id = :uid ORDER BY created_at DESC');
        $stmt->execute([':uid' => $user['id']]);
        $ids = array_map('intval', $stmt->fetchAll(PDO::FETCH_COLUMN));
        mb_json_response(['ok' => true, 'favorite_ids' => $ids]);
    }

    if ($method === 'POST') {
        $body = mb_get_json_body();
        mb_require_csrf($body);

        $artworkId = isset($body['artwork_id']) ? (int)$body['artwork_id'] : 0;
        if ($artworkId <= 0) {
            mb_json_error('Valid artwork_id is required.', 422);
        }

        // Verify artwork exists
        $exists = $pdo->prepare('SELECT id FROM artworks WHERE id = :aid LIMIT 1');
        $exists->execute([':aid' => $artworkId]);
        if (!$exists->fetch()) {
            mb_json_error('Artwork not found.', 404);
        }

        $pdo->beginTransaction();

        $check = $pdo->prepare('SELECT id FROM user_favorites WHERE user_id = :uid AND artwork_id = :aid LIMIT 1');
        $check->execute([':uid' => $user['id'], ':aid' => $artworkId]);
        $existing = $check->fetch();

        if ($existing) {
            $del = $pdo->prepare('DELETE FROM user_favorites WHERE id = :id');
            $del->execute([':id' => $existing['id']]);
            $upd = $pdo->prepare('UPDATE artworks SET favorites_count = GREATEST(0, favorites_count - 1) WHERE id = :aid');
            $upd->execute([':aid' => $artworkId]);
            $favorited = false;
        } else {
            $ins = $pdo->prepare('INSERT INTO user_favorites (user_id, artwork_id) VALUES (:uid, :aid)');
            $ins->execute([':uid' => $user['id'], ':aid' => $artworkId]);
            $upd = $pdo->prepare('UPDATE artworks SET favorites_count = favorites_count + 1 WHERE id = :aid');
            $upd->execute([':aid' => $artworkId]);
            $favorited = true;
        }

        $cntStmt = $pdo->prepare('SELECT favorites_count FROM artworks WHERE id = :aid');
        $cntStmt->execute([':aid' => $artworkId]);
        $newCount = (int)$cntStmt->fetchColumn();

        $pdo->commit();

        mb_json_response([
            'ok'              => true,
            'artwork_id'      => $artworkId,
            'favorited'       => $favorited,
            'favorites_count' => $newCount,
            'message'         => $favorited ? 'Saved to Favorites.' : 'Removed from Favorites.',
        ]);
    }

    mb_json_error('Method not allowed.', 405);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    mb_log_error('api.favorites', $e->getMessage());
    mb_json_error('Unable to update favorites right now.', 500);
}

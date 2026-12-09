<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/bootstrap.php';

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

try {
    $pdo = mb_db();

    if ($method === 'GET') {
        if (!empty($_GET['community'])) {
            $rows = $pdo->query(
                'SELECT c.id, c.name, c.description, c.created_at,
                        COALESCE(u.display_name, u.full_name) AS curator_name, u.id AS curator_id,
                        (SELECT COUNT(*) FROM saved_creations sc WHERE sc.collection_id = c.id AND (sc.is_public_showcase = 1 OR sc.visibility = "public")) AS item_count
                 FROM user_collections c
                 INNER JOIN users u ON u.id = c.user_id
                 WHERE c.is_public = 1
                 ORDER BY item_count DESC, c.id DESC
                 LIMIT 20'
            )->fetchAll();
            foreach ($rows as &$r) {
                $r['id'] = (int)$r['id'];
                $r['curator_id'] = (int)$r['curator_id'];
                $r['item_count'] = (int)$r['item_count'];
            }
            unset($r);
            mb_json_response(['ok' => true, 'collections' => $rows]);
        }

        $user = mb_require_auth();
        $stmt = $pdo->prepare(
            'SELECT c.id, c.name, c.description, c.is_public, c.created_at,
                    (SELECT COUNT(*) FROM saved_creations sc WHERE sc.collection_id = c.id AND sc.user_id = :uid2) AS item_count
             FROM user_collections c
             WHERE c.user_id = :uid
             ORDER BY c.created_at DESC'
        );
        $stmt->execute([':uid' => $user['id'], ':uid2' => $user['id']]);
        $rows = $stmt->fetchAll();
        foreach ($rows as &$r) {
            $r['id'] = (int)$r['id'];
            $r['is_public'] = (bool)$r['is_public'];
            $r['item_count'] = (int)$r['item_count'];
        }
        unset($r);
        mb_json_response(['ok' => true, 'collections' => $rows]);
    }

    if ($method === 'POST') {
        $user = mb_require_auth();
        $body = mb_get_json_body();
        mb_require_csrf($body);

        $name = mb_str_clean($body['name'] ?? '', 140);
        $desc = mb_str_clean($body['description'] ?? '', 400);
        $isPublic = !empty($body['is_public']) ? 1 : 0;

        if (mb_strlen($name) < 2) {
            mb_json_error('Collection name must be at least 2 characters.', 422);
        }

        $stmt = $pdo->prepare(
            'INSERT INTO user_collections (user_id, name, description, is_public) VALUES (:uid, :name, :desc, :pub)'
        );
        $stmt->execute([
            ':uid'  => $user['id'],
            ':name' => $name,
            ':desc' => $desc !== '' ? $desc : null,
            ':pub'  => $isPublic,
        ]);
        $cid = (int)$pdo->lastInsertId();
        mb_log_activity($user['id'], 'collection_created', "Created project collection \"{$name}\"", $cid);

        mb_json_response(['ok' => true, 'id' => $cid, 'message' => 'Collection created!'], 201);
    }

    if ($method === 'DELETE') {
        $user = mb_require_auth();
        $body = mb_get_json_body();
        mb_require_csrf($body);
        $id = isset($body['id']) ? (int)$body['id'] : 0;
        $stmt = $pdo->prepare('DELETE FROM user_collections WHERE id = :id AND user_id = :uid');
        $stmt->execute([':id' => $id, ':uid' => $user['id']]);
        if ($stmt->rowCount() === 0) {
            mb_json_error('Collection not found or permission denied.', 404);
        }
        mb_json_response(['ok' => true, 'message' => 'Collection removed.']);
    }

    mb_json_error('Method not allowed.', 405);
} catch (Throwable $e) {
    mb_log_error('api.collections', $e->getMessage());
    mb_json_error('Unable to process collections request.', 500);
}

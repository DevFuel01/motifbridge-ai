<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/bootstrap.php';
require_once dirname(__DIR__) . '/includes/rate_limit.php';

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

try {
    $pdo = mb_db();

    if ($method === 'GET') {
        $artworkId = isset($_GET['artwork_id']) ? (int)$_GET['artwork_id'] : 0;
        if ($artworkId <= 0) {
            mb_json_error('artwork_id is required.', 422);
        }

        $viewer = mb_current_user();
        $stmt = $pdo->prepare(
            'SELECT c.id, c.artwork_id, c.user_id, c.body, c.moderation_status, c.created_at,
                    COALESCE(u.display_name, u.full_name) AS author_name, u.avatar_path, u.role AS author_role
             FROM artwork_comments c
             INNER JOIN users u ON u.id = c.user_id
             WHERE c.artwork_id = :aid AND c.moderation_status IN ("approved","flagged")
             ORDER BY c.created_at DESC
             LIMIT 40'
        );
        $stmt->execute([':aid' => $artworkId]);
        $rows = $stmt->fetchAll();

        foreach ($rows as &$r) {
            $r['id'] = (int)$r['id'];
            $r['user_id'] = (int)$r['user_id'];
            $r['can_delete'] = $viewer && ($viewer['id'] === $r['user_id'] || in_array($viewer['role'], ['curator', 'admin'], true));
        }
        unset($r);

        mb_json_response(['ok' => true, 'comments' => $rows]);
    }

    if ($method === 'POST') {
        $user = mb_require_auth();
        $body = mb_get_json_body();
        mb_require_csrf($body);

        $rate = mb_rate_limit_check('comments', 12, 300);
        if (!$rate['allowed']) {
            mb_json_error('Please slow down before posting another comment.', 429);
        }

        $artworkId = isset($body['artwork_id']) ? (int)$body['artwork_id'] : 0;
        $text = mb_str_clean($body['body'] ?? '', 800);

        if ($artworkId <= 0 || mb_strlen($text) < 2) {
            mb_json_error('Comment must be at least 2 characters.', 422);
        }

        // Check artwork exists and owner comment privacy preference
        $artStmt = $pdo->prepare(
            'SELECT a.id, a.title, a.created_by, u.privacy_json FROM artworks a LEFT JOIN users u ON u.id = a.created_by WHERE a.id = :id LIMIT 1'
        );
        $artStmt->execute([':id' => $artworkId]);
        $art = $artStmt->fetch();
        if (!$art) {
            mb_json_error('Artwork not found.', 404);
        }
        if (is_string($art['privacy_json'])) {
            $priv = json_decode($art['privacy_json'], true);
            if (is_array($priv) && isset($priv['allow_comments']) && !$priv['allow_comments']) {
                mb_json_error('Comments are disabled by this artwork’s creator.', 403);
            }
        }

        // Automated moderation screen for obvious abuse/spam links
        $lower = strtolower($text);
        $isFlagged = (bool)preg_match('/(http:\/\/|https:\/\/|buy now|crypto scam|spam|slur)/i', $lower);
        $status = $isFlagged ? 'flagged' : 'approved';

        $ins = $pdo->prepare(
            'INSERT INTO artwork_comments (artwork_id, user_id, body, moderation_status) VALUES (:aid, :uid, :body, :st)'
        );
        $ins->execute([
            ':aid'  => $artworkId,
            ':uid'  => $user['id'],
            ':body' => $text,
            ':st'   => $status,
        ]);

        $cid = (int)$pdo->lastInsertId();
        mb_log_activity($user['id'], 'comment_posted', "Commented on \"{$art['title']}\"", $artworkId);
        if (!empty($art['created_by']) && (int)$art['created_by'] !== (int)$user['id'] && !$isFlagged) {
            $actor = (string)($user['display_name'] ?: $user['full_name']);
            mb_create_notification(
                (int)$art['created_by'],
                'community',
                'New Comment on Your Artwork',
                "{$actor} commented on \"{$art['title']}\".",
                '#explore'
            );
        }

        mb_json_response([
            'ok'                => true,
            'id'                => $cid,
            'moderation_status' => $status,
            'message'           => $isFlagged
                ? 'Comment posted and queued for moderation review.'
                : 'Comment published.',
        ], 201);
    }

    if ($method === 'DELETE') {
        $user = mb_require_auth();
        $body = mb_get_json_body();
        mb_require_csrf($body);

        $commentId = isset($body['id']) ? (int)$body['id'] : 0;
        if ($commentId <= 0) {
            mb_json_error('Invalid comment ID.', 422);
        }

        $isMod = in_array($user['role'], ['curator', 'admin'], true);
        if ($isMod) {
            $stmt = $pdo->prepare('DELETE FROM artwork_comments WHERE id = :id');
            $stmt->execute([':id' => $commentId]);
        } else {
            $stmt = $pdo->prepare('DELETE FROM artwork_comments WHERE id = :id AND user_id = :uid');
            $stmt->execute([':id' => $commentId, ':uid' => $user['id']]);
        }

        if ($stmt->rowCount() === 0) {
            mb_json_error('Comment not found or permission denied.', 404);
        }

        mb_json_response(['ok' => true, 'message' => 'Comment removed.']);
    }

    mb_json_error('Method not allowed.', 405);
} catch (Throwable $e) {
    mb_log_error('api.comments', $e->getMessage());
    mb_json_error('Unable to process comments request.', 500);
}

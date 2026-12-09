<?php
/**
 * MotifBridge AI - Persistent Notifications & Preferences Endpoint
 */
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/bootstrap.php';

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
$user = mb_require_auth();

try {
    $pdo = mb_db();

    if ($method === 'GET') {
        $stmt = $pdo->prepare(
            'SELECT id, category, title, message, action_hash, is_read, created_at
             FROM notifications
             WHERE user_id = :uid
             ORDER BY created_at DESC, id DESC
             LIMIT 40'
        );
        $stmt->execute([':uid' => $user['id']]);
        $items = $stmt->fetchAll();
        $unread = 0;
        foreach ($items as &$it) {
            $it['id'] = (int)$it['id'];
            $it['is_read'] = (bool)$it['is_read'];
            if (!$it['is_read']) {
                $unread++;
            }
        }
        unset($it);

        mb_json_response([
            'ok'            => true,
            'unread_count'  => $unread,
            'notifications' => $items,
            'preferences'   => $user['notification_prefs'] ?? mb_default_notification_prefs(),
        ]);
    }

    if ($method === 'POST') {
        $body = mb_get_json_body();
        mb_require_csrf($body);
        $action = (string)($body['action'] ?? 'mark_read');

        if ($action === 'mark_all_read') {
            $pdo->prepare('UPDATE notifications SET is_read = 1 WHERE user_id = :uid AND is_read = 0')
                ->execute([':uid' => $user['id']]);
            mb_json_response(['ok' => true, 'unread_count' => 0, 'message' => 'All notifications marked as read.']);
        }

        if ($action === 'mark_read') {
            $id = (int)($body['id'] ?? 0);
            if ($id <= 0) {
                mb_json_error('Notification ID required.', 422);
            }
            $pdo->prepare('UPDATE notifications SET is_read = 1 WHERE id = :id AND user_id = :uid')
                ->execute([':id' => $id, ':uid' => $user['id']]);
            $cnt = $pdo->prepare('SELECT COUNT(*) FROM notifications WHERE user_id = :uid AND is_read = 0');
            $cnt->execute([':uid' => $user['id']]);
            mb_json_response(['ok' => true, 'unread_count' => (int)$cnt->fetchColumn()]);
        }

        if ($action === 'update_prefs') {
            $defaults = mb_default_notification_prefs();
            $in = is_array($body['preferences'] ?? null) ? $body['preferences'] : $body;
            $next = [];
            foreach ($defaults as $k => $v) {
                $next[$k] = array_key_exists($k, $in) ? (bool)$in[$k] : $v;
            }
            $pdo->prepare('UPDATE users SET notification_prefs = :np WHERE id = :uid')->execute([
                ':np'  => json_encode($next),
                ':uid' => $user['id'],
            ]);
            mb_json_response([
                'ok'          => true,
                'preferences' => $next,
                'message'     => 'Notification preferences saved.',
            ]);
        }

        mb_json_error('Unsupported notification action.', 400);
    }

    mb_json_error('Method not allowed.', 405);
} catch (Throwable $e) {
    mb_log_error('api.notifications', $e->getMessage());
    mb_json_error('Unable to load notifications.', 500);
}

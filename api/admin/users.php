<?php
/**
 * MotifBridge AI - Protected Admin User Management API (Search, Roles, Suspend/Restore)
 */
declare(strict_types=1);

require_once dirname(__DIR__, 2) . '/includes/bootstrap.php';

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
$admin = mb_require_admin();

try {
    $pdo = mb_db();

    if ($method === 'GET') {
        $q = mb_str_clean($_GET['q'] ?? '', 120);
        $role = trim((string)($_GET['role'] ?? ''));
        $status = trim((string)($_GET['status'] ?? ''));

        $where = ['1=1'];
        $params = [];
        if ($q !== '') {
            $like = '%' . $q . '%';
            $where[] = '(u.full_name LIKE :q1 OR u.display_name LIKE :q2 OR u.email LIKE :q3 OR u.country LIKE :q4)';
            $params[':q1'] = $like; $params[':q2'] = $like; $params[':q3'] = $like; $params[':q4'] = $like;
        }
        if (in_array($role, ['creator', 'educator', 'curator', 'admin'], true)) {
            $where[] = 'u.role = :role';
            $params[':role'] = $role;
        }
        if (in_array($status, ['active', 'suspended'], true)) {
            $where[] = 'u.account_status = :st';
            $params[':st'] = $status;
        }

        $sql = 'SELECT u.id, u.full_name, u.display_name, u.email, u.role, u.account_status, u.suspended_reason,
                       u.country, u.organization, u.email_verified_at, u.created_at,
                       (SELECT COUNT(*) FROM saved_creations sc WHERE sc.user_id = u.id) AS creations_count,
                       (SELECT COUNT(*) FROM artworks a WHERE a.created_by = u.id AND a.is_community_upload = 1) AS uploads_count
                FROM users u
                WHERE ' . implode(' AND ', $where) . '
                ORDER BY u.created_at DESC
                LIMIT 100';
        $st = $pdo->prepare($sql);
        $st->execute($params);
        $users = $st->fetchAll();
        foreach ($users as &$u) {
            $u['id'] = (int)$u['id'];
            $u['creations_count'] = (int)$u['creations_count'];
            $u['uploads_count'] = (int)$u['uploads_count'];
            $u['email_verified'] = !empty($u['email_verified_at']);
        }
        unset($u);

        mb_json_response(['ok' => true, 'count' => count($users), 'users' => $users]);
    }

    if ($method === 'POST') {
        $body = mb_get_json_body();
        mb_require_csrf($body);

        $action = (string)($body['action'] ?? '');
        $targetId = (int)($body['user_id'] ?? 0);
        if ($targetId <= 0) {
            mb_json_error('Valid user_id is required.', 422);
        }

        $tStmt = $pdo->prepare('SELECT id, email, role, account_status FROM users WHERE id = :id LIMIT 1');
        $tStmt->execute([':id' => $targetId]);
        $target = $tStmt->fetch();
        if (!$target) {
            mb_json_error('User account not found.', 404);
        }

        if ($action === 'suspend') {
            if ($targetId === $admin['id']) {
                mb_json_error('You cannot suspend your own active administrator account.', 422);
            }
            $reason = mb_str_clean($body['reason'] ?? 'Suspended by platform administration.', 255);
            $pdo->prepare('UPDATE users SET account_status = "suspended", suspended_reason = :r WHERE id = :id')
                ->execute([':r' => $reason, ':id' => $targetId]);
            mb_log_admin_audit($admin['id'], 'user_suspended', 'user', $targetId, ['email' => $target['email'], 'reason' => $reason]);
            mb_json_response(['ok' => true, 'message' => "Account {$target['email']} has been suspended."]);
        }

        if ($action === 'restore') {
            $pdo->prepare('UPDATE users SET account_status = "active", suspended_reason = NULL WHERE id = :id')
                ->execute([':id' => $targetId]);
            mb_log_admin_audit($admin['id'], 'user_restored', 'user', $targetId, ['email' => $target['email']]);
            mb_create_notification($targetId, 'security', 'Account Restored', 'Your MotifBridge AI account access has been restored by an administrator.', '#creations');
            mb_json_response(['ok' => true, 'message' => "Account {$target['email']} has been restored."]);
        }

        if ($action === 'set_role') {
            $newRole = (string)($body['role'] ?? '');
            if (!in_array($newRole, ['creator', 'educator', 'curator', 'admin'], true)) {
                mb_json_error('Invalid user role.', 422);
            }
            if ($targetId === $admin['id'] && $newRole !== 'admin') {
                mb_json_error('You cannot demote your own administrator role.', 422);
            }
            $pdo->prepare('UPDATE users SET role = :r WHERE id = :id')->execute([':r' => $newRole, ':id' => $targetId]);
            mb_log_admin_audit($admin['id'], 'user_role_updated', 'user', $targetId, ['from' => $target['role'], 'to' => $newRole]);
            mb_create_notification($targetId, 'security', 'Account Role Updated', "Your platform role was updated to {$newRole}.", '#creations');
            mb_json_response(['ok' => true, 'message' => "Updated {$target['email']} role to {$newRole}."]);
        }

        mb_json_error('Unknown user management action.', 400);
    }

    mb_json_error('Method not allowed.', 405);
} catch (Throwable $e) {
    mb_log_error('api.admin.users', $e->getMessage());
    mb_json_error('Unable to process user management request.', 500);
}

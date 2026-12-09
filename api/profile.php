<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/bootstrap.php';

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

try {
    $pdo = mb_db();

    if ($method === 'GET') {
        // Featured Creators list (users who opted into public portfolios)
        if (!empty($_GET['featured_creators'])) {
            $rows = $pdo->query(
                'SELECT u.id, COALESCE(u.display_name, u.full_name) AS display_name, u.organization, u.avatar_path,
                        u.bio, u.country, u.creative_discipline, u.artistic_interests, u.privacy_json,
                        (SELECT COUNT(*) FROM saved_creations sc WHERE sc.user_id = u.id AND sc.is_public_showcase = 1) AS public_creations,
                        (SELECT COUNT(*) FROM artworks a WHERE a.created_by = u.id AND a.is_community_upload = 1 AND a.visibility = "public") AS community_uploads
                 FROM users u
                 WHERE u.is_portfolio_public = 1
                 ORDER BY public_creations DESC, u.id ASC
                 LIMIT 12'
            )->fetchAll();

            foreach ($rows as &$r) {
                $r['id'] = (int)$r['id'];
                $r['public_creations'] = (int)$r['public_creations'];
                $r['community_uploads'] = (int)$r['community_uploads'];
                $priv = is_string($r['privacy_json']) ? (json_decode($r['privacy_json'], true) ?: []) : [];
                if (isset($priv['show_country']) && !$priv['show_country']) $r['country'] = null;
                if (isset($priv['show_bio']) && !$priv['show_bio']) $r['bio'] = null;
                unset($r['privacy_json']);
            }
            unset($r);

            mb_json_response(['ok' => true, 'creators' => $rows]);
        }

        // Public portfolio lookup by user_id
        if (isset($_GET['user_id']) && ctype_digit((string)$_GET['user_id'])) {
            $targetId = (int)$_GET['user_id'];
            $viewer = mb_current_user();
            $isSelf = $viewer && $viewer['id'] === $targetId;

            $stmt = $pdo->prepare(
                'SELECT id, full_name, COALESCE(display_name, full_name) AS display_name, role, organization,
                        avatar_path, bio, country, artistic_interests, creative_discipline,
                        is_portfolio_public, privacy_json, created_at
                 FROM users WHERE id = :id LIMIT 1'
            );
            $stmt->execute([':id' => $targetId]);
            $profile = $stmt->fetch();
            if (!$profile || (!$profile['is_portfolio_public'] && !$isSelf)) {
                mb_json_error('This creator portfolio is private or unavailable.', 404);
            }

            $priv = is_string($profile['privacy_json']) ? (json_decode($profile['privacy_json'], true) ?: []) : [];
            if (!$isSelf) {
                if (isset($priv['show_country']) && !$priv['show_country']) $profile['country'] = null;
                if (isset($priv['show_bio']) && !$priv['show_bio']) $profile['bio'] = null;
            }
            $profile['id'] = (int)$profile['id'];
            $profile['is_portfolio_public'] = (bool)$profile['is_portfolio_public'];
            unset($profile['privacy_json']);

            $creStmt = $pdo->prepare(
                'SELECT id, creation_type, title, description, seed, config_json, preview_data, created_at
                 FROM saved_creations
                 WHERE user_id = :uid AND (is_public_showcase = 1 OR visibility = "public")
                 ORDER BY created_at DESC LIMIT 12'
            );
            $creStmt->execute([':uid' => $targetId]);
            $creations = $creStmt->fetchAll();
            foreach ($creations as &$c) {
                $c['id'] = (int)$c['id'];
                $c['config'] = json_decode((string)$c['config_json'], true);
                unset($c['config_json']);
            }
            unset($c);

            $artStmt = $pdo->prepare(
                'SELECT id, title, discipline, region, image_path, likes_count, favorites_count
                 FROM artworks
                 WHERE created_by = :uid AND is_community_upload = 1 AND visibility = "public"
                 ORDER BY created_at DESC LIMIT 12'
            );
            $artStmt->execute([':uid' => $targetId]);
            $uploads = $artStmt->fetchAll();

            $colStmt = $pdo->prepare(
                'SELECT id, name, description FROM user_collections WHERE user_id = :uid AND is_public = 1 ORDER BY id DESC'
            );
            $colStmt->execute([':uid' => $targetId]);
            $collections = $colStmt->fetchAll();

            mb_json_response([
                'ok'          => true,
                'profile'     => $profile,
                'creations'   => $creations,
                'uploads'     => $uploads,
                'collections' => $collections,
            ]);
        }

        $user = mb_require_auth();
        mb_json_response(['ok' => true, 'profile' => $user]);
    }

    if ($method === 'POST') {
        $user = mb_require_auth();
        $contentType = (string)($_SERVER['CONTENT_TYPE'] ?? '');
        $isMultipart = str_contains(strtolower($contentType), 'multipart/form-data');
        $body = $isMultipart ? $_POST : mb_get_json_body();
        mb_require_csrf($isMultipart ? null : $body);

        $allowedLangs = ['en', 'ha', 'yo', 'ig', 'fr'];
        if (($body['action'] ?? '') === 'set_language') {
            $lang = strtolower(trim((string)($body['preferred_language'] ?? 'en')));
            if (!in_array($lang, $allowedLangs, true)) $lang = 'en';
            $pdo->prepare('UPDATE users SET preferred_language = :lang WHERE id = :uid')
                ->execute([':lang' => $lang, ':uid' => $user['id']]);
            mb_json_response(['ok' => true, 'preferred_language' => $lang]);
        }

        // Optional Profile Photo Avatar Upload
        $avatarPath = $user['avatar_path'] ?? null;
        if (isset($_FILES['avatar']) && ($_FILES['avatar']['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
            $file = $_FILES['avatar'];
            if ($file['error'] !== UPLOAD_ERR_OK || ($file['size'] ?? 0) > 3 * 1024 * 1024) {
                mb_json_error('Profile photo must be a valid image under 3 MB.', 422);
            }
            $finfo = new finfo(FILEINFO_MIME_TYPE);
            $mime = $finfo->file((string)$file['tmp_name']);
            $map = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
            if (!is_string($mime) || !isset($map[$mime]) || @getimagesize((string)$file['tmp_name']) === false) {
                mb_json_error('Avatar must be JPG, PNG, or WebP.', 422);
            }
            $dir = MOTIFBRIDGE_ROOT . '/uploads/avatars';
            if (!is_dir($dir)) @mkdir($dir, 0755, true);
            $safeName = 'av_' . $user['id'] . '_' . bin2hex(random_bytes(6)) . '.' . $map[$mime];
            if (!move_uploaded_file((string)$file['tmp_name'], $dir . '/' . $safeName)) {
                mb_json_error('Failed to save profile photo.', 500);
            }
            $avatarPath = 'uploads/avatars/' . $safeName;
        }

        $displayName = mb_str_clean($body['display_name'] ?? $user['full_name'], 120);
        $bio = mb_str_clean($body['bio'] ?? ($user['bio'] ?? ''), 1000);
        $country = mb_str_clean($body['country'] ?? ($user['country'] ?? ''), 100);
        $interests = mb_str_clean($body['artistic_interests'] ?? ($user['artistic_interests'] ?? ''), 255);
        $discipline = mb_str_clean($body['creative_discipline'] ?? ($user['creative_discipline'] ?? ''), 120);
        $org = mb_str_clean($body['organization'] ?? ($user['organization'] ?? ''), 160);
        $isPublic = isset($body['is_portfolio_public'])
            ? (filter_var($body['is_portfolio_public'], FILTER_VALIDATE_BOOLEAN) ? 1 : 0)
            : ($user['is_portfolio_public'] ? 1 : 0);

        $privacy = [
            'show_country'        => filter_var($body['show_country'] ?? true, FILTER_VALIDATE_BOOLEAN),
            'show_bio'            => filter_var($body['show_bio'] ?? true, FILTER_VALIDATE_BOOLEAN),
            'allow_comments'      => filter_var($body['allow_comments'] ?? true, FILTER_VALIDATE_BOOLEAN),
            'opt_out_ai_training' => true, // Always respected by platform charter
        ];

        $stmt = $pdo->prepare(
            'UPDATE users
             SET display_name = :dname, organization = :org, avatar_path = :av, bio = :bio,
                 country = :country, artistic_interests = :interests, creative_discipline = :disc,
                 is_portfolio_public = :pub, privacy_json = :priv
             WHERE id = :uid'
        );
        $stmt->execute([
            ':dname'     => $displayName !== '' ? $displayName : $user['full_name'],
            ':org'       => $org !== '' ? $org : null,
            ':av'        => $avatarPath,
            ':bio'       => $bio !== '' ? $bio : null,
            ':country'   => $country !== '' ? $country : null,
            ':interests' => $interests !== '' ? $interests : null,
            ':disc'      => $discipline !== '' ? $discipline : null,
            ':pub'       => $isPublic,
            ':priv'      => json_encode($privacy),
            ':uid'       => $user['id'],
        ]);

        mb_log_activity($user['id'], 'profile_updated', 'Updated creator profile & privacy settings');

        mb_json_response([
            'ok'          => true,
            'avatar_path' => $avatarPath,
            'message'     => 'Profile and privacy preferences saved.',
        ]);
    }

    mb_json_error('Method not allowed.', 405);
} catch (Throwable $e) {
    mb_log_error('api.profile', $e->getMessage());
    mb_json_error('Unable to process profile request.', 500);
}

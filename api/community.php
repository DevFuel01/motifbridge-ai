<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/bootstrap.php';
require_once dirname(__DIR__) . '/includes/upload.php';
require_once dirname(__DIR__) . '/includes/rate_limit.php';

mb_require_method('POST');
$user = mb_require_auth();

$contentType = (string)($_SERVER['CONTENT_TYPE'] ?? '');
$isMultipart = str_contains(strtolower($contentType), 'multipart/form-data');
$body = $isMultipart ? $_POST : mb_get_json_body();
mb_require_csrf($isMultipart ? null : $body);

$action = (string)($body['action'] ?? ($isMultipart ? 'upload' : 'like'));

try {
    $pdo = mb_db();

    if ($action === 'upload') {
        if ((string)mb_get_app_setting('community_uploads_enabled', '1') === '0') {
            mb_json_error('Community artwork submissions are temporarily paused by platform administrators.', 503);
        }
        $rate = mb_rate_limit_check('community_upload', 10, 600);
        if (!$rate['allowed']) {
            mb_json_error('Upload limit reached briefly. Please wait before uploading more artworks.', 429);
        }

        if (!isset($_FILES['image'])) {
            mb_json_error('Please select an image file to upload (JPG, PNG, or WebP).', 422);
        }

        $uploaded = mb_handle_image_upload($_FILES['image']);

        $title = mb_str_clean($body['title'] ?? '', 180);
        $discipline = mb_str_clean($body['discipline'] ?? 'Contemporary African Art', 100);
        $region = mb_str_clean($body['region'] ?? 'Pan-African Contemporary', 100);
        $country = mb_str_clean($body['country'] ?? ($user['country'] ?? 'Community Upload'), 100);
        $medium = mb_str_clean($body['medium'] ?? 'Original Artist Artwork', 100);
        $patternType = mb_str_clean($body['pattern_type'] ?? 'geometric', 80);
        $colorPalette = mb_str_clean($body['color_palette'] ?? 'indigo_cream', 80);
        $description = mb_str_clean($body['description'] ?? '', 2000);
        $visibility = (($body['visibility'] ?? 'public') === 'private') ? 'private' : 'public';
        $displayName = (string)($user['display_name'] ?: $user['full_name']);
        $attribution = mb_str_clean($body['attribution'] ?? "Original artwork uploaded by {$displayName} (Creator retains full ownership)", 255);

        $ownershipType = (string)($body['ownership_type'] ?? 'original_artist');
        if (!in_array($ownershipType, ['original_artist', 'traditional_expression', 'ai_assisted', 'newly_generated'], true)) {
            $ownershipType = 'original_artist';
        }
        $allowedLicenses = [
            'All Rights Reserved by Creator',
            'CC BY 4.0 (Attribution)',
            'CC BY-NC 4.0 (Attribution NonCommercial)',
            'CC BY-NC-ND 4.0 (Attribution NonCommercial NoDerivs)',
            'Educational & Research Viewing Only',
            'Traditional Cultural Expression (Community Heritage — No Exclusive Rights Claimed)',
        ];
        $licenseType = mb_str_clean($body['license_type'] ?? 'All Rights Reserved by Creator', 120);
        if (!in_array($licenseType, $allowedLicenses, true)) {
            $licenseType = 'All Rights Reserved by Creator';
        }
        $ownershipDeclaration = mb_str_clean($body['ownership_declaration'] ?? '', 500);
        if ($ownershipDeclaration === '') {
            $ownershipDeclaration = $ownershipType === 'traditional_expression'
                ? 'Documented traditional cultural expression shared for respectful education; neither the uploader nor MotifBridge AI claims ownership or grants legal rights over community cultural heritage.'
                : "Uploader {$displayName} declares lawful authorship/permission to share this work and retains full rights.";
        }
        $sourceInfo = mb_str_clean($body['source_info'] ?? 'Community Gallery Upload — Creator retains full rights; strictly excluded from AI model training.', 255);
        $allowDownload = isset($body['allow_download']) ? (!empty($body['allow_download']) && $body['allow_download'] !== '0' ? 1 : 0) : 0;
        $allowRemix = isset($body['allow_remix']) ? (!empty($body['allow_remix']) && $body['allow_remix'] !== '0' ? 1 : 0) : 0;
        $allowCommercial = isset($body['allow_commercial']) && !empty($body['allow_commercial']) && $body['allow_commercial'] !== '0';
        $aiDisclosure = ($ownershipType === 'ai_assisted' || $ownershipType === 'newly_generated' || (!empty($body['ai_generated_disclosure']) && $body['ai_generated_disclosure'] !== '0')) ? 1 : 0;
        $remixParentId = isset($body['remix_parent_id']) && ctype_digit((string)$body['remix_parent_id']) && (int)$body['remix_parent_id'] > 0 ? (int)$body['remix_parent_id'] : null;
        $remixAttribution = mb_str_clean($body['remix_attribution'] ?? '', 300);

        $usagePerms = json_encode([
            'allow_download'      => (bool)$allowDownload,
            'allow_remix'         => (bool)$allowRemix,
            'allow_commercial'    => $allowCommercial,
            'require_attribution' => true,
        ]);

        if (mb_strlen($title) < 2) {
            mb_json_error('Artwork title must be at least 2 characters.', 422);
        }
        if (mb_strlen($description) < 10) {
            mb_json_error('Please include a short description (at least 10 characters).', 422);
        }

        $slug = mb_slugify($title) . '-' . bin2hex(random_bytes(3));
        $stmt = $pdo->prepare(
            'INSERT INTO artworks
             (slug, title, subtitle, discipline, region, country, community, pattern_type, medium, color_palette,
              description, visual_summary, image_path, attribution, source_info, license_type,
              ownership_type, ownership_declaration, usage_permissions, allow_download, ai_generated_disclosure,
              remix_parent_id, remix_attribution, approval_status, collection_tag,
              is_featured, is_demo_sample, is_community_upload, visibility, ai_training_opt_out, created_by)
             VALUES
             (:slug, :title, :sub, :disc, :reg, :country, :comm, :ptype, :med, :pal,
              :desc, :vsum, :img, :attr, :src, :lic,
              :otype, :odecl, :uperms, :adl, :aidisc,
              :rpid, :rattr, "approved", "community",
              0, 0, 1, :vis, 1, :uid)'
        );
        $stmt->execute([
            ':slug'    => $slug,
            ':title'   => $title,
            ':sub'     => "Community submission by {$displayName}",
            ':disc'    => $discipline,
            ':reg'     => $region,
            ':country' => $country,
            ':comm'    => "Uploaded by {$displayName}",
            ':ptype'   => $patternType,
            ':med'     => $medium,
            ':pal'     => $colorPalette,
            ':desc'    => $description,
            ':vsum'    => mb_substr($description, 0, 220),
            ':img'     => $uploaded['relative_path'],
            ':attr'    => $attribution,
            ':src'     => $sourceInfo,
            ':lic'     => $licenseType,
            ':otype'   => $ownershipType,
            ':odecl'   => $ownershipDeclaration,
            ':uperms'  => $usagePerms,
            ':adl'     => $allowDownload,
            ':aidisc'  => $aiDisclosure,
            ':rpid'    => $remixParentId,
            ':rattr'   => $remixAttribution !== '' ? $remixAttribution : null,
            ':vis'     => $visibility,
            ':uid'     => $user['id'],
        ]);

        $newId = (int)$pdo->lastInsertId();
        mb_log_activity($user['id'], 'artwork_uploaded', "Uploaded community artwork \"{$title}\" ({$visibility})", $newId);
        mb_create_notification(
            $user['id'],
            'processing',
            "Artwork Published: {$title}",
            "Your artwork was processed securely ({$licenseType}) with Zero-AI-Training protection enabled.",
            '#explore'
        );

        mb_json_response([
            'ok'         => true,
            'artwork_id' => $newId,
            'image_path' => $uploaded['relative_path'],
            'visibility' => $visibility,
            'message'    => 'Artwork uploaded with full creator attribution (excluded from AI training).',
        ], 201);
    }

    if ($action === 'like') {
        $artworkId = isset($body['artwork_id']) ? (int)$body['artwork_id'] : 0;
        if ($artworkId <= 0) {
            mb_json_error('Valid artwork_id is required.', 422);
        }

        $exists = $pdo->prepare('SELECT id, title, created_by FROM artworks WHERE id = :id LIMIT 1');
        $exists->execute([':id' => $artworkId]);
        $artMeta = $exists->fetch();
        if (!$artMeta) {
            mb_json_error('Artwork not found.', 404);
        }

        $pdo->beginTransaction();
        $chk = $pdo->prepare('SELECT id FROM artwork_likes WHERE user_id = :uid AND artwork_id = :aid LIMIT 1');
        $chk->execute([':uid' => $user['id'], ':aid' => $artworkId]);
        $found = $chk->fetch();

        if ($found) {
            $pdo->prepare('DELETE FROM artwork_likes WHERE id = :id')->execute([':id' => $found['id']]);
            $pdo->prepare('UPDATE artworks SET likes_count = GREATEST(0, likes_count - 1) WHERE id = :aid')->execute([':aid' => $artworkId]);
            $liked = false;
        } else {
            $pdo->prepare('INSERT INTO artwork_likes (user_id, artwork_id) VALUES (:uid, :aid)')->execute([':uid' => $user['id'], ':aid' => $artworkId]);
            $pdo->prepare('UPDATE artworks SET likes_count = likes_count + 1 WHERE id = :aid')->execute([':aid' => $artworkId]);
            $liked = true;
        }

        $cntStmt = $pdo->prepare('SELECT likes_count FROM artworks WHERE id = :aid');
        $cntStmt->execute([':aid' => $artworkId]);
        $likesCount = (int)$cntStmt->fetchColumn();
        $pdo->commit();

        if ($liked && !empty($artMeta['created_by']) && (int)$artMeta['created_by'] !== (int)$user['id']) {
            $actor = (string)($user['display_name'] ?: $user['full_name']);
            mb_create_notification(
                (int)$artMeta['created_by'],
                'community',
                'New Like on Your Artwork',
                "{$actor} liked \"{$artMeta['title']}\".",
                '#explore'
            );
        }

        mb_json_response([
            'ok'          => true,
            'artwork_id'  => $artworkId,
            'liked'       => $liked,
            'likes_count' => $likesCount,
        ]);
    }

    if ($action === 'toggle_visibility') {
        $artworkId = isset($body['artwork_id']) ? (int)$body['artwork_id'] : 0;
        $stmt = $pdo->prepare('SELECT id, visibility, title FROM artworks WHERE id = :id AND created_by = :uid AND is_community_upload = 1 LIMIT 1');
        $stmt->execute([':id' => $artworkId, ':uid' => $user['id']]);
        $art = $stmt->fetch();
        if (!$art) {
            mb_json_error('Community artwork not found or permission denied.', 404);
        }

        $newVis = ($art['visibility'] === 'public') ? 'private' : 'public';
        $pdo->prepare('UPDATE artworks SET visibility = :v WHERE id = :id')->execute([':v' => $newVis, ':id' => $artworkId]);
        mb_log_activity($user['id'], 'visibility_changed', "Set \"{$art['title']}\" visibility to {$newVis}", $artworkId);

        mb_json_response([
            'ok'         => true,
            'artwork_id' => $artworkId,
            'visibility' => $newVis,
            'message'    => "Artwork visibility updated to {$newVis}.",
        ]);
    }

    if ($action === 'delete_upload') {
        $artworkId = isset($body['artwork_id']) ? (int)$body['artwork_id'] : 0;
        $stmt = $pdo->prepare('SELECT id, image_path, title FROM artworks WHERE id = :id AND created_by = :uid AND is_community_upload = 1 LIMIT 1');
        $stmt->execute([':id' => $artworkId, ':uid' => $user['id']]);
        $art = $stmt->fetch();
        if (!$art) {
            mb_json_error('Community artwork not found or permission denied.', 404);
        }

        $pdo->prepare('DELETE FROM artworks WHERE id = :id AND created_by = :uid')->execute([':id' => $artworkId, ':uid' => $user['id']]);
        if (!empty($art['image_path']) && str_starts_with((string)$art['image_path'], 'uploads/artworks/')) {
            @unlink(MOTIFBRIDGE_ROOT . '/' . $art['image_path']);
        }
        mb_log_activity($user['id'], 'artwork_deleted', "Removed uploaded artwork \"{$art['title']}\"");
        mb_json_response(['ok' => true, 'message' => 'Uploaded artwork deleted.']);
    }

    mb_json_error('Unknown community action.', 400);
} catch (InvalidArgumentException $e) {
    mb_json_error($e->getMessage(), 422);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) $pdo->rollBack();
    mb_log_error('api.community', $e->getMessage());
    mb_json_error('Unable to process community request.', 500);
}

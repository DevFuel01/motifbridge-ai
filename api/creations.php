<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/bootstrap.php';

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
$user = mb_require_auth();

try {
    $pdo = mb_db();

    if ($method === 'GET') {
        $typeFilter = (string)($_GET['type'] ?? '');
        $collectionId = isset($_GET['collection_id']) && ctype_digit((string)$_GET['collection_id']) ? (int)$_GET['collection_id'] : null;

        $params = [':uid' => $user['id']];
        $sql = 'SELECT sc.id, sc.collection_id, uc.name AS collection_name, sc.creation_type, sc.title, sc.description,
                       sc.seed, sc.config_json, sc.preview_data, sc.file_path, sc.source_artwork_id,
                       sc.ownership_type, sc.license_type, sc.ai_disclosure, sc.remix_attribution, sc.contribution_history,
                       sc.visibility, sc.is_public_showcase, sc.created_at, sc.updated_at
                FROM saved_creations sc
                LEFT JOIN user_collections uc ON uc.id = sc.collection_id
                WHERE sc.user_id = :uid';

        if (in_array($typeFilter, ['pattern', 'remix', 'tactile', 'design_concept', 'analysis_export'], true)) {
            $sql .= ' AND sc.creation_type = :ctype';
            $params[':ctype'] = $typeFilter;
        }
        if ($collectionId !== null) {
            $sql .= ' AND sc.collection_id = :colid';
            $params[':colid'] = $collectionId;
        }
        $sql .= ' ORDER BY sc.updated_at DESC LIMIT 80';

        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $rows = $stmt->fetchAll();

        foreach ($rows as &$r) {
            $r['id'] = (int)$r['id'];
            $r['collection_id'] = $r['collection_id'] ? (int)$r['collection_id'] : null;
            $r['source_artwork_id'] = $r['source_artwork_id'] ? (int)$r['source_artwork_id'] : null;
            $r['is_public_showcase'] = (bool)($r['is_public_showcase'] ?? false);
            $r['config'] = json_decode((string)$r['config_json'], true);
            $r['contribution_history'] = is_string($r['contribution_history'] ?? null)
                ? (json_decode((string)$r['contribution_history'], true) ?: [])
                : [];
            unset($r['config_json']);
        }
        unset($r);

        mb_json_response(['ok' => true, 'creations' => $rows]);
    }

    if ($method === 'POST' || $method === 'PUT' || $method === 'PATCH') {
        $body = mb_get_json_body();
        mb_require_csrf($body);
        $action = (string)($body['action'] ?? ($method === 'POST' ? 'create' : 'update'));

        // Project management: Rename, Update existing, Duplicate, Toggle visibility, or Assign collection
        if ($action === 'duplicate') {
            $srcId = isset($body['id']) ? (int)$body['id'] : 0;
            $st = $pdo->prepare('SELECT * FROM saved_creations WHERE id = :id AND user_id = :uid LIMIT 1');
            $st->execute([':id' => $srcId, ':uid' => $user['id']]);
            $orig = $st->fetch();
            if (!$orig) {
                mb_json_error('Project not found or access denied.', 404);
            }

            $newTitle = mb_str_clean($orig['title'] . ' (Copy)', 180);
            $hist = is_string($orig['contribution_history'] ?? null) ? (json_decode($orig['contribution_history'], true) ?: []) : [];
            $hist[] = [
                'event' => 'duplicated',
                'actor' => (string)($user['display_name'] ?: $user['full_name']),
                'note'  => "Duplicated from \"{$orig['title']}\"",
                'at'    => gmdate('Y-m-d H:i:s'),
            ];
            $ins = $pdo->prepare(
                'INSERT INTO saved_creations (user_id, collection_id, creation_type, title, description, seed, config_json, preview_data, source_artwork_id, ownership_type, license_type, ai_disclosure, remix_attribution, contribution_history, visibility, is_public_showcase)
                 VALUES (:uid, :col, :ctype, :title, :desc, :seed, :cfg, :prev, :src, :otype, :lic, :aidisc, :rattr, :hist, "private", 0)'
            );
            $ins->execute([
                ':uid'    => $user['id'],
                ':col'    => $orig['collection_id'],
                ':ctype'  => $orig['creation_type'],
                ':title'  => $newTitle,
                ':desc'   => $orig['description'],
                ':seed'   => $orig['seed'],
                ':cfg'    => $orig['config_json'],
                ':prev'   => $orig['preview_data'],
                ':src'    => $orig['source_artwork_id'],
                ':otype'  => $orig['ownership_type'] ?? 'newly_generated',
                ':lic'    => $orig['license_type'] ?? 'All Rights Reserved by Creator',
                ':aidisc' => $orig['ai_disclosure'] ?? null,
                ':rattr'  => $orig['remix_attribution'] ?? null,
                ':hist'   => json_encode($hist, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            ]);
            $newId = (int)$pdo->lastInsertId();
            mb_log_activity($user['id'], 'project_duplicated', "Duplicated project \"{$orig['title']}\"", $newId);
            mb_json_response(['ok' => true, 'id' => $newId, 'message' => "Duplicated as \"{$newTitle}\"."], 201);
        }

        if ($action === 'update' || $action === 'rename' || $action === 'toggle_visibility' || $action === 'assign_collection') {
            $id = isset($body['id']) ? (int)$body['id'] : 0;
            $st = $pdo->prepare('SELECT * FROM saved_creations WHERE id = :id AND user_id = :uid LIMIT 1');
            $st->execute([':id' => $id, ':uid' => $user['id']]);
            $existing = $st->fetch();
            if (!$existing) {
                mb_json_error('Project not found or permission denied.', 404);
            }

            $title = array_key_exists('title', $body) ? mb_str_clean($body['title'], 180) : $existing['title'];
            if ($title === '') $title = $existing['title'];
            $desc = array_key_exists('description', $body) ? mb_str_clean($body['description'], 600) : $existing['description'];
            $seed = array_key_exists('seed', $body) ? mb_str_clean($body['seed'], 80) : $existing['seed'];
            $cfgJson = (isset($body['config']) && is_array($body['config']))
                ? json_encode($body['config'], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)
                : $existing['config_json'];

            $previewData = $existing['preview_data'];
            if (isset($body['preview_data']) && is_string($body['preview_data']) && strlen($body['preview_data']) <= 460000) {
                if (str_starts_with($body['preview_data'], 'data:image/') || (str_starts_with(ltrim($body['preview_data']), '<svg') && !preg_match('/<script|on\w+\s*=/i', $body['preview_data']))) {
                    $previewData = $body['preview_data'];
                }
            }

            $visibility = $existing['visibility'] ?? 'private';
            $showcase = (int)($existing['is_public_showcase'] ?? 0);
            if ($action === 'toggle_visibility') {
                $visibility = ($visibility === 'public') ? 'private' : 'public';
                $showcase = ($visibility === 'public') ? 1 : 0;
            } elseif (isset($body['visibility'])) {
                $visibility = ($body['visibility'] === 'public') ? 'public' : 'private';
                if (isset($body['is_public_showcase'])) {
                    $showcase = !empty($body['is_public_showcase']) ? 1 : 0;
                }
            }

            $collectionId = $existing['collection_id'];
            if (array_key_exists('collection_id', $body)) {
                $cid = $body['collection_id'];
                if ($cid === null || $cid === '' || (int)$cid === 0) {
                    $collectionId = null;
                } else {
                    // Verify collection belongs to user
                    $cChk = $pdo->prepare('SELECT id FROM user_collections WHERE id = :cid AND user_id = :uid LIMIT 1');
                    $cChk->execute([':cid' => (int)$cid, ':uid' => $user['id']]);
                    if ($cChk->fetch()) $collectionId = (int)$cid;
                }
            }

            $hist = is_string($existing['contribution_history'] ?? null) ? (json_decode($existing['contribution_history'], true) ?: []) : [];
            $hist[] = [
                'event' => $action,
                'actor' => (string)($user['display_name'] ?: $user['full_name']),
                'note'  => "Updated project ({$action}): {$title}",
                'at'    => gmdate('Y-m-d H:i:s'),
            ];

            $upd = $pdo->prepare(
                'UPDATE saved_creations
                 SET title = :title, description = :desc, seed = :seed, config_json = :cfg,
                     preview_data = :prev, collection_id = :col, visibility = :vis, is_public_showcase = :show,
                     contribution_history = :hist
                 WHERE id = :id AND user_id = :uid'
            );
            $upd->execute([
                ':title' => $title,
                ':desc'  => $desc,
                ':seed'  => $seed,
                ':cfg'   => $cfgJson,
                ':prev'  => $previewData,
                ':col'   => $collectionId,
                ':vis'   => $visibility,
                ':show'  => $showcase,
                ':hist'  => json_encode(array_slice($hist, -20), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
                ':id'    => $id,
                ':uid'   => $user['id'],
            ]);

            mb_log_activity($user['id'], 'project_updated', "Updated project \"{$title}\"", $id);
            mb_json_response([
                'ok'                 => true,
                'id'                 => $id,
                'visibility'         => $visibility,
                'is_public_showcase' => (bool)$showcase,
                'message'            => 'Project changes saved.',
            ]);
        }

        // Default: Create new project
        $creationType = (string)($body['creation_type'] ?? 'pattern');
        if (!in_array($creationType, ['pattern', 'remix', 'tactile', 'design_concept', 'analysis_export'], true)) {
            mb_json_error('Invalid creation type.', 422);
        }

        $title = mb_str_clean($body['title'] ?? '', 180);
        if ($title === '') $title = 'Untitled ' . ucfirst(str_replace('_', ' ', $creationType)) . ' Study';
        $description = mb_str_clean($body['description'] ?? '', 600);
        $seed = mb_str_clean($body['seed'] ?? '', 80);
        $config = $body['config'] ?? [];
        if (!is_array($config)) {
            mb_json_error('Configuration payload must be a JSON object.', 422);
        }

        $previewData = isset($body['preview_data']) && is_string($body['preview_data']) ? $body['preview_data'] : null;
        if ($previewData !== null) {
            if (strlen($previewData) > 460000) {
                $previewData = null;
            } elseif (!str_starts_with($previewData, 'data:image/') && !str_starts_with(ltrim($previewData), '<svg')) {
                $previewData = null;
            } elseif (str_starts_with(ltrim($previewData), '<svg') && preg_match('/<script|on\w+\s*=/i', $previewData)) {
                mb_json_error('Unsafe SVG content rejected.', 422);
            }
        }

        $sourceArtworkId = isset($body['source_artwork_id']) && ctype_digit((string)$body['source_artwork_id'])
            ? (int)$body['source_artwork_id'] : null;
        $collectionId = isset($body['collection_id']) && ctype_digit((string)$body['collection_id']) && (int)$body['collection_id'] > 0
            ? (int)$body['collection_id'] : null;
        if ($collectionId !== null) {
            $cChk = $pdo->prepare('SELECT id FROM user_collections WHERE id = :cid AND user_id = :uid LIMIT 1');
            $cChk->execute([':cid' => $collectionId, ':uid' => $user['id']]);
            if (!$cChk->fetch()) $collectionId = null;
        }

        $isPublicShowcase = !empty($body['is_public_showcase']) ? 1 : 0;
        $visibility = $isPublicShowcase ? 'public' : (($body['visibility'] ?? 'private') === 'public' ? 'public' : 'private');
        $ownershipType = (string)($body['ownership_type'] ?? ($creationType === 'remix' ? 'ai_assisted' : 'newly_generated'));
        if (!in_array($ownershipType, ['original_artist', 'traditional_expression', 'ai_assisted', 'newly_generated'], true)) {
            $ownershipType = 'newly_generated';
        }
        $licenseType = mb_str_clean($body['license_type'] ?? 'All Rights Reserved by Creator', 120);
        $aiDisclosure = mb_str_clean($body['ai_disclosure'] ?? (
            $creationType === 'pattern' ? 'Newly generated deterministic procedural pattern (MotifBridge Pattern Engine).' :
            ($creationType === 'remix' ? 'Creative remix composition derived via deterministic transformations.' :
            ($creationType === 'design_concept' ? 'Creative design concept visualization (not a certified manufacturing specification).' :
            'Generated tactile accessibility blueprint.'))
        ), 255);
        $remixAttr = mb_str_clean($body['remix_attribution'] ?? '', 300);
        if ($remixAttr === '' && $sourceArtworkId !== null) {
            $sArt = $pdo->prepare('SELECT title, attribution FROM artworks WHERE id = :id LIMIT 1');
            $sArt->execute([':id' => $sourceArtworkId]);
            if ($sRow = $sArt->fetch()) {
                $remixAttr = "Remixed from \"{$sRow['title']}\" — {$sRow['attribution']}";
            }
        }
        $actor = (string)($user['display_name'] ?: $user['full_name']);
        $history = [[
            'event' => 'created',
            'actor' => $actor,
            'note'  => "Created {$creationType} project \"{$title}\"" . ($remixAttr !== '' ? " ({$remixAttr})" : ''),
            'at'    => gmdate('Y-m-d H:i:s'),
        ]];

        $stmt = $pdo->prepare(
            'INSERT INTO saved_creations
             (user_id, collection_id, creation_type, title, description, seed, config_json, preview_data, source_artwork_id,
              ownership_type, license_type, ai_disclosure, remix_attribution, contribution_history, visibility, is_public_showcase)
             VALUES
             (:uid, :col, :ctype, :title, :description, :seed, :config_json, :preview_data, :source_artwork_id,
              :otype, :lic, :aidisc, :rattr, :hist, :vis, :showcase)'
        );
        $stmt->execute([
            ':uid'               => $user['id'],
            ':col'               => $collectionId,
            ':ctype'             => $creationType,
            ':title'             => $title,
            ':description'       => $description !== '' ? $description : null,
            ':seed'              => $seed !== '' ? $seed : null,
            ':config_json'       => json_encode($config, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            ':preview_data'      => $previewData,
            ':source_artwork_id' => $sourceArtworkId,
            ':otype'             => $ownershipType,
            ':lic'               => $licenseType,
            ':aidisc'            => $aiDisclosure,
            ':rattr'             => $remixAttr !== '' ? $remixAttr : null,
            ':hist'              => json_encode($history, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            ':vis'               => $visibility,
            ':showcase'          => $isPublicShowcase,
        ]);

        $newId = (int)$pdo->lastInsertId();
        mb_log_activity($user['id'], 'creation_saved', "Saved {$creationType} project \"{$title}\"", $newId);
        mb_create_notification(
            $user['id'],
            'project_saved',
            "Project Saved: {$title}",
            "Your {$creationType} composition has been saved safely to My Creative Workspace.",
            '#creations'
        );

        mb_json_response([
            'ok'      => true,
            'id'      => $newId,
            'message' => 'Project saved to My Creative Workspace.',
        ], 201);
    }

    if ($method === 'DELETE') {
        $body = mb_get_json_body();
        mb_require_csrf($body);

        $id = isset($body['id']) ? (int)$body['id'] : (isset($_GET['id']) ? (int)$_GET['id'] : 0);
        if ($id <= 0) {
            mb_json_error('Invalid creation ID.', 422);
        }

        $stmt = $pdo->prepare('DELETE FROM saved_creations WHERE id = :id AND user_id = :uid');
        $stmt->execute([':id' => $id, ':uid' => $user['id']]);

        if ($stmt->rowCount() === 0) {
            mb_json_error('Creation not found or you do not have permission to delete it.', 404);
        }

        mb_json_response(['ok' => true, 'message' => 'Saved project removed.']);
    }

    mb_json_error('Method not allowed.', 405);
} catch (Throwable $e) {
    mb_log_error('api.creations', $e->getMessage());
    mb_json_error('Unable to process saved creations request.', 500);
}

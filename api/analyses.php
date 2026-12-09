<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/bootstrap.php';

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
$user = mb_require_auth();

try {
    $pdo = mb_db();

    if ($method === 'GET') {
        $stmt = $pdo->prepare(
            'SELECT id, artwork_id, source_type, image_path, artwork_title, analysis_mode,
                    ai_provider, ai_model, confidence_level, analysis_json, is_sample_demo, created_at
             FROM artwork_analyses
             WHERE user_id = :uid
             ORDER BY created_at DESC
             LIMIT 50'
        );
        $stmt->execute([':uid' => $user['id']]);
        $rows = $stmt->fetchAll();

        foreach ($rows as &$r) {
            $r['id'] = (int)$r['id'];
            $r['artwork_id'] = $r['artwork_id'] ? (int)$r['artwork_id'] : null;
            $r['is_sample_demo'] = (bool)$r['is_sample_demo'];
            $r['analysis'] = json_decode((string)$r['analysis_json'], true);
            unset($r['analysis_json']);
        }
        unset($r);

        mb_json_response(['ok' => true, 'analyses' => $rows]);
    }

    if ($method === 'POST') {
        $body = mb_get_json_body();
        mb_require_csrf($body);

        $title = mb_str_clean($body['artwork_title'] ?? 'Artwork Analysis', 180);
        $mode = mb_str_clean($body['analysis_mode'] ?? 'comprehensive', 60);
        $sourceType = in_array($body['source_type'] ?? '', ['upload', 'sample', 'pattern'], true)
            ? $body['source_type'] : 'sample';
        $imagePath = mb_str_clean($body['image_path'] ?? '', 255);
        $provider = mb_str_clean($body['ai_provider'] ?? 'Gemini', 60);
        $model = mb_str_clean($body['ai_model'] ?? '', 80);
        $isSampleDemo = !empty($body['is_sample_demo']) ? 1 : 0;
        $artworkId = isset($body['artwork_id']) && ctype_digit((string)$body['artwork_id']) ? (int)$body['artwork_id'] : null;
        $analysis = $body['analysis'] ?? null;

        if (!is_array($analysis) || empty($analysis)) {
            mb_json_error('Analysis data is required to save.', 422);
        }

        $confidence = (string)($analysis['ai_confidence']['overall_level'] ?? 'Moderate');
        if (!in_array($confidence, ['High', 'Moderate', 'Low'], true)) {
            $confidence = 'Moderate';
        }

        $stmt = $pdo->prepare(
            'INSERT INTO artwork_analyses
             (user_id, artwork_id, source_type, image_path, artwork_title, analysis_mode,
              ai_provider, ai_model, confidence_level, analysis_json, is_sample_demo)
             VALUES
             (:uid, :artwork_id, :source_type, :image_path, :title, :mode,
              :provider, :model, :confidence, :analysis_json, :is_demo)'
        );
        $stmt->execute([
            ':uid'           => $user['id'],
            ':artwork_id'    => $artworkId,
            ':source_type'   => $sourceType,
            ':image_path'    => $imagePath !== '' ? $imagePath : null,
            ':title'         => $title,
            ':mode'          => $mode,
            ':provider'      => $provider,
            ':model'         => $model !== '' ? $model : null,
            ':confidence'    => $confidence,
            ':analysis_json' => json_encode($analysis, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            ':is_demo'       => $isSampleDemo,
        ]);

        mb_json_response([
            'ok'      => true,
            'id'      => (int)$pdo->lastInsertId(),
            'message' => 'Artwork analysis saved to My Creations.',
        ], 201);
    }

    if ($method === 'DELETE') {
        $body = mb_get_json_body();
        mb_require_csrf($body);

        $id = isset($body['id']) ? (int)$body['id'] : (isset($_GET['id']) ? (int)$_GET['id'] : 0);
        if ($id <= 0) {
            mb_json_error('Invalid analysis ID.', 422);
        }

        // Strict ownership enforcement
        $stmt = $pdo->prepare('DELETE FROM artwork_analyses WHERE id = :id AND user_id = :uid');
        $stmt->execute([':id' => $id, ':uid' => $user['id']]);

        if ($stmt->rowCount() === 0) {
            mb_json_error('Analysis not found or you do not have permission to delete it.', 404);
        }

        mb_json_response(['ok' => true, 'message' => 'Saved analysis deleted.']);
    }

    mb_json_error('Method not allowed.', 405);
} catch (Throwable $e) {
    mb_log_error('api.analyses', $e->getMessage());
    mb_json_error('Unable to process saved analyses request.', 500);
}

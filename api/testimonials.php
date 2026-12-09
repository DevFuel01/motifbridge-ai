<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/bootstrap.php';
require_once dirname(__DIR__) . '/includes/rate_limit.php';

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

try {
    $pdo = mb_db();

    if ($method === 'GET') {
        $stmt = $pdo->query(
            'SELECT id, author_name, author_role, quote, created_at
             FROM testimonials
             WHERE is_approved = 1
             ORDER BY created_at DESC
             LIMIT 12'
        );
        $rows = $stmt->fetchAll();
        foreach ($rows as &$r) {
            $r['id'] = (int)$r['id'];
        }
        unset($r);

        mb_json_response(['ok' => true, 'testimonials' => $rows]);
    }

    if ($method === 'POST') {
        $body = mb_get_json_body();
        mb_require_csrf($body);

        $rate = mb_rate_limit_check('testimonials', 5, 600);
        if (!$rate['allowed']) {
            mb_json_error('Please wait a few minutes before submitting another reflection.', 429);
        }

        $user = mb_current_user();
        $authorName = mb_str_clean($body['author_name'] ?? ($user['full_name'] ?? ''), 120);
        $authorRole = mb_str_clean($body['author_role'] ?? ($user['organization'] ?? 'Creator / Visitor'), 140);
        $quote = mb_str_clean($body['quote'] ?? '', 600);

        if (mb_strlen($authorName) < 2) {
            mb_json_error('Please enter your name.', 422);
        }
        if (mb_strlen($quote) < 15) {
            mb_json_error('Please share a genuine reflection of at least 15 characters.', 422);
        }

        $stmt = $pdo->prepare(
            'INSERT INTO testimonials (user_id, author_name, author_role, quote, is_approved)
             VALUES (:uid, :name, :role, :quote, 1)'
        );
        $stmt->execute([
            ':uid'   => $user ? $user['id'] : null,
            ':name'  => $authorName,
            ':role'  => $authorRole !== '' ? $authorRole : 'MotifBridge Visitor',
            ':quote' => $quote,
        ]);

        mb_json_response([
            'ok'      => true,
            'id'      => (int)$pdo->lastInsertId(),
            'message' => 'Thank you! Your authentic feedback has been published to Community Reflections.',
        ], 201);
    }

    mb_json_error('Method not allowed.', 405);
} catch (Throwable $e) {
    mb_log_error('api.testimonials', $e->getMessage());
    mb_json_error('Unable to process community feedback right now.', 500);
}

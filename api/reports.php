<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/bootstrap.php';
require_once dirname(__DIR__) . '/includes/rate_limit.php';

mb_require_method('POST');
$body = mb_get_json_body();
mb_require_csrf($body);

$rate = mb_rate_limit_check('content_reports', 8, 600);
if (!$rate['allowed']) {
    mb_json_error('Too many moderation reports submitted recently.', 429);
}

$artworkId = isset($body['artwork_id']) && ctype_digit((string)$body['artwork_id']) && (int)$body['artwork_id'] > 0 ? (int)$body['artwork_id'] : null;
$commentId = isset($body['comment_id']) && ctype_digit((string)$body['comment_id']) && (int)$body['comment_id'] > 0 ? (int)$body['comment_id'] : null;
$reason = (string)($body['reason'] ?? 'other');
$details = mb_str_clean($body['details'] ?? '', 1200);

$allowedReasons = ['cultural_misrepresentation', 'copyright_attribution', 'inappropriate_content', 'spam', 'other'];
if (!in_array($reason, $allowedReasons, true)) {
    $reason = 'other';
}
if ($artworkId === null && $commentId === null) {
    mb_json_error('Please specify an artwork or comment to report.', 422);
}

try {
    $pdo = mb_db();
    $user = mb_current_user();

    $stmt = $pdo->prepare(
        'INSERT INTO content_reports (artwork_id, comment_id, reporter_user_id, reason, details, status)
         VALUES (:aid, :cid, :uid, :reason, :details, "open")'
    );
    $stmt->execute([
        ':aid'     => $artworkId,
        ':cid'     => $commentId,
        ':uid'     => $user ? $user['id'] : null,
        ':reason'  => $reason,
        ':details' => $details !== '' ? $details : null,
    ]);
    $reportId = (int)$pdo->lastInsertId();

    if ($commentId !== null) {
        $pdo->prepare('UPDATE artwork_comments SET moderation_status = "flagged" WHERE id = :cid')
            ->execute([':cid' => $commentId]);
    }

    mb_json_response([
        'ok'      => true,
        'id'      => $reportId,
        'message' => 'Thank you. Your moderation report has been logged for review.',
    ], 201);
} catch (Throwable $e) {
    mb_log_error('api.reports', $e->getMessage());
    mb_json_error('Unable to submit report right now.', 500);
}

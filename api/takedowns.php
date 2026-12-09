<?php
/**
 * MotifBridge AI - Formal Copyright & Rights-Holder Takedown Request Endpoint
 */
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/bootstrap.php';
require_once dirname(__DIR__) . '/includes/rate_limit.php';

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

try {
    $pdo = mb_db();

    if ($method === 'GET') {
        $user = mb_require_auth();
        $stmt = $pdo->prepare(
            'SELECT id, artwork_id, target_reference, claimant_name, claimant_role, rights_basis, status, resolution_notes, created_at, updated_at
             FROM takedown_requests
             WHERE submitted_by = :uid
             ORDER BY created_at DESC LIMIT 30'
        );
        $stmt->execute([':uid' => $user['id']]);
        mb_json_response(['ok' => true, 'requests' => $stmt->fetchAll()]);
    }

    if ($method === 'POST') {
        $body = mb_get_json_body();
        mb_require_csrf($body);

        $rate = mb_rate_limit_check('takedown_requests', 5, 900);
        if (!$rate['allowed']) {
            mb_json_error('Too many takedown requests submitted recently. Please wait before submitting another.', 429);
        }

        $artworkId = isset($body['artwork_id']) && ctype_digit((string)$body['artwork_id']) && (int)$body['artwork_id'] > 0
            ? (int)$body['artwork_id']
            : null;
        $targetRef = mb_str_clean($body['target_reference'] ?? ($artworkId ? "Artwork #{$artworkId}" : ''), 255);
        $claimantName = mb_str_clean($body['claimant_name'] ?? '', 160);
        $claimantEmail = strtolower(trim((string)($body['claimant_email'] ?? '')));
        $claimantRole = (string)($body['claimant_role'] ?? 'original_creator');
        $rightsBasis = (string)($body['rights_basis'] ?? 'copyright_infringement');
        $evidence = mb_str_clean($body['evidence_details'] ?? '', 3000);
        $goodFaith = !empty($body['good_faith_confirmed']);

        $allowedRoles = ['original_creator', 'rights_holder', 'community_representative', 'authorized_agent'];
        $allowedBasis = ['copyright_infringement', 'unattributed_remix', 'cultural_misappropriation', 'unauthorized_upload', 'other'];

        if (!in_array($claimantRole, $allowedRoles, true)) $claimantRole = 'original_creator';
        if (!in_array($rightsBasis, $allowedBasis, true)) $rightsBasis = 'other';

        if (mb_strlen($claimantName) < 2) {
            mb_json_error('Please provide the claimant full name or organization.', 422);
        }
        if (!filter_var($claimantEmail, FILTER_VALIDATE_EMAIL)) {
            mb_json_error('Please provide a valid claimant email address for resolution updates.', 422);
        }
        if ($targetRef === '') {
            mb_json_error('Please specify the artwork title, ID, or URL subject to the takedown request.', 422);
        }
        if (mb_strlen($evidence) < 20) {
            mb_json_error('Please provide clear supporting evidence or ownership explanation (at least 20 characters).', 422);
        }
        if (!$goodFaith) {
            mb_json_error('Please confirm your good-faith declaration before submitting.', 422);
        }

        $user = mb_current_user();
        $stmt = $pdo->prepare(
            'INSERT INTO takedown_requests
             (artwork_id, target_reference, claimant_name, claimant_email, claimant_role, rights_basis, evidence_details, good_faith_confirmed, status, submitted_by)
             VALUES (:aid, :tref, :cname, :cemail, :crole, :basis, :ev, 1, "open", :uid)'
        );
        $stmt->execute([
            ':aid'    => $artworkId,
            ':tref'   => $targetRef,
            ':cname'  => $claimantName,
            ':cemail' => $claimantEmail,
            ':crole'  => $claimantRole,
            ':basis'  => $rightsBasis,
            ':ev'     => $evidence,
            ':uid'    => $user ? $user['id'] : null,
        ]);
        $reqId = (int)$pdo->lastInsertId();

        if ($user) {
            mb_log_activity($user['id'], 'takedown_submitted', "Submitted copyright/takedown request #{$reqId} for {$targetRef}", $reqId);
            mb_create_notification(
                $user['id'],
                'security',
                "Takedown Request #{$reqId} Received",
                "Your rights-holder takedown request for \"{$targetRef}\" has been logged for administrative review.",
                '#creations'
            );
        }

        mb_json_response([
            'ok'      => true,
            'id'      => $reqId,
            'status'  => 'open',
            'message' => "Takedown request #{$reqId} has been recorded and queued for immediate administrative review.",
        ], 201);
    }

    mb_json_error('Method not allowed.', 405);
} catch (Throwable $e) {
    mb_log_error('api.takedowns', $e->getMessage());
    mb_json_error('Unable to process takedown request right now.', 500);
}

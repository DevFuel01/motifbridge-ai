<?php
/**
 * MotifBridge AI - Protected Admin Content, Stories, Categories, Submissions & Moderation API
 */
declare(strict_types=1);

require_once dirname(__DIR__, 2) . '/includes/bootstrap.php';

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
$admin = mb_require_admin();

try {
    $pdo = mb_db();

    if ($method === 'GET') {
        $stories = $pdo->query(
            'SELECT id, slug, title, discipline, region, country, community, historical_period, medium, technique,
                    cultural_tradition, summary, historical_context, materials_techniques, visual_characteristics,
                    contemporary_applications, verification_status, contributor_name, updated_at
             FROM cultural_stories
             ORDER BY id DESC'
        )->fetchAll();

        $refs = $pdo->query('SELECT * FROM cultural_references ORDER BY story_id, id')->fetchAll();
        $refsByStory = [];
        foreach ($refs as $rf) {
            $refsByStory[(int)$rf['story_id']][] = $rf;
        }
        foreach ($stories as &$s) {
            $s['id'] = (int)$s['id'];
            $s['references'] = $refsByStory[$s['id']] ?? [];
        }
        unset($s);

        $categories = $pdo->query('SELECT * FROM categories ORDER BY category_type, name')->fetchAll();

        $artworks = $pdo->query(
            'SELECT a.id, a.title, a.discipline, a.region, a.image_path, a.ownership_type, a.license_type,
                    a.is_featured, a.is_community_upload, a.visibility, a.approval_status, a.likes_count, a.created_at,
                    COALESCE(u.display_name, u.full_name) AS creator_name
             FROM artworks a
             LEFT JOIN users u ON u.id = a.created_by
             ORDER BY a.is_community_upload DESC, a.id DESC
             LIMIT 100'
        )->fetchAll();

        $reports = $pdo->query(
            'SELECT r.*, a.title AS artwork_title, c.body AS comment_body,
                    COALESCE(u.display_name, u.full_name) AS reporter_name
             FROM content_reports r
             LEFT JOIN artworks a ON a.id = r.artwork_id
             LEFT JOIN artwork_comments c ON c.id = r.comment_id
             LEFT JOIN users u ON u.id = r.reporter_user_id
             ORDER BY FIELD(r.status, "open", "reviewed", "resolved"), r.created_at DESC
             LIMIT 60'
        )->fetchAll();

        $takedowns = $pdo->query(
            'SELECT t.*, a.title AS artwork_title
             FROM takedown_requests t
             LEFT JOIN artworks a ON a.id = t.artwork_id
             ORDER BY FIELD(t.status, "open", "under_review", "upheld_removed", "dismissed"), t.created_at DESC
             LIMIT 60'
        )->fetchAll();

        mb_json_response([
            'ok'         => true,
            'stories'    => $stories,
            'categories' => $categories,
            'artworks'   => $artworks,
            'reports'    => $reports,
            'takedowns'  => $takedowns,
        ]);
    }

    if ($method === 'POST') {
        $body = mb_get_json_body();
        mb_require_csrf($body);
        $action = (string)($body['action'] ?? '');

        // 1. Add or Edit Cultural Story
        if ($action === 'save_story') {
            $id = isset($body['id']) && (int)$body['id'] > 0 ? (int)$body['id'] : null;
            $title = mb_str_clean($body['title'] ?? '', 200);
            $discipline = mb_str_clean($body['discipline'] ?? 'Textile Art', 100);
            $region = mb_str_clean($body['region'] ?? 'West Africa', 100);
            $country = mb_str_clean($body['country'] ?? '', 100);
            $community = mb_str_clean($body['community'] ?? '', 160);
            $period = mb_str_clean($body['historical_period'] ?? 'Historical – Contemporary', 120);
            $medium = mb_str_clean($body['medium'] ?? '', 120);
            $technique = mb_str_clean($body['technique'] ?? '', 160);
            $tradition = mb_str_clean($body['cultural_tradition'] ?? $title, 160);
            $summary = mb_str_clean($body['summary'] ?? '', 1500);
            $history = mb_str_clean($body['historical_context'] ?? '', 3000);
            $materials = mb_str_clean($body['materials_techniques'] ?? '', 2500);
            $visual = mb_str_clean($body['visual_characteristics'] ?? '', 2000);
            $contemporary = mb_str_clean($body['contemporary_applications'] ?? '', 2000);
            $verStatus = in_array($body['verification_status'] ?? '', ['verified_curated', 'community_verified', 'needs_review'], true)
                ? (string)$body['verification_status'] : 'verified_curated';

            if (mb_strlen($title) < 4 || mb_strlen($summary) < 15) {
                mb_json_error('Story title and summary are required.', 422);
            }

            if ($id !== null) {
                $stmt = $pdo->prepare(
                    'UPDATE cultural_stories
                     SET title = :title, discipline = :disc, region = :reg, country = :country, community = :comm,
                         historical_period = :per, medium = :med, technique = :tech, cultural_tradition = :trad,
                         summary = :sum, historical_context = :hist, materials_techniques = :mat,
                         visual_characteristics = :vis, contemporary_applications = :cont, verification_status = :vst
                     WHERE id = :id'
                );
                $stmt->execute([
                    ':title' => $title, ':disc' => $discipline, ':reg' => $region, ':country' => $country ?: null,
                    ':comm' => $community ?: 'Documented regional tradition', ':per' => $period, ':med' => $medium ?: null,
                    ':tech' => $technique ?: null, ':trad' => $tradition, ':sum' => $summary,
                    ':hist' => $history ?: $summary, ':mat' => $materials ?: null, ':vis' => $visual ?: null,
                    ':cont' => $contemporary ?: null, ':vst' => $verStatus, ':id' => $id,
                ]);
                mb_log_admin_audit($admin['id'], 'story_updated', 'cultural_story', $id, ['title' => $title]);
                mb_json_response(['ok' => true, 'id' => $id, 'message' => "Updated cultural story \"{$title}\"."]);
            } else {
                $slug = mb_slugify($title) . '-' . bin2hex(random_bytes(2));
                $stmt = $pdo->prepare(
                    'INSERT INTO cultural_stories
                     (slug, title, discipline, region, country, community, historical_period, medium, technique,
                      cultural_tradition, summary, historical_context, materials_techniques, visual_characteristics,
                      contemporary_applications, verification_status, contributor_name, created_by)
                     VALUES
                     (:slug, :title, :disc, :reg, :country, :comm, :per, :med, :tech,
                      :trad, :sum, :hist, :mat, :vis, :cont, :vst, :cname, :uid)'
                );
                $stmt->execute([
                    ':slug' => $slug, ':title' => $title, ':disc' => $discipline, ':reg' => $region,
                    ':country' => $country ?: null, ':comm' => $community ?: 'Documented regional tradition',
                    ':per' => $period, ':med' => $medium ?: null, ':tech' => $technique ?: null,
                    ':trad' => $tradition, ':sum' => $summary, ':hist' => $history ?: $summary,
                    ':mat' => $materials ?: null, ':vis' => $visual ?: null, ':cont' => $contemporary ?: null,
                    ':vst' => $verStatus, ':cname' => $admin['display_name'] ?: $admin['full_name'], ':uid' => $admin['id'],
                ]);
                $newId = (int)$pdo->lastInsertId();
                mb_log_admin_audit($admin['id'], 'story_created', 'cultural_story', $newId, ['title' => $title]);
                mb_json_response(['ok' => true, 'id' => $newId, 'message' => "Published new cultural story \"{$title}\"."], 201);
            }
        }

        // 2. Add Verified Reference to a Cultural Story
        if ($action === 'add_reference') {
            $storyId = (int)($body['story_id'] ?? 0);
            $refTitle = mb_str_clean($body['title'] ?? '', 220);
            $author = mb_str_clean($body['author_or_institution'] ?? '', 200);
            $year = mb_str_clean($body['publication_year'] ?? 'Ongoing', 20);
            $sourceType = mb_str_clean($body['source_type'] ?? 'Museum Archive', 80);
            $url = trim((string)($body['url'] ?? ''));
            $notes = mb_str_clean($body['notes'] ?? '', 600);
            if ($storyId <= 0 || $refTitle === '' || $author === '') {
                mb_json_error('Story ID, reference title, and author/institution are required.', 422);
            }
            if ($url !== '' && !filter_var($url, FILTER_VALIDATE_URL)) {
                mb_json_error('Reference URL must be a valid HTTP/HTTPS link.', 422);
            }
            $pdo->prepare(
                'INSERT INTO cultural_references (story_id, title, author_or_institution, publication_year, source_type, url, notes)
                 VALUES (:sid, :t, :a, :y, :st, :u, :n)'
            )->execute([
                ':sid' => $storyId, ':t' => $refTitle, ':a' => $author, ':y' => $year ?: null,
                ':st' => $sourceType, ':u' => $url ?: null, ':n' => $notes ?: null,
            ]);
            $rid = (int)$pdo->lastInsertId();
            mb_log_admin_audit($admin['id'], 'reference_added', 'cultural_story', $storyId, ['ref_id' => $rid, 'title' => $refTitle]);
            mb_json_response(['ok' => true, 'id' => $rid, 'message' => 'Verified reference added.'], 201);
        }

        // 3. Manage Categories (Add / Delete)
        if ($action === 'add_category') {
            $name = mb_str_clean($body['name'] ?? '', 120);
            $type = (string)($body['category_type'] ?? 'discipline');
            $desc = mb_str_clean($body['description'] ?? '', 400);
            if (!in_array($type, ['discipline', 'region', 'pattern_type', 'medium'], true) || mb_strlen($name) < 2) {
                mb_json_error('Valid category name and type are required.', 422);
            }
            $slug = mb_slugify($name);
            $pdo->prepare('INSERT INTO categories (slug, name, category_type, description) VALUES (:sl, :n, :t, :d)')
                ->execute([':sl' => $slug, ':n' => $name, ':t' => $type, ':d' => $desc ?: null]);
            $cid = (int)$pdo->lastInsertId();
            mb_log_admin_audit($admin['id'], 'category_created', 'category', $cid, ['name' => $name, 'type' => $type]);
            mb_json_response(['ok' => true, 'id' => $cid, 'message' => "Category \"{$name}\" added."], 201);
        }

        if ($action === 'delete_category') {
            $cid = (int)($body['id'] ?? 0);
            $pdo->prepare('DELETE FROM categories WHERE id = :id')->execute([':id' => $cid]);
            mb_log_admin_audit($admin['id'], 'category_deleted', 'category', $cid);
            mb_json_response(['ok' => true, 'message' => 'Category removed.']);
        }

        // 4. Manage Artwork Submissions (Feature, Approve, Remove)
        if ($action === 'artwork_status') {
            $aid = (int)($body['artwork_id'] ?? 0);
            $subAction = (string)($body['sub_action'] ?? '');
            $st = $pdo->prepare('SELECT id, title, is_featured, approval_status, created_by FROM artworks WHERE id = :id LIMIT 1');
            $st->execute([':id' => $aid]);
            $art = $st->fetch();
            if (!$art) {
                mb_json_error('Artwork not found.', 404);
            }
            if ($subAction === 'toggle_feature') {
                $next = empty($art['is_featured']) ? 1 : 0;
                $pdo->prepare('UPDATE artworks SET is_featured = :f WHERE id = :id')->execute([':f' => $next, ':id' => $aid]);
                mb_log_admin_audit($admin['id'], $next ? 'artwork_featured' : 'artwork_unfeatured', 'artwork', $aid, ['title' => $art['title']]);
                mb_json_response(['ok' => true, 'is_featured' => (bool)$next, 'message' => $next ? "Featured \"{$art['title']}\"." : "Unfeatured \"{$art['title']}\"."]);
            } elseif (in_array($subAction, ['approved', 'pending', 'removed'], true)) {
                $pdo->prepare('UPDATE artworks SET approval_status = :s WHERE id = :id')->execute([':s' => $subAction, ':id' => $aid]);
                mb_log_admin_audit($admin['id'], "artwork_{$subAction}", 'artwork', $aid, ['title' => $art['title']]);
                if ($subAction === 'removed' && !empty($art['created_by'])) {
                    mb_create_notification((int)$art['created_by'], 'security', 'Artwork Moderation Update', "Your submission \"{$art['title']}\" was removed following administrative review.", '#creations');
                }
                mb_json_response(['ok' => true, 'approval_status' => $subAction, 'message' => "Artwork status set to {$subAction}."]);
            }
            mb_json_error('Invalid artwork moderation action.', 422);
        }

        // 5. Resolve Content Report
        if ($action === 'resolve_report') {
            $rid = (int)($body['report_id'] ?? 0);
            $status = in_array($body['status'] ?? '', ['reviewed', 'resolved'], true) ? (string)$body['status'] : 'resolved';
            $hideContent = !empty($body['remove_target']);
            $rep = $pdo->prepare('SELECT * FROM content_reports WHERE id = :id LIMIT 1');
            $rep->execute([':id' => $rid]);
            $row = $rep->fetch();
            if (!$row) {
                mb_json_error('Report not found.', 404);
            }
            $pdo->prepare('UPDATE content_reports SET status = :st WHERE id = :id')->execute([':st' => $status, ':id' => $rid]);
            if ($hideContent) {
                if (!empty($row['comment_id'])) {
                    $pdo->prepare('UPDATE artwork_comments SET moderation_status = "hidden" WHERE id = :cid')->execute([':cid' => (int)$row['comment_id']]);
                } elseif (!empty($row['artwork_id'])) {
                    $pdo->prepare('UPDATE artworks SET approval_status = "removed" WHERE id = :aid')->execute([':aid' => (int)$row['artwork_id']]);
                }
            }
            mb_log_admin_audit($admin['id'], 'report_resolved', 'content_report', $rid, ['status' => $status, 'removed_target' => $hideContent]);
            mb_json_response(['ok' => true, 'message' => "Report #{$rid} marked {$status}."]);
        }

        // 6. Resolve Copyright Takedown Request
        if ($action === 'resolve_takedown') {
            $tid = (int)($body['takedown_id'] ?? 0);
            $status = (string)($body['status'] ?? 'under_review');
            $notes = mb_str_clean($body['resolution_notes'] ?? '', 1000);
            if (!in_array($status, ['under_review', 'upheld_removed', 'dismissed'], true)) {
                mb_json_error('Invalid takedown status.', 422);
            }
            $st = $pdo->prepare('SELECT * FROM takedown_requests WHERE id = :id LIMIT 1');
            $st->execute([':id' => $tid]);
            $td = $st->fetch();
            if (!$td) {
                mb_json_error('Takedown request not found.', 404);
            }
            $pdo->prepare('UPDATE takedown_requests SET status = :st, resolution_notes = :n, reviewed_by = :aid WHERE id = :id')
                ->execute([':st' => $status, ':n' => $notes ?: null, ':aid' => $admin['id'], ':id' => $tid]);
            if ($status === 'upheld_removed' && !empty($td['artwork_id'])) {
                $pdo->prepare('UPDATE artworks SET approval_status = "removed" WHERE id = :aid')->execute([':aid' => (int)$td['artwork_id']]);
            }
            mb_log_admin_audit($admin['id'], 'takedown_resolved', 'takedown_request', $tid, ['status' => $status]);
            mb_json_response(['ok' => true, 'message' => "Takedown request #{$tid} updated to {$status}."]);
        }

        mb_json_error('Unknown content management action.', 400);
    }

    mb_json_error('Method not allowed.', 405);
} catch (Throwable $e) {
    mb_log_error('api.admin.content', $e->getMessage());
    mb_json_error('Unable to process content management request.', 500);
}

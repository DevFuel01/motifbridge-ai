<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/bootstrap.php';
require_once dirname(__DIR__) . '/includes/rate_limit.php';
require_once dirname(__DIR__) . '/includes/upload.php';
require_once dirname(__DIR__) . '/includes/gemini.php';
require_once dirname(__DIR__) . '/includes/demo_analyses.php';

mb_require_method('POST');

// Supports both multipart/form-data (file upload) and JSON (sample artwork selection)
$contentType = (string)($_SERVER['CONTENT_TYPE'] ?? '');
$isMultipart = str_contains(strtolower($contentType), 'multipart/form-data');
$body = $isMultipart ? $_POST : mb_get_json_body();

mb_require_csrf($isMultipart ? null : $body);

$rate = mb_rate_limit_check('ai_analyze');
if (!$rate['allowed']) {
    mb_json_error(
        'Too many analysis requests in a short period. Please wait ' . $rate['retry_after'] . ' seconds.',
        429,
        ['retry_after' => $rate['retry_after']]
    );
}

$allowedModes = ['comprehensive', 'geometric', 'creative', 'accessibility', 'cultural'];
$mode = (string)($body['mode'] ?? 'comprehensive');
if (!in_array($mode, $allowedModes, true)) {
    $mode = 'comprehensive';
}

$sampleKey = mb_str_clean($body['sample_key'] ?? '', 60);
$artworkId = isset($body['artwork_id']) && ctype_digit((string)$body['artwork_id']) ? (int)$body['artwork_id'] : null;
$forceDemo = filter_var($body['demo_mode'] ?? false, FILTER_VALIDATE_BOOLEAN);
$customTitle = mb_str_clean($body['title'] ?? '', 180);
$lang = mb_str_clean($body['language'] ?? ($_SERVER['HTTP_X_MB_LANG'] ?? 'en'), 10);
$currentUser = mb_current_user();

// Path 1: User uploaded an actual raster image (JPG/JPEG/PNG/WebP)
if (isset($_FILES['image']) && ($_FILES['image']['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
    try {
        $uploaded = mb_handle_image_upload($_FILES['image']);
    } catch (InvalidArgumentException $e) {
        mb_json_error($e->getMessage(), 422);
    } catch (Throwable $e) {
        mb_log_error('api.analyze.upload', $e->getMessage());
        mb_json_error('Uploaded image could not be processed.', 500);
    }

    $title = $customTitle !== '' ? $customTitle : 'Uploaded Artwork Study';

    // If Gemini is configured, perform live multimodal structured analysis
    if (mb_gemini_is_configured()) {
        $rawBytes = @file_get_contents($uploaded['absolute_path']);
        if ($rawBytes === false) {
            mb_json_error('Failed to read uploaded image for analysis.', 500);
        }

        $b64 = base64_encode($rawBytes);
        $aiResult = mb_gemini_analyze_artwork($b64, $uploaded['mime_type'], $mode, "Artwork title: {$title}", $lang);

        if ($aiResult['ok']) {
            if ($currentUser) {
                mb_create_notification(
                    $currentUser['id'],
                    'ai_complete',
                    "AI Analysis Ready: {$title}",
                    "Your {$mode} visual interpretation completed via {$aiResult['model']}.",
                    '#interpreter'
                );
            }
            mb_json_response([
                'ok'             => true,
                'ai_status'      => 'live',
                'cached'         => (bool)($aiResult['cached'] ?? false),
                'is_sample_demo' => false,
                'provider'       => 'Google Gemini API',
                'model'          => $aiResult['model'],
                'mode'           => $mode,
                'language'       => $lang,
                'artwork_title'  => $title,
                'image_path'     => $uploaded['relative_path'],
                'image_meta'     => [
                    'width'      => $uploaded['width'],
                    'height'     => $uploaded['height'],
                    'mime_type'  => $uploaded['mime_type'],
                    'size_bytes' => $uploaded['size_bytes'],
                ],
                'analysis'       => $aiResult['data'],
            ]);
        }

        // Honest error disclosure — NEVER fabricate a fake live Gemini result
        mb_json_response([
            'ok'             => true,
            'ai_status'      => 'unavailable',
            'is_sample_demo' => false,
            'error_code'     => $aiResult['code'] ?? 'AI_ERROR',
            'message'        => $aiResult['error'] ?? 'Live Gemini AI analysis is currently unavailable.',
            'artwork_title'  => $title,
            'image_path'     => $uploaded['relative_path'],
            'image_meta'     => [
                'width'      => $uploaded['width'],
                'height'     => $uploaded['height'],
                'mime_type'  => $uploaded['mime_type'],
                'size_bytes' => $uploaded['size_bytes'],
            ],
            'local_guidance' => 'Your image was validated and uploaded safely. Local browser visual metrics (color palette extraction, luminance contrast, and aspect symmetry estimation) remain available below, or try a prepared sample artwork in Demo Mode.',
        ], 200);
    }

    // Gemini API key is not configured — clearly explain, never fake AI
    mb_json_response([
        'ok'             => true,
        'ai_status'      => 'not_configured',
        'is_sample_demo' => false,
        'error_code'     => 'API_KEY_MISSING',
        'message'        => 'Live Gemini AI analysis requires a server-side GEMINI_API_KEY in .env or config/local.php.',
        'artwork_title'  => $title,
        'image_path'     => $uploaded['relative_path'],
        'image_meta'     => [
            'width'      => $uploaded['width'],
            'height'     => $uploaded['height'],
            'mime_type'  => $uploaded['mime_type'],
            'size_bytes' => $uploaded['size_bytes'],
        ],
        'local_guidance' => 'Your image uploaded and passed security validation! Local pixel-level color extraction and contrast inspection are active below. You can also test the complete 7-section structured interpreter using any Prepared Demo Artwork, or add your Gemini API key in .env to enable live AI vision.',
    ], 200);
}

// Path 2: Prepared Sample Artwork (Demo Mode OR Live Gemini via rasterized canvas upload)
if ($sampleKey === '' && $artworkId !== null) {
    try {
        $stmt = mb_db()->prepare('SELECT * FROM artworks WHERE id = :id LIMIT 1');
        $stmt->execute([':id' => $artworkId]);
        $art = $stmt->fetch();
        if ($art) {
            $sampleKey = (string)($art['demo_key'] ?? '');
            if ($customTitle === '') {
                $customTitle = (string)$art['title'];
            }
        }
    } catch (Throwable $e) {
        mb_log_error('api.analyze.lookup', $e->getMessage());
    }
}

// Optional client-supplied rasterized PNG of a procedural pattern or SVG artwork for live Gemini analysis
$inlinePng = (string)($body['raster_base64'] ?? '');
if (!$forceDemo && $inlinePng !== '' && mb_gemini_is_configured()) {
    $cleanB64 = preg_replace('/^data:image\/(?:png|jpeg|webp);base64,/', '', $inlinePng);
    if (is_string($cleanB64) && strlen($cleanB64) > 100 && strlen($cleanB64) < 6 * 1024 * 1024) {
        $title = $customTitle !== '' ? $customTitle : 'MotifBridge Study';
        $aiResult = mb_gemini_analyze_artwork($cleanB64, 'image/png', $mode, "Artwork title: {$title}", $lang);
        if ($aiResult['ok']) {
            if ($currentUser) {
                mb_create_notification(
                    $currentUser['id'],
                    'ai_complete',
                    "AI Analysis Ready: {$title}",
                    "Your {$mode} visual analysis finished via {$aiResult['model']}.",
                    '#interpreter'
                );
            }
            mb_json_response([
                'ok'             => true,
                'ai_status'      => 'live',
                'cached'         => (bool)($aiResult['cached'] ?? false),
                'is_sample_demo' => false,
                'provider'       => 'Google Gemini API',
                'model'          => $aiResult['model'],
                'mode'           => $mode,
                'language'       => $lang,
                'artwork_id'     => $artworkId,
                'artwork_title'  => $title,
                'analysis'       => $aiResult['data'],
            ]);
        }
    }
}

if ($sampleKey !== '') {
    $demoData = mb_get_sample_demo_analysis($sampleKey);
    if ($demoData !== null) {
        $imagePath = null;
        $title = $customTitle !== '' ? $customTitle : 'Curated Demonstration Artwork';
        try {
            $stmt = mb_db()->prepare('SELECT id, title, image_path FROM artworks WHERE demo_key = :dk LIMIT 1');
            $stmt->execute([':dk' => $sampleKey]);
            $art = $stmt->fetch();
            if ($art) {
                $artworkId = (int)$art['id'];
                $title = (string)$art['title'];
                $imagePath = (string)$art['image_path'];
            }
        } catch (Throwable) {
            // Continue with sample data
        }

        mb_json_response([
            'ok'             => true,
            'ai_status'      => 'sample_demo',
            'is_sample_demo' => true,
            'provider'       => 'Prepared Sample Demonstration Content',
            'model'          => mb_gemini_is_configured() ? mb_gemini_model() . ' (Demo Mode Selected)' : 'Demo Mode (GEMINI_API_KEY not configured)',
            'mode'           => $mode,
            'artwork_id'     => $artworkId,
            'artwork_title'  => $title,
            'image_path'     => $imagePath,
            'notice'         => 'Explicitly labelled Sample Demonstration Analysis prepared for reliable InnovArt 2027 demonstrations. Configure GEMINI_API_KEY in .env to run live multimodal Gemini analysis on any uploaded artwork.',
            'analysis'       => $demoData,
        ]);
    }
}

mb_json_error('Please upload a JPG, PNG, or WebP image, or choose one of the prepared sample artworks.', 422);

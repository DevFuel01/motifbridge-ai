<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/bootstrap.php';
require_once dirname(__DIR__) . '/includes/rate_limit.php';
require_once dirname(__DIR__) . '/includes/gemini.php';

mb_require_method('POST');
$body = mb_get_json_body();
mb_require_csrf($body);

$rate = mb_rate_limit_check('ai_describe');
if (!$rate['allowed']) {
    mb_json_error('Rate limit reached. Please wait ' . $rate['retry_after'] . ' seconds.', 429);
}

$title = mb_str_clean($body['title'] ?? 'Artwork Study', 180);
$context = mb_str_clean($body['context'] ?? '', 600);
$lang = mb_str_clean($body['language'] ?? ($_SERVER['HTTP_X_MB_LANG'] ?? 'en'), 10);
$inlinePng = isset($body['raster_base64']) && is_string($body['raster_base64']) ? $body['raster_base64'] : null;

$b64 = null;
if ($inlinePng !== null && $inlinePng !== '') {
    $clean = preg_replace('/^data:image\/(?:png|jpeg|webp);base64,/', '', $inlinePng);
    if (is_string($clean) && strlen($clean) > 100 && strlen($clean) < 4 * 1024 * 1024) {
        $b64 = $clean;
    }
}

if (mb_gemini_is_configured() && $b64 !== null) {
    $res = mb_gemini_describe_accessibility($title, $context, $b64, 'image/png', $lang);
    if ($res['ok']) {
        mb_json_response([
            'ok'          => true,
            'ai_status'   => 'live',
            'cached'      => (bool)($res['cached'] ?? false),
            'language'    => $lang,
            'provider'    => 'Google Gemini API (' . $res['model'] . ')',
            'description' => $res['data'],
        ]);
    }
}

mb_json_response([
    'ok'          => true,
    'ai_status'   => 'fallback_local',
    'provider'    => 'MotifBridge Local Structural Describer',
    'notice'      => mb_gemini_is_configured()
        ? 'Live AI image data was unavailable for this request; showing structured local description.'
        : 'Showing deterministic structural description (configure GEMINI_API_KEY in .env for live AI visual narration of custom uploaded photos).',
    'description' => null,
]);

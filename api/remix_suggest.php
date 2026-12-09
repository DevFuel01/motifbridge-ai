<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/bootstrap.php';
require_once dirname(__DIR__) . '/includes/rate_limit.php';
require_once dirname(__DIR__) . '/includes/gemini.php';

mb_require_method('POST');
$body = mb_get_json_body();
mb_require_csrf($body);

$rate = mb_rate_limit_check('ai_remix');
if (!$rate['allowed']) {
    mb_json_error('Rate limit reached. Please try again in ' . $rate['retry_after'] . ' seconds.', 429);
}

$title = mb_str_clean($body['title'] ?? 'Pattern Study', 160);
$context = mb_str_clean($body['context'] ?? 'Geometric heritage-inspired pattern study', 400);
$lang = mb_str_clean($body['language'] ?? ($_SERVER['HTTP_X_MB_LANG'] ?? 'en'), 10);
$inlinePng = isset($body['raster_base64']) && is_string($body['raster_base64']) ? $body['raster_base64'] : null;

$b64 = null;
if ($inlinePng !== null && $inlinePng !== '') {
    $clean = preg_replace('/^data:image\/(?:png|jpeg|webp);base64,/', '', $inlinePng);
    if (is_string($clean) && strlen($clean) > 100 && strlen($clean) < 4 * 1024 * 1024) {
        $b64 = $clean;
    }
}

if (mb_gemini_is_configured()) {
    $res = mb_gemini_suggest_remix($title, $context, $b64, $b64 ? 'image/png' : null, $lang);
    if ($res['ok'] && isset($res['data']['directions']) && is_array($res['data']['directions'])) {
        mb_json_response([
            'ok'         => true,
            'ai_status'  => 'live',
            'cached'     => (bool)($res['cached'] ?? false),
            'provider'   => 'Google Gemini API (' . $res['model'] . ')',
            'directions' => $res['data']['directions'],
        ]);
    }
}

// Curated deterministic remix presets (explicitly labelled as deterministic studio presets, NOT fake AI)
mb_json_response([
    'ok'         => true,
    'ai_status'  => 'curated_presets',
    'provider'   => 'MotifBridge Deterministic Studio Presets',
    'notice'     => 'Showing curated deterministic remix recipes because live Gemini AI is not configured. All visual transformations run directly in the local Canvas/SVG engine.',
    'directions' => [
        [
            'name'          => 'Indigo Four-Way Loom Weave',
            'rationale'     => 'Remaps tones into deep indigo and warm cream, mirrors across four quadrants, and adds a crisp woven warp-weft texture overlay.',
            'colorMode'     => 'indigo_cream',
            'symmetryMode'  => 'four_way',
            'geometricMode' => 'none',
            'overlayMode'   => 'woven_grid',
            'repeatCount'   => 2,
            'rotation'      => 0,
            'blendOpacity'  => 25,
        ],
        [
            'name'          => 'Terracotta Kaleidoscope Medallion',
            'rationale'     => 'Shifts colors to sunlit terracotta and gold, creates radial mirror symmetry, and rotates into a diamond-centered composition.',
            'colorMode'     => 'terracotta_gold',
            'symmetryMode'  => 'kaleidoscope',
            'geometricMode' => 'diamond_tile',
            'overlayMode'   => 'relief_rings',
            'repeatCount'   => 1,
            'rotation'      => 45,
            'blendOpacity'  => 20,
        ],
        [
            'name'          => 'Staggered Earth Strip Rhythm',
            'rationale'     => 'Introduces narrow-strip offset shifting with monochrome earth tones and geometric halftone dots for poster printmaking.',
            'colorMode'     => 'earth_sepia',
            'symmetryMode'  => 'horizontal',
            'geometricMode' => 'strip_shift',
            'overlayMode'   => 'halftone_dots',
            'repeatCount'   => 2,
            'rotation'      => 0,
            'blendOpacity'  => 35,
        ],
    ],
]);

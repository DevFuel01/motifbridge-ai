<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/bootstrap.php';
require_once dirname(__DIR__) . '/includes/rate_limit.php';
require_once dirname(__DIR__) . '/includes/gemini.php';

mb_require_method('POST');
$body = mb_get_json_body();
mb_require_csrf($body);

$rate = mb_rate_limit_check('ai_assistant', 25, 300);
if (!$rate['allowed']) {
    mb_json_error('Assistant rate limit reached. Please wait ' . $rate['retry_after'] . ' seconds.', 429);
}

$message = mb_str_clean($body['message'] ?? '', 1200);
if ($message === '') {
    mb_json_error('Please enter a message for the AI Creative Assistant.', 422);
}

$history = is_array($body['history'] ?? null) ? $body['history'] : [];
$activeSection = mb_str_clean($body['active_section'] ?? 'studio', 50);
$studioContext = mb_str_clean($body['studio_context'] ?? '', 600);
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
    $res = mb_gemini_creative_assistant($message, $history, $activeSection, $studioContext, $b64, $b64 ? 'image/png' : null, $lang);
    if ($res['ok'] && is_array($res['data'])) {
        mb_json_response([
            'ok'        => true,
            'ai_status' => 'live',
            'cached'    => (bool)($res['cached'] ?? false),
            'language'  => $lang,
            'provider'  => 'Google Gemini API (' . $res['model'] . ')',
            'assistant' => $res['data'],
        ]);
    }
}

// Structured deterministic fallback if Gemini is unreachable
$lower = strtolower($message);
$wantIndigo = str_contains($lower, 'indigo') || str_contains($lower, 'blue') || str_contains($lower, 'adire');
$wantRadial = str_contains($lower, 'mandala') || str_contains($lower, 'radial') || str_contains($lower, 'bead');
$wantFashion = str_contains($lower, 'fashion') || str_contains($lower, 'textile') || str_contains($lower, 'collection');

mb_json_response([
    'ok'        => true,
    'ai_status' => 'fallback',
    'provider'  => 'MotifBridge Local Studio Assistant',
    'assistant' => [
        'reply' => 'Here is a balanced composition plan tailored to your prompt: combine structured four-way or radial geometry with disciplined figure-ground contrast so motifs stay sharp across garments, textiles, and posters.',
        'design_rationale' => 'Limiting primary hues to deep indigo, luminous gold, and warm cream maximizes visual sophistication while keeping silhouette rhythm readable at distance.',
        'creative_brief' => [
            'include'          => $wantFashion || str_contains($lower, 'brief'),
            'project_title'    => $wantIndigo ? 'Indigo & Gold Heritage Capsule Concept' : 'Contemporary Geometric Surface Study',
            'visual_direction' => 'High-contrast structured symmetry pairing clean architectural outlines with delicate stippled accents.',
            'palette_notes'    => 'Deep Indigo (#172554) anchor ground with Muted Gold (#C9A45C) highlights and Warm Cream (#FAF7F0) relief lines.',
            'recommended_use'  => 'Resort silk scarves, structured tailored garments, and exhibition poster backgrounds (creative concept).',
        ],
        'suggested_variations' => [
            'Try a 2×2 four-way repeat for structured fabric yardage.',
            'Switch to Poster Portrait A4 in Pattern Studio or preview on Fashion Garment in Design Lab.',
        ],
        'terminology_notes' => [
            'Four-Way Symmetry (D2/D4): Mirrors a base tile horizontally and vertically to form self-centering medallions.',
        ],
        'studio_guidance' => [
            'Click "Apply Directly in Pattern Studio" below to load these exact settings.',
            'Then open Design Lab to preview the composition across fashion, textile, and packaging concepts.',
        ],
        'apply_preset' => [
            'available'   => true,
            'label'       => $wantIndigo ? 'Indigo & Gold Luxury Lattice' : ($wantRadial ? 'Radial Heritage Mandala' : 'Contemporary Studio Pattern'),
            'patternType' => $wantRadial ? 'mandala' : ($wantIndigo ? 'grid_based' : 'contemporary_decorative'),
            'palette'     => $wantIndigo ? 'indigo_cream' : 'terracotta_gold',
            'symmetry'    => $wantRadial ? 'radial' : 'four_way',
            'complexity'  => 'complex',
            'density'     => 6,
            'repetition'  => 2,
            'shapeSize'   => 76,
            'rotation'    => 0,
        ],
    ],
]);

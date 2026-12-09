<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/bootstrap.php';
require_once dirname(__DIR__) . '/includes/rate_limit.php';
require_once dirname(__DIR__) . '/includes/gemini.php';

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

$curatedLessons = [
    [
        'id' => 'repeating-textile',
        'title' => 'How to Build a Repeating Geometric Textile Pattern',
        'topic' => 'pattern_design',
        'level' => 'Beginner',
        'question' => 'How can I create a repeating geometric textile pattern inspired by West African strip weaving?',
        'summary' => 'Learn modular strip rhythm, phase staggering, and high-contrast color spacing.',
    ],
    [
        'id' => 'symmetry-math',
        'title' => 'Understanding Four-Way vs. Radial Symmetry',
        'topic' => 'symmetry',
        'level' => 'Intermediate',
        'question' => 'Explain the mathematical difference between four-way mirror symmetry and radial rotational symmetry in pattern design.',
        'summary' => 'Compare reflection axes (D2/D4) with polar rotational balance used in beadwork and mandalas.',
    ],
    [
        'id' => 'color-theory',
        'title' => 'Color Theory: Indigo Depth, Warm Earth & Gold Accents',
        'topic' => 'color_theory',
        'level' => 'Beginner',
        'question' => 'Teach me color theory for balancing deep indigo, warm terracotta, muted gold, and cream in contemporary textile design.',
        'summary' => 'Master figure-ground contrast, warm-cool tension, and optical rhythm.',
    ],
    [
        'id' => 'technique-compare',
        'title' => 'Comparing Adire Starch-Resist vs. Kente Strip Weaving',
        'topic' => 'techniques',
        'level' => 'Intermediate',
        'question' => 'Explain the structural and artistic differences between Yoruba Adire Eleko starch-resist patterning and Ghanaian Kente narrow-strip weaving.',
        'summary' => 'Understand how physical tools (palm-rib stylus vs. double-heddle loom) shape visual geometry.',
    ],
    [
        'id' => 'composition-balance',
        'title' => 'Visual Density, Negative Space & Accessible Clarity',
        'topic' => 'composition',
        'level' => 'Advanced',
        'question' => 'How do I balance dense micro-motifs with negative space so a geometric composition remains clear both visually and as a tactile relief?',
        'summary' => 'Design breathing channels, structural hierarchy, and fingertip-legible contours.',
    ],
];

if ($method === 'GET') {
    $history = [];
    $user = mb_current_user();
    if ($user) {
        try {
            $stmt = mb_db()->prepare(
                'SELECT id, session_type, topic, prompt_text, ai_model, response_json, created_at
                 FROM coach_sessions WHERE user_id = :uid ORDER BY created_at DESC LIMIT 12'
            );
            $stmt->execute([':uid' => $user['id']]);
            foreach ($stmt->fetchAll() as $row) {
                $row['id'] = (int)$row['id'];
                $row['response'] = json_decode((string)$row['response_json'], true);
                unset($row['response_json']);
                $history[] = $row;
            }
        } catch (Throwable $e) {
            mb_log_error('api.coach.history', $e->getMessage());
        }
    }

    mb_json_response([
        'ok'      => true,
        'lessons' => $curatedLessons,
        'history' => $history,
    ]);
}

if ($method === 'POST') {
    $body = mb_get_json_body();
    mb_require_csrf($body);

    $rate = mb_rate_limit_check('ai_coach');
    if (!$rate['allowed']) {
        mb_json_error('Too many Creative Coach requests. Please wait ' . $rate['retry_after'] . ' seconds.', 429);
    }

    $action = in_array($body['action'] ?? '', ['ask', 'challenge', 'critique'], true) ? $body['action'] : 'ask';
    $topic = mb_str_clean($body['topic'] ?? 'pattern_design', 80);
    $skillLevel = in_array($body['skill_level'] ?? '', ['beginner', 'intermediate', 'advanced'], true) ? $body['skill_level'] : 'intermediate';
    $question = mb_str_clean($body['question'] ?? '', 1200);
    $designMeta = mb_str_clean($body['design_meta'] ?? '', 600);
    $lang = mb_str_clean($body['language'] ?? ($_SERVER['HTTP_X_MB_LANG'] ?? 'en'), 10);
    $inlinePng = isset($body['raster_base64']) && is_string($body['raster_base64']) ? $body['raster_base64'] : null;

    if ($action === 'ask' && $question === '') {
        mb_json_error('Please enter an art question or pick a guided lesson topic.', 422);
    }
    if ($action === 'challenge' && $question === '') {
        $question = 'Create an engaging geometric heritage-inspired studio practice exercise.';
    }
    if ($action === 'critique' && $question === '') {
        $question = 'Evaluate composition balance, symmetry, color harmony, and suggest concrete refinements.';
    }

    $b64 = null;
    if ($inlinePng !== null && $inlinePng !== '') {
        $clean = preg_replace('/^data:image\/(?:png|jpeg|webp);base64,/', '', $inlinePng);
        if (is_string($clean) && strlen($clean) > 100 && strlen($clean) < 5 * 1024 * 1024) {
            $b64 = $clean;
        }
    }

    $aiStatus = 'curated_fallback';
    $provider = 'MotifBridge Curated Studio Curriculum';
    $modelUsed = 'offline-curriculum';
    $coachData = null;

    if (mb_gemini_is_configured()) {
        $res = mb_gemini_creative_coach($action, $question, $topic, $skillLevel, $b64, $b64 ? 'image/png' : null, $designMeta, $lang);
        if ($res['ok'] && is_array($res['data'])) {
            $aiStatus = 'live';
            $provider = 'Google Gemini API (' . $res['model'] . ')';
            $modelUsed = (string)$res['model'];
            $coachData = $res['data'];
        }
    }

    if ($coachData === null) {
        $coachData = [
            'title' => $action === 'challenge'
                ? 'Studio Practice Challenge: Syncopated Strip-Weave Rhythm'
                : 'Building Balanced Repeating Geometric Patterns',
            'explanation' => 'A compelling repeating geometric pattern relies on three pillars: a disciplined base unit (grid cell or narrow strip), clear contrast between background and foreground motifs, and intentional rhythm created by alternating dense detail with open breathing channels.',
            'mathematical_structure' => 'Repeating patterns operate via planar translation (tiling an N×N lattice) combined with reflectional symmetry (D2/D4 four-way mirrors) or glide-reflection phase shifts between adjacent strips.',
            'cultural_context_note' => 'Across West Africa, both starch-resist grids (such as Yoruba Adire Eleko) and double-heddle narrow-strip looms (such as Ghanaian Kente and Yoruba Aso-Oke) demonstrate how physical craft constraints produce mathematical rhythm without implying a single universal symbol across regions.',
            'strengths' => [
                'Clear structural anchoring creates instant visual readability.',
                'Limited 3–4 color palettes preserve rhythm even at small textile scales.',
            ],
            'improvement_tips' => [
                'Test switching between Horizontal and Four-Way symmetry to see how focal anchors shift.',
                'Adjust Spacing (8–12px) to prevent neighboring shapes from visually crowding.',
            ],
            'exercise_title' => 'Interactive Studio Exercise: 2×2 Four-Way Heritage Lattice',
            'step_by_step_exercise' => [
                'Launch the preset below in Pattern Studio (Repeating or Grid-Based at 2×2 repetition).',
                'Start with Simple complexity and Indigo & Cream palette to study pure positive/negative space.',
                'Switch Symmetry from None → Horizontal → Four-Way and observe how central medallions emerge automatically.',
                'Increase Density from 4 to 7, then use Undo/Redo to compare which rhythm feels more balanced.',
            ],
            'practice_challenge' => 'Create two contrasting editions using the exact same random seed: one calm Indigo & Cream study and one energetic Terracotta & Gold remix, then inspect both in Grayscale Accessibility mode to verify contrast.',
            'recommended_next_topics' => [
                'Four-way mirror symmetry vs. radial beadwork geometry',
                'Warm-cool color tension with terracotta and deep indigo',
                'Simplifying dense motifs for tactile raised-relief clarity',
            ],
            'studio_preset' => [
                'patternType' => $topic === 'symmetry' ? 'mandala' : 'repeating',
                'palette'     => $topic === 'color_theory' ? 'terracotta_gold' : 'indigo_cream',
                'symmetry'    => $topic === 'symmetry' ? 'radial' : 'four_way',
                'complexity'  => $skillLevel === 'beginner' ? 'simple' : ($skillLevel === 'advanced' ? 'complex' : 'medium'),
                'density'     => 6,
                'repetition'  => 2,
            ],
        ];
    }

    // Persist session history for signed-in users
    $user = mb_current_user();
    if ($user) {
        try {
            $stmt = mb_db()->prepare(
                'INSERT INTO coach_sessions (user_id, session_type, topic, prompt_text, ai_model, response_json)
                 VALUES (:uid, :stype, :topic, :prompt, :model, :resp)'
            );
            $stmt->execute([
                ':uid'    => $user['id'],
                ':stype'  => $action,
                ':topic'  => $topic,
                ':prompt' => $question,
                ':model'  => $modelUsed,
                ':resp'   => json_encode($coachData, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            ]);
        } catch (Throwable $e) {
            mb_log_error('api.coach.save', $e->getMessage());
        }
    }

    mb_json_response([
        'ok'        => true,
        'ai_status' => $aiStatus,
        'provider'  => $provider,
        'action'    => $action,
        'coach'     => $coachData,
    ]);
}

mb_json_error('Method not allowed.', 405);

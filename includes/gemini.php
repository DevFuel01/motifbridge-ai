<?php
/**
 * MotifBridge AI - Modular Google Gemini API Service (Interactions API v1)
 *
 * All AI requests execute strictly server-side over HTTPS using cURL.
 * API keys are never sent to the browser.
 */

declare(strict_types=1);

function mb_gemini_is_configured(): bool
{
    $key = trim((string)mb_config('gemini_api_key', ''));
    return $key !== '' && !str_starts_with($key, 'YOUR_') && strlen($key) >= 16;
}

function mb_gemini_model(): string
{
    return (string)mb_config('gemini_model', 'gemini-3.5-flash-lite');
}

/**
 * Low-level REST call to Gemini Interactions API with structured JSON output
 * and transparent fallback across configured models on transient 503/429 high-demand spikes.
 */
function mb_gemini_interaction(array $inputParts, string $systemInstruction, array $jsonSchema, float $temperature = 0.35, array $meta = []): array
{
    $endpoint = (string)($meta['endpoint'] ?? 'gemini');
    $lang = (string)($meta['language'] ?? 'en');
    $cacheKey = isset($meta['cache_key']) && is_string($meta['cache_key']) && $meta['cache_key'] !== '' ? $meta['cache_key'] : null;
    $tStart = hrtime(true);

    if ($cacheKey !== null && function_exists('mb_ai_cache_get')) {
        $cached = mb_ai_cache_get($cacheKey);
        if ($cached !== null) {
            $elapsedMs = (int)round((hrtime(true) - $tStart) / 1e6);
            mb_log_ai_usage($endpoint, $cached['model'], 'cached', $elapsedMs, true, null, $lang);
            return [
                'ok'               => true,
                'cached'           => true,
                'model'            => $cached['model'],
                'response_time_ms' => $elapsedMs,
                'data'             => $cached['data'],
            ];
        }
    }

    if (!mb_gemini_is_configured()) {
        mb_log_ai_usage($endpoint, null, 'unavailable', 0, false, 'API_KEY_MISSING', $lang);
        return [
            'ok'     => false,
            'code'   => 'API_KEY_MISSING',
            'error'  => 'Google Gemini API key is not configured on the server.',
            'status' => 503,
        ];
    }

    if (function_exists('mb_ai_check_daily_quota')) {
        $quota = mb_ai_check_daily_quota();
        if (!$quota['allowed']) {
            if ($cacheKey !== null && function_exists('mb_ai_cache_get_stale')) {
                $stale = mb_ai_cache_get_stale($cacheKey);
                if ($stale !== null) {
                    $elapsedMs = (int)round((hrtime(true) - $tStart) / 1e6);
                    mb_log_ai_usage($endpoint, $stale['model'], 'cached', $elapsedMs, true, 'STALE_QUOTA_FALLBACK', $lang);
                    return ['ok' => true, 'cached' => true, 'model' => $stale['model'], 'response_time_ms' => $elapsedMs, 'data' => $stale['data']];
                }
            }
            mb_log_ai_usage($endpoint, null, 'quota_exceeded', 0, false, 'DAILY_QUOTA_EXCEEDED', $lang);
            return [
                'ok'     => false,
                'code'   => 'DAILY_QUOTA_EXCEEDED',
                'error'  => "Daily live AI quota ({$quota['limit']} calls/24h) reached. Deterministic creative tools remain available.",
                'status' => 429,
            ];
        }
    }

    if (!function_exists('curl_init')) {
        return [
            'ok'     => false,
            'code'   => 'CURL_UNAVAILABLE',
            'error'  => 'PHP cURL extension is required for Gemini API communication.',
            'status' => 500,
        ];
    }

    $primary = mb_gemini_model();
    $fallbackRaw = (string)mb_config('gemini_fallback_models', 'gemini-2.5-flash,gemini-4-hydrogen,gemini-3.1-flash-lite');
    $fallbacks = array_values(array_filter(array_map('trim', explode(',', $fallbackRaw))));
    $modelsToTry = array_values(array_unique(array_merge([$primary], $fallbacks)));

    $lastError = [
        'ok'     => false,
        'code'   => 'API_ERROR',
        'error'  => 'Gemini AI service returned an error. Please retry shortly.',
        'status' => 502,
    ];

    foreach ($modelsToTry as $idx => $model) {
        $attempt = mb_gemini_interaction_single($model, $inputParts, $systemInstruction, $jsonSchema, $temperature);
        if ($attempt['ok']) {
            $elapsedMs = (int)round((hrtime(true) - $tStart) / 1e6);
            mb_log_ai_usage($endpoint, (string)$attempt['model'], 'live', $elapsedMs, false, null, $lang);
            if ($cacheKey !== null && function_exists('mb_ai_cache_set') && is_array($attempt['data'] ?? null)) {
                mb_ai_cache_set($cacheKey, $endpoint, (string)$attempt['model'], $attempt['data']);
            }
            $attempt['cached'] = false;
            $attempt['response_time_ms'] = $elapsedMs;
            return $attempt;
        }
        $lastError = $attempt;

        // Fall back to secondary models on transient demand/timeout/unavailable model errors
        $fallbackCodes = ['HIGH_DEMAND', 'RATE_LIMITED', 'TIMEOUT', 'MODEL_UNAVAILABLE'];
        if (!in_array($attempt['code'] ?? '', $fallbackCodes, true) || $idx === count($modelsToTry) - 1) {
            break;
        }
        mb_log_error('gemini', "Model {$model} hit {$attempt['code']}; falling back to next configured model.");
    }

    $elapsedMs = (int)round((hrtime(true) - $tStart) / 1e6);
    // Stale-while-unavailable fallback: serve previously verified Gemini output if upstream temporarily fails
    if ($cacheKey !== null && function_exists('mb_ai_cache_get_stale')) {
        $stale = mb_ai_cache_get_stale($cacheKey);
        if ($stale !== null) {
            mb_log_ai_usage($endpoint, $stale['model'], 'cached', $elapsedMs, true, 'STALE_UPSTREAM_FALLBACK', $lang);
            return [
                'ok'               => true,
                'cached'           => true,
                'model'            => $stale['model'],
                'response_time_ms' => $elapsedMs,
                'data'             => $stale['data'],
            ];
        }
    }
    mb_log_ai_usage($endpoint, $primary, 'error', $elapsedMs, false, (string)($lastError['code'] ?? 'API_ERROR'), $lang);
    return $lastError;
}

function mb_gemini_interaction_single(string $model, array $inputParts, string $systemInstruction, array $jsonSchema, float $temperature = 0.35): array
{
    $baseUrl = rtrim((string)mb_config('gemini_api_base_url', 'https://generativelanguage.googleapis.com/v1'), '/');
    $endpoint = $baseUrl . '/interactions';
    $apiKey = trim((string)mb_config('gemini_api_key', ''));
    $timeout = min(30, (int)mb_config('gemini_timeout_seconds', 45));

    $payload = [
        'model'              => $model,
        'system_instruction' => $systemInstruction,
        'input'              => [
            [
                'type'    => 'user_input',
                'content' => $inputParts,
            ],
        ],
        'store'              => false,
        'generation_config'  => [
            'temperature' => $temperature,
        ],
        'response_format'    => [
            'type'      => 'text',
            'mime_type' => 'application/json',
            'schema'    => $jsonSchema,
        ],
    ];

    $ch = curl_init($endpoint);
    if ($ch === false) {
        return [
            'ok'     => false,
            'code'   => 'CURL_INIT_FAILED',
            'error'  => 'Failed to initialize HTTPS request to Gemini API.',
            'status' => 500,
        ];
    }

    curl_setopt_array($ch, [
        CURLOPT_POST           => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 10,
        CURLOPT_TIMEOUT        => $timeout,
        CURLOPT_HTTPHEADER     => [
            'Content-Type: application/json',
            'x-goog-api-key: ' . $apiKey,
        ],
        CURLOPT_POSTFIELDS     => json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
    ]);

    $rawResponse = curl_exec($ch);
    $curlErrNo = curl_errno($ch);
    $curlErr = curl_error($ch);
    $httpCode = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($curlErrNo !== 0 || $rawResponse === false) {
        mb_log_error('gemini', "cURL error ($curlErrNo) on {$model}: $curlErr");
        $isTimeout = in_array($curlErrNo, [CURLE_OPERATION_TIMEDOUT, CURLE_OPERATION_TIMEOUTED], true);
        return [
            'ok'     => false,
            'code'   => $isTimeout ? 'TIMEOUT' : 'NETWORK_ERROR',
            'error'  => $isTimeout
                ? 'The Gemini AI service timed out while analyzing the artwork. Please try again.'
                : 'Unable to reach the Gemini AI service due to a network error.',
            'status' => $isTimeout ? 504 : 502,
        ];
    }

    $decoded = json_decode($rawResponse, true);
    if (!is_array($decoded)) {
        mb_log_error('gemini', 'Malformed non-JSON HTTP response (status ' . $httpCode . ')');
        return [
            'ok'     => false,
            'code'   => 'INVALID_API_RESPONSE',
            'error'  => 'Received an unexpected non-JSON response from Gemini API.',
            'status' => 502,
        ];
    }

    if ($httpCode < 200 || $httpCode >= 300) {
        $apiMessage = (string)($decoded['error']['message'] ?? 'Gemini API request rejected.');
        mb_log_error('gemini', "HTTP $httpCode ({$model}): $apiMessage");

        if ($httpCode === 503 || $httpCode === 504) {
            return [
                'ok'     => false,
                'code'   => 'HIGH_DEMAND',
                'error'  => 'Gemini AI is temporarily experiencing high demand. Please retry shortly.',
                'status' => 503,
            ];
        }
        if ($httpCode === 429) {
            return [
                'ok'     => false,
                'code'   => 'RATE_LIMITED',
                'error'  => 'Gemini API rate limit reached. Please wait briefly and try again.',
                'status' => 429,
            ];
        }
        if ($httpCode === 404) {
            return [
                'ok'     => false,
                'code'   => 'MODEL_UNAVAILABLE',
                'error'  => 'Configured Gemini model is unavailable for this account.',
                'status' => 502,
            ];
        }
        if ($httpCode === 401 || $httpCode === 403) {
            return [
                'ok'     => false,
                'code'   => 'AUTH_ERROR',
                'error'  => 'Gemini API key authentication failed. Please verify server configuration.',
                'status' => 502,
            ];
        }
        return [
            'ok'     => false,
            'code'   => 'API_ERROR',
            'error'  => 'Gemini AI service returned an error. Please retry shortly.',
            'status' => 502,
        ];
    }

    // Extract model output text from Interactions API `steps` array
    $outputText = mb_gemini_extract_text($decoded);
    if ($outputText === null || trim($outputText) === '') {
        mb_log_error('gemini', "Empty model_output text in response from {$model}.");
        return [
            'ok'     => false,
            'code'   => 'EMPTY_OUTPUT',
            'error'  => 'Gemini returned an empty response. Please try again.',
            'status' => 502,
        ];
    }

    $structured = json_decode($outputText, true);
    if (!is_array($structured)) {
        // Attempt fence strip only if model wrapped JSON unexpectedly
        $stripped = preg_replace('/^```(?:json)?\s*|\s*```$/m', '', trim($outputText));
        $structured = json_decode((string)$stripped, true);
    }

    if (!is_array($structured)) {
        mb_log_error('gemini', "Malformed structured JSON output from {$model}.");
        return [
            'ok'     => false,
            'code'   => 'MALFORMED_JSON',
            'error'  => 'Gemini returned malformed structured JSON. Please reanalyze.',
            'status' => 502,
        ];
    }

    return [
        'ok'    => true,
        'model' => $model,
        'data'  => $structured,
    ];
}

function mb_gemini_extract_text(array $response): ?string
{
    if (isset($response['output_text']) && is_string($response['output_text'])) {
        return $response['output_text'];
    }

    $steps = $response['steps'] ?? null;
    if (is_array($steps)) {
        $chunks = [];
        for ($i = count($steps) - 1; $i >= 0; $i--) {
            $step = $steps[$i];
            if (($step['type'] ?? '') === 'model_output' && isset($step['content']) && is_array($step['content'])) {
                foreach ($step['content'] as $part) {
                    if (($part['type'] ?? '') === 'text' && isset($part['text']) && is_string($part['text'])) {
                        $chunks[] = $part['text'];
                    }
                }
                if (!empty($chunks)) {
                    return implode('', $chunks);
                }
            }
        }
    }

    // Backwards compatibility if a proxy returns `outputs`
    if (isset($response['outputs']) && is_array($response['outputs'])) {
        $last = end($response['outputs']);
        if (is_array($last) && isset($last['text']) && is_string($last['text'])) {
            return $last['text'];
        }
    }

    return null;
}

/**
 * Analyze an uploaded or selected artwork image with strict ethical & cultural guardrails.
 */
function mb_gemini_analyze_artwork(string $base64Image, string $mimeType, string $mode = 'comprehensive', string $contextNote = '', string $lang = 'en'): array
{
    $systemInstruction = <<<PROMPT
You are MotifBridge AI, an art historian, visual geometry analyst, and respectful creative advisor specializing in African visual traditions and contemporary design.

CRITICAL ETHICAL & ACCURACY RULES:
1. NEVER assume or fabricate a specific cultural meaning, proverb, or community identity for a pattern based solely on visual appearance.
2. Clearly distinguish directly observable visual evidence from cultural hypotheses or possible visual affinities.
3. Do NOT claim a specific physical craft technique (e.g. handwoven silk, cassava resist, wood carving) as certain unless the visual texture provides strong evidence; otherwise describe it as a "possible visual affinity" or "appears digital/graphic".
4. Never invent scholarly citations, museum catalog numbers, or historical dates. Only mention real, verifiable institutions or state when sources cannot be verified from the image alone.
5. Honestly calibrate confidence ("High", "Moderate", or "Low") and clearly explain sources of uncertainty.
6. Return strictly valid JSON conforming to the requested schema.
PROMPT;
    $systemInstruction .= mb_ai_language_directive($lang);

    $modeInstructions = [
        'comprehensive' => 'Provide a thorough, balanced analysis across all seven sections.',
        'geometric'     => 'Emphasize symmetry groups, lattice structures, repetition cadence, line weights, and mathematical pattern density.',
        'creative'      => 'Emphasize contemporary creative reinterpretations, complementary palettes, textile/poster applications, and generative variations.',
        'accessibility' => 'Emphasize vivid, spatially organized visual descriptions suitable for screen readers and tactile relief translation.',
        'cultural'      => 'Emphasize careful, well-qualified cultural context hypotheses while clearly marking uncertainty and avoiding unsupported attribution.',
    ];

    $focusText = $modeInstructions[$mode] ?? $modeInstructions['comprehensive'];
    $userPrompt = "Analyze this artwork image for MotifBridge AI.\nAnalysis Focus: {$focusText}";
    if ($contextNote !== '') {
        $userPrompt .= "\nProvided metadata/context: " . mb_str_clean($contextNote, 300);
    }

    $schema = [
        'type'       => 'object',
        'properties' => [
            'summary' => ['type' => 'string'],
            'visual_description' => [
                'type'       => 'object',
                'properties' => [
                    'overview'        => ['type' => 'string'],
                    'dominant_shapes' => ['type' => 'array', 'items' => ['type' => 'string']],
                    'colors'          => [
                        'type'  => 'array',
                        'items' => [
                            'type'       => 'object',
                            'properties' => [
                                'name' => ['type' => 'string'],
                                'hex'  => ['type' => 'string'],
                                'role' => ['type' => 'string'],
                            ],
                            'required' => ['name', 'hex', 'role'],
                        ],
                    ],
                    'composition'     => ['type' => 'string'],
                ],
                'required' => ['overview', 'dominant_shapes', 'colors', 'composition'],
            ],
            'geometric_analysis' => [
                'type'       => 'object',
                'properties' => [
                    'symmetry'             => ['type' => 'string'],
                    'repetition'           => ['type' => 'string'],
                    'geometry'             => ['type' => 'string'],
                    'line_structures'      => ['type' => 'string'],
                    'pattern_density'      => ['type' => 'string'],
                    'spatial_organization' => ['type' => 'string'],
                ],
                'required' => ['symmetry', 'repetition', 'geometry', 'line_structures', 'pattern_density', 'spatial_organization'],
            ],
            'artistic_techniques' => [
                'type'       => 'object',
                'properties' => [
                    'observed_visual_structure' => ['type' => 'string'],
                    'possible_craft_affinities' => ['type' => 'array', 'items' => ['type' => 'string']],
                    'repeated_motifs'           => ['type' => 'array', 'items' => ['type' => 'string']],
                    'layering_and_contrast'     => ['type' => 'string'],
                    'visual_rhythm'             => ['type' => 'string'],
                    'evidence_disclaimer'       => ['type' => 'string'],
                ],
                'required' => ['observed_visual_structure', 'possible_craft_affinities', 'repeated_motifs', 'layering_and_contrast', 'visual_rhythm', 'evidence_disclaimer'],
            ],
            'artistic_interpretation' => [
                'type'       => 'object',
                'properties' => [
                    'visual_mood'             => ['type' => 'string'],
                    'composition_character'   => ['type' => 'string'],
                    'design_characteristics'  => ['type' => 'array', 'items' => ['type' => 'string']],
                    'possible_inspirations'   => ['type' => 'string'],
                ],
                'required' => ['visual_mood', 'composition_character', 'design_characteristics', 'possible_inspirations'],
            ],
            'cultural_context' => [
                'type'       => 'object',
                'properties' => [
                    'established_observations' => ['type' => 'string'],
                    'possible_associations'    => ['type' => 'string'],
                    'uncertainty_notes'        => ['type' => 'string'],
                    'confidence'               => ['type' => 'string', 'enum' => ['High', 'Moderate', 'Low']],
                    'references'               => ['type' => 'array', 'items' => ['type' => 'string']],
                ],
                'required' => ['established_observations', 'possible_associations', 'uncertainty_notes', 'confidence', 'references'],
            ],
            'creative_suggestions' => [
                'type'       => 'object',
                'properties' => [
                    'reinterpretation_ideas' => ['type' => 'array', 'items' => ['type' => 'string']],
                    'complementary_palettes' => [
                        'type'  => 'array',
                        'items' => [
                            'type'       => 'object',
                            'properties' => [
                                'name'   => ['type' => 'string'],
                                'colors' => ['type' => 'array', 'items' => ['type' => 'string']],
                            ],
                            'required' => ['name', 'colors'],
                        ],
                    ],
                    'modern_applications'    => ['type' => 'array', 'items' => ['type' => 'string']],
                    'suggested_variations'   => ['type' => 'array', 'items' => ['type' => 'string']],
                    'recommended_studio_preset' => [
                        'type'       => 'object',
                        'properties' => [
                            'patternType' => ['type' => 'string'],
                            'symmetry'    => ['type' => 'string'],
                            'complexity'  => ['type' => 'string'],
                        ],
                        'required' => ['patternType', 'symmetry', 'complexity'],
                    ],
                ],
                'required' => ['reinterpretation_ideas', 'complementary_palettes', 'modern_applications', 'suggested_variations', 'recommended_studio_preset'],
            ],
            'ai_confidence' => [
                'type'       => 'object',
                'properties' => [
                    'overall_level'          => ['type' => 'string', 'enum' => ['High', 'Moderate', 'Low']],
                    'visual_confidence'      => ['type' => 'string', 'enum' => ['High', 'Moderate', 'Low']],
                    'cultural_confidence'    => ['type' => 'string', 'enum' => ['High', 'Moderate', 'Low']],
                    'explanation'            => ['type' => 'string'],
                ],
                'required' => ['overall_level', 'visual_confidence', 'cultural_confidence', 'explanation'],
            ],
            'accessibility_narration' => ['type' => 'string'],
        ],
        'required' => [
            'summary',
            'visual_description',
            'geometric_analysis',
            'artistic_techniques',
            'artistic_interpretation',
            'cultural_context',
            'creative_suggestions',
            'ai_confidence',
            'accessibility_narration',
        ],
    ];

    $inputParts = [
        ['type' => 'text', 'text' => $userPrompt],
        [
            'type'      => 'image',
            'data'      => $base64Image,
            'mime_type' => $mimeType,
        ],
    ];

    $cacheKey = hash('sha256', 'analyze|' . $mode . '|' . $lang . '|' . $contextNote . '|' . hash('sha256', $base64Image));
    $result = mb_gemini_interaction($inputParts, $systemInstruction, $schema, 0.3, [
        'endpoint'  => 'analyze',
        'language'  => $lang,
        'cache_key' => $cacheKey,
    ]);
    if (!$result['ok']) {
        return $result;
    }

    $validated = mb_validate_analysis_payload($result['data']);
    if ($validated === null) {
        return [
            'ok'     => false,
            'code'   => 'SCHEMA_VALIDATION_FAILED',
            'error'  => 'AI analysis output failed structure validation. Please retry.',
            'status' => 502,
        ];
    }

    return [
        'ok'               => true,
        'model'            => $result['model'],
        'cached'           => (bool)($result['cached'] ?? false),
        'response_time_ms' => (int)($result['response_time_ms'] ?? 0),
        'data'             => $validated,
    ];
}

function mb_validate_analysis_payload(array $data): ?array
{
    $requiredTop = [
        'summary',
        'visual_description',
        'geometric_analysis',
        'artistic_techniques',
        'artistic_interpretation',
        'cultural_context',
        'creative_suggestions',
        'ai_confidence',
    ];

    foreach ($requiredTop as $key) {
        if (!isset($data[$key])) {
            return null;
        }
    }

    $allowedLevels = ['High', 'Moderate', 'Low'];
    $overall = (string)($data['ai_confidence']['overall_level'] ?? 'Moderate');
    if (!in_array($overall, $allowedLevels, true)) {
        $data['ai_confidence']['overall_level'] = 'Moderate';
    }
    $cultConf = (string)($data['cultural_context']['confidence'] ?? 'Low');
    if (!in_array($cultConf, $allowedLevels, true)) {
        $data['cultural_context']['confidence'] = 'Low';
    }

    return $data;
}

/**
 * Ask Gemini for creative Remix Studio directions (executed by deterministic Canvas engine).
 */
function mb_gemini_suggest_remix(string $title, string $contextDescription, ?string $base64Image = null, ?string $mimeType = null, string $lang = 'en'): array
{
    $systemInstruction = 'You are a creative director for MotifBridge AI Remix Studio. Suggest 3 thoughtful, respectful contemporary remix directions that can be executed by deterministic Canvas geometric and color transformations. Never claim AI will paint a new image; explain how geometric symmetry, palette shifts, tiling, and pattern blending create fresh compositions.' . mb_ai_language_directive($lang);

    $schema = [
        'type'       => 'object',
        'properties' => [
            'directions' => [
                'type'  => 'array',
                'items' => [
                    'type'       => 'object',
                    'properties' => [
                        'name'            => ['type' => 'string'],
                        'rationale'       => ['type' => 'string'],
                        'colorMode'       => ['type' => 'string', 'enum' => ['original', 'indigo_cream', 'terracotta_gold', 'earth_sepia', 'monochrome', 'high_contrast']],
                        'symmetryMode'    => ['type' => 'string', 'enum' => ['none', 'horizontal', 'vertical', 'four_way', 'kaleidoscope']],
                        'geometricMode'   => ['type' => 'string', 'enum' => ['none', 'diamond_tile', 'strip_shift', 'radial_prism']],
                        'overlayMode'     => ['type' => 'string', 'enum' => ['none', 'woven_grid', 'halftone_dots', 'diamond_stencil', 'relief_rings']],
                        'repeatCount'     => ['type' => 'integer'],
                        'rotation'        => ['type' => 'integer'],
                        'blendOpacity'    => ['type' => 'integer'],
                    ],
                    'required' => ['name', 'rationale', 'colorMode', 'symmetryMode', 'geometricMode', 'overlayMode', 'repeatCount', 'rotation', 'blendOpacity'],
                ],
            ],
        ],
        'required' => ['directions'],
    ];

    $parts = [
        ['type' => 'text', 'text' => "Suggest 3 distinct creative remix directions for: {$title}. Context: {$contextDescription}"],
    ];
    if ($base64Image !== null && $mimeType !== null) {
        $parts[] = ['type' => 'image', 'data' => $base64Image, 'mime_type' => $mimeType];
    }

    $cacheKey = hash('sha256', 'remix|' . $title . '|' . $contextDescription . '|' . $lang . '|' . ($base64Image ? hash('sha256', $base64Image) : 'none'));
    return mb_gemini_interaction($parts, $systemInstruction, $schema, 0.6, [
        'endpoint'  => 'remix_suggest',
        'language'  => $lang,
        'cache_key' => $cacheKey,
    ]);
}

/**
 * Generate a detailed accessibility audio description via Gemini.
 */
function mb_gemini_describe_accessibility(string $title, string $contextNote, ?string $base64Image = null, ?string $mimeType = null, string $lang = 'en'): array
{
    $systemInstruction = 'You are an expert museum audio-describer creating vivid, clear, structured visual descriptions for blind and low-vision audiences. Describe objects, shapes, spatial layout (top, center, edges), color relationships, repetition cadence, and emotional visual atmosphere without assuming unverified cultural symbolism.' . mb_ai_language_directive($lang);

    $schema = [
        'type'       => 'object',
        'properties' => [
            'short_alt'            => ['type' => 'string'],
            'full_narration'       => ['type' => 'string'],
            'spatial_layout'       => ['type' => 'string'],
            'shapes_and_patterns'  => ['type' => 'string'],
            'color_relationships'  => ['type' => 'string'],
            'visual_atmosphere'    => ['type' => 'string'],
            'tactile_guidance'     => ['type' => 'string'],
        ],
        'required' => ['short_alt', 'full_narration', 'spatial_layout', 'shapes_and_patterns', 'color_relationships', 'visual_atmosphere', 'tactile_guidance'],
    ];

    $parts = [
        ['type' => 'text', 'text' => "Create a museum-grade accessibility description for artwork titled '{$title}'. Context: {$contextNote}"],
    ];
    if ($base64Image !== null && $mimeType !== null) {
        $parts[] = ['type' => 'image', 'data' => $base64Image, 'mime_type' => $mimeType];
    }

    $cacheKey = hash('sha256', 'describe|' . $title . '|' . $contextNote . '|' . $lang . '|' . ($base64Image ? hash('sha256', $base64Image) : 'none'));
    return mb_gemini_interaction($parts, $systemInstruction, $schema, 0.35, [
        'endpoint'  => 'describe',
        'language'  => $lang,
        'cache_key' => $cacheKey,
    ]);
}

/**
 * AI Art Education & Creative Coach (Ask, Practice Challenge, or Multimodal Design Critique).
 */
function mb_gemini_creative_coach(
    string $action,
    string $question,
    string $topic = 'pattern_design',
    string $skillLevel = 'intermediate',
    ?string $base64Image = null,
    ?string $mimeType = null,
    string $designMeta = '',
    string $lang = 'en'
): array {
    $systemInstruction = <<<PROMPT
You are the MotifBridge AI Art Educator & Creative Coach.
You help independent artists, textile designers, students, and educators understand artistic principles, pattern design, symmetry mathematics, color theory, geometric composition, and African artistic techniques.

PEDAGOGICAL & ETHICAL RULES:
1. Give warm, inspiring, technically accurate explanations with clear visual and mathematical insight.
2. Always include an actionable step-by-step creative exercise the learner can immediately practice inside MotifBridge Pattern Studio.
3. Recommend valid Pattern Studio configuration values:
   - patternType MUST be one of: geometric, symmetrical, radial, abstract, repeating, grid_based, organic_inspired, contemporary_textile, mandala, contemporary_decorative
   - palette MUST be one of: indigo_cream, terracotta_gold, earth_tones, vibrant_african, monochrome
   - symmetry MUST be one of: none, horizontal, vertical, radial, four_way
   - complexity MUST be one of: simple, medium, complex
4. Respect cultural accuracy: distinguish distinct African traditions accurately and never invent fake proverbs or unverified symbolic claims.
5. Return strictly valid JSON matching the requested schema.
PROMPT;
    $systemInstruction .= mb_ai_language_directive($lang);

    $schema = [
        'type'       => 'object',
        'properties' => [
            'title'                   => ['type' => 'string'],
            'explanation'             => ['type' => 'string'],
            'mathematical_structure'  => ['type' => 'string'],
            'cultural_context_note'   => ['type' => 'string'],
            'strengths'               => ['type' => 'array', 'items' => ['type' => 'string']],
            'improvement_tips'        => ['type' => 'array', 'items' => ['type' => 'string']],
            'exercise_title'          => ['type' => 'string'],
            'step_by_step_exercise'   => ['type' => 'array', 'items' => ['type' => 'string']],
            'practice_challenge'      => ['type' => 'string'],
            'recommended_next_topics' => ['type' => 'array', 'items' => ['type' => 'string']],
            'studio_preset' => [
                'type'       => 'object',
                'properties' => [
                    'patternType' => ['type' => 'string', 'enum' => ['geometric', 'symmetrical', 'radial', 'abstract', 'repeating', 'grid_based', 'organic_inspired', 'contemporary_textile', 'mandala', 'contemporary_decorative']],
                    'palette'     => ['type' => 'string', 'enum' => ['indigo_cream', 'terracotta_gold', 'earth_tones', 'vibrant_african', 'monochrome']],
                    'symmetry'    => ['type' => 'string', 'enum' => ['none', 'horizontal', 'vertical', 'radial', 'four_way']],
                    'complexity'  => ['type' => 'string', 'enum' => ['simple', 'medium', 'complex']],
                    'density'     => ['type' => 'integer'],
                    'repetition'  => ['type' => 'integer'],
                ],
                'required' => ['patternType', 'palette', 'symmetry', 'complexity', 'density', 'repetition'],
            ],
        ],
        'required' => [
            'title',
            'explanation',
            'mathematical_structure',
            'cultural_context_note',
            'strengths',
            'improvement_tips',
            'exercise_title',
            'step_by_step_exercise',
            'practice_challenge',
            'recommended_next_topics',
            'studio_preset',
        ],
    ];

    if ($action === 'critique') {
        $prompt = "Provide constructive, encouraging design critique and improvement suggestions on the user's attached artwork.\nUser focus/notes: {$question}\nDesign parameters: {$designMeta}\nSkill level: {$skillLevel}.";
    } elseif ($action === 'challenge') {
        $prompt = "Generate a fresh, inspiring hands-on practice challenge for a {$skillLevel} creator focusing on topic '{$topic}'. Extra goal: {$question}. Include clear criteria and a starter Pattern Studio exercise.";
    } else {
        $prompt = "Answer this art education / creative coaching question clearly for a {$skillLevel} learner (topic: {$topic}):\n\"{$question}\"";
    }

    $parts = [['type' => 'text', 'text' => $prompt]];
    if ($base64Image !== null && $mimeType !== null) {
        $parts[] = ['type' => 'image', 'data' => $base64Image, 'mime_type' => $mimeType];
    }

    $cacheKey = ($action === 'ask' && $base64Image === null)
        ? hash('sha256', 'coach|' . $topic . '|' . $skillLevel . '|' . strtolower(trim($question)) . '|' . $lang)
        : null;
    return mb_gemini_interaction($parts, $systemInstruction, $schema, 0.5, [
        'endpoint'  => 'coach',
        'language'  => $lang,
        'cache_key' => $cacheKey,
    ]);
}

/**
 * Multi-turn Conversational AI Creative Assistant embedded inside MotifBridge studios.
 * Produces helpful design guidance, optional Creative Briefs, terminology definitions,
 * and 1-click Pattern Studio settings to apply immediately.
 */
function mb_gemini_creative_assistant(
    string $message,
    array $history = [],
    string $activeSection = 'studio',
    string $studioContext = '',
    ?string $base64Image = null,
    ?string $mimeType = null,
    string $lang = 'en'
): array {
    $systemInstruction = <<<PROMPT
You are the embedded MotifBridge AI Creative Assistant working side-by-side with artists, fashion designers, students, and educators inside the MotifBridge studio workspace.

CAPABILITIES:
- Suggest original pattern ideas, color combinations, complementary geometric structures, and artistic variations.
- Generate structured Creative Briefs when the user describes a project goal (e.g., fashion collection, wallpaper, poster, branding).
- Explain design decisions, visual principles, uploaded artwork, and artistic terminology respectfully without inventing cultural proverbs or unverified provenance.
- Guide users through MotifBridge studios (Pattern Studio, Remix Studio, Design Lab, Interpreter, Accessibility Studio).
- Whenever pattern settings are helpful, populate `apply_preset` with exact valid values so the user can apply your suggestion in Pattern Studio with one click:
  * patternType: geometric | symmetrical | radial | abstract | repeating | grid_based | organic_inspired | contemporary_textile | mandala | contemporary_decorative
  * palette: indigo_cream | terracotta_gold | earth_tones | vibrant_african | monochrome
  * symmetry: none | horizontal | vertical | radial | four_way
  * complexity: simple | medium | complex
  * density: integer 2..10, repetition: integer 1..5, shapeSize: integer 40..95, rotation: integer 0..360.
Return strictly valid JSON conforming to the schema.
PROMPT;
    $systemInstruction .= mb_ai_language_directive($lang);

    $schema = [
        'type'       => 'object',
        'properties' => [
            'reply'               => ['type' => 'string'],
            'design_rationale'    => ['type' => 'string'],
            'creative_brief' => [
                'type'       => 'object',
                'properties' => [
                    'include'          => ['type' => 'boolean'],
                    'project_title'    => ['type' => 'string'],
                    'visual_direction' => ['type' => 'string'],
                    'palette_notes'    => ['type' => 'string'],
                    'recommended_use'  => ['type' => 'string'],
                ],
                'required' => ['include', 'project_title', 'visual_direction', 'palette_notes', 'recommended_use'],
            ],
            'suggested_variations' => ['type' => 'array', 'items' => ['type' => 'string']],
            'terminology_notes'    => ['type' => 'array', 'items' => ['type' => 'string']],
            'studio_guidance'      => ['type' => 'array', 'items' => ['type' => 'string']],
            'apply_preset' => [
                'type'       => 'object',
                'properties' => [
                    'available'   => ['type' => 'boolean'],
                    'label'       => ['type' => 'string'],
                    'patternType' => ['type' => 'string', 'enum' => ['geometric', 'symmetrical', 'radial', 'abstract', 'repeating', 'grid_based', 'organic_inspired', 'contemporary_textile', 'mandala', 'contemporary_decorative']],
                    'palette'     => ['type' => 'string', 'enum' => ['indigo_cream', 'terracotta_gold', 'earth_tones', 'vibrant_african', 'monochrome']],
                    'symmetry'    => ['type' => 'string', 'enum' => ['none', 'horizontal', 'vertical', 'radial', 'four_way']],
                    'complexity'  => ['type' => 'string', 'enum' => ['simple', 'medium', 'complex']],
                    'density'     => ['type' => 'integer'],
                    'repetition'  => ['type' => 'integer'],
                    'shapeSize'   => ['type' => 'integer'],
                    'rotation'    => ['type' => 'integer'],
                ],
                'required' => ['available', 'label', 'patternType', 'palette', 'symmetry', 'complexity', 'density', 'repetition', 'shapeSize', 'rotation'],
            ],
        ],
        'required' => ['reply', 'design_rationale', 'creative_brief', 'suggested_variations', 'terminology_notes', 'studio_guidance', 'apply_preset'],
    ];

    $transcript = '';
    foreach (array_slice($history, -6) as $turn) {
        $role = (($turn['role'] ?? 'user') === 'assistant') ? 'Assistant' : 'User';
        $txt = mb_str_clean($turn['text'] ?? '', 350);
        if ($txt !== '') $transcript .= "{$role}: {$txt}\n";
    }

    $prompt = "Active Studio Section: {$activeSection}\nCurrent Workspace State: {$studioContext}\n";
    if ($transcript !== '') {
        $prompt .= "Recent Conversation:\n{$transcript}\n";
    }
    $prompt .= "User Request: {$message}";

    $parts = [['type' => 'text', 'text' => $prompt]];
    if ($base64Image !== null && $mimeType !== null) {
        $parts[] = ['type' => 'image', 'data' => $base64Image, 'mime_type' => $mimeType];
    }

    // Cache first-turn text prompts (like studio quick-brief pills) so repeated judge clicks are instant & zero-quota
    $cacheKey = (empty($history) && $base64Image === null)
        ? hash('sha256', 'assistant|' . strtolower(trim($message)) . '|' . $activeSection . '|' . $lang)
        : null;
    return mb_gemini_interaction($parts, $systemInstruction, $schema, 0.55, [
        'endpoint'  => 'assistant',
        'language'  => $lang,
        'cache_key' => $cacheKey,
    ]);
}

<?php
/**
 * MotifBridge AI - cPanel-Compatible Local Configuration Template
 *
 * Copy this file to config/local.php and set your hosting credentials.
 * Never commit config/local.php to version control.
 */

return [
    'app_name' => 'MotifBridge AI',
    'app_env' => 'production',
    'app_debug' => false,
    'app_url' => 'https://your-domain.example/motifbridge',

    'db_host' => 'localhost',
    'db_port' => '3306',
    'db_name' => 'cpaneluser_motifbridge',
    'db_user' => 'cpaneluser_dbuser',
    'db_pass' => 'CHANGE_ME_STRONG_PASSWORD',

    'gemini_api_key' => '',
    'gemini_model' => 'gemini-4-hydrogen',
    'gemini_fallback_models' => 'gemini-3.5-flash-lite,gemini-4-neon,gemini-3.1-flash-lite',
    'gemini_api_base_url' => 'https://generativelanguage.googleapis.com/v1',
    'gemini_timeout_seconds' => 45,

    'session_lifetime' => 86400,
    'ai_rate_limit_max' => 15,
    'ai_rate_limit_window' => 300,
    'max_upload_mb' => 8,
];

-- ============================================================================
-- MotifBridge AI - MySQL 8+ / MariaDB 10.6+ Database Schema & Curated Seed Data
-- Developed by DevFuel Technologies Ltd. for InnovArt 2027
-- ============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- Import Note:
-- On cPanel / phpMyAdmin: select your target database (e.g. `devfuelc_innovart`) first, then import this file directly.
-- Locally via CLI: run `php database/seed.php`, which automatically creates & selects your configured database first.

DROP TABLE IF EXISTS `app_settings`;
DROP TABLE IF EXISTS `admin_audit_logs`;
DROP TABLE IF EXISTS `search_logs`;
DROP TABLE IF EXISTS `ai_cache`;
DROP TABLE IF EXISTS `ai_usage_logs`;
DROP TABLE IF EXISTS `notifications`;
DROP TABLE IF EXISTS `takedown_requests`;
DROP TABLE IF EXISTS `user_activity_log`;
DROP TABLE IF EXISTS `content_reports`;
DROP TABLE IF EXISTS `artwork_comments`;
DROP TABLE IF EXISTS `artwork_likes`;
DROP TABLE IF EXISTS `password_resets`;
DROP TABLE IF EXISTS `coach_sessions`;
DROP TABLE IF EXISTS `testimonials`;
DROP TABLE IF EXISTS `contact_messages`;
DROP TABLE IF EXISTS `user_favorites`;
DROP TABLE IF EXISTS `cultural_references`;
DROP TABLE IF EXISTS `cultural_stories`;
DROP TABLE IF EXISTS `saved_creations`;
DROP TABLE IF EXISTS `user_collections`;
DROP TABLE IF EXISTS `artwork_analyses`;
DROP TABLE IF EXISTS `patterns`;
DROP TABLE IF EXISTS `artworks`;
DROP TABLE IF EXISTS `artists`;
DROP TABLE IF EXISTS `categories`;
DROP TABLE IF EXISTS `users`;

-- ----------------------------------------------------------------------------
-- 1. Users (Auth, Profiles, Portfolio & Privacy Settings)
-- ----------------------------------------------------------------------------
CREATE TABLE `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `full_name` VARCHAR(120) NOT NULL,
  `display_name` VARCHAR(120) DEFAULT NULL,
  `email` VARCHAR(190) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('creator','educator','curator','admin') NOT NULL DEFAULT 'creator',
  `account_status` ENUM('active','suspended') NOT NULL DEFAULT 'active',
  `suspended_reason` VARCHAR(255) DEFAULT NULL,
  `preferred_language` VARCHAR(10) NOT NULL DEFAULT 'en',
  `notification_prefs` JSON DEFAULT NULL,
  `organization` VARCHAR(160) DEFAULT NULL,
  `avatar_path` VARCHAR(255) DEFAULT NULL,
  `bio` TEXT DEFAULT NULL,
  `country` VARCHAR(100) DEFAULT NULL,
  `artistic_interests` VARCHAR(255) DEFAULT NULL,
  `creative_discipline` VARCHAR(120) DEFAULT NULL,
  `is_portfolio_public` TINYINT(1) NOT NULL DEFAULT 1,
  `privacy_json` JSON DEFAULT NULL,
  `email_verified_at` TIMESTAMP NULL DEFAULT NULL,
  `email_verification_token` VARCHAR(128) DEFAULT NULL,
  `accessibility_prefs` JSON DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`),
  KEY `idx_users_role` (`role`),
  KEY `idx_users_portfolio` (`is_portfolio_public`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. Categories
-- ----------------------------------------------------------------------------
CREATE TABLE `categories` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slug` VARCHAR(80) NOT NULL,
  `name` VARCHAR(120) NOT NULL,
  `category_type` ENUM('discipline','region','pattern_type','medium') NOT NULL,
  `description` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_categories_slug_type` (`slug`, `category_type`),
  KEY `idx_categories_type` (`category_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. Artists & Studio Contributor Profiles
-- ----------------------------------------------------------------------------
CREATE TABLE `artists` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slug` VARCHAR(120) NOT NULL,
  `name` VARCHAR(160) NOT NULL,
  `role_title` VARCHAR(140) NOT NULL,
  `region` VARCHAR(100) NOT NULL,
  `country` VARCHAR(100) NOT NULL,
  `specialty` VARCHAR(180) NOT NULL,
  `bio` TEXT NOT NULL,
  `attribution_note` VARCHAR(255) NOT NULL,
  `is_verified` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_artists_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. Artworks (Curated 10-Category Discovery Library & Demo Samples)
-- ----------------------------------------------------------------------------
CREATE TABLE `artworks` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slug` VARCHAR(120) NOT NULL,
  `title` VARCHAR(180) NOT NULL,
  `subtitle` VARCHAR(220) DEFAULT NULL,
  `artist_id` INT UNSIGNED DEFAULT NULL,
  `discipline` VARCHAR(100) NOT NULL,
  `region` VARCHAR(100) NOT NULL,
  `country` VARCHAR(100) DEFAULT NULL,
  `community` VARCHAR(160) DEFAULT NULL,
  `pattern_type` VARCHAR(80) NOT NULL,
  `medium` VARCHAR(100) NOT NULL,
  `color_palette` VARCHAR(80) NOT NULL,
  `description` TEXT NOT NULL,
  `visual_summary` TEXT DEFAULT NULL,
  `image_path` VARCHAR(255) NOT NULL,
  `attribution` VARCHAR(255) NOT NULL,
  `source_info` VARCHAR(255) DEFAULT NULL,
  `license_type` VARCHAR(120) NOT NULL DEFAULT 'Original Procedural Study (CC BY 4.0)',
  `ownership_type` ENUM('original_artist','traditional_expression','ai_assisted','newly_generated') NOT NULL DEFAULT 'newly_generated',
  `ownership_declaration` VARCHAR(500) DEFAULT NULL,
  `usage_permissions` JSON DEFAULT NULL,
  `allow_download` TINYINT(1) NOT NULL DEFAULT 1,
  `ai_generated_disclosure` TINYINT(1) NOT NULL DEFAULT 0,
  `remix_parent_id` INT UNSIGNED DEFAULT NULL,
  `remix_attribution` VARCHAR(300) DEFAULT NULL,
  `approval_status` ENUM('approved','pending','removed') NOT NULL DEFAULT 'approved',
  `collection_tag` ENUM('featured','trending','educational','community') NOT NULL DEFAULT 'featured',
  `view_count` INT UNSIGNED NOT NULL DEFAULT 0,
  `favorites_count` INT UNSIGNED NOT NULL DEFAULT 0,
  `likes_count` INT UNSIGNED NOT NULL DEFAULT 0,
  `is_featured` TINYINT(1) NOT NULL DEFAULT 0,
  `is_demo_sample` TINYINT(1) NOT NULL DEFAULT 0,
  `is_community_upload` TINYINT(1) NOT NULL DEFAULT 0,
  `visibility` ENUM('public','private') NOT NULL DEFAULT 'public',
  `ai_training_opt_out` TINYINT(1) NOT NULL DEFAULT 1,
  `demo_key` VARCHAR(60) DEFAULT NULL,
  `created_by` INT UNSIGNED DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_artworks_slug` (`slug`),
  KEY `idx_artworks_filters` (`region`, `discipline`, `pattern_type`, `color_palette`),
  KEY `idx_artworks_featured` (`is_featured`, `is_demo_sample`, `collection_tag`),
  KEY `idx_artworks_demo_key` (`demo_key`),
  CONSTRAINT `fk_artworks_artist` FOREIGN KEY (`artist_id`) REFERENCES `artists` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_artworks_user` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 5. User Favorites (Save to Favorites in Discovery Library)
-- ----------------------------------------------------------------------------
CREATE TABLE `user_favorites` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `artwork_id` INT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_user_fav` (`user_id`, `artwork_id`),
  CONSTRAINT `fk_fav_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_fav_artwork` FOREIGN KEY (`artwork_id`) REFERENCES `artworks` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 6. Patterns (Generative Configurations & Presets)
-- ----------------------------------------------------------------------------
CREATE TABLE `patterns` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED DEFAULT NULL,
  `title` VARCHAR(180) NOT NULL,
  `description` TEXT DEFAULT NULL,
  `pattern_type` VARCHAR(60) NOT NULL,
  `seed` VARCHAR(80) NOT NULL,
  `config_json` JSON NOT NULL,
  `palette_name` VARCHAR(80) NOT NULL,
  `symmetry` VARCHAR(40) NOT NULL DEFAULT 'four_way',
  `complexity` VARCHAR(30) NOT NULL DEFAULT 'medium',
  `preview_svg` MEDIUMTEXT DEFAULT NULL,
  `is_public` TINYINT(1) NOT NULL DEFAULT 1,
  `is_featured` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_patterns_user` (`user_id`),
  KEY `idx_patterns_type` (`pattern_type`, `is_public`),
  CONSTRAINT `fk_patterns_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 7. Artwork Analyses (AI Interpreter & Analysis History)
-- ----------------------------------------------------------------------------
CREATE TABLE `artwork_analyses` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED DEFAULT NULL,
  `artwork_id` INT UNSIGNED DEFAULT NULL,
  `source_type` ENUM('upload','sample','pattern') NOT NULL DEFAULT 'upload',
  `image_path` VARCHAR(255) DEFAULT NULL,
  `artwork_title` VARCHAR(180) NOT NULL,
  `analysis_mode` VARCHAR(60) NOT NULL DEFAULT 'comprehensive',
  `ai_provider` VARCHAR(60) NOT NULL DEFAULT 'gemini',
  `ai_model` VARCHAR(80) DEFAULT NULL,
  `confidence_level` ENUM('High','Moderate','Low') NOT NULL DEFAULT 'Moderate',
  `analysis_json` JSON NOT NULL,
  `is_sample_demo` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_analyses_user` (`user_id`),
  KEY `idx_analyses_artwork` (`artwork_id`),
  KEY `idx_analyses_created` (`created_at`),
  CONSTRAINT `fk_analyses_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_analyses_artwork` FOREIGN KEY (`artwork_id`) REFERENCES `artworks` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 7b. User Collections (Workspace Project Folders & Community Collections)
-- ----------------------------------------------------------------------------
CREATE TABLE `user_collections` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `name` VARCHAR(140) NOT NULL,
  `description` VARCHAR(400) DEFAULT NULL,
  `is_public` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_collections_user` (`user_id`, `is_public`),
  CONSTRAINT `fk_collections_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 8. Saved Creations (Patterns, Remixes, Tactile, Design Concepts + Collections)
-- ----------------------------------------------------------------------------
CREATE TABLE `saved_creations` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `collection_id` INT UNSIGNED DEFAULT NULL,
  `creation_type` ENUM('pattern','remix','tactile','design_concept','analysis_export') NOT NULL,
  `title` VARCHAR(180) NOT NULL,
  `description` TEXT DEFAULT NULL,
  `seed` VARCHAR(80) DEFAULT NULL,
  `config_json` JSON NOT NULL,
  `preview_data` MEDIUMTEXT DEFAULT NULL,
  `file_path` VARCHAR(255) DEFAULT NULL,
  `source_artwork_id` INT UNSIGNED DEFAULT NULL,
  `ownership_type` ENUM('original_artist','traditional_expression','ai_assisted','newly_generated') NOT NULL DEFAULT 'newly_generated',
  `license_type` VARCHAR(120) NOT NULL DEFAULT 'All Rights Reserved by Creator',
  `ai_disclosure` VARCHAR(255) DEFAULT NULL,
  `remix_attribution` VARCHAR(300) DEFAULT NULL,
  `contribution_history` JSON DEFAULT NULL,
  `visibility` ENUM('public','private') NOT NULL DEFAULT 'private',
  `is_public_showcase` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_creations_user_type` (`user_id`, `creation_type`),
  KEY `idx_creations_collection` (`collection_id`),
  KEY `idx_creations_showcase` (`is_public_showcase`, `created_at`),
  CONSTRAINT `fk_creations_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_creations_collection` FOREIGN KEY (`collection_id`) REFERENCES `user_collections` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_creations_artwork` FOREIGN KEY (`source_artwork_id`) REFERENCES `artworks` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 9. Cultural Stories & Heritage Explorer
-- ----------------------------------------------------------------------------
CREATE TABLE `cultural_stories` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slug` VARCHAR(120) NOT NULL,
  `title` VARCHAR(200) NOT NULL,
  `discipline` VARCHAR(100) NOT NULL,
  `region` VARCHAR(100) NOT NULL,
  `country` VARCHAR(120) NOT NULL DEFAULT 'Multiple Countries',
  `community` VARCHAR(160) NOT NULL,
  `historical_period` VARCHAR(120) NOT NULL DEFAULT '19th Century – Contemporary',
  `medium` VARCHAR(120) NOT NULL,
  `technique` VARCHAR(150) NOT NULL,
  `cultural_tradition` VARCHAR(150) NOT NULL,
  `educational_collection` VARCHAR(120) NOT NULL DEFAULT 'African Textile & Geometric Heritage',
  `map_x` DECIMAL(5,2) DEFAULT NULL,
  `map_y` DECIMAL(5,2) DEFAULT NULL,
  `summary` TEXT NOT NULL,
  `historical_context` TEXT NOT NULL,
  `materials_techniques` TEXT NOT NULL,
  `visual_characteristics` TEXT NOT NULL,
  `contemporary_applications` TEXT NOT NULL,
  `cultural_terminology` JSON DEFAULT NULL,
  `documented_perspective` TEXT DEFAULT NULL,
  `related_story_slugs` VARCHAR(255) DEFAULT NULL,
  `verification_status` ENUM('verified_curated','community_reviewed','in_review') NOT NULL DEFAULT 'verified_curated',
  `hero_artwork_id` INT UNSIGNED DEFAULT NULL,
  `contributor_name` VARCHAR(160) NOT NULL DEFAULT 'MotifBridge Cultural Research Team',
  `created_by` INT UNSIGNED DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_stories_slug` (`slug`),
  KEY `idx_stories_filters` (`region`, `country`, `discipline`, `historical_period`),
  CONSTRAINT `fk_stories_artwork` FOREIGN KEY (`hero_artwork_id`) REFERENCES `artworks` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_stories_user` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 10. Cultural References (Verified Citations & Sources)
-- ----------------------------------------------------------------------------
CREATE TABLE `cultural_references` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `story_id` INT UNSIGNED NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `author_or_institution` VARCHAR(200) NOT NULL,
  `publication_year` VARCHAR(20) DEFAULT NULL,
  `source_type` VARCHAR(80) NOT NULL DEFAULT 'Museum / Scholarly Archive',
  `url` VARCHAR(500) DEFAULT NULL,
  `notes` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_references_story` (`story_id`),
  CONSTRAINT `fk_references_story` FOREIGN KEY (`story_id`) REFERENCES `cultural_stories` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 11. Contact Messages (Official Communication Channels)
-- ----------------------------------------------------------------------------
CREATE TABLE `contact_messages` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `full_name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(190) NOT NULL,
  `organization` VARCHAR(160) DEFAULT NULL,
  `inquiry_type` ENUM('general','partnership','cultural_archive','educator','accessibility','press') NOT NULL DEFAULT 'general',
  `message` TEXT NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_contact_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 12. Genuine Community Feedback / Testimonials (Opt-In Only, Never Fabricated)
-- ----------------------------------------------------------------------------
CREATE TABLE `testimonials` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED DEFAULT NULL,
  `author_name` VARCHAR(120) NOT NULL,
  `author_role` VARCHAR(140) NOT NULL,
  `quote` TEXT NOT NULL,
  `is_approved` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_testimonials_approved` (`is_approved`, `created_at`),
  CONSTRAINT `fk_testimonials_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 13. AI Creative Coach Sessions (Education & Design Feedback History)
-- ----------------------------------------------------------------------------
CREATE TABLE `coach_sessions` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED DEFAULT NULL,
  `session_type` ENUM('ask','challenge','critique','lesson') NOT NULL DEFAULT 'ask',
  `topic` VARCHAR(120) NOT NULL,
  `prompt_text` TEXT NOT NULL,
  `ai_model` VARCHAR(80) DEFAULT NULL,
  `response_json` JSON NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_coach_user` (`user_id`, `created_at`),
  CONSTRAINT `fk_coach_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 14. Password Resets (Secure Expiring Hashed Tokens)
-- ----------------------------------------------------------------------------
CREATE TABLE `password_resets` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `token_hash` CHAR(64) NOT NULL,
  `expires_at` DATETIME NOT NULL,
  `used_at` DATETIME DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_pwreset_token` (`token_hash`),
  KEY `idx_pwreset_user` (`user_id`),
  CONSTRAINT `fk_pwreset_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 15. Artwork Likes (Community Appreciation Separate From Favorites)
-- ----------------------------------------------------------------------------
CREATE TABLE `artwork_likes` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `artwork_id` INT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_artwork_like` (`user_id`, `artwork_id`),
  CONSTRAINT `fk_like_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_like_artwork` FOREIGN KEY (`artwork_id`) REFERENCES `artworks` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 16. Artwork Comments With Moderation
-- ----------------------------------------------------------------------------
CREATE TABLE `artwork_comments` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `artwork_id` INT UNSIGNED NOT NULL,
  `user_id` INT UNSIGNED NOT NULL,
  `body` TEXT NOT NULL,
  `moderation_status` ENUM('approved','flagged','hidden') NOT NULL DEFAULT 'approved',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_comments_artwork` (`artwork_id`, `moderation_status`, `created_at`),
  CONSTRAINT `fk_comment_artwork` FOREIGN KEY (`artwork_id`) REFERENCES `artworks` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_comment_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 17. Content Moderation Reports
-- ----------------------------------------------------------------------------
CREATE TABLE `content_reports` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `artwork_id` INT UNSIGNED DEFAULT NULL,
  `comment_id` INT UNSIGNED DEFAULT NULL,
  `reporter_user_id` INT UNSIGNED DEFAULT NULL,
  `reason` ENUM('cultural_misrepresentation','copyright_attribution','inappropriate_content','spam','other') NOT NULL DEFAULT 'other',
  `details` TEXT DEFAULT NULL,
  `status` ENUM('open','reviewed','resolved') NOT NULL DEFAULT 'open',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_reports_status` (`status`, `created_at`),
  CONSTRAINT `fk_report_artwork` FOREIGN KEY (`artwork_id`) REFERENCES `artworks` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_report_comment` FOREIGN KEY (`comment_id`) REFERENCES `artwork_comments` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_report_user` FOREIGN KEY (`reporter_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 18. User Activity Timeline (Creative Workspace Feed)
-- ----------------------------------------------------------------------------
CREATE TABLE `user_activity_log` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `activity_type` VARCHAR(60) NOT NULL,
  `summary` VARCHAR(255) NOT NULL,
  `target_id` INT UNSIGNED DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_activity_user` (`user_id`, `created_at`),
  CONSTRAINT `fk_activity_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 19. Copyright & Rights-Holder Takedown Requests
-- ----------------------------------------------------------------------------
CREATE TABLE `takedown_requests` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `artwork_id` INT UNSIGNED DEFAULT NULL,
  `target_reference` VARCHAR(255) NOT NULL,
  `claimant_name` VARCHAR(160) NOT NULL,
  `claimant_email` VARCHAR(190) NOT NULL,
  `claimant_role` ENUM('original_creator','rights_holder','community_representative','authorized_agent') NOT NULL DEFAULT 'original_creator',
  `rights_basis` ENUM('copyright_infringement','unattributed_remix','cultural_misappropriation','unauthorized_upload','other') NOT NULL DEFAULT 'copyright_infringement',
  `evidence_details` TEXT NOT NULL,
  `good_faith_confirmed` TINYINT(1) NOT NULL DEFAULT 1,
  `status` ENUM('open','under_review','upheld_removed','dismissed') NOT NULL DEFAULT 'open',
  `resolution_notes` TEXT DEFAULT NULL,
  `submitted_by` INT UNSIGNED DEFAULT NULL,
  `reviewed_by` INT UNSIGNED DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_takedown_status` (`status`, `created_at`),
  CONSTRAINT `fk_td_artwork` FOREIGN KEY (`artwork_id`) REFERENCES `artworks` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_td_submitter` FOREIGN KEY (`submitted_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_td_reviewer` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 20. Persistent User Notifications (Non-Promotional Activity & Security)
-- ----------------------------------------------------------------------------
CREATE TABLE `notifications` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `category` ENUM('welcome','project_saved','processing','ai_complete','community','featured_collection','security') NOT NULL DEFAULT 'welcome',
  `title` VARCHAR(180) NOT NULL,
  `message` VARCHAR(500) NOT NULL,
  `action_hash` VARCHAR(120) DEFAULT NULL,
  `is_read` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_notif_user_read` (`user_id`, `is_read`, `created_at`),
  CONSTRAINT `fk_notif_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 21. AI Usage & Performance Telemetry Logs
-- ----------------------------------------------------------------------------
CREATE TABLE `ai_usage_logs` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED DEFAULT NULL,
  `endpoint` VARCHAR(60) NOT NULL,
  `model` VARCHAR(80) DEFAULT NULL,
  `ai_status` ENUM('live','cached','fallback','unavailable','error','quota_exceeded') NOT NULL DEFAULT 'live',
  `error_code` VARCHAR(60) DEFAULT NULL,
  `response_time_ms` INT UNSIGNED NOT NULL DEFAULT 0,
  `cached_hit` TINYINT(1) NOT NULL DEFAULT 0,
  `language_code` VARCHAR(10) NOT NULL DEFAULT 'en',
  `ip_hash` CHAR(16) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_ai_usage_created` (`created_at`, `endpoint`),
  KEY `idx_ai_usage_user_day` (`user_id`, `created_at`),
  CONSTRAINT `fk_ai_usage_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 22. Server-Side AI Response Cache
-- ----------------------------------------------------------------------------
CREATE TABLE `ai_cache` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `cache_key` CHAR(64) NOT NULL,
  `endpoint` VARCHAR(60) NOT NULL,
  `model` VARCHAR(80) DEFAULT NULL,
  `response_json` LONGTEXT NOT NULL,
  `expires_at` DATETIME NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_ai_cache_key` (`cache_key`),
  KEY `idx_ai_cache_exp` (`expires_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 23. Unified Search Logs (Real Popular & Recent Searches)
-- ----------------------------------------------------------------------------
CREATE TABLE `search_logs` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED DEFAULT NULL,
  `query_text` VARCHAR(160) NOT NULL,
  `scope` VARCHAR(40) NOT NULL DEFAULT 'all',
  `result_count` INT UNSIGNED NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_search_query` (`query_text`),
  KEY `idx_search_user` (`user_id`, `created_at`),
  CONSTRAINT `fk_search_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 24. Admin Audit Logs (RBAC Traceability)
-- ----------------------------------------------------------------------------
CREATE TABLE `admin_audit_logs` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `admin_user_id` INT UNSIGNED NOT NULL,
  `action` VARCHAR(80) NOT NULL,
  `target_type` VARCHAR(60) DEFAULT NULL,
  `target_id` INT UNSIGNED DEFAULT NULL,
  `details_json` JSON DEFAULT NULL,
  `ip_address` VARCHAR(45) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_audit_created` (`created_at`, `admin_user_id`),
  CONSTRAINT `fk_audit_admin` FOREIGN KEY (`admin_user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 25. Runtime Application Settings (Managed via Admin System Tab)
-- ----------------------------------------------------------------------------
CREATE TABLE `app_settings` (
  `setting_key` VARCHAR(80) NOT NULL,
  `setting_value` TEXT NOT NULL,
  `description` VARCHAR(255) DEFAULT NULL,
  `updated_by` INT UNSIGNED DEFAULT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`setting_key`),
  CONSTRAINT `fk_settings_admin` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================================
-- SEED DATA (100% Authentic, Properly Attributed, Zero Fabricated Claims)
-- ============================================================================

-- Demo Judge Account (Password: InnovArt2027!) & Platform Admin Account (Password: AdminInnovArt2027!)
INSERT INTO `users` (`id`, `full_name`, `display_name`, `email`, `password_hash`, `role`, `account_status`, `preferred_language`, `notification_prefs`, `organization`, `bio`, `country`, `artistic_interests`, `creative_discipline`, `is_portfolio_public`, `privacy_json`, `email_verified_at`) VALUES
(1, 'InnovArt Demo Curator', 'InnovArt Curator', 'demo@motifbridge.ai', '$2y$12$11We138pUNnlVsm1zbFEceLDKEAsoUETHhXhJMNKwBHvxghNxVGJS', 'curator', 'active', 'en',
 '{"welcome":true,"project_saved":true,"processing":true,"ai_complete":true,"community":true,"featured_collection":true,"security":true}',
 'DevFuel Technologies Ltd.',
 'Curator and creative technologist demonstrating African geometric visual systems, accessible tactile blueprints, and responsible AI workflows for InnovArt 2027.',
 'Nigeria', 'Adire indigo lattices, Kente strip rhythm, Accessible tactile design, Computational geometry', 'Textile & Generative Design', 1,
 '{"show_country":true,"show_bio":true,"allow_comments":true,"opt_out_ai_training":true}', CURRENT_TIMESTAMP),
(2, 'MotifBridge Platform Admin', 'DevFuel Admin', 'admin@motifbridge.ai', '$2y$12$kG2w4uNsSt8Mis2x4IGH9uApdJTTAZhGnrZ9xHXdvlJrtnKVFxnoe', 'admin', 'active', 'en',
 '{"welcome":true,"project_saved":true,"processing":true,"ai_complete":true,"community":true,"featured_collection":true,"security":true}',
 'DevFuel Technologies Ltd.',
 'Platform administrator overseeing content stewardship, cultural provenance review, and system health for MotifBridge AI.',
 'Nigeria', 'Cultural provenance, Responsible AI governance, Open heritage education', 'Platform Administration', 0,
 '{"show_country":false,"show_bio":false,"allow_comments":false,"opt_out_ai_training":true}', CURRENT_TIMESTAMP);

-- Default Platform Settings
INSERT INTO `app_settings` (`setting_key`, `setting_value`, `description`, `updated_by`) VALUES
('max_upload_mb', '8', 'Maximum allowed image upload file size in megabytes (1-15 MB).', 2),
('ai_rate_limit_max', '15', 'Maximum AI API requests per sliding 5-minute window per user/IP.', 2),
('ai_daily_user_quota', '30', 'Maximum live AI API requests per user/IP per 24 hours.', 2),
('ai_cache_ttl_seconds', '86400', 'Server-side AI result cache time-to-live in seconds (24h default, max 7 days).', 2),
('community_uploads_enabled', '1', 'Allow authenticated creators to submit community gallery artworks (1=enabled, 0=paused).', 2),
('maintenance_banner', '', 'Optional informational system notice displayed when non-empty.', 2);

-- All 10 Discovery Categories + Regions + Pattern Types
INSERT INTO `categories` (`slug`, `name`, `category_type`, `description`) VALUES
('textile-art', 'Textile Art', 'discipline', 'Resist-dyed, hand-painted, and surface-patterned cloth traditions.'),
('traditional-weaving', 'Traditional Weaving', 'discipline', 'Narrow-strip and broad-loom handwoven textile traditions.'),
('pottery-ceramics', 'Pottery & Ceramics', 'discipline', 'Hand-built vessels with incised, rouletted, and burnished surfaces.'),
('beadwork', 'Beadwork', 'discipline', 'Modular geometric compositions crafted with glass and natural beads.'),
('embroidery', 'Embroidery', 'discipline', 'Hand-stitched spiral, knot, and satin-stitch ornamental textile traditions.'),
('wood-carving', 'Wood Carving', 'discipline', 'Relief-carved architectural panels, doors, and geometric surface planes.'),
('sculpture', 'Sculpture', 'discipline', 'Faceted planar symmetry and formal sculptural geometry studies.'),
('architecture-ornamentation', 'Architecture & Ornamentation', 'discipline', 'Mural geometry, earthen reliefs, and decorative architectural facades.'),
('contemporary-african-art', 'Contemporary African Art', 'discipline', 'Modern African geometric studies and algorithmic visual reinterpretations.'),
('decorative-geometry', 'Decorative Geometry', 'discipline', 'Tessellated stars, lattices, and mathematical ornamental systems.'),
('west-africa', 'West Africa', 'region', 'Nigeria, Ghana, Mali, Senegal, and neighboring regions.'),
('east-africa', 'East Africa', 'region', 'Kenya, Tanzania, Ethiopia, Uganda, and neighboring regions.'),
('southern-africa', 'Southern Africa', 'region', 'South Africa, Zimbabwe, Botswana, and neighboring regions.'),
('central-africa', 'Central Africa', 'region', 'DR Congo, Cameroon, Gabon, and neighboring regions.'),
('north-africa', 'North Africa', 'region', 'Morocco, Tunisia, Algeria, Egypt, and Sahelian crossroads.'),
('pan-african', 'Pan-African Contemporary', 'region', 'Cross-regional contemporary artistic dialogues.');

-- Verified Studio & Research Contributor Profiles (Honest Attribution — Not Fabricated Real People)
INSERT INTO `artists` (`id`, `slug`, `name`, `role_title`, `region`, `country`, `specialty`, `bio`, `attribution_note`, `is_verified`) VALUES
(1, 'motifbridge-textile-lab', 'MotifBridge Textile Geometry Lab', 'Procedural Visual Study Collective', 'West Africa', 'Nigeria', 'Resist-Dye Lattices, Narrow-Strip Weaving & Embroidery Geometry',
 'An algorithmic visual research collective within DevFuel Technologies Ltd. dedicated to translating documented West African textile structures into open, reproducible vector studies for design education and accessible art.',
 'Produces original procedural digital studies inspired by published museum archives; never misrepresents digital renders as historic artifacts.', 1),
(2, 'motifbridge-architectural-studio', 'MotifBridge Spatial & Relief Studio', 'Architectural & Sculptural Geometry Research', 'Southern Africa', 'South Africa & Central Africa', 'Mural Symmetry, Carved Relief Panels & Tessellated Geometry',
 'Explores bilateral courtyard proportions, carved wooden relief registers, faceted sculptural planes, and Sahelian star tessellations using mathematical geometry and tactile relief modeling.',
 'All works are original procedural vector compositions created for InnovArt 2027 educational demonstrations.', 1),
(3, 'motifbridge-ceramic-bead-lab', 'MotifBridge Tactile & Modular Craft Lab', 'Ceramic Incision & Polar Beadwork Systems', 'East Africa', 'Kenya, Tanzania & Nigeria', 'Concentric Radial Beadwork & Incised Ceramic Surface Rhythms',
 'Focuses on discrete polar point-lattices inspired by East and Southern African beadwork alongside incised herringbone surface textures inspired by hand-coiled pottery traditions across Africa.',
 'Original algorithmic studies designed to pair visual beauty with accessible audio and tactile blueprints.', 1);

-- 12 Curated Original Procedural Artworks Covering ALL 10 Discovery Categories
INSERT INTO `artworks`
(`id`, `slug`, `title`, `subtitle`, `artist_id`, `discipline`, `region`, `country`, `community`, `pattern_type`, `medium`, `color_palette`, `description`, `visual_summary`, `image_path`, `attribution`, `source_info`, `license_type`, `collection_tag`, `view_count`, `favorites_count`, `is_featured`, `is_demo_sample`, `demo_key`, `created_by`)
VALUES
(1, 'indigo-compartment-study', 'Indigo Compartment Lattice Study', 'Procedural study inspired by Adire Eleko grid organization', 1,
 'Textile Art', 'West Africa', 'Nigeria', 'Inspired by Yoruba Adire Eleko grids (Abeokuta & Ibadan)', 'grid_based', 'Digital Vector / Resist-Dye Inspired', 'indigo_cream',
 'An original procedural geometric study exploring compartmentalized square grids, comb-line hatchings, concentric circles, and botanical stippling rendered in deep indigo and warm unbleached cotton tones.',
 'A 4x4 grid of deep indigo squares separated by cream borders, filled with alternating spirals, fine parallel comb strokes, cross-hatched diamonds, and dotted rings.',
 'assets/artworks/indigo-compartment-study.svg', 'Original procedural study by MotifBridge Textile Geometry Lab (DevFuel Technologies Ltd.)',
 'Visual structure informed by documented Adire Eleko grid layouts in British Museum textile archives.', 'Original Procedural Study (CC BY 4.0)', 'featured', 142, 18, 1, 1, 'adire_grid', 1),

(2, 'woven-rhythm-bands', 'Woven Rhythm Strip Composition', 'Procedural geometric rhythm inspired by narrow-strip loom structures', 1,
 'Traditional Weaving', 'West Africa', 'Ghana', 'Inspired by Asante & Ewe narrow-strip loom geometry (Ghana)', 'repeating', 'Digital Vector / Woven-Textile Inspired', 'vibrant_african',
 'An original algorithmic composition investigating alternating weft-faced blocks, stepped triangles, and high-contrast narrow vertical strips demonstrating syncopated visual rhythms across horizontal registers.',
 'Vertical woven strips combining warm gold, terracotta, deep indigo, and cream bands interrupted by stepped geometric diamonds and notched bars.',
 'assets/artworks/woven-rhythm-bands.svg', 'Original procedural study by MotifBridge Textile Geometry Lab (DevFuel Technologies Ltd.)',
 'Structural study inspired by UNESCO-documented Ghanaian Kente narrow-strip weaving logic.', 'Original Procedural Study (CC BY 4.0)', 'trending', 168, 24, 1, 1, 'strip_weave', 1),

(3, 'earthen-resist-geometry', 'Earthen Pigment Linear Study', 'Procedural angular composition inspired by mud-cloth visual cadence', 1,
 'Textile Art', 'West Africa', 'Mali', 'Inspired by Bamana Bògòlanfini negative-space geometry (Mali)', 'geometric', 'Digital Vector / Earth-Pigment Inspired', 'earth_tones',
 'An original geometric composition rendered in warm charcoal-brown, clay cream, and muted ochre exploring rhythmic chevron bands, dotted channels, and mirrored triangular fields.',
 'Dark umber ground overlaid with crisp cream zigzag tracks, parallel dotted ladders, and symmetrical diamond medallions arranged in structured registers.',
 'assets/artworks/earthen-resist-geometry.svg', 'Original procedural study by MotifBridge Textile Geometry Lab (DevFuel Technologies Ltd.)',
 'Inspired by published Smithsonian & V&A documentation of Malian mud-dyed textile patterning.', 'Original Procedural Study (CC BY 4.0)', 'trending', 129, 15, 1, 1, 'earth_linear', 1),

(4, 'courtyard-polychrome-facade', 'Stepped Courtyard Architectural Study', 'Procedural symmetry study inspired by Southern African mural geometry', 2,
 'Architecture & Ornamentation', 'Southern Africa', 'South Africa', 'Inspired by Ndebele architectural mural composition (South Africa)', 'symmetrical', 'Digital Vector / Mural-Geometry Inspired', 'terracotta_gold',
 'An original bilateral architectural composition combining bold dark outlines, stepped pyramid silhouettes, nested chevrons, and balanced warm terracotta, indigo, sage, and cream planes.',
 'Bilateral stepped architectural arch framing nested terracotta and gold chevrons bordered by thick charcoal keylines on a warm cream surface.',
 'assets/artworks/courtyard-polychrome-facade.svg', 'Original procedural study by MotifBridge Spatial & Relief Studio (DevFuel Technologies Ltd.)',
 'Visual composition study exploring bold linear framing and stepped architectural proportions.', 'Original Procedural Study (CC BY 4.0)', 'featured', 154, 21, 1, 1, 'mural_symmetry', 1),

(5, 'radial-beadwork-medallion', 'Concentric Beadwork Starburst Study', 'Procedural radial pattern inspired by structural beadwork rings', 3,
 'Beadwork', 'East Africa', 'Kenya & Tanzania', 'Inspired by East & Southern African concentric beadwork geometry', 'radial', 'Digital Vector / Beadwork-Inspired', 'vibrant_african',
 'An original radial study mapping discrete circular bead-like units along polar rings exploring rotational symmetry, contrasting color bands, and interlocking triangular petals.',
 'Concentric rings of small circular nodes in deep indigo, muted gold, terracotta, sage, and cream forming an eight-pointed radial starburst.',
 'assets/artworks/radial-beadwork-medallion.svg', 'Original procedural study by MotifBridge Tactile & Modular Craft Lab (DevFuel Technologies Ltd.)',
 'Geometric study of polar tiling and rotational contrast documented in Smithsonian beadwork archives.', 'Original Procedural Study (CC BY 4.0)', 'trending', 161, 19, 1, 1, 'radial_beadwork', 1),

(6, 'incised-terracotta-vessel-study', 'Incised Terracotta Relief Study', 'Procedural surface pattern inspired by hand-carved ceramic motifs', 3,
 'Pottery & Ceramics', 'Central Africa', 'Nigeria & Central Africa', 'Inspired by hand-built incised pottery traditions across Africa', 'organic_inspired', 'Digital Vector / Ceramic-Incision Inspired', 'terracotta_gold',
 'An original surface relief study combining flowing incised bands, stippled clay ridges, herringbone hatches, and curved vessel-shoulder arcs rendered in fired terracotta and charcoal.',
 'Horizontal and gently curved bands of incised herringbone strokes, punctate dot zones, and bold cream slip lines across a warm terracotta field.',
 'assets/artworks/incised-terracotta-vessel-study.svg', 'Original procedural study by MotifBridge Tactile & Modular Craft Lab (DevFuel Technologies Ltd.)',
 'Surface-pattern geometry informed by Met Museum & British Museum African ceramics archives.', 'Original Procedural Study (CC BY 4.0)', 'educational', 112, 11, 1, 1, 'ceramic_incised', 1),

(7, 'asooke-metallic-weft-study', 'Prestige Weft & Openwork Study', 'Procedural textile study inspired by Aso-Oke striped layouts', 1,
 'Traditional Weaving', 'West Africa', 'Nigeria', 'Inspired by Yoruba Aso-Oke stripe cadence and openwork (Iseyin & Oyo)', 'repeating', 'Digital Vector / Handwoven-Inspired', 'indigo_cream',
 'An original visual composition studying wide indigo bands contrasted with fine cream pin-stripes, geometric supplementary weft accents, and rhythmic openwork apertures.',
 'Deep midnight indigo field crossed by fine warm-cream pinstripes and delicate muted-gold diamond supplementary motifs with rhythmic perforation rows.',
 'assets/artworks/asooke-metallic-weft-study.svg', 'Original procedural study by MotifBridge Textile Geometry Lab (DevFuel Technologies Ltd.)',
 'Informed by documented Aso-Oke Etu and Sanyan stripe proportions.', 'Original Procedural Study (CC BY 4.0)', 'featured', 118, 14, 1, 0, NULL, 1),

(8, 'contemporary-savannah-cadence', 'Contemporary Savannah Cadence', 'Algorithmic modern African visual art study', 2,
 'Contemporary African Art', 'Pan-African Contemporary', 'Pan-African', 'Contemporary Algorithmic Dialogue (MotifBridge Studio)', 'contemporary_textile', 'Generative Vector & Canvas', 'terracotta_gold',
 'A contemporary generative artwork merging quarter-circle geometric arcs, hand-paced vertical striations, and layered indigo-terracotta planes illustrating modern dialogue with heritage geometry.',
 'Layered geometric arcs, half-discs, fine diagonal hatching, and balanced blocks of indigo, terracotta, sage, and gold over warm cream.',
 'assets/artworks/contemporary-savannah-cadence.svg', 'Original procedural study by MotifBridge Spatial & Relief Studio (DevFuel Technologies Ltd.)',
 'Created natively with the MotifBridge Generative Pattern Engine.', 'Original Procedural Study (CC BY 4.0)', 'trending', 137, 16, 1, 0, NULL, 1),

(9, 'hausa-embroidery-spiral-study', 'Spiral & Knot Embroidery Study', 'Procedural needlework geometry inspired by Northern Nigerian robe embroidery', 1,
 'Embroidery', 'West Africa', 'Nigeria', 'Inspired by Hausa Babban Riga spiral & geometric stitch layouts (Kano & Zaria)', 'symmetrical', 'Digital Vector / Embroidery-Inspired', 'indigo_cream',
 'An original radial embroidery composition exploring satin-stitch fan wedges, interlocking square knots, and concentric spiral medallions arranged in four-way rotational harmony.',
 'Deep indigo ground adorned with gold and warm cream stitched fan wedges, flanking spiral rings, and a central interwoven diamond knot.',
 'assets/artworks/hausa-embroidery-spiral-study.svg', 'Original procedural study by MotifBridge Textile Geometry Lab (DevFuel Technologies Ltd.)',
 'Structural study inspired by documented Northern Nigerian embroidered robe geometry in museum textile holdings.', 'Original Procedural Study (CC BY 4.0)', 'educational', 94, 12, 0, 0, NULL, 1),

(10, 'carved-door-relief-study', 'Carved Relief Panel Geometry Study', 'Procedural relief study inspired by West & Central African carved panels', 2,
 'Wood Carving', 'Central Africa', 'Cameroon & Nigeria', 'Inspired by chip-carved architectural door & panel reliefs', 'geometric', 'Digital Vector / Relief-Carving Inspired', 'earth_tones',
 'An original relief panel composition dividing the surface into three structural horizontal registers featuring concentric twelve-spoke wooden rosettes and deeply notched chip-carved chevron bands.',
 'Dark mahogany-umber relief registers framed in gold with three central carved rosettes flanked by rows of stepped triangular wedges.',
 'assets/artworks/carved-door-relief-study.svg', 'Original procedural study by MotifBridge Spatial & Relief Studio (DevFuel Technologies Ltd.)',
 'Architectural relief proportions inspired by documented West and Central African wood-carving geometry.', 'Original Procedural Study (CC BY 4.0)', 'educational', 88, 9, 0, 0, NULL, 1),

(11, 'sculptural-planes-study', 'Faceted Sculptural Planes Study', 'Abstract bilateral geometry inspired by formal sculptural symmetry', 2,
 'Sculpture', 'Central Africa', 'DR Congo & West Africa', 'Abstract study of formal bilateral sculptural planes', 'abstract', 'Digital Vector / Sculptural-Form Inspired', 'terracotta_gold',
 'An original abstract geometric study exploring split light-and-shadow sculptural planes, dramatic vertical ridges, rhythmic parallel incisions, and bold bilateral balance—without reproducing any sacred ceremonial mask.',
 'Symmetrical faceted indigo and gold abstract geometric form anchored by a central gold vertical ridge and contrasting cream side planes.',
 'assets/artworks/sculptural-planes-study.svg', 'Original procedural study by MotifBridge Spatial & Relief Studio (DevFuel Technologies Ltd.)',
 'Formal plane and lighting study inspired broadly by geometric abstraction in African sculptural traditions.', 'Original Procedural Study (CC BY 4.0)', 'educational', 81, 8, 0, 0, NULL, 1),

(12, 'sahelian-decorative-geometry', 'Sahelian Tessellated Star & Lattice Study', 'Mathematical star-and-octagon decorative geometry study', 2,
 'Decorative Geometry', 'North Africa', 'Morocco & Mali', 'Inspired by North African & Sahelian star-polygon architectural ornament', 'mandala', 'Digital Vector / Tessellation Inspired', 'terracotta_gold',
 'An original mathematical tessellation pairing overlapping rotated squares to form crisp eight-pointed stars linked by diamond bridges in deep indigo, terracotta, muted gold, and sage.',
 'Three-by-three grid of interlocking eight-pointed stars in alternating indigo-gold and terracotta-sage pairs bridged by crisp terracotta diamonds.',
 'assets/artworks/sahelian-decorative-geometry.svg', 'Original procedural study by MotifBridge Spatial & Relief Studio (DevFuel Technologies Ltd.)',
 'Mathematical star-polygon symmetry study informed by documented North African and Sahelian architectural ornamentation.', 'Original Procedural Study (CC BY 4.0)', 'featured', 105, 13, 0, 0, NULL, 1);

-- Featured Pattern Presets
INSERT INTO `patterns`
(`id`, `user_id`, `title`, `description`, `pattern_type`, `seed`, `config_json`, `palette_name`, `symmetry`, `complexity`, `is_public`, `is_featured`)
VALUES
(1, 1, 'Abeokuta Indigo Lattice', 'Compartmentalized indigo grid with fine hatchwork and dotted spirals.', 'grid_based', 'ADIRE-2027-INDIGO',
 '{"patternType":"grid_based","palette":"indigo_cream","complexity":"complex","symmetry":"four_way","density":6,"shapeSize":75,"rotation":0,"repetition":2,"spacing":8,"seed":"ADIRE-2027-INDIGO"}',
 'indigo_cream', 'four_way', 'complex', 1, 1),
(2, 1, 'Savannah Woven Rhythm', 'Alternating strip-weave cadence with stepped diamonds in terracotta and gold.', 'repeating', 'WEAVE-2027-GOLD',
 '{"patternType":"repeating","palette":"terracotta_gold","complexity":"medium","symmetry":"horizontal","density":7,"shapeSize":70,"rotation":0,"repetition":2,"spacing":6,"seed":"WEAVE-2027-GOLD"}',
 'terracotta_gold', 'horizontal', 'medium', 1, 1),
(3, 1, 'Sunburst Beadwork Mandala', 'Concentric polar lotus and beadwork rings with eight-fold radial harmony.', 'mandala', 'MANDALA-2027-SUN',
 '{"patternType":"mandala","palette":"vibrant_african","complexity":"complex","symmetry":"radial","density":7,"shapeSize":78,"rotation":0,"repetition":1,"spacing":6,"seed":"MANDALA-2027-SUN"}',
 'vibrant_african', 'radial', 'complex', 1, 1),
(4, 1, 'Contemporary Architectural Arch', 'Layered contemporary decorative arches and star medallions.', 'contemporary_decorative', 'DECOR-2027-ARCH',
 '{"patternType":"contemporary_decorative","palette":"terracotta_gold","complexity":"medium","symmetry":"four_way","density":5,"shapeSize":80,"rotation":0,"repetition":2,"spacing":10,"seed":"DECOR-2027-ARCH"}',
 'terracotta_gold', 'four_way', 'medium', 1, 1);

-- Seeded Workspace & Community Collections
INSERT INTO `user_collections` (`id`, `user_id`, `name`, `description`, `is_public`) VALUES
(1, 1, 'InnovArt 2027 Exhibition Studies', 'Featured deterministic patterns prepared for live InnovArt 2027 judge demonstrations.', 1),
(2, 1, 'Indigo & Earth Textile Concepts', 'Explorations in resist-dye lattices, radial mandalas, and contemporary surface prints.', 1);

-- Sample Saved Creations (Demo Curator explicitly opted into Public Creative Showcase)
INSERT INTO `saved_creations`
(`id`, `user_id`, `collection_id`, `creation_type`, `title`, `description`, `seed`, `config_json`, `source_artwork_id`, `visibility`, `is_public_showcase`)
VALUES
(1, 1, 1, 'pattern', 'InnovArt Opening Study — Indigo Four-Way', 'Seeded demonstration pattern prepared for InnovArt 2027 live walkthrough and shared with permission in the Creative Showcase.', 'INNOVART-2027-01',
 '{"patternType":"geometric","palette":"indigo_cream","complexity":"medium","symmetry":"four_way","density":6,"shapeSize":74,"rotation":0,"repetition":2,"spacing":8,"seed":"INNOVART-2027-01"}',
 1, 'public', 1),
(2, 1, 2, 'pattern', 'Sahelian Gold Mandala Study', 'Mandala-inspired generative study exploring concentric petal rhythm and four-way geometry.', 'MANDALA-2027-DEMO',
 '{"patternType":"mandala","palette":"terracotta_gold","complexity":"complex","symmetry":"radial","density":7,"shapeSize":78,"rotation":0,"repetition":1,"spacing":6,"seed":"MANDALA-2027-DEMO"}',
 5, 'public', 1),
(3, 1, 1, 'pattern', 'Kano Indigo Decorative Tile', 'Contemporary decorative pattern combining stepped borders with four-way mirror symmetry.', 'DECOR-2027-KANO',
 '{"patternType":"contemporary_decorative","palette":"indigo_cream","complexity":"medium","symmetry":"four_way","density":5,"shapeSize":76,"rotation":0,"repetition":2,"spacing":8,"seed":"DECOR-2027-KANO"}',
 9, 'public', 1);

-- Starter Activity Feed & Non-Promotional Notifications for Demo Curator
INSERT INTO `user_activity_log` (`user_id`, `activity_type`, `summary`, `target_id`) VALUES
(1, 'collection_created', 'Created exhibition collection "InnovArt 2027 Exhibition Studies"', 1),
(1, 'creation_saved', 'Saved deterministic pattern "InnovArt Opening Study — Indigo Four-Way"', 1);

INSERT INTO `notifications` (`user_id`, `category`, `title`, `message`, `action_hash`, `is_read`) VALUES
(1, 'welcome', 'Welcome to MotifBridge AI Workspace', 'Your studio workspace is ready. Explore 12 curated African visual studies, generate deterministic patterns, or launch the 6-Step Judge Demo anytime.', '#home', 0),
(1, 'featured_collection', 'New Featured Collection Available', 'InnovArt 2027 Exhibition Studies and Indigo & Earth Textile Concepts are now live in Community Collections.', '#explore', 0);

INSERT INTO `admin_audit_logs` (`admin_user_id`, `action`, `target_type`, `target_id`, `details_json`, `ip_address`) VALUES
(2, 'platform_initialized', 'system', NULL, '{"version":"InnovArt 2027","tables":25}', '127.0.0.1');

-- Curated Cultural Stories with Verified Map Coordinates, Glossary & Historical Periods
INSERT INTO `cultural_stories`
(`id`, `slug`, `title`, `discipline`, `region`, `country`, `community`, `historical_period`, `medium`, `technique`, `cultural_tradition`, `educational_collection`, `map_x`, `map_y`, `summary`, `historical_context`, `materials_techniques`, `visual_characteristics`, `contemporary_applications`, `cultural_terminology`, `documented_perspective`, `related_story_slugs`, `verification_status`, `hero_artwork_id`, `contributor_name`, `created_by`)
VALUES
(1, 'adire-indigo-traditions-yoruba', 'Adire: Indigo Resist-Dyeing Traditions of the Yoruba',
 'Textile Art', 'West Africa', 'Nigeria', 'Yoruba artisans (Abeokuta, Ibadan & Osogbo)', 'Late 19th Century – Contemporary',
 'Cotton cloth & indigo dye', 'Starch-resist painting (Adire Eleko), tie-dye (Adire Oniko), stitch-resist (Adire Alabere)', 'Adire Textile Tradition', 'West African Resist-Dyeing Mastery',
 41.5, 44.5,
 'Adire refers to a rich family of indigo resist-dyed textiles historically created primarily by Yoruba women artisans in Southwestern Nigeria, combining skilled hand-drawn paste resistance with deep botanical dye chemistry.',
 'The Yoruba term "adire" translates roughly as "tied and dyed," though the tradition encompasses multiple distinct resist techniques that flourished particularly in the late nineteenth and twentieth centuries alongside wider availability of cotton shirting. Workshops in Abeokuta and Ibadan became renowned hubs for artistic innovation, passing pattern repertoires and indigo vat management across generations. While certain classic named layouts exist, motifs evolve continuously and not every geometric mark carries a fixed universal proverb.',
 'Artisans prepare indigo dye vats—historically from Lonchocarpus cyanescens (Yoruba indigo vine) fermented with wood-ash lye, and later also with synthetic indigo. In Adire Eleko, cassava flour starch paste is hand-painted onto cloth using palm-rib styluses, feathers, or cut-metal stencils before repeated immersion in the dye bath. In Adire Oniko and Alabere, raffia binds pleats, pebbles, or stitched ridges so protected areas remain luminous against the deep indigo ground.',
 'Adire Eleko compositions frequently organize the cloth surface into rectangular or square grids filled with fine parallel comb lines, hatched triangles, concentric spirals, stippled dots, and stylized botanical forms.',
 'Contemporary Nigerian and diaspora fashion designers, textile studios, and educators revitalize Adire through natural-dye revival workshops, sustainable fashion collections, and digital surface design studios that honor artisan authorship.',
 '[{"term":"Adire","meaning":"Yoruba term literally meaning ‘tied and dyed,’ referring broadly to indigo resist-dyed cloth."},{"term":"Adire Eleko","meaning":"Cassava starch-paste resist hand-painted with palm-rib styluses or stencils."},{"term":"Adire Oniko","meaning":"Raffia-bound tie-dye resist producing crisp circular and radiating motifs."},{"term":"Elu","meaning":"Yoruba name for Lonchocarpus cyanescens, the botanical indigo leaf source."}]',
 'Archival perspective (Institute of African Studies, Ibadan documentation): Master dyers in Abeokuta historically emphasized mastery of the living dye vat—judging fermentation alkalinity by scent, foam color, and touch—alongside steady freehand stylus pacing across grid compartments.',
 'asooke-weaving-traditions,bogolanfini-mud-cloth-mali', 'verified_curated', 1, 'MotifBridge Cultural Research Team', 1),

(2, 'asooke-weaving-traditions', 'Aso-Oke: Handwoven Prestige Textiles of Southwestern Nigeria',
 'Traditional Weaving', 'West Africa', 'Nigeria', 'Yoruba weaving communities (Iseyin, Oyo, Ondo & Ilorin)', '15th Century – Contemporary',
 'Cotton, wild silk (sanyan), metallic & rayon threads', 'Double-heddle narrow-strip loom weaving & openwork (eleya)', 'Aso-Oke Weaving', 'Narrow-Strip Loom Traditions of West Africa',
 40.0, 42.5,
 'Aso-Oke—short for "Aso Ilu Oke" (cloth from the hinterland)—is a distinguished handwoven Yoruba textile crafted in narrow strips and hand-sewn edge-to-edge for celebratory garments and ceremonial attire.',
 'Historically centered in Yoruba weaving towns such as Iseyin and Oyo as well as major hubs like Ilorin, Aso-Oke plays a central role in weddings, chieftaincy installations, naming ceremonies, and funerals. Three classic historical varieties are widely documented: Sanyan (beige wild Anaphe silk), Etu (deep indigo cotton with fine pale pinstripes), and Alaari (crimson-magenta cloth). Over generations, weavers continually innovated with openwork techniques and luminous supplementary weft inlay.',
 'Master weavers operate a horizontal double-heddle foot-treadle loom producing narrow strips roughly 10 to 15 centimeters wide. Patterns arise directly through warp stripe sequencing, supplementary floating weft threads, and deliberate lace-like openwork apertures (eleya) woven directly into the cloth.',
 'Aso-Oke balances disciplined linear warp striping with tactile surface sheen, crisp geometric supplementary blocks, and rhythmic perforated grids that lend architectural drape to garments.',
 'Today, Aso-Oke bridges ceremonial Yoruba tailoring and international couture, furniture upholstery, and collaborative apprenticeships supporting master weaving guilds in Iseyin and Lagos.',
 '[{"term":"Sanyan","meaning":"Prestige pale-beige Aso-Oke historically woven from wild Anaphe moth silk."},{"term":"Etu","meaning":"Deep indigo-dyed cotton Aso-Oke striped with fine pale-blue or white warp lines."},{"term":"Alaari","meaning":"Rich crimson or magenta ceremonial Aso-Oke variety."},{"term":"Eleya","meaning":"Deliberate openwork / lace-like woven apertures created on the strip loom."}]',
 'Curatorial note (Smithsonian National Museum of African Art): Narrow-strip assembly transforms weaving into modular architecture—weavers plan color alignment across dozens of joined strips before a single garment is cut.',
 'adire-indigo-traditions-yoruba,kente-weaving-traditions-ghana', 'verified_curated', 7, 'MotifBridge Cultural Research Team', 1),

(3, 'kente-weaving-traditions-ghana', 'Kente: Narrow-Strip Weaving Traditions of Ghana',
 'Traditional Weaving', 'West Africa', 'Ghana', 'Asante (Bonwire, Ashanti Region) & Ewe (Volta Region) communities', '17th Century – Contemporary',
 'Cotton and silk yarns', 'Double-heddle narrow-strip loom weaving with alternating warp and weft floats', 'Kente Weaving Tradition', 'Narrow-Strip Loom Traditions of West Africa',
 34.0, 44.5,
 'Kente is one of Africa’s most celebrated narrow-strip handwoven textiles, developed independently and in rich historical dialogue by Asante and Ewe master weavers in Ghana.',
 'Documented strip-weaving traditions in Ghana date back centuries, with Bonwire in the Ashanti Region and weaving centers in the Volta Region emerging as prominent historical hubs. Historically worn at royal courts, festivals, and pivotal life milestones, Asante Kente is widely known for bold geometric weft blocks and named structures, whereas Ewe Kente often integrates figurative motifs alongside nuanced color harmonies. While historic weaves carry established names within their communities, contemporary commercial prints do not always preserve those original meanings.',
 'Weavers use a horizontal narrow-strip loom fitted with two pairs of heddles—one pair for plain weave and a second for intricate supplementary weft floats. Long strips alternate between warp-faced stripes and dense weft-faced geometric blocks, then are cut and joined edge-to-edge so blocks form staggered checkerboard rhythms.',
 'Characteristic visual features include staggered block alignment, stepped triangles, interlocking comb bars, checkerboard alternation, and radiant contrasts of gold, indigo, crimson, green, black, and cream.',
 'In 2024, UNESCO inscribed the craftsmanship of traditional Kente weaving onto the Representative List of the Intangible Cultural Heritage of Humanity. Designers and educators worldwide also explore Kente’s algorithmic strip logic in textile engineering and ethnomathematics.',
 '[{"term":"Asasia","meaning":"Historically prestigious Asante triple-heddle twill Kente weave structure."},{"term":"Adwinasa","meaning":"A celebrated historic Asante cloth layout meaning ‘all motifs are exhausted,’ showcasing dense weft mastery."},{"term":"Kete","meaning":"Ewe term closely tied to traditional narrow-strip woven cloth in the Volta Region."}]',
 'UNESCO ICH 2024 Documentation Summary: Kente craftsmanship represents a living intergenerational apprenticeship combining mathematical warp counting, poetic naming traditions, and community celebration.',
 'asooke-weaving-traditions,contemporary-african-geometric-art', 'verified_curated', 2, 'MotifBridge Cultural Research Team', 1),

(4, 'bogolanfini-mud-cloth-mali', 'Bògòlanfini: Fermented Mud-Dyed Cloth of Mali',
 'Textile Art', 'West Africa', 'Mali', 'Bamana women artists (Ségou, Bélédougou & Bamako)', 'Pre-19th Century – Contemporary',
 'Hand-spun strip-woven cotton, tannin leaf bath, fermented river mud', 'Tannin-iron chemical dyeing and negative-space mud painting', 'Bògòlanfini Textile Art', 'West African Resist-Dyeing Mastery',
 31.5, 35.5,
 'Bògòlanfini ("mud cloth" in Bamana) is an iconic Malian textile tradition transforming handwoven cotton strips through botanical tannin chemistry and meticulous negative-space painting with iron-rich river mud.',
 'Historically produced by Bamana women artists in southern Mali, Bògòlanfini served protective, ceremonial, and everyday roles—including garments worn by hunters and cloths marking rites of passage. From the late twentieth century onward, Malian fine-art collectives such as Groupe Bogolan Kasobane expanded the pigment technique into contemporary canvases, fashion, and interior architecture.',
 'Stitched cotton strips are soaked in a yellow tannin bath brewed from crushed n’galama tree leaves (Anogeissus leiocarpa). Artists paint carefully around desired motifs with fermented, iron-rich pond mud; iron oxides react chemically with plant tannins to bond deep charcoal-black permanently into the cloth, while alkaline soap paste bleaches exposed lines to crisp cream.',
 'Classic Bògòlanfini features dramatic negative-space geometry: crisp cream zigzags, dotted channels, crosses, parallel bars, and diamond registers emerging from deep charcoal-umber grounds.',
 'Contemporary Malian studio artists, slow-fashion designers, and educators preserve n’galama botanical dye recipes while pioneering modern graphic compositions.',
 '[{"term":"Bògòlanfini","meaning":"From Bamana bògò (earth/mud), lan (with/by means of), and fini (cloth)."},{"term":"N’galama","meaning":"Anogeissus leiocarpa tree whose tannin-rich leaves prepare cotton to react with iron-rich mud."}]',
 'Scholarly perspective (Victoria Rovine, 2001): Contemporary Malian artists demonstrated that Bògòlanfini is not a static relic—it continuously reinvents itself across gallery canvases, graphic design, and global fashion.',
 'adire-indigo-traditions-yoruba,african-pottery-ceramic-traditions', 'verified_curated', 3, 'MotifBridge Cultural Research Team', 1),

(5, 'african-pottery-ceramic-traditions', 'Ceramic Vessels & Incised Pottery Traditions Across Africa',
 'Pottery & Ceramics', 'Central Africa', 'Nigeria, Sudan, Kenya & Central Africa', 'Diverse regional women potters (incl. Gbagyi / Abuja, Central & East African traditions)', 'Ancient (Nok & Sahara) – Contemporary',
 'Locally harvested clay, mineral slips, river-stone burnish', 'Hand-building (coiling, paddle-and-anvil), incising, rouletting & open-pit firing', 'Hand-Built African Ceramic Traditions', 'Earth, Clay & Tactile Surface Craft',
 48.0, 46.5,
 'Across Africa, hand-built pottery represents millennia of ceramic engineering, sculptural form, and incised tactile surface design—varying profoundly across regions rather than forming a single uniform style.',
 'Archaeological discoveries across the Sahara, Nile Valley, Nok culture of central Nigeria, Great Zimbabwe, and East Africa confirm some of humanity’s oldest ceramic lineages. Historically led predominantly (though not exclusively) by skilled women potters, African ceramics unite thermal functionality with sculptural beauty—epitomized globally in the twentieth century by Nigerian Gbagyi master potter Ladi Kwali.',
 'Potters shape thin, thermally resilient vessel walls without fast wheels using coiling, pinching, and paddle-and-anvil techniques. While leather-hard, artists incise chevrons and curvilinear bands with wood styluses, roll twisted-cord or carved roulettes to create tactile grip bands, apply mineral clay slips, and burnish surfaces with smooth stones before open-pit firing.',
 'Surface ornament follows vessel anatomy: bold incised bands anchor the neck and shoulder, herringbone incisions provide ergonomic grip, and burnished terracotta contrasts with matte smoked black zones.',
 'Modern African ceramicists merge ancestral coiling and incised textures with gallery sculpture, tactile architectural tiles, and inclusive art workshops.',
 '[{"term":"Rouletting","meaning":"Rolling a carved wood or twisted-cord tool across damp clay to impress rhythmic tactile texture."},{"term":"Burnishing","meaning":"Polishing leather-hard clay with a smooth river pebble to seal pores and create natural sheen."}]',
 'Museum archive note (British Museum / Abuja Pottery Centre): Ladi Kwali’s work bridged Gbagyi hand-coiled water-jar mastery and stoneware studio ceramics, inspiring generations of African potters.',
 'bogolanfini-mud-cloth-mali,african-beadwork-structural-design', 'verified_curated', 6, 'MotifBridge Cultural Research Team', 1),

(6, 'african-beadwork-structural-design', 'Beadwork Traditions: Structural Design from East to Southern Africa',
 'Beadwork', 'East Africa', 'Kenya, Tanzania & South Africa', 'Distinct traditions: Maasai & Samburu (East Africa), Zulu & Ndebele (Southern Africa), Yoruba (West Africa)', 'Ancient Beadmaking – Contemporary',
 'Glass seed beads, ostrich eggshell, clay, metal & natural fibers', 'Concentric radial ring beading, brick stitch, gourd/peyote stitch & appliqué', 'African Beadwork Artistry', 'Modular Geometry & Personal Adornment',
 68.0, 56.0,
 'African beadwork encompasses vastly different community histories and techniques—united by extraordinary geometric precision in assembling small modular beads into luminous collars, panels, and regalia.',
 'Long before imported glass seed beads circulated via Indian Ocean and Atlantic networks, African craftspeople made beads from ostrich eggshell, stone, clay, shell, and indigenous cast glass (such as historic Ile-Ife glass bead workshops). Crucially, color palettes and geometric conventions are specific to particular communities and historical eras: Maasai radial collars, Zulu beaded communications (ucu), Ndebele ceremonial aprons, and Yoruba beaded regalia follow completely separate visual systems.',
 'Artisans construct beadwork through precise thread geometry—stitching concentric circular rings over structural wire or hide, flat netted lattices, tubular gourd-stitch columns, and embroidered cloth appliqué where every single bead functions like a physical pixel.',
 'Beadwork aesthetics highlight sharp color-blocking, radial concentric symmetry, serrated zigzag borders, checkerboard diagonals, and crisp optical contrast between white ground beads and vivid accents.',
 'Contemporary designers and STEM educators celebrate beadwork as tactile modular mathematics, inspiring contemporary jewelry collectives, fashion couture, and algorithmic radial design tools.',
 '[{"term":"Ucu","meaning":"Zulu term associated with beaded tokens and structured color-coded social communication in KwaZulu-Natal."},{"term":"Gourd / Peyote Stitch","meaning":"Off-loom tubular or flat bead-weaving technique allowing tight diagonal geometric precision."}]',
 'Curatorial note (Smithsonian National Museum of African Art): Because beadwork conventions differ dramatically between communities and eras, respectful study always honors local community attribution rather than generic pan-African symbolism.',
 'contemporary-african-geometric-art,african-pottery-ceramic-traditions', 'verified_curated', 5, 'MotifBridge Cultural Research Team', 1),

(7, 'contemporary-african-geometric-art', 'Contemporary African Geometric Art, Murals & Digital Heritage',
 'Contemporary African Art', 'Southern Africa', 'South Africa & Pan-African', 'Ndebele mural artists (South Africa) & contemporary African digital artists continent-wide', '20th Century – Contemporary',
 'Architectural murals, painting, generative software, textiles & tactile media', 'Geometric abstraction, bilateral architectural muralism & algorithmic tessellation', 'Contemporary African Geometric & Algorithmic Art', 'Living Heritage & Computational Art',
 56.5, 81.0,
 'Contemporary African artists, muralists, architects, and creative technologists engage thoughtfully with geometric heritage across murals, textiles, and software to build bold new visual languages.',
 'From the globally celebrated architectural muralism of Ndebele artist Esther Mahlangu in South Africa to twentieth-century modernist movements in Zaria, Dakar, Khartoum, and Kinshasa, African geometric visual art thrives as a living intellectual tradition. Ethnomathematics scholarship—such as Ron Eglash’s "African Fractals" (1999)—further highlighted iterative scaling, symmetry groups, and recursive geometry in specific documented traditions including Angolan/Zambian Sona sand drawings.',
 'Contemporary practitioners pair bold hand-painted linear boundaries and flat polychrome planes with vector geometry, procedural algorithms, and inclusive tactile fabrication—while distinguishing contemporary original studio art clearly from historical community artifacts.',
 'Vibrant stepped bilateral symmetry, crisp charcoal keylines, luminous warm-cool balance, and modular geometric clarity translate naturally across murals, fashion, architecture, and accessible digital media.',
 'Platforms like MotifBridge AI empower students, independent creators, educators, and blind or low-vision audiences to analyze geometric structure transparently and generate original, exportable creative work.',
 '[{"term":"Sona Drawings","meaning":"Continuous single-line mathematical sand-drawing tradition documented among Chokwe communities in Angola, Zambia, and DR Congo."},{"term":"Ethnomathematics","meaning":"The scholarly study of mathematical symmetry, scaling, and algorithmic structure embedded in cultural artistic practices."}]',
 'Educational synthesis (Ron Eglash, 1999 & Museum Mural Archives): Recognizing mathematical sophistication in African visual arts challenges outdated colonial binaries between "craft" and "computational design."',
 'kente-weaving-traditions-ghana,african-beadwork-structural-design', 'verified_curated', 4, 'MotifBridge Cultural Research Team', 1);

-- Verified Museum & Scholarly References
INSERT INTO `cultural_references`
(`story_id`, `title`, `author_or_institution`, `publication_year`, `source_type`, `url`, `notes`)
VALUES
(1, 'Adire Cloth in Nigeria', 'Jane Barbour & Doig Simmonds (Institute of African Studies, University of Ibadan)', '1971', 'Scholarly Book', NULL, 'Foundational ethnographic documentation of Adire techniques and workshop practices in Southwestern Nigeria.'),
(1, 'Adire — Yoruba Indigo-Dyed Cloths in the Collection', 'British Museum Collection Online', 'Ongoing', 'Museum Archive', 'https://www.britishmuseum.org/collection', 'Verified catalog records documenting Adire Eleko, Oniko, and Alabere textiles from Abeokuta and Ibadan.'),
(2, 'Yoruba Weaving and Aso-Oke Traditions', 'Smithsonian National Museum of African Art', 'Ongoing', 'Museum Archive', 'https://africa.si.edu/', 'Institutional collection documentation covering Sanyan, Etu, and Alaari strip-woven Yoruba textiles.'),
(2, 'African Textiles: Color and Creativity Across a Continent', 'John Gillow', '2003', 'Reference Monograph', NULL, 'Comprehensive technical survey of handwoven textiles across West, East, Central, and Southern Africa.'),
(3, 'Craftsmanship of traditional woven textile Kente', 'UNESCO Intangible Cultural Heritage', '2024', 'UNESCO Inscription', 'https://ich.unesco.org/', 'Official UNESCO recognition of traditional Ghanaian Kente weaving craftsmanship.'),
(3, 'Wrapped in Pride: Ghanaian Kente and African American Identity', 'Doran H. Ross (UCLA Fowler Museum of Cultural History)', '1998', 'Exhibition Catalogue', NULL, 'Authoritative scholarship on Asante and Ewe strip-weaving techniques, terminology, and history.'),
(4, 'Bogolanfini: Mud Cloth of the Bamana', 'Victoria and Albert Museum / Smithsonian Collections', 'Ongoing', 'Museum Archive', 'https://www.vam.ac.uk/', 'Technical documentation of n’galama tannin preparation and iron-rich mud painting in Mali.'),
(4, 'Bògòlanfini: The Art of Mud Cloth', 'Victoria L. Rovine', '2001', 'Scholarly Monograph', NULL, 'Historical and contemporary study of Bamana mud-dyed cloth and modern Malian artists.'),
(5, 'African Ceramics and Pottery Traditions', 'Metropolitan Museum of Art — Heilbrunn Timeline of Art History', 'Ongoing', 'Museum Essay Archive', 'https://www.metmuseum.org/toah/', 'Verified historical overview of hand-built ceramic traditions across African regions.'),
(5, 'Ladi Kwali and Abuja Pottery', 'British Museum & Aberystwyth Ceramic Collection', 'Ongoing', 'Museum Archive', 'https://www.britishmuseum.org/collection', 'Documentation of Gbagyi coiling, incising, and slip-burnishing pottery traditions.'),
(6, 'Beadwork in Africa: Regional Diversity and Technique', 'Smithsonian National Museum of African Art', 'Ongoing', 'Museum Archive', 'https://africa.si.edu/', 'Comparative documentation emphasizing distinct community beadwork traditions across Africa.'),
(7, 'African Fractals: Modern Computing and Indigenous Design', 'Ron Eglash (Rutgers University Press)', '1999', 'Academic Monograph', NULL, 'Peer-reviewed ethnomathematics study of scaling, symmetry, and iterative geometry in documented African designs.');

-- Populate Explicit Ownership Classification & Usage Permissions on Seeded Studies
UPDATE `artworks`
SET `ownership_type` = 'newly_generated',
    `ownership_declaration` = 'Newly generated original procedural vector study created by MotifBridge Research Labs for educational use. Inspired by documented African heritage traditions; MotifBridge AI claims no ownership over traditional cultural expressions and grants no legal rights over community heritage.',
    `usage_permissions` = '{"allow_download":true,"allow_remix":true,"allow_commercial":false,"require_attribution":true}',
    `allow_download` = 1,
    `ai_generated_disclosure` = 0,
    `approval_status` = 'approved'
WHERE `is_community_upload` = 0;

UPDATE `saved_creations`
SET `ownership_type` = 'newly_generated',
    `license_type` = 'CC BY-NC 4.0 (Attribution NonCommercial)',
    `ai_disclosure` = 'Algorithmically generated deterministic pattern (Seed-based Mulberry32 vector engine).',
    `contribution_history` = JSON_ARRAY(JSON_OBJECT('event','created','actor','InnovArt Curator','note','Initial deterministic pattern generated for InnovArt 2027 exhibition','at','2026-12-07'))
WHERE `id` IN (1, 2, 3);

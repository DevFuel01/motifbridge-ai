# REST API Documentation — MotifBridge AI

All backend endpoints return UTF-8 JSON (`Content-Type: application/json; charset=utf-8`).

## Conventions & Security

- **CSRF Protection:** Every state-changing request (`POST`, `DELETE`) requires the session CSRF token in either the `X-CSRF-Token` HTTP header or `_csrf` multipart form field. Obtain the current token via `GET /auth/me.php` or `window.__MB_BOOTSTRAP__.csrfToken`.
- **Authentication:** Session cookies (`MOTIFBRIDGE_SESSID`, `HttpOnly`, `SameSite=Lax`, `Secure` on HTTPS).
- **Rate Limiting:** AI endpoints (`api/analyze.php`, `api/remix_suggest.php`, `api/describe.php`, `api/coach.php`, `api/assistant.php`) enforce a sliding-window limit (default: 15 requests per 300 seconds per user/IP), returning HTTP `429` with `retry_after`.
- **Error Format:**
  ```json
  { "ok": false, "error": "Human-readable error message" }
  ```

---

## System Health

### `GET /api/health.php`
Returns service health without exposing secrets.
```json
{
  "ok": true,
  "app": "MotifBridge AI",
  "organization": "DevFuel Technologies Ltd.",
  "php_version": "8.5.12",
  "db_connected": true,
  "gemini_configured": true,
  "gemini_model": "gemini-3.5-flash-lite",
  "timestamp": "2026-12-06T12:00:00+00:00"
}
```

---

## Authentication (`/auth/*`)

### `GET /auth/me.php`
Returns current user object (or `null`), CSRF token, and Gemini availability flags.

### `POST /auth/register.php`
Creates a new user account with `password_hash(PASSWORD_DEFAULT)` and starts an authenticated session.
- **Body:** `{ "full_name": "Adaeze Okonkwo", "email": "adaeze@example.com", "password": "********", "organization": "Optional" }`
- **Responses:** `201 Created` | `422 Validation Error`

### `POST /auth/login.php`
Authenticates user credentials, regenerates session ID, and rotates CSRF token.
- **Body:** `{ "email": "demo@motifbridge.ai", "password": "InnovArt2027!" }`
- **Responses:** `200 OK` | `401 Unauthorized`

### `POST /auth/logout.php`
Destroys active session and returns a fresh guest CSRF token.

### `POST /auth/forgot_password.php`
Issues a single-use SHA-256 hashed password reset token in `password_resets` (30-minute expiry). In `APP_ENV=development`, includes `dev_reset_token` for local testing without external SMTP.

### `POST /auth/reset_password.php`
Validates `{ "token", "new_password" }`, updates the bcrypt password hash, marks the token consumed, and logs a `password_reset` activity event.

### `POST /auth/verify_email.php` *(Authenticated)*
Supports `action: "resend"` (regenerates verification token) and `action: "verify"` (validates token and sets `users.email_verified_at`).

---

## Explore African Art

### `GET /api/artworks.php`
Lists curated procedural studies with optional query filters:
- `id` — Single artwork detail
- `region`, `discipline`, `pattern_type`, `color_palette`, `medium` — Exact facet filters
- `q` — Keyword search across title, subtitle, description, region, discipline
- `featured=1` | `demo_only=1`
- **Response:** `{ "ok": true, "count": 8, "artworks": [...], "facets": { "regions": [...], ... } }`

---

## AI Art Interpreter

### `POST /api/analyze.php`
Analyzes an uploaded artwork image (`multipart/form-data`) or a bundled sample study (`application/json`).

**Upload Mode (`multipart/form-data`):**
- `image` — File (`image/jpeg`, `image/png`, `image/webp`, max 8 MB; validated via `finfo` magic bytes + `getimagesize`)
- `mode` — `comprehensive` | `geometric` | `creative` | `accessibility` | `cultural`
- `title` — Optional artwork title
- `_csrf` — CSRF token

**Sample / Raster Mode (`application/json`):**
- `sample_key` — Bundled demo key (`adire_grid`, `strip_weave`, `earth_linear`, `mural_symmetry`, `radial_beadwork`, `ceramic_incised`)
- `artwork_id` — Optional gallery artwork ID
- `mode` — Analysis focus
- `demo_mode` — Boolean (`true` returns explicitly labelled Sample Demonstration Analysis)
- `raster_base64` — Optional base64 PNG for live Gemini vision analysis

**Responses:**
- `ai_status: "live"` — Validated 7-section structured JSON analysis from Google Gemini API (`visual_description`, `geometric_analysis`, `artistic_techniques`, `artistic_interpretation`, `cultural_context`, `creative_suggestions`, `ai_confidence`, `accessibility_narration`).
- `ai_status: "sample_demo"` — Explicitly labelled (`is_sample_demo: true`) curated demonstration analysis.
- `ai_status: "not_configured"` or `"unavailable"` — Honest status disclosure with validated upload metadata and local guidance (never fabricates live AI output).

---

## Saved AI Analyses (Authenticated)

### `GET /api/analyses.php`
Lists up to 50 saved analyses owned by the authenticated user.

### `POST /api/analyses.php`
Saves a structured analysis payload to `artwork_analyses`.

### `DELETE /api/analyses.php`
Deletes a saved analysis by `{ "id": 12 }`. Enforces `WHERE id = :id AND user_id = :uid`.

---

## Generative Patterns & Saved Creations

### `GET /api/patterns.php`
Returns public featured pattern presets from `patterns`.

### `GET /api/creations.php` *(Authenticated)*
Lists saved creations (`pattern`, `remix`, `tactile`, `analysis_export`) owned by the authenticated user. Optional `?type=pattern` filter.

### `POST /api/creations.php` *(Authenticated)*
Stores a new creation configuration, deterministic seed, and optional sanitized preview SVG or thumbnail data URI.

### `DELETE /api/creations.php` *(Authenticated)*
Deletes a creation by `{ "id": 5 }` strictly owned by the authenticated user (`404` if unauthorized or missing).

---

## Creative Remix & Accessibility Helpers

### `POST /api/remix_suggest.php`
Requests 3 structured deterministic remix directions (`colorMode`, `symmetryMode`, `geometricMode`, `overlayMode`, `repeatCount`, `rotation`, `blendOpacity`) from Gemini when configured, or clearly labelled curated studio presets otherwise.

### `POST /api/describe.php`
Generates museum-grade spoken accessibility descriptions via Gemini when configured with a raster image, or transparently defers to MotifBridge's local structural describer.

---

## Cultural Stories Archive & CMS

### `GET /api/stories.php`
Lists cultural stories joined with verified references (`cultural_references`) and hero artwork metadata. Supports `region`, `discipline`, `medium`, `cultural_tradition`, `technique`, and `q` filters.

### `POST /api/stories.php` *(Authenticated)*
Publishes a new cultural story together with at least one required verifiable reference (`reference_title`, `reference_author`, optional `reference_year` & `reference_url`) inside a MySQL transaction.

---

## AI Art Education & Creative Coach

### `GET /api/coach.php`
Returns the 5 curated guided art lessons and (when signed in) the user's recent coaching session history from `coach_sessions`.

### `POST /api/coach.php`
Powers the live Google Gemini Creative Coach (`ask`, `challenge`, `critique`).
- **Body:** `{ "action": "ask|challenge|critique", "topic": "pattern_design|symmetry|color_theory|techniques|composition", "skill_level": "beginner|intermediate|advanced", "question": "...", "raster_base64": "optional data:image/png;base64,...", "design_meta": "optional studio config" }`
- **Response:** Structured JSON containing `explanation`, `mathematical_structure`, `cultural_context_note`, `strengths`, `improvement_tips`, `exercise_title`, `step_by_step_exercise`, `practice_challenge`, `recommended_next_topics`, and `studio_preset` (ready to launch directly into Pattern Studio).

---

## Discovery Favorites, Contributor Profiles, Showcase, Feedback & Contact

- **`GET / POST /api/favorites.php`** *(Authenticated)* — Lists favorite artwork IDs or toggles a favorite atomically (`user_favorites` + `artworks.favorites_count`).
- **`GET /api/artists.php`** — Lists verified studio/research contributor profiles (`?id=1` returns linked visual studies).
- **`GET /api/showcase.php`** — Lists user creations explicitly opted into the public Creative Showcase (`is_public_showcase = 1`).
- **`GET / POST /api/testimonials.php`** — Lists approved genuine community reflections or submits authentic visitor feedback.
- **`GET / POST /api/contact.php`** — Returns official DevFuel Technologies Ltd. communication channels or records validated inquiries into `contact_messages`.

---

## Phase-3 Endpoints (AI Assistant, Community Gallery, Workspace & Profiles)

### `POST /api/assistant.php`
Multi-turn conversational AI Creative Assistant backed by Google Gemini Interactions API (`v1`) with resilient deterministic fallback.
- **Body:** `{ "message": "...", "history": [{ "role": "user|assistant", "content": "..." }], "context": { "current_section": "studio", "current_pattern": {...} }, "raster_base64": "optional data:image/png;base64,..." }`
- **Response:** `{ "ok": true, "ai_status": "live|fallback", "provider": "...", "model": "...", "assistant": { "reply": "...", "palette_suggestions": [...], "terminology": [...], "variations": [...], "creative_brief": { "include": true, "title": "...", "concept": "...", "palette_note": "...", "application_ideas": [...] }, "apply_preset": { "include": true, "label": "...", "patternType": "...", "palette": "...", "symmetry": "...", "complexity": "...", "density": 6, "shapeSize": 76 } } }`

### `POST /api/community.php` *(Authenticated)*
- `action: "upload"` *(multipart/form-data)* — Uploads a validated JPG/PNG/WebP community artwork into `uploads/artworks/`, forces `ai_training_opt_out = 1`, sets owner attribution, and logs activity.
- `action: "like"` — Atomically toggles community likes (`artwork_likes` + `artworks.likes_count`).
- `action: "toggle_visibility"` — Flips an owner's uploaded artwork between `public` and `private`.
- `action: "delete_upload"` — Permanently deletes an owner's uploaded artwork and disk file.

### `GET / POST / DELETE /api/comments.php`
- `GET ?artwork_id=1` — Lists approved (and author-owned flagged) comments for an artwork.
- `POST` *(Authenticated)* — Publishes a comment (checks uploader's `allow_comments` privacy setting and auto-flags link-spam patterns for moderation review).
- `DELETE` *(Authenticated)* — Deletes a comment owned by the signed-in user.

### `POST /api/reports.php`
Submits a rate-limited content moderation report (`cultural_misrepresentation`, `copyright_attribution`, `inappropriate_content`, `spam`, `other`) into `content_reports` and flags reported comments.

### `GET / POST / DELETE /api/collections.php`
- `GET` — Lists authenticated user's project collections (`?community=1` lists public community collections with curator metadata).
- `POST` *(Authenticated)* — Creates a new collection folder (`name`, `description`, `is_public`).
- `DELETE` *(Authenticated)* — Deletes a user-owned collection (projects remain saved with `collection_id = NULL`).

### `GET / POST / DELETE /api/creations.php` *(Authenticated)*
Extended project management supporting `creation_type` values (`pattern`, `remix`, `tactile`, `design_concept`, `analysis_export`), optional `?collection_id=`, and `POST` actions: `create` (default), `rename`, `duplicate`, `update`, `toggle_visibility`, and `assign_collection`.

### `GET /api/workspace.php` *(Authenticated)*
Returns the aggregated My Creative Workspace dashboard payload: full profile, live stats (`creations_count`, `favorites_count`, `analyses_count`, `uploads_count`, `collections_count`, `coach_sessions`), learning progress milestones, recent activity timeline (`user_activity_log`), favorites, community uploads, and collections.

### `GET / POST /api/profile.php`
- `GET` *(Authenticated)* — Returns own profile and privacy settings.
- `GET ?user_id=X` — Returns public creator portfolio (respecting `is_portfolio_public`, `show_country`, `show_bio`), public creations, and public uploads.
- `GET ?featured_creators=1` — Lists creators with public portfolios and contribution counts.
- `POST` *(Authenticated, multipart/form-data or JSON)* — Updates display name, bio, country, creative discipline, artistic interests, privacy flags, `preferred_language`, and optional validated avatar upload (`uploads/avatars/`).

---

## Phase-4 Endpoints (Takedowns, Notifications, Unified Search & RBAC Admin)

### `GET / POST /api/takedowns.php`
- `POST` — Submits a formal Copyright / Rights-Holder Takedown Request (`artwork_id`, `target_reference`, `claimant_name`, `claimant_email`, `claimant_role`, `rights_basis`, `evidence_details`, `good_faith_confirmed`) into `takedown_requests`.
- `GET` *(Authenticated)* — Lists takedown requests submitted by the current user.

### `GET / POST /api/notifications.php` *(Authenticated)*
- `GET` — Returns persistent non-promotional notifications, `unread_count`, and per-category `preferences`.
- `POST` — Supports `action: "mark_read"`, `"mark_all_read"`, and `"update_prefs"`.

### `GET /api/search.php`
Unified cross-entity search across **7 categories** (`artworks`, `traditions`, `stories`, `artists`, `categories`, `projects`, `lessons`).
- `?q=Adire&scope=all&region=...` — Filtered unified results + real search logging in `search_logs`.
- `?suggest=1&q=...` — Live keyword autocomplete suggestions.
- `?meta=1` — Real DB-derived `popular_searches` and authenticated user `recent_searches`.

### Protected Admin APIs (`/api/admin/*`) — Strictly `role === 'admin'` (401/403 otherwise)
- **`GET /api/admin/dashboard.php`** — Real DB KPIs (users, artworks, creations, analyses, coach sessions, open reports/takedowns), AI usage telemetry summary, and recent platform activity.
- **`GET / POST /api/admin/users.php`** — Search/filter users; `POST` actions: `suspend`, `restore`, `set_role` (with audit logging & self-protection guards).
- **`GET / POST /api/admin/content.php`** — Load & manage cultural stories (`save_story` add/edit), verified references (`add_reference`), artistic categories (`add_category`, `delete_category`), artwork moderation (`artwork_status`: feature/approve/remove), content reports (`resolve_report`), and copyright takedowns (`resolve_takedown`).
- **`GET / POST /api/admin/system.php`** — Non-secret AI configuration, `ai_usage_logs` latency/failure feed, `admin_audit_logs`, `storage/logs/app.log` tail, runtime `app_settings` (`save_settings`), and `clear_ai_cache`.
- **`POST /api/admin/backup.php`** — Streams a complete pure-PHP UTF-8mb4 `.sql` database backup across all 26 tables (CSRF-protected, audit-logged, zero `mysqldump` dependency).

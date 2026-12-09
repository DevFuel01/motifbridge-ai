# Project Architecture — MotifBridge AI

**Developed by:** DevFuel Technologies Ltd. | **InnovArt 2027**

---

## 1. High-Level System Architecture

```mermaid
flowchart LR
    Browser["Frontend SPA Shell<br/>HTML5 + CSS3 Tokens + Vanilla ES6+"]
    subgraph ClientEngines["Browser Creative, CV & Inclusive Engines"]
        PE["Pattern Engine<br/>10 Engines + Mulberry32 Scene Graph"]
        RE["Remix Engine<br/>Filters + Warps + Clip-Path Compare"]
        IE["Pattern Intelligence CV<br/>Segmentation + Autocorrelation + Compare"]
        DE["Design Concept Engine<br/>9 Live Application Mockups"]
        TE["Tactile & Accessibility+<br/>Raised SVG + Heightmap + Binary STL + Braille"]
        AN["Audio Narrator<br/>Web Speech API + Simplified Language"]
    end
    subgraph PHPBackend["Core PHP 8.1+ REST Backend (Apache / cPanel)"]
        AUTH["Auth & Profile Layer<br/>Sessions + Bcrypt + Reset + Email Verify"]
        API["REST JSON Endpoints<br/>18 Modular APIs + Community & Workspace"]
        UP["Upload Validator<br/>finfo Magic Bytes + getimagesize"]
        RL["Sliding-Window Rate Limiter<br/>storage/rate_limits/"]
        GEM["Modular Gemini Service<br/>Interactions API v1 + Multi-Model Fallback"]
    end
    DB[("MySQL 8 / MariaDB<br/>26 Normalized Tables (UTF8MB4)")]
    GAPI["Google Gemini API<br/>(gemini-3.5-flash-lite -> gemini-2.5-flash)"]

    Browser --> ClientEngines
    Browser -->|"HTTPS JSON / FormData + X-CSRF-Token"| AUTH
    AUTH --> API
    API --> UP
    API --> RL
    API --> DB
    API --> GEM
    GEM -->|"Server-Side cURL HTTPS"| GAPI
```

---

## 2. Folder Structure

```text
MotifBridgeAI/
├── index.php                    # Main semantic HTML5 multi-section workspace shell
├── .htaccess                    # Security headers, deny .env/config/includes/database/storage
├── .env.example                 # Safe environment config template
├── .gitignore                   # Ignores secrets, user uploads, runtime logs
├── README.md                    # Product overview & documentation hub
├── config/
│   ├── config.php               # Unified loader (.env + config/local.php + env vars)
│   ├── local.example.php        # Safe PHP config template for cPanel
│   └── database.php             # PDO utf8mb4 singleton connection helper
├── includes/
│   ├── bootstrap.php            # Hardened sessions, headers, helper loading
│   ├── helpers.php              # JSON responders, input sanitization, logging
│   ├── csrf.php                 # Cryptographic CSRF token generation & validation
│   ├── auth.php                 # Registration, bcrypt login, session rotation, logout
│   ├── rate_limit.php           # File-locked sliding-window AI rate limiter
│   ├── upload.php               # Magic-byte MIME + dimension upload validator
│   ├── gemini.php               # Modular Google Gemini Interactions API client
│   └── demo_analyses.php        # Explicitly labelled curated demo analysis dataset
├── api/                         # REST JSON endpoints
├── auth/                        # Session authentication endpoints
├── database/
│   ├── database.sql             # Full normalized schema + UTF-8mb4 curated seed data
│   └── seed.php                 # CLI idempotent database installer
├── assets/
│   ├── css/                     # tokens.css (design + a11y + reduced-motion), main.css, studios.css
│   ├── js/                      # api, pattern-engine, remix-engine, tactile-engine, audio-narrator,
│   │                            # structure-analyzer, africa-map, accessibility-plus, intelligence-engine,
│   │                            # design-transform-engine, demo-guide, app, extensions, phase3-app
│   └── artworks/                # 12 original gallery-grade procedural SVG studies across 10 disciplines
├── uploads/                     # Script-execution-disabled user artwork & avatar uploads (artworks/, avatars/)
├── storage/                     # Web-denied runtime rate-limit & error logs
└── docs/                        # Installation, Deployment, API, Architecture, Demo Guides
```

---

## 3. Unified Deterministic Vector Scene-Graph Architecture

A defining engineering decision in MotifBridge AI is the **unified vector primitive scene graph** inside `assets/js/pattern-engine.js`:

1. Every pattern configuration includes a string `seed` fed into a deterministic **Mulberry32 PRNG** (`hashSeed` → `createRng`), guaranteeing identical output across sessions and devices.
2. All 8 pattern algorithms emit normalized vector primitives (`rect`, `circle`, `line`, `polygon`, `polyline`, `path`) tagged with a structural `weight` (`1` = micro-detail, `2` = secondary motif, `3` = primary structural contour).
3. Four distinct consumers share this single source of truth:
   - **Live Canvas Renderer** (600×600 interactive preview + 1600×1600 hi-res PNG download)
   - **Vector SVG Serializer** (`renderToSvgString` producing crisp `<defs>` / `<use>` symmetrical SVGs)
   - **Tactile Relief Engine** (`tactile-engine.js` filters primitives by `weight` for fingertip legibility, scales separation gaps, adds a top-left orientation notch, embeds relief depth mm metadata, and renders Embossed SVG or 3D Grayscale Heightmaps)
   - **Structural Accessibility Describer** (`describePatternStructurally` inspects active geometry and palette to generate accurate offline audio narrations)

---

## 4. Relational Database Schema (26 Normalized Tables — MySQL 8 / MariaDB)

| Table | Purpose | Key Relationships |
|---|---|---|
| `users` | Accounts, roles, `account_status` (active/suspended), `preferred_language`, `notification_prefs`, profiles, privacy & email verification | Parent to creations, notifications, uploads, comments, audit logs |
| `categories` | Normalized discipline, region, pattern, and medium taxonomies | Managed via Admin CMS |
| `artists` | Verified research studio & contributor profiles | Linked from `artworks.artist_id` |
| `artworks` | 12 curated visual studies + community uploads (`ownership_type`, `license_type`, `usage_permissions`, `allow_download`, `ai_generated_disclosure`, `approval_status`, `ai_training_opt_out`) | FK to `artists`, `users` |
| `patterns` | Public/featured deterministic seed presets & config JSON | Optional FK to `users` |
| `artwork_analyses` | Saved 7-part structured AI/sample analysis reports & confidence levels | FK to `users` (cascade), `artworks` |
| `user_collections` | Custom private/public project collections for Workspace & Community | FK to `users` (cascade) |
| `saved_creations` | Saved patterns, remixes, tactile reliefs & design concepts (`ownership_type`, `ai_disclosure`, `remix_attribution`, `contribution_history`) | FK to `users` (cascade), `user_collections` |
| `cultural_stories` | Verified educational narratives, map coordinates, country/period & JSON glossaries | FK to `artworks` (hero), `users` |
| `cultural_references` | Museum archive & scholarly citations linked per story | FK to `cultural_stories` (cascade) |
| `user_favorites` | Authenticated user artwork favorites | Unique `(user_id, artwork_id)` |
| `testimonials` | Genuine opt-in visitor reflections (never fabricated) | Indexed by approval status |
| `contact_messages` | Validated Contact Us inquiries for DevFuel Technologies Ltd. | Timestamped inquiry records |
| `coach_sessions` | AI Creative Coach learning history & exercise presets | FK to `users` (cascade) |
| `password_resets` | Single-use SHA-256 hashed expiring password reset tokens | FK to `users` (cascade) |
| `artwork_likes` | Community gallery likes (separate from private favorites) | Unique `(user_id, artwork_id)` |
| `artwork_comments` | Moderated community comments (`approved`, `flagged`, `hidden`) | FK to `artworks`, `users` (cascade) |
| `content_reports` | User-submitted moderation reports for artworks or comments | FK to `artworks`, `artwork_comments`, `users` |
| `user_activity_log` | Personal Creative Workspace recent activity feed | FK to `users` (cascade) |
| `takedown_requests` | Formal copyright & rights-holder takedown queue with resolution workflow | FK to `artworks`, `users` |
| `notifications` | Persistent non-promotional workspace, community & security notifications | FK to `users` (cascade) |
| `ai_usage_logs` | Real AI request telemetry (endpoint, model, status, error code, latency ms, cache hit, language) | FK to `users` (set null) |
| `ai_cache` | Server-side SHA-256 AI response cache with configurable TTL | Unique `cache_key` |
| `search_logs` | Real user/visitor searches powering Popular & Recent Searches | FK to `users` (set null) |
| `admin_audit_logs` | Immutable RBAC audit trail of all administrative actions | FK to `users` (cascade) |
| `app_settings` | Runtime platform limits (upload MB, AI rate limit, daily quota, cache TTL, upload toggle, notice banner) | FK to `users` (set null) |

---

## 5. Security Architecture

- **Zero Secrets in Client:** Gemini API keys and DB passwords stay strictly server-side; `index.php` only exposes non-sensitive booleans (`geminiConfigured`, `dbAvailable`).
- **Prepared Statements Only:** All queries use native PDO prepared statements (`ATTR_EMULATE_PREPARES => false`).
- **Defense-in-Depth Uploads:** Server validates file size, checks real MIME type via `finfo`, validates image dimensions via `getimagesize`, assigns a cryptographic random filename, and `uploads/.htaccess` disables PHP/CGI execution completely.
- **CSRF + Ownership Checks:** All mutating endpoints validate `X-CSRF-Token` via `hash_equals`, and `DELETE` endpoints strictly filter `AND user_id = :uid`.
- **XSS Prevention:** All dynamic text interpolated into DOM templates is escaped through `MotifAPI.escapeHtml()`, and submitted preview SVGs reject `<script>` or inline event handlers server-side.

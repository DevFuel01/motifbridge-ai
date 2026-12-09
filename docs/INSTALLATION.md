# Installation Guide — MotifBridge AI

This guide covers local development installation on Windows (XAMPP), macOS (MAMP/Homebrew), or Linux (LAMP).

---

## 1. System Requirements

- **Web Server:** Apache 2.4+ with `mod_rewrite` and `mod_headers` enabled
- **PHP:** 8.1 or newer (tested on PHP 8.5.12)
- **Database:** MySQL 8.0+ or MariaDB 10.6+
- **Browser:** Modern Chrome, Edge, Firefox, or Safari (HTML5 Canvas, SVG, ES6+, optional Web Speech API)

### Required PHP Extensions

Verify these extensions are enabled (`php -m`):

- `pdo` and `pdo_mysql` — Normalized MySQL access via prepared statements
- `curl` — Server-side HTTPS communication with Google Gemini API
- `fileinfo` — Magic-byte MIME verification for uploaded images
- `mbstring` — Multi-byte UTF-8 text handling (e.g., `Bògòlanfini`, Yoruba/African diacritics)
- `openssl` — Cryptographic random bytes and HTTPS TLS verification
- `json` — Structured JSON encoding/decoding
- `session` — Secure cookie-based user sessions

*(Note: Node.js, Composer, Laravel, and Python are **not** required.)*

---

## 2. Clone or Copy Project Files

Place the `MotifBridgeAI` folder inside your web root:

- **XAMPP (Windows):** `C:\xampp\htdocs\MotifBridgeAI`
- **MAMP (macOS):** `/Applications/MAMP/htdocs/MotifBridgeAI`
- **LAMP (Linux):** `/var/www/html/MotifBridgeAI`

---

## 3. Configure Environment Credentials

Choose **either** `.env` (recommended for local dev) **or** `config/local.php` (convenient for cPanel):

### Option A: `.env`
```bash
cp .env.example .env
```
Edit `.env`:
```ini
APP_URL=http://localhost/MotifBridgeAI
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=motifbridge_ai
DB_USER=root
DB_PASS=

# Optional: Add your Google AI Studio key for live Gemini analysis
GEMINI_API_KEY=
GEMINI_MODEL=gemini-4-hydrogen
GEMINI_API_BASE_URL=https://generativelanguage.googleapis.com/v1
```

### Option B: `config/local.php`
```bash
cp config/local.example.php config/local.php
```
Edit the returned PHP associative array with your database credentials and optional `gemini_api_key`.

> **Security Note:** Both `.env` and `config/local.php` are excluded in `.gitignore` and blocked from direct HTTP access via `.htaccess`.

---

## 4. Import the MySQL Database

### Method 1: CLI Seed Helper (Recommended — Preserves Native UTF-8mb4)
```bash
php database/seed.php
```

### Method 2: MySQL CLI
```bash
mysql -u root --default-character-set=utf8mb4 < database/database.sql
```
*(On Windows PowerShell 5.1, prefer `php database/seed.php` or `cmd /c "mysql -u root --default-character-set=utf8mb4 < database\database.sql"` to avoid PowerShell encoding conversion.)*

### Method 3: phpMyAdmin
1. Open phpMyAdmin → **Import** tab.
2. Select `database/database.sql`.
3. Ensure Character Set of the file is **`utf-8`**.
4. Click **Import**.

This creates the `motifbridge_ai` database with 8 normalized tables, 8 curated procedural artworks, 7 cultural stories, 12 verified museum/scholarly references, 4 featured pattern presets, and 1 optional demo account (`demo@motifbridge.ai` / `InnovArt2027!`).

---

## 5. Directory Permissions (Linux / macOS)

Ensure Apache/PHP can write to user upload and rate-limit folders:
```bash
chmod 755 uploads uploads/artworks storage storage/rate_limits storage/logs
```

---

## 6. Configuring Google Gemini API (Optional for Live Vision AI)

1. Obtain a Gemini API key from [Google AI Studio](https://aistudio.google.com/).
2. Set `GEMINI_API_KEY=your_key_here` in `.env` (or `'gemini_api_key'` in `config/local.php`).
3. Verify server configuration by opening `http://localhost/MotifBridgeAI/api/health.php` — confirm `"db_connected": true` and `"gemini_configured": true`.

If no API key is configured, the Generative Pattern Studio, Creative Remix Studio, Explore Gallery, Cultural Stories, Accessibility Studio (audio + tactile SVG), User Accounts, Local Pixel Metrics, and Prepared Sample Demo Analyses all work immediately without interruption.

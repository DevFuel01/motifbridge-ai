# cPanel & Shared Hosting Deployment Guide — MotifBridge AI

MotifBridge AI is architected specifically for zero-friction deployment on conventional Apache + PHP + MySQL shared hosting (cPanel, Plesk, DirectAdmin) with no Node.js daemon or build pipeline required.

---

## 1. Pre-Deployment Checklist

- Confirm hosting account runs **PHP 8.1+** (Select PHP Version in cPanel → verify `pdo_mysql`, `curl`, `fileinfo`, `mbstring`, `openssl` are checked).
- Confirm **MySQL 8+** or **MariaDB 10.6+** is available.
- Confirm SSL/HTTPS certificate (Let's Encrypt / AutoSSL) is enabled so session cookies automatically set `Secure`.
- Ensure you do **not** upload your local `.env`, `uploads/artworks/*`, or `storage/logs/*` files.

---

## 2. Create Database & User in cPanel

1. Open **cPanel → MySQL® Databases**.
2. Create a new database (e.g., `cpaneluser_motifbridge`).
3. Create a dedicated MySQL user with a strong password.
4. Assign the user to the database with **SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, DROP** privileges.
5. Open **cPanel → phpMyAdmin**, select `cpaneluser_motifbridge`, open **Import**, and import `database/database.sql` with **UTF-8** encoding.
   - *Note:* If your cPanel MySQL user cannot run `CREATE DATABASE`, remove the `CREATE DATABASE` and `USE motifbridge_ai;` lines at the top of `database/database.sql` before importing into your pre-selected cPanel database.

---

## 3. Upload Application Files

1. Upload the MotifBridge AI files into `public_html/` (or a subdomain folder such as `public_html/motifbridge/`).
2. Confirm all `.htaccess` files were uploaded (enable *"Show Hidden Files (dotfiles)"* in cPanel File Manager):
   - `.htaccess` (root)
   - `uploads/.htaccess`
   - `storage/.htaccess`

---

## 4. Configure Production Credentials (`config/local.php`)

On cPanel, `config/local.php` is the simplest and safest configuration method:

1. Copy `config/local.example.php` to `config/local.php`.
2. Edit `config/local.php` with your live values:
   ```php
   <?php
   return [
       'app_name'               => 'MotifBridge AI',
       'app_env'                => 'production',
       'app_debug'              => false,
       'app_url'                => 'https://motifbridge.your-domain.com',

       'db_host'                => 'localhost',
       'db_port'                => '3306',
       'db_name'                => 'cpaneluser_motifbridge',
       'db_user'                => 'cpaneluser_mbuser',
       'db_pass'                => 'YOUR_STRONG_DB_PASSWORD',

       'gemini_api_key'         => 'YOUR_GEMINI_API_KEY',
       'gemini_model'           => 'gemini-4-hydrogen',
       'gemini_api_base_url'    => 'https://generativelanguage.googleapis.com/v1',
       'gemini_timeout_seconds' => 45,

       'session_lifetime'       => 86400,
       'ai_rate_limit_max'      => 15,
       'ai_rate_limit_window'   => 300,
       'max_upload_mb'          => 8,
   ];
   ```
3. Set permissions on `config/local.php` to `0640` or `0600`.
4. Ensure `uploads/artworks`, `storage/rate_limits`, and `storage/logs` are writable (`0755`).

---

## 5. Post-Deployment Security Verification

After deploying, test these URLs in your browser or with `curl`:

| Check | Expected Result |
|---|---|
| `https://your-domain/api/health.php` | HTTP `200`, `"db_connected": true` |
| `https://your-domain/.env` | HTTP `403 Forbidden` |
| `https://your-domain/config/local.php` | HTTP `403 Forbidden` |
| `https://your-domain/database/database.sql` | HTTP `403 Forbidden` |
| `https://your-domain/storage/` | HTTP `403 Forbidden` |
| `https://your-domain/uploads/artworks/` | HTTP `403 Forbidden` (directory listing disabled & PHP execution off) |

---

## 6. Changing or Upgrading the Demo Account Password

Before opening a public production site, either delete or update the password of the seeded `demo@motifbridge.ai` curator account in the `users` table if you do not want public demo sign-in enabled.

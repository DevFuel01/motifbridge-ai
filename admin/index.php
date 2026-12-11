<?php
/**
 * MotifBridge AI — Separate RBAC-Protected Administrator Dashboard
 * DevFuel Technologies Ltd. | InnovArt 2027
 */
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/bootstrap.php';

$user = mb_current_user();
$isAdmin = ($user !== null && ($user['role'] ?? '') === 'admin');
$csrf = mb_csrf_token();
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex, nofollow">
  <title>Admin Dashboard — MotifBridge AI | DevFuel Technologies Ltd.</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:wght@600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../assets/css/tokens.css">
  <link rel="stylesheet" href="admin.css">
</head>
<body>
  <header class="admin-topbar">
    <div class="admin-topbar-inner">
      <div class="admin-brand">
        <span class="admin-logo-box" aria-hidden="true">MB</span>
        <div>
          <strong>MotifBridge AI — Platform Administration</strong>
          <span>RBAC Protected Management Console • DevFuel Technologies Ltd.</span>
        </div>
      </div>
      <div class="admin-topbar-actions">
        <a href="../index.php" class="adm-btn adm-btn-ghost">← Back to Studio</a>
        <?php if ($isAdmin): ?>
          <span class="adm-badge adm-badge-gold"><?= htmlspecialchars((string)($user['display_name'] ?: $user['full_name']), ENT_QUOTES, 'UTF-8') ?> (Admin)</span>
          <button type="button" id="btn-admin-logout" class="adm-btn adm-btn-outline">Sign Out</button>
        <?php endif; ?>
      </div>
    </div>
  </header>

  <main class="admin-main">
    <?php if (!$isAdmin): ?>
      <section class="admin-gate-card" aria-labelledby="admin-gate-title">
        <span class="adm-badge adm-badge-indigo">Role-Based Access Control (Admin Only)</span>
        <h1 id="admin-gate-title">Administrator Sign In</h1>
        <?php if ($user !== null): ?>
          <div class="adm-alert adm-alert-warn">
            Signed in as <strong><?= htmlspecialchars((string)$user['email'], ENT_QUOTES, 'UTF-8') ?></strong> (role: <code><?= htmlspecialchars((string)$user['role'], ENT_QUOTES, 'UTF-8') ?></code>). Administrator privileges are required to access platform management tools. Sign in with an administrator account below.
          </div>
        <?php else: ?>
          <p class="adm-muted">Sign in with an authorized MotifBridge AI administrator account to manage users, cultural content, moderation queues, AI performance, and database backups.</p>
        <?php endif; ?>

        <form id="form-admin-login">
          <div class="adm-field">
            <label for="adm-email">Administrator Email</label>
            <input type="email" id="adm-email" required autocomplete="email" placeholder="admin@motifbridge.ai">
          </div>
          <div class="adm-field">
            <label for="adm-password">Password</label>
            <input type="password" id="adm-password" required autocomplete="current-password" placeholder="Enter administrator password">
          </div>
          <div id="adm-login-error" class="adm-alert adm-alert-error" style="display:none;"></div>
          <button type="submit" class="adm-btn adm-btn-primary" style="width:100%;">Authenticate as Administrator</button>
        </form>

        <div class="adm-demo-box">
          <strong>InnovArt 2027 Local Admin Evaluation Account:</strong><br>
          <code>admin@motifbridge.ai</code> / <code>AdminInnovArt2027!</code>
          <button type="button" id="btn-fill-admin-demo" class="adm-btn adm-btn-gold" style="width:100%;margin-top:8px;">Sign In as Platform Admin</button>
        </div>
      </section>
    <?php else: ?>
      <div class="admin-tabs" role="tablist" aria-label="Admin sections">
        <button type="button" class="adm-tab active" data-adm-tab="overview">Overview &amp; Live Stats</button>
        <button type="button" class="adm-tab" data-adm-tab="users">User Management</button>
        <button type="button" class="adm-tab" data-adm-tab="content">Content &amp; Moderation</button>
        <button type="button" class="adm-tab" data-adm-tab="system">System, AI Telemetry &amp; Backup</button>
      </div>

      <!-- TAB 1: OVERVIEW -->
      <section id="adm-panel-overview" class="adm-panel active">
        <div id="adm-kpi-grid" class="adm-kpi-grid"></div>
        <div class="adm-grid-2">
          <div class="adm-card">
            <div class="adm-card-head">
              <h2>AI Usage &amp; Performance Telemetry</h2>
              <button type="button" class="adm-btn adm-btn-sm adm-btn-outline" id="btn-adm-refresh">Refresh Live Data</button>
            </div>
            <div id="adm-ai-summary"></div>
          </div>
          <div class="adm-card">
            <div class="adm-card-head"><h2>Recent Platform Activity</h2></div>
            <div id="adm-recent-activity" class="adm-scroll-list"></div>
          </div>
        </div>
      </section>

      <!-- TAB 2: USER MANAGEMENT -->
      <section id="adm-panel-users" class="adm-panel">
        <div class="adm-card">
          <div class="adm-card-head" style="flex-wrap:wrap;gap:10px;">
            <h2>Registered Users &amp; Role Governance</h2>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <label for="adm-user-q" class="sr-only">Search users</label>
              <input type="search" id="adm-user-q" placeholder="Search name, email, country…" class="adm-input-sm">
              <label for="adm-user-status" class="sr-only">Filter account status</label>
              <select id="adm-user-status" class="adm-input-sm">
                <option value="">All Statuses</option>
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
              </select>
              <button type="button" id="btn-adm-user-search" class="adm-btn adm-btn-sm adm-btn-primary">Search</button>
            </div>
          </div>
          <div class="adm-table-wrap">
            <table class="adm-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Projects / Uploads</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody id="adm-users-tbody"></tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- TAB 3: CONTENT & MODERATION -->
      <section id="adm-panel-content" class="adm-panel">
        <div class="adm-grid-2" style="margin-bottom:20px;">
          <div class="adm-card">
            <div class="adm-card-head">
              <h2 id="adm-story-form-title">Add / Edit Cultural Story</h2>
              <button type="button" id="btn-adm-new-story" class="adm-btn adm-btn-sm adm-btn-outline">+ New Story</button>
            </div>
            <form id="form-adm-story" class="adm-form-compact">
              <input type="hidden" id="adm-st-id" value="">
              <div class="adm-grid-2">
                <div class="adm-field"><label for="adm-st-title">Title *</label><input type="text" id="adm-st-title" required></div>
                <div class="adm-field"><label for="adm-st-trad">Cultural Tradition</label><input type="text" id="adm-st-trad"></div>
                <div class="adm-field"><label for="adm-st-disc">Discipline</label><input type="text" id="adm-st-disc" value="Textile Art"></div>
                <div class="adm-field"><label for="adm-st-reg">Region</label><input type="text" id="adm-st-reg" value="West Africa"></div>
                <div class="adm-field"><label for="adm-st-country">Country</label><input type="text" id="adm-st-country"></div>
                <div class="adm-field"><label for="adm-st-comm">Community</label><input type="text" id="adm-st-comm"></div>
              </div>
              <div class="adm-field"><label for="adm-st-sum">Summary *</label><textarea id="adm-st-sum" rows="2" required></textarea></div>
              <div class="adm-field"><label for="adm-st-hist">Historical Context</label><textarea id="adm-st-hist" rows="2"></textarea></div>
              <button type="submit" class="adm-btn adm-btn-primary">Save Cultural Story</button>
            </form>
            <hr class="adm-hr">
            <h3 style="margin:0 0 8px;">Existing Cultural Stories</h3>
            <div id="adm-stories-list" class="adm-scroll-list" style="max-height:240px;"></div>
          </div>

          <div class="adm-card">
            <div class="adm-card-head"><h2>Add Verified Reference &amp; Manage Categories</h2></div>
            <form id="form-adm-ref" class="adm-form-compact">
              <div class="adm-grid-2">
                <div class="adm-field"><label for="adm-ref-story">Target Story *</label><select id="adm-ref-story"></select></div>
                <div class="adm-field"><label for="adm-ref-year">Year</label><input type="text" id="adm-ref-year" value="2025"></div>
              </div>
              <div class="adm-field"><label for="adm-ref-title">Reference Title *</label><input type="text" id="adm-ref-title" required></div>
              <div class="adm-grid-2">
                <div class="adm-field"><label for="adm-ref-author">Author / Institution *</label><input type="text" id="adm-ref-author" required></div>
                <div class="adm-field"><label for="adm-ref-url">URL (Optional)</label><input type="url" id="adm-ref-url" placeholder="https://..."></div>
              </div>
              <button type="submit" class="adm-btn adm-btn-sm adm-btn-outline">Add Verified Reference</button>
            </form>
            <hr class="adm-hr">
            <h3 style="margin:0 0 8px;">Artistic Categories</h3>
            <form id="form-adm-cat" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
              <label for="adm-cat-name" class="sr-only">Category name</label>
              <input type="text" id="adm-cat-name" placeholder="New category name" class="adm-input-sm" required>
              <label for="adm-cat-type" class="sr-only">Category type</label>
              <select id="adm-cat-type" class="adm-input-sm">
                <option value="discipline">Discipline</option>
                <option value="region">Region</option>
                <option value="pattern_type">Pattern Type</option>
                <option value="medium">Medium</option>
              </select>
              <button type="submit" class="adm-btn adm-btn-sm adm-btn-primary">Add</button>
            </form>
            <div id="adm-categories-list" class="adm-scroll-list" style="max-height:190px;"></div>
          </div>
        </div>

        <div class="adm-card" style="margin-bottom:20px;">
          <div class="adm-card-head"><h2>Artwork Submissions &amp; Featuring</h2></div>
          <div class="adm-table-wrap">
            <table class="adm-table">
              <thead>
                <tr><th>Artwork</th><th>Type / License</th><th>Status</th><th>Featured</th><th>Actions</th></tr>
              </thead>
              <tbody id="adm-artworks-tbody"></tbody>
            </table>
          </div>
        </div>

        <div class="adm-grid-2">
          <div class="adm-card">
            <div class="adm-card-head"><h2>Reported Content Queue</h2></div>
            <div id="adm-reports-list" class="adm-scroll-list"></div>
          </div>
          <div class="adm-card">
            <div class="adm-card-head"><h2>Copyright Takedown Requests</h2></div>
            <div id="adm-takedowns-list" class="adm-scroll-list"></div>
          </div>
        </div>
      </section>

      <!-- TAB 4: SYSTEM, AI TELEMETRY, LOGS & BACKUP -->
      <section id="adm-panel-system" class="adm-panel">
        <div class="adm-grid-2" style="margin-bottom:20px;">
          <div class="adm-card">
            <div class="adm-card-head"><h2>AI Configuration &amp; Database Backup</h2></div>
            <div id="adm-ai-config-box"></div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;">
              <form method="POST" action="../api/admin/backup.php" style="display:inline;">
                <input type="hidden" name="_csrf" id="adm-backup-csrf" value="<?= htmlspecialchars($csrf, ENT_QUOTES, 'UTF-8') ?>">
                <button type="submit" class="adm-btn adm-btn-gold">Download Full .SQL Database Backup</button>
              </form>
              <button type="button" id="btn-adm-warm-cache" class="adm-btn adm-btn-primary">Warm Demo AI Cache</button>
              <button type="button" id="btn-adm-clear-cache" class="adm-btn adm-btn-outline">Clear AI Response Cache</button>
            </div>
          </div>

          <div class="adm-card">
            <div class="adm-card-head"><h2>Application Settings &amp; Limits</h2></div>
            <form id="form-adm-settings" class="adm-form-compact">
              <div class="adm-grid-2">
                <div class="adm-field"><label for="set-upload-mb">Max Upload Size (MB, 1–15)</label><input type="number" id="set-upload-mb" min="1" max="15"></div>
                <div class="adm-field"><label for="set-rate-max">AI Rate Limit / 5 min</label><input type="number" id="set-rate-max" min="3" max="120"></div>
                <div class="adm-field"><label for="set-daily-quota">Daily AI Quota / User</label><input type="number" id="set-daily-quota" min="5" max="500"></div>
                <div class="adm-field"><label for="set-cache-ttl">AI Cache TTL (seconds, up to 7d)</label><input type="number" id="set-cache-ttl" min="60" max="604800"></div>
              </div>
              <div class="adm-field">
                <label for="set-uploads-en">Community Uploads</label>
                <select id="set-uploads-en">
                  <option value="1">Enabled</option>
                  <option value="0">Temporarily Paused</option>
                </select>
              </div>
              <div class="adm-field">
                <label for="set-banner">Optional Platform Notice Banner</label>
                <input type="text" id="set-banner" placeholder="Leave blank for normal operation">
              </div>
              <button type="submit" class="adm-btn adm-btn-primary">Save Application Settings</button>
            </form>
          </div>
        </div>

        <div class="adm-card" style="margin-bottom:20px;">
          <div class="adm-card-head"><h2>Recent AI API Calls, Latencies &amp; Failures</h2></div>
          <div class="adm-table-wrap">
            <table class="adm-table">
              <thead><tr><th>Time</th><th>Endpoint</th><th>Model</th><th>Status</th><th>Latency</th><th>Lang</th><th>Actor</th></tr></thead>
              <tbody id="adm-ailogs-tbody"></tbody>
            </table>
          </div>
        </div>

        <div class="adm-grid-2">
          <div class="adm-card">
            <div class="adm-card-head"><h2>Admin Audit Log</h2></div>
            <div id="adm-audit-list" class="adm-scroll-list"></div>
          </div>
          <div class="adm-card">
            <div class="adm-card-head"><h2>Application Error Log (Latest 60 Lines)</h2></div>
            <pre id="adm-error-log" class="adm-code-log"></pre>
          </div>
        </div>
      </section>
    <?php endif; ?>
  </main>

  <div id="adm-toast" class="adm-toast" role="status" aria-live="polite"></div>

  <script>
    window.__MB_ADMIN_BOOT__ = <?= json_encode([
        'csrfToken' => $csrf,
        'isAdmin'   => $isAdmin,
        'adminId'   => $isAdmin ? (int)$user['id'] : null,
    ], JSON_UNESCAPED_SLASHES) ?>;
  </script>
  <script src="admin.js"></script>
</body>
</html>

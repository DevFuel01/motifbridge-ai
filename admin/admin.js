/**
 * MotifBridge AI — Protected Admin Dashboard Controller
 */
(() => {
  'use strict';

  const BOOT = window.__MB_ADMIN_BOOT__ || {};
  let csrf = BOOT.csrfToken || '';
  let cachedStories = [];

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  function toast(msg, isErr = false) {
    const el = document.getElementById('adm-toast');
    if (!el) return;
    el.textContent = msg;
    el.style.background = isErr ? '#9B1C1C' : '#172554';
    el.style.display = 'block';
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { el.style.display = 'none'; }, 3600);
  }

  async function req(url, opts = {}) {
    const method = (opts.method || 'GET').toUpperCase();
    const headers = {};
    let body = opts.body;
    if (method !== 'GET') headers['X-CSRF-Token'] = csrf;
    if (body && !(body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(body);
    }
    const res = await fetch(url, { method, headers, body, credentials: 'same-origin' });
    const data = await res.json().catch(() => ({ ok: false, error: 'Invalid server response' }));
    if (data.csrf_token) {
      csrf = data.csrf_token;
      const bCsrf = document.getElementById('adm-backup-csrf');
      if (bCsrf) bCsrf.value = csrf;
    }
    if (!res.ok || data.ok === false) {
      throw new Error(data.error || `HTTP ${res.status}`);
    }
    return data;
  }

  // Admin Login Gate
  async function loginAdmin(email, password) {
    const errBox = document.getElementById('adm-login-error');
    if (errBox) errBox.style.display = 'none';
    try {
      const res = await req('../auth/login.php', { method: 'POST', body: { email, password } });
      if ((res.user?.role || '') !== 'admin') {
        throw new Error('This account does not have administrator privileges.');
      }
      window.location.reload();
    } catch (err) {
      if (errBox) {
        errBox.textContent = err.message;
        errBox.style.display = 'block';
      }
    }
  }

  document.getElementById('form-admin-login')?.addEventListener('submit', (e) => {
    e.preventDefault();
    loginAdmin(document.getElementById('adm-email').value, document.getElementById('adm-password').value);
  });
  document.getElementById('btn-fill-admin-demo')?.addEventListener('click', () => {
    loginAdmin('admin@motifbridge.ai', 'AdminInnovArt2027!');
  });
  document.getElementById('btn-admin-logout')?.addEventListener('click', async () => {
    try {
      await req('../auth/logout.php', { method: 'POST', body: {} });
      window.location.reload();
    } catch (err) { toast(err.message, true); }
  });

  if (!BOOT.isAdmin) return;

  // Tab switching
  document.querySelectorAll('[data-adm-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-adm-tab');
      document.querySelectorAll('[data-adm-tab]').forEach((b) => b.classList.toggle('active', b === btn));
      document.querySelectorAll('.adm-panel').forEach((p) => p.classList.toggle('active', p.id === `adm-panel-${target}`));
      if (target === 'overview') loadOverview();
      if (target === 'users') loadUsers();
      if (target === 'content') loadContent();
      if (target === 'system') loadSystem();
    });
  });

  // 1. OVERVIEW
  async function loadOverview() {
    try {
      const d = await req('../api/admin/dashboard.php');
      const s = d.stats;
      document.getElementById('adm-kpi-grid').innerHTML = `
        <div class="adm-kpi"><div class="num">${s.total_users}</div><div class="lbl">Registered Users</div><div class="sub">${s.active_users} active • ${s.suspended_users} suspended</div></div>
        <div class="adm-kpi"><div class="num">${s.total_artworks}</div><div class="lbl">Gallery Artworks</div><div class="sub">${s.community_submissions} community uploads • ${s.featured_artworks} featured</div></div>
        <div class="adm-kpi"><div class="num">${s.total_creations}</div><div class="lbl">Saved Creations</div><div class="sub">${s.pattern_creations} patterns • ${s.remix_creations} remixes • ${s.design_concepts} concepts</div></div>
        <div class="adm-kpi"><div class="num">${s.total_analyses + s.coach_sessions}</div><div class="lbl">AI Activity Records</div><div class="sub">${s.total_analyses} analyses • ${s.coach_sessions} coach • ${s.open_reports + s.open_takedowns} open flags</div></div>
      `;

      const ai = d.ai_summary;
      document.getElementById('adm-ai-summary').innerHTML = `
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:12px;">
          <div class="adm-item"><strong>${ai.total_calls}</strong><br><span style="font-size:0.74rem;">Total Calls</span></div>
          <div class="adm-item"><strong>${ai.live_calls}</strong><br><span style="font-size:0.74rem;">Live Gemini</span></div>
          <div class="adm-item"><strong>${ai.cache_hits}</strong><br><span style="font-size:0.74rem;">Cache Hits</span></div>
          <div class="adm-item"><strong>${ai.avg_latency_ms} ms</strong><br><span style="font-size:0.74rem;">Avg Latency (${ai.failed_calls} fails)</span></div>
        </div>
        ${(ai.by_endpoint || []).length ? ai.by_endpoint.map((ep) => `
          <div class="adm-item" style="display:flex;justify-content:space-between;">
            <strong>/api/${esc(ep.endpoint)}.php</strong>
            <span>${ep.calls} calls • ${ep.cached} cached • ${ep.failures} fail • ${ep.avg_ms || 0} ms</span>
          </div>
        `).join('') : '<p class="adm-muted">No AI telemetry calls logged yet in this session.</p>'}
      `;

      document.getElementById('adm-recent-activity').innerHTML = (d.recent_activity || []).length
        ? d.recent_activity.map((a) => `
          <div class="adm-item">
            <strong>${esc(a.actor_name)}</strong> <span class="adm-badge adm-badge-indigo">${esc(a.activity_type)}</span>
            <div>${esc(a.summary)}</div>
            <div style="font-size:0.72rem;color:var(--text-muted);">${esc(a.created_at)}</div>
          </div>
        `).join('')
        : '<p class="adm-muted">No recent activity recorded yet.</p>';
    } catch (err) { toast(err.message, true); }
  }

  document.getElementById('btn-adm-refresh')?.addEventListener('click', loadOverview);

  // 2. USERS
  async function loadUsers() {
    try {
      const q = document.getElementById('adm-user-q')?.value?.trim() || '';
      const st = document.getElementById('adm-user-status')?.value || '';
      const d = await req(`../api/admin/users.php?q=${encodeURIComponent(q)}&status=${encodeURIComponent(st)}`);
      document.getElementById('adm-users-tbody').innerHTML = (d.users || []).map((u) => `
        <tr>
          <td><strong>${esc(u.display_name || u.full_name)}</strong><br><span style="font-size:0.76rem;color:var(--text-muted);">${esc(u.email)} ${u.country ? '• ' + esc(u.country) : ''}</span></td>
          <td>
            <select name="user_role_${u.id}" aria-label="Role for ${esc(u.email)}" data-user-role="${u.id}" class="adm-input-sm" style="min-width:110px;">
              ${['creator', 'educator', 'curator', 'admin'].map((r) => `<option value="${r}" ${u.role === r ? 'selected' : ''}>${r}</option>`).join('')}
            </select>
          </td>
          <td><span class="adm-badge ${u.account_status === 'active' ? 'adm-badge-sage' : 'adm-badge-danger'}">${esc(u.account_status)}</span>${u.suspended_reason ? `<div style="font-size:0.72rem;color:var(--text-muted);">${esc(u.suspended_reason)}</div>` : ''}</td>
          <td>${u.creations_count} projects / ${u.uploads_count} uploads</td>
          <td style="display:flex;gap:6px;flex-wrap:wrap;">
            ${u.account_status === 'active'
              ? `<button type="button" class="adm-btn adm-btn-sm adm-btn-danger" data-user-suspend="${u.id}" ${u.id === BOOT.adminId ? 'disabled' : ''}>Suspend</button>`
              : `<button type="button" class="adm-btn adm-btn-sm adm-btn-primary" data-user-restore="${u.id}">Restore</button>`
            }
          </td>
        </tr>
      `).join('');
    } catch (err) { toast(err.message, true); }
  }

  document.getElementById('btn-adm-user-search')?.addEventListener('click', loadUsers);
  document.addEventListener('change', async (e) => {
    const sel = e.target.closest('[data-user-role]');
    if (!sel) return;
    try {
      const res = await req('../api/admin/users.php', { method: 'POST', body: { action: 'set_role', user_id: Number(sel.getAttribute('data-user-role')), role: sel.value } });
      toast(res.message);
    } catch (err) { toast(err.message, true); loadUsers(); }
  });
  document.addEventListener('click', async (e) => {
    const sus = e.target.closest('[data-user-suspend]');
    if (sus) {
      const reason = window.prompt('Suspension reason (logged in audit trail):', 'Policy violation / moderation review');
      if (reason === null) return;
      try {
        const res = await req('../api/admin/users.php', { method: 'POST', body: { action: 'suspend', user_id: Number(sus.getAttribute('data-user-suspend')), reason } });
        toast(res.message);
        loadUsers();
      } catch (err) { toast(err.message, true); }
    }
    const rst = e.target.closest('[data-user-restore]');
    if (rst) {
      try {
        const res = await req('../api/admin/users.php', { method: 'POST', body: { action: 'restore', user_id: Number(rst.getAttribute('data-user-restore')) } });
        toast(res.message);
        loadUsers();
      } catch (err) { toast(err.message, true); }
    }
  });

  // 3. CONTENT & MODERATION
  async function loadContent() {
    try {
      const d = await req('../api/admin/content.php');
      cachedStories = d.stories || [];

      document.getElementById('adm-stories-list').innerHTML = cachedStories.map((s) => `
        <div class="adm-item" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div><strong>${esc(s.title)}</strong><div style="font-size:0.74rem;color:var(--text-muted);">${esc(s.region)} • ${(s.references || []).length} refs</div></div>
          <button type="button" class="adm-btn adm-btn-sm adm-btn-outline" data-edit-story="${s.id}">Edit</button>
        </div>
      `).join('');

      const refSel = document.getElementById('adm-ref-story');
      if (refSel) {
        refSel.innerHTML = cachedStories.map((s) => `<option value="${s.id}">${esc(s.title)}</option>`).join('');
      }

      document.getElementById('adm-categories-list').innerHTML = (d.categories || []).map((c) => `
        <div class="adm-item" style="display:flex;justify-content:space-between;align-items:center;">
          <span><strong>${esc(c.name)}</strong> <span class="adm-badge adm-badge-indigo">${esc(c.category_type)}</span></span>
          <button type="button" class="adm-btn adm-btn-sm adm-btn-danger" data-del-cat="${c.id}">Remove</button>
        </div>
      `).join('');

      document.getElementById('adm-artworks-tbody').innerHTML = (d.artworks || []).map((a) => `
        <tr>
          <td><strong>${esc(a.title)}</strong><br><span style="font-size:0.74rem;color:var(--text-muted);">${esc(a.discipline)} • ${esc(a.region)} • by ${esc(a.creator_name || 'Studio')}</span></td>
          <td><span class="adm-badge adm-badge-indigo">${esc(a.ownership_type || 'study')}</span><br><span style="font-size:0.72rem;">${esc(a.license_type)}</span></td>
          <td><span class="adm-badge ${a.approval_status === 'approved' ? 'adm-badge-sage' : 'adm-badge-danger'}">${esc(a.approval_status)}</span></td>
          <td>${a.is_featured ? '<span class="adm-badge adm-badge-gold">Featured</span>' : 'Standard'}</td>
          <td style="display:flex;gap:5px;flex-wrap:wrap;">
            <button type="button" class="adm-btn adm-btn-sm adm-btn-outline" data-art-mod="${a.id}" data-sub="toggle_feature">${a.is_featured ? 'Unfeature' : 'Feature'}</button>
            ${a.approval_status !== 'approved' ? `<button type="button" class="adm-btn adm-btn-sm adm-btn-primary" data-art-mod="${a.id}" data-sub="approved">Approve</button>` : ''}
            ${a.approval_status !== 'removed' ? `<button type="button" class="adm-btn adm-btn-sm adm-btn-danger" data-art-mod="${a.id}" data-sub="removed">Remove</button>` : ''}
          </td>
        </tr>
      `).join('');

      document.getElementById('adm-reports-list').innerHTML = (d.reports || []).length ? d.reports.map((r) => `
        <div class="adm-item">
          <div style="display:flex;justify-content:space-between;">
            <strong>Report #${r.id} — ${esc(r.reason)}</strong>
            <span class="adm-badge ${r.status === 'open' ? 'adm-badge-danger' : 'adm-badge-sage'}">${esc(r.status)}</span>
          </div>
          <div style="font-size:0.8rem;margin:4px 0;">${esc(r.artwork_title || '')} ${r.comment_body ? '• Comment: "' + esc(r.comment_body) + '"' : ''}</div>
          <div style="font-size:0.78rem;color:var(--text-secondary);">${esc(r.details || '')}</div>
          ${r.status === 'open' ? `
            <div style="display:flex;gap:6px;margin-top:8px;">
              <button type="button" class="adm-btn adm-btn-sm adm-btn-outline" data-resolve-rep="${r.id}" data-rem="0">Mark Resolved</button>
              <button type="button" class="adm-btn adm-btn-sm adm-btn-danger" data-resolve-rep="${r.id}" data-rem="1">Resolve &amp; Hide/Remove Content</button>
            </div>
          ` : ''}
        </div>
      `).join('') : '<p class="adm-muted">No reported content in queue.</p>';

      document.getElementById('adm-takedowns-list').innerHTML = (d.takedowns || []).length ? d.takedowns.map((t) => `
        <div class="adm-item">
          <div style="display:flex;justify-content:space-between;">
            <strong>Takedown #${t.id} — ${esc(t.rights_basis)}</strong>
            <span class="adm-badge ${t.status === 'open' ? 'adm-badge-danger' : 'adm-badge-sage'}">${esc(t.status)}</span>
          </div>
          <div style="font-size:0.8rem;margin:4px 0;"><strong>Target:</strong> ${esc(t.target_reference)} • <strong>Claimant:</strong> ${esc(t.claimant_name)} (${esc(t.claimant_email)})</div>
          <div style="font-size:0.78rem;color:var(--text-secondary);">${esc(t.evidence_details)}</div>
          ${(t.status === 'open' || t.status === 'under_review') ? `
            <div style="display:flex;gap:6px;margin-top:8px;">
              <button type="button" class="adm-btn adm-btn-sm adm-btn-danger" data-resolve-td="${t.id}" data-st="upheld_removed">Uphold &amp; Remove</button>
              <button type="button" class="adm-btn adm-btn-sm adm-btn-outline" data-resolve-td="${t.id}" data-st="dismissed">Dismiss</button>
            </div>
          ` : ''}
        </div>
      `).join('') : '<p class="adm-muted">No copyright takedown requests.</p>';
    } catch (err) { toast(err.message, true); }
  }

  document.getElementById('btn-adm-new-story')?.addEventListener('click', () => {
    document.getElementById('form-adm-story').reset();
    document.getElementById('adm-st-id').value = '';
    document.getElementById('adm-story-form-title').textContent = 'Add New Cultural Story';
  });

  document.getElementById('form-adm-story')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const res = await req('../api/admin/content.php', {
        method: 'POST',
        body: {
          action: 'save_story',
          id: document.getElementById('adm-st-id').value || null,
          title: document.getElementById('adm-st-title').value,
          cultural_tradition: document.getElementById('adm-st-trad').value,
          discipline: document.getElementById('adm-st-disc').value,
          region: document.getElementById('adm-st-reg').value,
          country: document.getElementById('adm-st-country').value,
          community: document.getElementById('adm-st-comm').value,
          summary: document.getElementById('adm-st-sum').value,
          historical_context: document.getElementById('adm-st-hist').value,
        },
      });
      toast(res.message);
      document.getElementById('form-adm-story').reset();
      document.getElementById('adm-st-id').value = '';
      loadContent();
    } catch (err) { toast(err.message, true); }
  });

  document.getElementById('form-adm-ref')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const res = await req('../api/admin/content.php', {
        method: 'POST',
        body: {
          action: 'add_reference',
          story_id: Number(document.getElementById('adm-ref-story').value),
          title: document.getElementById('adm-ref-title').value,
          author_or_institution: document.getElementById('adm-ref-author').value,
          publication_year: document.getElementById('adm-ref-year').value,
          url: document.getElementById('adm-ref-url').value,
        },
      });
      toast(res.message);
      e.target.reset();
      loadContent();
    } catch (err) { toast(err.message, true); }
  });

  document.getElementById('form-adm-cat')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const res = await req('../api/admin/content.php', {
        method: 'POST',
        body: { action: 'add_category', name: document.getElementById('adm-cat-name').value, category_type: document.getElementById('adm-cat-type').value },
      });
      toast(res.message);
      e.target.reset();
      loadContent();
    } catch (err) { toast(err.message, true); }
  });

  document.addEventListener('click', async (e) => {
    const edSt = e.target.closest('[data-edit-story]');
    if (edSt) {
      const st = cachedStories.find((x) => x.id === Number(edSt.getAttribute('data-edit-story')));
      if (!st) return;
      document.getElementById('adm-story-form-title').textContent = `Editing Story #${st.id}`;
      document.getElementById('adm-st-id').value = st.id;
      document.getElementById('adm-st-title').value = st.title || '';
      document.getElementById('adm-st-trad').value = st.cultural_tradition || '';
      document.getElementById('adm-st-disc').value = st.discipline || '';
      document.getElementById('adm-st-reg').value = st.region || '';
      document.getElementById('adm-st-country').value = st.country || '';
      document.getElementById('adm-st-comm').value = st.community || '';
      document.getElementById('adm-st-sum').value = st.summary || '';
      document.getElementById('adm-st-hist').value = st.historical_context || '';
    }
    const delCat = e.target.closest('[data-del-cat]');
    if (delCat) {
      try {
        const res = await req('../api/admin/content.php', { method: 'POST', body: { action: 'delete_category', id: Number(delCat.getAttribute('data-del-cat')) } });
        toast(res.message);
        loadContent();
      } catch (err) { toast(err.message, true); }
    }
    const artMod = e.target.closest('[data-art-mod]');
    if (artMod) {
      try {
        const res = await req('../api/admin/content.php', {
          method: 'POST',
          body: { action: 'artwork_status', artwork_id: Number(artMod.getAttribute('data-art-mod')), sub_action: artMod.getAttribute('data-sub') },
        });
        toast(res.message);
        loadContent();
      } catch (err) { toast(err.message, true); }
    }
    const resRep = e.target.closest('[data-resolve-rep]');
    if (resRep) {
      try {
        const res = await req('../api/admin/content.php', {
          method: 'POST',
          body: { action: 'resolve_report', report_id: Number(resRep.getAttribute('data-resolve-rep')), status: 'resolved', remove_target: resRep.getAttribute('data-rem') === '1' },
        });
        toast(res.message);
        loadContent();
      } catch (err) { toast(err.message, true); }
    }
    const resTd = e.target.closest('[data-resolve-td]');
    if (resTd) {
      const notes = window.prompt('Resolution notes (optional):', 'Reviewed per MotifBridge ownership & heritage policy.') ?? '';
      try {
        const res = await req('../api/admin/content.php', {
          method: 'POST',
          body: { action: 'resolve_takedown', takedown_id: Number(resTd.getAttribute('data-resolve-td')), status: resTd.getAttribute('data-st'), resolution_notes: notes },
        });
        toast(res.message);
        loadContent();
      } catch (err) { toast(err.message, true); }
    }
  });

  // 4. SYSTEM, AI TELEMETRY, LOGS & BACKUP
  async function loadSystem() {
    try {
      const d = await req('../api/admin/system.php');
      const ac = d.ai_config;
      document.getElementById('adm-ai-config-box').innerHTML = `
        <div class="adm-item"><strong>Gemini API Status:</strong> <span class="adm-badge ${ac.gemini_configured ? 'adm-badge-sage' : 'adm-badge-danger'}">${ac.gemini_configured ? 'Live Configured (Server-Side Only)' : 'Unconfigured'}</span></div>
        <div class="adm-item"><strong>Primary Model:</strong> <code>${esc(ac.primary_model)}</code> • <strong>Fallbacks:</strong> <code>${esc(ac.fallback_models)}</code></div>
        <div class="adm-item"><strong>Runtime:</strong> PHP ${esc(ac.php_version)} • ${ac.db_tables_count} MariaDB/MySQL Tables • ${ac.active_cache_rows} active AI cache entries</div>
      `;

      const setVal = (id, key) => { const el = document.getElementById(id); if (el && d.settings?.[key]) el.value = d.settings[key].setting_value; };
      setVal('set-upload-mb', 'max_upload_mb');
      setVal('set-rate-max', 'ai_rate_limit_max');
      setVal('set-daily-quota', 'ai_daily_user_quota');
      setVal('set-cache-ttl', 'ai_cache_ttl_seconds');
      setVal('set-uploads-en', 'community_uploads_enabled');
      setVal('set-banner', 'maintenance_banner');

      document.getElementById('adm-ailogs-tbody').innerHTML = (d.ai_logs || []).length
        ? d.ai_logs.map((l) => `
          <tr>
            <td style="font-size:0.75rem;">${esc(l.created_at)}</td>
            <td><code>${esc(l.endpoint)}</code></td>
            <td style="font-size:0.76rem;">${esc(l.model || '—')}</td>
            <td><span class="adm-badge ${l.ai_status === 'live' || l.ai_status === 'cached' ? 'adm-badge-sage' : 'adm-badge-danger'}">${esc(l.ai_status)}${l.error_code ? ' (' + esc(l.error_code) + ')' : ''}</span></td>
            <td>${l.response_time_ms} ms</td>
            <td>${esc(l.language_code)}</td>
            <td>${esc(l.actor)}</td>
          </tr>
        `).join('')
        : '<tr><td colspan="7" class="adm-muted">No AI telemetry calls logged yet.</td></tr>';

      document.getElementById('adm-audit-list').innerHTML = (d.audit_logs || []).map((a) => `
        <div class="adm-item">
          <strong>${esc(a.action)}</strong> by ${esc(a.admin_name)}
          <div style="font-size:0.76rem;color:var(--text-secondary);">${esc(a.target_type || '')} ${a.target_id ? '#' + a.target_id : ''} ${a.details_json ? '• ' + esc(a.details_json) : ''}</div>
          <div style="font-size:0.72rem;color:var(--text-muted);">${esc(a.created_at)} • IP ${esc(a.ip_address || '')}</div>
        </div>
      `).join('');

      document.getElementById('adm-error-log').textContent = (d.error_logs || []).length
        ? d.error_logs.join('\n')
        : 'No application errors recorded in storage/logs/app.log.';
    } catch (err) { toast(err.message, true); }
  }

  document.getElementById('form-adm-settings')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const res = await req('../api/admin/system.php', {
        method: 'POST',
        body: {
          action: 'save_settings',
          settings: {
            max_upload_mb: Number(document.getElementById('set-upload-mb').value),
            ai_rate_limit_max: Number(document.getElementById('set-rate-max').value),
            ai_daily_user_quota: Number(document.getElementById('set-daily-quota').value),
            ai_cache_ttl_seconds: Number(document.getElementById('set-cache-ttl').value),
            community_uploads_enabled: Number(document.getElementById('set-uploads-en').value),
            maintenance_banner: document.getElementById('set-banner').value,
          },
        },
      });
      toast(res.message);
      loadSystem();
    } catch (err) { toast(err.message, true); }
  });

  document.getElementById('btn-adm-warm-cache')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    const orig = btn.textContent;
    btn.textContent = 'Warming Demo Cache…';
    try {
      const res = await req('../api/admin/system.php', { method: 'POST', body: { action: 'warm_ai_cache' } });
      toast(res.message);
      loadSystem();
    } catch (err) { toast(err.message, true); }
    finally {
      btn.disabled = false;
      btn.textContent = orig;
    }
  });

  document.getElementById('btn-adm-clear-cache')?.addEventListener('click', async () => {
    try {
      const res = await req('../api/admin/system.php', { method: 'POST', body: { action: 'clear_ai_cache' } });
      toast(res.message);
      loadSystem();
    } catch (err) { toast(err.message, true); }
  });

  loadOverview();
})();

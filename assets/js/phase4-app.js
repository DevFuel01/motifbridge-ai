/**
 * MotifBridge AI — Phase 4 Unified Frontend Controller
 * Powers:
 *  - Section 15: Artwork Ownership 4-Category Taxonomy, Licenses, Permissions, Contribution History & Takedowns
 *  - Section 16: 5-Language Selector (EN/HA/YO/IG/FR) + Cultural Term Preservation
 *  - Section 17: Persistent Notifications Bell, Drawer & Non-Promotional Preferences
 *  - Section 20: Export & Download Center triggers + PDF Analysis Report
 *  - Section 21: Unified Global Search & Discovery Intelligence (7 Entities + Autocomplete + Popular/Recent)
 *  - Section 22: Streamlined 8-Item Navigation + Protected Admin Link
 */
window.MotifPhase4 = (() => {
  'use strict';

  let APP = null;
  const API = window.MotifAPI;
  let searchDebounce = null;
  let activeSearchScope = 'all';

  const OWNERSHIP_META = {
    original_artist: {
      badge: 'badge-sage',
      i18n: 'own_original',
      fallback: "Artist's Original Artwork",
      desc: 'Original work authored and owned by the credited artist.',
    },
    traditional_expression: {
      badge: 'badge-gold',
      i18n: 'own_traditional',
      fallback: 'Traditional Cultural Expression (Community Heritage)',
      desc: 'Heritage expression belonging to its originating community. MotifBridge AI claims no ownership and grants no legal rights over traditional cultural expressions.',
    },
    ai_assisted: {
      badge: 'badge-indigo',
      i18n: 'own_ai_assisted',
      fallback: 'AI-Assisted Interpretation / Remix',
      desc: 'Created with AI guidance or deterministic visual remixing; original creator attribution must be preserved.',
    },
    newly_generated: {
      badge: 'badge-indigo',
      i18n: 'own_newly_gen',
      fallback: 'Newly Generated Algorithmic Composition',
      desc: 'Algorithmically generated digital study inspired broadly by geometric structure—distinct from historical community artifacts.',
    },
  };

  function ownershipBadgeHtml(type) {
    const m = OWNERSHIP_META[type] || OWNERSHIP_META.newly_generated;
    const lbl = window.MotifI18n ? window.MotifI18n.t(m.i18n, m.fallback) : m.fallback;
    return `<span class="badge ${m.badge}">${API.escapeHtml(lbl)}</span>`;
  }

  /* ========================================================================
     1. STREAMLINED 8-ITEM NAVIGATION & DROPDOWNS
     ======================================================================== */
  function initStreamlinedNav() {
    // Dropdown menus (Create & Learn)
    document.querySelectorAll('.nav-dropdown-trigger').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const wrap = btn.closest('.nav-dropdown');
        const wasOpen = wrap.classList.contains('open');
        document.querySelectorAll('.nav-dropdown.open').forEach((d) => {
          d.classList.remove('open');
          d.querySelector('.nav-dropdown-trigger')?.setAttribute('aria-expanded', 'false');
        });
        if (!wasOpen) {
          wrap.classList.add('open');
          btn.setAttribute('aria-expanded', 'true');
        } else {
          btn.setAttribute('aria-expanded', 'false');
        }
      });
    });

    document.addEventListener('click', () => {
      document.querySelectorAll('.nav-dropdown.open').forEach((d) => {
        d.classList.remove('open');
        d.querySelector('.nav-dropdown-trigger')?.setAttribute('aria-expanded', 'false');
      });
    });

    // Community nav shortcut -> opens Explore filtered to Community / Showcase
    document.querySelectorAll('[data-nav-community]').forEach((btn) => {
      btn.addEventListener('click', () => {
        APP.navigate('explore');
        const pill = document.querySelector('[data-explore-collection="community"]');
        if (pill) pill.click();
      });
    });

    // Profile nav shortcut -> Workspace Profile subtab (or Auth modal if guest)
    document.querySelectorAll('[data-nav-profile]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!APP.STATE.user) {
          APP.openModal('modal-auth');
          return;
        }
        APP.navigate('creations');
        setTimeout(() => {
          document.querySelector('[data-workspace-subtab="profile"]')?.click();
        }, 120);
      });
    });

    updateAdminAndBellUI();
  }

  function updateAdminAndBellUI() {
    const user = APP?.STATE?.user;
    const admLink = document.getElementById('nav-admin-link');
    if (admLink) {
      admLink.style.display = (user && user.role === 'admin') ? 'inline-flex' : 'none';
    }
    const bellBtn = document.getElementById('btn-open-notifications');
    if (bellBtn) {
      bellBtn.style.display = 'inline-grid';
    }
    if (user) {
      loadNotifications();
    } else {
      const badge = document.getElementById('notif-unread-badge');
      if (badge) badge.style.display = 'none';
    }
  }

  /* ========================================================================
     2. MULTILINGUAL SELECTOR (EN / HA / YO / IG / FR)
     ======================================================================== */
  function initMultilingual() {
    window.MotifI18n?.init();
    const sel = document.getElementById('lang-selector');
    sel?.addEventListener('change', async (e) => {
      const code = e.target.value;
      await window.MotifI18n.setLang(code, true);
      const langObj = window.MotifI18n.LANGUAGES[code];
      API.toast(`Language switched to ${langObj?.label || code} (cultural terms preserved).`, 'success');
    });

    // Inject localized educational summary note inside story modal when language != en
    window.addEventListener('mb:langchange', () => {
      window.MotifI18n?.applyDomTranslations();
    });
  }

  /* ========================================================================
     3. PERSISTENT NOTIFICATIONS CENTER & PREFERENCES
     ======================================================================== */
  async function loadNotifications() {
    if (!APP?.STATE?.user) return;
    try {
      const res = await API.request('api/notifications.php');
      const badge = document.getElementById('notif-unread-badge');
      if (badge) {
        if (res.unread_count > 0) {
          badge.textContent = res.unread_count > 9 ? '9+' : String(res.unread_count);
          badge.style.display = 'grid';
        } else {
          badge.style.display = 'none';
        }
      }
      renderNotificationsModal(res.notifications || [], res.preferences || {});
    } catch { /* non-blocking */ }
  }

  function renderNotificationsModal(items, prefs) {
    const listEl = document.getElementById('notifications-list-slot');
    if (listEl) {
      listEl.innerHTML = items.length ? items.map((n) => `
        <button type="button" class="notif-row ${n.is_read ? 'read' : 'unread'}" data-notif-id="${n.id}" data-notif-hash="${API.escapeHtml(n.action_hash || '')}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:3px;">
            <strong>${API.escapeHtml(n.title)}</strong>
            <span class="badge ${n.category === 'security' ? 'badge-terracotta' : 'badge-indigo'}">${API.escapeHtml(APP.formatLabel(n.category))}</span>
          </div>
          <div style="font-size:0.82rem;color:var(--text-secondary);text-align:left;">${API.escapeHtml(n.message)}</div>
          <div style="font-size:0.72rem;color:var(--text-muted);margin-top:4px;">${API.escapeHtml(n.created_at)}</div>
        </button>
      `).join('') : `<div class="empty-state" style="padding:20px;"><p>${API.escapeHtml(window.MotifI18n?.t('notif_empty') || 'No notifications yet.')}</p></div>`;
    }

    const prefForm = document.getElementById('form-notif-prefs');
    if (prefForm && prefs) {
      Object.entries(prefs).forEach(([k, val]) => {
        const cb = prefForm.querySelector(`[name="${k}"]`);
        if (cb) cb.checked = Boolean(val);
      });
    }
  }

  function initNotifications() {
    document.getElementById('btn-open-notifications')?.addEventListener('click', () => {
      if (!APP.STATE.user) {
        API.toast('Sign in to view your workspace notifications and preferences.', 'info');
        APP.openModal('modal-auth');
        return;
      }
      loadNotifications();
      APP.openModal('modal-notifications');
    });

    document.getElementById('btn-notif-mark-all')?.addEventListener('click', async () => {
      try {
        await API.request('api/notifications.php', { method: 'POST', body: { action: 'mark_all_read' } });
        API.toast('All notifications marked read.', 'success');
        loadNotifications();
      } catch (err) { API.toast(err.message, 'error'); }
    });

    document.getElementById('form-notif-prefs')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const prefs = {};
      ['welcome', 'project_saved', 'processing', 'ai_complete', 'community', 'featured_collection', 'security'].forEach((k) => {
        prefs[k] = Boolean(e.target.querySelector(`[name="${k}"]`)?.checked);
      });
      try {
        const res = await API.request('api/notifications.php', { method: 'POST', body: { action: 'update_prefs', preferences: prefs } });
        API.toast(res.message, 'success');
      } catch (err) { API.toast(err.message, 'error'); }
    });

    document.addEventListener('click', async (e) => {
      const row = e.target.closest('[data-notif-id]');
      if (!row) return;
      const id = Number(row.getAttribute('data-notif-id'));
      const hash = (row.getAttribute('data-notif-hash') || '').replace('#', '');
      try {
        await API.request('api/notifications.php', { method: 'POST', body: { action: 'mark_read', id } });
      } catch { /* ignore */ }
      APP.closeModal('modal-notifications');
      if (hash) APP.navigate(hash);
      loadNotifications();
    });
  }

  /* ========================================================================
     4. UNIFIED GLOBAL SEARCH & DISCOVERY INTELLIGENCE (7 ENTITIES)
     ======================================================================== */
  function saveLocalRecentSearch(q) {
    if (!q || q.length < 2) return;
    try {
      const list = JSON.parse(localStorage.getItem('mb_recent_searches') || '[]');
      const next = [q, ...list.filter((x) => x.toLowerCase() !== q.toLowerCase())].slice(0, 6);
      localStorage.setItem('mb_recent_searches', JSON.stringify(next));
    } catch { /* ignore */ }
  }

  async function loadSearchMeta() {
    const slot = document.getElementById('gsearch-meta-slot');
    if (!slot) return;
    let localRecent = [];
    try { localRecent = JSON.parse(localStorage.getItem('mb_recent_searches') || '[]'); } catch { /* ignore */ }

    try {
      const res = await API.request('api/search.php?meta=1');
      const recent = (res.recent_searches && res.recent_searches.length) ? res.recent_searches : localRecent;
      const popular = res.popular_searches || [];
      slot.innerHTML = `
        ${recent.length ? `<div style="margin-bottom:8px;"><span class="field-label" style="margin-right:6px;">Recent:</span>${recent.map((q) => `<button type="button" class="btn btn-sm btn-outline" style="padding:3px 9px;font-size:0.75rem;margin:2px;" data-gsearch-chip="${API.escapeHtml(q)}">${API.escapeHtml(q)}</button>`).join('')}</div>` : ''}
        ${popular.length ? `<div><span class="field-label" style="margin-right:6px;">Popular Searches:</span>${popular.map((p) => `<button type="button" class="btn btn-sm btn-outline" style="padding:3px 9px;font-size:0.75rem;margin:2px;" data-gsearch-chip="${API.escapeHtml(p.query)}">${API.escapeHtml(p.query)} (${p.count})</button>`).join('')}</div>` : '<div style="font-size:0.78rem;color:var(--text-muted);">Try searching: <button type="button" class="btn btn-sm btn-outline" style="padding:2px 8px;font-size:0.74rem;" data-gsearch-chip="Adire">Adire</button> <button type="button" class="btn btn-sm btn-outline" style="padding:2px 8px;font-size:0.74rem;" data-gsearch-chip="Kente">Kente</button> <button type="button" class="btn btn-sm btn-outline" style="padding:2px 8px;font-size:0.74rem;" data-gsearch-chip="Beadwork">Beadwork</button> <button type="button" class="btn btn-sm btn-outline" style="padding:2px 8px;font-size:0.74rem;" data-gsearch-chip="Symmetry">Symmetry</button></div>'}
      `;
    } catch { /* ignore */ }
  }

  async function executeGlobalSearch(query, logSearch = true) {
    const out = document.getElementById('gsearch-results');
    const sugBox = document.getElementById('gsearch-suggestions');
    if (!out) return;
    const q = (query || '').trim();
    if (!q) {
      out.innerHTML = '<div class="empty-state" style="padding:20px;"><p>Search across artworks, cultural traditions, stories, artists, pattern categories, projects, and coaching lessons.</p></div>';
      return;
    }
    if (logSearch) saveLocalRecentSearch(q);
    out.innerHTML = '<div class="empty-state" style="padding:18px;"><span class="spinner"></span></div>';

    try {
      const reg = document.getElementById('gsearch-region')?.value || '';
      const res = await API.request(`api/search.php?q=${encodeURIComponent(q)}&scope=${encodeURIComponent(activeSearchScope)}&region=${encodeURIComponent(reg)}${logSearch ? '' : '&no_log=1'}`);
      if (sugBox) sugBox.style.display = 'none';
      const r = res.results || {};
      if (!res.total) {
        out.innerHTML = `<div class="empty-state" style="padding:20px;"><h3>No matches for "${API.escapeHtml(q)}"</h3><p>Try broader terms such as Adire, Kente, Indigo, Pottery, Beadwork, or Symmetry.</p></div>`;
        return;
      }

      const sectionHtml = (title, itemsHtml) => itemsHtml ? `<div style="margin-bottom:14px;"><strong class="field-label" style="display:block;margin-bottom:6px;">${title}</strong><div style="display:grid;gap:6px;">${itemsHtml}</div></div>` : '';

      out.innerHTML = `
        <div style="font-size:0.8rem;color:var(--text-muted);margin-bottom:10px;">Found <strong>${res.total}</strong> result(s) across MotifBridge AI</div>
        ${sectionHtml(`Artworks (${(r.artworks || []).length})`, (r.artworks || []).map((a) => `
          <button type="button" class="gsearch-item" data-gs-art="${a.id}">
            <strong>${API.escapeHtml(a.title)}</strong>
            <span>${API.escapeHtml(a.discipline)} • ${API.escapeHtml(a.region)}</span>
          </button>
        `).join(''))}
        ${sectionHtml(`Artistic Traditions (${(r.traditions || []).length})`, (r.traditions || []).map((t) => `
          <button type="button" class="gsearch-item" data-gs-story="${t.story_id}">
            <strong>${API.escapeHtml(t.tradition)}</strong>
            <span>${API.escapeHtml(t.community)} • ${API.escapeHtml(t.country || t.region)}</span>
          </button>
        `).join(''))}
        ${sectionHtml(`Cultural Stories (${(r.stories || []).length})`, (r.stories || []).map((s) => `
          <button type="button" class="gsearch-item" data-gs-story="${s.id}">
            <strong>${API.escapeHtml(s.title)}</strong>
            <span>${API.escapeHtml(s.region)} • ${API.escapeHtml(s.discipline)}</span>
          </button>
        `).join(''))}
        ${sectionHtml(`Artists & Creators (${(r.artists || []).length})`, (r.artists || []).map((a) => `
          <button type="button" class="gsearch-item" ${a.kind === 'creator' ? `data-gs-creator="${a.id}"` : `data-gs-artist="${a.id}"`}>
            <strong>${API.escapeHtml(a.name)}</strong>
            <span>${API.escapeHtml(a.role_title || 'Creator')} • ${API.escapeHtml(a.country || a.region || '')}</span>
          </button>
        `).join(''))}
        ${sectionHtml(`Pattern Categories (${(r.categories || []).length})`, (r.categories || []).map((c) => `
          <button type="button" class="gsearch-item" data-gs-cat="${API.escapeHtml(c.name)}" data-gs-cattype="${API.escapeHtml(c.category_type)}">
            <strong>${API.escapeHtml(c.name)}</strong>
            <span>${API.escapeHtml(APP.formatLabel(c.category_type))} — ${API.escapeHtml(c.description || '')}</span>
          </button>
        `).join(''))}
        ${sectionHtml(`Creative Projects (${(r.projects || []).length})`, (r.projects || []).map((p) => `
          <button type="button" class="gsearch-item" data-gs-project="${p.id}">
            <strong>${API.escapeHtml(p.title)}</strong>
            <span>${API.escapeHtml(APP.formatLabel(p.creation_type))} by ${API.escapeHtml(p.creator_name)} ${p.seed ? '• Seed ' + API.escapeHtml(p.seed) : ''}</span>
          </button>
        `).join(''))}
        ${sectionHtml(`Learning Resources (${(r.lessons || []).length})`, (r.lessons || []).map((l) => `
          <button type="button" class="gsearch-item" data-gs-lesson="${API.escapeHtml(l.topic)}">
            <strong>${API.escapeHtml(l.title)}</strong>
            <span>${API.escapeHtml(l.summary)}</span>
          </button>
        `).join(''))}
      `;
    } catch (err) {
      out.innerHTML = `<div class="empty-state">${API.escapeHtml(err.message)}</div>`;
    }
  }

  function initGlobalSearch() {
    const openSearch = () => {
      APP.openModal('modal-global-search');
      loadSearchMeta();
      setTimeout(() => document.getElementById('gsearch-input')?.focus(), 80);
    };

    document.getElementById('btn-open-global-search')?.addEventListener('click', openSearch);
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSearch();
      }
    });

    const input = document.getElementById('gsearch-input');
    input?.addEventListener('input', () => {
      clearTimeout(searchDebounce);
      const val = input.value.trim();
      if (val.length < 2) {
        const sb = document.getElementById('gsearch-suggestions');
        if (sb) sb.style.display = 'none';
        return;
      }
      searchDebounce = setTimeout(async () => {
        try {
          const res = await API.request(`api/search.php?suggest=1&q=${encodeURIComponent(val)}`);
          const sb = document.getElementById('gsearch-suggestions');
          if (sb && res.suggestions?.length) {
            sb.style.display = 'flex';
            sb.innerHTML = res.suggestions.map((s) => `<button type="button" class="btn btn-sm btn-outline" style="padding:3px 8px;font-size:0.74rem;" data-gsearch-chip="${API.escapeHtml(s)}">${API.escapeHtml(s)}</button>`).join('');
          }
        } catch { /* ignore */ }
      }, 220);
    });

    document.getElementById('form-global-search')?.addEventListener('submit', (e) => {
      e.preventDefault();
      executeGlobalSearch(input?.value || '', true);
    });

    document.querySelectorAll('[data-gsearch-scope]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-gsearch-scope]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        activeSearchScope = btn.getAttribute('data-gsearch-scope');
        if (input?.value.trim()) executeGlobalSearch(input.value, false);
      });
    });

    document.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-gsearch-chip]');
      if (chip) {
        const q = chip.getAttribute('data-gsearch-chip');
        if (input) input.value = q;
        executeGlobalSearch(q, true);
      }
      const gArt = e.target.closest('[data-gs-art]');
      if (gArt) {
        APP.closeModal('modal-global-search');
        APP.navigate('explore');
        APP.openArtworkDetailModal(Number(gArt.getAttribute('data-gs-art')));
      }
      const gStory = e.target.closest('[data-gs-story]');
      if (gStory) {
        APP.closeModal('modal-global-search');
        APP.navigate('stories');
        APP.openStoryModal(Number(gStory.getAttribute('data-gs-story')));
      }
      const gCreator = e.target.closest('[data-gs-creator]');
      if (gCreator) {
        APP.closeModal('modal-global-search');
        const id = Number(gCreator.getAttribute('data-gs-creator'));
        document.querySelector(`[data-creator-portfolio="${id}"]`)?.click() || API.request(`api/profile.php?user_id=${id}`).then((r) => {
          document.getElementById('detail-modal-kicker').textContent = 'Creator Portfolio';
          document.getElementById('detail-modal-title').textContent = r.profile.display_name;
          document.getElementById('detail-modal-body').innerHTML = `<p>${API.escapeHtml(r.profile.bio || r.profile.creative_discipline || 'MotifBridge Creator')}</p>`;
          APP.openModal('modal-detail');
        });
      }
      const gArtist = e.target.closest('[data-gs-artist]');
      if (gArtist) {
        APP.closeModal('modal-global-search');
        APP.navigate('explore');
        window.MotifExtensions?.openArtistModal?.(Number(gArtist.getAttribute('data-gs-artist')));
      }
      const gCat = e.target.closest('[data-gs-cat]');
      if (gCat) {
        APP.closeModal('modal-global-search');
        APP.navigate('explore');
        const name = gCat.getAttribute('data-gs-cat');
        const type = gCat.getAttribute('data-gs-cattype');
        if (type === 'discipline') {
          const el = document.getElementById('filter-discipline');
          if (el) { el.value = name; el.dispatchEvent(new Event('change')); }
        } else if (type === 'region') {
          const el = document.getElementById('filter-region');
          if (el) { el.value = name; el.dispatchEvent(new Event('change')); }
        }
      }
      const gProj = e.target.closest('[data-gs-project]');
      if (gProj) {
        APP.closeModal('modal-global-search');
        APP.navigate('creations');
      }
      const gLes = e.target.closest('[data-gs-lesson]');
      if (gLes) {
        APP.closeModal('modal-global-search');
        APP.navigate('coach');
      }
    });
  }

  /* ========================================================================
     5. OWNERSHIP, LICENSING, PERMISSIONS & TAKEDOWN REQUESTS (SECTION 15)
     ======================================================================== */
  function renderOwnershipBox(artwork) {
    const slot = document.getElementById('modal-artwork-ownership');
    if (!slot || !artwork) return;
    const otype = artwork.ownership_type || 'newly_generated';
    const meta = OWNERSHIP_META[otype] || OWNERSHIP_META.newly_generated;
    const perms = artwork.usage_permissions || { allow_download: Boolean(artwork.allow_download), allow_remix: true, allow_commercial: false };

    slot.innerHTML = `
      <div class="ownership-box">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
          <strong class="field-label" style="margin:0;">Ownership, License &amp; Cultural Rights</strong>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${ownershipBadgeHtml(otype)}
            ${artwork.ai_generated_disclosure ? '<span class="badge badge-indigo">AI-Assisted / Generated Disclosure</span>' : ''}
          </div>
        </div>
        <div style="font-size:0.82rem;color:var(--text-secondary);margin-bottom:6px;">
          <strong>License:</strong> ${API.escapeHtml(artwork.license_type || 'All Rights Reserved by Creator')}<br>
          <strong>Declaration:</strong> ${API.escapeHtml(artwork.ownership_declaration || meta.desc)}
          ${artwork.remix_attribution ? `<br><strong>Remix Attribution:</strong> ${API.escapeHtml(artwork.remix_attribution)}` : ''}
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;font-size:0.76rem;margin-bottom:8px;">
          <span class="badge ${perms.allow_download ? 'badge-sage' : 'badge-indigo'}">${perms.allow_download ? '✓ Downloads Permitted' : '✕ Download Restricted'}</span>
          <span class="badge ${perms.allow_remix ? 'badge-sage' : 'badge-indigo'}">${perms.allow_remix ? '✓ Remixing Permitted (With Credit)' : '✕ Remix Restricted'}</span>
          <span class="badge badge-indigo">${perms.allow_commercial ? 'Commercial Permitted' : 'Non-Commercial Only'}</span>
        </div>
        <div style="font-size:0.75rem;color:var(--text-muted);margin-bottom:8px;">
          ${API.escapeHtml(window.MotifI18n?.t('own_legal_note') || 'MotifBridge AI does not claim ownership over traditional cultural expressions and does not automatically grant legal rights over community heritage.')}
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${perms.allow_download ? `<a href="${API.escapeHtml(artwork.image_path)}" download class="btn btn-sm btn-outline">Download Study</a>` : ''}
          <button type="button" class="btn btn-sm btn-outline" data-open-takedown="${artwork.id}" data-td-title="${API.escapeHtml(artwork.title)}">Copyright / Takedown Request</button>
        </div>
      </div>
    `;
  }

  function initOwnershipAndTakedowns() {
    // Takedown modal open & submit
    document.addEventListener('click', (e) => {
      const tdBtn = e.target.closest('[data-open-takedown]');
      if (!tdBtn) return;
      const aid = tdBtn.getAttribute('data-open-takedown') || '';
      const title = tdBtn.getAttribute('data-td-title') || '';
      document.getElementById('td-artwork-id').value = aid;
      document.getElementById('td-target-ref').value = title ? `${title} (Artwork #${aid})` : '';
      if (APP.STATE.user) {
        document.getElementById('td-claimant-name').value = APP.STATE.user.display_name || APP.STATE.user.full_name || '';
        document.getElementById('td-claimant-email').value = APP.STATE.user.email || '';
      }
      APP.openModal('modal-takedown');
    });

    document.getElementById('form-takedown-request')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const payload = Object.fromEntries(fd.entries());
      payload.good_faith_confirmed = Boolean(e.target.querySelector('[name="good_faith_confirmed"]')?.checked);
      if (!payload.artwork_id) delete payload.artwork_id;
      try {
        const res = await API.request('api/takedowns.php', { method: 'POST', body: payload });
        APP.closeModal('modal-takedown');
        e.target.reset();
        API.toast(res.message, 'success');
        loadNotifications();
      } catch (err) {
        API.toast(err.message, 'error');
      }
    });

    // Contribution history viewer for saved projects
    document.addEventListener('click', (e) => {
      const hBtn = e.target.closest('[data-history-creation]');
      if (!hBtn) return;
      const c = APP.STATE.savedCreations.find((x) => x.id === Number(hBtn.getAttribute('data-history-creation')));
      if (!c) return;
      const hist = c.contribution_history || [];
      document.getElementById('detail-modal-kicker').textContent = 'Provenance & Contribution History';
      document.getElementById('detail-modal-title').textContent = c.title;
      document.getElementById('detail-modal-body').innerHTML = `
        <div style="margin-bottom:12px;">
          ${ownershipBadgeHtml(c.ownership_type || 'newly_generated')}
          <span class="badge badge-indigo" style="margin-left:6px;">${API.escapeHtml(c.license_type || 'All Rights Reserved')}</span>
        </div>
        ${c.ai_disclosure ? `<div class="notice-banner indigo" style="margin-bottom:10px;font-size:0.82rem;"><strong>Disclosure:</strong> ${API.escapeHtml(c.ai_disclosure)}</div>` : ''}
        ${c.remix_attribution ? `<div class="notice-banner" style="margin-bottom:10px;font-size:0.82rem;"><strong>Remix Attribution:</strong> ${API.escapeHtml(c.remix_attribution)}</div>` : ''}
        <strong class="field-label" style="display:block;margin-bottom:8px;">Creative Contribution History (${hist.length})</strong>
        ${hist.length ? hist.map((h) => `
          <div class="reference-item"><strong>${API.escapeHtml(APP.formatLabel(h.event || 'edit'))}</strong> by ${API.escapeHtml(h.actor || 'Creator')} — ${API.escapeHtml(h.note || '')}<div style="font-size:0.74rem;color:var(--text-muted);">${API.escapeHtml(h.at || '')}</div></div>
        `).join('') : '<p style="color:var(--text-muted);">Initial creation saved in your workspace.</p>'}
      `;
      APP.openModal('modal-detail');
    });
  }

  function init(appRef) {
    APP = appRef;
    initMultilingual();
    window.MotifExportCenter?.init(appRef);
    initStreamlinedNav();
    initNotifications();
    initGlobalSearch();
    initOwnershipAndTakedowns();
  }

  return {
    init,
    updateAdminAndBellUI,
    loadNotifications,
    renderOwnershipBox,
    ownershipBadgeHtml,
  };
})();

/**
 * MotifBridge AI — Interactive Geographical Explorer of Africa
 *
 * Displays verified artistic traditions anchored to documented geographic
 * regions and countries—never assigning traditions to arbitrary locations.
 */

window.MotifAfricaMap = (() => {
  const VERIFIED_ZONES = [
    { id: 'west', label: 'West Africa', region: 'West Africa', x: 35, y: 40, summary: 'Adire & Aso-Oke (Nigeria), Kente (Ghana), Bògòlanfini (Mali), Hausa Embroidery (Northern Nigeria)' },
    { id: 'north', label: 'North Africa', region: 'North Africa', x: 45, y: 17, summary: 'Sahelian & North African star-polygon architectural geometry' },
    { id: 'central', label: 'Central Africa', region: 'Central Africa', x: 52, y: 52, summary: 'Hand-built incised ceramics, carved architectural relief panels & sculptural geometry' },
    { id: 'east', label: 'East Africa', region: 'East Africa', x: 69, y: 53, summary: 'Maasai & Samburu radial concentric beadwork & regional ceramic traditions' },
    { id: 'southern', label: 'Southern Africa', region: 'Southern Africa', x: 56, y: 80, summary: 'Ndebele architectural muralism, Zulu beadwork (ucu) & contemporary geometric art' },
  ];

  const PIN_STYLE = {
    'adire-indigo-traditions-yoruba':       { label: 'Adire', dx: -1.2, dy: 5.5, anchor: 'end' },
    'asooke-weaving-traditions':            { label: 'Aso-Oke', dx: 3.0, dy: -2.2, anchor: 'start' },
    'kente-weaving-traditions-ghana':       { label: 'Kente', dx: -3.2, dy: 2.2, anchor: 'end' },
    'bogolanfini-mud-cloth-mali':           { label: 'Bògòlanfini', dx: -3.0, dy: -2.0, anchor: 'end' },
    'african-pottery-ceramic-traditions':   { label: 'Ceramics', dx: 3.2, dy: 1.0, anchor: 'start' },
    'african-beadwork-structural-design':   { label: 'Beadwork', dx: 3.0, dy: 1.0, anchor: 'start' },
    'contemporary-african-geometric-art':   { label: 'Murals & Art', dx: 3.0, dy: 1.0, anchor: 'start' },
  };

  function render(container, stories, activeStoryId, onSelectStory, onSelectRegion) {
    if (!container) return;

    const pinsHtml = (stories || [])
      .filter((s) => s.map_x !== null && s.map_y !== null)
      .map((s) => {
        const active = Number(activeStoryId) === Number(s.id);
        const cx = Number(s.map_x);
        const cy = Number(s.map_y);
        const meta = PIN_STYLE[s.slug] || { label: String(s.title).split(':')[0].slice(0, 14), dx: 3.0, dy: 1.0, anchor: 'start' };
        return `
          <g class="map-pin ${active ? 'active' : ''}" data-map-story="${s.id}" role="button" tabindex="0" aria-label="${meta.label} — ${s.country}">
            <circle cx="${cx}" cy="${cy}" r="${active ? 4.0 : 3.0}" class="map-pin-halo"/>
            <circle cx="${cx}" cy="${cy}" r="${active ? 2.2 : 1.7}" class="map-pin-dot"/>
            <text x="${(cx + meta.dx).toFixed(1)}" y="${(cy + meta.dy).toFixed(1)}" text-anchor="${meta.anchor}" class="map-pin-label">${meta.label}</text>
          </g>
        `;
      })
      .join('');

    container.innerHTML = `
      <div class="heritage-map-grid">
        <div class="heritage-map-canvas">
          <svg viewBox="0 0 100 100" role="group" aria-label="Interactive verified map of African artistic traditions">
            <title>Verified Geographical Explorer of African Artistic Traditions</title>
            <!-- Subtle longitude/latitude compass grid -->
            <g stroke="rgba(23,37,84,0.08)" stroke-width="0.35">
              <line x1="0" y1="25" x2="100" y2="25"/>
              <line x1="0" y1="50" x2="100" y2="50"/>
              <line x1="0" y1="75" x2="100" y2="75"/>
              <line x1="25" y1="0" x2="25" y2="100"/>
              <line x1="50" y1="0" x2="50" y2="100"/>
              <line x1="75" y1="0" x2="75" y2="100"/>
            </g>
            <!-- Stylized Geographic Silhouette of Continental Africa + Madagascar -->
            <path d="M 35,8 L 49,9 L 58,15 L 67,16 L 73,26 L 80,38 L 86,43 L 81,53 L 74,60 L 72,70 L 66,77 L 60,88 L 52,91 L 47,81 L 46,66 L 42,57 L 43,49 L 36,47 L 26,46 L 19,38 L 19,28 L 24,18 L 29,11 Z"
                  fill="#EFE8DA" stroke="#172554" stroke-width="0.9" stroke-linejoin="round"/>
            <!-- Madagascar -->
            <path d="M 78,69 L 82,66 L 83,76 L 79,80 Z"
                  fill="#EFE8DA" stroke="#172554" stroke-width="0.8" stroke-linejoin="round"/>

            <!-- Subtle Regional Label Watermarks -->
            <text x="41" y="21" class="map-region-watermark">NORTH AFRICA</text>
            <text x="23" y="34" class="map-region-watermark">WEST AFRICA</text>
            <text x="47" y="54" class="map-region-watermark">CENTRAL</text>
            <text x="64" y="47" class="map-region-watermark">EAST AFRICA</text>
            <text x="48" y="75" class="map-region-watermark">SOUTHERN AFRICA</text>

            <!-- Verified Tradition Pins -->
            ${pinsHtml}
          </svg>
        </div>

        <div class="heritage-map-sidebar">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
            <strong style="font-family:var(--font-serif);font-size:1.15rem;color:var(--text-heading);">Explore by Verified Region</strong>
            <button type="button" class="btn btn-sm btn-ghost" data-map-region="">Show All</button>
          </div>
          <p style="font-size:0.82rem;color:var(--text-secondary);margin-bottom:12px;">
            Each pin marks a documented geographic region supported by museum and scholarly archives—never arbitrary placements. Click a pin or region below to filter stories.
          </p>
          <div style="display:grid;gap:8px;">
            ${VERIFIED_ZONES.map((z) => `
              <button type="button" class="map-region-btn" data-map-region="${z.region}">
                <strong>${z.label}</strong>
                <span>${z.summary}</span>
              </button>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-map-story]').forEach((el) => {
      const trigger = () => {
        const sid = Number(el.getAttribute('data-map-story'));
        if (typeof onSelectStory === 'function') onSelectStory(sid);
      };
      el.addEventListener('click', trigger);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          trigger();
        }
      });
    });

    container.querySelectorAll('[data-map-region]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const reg = btn.getAttribute('data-map-region');
        if (typeof onSelectRegion === 'function') onSelectRegion(reg);
      });
    });
  }

  return { render };
})();

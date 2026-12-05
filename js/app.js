/* ==========================================================================
   UrbanBhumi — Shared UI Controllers & Multipage Interactions
   ========================================================================== */

(function () {
  const STORAGE_KEY = 'urbanbhumi_saved_ids';
  const DATA = window.URBANBHUMI_DATA || { properties: [], neighborhoods: [] };

  const ICONS = {
    bookmark:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>',
    bookmarkFilled:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>',
    arrowRight:
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>',
    check:
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>',
    close:
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>',
    trash:
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path></svg>'
  };

  /* --------------------------------------------------------------------------
     Saved Shortlist State (localStorage)
     -------------------------------------------------------------------------- */
  function getSavedIds() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function setSavedIds(ids) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {
      /* ignore storage errors */
    }
  }

  function isSaved(id) {
    return getSavedIds().includes(id);
  }

  function toggleSaved(id) {
    const ids = getSavedIds();
    const idx = ids.indexOf(id);
    if (idx === -1) {
      ids.push(id);
    } else {
      ids.splice(idx, 1);
    }
    setSavedIds(ids);
    syncSavedUI();
  }

  function syncSavedUI() {
    const ids = getSavedIds();
    document.querySelectorAll('[data-saved-count]').forEach((el) => {
      el.textContent = String(ids.length);
      el.classList.toggle('has-items', ids.length > 0);
    });

    document.querySelectorAll('[data-save-id]').forEach((btn) => {
      const id = btn.getAttribute('data-save-id');
      const active = ids.includes(id);
      btn.classList.toggle('saved', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.setAttribute('aria-label', active ? 'Remove from shortlist' : 'Save to shortlist');
      if (btn.dataset.iconOnly === 'true') {
        btn.innerHTML = active ? ICONS.bookmarkFilled : ICONS.bookmark;
      } else {
        btn.innerHTML = `${active ? ICONS.bookmarkFilled : ICONS.bookmark} <span>${active ? 'Saved' : 'Save'}</span>`;
      }
    });

    renderDrawer();
  }

  /* --------------------------------------------------------------------------
     Image Fallback Helper
     -------------------------------------------------------------------------- */
  const FALLBACK_SVG =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" fill="none">
        <rect width="800" height="600" fill="#F7F7F7"/>
        <rect x="200" y="170" width="400" height="260" stroke="#CCCCCC" stroke-width="2"/>
        <line x1="200" y1="260" x2="600" y2="260" stroke="#CCCCCC" stroke-width="1.5"/>
        <line x1="400" y1="170" x2="400" y2="430" stroke="#CCCCCC" stroke-width="1.5"/>
        <text x="400" y="475" text-anchor="middle" fill="#717171" font-family="sans-serif" font-size="14">URBANBHUMI VERIFIED LISTING</text>
      </svg>`
    );

  function bindImageFallbacks(scope = document) {
    scope.querySelectorAll('img').forEach((img) => {
      if (img.dataset.fallbackBound) return;
      img.dataset.fallbackBound = 'true';
      img.addEventListener('error', () => {
        if (img.src !== FALLBACK_SVG) {
          img.src = FALLBACK_SVG;
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
     Property Card Builder
     -------------------------------------------------------------------------- */
  function intentLabel(intent) {
    if (intent === 'rent') return 'For Rent';
    if (intent === 'commercial') return 'Commercial';
    return 'For Sale';
  }

  function createPropertyCard(prop) {
    const active = isSaved(prop.id);
    const bedsText = prop.beds > 0 ? `${prop.beds} BHK` : 'Commercial';
    return `
      <article class="property-card">
        <div class="card-media">
          <a href="property.html?id=${encodeURIComponent(prop.id)}" aria-label="View ${escapeHtml(prop.title)}">
            <img src="${prop.images[0]}" alt="${escapeHtml(prop.title)} in ${escapeHtml(prop.locality)}" loading="lazy" />
          </a>
          <span class="card-badge">${intentLabel(prop.intent)}</span>
          <button
            type="button"
            class="save-btn ${active ? 'saved' : ''}"
            data-save-id="${prop.id}"
            data-icon-only="true"
            aria-pressed="${active ? 'true' : 'false'}"
            aria-label="${active ? 'Remove from shortlist' : 'Save to shortlist'}"
          >
            ${active ? ICONS.bookmarkFilled : ICONS.bookmark}
          </button>
        </div>
        <div class="card-body">
          <div class="card-price-row">
            <div class="card-price tabular">${escapeHtml(prop.priceDisplay)}</div>
            <span class="card-verified">${ICONS.check} RERA Verified</span>
          </div>
          <h3 class="card-title">
            <a href="property.html?id=${encodeURIComponent(prop.id)}">${escapeHtml(prop.title)}</a>
          </h3>
          <div class="card-location">${escapeHtml(prop.locality)}, ${escapeHtml(prop.city)}</div>
          <div class="card-specs tabular">
            <span>${bedsText}</span>
            <span>·</span>
            <span>${prop.areaSqft.toLocaleString('en-IN')} sq.ft</span>
            <span>·</span>
            <span>${escapeHtml(prop.possession)}</span>
          </div>
          <div class="card-footer">
            <span class="tabular">${escapeHtml(prop.pricePerSqft)}</span>
            <a href="property.html?id=${encodeURIComponent(prop.id)}" class="text-link">
              View Details ${ICONS.arrowRight}
            </a>
          </div>
        </div>
      </article>
    `;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* --------------------------------------------------------------------------
     Global Shortlist Drawer
     -------------------------------------------------------------------------- */
  function ensureDrawerMarkup() {
    if (document.getElementById('shortlist-drawer')) return;
    const wrapper = document.createElement('div');
    wrapper.innerHTML = `
      <div class="drawer-backdrop" id="drawer-backdrop"></div>
      <aside class="drawer" id="shortlist-drawer" aria-label="Saved properties shortlist" aria-hidden="true">
        <div class="drawer-header">
          <div>
            <h2 style="font-size:17px;">Saved Properties</h2>
            <div style="font-size:12.5px; color:var(--ink-muted);">Compare homes &amp; book one combined tour</div>
          </div>
          <button type="button" class="btn-ghost" id="drawer-close" aria-label="Close shortlist">
            ${ICONS.close}
          </button>
        </div>
        <div class="drawer-body" id="drawer-body"></div>
        <div class="drawer-footer">
          <button type="button" class="btn btn-ghost btn-sm" id="drawer-clear">Clear all</button>
          <a href="contact.html" class="btn btn-primary btn-sm">Schedule Site Visit</a>
        </div>
      </aside>
    `;
    document.body.appendChild(wrapper);

    document.getElementById('drawer-backdrop').addEventListener('click', closeDrawer);
    document.getElementById('drawer-close').addEventListener('click', closeDrawer);
    document.getElementById('drawer-clear').addEventListener('click', () => {
      setSavedIds([]);
      syncSavedUI();
    });
  }

  function openDrawer() {
    ensureDrawerMarkup();
    renderDrawer();
    document.getElementById('drawer-backdrop').classList.add('open');
    const drawer = document.getElementById('shortlist-drawer');
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
  }

  function closeDrawer() {
    const backdrop = document.getElementById('drawer-backdrop');
    const drawer = document.getElementById('shortlist-drawer');
    if (backdrop) backdrop.classList.remove('open');
    if (drawer) {
      drawer.classList.remove('open');
      drawer.setAttribute('aria-hidden', 'true');
    }
  }

  function renderDrawer() {
    const body = document.getElementById('drawer-body');
    if (!body) return;
    const ids = getSavedIds();
    const items = DATA.properties.filter((p) => ids.includes(p.id));

    if (!items.length) {
      body.innerHTML = `
        <div class="empty-state" style="padding:36px 20px;">
          <h3>Your shortlist is empty</h3>
          <p style="font-size:13.5px;">Save properties while browsing to compare prices, carpet areas, and schedule site visits.</p>
          <a href="properties.html" class="btn btn-outline btn-sm">Browse Listings</a>
        </div>
      `;
      return;
    }

    body.innerHTML = items
      .map(
        (prop) => `
      <div class="drawer-item">
        <a href="property.html?id=${encodeURIComponent(prop.id)}">
          <img src="${prop.images[0]}" alt="${escapeHtml(prop.title)}" />
        </a>
        <div>
          <a href="property.html?id=${encodeURIComponent(prop.id)}" class="drawer-item-title">${escapeHtml(prop.title)}</a>
          <div class="drawer-item-meta">${escapeHtml(prop.locality)}, ${escapeHtml(prop.city)}</div>
          <div class="drawer-item-meta tabular" style="color:var(--ink); font-weight:600; margin-top:2px;">${escapeHtml(prop.priceDisplay)}</div>
        </div>
        <button type="button" class="btn-ghost" data-remove-saved="${prop.id}" aria-label="Remove ${escapeHtml(prop.title)}">
          ${ICONS.trash}
        </button>
      </div>
    `
      )
      .join('');

    bindImageFallbacks(body);
    body.querySelectorAll('[data-remove-saved]').forEach((btn) => {
      btn.addEventListener('click', () => {
        toggleSaved(btn.getAttribute('data-remove-saved'));
      });
    });
  }

  /* --------------------------------------------------------------------------
     Global Navigation, Save Delegation & Mobile Menu
     -------------------------------------------------------------------------- */
  function initGlobal() {
    ensureDrawerMarkup();

    const menuBtn = document.getElementById('mobile-menu-btn');
    const navLinks = document.getElementById('nav-links');
    if (menuBtn && navLinks) {
      menuBtn.addEventListener('click', () => {
        const open = navLinks.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }

    document.querySelectorAll('[data-open-saved]').forEach((btn) => {
      btn.addEventListener('click', openDrawer);
    });

    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-save-id]');
      if (!btn) return;
      e.preventDefault();
      toggleSaved(btn.getAttribute('data-save-id'));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeDrawer();
        const lb = document.getElementById('gallery-lightbox');
        if (lb) lb.classList.remove('open');
      }
    });

    bindImageFallbacks();
    syncSavedUI();
  }

  /* --------------------------------------------------------------------------
     Home Page Controller
     -------------------------------------------------------------------------- */
  function initHomePage() {
    let activeIntent = 'buy';
    document.querySelectorAll('[data-hero-intent]').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-hero-intent]').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        activeIntent = tab.getAttribute('data-hero-intent');
      });
    });

    const heroForm = document.getElementById('hero-search-form');
    if (heroForm) {
      heroForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const city = document.getElementById('hero-city').value;
        const type = document.getElementById('hero-type').value;
        const params = new URLSearchParams();
        if (activeIntent) params.set('intent', activeIntent);
        if (city) params.set('city', city);
        if (type) params.set('type', type);
        window.location.href = `properties.html?${params.toString()}`;
      });
    }

    const featuredGrid = document.getElementById('featured-grid');
    if (featuredGrid) {
      const featured = DATA.properties.filter((p) => p.featured).slice(0, 3);
      featuredGrid.innerHTML = featured.map(createPropertyCard).join('');
      bindImageFallbacks(featuredGrid);
      syncSavedUI();
    }

    const nbGrid = document.getElementById('home-neighborhoods');
    if (nbGrid) {
      nbGrid.innerHTML = DATA.neighborhoods
        .slice(0, 4)
        .map(
          (nb) => `
        <a href="properties.html?city=${encodeURIComponent(nb.city)}" class="neighborhood-card">
          <div class="neighborhood-media">
            <img src="${nb.image}" alt="${escapeHtml(nb.name)}, ${escapeHtml(nb.city)}" loading="lazy" />
          </div>
          <div class="neighborhood-body">
            <span class="neighborhood-city">${escapeHtml(nb.city)}</span>
            <h3>${escapeHtml(nb.name)}</h3>
            <p class="neighborhood-desc">${escapeHtml(nb.description)}</p>
            <div class="neighborhood-stats tabular">
              <span>Avg ${escapeHtml(nb.avgRate)}</span>
              <span>Walk ${escapeHtml(nb.walkScore)}</span>
            </div>
          </div>
        </a>
      `
        )
        .join('');
      bindImageFallbacks(nbGrid);
    }
  }

  /* --------------------------------------------------------------------------
     Properties Catalog Controller
     -------------------------------------------------------------------------- */
  function initPropertiesPage() {
    const grid = document.getElementById('properties-grid');
    if (!grid) return;

    const searchInput = document.getElementById('filter-search');
    const intentSelect = document.getElementById('filter-intent');
    const citySelect = document.getElementById('filter-city');
    const typeSelect = document.getElementById('filter-type');
    const bedsSelect = document.getElementById('filter-beds');
    const sortSelect = document.getElementById('filter-sort');
    const resetBtn = document.getElementById('filter-reset');
    const countLabel = document.getElementById('results-count');
    const gridViewBtn = document.getElementById('view-grid');
    const listViewBtn = document.getElementById('view-list');

    const params = new URLSearchParams(window.location.search);
    if (params.has('intent')) intentSelect.value = params.get('intent');
    if (params.has('city')) citySelect.value = params.get('city');
    if (params.has('type')) typeSelect.value = params.get('type');
    if (params.has('beds')) bedsSelect.value = params.get('beds');
    if (params.has('q')) searchInput.value = params.get('q');

    function applyFilters() {
      const q = searchInput.value.trim().toLowerCase();
      const intent = intentSelect.value;
      const city = citySelect.value;
      const type = typeSelect.value;
      const minBeds = parseInt(bedsSelect.value || '0', 10);
      const sort = sortSelect.value;

      let list = DATA.properties.filter((p) => {
        if (intent && p.intent !== intent) return false;
        if (city && p.city !== city) return false;
        if (type && p.type !== type) return false;
        if (minBeds > 0 && p.beds < minBeds) return false;
        if (q) {
          const hay = `${p.title} ${p.locality} ${p.city} ${p.type} ${p.address}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      if (sort === 'price-asc') list = [...list].sort((a, b) => a.priceValue - b.priceValue);
      if (sort === 'price-desc') list = [...list].sort((a, b) => b.priceValue - a.priceValue);
      if (sort === 'area-desc') list = [...list].sort((a, b) => b.areaSqft - a.areaSqft);

      countLabel.textContent = `Showing ${list.length} verified ${list.length === 1 ? 'property' : 'properties'}`;

      if (!list.length) {
        grid.innerHTML = `
          <div class="empty-state" style="grid-column: 1 / -1;">
            <h3>No matching properties found</h3>
            <p>Try adjusting your city, BHK, or property type filters.</p>
            <button type="button" class="btn btn-outline btn-sm" id="empty-reset-btn">Reset all filters</button>
          </div>
        `;
        const emptyReset = document.getElementById('empty-reset-btn');
        if (emptyReset) emptyReset.addEventListener('click', resetFilters);
        return;
      }

      grid.innerHTML = list.map(createPropertyCard).join('');
      bindImageFallbacks(grid);
      syncSavedUI();
    }

    function resetFilters() {
      searchInput.value = '';
      intentSelect.value = '';
      citySelect.value = '';
      typeSelect.value = '';
      bedsSelect.value = '0';
      sortSelect.value = 'featured';
      window.history.replaceState({}, '', 'properties.html');
      applyFilters();
    }

    [searchInput, intentSelect, citySelect, typeSelect, bedsSelect, sortSelect].forEach((el) => {
      el.addEventListener('input', applyFilters);
      el.addEventListener('change', applyFilters);
    });

    resetBtn.addEventListener('click', resetFilters);

    if (gridViewBtn && listViewBtn) {
      gridViewBtn.addEventListener('click', () => {
        grid.classList.remove('list-view');
        gridViewBtn.classList.add('active');
        listViewBtn.classList.remove('active');
      });
      listViewBtn.addEventListener('click', () => {
        grid.classList.add('list-view');
        listViewBtn.classList.add('active');
        gridViewBtn.classList.remove('active');
      });
    }

    applyFilters();
  }

  /* --------------------------------------------------------------------------
     Property Detail Page Controller
     -------------------------------------------------------------------------- */
  function initPropertyDetailPage() {
    const root = document.getElementById('property-detail-root');
    if (!root) return;

    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    const prop = DATA.properties.find((p) => p.id === id) || DATA.properties[0];
    if (!prop) return;

    document.title = `${prop.title} — UrbanBhumi`;

    document.getElementById('bc-city').textContent = prop.city;
    document.getElementById('bc-city').href = `properties.html?city=${encodeURIComponent(prop.city)}`;
    document.getElementById('bc-title').textContent = prop.title;

    const mainImg = document.getElementById('gallery-main-img');
    const thumbsWrap = document.getElementById('gallery-thumbs');
    mainImg.src = prop.images[0];
    mainImg.alt = prop.title;

    thumbsWrap.innerHTML = prop.images
      .map(
        (src, i) => `
      <button type="button" class="gallery-thumb ${i === 0 ? 'active' : ''}" data-thumb-src="${src}" aria-label="View photo ${i + 1}">
        <img src="${src}" alt="${escapeHtml(prop.title)} view ${i + 1}" />
      </button>
    `
      )
      .join('');

    thumbsWrap.querySelectorAll('.gallery-thumb').forEach((btn) => {
      btn.addEventListener('click', () => {
        mainImg.src = btn.getAttribute('data-thumb-src');
        thumbsWrap.querySelectorAll('.gallery-thumb').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    const lightbox = document.getElementById('gallery-lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    document.getElementById('gallery-main-btn').addEventListener('click', () => {
      lightboxImg.src = mainImg.src;
      lightbox.classList.add('open');
    });
    document.getElementById('lightbox-close').addEventListener('click', () => lightbox.classList.remove('open'));
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) lightbox.classList.remove('open');
    });

    document.getElementById('detail-eyebrow').textContent = `${intentLabel(prop.intent)} · ${prop.type}`;
    document.getElementById('detail-title').textContent = prop.title;
    document.getElementById('detail-address').textContent = prop.address;
    document.getElementById('detail-rera').textContent = `RERA Reg: ${prop.reraId}`;

    const saveBtn = document.getElementById('detail-save-btn');
    saveBtn.setAttribute('data-save-id', prop.id);

    const specs = [
      { label: 'Configuration', value: prop.beds > 0 ? `${prop.beds} BHK` : 'Commercial Floor' },
      { label: 'Bathrooms', value: `${prop.baths} Bathrooms` },
      { label: 'Carpet Area', value: `${prop.areaSqft.toLocaleString('en-IN')} sq.ft` },
      { label: 'Floor', value: prop.floor },
      { label: 'Facing', value: prop.facing },
      { label: 'Possession', value: prop.possession }
    ];
    document.getElementById('detail-specs').innerHTML = specs
      .map(
        (s) => `
      <div class="spec-cell">
        <div class="spec-cell-label">${s.label}</div>
        <div class="spec-cell-value tabular">${escapeHtml(s.value)}</div>
      </div>
    `
      )
      .join('');

    document.getElementById('detail-summary').textContent = prop.summary;

    document.getElementById('panel-amenities').innerHTML = `
      <div class="amenities-grid">
        ${prop.amenities.map((a) => `<div class="amenity-item">${ICONS.check} <span>${escapeHtml(a)}</span></div>`).join('')}
      </div>
    `;

    document.getElementById('panel-floorplan').innerHTML = `
      <div class="floorplan-box">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
          <div>
            <strong style="font-size:15px;">Floor Plan Layout</strong>
            <div style="font-size:13px; color:var(--ink-muted);">RERA Carpet Area: ${prop.areaSqft.toLocaleString('en-IN')} sq.ft · ${escapeHtml(prop.facing)} Facing</div>
          </div>
          <span style="font-size:12px; color:var(--ink-muted);">Indicative Layout</span>
        </div>
        <svg viewBox="0 0 640 300" style="width:100%; height:auto; border:1px solid var(--border); background:#ffffff; border-radius:6px;" aria-label="Property floorplan layout">
          <rect x="30" y="26" width="580" height="248" fill="none" stroke="#111111" stroke-width="2"/>
          <line x1="250" y1="26" x2="250" y2="274" stroke="#111111" stroke-width="1.5"/>
          <line x1="440" y1="26" x2="440" y2="180" stroke="#111111" stroke-width="1.5"/>
          <line x1="250" y1="180" x2="610" y2="180" stroke="#111111" stroke-width="1.5"/>
          <line x1="30" y1="196" x2="250" y2="196" stroke="#CCCCCC" stroke-width="1" stroke-dasharray="4 4"/>
          <text x="140" y="114" text-anchor="middle" fill="#111111" font-size="13" font-family="sans-serif">LIVING &amp; DINING</text>
          <text x="140" y="134" text-anchor="middle" fill="#717171" font-size="11" font-family="sans-serif">22' × 16'</text>
          <text x="140" y="240" text-anchor="middle" fill="#4A4A4A" font-size="12" font-family="sans-serif">BALCONY / DECK</text>
          <text x="345" y="106" text-anchor="middle" fill="#111111" font-size="13" font-family="sans-serif">MASTER BEDROOM</text>
          <text x="345" y="126" text-anchor="middle" fill="#717171" font-size="11" font-family="sans-serif">16' × 14'</text>
          <text x="525" y="106" text-anchor="middle" fill="#111111" font-size="13" font-family="sans-serif">${prop.beds > 1 ? 'BEDROOM 2' : 'STUDY'}</text>
          <text x="525" y="126" text-anchor="middle" fill="#717171" font-size="11" font-family="sans-serif">14' × 12'</text>
          <text x="430" y="232" text-anchor="middle" fill="#111111" font-size="12" font-family="sans-serif">KITCHEN &amp; UTILITY</text>
        </svg>
      </div>
    `;

    document.getElementById('panel-transit').innerHTML = `
      <div class="principles-list">
        ${prop.transit
          .map(
            (t) => `
          <div class="principle-row" style="padding:14px 0;">
            <div class="principle-num">${ICONS.check}</div>
            <div style="display:flex; justify-content:space-between; align-items:center; gap:12px;">
              <span style="font-weight:500;">${escapeHtml(t.label)}</span>
              <span style="font-size:13.5px; color:var(--ink-secondary);" class="tabular">${escapeHtml(t.distance)}</span>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    `;

    document.querySelectorAll('[data-tab-target]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-tab-target');
        document.querySelectorAll('[data-tab-target]').forEach((b) => b.classList.remove('active'));
        document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(target).classList.add('active');
      });
    });

    const emiSection = document.getElementById('emi-section');
    if (prop.intent === 'buy') {
      const loanSlider = document.getElementById('emi-loan');
      const rateSlider = document.getElementById('emi-rate');
      const tenureSlider = document.getElementById('emi-tenure');

      const defaultLoanLakhs = Math.min(1200, Math.max(50, Math.round((prop.priceValue * 0.75) / 100000)));
      loanSlider.max = Math.max(1500, Math.round(prop.priceValue / 100000));
      loanSlider.value = defaultLoanLakhs;

      function updateEmi() {
        const principal = Number(loanSlider.value) * 100000;
        const annualRate = Number(rateSlider.value);
        const years = Number(tenureSlider.value);

        const r = annualRate / 12 / 100;
        const n = years * 12;
        const emi = (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
        const totalPay = emi * n;
        const totalInterest = totalPay - principal;

        document.getElementById('emi-loan-val').textContent = `₹ ${(principal / 10000000).toFixed(2)} Cr`;
        document.getElementById('emi-rate-val').textContent = `${annualRate.toFixed(2)}%`;
        document.getElementById('emi-tenure-val').textContent = `${years} yrs`;

        document.getElementById('emi-monthly').textContent = `₹ ${Math.round(emi).toLocaleString('en-IN')}`;
        document.getElementById('emi-principal').textContent = `₹ ${(principal / 10000000).toFixed(2)} Cr`;
        document.getElementById('emi-interest').textContent = `₹ ${(totalInterest / 10000000).toFixed(2)} Cr`;
      }

      [loanSlider, rateSlider, tenureSlider].forEach((s) => s.addEventListener('input', updateEmi));
      updateEmi();
    } else if (emiSection) {
      emiSection.style.display = 'none';
    }

    document.getElementById('sidebar-price').textContent = prop.priceDisplay;
    document.getElementById('sidebar-sub').textContent = prop.pricePerSqft;
    document.getElementById('advisor-initials').textContent = prop.advisor.initials;
    document.getElementById('advisor-name').textContent = prop.advisor.name;
    document.getElementById('advisor-role').textContent = prop.advisor.role;

    const bookForm = document.getElementById('viewing-form');
    const bookResult = document.getElementById('viewing-success');
    bookForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const visitorName = document.getElementById('visit-name').value.trim();
      const visitDate = document.getElementById('visit-date').value;
      bookResult.style.display = 'block';
      bookResult.textContent = `Site visit requested for ${prop.title} on ${visitDate || 'your selected date'}. ${prop.advisor.name} will confirm with ${visitorName || 'you'} shortly.`;
      bookForm.reset();
    });

    const relatedGrid = document.getElementById('related-grid');
    if (relatedGrid) {
      const related = DATA.properties.filter((p) => p.id !== prop.id).slice(0, 3);
      relatedGrid.innerHTML = related.map(createPropertyCard).join('');
      bindImageFallbacks(relatedGrid);
    }

    bindImageFallbacks(root);
    syncSavedUI();
  }

  /* --------------------------------------------------------------------------
     Neighborhoods Page Controller
     -------------------------------------------------------------------------- */
  function initNeighborhoodsPage() {
    const grid = document.getElementById('neighborhoods-grid');
    if (!grid) return;

    function render(cityFilter) {
      const items = cityFilter
        ? DATA.neighborhoods.filter((n) => n.city === cityFilter)
        : DATA.neighborhoods;

      grid.innerHTML = items
        .map(
          (nb) => `
        <article class="neighborhood-card">
          <div class="neighborhood-media">
            <img src="${nb.image}" alt="${escapeHtml(nb.name)}" loading="lazy" />
          </div>
          <div class="neighborhood-body">
            <span class="neighborhood-city">${escapeHtml(nb.city)}</span>
            <h3>${escapeHtml(nb.name)}</h3>
            <p class="neighborhood-desc">${escapeHtml(nb.description)}</p>
            <div style="margin-top:10px; font-size:13px; color:var(--ink-secondary); display:flex; flex-direction:column; gap:4px;">
              <div><strong>Avg. Rate:</strong> <span class="tabular">${escapeHtml(nb.avgRate)}</span></div>
              <div><strong>Walkability:</strong> <span class="tabular">${escapeHtml(nb.walkScore)}</span></div>
              <div><strong>Connectivity:</strong> ${escapeHtml(nb.transit)}</div>
            </div>
            <div class="neighborhood-stats" style="align-items:center;">
              <span>${nb.listingsCount} active ${nb.listingsCount === 1 ? 'listing' : 'listings'}</span>
              <a href="properties.html?city=${encodeURIComponent(nb.city)}" class="text-link">View Properties ${ICONS.arrowRight}</a>
            </div>
          </div>
        </article>
      `
        )
        .join('');
      bindImageFallbacks(grid);
    }

    document.querySelectorAll('[data-nb-city]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-nb-city]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        render(btn.getAttribute('data-nb-city'));
      });
    });

    render('');
  }

  /* --------------------------------------------------------------------------
     Contact Page Controller
     -------------------------------------------------------------------------- */
  function initContactPage() {
    const form = document.getElementById('contact-form');
    const success = document.getElementById('contact-success');
    if (form && success) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('contact-name').value.trim();
        const topic = document.getElementById('contact-topic').value;
        success.style.display = 'block';
        success.textContent = `Thank you, ${name || 'there'}. Your ${topic.toLowerCase()} request has been received. An UrbanBhumi advisor will contact you within one business day.`;
        form.reset();
      });
    }

    document.querySelectorAll('.faq-question').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.faq-item');
        const isOpen = item.classList.toggle('open');
        btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
    });
  }

  /* --------------------------------------------------------------------------
     Boot
     -------------------------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    initGlobal();
    const page = document.body.getAttribute('data-page');
    if (page === 'home') initHomePage();
    if (page === 'properties') initPropertiesPage();
    if (page === 'property') initPropertyDetailPage();
    if (page === 'neighborhoods') initNeighborhoodsPage();
    if (page === 'contact') initContactPage();
  });
})();

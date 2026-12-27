// The Game Museum — context-aware Collection Shelves.
// Branded re-release lines stay as real physical shelves without adding more top-level Museum tabs.
(() => {
  const STANDARD = 'Standard Shelf';
  const SECTION_ORDER = [
    STANDARD,
    'PlayStation Platinum',
    'PlayStation Essentials',
    'PlayStation Hits',
    'Xbox Classics',
    'Nintendo Selects',
    "Nintendo Player's Choice"
  ];

  const normal = value => String(value || '').trim().toLowerCase();
  const canonicalPlatform = value => typeof window.MUSEUM_CANONICAL_PLATFORM === 'function'
    ? window.MUSEUM_CANONICAL_PLATFORM(value)
    : String(value || '').trim();

  const familyOf = value => {
    const p = normal(canonicalPlatform(value));
    if (p.includes('playstation')) return 'PlayStation';
    if (p.includes('xbox')) return 'Xbox';
    if (p.includes('nintendo')) return 'Nintendo';
    if (p.includes('sega')) return 'Sega';
    return '';
  };

  const canonicalSection = value => {
    const raw = String(value || '').trim();
    const key = normal(raw);
    if (!key || key === 'standard' || key === 'standard shelf' || key === 'main shelf') return STANDARD;
    if (key.includes('platinum')) return 'PlayStation Platinum';
    if (key.includes('essential')) return 'PlayStation Essentials';
    if (key.includes('playstation hits') || key === 'ps hits') return 'PlayStation Hits';
    if (key.includes('xbox classic')) return 'Xbox Classics';
    if (key.includes('nintendo select')) return 'Nintendo Selects';
    if (key.includes("player's choice") || key.includes('players choice')) return "Nintendo Player's Choice";
    return raw || STANDARD;
  };

  function derivedSection(game) {
    if (!game) return STANDARD;
    if (game.shelfSection) return canonicalSection(game.shelfSection);
    const family = familyOf(game.platform);
    const text = normal([game.edition, game.title, game.notes].filter(Boolean).join(' '));
    if (family === 'PlayStation' && text.includes('platinum')) return 'PlayStation Platinum';
    if (family === 'PlayStation' && text.includes('essential')) return 'PlayStation Essentials';
    if (family === 'PlayStation' && (text.includes('playstation hits') || text.includes('ps hits'))) return 'PlayStation Hits';
    if (family === 'Xbox' && /\bclassics?\b/.test(text)) return 'Xbox Classics';
    if (family === 'Nintendo' && text.includes('nintendo selects')) return 'Nintendo Selects';
    if (family === 'Nintendo' && (text.includes("player's choice") || text.includes('players choice'))) return "Nintendo Player's Choice";
    return STANDARD;
  }

  // Keep the old internal API for compatibility, while exposing the new Museum terminology too.
  window.MUSEUM_SHELF_SECTION = derivedSection;
  window.MUSEUM_COLLECTION_SHELF = derivedSection;

  function patchData(data) {
    if (!data || !Array.isArray(data.games)) return false;
    let changed = false;

    data.games.forEach(game => {
      const platform = canonicalPlatform(game.platform);
      const title = normal(game.title);

      // PS1 Tomb Raider III is the Platinum physical copy.
      if (String(game.id || '') === 'GM-0134' || (title === 'tomb raider iii' && platform === 'PlayStation 1')) {
        if (game.edition !== 'Platinum') { game.edition = 'Platinum'; changed = true; }
        if (game.shelfSection !== 'PlayStation Platinum') { game.shelfSection = 'PlayStation Platinum'; changed = true; }
        if (game.category !== 'Main Collection') { game.category = 'Main Collection'; changed = true; }
        if (game.display !== 'No') { game.display = 'No'; changed = true; }
      }

      const section = derivedSection(game);
      if (section !== STANDARD && game.shelfSection !== section) {
        game.shelfSection = section;
        changed = true;
      }

      // GTA III Platinum was previously classed as Display because Collection Shelves did not exist yet.
      if (String(game.id || '') === 'GM-0175' || (
          title === 'grand theft auto iii' &&
          platform === 'PlayStation 2' &&
          section === 'PlayStation Platinum')) {
        if (game.edition !== 'Platinum') { game.edition = 'Platinum'; changed = true; }
        if (game.shelfSection !== 'PlayStation Platinum') { game.shelfSection = 'PlayStation Platinum'; changed = true; }
        if (game.category !== 'Main Collection') { game.category = 'Main Collection'; changed = true; }
        if (game.display !== 'No') { game.display = 'No'; changed = true; }
      }

      // Purchase-location correction supplied after the Display Shelf audit.
      if (String(game.id || '') === 'GM-0061' || (
          title.includes('need for speed') &&
          title.includes('most wanted') &&
          platform === 'Xbox 360')) {
        if (game.shop !== 'CEX - Livingston') { game.shop = 'CEX - Livingston'; changed = true; }
      }
    });
    return changed;
  }

  function patchEverywhere() {
    try { if (window.MUSEUM_SEED) patchData(window.MUSEUM_SEED); } catch (_) {}
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key || !key.startsWith('theGameMuseumV')) continue;
        const raw = localStorage.getItem(key);
        if (!raw) continue;
        const data = JSON.parse(raw);
        if (patchData(data)) localStorage.setItem(key, JSON.stringify(data));
      }
    } catch (_) {}
    try {
      if (typeof state !== 'undefined' && patchData(state) && typeof save === 'function') save();
    } catch (_) {}
  }

  const sectionRank = section => {
    const index = SECTION_ORDER.indexOf(section);
    return index === -1 ? SECTION_ORDER.length : index;
  };

  const sectionClass = section => {
    if (section === STANDARD) return 'standard';
    if (section === 'PlayStation Platinum') return 'platinum';
    if (section === 'PlayStation Essentials') return 'essentials';
    if (section === 'PlayStation Hits') return 'ps-hits';
    if (section === 'Xbox Classics') return 'xbox-classics';
    if (section === 'Nintendo Selects') return 'nintendo-selects';
    if (section === "Nintendo Player's Choice") return 'nintendo-choice';
    return 'other';
  };

  const sectionLabel = section => section === STANDARD ? 'Standard Shelf' : section;

  // Physical shelves are exclusive: a display-only special edition stays on Display
  // even if it carries Platinum or another branded edition label.
  function physicalShelf(game) {
    if (game?.category === 'Display Gallery' || normal(game?.display) === 'yes') return 'Display Gallery';
    const section = derivedSection(game);
    return section === STANDARD ? 'Main Collection' : section;
  }

  function physicalShelfLabel(value) {
    if (value === 'Main Collection') return 'Main Shelf';
    if (value === 'Display Gallery') return 'Display Shelf';
    if (value === 'PlayStation Platinum') return 'PlayStation Platinum Shelf';
    if (!value) return 'All Games';
    return sectionLabel(value);
  }

  function physicalShelfOptions(games) {
    const branded = [...new Set(['PlayStation Platinum', ...(games || []).map(physicalShelf).filter(value => value !== 'Main Collection' && value !== 'Display Gallery')])];
    branded.sort((a,b) => sectionRank(a) - sectionRank(b) || a.localeCompare(b));
    return ['Main Collection','Display Gallery',...branded,''];
  }

  window.MUSEUM_PHYSICAL_SHELF = physicalShelf;
  window.MUSEUM_PHYSICAL_SHELF_LABEL = physicalShelfLabel;
  window.MUSEUM_PHYSICAL_SHELF_OPTIONS = physicalShelfOptions;

  function injectStyles() {
    if (document.getElementById('museum-shelf-section-style')) return;
    const style = document.createElement('style');
    style.id = 'museum-shelf-section-style';
    style.textContent = `
      /* Three physical shelves in a row; All Games is a separate combined view below. */
      #collection .shelf-selector{grid-template-columns:repeat(3,minmax(0,1fr))}
      #collection .shelf-tab{position:relative;min-height:54px;text-align:center;font-weight:850}
      #collection .shelf-tab[data-shelf=""]{grid-column:1/-1;min-height:42px}
      #collection .shelf-tab[aria-pressed="true"]:not(.platinum){background:linear-gradient(135deg,#f5d77d,#d7aa38)!important;color:#17202a!important;border:2px solid #f9e3a6!important;box-shadow:inset 0 0 0 1px #825f13,0 4px 12px rgba(215,170,56,.21);font-weight:950}
      #collection .shelf-tab.platinum{background:linear-gradient(135deg,#626e7b,#818c99);border-color:#c5cdd5!important;color:#fff}
      #collection .shelf-tab.platinum[aria-pressed="true"]{background:linear-gradient(135deg,#f1f4f7,#c3ccd5)!important;color:#111b24!important;border:2px solid #fff!important;box-shadow:inset 0 0 0 2px #536170,0 4px 12px rgba(210,220,230,.24);font-weight:950}
      #collection .shelf-tab.essentials,#collection .shelf-tab.ps-hits{background:#b51f2b;color:#fff}
      #collection .shelf-tab.xbox-classics{background:#16811e;color:#fff}
      #collection .shelf-tab.nintendo-selects,#collection .shelf-tab.nintendo-choice{background:#d71920;color:#fff}
      #collection .shelf-tab[aria-pressed="true"]::after{content:"✓";position:absolute;top:4px;right:5px;font-size:12px;line-height:1;font-weight:1000;color:inherit}
      /* Hall: three exclusive shelf totals, then All Games and Recorded spend side by side. */
      #home .stat-grid{grid-template-columns:repeat(6,minmax(0,1fr));gap:10px}
      #home .stat-grid article{min-width:0;grid-column:span 2;display:flex;flex-direction:column}
      #home .stat-grid article:has(#wishlistCount){grid-column:1/span 3}
      #home .stat-grid article:has(#spendTotal){grid-column:4/span 3}
      #home .stat-grid article:not(:has(#wishlistCount,#spendTotal)) small{min-height:2.5em;line-height:1.15}
      #home .stat-grid article:not(:has(#wishlistCount,#spendTotal)) strong{margin-top:auto}
      @media(max-width:620px){
        #collection .shelf-selector{gap:6px}
        #collection .shelf-tab:not([data-shelf=""]){flex-direction:column;gap:4px;min-height:66px;padding:8px 4px;font-size:11px;line-height:1.12}
        #collection .shelf-tab[data-shelf=""]{font-size:12px;min-height:40px}
        #collection .shelf-tab-icon{font-size:16px}
        #home .stat-grid{gap:8px}
        #home .stat-grid article{padding:11px 9px;border-radius:16px}
        #home .stat-grid article:not(:has(#wishlistCount,#spendTotal)) small{font-size:11px;min-height:3.45em}
        #home .stat-grid article:not(:has(#wishlistCount,#spendTotal)) strong{font-size:25px}
        #home .stat-grid article:not(:has(#wishlistCount,#spendTotal)) span{font-size:9px;line-height:1.2}
      }
      .badge.shelf-section-badge{font-weight:900}
      .badge.shelf-section-badge.platinum{background:linear-gradient(135deg,#89949f,#d3dae0);color:#101820}
      .badge.shelf-section-badge.essentials,.badge.shelf-section-badge.ps-hits{background:#b51f2b;color:#fff}
      .badge.shelf-section-badge.xbox-classics{background:#16811e;color:#fff}
      .badge.shelf-section-badge.nintendo-selects,.badge.shelf-section-badge.nintendo-choice{background:#d71920;color:#fff}
    `;
    document.head.appendChild(style);
  }

  function patchCards() {
    try {
      if (typeof card !== 'function' || card.__museumShelfSectionPatched) return;
      const base = card;
      const patched = function(game) {
        let html = base(game);
        const section = derivedSection(game);
        if (section !== STANDARD) {
          const text = typeof esc === 'function' ? esc(sectionLabel(section)) : sectionLabel(section);
          const badge = `<span class="badge shelf-section-badge ${sectionClass(section)}">${text}</span>`;
          if (physicalShelf(game) === section) {
            // Colour the physical shelf badge instead of showing it twice.
            html = html.replace(/<span class="badge category">[\s\S]*?<\/span>/, badge);
          } else {
            // A display special edition can retain its branded edition badge.
            html = html.replace(/(<div class="badges">[\s\S]*?)(<\/div><h3>)/, `$1${badge}$2`);
          }
        }
        return html;
      };
      patched.__museumShelfSectionPatched = true;
      card = patched;
    } catch (_) {}
  }

  function patchDetails() {
    try {
      if (typeof openGame !== 'function' || openGame.__museumShelfSectionPatched) return;
      const base = openGame;
      const patched = function(id) {
        base(id);
        try {
          const game = state?.games?.find(item => String(item.id) === String(id));
          const grid = document.querySelector('#dialogContent .detail-grid');
          if (!game || !grid || grid.querySelector('[data-shelf-section-detail]')) return;
          const row = document.createElement('div');
          row.className = 'detail';
          row.dataset.shelfSectionDetail = 'yes';
          const value = typeof esc === 'function' ? esc(physicalShelfLabel(physicalShelf(game))) : physicalShelfLabel(physicalShelf(game));
          row.innerHTML = `<span>Collection Shelf</span><strong>${value}</strong>`;
          const galleryRow = [...grid.children].find(child => child.querySelector('span')?.textContent === 'Gallery');
          if (galleryRow) galleryRow.insertAdjacentElement('afterend', row); else grid.appendChild(row);
        } catch (_) {}
      };
      patched.__museumShelfSectionPatched = true;
      openGame = patched;
    } catch (_) {}
  }

  function renderPhysicalShelfTabs() {
    const filters = document.querySelector('#collection .filters');
    const gallery = document.getElementById('categoryFilter');
    if (!filters || !gallery || typeof state === 'undefined') return;
    const choices = physicalShelfOptions(state.games);
    const current = gallery.value;
    const prior = [...gallery.options].map(option => option.value);
    if (JSON.stringify(prior) !== JSON.stringify(choices)) {
      gallery.replaceChildren(...choices.map(value => {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = physicalShelfLabel(value);
        return option;
      }));
      gallery.value = choices.includes(current) ? current : 'Main Collection';
    }
    let selector = document.getElementById('shelfSelector');
    if (!selector) {
      selector = document.createElement('div');
      selector.id = 'shelfSelector';
      selector.className = 'shelf-selector reveal';
      selector.setAttribute('role','group');
      selector.setAttribute('aria-label','Choose collection shelf');
      filters.before(selector);
    }
    const optionsKey = JSON.stringify(choices);
    if (selector.dataset.optionsKey !== optionsKey) {
      selector.dataset.optionsKey = optionsKey;
      selector.replaceChildren(...choices.map(value => {
        const button = document.createElement('button');
        button.type = 'button';
        const branded = value && value !== 'Main Collection' && value !== 'Display Gallery';
        button.className = 'shelf-tab' + (branded ? ' branded ' + sectionClass(value) : '');
        button.dataset.shelf = value;
        const icon = document.createElement('span');
        icon.className = 'shelf-tab-icon';
        icon.setAttribute('aria-hidden','true');
        icon.textContent = value === 'Main Collection' ? '🎮' : value === 'Display Gallery' ? '🏆' : value ? '💿' : '🏛️';
        const text = document.createElement('span');
        text.textContent = physicalShelfLabel(value);
        button.append(icon,text);
        button.addEventListener('click', () => {
          gallery.value = value;
          gallery.dispatchEvent(new Event('input',{bubbles:true}));
        });
        return button;
      }));
    }
    selector.querySelectorAll('.shelf-tab').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.shelf === gallery.value)));
  }
  window.MUSEUM_RENDER_PHYSICAL_SHELVES = renderPhysicalShelfTabs;

  function possibleSectionsForConsole(platform) {
    const p = canonicalPlatform(platform);
    const options = [STANDARD];
    if (['PlayStation 1','PlayStation 2','PlayStation 3'].includes(p)) options.push('PlayStation Platinum');
    if (p === 'PlayStation 3') options.push('PlayStation Essentials');
    if (p === 'PlayStation 4') options.push('PlayStation Hits');
    if (['Xbox Original','Xbox 360'].includes(p)) options.push('Xbox Classics');
    if (p === 'Nintendo Wii') options.push('Nintendo Selects');
    return options;
  }

  function wireAddForm() {
    const form = document.getElementById('addForm');
    const platform = document.getElementById('addPlatformFilter');
    if (!form || !platform || document.getElementById('addShelfSection')) return;
    const platformLabel = platform.closest('label');
    if (!platformLabel) return;

    const label = document.createElement('label');
    label.textContent = 'Collection Shelf';
    const select = document.createElement('select');
    select.id = 'addShelfSection';
    select.name = 'shelfSection';
    label.appendChild(select);
    platformLabel.insertAdjacentElement('afterend', label);

    const populate = () => {
      const options = possibleSectionsForConsole(platform.value);
      select.innerHTML = options.map(section => `<option value="${section}">${sectionLabel(section)}</option>`).join('');
    };
    platform.addEventListener('change', populate);
    platform.addEventListener('input', populate);
    populate();

    const baseSubmit = form.onsubmit;
    if (typeof baseSubmit === 'function' && !baseSubmit.__museumShelfSectionPatched) {
      const patched = function(event) {
        const chosen = select.value || STANDARD;
        const before = new Set((state?.games || []).map(game => String(game.id)));
        const result = baseSubmit.call(this, event);
        try {
          const added = (state?.games || []).find(game => !before.has(String(game.id)));
          if (added) {
            added.shelfSection = chosen;
            if (typeof save === 'function') save();
            if (typeof render === 'function') render();
          }
        } catch (_) {}
        return result;
      };
      patched.__museumShelfSectionPatched = true;
      form.onsubmit = patched;
    }
  }

  function patchCsvExport() {
    const button = document.getElementById('csvBtn');
    if (!button || button.dataset.shelfSectionCsv === 'yes') return;
    button.dataset.shelfSectionCsv = 'yes';
    button.onclick = () => {
      const headers = ['ID','Game','Platform','Edition','Collection Shelf','Series','Category','Shop','Price','Purchase Date','Type','Display Copy','Notes','Image'];
      const quote = value => `"${String(value ?? '').replaceAll('"','""')}"`;
      const rows = (state?.games || []).map(game => [
        game.id,game.title,game.platform,game.edition,physicalShelfLabel(physicalShelf(game)),game.series,game.category,game.shop,game.price,game.date,museumMediaType(game),game.display,game.notes,game.image
      ].map(quote).join(','));
      if (typeof download === 'function') download(`game-museum-catalogue-${new Date().toISOString().slice(0,10)}.csv`,'text/csv;charset=utf-8',[headers.join(','),...rows].join('\n'));
    };
  }

  function boot(attempt = 0) {
    patchEverywhere();
    injectStyles();
    patchCards();
    patchDetails();
    if (document.getElementById('museumFilterControls') && typeof state !== 'undefined') {
      try { if (typeof collection === 'function') collection(); } catch (_) {}
      renderPhysicalShelfTabs();
      wireAddForm();
      patchCsvExport();
      try { if (typeof dashboard === 'function') dashboard(); } catch (_) {}
      return;
    }
    if (attempt < 15) setTimeout(() => boot(attempt + 1), 100);
  }

  document.getElementById('resetBtn')?.addEventListener('click', () => setTimeout(() => { patchEverywhere(); renderPhysicalShelfTabs(); if (typeof collection === 'function') collection(); }, 50));
  document.getElementById('importFile')?.addEventListener('change', () => setTimeout(() => { patchEverywhere(); renderPhysicalShelfTabs(); if (typeof collection === 'function') collection(); }, 300));

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(() => boot(), 80));
  else setTimeout(() => boot(), 80);
})();

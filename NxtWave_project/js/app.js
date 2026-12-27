/* ==========================================================================
   AURELIA — Main Application Orchestrator
   Catalog Filters, Search, Quick View + Gold Breakdown, Wishlist, Compare,
   Shopping Bag, Multi-Step Dummy Payment Checkout & Order History
   ========================================================================== */

const STORAGE_KEYS = {
  cart: 'aurelia_cart_v1',
  wishlist: 'aurelia_wishlist_v1',
  orders: 'aurelia_orders_v1'
};

const appState = {
  category: 'all',
  metal: 'all',
  occasion: 'all',
  sort: 'featured',
  search: '',
  skinToneFilter: null,
  cart: loadJSON(STORAGE_KEYS.cart, []),
  wishlist: loadJSON(STORAGE_KEYS.wishlist, []),
  orders: loadJSON(STORAGE_KEYS.orders, []),
  compare: [],
  couponCode: null,
  checkoutStep: 1,
  payMethod: 'card'
};

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {}
}

/* ---- Toast Notifications ---- */
function showToast(msg) {
  const wrap = document.getElementById('toastContainer');
  if (!wrap) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<span style="color:var(--gold-bright);">✦</span><span>${msg}</span>`;
  wrap.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateX(30px)';
    el.style.transition = 'all 0.25s ease';
    setTimeout(() => el.remove(), 260);
  }, 2900);
}

/* ---- Live Gold & Metal Rate Ticker ---- */
function renderTicker() {
  const el = document.getElementById('tickerRates');
  if (!el) return;
  el.innerHTML = `<span class="ticker-live-dot" title="Simulated live bullion rates"></span>` +
    TICKER_BASE_RATES.map(r => `
      <span class="rate-pill">
        <span>${r.label}:</span>
        <strong>${formatINR(r.value)}</strong>
        <span class="rate-delta ${r.dir}">${r.delta}</span>
      </span>
    `).join('');
}

/* ---- Category Cards ---- */
function renderCategories() {
  const grid = document.getElementById('categoriesGrid');
  if (!grid) return;
  grid.innerHTML = CATEGORIES.map(cat => `
    <article class="category-card" data-cat="${cat.id}" tabindex="0" role="button" aria-label="Shop ${cat.name}">
      <img src="${cat.image}" alt="${cat.name}" loading="lazy">
      <div class="category-card-body">
        <h3>${cat.name}</h3>
        <p>${cat.tagline}</p>
        <span class="category-card-arrow">Explore Collection →</span>
      </div>
    </article>
  `).join('');

  grid.querySelectorAll('.category-card').forEach(card => {
    const go = () => {
      appState.category = card.dataset.cat;
      document.querySelectorAll('.catalog-tabs .filter-pill').forEach(b => b.classList.toggle('active', b.dataset.cat === appState.category));
      renderProducts();
      document.getElementById('collections').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    card.addEventListener('click', go);
    card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
}

/* ---- Product Catalog Grid ---- */
function getFilteredProducts() {
  let list = [...PRODUCTS];
  if (appState.category !== 'all') list = list.filter(p => p.category === appState.category);
  if (appState.metal !== 'all') list = list.filter(p => p.metal === appState.metal);
  if (appState.occasion !== 'all') list = list.filter(p => p.occasion.includes(appState.occasion));
  if (appState.skinToneFilter) list = list.filter(p => p.skinMatch.includes(appState.skinToneFilter));
  if (appState.search.trim()) {
    const q = appState.search.toLowerCase();
    list = list.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.metal.toLowerCase().includes(q) ||
      p.stone.toLowerCase().includes(q) ||
      p.occasion.some(o => o.toLowerCase().includes(q))
    );
  }

  if (appState.sort === 'price-asc') list.sort((a, b) => computeProductPricing(a).price - computeProductPricing(b).price);
  if (appState.sort === 'price-desc') list.sort((a, b) => computeProductPricing(b).price - computeProductPricing(a).price);
  if (appState.sort === 'rating') list.sort((a, b) => b.rating - a.rating);
  return list;
}

function renderProducts() {
  const grid = document.getElementById('productsGrid');
  const meta = document.getElementById('resultsMeta');
  const skinBanner = document.getElementById('skinFilterBanner');
  if (!grid) return;

  if (appState.skinToneFilter) {
    const st = SKIN_TONES.find(s => s.id === appState.skinToneFilter);
    skinBanner.classList.add('visible');
    document.getElementById('skinFilterText').innerHTML = `Showing pieces curated to flatter <strong>${st ? st.name : appState.skinToneFilter}</strong> skin tones.`;
  } else {
    skinBanner.classList.remove('visible');
  }

  const list = getFilteredProducts();
  meta.textContent = `${list.length} piece${list.length === 1 ? '' : 's'} shown`;

  if (list.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <h3 style="font-family:var(--font-display);font-size:1.8rem;">No matching pieces found</h3>
        <p style="color:var(--ink-muted);margin:8px 0 18px;">Try clearing your search or relaxing one of the filters.</p>
        <button type="button" class="btn btn--primary" onclick="resetCatalogFilters()">Reset All Filters</button>
      </div>`;
    return;
  }

  grid.innerHTML = list.map(p => {
    const pr = computeProductPricing(p);
    const wished = appState.wishlist.includes(p.id);
    const compared = appState.compare.includes(p.id);
    const toneDots = p.skinMatch.slice(0, 4).map(id => {
      const s = SKIN_TONES.find(x => x.id === id);
      return s ? `<span class="tone-dot" style="background:${s.hex};" title="Flatters ${s.name}"></span>` : '';
    }).join('');

    return `
      <article class="product-card">
        <div class="product-media">
          <img src="${p.image}" alt="${p.name}" loading="lazy" onclick="openProductModal('${p.id}')" style="cursor:pointer;">
          <div class="product-badges">
            <span class="p-badge p-badge--gold">${p.badge}</span>
            ${appState.skinToneFilter ? `<span class="p-badge p-badge--match">✦ Skin Match</span>` : ''}
          </div>
          <div class="product-quick-actions">
            <button type="button" class="p-icon-btn ${wished ? 'active' : ''}" onclick="toggleWishlist('${p.id}')" title="Save to Wishlist" aria-label="Wishlist">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="${wished ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
            </button>
            <button type="button" class="p-icon-btn ${compared ? 'compare-active' : ''}" onclick="toggleCompare('${p.id}')" title="Compare Side by Side" aria-label="Compare">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/></svg>
            </button>
          </div>
          <div class="product-tryon-overlay">
            <button type="button" class="tryon-chip" onclick="TryOnStudio.selectProduct('${p.id}', true)">✦ Virtual Try-On</button>
            <button type="button" class="tryon-chip" onclick="openProductModal('${p.id}')">Quick View</button>
          </div>
        </div>
        <div class="product-body">
          <div class="product-meta-row">
            <span>${p.category} · ${p.karat}</span>
            <span class="product-rating">★ ${p.rating} (${p.reviews})</span>
          </div>
          <h3 class="product-name" onclick="openProductModal('${p.id}')">${p.name}</h3>
          <p class="product-spec">${p.metal} · ${p.weightGrams}g · ${p.stone}</p>
          <div class="product-swatches">${toneDots}<span class="swatch-label">Flattering tones</span></div>
          <div class="product-footer">
            <div class="product-price-wrap">
              <span class="product-price">${formatINR(pr.price)}</span>
              <span class="product-mrp">${formatINR(pr.mrp)}</span>
            </div>
            <button type="button" class="btn btn--sm btn--primary" onclick="addToCart('${p.id}')">Add</button>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

window.resetCatalogFilters = function () {
  appState.category = 'all';
  appState.metal = 'all';
  appState.occasion = 'all';
  appState.sort = 'featured';
  appState.search = '';
  appState.skinToneFilter = null;
  document.getElementById('filterMetal').value = 'all';
  document.getElementById('filterOccasion').value = 'all';
  document.getElementById('filterSort').value = 'featured';
  document.getElementById('searchInput').value = '';
  document.querySelectorAll('.catalog-tabs .filter-pill').forEach(b => b.classList.toggle('active', b.dataset.cat === 'all'));
  renderProducts();
};

window.applySkinToneCatalogFilter = function (skinId) {
  appState.skinToneFilter = skinId;
  renderProducts();
  document.getElementById('collections').scrollIntoView({ behavior: 'smooth', block: 'start' });
  showToast('Filtered catalog to flatter your selected skin tone!');
};

/* ---- Product Detail Modal + Transparent Gold Breakdown ---- */
window.openProductModal = function (id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;
  const pr = computeProductPricing(p);
  const emi6 = Math.round(pr.price / 6);
  const emi12 = Math.round(pr.price / 12);

  const body = document.getElementById('productModalBody');
  body.innerHTML = `
    <div class="pdp-grid">
      <div>
        <img src="${p.image}" alt="${p.name}" class="pdp-img">
        <div style="display:flex;gap:10px;margin-top:12px;">
          <button type="button" class="btn btn--outline btn--block" onclick="closeAllOverlays(); TryOnStudio.selectProduct('${p.id}', true);">✦ Open in Virtual Try-On</button>
        </div>
      </div>
      <div>
        <span class="eyebrow">${p.category} · ${p.badge}</span>
        <h2 style="font-family:var(--font-display);font-size:2.1rem;line-height:1.12;margin-top:8px;">${p.name}</h2>
        <div style="font-size:0.84rem;color:var(--gold-deep);margin-top:6px;">★ ${p.rating} · ${p.reviews} verified reviews · BIS Hallmarked ${p.karat}</div>
        <p style="color:var(--ink-muted);font-size:0.92rem;margin-top:12px;">${p.description}</p>

        <div style="display:flex;align-items:baseline;gap:12px;margin-top:16px;">
          <strong style="font-size:1.75rem;">${formatINR(pr.price)}</strong>
          <span style="color:var(--ink-subtle);text-decoration:line-through;">${formatINR(pr.mrp)}</span>
          <span style="color:var(--emerald);font-size:0.8rem;font-weight:700;">No-Cost EMI from ${formatINR(emi12)}/mo</span>
        </div>

        <div class="price-breakup">
          <div style="font-size:0.74rem;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:var(--gold-deep);margin-bottom:6px;">Transparent Price Breakdown</div>
          <div class="price-breakup-row"><span>${p.metal} (${p.weightGrams}g × ${formatINR(pr.ratePerGram)}/g)</span><span>${formatINR(pr.metalValue)}</span></div>
          <div class="price-breakup-row"><span>${p.stone} Value</span><span>${formatINR(pr.stoneValue)}</span></div>
          <div class="price-breakup-row"><span>Making Charges (${p.makingPct}%)</span><span>${formatINR(pr.makingCharges)}</span></div>
          <div class="price-breakup-row"><span>GST (3%)</span><span>${formatINR(pr.gst)}</span></div>
          <div class="price-breakup-row total"><span>Final Insured Price</span><span>${formatINR(pr.price)}</span></div>
        </div>

        <div class="field-row">
          <div class="field">
            <label for="pdpSizeSel">Select Size</label>
            <select id="pdpSizeSel">${p.sizes.map(s => `<option value="${s}">${s}</option>`).join('')}</select>
          </div>
          ${p.engravable ? `
          <div class="field">
            <label for="pdpEngraveInput">Free Engraving (Optional)</label>
            <input id="pdpEngraveInput" type="text" maxlength="18" placeholder="Initials or date">
          </div>` : `
          <div class="field">
            <label>No-Cost EMI Plan</label>
            <select><option>6 mos × ${formatINR(emi6)}</option><option>12 mos × ${formatINR(emi12)}</option></select>
          </div>`}
        </div>

        <div style="display:flex;gap:10px;margin-top:6px;">
          <button type="button" class="btn btn--gold btn--lg" style="flex:1;" id="pdpAddBtn">Add to Bag</button>
          <button type="button" class="btn btn--outline btn--lg" onclick="toggleWishlist('${p.id}')">♡</button>
        </div>
        <div style="font-size:0.78rem;color:var(--ink-subtle);margin-top:12px;">
          ✓ Insured Express Delivery · ✓ 30-Day Returns · ✓ Lifetime Exchange Guarantee
        </div>
      </div>
    </div>
  `;

  document.getElementById('pdpAddBtn').onclick = () => {
    const size = document.getElementById('pdpSizeSel')?.value || p.sizes[0];
    const engraving = document.getElementById('pdpEngraveInput')?.value.trim() || '';
    addToCart(p.id, { size, engraving });
    closeAllOverlays();
    openCartDrawer();
  };

  openModal('productModal');
};

/* ---- Wishlist ---- */
window.toggleWishlist = function (id) {
  const idx = appState.wishlist.indexOf(id);
  if (idx >= 0) {
    appState.wishlist.splice(idx, 1);
    showToast('Removed from Wishlist');
  } else {
    appState.wishlist.push(id);
    showToast('Saved to your Wishlist ♡');
  }
  saveJSON(STORAGE_KEYS.wishlist, appState.wishlist);
  updateBadges();
  renderProducts();
  renderWishlistDrawer();
};

function renderWishlistDrawer() {
  const body = document.getElementById('wishlistBody');
  if (!body) return;
  if (appState.wishlist.length === 0) {
    body.innerHTML = `<p style="color:var(--ink-muted);text-align:center;padding:40px 10px;">Your wishlist is empty. Tap the heart on any piece to save it here.</p>`;
    return;
  }
  body.innerHTML = appState.wishlist.map(id => {
    const p = PRODUCTS.find(x => x.id === id);
    if (!p) return '';
    return `
      <div class="cart-item">
        <img src="${p.image}" alt="${p.name}">
        <div class="cart-item-info">
          <div class="cart-item-title">${p.name}</div>
          <div class="cart-item-meta">${p.metal} · ${formatINR(computeProductPricing(p).price)}</div>
          <div style="display:flex;gap:8px;margin-top:8px;">
            <button type="button" class="btn btn--sm btn--primary" onclick="addToCart('${p.id}')">Move to Bag</button>
            <button type="button" class="btn btn--sm btn--outline" onclick="toggleWishlist('${p.id}')">Remove</button>
          </div>
        </div>
      </div>`;
  }).join('');
}

/* ---- Compare Drawer / Modal ---- */
window.toggleCompare = function (id) {
  const idx = appState.compare.indexOf(id);
  if (idx >= 0) {
    appState.compare.splice(idx, 1);
  } else {
    if (appState.compare.length >= 3) {
      showToast('You can compare up to 3 pieces at a time.');
      return;
    }
    appState.compare.push(id);
    showToast('Added to comparison tray');
  }
  renderProducts();
  renderCompareBar();
};

function renderCompareBar() {
  const bar = document.getElementById('compareBar');
  const txt = document.getElementById('compareBarCount');
  if (!bar) return;
  bar.classList.toggle('visible', appState.compare.length > 0);
  txt.textContent = `${appState.compare.length} / 3 selected to compare`;
}

window.openCompareModal = function () {
  const body = document.getElementById('compareModalBody');
  const items = appState.compare.map(id => PRODUCTS.find(p => p.id === id)).filter(Boolean);
  if (items.length === 0) return;

  body.innerHTML = `
    <h3 style="font-family:var(--font-display);font-size:1.9rem;margin-bottom:16px;">Side-by-Side Comparison</h3>
    <div style="overflow-x:auto;">
      <table class="compare-table">
        <thead>
          <tr>
            <th>Piece</th>
            ${items.map(p => `<td><img src="${p.image}" class="compare-thumb" alt="${p.name}"><div style="font-family:var(--font-display);font-size:1.15rem;font-weight:600;margin-top:6px;">${p.name}</div></td>`).join('')}
          </tr>
        </thead>
        <tbody>
          <tr><th>Price</th>${items.map(p => `<td><strong>${formatINR(computeProductPricing(p).price)}</strong></td>`).join('')}</tr>
          <tr><th>Metal & Purity</th>${items.map(p => `<td>${p.metal}</td>`).join('')}</tr>
          <tr><th>Net Weight</th>${items.map(p => `<td>${p.weightGrams} g</td>`).join('')}</tr>
          <tr><th>Primary Stone</th>${items.map(p => `<td>${p.stone}</td>`).join('')}</tr>
          <tr><th>Making Charge</th>${items.map(p => `<td>${p.makingPct}%</td>`).join('')}</tr>
          <tr><th>Rating</th>${items.map(p => `<td>★ ${p.rating} (${p.reviews})</td>`).join('')}</tr>
          <tr><th>Skin Tones</th>${items.map(p => `<td>${p.skinMatch.map(s => s[0].toUpperCase() + s.slice(1)).join(', ')}</td>`).join('')}</tr>
          <tr><th>Action</th>${items.map(p => `<td><button type="button" class="btn btn--sm btn--primary" onclick="addToCart('${p.id}')">Add to Bag</button></td>`).join('')}</tr>
        </tbody>
      </table>
    </div>
  `;
  openModal('compareModal');
};

/* ---- Cart & Coupons ---- */
window.addToCart = function (id, opts = {}) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;
  const size = opts.size || p.sizes[0];
  const engraving = opts.engraving || '';
  const key = `${id}__${size}__${engraving}`;
  const existing = appState.cart.find(item => item.key === key);
  if (existing) {
    existing.qty += 1;
  } else {
    appState.cart.push({ key, id, size, engraving, qty: 1 });
  }
  saveJSON(STORAGE_KEYS.cart, appState.cart);
  updateBadges();
  renderCartDrawer();
  if (!opts.silent) showToast(`Added "${p.name}" to your bag`);
};

function updateCartQty(key, delta) {
  const idx = appState.cart.findIndex(i => i.key === key);
  if (idx < 0) return;
  appState.cart[idx].qty += delta;
  if (appState.cart[idx].qty <= 0) appState.cart.splice(idx, 1);
  saveJSON(STORAGE_KEYS.cart, appState.cart);
  updateBadges();
  renderCartDrawer();
}

function getCartTotals() {
  const subtotal = appState.cart.reduce((sum, item) => {
    const p = PRODUCTS.find(x => x.id === item.id);
    if (!p) return sum;
    return sum + computeProductPricing(p).price * item.qty;
  }, 0);
  let discount = 0;
  let couponLabel = '';
  if (appState.couponCode && COUPONS[appState.couponCode]) {
    const c = COUPONS[appState.couponCode];
    discount = c.pct ? Math.round(subtotal * (c.pct / 100)) : Math.min(subtotal, c.flat);
    couponLabel = c.label;
  }
  const total = Math.max(0, subtotal - discount);
  return { subtotal, discount, couponLabel, total };
}

function renderCartDrawer() {
  const body = document.getElementById('cartBody');
  const totalsEl = document.getElementById('cartTotals');
  const checkoutBtn = document.getElementById('proceedCheckoutBtn');
  if (!body || !totalsEl) return;

  if (appState.cart.length === 0) {
    body.innerHTML = `
      <div style="text-align:center;padding:48px 16px;">
        <div style="font-size:2.4rem;color:var(--gold);margin-bottom:8px;">✦</div>
        <h4 style="font-family:var(--font-display);font-size:1.5rem;">Your shopping bag is empty</h4>
        <p style="color:var(--ink-muted);font-size:0.88rem;margin:8px 0 18px;">Explore rings, necklaces, earrings, bracelets, and mangalsutras crafted in BIS hallmarked gold.</p>
        <button type="button" class="btn btn--primary" onclick="closeAllOverlays(); location.hash='#collections';">Browse Collections</button>
      </div>`;
    totalsEl.innerHTML = '';
    checkoutBtn.disabled = true;
    return;
  }

  body.innerHTML = appState.cart.map(item => {
    const p = PRODUCTS.find(x => x.id === item.id);
    if (!p) return '';
    const unit = computeProductPricing(p).price;
    return `
      <div class="cart-item">
        <img src="${p.image}" alt="${p.name}">
        <div class="cart-item-info">
          <div class="cart-item-title">${p.name}</div>
          <div class="cart-item-meta">${p.metal} · Size: ${item.size}</div>
          ${item.engraving ? `<div class="cart-item-meta" style="color:var(--gold-deep);">Engraved: “${item.engraving}”</div>` : ''}
          <div style="display:flex;align-items:center;justify-content:space-between;margin-top:6px;">
            <div class="qty-control">
              <button type="button" onclick="updateCartQty('${item.key}', -1)">−</button>
              <span>${item.qty}</span>
              <button type="button" onclick="updateCartQty('${item.key}', 1)">+</button>
            </div>
            <strong>${formatINR(unit * item.qty)}</strong>
          </div>
        </div>
      </div>`;
  }).join('');

  const { subtotal, discount, couponLabel, total } = getCartTotals();
  totalsEl.innerHTML = `
    <div class="summary-row"><span>Subtotal (incl. 3% GST)</span><span>${formatINR(subtotal)}</span></div>
    ${discount ? `<div class="summary-row" style="color:var(--emerald);"><span>${couponLabel} (${appState.couponCode})</span><span>− ${formatINR(discount)}</span></div>` : ''}
    <div class="summary-row"><span>Insured Express Shipping</span><span style="color:var(--emerald);font-weight:600;">FREE</span></div>
    <div class="summary-row total"><span>Total Payable</span><span>${formatINR(total)}</span></div>
  `;
  checkoutBtn.disabled = false;
}

function updateBadges() {
  const cartQty = appState.cart.reduce((s, i) => s + i.qty, 0);
  const cEl = document.getElementById('cartBadge');
  const wEl = document.getElementById('wishBadge');
  if (cEl) { cEl.textContent = cartQty || ''; cEl.dataset.count = cartQty; }
  if (wEl) { wEl.textContent = appState.wishlist.length || ''; wEl.dataset.count = appState.wishlist.length; }
}

/* ---- Multi-Step Dummy Payment Checkout ---- */
function openCheckoutModal() {
  if (appState.cart.length === 0) return;
  closeAllOverlays();
  appState.checkoutStep = 1;
  renderCheckoutStep();
  openModal('checkoutModal');
}

function renderCheckoutStep() {
  const body = document.getElementById('checkoutModalBody');
  const { total, subtotal, discount } = getCartTotals();

  const headerSteps = `
    <div class="checkout-steps">
      <div class="c-step ${appState.checkoutStep === 1 ? 'active' : 'done'}"><span class="num">${appState.checkoutStep > 1 ? '✓' : '1'}</span> Shipping</div>
      <div class="c-step-line"></div>
      <div class="c-step ${appState.checkoutStep === 2 ? 'active' : (appState.checkoutStep > 2 ? 'done' : '')}"><span class="num">${appState.checkoutStep > 2 ? '✓' : '2'}</span> Payment</div>
      <div class="c-step-line"></div>
      <div class="c-step ${appState.checkoutStep === 3 ? 'active done' : ''}"><span class="num">3</span> Confirmation</div>
    </div>
  `;

  if (appState.checkoutStep === 1) {
    body.innerHTML = headerSteps + `
      <div class="demo-notice">ℹ <strong>Demo Checkout Mode:</strong> No real charges or shipping occur. Use the one-click filler to test instantly!</div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <h3 style="font-family:var(--font-display);font-size:1.75rem;">Delivery Details</h3>
        <button type="button" class="btn btn--sm btn--outline" id="autofillAddrBtn">Auto-fill Demo Address</button>
      </div>
      <div class="field-row">
        <div class="field"><label>Full Name</label><input id="shipName" type="text" placeholder="Priya Sharma" required></div>
        <div class="field"><label>Phone Number</label><input id="shipPhone" type="tel" placeholder="+91 98765 43210" required></div>
      </div>
      <div class="field"><label>Email Address</label><input id="shipEmail" type="email" placeholder="priya@example.com" required></div>
      <div class="field"><label>Street Address</label><input id="shipAddr" type="text" placeholder="14B, Marine Drive Apartments" required></div>
      <div class="field-row">
        <div class="field"><label>City</label><input id="shipCity" type="text" placeholder="Mumbai" required></div>
        <div class="field"><label>PIN Code</label><input id="shipPin" type="text" placeholder="400020" required></div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;padding-top:14px;border-top:1px solid var(--border);margin-top:8px;">
        <div><span style="font-size:0.78rem;color:var(--ink-subtle);display:block;">Order Total</span><strong style="font-size:1.3rem;">${formatINR(total)}</strong></div>
        <button type="button" class="btn btn--gold btn--lg" id="toPaymentBtn">Continue to Payment →</button>
      </div>
    `;

    document.getElementById('autofillAddrBtn').onclick = () => {
      document.getElementById('shipName').value = 'Tanishka Verma';
      document.getElementById('shipPhone').value = '+91 98765 43210';
      document.getElementById('shipEmail').value = 'tanishka.demo@aurelia.in';
      document.getElementById('shipAddr').value = '204, Emerald Residency, Jubilee Hills';
      document.getElementById('shipCity').value = 'Hyderabad';
      document.getElementById('shipPin').value = '500033';
      showToast('Demo shipping address filled!');
    };

    document.getElementById('toPaymentBtn').onclick = () => {
      appState.shipping = {
        name: document.getElementById('shipName').value.trim() || 'Guest Shopper',
        phone: document.getElementById('shipPhone').value.trim() || '+91 98765 43210',
        email: document.getElementById('shipEmail').value.trim() || 'guest@aurelia.in',
        address: document.getElementById('shipAddr').value.trim() || 'Sample Delivery Street',
        city: document.getElementById('shipCity').value.trim() || 'Mumbai',
        pin: document.getElementById('shipPin').value.trim() || '400001'
      };
      appState.checkoutStep = 2;
      renderCheckoutStep();
    };
    return;
  }

  if (appState.checkoutStep === 2) {
    body.innerHTML = headerSteps + `
      <div class="demo-notice">🛡 <strong>Simulated Payment Gateway:</strong> All payment methods are dummy sandboxes — do not enter real card details.</div>
      <div class="payment-tabs">
        <button type="button" class="pay-tab ${appState.payMethod === 'card' ? 'active' : ''}" data-pm="card">💳 Card</button>
        <button type="button" class="pay-tab ${appState.payMethod === 'upi' ? 'active' : ''}" data-pm="upi">📱 UPI / QR</button>
        <button type="button" class="pay-tab ${appState.payMethod === 'netbanking' ? 'active' : ''}" data-pm="netbanking">🏦 Net Banking</button>
        <button type="button" class="pay-tab ${appState.payMethod === 'cod' ? 'active' : ''}" data-pm="cod">💵 Cash on Delivery</button>
      </div>
      <div id="payMethodContent"></div>
      <div style="display:flex;justify-content:space-between;align-items:center;padding-top:16px;border-top:1px solid var(--border);margin-top:18px;gap:12px;flex-wrap:wrap;">
        <button type="button" class="btn btn--outline" id="backToShipBtn">← Back</button>
        <button type="button" class="btn btn--gold btn--lg" id="confirmPayBtn">
          ${appState.payMethod === 'cod' ? `Place COD Order · ${formatINR(total)}` : `Pay ${formatINR(total)} (Demo)`}
        </button>
      </div>
    `;

    const pmWrap = document.getElementById('payMethodContent');
    if (appState.payMethod === 'card') {
      pmWrap.innerHTML = `
        <div class="virtual-card">
          <div style="display:flex;justify-content:space-between;align-items:center;position:relative;z-index:1;">
            <div class="card-chip"></div>
            <span style="font-family:var(--font-display);font-size:1.25rem;letter-spacing:0.12em;">AURELIA</span>
          </div>
          <div class="card-number-display" id="vcNum">4532 •••• •••• 8910</div>
          <div class="card-meta-display">
            <div>Card Holder<strong id="vcName">${(appState.shipping?.name || 'DEMO CARDHOLDER').toUpperCase()}</strong></div>
            <div>Expires<strong id="vcExp">08/29</strong></div>
          </div>
        </div>
        <div style="text-align:center;margin-bottom:14px;">
          <button type="button" class="btn btn--sm btn--outline" id="fillDummyCardBtn">Use Dummy Test Card</button>
        </div>
        <div class="field"><label>Card Number (Dummy)</label><input id="cardNumInput" type="text" maxlength="19" placeholder="4532 1100 2200 8910"></div>
        <div class="field-row">
          <div class="field"><label>Expiry (MM/YY)</label><input id="cardExpInput" type="text" maxlength="5" placeholder="08/29"></div>
          <div class="field"><label>CVV (Dummy)</label><input id="cardCvvInput" type="password" maxlength="3" placeholder="123"></div>
        </div>
      `;
      document.getElementById('cardNumInput').addEventListener('input', e => {
        const clean = e.target.value.replace(/\D/g, '').slice(0, 16);
        e.target.value = clean.replace(/(.{4})/g, '$1 ').trim();
        document.getElementById('vcNum').textContent = e.target.value || '4532 •••• •••• 8910';
      });
      document.getElementById('cardExpInput').addEventListener('input', e => {
        document.getElementById('vcExp').textContent = e.target.value || '08/29';
      });
      document.getElementById('fillDummyCardBtn').onclick = () => {
        document.getElementById('cardNumInput').value = '4532 1100 2200 8910';
        document.getElementById('cardExpInput').value = '08/29';
        document.getElementById('cardCvvInput').value = '786';
        document.getElementById('vcNum').textContent = '4532 1100 2200 8910';
        document.getElementById('vcExp').textContent = '08/29';
      };
    } else if (appState.payMethod === 'upi') {
      pmWrap.innerHTML = `
        <div class="upi-box">
          <div style="font-size:0.84rem;color:var(--ink-muted);">Scan dummy QR with any UPI app or enter a demo UPI ID</div>
          <svg class="dummy-qr" viewBox="0 0 100 100" aria-label="Dummy QR Code">
            <rect width="100" height="100" fill="#fff"/>
            <rect x="6" y="6" width="24" height="24" fill="#1C1613"/><rect x="11" y="11" width="14" height="14" fill="#fff"/><rect x="14" y="14" width="8" height="8" fill="#1C1613"/>
            <rect x="70" y="6" width="24" height="24" fill="#1C1613"/><rect x="75" y="11" width="14" height="14" fill="#fff"/><rect x="78" y="14" width="8" height="8" fill="#1C1613"/>
            <rect x="6" y="70" width="24" height="24" fill="#1C1613"/><rect x="11" y="75" width="14" height="14" fill="#fff"/><rect x="14" y="78" width="8" height="8" fill="#1C1613"/>
            <rect x="38" y="10" width="6" height="18" fill="#1C1613"/><rect x="50" y="16" width="12" height="6" fill="#B0853A"/><rect x="38" y="38" width="24" height="24" rx="4" fill="#B0853A"/>
            <rect x="44" y="44" width="12" height="12" fill="#fff"/><rect x="12" y="40" width="18" height="6" fill="#1C1613"/><rect x="70" y="42" width="18" height="10" fill="#1C1613"/>
            <rect x="40" y="72" width="14" height="18" fill="#1C1613"/><rect x="64" y="70" width="24" height="8" fill="#1C1613"/><rect x="72" y="84" width="16" height="8" fill="#1C1613"/>
          </svg>
          <div class="field" style="max-width:290px;margin:10px auto 0;text-align:left;">
            <label>Demo UPI ID</label>
            <input type="text" value="demo.shopper@aurelia">
          </div>
        </div>`;
    } else if (appState.payMethod === 'netbanking') {
      pmWrap.innerHTML = `
        <div class="field"><label>Select Bank (Simulated)</label>
          <select>
            <option>HDFC Bank (Demo)</option>
            <option>ICICI Bank (Demo)</option>
            <option>State Bank of India (Demo)</option>
            <option>Axis Bank (Demo)</option>
            <option>Kotak Mahindra Bank (Demo)</option>
          </select>
        </div>
        <p style="font-size:0.82rem;color:var(--ink-muted);">You'll receive an instant simulated bank authorization without leaving this page.</p>`;
    } else {
      pmWrap.innerHTML = `
        <div style="padding:18px;background:var(--bg);border-radius:var(--radius-md);border:1px solid var(--border);">
          <strong>Pay on Insured Doorstep Delivery</strong>
          <p style="font-size:0.86rem;color:var(--ink-muted);margin-top:6px;">Inspect your BIS-hallmarked jewellery with our armored concierge and pay via UPI or card upon arrival.</p>
        </div>`;
    }

    body.querySelectorAll('.pay-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        appState.payMethod = tab.dataset.pm;
        renderCheckoutStep();
      });
    });

    document.getElementById('backToShipBtn').onclick = () => {
      appState.checkoutStep = 1;
      renderCheckoutStep();
    };

    document.getElementById('confirmPayBtn').onclick = () => {
      body.innerHTML = `
        <div class="processing-state">
          <div class="spinner"></div>
          <h3 style="font-family:var(--font-display);font-size:1.9rem;">Authorizing ${appState.payMethod.toUpperCase()} Payment…</h3>
          <p style="color:var(--ink-muted);font-size:0.9rem;margin-top:8px;">Securing your simulated transaction with 256-bit atelier encryption.</p>
        </div>`;

      setTimeout(() => {
        const orderId = 'AUR-' + Math.floor(100000 + Math.random() * 900000);
        const order = {
          id: orderId,
          date: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
          method: appState.payMethod.toUpperCase(),
          shipping: appState.shipping,
          items: appState.cart.map(ci => {
            const p = PRODUCTS.find(x => x.id === ci.id);
            return { name: p.name, qty: ci.qty, size: ci.size, engraving: ci.engraving, price: computeProductPricing(p).price };
          }),
          subtotal,
          discount,
          total
        };
        appState.orders.unshift(order);
        saveJSON(STORAGE_KEYS.orders, appState.orders);
        appState.lastOrder = order;
        appState.cart = [];
        appState.couponCode = null;
        saveJSON(STORAGE_KEYS.cart, []);
        updateBadges();
        renderCartDrawer();
        appState.checkoutStep = 3;
        renderCheckoutStep();
      }, 1500);
    };
    return;
  }

  // Step 3: Confirmation & Printable Receipt
  const ord = appState.lastOrder;
  body.innerHTML = headerSteps + `
    <div class="order-success-card">
      <div class="success-check">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
      </div>
      <h3 style="font-family:var(--font-display);font-size:2.2rem;">Order Confirmed!</h3>
      <p style="color:var(--ink-muted);margin-top:4px;">Thank you, <strong>${ord.shipping.name}</strong>. Your demo order is insured and queued for craftsmanship check.</p>
      <div class="invoice-box">
        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;padding-bottom:10px;border-bottom:1px solid var(--border);margin-bottom:10px;">
          <div><strong>Order ID:</strong> ${ord.id}</div>
          <div><strong>Date:</strong> ${ord.date}</div>
          <div><strong>Payment:</strong> ${ord.method} (Demo Paid)</div>
        </div>
        ${ord.items.map(i => `
          <div class="summary-row" style="margin-bottom:6px;">
            <span>${i.name} × ${i.qty} <small style="color:var(--ink-subtle);">(${i.size}${i.engraving ? ` · “${i.engraving}”` : ''})</small></span>
            <span>${formatINR(i.price * i.qty)}</span>
          </div>`).join('')}
        ${ord.discount ? `<div class="summary-row" style="color:var(--emerald);"><span>Coupon Discount</span><span>− ${formatINR(ord.discount)}</span></div>` : ''}
        <div class="summary-row total"><span>Total Paid</span><span>${formatINR(ord.total)}</span></div>
      </div>
      <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
        <button type="button" class="btn btn--outline" onclick="window.print()">Print Receipt</button>
        <button type="button" class="btn btn--gold" onclick="closeAllOverlays()">Continue Shopping</button>
      </div>
    </div>
  `;
}

/* ---- Order History Modal ---- */
window.openOrdersModal = function () {
  const body = document.getElementById('ordersModalBody');
  if (appState.orders.length === 0) {
    body.innerHTML = `<h3 style="font-family:var(--font-display);font-size:1.8rem;">Order History</h3><p style="color:var(--ink-muted);margin-top:12px;">No demo orders placed yet. Complete a checkout to see your receipts stored right here!</p>`;
  } else {
    body.innerHTML = `<h3 style="font-family:var(--font-display);font-size:1.9rem;margin-bottom:16px;">Your Demo Orders</h3>` +
      appState.orders.map(o => `
        <div class="invoice-box" style="margin-top:0;">
          <div style="display:flex;justify-content:space-between;font-weight:700;margin-bottom:6px;">
            <span>${o.id}</span><span>${formatINR(o.total)}</span>
          </div>
          <div style="font-size:0.78rem;color:var(--ink-subtle);margin-bottom:8px;">${o.date} · Paid via ${o.method} · ${o.shipping.city}</div>
          <div style="font-size:0.84rem;">${o.items.map(i => `${i.name} ×${i.qty}`).join(', ')}</div>
        </div>
      `).join('');
  }
  openModal('ordersModal');
};

/* ---- Testimonials ---- */
function renderTestimonials() {
  const el = document.getElementById('testimonialsGrid');
  if (!el) return;
  el.innerHTML = TESTIMONIALS.map(t => `
    <article class="story-card">
      <div class="story-stars">${t.stars}</div>
      <p class="story-quote">“${t.quote}”</p>
      <div class="story-author"><strong>${t.name}</strong><span>${t.city}</span></div>
    </article>
  `).join('');
}

/* ---- Drawer / Modal Helpers ---- */
function openModal(id) {
  closeAllOverlays();
  document.getElementById('backdrop').classList.add('open');
  document.getElementById(id).classList.add('open');
}

window.openCartDrawer = function () {
  closeAllOverlays();
  renderCartDrawer();
  document.getElementById('backdrop').classList.add('open');
  document.getElementById('cartDrawer').classList.add('open');
};

window.openWishlistDrawer = function () {
  closeAllOverlays();
  renderWishlistDrawer();
  document.getElementById('backdrop').classList.add('open');
  document.getElementById('wishlistDrawer').classList.add('open');
};

window.closeAllOverlays = function () {
  document.getElementById('backdrop').classList.remove('open');
  document.querySelectorAll('.drawer, .modal').forEach(el => el.classList.remove('open'));
};

/* ---- Wire Events on Boot ---- */
document.addEventListener('DOMContentLoaded', () => {
  renderTicker();
  renderCategories();
  renderProducts();
  renderTestimonials();
  updateBadges();

  TryOnStudio.init();
  AtelierTools.init();

  // Header scroll shadow
  window.addEventListener('scroll', () => {
    document.getElementById('siteHeader').classList.toggle('scrolled', window.scrollY > 10);
  });

  // Mobile menu
  document.getElementById('mobileMenuBtn').addEventListener('click', () => {
    document.getElementById('mobileNav').classList.toggle('open');
  });

  // Search toggle & live filter
  const searchPanel = document.getElementById('searchPanel');
  const searchInput = document.getElementById('searchInput');
  document.getElementById('searchToggleBtn').addEventListener('click', () => {
    searchPanel.classList.toggle('open');
    if (searchPanel.classList.contains('open')) searchInput.focus();
  });
  searchInput.addEventListener('input', e => {
    appState.search = e.target.value;
    renderProducts();
  });
  document.getElementById('clearSearchBtn').addEventListener('click', () => {
    appState.search = '';
    searchInput.value = '';
    searchPanel.classList.remove('open');
    renderProducts();
  });

  // Catalog tabs & dropdowns
  document.querySelectorAll('.catalog-tabs .filter-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      appState.category = btn.dataset.cat;
      document.querySelectorAll('.catalog-tabs .filter-pill').forEach(b => b.classList.toggle('active', b === btn));
      renderProducts();
    });
  });
  document.getElementById('filterMetal').addEventListener('change', e => { appState.metal = e.target.value; renderProducts(); });
  document.getElementById('filterOccasion').addEventListener('change', e => { appState.occasion = e.target.value; renderProducts(); });
  document.getElementById('filterSort').addEventListener('change', e => { appState.sort = e.target.value; renderProducts(); });
  document.getElementById('clearSkinFilterBtn').addEventListener('click', () => {
    appState.skinToneFilter = null;
    renderProducts();
  });

  // Promo copy shortcut
  document.getElementById('promoCodeChip').addEventListener('click', () => {
    navigator.clipboard?.writeText('FESTIVE10');
    showToast('Coupon FESTIVE10 copied! Apply it in your bag for 10% off.');
  });

  // Coupon apply inside cart
  document.getElementById('applyCouponBtn').addEventListener('click', () => {
    const code = document.getElementById('couponInput').value.trim().toUpperCase();
    if (!code) return;
    if (COUPONS[code]) {
      appState.couponCode = code;
      renderCartDrawer();
      showToast(`Applied ${code} (${COUPONS[code].label})!`);
    } else {
      showToast('Invalid code. Try FESTIVE10, AURELIA15, or FIRST500.');
    }
  });

  document.getElementById('proceedCheckoutBtn').addEventListener('click', openCheckoutModal);
  document.getElementById('backdrop').addEventListener('click', closeAllOverlays);

  // Newsletter form
  document.getElementById('newsletterForm').addEventListener('submit', e => {
    e.preventDefault();
    e.target.reset();
    showToast('Welcome to the Aurelia Privé Circle! Check your inbox for FESTIVE10.');
  });

  // Keyboard Escape closes overlays
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeAllOverlays();
  });
});

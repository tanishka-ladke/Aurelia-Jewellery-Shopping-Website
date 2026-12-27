/* ==========================================================================
   AURELIA — Unique Atelier Tools
     1) Custom Engraving Studio (live metallic band preview)
     2) On-Screen Interactive Ring & Bangle Sizer
     3) Mix & Match Bridal / Festive Look Stacker (8% bundle discount)
     4) Smart Gift & Style Finder Quiz
   ========================================================================== */

const AtelierTools = (function () {
  const RING_SIZES = [
    { ind: '6', us: '3.5', mm: 14.6 },
    { ind: '8', us: '4.5', mm: 15.3 },
    { ind: '10', us: '5.5', mm: 15.9 },
    { ind: '12', us: '6.0', mm: 16.5 },
    { ind: '14', us: '7.0', mm: 17.2 },
    { ind: '16', us: '7.5', mm: 17.8 },
    { ind: '18', us: '8.5', mm: 18.5 },
    { ind: '20', us: '9.0', mm: 19.1 },
    { ind: '22', us: '10.0', mm: 19.8 }
  ];

  const state = {
    stackSlots: {
      necklace: 'aurelia-n2',
      mangalsutra: 'aurelia-m1',
      earring: 'aurelia-e1',
      bracelet: null,
      ring: null
    },
    quiz: {
      occasion: 'Festive',
      skin: 'wheatish',
      budget: 'all'
    }
  };

  function initTabs() {
    document.querySelectorAll('.atelier-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.panel;
        document.querySelectorAll('.atelier-tab').forEach(b => b.classList.toggle('active', b === btn));
        document.querySelectorAll('.atelier-panel').forEach(p => p.classList.toggle('active', p.id === target));
      });
    });
  }

  /* ---- 1) Custom Engraving Studio ---- */
  function initEngraving() {
    const input = document.getElementById('engraveTextInput');
    const fontSel = document.getElementById('engraveFontSelect');
    const metalSel = document.getElementById('engraveMetalSelect');
    const prodSel = document.getElementById('engraveProductSelect');
    const band = document.getElementById('engraveBand');
    const out = document.getElementById('engraveTextOut');
    const addBtn = document.getElementById('engraveAddToCartBtn');
    if (!input || !prodSel) return;

    const engravable = PRODUCTS.filter(p => p.engravable);
    prodSel.innerHTML = engravable.map(p => {
      const price = computeProductPricing(p).price;
      return `<option value="${p.id}">${p.name} (${formatINR(price)})</option>`;
    }).join('');

    const update = () => {
      const txt = input.value.trim() || 'Forever & Always';
      out.textContent = txt;
      out.className = `engrave-text-out ${fontSel.value}`;
      band.className = `engrave-band ${metalSel.value}`;
    };

    input.addEventListener('input', update);
    fontSel.addEventListener('change', update);
    metalSel.addEventListener('change', update);

    addBtn.addEventListener('click', () => {
      const text = input.value.trim() || 'Forever & Always';
      window.addToCart(prodSel.value, { engraving: text, size: 'Custom' });
    });

    update();
  }

  /* ---- 2) Interactive On-Screen Ring Sizer ---- */
  function initRingSizer() {
    const slider = document.getElementById('ringSizeSlider');
    const calibSlider = document.getElementById('calibSlider');
    const circle = document.getElementById('ringCircleGuide');
    const cardBar = document.getElementById('cardCalibrator');
    const outInd = document.getElementById('sizerInd');
    const outUs = document.getElementById('sizerUs');
    const outMm = document.getElementById('sizerMm');
    if (!slider || !circle) return;

    const update = () => {
      const idx = parseInt(slider.value, 10);
      const pxPerMm = parseFloat(calibSlider.value);
      const info = RING_SIZES[idx] || RING_SIZES[3];
      const diaPx = Math.round(info.mm * pxPerMm);
      circle.style.width = `${diaPx}px`;
      circle.style.height = `${diaPx}px`;
      cardBar.style.width = `${Math.round(85.6 * pxPerMm * 0.65)}px`;
      outInd.textContent = `IN ${info.ind}`;
      outUs.textContent = `US ${info.us}`;
      outMm.textContent = `${info.mm.toFixed(1)} mm dia`;
    };

    slider.addEventListener('input', update);
    calibSlider.addEventListener('input', update);
    update();
  }

  /* ---- 3) Mix & Match Look Stacker ---- */
  function renderStackBuilder() {
    const grid = document.getElementById('stackSlotsGrid');
    const summaryEl = document.getElementById('stackSummaryDetails');
    const addAllBtn = document.getElementById('addStackToCartBtn');
    if (!grid || !summaryEl) return;

    const slotDefs = [
      { key: 'necklace', label: 'Necklace' },
      { key: 'mangalsutra', label: 'Mangalsutra' },
      { key: 'earring', label: 'Earrings' },
      { key: 'bracelet', label: 'Bracelet' },
      { key: 'ring', label: 'Ring' }
    ];

    grid.innerHTML = slotDefs.map(slot => {
      const pid = state.stackSlots[slot.key];
      const prod = pid ? PRODUCTS.find(p => p.id === pid) : null;
      const options = PRODUCTS.filter(p => p.category === slot.key);
      return `
        <div class="stack-slot ${prod ? 'filled' : ''}">
          <span style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:var(--gold-deep);">${slot.label}</span>
          ${prod ? `<img src="${prod.image}" alt="${prod.name}">` : `<div style="aspect-ratio:1/1;border-radius:10px;background:var(--bg-warm);display:flex;align-items:center;justify-content:center;color:var(--ink-subtle);font-size:0.8rem;">+ Add ${slot.label}</div>`}
          <select class="select-control" data-slot="${slot.key}" style="width:100%;border-radius:8px;">
            <option value="">None</option>
            ${options.map(o => `<option value="${o.id}" ${o.id === pid ? 'selected' : ''}>${o.name}</option>`).join('')}
          </select>
          ${prod ? `<strong style="font-size:0.84rem;">${formatINR(computeProductPricing(prod).price)}</strong>` : '<span style="font-size:0.78rem;color:var(--ink-subtle);">Optional</span>'}
        </div>
      `;
    }).join('');

    grid.querySelectorAll('select[data-slot]').forEach(sel => {
      sel.addEventListener('change', () => {
        state.stackSlots[sel.dataset.slot] = sel.value || null;
        renderStackBuilder();
      });
    });

    const chosen = Object.values(state.stackSlots).filter(Boolean).map(id => PRODUCTS.find(p => p.id === id)).filter(Boolean);
    const totalWeight = chosen.reduce((s, p) => s + p.weightGrams, 0);
    const rawTotal = chosen.reduce((s, p) => s + computeProductPricing(p).price, 0);
    const discountPct = chosen.length >= 3 ? 8 : 0;
    const discountAmt = Math.round(rawTotal * (discountPct / 100));
    const finalTotal = rawTotal - discountAmt;

    summaryEl.innerHTML = `
      <div class="summary-row"><span>Pieces Styled</span><strong>${chosen.length} / 5</strong></div>
      <div class="summary-row"><span>Total Precious Weight</span><strong>${totalWeight.toFixed(1)} g</strong></div>
      <div class="summary-row"><span>Set Value</span><span>${formatINR(rawTotal)}</span></div>
      <div class="summary-row" style="color:var(--emerald);">
        <span>${discountPct ? 'Stack Bundle Privilege (8%)' : 'Add 3+ pieces for 8% off'}</span>
        <span>${discountAmt ? '− ' + formatINR(discountAmt) : '₹0'}</span>
      </div>
      <div class="summary-row total"><span>Curated Look Total</span><span>${formatINR(finalTotal)}</span></div>
    `;

    addAllBtn.disabled = chosen.length === 0;
    addAllBtn.onclick = () => {
      chosen.forEach(p => window.addToCart(p.id, { silent: true }));
      showToast(`Added ${chosen.length} curated pieces to your bag!`);
      window.openCartDrawer();
    };
  }

  /* ---- 4) Smart Style & Gift Finder Quiz ---- */
  function renderQuizResults() {
    const out = document.getElementById('quizResults');
    if (!out) return;

    let scored = PRODUCTS.map(p => {
      let score = 0;
      if (p.occasion.includes(state.quiz.occasion)) score += 3;
      if (p.skinMatch.includes(state.quiz.skin)) score += 2;
      const price = computeProductPricing(p).price;
      if (state.quiz.budget === 'under80' && price <= 80000) score += 2;
      if (state.quiz.budget === 'mid' && price > 80000 && price <= 160000) score += 2;
      if (state.quiz.budget === 'luxe' && price > 160000) score += 2;
      if (state.quiz.budget === 'all') score += 1;
      return { p, score, price };
    }).sort((a, b) => b.score - a.score).slice(0, 3);

    out.innerHTML = scored.map(({ p, price }) => `
      <div class="quiz-rec-card">
        <img src="${p.image}" alt="${p.name}">
        <div style="flex:1;min-width:0;">
          <strong style="font-family:var(--font-display);font-size:1.15rem;display:block;">${p.name}</strong>
          <span style="font-size:0.78rem;color:var(--ink-muted);display:block;">${p.metal} · ${p.stone} · ${formatINR(price)}</span>
          <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn--sm btn--primary" onclick="addToCart('${p.id}')">Add to Bag</button>
            <button type="button" class="btn btn--sm btn--outline" onclick="TryOnStudio.selectProduct('${p.id}', true)">Try On</button>
          </div>
        </div>
      </div>
    `).join('');
  }

  function initQuiz() {
    document.querySelectorAll('[data-quiz-key]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.quizKey;
        const val = btn.dataset.quizVal;
        state.quiz[key] = val;
        document.querySelectorAll(`[data-quiz-key="${key}"]`).forEach(b => b.classList.toggle('selected', b === btn));
        renderQuizResults();
      });
    });
    renderQuizResults();
  }

  function init() {
    initTabs();
    initEngraving();
    initRingSizer();
    renderStackBuilder();
    initQuiz();
  }

  return { init };
})();

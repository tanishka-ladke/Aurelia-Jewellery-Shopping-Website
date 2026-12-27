/* ==========================================================================
   AURELIA — Interactive Virtual Try-On & Skin-Tone Matching Studio
   Supports:
     1) Skin-Tone Model Studio (6 skin tones x 3 undertones x 3 lighting moods)
     2) Upload Your Own Photo (drag, scale, rotate, tint metal, save snapshot)
     3) Live Camera Try-On (WebRTC getUserMedia + draggable jewellery overlay)
   ========================================================================== */

const TryOnStudio = (function () {
  const state = {
    mode: 'model',           // 'model' | 'upload' | 'camera'
    skinToneId: 'wheatish',
    undertone: 'warm',
    lighting: 'daylight',    // 'daylight' | 'golden' | 'candle'
    categoryFilter: 'all',
    selectedProductId: 'aurelia-m1',
    metalOverride: null,     // optional metal tint hex
    scale: 1,
    rotation: 0,
    opacity: 0.96,
    posX: 0,
    posY: 0,
    dragging: false,
    dragStartX: 0,
    dragStartY: 0,
    stream: null,
    userPhotoUrl: null
  };

  let els = {};

  function getProduct() {
    return PRODUCTS.find(p => p.id === state.selectedProductId) || PRODUCTS[0];
  }

  function getSkinTone() {
    return SKIN_TONES.find(s => s.id === state.skinToneId) || SKIN_TONES[2];
  }

  function getZoneForCategory(cat) {
    switch (cat) {
      case 'ring': return 'hand';
      case 'bracelet': return 'wrist';
      case 'earring': return 'ear';
      case 'necklace':
      case 'mangalsutra':
      default: return 'neck';
    }
  }

  function defaultTransformForProduct(product) {
    const cat = product.category;
    if (cat === 'ring') return { x: -4, y: 12, scale: 0.85, rot: -12 };
    if (cat === 'bracelet') return { x: 0, y: 10, scale: 1.05, rot: -6 };
    if (cat === 'earring') return { x: -24, y: 20, scale: 0.92, rot: 0 };
    if (cat === 'mangalsutra') return { x: 0, y: 34, scale: 1.08, rot: 0 };
    return { x: 0, y: 28, scale: 1.08, rot: 0 };
  }

  function adjustColor(hex, amt) {
    const clean = hex.replace('#', '');
    const num = parseInt(clean, 16);
    const r = Math.min(255, Math.max(0, ((num >> 16) & 255) + amt));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 255) + amt));
    const b = Math.min(255, Math.max(0, (num & 255) + amt));
    return `rgb(${r},${g},${b})`;
  }

  /* ---- Render realistic skin-tone anatomical canvas (Neck, Hand, Ear, Wrist) ---- */
  function drawModelCanvas() {
    const canvas = els.canvas;
    if (!canvas) return;
    const rect = els.viewport.getBoundingClientRect();
    const w = Math.max(600, Math.round(rect.width || 640));
    const h = Math.max(450, Math.round(rect.height || 480));
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    const skin = getSkinTone();
    const product = getProduct();
    const zone = getZoneForCategory(product.category);

    // Rich studio backdrop gradient
    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.35, 30, w * 0.5, h * 0.5, w * 0.78);
    bgGrad.addColorStop(0, '#3C2E26');
    bgGrad.addColorStop(0.55, '#211915');
    bgGrad.addColorStop(1, '#120E0B');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle soft bokeh highlights
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const bx = (w * (0.14 + i * 0.15));
      const by = h * (i % 2 === 0 ? 0.18 : 0.78);
      const rad = 55 + (i % 3) * 28;
      const g = ctx.createRadialGradient(bx, by, 4, bx, by, rad);
      g.addColorStop(0, 'rgba(201, 159, 82, 0.08)');
      g.addColorStop(1, 'rgba(201, 159, 82, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bx, by, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    const cx = w * 0.5;

    if (zone === 'neck') {
      // Elegant shoulders & collarbone silhouette
      const shoulderGrad = ctx.createLinearGradient(cx, h * 0.18, cx, h);
      shoulderGrad.addColorStop(0, skin.shadow);
      shoulderGrad.addColorStop(0.35, skin.hex);
      shoulderGrad.addColorStop(0.65, skin.highlight);
      shoulderGrad.addColorStop(1, skin.shadow);

      // Shoulders + décolleté
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.11, h * 0.14);
      ctx.quadraticCurveTo(cx - w * 0.12, h * 0.36, cx - w * 0.28, h * 0.48);
      ctx.quadraticCurveTo(cx - w * 0.46, h * 0.62, cx - w * 0.52, h);
      ctx.lineTo(cx + w * 0.52, h);
      ctx.quadraticCurveTo(cx + w * 0.46, h * 0.62, cx + w * 0.28, h * 0.48);
      ctx.quadraticCurveTo(cx + w * 0.12, h * 0.36, cx + w * 0.11, h * 0.14);
      ctx.closePath();
      ctx.fillStyle = shoulderGrad;
      ctx.fill();

      // Chin / jawline soft curve above neck
      const jawGrad = ctx.createRadialGradient(cx, h * 0.08, 12, cx, h * 0.11, w * 0.15);
      jawGrad.addColorStop(0, skin.highlight);
      jawGrad.addColorStop(0.7, skin.hex);
      jawGrad.addColorStop(1, skin.shadow);
      ctx.beginPath();
      ctx.ellipse(cx, h * 0.06, w * 0.125, h * 0.13, 0, 0, Math.PI * 2);
      ctx.fillStyle = jawGrad;
      ctx.fill();

      // Neck under-chin shadow
      const neckShadow = ctx.createRadialGradient(cx, h * 0.18, 6, cx, h * 0.23, w * 0.12);
      neckShadow.addColorStop(0, 'rgba(35, 18, 10, 0.32)');
      neckShadow.addColorStop(1, 'rgba(35, 18, 10, 0)');
      ctx.fillStyle = neckShadow;
      ctx.fillRect(cx - w * 0.2, h * 0.12, w * 0.4, h * 0.22);

      // Subtle collarbone highlights & shadows
      ctx.strokeStyle = 'rgba(40, 20, 10, 0.16)';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.04, h * 0.56);
      ctx.quadraticCurveTo(cx - w * 0.15, h * 0.53, cx - w * 0.28, h * 0.57);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + w * 0.04, h * 0.56);
      ctx.quadraticCurveTo(cx + w * 0.15, h * 0.53, cx + w * 0.28, h * 0.57);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 244, 232, 0.16)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.04, h * 0.55);
      ctx.quadraticCurveTo(cx - w * 0.15, h * 0.52, cx - w * 0.27, h * 0.555);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + w * 0.04, h * 0.55);
      ctx.quadraticCurveTo(cx + w * 0.15, h * 0.52, cx + w * 0.27, h * 0.555);
      ctx.stroke();

      // Draped champagne silk bodice neckline
      const silkGrad = ctx.createLinearGradient(0, h * 0.72, 0, h);
      silkGrad.addColorStop(0, '#EFE6D9');
      silkGrad.addColorStop(1, '#CFC0AB');
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.48, h * 0.76);
      ctx.quadraticCurveTo(cx, h * 0.99, cx + w * 0.48, h * 0.76);
      ctx.lineTo(cx + w * 0.55, h);
      ctx.lineTo(cx - w * 0.55, h);
      ctx.closePath();
      ctx.fillStyle = silkGrad;
      ctx.fill();
      ctx.restore();
    } else if (zone === 'hand') {
      // Graceful hand silhouette for trying rings
      ctx.save();
      const palmGrad = ctx.createLinearGradient(cx - 120, h * 0.25, cx + 120, h * 0.9);
      palmGrad.addColorStop(0, skin.highlight);
      palmGrad.addColorStop(0.5, skin.hex);
      palmGrad.addColorStop(1, skin.shadow);

      // Soft forearm / wrist base
      ctx.beginPath();
      ctx.roundRect(cx - 72, h * 0.76, 144, h * 0.3, 40);
      ctx.fillStyle = palmGrad;
      ctx.fill();

      // Fingers (back of hand)
      const fingers = [
        { x: -78, y: h * 0.30, fw: 34, fh: 185, rot: -0.14 }, // pinky
        { x: -32, y: h * 0.14, fw: 38, fh: 235, rot: -0.05 }, // ring
        { x: 18, y: h * 0.11, fw: 40, fh: 248, rot: 0.02 },   // middle
        { x: 66, y: h * 0.17, fw: 38, fh: 222, rot: 0.10 },   // index
        { x: 112, y: h * 0.46, fw: 40, fh: 145, rot: 0.58 }   // thumb
      ];
      fingers.forEach(f => {
        ctx.save();
        ctx.translate(cx + f.x, f.y + f.fh * 0.5);
        ctx.rotate(f.rot);
        const fg = ctx.createLinearGradient(-f.fw / 2, 0, f.fw / 2, 0);
        fg.addColorStop(0, skin.shadow);
        fg.addColorStop(0.45, skin.highlight);
        fg.addColorStop(1, skin.shadow);
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.roundRect(-f.fw / 2, -f.fh / 2, f.fw, f.fh, f.fw / 2);
        ctx.fill();
        // Almond manicured nail
        ctx.fillStyle = 'rgba(246, 224, 214, 0.78)';
        ctx.beginPath();
        ctx.ellipse(0, -f.fh / 2 + 16, f.fw * 0.32, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Hand body
      ctx.beginPath();
      ctx.ellipse(cx + 4, h * 0.64, 96, 128, 0, 0, Math.PI * 2);
      ctx.fillStyle = palmGrad;
      ctx.fill();
      ctx.restore();
    } else if (zone === 'ear') {
      // Side profile jawline & sculpted ear
      ctx.save();
      const faceGrad = ctx.createRadialGradient(cx + 60, h * 0.42, 30, cx + 20, h * 0.5, w * 0.4);
      faceGrad.addColorStop(0, skin.highlight);
      faceGrad.addColorStop(0.55, skin.hex);
      faceGrad.addColorStop(1, skin.shadow);

      // Head/neck profile curve on right side
      ctx.beginPath();
      ctx.moveTo(cx + 120, 0);
      ctx.lineTo(cx - 10, 0);
      ctx.quadraticCurveTo(cx - 90, h * 0.2, cx - 76, h * 0.48);
      ctx.quadraticCurveTo(cx - 72, h * 0.65, cx - 10, h * 0.72);
      ctx.lineTo(cx - 25, h);
      ctx.lineTo(w, h);
      ctx.lineTo(w, 0);
      ctx.closePath();
      ctx.fillStyle = faceGrad;
      ctx.fill();

      // Hair swept back softly
      ctx.beginPath();
      ctx.moveTo(cx - 48, 0);
      ctx.quadraticCurveTo(cx - 165, h * 0.32, cx - 120, h * 0.96);
      ctx.lineTo(0, h);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fillStyle = '#19120E';
      ctx.fill();

      // Soft hair sheen
      ctx.strokeStyle = 'rgba(201, 159, 82, 0.08)';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(cx - 88, h * 0.05);
      ctx.quadraticCurveTo(cx - 140, h * 0.35, cx - 110, h * 0.85);
      ctx.stroke();

      // Sculpted Ear
      const earGrad = ctx.createRadialGradient(cx - 38, h * 0.42, 8, cx - 34, h * 0.44, 72);
      earGrad.addColorStop(0, skin.highlight);
      earGrad.addColorStop(0.65, skin.hex);
      earGrad.addColorStop(1, skin.shadow);
      ctx.beginPath();
      ctx.ellipse(cx - 30, h * 0.43, 44, 74, -0.14, 0, Math.PI * 2);
      ctx.fillStyle = earGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(40,20,10,0.2)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx - 32, h * 0.41, 22, -1.2, 2.2);
      ctx.stroke();
      ctx.restore();
    } else if (zone === 'wrist') {
      // Elegant forearm/wrist diagonally across frame
      ctx.save();
      ctx.translate(cx, h * 0.54);
      ctx.rotate(-0.14);
      const wg = ctx.createLinearGradient(0, -68, 0, 68);
      wg.addColorStop(0, skin.shadow);
      wg.addColorStop(0.35, skin.highlight);
      wg.addColorStop(0.68, skin.hex);
      wg.addColorStop(1, skin.shadow);
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.roundRect(-w * 0.62, -62, w * 1.24, 124, 62);
      ctx.fill();

      // Subtle watch/bone highlight
      ctx.fillStyle = 'rgba(255,244,230,0.14)';
      ctx.beginPath();
      ctx.ellipse(-40, -18, 120, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Corner label showing Skin Tone + Lighting
    ctx.save();
    ctx.fillStyle = 'rgba(255, 244, 225, 0.72)';
    ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Skin: ${skin.name} · ${UNDERTONES[state.undertone].label} Undertone · ${zone.toUpperCase()} View`, 18, h - 18);
    ctx.restore();
  }

  /* ---- Crisp Photorealistic SVG Jewellery Overlays ---- */
  function buildOverlaySVG(product) {
    const m = state.metalOverride || product.tryOnMetalHex || '#DFB660';
    const mLight = adjustColor(m, 48);
    const mDark = adjustColor(m, -48);
    const style = product.tryOnStyle;

    const defs = `
      <defs>
        <linearGradient id="ovMetal" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${mLight}"/>
          <stop offset="45%" stop-color="${m}"/>
          <stop offset="100%" stop-color="${mDark}"/>
        </linearGradient>
        <radialGradient id="ovDiamond" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="40%" stop-color="#EEF5FA"/>
          <stop offset="78%" stop-color="#C8D6E5"/>
          <stop offset="100%" stop-color="#8FA3B8"/>
        </radialGradient>
        <radialGradient id="ovEmerald" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stop-color="#5CE1A8"/>
          <stop offset="50%" stop-color="#1A7A58"/>
          <stop offset="100%" stop-color="#0B3B2B"/>
        </radialGradient>
        <radialGradient id="ovPearl" cx="32%" cy="28%" r="72%">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="55%" stop-color="#F6EEE3"/>
          <stop offset="100%" stop-color="#CBBCAE"/>
        </radialGradient>
      </defs>`;

    if (style === 'solitaire_ring' || style === 'eternity_ring' || style === 'emerald_ring') {
      const stoneFill = style === 'emerald_ring' ? 'url(#ovEmerald)' : 'url(#ovDiamond)';
      const isBand = style === 'eternity_ring';
      return `<svg width="96" height="90" viewBox="0 0 96 90">${defs}
        <ellipse cx="48" cy="52" rx="34" ry="14" fill="none" stroke="url(#ovMetal)" stroke-width="11"/>
        <ellipse cx="48" cy="50" rx="34" ry="14" fill="none" stroke="${mLight}" stroke-width="2" opacity="0.7"/>
        ${isBand ? `
          <circle cx="28" cy="41" r="4" fill="url(#ovDiamond)" stroke="${mDark}" stroke-width="0.6"/>
          <circle cx="38" cy="38" r="4.5" fill="url(#ovDiamond)" stroke="${mDark}" stroke-width="0.6"/>
          <circle cx="48" cy="37" r="5" fill="url(#ovDiamond)" stroke="${mDark}" stroke-width="0.6"/>
          <circle cx="58" cy="38" r="4.5" fill="url(#ovDiamond)" stroke="${mDark}" stroke-width="0.6"/>
          <circle cx="68" cy="41" r="4" fill="url(#ovDiamond)" stroke="${mDark}" stroke-width="0.6"/>
        ` : `
          <circle cx="32" cy="42" r="3" fill="url(#ovDiamond)"/>
          <circle cx="64" cy="42" r="3" fill="url(#ovDiamond)"/>
          <polygon points="48,14 63,29 57,46 39,46 33,29" fill="url(#ovMetal)"/>
          <ellipse cx="48" cy="30" rx="${style === 'emerald_ring' ? 12 : 11}" ry="${style === 'emerald_ring' ? 14 : 11}" fill="${stoneFill}" stroke="${mLight}" stroke-width="2"/>
          <circle cx="44" cy="25" r="3" fill="#fff" opacity="0.9"/>
        `}
      </svg>`;
    }

    if (style === 'floral_mangalsutra' || style === 'modern_mangalsutra') {
      const isModern = style === 'modern_mangalsutra';
      const beads = [];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const bx = 26 + t * 208;
        const by = 18 + Math.sin(t * Math.PI) * 98;
        const isBlack = (i % 3 !== 0) && !(i === 6 || i === 7 || i === 8);
        beads.push(`<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="${isBlack ? 4.2 : 3.2}" fill="${isBlack ? '#151517' : 'url(#ovMetal)'}"/>`);
        if (!isModern && i > 1 && i < 13) {
          beads.push(`<circle cx="${bx.toFixed(1)}" cy="${(by + 11).toFixed(1)}" r="${isBlack ? 3.8 : 2.8}" fill="${isBlack ? '#151517' : 'url(#ovMetal)'}"/>`);
        }
      }
      return `<svg width="260" height="190" viewBox="0 0 260 190">${defs}
        <path d="M26 18 Q130 198 234 18" fill="none" stroke="url(#ovMetal)" stroke-width="3.2"/>
        ${!isModern ? `<path d="M36 28 Q130 205 224 28" fill="none" stroke="url(#ovMetal)" stroke-width="2.4" opacity="0.9"/>` : ''}
        ${beads.join('')}
        ${isModern ? `
          <rect x="98" y="114" width="64" height="12" rx="6" fill="url(#ovMetal)" stroke="${mDark}" stroke-width="1"/>
          <circle cx="110" cy="120" r="3.5" fill="url(#ovDiamond)"/>
          <circle cx="123" cy="120" r="3.5" fill="url(#ovDiamond)"/>
          <circle cx="137" cy="120" r="3.5" fill="url(#ovDiamond)"/>
          <circle cx="150" cy="120" r="3.5" fill="url(#ovDiamond)"/>
          <circle cx="130" cy="120" r="5" fill="url(#ovDiamond)"/>
        ` : `
          <g transform="translate(130, 134)">
            <circle r="20" fill="url(#ovMetal)" stroke="${mDark}" stroke-width="1.2"/>
            ${[0,60,120,180,240,300].map(a => `<ellipse transform="rotate(${a}) translate(0,-10)" rx="5.5" ry="7.5" fill="url(#ovDiamond)" stroke="${mDark}" stroke-width="0.6"/>`).join('')}
            <circle r="6" fill="url(#ovMetal)"/>
            <circle r="3.5" fill="url(#ovDiamond)"/>
            <path d="M-12 20 L-12 31 M0 22 L0 36 M12 20 L12 31" stroke="url(#ovMetal)" stroke-width="2"/>
            <circle cx="-12" cy="33" r="3.8" fill="url(#ovDiamond)"/>
            <circle cx="0" cy="38" r="4.6" fill="url(#ovDiamond)"/>
            <circle cx="12" cy="33" r="3.8" fill="url(#ovDiamond)"/>
          </g>
        `}
      </svg>`;
    }

    if (style === 'choker_necklace') {
      const gems = [];
      for (let i = 0; i < 11; i++) {
        const t = i / 10;
        const x = 36 + t * 188;
        const y = 32 + Math.sin(t * Math.PI) * 76;
        gems.push(`<rect x="${x - 8}" y="${y - 9}" width="16" height="18" rx="4" fill="url(#ovDiamond)" stroke="url(#ovMetal)" stroke-width="3.5"/>`);
        gems.push(`<circle cx="${x}" cy="${y + 18}" r="4.2" fill="url(#ovPearl)"/>`);
        if (i === 5) {
          gems.push(`<circle cx="${x}" cy="${y + 28}" r="6" fill="#A0203A" stroke="url(#ovMetal)" stroke-width="2"/>`);
        }
      }
      return `<svg width="260" height="165" viewBox="0 0 260 165">${defs}
        <path d="M30 28 Q130 160 230 28" fill="none" stroke="url(#ovMetal)" stroke-width="18" stroke-linecap="round"/>
        ${gems.join('')}
      </svg>`;
    }

    if (style === 'pearl_lariat' || style === 'layered_necklace') {
      const isPearl = style === 'pearl_lariat';
      const stones = [];
      for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        const x = 30 + t * 200;
        const y = 22 + Math.sin(t * Math.PI) * 90;
        stones.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6" fill="url(#ovDiamond)"/>`);
      }
      return `<svg width="260" height="190" viewBox="0 0 260 190">${defs}
        <path d="M26 20 Q130 175 234 20" fill="none" stroke="url(#ovMetal)" stroke-width="2.5"/>
        ${isPearl ? `
          <line x1="130" y1="98" x2="130" y2="148" stroke="url(#ovMetal)" stroke-width="2.4"/>
          <circle cx="130" cy="112" r="4" fill="url(#ovDiamond)"/>
          <circle cx="130" cy="156" r="13" fill="url(#ovPearl)" stroke="${mLight}" stroke-width="1.2"/>
        ` : `
          ${stones.join('')}
          <path d="M36 30 Q130 218 224 30" fill="none" stroke="url(#ovMetal)" stroke-width="2"/>
          <path d="M130 124 L141 142 Q130 156 119 142 Z" fill="url(#ovDiamond)" stroke="url(#ovMetal)" stroke-width="2.5"/>
        `}
      </svg>`;
    }

    if (style === 'jhumka_earring' || style === 'chandbali_earring') {
      return `<svg width="78" height="132" viewBox="0 0 78 132">${defs}
        <circle cx="39" cy="18" r="12" fill="url(#ovMetal)" stroke="${mDark}" stroke-width="1.2"/>
        <circle cx="39" cy="18" r="5" fill="url(#ovEmerald)"/>
        <path d="M22 44 Q39 24 56 44 L64 78 Q39 90 14 78 Z" fill="url(#ovMetal)" stroke="${mDark}" stroke-width="1.4"/>
        <path d="M18 66 Q39 74 60 66" fill="none" stroke="${mLight}" stroke-width="2.5"/>
        ${[18, 28, 39, 50, 60].map((x, idx) => `
          <line x1="${x}" y1="80" x2="${x}" y2="${idx === 2 ? 104 : 96}" stroke="url(#ovMetal)" stroke-width="1.6"/>
          <circle cx="${x}" cy="${idx === 2 ? 106 : 98}" r="4.2" fill="url(#ovPearl)"/>
        `).join('')}
      </svg>`;
    }

    if (style === 'hoop_earring') {
      return `<svg width="76" height="96" viewBox="0 0 76 96">${defs}
        <circle cx="38" cy="48" r="30" fill="none" stroke="url(#ovMetal)" stroke-width="8"/>
        ${[-60,-30,0,30,60,90,120,150].map(deg => {
          const rad = (deg * Math.PI) / 180;
          const x = 38 + Math.cos(rad) * 30;
          const y = 48 + Math.sin(rad) * 30;
          return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" fill="url(#ovDiamond)"/>`;
        }).join('')}
      </svg>`;
    }

    // Bracelets / Kadas
    const isTennis = style === 'tennis_bracelet';
    return `<svg width="96" height="172" viewBox="0 0 96 172">${defs}
      <ellipse cx="48" cy="86" rx="22" ry="68" fill="none" stroke="url(#ovMetal)" stroke-width="${isTennis ? 10 : 18}"/>
      <ellipse cx="48" cy="86" rx="22" ry="68" fill="none" stroke="${mLight}" stroke-width="2" opacity="0.65"/>
      ${isTennis ? Array.from({ length: 11 }, (_, i) => {
        const y = 26 + i * 12;
        return `<circle cx="32" cy="${y}" r="4" fill="url(#ovDiamond)" stroke="${mDark}" stroke-width="0.6"/>`;
      }).join('') : `
        <circle cx="30" cy="64" r="6" fill="url(#ovDiamond)" stroke="${mLight}" stroke-width="1.5"/>
        <circle cx="26" cy="86" r="8" fill="url(#ovDiamond)" stroke="${mLight}" stroke-width="1.5"/>
        <circle cx="30" cy="108" r="6" fill="url(#ovDiamond)" stroke="${mLight}" stroke-width="1.5"/>
      `}
    </svg>`;
  }

  function applyOverlayTransform() {
    if (!els.overlay) return;
    els.overlay.style.opacity = state.opacity;
    els.overlay.style.transform = `translate(calc(-50% + ${state.posX}px), calc(-50% + ${state.posY}px)) scale(${state.scale}) rotate(${state.rotation}deg)`;
  }

  function renderOverlay(resetPos = false) {
    const product = getProduct();
    if (!els.overlay || !product) return;
    if (resetPos) {
      const def = defaultTransformForProduct(product);
      state.posX = def.x;
      state.posY = def.y;
      state.scale = def.scale;
      state.rotation = def.rot;
      els.scaleSlider.value = state.scale;
      els.rotSlider.value = state.rotation;
    }
    els.overlay.innerHTML = buildOverlaySVG(product);
    applyOverlayTransform();

    // Update selected product footer info
    if (els.selectedName) els.selectedName.textContent = product.name;
    if (els.selectedPrice) els.selectedPrice.textContent = formatINR(computeProductPricing(product).price);
    if (els.selectedMeta) els.selectedMeta.textContent = `${product.metal} · ${product.weightGrams}g`;
  }

  function renderSkinControls() {
    if (!els.skinSwatches) return;
    els.skinSwatches.innerHTML = SKIN_TONES.map(t => `
      <button type="button" class="skin-btn ${t.id === state.skinToneId ? 'active' : ''}" data-skin="${t.id}">
        <span class="swatch-circle" style="background: radial-gradient(circle at 35% 30%, ${t.highlight}, ${t.hex} 65%, ${t.shadow});"></span>
        <span>${t.name}</span>
      </button>
    `).join('');

    els.skinSwatches.querySelectorAll('.skin-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.skinToneId = btn.dataset.skin;
        renderSkinControls();
        drawModelCanvas();
        if (typeof window.onSkinToneChanged === 'function') {
          window.onSkinToneChanged(state.skinToneId);
        }
      });
    });

    const skin = getSkinTone();
    const ut = UNDERTONES[state.undertone];
    const sharedMetals = Array.from(new Set([...skin.bestMetals, ...ut.metals])).slice(0, 3);
    els.adviceBox.innerHTML = `
      <div><strong>Stylist Match for ${skin.name} (${ut.label}):</strong> ${skin.tip}</div>
      <div class="advice-tags">
        ${sharedMetals.map(m => `<span class="advice-tag">✦ ${m}</span>`).join('')}
        ${skin.bestStones.slice(0, 2).map(s => `<span class="advice-tag">◆ ${s}</span>`).join('')}
      </div>
    `;
  }

  function renderTryOnItems() {
    if (!els.itemsStrip) return;
    const filtered = state.categoryFilter === 'all'
      ? PRODUCTS
      : PRODUCTS.filter(p => p.category === state.categoryFilter);

    els.itemsStrip.innerHTML = filtered.map(p => `
      <button type="button" class="tryon-item-tile ${p.id === state.selectedProductId ? 'active' : ''}" data-id="${p.id}">
        <img src="${p.image}" alt="${p.name}" loading="lazy">
        <div class="tile-name">${p.name}</div>
        <div class="tile-metal">${p.karat} · ${p.category}</div>
      </button>
    `).join('');

    els.itemsStrip.querySelectorAll('.tryon-item-tile').forEach(btn => {
      btn.addEventListener('click', () => {
        selectProduct(btn.dataset.id, true);
      });
    });
  }

  function stopCamera() {
    if (state.stream) {
      state.stream.getTracks().forEach(t => t.stop());
      state.stream = null;
    }
    if (els.video) {
      els.video.srcObject = null;
      els.video.style.display = 'none';
    }
  }

  async function startCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      els.camPlaceholder.classList.add('visible');
      els.camMsg.textContent = 'Live webcam is unavailable in this browser context. Please switch to "Upload Photo" or "Skin-Tone Model" mode!';
      return;
    }
    try {
      els.camPlaceholder.classList.remove('visible');
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      state.stream = stream;
      els.video.srcObject = stream;
      els.video.style.display = 'block';
      showToast('Live camera ready! Drag the jewellery to fit.');
    } catch (err) {
      els.camPlaceholder.classList.add('visible');
      els.camMsg.textContent = 'Camera access was denied or no webcam was found. Try uploading a photo instead — works beautifully on any device!';
    }
  }

  function setMode(mode) {
    state.mode = mode;
    document.querySelectorAll('.mode-tab').forEach(b => b.classList.toggle('active', b.dataset.mode === mode));
    els.camPlaceholder.classList.remove('visible');
    stopCamera();

    if (mode === 'model') {
      els.canvas.style.display = 'block';
      els.userPhoto.style.display = 'none';
      els.video.style.display = 'none';
      drawModelCanvas();
    } else if (mode === 'upload') {
      els.canvas.style.display = 'none';
      els.video.style.display = 'none';
      if (state.userPhotoUrl) {
        els.userPhoto.src = state.userPhotoUrl;
        els.userPhoto.style.display = 'block';
      } else {
        els.userPhoto.style.display = 'none';
        els.camPlaceholder.classList.add('visible');
        els.camMsg.textContent = 'Upload a clear photo of your neck, ear, hand, or wrist to preview how this jewellery looks on you.';
      }
    } else if (mode === 'camera') {
      els.canvas.style.display = 'none';
      els.userPhoto.style.display = 'none';
      startCamera();
    }
  }

  function selectProduct(id, scrollIntoView = false) {
    const prod = PRODUCTS.find(p => p.id === id);
    if (!prod) return;
    state.selectedProductId = id;
    state.metalOverride = null;
    document.querySelectorAll('.metal-chip').forEach(c => c.classList.remove('active'));
    const orig = document.querySelector('.metal-chip[data-metal="original"]');
    if (orig) orig.classList.add('active');
    renderTryOnItems();
    renderOverlay(true);
    if (state.mode === 'model') drawModelCanvas();
    if (scrollIntoView) {
      document.getElementById('tryon').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function downloadSnapshot() {
    const rect = els.viewport.getBoundingClientRect();
    const w = Math.max(800, Math.round(rect.width * 1.5));
    const h = Math.max(600, Math.round(rect.height * 1.5));
    const out = document.createElement('canvas');
    out.width = w;
    out.height = h;
    const ctx = out.getContext('2d');

    const finalizeWithOverlay = () => {
      const svgEl = els.overlay.querySelector('svg');
      if (!svgEl) return triggerDownload();
      const xml = new XMLSerializer().serializeToString(svgEl);
      const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        const scaleX = w / rect.width;
        ctx.save();
        ctx.translate(w / 2 + state.posX * scaleX, h / 2 + state.posY * scaleX);
        ctx.rotate((state.rotation * Math.PI) / 180);
        ctx.scale(state.scale * scaleX, state.scale * scaleX);
        ctx.globalAlpha = state.opacity;
        ctx.drawImage(img, -img.width / 2, -img.height / 2);
        ctx.restore();
        // Watermark
        ctx.fillStyle = 'rgba(255,244,220,0.85)';
        ctx.font = '600 18px Georgia, serif';
        ctx.fillText(`AURELIA · ${getProduct().name}`, 28, h - 26);
        URL.revokeObjectURL(url);
        triggerDownload();
      };
      img.src = url;
    };

    const triggerDownload = () => {
      const a = document.createElement('a');
      a.download = `aurelia-tryon-${getProduct().id}.png`;
      a.href = out.toDataURL('image/png');
      a.click();
      showToast('Try-on snapshot saved!');
    };

    if (state.mode === 'model') {
      ctx.drawImage(els.canvas, 0, 0, w, h);
    } else if (state.mode === 'upload' && els.userPhoto.complete && state.userPhotoUrl) {
      ctx.drawImage(els.userPhoto, 0, 0, w, h);
    } else if (state.mode === 'camera' && els.video.readyState >= 2) {
      ctx.save();
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(els.video, 0, 0, w, h);
      ctx.restore();
    } else {
      ctx.fillStyle = '#1C1613';
      ctx.fillRect(0, 0, w, h);
    }
    finalizeWithOverlay();
  }

  function init() {
    els = {
      viewport: document.getElementById('tryonViewport'),
      canvas: document.getElementById('tryonModelCanvas'),
      video: document.getElementById('tryonVideo'),
      userPhoto: document.getElementById('tryonUserPhoto'),
      overlay: document.getElementById('jewelleryOverlay'),
      lightingLayer: document.getElementById('lightingLayer'),
      camPlaceholder: document.getElementById('cameraPlaceholder'),
      camMsg: document.getElementById('camPlaceholderMsg'),
      fileInput: document.getElementById('tryonFileInput'),
      skinSwatches: document.getElementById('skinSwatches'),
      adviceBox: document.getElementById('skinAdviceBox'),
      itemsStrip: document.getElementById('tryonItemsStrip'),
      scaleSlider: document.getElementById('tryonScale'),
      rotSlider: document.getElementById('tryonRotate'),
      opacitySlider: document.getElementById('tryonOpacity'),
      selectedName: document.getElementById('tryonSelectedName'),
      selectedPrice: document.getElementById('tryonSelectedPrice'),
      selectedMeta: document.getElementById('tryonSelectedMeta')
    };
    if (!els.viewport) return;

    // Mode tabs
    document.querySelectorAll('.mode-tab').forEach(btn => {
      btn.addEventListener('click', () => setMode(btn.dataset.mode));
    });

    // Lighting toggles
    document.querySelectorAll('.light-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.lighting = btn.dataset.light;
        document.querySelectorAll('.light-btn').forEach(b => b.classList.toggle('active', b === btn));
        els.lightingLayer.className = `lighting-layer ${state.lighting}`;
      });
    });

    // Undertone buttons
    document.querySelectorAll('.undertone-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.undertone = btn.dataset.undertone;
        document.querySelectorAll('.undertone-btn').forEach(b => b.classList.toggle('active', b === btn));
        renderSkinControls();
        drawModelCanvas();
      });
    });

    // Category tabs inside studio
    document.querySelectorAll('.tryon-cat-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.categoryFilter = btn.dataset.cat;
        document.querySelectorAll('.tryon-cat-btn').forEach(b => b.classList.toggle('active', b === btn));
        renderTryOnItems();
      });
    });

    // Metal finish swap inside studio
    document.querySelectorAll('.metal-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        const m = btn.dataset.metal;
        state.metalOverride = m === 'original' ? null : m;
        document.querySelectorAll('.metal-chip').forEach(b => b.classList.toggle('active', b === btn));
        renderOverlay(false);
      });
    });

    // Sliders
    els.scaleSlider.addEventListener('input', e => {
      state.scale = parseFloat(e.target.value);
      applyOverlayTransform();
    });
    els.rotSlider.addEventListener('input', e => {
      state.rotation = parseFloat(e.target.value);
      applyOverlayTransform();
    });
    els.opacitySlider.addEventListener('input', e => {
      state.opacity = parseFloat(e.target.value);
      applyOverlayTransform();
    });

    // Upload Photo handlers
    document.getElementById('triggerUploadBtn').addEventListener('click', () => els.fileInput.click());
    document.getElementById('placeholderUploadBtn').addEventListener('click', () => els.fileInput.click());
    els.fileInput.addEventListener('change', e => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = ev => {
        state.userPhotoUrl = ev.target.result;
        setMode('upload');
        showToast('Photo uploaded! Drag & resize your jewellery overlay.');
      };
      reader.readAsDataURL(file);
    });

    // Reset & Snapshot & Add-to-Bag
    document.getElementById('tryonResetBtn').addEventListener('click', () => renderOverlay(true));
    document.getElementById('tryonSnapshotBtn').addEventListener('click', downloadSnapshot);
    document.getElementById('tryonAddToCartBtn').addEventListener('click', () => {
      window.addToCart(state.selectedProductId);
    });
    document.getElementById('applySkinFilterBtn').addEventListener('click', () => {
      window.applySkinToneCatalogFilter(state.skinToneId);
    });

    // Dragging jewellery overlay with pointer events
    els.overlay.addEventListener('pointerdown', e => {
      state.dragging = true;
      state.dragStartX = e.clientX - state.posX;
      state.dragStartY = e.clientY - state.posY;
      els.overlay.setPointerCapture(e.pointerId);
    });
    window.addEventListener('pointermove', e => {
      if (!state.dragging) return;
      state.posX = e.clientX - state.dragStartX;
      state.posY = e.clientY - state.dragStartY;
      applyOverlayTransform();
    });
    window.addEventListener('pointerup', () => {
      state.dragging = false;
    });

    window.addEventListener('resize', () => {
      if (state.mode === 'model') drawModelCanvas();
    });

    renderSkinControls();
    renderTryOnItems();
    renderOverlay(true);
    drawModelCanvas();
  }

  return { init, selectProduct, getSkinToneId: () => state.skinToneId };
})();

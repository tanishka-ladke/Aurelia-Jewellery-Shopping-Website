/* ==========================================================================
   AURELIA — Fine Jewellery Catalog, Skin-Tone Profiles & Pricing Data
   ========================================================================== */

const METAL_RATES = {
  '22K Yellow Gold': 7320,    // INR per gram
  '22K Antique Gold': 7450,
  '18K Yellow Gold': 5980,
  '18K Rose Gold': 6050,
  '18K White Gold': 6190,
  'Platinum 950': 3180
};

const TICKER_BASE_RATES = [
  { label: '24K Gold (10g)', value: 79850, delta: '+0.42%', dir: 'up' },
  { label: '22K Gold (10g)', value: 73200, delta: '+0.38%', dir: 'up' },
  { label: '18K Gold (10g)', value: 59800, delta: '+0.31%', dir: 'up' },
  { label: 'Silver 925 (10g)', value: 945, delta: '-0.18%', dir: 'down' },
  { label: 'Platinum 950 (1g)', value: 3180, delta: '+0.22%', dir: 'up' }
];

const CATEGORIES = [
  {
    id: 'ring',
    name: 'Rings',
    tagline: 'Solitaires, halos & sculptural bands',
    image: 'assets/images/ring_solitaire.jpg',
    count: 3
  },
  {
    id: 'necklace',
    name: 'Necklaces',
    tagline: 'Layered diamonds, Polki & pearls',
    image: 'assets/images/necklace_rose_layered.jpg',
    count: 3
  },
  {
    id: 'earring',
    name: 'Earrings',
    tagline: 'Heritage jhumkas & diamond hoops',
    image: 'assets/images/earring_jhumka.jpg',
    count: 3
  },
  {
    id: 'bracelet',
    name: 'Bracelets',
    tagline: 'Diamond tennis & modern kadas',
    image: 'assets/images/bracelet_tennis.jpg',
    count: 3
  },
  {
    id: 'mangalsutra',
    name: 'Mangalsutras',
    tagline: 'Sacred kali moti meets modern craft',
    image: 'assets/images/mangalsutra_floral.jpg',
    count: 3
  }
];

const SKIN_TONES = [
  {
    id: 'porcelain',
    name: 'Porcelain',
    hex: '#F6DFD1',
    shadow: '#DFC0AE',
    highlight: '#FFF2EA',
    bestMetals: ['18K White Gold', 'Platinum 950', '18K Rose Gold'],
    bestStones: ['Diamond', 'Emerald', 'Sapphire', 'Pearl'],
    tip: 'Cool platinum and soft rose gold brighten porcelain complexions without overpowering delicate undertones.'
  },
  {
    id: 'ivory',
    name: 'Ivory',
    hex: '#EED0B8',
    shadow: '#D5AE90',
    highlight: '#FCE6D4',
    bestMetals: ['18K Rose Gold', '18K Yellow Gold', '18K White Gold'],
    bestStones: ['Diamond', 'Pearl', 'Ruby', 'Rose Quartz'],
    tip: 'Ivory skin glows beautifully with champagne-toned 18K gold and warm blushing rose gold finishes.'
  },
  {
    id: 'wheatish',
    name: 'Wheatish',
    hex: '#DCAC82',
    shadow: '#BC8A60',
    highlight: '#EFC6A0',
    bestMetals: ['22K Yellow Gold', '18K Yellow Gold', '18K Rose Gold'],
    bestStones: ['Diamond', 'Emerald', 'Ruby', 'Polki'],
    tip: 'Classic Indian golden tones amplify wheatish warmth — emerald and uncut Polki create striking contrast.'
  },
  {
    id: 'olive',
    name: 'Olive',
    hex: '#C49164',
    shadow: '#A06F46',
    highlight: '#D8A97F',
    bestMetals: ['18K Yellow Gold', '22K Antique Gold', '18K Rose Gold'],
    bestStones: ['Emerald', 'Pearl', 'Diamond', 'Onyx'],
    tip: 'Antique gold, emerald green, and rose gold harmonize effortlessly with golden-olive undertones.'
  },
  {
    id: 'caramel',
    name: 'Caramel',
    hex: '#9C6B47',
    shadow: '#784D30',
    highlight: '#B4845E',
    bestMetals: ['22K Yellow Gold', '22K Antique Gold', '18K Yellow Gold'],
    bestStones: ['Diamond', 'Polki', 'Emerald', 'Ruby'],
    tip: 'Rich 22K yellow and burnished antique gold shine luminously against caramel skin tones.'
  },
  {
    id: 'espresso',
    name: 'Deep',
    hex: '#6B442E',
    shadow: '#4C2E1E',
    highlight: '#865A40',
    bestMetals: ['22K Yellow Gold', '18K Rose Gold', '22K Antique Gold'],
    bestStones: ['Diamond', 'Pearl', 'Emerald', 'Ruby'],
    tip: 'High-karat radiant gold, luminous South Sea pearls, and bright white diamonds pop dramatically on deep skin.'
  }
];

const UNDERTONES = {
  cool: {
    id: 'cool',
    label: 'Cool',
    desc: 'Blue/purple veins · Silver & rose flatter most',
    metals: ['18K White Gold', 'Platinum 950', '18K Rose Gold']
  },
  neutral: {
    id: 'neutral',
    label: 'Neutral',
    desc: 'Balanced mix · Versatile with every gold hue',
    metals: ['18K Yellow Gold', '18K Rose Gold', '18K White Gold', '22K Yellow Gold']
  },
  warm: {
    id: 'warm',
    label: 'Warm',
    desc: 'Greenish veins · Rich yellow & antique gold glow',
    metals: ['22K Yellow Gold', '22K Antique Gold', '18K Yellow Gold', '18K Rose Gold']
  }
};

const PRODUCTS = [
  // RINGS
  {
    id: 'aurelia-r1',
    name: 'Celeste Solitaire Ring',
    category: 'ring',
    metal: '18K Yellow Gold',
    karat: '18K',
    weightGrams: 4.2,
    stoneValue: 48500,
    stone: 'Diamond',
    makingPct: 14,
    occasion: ['Bridal', 'Office', 'Party'],
    skinMatch: ['ivory', 'wheatish', 'olive', 'caramel', 'espresso'],
    rating: 4.9,
    reviews: 184,
    badge: 'Bestseller',
    engravable: true,
    sizes: ['6', '7', '8', '9', '10', '12'],
    image: 'assets/images/ring_solitaire.jpg',
    description: 'A luminous 0.75 ct round-cut solitaire elevated in a sculpted cathedral setting with micro-pavé shoulders for timeless everyday radiance.',
    tryOnStyle: 'solitaire_ring',
    tryOnMetalHex: '#DFB660'
  },
  {
    id: 'aurelia-r2',
    name: 'Zoya Emerald Halo Ring',
    category: 'ring',
    metal: '18K Rose Gold',
    karat: '18K',
    weightGrams: 5.4,
    stoneValue: 36000,
    stone: 'Emerald',
    makingPct: 16,
    occasion: ['Party', 'Festive', 'Bridal'],
    skinMatch: ['porcelain', 'ivory', 'wheatish', 'olive'],
    rating: 4.8,
    reviews: 92,
    badge: 'New Arrival',
    engravable: true,
    sizes: ['6', '7', '8', '9', '10'],
    image: 'assets/images/ring_solitaire.jpg',
    description: 'An oval Zambian-hue emerald encircled by twelve sparkling diamonds set in warm blushing 18K rose gold.',
    tryOnStyle: 'emerald_ring',
    tryOnMetalHex: '#D99990'
  },
  {
    id: 'aurelia-r3',
    name: 'Elan Infinity Band',
    category: 'ring',
    metal: 'Platinum 950',
    karat: 'PT950',
    weightGrams: 4.8,
    stoneValue: 29500,
    stone: 'Diamond',
    makingPct: 18,
    occasion: ['Daily Wear', 'Office', 'Bridal'],
    skinMatch: ['porcelain', 'ivory', 'olive'],
    rating: 4.9,
    reviews: 141,
    badge: 'Engravable',
    engravable: true,
    sizes: ['6', '7', '8', '9', '10', '11', '12'],
    image: 'assets/images/ring_solitaire.jpg',
    description: 'Sleek half-eternity pavé band crafted in pure 950 platinum — engineered for effortless stacking alongside solitaires.',
    tryOnStyle: 'eternity_ring',
    tryOnMetalHex: '#D8DCE2'
  },

  // NECKLACES
  {
    id: 'aurelia-n1',
    name: 'Aria Layered Tennis Necklace',
    category: 'necklace',
    metal: '18K Rose Gold',
    karat: '18K',
    weightGrams: 11.6,
    stoneValue: 64000,
    stone: 'Diamond',
    makingPct: 14,
    occasion: ['Party', 'Bridal', 'Festive'],
    skinMatch: ['porcelain', 'ivory', 'wheatish', 'olive', 'espresso'],
    rating: 4.9,
    reviews: 128,
    badge: 'Trending',
    engravable: false,
    sizes: ['16 in', '18 in'],
    image: 'assets/images/necklace_rose_layered.jpg',
    description: 'A modern dual-tier cascade pairing a fluid diamond tennis line with a teardrop micro-pavé solitaire charm.',
    tryOnStyle: 'layered_necklace',
    tryOnMetalHex: '#D99990'
  },
  {
    id: 'aurelia-n2',
    name: 'Maharani Kundan Polki Choker',
    category: 'necklace',
    metal: '22K Antique Gold',
    karat: '22K',
    weightGrams: 28.4,
    stoneValue: 42000,
    stone: 'Polki',
    makingPct: 17,
    occasion: ['Bridal', 'Festive'],
    skinMatch: ['wheatish', 'olive', 'caramel', 'espresso'],
    rating: 5.0,
    reviews: 76,
    badge: 'Bridal Edit',
    engravable: false,
    sizes: ['Adjustable Dori'],
    image: 'assets/images/necklace_kundan.jpg',
    description: 'Heirloom-grade uncut Polki framed in handcrafted 22K antique gold with ruby florets and hand-strung pearl drops.',
    tryOnStyle: 'choker_necklace',
    tryOnMetalHex: '#C59A46'
  },
  {
    id: 'aurelia-n3',
    name: 'Lune South Sea Pearl Lariat',
    category: 'necklace',
    metal: '18K Yellow Gold',
    karat: '18K',
    weightGrams: 9.2,
    stoneValue: 18500,
    stone: 'Pearl',
    makingPct: 13,
    occasion: ['Office', 'Party', 'Daily Wear'],
    skinMatch: ['porcelain', 'ivory', 'wheatish', 'olive', 'caramel', 'espresso'],
    rating: 4.8,
    reviews: 64,
    badge: 'Limited',
    engravable: false,
    sizes: ['18 in', '20 in'],
    image: 'assets/images/necklace_rose_layered.jpg',
    description: 'A luminous baroque South Sea pearl suspended from a whisper-thin Y-drop gold chain accentuated with bezel diamonds.',
    tryOnStyle: 'pearl_lariat',
    tryOnMetalHex: '#E0B862'
  },

  // EARRINGS
  {
    id: 'aurelia-e1',
    name: 'Meera Heritage Jhumkas',
    category: 'earring',
    metal: '22K Antique Gold',
    karat: '22K',
    weightGrams: 13.8,
    stoneValue: 16200,
    stone: 'Emerald',
    makingPct: 16,
    occasion: ['Festive', 'Bridal'],
    skinMatch: ['wheatish', 'olive', 'caramel', 'espresso'],
    rating: 4.9,
    reviews: 215,
    badge: 'Iconic',
    engravable: false,
    sizes: ['Standard Pair'],
    image: 'assets/images/earring_jhumka.jpg',
    description: 'Sculpted temple-inspired bell jhumkas accented with faceted green emerald halos and delicate dancing pearl ghungroos.',
    tryOnStyle: 'jhumka_earring',
    tryOnMetalHex: '#C59A46'
  },
  {
    id: 'aurelia-e2',
    name: 'Vesper Inside-Out Hoops',
    category: 'earring',
    metal: '18K White Gold',
    karat: '18K',
    weightGrams: 5.1,
    stoneValue: 34000,
    stone: 'Diamond',
    makingPct: 13,
    occasion: ['Office', 'Daily Wear', 'Party'],
    skinMatch: ['porcelain', 'ivory', 'wheatish', 'espresso'],
    rating: 4.8,
    reviews: 109,
    badge: 'Everyday Luxe',
    engravable: false,
    sizes: ['20 mm', '28 mm'],
    image: 'assets/images/earring_jhumka.jpg',
    description: 'Engineered with diamonds lining both the front curve and inner arc so every angle catches pure crisp brilliance.',
    tryOnStyle: 'hoop_earring',
    tryOnMetalHex: '#D8DCE2'
  },
  {
    id: 'aurelia-e3',
    name: 'Noor Pearl Chandbalis',
    category: 'earring',
    metal: '18K Yellow Gold',
    karat: '18K',
    weightGrams: 8.6,
    stoneValue: 14800,
    stone: 'Pearl',
    makingPct: 15,
    occasion: ['Festive', 'Party', 'Bridal'],
    skinMatch: ['ivory', 'wheatish', 'olive', 'caramel', 'espresso'],
    rating: 4.7,
    reviews: 58,
    badge: 'Staff Pick',
    engravable: false,
    sizes: ['Standard Pair'],
    image: 'assets/images/earring_jhumka.jpg',
    description: 'Feather-light crescent drops with antique filigree edges and creamy pearl clusters designed for all-night celebration wear.',
    tryOnStyle: 'chandbali_earring',
    tryOnMetalHex: '#DFB660'
  },

  // BRACELETS
  {
    id: 'aurelia-b1',
    name: 'Sovereign Floral Diamond Kada',
    category: 'bracelet',
    metal: '18K Yellow Gold',
    karat: '18K',
    weightGrams: 16.4,
    stoneValue: 41000,
    stone: 'Diamond',
    makingPct: 15,
    occasion: ['Festive', 'Bridal', 'Party'],
    skinMatch: ['ivory', 'wheatish', 'olive', 'caramel', 'espresso'],
    rating: 4.9,
    reviews: 133,
    badge: 'Signature',
    engravable: true,
    sizes: ['2.4', '2.6', '2.8'],
    image: 'assets/images/bracelet_tennis.jpg',
    description: 'Openable sculptural cuff kada engraved with micro-floral diamond petals and a hidden push-button box clasp.',
    tryOnStyle: 'cuff_bracelet',
    tryOnMetalHex: '#DFB660'
  },
  {
    id: 'aurelia-b2',
    name: 'Aurore Rose Tennis Bracelet',
    category: 'bracelet',
    metal: '18K Rose Gold',
    karat: '18K',
    weightGrams: 9.8,
    stoneValue: 56000,
    stone: 'Diamond',
    makingPct: 14,
    occasion: ['Party', 'Office', 'Daily Wear'],
    skinMatch: ['porcelain', 'ivory', 'wheatish', 'olive', 'espresso'],
    rating: 5.0,
    reviews: 167,
    badge: 'Bestseller',
    engravable: true,
    sizes: ['6.2 in', '6.7 in', '7.2 in'],
    image: 'assets/images/bracelet_tennis.jpg',
    description: 'Forty-six seamless round diamonds linked in silky 18K rose gold articulation that drapes effortlessly around the wrist.',
    tryOnStyle: 'tennis_bracelet',
    tryOnMetalHex: '#D99990'
  },
  {
    id: 'aurelia-b3',
    name: 'Solstice Heritage Gold Bangle',
    category: 'bracelet',
    metal: '22K Yellow Gold',
    karat: '22K',
    weightGrams: 14.2,
    stoneValue: 6500,
    stone: 'Ruby',
    makingPct: 12,
    occasion: ['Festive', 'Daily Wear', 'Bridal'],
    skinMatch: ['wheatish', 'olive', 'caramel', 'espresso'],
    rating: 4.8,
    reviews: 81,
    badge: '22K Pure',
    engravable: true,
    sizes: ['2.4', '2.6', '2.8'],
    image: 'assets/images/bracelet_tennis.jpg',
    description: 'Minimal brushed 22K gold hinged bangle with twin flush-set ruby accents — built to wear solo or stacked in threes.',
    tryOnStyle: 'bangle_bracelet',
    tryOnMetalHex: '#E0B44E'
  },

  // MANGALSUTRAS
  {
    id: 'aurelia-m1',
    name: 'Kalyani Floral Diamond Mangalsutra',
    category: 'mangalsutra',
    metal: '22K Yellow Gold',
    karat: '22K',
    weightGrams: 10.6,
    stoneValue: 29000,
    stone: 'Diamond',
    makingPct: 14,
    occasion: ['Bridal', 'Daily Wear', 'Festive'],
    skinMatch: ['ivory', 'wheatish', 'olive', 'caramel', 'espresso'],
    rating: 5.0,
    reviews: 248,
    badge: 'Top Rated',
    engravable: true,
    sizes: ['16 in', '18 in', '22 in'],
    image: 'assets/images/mangalsutra_floral.jpg',
    description: 'Twin strands of hand-knotted black onyx kali moti joined by a radiant lotus-inspired diamond pendant in hallmarked 22K gold.',
    tryOnStyle: 'floral_mangalsutra',
    tryOnMetalHex: '#E0B44E'
  },
  {
    id: 'aurelia-m2',
    name: 'Vanya Modern Bar Mangalsutra',
    category: 'mangalsutra',
    metal: '18K Rose Gold',
    karat: '18K',
    weightGrams: 6.4,
    stoneValue: 18500,
    stone: 'Diamond',
    makingPct: 15,
    occasion: ['Office', 'Daily Wear'],
    skinMatch: ['porcelain', 'ivory', 'wheatish', 'olive', 'espresso'],
    rating: 4.9,
    reviews: 174,
    badge: 'Office Ready',
    engravable: true,
    sizes: ['16 in', '18 in'],
    image: 'assets/images/mangalsutra_floral.jpg',
    description: 'A sleek geometric diamond bar pendant suspended on delicate rose gold links sprinkled with fine black onyx beads — contemporary sacred luxury.',
    tryOnStyle: 'modern_mangalsutra',
    tryOnMetalHex: '#D99990'
  },
  {
    id: 'aurelia-m3',
    name: 'Tara Dual-Wear Mangalsutra Bracelet',
    category: 'mangalsutra',
    metal: '18K Yellow Gold',
    karat: '18K',
    weightGrams: 5.2,
    stoneValue: 14200,
    stone: 'Onyx',
    makingPct: 15,
    occasion: ['Daily Wear', 'Office', 'Party'],
    skinMatch: ['porcelain', 'ivory', 'wheatish', 'olive', 'caramel', 'espresso'],
    rating: 4.8,
    reviews: 112,
    badge: 'Unique Concept',
    engravable: true,
    sizes: ['6.2 in', '6.7 in', '7.2 in'],
    image: 'assets/images/mangalsutra_floral.jpg',
    description: 'Designed for the modern bride — wear the auspicious black-and-gold motif gracefully on your wrist, solo or layered next to a watch.',
    tryOnStyle: 'modern_mangalsutra',
    tryOnMetalHex: '#DFB660'
  }
];

const COUPONS = {
  FESTIVE10: { pct: 10, label: '10% Festive Privilege' },
  AURELIA15: { pct: 15, label: '15% Atelier VIP Offer' },
  FIRST500: { flat: 5000, label: '₹5,000 First Order Welcome' }
};

function computeProductPricing(product) {
  const ratePerGram = METAL_RATES[product.metal] || 6000;
  const metalValue = Math.round(ratePerGram * product.weightGrams);
  const makingCharges = Math.round(metalValue * (product.makingPct / 100));
  const stoneValue = product.stoneValue || 0;
  const subtotal = metalValue + makingCharges + stoneValue;
  const gst = Math.round(subtotal * 0.03); // Standard 3% GST on fine jewellery in India
  const price = subtotal + gst;
  const mrp = Math.round(price * 1.12);
  return { ratePerGram, metalValue, makingCharges, stoneValue, subtotal, gst, price, mrp };
}

function formatINR(amount) {
  return '₹' + Math.round(amount).toLocaleString('en-IN');
}

const TESTIMONIALS = [
  {
    quote: 'The skin-tone try-on studio helped me choose 18K rose gold over yellow for my engagement necklace — it looked astonishing in person.',
    name: 'Ananya Deshmukh',
    city: 'Mumbai · Verified Bride',
    stars: '★★★★★'
  },
  {
    quote: 'Finally a mangalsutra designed for everyday boardroom wear! I engraved our wedding date on the bar clasp right in the studio.',
    name: 'Kavya Nair',
    city: 'Bengaluru · Product Designer',
    stars: '★★★★★'
  },
  {
    quote: 'Transparent per-gram gold breakdown, instant ring sizer calibration, and seamless bridal set stacking discount. Truly boutique-level.',
    name: 'Riya Chatterjee',
    city: 'Kolkata · Architect',
    stars: '★★★★★'
  }
];

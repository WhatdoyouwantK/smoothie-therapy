/**
 * SMOOTHIE THERAPY — Chicken Salad Wrap Atelier Engine
 */

// Helper: Format to Indonesian Rupiah (Rp)
function formatRupiah(amount) {
  return 'Rp ' + Number(amount).toLocaleString('id-ID');
}

// 1. Ingredients Master Dataset (Menu Utama P8)
const wrapIngredients = {
  bases: {
    'tortilla': {
      id: 'tortilla',
      name: 'Classic Toasted Tortilla',
      desc: 'Tortilla gandum 8-inci dipanggang hangat.',
      color: '#d4af37',
      dark: '#854d0e',
      price: 0,
      cals: 130,
      protein: 3.5,
      fiber: 1.8
    }
  },

  greens: {
    'romaine': {
      id: 'romaine',
      name: 'Romaine Lettuce Segar',
      desc: '50g selada romaine renyah, kaya Vitamin A & K.',
      color: '#4ade80',
      price: 0,
      cals: 9,
      protein: 0.6,
      fiber: 1.1
    },
    'lettuce': {
      id: 'lettuce',
      name: 'Fresh Crisp Lettuce',
      desc: '50g daun selada segar ringan & crunchy.',
      color: '#22c55e',
      price: 0,
      cals: 7,
      protein: 0.5,
      fiber: 0.7
    },
    'duo-lettuce': {
      id: 'duo-lettuce',
      name: 'Duo Romaine & Lettuce',
      desc: '70g kombinasi romaine & lettuce untuk ekstra crunch.',
      color: '#16a34a',
      price: 1000,
      cals: 12,
      protein: 0.8,
      fiber: 1.4
    }
  },

  proteins: {
    'boneless-chicken': {
      id: 'boneless-chicken',
      name: 'Boneless Grilled Chicken',
      desc: '100g dada ayam fillet panggang rendah minyak.',
      color: '#f59e0b',
      price: 0,
      cals: 165,
      protein: 31.0,
      fiber: 0
    }
  },

  dressings: {
    'thousand-island': {
      id: 'thousand-island',
      name: 'Thousand Island',
      desc: 'Saus creamy asam-manis klasik • 15ml',
      color: '#fca5a5',
      price: 0,
      cals: 59,
      protein: 0.2,
      fiber: 0
    },
    'roasted-sesame': {
      id: 'roasted-sesame',
      name: 'Roasted Sesame',
      desc: 'Saus wijen sangrai gurih ala Jepang • 15ml',
      color: '#fed7aa',
      price: 1000,
      cals: 62,
      protein: 0.4,
      fiber: 0.3
    }
  },

  toppings: {
    'extra-chicken': {
      id: 'extra-chicken',
      name: 'Ekstra Chicken (+50g)',
      desc: 'Fillet dada ayam panggang • +15.5g protein',
      price: 5000,
      cals: 82,
      protein: 15.5,
      fiber: 0
    },
    'extra-greens': {
      id: 'extra-greens',
      name: 'Ekstra Romaine (+30g)',
      desc: 'Daun selada romaine renyah • +0.7g serat',
      price: 1000,
      cals: 5,
      protein: 0.4,
      fiber: 0.7
    },
    'extra-dressing': {
      id: 'extra-dressing',
      name: 'Ekstra Saus (+15ml)',
      desc: 'Tambahan 1 sdm saus pilihan • +59 kcal',
      price: 1000,
      cals: 59,
      protein: 0.2,
      fiber: 0
    }
  }
};

// Current State
let customWrap = {
  base: 'tortilla',
  greens: 'romaine',
  protein: 'boneless-chicken',
  dressing: 'thousand-island',
  toppings: []
};

let orderBag = window.SmoothieStore ? SmoothieStore.getCart() : [];
let activeOrderRecord = null;
let selectedBatch = window.SmoothieStore ? SmoothieStore.getSelectedBatch() : 'batch-1';
let selectedPaymentMethod = 'qris';

window.addEventListener('storage', (e) => {
  if (window.SmoothieStore && e.key === SmoothieStore.CART_KEY) {
    orderBag = SmoothieStore.getCart();
    updateBagBadge();
    renderCartDrawer();
  }
});

// ========================================================
// INITIALIZATION
// ========================================================
function init() {
  renderControls();
  renderStage();
  updateNutrition();
  updateBagBadge();

  if (window.lucide) {
    lucide.createIcons();
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

// Render Builder Controls
function renderControls() {
  renderRadioGroup('baseOptionsContainer', wrapIngredients.bases, customWrap.base, 'setWrapBase');
  renderRadioGroup('greensOptionsContainer', wrapIngredients.greens, customWrap.greens, 'setWrapGreens');
  renderRadioGroup('dressingOptionsContainer', wrapIngredients.dressings, customWrap.dressing, 'setWrapDressing');
  renderToppingsCheckboxes();
}

function renderRadioGroup(containerId, dataset, selectedKey, callbackFnName) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = Object.keys(dataset).map(key => {
    const item = dataset[key];
    const isSelected = key === selectedKey;
    const priceTag = item.price > 0 ? `+${formatRupiah(item.price)}` : 'Termasuk (Rp 0)';

    return `
      <div class="ingredient-card ${isSelected ? 'selected' : ''}" role="radio" tabindex="0" aria-checked="${isSelected}" onclick="${callbackFnName}('${key}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();${callbackFnName}('${key}');}">
        <div class="ingredient-info">
          <span class="ingredient-name">${item.name}</span>
          <span class="ingredient-desc">${item.desc}</span>
        </div>
        <span class="ingredient-price">${priceTag}</span>
      </div>
    `;
  }).join('');
}

function renderToppingsCheckboxes() {
  const container = document.getElementById('toppingsOptionsContainer');
  if (!container) return;

  container.innerHTML = Object.keys(wrapIngredients.toppings).map(key => {
    const item = wrapIngredients.toppings[key];
    const isChecked = customWrap.toppings.includes(key);

    return `
      <div class="ingredient-card ${isChecked ? 'selected' : ''}" role="checkbox" tabindex="0" aria-checked="${isChecked}" onclick="toggleWrapTopping('${key}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();toggleWrapTopping('${key}');}">
        <div class="ingredient-info">
          <span class="ingredient-name">${item.name}</span>
          <span class="ingredient-desc">${item.desc}</span>
        </div>
        <span class="ingredient-price">+${formatRupiah(item.price)}</span>
      </div>
    `;
  }).join('');
}

// Handlers for Custom Wrap Updates
// Quick-pick helpers (official ingredients only)
function pickRandom(obj) {
  const keys = Object.keys(obj);
  return keys[Math.floor(Math.random() * keys.length)];
}

function refreshWrapStudio() {
  renderControls();
  renderStage();
  updateNutrition();
}

function surpriseMeWrap() {
  customWrap.base = pickRandom(wrapIngredients.bases);
  customWrap.greens = pickRandom(wrapIngredients.greens);
  customWrap.dressing = pickRandom(wrapIngredients.dressings);
  customWrap.toppings = Object.keys(wrapIngredients.toppings).filter(() => Math.random() < 0.4);
  refreshWrapStudio();
}

function healthiestWrap() {
  customWrap.base = 'tortilla';
  customWrap.greens = 'duo-lettuce';
  customWrap.dressing = 'thousand-island';
  customWrap.toppings = ['extra-chicken', 'extra-greens'];
  refreshWrapStudio();
}

function setWrapBase(key) {
  customWrap.base = key;
  renderControls();
  renderStage();
  updateNutrition();
}

function setWrapGreens(key) {
  customWrap.greens = key;
  renderControls();
  renderStage();
  updateNutrition();
}

function setWrapDressing(key) {
  customWrap.dressing = key;
  renderControls();
  renderStage();
  updateNutrition();
}

function toggleWrapTopping(key) {
  const idx = customWrap.toppings.indexOf(key);
  if (idx > -1) {
    customWrap.toppings.splice(idx, 1);
  } else {
    customWrap.toppings.push(key);
  }
  renderControls();
  renderStage();
  updateNutrition();
}

// 2. Render Graphic SVG Simulation Stage
function renderStage() {
  const stage = document.getElementById('wrap3DStage');
  if (!stage) return;

  const base = wrapIngredients.bases[customWrap.base] || wrapIngredients.bases['tortilla'];
  const greens = wrapIngredients.greens[customWrap.greens] || wrapIngredients.greens['romaine'];
  const dressing = wrapIngredients.dressings[customWrap.dressing] || wrapIngredients.dressings['thousand-island'];

  // Standard Savory Boneless Grilled Chicken (Included)
  const proteinSvg = `
    <!-- Savory Boneless Grilled Chicken (Triple Seared Fillets) -->
    <g class="svg-pop-layer" id="proteinLayer">
      <!-- Upper Cutlet -->
      <g transform="rotate(-6, 140, 118)">
        <ellipse cx="140" cy="118" rx="42" ry="22" fill="#f59e0b" stroke="#78350f" stroke-width="1.5"/>
        <path d="M 118 116 Q 140 106 162 116" stroke="rgba(255,255,255,0.4)" stroke-width="1.5" fill="none"/>
        <line x1="126" y1="110" x2="134" y2="126" stroke="#5c2409" stroke-width="2" stroke-linecap="round"/>
        <line x1="140" y1="108" x2="148" y2="124" stroke="#5c2409" stroke-width="2" stroke-linecap="round"/>
        <line x1="154" y1="110" x2="161" y2="124" stroke="#5c2409" stroke-width="2" stroke-linecap="round"/>
      </g>
      <!-- Lower Left Cutlet -->
      <g transform="rotate(12, 118, 146)">
        <ellipse cx="118" cy="146" rx="38" ry="19" fill="#f59e0b" stroke="#78350f" stroke-width="1.5"/>
        <line x1="106" y1="140" x2="114" y2="153" stroke="#5c2409" stroke-width="2" stroke-linecap="round"/>
        <line x1="120" y1="138" x2="128" y2="151" stroke="#5c2409" stroke-width="2" stroke-linecap="round"/>
      </g>
      <!-- Lower Right Cutlet -->
      <g transform="rotate(-15, 162, 150)">
        <ellipse cx="162" cy="150" rx="36" ry="18" fill="#f59e0b" stroke="#78350f" stroke-width="1.5"/>
        <line x1="150" y1="143" x2="158" y2="156" stroke="#5c2409" stroke-width="2" stroke-linecap="round"/>
        <line x1="165" y1="142" x2="172" y2="155" stroke="#5c2409" stroke-width="2" stroke-linecap="round"/>
      </g>
    </g>
  `;

  // Dressing SVG Builder based on selected profile
  let dressingSvg = '';
  if (customWrap.dressing === 'roasted-sesame') {
    dressingSvg = `
      <!-- Roasted Sesame Dressing with Toasted Sesame Seed Garnish -->
      <g class="svg-pop-layer" id="dressingLayer">
        <path d="M 72 130 Q 108 92 140 126 T 208 144" fill="none" stroke="${dressing.color}" stroke-width="8.5" stroke-linecap="round" opacity="0.95" filter="url(#dropShadowSoft)"/>
        <path d="M 94 156 Q 130 176 166 138 T 198 164" fill="none" stroke="${dressing.color}" stroke-width="6.5" stroke-linecap="round" opacity="0.92"/>
        <!-- Toasted Sesame Seeds (Golden/Ivory Ovals) -->
        <ellipse cx="102" cy="115" rx="2" ry="1" fill="#78350f" transform="rotate(25, 102, 115)"/>
        <ellipse cx="132" cy="116" rx="2" ry="1" fill="#fffbeb" transform="rotate(-30, 132, 116)"/>
        <ellipse cx="156" cy="133" rx="2" ry="1" fill="#78350f" transform="rotate(15, 156, 133)"/>
        <ellipse cx="184" cy="146" rx="2" ry="1" fill="#fffbeb" transform="rotate(-40, 184, 146)"/>
        <ellipse cx="125" cy="162" rx="2" ry="1" fill="#78350f" transform="rotate(35, 125, 162)"/>
      </g>
    `;
  } else {
    // Thousand Island Dressing (Creamy Tangy Coral-Peach Ribbon with Relish Specks)
    dressingSvg = `
      <!-- Thousand Island Dressing Ribbon -->
      <g class="svg-pop-layer" id="dressingLayer">
        <path d="M 72 130 Q 108 92 140 126 T 208 144" fill="none" stroke="${dressing.color}" stroke-width="8.5" stroke-linecap="round" opacity="0.95" filter="url(#dropShadowSoft)"/>
        <path d="M 94 156 Q 130 176 166 138 T 198 164" fill="none" stroke="${dressing.color}" stroke-width="6.5" stroke-linecap="round" opacity="0.92"/>
        <path d="M 78 128 Q 108 96 138 124" fill="none" stroke="#ffedd5" stroke-width="2" stroke-linecap="round" opacity="0.55"/>
        <!-- Fine Relish & Paprika Specks -->
        <circle cx="96" cy="117" r="1.3" fill="#dc2626"/>
        <circle cx="122" cy="112" r="1.3" fill="#15803d"/>
        <circle cx="154" cy="133" r="1.3" fill="#dc2626"/>
        <circle cx="182" cy="143" r="1.3" fill="#15803d"/>
        <circle cx="130" cy="160" r="1.3" fill="#dc2626"/>
      </g>
    `;
  }

  // Dynamic Reactive Extra Portion SVG Builder
  let toppingsSvg = '';
  if (customWrap.toppings && customWrap.toppings.length > 0) {
    customWrap.toppings.forEach(tId => {
      if (tId === 'extra-chicken') {
        toppingsSvg += `
          <!-- Ekstra Boneless Chicken Cutlets (Juicy Stack) -->
          <g class="svg-pop-layer" id="extra-chicken-layer">
            <g transform="rotate(6, 140, 136)">
              <ellipse cx="140" cy="136" rx="36" ry="18" fill="#f59e0b" stroke="#78350f" stroke-width="1.5" filter="url(#dropShadowSoft)"/>
              <line x1="128" y1="128" x2="136" y2="142" stroke="#5c2409" stroke-width="2.2" stroke-linecap="round"/>
              <line x1="142" y1="126" x2="150" y2="140" stroke="#5c2409" stroke-width="2.2" stroke-linecap="round"/>
              <path d="M 124 132 Q 140 125 156 132" stroke="rgba(255,255,255,0.45)" stroke-width="1.5" fill="none"/>
            </g>
          </g>
        `;
      } else if (tId === 'extra-greens') {
        toppingsSvg += `
          <!-- Ekstra Selada Romaine Segar (Crisp Leaf Flare) -->
          <g class="svg-pop-layer" id="extra-greens-layer">
            <path d="M 60 115 Q 40 85 68 75 Q 95 90 85 125 Z" fill="#22c55e" stroke="#15803d" stroke-width="1.2" opacity="0.95"/>
            <path d="M 220 115 Q 240 85 212 75 Q 185 90 195 125 Z" fill="#22c55e" stroke="#15803d" stroke-width="1.2" opacity="0.95"/>
            <path d="M 68 75 Q 75 100 80 120" stroke="#86efac" stroke-width="1.5" stroke-linecap="round" fill="none"/>
            <path d="M 212 75 Q 205 100 200 120" stroke="#86efac" stroke-width="1.5" stroke-linecap="round" fill="none"/>
          </g>
        `;
      } else if (tId === 'extra-dressing') {
        toppingsSvg += `
          <!-- Ekstra Saus Salad Drizzle (Rich Swirl) -->
          <g class="svg-pop-layer" id="extra-dressing-layer">
            <path d="M 85 142 Q 115 165 140 145 T 195 152" fill="none" stroke="${dressing.color}" stroke-width="7" stroke-linecap="round" opacity="0.95" filter="url(#dropShadowSoft)"/>
            <path d="M 88 140 Q 115 162 140 143" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity="0.5"/>
          </g>
        `;
      }
    });
  }

  const stageLabel = `Preview wrap: ${base.name}, ${greens.name}, Boneless Chicken, ${dressing.name}`;
  stage.innerHTML = `
    <svg viewBox="0 0 280 280" role="img" aria-label="${stageLabel}" class="wrap-svg-graphic" style="width: 100%; height: 100%; filter: drop-shadow(0 18px 32px rgba(0,0,0,0.65));">
      <defs>
        <!-- Tortilla Wrap Skin Gradient -->
        <radialGradient id="wrapSkinGrad" cx="45%" cy="40%" r="65%">
          <stop offset="0%" stop-color="#fffbeb"/>
          <stop offset="45%" stop-color="${base.color}"/>
          <stop offset="100%" stop-color="${base.dark}"/>
        </radialGradient>
        <!-- Hydroponic Fresh Greens Gradient -->
        <linearGradient id="greensGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#a7f3d0"/>
          <stop offset="40%" stop-color="${greens.color}"/>
          <stop offset="100%" stop-color="#064e3b"/>
        </linearGradient>
        <!-- Inner Leaf Ribs Gradient -->
        <linearGradient id="ribsGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#6ee7b7"/>
          <stop offset="100%" stop-color="${greens.color}"/>
        </linearGradient>
        <!-- Soft Drop Shadow Filter -->
        <filter id="dropShadowSoft" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="3" stdDeviation="3" flood-opacity="0.35"/>
        </filter>
      </defs>

      <!-- Wrap Tortilla Envelope -->
      <ellipse cx="140" cy="140" rx="122" ry="105" fill="url(#wrapSkinGrad)" stroke="#d4af37" stroke-width="2"/>
      <ellipse cx="140" cy="140" rx="114" ry="98" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1.5" stroke-dasharray="4 4"/>
      <!-- Tortilla Rim Crease Lines -->
      <path d="M 40 120 Q 60 145 90 148" fill="none" stroke="rgba(0,0,0,0.08)" stroke-width="1.5"/>
      <path d="M 240 125 Q 220 145 190 146" fill="none" stroke="rgba(0,0,0,0.08)" stroke-width="1.5"/>

      <!-- Hydroponic Fresh Greens (Base Foliage) -->
      <g filter="url(#dropShadowSoft)">
        <path d="M 46 140 Q 88 54 140 54 Q 192 54 234 140 Q 192 218 140 218 Q 88 218 46 140 Z" fill="url(#greensGrad)" opacity="0.96"/>
        <!-- Crisp Romaine / Leaf Rib Accents -->
        <path d="M 140 58 Q 140 138 140 214" stroke="url(#ribsGrad)" stroke-width="3" stroke-linecap="round" opacity="0.75" fill="none"/>
        <path d="M 140 95 Q 110 85 85 92" stroke="url(#ribsGrad)" stroke-width="2" stroke-linecap="round" opacity="0.6" fill="none"/>
        <path d="M 140 105 Q 170 95 195 102" stroke="url(#ribsGrad)" stroke-width="2" stroke-linecap="round" opacity="0.6" fill="none"/>
        <path d="M 140 160 Q 105 168 80 160" stroke="url(#ribsGrad)" stroke-width="2" stroke-linecap="round" opacity="0.6" fill="none"/>
        <path d="M 140 170 Q 175 178 200 170" stroke="url(#ribsGrad)" stroke-width="2" stroke-linecap="round" opacity="0.6" fill="none"/>
      </g>

      <!-- Flame Grilled Boneless Protein Layer -->
      ${proteinSvg}

      <!-- Artisanal Dressing Drizzle Ribbon -->
      ${dressingSvg}

      <!-- Dynamic Selected Crunches & Toppings -->
      ${toppingsSvg}
    </svg>
  `;
}

// 3. Nutrition & Price Calculations with Animated Gauges
function updateNutrition() {
  const base = wrapIngredients.bases[customWrap.base] || wrapIngredients.bases['tortilla'];
  const greens = wrapIngredients.greens[customWrap.greens] || wrapIngredients.greens['romaine'];
  const protein = wrapIngredients.proteins[customWrap.protein] || wrapIngredients.proteins['boneless-chicken'];
  const dressing = wrapIngredients.dressings[customWrap.dressing] || wrapIngredients.dressings['thousand-island'];

  let cals = base.cals + greens.cals + protein.cals + dressing.cals;
  let prot = base.protein + greens.protein + protein.protein + dressing.protein;
  let fiber = base.fiber + greens.fiber + protein.fiber + dressing.fiber;
  let price = 20000 + base.price + greens.price + protein.price + dressing.price;

  customWrap.toppings.forEach(tId => {
    const t = wrapIngredients.toppings[tId];
    if (t) {
      cals += t.cals;
      prot += t.protein;
      fiber += t.fiber;
      price += t.price;
    }
  });

  const calsEl = document.getElementById('hudCals');
  const protEl = document.getElementById('hudProtein');
  const fiberEl = document.getElementById('hudFiber');
  const priceEl = document.getElementById('hudPrice');

  if (window.SmoothieMotion && window.SmoothieMotion.animateNumber) {
    window.SmoothieMotion.animateNumber(calsEl, Math.round(cals), (v) => `${Math.round(v)} kcal`, 380);
    window.SmoothieMotion.animateNumber(protEl, prot, (v) => `${Math.round(v * 10) / 10}g`, 380);
    window.SmoothieMotion.animateNumber(fiberEl, fiber, (v) => `${Math.round(v * 10) / 10}g`, 380);
    window.SmoothieMotion.animateNumber(priceEl, price, (v) => formatRupiah(Math.round(v / 100) * 100), 420);
  } else {
    if (calsEl) calsEl.textContent = `${Math.round(cals)} kcal`;
    if (protEl) protEl.textContent = `${Math.round(prot * 10) / 10}g`;
    if (fiberEl) fiberEl.textContent = `${Math.round(fiber * 10) / 10}g`;
    if (priceEl) priceEl.textContent = formatRupiah(price);
  }

  // Animated Nutrient Gauges
  const calsBar = document.getElementById('hudCalsBar');
  const protBar = document.getElementById('hudProteinBar');
  const fiberBar = document.getElementById('hudFiberBar');

  if (calsBar) {
    const calsPct = Math.min(100, Math.max(12, Math.round((cals / 650) * 100)));
    calsBar.style.width = `${calsPct}%`;
  }
  if (protBar) {
    const protPct = Math.min(100, Math.max(12, Math.round((prot / 55) * 100)));
    protBar.style.width = `${protPct}%`;
  }
  if (fiberBar) {
    const fiberPct = Math.min(100, Math.max(12, Math.round((fiber / 12) * 100)));
    fiberBar.style.width = `${fiberPct}%`;
  }
}

// 4. Add Custom Wrap to Bag
function addCustomWrapToBag() {
  const base = wrapIngredients.bases[customWrap.base] || wrapIngredients.bases['tortilla'];
  const greens = wrapIngredients.greens[customWrap.greens] || wrapIngredients.greens['romaine'];
  const protein = wrapIngredients.proteins[customWrap.protein] || wrapIngredients.proteins['boneless-chicken'];
  const dressing = wrapIngredients.dressings[customWrap.dressing] || wrapIngredients.dressings['thousand-island'];

  let price = 20000 + base.price + greens.price + protein.price + dressing.price;
  const toppingsList = customWrap.toppings.map(tId => wrapIngredients.toppings[tId]?.name).filter(Boolean);
  customWrap.toppings.forEach(tId => {
    price += wrapIngredients.toppings[tId]?.price || 0;
  });

  const item = {
    id: 'wrap_' + Date.now(),
    title: 'Custom Chicken Salad Wrap',
    desc: `${base.name} • ${greens.name} • ${protein.name} • ${dressing.name}`,
    toppings: toppingsList.length > 0 ? `Ekstra: ${toppingsList.join(', ')}` : 'Porsi Standar',
    category: 'wrap',
    unitPrice: price,
    price: price,
    qty: 1
  };

  orderBag = SmoothieStore.addItem(item);
  updateBagBadge();
  if (window.SmoothieMotion) {
    window.SmoothieMotion.popBadge(document.getElementById('cartBadgeCount'));
  }
  const totals = SmoothieStore.calculateTotals(orderBag);
  if (totals.discount > 0) {
    notifyGuest(`🎉 Auto-Combo Aktif! Hemat ${formatRupiah(totals.discount)}`);
  } else {
    notifyGuest(`Ditambahkan ke Keranjang: Custom Wrap (${formatRupiah(price)})`);
  }
  openCartDrawer();
}

function renderComboBannerHtml(totals) {
  if (totals.discount > 0) {
    return `
      <div class="combo-savings-banner">
        <strong>🎉 Auto-Combo Aktif: Hemat ${formatRupiah(totals.discount)}!</strong>
        <span>${totals.promoBadges.join(' • ')}</span>
      </div>
    `;
  }
  if (totals.upsellHint) {
    return `<div class="combo-upsell-hint">${totals.upsellHint}</div>`;
  }
  return '';
}

// ========================================================
// CART FOLIO & DRAWER (UNIFIED ACROSS ALL PAGES)
// ========================================================
function updateBagBadge() {
  orderBag = SmoothieStore.getCart();
  const badge = document.getElementById('cartBadgeCount');
  if (badge) badge.textContent = orderBag.reduce((sum, item) => sum + (item.qty || 1), 0);
}

function openCartDrawer() {
  renderCartDrawer();
  document.getElementById('cartDrawerOverlay')?.classList.add('open');
  document.getElementById('cartDrawer')?.classList.add('open');
}

function closeCartDrawer() {
  document.getElementById('cartDrawerOverlay')?.classList.remove('open');
  document.getElementById('cartDrawer')?.classList.remove('open');
}

function changeWrapQty(id, delta) {
  orderBag = SmoothieStore.changeQty(id, delta);
  updateBagBadge();
  renderCartDrawer();
  if (document.getElementById('checkoutModal')?.classList.contains('open')) {
    renderCheckoutMiniList();
  }
}

function renderCartDrawer() {
  orderBag = SmoothieStore.getCart();
  const list = document.getElementById('cartDrawerItemsList');
  const subtotalEl = document.getElementById('drawerSubtotal');
  const totalEl = document.getElementById('drawerGrandTotal');
  const comboEl = document.getElementById('cartComboBanner');
  if (!list) return;

  const totals = SmoothieStore.calculateTotals(orderBag);
  if (comboEl) comboEl.innerHTML = renderComboBannerHtml(totals);

  if (orderBag.length === 0) {
    list.innerHTML = `
      <div style="text-align: center; padding: 40px 10px; color: var(--text-muted);">
        <i data-lucide="shopping-bag" style="width: 44px; height: 44px; color: var(--gold); opacity: 0.5; margin-bottom: 12px;"></i>
        <h4>Keranjang Pesanan Kosong</h4>
        <p style="font-size: 0.85rem; margin-top: 6px;">Rakit Chicken Salad Wrap atau gabungkan dengan menu dari Smoothie Studio — keranjang otomatis tersinkron!</p>
      </div>
    `;
    if (subtotalEl) subtotalEl.textContent = 'Rp 0';
    if (totalEl) totalEl.textContent = 'Rp 0';
    if (window.lucide) lucide.createIcons();
    return;
  }

  list.innerHTML = orderBag.map((item, index) => `
    <div class="cart-item-card">
      <div class="cart-item-title">#${index + 1} ${item.title}</div>
      <div class="cart-item-desc">${item.desc || item.details || ''}</div>
      ${item.toppings ? `<div class="cart-item-desc" style="color: var(--gold); font-size: 0.72rem;">${item.toppings}</div>` : ''}
      <div class="cart-item-footer" style="display: flex; justify-content: space-between; align-items: center; margin-top: 10px;">
        <span class="cart-item-price">${formatRupiah(item.price)} <span style="font-size: 0.72rem; color: var(--text-muted); font-weight: normal;">(${formatRupiah(item.unitPrice)}/porsi)</span></span>
        <div style="display: flex; align-items: center; gap: 8px;">
          <div class="qty-stepper">
            <button class="qty-btn" onclick="changeWrapQty('${item.id}', -1)" title="Kurangi" aria-label="Kurangi jumlah">−</button>
            <span class="qty-val">${item.qty || 1}</span>
            <button class="qty-btn" onclick="changeWrapQty('${item.id}', 1)" title="Tambah" aria-label="Tambah jumlah">+</button>
          </div>
          <button class="btn-remove-item" onclick="removeFromBag('${item.id}')" title="Hapus menu" aria-label="Hapus menu">
            <i data-lucide="trash-2" style="width: 12px; height: 12px;" aria-hidden="true"></i>
          </button>
        </div>
      </div>
    </div>
  `).join('');

  if (subtotalEl) subtotalEl.textContent = formatRupiah(totals.subtotal);
  if (totalEl) totalEl.textContent = formatRupiah(totals.finalTotal);
  if (window.lucide) lucide.createIcons();
}

function removeFromBag(id) {
  orderBag = SmoothieStore.removeItem(id);
  updateBagBadge();
  renderCartDrawer();
  if (document.getElementById('checkoutModal')?.classList.contains('open')) {
    renderCheckoutMiniList();
  }
}

// ========================================================
// CHECKOUT & PRE-ORDER MODAL
// ========================================================
function renderCheckoutMiniList() {
  orderBag = SmoothieStore.getCart();
  const totals = SmoothieStore.calculateTotals(orderBag);

  const countBadge = document.getElementById('checkoutBadgeCount');
  const totalBadge = document.getElementById('checkoutBadgeTotal');
  const miniList = document.getElementById('checkoutMiniList');
  const priceTag = document.getElementById('btnPriceTag');
  const comboBanner = document.getElementById('checkoutComboBanner');

  if (countBadge) countBadge.textContent = `${totals.totalQty} Porsi`;
  if (totalBadge) totalBadge.textContent = formatRupiah(totals.finalTotal);
  if (priceTag) priceTag.textContent = formatRupiah(totals.finalTotal);
  if (comboBanner) comboBanner.innerHTML = renderComboBannerHtml(totals);

  const payBox = document.getElementById('instantPayBox');
  if (payBox) {
    payBox.innerHTML = SmoothieStore.renderPaymentCardHtml(selectedPaymentMethod, formatRupiah(totals.finalTotal), true);
  }

  if (miniList) {
    if (orderBag.length === 0) {
      closeCheckoutModal();
      return;
    }
    miniList.innerHTML = orderBag.map(it => `
      <div class="checkout-item-row">
        <div class="checkout-item-info">
          <div class="checkout-item-title">${it.title}</div>
          <div class="checkout-item-price">${formatRupiah(it.price)} <span style="font-size: 0.72rem; color: var(--text-muted); font-weight: normal;">(${formatRupiah(it.unitPrice)}/porsi)</span></div>
        </div>
        <div class="qty-stepper">
          <button type="button" class="qty-btn" onclick="changeWrapQty('${it.id}', -1)" title="Kurangi porsi" aria-label="Kurangi porsi">−</button>
          <span class="qty-val">${it.qty || 1}</span>
          <button type="button" class="qty-btn" onclick="changeWrapQty('${it.id}', 1)" title="Tambah porsi" aria-label="Tambah porsi">+</button>
        </div>
      </div>
    `).join('');
  }
}

function openCheckoutModal() {
  orderBag = SmoothieStore.getCart();
  if (orderBag.length === 0) {
    addCustomWrapToBag();
  }
  closeCartDrawer();
  setPickupBatch(selectedBatch);
  setPaymentMethod(selectedPaymentMethod);
  renderCheckoutMiniList();
  document.getElementById('checkoutModal')?.classList.add('open');
}

function closeCheckoutModal() {
  document.getElementById('checkoutModal')?.classList.remove('open');
}

function setPickupBatch(batchId) {
  selectedBatch = SmoothieStore.setSelectedBatch(batchId);
  const map = { 'batch-1': 'batch_1', 'batch-2': 'batch_2', 'batch-3': 'batch_3' };
  Object.keys(map).forEach(k => {
    const el = document.getElementById(map[k]);
    if (el) {
      const active = k === selectedBatch;
      el.classList.toggle('active', active);
      el.setAttribute('aria-checked', String(active));
    }
  });
}

function setPaymentMethod(method) {
  selectedPaymentMethod = method;
  ['qris', 'transfer', 'cash'].forEach(m => {
    const el = document.getElementById(`pay_${m}`);
    if (el) {
      const active = m === method;
      el.classList.toggle('active', active);
      el.setAttribute('aria-checked', String(active));
    }
  });

  const hints = {
    'qris': '⚡ Scan kode QRIS di bawah via GoPay, BCA, Livin, Dana, atau ShopeePay.',
    'transfer': '🏦 Salin nomor rekening / e-wallet di bawah & kirim bukti transfer di WhatsApp.',
    'cash': '💵 Catatan: Pembayaran tunai HANYA berlaku bagi yang bisa datang langsung ke sekolah / transaksi di booth.'
  };

  const hintEl = document.getElementById('payHintText');
  if (hintEl) {
    hintEl.textContent = hints[method] || '';
    if (method === 'cash') {
      hintEl.style.borderColor = 'rgba(245, 158, 11, 0.4)';
      hintEl.style.color = '#fde68a';
    } else {
      hintEl.style.borderColor = 'rgba(255, 255, 255, 0.08)';
      hintEl.style.color = '#cbd5e1';
    }
  }

  const totals = SmoothieStore.calculateTotals(orderBag);
  const payBox = document.getElementById('instantPayBox');
  if (payBox) {
    payBox.innerHTML = SmoothieStore.renderPaymentCardHtml(method, formatRupiah(totals.finalTotal), true);
  }
}

function updateCheckoutTotal() {
  const totals = SmoothieStore.calculateTotals(orderBag);
  const priceTag = document.getElementById('btnPriceTag');
  if (priceTag) priceTag.textContent = formatRupiah(totals.finalTotal);
  const totalBadge = document.getElementById('checkoutBadgeTotal');
  if (totalBadge) totalBadge.textContent = formatRupiah(totals.finalTotal);
}

function executeOrderPayment() {
  const customerName = document.getElementById('recipientNameInput')?.value?.trim();
  const deliveryAddress = document.getElementById('deliveryAddressInput')?.value?.trim();
  const notes = document.getElementById('orderNotesInput')?.value?.trim() || 'Tanpa catatan khusus';

  if (!customerName) {
    alert('Silakan masukkan nama lengkap Anda.');
    document.getElementById('recipientNameInput')?.focus();
    return;
  }

  if (!deliveryAddress) {
    alert('Silakan masukkan Alamat Pengiriman Anda.');
    document.getElementById('deliveryAddressInput')?.focus();
    return;
  }

  orderBag = SmoothieStore.getCart();
  const totals = SmoothieStore.calculateTotals(orderBag);
  const batchInfo = SmoothieStore.getBatchInfo(selectedBatch);
  const orderCode = '#WRAP-P8-' + Math.floor(1000 + Math.random() * 9000);

  const paymentMap = {
    'qris': 'QRIS (E-Wallet / M-Banking)',
    'transfer': 'Transfer Bank / E-Wallet Panitia P8',
    'cash': 'Tunai (Khusus datang langsung ke sekolah)'
  };

  const now = new Date();
  const timeStr = `${now.getDate()} Nov, ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  activeOrderRecord = {
    code: orderCode,
    time: timeStr,
    name: customerName,
    address: deliveryAddress,
    batch: batchInfo.short,
    batchLabel: batchInfo.label,
    payMethod: selectedPaymentMethod,
    payment: paymentMap[selectedPaymentMethod] || 'QRIS',
    notes: notes,
    items: [...orderBag],
    total: totals.finalTotal,
    discount: totals.discount
  };

  // Construct structured WhatsApp message
  let orderItemsText = activeOrderRecord.items.map((it, idx) => `${idx + 1}. ${it.qty || 1}x ${it.title} (${formatRupiah(it.price)})`).join('%0A');
  const promoLine = totals.discount > 0 ? `%0APromo%20Combo:%20-${encodeURIComponent(formatRupiah(totals.discount))}%20(${encodeURIComponent(totals.promoBadges.join(', '))})` : '';

  // Auto-send order directly to Google Sheets Webhook & Local Order Manager
  const webhookPayload = {
    code: orderCode,
    time: timeStr,
    name: customerName,
    phone: '-',
    items: activeOrderRecord.items.map(it => `${it.qty || 1}x ${it.title}`).join(', '),
    qty: totals.totalQty,
    total: totals.finalTotal,
    payment: activeOrderRecord.payment,
    pay: activeOrderRecord.payment,
    batch: batchInfo.short,
    address: deliveryAddress,
    notes: `${notes} [Batch: ${batchInfo.short}]${totals.discount > 0 ? ' [Auto-Combo -' + formatRupiah(totals.discount) + ']' : ''}`,
    status: 'LUNAS / PAID',
    stage: 'Antrean'
  };
  SmoothieStore.pushLiveOrder(webhookPayload);
  try {
    fetch('https://script.google.com/macros/s/AKfycbwAlKee1CwycT00s56ZWyvGts68_V2T0QVHfVCZmrzcr0iMGUEFneLuyBjKix6ZiYib0w/exec', {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(webhookPayload)
    });
  } catch (err) {
    console.warn('GSheet Auto-Input Warning:', err);
  }

  const waMessage = `Halo%20Tim%20Smoothie%20Therapy!%0A%0ASaya%20ingin%20melakukan%20Pre-Order%20Chicken%20Salad%20Wrap:%0A----------------------------%0AKode%20Pesanan:%20${encodeURIComponent(orderCode)}%0ANama:%20${encodeURIComponent(customerName)}%0AAlamat%20Pengiriman:%20${encodeURIComponent(deliveryAddress)}%0ABatch:%20${encodeURIComponent(batchInfo.label)}%0AMetode%20Bayar:%20${encodeURIComponent(activeOrderRecord.payment)}%0A%0ARincian%20Pesanan:%0A${orderItemsText}${promoLine}%0A%0ACatatan:%20${encodeURIComponent(notes)}%0ATotal:%20${encodeURIComponent(formatRupiah(totals.finalTotal))}%0A----------------------------%0AMohon%20konfirmasi%20pesanan%20saya.%20Terima%20kasih!`;

  closeCheckoutModal();
  orderBag = SmoothieStore.clearCart();
  updateBagBadge();

  launchTrackerModal(activeOrderRecord);

  // Open WhatsApp in new tab
  window.open(`https://wa.me/628118411410?text=${waMessage}`, '_blank');
}

// 7. Order Confirmation Modal
function launchTrackerModal(order) {
  const codeEl = document.getElementById('trackerOrderCode');
  const addressEl = document.getElementById('trackerAddressText');
  const studentEl = document.getElementById('trackerStudentText');
  const batchEl = document.getElementById('trackerBatchText');
  const totalEl = document.getElementById('trackerTotalText');
  const payBox = document.getElementById('trackerPayBox');

  if (codeEl) codeEl.textContent = order.code;
  if (addressEl) addressEl.textContent = order.address;
  if (studentEl) studentEl.textContent = order.name;
  if (batchEl) batchEl.textContent = order.batchLabel || order.batch || '-';
  if (totalEl) totalEl.textContent = formatRupiah(order.total);
  if (payBox) payBox.innerHTML = SmoothieStore.renderPaymentCardHtml(order.payMethod, formatRupiah(order.total), true);

  document.getElementById('trackerModal')?.classList.add('open');
}

function closeTrackerModal() {
  document.getElementById('trackerModal')?.classList.remove('open');
}

// ========================================================
// CONCIERGE CHATBOX
// ========================================================
function toggleConcierge() {
  const win = document.getElementById('conciergeWindow');
  if (!win) return;
  win.classList.toggle('open');
}

function handleConciergeKey(e) {
  if (e.key === 'Enter') sendConciergeMessage();
}

function sendConciergeMessage() {
  const input = document.getElementById('conciergeChatInput');
  const body = document.getElementById('conciergeMessagesBody');
  if (!input || !body) return;

  const text = input.value.trim();
  if (!text) return;

  // Add User Message
  const userDiv = document.createElement('div');
  userDiv.className = 'chat-msg user';
  userDiv.textContent = text;
  body.appendChild(userDiv);
  input.value = '';

  // Auto reply
  setTimeout(() => {
    const botDiv = document.createElement('div');
    botDiv.className = 'chat-msg bot';

    const lower = text.toLowerCase();
    if (lower.includes('harga') || lower.includes('price')) {
      botDiv.textContent = "Chicken Salad Wrap kami dibanderol mulai Rp 20.000 (varian standar); tambahan ekstra ayam +Rp 5.000, ekstra sayur atau saus +Rp 1.000!";
    } else if (lower.includes('batch') || lower.includes('jadwal') || /\bpo\b/.test(lower)) {
      botDiv.textContent = "Pesanan disiapkan segar per batch Pre-Order menggunakan bahan baku higienis dan terstandarisasi.";
    } else if (lower.includes('qris') || lower.includes('bayar')) {
      botDiv.textContent = "Kami menerima pembayaran melalui QRIS (GoPay, OVO, Dana, BCA, Livin), Transfer Bank, dan Tunai (Cash) langsung di sekolah!";
    } else if (lower.includes('protein') || lower.includes('ayam')) {
      botDiv.textContent = "Kami menggunakan 100% daging dada ayam fillet tanpa tulang (boneless chicken) yang dipanggang dengan bumbu rempah dan kaya protein!";
    } else {
      botDiv.textContent = "Halo! Kamu bisa memesan Chicken Salad Wrap langsung lewat form Pre-Order atau chat panitia P8 kami di WhatsApp!";
    }

    body.appendChild(botDiv);
    body.scrollTop = body.scrollHeight;
  }, 450);

  body.scrollTop = body.scrollHeight;
}

// Guest Notification Toast
function notifyGuest(msg) {
  const toast = document.createElement('div');
  toast.style.position = 'fixed';
  toast.style.bottom = '24px';
  toast.style.left = '50%';
  toast.style.transform = 'translateX(-50%)';
  toast.style.background = '#141210';
  toast.style.color = '#ffffff';
  toast.style.padding = '12px 24px';
  toast.style.borderRadius = '9999px';
  toast.style.border = '1px solid #d4af37';
  toast.style.boxShadow = '0 10px 30px rgba(0,0,0,0.8)';
  toast.style.zIndex = '9999';
  toast.style.fontSize = '0.88rem';
  toast.style.fontWeight = '600';
  toast.textContent = msg;

  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2600);
}

/**
 * SMOOTHIE THERAPY — Fluid Motion, Studio Transitions & Micro-Interaction Engine
 * Combines WayGo's crisp expo-out choreography with Kumo's serene tactile veil
 * transitions, interactive card spotlight/tilt, and liquid silk button click FX.
 */
(function () {
  'use strict';

  const TRANSITION_KEY = 'st_page_transition_v1';
  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer =
    window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Enable progressive enhancement only when motion is allowed
  if (!prefersReduced) {
    document.documentElement.classList.add('motion-ready');
  }

  // --------------------------------------------------------------------------
  // 1. Ease-Out Expo Rolling Number Counter (HUD calories, protein, fiber, Rp)
  // --------------------------------------------------------------------------
  function animateNumber(el, targetValue, formatter, duration) {
    if (!el) return;
    const ms = duration || 420;
    const target = Number(targetValue) || 0;

    if (prefersReduced || typeof el._animVal !== 'number') {
      el._animVal = target;
      el.textContent = formatter(target);
      return;
    }

    const startVal = el._animVal;
    if (Math.abs(target - startVal) < 0.001) {
      el.textContent = formatter(target);
      return;
    }

    if (el._animFrame) {
      cancelAnimationFrame(el._animFrame);
    }

    const startTime = performance.now();
    const tick = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / ms);
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      const current = startVal + (target - startVal) * eased;
      el._animVal = current;
      el.textContent = formatter(current);

      if (t < 1) {
        el._animFrame = requestAnimationFrame(tick);
      } else {
        el._animVal = target;
        el.textContent = formatter(target);
        el._animFrame = null;
      }
    };

    el._animFrame = requestAnimationFrame(tick);
  }

  // --------------------------------------------------------------------------
  // 2. Cart Badge Spring Pop & Stage Cross-Fade
  // --------------------------------------------------------------------------
  function popBadge(el) {
    if (!el || prefersReduced) return;
    el.classList.remove('pop');
    void el.offsetWidth;
    el.classList.add('pop');
  }

  function pulseStage(el) {
    if (!el || prefersReduced) return;
    el.classList.remove('stage-swap-in');
    void el.offsetWidth;
    el.classList.add('stage-swap-in');
  }

  // --------------------------------------------------------------------------
  // 3. Sleek Liquid Silk Button Click Animation (Origin-Aware Ripple + Rebound)
  // --------------------------------------------------------------------------
  const CLICKABLE_SELECTOR = [
    'button',
    'a.btn-main-cta',
    'a.btn-outline-cta',
    'a.btn-ruby',
    'a.btn-gold',
    'a.btn-ghost',
    'a.btn-back-main',
    'a.nav-portal-pill',
    '.base-tab-card',
    '.booster-chip',
    '.topping-toggle-card',
    '.ingredient-card'
  ].join(', ');

  function initButtonClickEffects() {
    if (prefersReduced) return;

    document.addEventListener(
      'pointerdown',
      (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        const target = e.target && e.target.closest ? e.target.closest(CLICKABLE_SELECTOR) : null;
        if (!target || target.disabled) return;

        const rect = target.getBoundingClientRect();
        if (rect.width < 16 || rect.height < 16) return;

        // Ensure host clips ripple cleanly
        const cs = window.getComputedStyle(target);
        if (cs.position === 'static' || cs.overflow !== 'hidden') {
          target.classList.add('st-ripple-host');
        }

        const size = Math.max(rect.width, rect.height) * 0.92;
        const x = e.clientX ? e.clientX - rect.left : rect.width / 2;
        const y = e.clientY ? e.clientY - rect.top : rect.height / 2;

        const ripple = document.createElement('span');
        ripple.className = 'st-click-ripple';
        ripple.style.width = `${size}px`;
        ripple.style.height = `${size}px`;
        ripple.style.left = `${x}px`;
        ripple.style.top = `${y}px`;
        target.appendChild(ripple);

        const cleanup = () => {
          if (ripple.parentNode) ripple.parentNode.removeChild(ripple);
        };
        ripple.addEventListener('animationend', cleanup, { once: true });
        setTimeout(cleanup, 720);

        // Micro-spring rebound on buttons & pill CTAs (skip large option cards)
        if (
          target.matches('button, a.btn-main-cta, a.btn-outline-cta, a.btn-ruby, a.btn-gold, a.btn-ghost, a.nav-portal-pill, a.btn-back-main')
        ) {
          target.classList.remove('st-btn-clicked');
          void target.offsetWidth;
          target.classList.add('st-btn-clicked');
          setTimeout(() => target.classList.remove('st-btn-clicked'), 400);
        }
      },
      { passive: true }
    );
  }

  // --------------------------------------------------------------------------
  // 4. Kumo Serene Cursor Spotlight & Gentle 3D Hero Card Parallax Tilt
  // --------------------------------------------------------------------------
  function initInteractiveSurfaces() {
    if (prefersReduced || !isFinePointer) return;

    const spotlightCards = document.querySelectorAll(
      '.studio-portal-card, .product-card, .pillar-card, .hero-card-stack, .hero-visual-card'
    );
    spotlightCards.forEach((card) => {
      card.classList.add('st-spotlight-card');
      card.addEventListener(
        'pointermove',
        (e) => {
          const r = card.getBoundingClientRect();
          card.style.setProperty('--mx', `${e.clientX - r.left}px`);
          card.style.setProperty('--my', `${e.clientY - r.top}px`);
        },
        { passive: true }
      );
    });

    // Gentle damped 3D floating tilt for hero showcase cards
    const tiltEls = document.querySelectorAll('.hero-card-stack, .hero-visual-card');
    tiltEls.forEach((el) => {
      let targetRx = 0;
      let targetRy = 0;
      let rx = 0;
      let ry = 0;
      let rafId = null;

      const animateTilt = () => {
        rx += (targetRx - rx) * 0.12;
        ry += (targetRy - ry) * 0.12;
        el.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
        if (Math.abs(targetRx - rx) > 0.02 || Math.abs(targetRy - ry) > 0.02) {
          rafId = requestAnimationFrame(animateTilt);
        } else {
          if (targetRx === 0 && targetRy === 0) {
            el.style.transform = '';
          }
          rafId = null;
        }
      };

      el.addEventListener(
        'pointermove',
        (e) => {
          const r = el.getBoundingClientRect();
          const nx = (e.clientX - r.left) / r.width - 0.5;
          const ny = (e.clientY - r.top) / r.height - 0.5;
          targetRy = nx * 5.5;
          targetRx = -ny * 5.5;
          if (!rafId) rafId = requestAnimationFrame(animateTilt);
        },
        { passive: true }
      );

      el.addEventListener('pointerleave', () => {
        targetRx = 0;
        targetRy = 0;
        if (!rafId) rafId = requestAnimationFrame(animateTilt);
      });
    });
  }

  // --------------------------------------------------------------------------
  // 5. Cinematic Studio Enter & Leave Curtain Transitions
  // --------------------------------------------------------------------------
  function getTransitionMeta(href) {
    const clean = (href || '').toLowerCase();
    if (clean.includes('smoothie-bowls')) {
      return {
        theme: 'theme-smoothie',
        kicker: 'Entering Studio',
        title: 'Smoothie Studio'
      };
    }
    if (clean.includes('salad')) {
      return {
        theme: 'theme-wrap',
        kicker: 'Entering Studio',
        title: 'Wrap Studio'
      };
    }
    if (clean.endsWith('index.html') || clean === '../' || clean === './' || clean === '/') {
      return {
        theme: 'theme-home',
        kicker: 'Returning Home',
        title: 'Smoothie Therapy'
      };
    }
    return null;
  }

  function createCurtainEl(meta) {
    let el = document.getElementById('stPageCurtain');
    if (!el) {
      el = document.createElement('div');
      el.id = 'stPageCurtain';
      el.className = 'st-page-curtain';
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML = `
        <div class="st-curtain-inner">
          <span class="st-curtain-kicker"></span>
          <div class="st-curtain-title"></div>
          <div class="st-curtain-line"><div class="st-curtain-line-fill"></div></div>
        </div>
      `;
      document.body.appendChild(el);
    }

    el.classList.remove('theme-smoothie', 'theme-wrap', 'theme-home', 'is-entering', 'is-holding', 'is-leaving');
    el.classList.add(meta.theme || 'theme-home');
    el.querySelector('.st-curtain-kicker').textContent = meta.kicker || '';
    el.querySelector('.st-curtain-title').textContent = meta.title || 'Smoothie Therapy';
    return el;
  }

  function readPendingTransition() {
    try {
      const raw = sessionStorage.getItem(TRANSITION_KEY);
      if (!raw) return null;
      sessionStorage.removeItem(TRANSITION_KEY);
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.ts || Date.now() - parsed.ts > 6000) return null;
      return parsed;
    } catch (_) {
      return null;
    }
  }

  function initStudioPageTransitions() {
    if (prefersReduced) return;

    // A) Handle arrival veil lift when coming from another page
    const incoming = readPendingTransition();
    if (incoming) {
      const curtain = createCurtainEl(incoming);
      curtain.classList.add('is-holding');

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setTimeout(() => {
            curtain.classList.remove('is-holding');
            curtain.classList.add('is-leaving');
            setTimeout(() => {
              if (curtain.parentNode) curtain.parentNode.removeChild(curtain);
            }, 780);
          }, 110);
        });
      });
    }

    // B) Intercept internal studio / home links to play smooth exit veil
    document.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
        return;
      }

      const link = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!link) return;
      if (link.target && link.target !== '_self') return;
      if (link.hasAttribute('download')) return;

      const rawHref = link.getAttribute('href') || '';
      if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('http') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) {
        return;
      }

      const meta = getTransitionMeta(rawHref);
      if (!meta) return;

      // Ignore links pointing to the current page itself
      try {
        const destUrl = new URL(link.href, window.location.href);
        if (destUrl.pathname === window.location.pathname && destUrl.search === window.location.search) {
          return;
        }
      } catch (_) {}

      e.preventDefault();
      const targetHref = link.href;

      try {
        sessionStorage.setItem(
          TRANSITION_KEY,
          JSON.stringify({
            theme: meta.theme,
            kicker: meta.kicker,
            title: meta.title,
            ts: Date.now()
          })
        );
      } catch (_) {}

      const curtain = createCurtainEl(meta);
      void curtain.offsetWidth;
      curtain.classList.add('is-entering');

      setTimeout(() => {
        window.location.href = targetHref;
      }, 480);
    });

    // C) Never leave a stuck curtain on browser Back/Forward (bfcache restore)
    window.addEventListener('pageshow', (e) => {
      if (e.persisted) {
        const stuck = document.getElementById('stPageCurtain');
        if (stuck && stuck.parentNode) stuck.parentNode.removeChild(stuck);
      }
    });
  }

  // --------------------------------------------------------------------------
  // 6. Navbar Glass Elevation on Scroll
  // --------------------------------------------------------------------------
  function initNavScroll() {
    const nav = document.querySelector('.nav-header, .site-nav');
    if (!nav) return;

    let ticking = false;
    const update = () => {
      nav.classList.toggle('is-scrolled', window.scrollY > 16);
      ticking = false;
    };

    update();
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
  }

  // --------------------------------------------------------------------------
  // 7. Choreographed Scroll & Entrance Reveals
  // --------------------------------------------------------------------------
  function initScrollReveals() {
    if (prefersReduced) return;

    const groups = [
      { selector: '.hero-content > *', stagger: 75, soft: false },
      { selector: '.hero-grid > div:first-child > *', stagger: 75, soft: false },
      { selector: '.hero-visual-card, .hero-visual-box', stagger: 0, delayBase: 140, soft: false },

      { selector: '.section-header-block, .section-header', stagger: 0, soft: true },

      { selector: '.studio-visualizer-card', stagger: 0, soft: false },
      { selector: '.control-group-block', stagger: 85, soft: false },
      { selector: '.coldchain-card', stagger: 90, soft: false },

      { selector: '.product-card', stagger: 85, soft: false },
      { selector: '.studio-portal-card', stagger: 100, soft: false },
      { selector: '.pillar-card', stagger: 80, soft: false },
      { selector: '.footer-qr-card', stagger: 0, soft: true }
    ];

    const targets = [];

    groups.forEach((group) => {
      const nodes = document.querySelectorAll(group.selector);
      nodes.forEach((node, idx) => {
        if (node.dataset.motionBound) return;
        node.dataset.motionBound = '1';
        node.classList.add(group.soft ? 'motion-reveal-soft' : 'motion-reveal');
        const delay = (group.delayBase || 0) + Math.min(idx, 5) * (group.stagger || 0);
        if (delay > 0) {
          node.style.setProperty('--reveal-delay', `${delay}ms`);
        }
        targets.push(node);
      });
    });

    if (!targets.length) return;

    if (!('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.06,
        rootMargin: '0px 0px -32px 0px'
      }
    );

    targets.forEach((el) => observer.observe(el));

    requestAnimationFrame(() => {
      const vh = window.innerHeight || 800;
      targets.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < vh * 0.96) {
          el.classList.add('is-visible');
          observer.unobserve(el);
        }
      });
    });
  }

  // Expose API globally
  window.SmoothieMotion = {
    animateNumber,
    popBadge,
    pulseStage
  };

  // Run page arrival curtain synchronously if body already exists (eliminates 1-frame flash)
  let transitionsInitialized = false;
  if (document.body) {
    initStudioPageTransitions();
    transitionsInitialized = true;
  }

  function boot() {
    if (!transitionsInitialized) {
      initStudioPageTransitions();
      transitionsInitialized = true;
    }
    initButtonClickEffects();
    initInteractiveSurfaces();
    initNavScroll();
    initScrollReveals();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

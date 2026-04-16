/* ============================================================
   Wall Writers Coffee — Main JavaScript
   ============================================================ */

/* ── NAV SCROLL ── */
(function () {
  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  });
})();

/* ── MOBILE MENU ── */
(function () {
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileClose = document.getElementById('mobileClose');

  function openMenu() {
    hamburger.classList.add('open');
    mobileMenu.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', () => {
    mobileMenu.classList.contains('open') ? closeMenu() : openMenu();
  });

  mobileClose.addEventListener('click', closeMenu);

  document.querySelectorAll('.mobile-link, .mobile-menu a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });
})();

/* ── SCROLL REVEAL ── */
(function () {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, 80);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
})();

/* ── REVIEWS CAROUSEL ── */
(function () {
  const track    = document.getElementById('reviewsTrack');
  const dotsWrap = document.getElementById('reviewsDots');
  const prevBtn  = document.getElementById('reviewsPrev');
  const nextBtn  = document.getElementById('reviewsNext');
  if (!track) return;

  const cards = Array.from(track.querySelectorAll('.review-card'));
  const GAP   = 32; // matches 2rem gap in CSS
  let idx     = 0;
  let timer;

  function perPage() {
    if (window.innerWidth >= 1024) return 3;
    if (window.innerWidth >= 640)  return 2;
    return 1;
  }

  function cardWidth() {
    const pp = perPage();
    return (track.parentElement.offsetWidth - GAP * (pp - 1)) / pp;
  }

  function layout(resetIdx) {
    const w = cardWidth();
    cards.forEach(c => {
      c.style.width     = w + 'px';
      c.style.flexShrink = '0';
    });
    if (resetIdx) idx = 0;
    go(idx, false);
    buildDots();
  }

  function go(newIdx, animate) {
    const pp  = perPage();
    const max = Math.max(0, cards.length - pp);
    idx = Math.min(Math.max(newIdx, 0), max);

    if (animate === false) {
      track.style.transition = 'none';
      requestAnimationFrame(() => {
        track.style.transform = `translateX(-${idx * (cardWidth() + GAP)}px)`;
        requestAnimationFrame(() => { track.style.transition = ''; });
      });
    } else {
      track.style.transform = `translateX(-${idx * (cardWidth() + GAP)}px)`;
    }

    prevBtn.disabled = idx === 0;
    nextBtn.disabled = idx >= max;
    updateDots();
  }

  function buildDots() {
    const pp  = perPage();
    const max = Math.max(0, cards.length - pp);
    dotsWrap.innerHTML = '';
    for (let i = 0; i <= max; i++) {
      const d = document.createElement('button');
      d.className = 'carousel-dot' + (i === idx ? ' active' : '');
      d.setAttribute('aria-label', 'Go to slide ' + (i + 1));
      d.addEventListener('click', () => go(i));
      dotsWrap.appendChild(d);
    }
  }

  function updateDots() {
    dotsWrap.querySelectorAll('.carousel-dot').forEach((d, i) =>
      d.classList.toggle('active', i === idx));
  }

  function startTimer() {
    timer = setInterval(() => {
      const pp  = perPage();
      const max = Math.max(0, cards.length - pp);
      go(idx >= max ? 0 : idx + 1);
    }, 5000);
  }

  prevBtn.addEventListener('click', () => go(idx - 1));
  nextBtn.addEventListener('click', () => go(idx + 1));

  // Touch / swipe
  let touchStartX = 0;
  track.addEventListener('touchstart', e => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });
  track.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 48) go(diff > 0 ? idx + 1 : idx - 1);
  });

  // Pause on hover
  track.addEventListener('mouseenter', () => clearInterval(timer));
  track.addEventListener('mouseleave', () => { clearInterval(timer); startTimer(); });

  // Debounced resize
  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => layout(false), 120);
  });

  layout(true);
  startTimer();
})();

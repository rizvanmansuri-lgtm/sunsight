/* ============================================
   SUNSIGHTS – Main JavaScript
============================================ */

document.addEventListener('DOMContentLoaded', function () {

  /* ---- Navbar pill scroll effect ---- */
  const nav = document.getElementById('mainNav');
  const pillWrapper = document.getElementById('navPillWrapper');
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY > 40;
    nav.classList.toggle('scrolled', scrolled);
    if (pillWrapper) pillWrapper.classList.toggle('scrolled', scrolled);
  });

  /* ---- Ken Burns zoom-out: restart per slide ---- */
  const heroCarousel = document.getElementById('heroCarousel');
  if (heroCarousel) {
    const bsCarousel = new bootstrap.Carousel(heroCarousel, {
      interval: 7000,
      ride: 'carousel',
      wrap: true,
      pause: false
    });

    heroCarousel.addEventListener('slide.bs.carousel', function (e) {
      const incoming = e.relatedTarget.querySelector('.hero-slide');
      if (!incoming) return;
      incoming.classList.remove('kb-play');
      incoming.classList.add('kb-reset');
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          incoming.classList.remove('kb-reset');
          incoming.classList.add('kb-play');
        });
      });
    });

    heroCarousel.addEventListener('slid.bs.carousel', function () {
      heroCarousel.querySelectorAll('.carousel-item:not(.active) .hero-slide').forEach(slide => {
        slide.classList.remove('kb-play', 'kb-reset');
      });
    });
  }

  /* ---- Scroll To Top button ---- */
  const scrollBtn = document.createElement('button');
  scrollBtn.id = 'scrollTop';
  scrollBtn.innerHTML = '<i class="bi bi-arrow-up"></i>';
  scrollBtn.title = 'Back to top';
  document.body.appendChild(scrollBtn);

  window.addEventListener('scroll', () => {
    scrollBtn.classList.toggle('show', window.scrollY > 400);
  });
  scrollBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---- Animate section entries ---- */
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        setTimeout(() => { entry.target.style.transition = ''; }, 600);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll(
    '.feature-card, .product-card, .project-card, .blog-card, .solution-card, .stat-item, .video-thumb-card'
  ).forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    const existing = el.style.transition;
    el.style.transition = existing
      ? existing + ', opacity 0.55s ease, transform 0.55s ease'
      : 'opacity 0.55s ease, transform 0.55s ease';
    observer.observe(el);
  });

  /* ---- Counter animation ---- */
  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-target')) || 0;
    const duration = 2000;
    const step = Math.ceil(target / (duration / 16));
    let current = 0;
    const timer = setInterval(() => {
      current += step;
      if (current >= target) { current = target; clearInterval(timer); }
      el.textContent = current.toLocaleString() + '+';
    }, 16);
  }
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { animateCounter(entry.target); counterObserver.unobserve(entry.target); }
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('.counter').forEach(el => counterObserver.observe(el));

  /* ---- Active nav link on scroll ---- */
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(sec => { if (window.scrollY >= sec.offsetTop - 100) current = sec.id; });
    navLinks.forEach(link => {
      link.classList.remove('active-section');
      if (link.getAttribute('href') === '#' + current) link.classList.add('active-section');
    });
  });

  /* ---- Smooth close mobile nav on link click ---- */
  document.querySelectorAll('.navbar-nav .nav-link').forEach(link => {
    link.addEventListener('click', () => {
      const navMenu = document.getElementById('navMenu');
      if (navMenu && navMenu.classList.contains('show')) {
        document.querySelector('.navbar-toggler').click();
      }
    });
  });

  /* ========== MEGA MENU LOGIC ========== */
  const megaTriggers = document.querySelectorAll('[data-mega]');
  const overlay = document.getElementById('megaOverlay');
  let activeMega = null;
  let closeTimer = null;

  function getMegaTop() {
    // Dynamically calculate mega menu top based on pill wrapper
    const wrapper = document.getElementById('navPillWrapper');
    const navEl = document.getElementById('mainNav');
    if (wrapper && navEl) {
      const wrapperRect = wrapper.getBoundingClientRect();
      const navRect = navEl.getBoundingClientRect();
      return navRect.bottom + 8;
    }
    return 96;
  }

  function openMega(menuId, trigger) {
    clearTimeout(closeTimer);
    if (activeMega && activeMega.menu.id === menuId) return;
    closeMegaImmediate();
    const menu = document.getElementById(menuId);
    if (!menu) return;

    // Position just below the pill
    if (window.innerWidth >= 992) {
      menu.style.top = getMegaTop() + 'px';
    }

    menu.classList.add('active');
    trigger.classList.add('mega-open');
    if (overlay) overlay.classList.add('active');
    activeMega = { menu, trigger };
  }

  function closeMegaImmediate() {
    if (activeMega) {
      activeMega.menu.classList.remove('active');
      activeMega.trigger.classList.remove('mega-open');
      activeMega = null;
    }
    if (overlay) overlay.classList.remove('active');
  }

  function scheduledClose() {
    closeTimer = setTimeout(closeMegaImmediate, 100);
  }

  megaTriggers.forEach(trigger => {
    trigger.addEventListener('click', function (e) {
      e.preventDefault();
      const menuId = this.getAttribute('data-mega');
      if (activeMega && activeMega.menu.id === menuId) {
        closeMegaImmediate();
      } else {
        openMega(menuId, this);
      }
    });

    trigger.addEventListener('mouseenter', function () {
      if (window.innerWidth >= 992) {
        openMega(this.getAttribute('data-mega'), this);
      }
    });

    trigger.parentElement.addEventListener('mouseleave', function (e) {
      if (window.innerWidth >= 992) {
        const menuId = trigger.getAttribute('data-mega');
        const menu = document.getElementById(menuId);
        if (menu && menu.contains(e.relatedTarget)) return;
        scheduledClose();
      }
    });
    trigger.parentElement.addEventListener('mouseenter', function () {
      clearTimeout(closeTimer);
    });
  });

  document.querySelectorAll('.mega-menu').forEach(menu => {
    menu.addEventListener('mouseenter', () => clearTimeout(closeTimer));
    menu.addEventListener('mouseleave', function (e) {
      if (window.innerWidth >= 992) {
        const triggers = document.querySelectorAll('[data-mega="' + this.id + '"]');
        let overTrigger = false;
        triggers.forEach(t => { if (t.contains(e.relatedTarget) || t === e.relatedTarget) overTrigger = true; });
        if (!overTrigger) scheduledClose();
      }
    });
  });

  if (overlay) overlay.addEventListener('click', closeMegaImmediate);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMegaImmediate(); });
  window.addEventListener('scroll', () => { if (activeMega) closeMegaImmediate(); }, { passive: true });

});


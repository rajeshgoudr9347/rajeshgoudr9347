/* =========================================================
   RAJESH GOUD — INTERACTIVE PORTFOLIO SCRIPT
   Lightweight, smooth 60fps interactions & subtle HUD effects
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  /* -------------------------------------------------------
     0. Cinematic BGMI Video Loading Screen (clip-1.mp4)
        Uses clip-1.mp4 (native 554x308 16:9 widescreen ratio)
        with smooth guaranteed 0% -> 100% progress animation.
  ------------------------------------------------------- */
  const preloader = document.getElementById('preloader');
  const preloaderVideo = document.getElementById('preloaderVideo');
  const preloaderBar = document.getElementById('preloaderBar');
  const preloaderPct = document.getElementById('preloaderPct');
  const preloaderStatus = document.getElementById('preloaderStatus');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (preloader) {
    let introSeen = false;
    try {
      introSeen = sessionStorage.getItem('rg_intro_seen_v2') === '1';
    } catch {}

    if (introSeen || document.documentElement.classList.contains('skip-preloader')) {
      preloader.remove();
      document.body.classList.remove('is-loading');
    } else {
      try {
        sessionStorage.setItem('rg_intro_seen_v2', '1');
      } catch {}
      document.body.classList.add('is-loading');

      const statusSteps = [
        { pct: 0, text: 'INITIALIZING DROP SEQUENCE' },
        { pct: 32, text: 'SYNCHRONIZING VISUALS' },
        { pct: 68, text: 'ENTERING BATTLEGROUNDS' },
        { pct: 94, text: 'READY TO DROP' }
      ];

      let finished = false;
      let rafId = null;
      const duration = 4000; // 4-second synchronized clip-1.mp4 + backdrop intro
      const startTime = performance.now();

      const revealHeroSynced = () => {
        document.querySelectorAll('#home .reveal').forEach((el) => {
          el.classList.add('is-visible');
        });
      };

      const finishPreloader = () => {
        if (finished) return;
        finished = true;
        if (rafId) cancelAnimationFrame(rafId);
        if (preloaderBar) preloaderBar.style.width = '100%';
        if (preloaderPct) preloaderPct.textContent = '100%';
        if (preloaderStatus) preloaderStatus.textContent = 'READY TO DROP';

        setTimeout(() => {
          revealHeroSynced();
          preloader.classList.add('is-done');
          document.body.classList.remove('is-loading');
          if (preloaderVideo) {
            try { preloaderVideo.pause(); } catch {}
          }
          setTimeout(() => preloader.remove(), 650);
        }, 80);
      };

      const tick = (now) => {
        if (finished) return;
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        const eased = progress < 0.5
          ? 2 * progress * progress
          : 1 - Math.pow(-2 * progress + 2, 2) / 2;
        const pct = Math.round(eased * 100);

        if (preloaderBar) preloaderBar.style.width = `${pct}%`;
        if (preloaderPct) preloaderPct.textContent = `${pct}%`;

        const step = [...statusSteps].reverse().find((s) => pct >= s.pct);
        if (step && preloaderStatus) preloaderStatus.textContent = step.text;

        if (progress >= 1) {
          finishPreloader();
          return;
        }
        rafId = requestAnimationFrame(tick);
      };

      if (preloaderVideo) {
        const showVideo = () => preloaderVideo.classList.add('is-playing');
        preloaderVideo.addEventListener('playing', showVideo, { once: true });
        preloaderVideo.addEventListener('canplay', showVideo, { once: true });
        preloaderVideo.currentTime = 0;
        preloaderVideo.play().then(showVideo).catch(() => {
          // Graceful fallback: crisp battle-royale-drop.jpg continues animating seamlessly
        });
      }

      rafId = requestAnimationFrame(tick);
    }
  }

  const header = document.getElementById('siteHeader');
  const scrollProgress = document.getElementById('scrollProgress');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  const navItems = document.querySelectorAll('.nav-link[href^="#"]');
  const sections = document.querySelectorAll('main section[id]');
  const yearNow = document.getElementById('yearNow');

  if (yearNow) {
    yearNow.textContent = new Date().getFullYear();
  }

  /* -------------------------------------------------------
     1. Sticky Header, Scroll Progress & Active Section Spy
  ------------------------------------------------------- */
  const handleScroll = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min((scrollTop / docHeight) * 100, 100) : 0;

    if (scrollProgress) scrollProgress.style.width = `${pct}%`;
    if (header) header.classList.toggle('scrolled', scrollTop > 28);

    // Highlight active section in navigation
    let currentId = 'home';
    const offset = scrollTop + 180;
    sections.forEach((sec) => {
      if (offset >= sec.offsetTop) {
        currentId = sec.id;
      }
    });

    navItems.forEach((link) => {
      const target = link.getAttribute('href').slice(1);
      link.classList.toggle('active', target === currentId);
    });
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  /* -------------------------------------------------------
     2. Mobile Navigation Drawer
  ------------------------------------------------------- */
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.classList.toggle('open', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navItems.forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('click', (e) => {
      if (!navLinks.contains(e.target) && !navToggle.contains(e.target)) {
        navLinks.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* -------------------------------------------------------
     3. Reveal on Scroll + Animated Counters
  ------------------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal');

  const animateCounter = (el) => {
    if (el.dataset.animated === 'true') return;
    el.dataset.animated = 'true';
    const target = Number(el.dataset.count || 0);
    if (prefersReduced || target === 0) {
      el.textContent = String(target);
      return;
    }
    const duration = 1100;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  if ('IntersectionObserver' in window && !prefersReduced) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            entry.target.querySelectorAll('[data-count]').forEach(animateCounter);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => {
      el.classList.add('is-visible');
      el.querySelectorAll('[data-count]').forEach(animateCounter);
    });
  }

  /* -------------------------------------------------------
     4. Skills Category Filter
  ------------------------------------------------------- */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const skillCards = document.querySelectorAll('.skill-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const category = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });

      skillCards.forEach((card) => {
        const matches = category === 'all' || card.dataset.category === category;
        card.classList.toggle('hidden', !matches);
        if (matches) {
          card.classList.add('is-visible');
        }
      });
    });
  });

  /* -------------------------------------------------------
     5. Toast Helper & One-Click Email Copy
  ------------------------------------------------------- */
  const toast = document.getElementById('toast');
  let toastTimer;

  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  };

  const copyBtn = document.getElementById('copyEmailBtn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.dataset.email || 'goudr9347@gmail.com';
      try {
        await navigator.clipboard.writeText(email);
        copyBtn.textContent = 'Copied';
        showToast(`Copied ${email}`);
        setTimeout(() => (copyBtn.textContent = 'Copy'), 1800);
      } catch {
        showToast(`Email: ${email}`);
      }
    });
  }

  /* -------------------------------------------------------
     6. Direct Mailto Contact Form
  ------------------------------------------------------- */
  const contactForm = document.getElementById('contactForm');
  const formFeedback = document.getElementById('formFeedback');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('senderName').value.trim();
      const email = document.getElementById('senderEmail').value.trim();
      const subject = document.getElementById('senderSubject').value.trim();
      const message = document.getElementById('senderMessage').value.trim();

      if (!name || !email || !subject || !message) {
        if (formFeedback) formFeedback.textContent = 'Please complete all fields before launching your message.';
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        if (formFeedback) formFeedback.textContent = 'Please enter a valid email address.';
        return;
      }

      const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
      const mailto = `mailto:goudr9347@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

      if (formFeedback) {
        formFeedback.textContent = 'Opening your email client with the prepared message...';
      }
      showToast('Launching email dispatch...');
      window.location.href = mailto;
    });
  }

  /* -------------------------------------------------------
     7. Lightweight Ambient Floating Golden Ember Particles
        HiDPI / 4K Retina-aware Canvas Scaling
  ------------------------------------------------------- */
  const canvas = document.getElementById('ambientCanvas');
  if (canvas && !prefersReduced) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let dpr = 1;
    const count = window.innerWidth < 768 ? 24 : 44;
    const particles = [];

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const initParticles = () => {
      particles.length = 0;
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: Math.random() * 1.6 + 0.5,
          vx: (Math.random() - 0.5) * 0.25,
          vy: -(Math.random() * 0.28 + 0.08),
          alpha: Math.random() * 0.45 + 0.12,
          gold: Math.random() > 0.35
        });
      }
    };

    let rafId;
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.gold
          ? `rgba(245, 185, 66, ${p.alpha})`
          : `rgba(203, 213, 225, ${p.alpha * 0.65})`;
        ctx.fill();
      }
      rafId = requestAnimationFrame(draw);
    };

    resize();
    initParticles();
    draw();

    window.addEventListener('resize', () => {
      resize();
      initParticles();
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
      } else {
        draw();
      }
    });
  }
});

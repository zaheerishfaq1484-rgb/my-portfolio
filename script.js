(() => {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Loader ---------- */
  window.addEventListener('load', () => {
    const loader = $('#loader');
    setTimeout(() => loader && loader.classList.add('hidden'), 400);
  });

  /* ---------- Footer year ---------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Theme toggle ---------- */
  const root = document.documentElement;
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme) root.setAttribute('data-theme', savedTheme);

  $('#themeToggle')?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  });

  /* ---------- Mobile nav ---------- */
  const navToggle = $('#navToggle');
  const navLinks = $('#navLinks');
  navToggle?.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    navToggle.classList.toggle('active', open);
    navToggle.setAttribute('aria-expanded', String(open));
  });
  $$('.nav-link').forEach(link => link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle?.classList.remove('active');
    navToggle?.setAttribute('aria-expanded', 'false');
  }));

  /* ---------- Navbar scrolled state, scroll progress, back-to-top ---------- */
  const navbar = $('#navbar');
  const progress = $('#scrollProgress');
  const backToTop = $('#backToTop');

  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    navbar?.classList.toggle('scrolled', y > 20);
    if (progress) {
      const pct = max > 0 ? (y / max) * 100 : 0;
      progress.style.width = pct + '%';
      progress.setAttribute('aria-valuenow', Math.round(pct));
    }
    backToTop?.classList.toggle('visible', y > 400);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  backToTop?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  /* ---------- Active nav link by section ---------- */
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;
      $$('.nav-link').forEach(l => {
        const active = l.dataset.section === id;
        l.classList.toggle('active-link', active);
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(sec => sectionObserver.observe(sec));

  /* ---------- Reveal on scroll ---------- */
  const countUp = el => {
    const target = Number(el.dataset.count) || 0;
    if (reduceMotion) { el.textContent = target; return; }
    const duration = 1200;
    const start = performance.now();
    const step = now => {
      const t = Math.min((now - start) / duration, 1);
      el.textContent = Math.floor(target * (1 - Math.pow(1 - t, 3)));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const fillSkill = bar => {
    bar.style.width = (Number(bar.dataset.level) || 0) + '%';
  };

  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add('is-visible');

      el.querySelectorAll('.stat-number[data-count]').forEach(countUp);
      el.querySelectorAll('.skill-bar-fill[data-level]').forEach(fillSkill);
      if (el.classList.contains('skill-bar-fill')) fillSkill(el);
      if (el.classList.contains('stat-number')) countUp(el);

      obs.unobserve(el);
    });
  }, { threshold: 0.15 });

  $$('[data-reveal], .skill-category, .stat-item').forEach(el => revealObserver.observe(el));

  // Skill bars and stat counters live inside revealed containers, so also catch them directly.
  $$('.skill-bar-fill[data-level], .stat-number[data-count]').forEach(el => {
    const parent = el.closest('[data-reveal], .skill-category, .stat-item') || el;
    if (!parent.matches('[data-reveal], .skill-category, .stat-item')) return;
    revealObserver.observe(parent);
  });

  /* ---------- Typing effect in hero ---------- */
  const typingEl = $('#typingText');
  if (typingEl && !reduceMotion) {
    const words = ['Python apps', 'web applications', 'clean software', 'AI tools'];
    let w = 0, c = 0, deleting = false;
    const tick = () => {
      const word = words[w];
      typingEl.textContent = deleting ? word.slice(0, --c) : word.slice(0, ++c);
      let delay = deleting ? 50 : 100;
      if (!deleting && c === word.length) { delay = 1600; deleting = true; }
      else if (deleting && c === 0) { deleting = false; w = (w + 1) % words.length; delay = 300; }
      setTimeout(tick, delay);
    };
    tick();
  } else if (typingEl) {
    typingEl.textContent = 'Python apps';
  }

  /* ---------- Project filter ---------- */
  const filterBtns = $$('.filter-btn');
  const projectCards = $$('.project-card');
  filterBtns.forEach(btn => btn.addEventListener('click', () => {
    const f = btn.dataset.filter;
    filterBtns.forEach(b => {
      const on = b === btn;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', String(on));
    });
    projectCards.forEach(card => {
      const cats = card.dataset.category.split(' ');
      card.style.display = (f === 'all' || cats.includes(f)) ? '' : 'none';
    });
  }));

  /* ---------- Ripple effect ---------- */
  $$('.ripple').forEach(btn => btn.addEventListener('click', e => {
    const r = btn.getBoundingClientRect();
    const span = document.createElement('span');
    span.className = 'ripple-wave';
    const size = Math.max(r.width, r.height);
    span.style.width = span.style.height = size + 'px';
    span.style.left = (e.clientX - r.left - size / 2) + 'px';
    span.style.top = (e.clientY - r.top - size / 2) + 'px';
    btn.appendChild(span);
    span.addEventListener('animationend', () => span.remove());
  }));

  /* ---------- Custom cursor (fine pointers only) ---------- */
  if (window.matchMedia('(pointer: fine)').matches && !reduceMotion) {
    const dot = $('#cursorDot');
    const ring = $('#cursorRing');
    let mx = 0, my = 0, rx = 0, ry = 0;
    window.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      if (dot) dot.style.transform = `translate(${mx}px, ${my}px)`;
    });
    const loop = () => {
      rx += (mx - rx) * 0.2;
      ry += (my - ry) * 0.2;
      if (ring) ring.style.transform = `translate(${rx}px, ${ry}px)`;
      requestAnimationFrame(loop);
    };
    loop();
    $$('[data-cursor="hover"]').forEach(el => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });
  } else {
    $('#cursorDot')?.remove();
    $('#cursorRing')?.remove();
  }

  /* ---------- Particle background ---------- */
  const canvas = $('#particleCanvas');
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const count = Math.min(70, Math.floor(window.innerWidth / 22));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 1.6 + 0.5
      }));
    };
    resize();
    window.addEventListener('resize', resize);

    const color = () => getComputedStyle(root).getPropertyValue('--particle-color').trim() || 'rgba(120,160,255,0.6)';

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = color();
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
      requestAnimationFrame(draw);
    };
    draw();
  } else if (canvas) {
    canvas.remove();
  }

  /* ---------- Contact form (FormSubmit AJAX) ---------- */
  const form = $('#contactForm');
  const formSuccess = $('#formSuccess');
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const setError = (id, msg) => {
    const el = $('#' + id);
    if (el) el.textContent = msg;
  };

  if (form) {
    const fields = {
      name: $('#name'),
      email: $('#email'),
      subject: $('#subject'),
      message: $('#message')
    };

    // Keep Reply-To pointing at the sender so replies from Gmail go to them.
    fields.email.addEventListener('input', () => {
      $('#replyTo').value = fields.email.value.trim();
    });

    form.addEventListener('submit', async e => {
      e.preventDefault();
      formSuccess.textContent = '';
      ['nameError', 'emailError', 'subjectError', 'messageError'].forEach(id => setError(id, ''));

      let valid = true;
      if (!fields.name.value.trim()) { setError('nameError', 'Please enter your name.'); valid = false; }
      if (!emailRe.test(fields.email.value.trim())) { setError('emailError', 'Please enter a valid email.'); valid = false; }
      if (!fields.subject.value.trim()) { setError('subjectError', 'Please enter a subject.'); valid = false; }
      if (fields.message.value.trim().length < 10) { setError('messageError', 'Message should be at least 10 characters.'); valid = false; }
      if (!valid) return;

      const btn = form.querySelector('button[type="submit"]');
      const originalText = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Sending...';

      try {
        const res = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' }
        });
        const data = await res.json().catch(() => ({}));

        if (res.ok && data.success !== false) {
          formSuccess.textContent = 'Thanks! Your message has been sent.';
          form.reset();
          $('#replyTo').value = '';
        } else {
          formSuccess.textContent = 'Something went wrong. Please email me directly at zaheerishfaq1484@gmail.com.';
        }
      } catch (err) {
        formSuccess.textContent = 'Network error. Please try again or email me directly.';
      } finally {
        btn.disabled = false;
        btn.textContent = originalText;
      }
    });
  }
})();
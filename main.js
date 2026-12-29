
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- 1. Monday countdown badge ---------------- */
  var daysEl = document.getElementById('monday-days');
  var textEl = document.getElementById('monday-text');
  function updateMondayCountdown() {
    if (!daysEl || !textEl) return;
    var today = new Date().getDay(); // 0=Sun, 1=Mon, ... 6=Sat
    var untilMonday = today === 1 ? 0 : (8 - today) % 7;
    daysEl.textContent = String(untilMonday);
    if (untilMonday === 0) {
      textEl.textContent = 'Happy Monday!';
    } else if (untilMonday === 1) {
      textEl.textContent = '1 day until Monday';
    } else {
      textEl.textContent = untilMonday + ' days until Monday';
    }
  }
  updateMondayCountdown();
  setInterval(updateMondayCountdown, 60000);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) updateMondayCountdown();
  });

  /* ---------------- 2. Cycling hero headline ---------------- */
  var words = Array.prototype.slice.call(document.querySelectorAll('.hero__word'));
  if (words.length > 1 && !reduceMotion) {
    var wordIndex = 0;
    setInterval(function () {
      var current = words[wordIndex];
      wordIndex = (wordIndex + 1) % words.length;
      var next = words[wordIndex];

      current.classList.remove('is-active');
      current.classList.add('is-leaving');
      next.classList.remove('is-leaving');
      next.classList.add('is-active');

      setTimeout(function () {
        current.classList.remove('is-leaving');
      }, 650);
    }, 2600);
  }

  /* ---------------- 3. Custom cursor + lerp trail ---------------- */
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var cursor = document.getElementById('cursor');
  var trail = document.getElementById('cursor-trail');

  if (finePointer && !reduceMotion && cursor && trail) {
    document.body.classList.add('has-cursor');
    var mx = window.innerWidth / 2;
    var my = window.innerHeight / 2;
    var tx = mx;
    var ty = my;

    document.addEventListener('mousemove', function (e) {
      mx = e.clientX;
      my = e.clientY;
      cursor.style.left = mx + 'px';
      cursor.style.top = my + 'px';
    }, { passive: true });

    (function animateTrail() {
      tx += (mx - tx) * 0.16;
      ty += (my - ty) * 0.16;
      trail.style.left = tx + 'px';
      trail.style.top = ty + 'px';
      requestAnimationFrame(animateTrail);
    })();

    document.addEventListener('mouseover', function (e) {
      var viewTarget = e.target.closest('[data-cursor]');
      var linkTarget = e.target.closest('a, button, summary, input');
      cursor.classList.toggle('is-view', Boolean(viewTarget));
      cursor.classList.toggle('is-link', Boolean(!viewTarget && linkTarget));
    });
  }

  /* ---------------- 4. Right-edge blob navigation ---------------- */
  var blobNav = document.getElementById('blob-nav');
  var navToggle = document.getElementById('nav-toggle');
  var navDrawer = document.getElementById('nav-drawer');

  function setMenu(open) {
    if (!blobNav) return;
    blobNav.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (navToggle) {
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    }
    if (navDrawer) navDrawer.setAttribute('aria-hidden', String(!open));
  }

  if (navToggle && blobNav) {
    navToggle.addEventListener('click', function () {
      setMenu(!blobNav.classList.contains('is-open'));
    });
    if (navDrawer) {
      navDrawer.addEventListener('click', function (e) {
        if (e.target.closest('a')) setMenu(false);
      });
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
    });
  }

  /* ---------------- 5. Scroll reveals ---------------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  if ('IntersectionObserver' in window && !reduceMotion) {
    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        revealObs.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });
    revealEls.forEach(function (el) { revealObs.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------------- 6. Project category filters ---------------- */
  var filters = Array.prototype.slice.call(document.querySelectorAll('.filter'));
  var projects = Array.prototype.slice.call(document.querySelectorAll('.project'));
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var cat = btn.getAttribute('data-filter');
      filters.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      projects.forEach(function (project) {
        var show = cat === 'all' || project.getAttribute('data-cat') === cat;
        project.classList.toggle('is-hidden', !show);
        if (show) project.classList.add('is-in');
      });
    });
  });

  /* ---------------- 7. Project notes (one open at a time) ---------------- */
  var notes = Array.prototype.slice.call(document.querySelectorAll('.project__more'));
  notes.forEach(function (details) {
    details.addEventListener('toggle', function () {
      if (!details.open) return;
      notes.forEach(function (other) {
        if (other !== details) other.open = false;
      });
    });
  });

  /* ---------------- 8. Gentle scroll parallax on project art ---------------- */
  var media = Array.prototype.slice.call(document.querySelectorAll('.project__canvas svg'));
  if (media.length && !reduceMotion) {
    var ticking = false;
    var drift = function () {
      ticking = false;
      var vh = window.innerHeight;
      media.forEach(function (svg) {
        var card = svg.closest('.project');
        if (card && card.classList.contains('is-hidden')) return;
        var rect = svg.getBoundingClientRect();
        if (rect.bottom < -100 || rect.top > vh + 100) return;
        var mid = rect.top + rect.height / 2;
        var offset = (mid - vh / 2) / vh;
        svg.style.transform = 'translateY(' + (offset * -14).toFixed(1) + 'px)';
      });
    };
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(drift);
    }, { passive: true });
    drift();
  }

  /* ---------------- 8b. Hello Monday project image click animation ---------------- */
  var projectMediaLinks = Array.prototype.slice.call(document.querySelectorAll('.project__media'));
  projectMediaLinks.forEach(function (link) {
    link.addEventListener('click', function (e) {
      if (reduceMotion || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var href = link.getAttribute('href');
      if (!href) return;
      e.preventDefault();

      var rect = link.getBoundingClientRect();
      var canvas = link.querySelector('.project__canvas');
      var bg = canvas ? window.getComputedStyle(canvas).backgroundColor : '#f6f5f3';
      var card = link.closest('.project');
      var titleEl = card ? card.querySelector('.project__title') : null;
      var titleText = titleEl ? titleEl.textContent.trim() : '';

      var overlay = document.createElement('div');
      overlay.className = 'project-transition';
      overlay.style.backgroundColor = bg;
      overlay.style.top = rect.top + 'px';
      overlay.style.left = rect.left + 'px';
      overlay.style.width = rect.width + 'px';
      overlay.style.height = rect.height + 'px';

      var label = document.createElement('span');
      label.className = 'project-transition__title';
      label.textContent = titleText;
      overlay.appendChild(label);
      document.body.appendChild(overlay);

      // Force layout before expanding full-screen
      overlay.getBoundingClientRect();
      overlay.classList.add('is-expanded');

      setTimeout(function () {
        window.open(href, '_blank', 'noopener');
        overlay.classList.add('is-fading');
        setTimeout(function () {
          if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
        }, 320);
      }, 420);
    });
  });

  /* ---------------- 9. Year, copy email & mailto form ---------------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  var copyBtn = document.getElementById('copy-email');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var email = copyBtn.getAttribute('data-email');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(function () {
          copyBtn.textContent = 'Copied!';
          setTimeout(function () { copyBtn.textContent = 'Copy email'; }, 1800);
        });
      }
    });
  }

  var form = document.getElementById('contact-form');
  var formStatus = document.getElementById('form-status');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.elements.name.value.trim();
      var email = form.elements.email.value.trim();
      var msg = form.elements.message.value.trim();

      var gmailUrl = 'https://mail.google.com/mail/?view=cm&fs=1&to=suryatejareddy195@gmail.com';
      var params = [];
      if (name) {
        params.push('su=' + encodeURIComponent('Portfolio Inquiry from ' + name));
      } else {
        params.push('su=' + encodeURIComponent('Portfolio Inquiry'));
      }
      if (name || email || msg) {
        var bodyParts = [];
        if (name) bodyParts.push('Name: ' + name);
        if (email) bodyParts.push('Email: ' + email);
        if (msg) bodyParts.push('', msg);
        params.push('body=' + encodeURIComponent(bodyParts.join('\n')));
      }

      if (formStatus) {
        formStatus.textContent = 'Opening Gmail compose in a new tab...';
        formStatus.className = 'footer__form-status is-ok';
      }
      window.open(gmailUrl + '&' + params.join('&'), '_blank', 'noopener');
    });
  }
})();

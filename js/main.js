/* ==========================================================================
   Prof. Dr. Rajesh Kulkarni — Shared Site Interactivity
   ========================================================================== */

(function () {
  'use strict';

  /* 1. Responsive Mobile Navigation Menu */
  const toggleBtn = document.querySelector('[data-nav-toggle]');
  const mobileMenu = document.querySelector('[data-mobile-menu]');

  function setMenuOpen(open) {
    if (!toggleBtn || !mobileMenu) return;
    toggleBtn.setAttribute('aria-expanded', String(open));
    mobileMenu.classList.toggle('is-open', open);
    mobileMenu.hidden = !open;
  }

  if (toggleBtn && mobileMenu) {
    mobileMenu.hidden = true;
    toggleBtn.addEventListener('click', () => {
      const expanded = toggleBtn.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!expanded);
    });

    // Close menu on link click
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && toggleBtn.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        toggleBtn.focus();
      }
    });

    // Close if resized to desktop width
    const mq = window.matchMedia('(min-width: 981px)');
    const handleMq = (e) => { if (e.matches) setMenuOpen(false); };
    if (mq.addEventListener) {
      mq.addEventListener('change', handleMq);
    } else if (mq.addListener) {
      mq.addListener(handleMq);
    }
  }

  /* 2. Progressive Scroll Reveal */
  const revealItems = document.querySelectorAll('.reveal');
  if (revealItems.length) {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
      revealItems.forEach((el) => el.classList.add('is-visible'));
    } else {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
      );
      revealItems.forEach((el) => observer.observe(el));
    }
  }

  /* 3. Publications Search, Type Filter & Year Filter (research.html) */
  const pubList = document.querySelector('[data-pub-list]');
  if (pubList) {
    const items = Array.from(pubList.querySelectorAll('.pub-item'));
    const searchInput = document.querySelector('[data-pub-search]');
    const yearSelect = document.querySelector('[data-pub-year]');
    const tabs = Array.from(document.querySelectorAll('[data-pub-filter]'));
    const countEl = document.querySelector('[data-pub-count]');
    const emptyEl = document.querySelector('[data-pub-empty]');

    let activeType = 'all';

    function applyFilters() {
      const query = (searchInput ? searchInput.value : '').trim().toLowerCase();
      const year = yearSelect ? yearSelect.value : 'all';
      let visible = 0;

      items.forEach((item) => {
        const type = item.getAttribute('data-type') || '';
        const itemYear = item.getAttribute('data-year') || '';
        const haystack = item.textContent.toLowerCase();

        const matchesType = activeType === 'all' || type === activeType;
        const matchesYear = year === 'all' || itemYear === year;
        const matchesQuery = !query || haystack.includes(query);

        const show = matchesType && matchesYear && matchesQuery;
        item.hidden = !show;
        if (show) visible += 1;
      });

      if (countEl) {
        countEl.textContent = `Showing ${visible} of ${items.length} selected records`;
      }
      if (emptyEl) {
        emptyEl.hidden = visible > 0;
      }
    }

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        activeType = tab.getAttribute('data-pub-filter') || 'all';
        tabs.forEach((t) => {
          const isActive = t === tab;
          t.classList.toggle('is-active', isActive);
          t.setAttribute('aria-pressed', String(isActive));
        });
        applyFilters();
      });
    });

    if (searchInput) searchInput.addEventListener('input', applyFilters);
    if (yearSelect) yearSelect.addEventListener('change', applyFilters);
    applyFilters();
  }

  /* 4. BibTeX Citation Modal */
  const modalBackdrop = document.querySelector('[data-bibtex-modal]');
  const modalCode = document.querySelector('[data-bibtex-code]');
  const modalCopyBtn = document.querySelector('[data-bibtex-copy]');
  const modalCloseBtns = document.querySelectorAll('[data-modal-close]');
  let lastFocusedEl = null;

  function openBibtexModal(text) {
    if (!modalBackdrop || !modalCode) return;
    lastFocusedEl = document.activeElement;
    modalCode.textContent = text;
    modalBackdrop.classList.add('is-open');
    modalBackdrop.removeAttribute('aria-hidden');
    if (modalCopyBtn) {
      modalCopyBtn.textContent = 'Copy BibTeX';
      modalCopyBtn.focus();
    }
  }

  function closeBibtexModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove('is-open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-bibtex]');
    if (btn) {
      openBibtexModal(btn.getAttribute('data-bibtex') || '');
    }
  });

  modalCloseBtns.forEach((btn) => btn.addEventListener('click', closeBibtexModal));
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeBibtexModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modalBackdrop.classList.contains('is-open')) {
        closeBibtexModal();
      }
    });
  }

  if (modalCopyBtn && modalCode) {
    modalCopyBtn.addEventListener('click', () => {
      const text = modalCode.textContent || '';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
          modalCopyBtn.textContent = 'Copied ✓';
          setTimeout(() => { modalCopyBtn.textContent = 'Copy BibTeX'; }, 2200);
        });
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        modalCopyBtn.textContent = 'Copied ✓';
        setTimeout(() => { modalCopyBtn.textContent = 'Copy BibTeX'; }, 2200);
      }
    });
  }

  /* 5. Accordion FAQ (contact.html) */
  document.querySelectorAll('.accordion__trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      const panelId = trigger.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      trigger.setAttribute('aria-expanded', String(!expanded));
      if (panel) {
        panel.classList.toggle('is-open', !expanded);
      }
    });
  });

  /* 6. Contact Form Validation & Feedback (contact.html) */
  const contactForm = document.querySelector('[data-contact-form]');
  if (contactForm) {
    const statusBox = contactForm.querySelector('[data-form-status]');

    function setError(fieldName, message) {
      const input = contactForm.querySelector(`[name="${fieldName}"]`);
      const wrapper = input ? input.closest('.form-field') : null;
      const errEl = wrapper ? wrapper.querySelector('.field-error') : null;
      if (wrapper) wrapper.classList.toggle('has-error', Boolean(message));
      if (errEl) errEl.textContent = message || '';
    }

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (contactForm.name.value || '').trim();
      const email = (contactForm.email.value || '').trim();
      const category = (contactForm.category.value || '').trim();
      const message = (contactForm.message.value || '').trim();

      let valid = true;

      if (name.length < 2) {
        setError('name', 'Please enter your full name.');
        valid = false;
      } else {
        setError('name', '');
      }

      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!emailOk) {
        setError('email', 'Please provide a valid institutional or personal email address.');
        valid = false;
      } else {
        setError('email', '');
      }

      if (!category) {
        setError('category', 'Please select the purpose of your inquiry.');
        valid = false;
      } else {
        setError('category', '');
      }

      if (message.length < 20) {
        setError('message', 'Please include at least 20 characters describing your inquiry.');
        valid = false;
      } else {
        setError('message', '');
      }

      if (!valid) {
        if (statusBox) {
          statusBox.classList.remove('is-visible', 'form-status--success');
        }
        return;
      }

      if (statusBox) {
        const refId = 'DITE-CE-' + Math.floor(100000 + Math.random() * 900000);
        statusBox.innerHTML =
          `<strong>Thank you, ${escapeHtml(name)}.</strong> Your ${escapeHtml(category.toLowerCase())} inquiry has been recorded locally (demo mode, ref. <code>${refId}</code>). ` +
          `For actual academic correspondence, please write directly to <a href="mailto:r.kulkarni@ditepune.edu.in"><strong>r.kulkarni@ditepune.edu.in</strong></a>.`;
        statusBox.classList.add('is-visible', 'form-status--success');
        statusBox.setAttribute('role', 'status');
      }
      contactForm.reset();
    });
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* 7. Print CV Button */
  document.querySelectorAll('[data-print-page]').forEach((btn) => {
    btn.addEventListener('click', () => window.print());
  });

  /* 8. Dynamic Copyright Year */
  document.querySelectorAll('[data-current-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });
})();

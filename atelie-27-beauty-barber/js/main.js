/**
 * ATELIÊ 27 — BEAUTY & BARBER
 * Interações, links de WhatsApp, filtros, lightbox e acessibilidade.
 * Projeto demonstrativo desenvolvido pela Butterfly Creative Marketing.
 */

(() => {
  'use strict';

  /**
   * Configuração centralizada para fácil personalização em projetos reais.
   * Deixe `whatsappNumber` vazio no modelo demonstrativo para abrir o WhatsApp
   * com a mensagem pré-preenchida sem direcionar a um número real de terceiros.
   * Em produção, basta preencher no formato DDI+DDD+Número (ex.: '5511999999999').
   */
  const ATELIE_CONFIG = {
    whatsappNumber: '',
    messages: {
      geral:
        'Olá! Vim pelo site demonstrativo do Ateliê 27 — Beauty & Barber e gostaria de consultar horários disponíveis para agendamento.',
      beauty:
        'Olá! Vim pelo site demonstrativo do Ateliê 27 e gostaria de consultar disponibilidade e valores para serviços do Beauty Studio.',
      barber:
        'Olá! Vim pelo site demonstrativo do Ateliê 27 e gostaria de consultar disponibilidade e valores para serviços do Barber Studio.',
    },
  };

  function buildWhatsAppUrl(message) {
    const encoded = encodeURIComponent(message);
    if (ATELIE_CONFIG.whatsappNumber) {
      return `https://wa.me/${ATELIE_CONFIG.whatsappNumber}?text=${encoded}`;
    }
    return `https://api.whatsapp.com/send?text=${encoded}`;
  }

  /* ------------------------------------------------------------------------
     1. Links funcionais de WhatsApp (canais e serviços individuais)
     ------------------------------------------------------------------------ */
  function hydrateWhatsAppLinks() {
    document.querySelectorAll('[data-wa-channel]').forEach((el) => {
      const channel = el.getAttribute('data-wa-channel');
      const msg = ATELIE_CONFIG.messages[channel] || ATELIE_CONFIG.messages.geral;
      el.setAttribute('href', buildWhatsAppUrl(msg));
    });

    document.querySelectorAll('[data-wa-service]').forEach((el) => {
      const serviceName = el.getAttribute('data-wa-service');
      const msg = `Olá! Vim pelo site demonstrativo do Ateliê 27 e gostaria de consultar disponibilidade e valores para ${serviceName}.`;
      el.setAttribute('href', buildWhatsAppUrl(msg));
    });
  }

  /* ------------------------------------------------------------------------
     2. Header scroll state, floating WhatsApp & active section nav
     ------------------------------------------------------------------------ */
  function initHeaderAndScrollState() {
    const header = document.getElementById('site-header');
    const floatingWa = document.getElementById('floating-wa');
    const navLinks = Array.from(document.querySelectorAll('.main-nav__link'));
    const sections = navLinks
      .map((link) => document.querySelector(link.getAttribute('href')))
      .filter(Boolean);

    function onScroll() {
      const y = window.scrollY;
      if (header) {
        header.classList.toggle('is-scrolled', y > 36);
      }
      if (floatingWa) {
        floatingWa.classList.toggle('is-visible', y > 460);
      }
    }

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    if ('IntersectionObserver' in window && sections.length) {
      const sectionObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = `#${entry.target.id}`;
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === id);
            });
          });
        },
        {
          rootMargin: '-38% 0px -52% 0px',
          threshold: 0,
        }
      );

      sections.forEach((sec) => sectionObserver.observe(sec));
    }
  }

  /* ------------------------------------------------------------------------
     3. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  function initMobileDrawer() {
    const toggleBtn = document.getElementById('menu-toggle');
    const drawer = document.getElementById('mobile-drawer');
    const closeBtn = document.getElementById('drawer-close');
    if (!toggleBtn || !drawer) return;

    function openDrawer() {
      drawer.hidden = false;
      drawer.setAttribute('aria-hidden', 'false');
      toggleBtn.setAttribute('aria-expanded', 'true');
      document.body.classList.add('no-scroll');
      closeBtn?.focus();
    }

    function closeDrawer() {
      drawer.hidden = true;
      drawer.setAttribute('aria-hidden', 'true');
      toggleBtn.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('no-scroll');
      toggleBtn.focus();
    }

    toggleBtn.addEventListener('click', () => {
      if (drawer.hidden) openDrawer();
      else closeDrawer();
    });

    closeBtn?.addEventListener('click', closeDrawer);

    drawer.querySelectorAll('[data-close-drawer]').forEach((el) => {
      el.addEventListener('click', closeDrawer);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !drawer.hidden) {
        closeDrawer();
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Filtro de Categorias de Serviços (Todos / Beauty Studio / Barber Studio)
     ------------------------------------------------------------------------ */
  function initServiceTabs() {
    const tabButtons = Array.from(document.querySelectorAll('[data-service-filter]'));
    const groups = Array.from(document.querySelectorAll('[data-service-group]'));
    const divider = document.querySelector('[data-service-divider]');
    if (!tabButtons.length || !groups.length) return;

    function applyFilter(filter) {
      tabButtons.forEach((btn) => {
        const isActive = btn.getAttribute('data-service-filter') === filter;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-selected', String(isActive));
      });

      groups.forEach((group) => {
        const groupType = group.getAttribute('data-service-group');
        const visible = filter === 'all' || groupType === filter;
        group.hidden = !visible;
        if (visible) {
          group.querySelectorAll('[data-reveal]').forEach((card) => {
            card.classList.add('is-revealed');
          });
        }
      });

      if (divider) {
        divider.hidden = filter !== 'all';
      }
    }

    tabButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        applyFilter(btn.getAttribute('data-service-filter'));
      });
    });

    // Links no rodapé que direcionam direto para Beauty Studio ou Barber Studio
    document.querySelectorAll('[data-jump-service]').forEach((link) => {
      link.addEventListener('click', () => {
        const target = link.getAttribute('data-jump-service');
        applyFilter(target);
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Seção de Agendamento — Alternância Beauty Studio / Barber Studio
     ------------------------------------------------------------------------ */
  function initBookingSelector() {
    const primaryCta = document.getElementById('booking-primary-cta');
    const hint = document.getElementById('booking-selected-hint');
    const cards = Array.from(document.querySelectorAll('[data-booking-choice]'));
    const selectBtns = Array.from(document.querySelectorAll('[data-select-channel]'));
    if (!primaryCta || !cards.length) return;

    const labels = {
      beauty: 'Beauty Studio',
      barber: 'Barber Studio',
    };

    function selectChannel(channel) {
      cards.forEach((card) => {
        const isCurrent = card.getAttribute('data-booking-choice') === channel;
        card.classList.toggle('is-selected', isCurrent);
        const btn = card.querySelector('[data-select-channel]');
        if (btn) {
          btn.setAttribute('aria-pressed', String(isCurrent));
          btn.textContent = isCurrent ? 'Selecionado' : 'Selecionar';
        }
      });

      primaryCta.setAttribute('data-wa-channel', channel);
      primaryCta.setAttribute('href', buildWhatsAppUrl(ATELIE_CONFIG.messages[channel]));
      if (hint) {
        hint.textContent = `Mensagem pré-preenchida selecionada: ${labels[channel]}`;
      }
    }

    selectBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        selectChannel(btn.getAttribute('data-select-channel'));
      });
    });

    cards.forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('a')) return;
        selectChannel(card.getAttribute('data-booking-choice'));
      });
    });

    selectChannel('beauty');
  }

  /* ------------------------------------------------------------------------
     6. Galeria — Filtros e Lightbox Elegante
     ------------------------------------------------------------------------ */
  function initGalleryAndLightbox() {
    const filterBtns = Array.from(document.querySelectorAll('[data-gallery-filter]'));
    const items = Array.from(document.querySelectorAll('.gallery-item'));
    const lightbox = document.getElementById('lightbox');
    const lbImg = document.getElementById('lightbox-img');
    const lbCat = document.getElementById('lightbox-cat');
    const lbTitle = document.getElementById('lightbox-title');
    const lbCounter = document.getElementById('lightbox-counter');
    const lbClose = document.getElementById('lightbox-close');
    const lbPrev = document.getElementById('lightbox-prev');
    const lbNext = document.getElementById('lightbox-next');

    if (!items.length) return;

    let visibleItems = [...items];
    let currentIndex = 0;
    let lastFocused = null;
    let touchStartX = 0;

    // Filtros
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-gallery-filter');
        filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));

        items.forEach((item) => {
          const cat = item.getAttribute('data-gallery-category');
          const show = filter === 'all' || cat === filter;
          item.hidden = !show;
          if (show) item.classList.add('is-revealed');
        });

        visibleItems = items.filter((item) => !item.hidden);
      });
    });

    if (!lightbox || !lbImg) return;

    function renderLightbox(index) {
      if (!visibleItems.length) return;
      currentIndex = (index + visibleItems.length) % visibleItems.length;
      const item = visibleItems[currentIndex];
      const src = item.getAttribute('data-lightbox-src');
      const title = item.getAttribute('data-lightbox-title') || '';
      const cat = item.getAttribute('data-lightbox-category') || '';
      const imgAlt = item.querySelector('img')?.getAttribute('alt') || title;

      lbImg.src = src;
      lbImg.alt = imgAlt;
      if (lbTitle) lbTitle.textContent = title;
      if (lbCat) lbCat.textContent = cat;
      if (lbCounter) {
        const cur = String(currentIndex + 1).padStart(2, '0');
        const tot = String(visibleItems.length).padStart(2, '0');
        lbCounter.textContent = `${cur} / ${tot}`;
      }
    }

    function openLightbox(item) {
      visibleItems = items.filter((el) => !el.hidden);
      const idx = visibleItems.indexOf(item);
      if (idx === -1) return;
      lastFocused = document.activeElement;
      renderLightbox(idx);
      lightbox.hidden = false;
      document.body.classList.add('no-scroll');
      lbClose?.focus();
    }

    function closeLightbox() {
      lightbox.hidden = true;
      document.body.classList.remove('no-scroll');
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    }

    items.forEach((item) => {
      item.addEventListener('click', () => openLightbox(item));
    });

    lbClose?.addEventListener('click', closeLightbox);
    lbPrev?.addEventListener('click', () => renderLightbox(currentIndex - 1));
    lbNext?.addEventListener('click', () => renderLightbox(currentIndex + 1));

    lightbox.querySelectorAll('[data-lightbox-close]').forEach((el) => {
      el.addEventListener('click', closeLightbox);
    });

    document.addEventListener('keydown', (e) => {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') renderLightbox(currentIndex - 1);
      if (e.key === 'ArrowRight') renderLightbox(currentIndex + 1);
    });

    lightbox.addEventListener(
      'touchstart',
      (e) => {
        touchStartX = e.changedTouches[0].clientX;
      },
      { passive: true }
    );

    lightbox.addEventListener(
      'touchend',
      (e) => {
        const deltaX = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(deltaX) > 48) {
          if (deltaX > 0) renderLightbox(currentIndex - 1);
          else renderLightbox(currentIndex + 1);
        }
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     7. Menu Flutuante Discreto do WhatsApp
     ------------------------------------------------------------------------ */
  function initFloatingWhatsApp() {
    const trigger = document.getElementById('floating-wa-trigger');
    const menu = document.getElementById('floating-wa-menu');
    const wrap = document.getElementById('floating-wa');
    if (!trigger || !menu || !wrap) return;

    function toggleMenu(forceOpen) {
      const nextOpen = typeof forceOpen === 'boolean' ? forceOpen : menu.hidden;
      menu.hidden = !nextOpen;
      trigger.setAttribute('aria-expanded', String(nextOpen));
    }

    trigger.addEventListener('click', () => toggleMenu());

    document.addEventListener('click', (e) => {
      if (!menu.hidden && !wrap.contains(e.target)) {
        toggleMenu(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !menu.hidden) {
        toggleMenu(false);
        trigger.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. Scroll Reveal Suave
     ------------------------------------------------------------------------ */
  function initScrollReveal() {
    const elements = Array.from(document.querySelectorAll('[data-reveal]'));
    if (!elements.length) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const delay = Number(el.getAttribute('data-reveal-delay') || 0);
          if (delay > 0) {
            el.style.transitionDelay = `${delay}ms`;
          }
          el.classList.add('is-revealed');
          obs.unobserve(el);
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    elements.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    hydrateWhatsAppLinks();
    initHeaderAndScrollState();
    initMobileDrawer();
    initServiceTabs();
    initBookingSelector();
    initGalleryAndLightbox();
    initFloatingWhatsApp();
    initScrollReveal();
  });
})();

/* ==========================================================================
   ATELIER NOIR — Core Interactions & Progressive Enhancements
   Vanilla JavaScript | No external dependencies required
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Smooth Page Fade-In & Transition
     ------------------------------------------------------------------------ */
  function initPageTransitions() {
    requestAnimationFrame(() => {
      document.body.classList.add('page-ready');
    });

    if (prefersReducedMotion) return;

    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href]');
      if (!link) return;

      const href = link.getAttribute('href');
      if (
        !href ||
        href.startsWith('#') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:') ||
        href.startsWith('http://') ||
        href.startsWith('https://') ||
        link.target === '_blank' ||
        e.metaKey || e.ctrlKey || e.shiftKey || e.altKey
      ) {
        return;
      }

      // Skip same-page hash changes
      const targetUrl = new URL(link.href, window.location.href);
      if (targetUrl.pathname === window.location.pathname && targetUrl.search === window.location.search) {
        return;
      }

      e.preventDefault();
      document.body.classList.add('page-leaving');
      setTimeout(() => {
        window.location.href = link.href;
      }, 240);
    });

    window.addEventListener('pageshow', (e) => {
      if (e.persisted) {
        document.body.classList.remove('page-leaving');
        document.body.classList.add('page-ready');
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Sticky Header Scroll Behavior & Active Navigation State
     ------------------------------------------------------------------------ */
  function initHeader() {
    const header = document.querySelector('.site-header');
    if (!header) return;

    const onScroll = () => {
      if (window.scrollY > 48) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    // Set active nav state based on current filename
    const path = window.location.pathname.split('/').pop() || 'index.html';
    const currentKey = path === 'project-detail.html' ? 'projects.html' : path;

    document.querySelectorAll('.nav-primary a, .mobile-menu-list a').forEach((a) => {
      const linkFile = (a.getAttribute('href') || '').split('?')[0].split('#')[0];
      if (linkFile === currentKey || (currentKey === '' && linkFile === 'index.html')) {
        a.classList.add('active');
        a.setAttribute('aria-current', 'page');
      } else {
        a.classList.remove('active');
        a.removeAttribute('aria-current');
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  function initMobileMenu() {
    const toggle = document.querySelector('.menu-toggle');
    const menu = document.getElementById('mobileMenu');
    const header = document.querySelector('.site-header');
    if (!toggle || !menu) return;

    const label = toggle.querySelector('.menu-toggle-label');

    const closeMenu = () => {
      menu.classList.remove('is-open');
      toggle.classList.remove('is-active');
      toggle.setAttribute('aria-expanded', 'false');
      menu.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('menu-open');
      if (header) header.style.color = '';
      if (label) label.textContent = 'Menu';
    };

    const openMenu = () => {
      menu.classList.add('is-open');
      toggle.classList.add('is-active');
      toggle.setAttribute('aria-expanded', 'true');
      menu.setAttribute('aria-hidden', 'false');
      document.body.classList.add('menu-open');
      if (header) header.style.color = '#F4F1EA';
      if (label) label.textContent = 'Close';
    };

    toggle.addEventListener('click', () => {
      if (menu.classList.contains('is-open')) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    menu.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) {
        closeMenu();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 992 && menu.classList.contains('is-open')) {
        closeMenu();
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Scroll-Triggered Reveal Animations (IntersectionObserver)
     ------------------------------------------------------------------------ */
  function initScrollReveals() {
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -48px 0px' }
    );

    items.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     5. Back-to-Top Button
     ------------------------------------------------------------------------ */
  function initBackToTop() {
    const btn = document.getElementById('backToTop');
    if (!btn) return;

    const toggleVisibility = () => {
      if (window.scrollY > 520) {
        btn.classList.add('is-visible');
      } else {
        btn.classList.remove('is-visible');
      }
    };

    toggleVisibility();
    window.addEventListener('scroll', toggleVisibility, { passive: true });

    btn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Projects Page Category Filter
     ------------------------------------------------------------------------ */
  function initProjectFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn[data-filter]');
    const gridItems = document.querySelectorAll('.project-grid-item[data-categories]');
    const countEl = document.getElementById('projectCount');
    if (!filterButtons.length || !gridItems.length) return;

    const applyFilter = (category) => {
      let visibleCount = 0;

      gridItems.forEach((item) => {
        const categories = (item.dataset.categories || '').split(',').map((c) => c.trim().toLowerCase());
        const matches = category === 'all' || categories.includes(category);

        if (matches) {
          visibleCount += 1;
          item.classList.remove('is-hidden');
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              item.classList.remove('is-hiding');
            });
          });
        } else {
          item.classList.add('is-hiding');
          setTimeout(() => {
            if (item.classList.contains('is-hiding')) {
              item.classList.add('is-hidden');
            }
          }, 280);
        }
      });

      if (countEl) {
        countEl.textContent = `Showing ${visibleCount} ${visibleCount === 1 ? 'Study' : 'Studies'}`;
      }
    };

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterButtons.forEach((b) => {
          b.classList.remove('is-active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-pressed', 'true');
        applyFilter((btn.dataset.filter || 'all').toLowerCase());
      });
    });

    // Honor optional ?category= parameter
    const urlCategory = new URLSearchParams(window.location.search).get('category');
    if (urlCategory) {
      const targetBtn = Array.from(filterButtons).find(
        (b) => (b.dataset.filter || '').toLowerCase() === urlCategory.toLowerCase()
      );
      if (targetBtn) targetBtn.click();
    }
  }

  /* ------------------------------------------------------------------------
     7. Lightbox Viewer (Reusable)
     ------------------------------------------------------------------------ */
  let lightboxState = { images: [], index: 0 };

  function openLightbox(images, startIndex) {
    const lightbox = document.getElementById('atelierLightbox');
    if (!lightbox || !images.length) return;

    lightboxState = { images, index: startIndex };
    updateLightboxView();
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lightbox-open');
  }

  function closeLightbox() {
    const lightbox = document.getElementById('atelierLightbox');
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lightbox-open');
  }

  function updateLightboxView() {
    const imgEl = document.getElementById('lightboxImage');
    const captionEl = document.getElementById('lightboxCaption');
    const counterEl = document.getElementById('lightboxCounter');
    if (!imgEl || !lightboxState.images.length) return;

    const current = lightboxState.images[lightboxState.index];
    imgEl.style.opacity = '0.25';
    setTimeout(() => {
      imgEl.src = current.src;
      imgEl.alt = current.alt || '';
      imgEl.onload = () => {
        imgEl.style.opacity = '1';
      };
      if (imgEl.complete) imgEl.style.opacity = '1';
    }, 90);

    if (captionEl) captionEl.textContent = current.caption || current.alt || '';
    if (counterEl) {
      const num = String(lightboxState.index + 1).padStart(2, '0');
      const total = String(lightboxState.images.length).padStart(2, '0');
      counterEl.textContent = `${num} / ${total}`;
    }
  }

  function stepLightbox(delta) {
    if (!lightboxState.images.length) return;
    lightboxState.index = (lightboxState.index + delta + lightboxState.images.length) % lightboxState.images.length;
    updateLightboxView();
  }

  function initLightboxEvents() {
    const lightbox = document.getElementById('atelierLightbox');
    if (!lightbox) return;

    const closeBtn = lightbox.querySelector('.lightbox-close');
    const prevBtn = lightbox.querySelector('.lightbox-prev');
    const nextBtn = lightbox.querySelector('.lightbox-next');

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (prevBtn) prevBtn.addEventListener('click', () => stepLightbox(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => stepLightbox(1));

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox || e.target.classList.contains('lightbox-stage')) {
        closeLightbox();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') stepLightbox(1);
      if (e.key === 'ArrowLeft') stepLightbox(-1);
    });

    // Touch swipe support
    let touchStartX = 0;
    lightbox.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    lightbox.addEventListener('touchend', (e) => {
      const diff = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(diff) > 50) {
        stepLightbox(diff < 0 ? 1 : -1);
      }
    }, { passive: true });
  }

  /* ------------------------------------------------------------------------
     8. Reusable Project Detail Page Hydration
     ------------------------------------------------------------------------ */
  function initProjectDetailPage() {
    const detailRoot = document.getElementById('projectDetailRoot');
    if (!detailRoot || !Array.isArray(window.ATELIER_PROJECTS)) return;

    const projects = window.ATELIER_PROJECTS;
    const params = new URLSearchParams(window.location.search);
    const requestedSlug = params.get('project');
    const project = projects.find((p) => p.slug === requestedSlug) || projects[0];
    const projectIdx = projects.findIndex((p) => p.slug === project.slug);
    const nextProject = projects[(projectIdx + 1) % projects.length];

    // Document title & meta description
    document.title = `${project.title} — ATELIER NOIR`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', `${project.title} in ${project.location} (${project.year}) — ${project.tagline}`);
    }

    // Fill text & media placeholders
    const setText = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };

    setText('pdNumber', `Project ${project.number}`);
    setText('pdCategory', project.category);
    setText('pdTitle', project.title);
    setText('pdTagline', project.tagline);
    setText('pdMetaCategory', project.category);
    setText('pdMetaLocation', project.location);
    setText('pdMetaYear', project.year);
    setText('pdMetaArea', `${project.area} · ${project.status}`);
    setText('pdOverview', project.overview);
    setText('pdConcept', project.concept);
    setText('pdChallenges', project.challenges);

    const heroImg = document.getElementById('pdHeroImage');
    if (heroImg) {
      heroImg.src = project.heroImage;
      heroImg.alt = `${project.title} — ${project.location}`;
    }

    // Material palette
    const materialsContainer = document.getElementById('pdMaterials');
    if (materialsContainer) {
      materialsContainer.innerHTML = project.materials.map((m) => `
        <div class="col-6 col-lg-3">
          <div class="material-swatch">
            <div class="material-swatch-chip" style="background-color: ${m.color};" aria-hidden="true"></div>
            <h3 class="heading-md" style="font-size: 1.2rem; margin-bottom: 0.25rem;">${m.name}</h3>
            <p class="body-copy mb-0" style="font-size: 0.82rem;">${m.note}</p>
          </div>
        </div>
      `).join('');
    }

    // Gallery grid with lightbox triggers
    const galleryContainer = document.getElementById('pdGallery');
    if (galleryContainer) {
      galleryContainer.innerHTML = project.gallery.map((item, idx) => {
        const isWide = idx === 0 || idx === 3;
        const colClass = isWide ? 'col-12 col-lg-7' : 'col-12 col-lg-5';
        const ratioClass = isWide ? 'img-frame--ratio-16-10' : 'img-frame--ratio-4-5';
        return `
          <div class="${colClass}">
            <figure class="mb-0 img-zoom-hover">
              <button type="button" class="gallery-trigger" data-gallery-index="${idx}" aria-label="Open image ${idx + 1} in lightbox: ${item.caption}">
                <div class="img-frame ${ratioClass}">
                  <img src="${item.src}" alt="${item.alt}" loading="lazy">
                  <span class="gallery-hint">View Larger +</span>
                </div>
              </button>
              <figcaption class="mt-3 body-copy" style="font-size: 0.84rem;">
                <span class="text-accent me-2" style="letter-spacing: 0.16em; font-size: 0.7rem;">0${idx + 1}</span>
                ${item.caption}
              </figcaption>
            </figure>
          </div>
        `;
      }).join('');

      galleryContainer.querySelectorAll('.gallery-trigger').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = parseInt(btn.dataset.galleryIndex, 10) || 0;
          openLightbox(project.gallery, idx);
        });
      });
    }

    // Next Project banner link
    const nextLink = document.getElementById('pdNextLink');
    if (nextLink) {
      nextLink.href = `project-detail.html?project=${nextProject.slug}`;
    }
    setText('pdNextTitle', nextProject.title);
    setText('pdNextMeta', `${nextProject.category} · ${nextProject.location}`);

    // Related projects
    const relatedContainer = document.getElementById('pdRelated');
    if (relatedContainer) {
      const relatedItems = (project.related || [])
        .map((slug) => projects.find((p) => p.slug === slug))
        .filter(Boolean)
        .slice(0, 3);

      relatedContainer.innerHTML = relatedItems.map((rel, idx) => `
        <div class="col-12 col-md-4 reveal reveal-delay-${idx + 1}">
          <a href="project-detail.html?project=${rel.slug}" class="project-card img-zoom-hover">
            <div class="img-frame img-frame--ratio-4-5">
              <img src="${rel.cardImage}" alt="${rel.cardAlt}" loading="lazy">
            </div>
            <div class="project-card-meta">
              <div>
                <span class="project-card-index">${rel.number}</span>
                <h3 class="project-card-title" style="font-size: 1.55rem;">${rel.title}</h3>
                <span class="project-card-sub">${rel.category} · ${rel.location}</span>
              </div>
              <div class="project-card-right">
                <span class="project-card-year">${rel.year}</span>
                <span class="project-card-arrow" aria-hidden="true">&#8599;</span>
              </div>
            </div>
          </a>
        </div>
      `).join('');
    }
  }

  /* ------------------------------------------------------------------------
     9. Contact Form Validation & Demonstration Submission
     ------------------------------------------------------------------------ */
  function initContactForm() {
    const form = document.getElementById('inquiryForm');
    const confirmation = document.getElementById('formConfirmation');
    const resetBtn = document.getElementById('sendAnotherBtn');
    if (!form) return;

    // Pre-select project type from URL (?service=...)
    const serviceParam = new URLSearchParams(window.location.search).get('service');
    const typeSelect = document.getElementById('projectType');
    if (serviceParam && typeSelect) {
      const match = Array.from(typeSelect.options).find(
        (opt) => opt.value.toLowerCase() === serviceParam.toLowerCase()
      );
      if (match) typeSelect.value = match.value;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    const setFieldError = (field, message) => {
      const group = field.closest('.atelier-form-group');
      if (!group) return;
      const errEl = group.querySelector('.atelier-error');
      if (message) {
        group.classList.add('has-error');
        field.setAttribute('aria-invalid', 'true');
        if (errEl) errEl.textContent = message;
      } else {
        group.classList.remove('has-error');
        field.removeAttribute('aria-invalid');
      }
    };

    const validateField = (field) => {
      const val = (field.value || '').trim();
      const name = field.id;

      if (field.hasAttribute('required') && !val) {
        if (name === 'fullName') return setFieldError(field, 'Please enter your full name.'), false;
        if (name === 'email') return setFieldError(field, 'Please enter your email address.'), false;
        if (name === 'projectType') return setFieldError(field, 'Please select a project type.'), false;
        if (name === 'message') return setFieldError(field, 'Please share a brief overview of your vision.'), false;
        return setFieldError(field, 'This field is required.'), false;
      }

      if (name === 'email' && val && !emailRegex.test(val)) {
        setFieldError(field, 'Please enter a valid email address (for example, name@domain.com).');
        return false;
      }

      if (name === 'message' && val && val.length < 20) {
        setFieldError(field, 'Please include at least 20 characters so we can understand your project.');
        return false;
      }

      setFieldError(field, '');
      return true;
    };

    const fields = form.querySelectorAll('input:not([name="_gotcha"]), select, textarea');
    const submitBtn = document.getElementById('submitInquiryBtn');
    const errorBanner = document.getElementById('formErrorBanner');
    const setupNotice = document.getElementById('formSetupNotice');
    const confirmEyebrow = document.getElementById('confirmEyebrow');
    const confirmBody = document.getElementById('confirmBody');
    const actionUrl = (form.getAttribute('action') || '').trim();
    const isConfigured = actionUrl.startsWith('https://formspree.io/f/') && !actionUrl.includes('YOUR_FORM_ID');

    // Hide the setup reminder banner automatically once a real Formspree ID is configured
    if (isConfigured && setupNotice) {
      setupNotice.style.display = 'none';
    }

    const showErrorBanner = (msg) => {
      if (!errorBanner) return;
      if (msg) {
        errorBanner.textContent = msg;
        errorBanner.classList.add('is-visible');
      } else {
        errorBanner.textContent = '';
        errorBanner.classList.remove('is-visible');
      }
    };

    fields.forEach((field) => {
      field.addEventListener('blur', () => validateField(field));
      field.addEventListener('input', () => {
        showErrorBanner('');
        if (field.closest('.atelier-form-group')?.classList.contains('has-error')) {
          validateField(field);
        }
      });
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      showErrorBanner('');

      let allValid = true;
      let firstInvalid = null;

      fields.forEach((field) => {
        const ok = validateField(field);
        if (!ok) {
          allValid = false;
          if (!firstInvalid) firstInvalid = field;
        }
      });

      if (!allValid) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const nameVal = document.getElementById('fullName').value.trim();
      const emailVal = document.getElementById('email').value.trim();
      const projectTypeVal = document.getElementById('projectType').value.trim();
      const budgetVal = document.getElementById('budget').value.trim();
      const locationVal = document.getElementById('location').value.trim();
      const messageVal = document.getElementById('message').value.trim();
      const honeypot = form.querySelector('input[name="_gotcha"]');
      if (honeypot && honeypot.value) return; // Ignore bot submissions

      const confirmName = document.getElementById('confirmClientName');
      if (confirmName) confirmName.textContent = nameVal;

      // Preview fallback when Formspree ID has not yet been replaced
      if (!isConfigured) {
        if (confirmEyebrow) confirmEyebrow.textContent = 'Validation Complete · Setup Needed';
        if (confirmBody) {
          confirmBody.innerHTML = 'Your inquiry passed validation locally, but no email was sent because <code>YOUR_FORM_ID</code> in <strong>contact.html</strong> has not been replaced with a live Formspree form ID yet.';
        }
        form.style.display = 'none';
        if (confirmation) {
          confirmation.classList.add('is-visible');
          confirmation.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'center' });
        }
        return;
      }

      // Live Formspree submission (emails recipient & stores in Formspree dashboard)
      const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending Inquiry...';
      }

      try {
        const response = await fetch(actionUrl, {
          method: 'POST',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: nameVal,
            email: emailVal,
            projectType: projectTypeVal,
            budget: budgetVal || 'Not specified',
            location: locationVal || 'Not specified',
            message: messageVal,
            _subject: `ATELIER NOIR Inquiry — ${projectTypeVal} (${nameVal})`
          })
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          const errMsg = Array.isArray(data.errors) && data.errors.length
            ? data.errors.map((err) => err.message).join(' ')
            : 'Unable to send your inquiry right now. Please try again in a moment.';
          showErrorBanner(errMsg);
          return;
        }

        if (confirmEyebrow) confirmEyebrow.textContent = 'Inquiry Sent & Recorded';
        if (confirmBody) {
          confirmBody.textContent = 'Your project inquiry has been delivered and stored. We will review your brief and follow up at ' + emailVal + '.';
        }
        form.style.display = 'none';
        if (confirmation) {
          confirmation.classList.add('is-visible');
          confirmation.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'center' });
        }
      } catch (err) {
        showErrorBanner('Network error — could not reach the submission service. Please check your connection and try again.');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHtml;
        }
      }
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        form.reset();
        showErrorBanner('');
        fields.forEach((f) => setFieldError(f, ''));
        if (confirmation) confirmation.classList.remove('is-visible');
        form.style.display = 'block';
      });
    }
  }

  /* ------------------------------------------------------------------------
     10. Update Footer Year Automatically
     ------------------------------------------------------------------------ */
  function initYear() {
    document.querySelectorAll('.js-current-year').forEach((el) => {
      el.textContent = new Date().getFullYear();
    });
  }

  /* Initialize Everything */
  document.addEventListener('DOMContentLoaded', () => {
    initPageTransitions();
    initHeader();
    initMobileMenu();
    initProjectDetailPage();
    initScrollReveals();
    initBackToTop();
    initProjectFilters();
    initLightboxEvents();
    initContactForm();
    initYear();
  });
})();

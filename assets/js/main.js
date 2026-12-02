/* ============================================================
   JUNGLE SAFARI — Main JavaScript
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Environment SEO Protection for Preview / Demo Deployments ---------- */
  if (window.location && window.location.hostname && window.location.hostname.endsWith('vercel.app')) {
    const robotsMeta = document.querySelector('meta[name="robots"]');
    if (robotsMeta) {
      robotsMeta.setAttribute('content', 'noindex, nofollow, noarchive');
    }
  }

  /* ---------- Preloader ---------- */
  const preloader = document.getElementById('preloader');
  if (preloader) {
    window.addEventListener('load', () => {
      setTimeout(() => preloader.classList.add('hidden'), 400);
    });
    // Fallback: hide after 3s even if load event already fired
    setTimeout(() => preloader.classList.add('hidden'), 3000);
  }

  /* ---------- Navbar Scroll Effect ---------- */
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    const onScroll = () => {
      navbar.classList.toggle('scrolled', window.scrollY > 50);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Mobile Menu ---------- */
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      navLinks.classList.toggle('active');
      document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : '';
    });
    // Close menu when a link is clicked
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navLinks.classList.remove('active');
        document.body.style.overflow = '';
      });
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (navLinks.classList.contains('active') && !navLinks.contains(e.target) && !hamburger.contains(e.target)) {
        hamburger.classList.remove('active');
        navLinks.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  }

  /* ---------- FAQ Accordion ---------- */
  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.parentElement;
      const answer = item.querySelector('.faq-answer');
      const isActive = item.classList.contains('active');

      // Close all
      document.querySelectorAll('.faq-item').forEach(el => {
        el.classList.remove('active');
        el.querySelector('.faq-answer').style.maxHeight = null;
      });

      // Open clicked one (if it was closed)
      if (!isActive) {
        item.classList.add('active');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });

  /* ---------- Scroll Reveal Animation ---------- */
  const revealElements = document.querySelectorAll('.reveal');
  if (revealElements.length) {
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.02, rootMargin: '0px 0px 60px 0px' });

      revealElements.forEach(el => observer.observe(el));

      // Immediate check for elements already in or near viewport on initial render
      revealElements.forEach(el => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight + 80) {
          el.classList.add('visible');
        }
      });
    } else {
      // Fallback: reveal all immediately if observer is unsupported
      revealElements.forEach(el => el.classList.add('visible'));
    }
  }

  /* ---------- Counter Animation ---------- */
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length) {
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const raw = el.getAttribute('data-count');
          const isFloat = raw.includes('.');
          const target = isFloat ? parseFloat(raw) : parseInt(raw, 10);
          const suffix = el.getAttribute('data-suffix') || '';
          const duration = 2000;
          const step = target / (duration / 16);
          let current = 0;

          const update = () => {
            current += step;
            if (current >= target) {
              el.textContent = (isFloat ? target.toFixed(1) : target.toLocaleString()) + suffix;
            } else {
              el.textContent = (isFloat ? current.toFixed(1) : Math.floor(current).toLocaleString()) + suffix;
              requestAnimationFrame(update);
            }
          };
          requestAnimationFrame(update);
          counterObserver.unobserve(el);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(el => counterObserver.observe(el));
  }

  /* ---------- Smooth scroll for anchor links ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  /* ---------- Trust Bar Mobile Carousel ---------- */
  const trustCarousel = document.getElementById('trustCarousel');
  const trustDots = document.querySelectorAll('.trust-dot');
  if (trustCarousel && trustDots.length) {
    let currentIndex = 0;
    const totalItems = trustDots.length;
    let autoPlayTimer = null;
    let isInteracting = false;

    const updateDots = (index) => {
      trustDots.forEach((dot, idx) => {
        dot.classList.toggle('active', idx === index);
      });
    };

    const scrollToItem = (index) => {
      if (window.innerWidth > 768) return;
      const items = trustCarousel.querySelectorAll('.trust-item');
      if (items[index]) {
        trustCarousel.scrollTo({
          left: items[index].offsetLeft - trustCarousel.offsetLeft,
          behavior: 'smooth'
        });
        currentIndex = index;
        updateDots(currentIndex);
      }
    };

    const startAutoPlay = () => {
      stopAutoPlay();
      if (window.innerWidth <= 768) {
        autoPlayTimer = setInterval(() => {
          if (!isInteracting) {
            currentIndex = (currentIndex + 1) % totalItems;
            scrollToItem(currentIndex);
          }
        }, 3000);
      }
    };

    const stopAutoPlay = () => {
      if (autoPlayTimer) {
        clearInterval(autoPlayTimer);
        autoPlayTimer = null;
      }
    };

    // Dot click
    trustDots.forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        currentIndex = idx;
        scrollToItem(idx);
      });
    });

    // Detect manual scroll/swipe
    let scrollDebounce;
    trustCarousel.addEventListener('scroll', () => {
      clearTimeout(scrollDebounce);
      scrollDebounce = setTimeout(() => {
        if (window.innerWidth <= 768) {
          const scrollLeft = trustCarousel.scrollLeft;
          const width = trustCarousel.clientWidth;
          const newIdx = Math.round(scrollLeft / width);
          if (newIdx >= 0 && newIdx < totalItems && newIdx !== currentIndex) {
            currentIndex = newIdx;
            updateDots(currentIndex);
          }
        }
      }, 60);
    }, { passive: true });

    // Pause while touching
    trustCarousel.addEventListener('touchstart', () => { isInteracting = true; }, { passive: true });
    trustCarousel.addEventListener('touchend', () => {
      setTimeout(() => { isInteracting = false; }, 2500);
    }, { passive: true });

    window.addEventListener('resize', () => {
      if (window.innerWidth <= 768) {
        startAutoPlay();
      } else {
        stopAutoPlay();
      }
    });

    startAutoPlay();
  }

  /* ---------- Certificate Modal Lightbox Logic ---------- */
  const certBackdrop = document.getElementById('certModalBackdrop');
  if (certBackdrop) {
    const certModalImg = document.getElementById('certModalImg');
    const certModalName = document.getElementById('certModalName');
    const certModalRole = document.getElementById('certModalRole');
    const certModalID = document.getElementById('certModalID');
    const certCloseBtn = document.getElementById('certModalClose');

    const openCertModal = (certSrc, name, certId, role) => {
      if (!certModalImg) return;
      certModalImg.src = certSrc;
      if (certModalName) certModalName.textContent = name;
      if (certModalRole) certModalRole.textContent = role;
      if (certModalID) certModalID.textContent = 'Identifier / Cert No: ' + certId;
      certBackdrop.classList.add('show');
      document.body.style.overflow = 'hidden';
    };

    const closeCertModal = () => {
      certBackdrop.classList.remove('show');
      document.body.style.overflow = '';
    };

    document.querySelectorAll('.btn-open-cert').forEach(trigger => {
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        const src = trigger.getAttribute('data-cert');
        const name = trigger.getAttribute('data-name') || 'Official Certificate';
        const certId = trigger.getAttribute('data-certid') || '';
        const role = trigger.getAttribute('data-role') || '';
        if (src) {
          openCertModal(src, name, certId, role);
        }
      });
    });

    if (certCloseBtn) {
      certCloseBtn.addEventListener('click', closeCertModal);
    }

    certBackdrop.addEventListener('click', (e) => {
      if (e.target === certBackdrop) {
        closeCertModal();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && certBackdrop.classList.contains('show')) {
        closeCertModal();
      }
    });
  }

  /* ---------- Booking Inquiry Form Handler (Direct WhatsApp Forwarding + Conversion UI) ---------- */
  const bookingForm = document.getElementById('bookingForm');
  if (bookingForm) {
    bookingForm.addEventListener('submit', function (e) {
      e.preventDefault();

      const fullName = (document.getElementById('fullName')?.value || '').trim();
      const phone = (document.getElementById('phone')?.value || '').trim();
      const email = (document.getElementById('email')?.value || '').trim();
      const destSelect = document.getElementById('destination');
      const destination = destSelect && destSelect.selectedIndex > 0
        ? destSelect.options[destSelect.selectedIndex].text
        : 'Any Available Safari Zone';
      const date = (document.getElementById('date')?.value || '').trim();
      const guests = (document.getElementById('guests')?.value || '').trim();
      const message = (document.getElementById('message')?.value || '').trim();

      // Build WhatsApp inquiry payload
      let waText = `*New Jungle Safari Booking Inquiry*\n`;
      waText += `━━━━━━━━━━━━━━━━━━━━━\n`;
      waText += `👤 *Name:* ${fullName}\n`;
      waText += `📱 *Phone:* ${phone}\n`;
      if (email) waText += `✉️ *Email:* ${email}\n`;
      waText += `📍 *Safari Zone:* ${destination}\n`;
      if (date) waText += `📅 *Preferred Date:* ${date}\n`;
      if (guests) waText += `👥 *Number of Guests:* ${guests}\n`;
      if (message) waText += `💬 *Note / Requirement:* ${message}\n`;
      waText += `━━━━━━━━━━━━━━━━━━━━━\n`;
      waText += `Please share gypsy availability and instant booking confirmation.`;

      const waUrl = `https://wa.me/919675667921?text=${encodeURIComponent(waText)}`;

      // Try opening WhatsApp in new window/tab
      try {
        window.open(waUrl, '_blank');
      } catch (err) {
        // Fallback handled by UI buttons
      }

      // Display high-converting confirmation card in place of form
      const formCard = bookingForm.closest('.form-card') || bookingForm.parentElement;
      if (formCard) {
        formCard.innerHTML = `
          <div style="text-align:center; padding: 25px 15px; animation: fadeIn 0.4s ease-out;">
            <div style="width:68px; height:68px; border-radius:50%; background:#e8f5e9; color:#2e7d32; display:flex; align-items:center; justify-content:center; margin:0 auto 18px; font-size:34px; box-shadow:0 6px 18px rgba(46,125,50,0.18);">✓</div>
            <h3 style="color:#1b4332; margin-bottom:10px; font-size:1.55rem; font-weight:700;">Inquiry Received!</h3>
            <p style="color:#4a5568; font-size:1.02rem; line-height:1.6; margin-bottom:18px;">
              Thank you, <strong>${fullName || 'Guest'}</strong>! Your safari inquiry has been captured. Our duty manager is checking gypsy availability for <strong>${destination}</strong>.
            </p>
            <div style="background:#f0fdf4; border:1px solid #bbf7d0; border-radius:10px; padding:12px 16px; margin-bottom:22px; font-size:0.92rem; color:#166534;">
              ⚡ We are forwarding your details to WhatsApp for <strong>instant confirmation</strong>. If chat did not launch automatically, tap below:
            </div>
            <div style="display:flex; flex-direction:column; gap:12px; max-width:340px; margin:0 auto;">
              <a href="${waUrl}" target="_blank" rel="noopener" class="btn" style="background:#25D366; color:#ffffff; text-decoration:none; padding:13px 20px; border-radius:8px; font-weight:700; display:flex; align-items:center; justify-content:center; gap:8px; box-shadow:0 4px 14px rgba(37,211,102,0.35);">
                💬 Open WhatsApp Chat
              </a>
              <a href="tel:+919675667921" class="btn" style="background:#1b4332; color:#ffffff; text-decoration:none; padding:13px 20px; border-radius:8px; font-weight:700; display:flex; align-items:center; justify-content:center; gap:8px;">
                📞 Call Now (+91 96756 67921)
              </a>
            </div>
            <p style="margin-top:20px; font-size:0.82rem; color:#718096; line-height:1.5;">
              Certified Local Naturalists • Forest Dept. Registered Gypsies • Transparent Pricing
            </p>
          </div>
        `;
      }
    });
  }

  /* ---------- Interactive Zone & Gallery Picture Slider Viewer ---------- */
  const slideImages = Array.from(
    document.querySelectorAll('.sighting-card img, .board-card img, .gallery-card .gallery-thumb-wrap img')
  );

  if (slideImages.length) {
    // Add modal DOM once
    const modal = document.createElement('div');
    modal.className = 'photo-slider-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Picture Viewer');
    modal.innerHTML = `
      <div class="slider-topbar">
        <span class="slider-counter" id="sliderCounter">1 / ${slideImages.length}</span>
        <button class="slider-close" id="sliderCloseBtn" aria-label="Close Picture Viewer">&times;</button>
      </div>
      <div class="slider-stage" id="sliderStage">
        <button class="slider-nav-btn slider-prev" id="sliderPrevBtn" aria-label="Previous Picture">&#8249;</button>
        <img src="" alt="" class="slider-main-img" id="sliderMainImg">
        <button class="slider-nav-btn slider-next" id="sliderNextBtn" aria-label="Next Picture">&#8250;</button>
      </div>
      <div class="slider-caption-bar">
        <div class="slider-caption-title" id="sliderCaptionTitle"></div>
        <p class="slider-caption-desc" id="sliderCaptionDesc"></p>
      </div>
      <div class="slider-thumbs" id="sliderThumbs"></div>
    `;
    document.body.appendChild(modal);

    const mainImg = document.getElementById('sliderMainImg');
    const counter = document.getElementById('sliderCounter');
    const titleEl = document.getElementById('sliderCaptionTitle');
    const descEl = document.getElementById('sliderCaptionDesc');
    const thumbsWrap = document.getElementById('sliderThumbs');
    const closeBtn = document.getElementById('sliderCloseBtn');
    const prevBtn = document.getElementById('sliderPrevBtn');
    const nextBtn = document.getElementById('sliderNextBtn');
    const stage = document.getElementById('sliderStage');

    let currentIndex = 0;

    // Build slide metadata and thumbnails
    const slides = slideImages.map((img, idx) => {
      const card = img.closest('.sighting-card, .board-card, .gallery-card');
      const heading = card ? card.querySelector('h4') : null;
      const para = card ? card.querySelector('p') : null;

      // Make image clickable
      img.style.cursor = 'zoom-in';
      img.addEventListener('click', () => openSlider(idx));

      // Thumbnail
      const thumb = document.createElement('img');
      thumb.src = img.src;
      thumb.alt = img.alt || '';
      thumb.className = 'slider-thumb';
      thumb.addEventListener('click', () => showSlide(idx));
      thumbsWrap.appendChild(thumb);

      return {
        src: img.src,
        alt: img.alt || 'Rajaji Safari Photo',
        title: heading ? heading.textContent.trim() : (img.alt || 'Safari Photo'),
        desc: para ? para.textContent.trim() : ''
      };
    });

    const thumbEls = thumbsWrap.querySelectorAll('.slider-thumb');

    const showSlide = (idx) => {
      currentIndex = (idx + slides.length) % slides.length;
      const item = slides[currentIndex];
      mainImg.style.opacity = '0.35';
      mainImg.src = item.src;
      mainImg.alt = item.alt;
      mainImg.onload = () => { mainImg.style.opacity = '1'; };
      setTimeout(() => { mainImg.style.opacity = '1'; }, 120);

      counter.textContent = `${currentIndex + 1} / ${slides.length}`;
      titleEl.textContent = item.title;
      descEl.textContent = item.desc;

      thumbEls.forEach((t, i) => {
        const isActive = i === currentIndex;
        t.classList.toggle('active', isActive);
        if (isActive) {
          t.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
      });
    };

    const openSlider = (idx = 0) => {
      showSlide(idx);
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
    };

    const closeSlider = () => {
      modal.classList.remove('open');
      document.body.style.overflow = '';
    };

    // Hook up any "Open Picture Slider" buttons on the page
    document.querySelectorAll('.btn-open-slider').forEach(btn => {
      btn.addEventListener('click', () => {
        const startIdx = parseInt(btn.getAttribute('data-start') || '0', 10);
        openSlider(isNaN(startIdx) ? 0 : startIdx);
      });
    });

    prevBtn.addEventListener('click', (e) => { e.stopPropagation(); showSlide(currentIndex - 1); });
    nextBtn.addEventListener('click', (e) => { e.stopPropagation(); showSlide(currentIndex + 1); });
    closeBtn.addEventListener('click', closeSlider);

    stage.addEventListener('click', (e) => {
      if (e.target === stage) closeSlider();
    });

    document.addEventListener('keydown', (e) => {
      if (!modal.classList.contains('open')) return;
      if (e.key === 'Escape') closeSlider();
      if (e.key === 'ArrowLeft') showSlide(currentIndex - 1);
      if (e.key === 'ArrowRight') showSlide(currentIndex + 1);
    });

    // Touch swipe support for mobile
    let touchStartX = 0;
    let touchEndX = 0;
    stage.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    stage.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      const diff = touchStartX - touchEndX;
      if (Math.abs(diff) > 45) {
        if (diff > 0) showSlide(currentIndex + 1);
        else showSlide(currentIndex - 1);
      }
    }, { passive: true });
  }
});

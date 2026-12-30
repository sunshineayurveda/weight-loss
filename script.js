/* ==========================================================================
   Sunshine Ayushuddhi Detox Powder - Pure Vanilla JavaScript
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const ORDER_STORAGE_KEY = 'sunshine_ayushuddhi_last_order';
  const OFFER_PRICE = 1199;

  // 1. Safe Image Fallbacks
  document.querySelectorAll('img[data-fallback]').forEach((img) => {
    img.addEventListener('error', () => {
      const parent = img.parentElement;
      if (!parent) return;
      const box = document.createElement('div');
      box.className = 'img-fallback-box';
      box.setAttribute('role', 'img');
      box.setAttribute('aria-label', img.getAttribute('alt') || 'Product Image');
      box.textContent = img.getAttribute('data-fallback') || img.getAttribute('alt') || 'Ayushuddhi Detox Powder';
      img.replaceWith(box);
    });
  });

  // 2. Smooth Scroll to Order Section + Zero-Layout-Thrash Sticky CTA Visibility
  const orderSection = document.getElementById('order-form');
  const stickyCta = document.getElementById('stickyCta');

  document.querySelectorAll('[data-scroll-order]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (orderSection) {
        orderSection.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  if (orderSection && stickyCta && 'IntersectionObserver' in window) {
    const stickyIo = new IntersectionObserver(
      (entries) => {
        const isVisible = Boolean(entries[0]?.isIntersecting);
        stickyCta.classList.toggle('is-hidden', isVisible);
      },
      { threshold: 0.01 }
    );
    stickyIo.observe(orderSection);
  }

  // Pause CSS ticker / pulse animations when offscreen so background sections use zero GPU/CPU
  if ('IntersectionObserver' in window) {
    const offscreenTargets = document.querySelectorAll(
      '.top-bar, .today-offer-box-wrap, .conseq-section, .urgency-section'
    );
    if (offscreenTargets.length > 0) {
      const animIo = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            entry.target.classList.toggle('is-offscreen', !entry.isIntersecting);
          });
        },
        { rootMargin: '80px 0px' }
      );
      offscreenTargets.forEach((el) => animIo.observe(el));
    }
  }

  // 3. Auto-Scroll Image & Video Sliders (5 items duplicated for seamless loop)
  document.querySelectorAll('[data-media-slider]').forEach((sliderRoot) => {
    const track = sliderRoot.querySelector('.media-track');
    const toggleBtn = sliderRoot.querySelector('[data-slider-toggle]');
    const toggleText = sliderRoot.querySelector('[data-slider-toggle-text]');
    const toggleIconPlay = sliderRoot.querySelector('[data-icon-play]');
    const toggleIconPause = sliderRoot.querySelector('[data-icon-pause]');
    const prevBtn = sliderRoot.querySelector('[data-slider-prev]');
    const nextBtn = sliderRoot.querySelector('[data-slider-next]');

    if (!track) return;

    const noClone = sliderRoot.hasAttribute('data-no-clone');
    const loopReset = sliderRoot.hasAttribute('data-loop-reset');

    // Duplicate the cards once for seamless infinite scroll (unless disabled)
    if (!noClone) {
      const originalHTML = track.innerHTML;
      track.innerHTML = originalHTML + originalHTML;
    }

    let isHoveredOrTouched = false;
    let isManuallyPaused = false;
    let activeVideoCard = null;
    let progressTimer = null;
    let rafId = null;
    let lastTime = performance.now();

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const syncToggleUi = () => {
      const paused = isManuallyPaused || activeVideoCard !== null;
      if (toggleText) {
        toggleText.textContent = paused ? 'Auto Play' : 'Auto Scrolling';
      }
      if (toggleIconPlay && toggleIconPause) {
        toggleIconPlay.style.display = paused ? 'inline-block' : 'none';
        toggleIconPause.style.display = paused ? 'none' : 'inline-block';
      }
    };

    const stopActiveVideo = () => {
      if (!activeVideoCard) return;
      activeVideoCard.classList.remove('is-playing');
      const realVideo = activeVideoCard.querySelector('video.media-card-video');
      if (realVideo) {
        realVideo.pause();
        realVideo.controls = false;
      }
      const btn = activeVideoCard.querySelector('.media-play-overlay');
      if (btn) {
        const playSvg = btn.querySelector('[data-v-play]');
        const pauseSvg = btn.querySelector('[data-v-pause]');
        if (playSvg) playSvg.style.display = 'block';
        if (pauseSvg) pauseSvg.style.display = 'none';
      }
      activeVideoCard = null;
      if (progressTimer) {
        window.clearInterval(progressTimer);
        progressTimer = null;
      }
      syncToggleUi();
    };

    const formatDuration = (secs) => {
      if (!Number.isFinite(secs) || secs <= 0) return 'Video';
      const mins = Math.floor(secs / 60);
      const rem = Math.floor(secs % 60);
      return `${mins}:${rem < 10 ? '0' : ''}${rem}`;
    };

    // Wire real HTML5 MP4 video cards inside both original & duplicated cards
    track.querySelectorAll('.media-card-stage[data-type="real-video"]').forEach((stage) => {
      const video = stage.querySelector('video.media-card-video');
      const playBtn = stage.querySelector('.media-play-overlay');
      const durBadge = stage.querySelector('[data-video-duration]');
      if (!video || !playBtn) return;

      video.addEventListener('loadedmetadata', () => {
        if (durBadge) durBadge.textContent = formatDuration(video.duration);
      });

      playBtn.addEventListener('click', () => {
        stopActiveVideo();
        activeVideoCard = stage;
        stage.classList.add('is-playing');
        video.controls = true;
        video.play().catch(() => {
          stopActiveVideo();
        });
        syncToggleUi();
      });

      video.addEventListener('play', () => {
        if (activeVideoCard && activeVideoCard !== stage) {
          stopActiveVideo();
        }
        activeVideoCard = stage;
        stage.classList.add('is-playing');
        video.controls = true;
        syncToggleUi();
      });

      video.addEventListener('ended', () => {
        if (activeVideoCard === stage) {
          stopActiveVideo();
          try {
            video.currentTime = 0.1;
          } catch {
            // Ignore seek errors
          }
        }
      });
    });

    // Wire simulated video play buttons inside both original & duplicated cards
    track.querySelectorAll('.media-card-stage[data-type="video"]').forEach((stage) => {
      const playBtn = stage.querySelector('.media-play-overlay');
      const fill = stage.querySelector('.media-progress-fill');
      if (!playBtn) return;

      playBtn.addEventListener('click', () => {
        const wasSame = activeVideoCard === stage;
        stopActiveVideo();
        if (wasSame) return;

        activeVideoCard = stage;
        stage.classList.add('is-playing');
        const playSvg = playBtn.querySelector('[data-v-play]');
        const pauseSvg = playBtn.querySelector('[data-v-pause]');
        if (playSvg) playSvg.style.display = 'none';
        if (pauseSvg) pauseSvg.style.display = 'block';
        syncToggleUi();

        let pct = Number(stage.getAttribute('data-progress') || '0');
        progressTimer = window.setInterval(() => {
          pct = pct >= 100 ? 0 : pct + 2;
          stage.setAttribute('data-progress', String(pct));
          if (fill) fill.style.width = `${pct}%`;
        }, 180);
      });
    });

    if (!noClone || loopReset) {
      let scrollAcc = track.scrollLeft;
      let userScrolled = false;
      let isInViewport = true;
      let cachedStepWidth = 0;
      let cachedMaxScroll = 0;
      let cachedHalfWidth = 0;

      const measureTrack = () => {
        const firstCard = track.firstElementChild;
        const secondCard = firstCard ? firstCard.nextElementSibling : null;
        cachedStepWidth =
          firstCard && secondCard ? secondCard.offsetLeft - firstCard.offsetLeft : 0;
        cachedMaxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
        cachedHalfWidth = track.scrollWidth / 2;
      };
      measureTrack();
      if ('ResizeObserver' in window) {
        new ResizeObserver(measureTrack).observe(track);
      }

      track.addEventListener(
        'pointerdown',
        () => {
          userScrolled = true;
        },
        { passive: true }
      );

      const startSliderLoop = () => {
        if (rafId !== null || !isInViewport || document.hidden) return;
        lastTime = performance.now();
        rafId = requestAnimationFrame(stepAutoScroll);
      };

      const stopSliderLoop = () => {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      };

      const stepAutoScroll = (now) => {
        rafId = null;
        if (!isInViewport || document.hidden) return;

        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        if (!prefersReduced && !isHoveredOrTouched && !isManuallyPaused && activeVideoCard === null) {
          if (userScrolled) {
            scrollAcc = track.scrollLeft;
            userScrolled = false;
          }
          scrollAcc += 42 * dt;
          if (loopReset) {
            let safety = 0;
            while (safety < 8 && cachedStepWidth > 0 && scrollAcc >= cachedStepWidth) {
              const firstCard = track.firstElementChild;
              if (!firstCard || cachedMaxScroll < cachedStepWidth) break;
              track.appendChild(firstCard);
              scrollAcc -= cachedStepWidth;
              safety += 1;
            }
            track.scrollLeft = scrollAcc;
          } else {
            if (cachedHalfWidth > 0 && scrollAcc >= cachedHalfWidth) {
              scrollAcc -= cachedHalfWidth;
            }
            track.scrollLeft = scrollAcc;
          }
        }
        rafId = requestAnimationFrame(stepAutoScroll);
      };

      if ('IntersectionObserver' in window) {
        const sliderIo = new IntersectionObserver(
          (entries) => {
            isInViewport = Boolean(entries[0]?.isIntersecting);
            if (isInViewport) {
              startSliderLoop();
            } else {
              stopSliderLoop();
            }
          },
          { rootMargin: '120px 0px' }
        );
        sliderIo.observe(sliderRoot);
      }

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) stopSliderLoop();
        else startSliderLoop();
      });

      startSliderLoop();
    }

    sliderRoot.addEventListener('mouseenter', () => {
      isHoveredOrTouched = true;
    });
    sliderRoot.addEventListener('mouseleave', () => {
      isHoveredOrTouched = false;
    });
    sliderRoot.addEventListener('touchstart', () => {
      isHoveredOrTouched = true;
    }, { passive: true });
    sliderRoot.addEventListener('touchend', () => {
      isHoveredOrTouched = false;
    });

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        if (activeVideoCard) stopActiveVideo();
        isManuallyPaused = !isManuallyPaused;
        syncToggleUi();
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (track.scrollLeft <= 10) {
          if (loopReset) {
            track.scrollLeft = Math.max(0, track.scrollWidth - track.clientWidth);
          } else if (!noClone) {
            track.scrollLeft = track.scrollWidth / 2;
          }
        }
        track.scrollBy({ left: -290, behavior: 'smooth' });
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        const maxScroll = track.scrollWidth - track.clientWidth;
        if (loopReset && maxScroll > 0 && track.scrollLeft >= maxScroll - 10) {
          track.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          track.scrollBy({ left: 290, behavior: 'smooth' });
        }
      });
    }

    syncToggleUi();
  });

  // 3B. Auto-Scroll Customer Reviews Slider (8 items duplicated for seamless loop)
  document.querySelectorAll('[data-reviews-slider]').forEach((sliderRoot) => {
    const track = sliderRoot.querySelector('[data-reviews-track]');
    const prevBtn = sliderRoot.querySelector('[data-reviews-prev]');
    const nextBtn = sliderRoot.querySelector('[data-reviews-next]');

    if (!track) return;

    const originalHTML = track.innerHTML;
    track.innerHTML = originalHTML + originalHTML;

    let isHoveredOrTouched = false;
    let isInViewport = true;
    let revRafId = null;
    let lastTime = performance.now();
    let cachedHalfWidth = track.scrollWidth / 2;

    if ('ResizeObserver' in window) {
      new ResizeObserver(() => {
        cachedHalfWidth = track.scrollWidth / 2;
      }).observe(track);
    }

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const startReviewsLoop = () => {
      if (revRafId !== null || !isInViewport || document.hidden || prefersReduced) return;
      lastTime = performance.now();
      revRafId = requestAnimationFrame(stepReviewsScroll);
    };

    const stopReviewsLoop = () => {
      if (revRafId !== null) {
        cancelAnimationFrame(revRafId);
        revRafId = null;
      }
    };

    const stepReviewsScroll = (now) => {
      revRafId = null;
      if (!isInViewport || document.hidden || prefersReduced) return;

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!isHoveredOrTouched) {
        track.scrollLeft += 38 * dt;
        if (cachedHalfWidth > 0 && track.scrollLeft >= cachedHalfWidth) {
          track.scrollLeft -= cachedHalfWidth;
        }
      }
      revRafId = requestAnimationFrame(stepReviewsScroll);
    };

    if ('IntersectionObserver' in window) {
      const revIo = new IntersectionObserver(
        (entries) => {
          isInViewport = Boolean(entries[0]?.isIntersecting);
          if (isInViewport) {
            startReviewsLoop();
          } else {
            stopReviewsLoop();
          }
        },
        { rootMargin: '120px 0px' }
      );
      revIo.observe(sliderRoot);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopReviewsLoop();
      else startReviewsLoop();
    });

    startReviewsLoop();

    sliderRoot.addEventListener('mouseenter', () => {
      isHoveredOrTouched = true;
    });
    sliderRoot.addEventListener('mouseleave', () => {
      isHoveredOrTouched = false;
    });
    sliderRoot.addEventListener('touchstart', () => {
      isHoveredOrTouched = true;
    }, { passive: true });
    sliderRoot.addEventListener('touchend', () => {
      isHoveredOrTouched = false;
    });

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (track.scrollLeft <= 10) {
          track.scrollLeft = track.scrollWidth / 2;
        }
        track.scrollBy({ left: -322, behavior: 'smooth' });
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        track.scrollBy({ left: 322, behavior: 'smooth' });
      });
    }
  });

  // 4. Real Results Transformation Slider (6 Slides)
  const RESULT_SLIDES = [
    {
      headline: '30 દિવસમાં 5 કિલો વજન ઘટાડો',
      sublabel: 'પેટની જિદ્દી ચરબી અને સોજામાં દેખીતો ઘટાડો',
      beforeStat: '84 kg',
      afterStat: '79 kg',
      deltaLabel: '-5.0 kg',
      duration: '30 દિવસ',
      personName: 'હેતલબેન પટેલ',
      city: 'સુરત, ગુજરાત',
      quote: '"સવારે અને રાત્રે નવશેકા ગરમ પાણી સાથે 1 ચમચી Detox Powder લેવાથી પહેલા જ મહિને શરીર હળવું લાગ્યું."',
    },
    {
      headline: '45 દિવસમાં કમર 36 થી 32 ઇંચ',
      sublabel: 'બેઠાડું જીવન છતાં કમર અને પેટ અંદર ગયું',
      beforeStat: '36"',
      afterStat: '32"',
      deltaLabel: '-4 ઇંચ',
      duration: '45 દિવસ',
      personName: 'પરેશભાઈ શાહ',
      city: 'અમદાવાદ, ગુજરાત',
      quote: '"જૂના કપડાં ફરી ફિટ થવા લાગ્યા અને ગેસ-અપચાની તકલીફ દૂર થઈ."',
    },
    {
      headline: '60 દિવસમાં 10 કિલો વજન ઘટાડો',
      sublabel: 'નિયમિત સેવનથી સંપૂર્ણ ટ્રાન્સફોર્મેશન',
      beforeStat: '92 kg',
      afterStat: '82 kg',
      deltaLabel: '-10.0 kg',
      duration: '60 દિવસ',
      personName: 'નિમિષાબેન દેસાઈ',
      city: 'વડોદરા, ગુજરાત',
      quote: '"પ્રેગ્નન્સી પછી વધેલું વજન આયુર્વેદિક રીતે કોઈ કમજોરી વગર ઘટ્યું."',
    },
    {
      headline: 'પાચન અને મેટાબોલિઝમમાં ઝડપી સુધારો',
      sublabel: 'ખોરાકનું યોગ્ય પાચન અને ક્રેવિંગ્સ પર કંટ્રોલ',
      beforeStat: '76 kg',
      afterStat: '70.5 kg',
      deltaLabel: '-5.5 kg',
      duration: '35 દિવસ',
      personName: 'રાજેશભાઈ ઠાકોર',
      city: 'રાજકોટ, ગુજરાત',
      quote: '"સાંજે જંક ફૂડ ખાવાની ઈચ્છા ઓછી થઈ અને આખો દિવસ એનર્જી લેવલ વધ્યું."',
    },
    {
      headline: 'ઘૂંટણના દુખાવામાં રાહત અને ફિટ બોડી',
      sublabel: 'વધારાનો ભાર ઓછો થતા ચાલવા-ફરવામાં સ્ફૂર્તિ',
      beforeStat: '88 kg',
      afterStat: '80 kg',
      deltaLabel: '-8.0 kg',
      duration: '50 દિવસ',
      personName: 'ભારતીબેન ચૌહાણ',
      city: 'ભાવનગર, ગુજરાત',
      quote: '"દાદર ચડવામાં શ્વાસ ચડતો હતો, હવે આખો દિવસ તાજગી અનુભવાય છે."',
    },
    {
      headline: 'નેચરલ અને સેફ ફિટનેસ પરિણામ',
      sublabel: 'કોઈ સાઇડ ઇફેક્ટ વગર સ્થાયી વજન નિયંત્રણ',
      beforeStat: '79 kg',
      afterStat: '72 kg',
      deltaLabel: '-7.0 kg',
      duration: '45 દિવસ',
      personName: 'જયદીપભાઈ મહેતા',
      city: 'જામનગર, ગુજરાત',
      quote: '"GMP અને FSSAI સર્ટિફાઇડ હોવાથી પૂરા વિશ્વાસ સાથે નિયમિત ઉપયોગ કર્યો."',
    },
  ];

  const resultsCard = document.getElementById('resultsCard');
  const resultsDots = document.getElementById('resultsDots');
  let resultIndex = 0;
  let resultTimer = null;
  let resultPaused = false;

  const renderResultSlide = (index) => {
    const item = RESULT_SLIDES[index];
    if (!item || !resultsCard) return;

    const setTxt = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setTxt('resDuration', `સમયગાળો: ${item.duration}`);
    setTxt('resTopDelta', `પરિણામ: ${item.deltaLabel}`);
    setTxt('resBefore', item.beforeStat);
    setTxt('resAfter', item.afterStat);
    setTxt('resDeltaPill', item.deltaLabel);
    setTxt('resHeadline', item.headline);
    setTxt('resSublabel', item.sublabel);
    setTxt('resQuote', item.quote);
    setTxt('resPersonCity', `${item.personName} · ${item.city} · `);

    if (resultsDots) {
      Array.from(resultsDots.children).forEach((dot, i) => {
        dot.classList.toggle('is-active', i === index);
        dot.setAttribute('aria-selected', String(i === index));
      });
    }
  };

  if (resultsCard && resultsDots) {
    RESULT_SLIDES.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'results-dot' + (idx === 0 ? ' is-active' : '');
      dot.setAttribute('aria-label', `સ્લાઇડ ${idx + 1}`);
      dot.setAttribute('aria-selected', String(idx === 0));
      dot.addEventListener('click', () => {
        resultIndex = idx;
        renderResultSlide(resultIndex);
      });
      resultsDots.appendChild(dot);
    });

    document.getElementById('resPrevBtn')?.addEventListener('click', () => {
      resultIndex = (resultIndex - 1 + RESULT_SLIDES.length) % RESULT_SLIDES.length;
      renderResultSlide(resultIndex);
    });

    document.getElementById('resNextBtn')?.addEventListener('click', () => {
      resultIndex = (resultIndex + 1) % RESULT_SLIDES.length;
      renderResultSlide(resultIndex);
    });

    resultsCard.addEventListener('mouseenter', () => {
      resultPaused = true;
    });
    resultsCard.addEventListener('mouseleave', () => {
      resultPaused = false;
    });

    renderResultSlide(0);
    resultTimer = window.setInterval(() => {
      if (!resultPaused) {
        resultIndex = (resultIndex + 1) % RESULT_SLIDES.length;
        renderResultSlide(resultIndex);
      }
    }, 5000);
  }

  // 5. Order & Doctor Appointment Popup Modal + Form Validation & WhatsApp Integration
  const MSG_PHONE_EMPTY = '⚠️ કૃપા કરીને તમારો મોબાઈલ નંબર લખો.';
  const MSG_PHONE_SHORT = '⚠️ મોબાઈલ નંબર અધૂરો છે. કૃપા કરીને પૂરો નંબર લખો.';
  const MSG_PHONE_INVALID = '⚠️ કૃપા કરીને સાચો મોબાઈલ નંબર લખો.';
  const MSG_NAME_EMPTY = '⚠️ કૃપા કરીને તમારું પૂરું નામ લખો.';
  const MSG_ADDRESS_EMPTY = '⚠️ કૃપા કરીને પૂરું સરનામું અને પિનકોડ લખો.';
  const MSG_APPT_DETAILS_EMPTY = '⚠️ કૃપા કરીને તમારું શહેર અને સ્વાસ્થ્ય સમસ્યાની ટૂંકી વિગત લખો.';

  const orderModalOverlay = document.getElementById('orderModalOverlay');
  const openOrderModalBtn = document.getElementById('openOrderModalBtn');
  const closeOrderModalBtn = document.getElementById('closeOrderModalBtn');
  const serviceTypeSelect = document.getElementById('serviceTypeSelect');
  const addressFieldLabel = document.getElementById('addressFieldLabel');
  const orderSubmitBtnText = document.getElementById('orderSubmitBtnText');

  const orderForm = document.getElementById('orderLeadForm');
  const nameInput = document.getElementById('nameInput');
  const phoneInput = document.getElementById('phoneInput');
  const addressInput = document.getElementById('addressInput');
  const bannerEl = document.getElementById('formAlertBanner');
  const phoneErrorEl = document.getElementById('phoneErrorMsg');
  const receiptCard = document.getElementById('orderReceiptCard');
  const resetOrderBtn = document.getElementById('resetOrderBtn');

  const orderModalTriggers = document.querySelectorAll('[data-open-order-modal], #openOrderModalBtn');
  let lastModalTrigger = openOrderModalBtn;
  let isOrderModalOpen = false;
  let hasModalHistoryEntry = false;
  let closeModalTimeoutId = null;

  if (window.history && window.history.state && window.history.state.__sunshineOrderModal) {
    try {
      const cleanState = { ...window.history.state };
      delete cleanState.__sunshineOrderModal;
      window.history.replaceState(cleanState, '', window.location.href);
    } catch {
      // Ignore history restrictions
    }
  }

  const openOrderModal = (e) => {
    if (!orderModalOverlay || isOrderModalOpen) return;
    if (e && e.currentTarget instanceof HTMLElement) {
      lastModalTrigger = e.currentTarget;
    }
    if (closeModalTimeoutId !== null) {
      window.clearTimeout(closeModalTimeoutId);
      closeModalTimeoutId = null;
    }

    isOrderModalOpen = true;
    if (window.history && typeof window.history.pushState === 'function' && !hasModalHistoryEntry) {
      try {
        window.history.pushState(
          { ...(window.history.state || {}), __sunshineOrderModal: true },
          '',
          window.location.href
        );
        hasModalHistoryEntry = true;
      } catch {
        // Ignore history restrictions
      }
    }

    orderModalOverlay.removeAttribute('hidden');
    document.body.classList.add('modal-open');
    requestAnimationFrame(() => {
      orderModalOverlay.classList.add('is-open');
    });
    if (serviceTypeSelect && orderForm && orderForm.style.display !== 'none') {
      serviceTypeSelect.focus({ preventScroll: true });
    } else if (closeOrderModalBtn) {
      closeOrderModalBtn.focus({ preventScroll: true });
    }
  };

  const closeOrderModal = (fromPopState = false) => {
    if (!orderModalOverlay || !isOrderModalOpen) return;
    isOrderModalOpen = false;

    if (!fromPopState && hasModalHistoryEntry && window.history && typeof window.history.back === 'function') {
      hasModalHistoryEntry = false;
      try {
        window.history.back();
      } catch {
        // Ignore history restrictions
      }
    } else if (fromPopState) {
      hasModalHistoryEntry = false;
    }

    orderModalOverlay.classList.remove('is-open');
    document.body.classList.remove('modal-open');
    closeModalTimeoutId = window.setTimeout(() => {
      closeModalTimeoutId = null;
      if (!orderModalOverlay.classList.contains('is-open')) {
        orderModalOverlay.setAttribute('hidden', '');
      }
    }, 200);
    (lastModalTrigger || openOrderModalBtn)?.focus({ preventScroll: true });
  };

  window.addEventListener('popstate', () => {
    if (isOrderModalOpen) {
      closeOrderModal(true);
    } else {
      hasModalHistoryEntry = false;
    }
  });

  orderModalTriggers.forEach((btn) => {
    btn.addEventListener('click', openOrderModal);
  });
  if (closeOrderModalBtn) {
    closeOrderModalBtn.addEventListener('click', () => closeOrderModal(false));
  }
  if (orderModalOverlay) {
    orderModalOverlay.addEventListener('click', (e) => {
      if (e.target === orderModalOverlay) closeOrderModal(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOrderModalOpen) {
        closeOrderModal(false);
      }
    });
  }

  const syncServiceTypeFields = () => {
    const isAppointment = serviceTypeSelect?.value === 'appointment';
    if (addressFieldLabel) {
      addressFieldLabel.textContent = isAppointment
        ? 'શહેર અને સમસ્યાની વિગત (City & Health Concern)'
        : 'પૂરું સરનામું (Full Address with pincode)';
    }
    if (addressInput) {
      addressInput.placeholder = isAppointment
        ? 'તમારું શહેર અને વજન / સ્વાસ્થ્ય અંગે ટૂંકી વિગત લખો'
        : 'ઘર નંબર, સોસાયટી, શહેર, પિનકોડ';
    }
    if (orderSubmitBtnText) {
      orderSubmitBtnText.textContent = isAppointment
        ? 'WhatsApp પર અપોઇન્ટમેન્ટ બુક કરો!'
        : 'WhatsApp પર ઓર્ડર કરો!';
    }
  };

  if (serviceTypeSelect) {
    serviceTypeSelect.addEventListener('change', syncServiceTypeFields);
    syncServiceTypeFields();
  }

  const normalizePhoneDigits = (value) => {
    let d = String(value || '').replace(/\D/g, '');
    if (d.length >= 12 && d.indexOf('91') === 0) {
      const after91 = d.slice(2);
      if (after91.length >= 10) d = after91.slice(0, 10);
    }
    if (d.length === 11 && d.charAt(0) === '0') {
      d = d.slice(1);
    }
    return d;
  };

  const validateIndianMobile = (digits) => {
    if (!digits) return { ok: false, msg: MSG_PHONE_EMPTY };
    if (digits.length < 10) return { ok: false, msg: MSG_PHONE_SHORT };
    if (digits.length !== 10 || !/^[6-9][0-9]{9}$/.test(digits)) {
      return { ok: false, msg: MSG_PHONE_INVALID };
    }
    return { ok: true, digits };
  };

  const WHATSAPP_NUMBER = '918866540365';
  const whatsappOrderLink = document.getElementById('whatsappOrderLink');

  const buildWhatsAppOrderUrl = (receipt) => {
    const isAppointment = receipt.serviceType === 'appointment';
    const lines = isAppointment
      ? [
          '👩‍⚕️ *નવી ડૉક્ટર અપોઇન્ટમેન્ટ — Sunshine Ayurveda*',
          `રેફરન્સ નંબર: ${receipt.orderId}`,
          'પસંદગી: ડૉક્ટર સાથે અપોઇન્ટમેન્ટ / પરામર્શ (Dr. Chandrika)',
          `નામ: ${receipt.name}`,
          `મોબાઈલ નંબર: ${receipt.phone}`,
          `શહેર અને વિગત: ${receipt.address}`,
        ]
      : [
          '🌿 *નવો ઓર્ડર — Sunshine Ayushuddhi Detox Powder*',
          `ઓર્ડર નંબર: ${receipt.orderId}`,
          'પ્રોડક્ટ: Ayushuddhi Detox Powder (200 g)',
          `રકમ: ₹${receipt.amount} (Cash on Delivery)`,
          `નામ: ${receipt.name}`,
          `મોબાઈલ નંબર: ${receipt.phone}`,
          `સરનામું: ${receipt.address}`,
        ];
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const showReceipt = (receipt) => {
    if (!receiptCard || !orderForm) return;
    const isAppointment = receipt.serviceType === 'appointment';
    const recHeading = document.getElementById('recHeading');
    const recSub = document.getElementById('recSub');
    const recServiceType = document.getElementById('recServiceType');
    const recAddressLabel = document.getElementById('recAddressLabel');
    const recAmountRow = document.getElementById('recAmountRow');
    const whatsappLinkText = document.getElementById('whatsappLinkText');

    if (recHeading) {
      recHeading.textContent = isAppointment
        ? 'તમારી અપોઇન્ટમેન્ટ વિનંતી નોંધાઈ ગઈ છે!'
        : 'તમારો ઓર્ડર નોંધાઈ ગયો છે!';
    }
    if (recSub) {
      recSub.textContent = isAppointment
        ? 'અપોઇન્ટમેન્ટ કન્ફર્મ કરવા નીચેના બટનથી WhatsApp (+91 88665 40365) પર મેસેજ Send કરો.'
        : 'ઓર્ડર કન્ફર્મ કરવા નીચેના બટનથી WhatsApp (+91 88665 40365) પર મેસેજ Send કરો.';
    }
    if (recServiceType) {
      recServiceType.textContent = isAppointment
        ? 'ડૉક્ટર સાથે અપોઇન્ટમેન્ટ / પરામર્શ'
        : 'Ayushuddhi Detox Powder (200 g)';
    }
    if (recAddressLabel) {
      recAddressLabel.textContent = isAppointment ? 'શહેર / વિગત:' : 'સરનામું:';
    }
    if (recAmountRow) {
      recAmountRow.style.display = isAppointment ? 'none' : 'flex';
    }
    if (whatsappLinkText) {
      whatsappLinkText.textContent = isAppointment
        ? 'WhatsApp પર અપોઇન્ટમેન્ટ મોકલો'
        : 'WhatsApp પર ઓર્ડર મોકલો';
    }

    document.getElementById('recOrderId').textContent = receipt.orderId;
    document.getElementById('recName').textContent = receipt.name;
    document.getElementById('recPhone').textContent = receipt.phone;
    document.getElementById('recAddress').textContent = receipt.address;
    document.getElementById('recAmount').textContent = `₹${receipt.amount}`;
    if (whatsappOrderLink) {
      whatsappOrderLink.setAttribute('href', buildWhatsAppOrderUrl(receipt));
    }
    orderForm.style.display = 'none';
    receiptCard.classList.add('is-visible');
  };

  // Restore saved order if present
  try {
    const saved = localStorage.getItem(ORDER_STORAGE_KEY);
    if (saved) {
      showReceipt(JSON.parse(saved));
    }
  } catch {
    // Ignore storage errors
  }

  if (phoneInput) {
    phoneInput.addEventListener('input', () => {
      let v = phoneInput.value.replace(/[^\d+]/g, '');
      if (v.length > 13) v = v.slice(0, 13);
      if (phoneInput.value !== v) phoneInput.value = v;
      if (phoneErrorEl && phoneErrorEl.classList.contains('is-visible')) {
        const check = validateIndianMobile(normalizePhoneDigits(v));
        if (check.ok) {
          phoneInput.classList.remove('is-invalid');
          phoneErrorEl.classList.remove('is-visible');
          phoneErrorEl.textContent = '';
          if (bannerEl) bannerEl.classList.remove('is-visible');
        }
      }
    });
  }

  if (orderForm) {
    orderForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (bannerEl) {
        bannerEl.classList.remove('is-visible');
        bannerEl.textContent = '';
      }
      if (phoneInput && phoneErrorEl) {
        phoneInput.classList.remove('is-invalid');
        phoneErrorEl.classList.remove('is-visible');
        phoneErrorEl.textContent = '';
      }

      const serviceType = serviceTypeSelect?.value === 'appointment' ? 'appointment' : 'product';
      const trimmedName = (nameInput?.value || '').trim();
      const trimmedAddress = (addressInput?.value || '').trim();
      const phoneCheck = validateIndianMobile(normalizePhoneDigits(phoneInput?.value || ''));

      if (!trimmedName) {
        if (bannerEl) {
          bannerEl.textContent = MSG_NAME_EMPTY;
          bannerEl.classList.add('is-visible');
        }
        nameInput?.focus();
        return;
      }

      if (!phoneCheck.ok || !phoneCheck.digits) {
        const msg = phoneCheck.msg || MSG_PHONE_INVALID;
        if (phoneInput && phoneErrorEl) {
          phoneInput.classList.add('is-invalid');
          phoneErrorEl.textContent = msg;
          phoneErrorEl.classList.add('is-visible');
        }
        if (bannerEl) {
          bannerEl.textContent = msg;
          bannerEl.classList.add('is-visible');
        }
        phoneInput?.focus();
        return;
      }

      if (!trimmedAddress) {
        if (bannerEl) {
          bannerEl.textContent = serviceType === 'appointment' ? MSG_APPT_DETAILS_EMPTY : MSG_ADDRESS_EMPTY;
          bannerEl.classList.add('is-visible');
        }
        addressInput?.focus();
        return;
      }

      const receipt = {
        orderId: `SS-${Math.floor(100000 + Math.random() * 900000)}`,
        serviceType,
        name: trimmedName,
        phone: phoneCheck.digits,
        address: trimmedAddress,
        amount: OFFER_PRICE,
      };

      try {
        localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(receipt));
      } catch {
        // Ignore storage errors
      }
      showReceipt(receipt);

      if (whatsappOrderLink) {
        whatsappOrderLink.click();
      }
    });
  }

  if (resetOrderBtn && orderForm && receiptCard) {
    resetOrderBtn.addEventListener('click', () => {
      try {
        localStorage.removeItem(ORDER_STORAGE_KEY);
      } catch {
        // Ignore
      }
      receiptCard.classList.remove('is-visible');
      orderForm.style.display = 'flex';
      orderForm.reset();
      syncServiceTypeFields();
    });
  }

  // 6. Interactive FAQ Accordion
  document.querySelectorAll('.faq-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const parent = btn.closest('.faq-item');
      if (!parent) return;
      const wasOpen = parent.classList.contains('is-open');

      document.querySelectorAll('.faq-item').forEach((item) => {
        item.classList.remove('is-open');
        const b = item.querySelector('.faq-btn');
        if (b) b.setAttribute('aria-expanded', 'false');
      });

      if (!wasOpen) {
        parent.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // 7. Interactive Ingredients / Features Reveal Button
  const ingredientsToggleBtn = document.getElementById('ingredientsToggleBtn');
  const ingredientsPanel = document.getElementById('ingredientsPanel');

  if (ingredientsToggleBtn && ingredientsPanel) {
    const toggleBadge = ingredientsToggleBtn.querySelector('[data-toggle-badge]');
    ingredientsToggleBtn.addEventListener('click', () => {
      const isHidden = ingredientsPanel.hasAttribute('hidden');
      if (isHidden) {
        ingredientsPanel.removeAttribute('hidden');
        ingredientsToggleBtn.setAttribute('aria-expanded', 'true');
        if (toggleBadge) toggleBadge.textContent = 'છુપાવો ▲';
      } else {
        ingredientsPanel.setAttribute('hidden', '');
        ingredientsToggleBtn.setAttribute('aria-expanded', 'false');
        if (toggleBadge) toggleBadge.textContent = 'વિગત જુઓ';
      }
    });
  }

  // 9. Interactive Certificates Reveal Button
  const certToggleBtn = document.getElementById('certToggleBtn');
  const certPanel = document.getElementById('certPanel');

  if (certToggleBtn && certPanel) {
    const toggleBadge = certToggleBtn.querySelector('[data-toggle-badge]');
    certToggleBtn.addEventListener('click', () => {
      const isHidden = certPanel.hasAttribute('hidden');
      if (isHidden) {
        certPanel.removeAttribute('hidden');
        certToggleBtn.setAttribute('aria-expanded', 'true');
        if (toggleBadge) toggleBadge.textContent = 'છુપાવો ▲';
      } else {
        certPanel.setAttribute('hidden', '');
        certToggleBtn.setAttribute('aria-expanded', 'false');
        if (toggleBadge) toggleBadge.textContent = '4 પ્રમાણ-પત્ર જુઓ';
      }
    });
  }

  // 10. Smooth Scroll-Reveal Animations (compositor-only opacity + transform)
  const revealTargets = Array.from(
    document.querySelectorAll(
      '.sec-head, .symptom-card, .conseq-card, .offer-pack-card, .faq-item, [data-reveal]'
    )
  ).filter((el) => !el.closest('[hidden], .timeline-collapsible, .ingredients-collapsible, .cert-collapsible'));
  const reducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  revealTargets.forEach((el) => {
    if (!el.hasAttribute('data-reveal')) el.setAttribute('data-reveal', '');
  });

  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealTargets.forEach((el) => el.classList.add('is-revealed'));
  } else {
    const revealIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            revealIo.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.04, rootMargin: '40px 0px -10px 0px' }
    );
    revealTargets.forEach((el) => revealIo.observe(el));
  }

  // 11. Looping 2-Hour Offer Countdown Timers
  const offerTimers = document.querySelectorAll('.offer-loop-timer, [data-offer-timer], #offerLoopTimer');
  if (offerTimers.length > 0) {
    const TWO_HOURS_SEC = 2 * 60 * 60;
    let timerInterval = null;

    const pad = (n) => (n < 10 ? `0${n}` : `${n}`);

    const renderOfferTimers = () => {
      const elapsedSec = Math.floor(Date.now() / 1000) % TWO_HOURS_SEC;
      const remaining = TWO_HOURS_SEC - elapsedSec;
      const hrs = Math.floor(remaining / 3600);
      const mins = Math.floor((remaining % 3600) / 60);
      const secs = remaining % 60;
      const timeStr = `⏳ ${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
      offerTimers.forEach((el) => {
        el.textContent = timeStr;
      });
    };

    const startOfferTimers = () => {
      if (timerInterval !== null) return;
      renderOfferTimers();
      timerInterval = window.setInterval(renderOfferTimers, 1000);
    };

    const stopOfferTimers = () => {
      if (timerInterval === null) return;
      window.clearInterval(timerInterval);
      timerInterval = null;
    };

    startOfferTimers();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stopOfferTimers();
      } else {
        startOfferTimers();
      }
    });
  }
});

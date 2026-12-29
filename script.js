/* ==========================================================================
   Sunshine Ayushuddhi Detox Powder - Pure Vanilla JavaScript
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // 0. Branded Fast Preloader (non-blocking, quick fade with 450ms failsafe)
  const preloader = document.getElementById('pagePreloader');
  const preloaderBar = document.getElementById('preloaderBar');
  if (preloader) {
    let preloaderDone = false;

    const setProgress = (pct) => {
      if (preloaderBar) preloaderBar.style.width = `${pct}%`;
    };

    const hidePreloader = () => {
      if (preloaderDone) return;
      preloaderDone = true;
      setProgress(100);
      document.body.classList.remove('is-preloading');
      preloader.classList.add('is-hidden');
      window.setTimeout(() => {
        preloader.style.display = 'none';
      }, 260);
    };

    document.body.classList.remove('is-preloading');
    setProgress(65);
    const isDesktop = window.matchMedia && window.matchMedia('(min-width: 768px)').matches;
    const criticalImg = document.querySelector(
      isDesktop ? '.hero-desktop-media img' : '.hero-mobile-img'
    );

    if (criticalImg && !criticalImg.complete) {
      criticalImg.addEventListener('load', hidePreloader, { once: true });
      criticalImg.addEventListener('error', hidePreloader, { once: true });
      window.setTimeout(hidePreloader, 450);
    } else {
      hidePreloader();
    }
  }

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

  // 2. Smooth Scroll to Order Form + Sticky CTA Visibility
  const orderSection = document.getElementById('order-form');
  const stickyCta = document.getElementById('stickyCta');

  document.querySelectorAll('[data-scroll-order]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (orderSection) {
        orderSection.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  const updateStickyVisibility = () => {
    if (!orderSection || !stickyCta) return;
    const rect = orderSection.getBoundingClientRect();
    const isVisible = rect.top < window.innerHeight && rect.bottom >= 0;
    stickyCta.classList.toggle('is-hidden', isVisible);
  };

  updateStickyVisibility();
  window.addEventListener('scroll', updateStickyVisibility, { passive: true });
  window.addEventListener('resize', updateStickyVisibility);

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
          if (Math.abs(track.scrollLeft - Math.round(scrollAcc)) > 3) {
            scrollAcc = track.scrollLeft;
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
        } else {
          scrollAcc = track.scrollLeft;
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

  // 5. Gujarati Order Form Validation & Confirmation Receipt
  const MSG_PHONE_EMPTY = '⚠️ કૃપા કરીને તમારો મોબાઈલ નંબર લખો.';
  const MSG_PHONE_SHORT = '⚠️ મોબાઈલ નંબર અધૂરો છે. કૃપા કરીને પૂરો નંબર લખો.';
  const MSG_PHONE_INVALID = '⚠️ કૃપા કરીને સાચો મોબાઈલ નંબર લખો.';
  const MSG_NAME_EMPTY = '⚠️ કૃપા કરીને તમારું પૂરું નામ લખો.';
  const MSG_ADDRESS_EMPTY = '⚠️ કૃપા કરીને પૂરું સરનામું અને પિનકોડ લખો.';

  const orderForm = document.getElementById('orderLeadForm');
  const nameInput = document.getElementById('nameInput');
  const phoneInput = document.getElementById('phoneInput');
  const addressInput = document.getElementById('addressInput');
  const bannerEl = document.getElementById('formAlertBanner');
  const phoneErrorEl = document.getElementById('phoneErrorMsg');
  const receiptCard = document.getElementById('orderReceiptCard');
  const resetOrderBtn = document.getElementById('resetOrderBtn');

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
    const lines = [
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
          bannerEl.textContent = MSG_ADDRESS_EMPTY;
          bannerEl.classList.add('is-visible');
        }
        addressInput?.focus();
        return;
      }

      const receipt = {
        orderId: `SS-${Math.floor(100000 + Math.random() * 900000)}`,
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

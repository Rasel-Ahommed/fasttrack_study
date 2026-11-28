(function ($) {
  'use strict';

  // Keep a single Lenis instance available to every scroll control.
  let lenisInstance = null;

  //============================ Scroll To Top Js Start ========================
  var btn = $('.scroll-top');

  $(window).on('scroll', function () {
    if ($(window).scrollTop() > 300) {
      btn.addClass('show');
    } else {
      btn.removeClass('show');
    }
  });

  btn.on('click', function (e) {
    e.preventDefault();

    if (lenisInstance) {
      lenisInstance.scrollTo(0, {
        duration: 1.35,
      });
      return;
    }

    window.scrollTo({
      top: 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
    });
  });
  //============================ Scroll To Top Js End ========================

   // ============================ Smooth Scroll Start ============================
  $(document).ready(function () {
    initializeLenis();
    initializeBannerGsapAnimation();
    initializeAboutGsapAnimation();
    initializeHowWorkGsapAnimation();
    initializeRevealGsapAnimation();
  });

  // ============================ GSAP Animation Start ============================
  function canAnimate() {
    return (
      typeof gsap !== 'undefined' &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function canScrollAnimate() {
    if (!canAnimate() || typeof ScrollTrigger === 'undefined') return false;
    gsap.registerPlugin(ScrollTrigger);
    return true;
  }

  // Banner: content fades up after the preloader is gone
  function initializeBannerGsapAnimation() {
    const items = document.querySelectorAll('[data-banner-reveal]');
    const thumb = document.querySelector('[data-banner-thumb]');
    if (!canAnimate() || (!items.length && !thumb)) return;

    gsap.set(items, { autoAlpha: 0, y: 28 });
    if (thumb) gsap.set(thumb, { autoAlpha: 0, scale: 0.97 });

    $(window).on('load', function () {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, delay: 0.25 });
      tl.to(items, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.1 });
      if (thumb) tl.to(thumb, { autoAlpha: 1, scale: 1, duration: 1.1 }, 0.15);
    });
  }

  // About: key facts appear one after another
  function initializeAboutGsapAnimation() {
    const facts = document.querySelectorAll('[data-about-fact]');
    if (!facts.length || !canScrollAnimate()) return;

    gsap.from(facts, {
      autoAlpha: 0,
      y: 30,
      duration: 0.8,
      stagger: 0.1,
      ease: 'power3.out',
      scrollTrigger: { trigger: facts[0].parentElement, start: 'top 80%', once: true },
    });
  }

  // How it works: steps slide in along the timeline
  function initializeHowWorkGsapAnimation() {
    const steps = document.querySelectorAll('[data-how-step]');
    if (!steps.length || !canScrollAnimate()) return;

    gsap.from(steps, {
      autoAlpha: 0,
      x: -24,
      duration: 0.8,
      stagger: 0.12,
      ease: 'power3.out',
      scrollTrigger: { trigger: steps[0].parentElement, start: 'top 80%', once: true },
    });
  }

  // Generic reveal for cards and blocks marked with [data-reveal]
  function initializeRevealGsapAnimation() {
    const items = document.querySelectorAll('[data-reveal]');
    if (!items.length || !canScrollAnimate()) return;

    gsap.set(items, { autoAlpha: 0, y: 30 });
    ScrollTrigger.batch(items, {
      start: 'top 88%',
      once: true,
      onEnter: function (batch) {
        gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out' });
      },
    });
  }
  // ============================ GSAP Animation End ============================

  function initializeLenis() {
    if (
      typeof Lenis === 'undefined' ||
      lenisInstance ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    lenisInstance = new Lenis({
      duration: 1.35,
      easing: function (t) {
        return Math.min(1, 1.001 - Math.pow(2, -10 * t));
      },
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 0.75,
      touchMultiplier: 0.9,
      autoRaf: true,
      overscroll: true,
      prevent: function (node) {
        if (!(node instanceof Element)) return false;

        return Boolean(
          node.closest(
            '[data-lenis-prevent], .select2-results__options, .modal, .offcanvas__area, .product-sidebar'
          )
        );
      },
    });

    // Keep scroll-dependent UI and animation libraries in sync with Lenis.
    lenisInstance.on('scroll', function () {
      if (typeof ScrollTrigger !== 'undefined') {
        ScrollTrigger.update();
      }
    });

    function getHeaderOffset() {
      const header = document.querySelector('.header__area');
      return header ? -header.getBoundingClientRect().height : 0;
    }

    $(document).on(
      'click.lenisAnchors',
      'a[href*="#"]:not([href="#"]):not([data-bs-toggle]):not([data-sidebar-toggle])',
      function (e) {
        const linkUrl = new URL(this.href, window.location.href);
        const currentUrl = new URL(window.location.href);

        if (
          linkUrl.origin !== currentUrl.origin ||
          linkUrl.pathname.replace(/\/$/, '') !== currentUrl.pathname.replace(/\/$/, '') ||
          !linkUrl.hash
        ) {
          return;
        }

        const targetId = decodeURIComponent(linkUrl.hash.slice(1));
        const target = document.getElementById(targetId);

        if (!target) return;

        e.preventDefault();

        $('.offcanvas__area, .overlay').removeClass('active');

        lenisInstance.scrollTo(target, {
          offset: getHeaderOffset(),
          duration: 1.35,
          onComplete: function () {
            if (window.location.hash !== linkUrl.hash) {
              window.history.pushState(null, '', linkUrl.hash);
            }
          },
        });
      }
    );

    if (window.location.hash) {
      window.requestAnimationFrame(function () {
        const targetId = decodeURIComponent(window.location.hash.slice(1));
        const target = document.getElementById(targetId);

        if (target) {
          lenisInstance.scrollTo(target, {
            offset: getHeaderOffset(),
            immediate: true,
          });
        }
      });
    }
  }
  // ============================= Smooth Scroll End =============================


  // ========================= Header Sticky Js Start ==============
  $(window).on('scroll', function () {
    if ($(window).scrollTop() >= 300) {
      $('.header__area').addClass('fixed-header');
    } else {
      $('.header__area').removeClass('fixed-header');
    }
  });
  // ========================= Header Sticky Js End===================


  //============================ Offcanvas Js Start ============================
  $(document).on('click', '.menu__open', function () {
    $('.offcanvas__area, .overlay').addClass('active');
  });

  $(document).on('click', '.menu__close, .overlay', function () {
    $('.offcanvas__area, .overlay').removeClass('active');
  });

  // Dashboard sidebar (mobile / tablet)
  $(document).on('click', '[data-toggle="offcanvas-sidebar"]', function () {
    $($(this).data('target')).addClass('show');
    $('.overlay').addClass('active');
  });

  $(document).on('click', '.dashboard-sidebar__close, .overlay', function () {
    $('.dashboard-sidebar').removeClass('show');
    $('.overlay').removeClass('active');
  });

  //============================ Offcanvas Js End ==============================


  // ========================== Add Attribute For Bg Image Js Start =====================
  $('.bg--img').css('background-image', function () {
    var bg = 'url(' + $(this).data('background-image') + ')';
    return bg;
  });
  // ========================== Add Attribute For Bg Image Js End =====================


  // ========================= Odometer Js Start ===================
  if ($('.odometer').length > 0) {
    const startVisibleOdometers = function () {
      $('.odometer').each(function () {
        if ($(this).isInViewport()) {
          if (!$(this).data('odometer-started')) {
            $(this).data('odometer-started', true);
            this.innerHTML = $(this).data('odometer-final');
          }
        }
      });
    };

    $(window).on('scroll load', startVisibleOdometers);
  }
  // isInViewport helper function
  $.fn.isInViewport = function () {
    let elementTop = $(this).offset().top;
    let elementBottom = elementTop + $(this).outerHeight();
    let viewportTop = $(window).scrollTop();
    let viewportBottom = viewportTop + $(window).height();
    return elementBottom > viewportTop && elementTop < viewportBottom;
  };
  // ========================= Odometer Js End ===================


  // ========================= Magnific Popup Js Start ===================
  $('.promo__video__play').magnificPopup({
    type: 'iframe',
  });
  // ========================= Magnific Popup Js End ===================


  // ========================= Testimonial Swiper Js Start =====================
  const swiperTestimonials = new Swiper('.slider__class', {
    loop: true,
    speed: 1000,
    spaceBeteen: 32,
    grabCursor: true,
    effect: 'creative',
    creativeEffect: {
      prev: {
        scale: ['0.9'],
        opacity: 0,
      },
      next: {
        scale: ['0.9'],
        opacity: 0,
      },
    },
    autoplay: {
      delay: 3500,
      disableOnInteraction: false,
    },
    pagination: {
      el: '.swiper-pagination',
      clickable: true,
    },
  });
  // ========================= Testimonial Swiper Js End =====================


  // ========================= Blog Swiper Js Start =====================
  if ($('.blog__slider').length) {
    new Swiper('.blog__slider', {
      speed: 700,
      spaceBetween: 16,
      slidesPerView: 1.08,
      grabCursor: true,
      navigation: {
        nextEl: '.blog__nav-next',
        prevEl: '.blog__nav-prev',
      },
      breakpoints: {
        576: { slidesPerView: 1.6, spaceBetween: 20 },
        768: { slidesPerView: 2, spaceBetween: 24 },
        1200: { slidesPerView: 3, spaceBetween: 24 },
      },
    });
  }
  // ========================= Blog Swiper Js End =====================


  // ========================= Offer Countdown Js Start =====================
  $('[data-countdown]').each(function () {
    const $countdown = $(this);
    const endTime = new Date($countdown.data('countdown')).getTime();
    if (isNaN(endTime)) return;

    const pad = function (value) {
      return String(value).padStart(2, '0');
    };

    function updateCountdown() {
      const distance = Math.max(0, endTime - Date.now());
      $countdown.find('[data-countdown-days]').text(pad(Math.floor(distance / 86400000)));
      $countdown.find('[data-countdown-hours]').text(pad(Math.floor((distance / 3600000) % 24)));
      $countdown.find('[data-countdown-minutes]').text(pad(Math.floor((distance / 60000) % 60)));
      $countdown.find('[data-countdown-seconds]').text(pad(Math.floor((distance / 1000) % 60)));
      if (distance === 0) clearInterval(timer);
    }

    const timer = setInterval(updateCountdown, 1000);
    updateCountdown();
  });
  // ========================= Offer Countdown Js End =====================


  // ========================= Active Menu Link Js Start =====================
  (function () {
    const page = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    $('.header__menu-link, .offcanvas__menu-link').each(function () {
      const href = ($(this).attr('href') || '').split('#')[0].toLowerCase();
      if (href === page) $(this).addClass('active');
    });
    // Courses parent is active on course pages
    if (page === 'ielts-course.html' || page === 'pte.html') {
      $('.header__menu-item--sub > .header__menu-link').addClass('active');
    }
  })();
  // ========================= Active Menu Link Js End =====================


  // ========================= AI Report Bars Js Start =====================
  // Fills each criteria bar from data-value / data-max (re-runs when a skill tab opens)
  function fillAiBars(scope) {
    $(scope).find('.ai-report__fill').each(function () {
      const value = parseFloat($(this).data('value'));
      const max = parseFloat($(this).data('max')) || 1;
      const $bar = $(this).css('width', 0);
      window.requestAnimationFrame(function () { $bar.css('width', Math.min(100, (value / max) * 100) + '%'); });
    });
  }
  fillAiBars('.ai-report .tab-pane.active');
  $('.ai-skill').on('shown.bs.tab', function () {
    fillAiBars($(this).data('bs-target'));
  });
  // ========================= AI Report Bars Js End =====================


  // ========================= Result Band Track Js Start =====================
  // Draws the band bar on each result card (scale: band 4 to band 9)
  $('.result-card__track').each(function () {
    const min = 4;
    const max = 9;
    const pct = function (v) { return ((Math.max(min, Math.min(max, v)) - min) / (max - min)) * 100; };
    const from = pct(parseFloat($(this).data('from')));
    const to = pct(parseFloat($(this).data('to')));
    const $gain = $(this).find('.result-card__track-gain');
    $(this).find('.result-card__track-start').css('width', from + '%');
    $gain.css('left', from + '%');
    window.requestAnimationFrame(function () { $gain.css('width', (to - from) + '%'); });
  });
  // ========================= Result Band Track Js End =====================


  // ========================= IELTS Tools Js Start =====================
  // IELTS rounds the average to the nearest half band (.25 up to .5, .75 up to next band)
  function roundBand(avg) {
    const base = Math.floor(avg);
    const frac = avg - base;
    if (frac < 0.25) return base;
    if (frac < 0.75) return base + 0.5;
    return base + 1;
  }

  function formatBand(value) {
    return Number(value).toFixed(1);
  }

  // Overall band calculator
  $('[data-band-calc]').each(function () {
    const $calc = $(this);
    const $inputs = $calc.find('[data-band-input]');
    const defaults = [6.5, 6.5, 6.0, 6.5];

    $inputs.each(function (i) {
      for (let band = 9; band >= 0; band -= 0.5) {
        $(this).append(new Option(formatBand(band), band, false, band === defaults[i]));
      }
    });

    function update() {
      let total = 0;
      $inputs.each(function () { total += parseFloat($(this).val()); });
      const avg = total / $inputs.length;
      const avgText = String(Math.round(avg * 1000) / 1000);
      $calc.find('[data-band-output]').text(formatBand(roundBand(avg)));
      $calc.find('[data-band-note]').text('Average ' + avgText + ', rounded to the nearest half band.');
    }

    $inputs.on('change', update);
    $calc.find('[data-band-reset]').on('click', function () {
      // trigger change.select2 so the styled dropdown shows the reset value too
      $inputs.each(function (i) { $(this).val(String(defaults[i])).trigger('change.select2'); });
      update();
    });
    update();
  });

  // Raw score converter (close estimate of the official conversion tables)
  const rawTables = {
    listening: [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [0, 0]],
    academic: [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [0, 0]],
    general: [[40, 9], [39, 8.5], [37, 8], [36, 7.5], [34, 7], [32, 6.5], [30, 6], [27, 5.5], [23, 5], [19, 4.5], [15, 4], [12, 3.5], [9, 3], [6, 2.5], [0, 0]],
  };

  $('[data-raw-converter]').each(function () {
    const $box = $(this);
    const $type = $box.find('[data-raw-type]');
    const $input = $box.find('[data-raw-input]');
    const $range = $box.find('[data-raw-range]');

    function update(value) {
      const raw = Math.max(0, Math.min(40, parseInt(value, 10) || 0));
      const table = rawTables[$type.val()];
      const band = table.find(function (row) { return raw >= row[0]; })[1];
      $input.val(raw);
      $range.val(raw);
      $box.find('[data-raw-output]').text(formatBand(band));
      $box.find('[data-raw-note]').text(raw + ' of 40 correct');
    }

    $input.on('input change', function () { update(this.value); });
    $range.on('input', function () { update(this.value); });
    $type.on('change', function () { update($input.val()); });
    update($input.val());
  });

  // Writing word counter
  $('[data-word-counter]').each(function () {
    const $box = $(this);
    const $input = $box.find('[data-word-input]');
    let target = 250;

    function update() {
      const text = $input.val().trim();
      const words = text ? text.split(/\s+/).length : 0;
      const percent = Math.min(100, Math.round((words / target) * 100));
      const done = words >= target;
      $box.find('[data-word-count]').text(words);
      $box.find('[data-char-count]').text($input.val().length);
      $box.find('[data-word-bar]').css('width', percent + '%').toggleClass('done', done);
      $box.find('[data-word-status]')
        .toggleClass('done', done)
        .text(done ? 'Good length. You reached ' + target + ' words.' : (target - words) + ' more words to reach ' + target);
    }

    $box.find('[data-word-target]').on('click', function () {
      $box.find('[data-word-target]').removeClass('active');
      $(this).addClass('active');
      target = parseInt($(this).data('word-target'), 10);
      update();
    });
    $input.on('input', update);
    update();
  });

  // Exam timer
  $('[data-exam-timer]').each(function () {
    const $box = $(this);
    const $display = $box.find('[data-timer-display]');
    const $toggle = $box.find('[data-timer-toggle]');
    let total = 60 * 60;
    let left = total;
    let timer = null;

    function render() {
      const m = Math.floor(left / 60);
      const sec = left % 60;
      $display.text(String(m).padStart(2, '0') + ':' + String(sec).padStart(2, '0'));
      $display.toggleClass('is-low', left > 0 && left <= 5 * 60);
      $box.find('[data-timer-bar]')
        .css('width', (total ? (left / total) * 100 : 0) + '%')
        .toggleClass('is-low', left > 0 && left <= 5 * 60);
    }

    function stop() {
      clearInterval(timer);
      timer = null;
      $toggle.html('<i class="las la-play"></i> ' + (left === total ? 'Start' : 'Resume'));
    }

    $toggle.on('click', function () {
      if (timer) return stop();
      if (left === 0) left = total;
      $toggle.html('<i class="las la-pause"></i> Pause');
      timer = setInterval(function () {
        left = Math.max(0, left - 1);
        render();
        if (left === 0) {
          stop();
          $display.text('Time is up');
        }
      }, 1000);
    });

    $box.find('[data-timer-reset]').on('click', function () {
      left = total;
      stop();
      render();
    });

    $box.find('[data-minutes]').on('click', function () {
      $box.find('[data-minutes]').removeClass('active');
      $(this).addClass('active');
      total = parseInt($(this).data('minutes'), 10) * 60;
      left = total;
      stop();
      render();
    });

    render();
  });

  // Tools page: highlight the tool currently in view
  const $toolLinks = $('.tools__nav-link');
  if ($toolLinks.length && 'IntersectionObserver' in window) {
    const toolObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        const $link = $toolLinks.filter('[href="#' + entry.target.id + '"]');
        $toolLinks.removeClass('active');
        $link.addClass('active');
        const nav = $link.parent()[0];
        if (nav && nav.scrollWidth > nav.clientWidth) {
          nav.scrollTo({ left: $link[0].offsetLeft - 8, behavior: 'smooth' });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $('.tool-block[id]').each(function () { toolObserver.observe(this); });
  }
  // ========================= IELTS Tools Js End =====================


  // ========================= Blog Filter Js Start =====================
  $('.blog-filter__btn').on('click', function () {
    const filter = $(this).data('filter');
    $('.blog-filter__btn').removeClass('active');
    $(this).addClass('active');
    let shown = 0;
    $('[data-filter-grid] > [data-category]').each(function () {
      const match = filter === 'all' || $(this).data('category') === filter;
      $(this).toggleClass('d-none', !match);
      if (match) shown++;
    });
    $('[data-filter-empty]').toggleClass('show', shown === 0);
  });
  // ========================= Blog Filter Js End =====================


  // ========================= Demo Form Feedback Js Start =====================
  // Shows a clear success message. Connect these forms to your backend later.
  $('[data-demo-form]').on('submit', function (e) {
    e.preventDefault();
    const $form = $(this);
    if (!this.checkValidity()) {
      this.reportValidity();
      return;
    }
    const dark = $form.closest('.footer').length > 0;
    $form.next('.form-feedback').remove();
    $('<div class="form-feedback' + (dark ? ' form-feedback--dark' : '') + '" role="status"><i class="las la-check-circle"></i></div>')
      .append(document.createTextNode($form.data('success') || 'Thank you! We received your message.'))
      .insertAfter($form);
    this.reset();
  });
  // ========================= Demo Form Feedback Js End =====================


  // ========================= Register Plan Preselect Js Start =====================
  if ($('[data-plan-select]').length) {
    const plan = (new URLSearchParams(window.location.search).get('plan') || '').replace(/[^a-z-]/g, '');
    if (plan && $('[data-plan-select] option[value="' + plan + '"]').length) {
      $('[data-plan-select]').val(plan);
    }
  }
  // ========================= Register Plan Preselect Js End =====================


  // ========================= Sticky Offer Tab Js Start =====================
  const $promo = $('[data-promo]');
  if ($promo.length) {
    const setPromo = function (open) {
      $promo.toggleClass('is-open', open);
      $promo.find('[data-promo-toggle]').attr('aria-expanded', open ? 'true' : 'false');
    };
    $promo.find('[data-promo-toggle]').on('click', function () {
      setPromo(!$promo.hasClass('is-open'));
    });
    $promo.find('[data-promo-close]').on('click', function () { setPromo(false); });
    $(document).on('keydown', function (e) { if (e.key === 'Escape') setPromo(false); });
    $(document).on('click', function (e) {
      if (!$(e.target).closest('[data-promo]').length) setPromo(false);
    });
  }
  // ========================= Sticky Offer Tab Js End =====================


  // ========================= Select2 Js Start =====================
  if ($('.select2').length) {
    $('.select2').each(function () {
      $(this).select2({
        width: '100%',
        // lists are short, so no search box
        minimumResultsForSearch: Infinity,
      });
    });
  }
  // ========================= Select2 Js End =====================


  // ========================= Show Hide Password Js Start ===================
  if ($('.password-show-hide').length) {
    $('.password-show-hide').each(function () {
      $(this).on('click', function () {
        let inputField = $(this).closest('.password__field').find('input');
        let openEye = $(this).find('.open-eye-icon');
        let closeEye = $(this).find('.close-eye-icon');

        if (inputField.attr('type') === "password") {
          inputField.attr('type', 'text');
          openEye.show();
          closeEye.hide();
        } else {
          inputField.attr('type', 'password');
          openEye.hide();
          closeEye.show();
        }
      });
    });
  }
  // ========================= Show Hide Password Js End ===================


  // ========================= Scroll Reveal Js Start ===================
  const sr = ScrollReveal({
    origin: 'top',
    distance: '60px',
    duration: 1500,
    delay: 100,
    reset: true,
  })

  sr.reveal('.class__name', {
    delay: 60,
    interval: 100,
    origin: 'bottom',
  })
  // ========================= Scroll Reveal Js End ===================


  // ========================== Table Data Label Js Start =====================
  Array.from(document.querySelectorAll('table')).forEach(table => {
    let heading = table.querySelectorAll('thead tr th');
    Array.from(table.querySelectorAll('tbody tr')).forEach((row) => {
      let columArray = Array.from(row.querySelectorAll('td'));
      if (columArray.length <= 1) return;
      columArray.forEach((colum, i) => {
        colum.setAttribute('data-label', heading[i].innerText)
      });
    });
  });
  // ========================== Table Data Label Js End =====================


  // ========================== Label Required Js Start =====================
  $.each($('input, select, textarea'), function (i, element) {
    if (element.hasAttribute('required')) {
      $(element).closest('.form-group').find('label').first().addClass('required');
    }
  });
  // ========================== Label Required Js End =====================


  // ========================= Preloader Js Start =====================
  $(window).on("load", function () {
    $(".preloader").fadeOut();
  })
  // ========================= Preloader Js End=====================

})(jQuery);

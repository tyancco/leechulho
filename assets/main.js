/* 이철호 Lee, Chul Ho — interface behaviour
   - sticky header state over the dark cover
   - mobile drawer
   - plate reveal on scroll
   - photo lightbox with keyboard / swipe / preloading
*/
(function () {
  'use strict';

  var doc = document;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------- header ---- */
  var header = doc.querySelector('.site-header');
  var hasCover = doc.body.hasAttribute('data-cover');
  if (header && hasCover) {
    var onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------------------------------------------------------- drawer ---- */
  var btn = doc.querySelector('.menu-btn');
  var drawer = doc.querySelector('.drawer');
  if (btn && drawer) {
    var setDrawer = function (open) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
      drawer.setAttribute('data-open', open ? 'true' : 'false');
      doc.body.setAttribute('data-locked', open ? 'true' : 'false');
      doc.body.classList.toggle('drawer-open', open);
      if (open) {
        var first = drawer.querySelector('a');
        if (first) first.focus({ preventScroll: true });
      } else {
        btn.focus({ preventScroll: true });
      }
    };
    btn.addEventListener('click', function () {
      setDrawer(btn.getAttribute('aria-expanded') !== 'true');
    });
    drawer.addEventListener('click', function (e) {
      if (e.target.closest('a')) setDrawer(false);
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.getAttribute('data-open') === 'true') setDrawer(false);
    });
  }

  /* --------------------------------------------------------- reveal ----- */
  var plates = doc.querySelectorAll('.plate__btn img');
  if (plates.length) {
    if (reduce || !('IntersectionObserver' in window)) {
      plates.forEach(function (img) { img.classList.add('is-in'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.02 });
      plates.forEach(function (img) { io.observe(img); });
    }
  }

  /* -------------------------------------------------------- lightbox ---- */
  var triggers = Array.prototype.slice.call(doc.querySelectorAll('[data-lightbox]'));
  if (!triggers.length) return;

  var items = triggers.map(function (el) {
    var fig = el.closest('figure');
    var cap = fig ? fig.querySelector('figcaption') : null;
    return {
      src: el.getAttribute('data-lightbox'),
      alt: (el.querySelector('img') || {}).alt || '',
      caption: cap ? cap.innerHTML : ''
    };
  });

  var lb = doc.createElement('div');
  lb.className = 'lb';
  lb.setAttribute('data-open', 'false');
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.setAttribute('aria-label', '작품 보기');
  lb.innerHTML = [
    '<div class="lb__bar">',
    '  <span class="lb__count" data-count></span>',
    '  <button class="lb__close" type="button" data-close aria-label="닫기 (Esc)">Close</button>',
    '</div>',
    '<div class="lb__stage">',
    '  <button class="lb__nav lb__nav--prev" type="button" data-prev aria-label="이전 작품">',
    '    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8"/></svg>',
    '  </button>',
    '  <img alt="" data-img>',
    '  <button class="lb__nav lb__nav--next" type="button" data-next aria-label="다음 작품">',
    '    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8"/></svg>',
    '  </button>',
    '</div>',
    '<div class="lb__foot">',
    '  <div class="lb__caption" data-caption></div>',
    '</div>'
  ].join('\n');
  doc.body.appendChild(lb);

  var img = lb.querySelector('[data-img]');
  var capEl = lb.querySelector('[data-caption]');
  var countEl = lb.querySelector('[data-count]');
  var lastFocus = null;
  var index = 0;

  function preload(i) {
    if (i < 0 || i >= items.length) return;
    var im = new Image();
    im.src = items[i].src;
  }

  function show(i) {
    index = (i + items.length) % items.length;
    var it = items[index];
    img.classList.remove('is-ready');
    img.alt = it.alt;
    img.onload = function () { img.classList.add('is-ready'); };
    img.src = it.src;
    if (img.complete) img.classList.add('is-ready');
    capEl.innerHTML = it.caption;
    countEl.textContent = (index + 1) + ' / ' + items.length;
    preload(index + 1);
    preload(index - 1);
  }

  function open(i) {
    lastFocus = doc.activeElement;
    show(i);
    lb.setAttribute('data-open', 'true');
    doc.body.setAttribute('data-locked', 'true');
    lb.querySelector('[data-close]').focus({ preventScroll: true });
  }

  function close() {
    lb.setAttribute('data-open', 'false');
    doc.body.removeAttribute('data-locked');
    img.removeAttribute('src');
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }

  triggers.forEach(function (el, i) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      open(i);
    });
  });

  lb.addEventListener('click', function (e) {
    if (e.target.closest('[data-close]')) return close();
    if (e.target.closest('[data-prev]')) return show(index - 1);
    if (e.target.closest('[data-next]')) return show(index + 1);
    if (e.target === lb || e.target.classList.contains('lb__stage')) close();
  });

  doc.addEventListener('keydown', function (e) {
    if (lb.getAttribute('data-open') !== 'true') return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); show(index + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); show(index - 1); }
  });

  var x0 = null;
  var stage = lb.querySelector('.lb__stage');
  stage.addEventListener('touchstart', function (e) {
    x0 = e.touches[0].clientX;
  }, { passive: true });
  stage.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 45) show(index + (dx < 0 ? 1 : -1));
    x0 = null;
  }, { passive: true });
})();

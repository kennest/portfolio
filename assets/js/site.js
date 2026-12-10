/* site.js — interactions du portfolio (sans dépendance) */
(function () {
  'use strict';
  var doc = document;

  // En-tête : ombre au défilement
  var header = doc.querySelector('.site-header');
  function onScroll() { if (header) header.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Menu mobile
  var toggle = doc.querySelector('.nav-toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var open = doc.body.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    doc.querySelectorAll('.nav a').forEach(function (a) {
      a.addEventListener('click', function () {
        doc.body.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Lien actif selon la section visible
  var links = doc.querySelectorAll('.nav a[href^="#"]');
  if ('IntersectionObserver' in window && links.length) {
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && map[e.target.id]) {
          links.forEach(function (a) { a.classList.remove('is-active'); });
          map[e.target.id].classList.add('is-active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { var s = doc.getElementById(id); if (s) spy.observe(s); });
  }

  // Apparition au défilement
  var reveals = doc.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  // Filtres des projets
  var filters = doc.querySelectorAll('.filter');
  var projects = doc.querySelectorAll('.project[data-cat]');
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var cat = btn.getAttribute('data-filter');
      filters.forEach(function (b) {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      projects.forEach(function (p) {
        var cats = p.getAttribute('data-cat').split(' ');
        p.hidden = !(cat === 'all' || cats.indexOf(cat) !== -1);
      });
    });
  });

  // Visionneuse d'images (pages projet)
  var items = doc.querySelectorAll('[data-lightbox]');
  if (items.length) {
    var icon = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></svg>'; };
    var box = doc.createElement('div');
    box.className = 'lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Visionneuse d’images');
    box.innerHTML =
      '<img alt="">' +
      '<button class="lb-close" aria-label="Fermer">' + icon('M18 6 6 18M6 6l12 12') + '</button>' +
      '<button class="lb-prev" aria-label="Image précédente">' + icon('M15 18l-6-6 6-6') + '</button>' +
      '<button class="lb-next" aria-label="Image suivante">' + icon('M9 18l6-6-6-6') + '</button>' +
      '<div class="lb-count"></div>';
    doc.body.appendChild(box);
    var img = box.querySelector('img');
    var count = box.querySelector('.lb-count');
    var list = Array.prototype.slice.call(items);
    var idx = 0, lastFocus = null;

    var show = function (i) {
      idx = (i + list.length) % list.length;
      var src = list[idx].querySelector('img');
      img.src = src.getAttribute('src');
      img.alt = src.getAttribute('alt') || '';
      count.textContent = (idx + 1) + ' / ' + list.length;
    };
    var open = function (i) {
      lastFocus = doc.activeElement;
      show(i);
      box.classList.add('is-open');
      doc.body.style.overflow = 'hidden';
      box.querySelector('.lb-close').focus();
    };
    var close = function () {
      box.classList.remove('is-open');
      doc.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    };
    list.forEach(function (el, i) { el.addEventListener('click', function () { open(i); }); });
    box.querySelector('.lb-close').addEventListener('click', close);
    box.querySelector('.lb-prev').addEventListener('click', function () { show(idx - 1); });
    box.querySelector('.lb-next').addEventListener('click', function () { show(idx + 1); });
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    doc.addEventListener('keydown', function (e) {
      if (!box.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
  }

  // Année du pied de page
  doc.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();

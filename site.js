/* ==========================================================================
   GOLD FLAME — site chrome
   --------------------------------------------------------------------------
   Navigation, the mobile menu and the review cards. Nothing in here touches
   the roll: its scrub, dock and retire all live in scroll3d.js and this file
   deliberately keeps its hands off that element.

   Smooth scrolling is CSS (scroll-behavior + scroll-padding-top), so the nav
   links stay plain anchors and keep working with the keyboard, with the back
   button, and if this script never loads at all.
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------- REVIEWS
     Empty on purpose. Quoting a customer means quoting them accurately, so
     nothing is invented here — the verified Google aggregate (4.2 stars from
     544 reviews) is what the page states until real ones are pasted in.

     To fill the section, add entries in this shape and they render below the
     score card, animated in with everything else:

       { name: 'Exact name from the listing', stars: 5,
         text: 'The review, quoted exactly.', when: 'March 2026' }
  */
  var REVIEWS = [];

  var list = document.getElementById('reviewList');
  if (list && REVIEWS.length) {
    list.textContent = '';                 // drop the "read them on Google" panel
    REVIEWS.forEach(function (r, i) {
      var whole = Math.max(0, Math.min(5, Math.round(r.stars || 0)));
      var card = document.createElement('article');
      card.className = 'review reveal';
      card.style.setProperty('--d', (0.06 * (i + 1)).toFixed(2) + 's');

      var stars = document.createElement('div');
      stars.className = 'review__stars';
      stars.setAttribute('role', 'img');
      stars.setAttribute('aria-label', whole + ' out of 5 stars');
      stars.textContent = '★★★★★'.slice(0, whole) + '☆☆☆☆☆'.slice(0, 5 - whole);

      var text = document.createElement('p');
      text.className = 'review__text';
      text.textContent = '“' + (r.text || '') + '”';

      var who = document.createElement('p');
      who.className = 'review__who';
      who.textContent = r.when ? r.name + ' · ' + r.when : r.name;

      card.append(stars, text, who);
      list.appendChild(card);
    });
  }

  /* ---------------------------------------------------------- mobile menu */
  var burger = document.getElementById('burger');
  var links = document.getElementById('navLinks');

  function closeMenu() {
    if (!burger || !links) return;
    links.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Open menu');
  }

  if (burger && links) {
    burger.addEventListener('click', function () {
      var open = links.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });

    // any navigation, or a jump back to a desktop width, puts it away again
    links.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
    window.matchMedia('(min-width: 1024px)').addEventListener('change', closeMenu);
  }

  /* ------------------------------------------------- nav: stuck + active */
  var nav = document.getElementById('nav');

  function onScroll() {
    if (nav) nav.classList.toggle('is-stuck', window.scrollY > 40);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var navLinks = links ? Array.prototype.slice.call(
    links.querySelectorAll('a[href^="#"]:not(.btn)')) : [];
  var sections = navLinks
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);

  if (sections.length && 'IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle('is-active',
            a.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ------------------------------------------------------------ the year */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();

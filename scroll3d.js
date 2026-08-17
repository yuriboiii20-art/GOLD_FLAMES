/* ==========================================================================
   GOLD FLAME — the roll
   --------------------------------------------------------------------------
   The shawarma is one object that rides the whole page. Scroll position maps
   to a frame of a turntable render, so the turn is a pure function of where
   you are on the page: scroll up and it unwinds exactly, because nothing here
   is stateful or event-driven.

   The clip is encoded all-intra (every frame a keyframe), which is what makes
   seeking by currentTime smooth enough to scrub. The white studio ground is
   removed by the #whitekey SVG filter in the markup, not by canvas pixel
   work, so this page still runs correctly from a file:// URL.
   ========================================================================== */

(function () {
  'use strict';

  var roll  = document.getElementById('roll');
  var video = document.getElementById('rollVideo');
  var cue   = document.getElementById('cue');
  var visit = document.getElementById('visit');

  if (!roll || !video) return;

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var smallScreen = window.matchMedia('(max-width: 760px)');

  /* If the clip cannot load, take the object off the page rather than
     leaving an empty box floating over the copy. */
  video.addEventListener('error', function () {
    roll.style.display = 'none';
  });

  /* ---------------------------------------------------------------- metrics
     Cached so the render loop never forces a layout. */
  var vh = 0, maxScroll = 1, visitTop = Infinity;

  function measure() {
    vh = window.innerHeight;
    maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
    visitTop = visit ? visit.getBoundingClientRect().top + window.scrollY : Infinity;
  }

  /* ------------------------------------------------------------------ state */
  var targetTime = 0;   // where scroll says the turn should be
  var shownTime  = 0;   // where the video actually is, chasing target
  var duration   = 0;
  var ready      = false;
  var running    = false;

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

  /* --------------------------------------------------------------- on scroll
     Writes only plain numbers. All the geometry lives in CSS custom
     properties so the compositor handles the transform. */
  function onScroll() {
    var y = window.scrollY;

    if (cue) cue.style.opacity = y > vh * 0.04 ? '0' : '1';

    // Reduced motion: the roll is parked in the hero and follows nothing.
    if (reduced) return;

    var small = smallScreen.matches;

    /* Where the revolution is spread, and how the roll bows out.
       Wide: it has a column of its own, so it rides the whole page and has
       to be faded off before the footer links arrive.
       Narrow: it is absolutely positioned and scrolls away by itself, so it
       needs no fade at all, and the turn is spent while it is still on
       screen (it clears the viewport after roughly 37vh of scroll). */
    var turnOver, ro;

    if (small) {
      turnOver = vh * 0.45;
      ro = 1;
    } else {
      turnOver = maxScroll;
      var fadeFrom = visitTop - vh * 1.0;
      var fadeTo   = visitTop - vh * 0.45;
      ro = 1 - clamp01((y - fadeFrom) / Math.max(1, fadeTo - fadeFrom));
    }

    targetTime = clamp01(y / Math.max(1, turnOver)) * duration;

    // dock: the roll leaves the hero over the first three-quarters of a screen
    var p = easeOutCubic(clamp01(y / (vh * 0.75)));
    roll.style.setProperty('--p', p.toFixed(4));
    roll.style.setProperty('--ro', ro.toFixed(3));

    if (!running) { running = true; requestAnimationFrame(tick); }
  }

  /* ------------------------------------------------------------------- tick
     Eases the played position toward the scroll position. Seeking is the
     expensive part, so we only write currentTime when the change is worth
     more than half a frame, and we park the loop once it has settled. */
  var FRAME = 1 / 24;

  function tick() {
    var delta = targetTime - shownTime;

    if (Math.abs(delta) < FRAME * 0.5) {
      shownTime = targetTime;
      running = false;                 // settled: stop burning frames
      if (ready) seek(shownTime);
      return;
    }

    shownTime += delta * 0.18;         // smooth follow
    if (ready) seek(shownTime);
    requestAnimationFrame(tick);
  }

  function seek(t) {
    if (video.seeking) return;         // let the last seek land first
    var clamped = Math.min(Math.max(t, 0), duration - 0.001);
    if (Math.abs(video.currentTime - clamped) > FRAME * 0.5) {
      video.currentTime = clamped;
    }
  }

  /* ------------------------------------------------------------------ start */
  function start() {
    if (ready) return;
    duration = video.duration;
    if (!duration || !isFinite(duration)) return;
    ready = true;
    measure();

    if (reduced) {
      // A complete static page: park the roll on a good angle, no scrubbing.
      video.currentTime = duration * 0.18;
      roll.style.setProperty('--ro', '1');
      if (cue) cue.style.display = 'none';
      return;
    }

    onScroll();
    // Reloading halfway down the page should not spin the roll up from zero:
    // land on the frame the scroll position already implies.
    shownTime = targetTime;
    seek(shownTime);
  }

  video.addEventListener('loadedmetadata', start);
  video.addEventListener('loadeddata', start);
  if (video.readyState >= 1) start();

  /* iOS will not paint a frame of a video that has never played, and it
     refuses to decode before a gesture. Nudge it muted, then pause straight
     back so the element behaves like a scrubbable filmstrip. */
  function kick() {
    var p = video.play();
    if (p && p.then) {
      p.then(function () { video.pause(); }).catch(function () { /* fine */ });
    } else {
      video.pause();
    }
  }
  kick();
  ['touchstart', 'pointerdown', 'wheel', 'keydown'].forEach(function (evt) {
    window.addEventListener(evt, function once() {
      kick();
      window.removeEventListener(evt, once);
    }, { passive: true });
  });

  /* ------------------------------------------------------------------ wiring */
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { measure(); onScroll(); });
  window.addEventListener('load', function () { measure(); onScroll(); });

  measure();
  onScroll();


  /* ==========================================================================
     REVEALS — once on enter, never on re-entry
     ========================================================================== */
  var targets = document.querySelectorAll('.reveal');

  if (reduced || !('IntersectionObserver' in window)) {
    targets.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
        measure();                     // reveals change page height
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });

    targets.forEach(function (el) { io.observe(el); });
  }
})();

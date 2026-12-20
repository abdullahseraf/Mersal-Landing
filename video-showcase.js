(function () {
  var sec = document.getElementById('watch');
  if (!sec) return;
  var vid = sec.querySelector('.vs-video');
  var soundBtn = sec.querySelector('[data-vs-sound]');
  var label = sec.querySelector('.vs-pill-text');
  var fsBtn = sec.querySelector('[data-vs-fs]');
  var bar = sec.querySelector('.vs-progress i');

  var V = 'assets/video/';
  var probe = document.createElement('video');
  var canMp4 = !!probe.canPlayType('video/mp4; codecs="avc1.640028"');
  var canWebm = !!probe.canPlayType('video/webm; codecs="vp9, opus"');
  var conn = navigator.connection || {};
  var lite = !!conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var autoplay = !reduce && !lite;
  var loaded = false;
  var inView = false;

  function src() {
    if (canMp4 && !lite && window.innerWidth >= 900) return V + 'mersal-promo-1080.mp4';
    return canWebm ? V + 'mersal-promo-720.webm' : V + 'mersal-promo-720.mp4';
  }
  function load() { if (!loaded) { vid.src = src(); loaded = true; } }
  function live() { sec.classList.add('is-live'); }

  function setSound(on) {
    sec.classList.toggle('has-sound', on);
    vid.muted = !on;
    vid.loop = !on;
    label.textContent = on ? 'كتم الصوت' : 'شغّل الصوت';
  }

  function resetSilent() {
    setSound(false);
    vid.currentTime = 0;
    if (inView) vid.play().catch(function () {});
  }

  /* muted autoplay only while visible */
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      inView = entries[0].isIntersecting;
      if (inView) {
        if (autoplay) { load(); var p = vid.play(); if (p && p.then) p.then(live).catch(function () {}); }
      } else {
        vid.pause();
      }
    }, { threshold: 0.4 }).observe(sec);
  }
  if (!autoplay) label.textContent = 'شغّل الفيديو';

  /* sound button: first press restarts from 0 with audio; next press mutes */
  soundBtn.addEventListener('click', function () {
    load();
    if (!sec.classList.contains('has-sound')) {
      setSound(true);
      vid.currentTime = 0;
      var p = vid.play();
      if (p && p.then) p.then(live).catch(function () { setSound(false); });
    } else {
      setSound(false);
      label.textContent = 'شغّل الصوت';
    }
  });

  /* tap the video: pause / resume */
  vid.addEventListener('click', function () { vid.paused ? vid.play().catch(function () {}) : vid.pause(); });

  /* with sound it plays once, then goes back to the silent loop */
  vid.addEventListener('ended', function () { if (sec.classList.contains('has-sound')) resetSilent(); });

  vid.addEventListener('timeupdate', function () {
    if (vid.duration) bar.style.transform = 'scaleX(' + (vid.currentTime / vid.duration) + ')';
  });

  fsBtn.addEventListener('click', function () {
    if (document.fullscreenElement) { document.exitFullscreen(); return; }
    if (sec.requestFullscreen) sec.requestFullscreen().catch(function () {});
    else if (vid.webkitEnterFullscreen) vid.webkitEnterFullscreen();
  });
})();

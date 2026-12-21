(function () {
  var doc = document.documentElement;
  var bar = document.getElementById('bar');
  var hero = document.querySelector('.hero');
  var hasObserver = 'IntersectionObserver' in window;
  if (bar && hero && hasObserver) {
    new IntersectionObserver(function (entries) {
      bar.classList.toggle('on', !entries[0].isIntersecting);
    }, { rootMargin: '-90px 0px 0px 0px' }).observe(hero);
  }

  // Swap a video thumbnail for the YouTube player, only when asked.
  function play(link) {
    var frame = document.createElement('iframe');
    frame.src = 'https://www.youtube-nocookie.com/embed/' + link.getAttribute('data-id') + '?autoplay=1&rel=0';
    frame.title = link.getAttribute('data-title') || 'Video';
    frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    link.replaceWith(frame);
  }

  document.addEventListener('click', function (event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    var thumb = event.target.closest('.vplay[data-id]');
    if (thumb) { event.preventDefault(); play(thumb); }
  });

  // Motion on scroll: the page lights up as you walk down it.
  // Skipped for visitors who ask for reduced motion. Nothing is hidden until
  // the "motion" class is on <html>, so the page reads fine without this.
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calm || !hasObserver) return;
  try { motion(); } catch (error) { doc.classList.remove('motion'); }

  function motion() {
    function each(selector, fn) {
      Array.prototype.forEach.call(document.querySelectorAll(selector), fn);
    }
    function tag(selector, kind) {
      each(selector, function (el) { el.setAttribute('data-m', kind); });
    }

    // sign: headings flicker on like the wordmark. lamp: pictures come up out
    // of the dark. rise: text settles into place. line: the red rule draws.
    // The sign-up form stays out of it, so the field is ready to type in at once.
    tag('.sec h2, .live-cap h2, .foot-mark', 'sign');
    tag('.grid .rel, .vgrid .video, .live-side, .about-photo', 'lamp');
    tag('.sec-note, .live-cap p, .stages li, .live-body .btn, .list li, .pull-by, ' +
        '.about-text p, .about-text .btn, .signup > p', 'rise');
    tag('.who', 'line');

    // The two big lines of type light up a word at a time as they cross the screen.
    var lines = [];
    each('.statement, .pull blockquote p', function (el) {
      var words = el.textContent.trim().split(/\s+/);
      var spans = [];
      el.textContent = '';
      words.forEach(function (word, i) {
        var span = document.createElement('span');
        span.className = 'w';
        span.textContent = word;
        el.appendChild(span);
        if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
        spans.push(span);
      });
      el.setAttribute('data-m', 'words');
      lines.push({ el: el, spans: spans, lit: 0 });
    });

    doc.classList.add('motion');

    // Things that enter together switch on one after another, left to right.
    var seen = new IntersectionObserver(function (entries) {
      entries
        .filter(function (entry) { return entry.isIntersecting; })
        .sort(function (a, b) {
          return (a.boundingClientRect.top - b.boundingClientRect.top) ||
                 (a.boundingClientRect.left - b.boundingClientRect.left);
        })
        .forEach(function (entry, i) {
          entry.target.style.setProperty('--d', Math.min(i, 7) * 70 + 'ms');
          entry.target.classList.add('in');
          seen.unobserve(entry.target);
        });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    each('[data-m="sign"], [data-m="lamp"], [data-m="rise"], [data-m="line"]', function (el) {
      seen.observe(el);
    });

    // Tied to the scroll position: the two wide photos drift slower than the
    // page, and the big type lights up.
    var heroImg = document.querySelector('.hero-bg img');
    var liveBox = document.querySelector('.live-photo');
    var liveImg = liveBox && liveBox.querySelector('img');
    var queued = false;

    function frame() {
      queued = false;
      var vh = window.innerHeight;
      var y = window.pageYOffset;

      if (heroImg && hero) {
        var heroH = hero.offsetHeight || vh;
        if (y <= heroH) {
          heroImg.style.transform = 'translate3d(0,' + (y * 0.22).toFixed(1) + 'px,0)';
          heroImg.style.opacity = (1 - Math.min(y / heroH, 1) * 0.5).toFixed(3);
        }
      }

      if (liveImg) {
        var box = liveBox.getBoundingClientRect();
        if (box.bottom > 0 && box.top < vh) {
          var through = (vh - box.top) / (vh + box.height);
          liveImg.style.transform = 'translate3d(0,' + ((through - 0.5) * 8).toFixed(2) + '%,0) scale(1.12)';
        }
      }

      lines.forEach(function (line) {
        var rect = line.el.getBoundingClientRect();
        var progress = (vh * 0.9 - rect.top) / (vh * 0.45 + rect.height * 0.5);
        var lit = Math.round(Math.max(0, Math.min(1, progress)) * line.spans.length);
        if (lit === line.lit) return;
        line.spans.forEach(function (span, i) { span.classList.toggle('lit', i < lit); });
        line.lit = lit;
      });
    }

    function queue() {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(frame);
    }

    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    window.addEventListener('pageshow', queue);
    frame();
  }
})();

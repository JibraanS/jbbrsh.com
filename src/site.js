(function () {
  var bar = document.getElementById('bar');
  var hero = document.querySelector('.hero');
  if (bar && hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      bar.classList.toggle('on', !entries[0].isIntersecting);
    }, { rootMargin: '-90px 0px 0px 0px' }).observe(hero);
  }

  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
    if (thumb) { event.preventDefault(); play(thumb); return; }
    var jump = event.target.closest('[data-play]');
    if (jump) {
      var target = document.querySelector('.vplay[data-id="' + jump.getAttribute('data-play') + '"]');
      if (!target) return;
      event.preventDefault();
      target.closest('.video').scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
      play(target);
    }
  });
})();

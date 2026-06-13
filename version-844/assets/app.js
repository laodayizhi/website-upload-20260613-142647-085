(function () {
  function ready(fn) {
    if (document.readyState !== 'loading') {
      fn();
    } else {
      document.addEventListener('DOMContentLoaded', fn);
    }
  }

  function setupMenu() {
    var button = document.querySelector('.menu-toggle');
    var menu = document.getElementById('mobile-menu');
    if (!button || !menu) return;
    button.addEventListener('click', function () {
      var open = menu.classList.toggle('is-open');
      document.body.classList.toggle('is-menu-open', open);
      button.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  function setupHero() {
    var root = document.querySelector('[data-hero]');
    if (!root) return;
    var slides = Array.prototype.slice.call(root.querySelectorAll('[data-hero-slide]'));
    var dots = Array.prototype.slice.call(root.querySelectorAll('[data-hero-dot]'));
    if (slides.length < 2) return;
    var index = 0;
    var timer = null;

    function show(next) {
      index = (next + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.classList.toggle('is-active', i === index);
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle('is-active', i === index);
      });
    }

    function start() {
      stop();
      timer = window.setInterval(function () {
        show(index + 1);
      }, 5200);
    }

    function stop() {
      if (timer) window.clearInterval(timer);
      timer = null;
    }

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        show(Number(dot.getAttribute('data-hero-dot') || 0));
        start();
      });
    });

    root.addEventListener('mouseenter', stop);
    root.addEventListener('mouseleave', start);
    start();
  }

  function setupFilters() {
    var roots = Array.prototype.slice.call(document.querySelectorAll('[data-filter-root]'));
    roots.forEach(function (root) {
      var area = root.parentElement;
      if (!area) return;
      var input = root.querySelector('[data-filter-search]');
      var year = root.querySelector('[data-filter-year]');
      var type = root.querySelector('[data-filter-type]');
      var items = Array.prototype.slice.call(area.querySelectorAll('.filter-item'));
      var empty = area.querySelector('[data-filter-empty]');
      var pageSearch = document.querySelector('[data-page-search-input]');
      var params = new URLSearchParams(window.location.search);
      var initialQuery = params.get('q') || '';
      if (input && initialQuery) input.value = initialQuery;
      if (pageSearch && initialQuery) pageSearch.value = initialQuery;

      function apply() {
        var q = input ? input.value.trim().toLowerCase() : '';
        var selectedYear = year ? year.value : '';
        var selectedType = type ? type.value : '';
        var visible = 0;
        items.forEach(function (item) {
          var text = item.getAttribute('data-search') || '';
          var itemYear = item.getAttribute('data-year') || '';
          var itemType = item.getAttribute('data-type') || '';
          var okQuery = !q || text.indexOf(q) !== -1;
          var okYear = !selectedYear || itemYear === selectedYear;
          var okType = !selectedType || itemType.indexOf(selectedType) !== -1;
          var ok = okQuery && okYear && okType;
          item.style.display = ok ? '' : 'none';
          if (ok) visible += 1;
        });
        if (empty) empty.classList.toggle('is-visible', visible === 0);
      }

      if (input) input.addEventListener('input', apply);
      if (year) year.addEventListener('change', apply);
      if (type) type.addEventListener('change', apply);
      apply();
    });
  }

  function setupPlayer() {
    var video = document.querySelector('.movie-video[data-video-url]');
    if (!video) return;
    var button = document.querySelector('[data-play-button]');
    var source = video.getAttribute('data-video-url');
    var attached = false;
    var hls = null;

    function attach() {
      if (attached || !source) return;
      if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = source;
      } else if (window.Hls && window.Hls.isSupported()) {
        hls = new window.Hls({ enableWorker: true, lowLatencyMode: true });
        hls.loadSource(source);
        hls.attachMedia(video);
      } else {
        video.src = source;
      }
      attached = true;
    }

    function play() {
      attach();
      if (button) button.classList.add('is-hidden');
      var result = video.play();
      if (result && typeof result.catch === 'function') {
        result.catch(function () {});
      }
    }

    if (button) button.addEventListener('click', play);
    video.addEventListener('click', function () {
      if (!attached) play();
    });
    video.addEventListener('play', function () {
      if (button) button.classList.add('is-hidden');
    });
    window.addEventListener('beforeunload', function () {
      if (hls && typeof hls.destroy === 'function') hls.destroy();
    });
  }

  ready(function () {
    setupMenu();
    setupHero();
    setupFilters();
    setupPlayer();
  });
})();

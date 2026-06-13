(function () {
  function ready(fn) {
    if (document.readyState !== 'loading') {
      fn();
    } else {
      document.addEventListener('DOMContentLoaded', fn);
    }
  }

  function setupMenu() {
    var button = document.querySelector('[data-menu-button]');
    var nav = document.querySelector('[data-mobile-nav]');
    if (!button || !nav) {
      return;
    }
    button.addEventListener('click', function () {
      nav.classList.toggle('is-open');
      document.body.classList.toggle('is-menu-open', nav.classList.contains('is-open'));
    });
  }

  function setupHero() {
    var root = document.querySelector('[data-hero-slider]');
    if (!root) {
      return;
    }
    var slides = Array.prototype.slice.call(root.querySelectorAll('[data-hero-slide]'));
    var dots = Array.prototype.slice.call(root.querySelectorAll('[data-hero-dot]'));
    var prev = root.querySelector('[data-hero-prev]');
    var next = root.querySelector('[data-hero-next]');
    var index = 0;
    var timer = null;

    function render(nextIndex) {
      if (!slides.length) {
        return;
      }
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('is-active', slideIndex === index);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('is-active', dotIndex === index);
      });
    }

    function restart() {
      if (timer) {
        window.clearInterval(timer);
      }
      timer = window.setInterval(function () {
        render(index + 1);
      }, 5200);
    }

    dots.forEach(function (dot, dotIndex) {
      dot.addEventListener('click', function () {
        render(dotIndex);
        restart();
      });
    });

    if (prev) {
      prev.addEventListener('click', function () {
        render(index - 1);
        restart();
      });
    }

    if (next) {
      next.addEventListener('click', function () {
        render(index + 1);
        restart();
      });
    }

    render(0);
    restart();
  }

  function setupFilters() {
    var roots = Array.prototype.slice.call(document.querySelectorAll('[data-filter-root]'));
    roots.forEach(function (root) {
      var section = root.parentElement || document;
      var input = root.querySelector('[data-search-input]');
      var cards = Array.prototype.slice.call(section.querySelectorAll('[data-card]'));
      var active = {};

      function applyFilters() {
        var query = input ? input.value.trim().toLowerCase() : '';
        cards.forEach(function (card) {
          var text = card.textContent.toLowerCase();
          var matched = !query || text.indexOf(query) !== -1;
          Object.keys(active).forEach(function (key) {
            var value = active[key];
            if (value && value !== 'all' && card.getAttribute('data-' + key) !== value) {
              matched = false;
            }
          });
          card.style.display = matched ? '' : 'none';
        });
      }

      if (input) {
        input.addEventListener('input', applyFilters);
      }

      root.querySelectorAll('[data-filter-key]').forEach(function (button) {
        button.addEventListener('click', function () {
          var key = button.getAttribute('data-filter-key');
          var value = button.getAttribute('data-filter-value');
          active[key] = value;
          root.querySelectorAll('[data-filter-key="' + key + '"]').forEach(function (sibling) {
            sibling.classList.toggle('is-active', sibling === button);
          });
          applyFilters();
        });
      });
    });
  }

  function setupPlayers() {
    document.querySelectorAll('[data-player]').forEach(function (box) {
      var video = box.querySelector('video');
      var source = box.getAttribute('data-src');
      var cover = box.querySelector('[data-cover]');
      var buttons = box.querySelectorAll('[data-play-button]');
      var loaded = false;
      var hls = null;

      if (!video || !source) {
        return;
      }

      function load() {
        if (loaded) {
          return;
        }
        loaded = true;
        if (/\.m3u8(\?|$)|\/manifest\/video/.test(source) && window.Hls && window.Hls.isSupported()) {
          hls = new window.Hls({ enableWorker: true, lowLatencyMode: true, maxBufferLength: 30 });
          hls.loadSource(source);
          hls.attachMedia(video);
          hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
            video.play().catch(function () {});
          });
        } else {
          video.src = source;
          video.load();
        }
      }

      function play() {
        load();
        if (cover) {
          cover.classList.add('is-hidden');
        }
        box.classList.add('is-playing');
        video.play().catch(function () {});
      }

      function toggle() {
        if (video.paused) {
          play();
        } else {
          video.pause();
          box.classList.remove('is-playing');
        }
      }

      if (video.canPlayType('application/vnd.apple.mpegurl') && !window.Hls) {
        video.src = source;
        loaded = true;
      }

      buttons.forEach(function (button) {
        button.addEventListener('click', function (event) {
          event.preventDefault();
          event.stopPropagation();
          play();
        });
      });

      video.addEventListener('click', toggle);
      video.addEventListener('play', function () {
        if (cover) {
          cover.classList.add('is-hidden');
        }
        box.classList.add('is-playing');
      });
      video.addEventListener('pause', function () {
        box.classList.remove('is-playing');
      });
      window.addEventListener('beforeunload', function () {
        if (hls) {
          hls.destroy();
        }
      });
    });
  }

  ready(function () {
    setupMenu();
    setupHero();
    setupFilters();
    setupPlayers();
  });
})();

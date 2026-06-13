(function () {
  var menuButton = document.querySelector('.menu-toggle');
  var mobileNav = document.querySelector('.mobile-nav');

  if (menuButton && mobileNav) {
    menuButton.addEventListener('click', function () {
      mobileNav.classList.toggle('open');
    });
  }

  var slides = Array.prototype.slice.call(document.querySelectorAll('.hero-slide'));
  var dots = Array.prototype.slice.call(document.querySelectorAll('.hero-dot'));
  var currentSlide = 0;

  function showSlide(index) {
    if (!slides.length) {
      return;
    }

    currentSlide = (index + slides.length) % slides.length;
    slides.forEach(function (slide, slideIndex) {
      slide.classList.toggle('active', slideIndex === currentSlide);
    });
    dots.forEach(function (dot, dotIndex) {
      dot.classList.toggle('active', dotIndex === currentSlide);
    });
  }

  dots.forEach(function (dot, dotIndex) {
    dot.addEventListener('click', function () {
      showSlide(dotIndex);
    });
  });

  if (slides.length > 1) {
    window.setInterval(function () {
      showSlide(currentSlide + 1);
    }, 5200);
  }

  var canvas = document.getElementById('bgCanvas');

  if (canvas && canvas.getContext) {
    var context = canvas.getContext('2d');
    var dotsPool = [];
    var colors = ['#ec4899', '#8b5cf6', '#3b82f6', '#14b8a6', '#f97316'];

    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      dotsPool = [];

      for (var i = 0; i < 42; i += 1) {
        dotsPool.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          radius: Math.random() * 8 + 4,
          speed: Math.random() * 0.45 + 0.15,
          drift: Math.random() * 0.4 - 0.2,
          color: colors[Math.floor(Math.random() * colors.length)],
          alpha: Math.random() * 0.3 + 0.16
        });
      }
    }

    function drawCanvas() {
      context.clearRect(0, 0, canvas.width, canvas.height);
      dotsPool.forEach(function (dot) {
        context.save();
        context.globalAlpha = dot.alpha;
        context.fillStyle = dot.color;
        context.beginPath();
        context.arc(dot.x, dot.y, dot.radius, 0, Math.PI * 2);
        context.fill();
        context.restore();

        dot.y -= dot.speed;
        dot.x += dot.drift;

        if (dot.y < -20) {
          dot.y = canvas.height + 20;
          dot.x = Math.random() * canvas.width;
        }
      });
      window.requestAnimationFrame(drawCanvas);
    }

    resizeCanvas();
    drawCanvas();
    window.addEventListener('resize', resizeCanvas);
  }

  var searchInput = document.getElementById('movieSearchInput');
  var regionFilter = document.getElementById('regionFilter');
  var typeFilter = document.getElementById('typeFilter');
  var yearFilter = document.getElementById('yearFilter');
  var searchGrid = document.getElementById('searchGrid');
  var emptyResult = document.getElementById('emptyResult');

  if (searchInput && searchGrid) {
    var params = new URLSearchParams(window.location.search);
    var initialQuery = params.get('q') || '';
    searchInput.value = initialQuery;

    function normalize(value) {
      return String(value || '').toLowerCase().trim();
    }

    function filterMovies() {
      var query = normalize(searchInput.value);
      var region = normalize(regionFilter && regionFilter.value);
      var type = normalize(typeFilter && typeFilter.value);
      var year = normalize(yearFilter && yearFilter.value);
      var cards = Array.prototype.slice.call(searchGrid.querySelectorAll('.movie-card'));
      var visible = 0;

      cards.forEach(function (card) {
        var haystack = normalize([
          card.getAttribute('data-title'),
          card.getAttribute('data-region'),
          card.getAttribute('data-type'),
          card.getAttribute('data-year'),
          card.getAttribute('data-genre'),
          card.getAttribute('data-tags')
        ].join(' '));
        var matchesQuery = !query || haystack.indexOf(query) !== -1;
        var matchesRegion = !region || normalize(card.getAttribute('data-region')) === region;
        var matchesType = !type || normalize(card.getAttribute('data-type')) === type;
        var matchesYear = !year || normalize(card.getAttribute('data-year')) === year;
        var matched = matchesQuery && matchesRegion && matchesType && matchesYear;

        card.style.display = matched ? '' : 'none';
        if (matched) {
          visible += 1;
        }
      });

      if (emptyResult) {
        emptyResult.style.display = visible ? 'none' : 'block';
      }
    }

    searchInput.addEventListener('input', filterMovies);
    if (regionFilter) {
      regionFilter.addEventListener('change', filterMovies);
    }
    if (typeFilter) {
      typeFilter.addEventListener('change', filterMovies);
    }
    if (yearFilter) {
      yearFilter.addEventListener('change', filterMovies);
    }

    filterMovies();
  }
})();

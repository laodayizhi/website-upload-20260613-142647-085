(function () {
  var header = document.querySelector('[data-header]');
  var toggle = document.querySelector('[data-mobile-toggle]');
  var forms = document.querySelectorAll('[data-search-form]');

  if (header) {
    var updateHeader = function () {
      header.classList.toggle('scrolled', window.scrollY > 12);
    };
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
  }

  if (toggle) {
    toggle.addEventListener('click', function () {
      document.body.classList.toggle('nav-open');
    });
  }

  forms.forEach(function (form) {
    form.addEventListener('submit', function (event) {
      var input = form.querySelector('input[name="q"]');
      if (!input || !input.value.trim()) {
        event.preventDefault();
        if (input) {
          input.focus();
        }
      }
    });
  });

  var hero = document.querySelector('[data-hero]');
  if (hero) {
    var slides = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-slide]'));
    var dots = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-dot]'));
    var prev = hero.querySelector('[data-hero-prev]');
    var next = hero.querySelector('[data-hero-next]');
    var index = 0;
    var timer = null;

    var show = function (nextIndex) {
      if (!slides.length) {
        return;
      }
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('active', slideIndex === index);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('active', dotIndex === index);
      });
    };

    var start = function () {
      stop();
      timer = window.setInterval(function () {
        show(index + 1);
      }, 5200);
    };

    var stop = function () {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    };

    dots.forEach(function (dot, dotIndex) {
      dot.addEventListener('click', function () {
        show(dotIndex);
        start();
      });
    });

    if (prev) {
      prev.addEventListener('click', function () {
        show(index - 1);
        start();
      });
    }

    if (next) {
      next.addEventListener('click', function () {
        show(index + 1);
        start();
      });
    }

    hero.addEventListener('mouseenter', stop);
    hero.addEventListener('mouseleave', start);
    show(0);
    start();
  }

  var filterRoot = document.querySelector('[data-filter-root]');
  if (filterRoot) {
    var cards = Array.prototype.slice.call(filterRoot.querySelectorAll('[data-card]'));
    var textInput = document.querySelector('[data-filter-text]');
    var genreInput = document.querySelector('[data-filter-genre]');
    var yearInput = document.querySelector('[data-filter-year]');
    var typeInput = document.querySelector('[data-filter-type]');

    var normalize = function (value) {
      return String(value || '').toLowerCase().trim();
    };

    var filterCards = function () {
      var query = normalize(textInput && textInput.value);
      var genre = normalize(genreInput && genreInput.value);
      var year = normalize(yearInput && yearInput.value);
      var type = normalize(typeInput && typeInput.value);

      cards.forEach(function (card) {
        var haystack = normalize([
          card.dataset.title,
          card.dataset.region,
          card.dataset.genre,
          card.dataset.type,
          card.dataset.year
        ].join(' '));
        var visible = true;
        if (query && haystack.indexOf(query) === -1) {
          visible = false;
        }
        if (genre && normalize(card.dataset.genre).indexOf(genre) === -1) {
          visible = false;
        }
        if (year && normalize(card.dataset.year) !== year) {
          visible = false;
        }
        if (type && normalize(card.dataset.type).indexOf(type) === -1) {
          visible = false;
        }
        card.style.display = visible ? '' : 'none';
      });
    };

    [textInput, genreInput, yearInput, typeInput].forEach(function (input) {
      if (input) {
        input.addEventListener('input', filterCards);
        input.addEventListener('change', filterCards);
      }
    });
  }

  var searchPage = document.querySelector('[data-search-page]');
  if (searchPage && window.MOVIE_SEARCH_DATA) {
    var searchInput = searchPage.querySelector('[data-search-input]');
    var searchButton = searchPage.querySelector('[data-search-button]');
    var resultsBox = searchPage.querySelector('[data-search-results]');
    var params = new URLSearchParams(window.location.search);
    var initialQuery = params.get('q') || '';

    var renderResults = function (query) {
      var value = String(query || '').trim().toLowerCase();
      var data = window.MOVIE_SEARCH_DATA;
      var matches = data.filter(function (movie) {
        if (!value) {
          return movie.rank <= 60;
        }
        return [movie.title, movie.region, movie.type, movie.year, movie.genre, movie.tags, movie.oneLine]
          .join(' ')
          .toLowerCase()
          .indexOf(value) !== -1;
      }).slice(0, 120);

      if (!matches.length) {
        resultsBox.innerHTML = '<div class="no-results">没有找到匹配影片，请更换关键词或查看分类片库。</div>';
        return;
      }

      resultsBox.innerHTML = matches.map(function (movie) {
        return [
          '<article class="search-result">',
          '  <a class="result-poster" href="' + movie.url + '">',
          '    <img src="' + movie.image + '" alt="' + escapeHtml(movie.title) + '" loading="lazy" onerror="this.remove()">',
          '  </a>',
          '  <div>',
          '    <h2><a href="' + movie.url + '">' + escapeHtml(movie.title) + '</a></h2>',
          '    <p>' + escapeHtml(movie.year + ' · ' + movie.type + ' · ' + movie.genre + ' · ' + movie.oneLine) + '</p>',
          '  </div>',
          '  <a class="primary-button" href="' + movie.url + '">立即观看</a>',
          '</article>'
        ].join('');
      }).join('');
    };

    var escapeHtml = function (value) {
      return String(value || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    };

    var updateQueryString = function (query) {
      var url = new URL(window.location.href);
      if (query) {
        url.searchParams.set('q', query);
      } else {
        url.searchParams.delete('q');
      }
      window.history.replaceState(null, '', url.toString());
    };

    var run = function () {
      var query = searchInput ? searchInput.value : '';
      updateQueryString(query);
      renderResults(query);
    };

    if (searchInput) {
      searchInput.value = initialQuery;
      searchInput.addEventListener('input', run);
      searchInput.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') {
          event.preventDefault();
          run();
        }
      });
    }

    if (searchButton) {
      searchButton.addEventListener('click', run);
    }

    renderResults(initialQuery);
  }
})();

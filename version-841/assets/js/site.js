(function () {
    function ready(callback) {
        if (document.readyState !== 'loading') {
            callback();
            return;
        }
        document.addEventListener('DOMContentLoaded', callback);
    }

    function setupMobileMenu() {
        var button = document.querySelector('.mobile-toggle');
        var panel = document.querySelector('.mobile-panel');
        if (!button || !panel) {
            return;
        }
        button.addEventListener('click', function () {
            var open = panel.classList.toggle('is-open');
            button.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
    }

    function setupHero() {
        var slides = Array.prototype.slice.call(document.querySelectorAll('.hero-slide'));
        if (!slides.length) {
            return;
        }
        var dots = Array.prototype.slice.call(document.querySelectorAll('.hero-dot'));
        var prev = document.querySelector('[data-hero-prev]');
        var next = document.querySelector('[data-hero-next]');
        var current = 0;
        var timer = null;

        function show(index) {
            current = (index + slides.length) % slides.length;
            slides.forEach(function (slide, idx) {
                slide.classList.toggle('is-active', idx === current);
            });
            dots.forEach(function (dot, idx) {
                dot.classList.toggle('is-active', idx === current);
            });
        }

        function start() {
            stop();
            timer = window.setInterval(function () {
                show(current + 1);
            }, 5200);
        }

        function stop() {
            if (timer) {
                window.clearInterval(timer);
                timer = null;
            }
        }

        dots.forEach(function (dot) {
            dot.addEventListener('click', function () {
                show(Number(dot.getAttribute('data-slide-target')) || 0);
                start();
            });
        });
        if (prev) {
            prev.addEventListener('click', function () {
                show(current - 1);
                start();
            });
        }
        if (next) {
            next.addEventListener('click', function () {
                show(current + 1);
                start();
            });
        }
        document.querySelector('.hero-carousel').addEventListener('mouseenter', stop);
        document.querySelector('.hero-carousel').addEventListener('mouseleave', start);
        start();
    }

    function normalize(value) {
        return String(value || '').toLowerCase().trim();
    }

    function setupPageFilters() {
        var input = document.querySelector('.page-filter-input');
        var year = document.querySelector('.page-filter-select');
        var list = document.querySelector('.page-filter-list');
        if (!input || !list) {
            return;
        }
        var cards = Array.prototype.slice.call(list.querySelectorAll('.movie-card'));
        function apply() {
            var keyword = normalize(input.value);
            var selectedYear = year ? normalize(year.value) : '';
            cards.forEach(function (card) {
                var haystack = normalize([
                    card.getAttribute('data-title'),
                    card.getAttribute('data-year'),
                    card.getAttribute('data-category'),
                    card.getAttribute('data-tags')
                ].join(' '));
                var okKeyword = !keyword || haystack.indexOf(keyword) !== -1;
                var okYear = !selectedYear || normalize(card.getAttribute('data-year')) === selectedYear;
                card.classList.toggle('is-hidden', !(okKeyword && okYear));
            });
        }
        input.addEventListener('input', apply);
        if (year) {
            year.addEventListener('change', apply);
        }
    }

    function setupLibrarySearch() {
        var input = document.getElementById('librarySearch');
        var category = document.getElementById('libraryCategory');
        var sort = document.getElementById('librarySort');
        var results = document.getElementById('libraryResults');
        if (!input || !results) {
            return;
        }
        var params = new URLSearchParams(window.location.search);
        if (params.get('q')) {
            input.value = params.get('q');
        }
        if (params.get('sort') && sort) {
            sort.value = params.get('sort');
        }
        var cards = Array.prototype.slice.call(results.querySelectorAll('.movie-card'));
        function compareTitle(a, b) {
            return normalize(a.getAttribute('data-title')).localeCompare(normalize(b.getAttribute('data-title')), 'zh-CN');
        }
        function compareYear(a, b) {
            return Number(b.getAttribute('data-year')) - Number(a.getAttribute('data-year')) || compareTitle(a, b);
        }
        function compareHot(a, b) {
            var aText = normalize(a.getAttribute('data-tags') + ' ' + a.getAttribute('data-title'));
            var bText = normalize(b.getAttribute('data-tags') + ' ' + b.getAttribute('data-title'));
            return bText.length - aText.length || compareYear(a, b);
        }
        function apply() {
            var keyword = normalize(input.value);
            var selectedCategory = category ? normalize(category.value) : '';
            cards.forEach(function (card) {
                var haystack = normalize([
                    card.getAttribute('data-title'),
                    card.getAttribute('data-year'),
                    card.getAttribute('data-category'),
                    card.getAttribute('data-tags')
                ].join(' '));
                var okKeyword = !keyword || haystack.indexOf(keyword) !== -1;
                var okCategory = !selectedCategory || normalize(card.getAttribute('data-category')) === selectedCategory;
                card.classList.toggle('is-hidden', !(okKeyword && okCategory));
            });
            var sorted = cards.slice();
            if (sort && sort.value === 'title') {
                sorted.sort(compareTitle);
            } else if (sort && sort.value === 'hot') {
                sorted.sort(compareHot);
            } else {
                sorted.sort(compareYear);
            }
            sorted.forEach(function (card) {
                results.appendChild(card);
            });
        }
        input.addEventListener('input', apply);
        if (category) {
            category.addEventListener('change', apply);
        }
        if (sort) {
            sort.addEventListener('change', apply);
        }
        apply();
    }

    function setupPlayers() {
        var shells = Array.prototype.slice.call(document.querySelectorAll('.video-shell'));
        shells.forEach(function (shell) {
            var video = shell.querySelector('video');
            var cover = shell.querySelector('.player-cover');
            var url = shell.getAttribute('data-video-url');
            if (!video || !url) {
                return;
            }
            var loaded = false;
            var hls = null;

            function bindSource() {
                if (loaded) {
                    return;
                }
                loaded = true;
                if (window.Hls && window.Hls.isSupported()) {
                    hls = new window.Hls({
                        enableWorker: true,
                        lowLatencyMode: true,
                        backBufferLength: 90
                    });
                    hls.loadSource(url);
                    hls.attachMedia(video);
                } else {
                    video.src = url;
                }
            }

            function startPlayback() {
                bindSource();
                shell.classList.add('is-playing');
                var playPromise = video.play();
                if (playPromise && typeof playPromise.catch === 'function') {
                    playPromise.catch(function () {
                        video.controls = true;
                    });
                }
            }

            if (cover) {
                cover.addEventListener('click', startPlayback);
            }
            video.addEventListener('click', function () {
                if (!loaded) {
                    startPlayback();
                }
            });
            video.addEventListener('play', function () {
                shell.classList.add('is-playing');
            });
            window.addEventListener('beforeunload', function () {
                if (hls) {
                    hls.destroy();
                }
            });
        });
    }

    ready(function () {
        setupMobileMenu();
        setupHero();
        setupPageFilters();
        setupLibrarySearch();
        setupPlayers();
    });
})();

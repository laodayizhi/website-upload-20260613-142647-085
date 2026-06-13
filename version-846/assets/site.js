(() => {
  const menuButton = document.querySelector('[data-menu-button]');
  const mobileNav = document.querySelector('[data-mobile-nav]');

  if (menuButton && mobileNav) {
    menuButton.addEventListener('click', () => {
      mobileNav.classList.toggle('is-open');
    });
  }

  document.querySelectorAll('[data-hero-carousel]').forEach((carousel) => {
    const slides = Array.from(carousel.querySelectorAll('[data-hero-slide]'));
    const dots = Array.from(carousel.querySelectorAll('[data-hero-dot]'));
    const prev = carousel.querySelector('[data-hero-prev]');
    const next = carousel.querySelector('[data-hero-next]');
    let index = slides.findIndex((slide) => slide.classList.contains('is-active'));
    let timer = null;

    if (index < 0) {
      index = 0;
    }

    const activate = (nextIndex) => {
      if (!slides.length) {
        return;
      }
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        slide.classList.toggle('is-active', i === index);
      });
      dots.forEach((dot, i) => {
        dot.classList.toggle('is-active', i === index);
      });
    };

    const restart = () => {
      if (timer) {
        window.clearInterval(timer);
      }
      timer = window.setInterval(() => activate(index + 1), 5200);
    };

    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        activate(i);
        restart();
      });
    });

    if (prev) {
      prev.addEventListener('click', () => {
        activate(index - 1);
        restart();
      });
    }

    if (next) {
      next.addEventListener('click', () => {
        activate(index + 1);
        restart();
      });
    }

    activate(index);
    restart();
  });

  document.querySelectorAll('[data-filter-panel]').forEach((panel) => {
    const grid = panel.parentElement.querySelector('[data-filter-grid]');
    if (!grid) {
      return;
    }

    const textInput = panel.querySelector('[data-filter-text]');
    const yearSelect = panel.querySelector('[data-filter-year]');
    const typeSelect = panel.querySelector('[data-filter-type]');
    const cards = Array.from(grid.querySelectorAll('[data-movie-card]'));

    const normalize = (value) => String(value || '').toLowerCase().trim();

    const apply = () => {
      const query = normalize(textInput ? textInput.value : '');
      const year = normalize(yearSelect ? yearSelect.value : '');
      const type = normalize(typeSelect ? typeSelect.value : '');

      cards.forEach((card) => {
        const haystack = normalize([
          card.dataset.title,
          card.dataset.type,
          card.dataset.region,
          card.dataset.year,
          card.dataset.genre,
          card.dataset.tags
        ].join(' '));
        const matchesText = !query || haystack.includes(query);
        const matchesYear = !year || normalize(card.dataset.year) === year;
        const matchesType = !type || normalize(card.dataset.type).includes(type);
        card.hidden = !(matchesText && matchesYear && matchesType);
      });
    };

    [textInput, yearSelect, typeSelect].forEach((control) => {
      if (control) {
        control.addEventListener('input', apply);
        control.addEventListener('change', apply);
      }
    });

    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    if (q && textInput) {
      textInput.value = q;
    }
    apply();
  });
})();

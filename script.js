(() => {
  const root = document.documentElement;
  const themeToggle = document.querySelector('[data-theme-toggle]');
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  let savedTheme = 'light';

  try {
    const storedTheme = window.localStorage.getItem('portfolio-theme');
    if (storedTheme === 'light' || storedTheme === 'dark') savedTheme = storedTheme;
  } catch {
    savedTheme = 'light';
  }

  const setTheme = (theme) => {
    const isLight = theme === 'light';
    root.dataset.theme = isLight ? 'light' : 'dark';

    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(isLight));
      themeToggle.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
    }

    if (themeMeta) themeMeta.setAttribute('content', isLight ? '#ffffff' : '#000000');

    try {
      window.localStorage.setItem('portfolio-theme', isLight ? 'light' : 'dark');
    } catch {
      // Theme still works for the current page when storage is unavailable.
    }
  };

  setTheme(savedTheme);
  themeToggle?.addEventListener('click', () => {
    setTheme(root.dataset.theme === 'light' ? 'dark' : 'light');
  });

  const careerTimeline = document.querySelector('.timeline');
  const experienceEntries = careerTimeline
    ? [...careerTimeline.querySelectorAll('.timeline-item')]
    : [];
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (careerTimeline && experienceEntries.length && 'IntersectionObserver' in window && !prefersReducedMotion) {
    const experienceObserver = new IntersectionObserver((entries) => {
      const enteringEntries = entries
        .filter((entry) => entry.isIntersecting)
        .sort((first, second) => first.boundingClientRect.top - second.boundingClientRect.top);

      entries
        .filter((entry) => !entry.isIntersecting)
        .forEach((entry) => {
          entry.target.classList.remove('is-revealed');
        });

      enteringEntries.forEach((entry, index) => {
        const delay = Math.min(index * 100, 300);
        entry.target.style.setProperty('--reveal-delay', `${delay}ms`);
        entry.target.classList.add('is-revealed');
      });
    }, {
      rootMargin: '0px 0px -10% 0px',
      threshold: 0.1,
    });

    experienceEntries.forEach((entry) => {
      entry.classList.add('will-reveal');
      experienceObserver.observe(entry);
    });
  }

  const capabilityCards = [...document.querySelectorAll('.capability-card')];

  if (capabilityCards.length && 'IntersectionObserver' in window && !prefersReducedMotion) {
    const capabilityObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle('is-revealed', entry.isIntersecting);
      });
    }, {
      rootMargin: '0px 0px -10% 0px',
      threshold: 0.1,
    });

    capabilityCards.forEach((card, index) => {
      card.classList.add('will-reveal');
      card.style.setProperty('--reveal-delay', `${index * 70}ms`);
      capabilityObserver.observe(card);
    });
  }

  const navToggle = document.querySelector('.nav-toggle');
  const siteNav = document.querySelector('.site-nav');
  const navBreakpoint = window.matchMedia('(max-width: 1080px)');
  const navItems = [...document.querySelectorAll('.nav-link')];
  const navLinks = [...document.querySelectorAll('.nav-link[href^="#"]')];
  const sections = [...document.querySelectorAll('main section[id], footer[id]')];
  const year = document.querySelector('[data-current-year]');

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  const setMenuState = (isOpen) => {
    if (!navToggle || !siteNav) return;
    const shouldHideNav = navBreakpoint.matches && !isOpen;
    const restoreFocus = shouldHideNav && siteNav.contains(document.activeElement);

    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.querySelector('.sr-only').textContent = isOpen ? 'Close navigation' : 'Open navigation';
    siteNav.classList.toggle('is-open', isOpen);
    siteNav.inert = shouldHideNav;
    if (shouldHideNav) siteNav.setAttribute('aria-hidden', 'true');
    else siteNav.removeAttribute('aria-hidden');
    document.body.classList.toggle('nav-open', isOpen);

    if (restoreFocus) navToggle.focus();
  };

  setMenuState(false);

  navToggle?.addEventListener('click', () => {
    const isOpening = navToggle.getAttribute('aria-expanded') !== 'true';
    setMenuState(isOpening);
    if (isOpening) navItems[0]?.focus();
  });

  navBreakpoint.addEventListener('change', () => setMenuState(false));

  navItems.forEach((link) => {
    link.addEventListener('click', () => setMenuState(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || navToggle?.getAttribute('aria-expanded') !== 'true') return;
    setMenuState(false);
    navToggle.focus();
  });

  const setActiveLink = (id) => {
    navLinks.forEach((link) => {
      const isActive = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('is-active', isActive);
      if (isActive) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };

  if ('IntersectionObserver' in window) {
    const isAtPageEnd = () => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    const updateContactLink = () => {
      if (isAtPageEnd()) setActiveLink('contact');
    };
    const observer = new IntersectionObserver((entries) => {
      if (isAtPageEnd()) {
        setActiveLink('contact');
        return;
      }

      const visibleSection = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (visibleSection) setActiveLink(visibleSection.target.id);
    }, { rootMargin: '-25% 0px -60% 0px', threshold: [0, 0.2, 0.5, 1] });

    sections.forEach((section) => observer.observe(section));
    window.addEventListener('scroll', updateContactLink, { passive: true });
    window.addEventListener('resize', updateContactLink);
    updateContactLink();
  }
})();

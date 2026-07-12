/**
 * ==========================================================================
 * THẦY HOÀNG — Landing Page JavaScript
 * Production-grade vanilla JS with modular architecture
 * ==========================================================================
 */

'use strict';

/* ==========================================================================
   APP CONFIGURATION
   ========================================================================== */
const CONFIG = {
  /** Scroll threshold (px) before header shrinks */
  scrollThreshold: 50,

  /** Back-to-top button visibility threshold (px) */
  backToTopThreshold: 400,

  /** Counter animation duration (ms) */
  counterDuration: 2000,

  /** Typing effect speed (ms per character) */
  typingSpeed: 80,

  /** Typing pause between phrases (ms) */
  typingPause: 2000,

  /** Testimonial auto-slide interval (ms) — 0 to disable */
  testimonialAutoSlide: 6000,

  /** Particle canvas settings */
  particles: {
    count: 40,
    maxSpeed: 0.3,
    maxSize: 2,
    connectionDistance: 120
  }
};

/** Phrases for typing effect in hero section */
const TYPING_PHRASES = [
  'Fullstack Development',
  'AI Agent & MCP',
  'Automation với n8n',
  'Project-based Learning',
  'Ship sản phẩm thật'
];

/* ==========================================================================
   UTILITY MODULE
   Common helper functions used across modules
   ========================================================================== */
const Utils = {
  /**
   * Throttle function execution to limit call frequency
   * @param {Function} fn - Function to throttle
   * @param {number} delay - Minimum time between calls (ms)
   * @returns {Function} Throttled function
   */
  throttle(fn, delay) {
    let lastCall = 0;
    return (...args) => {
      const now = Date.now();
      if (now - lastCall >= delay) {
        lastCall = now;
        fn(...args);
      }
    };
  },

  /**
   * Linear interpolation for smooth animations
   * @param {number} start - Start value
   * @param {number} end - End value
   * @param {number} progress - Progress (0 to 1)
   * @returns {number} Interpolated value
   */
  lerp(start, end, progress) {
    return start + (end - start) * progress;
  },

  /**
   * Easing function — ease out cubic
   * @param {number} t - Progress (0 to 1)
   * @returns {number} Eased progress
   */
  easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  },

  /**
   * Check if user prefers reduced motion
   * @returns {boolean}
   */
  prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  },

  /**
   * Safely query a single DOM element
   * @param {string} selector - CSS selector
   * @returns {Element|null}
   */
  $(selector) {
    return document.querySelector(selector);
  },

  /**
   * Safely query multiple DOM elements
   * @param {string} selector - CSS selector
   * @returns {NodeList}
   */
  $$(selector) {
    return document.querySelectorAll(selector);
  }
};

/* ==========================================================================
   NAVBAR MODULE
   Handles sticky header, scroll shrink, and active link highlighting
   ========================================================================== */
const Navbar = {
  header: null,
  navLinks: null,
  sections: null,

  /**
   * Initialize navbar functionality
   */
  init() {
    this.header = Utils.$('#header');
    this.navLinks = Utils.$$('.nav__link');
    this.sections = Utils.$$('.section, .hero');

    if (!this.header) return;

    window.addEventListener('scroll', Utils.throttle(this.onScroll.bind(this), 16));
    this.onScroll();
  },

  /**
   * Handle scroll events — shrink header and update active link
   */
  onScroll() {
    const scrollY = window.scrollY;

    /* Toggle scrolled class for header shrink + blur */
    this.header.classList.toggle('scrolled', scrollY > CONFIG.scrollThreshold);

    /* Update active navigation link based on scroll position */
    this.updateActiveLink(scrollY);
  },

  /**
   * Highlight the nav link corresponding to the current viewport section
   * @param {number} scrollY - Current scroll position
   */
  updateActiveLink(scrollY) {
    let currentSection = '';

    this.sections.forEach((section) => {
      const sectionTop = section.offsetTop - 120;
      const sectionHeight = section.offsetHeight;

      if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
        currentSection = section.getAttribute('id');
      }
    });

    this.navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${currentSection}`);
    });
  }
};

/* ==========================================================================
   MOBILE MENU MODULE
   Handles hamburger toggle and menu close on link click
   ========================================================================== */
const MobileMenu = {
  toggle: null,
  menu: null,
  links: null,

  /**
   * Initialize mobile menu
   */
  init() {
    this.toggle = Utils.$('#nav-toggle');
    this.menu = Utils.$('#nav-menu');
    this.links = Utils.$$('.nav__link');

    if (!this.toggle || !this.menu) return;

    this.toggle.addEventListener('click', this.toggleMenu.bind(this));
    this.links.forEach((link) => {
      link.addEventListener('click', this.closeMenu.bind(this));
    });

    /* Close menu on escape key */
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.menu.classList.contains('open')) {
        this.closeMenu();
      }
    });
  },

  /**
   * Toggle mobile menu open/close state
   */
  toggleMenu() {
    const isOpen = this.menu.classList.toggle('open');
    this.toggle.classList.toggle('active', isOpen);
    this.toggle.setAttribute('aria-expanded', String(isOpen));
    this.toggle.setAttribute('aria-label', isOpen ? 'Đóng menu' : 'Mở menu');

    /* Prevent body scroll when menu is open */
    document.body.style.overflow = isOpen ? 'hidden' : '';
  },

  /**
   * Close mobile menu
   */
  closeMenu() {
    this.menu.classList.remove('open');
    this.toggle.classList.remove('active');
    this.toggle.setAttribute('aria-expanded', 'false');
    this.toggle.setAttribute('aria-label', 'Mở menu');
    document.body.style.overflow = '';
  }
};

/* ==========================================================================
   SMOOTH SCROLL MODULE
   Enables smooth scrolling for anchor links
   ========================================================================== */
const SmoothScroll = {
  /**
   * Initialize smooth scroll for all internal anchor links
   */
  init() {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;

      const targetId = link.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      const headerHeight = parseInt(getComputedStyle(document.documentElement)
        .getPropertyValue('--header-height')) || 80;
      const targetPosition = target.getBoundingClientRect().top + window.scrollY - headerHeight;

      window.scrollTo({
        top: targetPosition,
        behavior: Utils.prefersReducedMotion() ? 'auto' : 'smooth'
      });

      /* Update URL hash without jumping */
      history.pushState(null, '', targetId);
    });
  }
};

/* ==========================================================================
   REVEAL ANIMATION MODULE
   Uses Intersection Observer for scroll-triggered animations
   ========================================================================== */
const RevealAnimation = {
  observer: null,

  /**
   * Initialize reveal animations via Intersection Observer
   */
  init() {
    if (Utils.prefersReducedMotion()) {
      /* Show all elements immediately if reduced motion preferred */
      Utils.$$('.reveal, .reveal-left, .reveal-right, .reveal-scale')
        .forEach((el) => el.classList.add('visible'));
      return;
    }

    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            this.observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    Utils.$$('.reveal, .reveal-left, .reveal-right, .reveal-scale')
      .forEach((el) => {
        /* Skip hero elements — they animate on page load */
        if (!el.closest('.hero')) {
          this.observer.observe(el);
        }
      });
  }
};

/* ==========================================================================
   COUNTER MODULE
   Animated number counter triggered on scroll into view
   ========================================================================== */
const Counter = {
  observer: null,

  /**
   * Initialize animated counters
   */
  init() {
    const counters = Utils.$$('.stat-item__number[data-target]');
    if (!counters.length) return;

    if (Utils.prefersReducedMotion()) {
      counters.forEach((el) => {
        el.textContent = el.dataset.target + (el.dataset.suffix || '');
      });
      return;
    }

    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            this.animate(entry.target);
            this.observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    counters.forEach((el) => this.observer.observe(el));
  },

  /**
   * Animate a single counter element from 0 to target value
   * @param {HTMLElement} element - Counter element with data-target attribute
   */
  animate(element) {
    const target = parseInt(element.dataset.target, 10);
    const suffix = element.dataset.suffix || '';
    const duration = CONFIG.counterDuration;
    const startTime = performance.now();

    const tick = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = Utils.easeOutCubic(progress);
      const current = Math.floor(Utils.lerp(0, target, easedProgress));

      element.textContent = current.toLocaleString('vi-VN') + suffix;

      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    };

    requestAnimationFrame(tick);
  }
};

/* ==========================================================================
   TYPING EFFECT MODULE
   Typewriter animation for hero section
   ========================================================================== */
const TypingEffect = {
  element: null,
  phraseIndex: 0,
  charIndex: 0,
  isDeleting: false,
  timeoutId: null,

  /**
   * Initialize typing effect
   */
  init() {
    this.element = Utils.$('#typing-text');
    if (!this.element || Utils.prefersReducedMotion()) {
      if (this.element) {
        this.element.textContent = TYPING_PHRASES[0];
      }
      return;
    }

    this.type();
  },

  /**
   * Execute one step of the typing/deleting animation
   */
  type() {
    const currentPhrase = TYPING_PHRASES[this.phraseIndex];

    if (this.isDeleting) {
      this.element.textContent = currentPhrase.substring(0, this.charIndex - 1);
      this.charIndex--;
    } else {
      this.element.textContent = currentPhrase.substring(0, this.charIndex + 1);
      this.charIndex++;
    }

    let delay = this.isDeleting ? CONFIG.typingSpeed / 2 : CONFIG.typingSpeed;

    /* Finished typing current phrase */
    if (!this.isDeleting && this.charIndex === currentPhrase.length) {
      delay = CONFIG.typingPause;
      this.isDeleting = true;
    }
    /* Finished deleting current phrase */
    else if (this.isDeleting && this.charIndex === 0) {
      this.isDeleting = false;
      this.phraseIndex = (this.phraseIndex + 1) % TYPING_PHRASES.length;
      delay = 300;
    }

    this.timeoutId = setTimeout(() => this.type(), delay);
  }
};

/* ==========================================================================
   TESTIMONIALS SLIDER MODULE
   Carousel for student testimonials with dots navigation
   ========================================================================== */
const TestimonialsSlider = {
  track: null,
  cards: null,
  dotsContainer: null,
  prevBtn: null,
  nextBtn: null,
  currentIndex: 0,
  autoSlideInterval: null,

  /**
   * Initialize testimonials slider
   */
  init() {
    this.track = Utils.$('#testimonials-track');
    this.cards = Utils.$$('.testimonial-card');
    this.dotsContainer = Utils.$('#testimonials-dots');
    this.prevBtn = Utils.$('#testimonial-prev');
    this.nextBtn = Utils.$('#testimonial-next');

    if (!this.track || !this.cards.length) return;

    this.createDots();
    this.bindEvents();
    this.updateSlider();

    if (CONFIG.testimonialAutoSlide > 0 && !Utils.prefersReducedMotion()) {
      this.startAutoSlide();
    }
  },

  /**
   * Create dot indicators for each testimonial
   */
  createDots() {
    this.cards.forEach((_, index) => {
      const dot = document.createElement('button');
      dot.classList.add('testimonials__dot');
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', `Phản hồi ${index + 1}`);
      dot.setAttribute('aria-selected', index === 0 ? 'true' : 'false');
      dot.addEventListener('click', () => this.goTo(index));
      this.dotsContainer.appendChild(dot);
    });
  },

  /**
   * Bind prev/next button events
   */
  bindEvents() {
    this.prevBtn.addEventListener('click', () => this.prev());
    this.nextBtn.addEventListener('click', () => this.next());

    /* Pause auto-slide on hover/focus */
    const slider = Utils.$('.testimonials__slider');
    slider.addEventListener('mouseenter', () => this.stopAutoSlide());
    slider.addEventListener('mouseleave', () => this.startAutoSlide());
  },

  /**
   * Navigate to specific slide
   * @param {number} index - Target slide index
   */
  goTo(index) {
    this.currentIndex = index;
    this.updateSlider();
    this.resetAutoSlide();
  },

  /** Go to previous slide */
  prev() {
    this.currentIndex = (this.currentIndex - 1 + this.cards.length) % this.cards.length;
    this.updateSlider();
    this.resetAutoSlide();
  },

  /** Go to next slide */
  next() {
    this.currentIndex = (this.currentIndex + 1) % this.cards.length;
    this.updateSlider();
    this.resetAutoSlide();
  },

  /**
   * Update slider position and accessibility attributes
   */
  updateSlider() {
    this.track.style.transform = `translateX(-${this.currentIndex * 100}%)`;

    this.cards.forEach((card, index) => {
      card.setAttribute('aria-hidden', index !== this.currentIndex ? 'true' : 'false');
    });

    const dots = Utils.$$('.testimonials__dot');
    dots.forEach((dot, index) => {
      dot.classList.toggle('active', index === this.currentIndex);
      dot.setAttribute('aria-selected', index === this.currentIndex ? 'true' : 'false');
    });
  },

  /** Start automatic slide rotation */
  startAutoSlide() {
    if (CONFIG.testimonialAutoSlide <= 0) return;
    this.autoSlideInterval = setInterval(() => this.next(), CONFIG.testimonialAutoSlide);
  },

  /** Stop automatic slide rotation */
  stopAutoSlide() {
    clearInterval(this.autoSlideInterval);
  },

  /** Reset auto-slide timer after manual navigation */
  resetAutoSlide() {
    this.stopAutoSlide();
    this.startAutoSlide();
  }
};

/* ==========================================================================
   BACK TO TOP MODULE
   Floating button to scroll back to page top
   ========================================================================== */
const BackToTop = {
  button: null,

  /**
   * Initialize back-to-top button
   */
  init() {
    this.button = Utils.$('#back-to-top');
    if (!this.button) return;

    window.addEventListener('scroll', Utils.throttle(this.onScroll.bind(this), 100));
    this.button.addEventListener('click', this.scrollToTop.bind(this));
  },

  /**
   * Show/hide button based on scroll position
   */
  onScroll() {
    this.button.classList.toggle('visible', window.scrollY > CONFIG.backToTopThreshold);
  },

  /**
   * Scroll smoothly to top of page
   */
  scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: Utils.prefersReducedMotion() ? 'auto' : 'smooth'
    });
  }
};

/* ==========================================================================
   DARK MODE MODULE
   Theme toggle with localStorage persistence
   ========================================================================== */
const DarkMode = {
  toggle: null,
  icon: null,

  /**
   * Initialize dark mode toggle
   */
  init() {
    this.toggle = Utils.$('#theme-toggle');
    if (!this.toggle) return;

    this.icon = this.toggle.querySelector('i');

    /* Apply saved theme or system preference */
    const savedTheme = localStorage.getItem('theme');
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme) {
      document.documentElement.setAttribute('data-theme', savedTheme);
    } else if (systemDark) {
      document.documentElement.setAttribute('data-theme', 'dark');
    }

    this.updateIcon();
    this.toggle.addEventListener('click', this.toggleTheme.bind(this));
  },

  /**
   * Toggle between light and dark themes
   */
  toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';

    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    this.updateIcon();
  },

  /**
   * Update toggle button icon based on current theme
   */
  updateIcon() {
    if (!this.icon) return;
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    this.icon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
    this.toggle.setAttribute('aria-label',
      isDark ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'
    );
  }
};

/* ==========================================================================
   PARTICLE CANVAS MODULE
   Lightweight particle background using Canvas API
   ========================================================================== */
const ParticleCanvas = {
  canvas: null,
  ctx: null,
  particles: [],
  animationId: null,
  width: 0,
  height: 0,

  /**
   * Initialize particle canvas background
   */
  init() {
    this.canvas = Utils.$('#particle-canvas');
    if (!this.canvas || Utils.prefersReducedMotion()) return;

    this.ctx = this.canvas.getContext('2d');
    this.resize();
    this.createParticles();
    this.animate();

    window.addEventListener('resize', Utils.throttle(this.resize.bind(this), 200));
  },

  /**
   * Resize canvas to match viewport
   */
  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = this.width;
    this.canvas.height = this.height;
  },

  /**
   * Create particle objects with random positions and velocities
   */
  createParticles() {
    const { count, maxSpeed, maxSize } = CONFIG.particles;
    this.particles = [];

    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: (Math.random() - 0.5) * maxSpeed,
        vy: (Math.random() - 0.5) * maxSpeed,
        size: Math.random() * maxSize + 0.5
      });
    }
  },

  /**
   * Animation loop — update and draw particles
   */
  animate() {
    this.ctx.clearRect(0, 0, this.width, this.height);

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const particleColor = isDark ? 'rgba(0, 212, 255, 0.4)' : 'rgba(59, 130, 246, 0.25)';
    const lineColor = isDark ? 'rgba(0, 212, 255, 0.08)' : 'rgba(59, 130, 246, 0.06)';
    const { connectionDistance } = CONFIG.particles;

    /* Update and draw particles */
    this.particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;

      /* Wrap around edges */
      if (p.x < 0) p.x = this.width;
      if (p.x > this.width) p.x = 0;
      if (p.y < 0) p.y = this.height;
      if (p.y > this.height) p.y = 0;

      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      this.ctx.fillStyle = particleColor;
      this.ctx.fill();
    });

    /* Draw connection lines between nearby particles */
    for (let i = 0; i < this.particles.length; i++) {
      for (let j = i + 1; j < this.particles.length; j++) {
        const dx = this.particles[i].x - this.particles[j].x;
        const dy = this.particles[i].y - this.particles[j].y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < connectionDistance) {
          const opacity = (1 - distance / connectionDistance);
          this.ctx.beginPath();
          this.ctx.moveTo(this.particles[i].x, this.particles[i].y);
          this.ctx.lineTo(this.particles[j].x, this.particles[j].y);
          this.ctx.strokeStyle = lineColor.replace('0.06', String(opacity * 0.06))
            .replace('0.08', String(opacity * 0.08));
          this.ctx.lineWidth = 0.5;
          this.ctx.stroke();
        }
      }
    }

    this.animationId = requestAnimationFrame(() => this.animate());
  },

  /**
   * Stop animation loop (cleanup)
   */
  destroy() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
  }
};

/* ==========================================================================
   PARALLAX MODULE
   Very subtle parallax effect on hero illustration
   ========================================================================== */
const Parallax = {
  visual: null,

  /**
   * Initialize subtle parallax on hero visual
   */
  init() {
    this.visual = Utils.$('.hero__visual');
    if (!this.visual || Utils.prefersReducedMotion()) return;

    window.addEventListener('scroll', Utils.throttle(this.onScroll.bind(this), 16));
  },

  /**
   * Apply subtle translateY based on scroll position
   */
  onScroll() {
    const scrollY = window.scrollY;
    const heroHeight = Utils.$('.hero')?.offsetHeight || window.innerHeight;

    if (scrollY < heroHeight) {
      const offset = scrollY * 0.08;
      this.visual.style.transform = `translateY(${offset}px)`;
    }
  }
};

/* ==========================================================================
   APP INITIALIZATION
   Bootstrap all modules when DOM is ready
   ========================================================================== */
const App = {
  /**
   * Initialize all application modules
   */
  init() {
    Navbar.init();
    MobileMenu.init();
    SmoothScroll.init();
    RevealAnimation.init();
    Counter.init();
    TypingEffect.init();
    TestimonialsSlider.init();
    BackToTop.init();
    DarkMode.init();
    ParticleCanvas.init();
    Parallax.init();

    console.info('[Thầy Hoàng] Landing page initialized successfully.');
  }
};

/* DOM Ready — start the application */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => App.init());
} else {
  App.init();
}

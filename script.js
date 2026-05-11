/* ============================================
   KHENOVA — Main JavaScript
   Clean, modular, no dependencies required
   ============================================ */

(function () {
    'use strict';

    /* ========== DOM REFERENCES ========== */
    const $ = (selector) => document.querySelector(selector);
    const $$ = (selector) => document.querySelectorAll(selector);

    const preloader = $('#preloader');
    const header = $('#header');
    const nav = $('#nav');
    const navLinks = $$('.nav-link');
    const menuToggle = $('#menuToggle');
    const mobileMenu = $('#mobileMenu');
    const mobileNavLinks = $$('.mobile-nav-link');
    const themeToggle = $('#themeToggle');
    const backToTop = $('#backToTop');
    const contactForm = $('#contactForm');
    const formSuccess = $('#formSuccess');
    const sendAnother = $('#sendAnother');
    const statNumbers = $$('.stat-number');

    /* ========== PRELOADER ========== */
    function initPreloader() {
        window.addEventListener('load', () => {
            setTimeout(() => {
                preloader.classList.add('hidden');
            }, 1600);
        });
    }

    /* ========== THEME TOGGLE (DAY / NIGHT) ========== */
    function initThemeToggle() {
        const THEME_KEY = 'khenova-theme';

        // Load saved theme or default to light
        const savedTheme = localStorage.getItem(THEME_KEY);
        if (savedTheme) {
            document.documentElement.setAttribute('data-theme', savedTheme);
        } else {
            // Check system preference
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            if (prefersDark) {
                document.documentElement.setAttribute('data-theme', 'dark');
            }
        }

        themeToggle.addEventListener('click', () => {
            const current = document.documentElement.getAttribute('data-theme');
            const next = current === 'dark' ? 'light' : 'dark';

            document.documentElement.setAttribute('data-theme', next);
            localStorage.setItem(THEME_KEY, next);
        });
    }

    /* ========== HEADER SCROLL EFFECT ========== */
    function initHeaderScroll() {
        const SCROLL_THRESHOLD = 50;

        window.addEventListener('scroll', () => {
            if (window.scrollY > SCROLL_THRESHOLD) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        }, { passive: true });
    }

    /* ========== ACTIVE NAV LINK ON SCROLL ========== */
    function initActiveNav() {
        const sections = $$('section[id]');

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const id = entry.target.getAttribute('id');
                        navLinks.forEach((link) => {
                            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
                        });
                    }
                });
            },
            { rootMargin: '-40% 0px -60% 0px' }
        );

        sections.forEach((section) => observer.observe(section));
    }

    /* ========== MOBILE MENU ========== */
    function initMobileMenu() {
        function openMenu() {
            menuToggle.classList.add('active');
            mobileMenu.classList.add('active');
            document.body.style.overflow = 'hidden';
        }

        function closeMenu() {
            menuToggle.classList.remove('active');
            mobileMenu.classList.remove('active');
            document.body.style.overflow = '';
        }

        menuToggle.addEventListener('click', () => {
            const isOpen = mobileMenu.classList.contains('active');
            isOpen ? closeMenu() : openMenu();
        });

        // Close on nav link click
        mobileNavLinks.forEach((link) => {
            link.addEventListener('click', closeMenu);
        });

        // Close on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && mobileMenu.classList.contains('active')) {
                closeMenu();
            }
        });
    }

    /* ========== SMOOTH SCROLL ========== */
    function initSmoothScroll() {
        $$('a[href^="#"]').forEach((link) => {
            link.addEventListener('click', (e) => {
                const targetId = link.getAttribute('href');
                if (targetId === '#') return;

                const target = $(targetId);
                if (!target) return;

                e.preventDefault();
                const headerOffset = parseInt(
                    getComputedStyle(document.documentElement).getPropertyValue('--header-height')
                ) || 72;

                const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;

                window.scrollTo({
                    top,
                    behavior: 'smooth',
                });
            });
        });
    }

    /* ========== SCROLL REVEAL ANIMATIONS ========== */
    function initScrollReveal() {
        const reveals = $$('.reveal');

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('revealed');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
        );

        reveals.forEach((el) => observer.observe(el));
    }

    /* ========== STAT COUNTER ANIMATION ========== */
    function initStatCounter() {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        animateCounter(entry.target);
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.5 }
        );

        statNumbers.forEach((el) => observer.observe(el));
    }

    function animateCounter(el) {
        const target = parseInt(el.getAttribute('data-count'), 10);
        const duration = 2000;
        const startTime = performance.now();

        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Ease-out cubic
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(eased * target);

            el.textContent = current;

            if (progress < 1) {
                requestAnimationFrame(update);
            }
        }

        requestAnimationFrame(update);
    }

    /* ========== BACK TO TOP ========== */
    function initBackToTop() {
        const SHOW_THRESHOLD = 400;

        window.addEventListener('scroll', () => {
            backToTop.classList.toggle('visible', window.scrollY > SHOW_THRESHOLD);
        }, { passive: true });

        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    /* ========== CONTACT FORM ========== */
    function initContactForm() {
    if (!contactForm) return;

    const submitBtn = $('#submitBtn');
    const WORKER_URL = 'https://contact-form-mailer.sadaqpoet.workers.dev';

    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        clearErrors();

        if (!validateForm()) return;

        // Show loading state
        submitBtn.classList.add('loading');
        submitBtn.disabled = true;

        // Get Turnstile token
        const turnstileToken = turnstile.getResponse();
        if (!turnstileToken) {
            alert('Please complete the security check.');
            submitBtn.classList.remove('loading');
            submitBtn.disabled = false;
            return;
        }

        // Build the email body
        const name = $('#name').value.trim();
        const email = $('#email').value.trim();
        const phone = $('#phone').value.trim();
        const service = $('#service').value;
        const budget = document.querySelector('input[name="budget"]:checked')?.value || 'Not specified';
        const message = $('#message').value.trim();

        const text =
`New contact message from ${name}

Name: ${name}
Email: ${email}
Phone: ${phone}
Service: ${service}
Budget: ${budget}
Message: ${message}`;

        const payload = {
            subject: `Website enquiry from ${name}`,
            text: text,
            replyTo: email,
            turnstileToken: turnstileToken,
        };

        try {
            const response = await fetch(WORKER_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const result = await response.json();

            if (response.ok && result.ok) {
                // Success
                contactForm.style.display = 'none';
                formSuccess.classList.add('show');
            } else {
                alert('Failed to send. Please try again later.');
            }
        } catch (error) {
            alert('Network error. Check your connection.');
        } finally {
            submitBtn.classList.remove('loading');
            submitBtn.disabled = false;
            turnstile.reset();
        }
    });

    // "Send Another Message" - keep as is
    if (sendAnother) {
        sendAnother.addEventListener('click', () => {
            formSuccess.classList.remove('show');
            contactForm.style.display = 'flex';
            contactForm.reset();
        });
    }
}

    function validateForm() {
        let isValid = true;

        // Name
        const name = $('#name');
        if (!name.value.trim()) {
            showError('nameError', 'Please enter your full name.');
            isValid = false;
        }

        // Email
        const email = $('#email');
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email.value.trim()) {
            showError('emailError', 'Please enter your email address.');
            isValid = false;
        } else if (!emailRegex.test(email.value.trim())) {
            showError('emailError', 'Please enter a valid email address.');
            isValid = false;
        }

        // Service
        const service = $('#service');
        if (!service.value) {
            showError('serviceError', 'Please select a service.');
            isValid = false;
        }

        // Message
        const message = $('#message');
        if (!message.value.trim()) {
            showError('messageError', 'Please describe your project.');
            isValid = false;
        } else if (message.value.trim().length < 10) {
            showError('messageError', 'Please provide at least 10 characters.');
            isValid = false;
        }

        return isValid;
    }

    function showError(id, msg) {
        const el = document.getElementById(id);
        if (el) el.textContent = msg;
    }

    function clearErrors() {
        $$('.form-error').forEach((el) => (el.textContent = ''));
    }

    /* ========== CURSOR GLOW EFFECT (Desktop Only) ========== */
    function initCursorGlow() {
        if (window.matchMedia('(pointer: coarse)').matches) return;

        const glow = document.createElement('div');
        glow.style.cssText = `
            position: fixed;
            width: 300px;
            height: 300px;
            background: radial-gradient(circle, var(--color-accent-glow) 0%, transparent 70%);
            border-radius: 50%;
            pointer-events: none;
            z-index: 0;
            transform: translate(-50%, -50%);
            transition: opacity 0.3s ease;
            opacity: 0;
        `;
        document.body.appendChild(glow);

        let isVisible = false;

        document.addEventListener('mousemove', (e) => {
            glow.style.left = `${e.clientX}px`;
            glow.style.top = `${e.clientY}px`;

            if (!isVisible) {
                glow.style.opacity = '1';
                isVisible = true;
            }
        });

        document.addEventListener('mouseleave', () => {
            glow.style.opacity = '0';
            isVisible = false;
        });
    }

    /* ========== PARALLAX ON HERO (Subtle) ========== */
    function initHeroParallax() {
        const hero = $('.hero');
        if (!hero) return;

        const glow = $('.hero-glow');
        const grid = $('.hero-bg-grid');

        window.addEventListener('scroll', () => {
            const scrollY = window.scrollY;
            const heroHeight = hero.offsetHeight;

            if (scrollY < heroHeight) {
                const ratio = scrollY / heroHeight;
                if (glow) glow.style.transform = `translateY(${ratio * 60}px)`;
                if (grid) grid.style.transform = `translateY(${ratio * 30}px)`;
            }
        }, { passive: true });
    }

    /* ========== TILT EFFECT ON SERVICE CARDS (Desktop) ========== */
    function initTiltEffect() {
        if (window.matchMedia('(pointer: coarse)').matches) return;

        const cards = $$('.service-card');

        cards.forEach((card) => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;

                const rotateX = ((y - centerY) / centerY) * -5;
                const rotateY = ((x - centerX) / centerX) * 5;

                card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
            });

            card.addEventListener('mouseleave', () => {
                card.style.transform = '';
            });
        });
    }

    /* ========== INITIALIZE EVERYTHING ========== */
    function init() {
        initPreloader();
        initThemeToggle();
        initHeaderScroll();
        initActiveNav();
        initMobileMenu();
        initSmoothScroll();
        initScrollReveal();
        initStatCounter();
        initBackToTop();
        initContactForm();
        initCursorGlow();
        initHeroParallax();
        initTiltEffect();
    }

    // Run when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();

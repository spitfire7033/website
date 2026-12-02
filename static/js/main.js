function readPreference(key, fallback) {
    try {
        return localStorage.getItem(key) || fallback;
    } catch (_) {
        return fallback;
    }
}

function savePreference(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch (_) {}
}

let currentTheme = readPreference('theme', 'light') === 'dark' ? 'dark' : 'light';

document.addEventListener('DOMContentLoaded', () => {
    applyTheme(currentTheme);
    updateThemeToggleUI();
    initHeroInteractions();
    initMiniPreviewGalleries();

    const yearEl = document.getElementById('currentYear');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // Preserve section hash when switching between / and /en
    const langToggle = document.getElementById('langToggle');
    if (langToggle) {
        langToggle.addEventListener('click', () => {
            if (window.location.hash) {
                const baseHref = langToggle.getAttribute('href').split('#')[0];
                langToggle.setAttribute('href', `${baseHref}${window.location.hash}`);
            }
        });
    }

    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
            savePreference('theme', currentTheme);
            applyTheme(currentTheme);
            updateThemeToggleUI();
        });
    }

    const sidebarToggle = document.getElementById('sidebarToggle');
    const sideNav = document.getElementById('sideNav');
    const sidebarOverlay = document.getElementById('sidebarOverlay');
    const mobileQuery = window.matchMedia('(max-width: 768px)');

    function updateSidebarLabel(isExpanded) {
        if (!sidebarToggle) return;
        const hideLabel = sidebarToggle.dataset.hideLabel || 'Hide navigation';
        const showLabel = sidebarToggle.dataset.showLabel || 'Show navigation';
        const label = isExpanded ? hideLabel : showLabel;
        sidebarToggle.setAttribute('aria-label', label);
        sidebarToggle.title = label;
    }

    function setSidebar(collapsed, moveFocus = false) {
        if (!sideNav || !sidebarToggle) return;
        const isExpanded = !collapsed;
        const isMobile = mobileQuery.matches;

        sideNav.classList.toggle('collapsed', collapsed);
        sideNav.setAttribute('aria-hidden', String(collapsed));
        sideNav.inert = collapsed;
        sidebarToggle.classList.toggle('collapsed', collapsed);
        sidebarToggle.classList.toggle('nav-open', isMobile && isExpanded);
        sidebarToggle.setAttribute('aria-expanded', String(isExpanded));
        document.body.classList.toggle('sidebar-collapsed', collapsed);
        document.body.classList.toggle('nav-open', isMobile && isExpanded);
        if (sidebarOverlay) sidebarOverlay.classList.toggle('active', isMobile && isExpanded);
        updateSidebarLabel(isExpanded);

        if (moveFocus) {
            if (isExpanded) {
                window.requestAnimationFrame(() => sideNav.querySelector('a')?.focus());
            } else {
                sidebarToggle.focus();
            }
        }
    }

    if (sideNav && sidebarToggle) {
        setSidebar(mobileQuery.matches);
        document.documentElement.classList.remove('mobile-nav-preload');

        sidebarToggle.addEventListener('click', () => {
            setSidebar(!sideNav.classList.contains('collapsed'), true);
        });

        sidebarOverlay?.addEventListener('click', () => setSidebar(true, true));

        sideNav.querySelectorAll('.side-nav-link').forEach(link => {
            link.addEventListener('click', () => {
                if (mobileQuery.matches) setSidebar(true);
            });
        });

        const sectionLinks = Array.from(sideNav.querySelectorAll('.side-nav-link[href^="#"]'));
        const trackedSections = sectionLinks
            .map(link => document.querySelector(link.getAttribute('href')))
            .filter(Boolean);
        let scrollSpyFrame;

        function updateActiveSection() {
            scrollSpyFrame = undefined;
            if (!trackedSections.length) return;

            const marker = Math.min(window.innerHeight * 0.34, 260);
            let activeSection = null;

            trackedSections.forEach(section => {
                if (section.getBoundingClientRect().top <= marker) activeSection = section;
            });

            if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
                activeSection = trackedSections[trackedSections.length - 1];
            }

            sectionLinks.forEach(link => {
                const isActive = activeSection && link.getAttribute('href') === `#${activeSection.id}`;
                link.classList.toggle('active', Boolean(isActive));
                if (isActive) {
                    link.setAttribute('aria-current', 'location');
                } else {
                    link.removeAttribute('aria-current');
                }
            });
        }

        function requestScrollSpyUpdate() {
            if (scrollSpyFrame) return;
            scrollSpyFrame = window.requestAnimationFrame(updateActiveSection);
        }

        updateActiveSection();
        window.addEventListener('scroll', requestScrollSpyUpdate, { passive: true });
        window.addEventListener('resize', requestScrollSpyUpdate);

        document.addEventListener('keydown', event => {
            if (event.key === 'Escape' && mobileQuery.matches && !sideNav.classList.contains('collapsed')) {
                setSidebar(true, true);
            }
        });

        const handleBreakpointChange = event => setSidebar(event.matches);
        if (mobileQuery.addEventListener) {
            mobileQuery.addEventListener('change', handleBreakpointChange);
        } else {
            mobileQuery.addListener(handleBreakpointChange);
        }
    } else {
        document.documentElement.classList.remove('mobile-nav-preload');
    }

    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', async event => {
            event.preventDefault();
            const submitBtn = contactForm.querySelector('button[type="submit"]');
            if (!submitBtn) return;

            const originalBtnHTML = submitBtn.innerHTML;
            const controls = contactForm.querySelectorAll('input, textarea, button');
            contactForm.parentElement.querySelector('.form-status-message')?.remove();
            controls.forEach(el => { el.disabled = true; });
            const sendingText = contactForm.dataset.sending || 'Sending…';
            submitBtn.innerHTML = `<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>${sendingText}`;

            function showStatus(kind, text) {
                const message = document.createElement('div');
                message.className = `form-status-message form-status-message--${kind} text-center mt-4 p-3`;
                message.setAttribute('role', kind === 'success' ? 'status' : 'alert');
                message.setAttribute('aria-live', kind === 'success' ? 'polite' : 'assertive');

                const icon = document.createElement('i');
                icon.className = `fa-solid ${kind === 'success' ? 'fa-circle-check' : 'fa-circle-xmark'} me-2`;
                icon.style.color = kind === 'success' ? '#22c55e' : '#ef4444';
                icon.setAttribute('aria-hidden', 'true');
                message.append(icon, document.createTextNode(text));
                contactForm.insertAdjacentElement('afterend', message);
            }

            try {
                const response = await fetch(contactForm.action, {
                    method: 'POST',
                    body: new URLSearchParams(new FormData(contactForm)),
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/x-www-form-urlencoded'
                    }
                });

                if (response.ok) {
                    showStatus('success', contactForm.dataset.success || 'Message sent!');
                    contactForm.reset();
                } else {
                    showStatus('error', contactForm.dataset.error || 'Something went wrong.');
                }
            } catch (_) {
                showStatus('error', contactForm.dataset.networkError || 'Network error.');
            } finally {
                controls.forEach(el => { el.disabled = false; });
                submitBtn.innerHTML = originalBtnHTML;
            }
        });
    }
});

function applyTheme(theme) {
    const isLight = theme === 'light';
    document.body.classList.toggle('light-mode', isLight);
    document.documentElement.classList.remove('light-preload');
    document.documentElement.style.colorScheme = isLight ? 'light' : 'dark';
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.content = isLight ? '#f0f4f8' : '#0b0f19';
}

function updateThemeToggleUI() {
    const themeIcon = document.getElementById('themeIcon');
    const themeText = document.getElementById('themeText');
    const themeToggle = document.getElementById('themeToggle');
    if (!themeIcon || !themeText || !themeToggle) return;

    if (currentTheme === 'dark') {
        themeIcon.className = 'fa-solid fa-sun';
        themeIcon.setAttribute('aria-hidden', 'true');
        themeText.innerText = themeToggle.dataset.lightLabel || 'Light';
        const aria = themeToggle.dataset.toLightAria || 'Switch to light mode';
        themeToggle.title = aria;
        themeToggle.setAttribute('aria-label', aria);
    } else {
        themeIcon.className = 'fa-solid fa-moon';
        themeIcon.setAttribute('aria-hidden', 'true');
        themeText.innerText = themeToggle.dataset.darkLabel || 'Dark';
        const aria = themeToggle.dataset.toDarkAria || 'Switch to dark mode';
        themeToggle.title = aria;
        themeToggle.setAttribute('aria-label', aria);
    }
}

function initHeroInteractions() {
    const hero = document.getElementById('heroHeader');
    const canvas = document.getElementById('heroCanvas');
    const logo = document.getElementById('heroLogo');
    if (!hero) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (prefersReducedMotion) return;

    const mouse = { x: -9999, y: -9999, active: false };

    if (isFinePointer) {
        hero.addEventListener('pointermove', event => {
            const rect = hero.getBoundingClientRect();
            const relX = event.clientX - rect.left;
            const relY = event.clientY - rect.top;

            mouse.x = relX;
            mouse.y = relY;
            mouse.active = true;

            hero.classList.add('is-hovered');
            hero.style.setProperty('--hero-mx', `${relX.toFixed(1)}px`);
            hero.style.setProperty('--hero-my', `${relY.toFixed(1)}px`);

            if (logo) {
                const nx = relX / rect.width - 0.5;
                const ny = relY / rect.height - 0.5;
                logo.style.transform = `translate3d(${(nx * -8).toFixed(2)}px, ${(ny * -6).toFixed(2)}px, 0)`;
            }
        });

        hero.addEventListener('pointerleave', () => {
            mouse.active = false;
            hero.classList.remove('is-hovered');
            if (logo) logo.style.transform = 'translate3d(0, 0, 0)';
        });
    }

    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let particles = [];

    function resize() {
        const rect = hero.getBoundingClientRect();
        if (Math.round(rect.width) === Math.round(width) && Math.round(rect.height) === Math.round(height)) {
            return;
        }
        width = rect.width;
        height = rect.height;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const count = Math.min(Math.max(Math.floor((width * height) / 24000), 18), 48);
        particles = Array.from({ length: count }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.28,
            vy: (Math.random() - 0.5) * 0.28,
            r: 1.15 + Math.random() * 1.15,
        }));
    }

    function tick() {
        requestAnimationFrame(tick);
        if (document.hidden || window.scrollY > height + 100) return;

        ctx.clearRect(0, 0, width, height);

        const isLight = document.body.classList.contains('light-mode');
        const nodeRGB = isLight ? '37, 99, 235' : '56, 189, 248';
        const lineRGB = isLight ? '30, 41, 59' : '129, 140, 248';
        const maxDist = 135;

        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            p.x += p.vx;
            p.y += p.vy;

            if (p.x < 0 || p.x > width) p.vx *= -1;
            if (p.y < 0 || p.y > height) p.vy *= -1;

            if (mouse.active) {
                const dx = mouse.x - p.x;
                const dy = mouse.y - p.y;
                const d = Math.hypot(dx, dy);
                if (d < 155 && d > 1) {
                    p.x += (dx / d) * 0.18;
                    p.y += (dy / d) * 0.18;
                }
            }

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${nodeRGB}, ${isLight ? 0.26 : 0.38})`;
            ctx.fill();

            for (let j = i + 1; j < particles.length; j++) {
                const q = particles[j];
                const dist = Math.hypot(p.x - q.x, p.y - q.y);
                if (dist < maxDist) {
                    const alpha = (1 - dist / maxDist) * (isLight ? 0.11 : 0.16);
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(q.x, q.y);
                    ctx.strokeStyle = `rgba(${lineRGB}, ${alpha.toFixed(3)})`;
                    ctx.lineWidth = 1;
                    ctx.stroke();
                }
            }

            if (mouse.active) {
                const md = Math.hypot(p.x - mouse.x, p.y - mouse.y);
                if (md < 170) {
                    const alpha = (1 - md / 170) * (isLight ? 0.2 : 0.28);
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.strokeStyle = `rgba(${nodeRGB}, ${alpha.toFixed(3)})`;
                    ctx.lineWidth = 1;
                    ctx.stroke();
                }
            }
        }
    }

    resize();
    tick();

    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(resize, 160);
    });

    // Re-fit canvas cleanly if sidebar collapse toggles hero width
    if ('ResizeObserver' in window) {
        new ResizeObserver(() => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(resize, 120);
        }).observe(hero);
    }
}

function initMiniPreviewGalleries() {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const galleries = document.querySelectorAll('[data-mini-gallery]');

    galleries.forEach(gallery => {
        const slides = Array.from(gallery.querySelectorAll('.mini-jana-slide'));
        const dots = Array.from(gallery.querySelectorAll('.mini-jana-dot'));
        if (slides.length < 2) return;

        let current = 0;
        let timer = null;
        let inView = true;

        function goTo(index) {
            current = (index + slides.length) % slides.length;
            slides.forEach((s, i) => s.classList.toggle('is-active', i === current));
            dots.forEach((d, i) => {
                d.classList.toggle('is-active', i === current);
                d.setAttribute('aria-pressed', String(i === current));
            });
        }

        function start() {
            if (prefersReducedMotion || timer) return;
            timer = window.setInterval(() => {
                if (inView && !document.hidden) {
                    goTo(current + 1);
                }
            }, 3800);
        }

        function stop() {
            if (!timer) return;
            window.clearInterval(timer);
            timer = null;
        }

        dots.forEach((dot, idx) => {
            dot.addEventListener('click', event => {
                event.preventDefault();
                event.stopPropagation();
                stop();
                goTo(idx);
                if (event.detail > 0) dot.blur();
                start();
            });
        });

        gallery.addEventListener('pointerenter', stop);
        gallery.addEventListener('pointerleave', start);

        if ('IntersectionObserver' in window) {
            new IntersectionObserver(
                entries => {
                    inView = entries[0].isIntersecting;
                },
                { threshold: 0.15 }
            ).observe(gallery);
        }

        start();
    });
}

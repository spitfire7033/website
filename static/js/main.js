(() => {
    const readPref = (k, fb) => {
        try { return localStorage.getItem(k) || fb; } catch (_) { return fb; }
    };
    const savePref = (k, v) => {
        try { localStorage.setItem(k, v); } catch (_) {}
    };

    let currentTheme = readPref('theme', 'light') === 'dark' ? 'dark' : 'light';

    const applyTheme = (mode) => {
        const isDark = mode === 'dark';
        document.body.classList.toggle('dark-mode', isDark);
        document.documentElement.classList.remove('dark-preload');
        document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';

        const metaTheme = document.querySelector('meta[name="theme-color"]');
        if (metaTheme) metaTheme.content = isDark ? '#090D16' : '#F1F5F9';

        document.querySelectorAll('[data-theme-btn]').forEach(btn => {
            const icon = btn.querySelector('i');
            const label = btn.querySelector('span');
            if (icon) icon.className = isDark ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
            if (label) label.textContent = isDark ? btn.dataset.light : btn.dataset.dark;
            const aria = isDark ? btn.dataset.toLightAria : btn.dataset.toDarkAria;
            if (aria) {
                btn.title = aria;
                btn.setAttribute('aria-label', aria);
            }
        });
    };

    document.addEventListener('DOMContentLoaded', () => {
        applyTheme(currentTheme);

        const yearEl = document.getElementById('currentYear');
        if (yearEl) yearEl.textContent = new Date().getFullYear();

        // Preserve hash when switching CS <-> EN
        document.querySelectorAll('[data-lang-toggle]').forEach(link => {
            link.addEventListener('click', () => {
                if (window.location.hash) {
                    const base = link.getAttribute('href').split('#')[0];
                    link.setAttribute('href', `${base}${window.location.hash}`);
                }
            });
        });

        // Sync language preference when opening the 3D design
        document.querySelectorAll('[data-lang-sync]').forEach(link => {
            link.addEventListener('click', () => {
                const lang = link.dataset.langSync;
                if (lang === 'cs' || lang === 'en') savePref('aw-lang', lang);
            });
        });

        // Theme toggle with smooth circular View Transition
        document.querySelectorAll('[data-theme-btn]').forEach(btn => {
            btn.addEventListener('click', () => {
                const next = currentTheme === 'dark' ? 'light' : 'dark';
                const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                const commit = () => {
                    currentTheme = next;
                    savePref('theme', currentTheme);
                    applyTheme(currentTheme);
                };
                if (!reduced && typeof document.startViewTransition === 'function') {
                    const r = btn.getBoundingClientRect();
                    const x = r.left + r.width / 2;
                    const y = r.top + r.height / 2;
                    const rad = Math.hypot(
                        Math.max(x, window.innerWidth - x),
                        Math.max(y, window.innerHeight - y)
                    );
                    document.documentElement.style.setProperty('--vt-x', `${x.toFixed(1)}px`);
                    document.documentElement.style.setProperty('--vt-y', `${y.toFixed(1)}px`);
                    document.documentElement.style.setProperty('--vt-r', `${rad.toFixed(1)}px`);
                    document.startViewTransition(commit);
                } else {
                    commit();
                }
            });
        });

        // Mobile dropdown drawer for top navigation bar
        const topNav = document.getElementById('topNav');
        const topMenuBtn = document.getElementById('topMenuBtn');
        const topDrawer = document.getElementById('topDrawer');
        const desktopNavQ = window.matchMedia('(min-width: 961px)');

        const setDrawer = (open) => {
            if (!topDrawer || !topMenuBtn) return;
            topDrawer.hidden = !open;
            topMenuBtn.setAttribute('aria-expanded', String(open));
            const lbl = open ? topMenuBtn.dataset.hideLabel : topMenuBtn.dataset.showLabel;
            if (lbl) topMenuBtn.setAttribute('aria-label', lbl);
            const icon = topMenuBtn.querySelector('i');
            if (icon) icon.className = open ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
        };

        topMenuBtn?.addEventListener('click', () => setDrawer(topDrawer.hidden));
        topDrawer?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setDrawer(false)));
        document.addEventListener('click', e => {
            if (topDrawer && !topDrawer.hidden && topNav && !topNav.contains(e.target)) {
                setDrawer(false);
            }
        });
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape' && topDrawer && !topDrawer.hidden) setDrawer(false);
        });
        desktopNavQ.addEventListener?.('change', e => { if (e.matches) setDrawer(false); });

        // Scroll progress, subtle top-bar thinning, and active section spy
        const progressBar = document.getElementById('scrollProgress');
        const navLinks = Array.from(document.querySelectorAll('.top-link[href^="#"], .top-drawer-link[href^="#"]'));
        const sections = Array.from(document.querySelectorAll('main section[id]'));
        let raf = 0;

        const onScroll = () => {
            raf = 0;
            const y = window.scrollY;
            if (topNav) topNav.classList.toggle('is-scrolled', y > 28);
            if (progressBar) {
                const max = document.documentElement.scrollHeight - window.innerHeight;
                progressBar.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, y / max)) : 0})`;
            }
            const marker = Math.min(window.innerHeight * 0.32, 240);
            let active = null;
            sections.forEach(s => { if (s.getBoundingClientRect().top <= marker) active = s; });
            if (window.innerHeight + y >= document.documentElement.scrollHeight - 4) {
                active = sections[sections.length - 1];
            }
            navLinks.forEach(a => {
                const isAct = Boolean(active && a.getAttribute('href') === `#${active.id}`);
                a.classList.toggle('active', isAct);
                if (isAct) a.setAttribute('aria-current', 'location');
                else a.removeAttribute('aria-current');
            });
        };

        const sched = () => { if (!raf) raf = requestAnimationFrame(onScroll); };
        onScroll();
        window.addEventListener('scroll', sched, { passive: true });
        window.addEventListener('resize', sched, { passive: true });

        // Live mini-gallery crossfade (Jana Stachova preview)
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        document.querySelectorAll('[data-mini-gallery]').forEach(gal => {
            const slides = Array.from(gal.querySelectorAll('.mini-jana-slide'));
            const dots = Array.from(gal.querySelectorAll('.mini-jana-dot'));
            if (slides.length < 2) return;
            let cur = 0;
            let timer = null;
            const go = (idx) => {
                cur = (idx + slides.length) % slides.length;
                slides.forEach((s, i) => s.classList.toggle('is-active', i === cur));
                dots.forEach((d, i) => {
                    d.classList.toggle('is-active', i === cur);
                    d.setAttribute('aria-pressed', String(i === cur));
                });
            };
            const start = () => {
                if (reduced || timer) return;
                timer = setInterval(() => { if (!document.hidden) go(cur + 1); }, 3800);
            };
            const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
            dots.forEach((d, i) => d.addEventListener('click', e => {
                e.preventDefault();
                e.stopPropagation();
                stop();
                go(i);
                start();
            }));
            gal.addEventListener('pointerenter', stop);
            gal.addEventListener('pointerleave', start);
            start();
        });

        // Staggered scroll reveals
        const reveals = Array.from(document.querySelectorAll('[data-reveal]'));
        if (!reduced && 'IntersectionObserver' in window) {
            document.documentElement.classList.add('js-reveal');
            const io = new IntersectionObserver(entries => {
                entries.forEach(e => {
                    if (!e.isIntersecting) return;
                    const d = Number(e.target.dataset.revealDelay || 0);
                    if (d) e.target.style.transitionDelay = `${d}ms`;
                    e.target.classList.add('is-visible');
                    io.unobserve(e.target);
                });
            }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
            reveals.forEach(el => io.observe(el));
        } else {
            reveals.forEach(el => el.classList.add('is-visible'));
        }

        // Subtle 3D tilt, cursor sheen, and magnetic CTAs (desktop fine pointers only)
        if (!reduced && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
            document.querySelectorAll('[data-tilt]').forEach(el => {
                const s = Number(el.dataset.tilt) || 3;
                el.addEventListener('pointermove', e => {
                    const r = el.getBoundingClientRect();
                    const px = (e.clientX - r.left) / r.width;
                    const py = (e.clientY - r.top) / r.height;
                    el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
                    el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
                    el.style.transition = 'border-color 0.2s ease, box-shadow 0.2s ease';
                    el.style.transform =
                        `perspective(900px) rotateX(${((0.5 - py) * s * 2).toFixed(2)}deg) ` +
                        `rotateY(${((px - 0.5) * s * 2).toFixed(2)}deg) translateY(-2px)`;
                });
                el.addEventListener('pointerleave', () => {
                    el.style.transition = '';
                    el.style.transform = '';
                });
            });

            document.querySelectorAll('[data-magnetic]').forEach(btn => {
                btn.addEventListener('pointermove', e => {
                    const r = btn.getBoundingClientRect();
                    const dx = (e.clientX - (r.left + r.width / 2)) * 0.14;
                    const dy = (e.clientY - (r.top + r.height / 2)) * 0.2;
                    btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
                });
                btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
            });
        }

        // Contact form AJAX
        const form = document.getElementById('contactForm');
        if (form) {
            form.addEventListener('submit', async e => {
                e.preventDefault();
                const btn = form.querySelector('button[type="submit"]');
                const statusBox = document.getElementById('formStatus');
                const orig = btn.innerHTML;
                btn.disabled = true;
                btn.textContent = form.dataset.sending || 'Sending…';
                if (statusBox) {
                    statusBox.hidden = true;
                    statusBox.className = 'form-status';
                }
                try {
                    const res = await fetch(form.action, {
                        method: 'POST',
                        body: new URLSearchParams(new FormData(form)),
                        headers: {
                            Accept: 'application/json',
                            'Content-Type': 'application/x-www-form-urlencoded'
                        }
                    });
                    if (statusBox) {
                        statusBox.hidden = false;
                        statusBox.classList.add(res.ok ? 'form-status--ok' : 'form-status--err');
                        statusBox.textContent = res.ok ? form.dataset.success : form.dataset.error;
                    }
                    if (res.ok) form.reset();
                } catch (_) {
                    if (statusBox) {
                        statusBox.hidden = false;
                        statusBox.classList.add('form-status--err');
                        statusBox.textContent = form.dataset.networkError;
                    }
                } finally {
                    btn.disabled = false;
                    btn.innerHTML = orig;
                }
            });
        }
    });
})();

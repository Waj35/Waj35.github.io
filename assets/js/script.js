// Mobile navigation
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.getElementById('navLinks');

menuToggle.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
});

navLinks.addEventListener('click', (e) => {
    if (e.target.tagName === 'A') {
        navLinks.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
    }
});

// Contact form: opens a prefilled email, no backend needed
const form = document.getElementById('contactForm');
if (form) {
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = form.elements.name.value.trim();
        const email = form.elements.email.value.trim();
        const message = form.elements.message.value.trim();
        const subject = encodeURIComponent('Project inquiry from ' + name);
        const body = encodeURIComponent(message + '\n\n— ' + name + ' (' + email + ')');
        window.location.href = 'mailto:wajahatirfan35@gmail.com?subject=' + subject + '&body=' + body;
    });
}

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

// Hero 3D stage: tilts toward the cursor
const stage = document.getElementById('shotStage');
const hero = document.querySelector('.hero');
if (stage && hero && !reducedMotion && finePointer) {
    const baseY = -9, baseX = 4;
    let raf = null;

    hero.addEventListener('mousemove', (e) => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
            const r = hero.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width - 0.5;   // -0.5 .. 0.5
            const py = (e.clientY - r.top) / r.height - 0.5;
            const ry = baseY + px * 10;
            const rx = baseX - py * 8;
            stage.style.transform = 'rotateY(' + ry.toFixed(2) + 'deg) rotateX(' + rx.toFixed(2) + 'deg)';
            raf = null;
        });
    });

    hero.addEventListener('mouseleave', () => {
        stage.style.transform = '';
    });
}

// 3D tilt on cards
if (!reducedMotion && finePointer) {
    const tiltables = document.querySelectorAll('.card, .project, .process-step, .stack-group, .dive-shot');
    tiltables.forEach((el) => {
        el.classList.add('tilt');
        let raf = null;

        el.addEventListener('mousemove', (e) => {
            if (raf) return;
            raf = requestAnimationFrame(() => {
                const r = el.getBoundingClientRect();
                const px = (e.clientX - r.left) / r.width - 0.5;
                const py = (e.clientY - r.top) / r.height - 0.5;
                el.classList.add('tilting');
                el.style.transform = 'perspective(800px) rotateY(' + (px * 5).toFixed(2) + 'deg) rotateX(' + (-py * 5).toFixed(2) + 'deg) translateZ(4px)';
                raf = null;
            });
        });

        el.addEventListener('mouseleave', () => {
            el.classList.remove('tilting');
            el.style.transform = '';
        });
    });
}

// Scroll reveal with a small stagger
if (!reducedMotion && 'IntersectionObserver' in window) {
    const revealables = document.querySelectorAll(
        '.card, .project, .process-step, .stack-group, .dive, .ship-log li, .roles-list li, .section-title, .section-sub, .statement, .statement-sub'
    );
    revealables.forEach((el) => el.classList.add('js-reveal'));

    const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const siblings = Array.from(el.parentElement.children).filter((c) => c.classList.contains('js-reveal'));
            const i = Math.max(0, siblings.indexOf(el));
            el.style.transitionDelay = Math.min(i, 5) * 60 + 'ms';
            el.classList.add('visible');
            io.unobserve(el);
        });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });

    revealables.forEach((el) => io.observe(el));
}

// Hero stats: count up once on load
if (!reducedMotion) {
    document.querySelectorAll('.hero-stats dt').forEach((dt) => {
        const m = dt.textContent.match(/^(\d+)(.*)$/);
        if (!m) return;
        const target = parseInt(m[1], 10);
        const suffix = m[2];
        const t0 = performance.now();
        const dur = 900;
        const tick = (t) => {
            const p = Math.min((t - t0) / dur, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            dt.textContent = Math.round(target * eased) + suffix;
            if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    });
}

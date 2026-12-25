/* ==========================================================================
   Portafolio — Juan Carlos Yasig Montenegro
   Interacciones suaves estilo Chrome: scroll inmersivo, parallax pastel,
   revelado progresivo, contadores, filtros y modales <dialog> sin flechas.
   ========================================================================== */

(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const root = document.documentElement;

    /* ----------------------------------------------------------------------
       1. Tema claro (default estilo Chrome) / oscuro persistido
       ---------------------------------------------------------------------- */
    const themeToggle = document.getElementById('themeToggle');
    const savedTheme = localStorage.getItem('jy-theme');
    if (savedTheme === 'light' || savedTheme === 'dark') {
        root.setAttribute('data-theme', savedTheme);
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
            const next = current === 'dark' ? 'light' : 'dark';
            root.setAttribute('data-theme', next);
            localStorage.setItem('jy-theme', next);
        });
    }

    /* ----------------------------------------------------------------------
       2. Menú móvil
       ---------------------------------------------------------------------- */
    const menuBtn = document.getElementById('menuToggle');
    const drawer = document.getElementById('mobileDrawer');

    const closeDrawer = () => {
        if (!drawer || !menuBtn) return;
        drawer.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
    };

    if (menuBtn && drawer) {
        menuBtn.addEventListener('click', () => {
            const isOpen = drawer.classList.toggle('open');
            menuBtn.setAttribute('aria-expanded', String(isOpen));
        });

        drawer.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', closeDrawer);
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeDrawer();
        });
    }

    /* ----------------------------------------------------------------------
       3. Scroll inmersivo: navbar glass, progreso, parallax pastel,
          escala suave de Cervel y línea de experiencia
       ---------------------------------------------------------------------- */
    const header = document.querySelector('.site-header');
    const progressBar = document.querySelector('.scroll-progress');
    const timeline = document.querySelector('.timeline');
    const cervelBlock = document.querySelector('.cervel-showcase');
    let ticking = false;

    const updateScrollEffects = () => {
        const scrollTop = window.scrollY;
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const progress = Math.min(1, Math.max(0, scrollTop / maxScroll));

        if (header) {
            header.classList.toggle('is-scrolled', scrollTop > 18);
        }

        if (progressBar) {
            progressBar.style.setProperty('--scroll-progress', progress.toFixed(4));
        }

        if (!prefersReducedMotion) {
            root.style.setProperty('--scroll-y', `${Math.min(scrollTop, 1100)}px`);
            const heroProg = Math.min(1, scrollTop / Math.max(1, window.innerHeight));
            root.style.setProperty('--hero-progress', heroProg.toFixed(4));

            if (cervelBlock) {
                const r = cervelBlock.getBoundingClientRect();
                const center = r.top + r.height * 0.5;
                const dist = Math.abs(center - window.innerHeight * 0.5);
                const closeness = Math.max(0, 1 - dist / (window.innerHeight * 0.95));
                const scale = 0.975 + closeness * 0.025;
                cervelBlock.style.setProperty('--cervel-scale', scale.toFixed(4));
            }
        }

        if (timeline) {
            const rect = timeline.getBoundingClientRect();
            const vh = window.innerHeight;
            const total = rect.height + vh * 0.35;
            const passed = vh * 0.72 - rect.top;
            const lineProgress = Math.min(1, Math.max(0.06, passed / Math.max(1, total)));
            timeline.style.setProperty('--timeline-progress', lineProgress.toFixed(4));
        }

        ticking = false;
    };

    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(updateScrollEffects);
            ticking = true;
        }
    }, { passive: true });
    updateScrollEffects();

    /* ----------------------------------------------------------------------
       4. Scroll Spy activo en navbar
       ---------------------------------------------------------------------- */
    const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
    const sections = navLinks
        .map((link) => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);

    if ('IntersectionObserver' in window && sections.length) {
        const spyObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const id = '#' + entry.target.id;
                navLinks.forEach((link) => {
                    link.classList.toggle('active', link.getAttribute('href') === id);
                });
            });
        }, {
            rootMargin: '-28% 0px -58% 0px',
            threshold: 0
        });

        sections.forEach((section) => spyObserver.observe(section));
    }

    /* ----------------------------------------------------------------------
       5. Animaciones reveal al hacer scroll (con salvaguarda de visibilidad)
       ---------------------------------------------------------------------- */
    const revealItems = document.querySelectorAll('[data-reveal]');
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        revealItems.forEach((el) => el.classList.add('is-visible'));
    } else {
        const revealObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');
                obs.unobserve(entry.target);
            });
        }, {
            rootMargin: '0px 0px -6% 0px',
            threshold: 0.06
        });

        const revealVisible = () => {
            const limit = window.innerHeight * 1.03;
            revealItems.forEach((el) => {
                if (el.classList.contains('is-visible')) return;
                if (el.getBoundingClientRect().top < limit) {
                    el.classList.add('is-visible');
                    revealObserver.unobserve(el);
                }
            });
        };

        revealItems.forEach((el) => revealObserver.observe(el));
        window.addEventListener('scroll', revealVisible, { passive: true });
        revealVisible();
    }

    /* ----------------------------------------------------------------------
       6. Contadores animados para métricas KPI
       ---------------------------------------------------------------------- */
    const counters = document.querySelectorAll('[data-count]');
    const animateCounter = (el) => {
        const target = Number(el.dataset.count || 0);
        const suffix = el.dataset.suffix || '';
        if (prefersReducedMotion || Number.isNaN(target)) {
            el.textContent = `${target}${suffix}`;
            return;
        }
        const duration = 900;
        const start = performance.now();

        const step = (now) => {
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            el.textContent = `${Math.round(target * eased)}${suffix}`;
            if (t < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    };

    if ('IntersectionObserver' in window && counters.length) {
        const counterObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                animateCounter(entry.target);
                obs.unobserve(entry.target);
            });
        }, { threshold: 0.35 });
        counters.forEach((el) => counterObserver.observe(el));
    }

    /* ----------------------------------------------------------------------
       7. Filtros interactivos de Proyectos
       ---------------------------------------------------------------------- */
    const projectFilterBtns = document.querySelectorAll('[data-project-filter]');
    const projectCards = document.querySelectorAll('#projectsGrid .project-card');

    projectFilterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.projectFilter;
            projectFilterBtns.forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');

            projectCards.forEach((card) => {
                const cats = (card.dataset.category || '').split(' ');
                const show = filter === 'all' || cats.includes(filter);
                card.classList.toggle('is-hidden', !show);
                if (show) card.classList.add('is-visible');
            });
        });
    });

    /* ----------------------------------------------------------------------
       8. Filtros interactivos de Certificados + contador en vivo
       ---------------------------------------------------------------------- */
    const certFilterBtns = document.querySelectorAll('[data-cert-filter]');
    const certCards = document.querySelectorAll('#certGrid .cert-card');
    const certCount = document.getElementById('certCount');

    const updateCertCount = (count) => {
        if (certCount) {
            certCount.textContent = `Mostrando ${count} de ${certCards.length} certificados`;
        }
    };
    updateCertCount(certCards.length);

    certFilterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.certFilter;
            certFilterBtns.forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');

            let visible = 0;
            certCards.forEach((card) => {
                const show = filter === 'all' || card.dataset.category === filter;
                card.classList.toggle('is-hidden', !show);
                if (show) {
                    visible += 1;
                    card.classList.add('is-visible');
                }
            });
            updateCertCount(visible);
        });
    });

    /* ----------------------------------------------------------------------
       9. Modales nativos <dialog> para proyectos (sin flechas)
       ---------------------------------------------------------------------- */
    const modal = document.getElementById('projectModal');
    const modalType = document.getElementById('modalType');
    const modalTitle = document.getElementById('modalTitle');
    const modalSummary = document.getElementById('modalSummary');
    const modalGallery = document.getElementById('modalGallery');
    const modalTags = document.getElementById('modalTags');
    const modalLinks = document.getElementById('modalLinks');
    const modalClose = document.getElementById('modalClose');

    const PROJECT_DATA = {
        'diosa': {
            type: 'Caso real · Cervel',
            title: 'Diosa de la Fortuna',
            summary: 'Catálogo web desarrollado bajo Cervel para un distribuidor de productos esotéricos en Santo Domingo, pensado para que los clientes encuentren productos y envíen su consulta por WhatsApp de forma rápida desde el celular. Medición de referencia en Lighthouse: 99 en rendimiento, 100 en accesibilidad, 100 en buenas prácticas y 100 en SEO.',
            images: ['imagenes/cervel/diosa-desktop.png'],
            tags: ['Cervel', 'Catálogo', 'Responsive', 'SEO 100', 'Performance 99'],
            links: [
                { label: 'Ver sitio en vivo', href: 'https://esotericosd.com/', primary: true },
                { label: 'Visitar Cervel', href: 'https://www.cervel.link', primary: false }
            ]
        },
        'contable': {
            type: 'SaaS Multiempresa',
            title: 'Sistema Contable Multiempresa (Nube)',
            summary: 'Plataforma web multi-tenant en nube orientada a centralizar procesos contables, facturación electrónica, validación, generación y firma de comprobantes XML (facturas y notas de crédito) con conexión al SRI. Desplegada sobre servidor Linux VPS (Contabo) con compilación Vite/pnpm y flujos colaborativos en GitHub.',
            images: ['imagenes/sistemacontable.png'],
            tags: ['Laravel', 'PHP', 'MySQL', 'SRI / XML', 'Linux', 'VPS Contabo', 'Vite', 'pnpm'],
            links: []
        },
        'origami': {
            type: 'Sistema Municipal · Freelance',
            title: 'Origami SmartGob — Módulo Vehicular',
            summary: 'Análisis, diseño, desarrollo, integración y validación del módulo de revisiones e infracciones vehiculares dentro de un sistema administrativo municipal. Incluyó diseño de tablas, catálogos, relaciones e instrucciones SQL en PostgreSQL, interfaces JSF/PrimeFaces para registros y validaciones, gestión de adjuntos, reportes PDF y auditoría técnica previa a nube de pruebas.',
            images: [],
            tags: ['Java', 'JSF / PrimeFaces', 'PostgreSQL', 'Reportes PDF', 'QA / Auditoría'],
            links: []
        },
        'fortify': {
            type: 'Ciberseguridad + IA',
            title: 'Fortify AI',
            summary: 'Aplicación web para analizar la seguridad de dispositivos en redes locales mediante escaneos automáticos de puertos y servicios con Nmap. Valida direcciones IP, ejecuta análisis rápidos y utiliza inteligencia artificial para interpretar vulnerabilidades y proponer mitigaciones concretas.',
            images: ['imagenes/iteracion5.png'],
            tags: ['PHP', 'Python', 'Nmap', 'Google Generative AI', 'AJAX', 'Bootstrap 5'],
            links: [
                { label: 'Ver repositorio en GitHub', href: 'https://github.com/juanelocy/UIC_Tesis_YasigJuan', primary: true }
            ]
        },
        'legal': {
            type: 'Sistema Web a Medida',
            title: 'Software de Gestión Legal',
            summary: 'Sistema creado desde cero para un bufete de abogados con Laravel, Blade y JavaScript. Automatiza flujos de trabajo y plazos legales, integra notificaciones automatizadas vía API de Brevo y gestiona carga/descarga segura de documentos (PDF, Excel y XML).',
            images: [],
            tags: ['Laravel', 'Blade', 'JavaScript', 'Brevo API', 'PDF / Excel / XML'],
            links: []
        },
        'cervel-lab': {
            type: 'Producto Propio · Cervel',
            title: 'Cervel Lab',
            summary: 'Prototipador visual interactivo que convierte una idea web en un borrador configurable en tiempo real: el usuario elige tipo de web (landing, catálogo, corporativa o portafolio), paleta de colores, tipografía y componentes, y descarga una propuesta en PDF lista para cotizar.',
            images: ['imagenes/cervel/cervel-lab.webp'],
            tags: ['Cervel', 'Astro', 'UI Interactiva', 'Generación PDF', 'Responsive'],
            links: [
                { label: 'Explorar en www.cervel.link', href: 'https://www.cervel.link', primary: true }
            ]
        },
        'providencia': {
            type: 'Restaurante · E-commerce ligero',
            title: 'Encebollados La Providencia',
            summary: 'Aplicación web gastronómica responsiva con catálogo dinámico de platos, combos y bebidas, validación de horarios, reservaciones y generación de códigos QR vía Python, desplegada en Netlify.',
            images: ['imagenes/laprovidencia.png', 'imagenes/laprovidencia2.png'],
            tags: ['HTML', 'CSS', 'JavaScript', 'Python QR', 'Netlify'],
            links: [
                { label: 'Ver sitio web', href: 'https://encebollados-laprovidencia.netlify.app/', primary: true }
            ]
        },
        'pcrepair': {
            type: 'Servicios Técnicos · Catálogo',
            title: 'PC Repair SD',
            summary: 'Sitio web comercial para servicios de reparación, soporte técnico, seguridad electrónica CCTV y catálogo de productos con filtros por categoría y carrito de consulta.',
            images: ['imagenes/pcrepair.png', 'imagenes/pcrepair2.png'],
            tags: ['HTML', 'CSS', 'JavaScript', 'Catálogo', 'Netlify'],
            links: [
                { label: 'Ver sitio web', href: 'https://pc-repair-sd.netlify.app/', primary: true }
            ]
        },
        'greenesse': {
            type: 'Sitio Informativo',
            title: 'Greenesse',
            summary: 'Web dedicada a salud integral y bienestar, con navegación temática por intereses, galerías visuales y diseño responsivo desplegado en Vercel.',
            images: ['imagenes/greenesse1.png', 'imagenes/greenesse2.png'],
            tags: ['HTML', 'CSS', 'Bootstrap', 'Vercel'],
            links: [
                { label: 'Ver sitio web', href: 'https://greenesse.vercel.app', primary: true }
            ]
        }
    };

    const openProjectModal = (key) => {
        const data = PROJECT_DATA[key];
        if (!data || !modal) return;

        modalType.textContent = data.type;
        modalTitle.textContent = data.title;
        modalSummary.textContent = data.summary;

        modalGallery.innerHTML = '';
        modalGallery.classList.toggle('two', data.images.length > 1);
        modalGallery.style.display = data.images.length ? 'grid' : 'none';
        data.images.forEach((src) => {
            const img = document.createElement('img');
            img.src = src;
            img.alt = `Vista de ${data.title}`;
            img.loading = 'lazy';
            modalGallery.appendChild(img);
        });

        modalTags.innerHTML = '';
        data.tags.forEach((label) => {
            const span = document.createElement('span');
            span.className = 'tag';
            span.textContent = label;
            modalTags.appendChild(span);
        });

        modalLinks.innerHTML = '';
        data.links.forEach((link) => {
            const a = document.createElement('a');
            a.href = link.href;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.className = link.primary ? 'btn btn-primary' : 'btn';
            a.textContent = link.label;
            modalLinks.appendChild(a);
        });

        if (typeof modal.showModal === 'function') {
            modal.showModal();
        } else {
            modal.setAttribute('open', '');
        }
    };

    projectCards.forEach((card) => {
        const key = card.dataset.project;
        if (!key) return;
        card.addEventListener('click', () => openProjectModal(key));
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openProjectModal(key);
            }
        });
    });

    if (modal && modalClose) {
        modalClose.addEventListener('click', () => modal.close());
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.close();
        });
    }

    /* ----------------------------------------------------------------------
       10. Copiar al portapapeles con toast
       ---------------------------------------------------------------------- */
    const toast = document.getElementById('toast');
    let toastTimer;

    const showToast = (message) => {
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
    };

    document.querySelectorAll('[data-copy]').forEach((btn) => {
        btn.addEventListener('click', async () => {
            const value = btn.dataset.copy || '';
            try {
                await navigator.clipboard.writeText(value);
                showToast(`Copiado: ${value}`);
            } catch {
                showToast(`Dato: ${value}`);
            }
        });
    });

    /* ----------------------------------------------------------------------
       11. Fallback limpio si un ícono externo de tecnología no carga
       ---------------------------------------------------------------------- */
    document.querySelectorAll('.tech-pill img, .marquee-pill img').forEach((img) => {
        img.addEventListener('error', () => {
            img.style.display = 'none';
            const fallback = img.nextElementSibling;
            if (fallback && fallback.classList.contains('tech-fallback')) {
                fallback.style.display = 'inline-flex';
            }
        }, { once: true });
    });
})();

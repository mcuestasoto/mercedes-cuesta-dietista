/* La cabecera y el pie ya vienen escritos en el HTML (tools/sync-partials.mjs).
   Se mantiene la promesa por si alguna página los cargara más tarde. */
(window.partialsReady || Promise.resolve()).then(() => {

/* Fuente única para el enlace de WhatsApp: header, hero, flotante,
   Contacto y footer generaban la misma URL por separado en el HTML,
   con riesgo de que alguna copia se desincronizase (mensaje distinto,
   emoji mal codificado...). Aquí se construye una sola vez y se aplica
   a todos los [data-whatsapp-link], sea cual sea su href estático. */
const WHATSAPP_PHONE = '34614821010';
const WHATSAPP_MESSAGE = 'Hola, Mercedes. Me interesan tus asesorías. Me gustaría trabajar…';
const WHATSAPP_URL = `https://api.whatsapp.com/send?phone=${WHATSAPP_PHONE}&text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
document.querySelectorAll('[data-whatsapp-link]').forEach((el) => el.setAttribute('href', WHATSAPP_URL));

/* Altura real de la cabecera, para que los saltos a cada sección no
   queden tapados. Al bajar, la cabecera muestra una línea inferior. */
const header = document.querySelector('[data-header]');
const syncHeaderHeight = () => {
  if (!header) return;
  document.documentElement.style.setProperty('--header-height', `${header.getBoundingClientRect().height}px`);
};
syncHeaderHeight();
window.addEventListener('resize', syncHeaderHeight);
if ('ResizeObserver' in window && header) {
  new ResizeObserver(syncHeaderHeight).observe(header);
}

const syncHeaderLine = () => {
  if (header) header.classList.toggle('is-scrolled', window.scrollY > 0);
};
syncHeaderLine();
window.addEventListener('scroll', syncHeaderLine, { passive: true });

/* Mobile menu */
const toggle = document.querySelector('[data-nav-toggle]');
const mobileMenu = document.querySelector('[data-mobile-menu]');
const allNavLinks = document.querySelectorAll('[data-nav-link]');
let scrollLockY = 0;

/* overflow:hidden en el body no basta para bloquear el scroll en Safari
   de iOS (sigue arrastrando el fondo, incluido el header, por debajo
   del menú). Fijar el body en su sitio con position:fixed sí funciona
   de forma fiable ahí y en el resto de navegadores. */
const lockScroll = () => {
  scrollLockY = window.scrollY || document.documentElement.scrollTop;
  document.body.style.position = 'fixed';
  document.body.style.top = `-${scrollLockY}px`;
  document.body.style.left = '0';
  document.body.style.right = '0';
};

const unlockScroll = () => {
  document.body.style.position = '';
  document.body.style.top = '';
  document.body.style.left = '';
  document.body.style.right = '';
  window.scrollTo({ top: scrollLockY, behavior: 'instant' });
};

const openMenu = () => {
  if (!toggle || !mobileMenu) return;
  mobileMenu.classList.add('is-open');
  toggle.classList.add('is-open');
  toggle.setAttribute('aria-expanded', 'true');
  toggle.setAttribute('aria-label', 'Cerrar menú');
  document.body.classList.add('menu-abierto');
  lockScroll();
};

const closeMenu = () => {
  if (!toggle || !mobileMenu) return;
  mobileMenu.classList.remove('is-open');
  toggle.classList.remove('is-open');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Abrir menú');
  document.body.classList.remove('menu-abierto');
  unlockScroll();
};

if (toggle && mobileMenu) {
  toggle.addEventListener('click', () => {
    if (mobileMenu.classList.contains('is-open')) closeMenu();
    else openMenu();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });
  document.addEventListener('click', (event) => {
    if (!mobileMenu.classList.contains('is-open')) return;
    if (mobileMenu.contains(event.target) || toggle.contains(event.target)) return;
    closeMenu();
  });
}

allNavLinks.forEach((link) => {
  link.addEventListener('click', () => closeMenu());
});

/* Active section highlighting */
const spySections = ['en-que-te-ayudo', 'como-trabajo', 'sobre-mi', 'opiniones', 'preguntas-frecuentes', 'contacto']
  .map((id) => document.getElementById(id))
  .filter(Boolean);

if (spySections.length) {
  const updateActiveSection = () => {
    /* Con el menú móvil abierto, la página está bloqueada y su posición
       no es la real: se mantiene la sección marcada hasta cerrarlo. */
    if (document.body.classList.contains('menu-abierto')) return;
    const line = window.innerHeight * 0.3;
    let current = '';
    spySections.forEach((section) => {
      if (section.getBoundingClientRect().top <= line) current = section.id;
    });
    /* Al final de la página, Contacto no llega a subir hasta la línea:
       se marca igualmente porque es lo último que se ve. */
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atBottom) current = spySections[spySections.length - 1].id;
    allNavLinks.forEach((link) => {
      const isActive = link.getAttribute('href') === `/#${current}`;
      link.classList.toggle('is-active', isActive);
      if (isActive) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  };
  updateActiveSection();
  window.addEventListener('scroll', updateActiveSection, { passive: true });
  window.addEventListener('resize', updateActiveSection);
}

/* FAQ accordion */
document.querySelectorAll('[data-faq-item]').forEach((item) => {
  const question = item.querySelector('[data-faq-question]');
  if (!question) return;
  question.addEventListener('click', () => {
    const isOpen = item.classList.toggle('is-open');
    question.setAttribute('aria-expanded', String(isOpen));
  });
});

/* Testimonial carousel: scroll nativo + scroll-snap, sin autoplay. El
   swipe/arrastre lo da gratis el navegador; los botones solo mueven
   un slide. El estado (texto y disabled) se recalcula también cuando
   el usuario hace scroll a mano, no solo al pulsar un botón. */
const carouselViewport = document.querySelector('[data-carousel-viewport]');
const carouselTrack = document.querySelector('[data-carousel-track]');
if (carouselViewport && carouselTrack) {
  const slides = Array.from(carouselTrack.children);
  const prevButton = document.querySelector('[data-carousel-prev]');
  const nextButton = document.querySelector('[data-carousel-next]');
  const status = document.querySelector('[data-carousel-status]');
  const progress = document.querySelector('[data-carousel-progress]');

  const step = () => {
    const slideWidth = slides[0].getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(carouselTrack).gap) || 0;
    return slideWidth + gap;
  };

  /* Mismos breakpoints que .testimonial-carousel__slide en main.css
     (1/2/3 visibles): de ahi sale cuantas "posiciones" reales tiene el
     carrusel (total - visibles + 1), no el numero de testimonios. */
  const mqTablet = window.matchMedia('(min-width: 701px)');
  const mqDesktop = window.matchMedia('(min-width: 1024px)');
  const visibleItems = () => (mqDesktop.matches ? 3 : mqTablet.matches ? 2 : 1);
  const positionCount = () => Math.max(1, slides.length - visibleItems() + 1);

  let lines = [];
  let builtFor = 0;
  const buildProgress = () => {
    if (!progress) return;
    const count = positionCount();
    if (count === builtFor) return;
    builtFor = count;
    progress.innerHTML = '';
    lines = Array.from({ length: count }, () => {
      const span = document.createElement('span');
      progress.appendChild(span);
      return span;
    });
  };

  const currentIndex = () => Math.min(positionCount() - 1, Math.max(0, Math.round(carouselViewport.scrollLeft / step())));

  /* Pinta tarjeta, líneas y botones a la vez a partir de un índice ya
     decidido: al pulsar una flecha no esperamos a que el scroll
     termine para saber qué línea activar, así se siente como una
     única interacción en vez de "la card llega y luego cambia la
     línea". El listener de scroll de más abajo llama a esto mismo
     para mantenerlo sincronizado también con el swipe manual. */
  const renderState = (index) => {
    buildProgress();
    if (status) status.textContent = `Opinión ${index + 1} de ${slides.length}`;
    lines.forEach((line, i) => line.classList.toggle('is-active', i === index));
    if (prevButton) prevButton.disabled = index <= 0;
    if (nextButton) nextButton.disabled = index >= positionCount() - 1;
  };

  const update = () => renderState(currentIndex());

  /* Duración/easing propios en vez de scrollBy(behavior:"smooth")
     (cuya duración real varía por navegador y no se deja fijar):
     así el desplazamiento dura siempre lo mismo que se tarda en
     encender la línea siguiente, sin overshoot ni rebote. */
  const CAROUSEL_DURATION = 220;
  let scrollFrame = null;
  const animateScrollTo = (targetLeft) => {
    if (scrollFrame) cancelAnimationFrame(scrollFrame);
    const startLeft = carouselViewport.scrollLeft;
    const delta = targetLeft - startLeft;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || Math.abs(delta) < 1) {
      carouselViewport.scrollLeft = targetLeft;
      return;
    }
    /* scroll-snap-type:mandatory (necesario para el swipe táctil) pelea
       con ir moviendo scrollLeft a mano: el navegador reencaja de golpe
       al punto de snap más cercano en cada frame, y la animación se ve
       como un salto instantáneo en vez de un desplazamiento. Se
       desactiva solo mientras dura esta animación propia y se
       restaura al terminar, que es cuando ya estamos exactamente sobre
       un punto de snap de todas formas. */
    carouselViewport.style.scrollSnapType = 'none';
    const start = performance.now();
    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
    const tick = (now) => {
      const t = Math.min(1, (now - start) / CAROUSEL_DURATION);
      carouselViewport.scrollLeft = startLeft + delta * easeOutCubic(t);
      if (t < 1) {
        scrollFrame = requestAnimationFrame(tick);
      } else {
        scrollFrame = null;
        carouselViewport.style.scrollSnapType = '';
      }
    };
    scrollFrame = requestAnimationFrame(tick);
  };

  const goTo = (direction) => {
    const target = Math.min(positionCount() - 1, Math.max(0, currentIndex() + direction));
    renderState(target);
    animateScrollTo(target * step());
  };

  if (prevButton) prevButton.addEventListener('click', () => goTo(-1));
  if (nextButton) nextButton.addEventListener('click', () => goTo(1));

  /* rAF en vez de debounce: al deslizar con el dedo, un debounce solo
     actualiza la línea cuando el scroll se detiene del todo (incluida
     la inercia nativa), lo que se siente con retraso. Aquí la línea
     seguía la posición real fotograma a fotograma mientras se arrastra. */
  let scrollUpdateFrame = null;
  carouselViewport.addEventListener('scroll', () => {
    if (scrollUpdateFrame) return;
    scrollUpdateFrame = requestAnimationFrame(() => {
      scrollUpdateFrame = null;
      update();
    });
  }, { passive: true });

  window.addEventListener('resize', update);
  update();
}

/* Año del pie: el HTML trae uno por defecto y aquí se pone el actual. */
document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

/* Botón flotante de WhatsApp: nunca en páginas legales/404 (se
   detectan por su <main class="legal-main">). En la Home solo aparece
   cuando no hay ningún otro botón de WhatsApp a la vista: se oculta
   mientras se ve el botón de la portada, el de «¿Hablamos?» o el pie,
   para no duplicar botones ni tapar el de Contacto. También se oculta
   en las preguntas frecuentes si taparía sus flechas (móvil y tableta). */
const fab = document.querySelector('[data-whatsapp-fab]');
const heroCta = document.querySelector('.hero__actions [data-whatsapp-link]');
const contactoCta = document.querySelector('#contacto [data-whatsapp-link]');
const footerEl = document.querySelector('.footer');
const faqList = document.querySelector('.faq-list');

if (fab && !document.querySelector('.legal-main') && heroCta && contactoCta && footerEl && 'IntersectionObserver' in window) {
  const visible = new Map([[heroCta, true], [contactoCta, false], [footerEl, false]]);
  let faqVisible = false;
  const coversFaq = () => faqVisible && faqList.getBoundingClientRect().right > fab.getBoundingClientRect().left;
  const render = () => fab.classList.toggle('is-visible', ![...visible.values()].some(Boolean) && !coversFaq());
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.target === faqList) faqVisible = entry.isIntersecting;
      else visible.set(entry.target, entry.isIntersecting);
    });
    render();
  });
  visible.forEach((_, el) => observer.observe(el));
  if (faqList) observer.observe(faqList);
  window.addEventListener('resize', render);
}

});

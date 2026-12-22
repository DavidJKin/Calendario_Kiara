const defaultMessages = [
  'Por tu sonrisa que ilumina cualquier lugar.',
  'Por lo tierna que eres sin darte cuenta.',
  'Por cómo te emocionas con lo que amas.',
  'Por tu risa, que es mi canción favorita.',
  'Por ser tan tú, siempre.',
  'Por hacerme sentir en casa.',
  'Por tus ojos cuando algo te encanta.',
  'Por cómo cuidas a quienes quieres.',
  'Por las tonterías que nos hacen reír.',
  'Por ser mi estrella favorita de este cielo.',
  'Por hacer especial hasta un día normal.'
];

export function mountPetalRain(root, { gsap, ScrollTrigger, Lenis, worlds, image, esc }) {
  const controller = new AbortController();
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reveals = [];
  const motion = [];
  let lenis = null;
  let tick = null;
  let refreshFrame = 0;
  let messages = defaultMessages.slice();
  const q = selector => root.querySelector(selector);
  const qa = selector => Array.from(root.querySelectorAll(selector));
  const on = (node, event, fn) => node && node.addEventListener(event, fn, { signal: controller.signal });

  const petals = Array.from({ length: 26 }, (_, i) => {
    const world = worlds[i % worlds.length];
    const size = 22 + (i * 17 % 47);
    return '<span class="rain-falling-petal" style="--x:' + ((i * 37 + 8) % 100) +
      '%;--size:' + size + 'px;--delay:' + (-i * .73) + 's;--duration:' + (9 + i % 7) +
      's;--spin:' + ((i % 2 ? 1 : -1) * (260 + i * 13)) + 'deg">' +
      image('petal-' + world.id, '', '') + '</span>';
  }).join('');
  root.innerHTML = [
    '<main class="bloom-site rain-site">',
      '<div class="rain-ambient" aria-hidden="true">' + petals + '</div>',
      '<section class="rain-hero" id="inicio">',
        '<div class="rain-hero-glow" aria-hidden="true"></div>',
        '<div class="rain-hero-art" aria-hidden="true">' + image('roses', 'rain-hero-flowers', '', true) + '</div>',
        '<header class="rain-header">',
          '<a class="brand" href="#inicio" aria-label="DavidJ, inicio">DavidJ<span>.</span><small>PARA KIARA</small></a>',
          '<button class="back-calendar" type="button"><span>↗</span> Calendario</button>',
        '</header>',
        '<div class="rain-hero-copy">',
          '<div class="eyebrow"><span class="gold-line"></span> DÍA 22 · DAVID &amp; KIARA</div>',
          '<h1>Lluvia de <em>pétalos</em></h1>',
          '<p>Entre flores y palabras, quiero contarte por qué me gustas.</p>',
          '<button class="rain-primary rain-jump" type="button" data-target="#mensajes">Empezar la lluvia <span>↓</span></button>',
        '</div>',
        '<div class="rain-hero-foot" aria-hidden="true"><span>THE ART OF FLOWERS</span><span>DESLIZA PARA DESCUBRIR ↓</span></div>',
      '</section>',
      '<section class="rain-letter-section" id="mensajes">',
        '<div class="rain-section-heading">',
          '<div class="eyebrow dark"><span class="gold-line"></span> 01 / MENSAJES PARA TI</div>',
          '<h2>Cada pétalo guarda <em>un motivo.</em></h2>',
          '<p>Desliza despacito y descubre por qué me gustas.</p>',
        '</div>',
        '<div class="rain-progress" aria-hidden="true"><span class="rain-progress-fill"></span></div>',
        '<div class="rain-messages"></div>',
      '</section>',
      '<section class="rain-finale" id="final">',
        '<div class="rain-finale-art" aria-hidden="true">' + worlds.map((w, i) =>
          image(w.id, 'rain-finale-flower finale-' + i, '')).join('') + '</div>',
        '<div class="rain-finale-copy">',
          '<div class="eyebrow"><span class="gold-line"></span> PARA KIARA</div>',
          '<h2>Que todo siga <em>floreciendo.</em></h2>',
          '<p>Gracias por llenar mis días de colores. Con cariño, DavidJ.</p>',
          '<button class="rain-primary rain-jump" type="button" data-target="#mensajes">Volver a los mensajes <span>↑</span></button>',
        '</div>',
      '</section>',
      '<footer class="rain-footer"><div class="bloom-end-brand">DavidJ<span>.</span> · 22 Dic</div>',
        '<button class="back-calendar" type="button">Volver al calendario ↗</button></footer>',
    '</main>'
  ].join('');

  const clearReveals = () => {
    reveals.splice(0).forEach(tween => {
      if (tween.scrollTrigger) tween.scrollTrigger.kill();
      tween.kill();
    });
  };
  const renderMessages = () => {
    clearReveals();
    q('.rain-messages').innerHTML = messages.map((message, i) => {
      const world = worlds[i % worlds.length];
      return '<article class="rain-message" style="--petal-ink:' + world.colors[0] +
        ';--petal-mid:' + world.colors[1] + ';--petal-light:' + world.colors[2] + '">' +
        '<div class="rain-message-card"><div class="rain-message-art" aria-hidden="true">' +
          image('petal-' + world.id, 'rain-message-petal', '') + '</div>' +
          '<div class="rain-message-copy"><small>MENSAJE ' + String(i + 1).padStart(2, '0') +
            ' / ' + String(messages.length).padStart(2, '0') + '</small><p>' + esc(message) + '</p></div>' +
        '</div></article>';
    }).join('');
    if (!reduced) {
      qa('.rain-message-card').forEach((card, i) => {
        const fromX = i % 2 === 0 ? -24 : 24;
        const petal = card.querySelector('.rain-message-petal');
        const label = card.querySelector('.rain-message-copy small');
        const text = card.querySelector('.rain-message-copy p');
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: card.parentElement,
            start: 'top 86%',
            once: true,
            onEnter: () => card.classList.add('is-visible')
          }
        });
        tl.fromTo(card,
          { autoAlpha: 0, x: fromX, y: 26, scale: 0.97 },
          { autoAlpha: 1, x: 0, y: 0, scale: 1, duration: 0.85, ease: 'power3.out', clearProps: 'transform' },
          0
        );
        if (petal) {
          tl.fromTo(petal,
            { scale: 0.72, opacity: 0, rotation: i % 2 === 0 ? -24 : 24 },
            { scale: 1, opacity: 1, rotation: 0, duration: 0.78, ease: 'back.out(1.4)', clearProps: 'transform' },
            0.14
          );
        }
        if (label) {
          tl.fromTo(label, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' }, 0.18);
        }
        if (text) {
          tl.fromTo(text, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.68, ease: 'power2.out' }, 0.24);
        }
        reveals.push(tl);
      });
    } else {
      qa('.rain-message-card').forEach(card => card.classList.add('is-visible'));
    }

    // Toque suave en cualquier mensaje: suelta 4 petalitos románticos
    qa('.rain-message-card').forEach((card, i) => {
      on(card, 'click', () => {
        if (reduced) return;
        const world = worlds[i % worlds.length];
        const burst = document.createElement('div');
        burst.className = 'rain-tap-burst';
        burst.innerHTML = Array.from({ length: 4 }, (_, k) =>
          '<img class="rain-tap-petal" src="' + asset('petal-' + world.id) + '" alt="" aria-hidden="true">'
        ).join('');
        card.appendChild(burst);
        const items = Array.from(burst.children);
        gsap.fromTo(items,
          { x: 0, y: 0, scale: 0.45, opacity: 0.95, rotation: 0 },
          {
            x: k => (k % 2 ? 1 : -1) * (42 + k * 18),
            y: k => -36 - k * 12,
            scale: 1.05,
            opacity: 0,
            rotation: k => (k % 2 ? 1 : -1) * (55 + k * 20),
            duration: 0.95,
            ease: 'power2.out',
            onComplete: () => burst.remove()
          }
        );
      });
    });
    if (refreshFrame) cancelAnimationFrame(refreshFrame);
    refreshFrame = requestAnimationFrame(() => { refreshFrame = 0; ScrollTrigger.refresh(); });
  };

  const scrollTo = target => {
    const element = q(target);
    if (!element) return;
    if (lenis) lenis.scrollTo(element);
    else element.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  };
  qa('.rain-jump').forEach(b => on(b, 'click', () => scrollTo(b.dataset.target)));
  qa('.back-calendar').forEach(b => on(b, 'click', () => {
    if (window.parent !== window) window.parent.postMessage({ type: 'bloom-close' }, '*');
    else window.location.href = '../../index.html';
  }));
  on(document, 'keydown', e => {
    if (e.key === 'Escape' && window.parent !== window) window.parent.postMessage({ type: 'bloom-close' }, '*');
  });
  on(window, 'message', e => {
    if (e.source !== window.parent || !e.data || e.data.type !== 'bloom-messages' || !Array.isArray(e.data.messages)) return;
    const custom = e.data.messages.filter(m => typeof m === 'string' && m.trim()).map(m => m.trim());
    if (custom.length) { messages = custom; renderMessages(); }
  });

  if (!reduced) {
    lenis = new Lenis({ duration: 1.05, smoothWheel: true });
    tick = time => lenis && lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    lenis.on('scroll', ScrollTrigger.update);
    motion.push(gsap.fromTo(q('.rain-hero-copy'), { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 1, ease: 'power2.out' }));
    motion.push(gsap.fromTo(q('.rain-hero-art'), { opacity: .4, scale: .94 }, { opacity: 1, scale: 1, duration: 1.4, ease: 'power2.out' }));
    motion.push(gsap.fromTo(q('.rain-progress-fill'), { scaleX: 0 }, {
      scaleX: 1, ease: 'none',
      scrollTrigger: { trigger: q('.rain-letter-section'), start: 'top 65%', end: 'bottom 65%', scrub: true }
    }));
    motion.push(gsap.fromTo(qa('.rain-finale-flower'), { y: 35, opacity: 0 }, {
      y: 0, opacity: 1, duration: .8, stagger: .09, ease: 'power2.out',
      scrollTrigger: { trigger: q('.rain-finale'), start: 'top 85%', once: true }
    }));
  }
  renderMessages();
  if (window.parent !== window) window.parent.postMessage({ type: 'bloom-ready' }, '*');

  return () => {
    controller.abort();
    if (refreshFrame) cancelAnimationFrame(refreshFrame);
    clearReveals();
    motion.forEach(tween => {
      if (tween.scrollTrigger) tween.scrollTrigger.kill();
      tween.kill();
    });
    if (tick) gsap.ticker.remove(tick);
    if (lenis) lenis.destroy();
    root.innerHTML = '';
  };
}

const worlds = [
  { id: 'roses', name: 'Para Kiara', flower: 'Rosas', line: 'Contigo, todo florece bonito.', description: 'Desde que llegaste, hasta los días más simples tienen otro color.', colors: ['#590D22', '#A4133C', '#FFB3C1'], meaning: 'Amor', verse: 'Para ese cariño que florece incluso en los días más grises.' },
  { id: 'peony', name: 'Tu ternura', flower: 'Peonías', line: 'Suave como tu forma de querer.', description: 'Me encanta la calma y la dulzura que dejas en cada momento conmigo.', colors: ['#B76E79', '#ECA8BA', '#FFF0F5'], meaning: 'Romance', verse: 'Una forma suave de decir lo que el corazón siente por ti.' },
  { id: 'sunshine', name: 'Tu sonrisa', flower: 'Girasoles', line: 'Eres la luz de mis días.', description: 'Cuando sonríes, todo se siente más ligero y más bonito, Kiara.', colors: ['#C98B19', '#F8C537', '#FFF1B8'], meaning: 'Alegría', verse: 'Un pequeño rayo de sol pensado solo para ti.' },
  { id: 'lavender', name: 'Tu paz', flower: 'Lavanda', line: 'Contigo aprendí a estar en calma.', description: 'Hasta en el silencio, hablar contigo es mi parte favorita del día.', colors: ['#493267', '#9676BA', '#E8DDF5'], meaning: 'Calma', verse: 'Un instante de serenidad cada vez que pienso en ti.' },
  { id: 'ivory', name: 'Tu esencia', flower: 'Lirios', line: 'Bonita sin siquiera intentarlo.', description: 'No hace falta nada extra cuando eres tan auténtica y tan tú.', colors: ['#52634B', '#DCDDC9', '#FFF9EE'], meaning: 'Elegancia', verse: 'La belleza sencilla de tenerte en mi vida.' },
  { id: 'tulip', name: 'Lo nuestro', flower: 'Tulipanes', line: 'Cada día me encantas un poco más.', description: 'Una flor para recordarte cuánto disfruto ir conociéndote, Kiara.', colors: ['#D85C55', '#FFA98E', '#FFE5D5'], meaning: 'Afecto', verse: 'Un gesto bonito para la persona más especial.' }
];

const macroStages = [
  ['Pétalo 01 · El primer hola', 'Cuando recién empezamos a hablar, sin imaginar lo bonito que venía.'],
  ['Pétalo 02 · Poco a poco', 'Cada conversación me hacía sonreír y querer saber más de ti.'],
  ['Pétalo 03 · Tus detalles', 'Conocí tu risa, tus gustos, tu ternura y esa luz tan tuya, Kiara.'],
  ['Pétalo 04 · Hoy', 'Qué bonito es seguir abriendo esta historia contigo, paso a paso.']
];

const number = n => String(n + 1).padStart(2, '0');
const asset = name => './flowers/' + name + '.webp';
const image = (name, cls, alt, eager = false) =>
  '<img class="' + cls + '" src="' + asset(name) + '" alt="' + alt + '" draggable="false" loading="' + (eager ? 'eager' : 'lazy') + '" decoding="async">';

function palette(element, world) {
  element.style.setProperty('--deep', world.colors[0]);
  element.style.setProperty('--mid', world.colors[1]);
  element.style.setProperty('--light', world.colors[2]);
}

function petalField(world, count, cls = '') {
  return Array.from({ length: count }, (_, i) =>
    '<img class="drift-petal depth-' + (i % 3) + ' ' + cls + '" src="' + asset('petal-' + world.id) + '" alt="" aria-hidden="true" ' +
    'style="--i:' + i + ';--x:' + ((i * 37 + 11) % 100) + '%;--y:' + ((i * 23 + 7) % 100) + '%;--r:' + ((i * 47) % 360) + 'deg;--s:' + (0.55 + (i % 5) * .17) + ';--delay:' + (-i * .71) + 's" loading="lazy">'
  ).join('');
}

export function mountBloom(root, { gsap, ScrollTrigger, Draggable, Flip: _Flip, Lenis }) {
  if (window.parent !== window) root.classList.add('is-embedded');
  const controller = new AbortController();
  const signal = controller.signal;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = 0;
  let currentStage = 0;
  let busy = false;
  let macroTrigger = null;
  let lenis = null;
  let intro = null;
  let transition = null;
  let drag = null;
  let activeHero = true;
  let pointer = null;
  const triggers = [];
  const timelines = [];
  const on = (node, event, fn, options = {}) => node && node.addEventListener(event, fn, { ...options, signal });
  const q = selector => root.querySelector(selector);
  const qa = selector => Array.from(root.querySelectorAll(selector));

  root.innerHTML = [
    '<div class="bloom-site">',
      '<section class="hero" id="inicio" aria-label="Colección floral para Kiara">',
        '<div class="hero-wash"></div><div class="hero-grain"></div>',
        '<header class="bloom-header">',
          '<a class="brand" href="#inicio" aria-label="DavidJ, inicio">DavidJ<span>.</span><small>FLORES PARA KIARA</small></a>',
          '<nav class="top-nav" aria-label="Navegación principal"><a href="#inicio">Inicio</a><a href="#historia">La historia</a></nav>',
          '<button class="back-calendar" type="button"><span>↗</span> Calendario</button>',
        '</header>',
        '<div class="hero-main">',
          '<div class="hero-watermark" aria-hidden="true">DavidJ</div>',
          '<div class="hero-copy"><div class="eyebrow"><span class="gold-line"></span> HECHO PARA KIARA</div>',
            '<p class="hero-name">Para Kiara</p><h1 class="hero-line">Contigo, todo florece bonito.</h1>',
            '<p class="hero-description">Desde que llegaste, hasta los días más simples tienen otro color.</p>',
          '</div>',
          '<div class="hero-drag"><div class="hero-art">',
            image('roses', 'hero-flower', 'Ramo de rosas de jardín color borgoña', true),
          '</div></div>',
          '<div class="hero-petals" aria-hidden="true"></div>',
          '<div class="hero-storm" aria-hidden="true"></div>',
        '</div>',
        '<div class="hero-bottom"><div class="collection-counter"><strong class="current-number">01</strong><span class="counter-line"></span><span>06</span></div>',
          '<span class="swipe-hint">Desliza cada flor para Kiara <i>↔</i></span>',
          '<a class="mobile-scroll" href="#historia" aria-label="Bajar a la historia">↓</a>',
          '<div class="hero-controls"><button type="button" class="round-control prev-world" aria-label="Flor anterior">←</button><button type="button" class="round-control next-world" aria-label="Flor siguiente">→</button></div>',
        '</div>',
        '<div class="hero-caption"><span>HECHO POR DAVIDJ</span><span>PARA TI, KIARA ✨</span></div>',
      '</section>',
      '<section class="bloom-scroll" id="historia" aria-label="Poco a poco conociéndote, Kiara">',
        '<div class="bloom-scene"><div class="macro-copy"><div class="eyebrow dark"><span class="gold-line"></span> 01 / LA HISTORIA</div>',
          '<h2>Poco a poco<br><em>te fui conociendo.</em></h2><p>Desliza despacito para ver cómo cada pétalo se abre contigo.</p>',
          '<div class="macro-stage" aria-live="polite"><small>' + macroStages[0][0] + '</small><strong>' + macroStages[0][1] + '</strong></div>',
        '</div>',
          '<div class="macro-art" aria-hidden="true">' + [0, 1, 2, 3].map((i) => image('bud-' + i, 'macro-frame frame-' + i, '')).join('') + '</div>',
          '<div class="macro-progress"><span></span></div>',
        '</div>',
      '</section>',
      '<div class="bloom-end">',
        '<div class="bloom-end-brand">DavidJ<span>.</span> <small style="font-family:Manrope,sans-serif;font-size:.7rem;letter-spacing:.12em;opacity:.75"> · Hecho con cariño para Kiara</small></div>',
        '<button class="back-calendar" type="button">Volver al calendario ↗</button>',
      '</div>',
      '<div class="intro-bloom" aria-hidden="true"><div class="intro-flower">' + [0, 1, 2, 3].map(i => image('bud-' + i, 'intro-bud intro-bud-' + i, '', true)).join('') + '</div><div class="intro-word">DavidJ<span>.</span></div></div>',
    '</div>'
  ].join('');

  const site = q('.bloom-site');
  const hero = q('.hero');
  const art = q('.hero-art');
  const heroFlower = q('.hero-flower');
  const heroPetals = q('.hero-petals');
  const stageEl = q('.macro-stage');

  const setStage = idx => {
    const nextIdx = Math.max(0, Math.min(macroStages.length - 1, idx));
    if (nextIdx === currentStage || !stageEl) return;
    currentStage = nextIdx;
    stageEl.innerHTML = '<small>' + macroStages[nextIdx][0] + '</small><strong>' + macroStages[nextIdx][1] + '</strong>';
  };

  const setHero = i => {
    const w = worlds[i];
    palette(hero, w);
    q('.hero-name').textContent = w.name;
    q('.hero-line').textContent = w.line;
    q('.hero-description').textContent = w.description;
    q('.current-number').textContent = number(i);
    heroFlower.src = asset(w.id);
    heroFlower.alt = 'Ramo de ' + w.flower.toLowerCase();
    heroPetals.innerHTML = petalField(w, reduced ? 0 : (window.innerWidth < 700 ? 9 : 19));
    [worlds[(i + 1) % 6], worlds[(i + 5) % 6]].forEach(next => {
      const preload = new Image(); preload.src = asset(next.id);
    });
  };
  setHero(0);

  const changeWorld = direction => {
    if (busy) return;
    const next = (current + direction + worlds.length) % worlds.length;
    if (reduced) { current = next; setHero(next); gsap.set(q('.hero-drag'), { clearProps: 'transform' }); return; }
    busy = true;
    const petals = qa('.hero-petals .drift-petal');
    const copy = q('.hero-copy');
    const storm = q('.hero-storm');
    storm.innerHTML = petalField(worlds[current], window.innerWidth < 700 ? 34 : 66, 'storm-petal') +
      petalField(worlds[next], window.innerWidth < 700 ? 18 : 32, 'storm-petal');
    const stormPetals = Array.from(storm.children);
    const rect = hero.getBoundingClientRect();
    const starts = stormPetals.map((p, i) => ({
      x: rect.width * .7 - p.offsetLeft + Math.cos(i * 2.4) * 70,
      y: rect.height * .45 - p.offsetTop + Math.sin(i * 2.4) * 70,
      rotation: direction * (i * 17 - 160), scale: .12, opacity: 0
    }));
    gsap.set(stormPetals, {
      x: i => starts[i].x, y: i => starts[i].y, rotation: i => starts[i].rotation,
      scale: .12, opacity: 0
    });
    transition = gsap.timeline({ onComplete: () => {
      busy = false; storm.innerHTML = '';
      gsap.set([art, copy, q('.hero-drag')], { clearProps: 'transform,opacity' });
    } });
    transition.to(stormPetals, {
      x: 0, y: 0, rotation: i => direction * (i * 29 + 90), scale: i => 1.4 + (i % 4) * .6,
      opacity: 1, duration: .72, stagger: .002, ease: 'power2.inOut'
    }, 0)
      .to(stormPetals, { x: direction * -rect.width * .32, y: i => Math.sin(i * 2.4) * 110,
        rotation: i => direction * (i * 29 + 260), scale: .55, opacity: 0,
        duration: .68, stagger: .002, ease: 'power2.out' }, .75);
    transition.to(art, { scale: 1.16, x: -direction * 85, duration: .38, ease: 'power2.in' }, 0)
      .to(copy, { opacity: 0, y: -12, duration: .27 }, 0)
      .to(petals, { x: i => direction * (100 + (i % 5) * 90), y: i => (i % 2 ? -1 : 1) * (80 + (i % 4) * 45), rotation: i => direction * (170 + i * 19), scale: i => 1.4 + (i % 4) * .45, opacity: 1, duration: .8, stagger: .012, ease: 'power2.in' }, 0)
      .to(art, { x: -direction * 360, opacity: 0, duration: .36, ease: 'power2.in' }, .37)
      .add(() => { current = next; setHero(next); gsap.set(art, { x: direction * 210, scale: .88, opacity: 0 }); }, .73)
      .fromTo(art, { x: direction * 210, scale: .88, opacity: 0 }, { x: 0, scale: 1, opacity: 1, duration: .85, ease: 'power3.out', immediateRender: false }, .76)
      .to(copy, { opacity: 1, y: 0, duration: .55, ease: 'power2.out' }, .99);
  };
  on(q('.prev-world'), 'click', () => changeWorld(-1));
  on(q('.next-world'), 'click', () => changeWorld(1));
  on(document, 'keydown', e => {
    if (e.key === 'Escape' && window.parent !== window) window.parent.postMessage({ type: 'bloom-close' }, '*');
    if (!activeHero || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault(); changeWorld(e.key === 'ArrowRight' ? 1 : -1);
    }
  });
  if (!reduced) {
    drag = Draggable.create(q('.hero-drag'), {
      type: 'x', allowNativeTouchScrolling: true, minimumMovement: 10,
      onDragEnd: function () {
        const distance = this.x;
        if (Math.abs(distance) > 42 && !busy) changeWorld(distance < 0 ? 1 : -1);
        gsap.to(this.target, { x: 0, duration: .3, ease: 'power2.out' });
      }
    })[0];
  }
  on(q('.hero-main'), 'pointerdown', e => {
    if (e.target.closest('button,a') || (!reduced && e.target.closest('.hero-drag'))) return;
    pointer = { x: e.clientX, y: e.clientY };
  });
  on(q('.hero-main'), 'pointerup', e => {
    if (!pointer) return;
    const dx = e.clientX - pointer.x;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(e.clientY - pointer.y)) changeWorld(dx < 0 ? 1 : -1);
    pointer = null;
  });
  on(q('.hero-main'), 'pointercancel', () => { pointer = null; });
  on(hero, 'pointermove', e => {
    if (reduced || busy || e.pointerType !== 'mouse') return;
    const rect = hero.getBoundingClientRect();
    gsap.to(q('.hero-petals'), { x: (e.clientX / rect.width - .5) * 22, y: ((e.clientY - rect.top) / rect.height - .5) * 18, duration: .8, overwrite: 'auto' });
  });
  on(hero, 'pointerleave', () => { if (!reduced) gsap.to(q('.hero-petals'), { x: 0, y: 0, duration: .7, overwrite: 'auto' }); });
  qa('.back-calendar').forEach(b => on(b, 'click', () => {
    if (window.parent !== window) window.parent.postMessage({ type: 'bloom-close' }, '*');
    else window.location.href = '../../index.html';
  }));

  if (!reduced) {
    lenis = new Lenis({ duration: 1.05, smoothWheel: true });
    const tick = time => lenis && lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    lenis.on('scroll', ScrollTrigger.update);
    site._removeTicker = () => gsap.ticker.remove(tick);
    const introEl = q('.intro-bloom');
    intro = gsap.timeline({ onComplete: () => { introEl.style.display = 'none'; } });
    const introFrames = qa('.intro-bud');
    gsap.set(introFrames, { opacity: 0 });
    gsap.set(introFrames[0], { opacity: 1 });
    introFrames.forEach((f, i) => {
      if (i) intro.to(introFrames[i - 1], { opacity: 0, duration: .38 }, .3 + i * .42)
        .to(f, { opacity: 1, duration: .38 }, .3 + i * .42);
    });
    intro.fromTo(q('.intro-flower'), { scale: .48, opacity: 0, clipPath: 'ellipse(22% 32% at 50% 52%)' },
      { scale: 1.05, opacity: 1, clipPath: 'ellipse(51% 51% at 50% 50%)', duration: 1.7, ease: 'power2.out' }, 0)
      .fromTo(q('.intro-word'), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .65 }, 1.05)
      .to(introEl, { opacity: 0, duration: .55, ease: 'power2.inOut' }, 2.05);
  } else q('.intro-bloom').style.display = 'none';

  triggers.push(ScrollTrigger.create({ trigger: hero, start: 'top bottom', end: 'bottom 25%', onToggle: self => { activeHero = self.isActive; hero.classList.toggle('in-view', self.isActive); } }));
  const frames = qa('.macro-frame');
  if (!reduced) {
    gsap.set(frames, { opacity: 0 });
    gsap.set(frames[0], { opacity: 1 });
    const macro = gsap.timeline({
      scrollTrigger: {
        trigger: '.bloom-scroll', start: 'top top', end: '+=150%', pin: true, scrub: true, invalidateOnRefresh: true,
        onUpdate: self => setStage(Math.min(3, Math.floor(self.progress * 3.99)))
      }
    });
    macroTrigger = macro.scrollTrigger;
    frames.forEach((frame, i) => {
      if (!i) return;
      macro.to(frames[i - 1], { opacity: 0, duration: 1, ease: 'none' }, i - 1)
        .to(frame, { opacity: 1, scale: 1 + i * .035, duration: 1, ease: 'none' }, i - 1);
    });
    macro.to(q('.macro-progress span'), { scaleX: 1, duration: 3, ease: 'none' }, 0);
    timelines.push(macro);
  } else {
    frames.forEach((f, i) => { f.style.opacity = i === 3 ? '1' : '0'; });
    setStage(3);
  }

  on(root, 'click', e => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const hash = link.getAttribute('href');
    const target = q(hash);
    if (!target) return;
    e.preventDefault();
    const trigger = hash === '#historia' ? macroTrigger : null;
    const top = trigger ? trigger.start : target.getBoundingClientRect().top + window.scrollY;
    if (lenis) lenis.scrollTo(top);
    else window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
    try { window.history.replaceState(null, '', hash); } catch (_) {}
  });

  const refresh = () => ScrollTrigger.refresh();
  on(window, 'load', refresh);
  const refreshTimer = window.setTimeout(refresh, 900);

  return () => {
    controller.abort(); window.clearTimeout(refreshTimer);
    if (intro) intro.kill(); if (transition) transition.kill();
    if (drag) drag.kill();
    triggers.forEach(t => t.kill());
    timelines.forEach(t => { if (t.scrollTrigger) t.scrollTrigger.kill(); t.kill(); });
    if (site._removeTicker) site._removeTicker();
    if (lenis) lenis.destroy();
    root.innerHTML = '';
  };
}

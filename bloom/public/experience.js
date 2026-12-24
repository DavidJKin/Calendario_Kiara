import { mountPetalRain } from './petal-rain.js';
import { mountFinalFilm } from './final-film.js';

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

const formats = ['ivory', 'blush', 'sage'];
const formatNames = ['Marfil y oro', 'Rubor y borgoña', 'Verde y crema'];
const wrapPalettes = [
  { bg1: '#fffdf8', bg2: '#eadcc8', ink: '#3b2b1d', accent: '#9e7a47' },
  { bg1: '#fff6f8', bg2: '#e9cdd4', ink: '#4a1b2b', accent: '#8c314c' },
  { bg1: '#f7faf5', bg2: '#d5ddd0', ink: '#253324', accent: '#4d6448' }
];
const presetPhrases = [
  'David & Kiara ♡',
  'Contigo, todo florece bonito.',
  'Para mi estrella favorita.',
  'Cada día contigo vale oro.',
  'Siempre nosotros. ✨'
];

const number = n => String(n + 1).padStart(2, '0');
const asset = name => './flowers/' + name + '.webp';
const image = (name, cls, alt, eager = false) =>
  '<img class="' + cls + '" src="' + asset(name) + '" alt="' + alt + '" draggable="false" loading="' + (eager ? 'eager' : 'lazy') + '" decoding="async">';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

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

function playIntro(root, gsap, reduced, onDone) {
  const introEl = root.querySelector('.intro-bloom');
  if (!introEl) return null;
  if (reduced) {
    introEl.style.display = 'none';
    if (onDone) onDone();
    return null;
  }
  const intro = gsap.timeline({ onComplete: () => { introEl.style.display = 'none'; if (onDone) onDone(); } });
  const introFrames = Array.from(root.querySelectorAll('.intro-bud'));
  gsap.set(introFrames, { opacity: 0 });
  gsap.set(introFrames[0], { opacity: 1 });
  introFrames.forEach((f, i) => {
    if (i) intro.to(introFrames[i - 1], { opacity: 0, duration: .38 }, .3 + i * .42)
      .to(f, { opacity: 1, duration: .38 }, .3 + i * .42);
  });
  intro.fromTo(root.querySelector('.intro-flower'), { scale: .48, opacity: 0, clipPath: 'ellipse(22% 32% at 50% 52%)' },
    { scale: 1.05, opacity: 1, clipPath: 'ellipse(51% 51% at 50% 50%)', duration: 1.7, ease: 'power2.out' }, 0)
    .fromTo(root.querySelector('.intro-word'), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .65 }, 1.05)
    .to(introEl, { opacity: 0, duration: .55, ease: 'power2.inOut' }, 2.05);
  return intro;
}

function loadImg(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function wrapTextLines(ctx, text, maxWidth) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines = [];
  let line = words[0];
  for (let i = 1; i < words.length; i++) {
    const test = line + ' ' + words[i];
    if (ctx.measureText(test).width > maxWidth) { lines.push(line); line = words[i]; }
    else line = test;
  }
  lines.push(line);
  return lines.slice(0, 3);
}

/* ---------- DÍA 21: Intro DavidJ + Estudio "Crea tu ramo" con frases y descarga ---------- */
function mountBouquetStudio(root, { gsap, Flip, Lenis }) {
  const controller = new AbortController();
  const signal = controller.signal;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MAX_FLOWERS = 9;
  let selected = [0, 1];
  let wrapStyle = 0;
  let wrapped = false;
  let phrase = presetPhrases[0];
  let builderTimeline = null;
  let wrapTimeline = null;
  let lenis = null;
  const on = (node, event, fn, options = {}) => node && node.addEventListener(event, fn, { ...options, signal });
  const q = selector => root.querySelector(selector);
  const qa = selector => Array.from(root.querySelectorAll(selector));

  root.innerHTML = [
    '<div class="bloom-site ramo-site">',
      '<header class="ramo-header">',
        '<a class="brand" href="#ramo" aria-label="DavidJ">DavidJ<span>.</span><small>DAVID &amp; KIARA</small></a>',
        '<button class="back-calendar" type="button"><span>↗</span> Calendario</button>',
      '</header>',
      '<section class="builder-section" id="ramo">',
        '<div class="section-intro">',
          '<div class="eyebrow dark"><span class="gold-line"></span> 21 DE DICIEMBRE · DAVID &amp; KIARA</div>',
          '<h2>Crea tu <em>ramo</em></h2>',
          '<p>Elige todas las flores que quieras (hasta ' + MAX_FLOWERS + ', puedes repetir tus favoritas), añade una frase de David y Kiara y descárgalo.</p>',
        '</div>',
        '<div class="builder-layout">',
          '<div>',
            '<div class="flower-options">' + worlds.map((w, i) =>
              '<button class="flower-option" type="button" data-flower="' + i + '" aria-pressed="false">' +
                image('stem-' + i, 'option-image', w.flower, true) +
                '<span>' + w.flower + '</span>' +
                '<b class="flower-qty">+</b>' +
              '</button>'
            ).join('') + '</div>',
            '<p class="ramo-limit-note">Toca una flor para añadirla · Toca una etiqueta abajo o un tallo para quitarla.</p>',
            '<div class="ramo-selected-chips" aria-live="polite"></div>',
          '</div>',
          '<div class="bouquet-workspace">',
            '<div class="workspace-halo"></div>',
            '<div class="arrangement" aria-label="Vista previa del ramo"></div>',
            '<div class="empty-note">Tu ramo comienza aquí</div>',
            '<div class="workspace-count" aria-live="polite">0 / ' + MAX_FLOWERS + ' flores</div>',
          '</div>',
        '</div>',
        '<div class="builder-actions">',
          '<button class="pill reset-bouquet" type="button">Reiniciar</button>',
          '<button class="pill primary open-wrap" type="button">Envolver y personalizar <span>↗</span></button>',
        '</div>',
        '<div class="wrap-panel" id="wrap-panel">',
          '<div class="wrap-copy">',
            '<div class="eyebrow dark"><span class="gold-line"></span> EL TOQUE FINAL</div>',
            '<h3>Envolver el ramo</h3>',
            '<p>Escoge el papel, añade una frase de David y Kiara y guarda tu ramo.</p>',
            '<div class="wrap-options">' + formatNames.map((n, i) =>
              '<button class="wrap-option" type="button" data-wrap="' + i + '" aria-pressed="' + (i === 0) + '"><i class="swatch swatch-' + formats[i] + '"></i>' + n + '</button>'
            ).join('') + '</div>',
            '<div class="phrase-block">',
              '<span class="phrase-label">Frase de David &amp; Kiara</span>',
              '<div class="phrase-chips">' + presetPhrases.map((p, i) =>
                '<button class="phrase-chip" type="button" data-phrase="' + i + '" aria-pressed="' + (i === 0) + '">' + esc(p) + '</button>'
              ).join('') + '</div>',
              '<input class="phrase-input" id="phrase-input" type="text" maxlength="64" placeholder="O escribe tu propia frase…" value="' + esc(presetPhrases[0]) + '" aria-label="Frase personalizada para el ramo">',
            '</div>',
            '<div class="wrap-actions">',
              '<button class="pill primary wrap-confirm" type="button">Envolver ramo <span>↗</span></button>',
              '<button class="pill download-btn" type="button" id="download-bouquet">Descargar mi ramo <span>↓</span></button>',
            '</div>',
            '<p class="wrapped-message" aria-live="polite"></p>',
          '</div>',
          '<div>',
            '<div class="wrap-preview"></div>',
            '<p class="ramo-wrap-caption" id="wrap-caption">' + esc(presetPhrases[0]) + '</p>',
          '</div>',
        '</div>',
      '</section>',
      '<div class="bloom-end">',
        '<div class="bloom-end-brand">DavidJ<span>.</span> <small style="font-family:Manrope,sans-serif;font-size:.7rem;letter-spacing:.12em;opacity:.75"> · David &amp; Kiara · 21 Dic</small></div>',
        '<button class="back-calendar" type="button">Volver al calendario ↗</button>',
      '</div>',
      '<div class="intro-bloom" aria-hidden="true"><div class="intro-flower">' + [0, 1, 2, 3].map(i => image('bud-' + i, 'intro-bud intro-bud-' + i, '', true)).join('') + '</div><div class="intro-word">DavidJ<span>.</span></div></div>',
    '</div>'
  ].join('');

  const site = q('.bloom-site');
  const arrangement = q('.arrangement');
  const chipsEl = q('.ramo-selected-chips');
  const phraseInput = q('#phrase-input');
  const wrapCaption = q('#wrap-caption');
  const downloadBtn = q('#download-bouquet');

  qa('.back-calendar').forEach(b => on(b, 'click', () => {
    if (window.parent !== window) window.parent.postMessage({ type: 'bloom-close' }, '*');
    else window.location.href = '../../index.html';
  }));
  on(document, 'keydown', e => {
    if (e.key === 'Escape' && window.parent !== window) window.parent.postMessage({ type: 'bloom-close' }, '*');
  });

  if (!reduced) {
    lenis = new Lenis({ duration: 1.0, smoothWheel: true });
    const tick = time => lenis && lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    site._removeTicker = () => gsap.ticker.remove(tick);
  }
  const intro = playIntro(root, gsap, reduced);

  const countOf = id => selected.filter(x => x === id).length;

  const updateBuilder = changed => {
    const oldState = !reduced && Flip && arrangement.children.length ? Flip.getState(arrangement.querySelectorAll('.arranged-stem')) : null;
    const total = selected.length;
    const maxSpread = total <= 3 ? 15 : total <= 6 ? 11 : 8.5;
    const stemW = total <= 4 ? 44 : 38;
    arrangement.innerHTML = selected.map((id, i) => {
      const spread = total === 1 ? 0 : (i - (total - 1) / 2);
      const angle = spread * maxSpread;
      const rise = Math.abs(spread) * (total <= 5 ? 10 : 7);
      return '<button class="arranged-stem" type="button" data-remove-idx="' + i + '" data-flip-id="flower-' + i + '-' + id + '" aria-label="Quitar ' + worlds[id].flower + '" style="--angle:' + angle + 'deg;--rise:' + rise + 'px;--order:' + i + ';width:' + stemW + '%">' +
        image('stem-' + id, 'stem-image', worlds[id].flower, true) + '</button>';
    }).join('');

    qa('.flower-option').forEach(b => {
      const n = countOf(+b.dataset.flower);
      b.setAttribute('aria-pressed', String(n > 0));
      b.querySelector('.flower-qty').textContent = n > 0 ? String(n) : '+';
    });

    chipsEl.innerHTML = selected.map((id, i) =>
      '<button type="button" class="sel-chip" data-remove-idx="' + i + '">' + worlds[id].flower + ' ×</button>'
    ).join('');

    q('.empty-note').hidden = total > 0;
    q('.workspace-count').textContent = total + ' / ' + MAX_FLOWERS + (total === 1 ? ' flor' : ' flores');
    q('.open-wrap').disabled = !total;
    q('.wrap-confirm').disabled = !total;
    downloadBtn.disabled = !total;

    if (oldState && total && Flip) {
      Flip.from(oldState, { targets: arrangement.querySelectorAll('.arranged-stem'), duration: .45, ease: 'power2.out', absolute: false });
    }
    if (!reduced && changed !== null) {
      const lastEl = arrangement.querySelector('[data-remove-idx="' + (total - 1) + '"] .stem-image');
      if (lastEl) {
        if (builderTimeline) builderTimeline.kill();
        builderTimeline = gsap.timeline()
          .fromTo(lastEl, { x: -60, y: 40, opacity: 0, rotation: -14 }, { x: 0, y: 0, opacity: 1, rotation: 0, duration: .45, ease: 'power2.out', clearProps: 'transform,opacity' });
      }
      const burst = document.createElement('div');
      burst.className = 'builder-burst';
      burst.innerHTML = petalField(worlds[changed], 8);
      q('.bouquet-workspace').appendChild(burst);
      gsap.to(burst.children, { x: i => Math.cos(i * 2.4) * (55 + i * 8), y: i => -32 - (i % 4) * 26, rotation: 140, opacity: 0, duration: .9, onComplete: () => burst.remove() });
    }
    renderWrap(false);
  };

  const renderWrap = animate => {
    const preview = q('.wrap-preview');
    const total = selected.length;
    const maxSpread = total <= 3 ? 14 : total <= 6 ? 10 : 7.5;
    const tagText = (phrase || 'David & Kiara ♡').trim();
    wrapCaption.textContent = tagText;
    preview.innerHTML = '<div class="wrap-arrangement">' + selected.map((id, i) => {
      const spread = total === 1 ? 0 : (i - (total - 1) / 2);
      return '<div class="wrap-stem" style="--angle:' + (spread * maxSpread) + 'deg;--rise:' + (Math.abs(spread) * 8) + 'px;--order:' + i + '">' +
        image('stem-' + id, 'stem-image', '', true) + '</div>';
    }).join('') + '</div>' +
      image('paper-' + wrapStyle, 'wrap-layer wrap-paper', '', true) +
      image('bow-' + wrapStyle, 'wrap-layer wrap-bow', '', true) +
      '<span class="gift-tag">' + esc(tagText) + '</span>';
    preview.dataset.style = formats[wrapStyle];
    if (animate && !reduced) {
      preview.classList.add('is-wrapped');
      if (wrapTimeline) wrapTimeline.kill();
      wrapTimeline = gsap.timeline();
      wrapTimeline.to(preview.querySelector('.wrap-arrangement'), { y: -10, duration: .26, yoyo: true, repeat: 1 }, 0)
        .fromTo(preview.querySelector('.wrap-paper'), { clipPath: 'inset(100% 0 0 0)', opacity: 1 },
          { clipPath: 'inset(0% 0 0 0)', duration: .72, ease: 'power2.inOut' }, .14)
        .fromTo(preview.querySelector('.wrap-bow'), { opacity: 0, scale: .72 },
          { opacity: 1, scale: 1, duration: .5, ease: 'back.out(1.4)' }, .72)
        .fromTo(preview.querySelector('.gift-tag'), { opacity: 0, rotation: -10 },
          { opacity: 1, rotation: 6, duration: .32 }, .96);
    } else {
      preview.classList.toggle('is-wrapped', wrapped && total > 0);
    }
  };

  qa('.flower-option').forEach(b => on(b, 'click', () => {
    if (selected.length >= MAX_FLOWERS) {
      q('.wrapped-message').textContent = 'Tu ramo ya tiene ' + MAX_FLOWERS + ' flores hermosas ♡';
      return;
    }
    const id = +b.dataset.flower;
    selected.push(id);
    q('.wrapped-message').textContent = '';
    updateBuilder(id);
  }));

  const handleRemove = e => {
    const b = e.target.closest('[data-remove-idx]');
    if (!b) return;
    const idx = +b.dataset.removeIdx;
    selected.splice(idx, 1);
    updateBuilder(null);
  };
  on(arrangement, 'click', handleRemove);
  on(chipsEl, 'click', handleRemove);

  on(q('.reset-bouquet'), 'click', () => {
    selected = [];
    wrapped = false;
    q('.wrapped-message').textContent = '';
    updateBuilder(null);
  });

  on(q('.open-wrap'), 'click', () => {
    if (!selected.length) return;
    q('#wrap-panel').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
  });

  qa('.wrap-option').forEach(b => on(b, 'click', () => {
    wrapStyle = +b.dataset.wrap;
    qa('.wrap-option').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    renderWrap(false);
  }));

  qa('.phrase-chip').forEach(chip => on(chip, 'click', () => {
    phrase = presetPhrases[+chip.dataset.phrase];
    phraseInput.value = phrase;
    qa('.phrase-chip').forEach(c => c.setAttribute('aria-pressed', String(c === chip)));
    renderWrap(false);
  }));

  on(phraseInput, 'input', () => {
    phrase = phraseInput.value;
    qa('.phrase-chip').forEach(c => c.setAttribute('aria-pressed', String(presetPhrases[+c.dataset.phrase] === phrase.trim())));
    const tag = q('.gift-tag');
    const txt = (phrase || 'David & Kiara ♡').trim();
    if (tag) tag.textContent = txt;
    wrapCaption.textContent = txt;
  });

  on(q('.wrap-confirm'), 'click', () => {
    if (!selected.length) return;
    wrapped = true;
    renderWrap(true);
    q('.wrapped-message').textContent = 'Envuelto con amor para Kiara. ♡';
  });

  /* Descargar tarjeta del ramo en alta resolución (PNG 1080x1350) */
  on(downloadBtn, 'click', async () => {
    if (!selected.length) return;
    const orig = downloadBtn.innerHTML;
    downloadBtn.disabled = true;
    downloadBtn.textContent = 'Preparando imagen…';
    try {
      const W = 1080, H = 1350;
      const cv = document.createElement('canvas');
      cv.width = W; cv.height = H;
      const ctx = cv.getContext('2d');
      const pal = wrapPalettes[wrapStyle];

      // Fondo editorial suave
      const bg = ctx.createRadialGradient(W * 0.5, H * 0.42, 80, W * 0.5, H * 0.5, H * 0.72);
      bg.addColorStop(0, pal.bg1);
      bg.addColorStop(1, pal.bg2);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Marco fino interior
      ctx.strokeStyle = pal.accent + '66';
      ctx.lineWidth = 3;
      ctx.strokeRect(42, 42, W - 84, H - 84);

      // Encabezado
      ctx.fillStyle = pal.accent;
      ctx.textAlign = 'center';
      ctx.font = '600 22px Manrope, sans-serif';
      ctx.fillText('DAVIDJ  ·  21 DE DICIEMBRE DE 2026', W / 2, 112);
      ctx.fillStyle = pal.ink;
      ctx.font = '500 62px "Cormorant Garamond", Georgia, serif';
      ctx.fillText('David & Kiara', W / 2, 184);

      // Cargar imágenes de flores, papel y lazo
      const uniqueIds = Array.from(new Set(selected));
      const stemMap = {};
      await Promise.all(uniqueIds.map(async id => {
        stemMap[id] = await loadImg(asset('stem-' + id));
      }));
      const [paperImg, bowImg] = await Promise.all([
        loadImg(asset('paper-' + wrapStyle)).catch(() => null),
        loadImg(asset('bow-' + wrapStyle)).catch(() => null)
      ]);

      // Dibujar tallos del ramo
      const total = selected.length;
      const maxSpread = total <= 3 ? 14 : total <= 6 ? 10 : 7.5;
      const pivotX = W / 2, pivotY = 930;
      const drawW = total <= 4 ? 410 : 350;
      const drawH = 660;
      selected.forEach((id, i) => {
        const img = stemMap[id];
        if (!img) return;
        const spread = total === 1 ? 0 : (i - (total - 1) / 2);
        const rad = (spread * maxSpread * Math.PI) / 180;
        const rise = Math.abs(spread) * 16;
        ctx.save();
        ctx.translate(pivotX, pivotY + rise);
        ctx.rotate(rad);
        const ratio = Math.min(drawW / img.width, drawH / img.height);
        const iw = img.width * ratio, ih = img.height * ratio;
        ctx.drawImage(img, -iw / 2, -ih * 0.94, iw, ih);
        ctx.restore();
      });

      // Dibujar papel y lazo encima
      const drawFit = (img, boxX, boxY, boxW, boxH) => {
        if (!img) return;
        const r = Math.min(boxW / img.width, boxH / img.height);
        const iw = img.width * r, ih = img.height * r;
        ctx.drawImage(img, boxX + (boxW - iw) / 2, boxY + (boxH - ih) / 2, iw, ih);
      };
      drawFit(paperImg, 130, 260, 820, 760);
      drawFit(bowImg, 130, 260, 820, 760);

      // Frase debajo
      const txt = (phrase || 'David & Kiara ♡').trim();
      ctx.fillStyle = pal.ink;
      ctx.font = 'italic 500 50px "Cormorant Garamond", Georgia, serif';
      const lines = wrapTextLines(ctx, txt, W - 180);
      const startY = 1096 + (lines.length === 1 ? 30 : 0);
      lines.forEach((ln, idx) => ctx.fillText(ln, W / 2, startY + idx * 58));

      // Pie
      ctx.fillStyle = pal.accent;
      ctx.font = '600 20px Manrope, sans-serif';
      const countLabel = total + (total === 1 ? ' flor elegida' : ' flores elegidas');
      ctx.fillText(countLabel + '  ·  Hecho con cariño para Kiara', W / 2, 1266);

      const link = document.createElement('a');
      link.download = 'ramo-david-y-kiara.png';
      link.href = cv.toDataURL('image/png');
      document.body.appendChild(link);
      link.click();
      link.remove();
      q('.wrapped-message').textContent = '¡Ramo descargado! ♡';
    } catch (err) {
      q('.wrapped-message').textContent = 'No se pudo generar la imagen. Intenta de nuevo.';
    } finally {
      downloadBtn.disabled = !selected.length;
      downloadBtn.innerHTML = orig;
    }
  });

  updateBuilder(null);

  return () => {
    controller.abort();
    if (intro) intro.kill();
    if (builderTimeline) builderTimeline.kill();
    if (wrapTimeline) wrapTimeline.kill();
    if (site._removeTicker) site._removeTicker();
    if (lenis) lenis.destroy();
    root.innerHTML = '';
  };
}

export function mountBloom(root, { gsap, ScrollTrigger, Draggable, Flip, Lenis }) {
  if (window.parent !== window) root.classList.add('is-embedded');
  const params = new URLSearchParams(window.location.search);
  if (params.get('mode') === 'final') {
    return mountFinalFilm(root, { worlds, image, gsap, reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches });
  }
  if (params.get('mode') === 'petalos') {
    return mountPetalRain(root, { gsap, ScrollTrigger, Lenis, worlds, image, esc });
  }
  if (params.get('mode') === 'ramo' || (!params.has('mode') && window.location.hash === '#ramo')) {
    return mountBouquetStudio(root, { gsap, Flip, Lenis });
  }

  const controller = new AbortController();
  const signal = controller.signal;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = 0;
  let currentStage = 0;
  let busy = false;
  let macroTrigger = null;
  let lenis = null;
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
          '<div class="hero-copy"><div class="eyebrow"><span class="gold-line"></span> DÍA 20 · HECHO PARA KIARA</div>',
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
      '<section class="flower-note" aria-label="El significado de la flor">',
        '<div class="eyebrow dark"><span class="gold-line"></span> EL LENGUAJE DE LAS FLORES</div>',
        '<div class="flower-note-copy" aria-live="polite"><h2 class="flower-note-title"></h2><p class="flower-note-verse"></p></div>',
        '<p class="flower-note-hint">Cambia de flor en la colección para descubrir su significado.</p>',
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
      '<section class="bloom-next-day">',
        '<div class="eyebrow dark"><span class="gold-line"></span> MAÑANA · DÍA 21</div>',
        '<h2>Tu propio <em>ramo</em></h2>',
        '<p>Podrás elegir tus flores, envolverlas y guardar una tarjeta para recordar este detalle.</p>',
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
    palette(q('.flower-note'), w);
    q('.flower-note-title').textContent = w.flower + ' · ' + w.meaning;
    q('.flower-note-verse').textContent = w.verse;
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
  }
  const intro = playIntro(root, gsap, reduced);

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

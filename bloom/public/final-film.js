const finishCopy = {
  carta: 'Mi querida Kiara,\n\nLlegó mi último regalo de Navidad. Preparé este video pensando en ti, con mucho cariño y poniendo todo mi esfuerzo en cada detalle de la edición.\n\nEspero que, al verlo, puedas sentir todo el tiempo y la dedicación que puse en hacerlo para ti. Quería que supieras lo especial que eres para mí y regalarte un recuerdo hecho con mis propias manos.\n\nGracias por dejarme compartir contigo tantos momentos bonitos.\n\nFeliz Navidad, mi estrella. ♡',
  firma: 'Con todo mi cariño, DavidJ'
};

export function mountFinalFilm(root, { worlds, image, gsap, reduced }) {
  const controller = new AbortController();
  const signal = controller.signal;
  const on = (element, event, handler) => element && element.addEventListener(event, handler, { signal });
  let content = { ...finishCopy, video: '../../assets/dia24-video.mp4' };
  let played = false;
  const floatingPetals = Array.from({length: 18}, (_, i) => {
    const world = worlds[i % worlds.length];
    return '<span class="film-floating-petal" style="--x:' + ((i * 37 + 8) % 100) +
      '%;--size:' + (18 + i % 4 * 7) + 'px;--delay:' + (-i * .8) +
      's;--duration:' + (11 + i % 6) + 's">' + image('petal-' + world.id, '', '') + '</span>';
  }).join('');

  root.innerHTML = [
    '<main class="bloom-site film-site">',
      '<section class="film-hero" id="film-start">',
        '<div class="film-sky" aria-hidden="true">' + floatingPetals + '</div>',
        '<div class="film-glow" aria-hidden="true"></div>',
        '<div class="film-hero-flowers" aria-hidden="true">' + image('roses', 'film-hero-rose', '', true) + '</div>',
        '<header class="film-header">',
          '<a class="brand" href="#film-start" aria-label="DavidJ, inicio">DavidJ<span>.</span><small>PARA KIARA</small></a>',
          '<button type="button" class="back-calendar"><span>↗</span> Calendario</button>',
        '</header>',
        '<div class="film-hero-copy">',
          '<div class="eyebrow"><span class="gold-line"></span> 24 DE DICIEMBRE · NUESTRO GRAN FINAL</div>',
          '<p class="film-hero-kicker">Mi último regalo de Navidad</p>',
          '<h1>Para ti,<br><em>Kiara.</em></h1>',
          '<p class="film-hero-note">Cada detalle de este video lo preparé con mucho esfuerzo y cariño, pensando en ti.</p>',
          '<button type="button" class="film-watch"><span aria-hidden="true">▶</span> Ver mi regalo <i>↓</i></button>',
        '</div>',
        '<div class="film-hero-foot"><span>HECHO CON TODO MI CARIÑO</span><span>DAVIDJ · KIARA</span></div>',
      '</section>',
      '<section class="film-screening" id="film-watch">',
        '<div class="film-screening-heading">',
          '<div class="eyebrow dark"><span class="gold-line"></span> UN VIDEO HECHO PARA TI</div>',
          '<h2>Todo mi esfuerzo,<br><em>reunido en un recuerdo.</em></h2>',
          '<p>Lo edité pensando en ti, para que pudieras ver todo el cariño que puse en cada detalle.</p>',
        '</div>',
        '<div class="film-frame">',
          '<div class="film-corner film-corner-tl"></div><div class="film-corner film-corner-tr"></div>',
          '<div class="film-corner film-corner-bl"></div><div class="film-corner film-corner-br"></div>',
          '<div class="film-video-stage">',
            '<video class="film-video" controls playsinline preload="metadata" aria-label="El video de Navidad de David para Kiara"></video>',
            '<div class="film-video-cover"><div class="film-cover-line">DAVIDJ PRESENTA</div>',
              '<button type="button" class="film-play" aria-label="Reproducir el video">▶</button>',
              '<p>Un recuerdo hecho para ti</p></div>',
            '<p class="film-video-error" hidden>No se pudo abrir el video. Comprueba que esté en la carpeta assets.</p>',
          '</div>',
          '<div class="film-reel-caption"><span>24 / DICIEMBRE</span><span>CON CARIÑO, PARA KIARA</span></div>',
        '</div>',
      '</section>',
      '<section class="film-letter-section">',
        '<div class="film-letter-ornament" aria-hidden="true">✳</div>',
        '<div class="eyebrow dark"><span class="gold-line"></span> UNAS PALABRAS PARA TI</div>',
        '<article class="film-letter"><p class="film-letter-text"></p><span class="film-letter-sign"></span></article>',
      '</section>',
      '<section class="film-bloom-finale">',
        '<div class="eyebrow"><span class="gold-line"></span> GRACIAS POR HACER FLORECER CADA DÍA</div>',
        '<h2>Lo bonito crece<br><em>cuando se comparte.</em></h2>',
        '<div class="film-flower-garden" aria-hidden="true">' +
          worlds.map((w, i) => image(w.id, 'film-garden-flower film-garden-' + i, '')).join('') +
        '</div>',
        '<p>Feliz Navidad, Kiara. ♡</p>',
      '</section>',
      '<footer class="film-footer"><div class="bloom-end-brand">DavidJ<span>.</span> · Para Kiara</div>',
        '<button type="button" class="back-calendar">Volver al calendario ↗</button></footer>',
    '</main>'
  ].join('');

  const q = selector => root.querySelector(selector);
  const qa = selector => Array.from(root.querySelectorAll(selector));
  const video = q('.film-video');
  const cover = q('.film-video-cover');
  const playButton = q('.film-play');
  const setCopy = value => {
    const next = value && typeof value === 'object' ? value : {};
    const source = typeof next.video === 'string' && next.video ? next.video : 'assets/dia24-video.mp4';
    content = {
      carta: typeof next.carta === 'string' ? next.carta : finishCopy.carta,
      firma: typeof next.firma === 'string' ? next.firma : finishCopy.firma,
      video: source.startsWith('assets/') ? '../../' + source : source
    };
    q('.film-letter-text').textContent = content.carta;
    q('.film-letter-sign').textContent = content.firma;
    if (video.getAttribute('src') !== content.video) {
      video.pause();
      video.setAttribute('src', content.video);
      video.load();
    }
  };
  setCopy(content);

  const goToVideo = () => q('#film-watch').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  on(q('.film-watch'), 'click', goToVideo);
  on(playButton, 'click', async () => {
    try { await video.play(); } catch (_) { cover.classList.add('film-play-error'); }
  });
  on(video, 'play', () => { played = true; cover.hidden = true; cover.classList.remove('film-play-error'); });
  on(video, 'ended', () => {
    cover.hidden = false;
    q('.film-cover-line').textContent = 'PARA KIARA · CON TODO MI CARIÑO';
    playButton.textContent = '↻';
    playButton.setAttribute('aria-label', 'Volver a ver el video');
    played = false;
  });
  on(video, 'loadedmetadata', () => {
    const portrait = video.videoWidth < video.videoHeight;
    video.classList.toggle('film-video-portrait', portrait);
    q('.film-video-stage').classList.toggle('film-video-stage-portrait', portrait);
  });
  on(video, 'error', () => { q('.film-video-error').hidden = false; cover.hidden = true; });

  qa('.back-calendar').forEach(button => on(button, 'click', () => {
    if (window.parent !== window) window.parent.postMessage({ type: 'bloom-close' }, '*');
    else window.location.href = '../../index.html';
  }));
  on(document, 'keydown', event => {
    if (event.key === 'Escape' && window.parent !== window) window.parent.postMessage({ type: 'bloom-close' }, '*');
  });
  on(window, 'message', event => {
    if (event.source !== window.parent || !event.data || event.data.type !== 'bloom-final-content') return;
    played = false; cover.hidden = false; playButton.textContent = '▶';
    setCopy(event.data.content);
  });
  if (window.parent !== window) window.parent.postMessage({ type: 'bloom-ready' }, '*');

  if (!reduced && gsap) {
    gsap.fromTo(q('.film-hero-copy'), { autoAlpha: 0, y: 22 },
      { autoAlpha: 1, y: 0, duration: .95, delay: .08, ease: 'power2.out' });
    gsap.fromTo(q('.film-hero-rose'), { scale: .94, opacity: .55 },
      { scale: 1, opacity: .88, duration: 1.35, ease: 'power2.out' });
  }

  return () => {
    controller.abort();
    video.pause();
    video.removeAttribute('src');
    video.load();
    root.innerHTML = '';
  };
}

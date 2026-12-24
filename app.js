/* app.js — Navidad Estelar · True Liquid Glass UI · Three.js 60fps Ultra-Fluido */
const DEV_MODE = false; // true = desbloquea los 16 días. También: toca la luna 5 veces seguidas.

(() => {
  'use strict';
  const STORE_KEY = 'kiara-advent-2026';
  const $ = (s, r = document) => r.querySelector(s);
  const hasGsap = typeof gsap !== 'undefined';
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Estado persistente (en localhost desbloquea las 16 puertas automáticamente; en GitHub Pages respeta la fecha real) ---------- */
  const isLocalHost = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  let state = { opened: [], trivia: {}, minijuego: {}, esfera: {}, frasco: {}, dev: isLocalHost };
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY));
    if (saved) Object.assign(state, saved);
    if (isLocalHost && (!saved || saved.localDevExplicit !== true)) state.dev = true;
  } catch (e) {}
  if (!state.minijuego) state.minijuego = {};
  if (!state.esfera) state.esfera = {};
  if (!state.frasco) state.frasco = {};
  const save = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {} };

  const devOn = () => DEV_MODE || state.dev;
  const dayDate = d => new Date(CALENDAR_YEAR, CALENDAR_MONTH - 1, d, 0, 0, 0);
  const isUnlocked = d => devOn() || new Date() >= dayDate(d);
  const isToday = d => {
    const n = new Date();
    return n.getFullYear() === CALENDAR_YEAR && n.getMonth() === CALENDAR_MONTH - 1 && n.getDate() === d;
  };
  const MESES = 'diciembre';

  /* ---------- Cuadrícula Liquid Glass (casillas cerradas que abren y vuelven a cerrar) ---------- */
  const grid = $('#grid');
  const LAYOUT = {
    9: [1, 1, 2, 1], 14: [3, 1, 1, 1], 20: [4, 1, 1, 1],
    11: [1, 2, 1, 1], 16: [2, 2, 1, 1], 12: [3, 2, 1, 2], 22: [4, 2, 1, 1],
    24: [1, 3, 2, 2], 18: [4, 3, 1, 2], 15: [3, 4, 1, 1],
    13: [1, 5, 2, 1], 21: [3, 5, 1, 1], 10: [4, 5, 1, 1],
    19: [1, 6, 2, 1], 23: [3, 6, 1, 1], 17: [4, 6, 1, 1]
  };
  function updateProgress() {
    $('#prog').textContent = DAYS.filter(d => state.opened.includes(d.dia) && isUnlocked(d.dia)).length;
  }

  function renderGrid() {
    grid.innerHTML = '';
    updateProgress();
    const frag = document.createDocumentFragment();
    DAYS.forEach(item => {
      const unlocked = isUnlocked(item.dia);
      const opened = unlocked && state.opened.includes(item.dia);
      const todayUnopened = unlocked && isToday(item.dia) && !opened;

      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cell';
      b.dataset.dia = item.dia;
      const L = LAYOUT[item.dia];
      b.style.gridColumn = `${L[0]} / span ${L[2]}`;
      b.style.gridRow = `${L[1]} / span ${L[3]}`;
      if (L[2] * L[3] > 2) b.classList.add('big');
      if (!unlocked) b.classList.add('locked');
      else if (todayUnopened) b.classList.add('today');
      if (opened) b.classList.add('opened');

      const icon = !unlocked ? 'fa-lock' : 'fa-star';
      b.innerHTML = `<i class="star fa-solid ${icon}"></i><span class="num">${item.dia}</span>${todayUnopened ? '<span class="tag">ábreme ♡</span>' : ''}`;
      b.setAttribute('aria-label', `Día ${item.dia}${unlocked ? '' : ' bloqueado'}`);
      b.addEventListener('click', () => onCell(item, b));
      frag.appendChild(b);
    });
    grid.appendChild(frag);
    $('#dev-badge').hidden = !devOn();
  }

  let openingCell = false, primedAudio = null;
  function primeDayAudio(item) {
    if (!item || !item.audio) return;
    try {
      if (primedAudio) { primedAudio.pause(); primedAudio = null; }
      const a = new Audio(item.audio);
      a.preload = 'auto';
      a.volume = 0.05;
      const startAt = typeof item.inicioSeg === 'number' ? item.inicioSeg : 0;
      const seekStart = () => { try { if (startAt > 0 && a.currentTime < startAt - 0.5) a.currentTime = startAt; } catch (e) {} };
      a.addEventListener('loadedmetadata', seekStart, { once: true });
      const p = a.play();
      if (p && p.then) p.then(seekStart).catch(() => {});
      primedAudio = a;
    } catch (e) {}
  }

  function onCell(item, el) {
    if (!isUnlocked(item.dia)) {
      el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
      toast(`Aún no es momento, ${RECIPIENT} ✨ Esta estrella brilla el ${item.dia} de ${MESES}`);
      return;
    }
    if (openingCell) return;
    primeDayAudio(item);
    if (hasGsap && !reduceMotion) {
      openingCell = true;
      el.style.zIndex = '6';
      gsap.timeline({
        onComplete: () => { el.style.zIndex = ''; openingCell = false; }
      })
        .set(el, { transformOrigin: 'left center' })
        .to(el, {
          rotationY: -72, scale: 1.03, duration: .2, ease: 'power2.in',
          onComplete: () => openModal(item)
        })
        .to(el, { rotationY: 0, scale: 1, duration: .22, ease: 'power2.out', clearProps: 'transform,scale,rotationY,transformOrigin' });
    } else {
      openModal(item);
    }
  }

  /* ---------- Toast ---------- */
  let toastT;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2800);
  }

  /* ---------- Contador regresivo ---------- */
  function tick() {
    const now = new Date();
    const next = DAYS.find(d => dayDate(d.dia) > now);
    const label = $('#cd-label'), box = $('#cd-time');
    if (!next) { label.textContent = '¡Todas las estrellas ya están encendidas! 🎄✨'; box.innerHTML = ''; return; }
    let s = Math.floor((dayDate(next.dia) - now) / 1000);
    const dd = Math.floor(s / 86400); s %= 86400;
    const hh = Math.floor(s / 3600); s %= 3600;
    const mm = Math.floor(s / 60); const ss = s % 60;
    label.textContent = next.dia === 24 ? 'Falta para la gran final del 24 🎄' : `Falta para la estrella del ${next.dia} de ${MESES}`;
    const u = (v, l) => `<div class="cd-unit"><b>${String(v).padStart(2, '0')}</b><small>${l}</small></div>`;
    box.innerHTML = u(dd, 'días') + u(hh, 'hrs') + u(mm, 'min') + u(ss, 'seg');
  }

  /* ---------- Modal Liquid Glass (pausa fondo WebGL mientras está abierto para máxima fluidez) ---------- */
  const modal = $('#modal'), body = $('#modal-body');
  let lastFocus = null, modalCleanup = null, documentOverflow = '';
  let setSkyModalPaused = () => {};

  function openModal(item) {
    if (modalCleanup) { modalCleanup(); modalCleanup = null; }
    lastFocus = document.activeElement;
    const isFlower = item.tipo === 'flor';
    const isBloom = item.tipo === 'bloom' || item.tipo === 'medianoche';
    modal.classList.toggle('is-flower', isFlower);
    modal.classList.toggle('is-bloom', isBloom);
    if (isBloom) {
      documentOverflow = document.documentElement.style.overflow;
      document.documentElement.style.overflow = 'hidden';
    }
    if (isFlower || isBloom) {
      body.innerHTML = `<h2 id="modal-title" hidden>${esc(item.titulo)}</h2><div id="m-content"></div>`;
    } else {
      body.innerHTML = `<div class="m-day">Día ${item.dia} · ${MESES}</div><h2 id="modal-title" class="m-title">${item.titulo}</h2><div id="m-content"></div>`;
    }
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    setSkyModalPaused(true);
    $('.modal-card').scrollTop = 0;
    const contentEl = $('#m-content');
    const fn = RENDERERS[item.tipo] || RENDERERS.imagen;
    fn(item, contentEl);
    if (!state.opened.includes(item.dia)) { state.opened.push(item.dia); save(); }
    if (hasGsap && !reduceMotion) {
      if (isFlower || isBloom) gsap.set('.modal-card', { clearProps: 'transform' });
      gsap.fromTo('.modal-card',
        isFlower || isBloom ? { opacity: 0 } : { opacity: 0, scale: .95, y: 10 },
        isFlower || isBloom ? { opacity: 1, duration: .32, ease: 'power2.out' } : { opacity: 1, scale: 1, y: 0, duration: .24, ease: 'power2.out', clearProps: 'transform' }
      );
      gsap.fromTo('.modal-backdrop', { opacity: 0 }, { opacity: 1, duration: .2 });
    }
    renderGridKeepScroll();
  }

  function closeModal() {
    if (modalCleanup) { modalCleanup(); modalCleanup = null; }
    const done = () => {
      if (modal.classList.contains('is-bloom')) document.documentElement.style.overflow = documentOverflow;
      modal.hidden = true;
      modal.classList.remove('is-flower', 'is-bloom');
      document.body.style.overflow = '';
      body.innerHTML = '';
      setSkyModalPaused(false);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    };
    if (hasGsap && !reduceMotion) {
      gsap.to('.modal-card', { opacity: 0, scale: .97, duration: .16, ease: 'power1.out', onComplete: done });
      gsap.to('.modal-backdrop', { opacity: 0, duration: .16 });
    } else done();
  }
  modal.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });
  window.addEventListener('message', e => {
    const frame = modal.querySelector('.bloom-frame');
    if (modal.hidden || !frame || e.source !== frame.contentWindow || !e.data) return;
    if (e.data.type === 'bloom-close') closeModal();
    if (e.data.type === 'bloom-ready' && Array.isArray(frame.bloomMessages)) {
      frame.contentWindow.postMessage({ type: 'bloom-messages', messages: frame.bloomMessages }, '*');
    }
    if (e.data.type === 'bloom-ready' && frame.bloomFinal) {
      frame.contentWindow.postMessage({ type: 'bloom-final-content', content: frame.bloomFinal }, '*');
    }
  });

  function renderGridKeepScroll() {
    document.querySelectorAll('.cell').forEach(c => {
      const d = +c.dataset.dia;
      const opened = state.opened.includes(d);
      if (opened && isUnlocked(d)) {
        c.classList.add('opened');
        c.classList.remove('today');
        const t = c.querySelector('.tag');
        if (t) t.remove();
      }
    });
    updateProgress();
  }

  /* ---------- Utilidades de render ---------- */
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const textBlock = t => t ? `<p class="m-text">${esc(t)}</p>` : '';
  function imgTag(src, alt, hint) {
    const ph = `<div class="img-ph"><i class="fa-regular fa-image"></i><span>Falta la imagen:<br>${esc(hint || src)}</span></div>`;
    return `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" onerror="this.outerHTML=this.dataset.ph" data-ph="${esc(ph)}">`;
  }

  let spotifyIframeApiPromise = null;
  function getSpotifyIframeApi() {
    if (spotifyIframeApiPromise) return spotifyIframeApiPromise;
    spotifyIframeApiPromise = new Promise(resolve => {
      let settled = false;
      const previousReady = window.onSpotifyIframeApiReady;
      window.onSpotifyIframeApiReady = api => {
        try { if (typeof previousReady === 'function') previousReady(api); } catch (e) {}
        if (!settled) { settled = true; resolve(api); }
      };
      const script = document.createElement('script');
      script.src = 'https://open.spotify.com/embed/iframe-api/v1';
      script.async = true;
      script.onerror = () => { if (!settled) { settled = true; resolve(null); } };
      document.head.appendChild(script);
    });
    return spotifyIframeApiPromise;
  }

  /* Helper para re-renderizar la polaroid (día 18) al volver de Spotify */
  function renderPolaroid(item, el) {
    const star = item.estrella;
    const starHtml = star ? `
      <button class="polaroid-star" aria-label="Escuchar ${esc(star.titulo)} de ${esc(star.artista)}" tabindex="0">
        <svg viewBox="0 0 100 100" width="28" height="28" aria-hidden="true">
          <path d="M50 6l12 28 30 3-23 20 7 30-26-16-26 16 7-30L8 37l30-3z" fill="#F6D57A" stroke="#fff" stroke-width="5" stroke-linejoin="round" paint-order="stroke"/>
        </svg>
      </button>` : '';
    el.innerHTML = `<div class="polaroid">${imgTag(item.imagen, item.titulo)}${starHtml}<p>${esc(item.pie)}</p></div>${textBlock(item.texto)}`;
    const im = el.querySelector('.polaroid img'); if (im) im.style.aspectRatio = item.proporcion || '1';
    if (star) {
      const btn = el.querySelector('.polaroid-star');
      const openSpotify = () => {
        const embedUrl = `https://open.spotify.com/embed/track/${star.spotifyId}?theme=0`;
        el.innerHTML = `
          <div class="polaroid">${imgTag(item.imagen, item.titulo)}<p>${esc(item.pie)}</p></div>
          <div class="spotify" style="margin-top:16px"><iframe src="${embedUrl}" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" title="Spotify" style="width:100%;height:152px;border:0;border-radius:12px;display:block"></iframe></div>
          <div class="center" style="margin-top:12px"><button class="btn ghost" id="star-back"><i class="fa-solid fa-arrow-left"></i> Volver</button></div>`;
        $('#star-back', el).addEventListener('click', () => renderPolaroid(item, el));
      };
      btn.addEventListener('click', openSpotify);
      btn.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openSpotify(); } });
    }
  }

  /* ---------- Renderers por tipo ---------- */
  const RENDERERS = {
    medianoche(item, el) {
      const audio = primedAudio || (item.audio ? new Audio(item.audio) : null);
      primedAudio = null;
      if (typeof window.mountMidnight !== 'function') {
        if (audio) audio.pause();
        el.textContent = 'No se pudo cargar el reloj. Recarga el calendario.';
        return;
      }
      const final = DAYS.find(day => day.dia === 24);
      modalCleanup = window.mountMidnight(el, {
        letters: item.cartas,
        moments: item.momentos,
        surprise: item.sorpresa,
        audio,
        trackTitle: item.cancion,
        trackArtist: item.artista,
        start: new Date(CALENDAR_YEAR, CALENDAR_MONTH - 1, item.dia).getTime(),
        end: new Date(CALENDAR_YEAR, CALENDAR_MONTH - 1, item.dia + 1).getTime(),
        finalVideo: final && final.videoFinal,
        preview: devOn(),
        onClose: closeModal
      });
    },
    bloom(item, el) {
      const frame = document.createElement('iframe');
      frame.className = 'bloom-frame';
      frame.title = item.titulo;
      if (Array.isArray(item.frases)) frame.bloomMessages = item.frases;
      if (item.dia === 24 && (item.videoFinal || item.carta)) {
        frame.bloomFinal = { video: item.videoFinal || '', carta: item.carta || '', firma: item.firma || '' };
      }
      frame.src = item.url || 'bloom/site/index.html?mode=historia&v=23';
      el.appendChild(frame);
    },
    vale(item, el) {
      const code = `VALE-${RECIPIENT.toUpperCase()}-${String(item.dia).padStart(2, '0')}`;
      const hero = item.imagen ? `<div class="sparkle-wrap"><div class="sticker-card">${imgTag(item.imagen, item.titulo)}</div>${[0,1,2,3,4,5,6,7].map(i => `<i class="fa-solid fa-star sp sp${i}"></i>`).join('')}</div>` : '';
      el.innerHTML = `${hero}${textBlock(item.texto)}
        <div class="vale"><div class="v-tag"><i class="fa-solid fa-star"></i> VALE ESPECIAL <i class="fa-solid fa-star"></i></div>
        <div class="v-main">${esc(item.vale)}</div><span class="v-code">${code}</span></div>
        <p class="m-note">Toma captura para canjearlo ✨</p>`;
      if (item.imagen) setTimeout(stars, 350);
    },

    cancion(item, el) {
      const m = /track\/([A-Za-z0-9]+)/.exec(item.spotifyUrl || '');
      const id = m && m[1] !== 'REEMPLAZA_ID' ? m[1] : null;
      const openUrl = id ? `https://open.spotify.com/track/${id}` : `https://open.spotify.com/search/${encodeURIComponent(item.busqueda || item.titulo)}`;
      const player = id
        ? `<div class="spotify"><iframe src="https://open.spotify.com/embed/track/${id}?theme=0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" title="Spotify"></iframe></div>`
        : `<div class="sp-ph"><i class="fa-brands fa-spotify"></i> Aquí irá la canción.<br>Pega el enlace en <code>data.js</code> (spotifyUrl).</div>`;
      el.innerHTML = `${player}${textBlock(item.texto)}
        <div class="center"><a class="btn ghost" href="${openUrl}" target="_blank" rel="noopener"><i class="fa-brands fa-spotify"></i> ${id ? 'Abrir en Spotify' : 'Buscar en Spotify'}</a></div>`;
    },

    video(item, el) {
      el.innerHTML = `<div class="frame"><video src="${esc(item.video)}" controls playsinline preload="metadata" style="width:100%;max-height:60vh;border-radius:14px;display:block;background:#000"></video></div>${textBlock(item.texto)}`;
    },

    imagen(item, el) {
      el.innerHTML = `<div class="frame">${imgTag(item.imagen, item.titulo)}</div>${textBlock(item.texto)}`;
    },

    dibujo_vinilo(item, el) {
      const photos = item.fotos && item.fotos.length ? item.fotos : [{ etiqueta: '✨ El dibujo', src: item.imagen || '', pie: '' }];
      const startSec = typeof item.inicioSeg === 'number' ? item.inicioSeg : 18;
      let curIdx = 0;

      const armSvg = `<svg class="vn-arm" viewBox="0 0 32 58" aria-hidden="true">
        <circle cx="23" cy="8" r="6" fill="#D5D9E6" stroke="#5A6075" stroke-width="1.5"/>
        <path d="M23 8 L19 36 L10 49" fill="none" stroke="#E4E8F2" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="6" y="46" width="7" height="9" rx="1.8" transform="rotate(28 9 50)" fill="#F6D57A"/>
      </svg>`;

      el.innerHTML = `
        ${textBlock(item.texto)}
        <div class="vn-deck" id="vn-deck">
          <div class="vn-turntable" id="vn-disc-btn" role="button" tabindex="0" aria-label="Reproducir o pausar vinilo">
            <div class="vn-disc">
              <div class="vn-label">
                <span>${esc(item.selloDisco || 'KIARA ♥')}</span>
                <span class="vn-hole"></span>
              </div>
            </div>
            ${armSvg}
          </div>
          <div class="vn-info">
            <span class="vn-badge">♪ ${esc(item.etiquetaVinilo || 'MI CANCIÓN FAVORITA')}</span>
            <div class="vn-song">${esc(item.cancion || 'I Wanna Be Yours')}</div>
            <div class="vn-artist">${esc(item.artista || 'Arctic Monkeys')}</div>
            <div class="vn-controls">
              <button type="button" class="vn-play" id="vn-play" aria-label="Reproducir o pausar"><i class="fa-solid fa-play"></i></button>
              <div class="vn-prog-wrap">
                <div class="vn-bar" id="vn-bar"><div class="vn-fill" id="vn-fill"></div></div>
                <div class="vn-time"><span id="vn-cur">0:18</span><span id="vn-dur">3:04</span></div>
              </div>
            </div>
          </div>
        </div>

        <div class="art-tabs">
          ${photos.map((f, i) => `<button type="button" class="art-tab ${i === 0 ? 'on' : ''}" data-idx="${i}">${esc(f.etiqueta)}</button>`).join('')}
        </div>

        <div class="art-stage">
          <button type="button" class="art-img-btn" id="art-open-lb" aria-label="Ver imagen completa">
            <img id="art-img" src="${esc(photos[0].src)}" alt="${esc(photos[0].etiqueta)}">
            <span class="art-zoom-tag"><i class="fa-solid fa-expand"></i> Ver grande</span>
          </button>
        </div>
        <p class="art-cap" id="art-cap">${esc(photos[0].pie || '')}</p>

        <div class="center">
          <a class="btn" id="art-dl" href="${esc(photos[0].src)}" download="${esc(item.descargaNombre || 'dibujo-kiara.jpg')}">
            <i class="fa-solid fa-download"></i> Guardar dibujo
          </a>
        </div>

        <div class="art-lightbox" id="art-lb" hidden>
          <button type="button" class="art-lb-close" id="art-lb-close" aria-label="Cerrar vista completa"><i class="fa-solid fa-xmark"></i></button>
          <img id="art-lb-img" src="${esc(photos[0].src)}" alt="${esc(photos[0].etiqueta)}">
        </div>`;

      const deck = $('#vn-deck', el);
      const playBtn = $('#vn-play', el);
      const discBtn = $('#vn-disc-btn', el);
      const bar = $('#vn-bar', el);
      const fill = $('#vn-fill', el);
      const curEl = $('#vn-cur', el);
      const durEl = $('#vn-dur', el);
      const artImg = $('#art-img', el);
      const artCap = $('#art-cap', el);
      const lb = $('#art-lb', el);
      const lbImg = $('#art-lb-img', el);

      const fmt = s => {
        if (!isFinite(s) || s < 0) return '0:00';
        const m = Math.floor(s / 60), sec = Math.floor(s % 60);
        return `${m}:${String(sec).padStart(2, '0')}`;
      };
      curEl.textContent = fmt(startSec);

      /* Usa el audio pre-activado en el click o crea uno nuevo */
      const audio = primedAudio || new Audio(item.audio);
      primedAudio = null;
      audio.loop = true;

      let fadeTimer = null;
      function fadeInVolume() {
        clearInterval(fadeTimer);
        let v = Math.max(0.08, audio.volume || 0.08);
        audio.volume = v;
        fadeTimer = setInterval(() => {
          v = Math.min(0.88, v + 0.08);
          audio.volume = v;
          if (v >= 0.88) clearInterval(fadeTimer);
        }, 70);
      }

      function syncPlayUI() {
        const playing = !audio.paused;
        deck.classList.toggle('playing', playing);
        playBtn.innerHTML = `<i class="fa-solid ${playing ? 'fa-pause' : 'fa-play'}"></i>`;
      }

      const ensureSeek = () => {
        if (audio.duration) durEl.textContent = fmt(audio.duration);
        if (audio.currentTime < startSec - 0.5) {
          try { audio.currentTime = startSec; } catch (e) {}
        }
      };
      if (audio.readyState >= 1) ensureSeek();
      else audio.addEventListener('loadedmetadata', ensureSeek, { once: true });

      if (audio.paused) {
        const p = audio.play();
        if (p && p.then) p.then(() => { ensureSeek(); fadeInVolume(); syncPlayUI(); }).catch(syncPlayUI);
      } else {
        ensureSeek();
        fadeInVolume();
        syncPlayUI();
      }

      const onTime = () => {
        curEl.textContent = fmt(audio.currentTime);
        if (audio.duration) {
          durEl.textContent = fmt(audio.duration);
          fill.style.width = `${Math.min(100, (audio.currentTime / audio.duration) * 100)}%`;
        }
      };
      audio.addEventListener('timeupdate', onTime);
      audio.addEventListener('play', syncPlayUI);
      audio.addEventListener('pause', syncPlayUI);

      function togglePlay() {
        if (audio.paused) {
          if (audio.currentTime < 1) { try { audio.currentTime = startSec; } catch (e) {} }
          audio.volume = 0.88;
          audio.play().catch(() => {});
        } else {
          audio.pause();
        }
      }
      playBtn.addEventListener('click', togglePlay);
      discBtn.addEventListener('click', togglePlay);

      bar.addEventListener('click', e => {
        if (!audio.duration) return;
        const r = bar.getBoundingClientRect();
        const pct = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
        audio.currentTime = pct * audio.duration;
      });

      /* Selector entre el dibujo completo y el proceso en Krita */
      el.querySelectorAll('.art-tab').forEach(tab => {
        tab.addEventListener('click', () => {
          const idx = +tab.dataset.idx;
          if (idx === curIdx) return;
          curIdx = idx;
          el.querySelectorAll('.art-tab').forEach((t, k) => t.classList.toggle('on', k === idx));
          const f = photos[idx];
          artImg.style.opacity = '0.25';
          setTimeout(() => {
            artImg.src = f.src;
            artImg.alt = f.etiqueta;
            lbImg.src = f.src;
            lbImg.alt = f.etiqueta;
            artCap.textContent = f.pie || '';
            artImg.style.opacity = '1';
          }, 120);
        });
      });

      /* Vista ampliada al tocar el dibujo */
      $('#art-open-lb', el).addEventListener('click', () => { lb.hidden = false; });
      const closeLb = e => {
        if (e) e.stopPropagation();
        lb.hidden = true;
      };
      $('#art-lb-close', el).addEventListener('click', closeLb);
      lb.addEventListener('click', e => { if (e.target === lb) closeLb(e); });

      modalCleanup = () => {
        clearInterval(fadeTimer);
        audio.removeEventListener('timeupdate', onTime);
        audio.removeEventListener('play', syncPlayUI);
        audio.removeEventListener('pause', syncPlayUI);
        audio.pause();
        audio.src = '';
      };
    },

    minijuego(item, el) {
      const goal = item.meta || 7;
      let uid = 0;
      const cookieSvg = () => {
        const id = `ck${++uid}`;
        return `<svg viewBox="0 0 64 64" width="48" height="48" aria-hidden="true">
          <defs>
            <radialGradient id="${id}" cx="32%" cy="28%" r="72%">
              <stop offset="0%" stop-color="#E7AE78"/>
              <stop offset="55%" stop-color="#C88A55"/>
              <stop offset="100%" stop-color="#8B5629"/>
            </radialGradient>
          </defs>
          <circle cx="32" cy="32" r="28" fill="url(#${id})" stroke="#4D2910" stroke-width="3.6"/>
          <circle cx="19" cy="18" r="2.3" fill="#6B3D19" opacity=".65"/><circle cx="46" cy="20" r="2" fill="#6B3D19" opacity=".65"/><circle cx="48" cy="43" r="2.2" fill="#6B3D19" opacity=".65"/>
          <path d="M20 21l9 5" stroke="#331A08" stroke-width="3.6" stroke-linecap="round"/>
          <path d="M37 25h8" stroke="#331A08" stroke-width="3.4" stroke-linecap="round"/>
          <circle cx="24" cy="30" r="3.5" fill="#241105"/><circle cx="23" cy="29" r="1.1" fill="#fff"/>
          <circle cx="40" cy="30" r="3.5" fill="#241105"/><circle cx="39" cy="29" r="1.1" fill="#fff"/>
          <path d="M21 37c2 8 20 8 22 0z" fill="#682914" stroke="#331A08" stroke-width="2.5" stroke-linejoin="round"/>
          <rect x="29" y="38" width="6" height="4.5" rx="1" fill="#fff"/>
        </svg>`;
      };
      const starSvg = () => {
        const id = `st${++uid}`;
        return `<svg viewBox="0 0 64 64" width="44" height="44" aria-hidden="true">
          <defs>
            <radialGradient id="${id}" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stop-color="#FFFBE8"/>
              <stop offset="50%" stop-color="#F6D365"/>
              <stop offset="100%" stop-color="#C78D20"/>
            </radialGradient>
          </defs>
          <path d="M32 5l8 17 19 2.5-14 13 3.5 18.5L32 47l-16.5 9 3.5-18.5-14-13L24 22z" fill="url(#${id})" stroke="#fff9db" stroke-width="2.6" stroke-linejoin="round"/>
        </svg>`;
      };

      function showPrize(animate) {
        if (modalCleanup) { modalCleanup(); modalCleanup = null; }
        el.innerHTML = `<div class="mg-prize">
            <div class="mg-badge"><i class="fa-solid fa-crown"></i> ¡Premio desbloqueado! <i class="fa-solid fa-star"></i></div>
            <div class="carta mg-carta">
              <div class="mg-seal">${cookieSvg()}</div>
              <p class="mg-msg">${esc(item.carta)}</p>
              ${item.firma ? `<span class="sig">${esc(item.firma)}</span>` : ''}
            </div>
            <div class="center" style="margin-top:16px">
              <button class="btn ghost" id="mg-replay"><i class="fa-solid fa-rotate-right"></i> Jugar otra vez</button>
            </div>
          </div>`;
        $('#mg-replay', el).addEventListener('click', startGame);
        if (animate) {
          stars();
          if (hasGsap && !reduceMotion) {
            gsap.from('.mg-prize', { opacity: 0, y: 10, duration: .3, ease: 'power2.out', clearProps: 'transform' });
          }
        }
      }

      function startGame() {
        if (modalCleanup) { modalCleanup(); modalCleanup = null; }
        let score = 0, active = true, rafId = null, lastSpawn = 0;
        const items = new Set();
        el.innerHTML = `${textBlock(item.texto)}
          <div class="mg-hud">
            <span class="mg-count"><i class="fa-solid fa-cookie-bite"></i> <b id="mg-num">0</b> / ${goal}</span>
            <div class="mg-bar"><div class="mg-fill" id="mg-fill"></div></div>
          </div>
          <div class="mg-arena" id="mg-arena" aria-label="Área del minijuego"></div>`;
        const arena = $('#mg-arena', el), numEl = $('#mg-num', el), fillEl = $('#mg-fill', el);

        function spawn() {
          if (!active) return;
          const aw = arena.clientWidth || 280;
          const isStar = Math.random() < 0.25;
          const node = document.createElement('button');
          node.type = 'button';
          node.className = 'mg-item' + (isStar ? ' is-star' : '');
          node.setAttribute('aria-label', isStar ? 'Estrella mágica' : 'Galleta Shooky');
          node.innerHTML = isStar ? starSvg() : cookieSvg();
          const size = 52;
          const obj = {
            node,
            x: 12 + Math.random() * Math.max(40, aw - size - 24),
            y: -54,
            vy: 1.05 + Math.random() * 0.65,
            hit: false
          };
          node.style.transform = `translate3d(${obj.x}px, ${obj.y}px, 0)`;
          const catchIt = e => {
            e.preventDefault();
            e.stopPropagation();
            if (!active || obj.hit) return;
            obj.hit = true;
            items.delete(obj);
            score++;
            numEl.textContent = score;
            fillEl.style.width = `${Math.min(100, (score / goal) * 100)}%`;
            const pop = document.createElement('span');
            pop.className = 'mg-pop';
            pop.textContent = '+1 ✨';
            pop.style.left = `${obj.x + 10}px`;
            pop.style.top = `${Math.max(12, obj.y)}px`;
            arena.appendChild(pop);
            setTimeout(() => pop.remove(), 450);
            node.classList.add('caught');
            setTimeout(() => node.remove(), 160);
            if (score >= goal) {
              active = false;
              state.minijuego[item.dia] = true;
              save();
              setTimeout(() => showPrize(true), 240);
            }
          };
          node.addEventListener('pointerdown', catchIt);
          node.addEventListener('click', catchIt);
          arena.appendChild(node);
          items.add(obj);
        }

        function loop(ts) {
          if (!active) return;
          if (!lastSpawn || ts - lastSpawn > 650) {
            lastSpawn = ts;
            if (items.size < 5) spawn();
          }
          const ah = arena.clientHeight || 265;
          items.forEach(o => {
            o.y += o.vy;
            if (o.y > ah + 52) {
              o.node.remove();
              items.delete(o);
            } else {
              o.node.style.transform = `translate3d(${o.x}px, ${o.y}px, 0)`;
            }
          });
          rafId = requestAnimationFrame(loop);
        }

        modalCleanup = () => {
          active = false;
          if (rafId) cancelAnimationFrame(rafId);
          items.clear();
        };
        rafId = requestAnimationFrame(loop);
      }

      if (state.minijuego[item.dia]) showPrize(false);
      else startGame();
    },

    luna(item, el) {
      el.innerHTML = `<div class="moon-img">${imgTag(item.imagen, 'Fase lunar')}</div>
        <p class="m-date"><i class="fa-regular fa-moon"></i> ${esc(item.fecha)}</p>${textBlock(item.texto)}`;
    },

    esfera(item, el) {
      const wishes = item.deseos && item.deseos.length ? item.deseos : ['Que nunca dejes de brillar como mi estrella favorita ✨'];
      let muted = false, wishIdx = typeof state.esfera[item.dia] === 'number' ? state.esfera[item.dia] : -1;
      let audioCtx = null, noteTimers = [], rafOrb = null, active = true, boost = 0;

      const sceneSvg = `<svg viewBox="0 0 140 140" width="130" height="130" aria-hidden="true">
        <defs>
          <radialGradient id="omg" cx="30%" cy="28%" r="75%">
            <stop offset="0%" stop-color="#FFFDF2"/><stop offset="45%" stop-color="#FBE28A"/><stop offset="100%" stop-color="#C98E23"/>
          </radialGradient>
          <linearGradient id="otg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#7CD4A8"/><stop offset="100%" stop-color="#276955"/>
          </linearGradient>
        </defs>
        <ellipse cx="70" cy="118" rx="48" ry="10" fill="#E8EEFF" opacity=".75"/>
        <path d="M76 20a42 42 0 1 0 32 69A34 34 0 0 1 76 20z" fill="url(#omg)"/>
        <polygon points="72,56 58,82 86,82" fill="url(#otg)"/>
        <polygon points="72,46 61,67 83,67" fill="url(#otg)"/>
        <rect x="69" y="82" width="6" height="8" rx="1.5" fill="#7A4B27"/>
        <circle cx="67" cy="64" r="2" fill="#FFE794"/><circle cx="76" cy="74" r="2.2" fill="#FF9FBD"/><circle cx="65" cy="76" r="1.8" fill="#FFF"/>
        <path d="M72 37l2.5 5.5 6 .7-4.4 4 1.2 5.8-5.3-3-5.3 3 1.2-5.8-4.4-4 6-.7z" fill="#FFF3B0"/>
      </svg>`;

      const keySvg = `<svg viewBox="0 0 28 24" width="24" height="22" aria-hidden="true">
        <rect x="0" y="9.5" width="9" height="5" rx="2" fill="#D7A136"/>
        <circle cx="17" cy="12" r="8" fill="none" stroke="#F6D576" stroke-width="3.4"/>
        <circle cx="17" cy="12" r="2.2" fill="#F6D576"/>
      </svg>`;

      el.innerHTML = `<div class="orb-top">
          <button type="button" class="orb-mute" id="orb-mute"><i class="fa-solid fa-volume-high"></i> <span>Música</span></button>
        </div>
        ${textBlock(item.texto)}
        <div class="orb-stage">
          <div class="orb-wrap" id="orb-wrap" role="button" tabindex="0" aria-label="Tocar esfera lunar">
            <div class="orb-dome">
              <div class="orb-scene">${sceneSvg}</div>
              <canvas class="orb-canvas" id="orb-cv" width="204" height="204"></canvas>
              <div class="orb-shine"></div>
            </div>
            <div class="orb-base">
              <div class="orb-collar"></div>
              <div class="orb-pedestal">
                <span class="orb-plaque">${esc(item.placa || 'Kiara ★ 14 Dic')}</span>
                <div class="orb-key">${keySvg}</div>
              </div>
            </div>
          </div>
          <p class="orb-hint" id="orb-hint"><i class="fa-solid fa-hand-sparkles"></i> ${wishIdx >= 0 ? 'Toca la esfera para ver otro deseo ✨' : 'Toca la esfera para iluminar tu deseo ✨'}</p>
        </div>
        <div class="orb-wish ${wishIdx >= 0 ? '' : 'empty'}" id="orb-wish">${wishIdx >= 0 ? esc(wishes[wishIdx % wishes.length]) : 'Tu deseo aparecerá aquí cuando toques la esfera… 🌙'}</div>`;

      const wrap = $('#orb-wrap', el), wishEl = $('#orb-wish', el), hintEl = $('#orb-hint', el), muteBtn = $('#orb-mute', el);
      const ocv = $('#orb-cv', el), octx = ocv.getContext('2d');

      const flakes = Array.from({ length: 30 }, () => ({
        x: 20 + Math.random() * 164,
        y: Math.random() * 204,
        vy: 0.18 + Math.random() * 0.24,
        sway: Math.random() * 6.28,
        sz: Math.random() * 1.6 + 0.9,
        gold: Math.random() < 0.65
      }));

      function drawOrb(ts) {
        if (!active) return;
        octx.clearRect(0, 0, 204, 204);
        boost = Math.max(0, boost * 0.97);
        flakes.forEach(f => {
          f.y += f.vy + boost * 0.42;
          const px = f.x + Math.sin(ts / 1400 + f.sway) * (2.2 + boost * 3.5);
          if (f.y > 196) { f.y = 10; f.x = 20 + Math.random() * 164; }
          const dx = px - 102, dy = f.y - 102;
          if (dx * dx + dy * dy > 94 * 94) return;
          const alpha = 0.45 + 0.4 * Math.abs(Math.sin(ts / 1100 + f.sway));
          octx.fillStyle = f.gold ? `rgba(248,216,118,${alpha})` : `rgba(235,242,255,${alpha})`;
          octx.beginPath();
          octx.arc(px, f.y, f.sz, 0, 6.28);
          octx.fill();
        });
        rafOrb = requestAnimationFrame(drawOrb);
      }
      if (!reduceMotion) rafOrb = requestAnimationFrame(drawOrb);

      const MELODY = [
        [523.25, 0], [659.25, 250], [783.99, 500], [1046.5, 760],
        [880.0, 1140], [783.99, 1400], [659.25, 1700],
        [698.46, 2040], [880.0, 2300], [1046.5, 2620]
      ];
      function clearMelody() {
        noteTimers.forEach(clearTimeout);
        noteTimers = [];
      }
      function chimeNote(freq) {
        if (muted || !audioCtx) return;
        const now = audioCtx.currentTime;
        const osc1 = audioCtx.createOscillator();
        const osc2 = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(freq, now);
        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(freq * 2, now);
        const g2 = audioCtx.createGain();
        g2.gain.setValueAtTime(0.1, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.09, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.35);
        osc1.connect(gain);
        osc2.connect(g2);
        g2.connect(gain);
        gain.connect(audioCtx.destination);
        osc1.start(now); osc2.start(now);
        osc1.stop(now + 1.4); osc2.stop(now + 1.4);
      }
      function playMusicBox() {
        if (muted) return;
        try {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          if (!audioCtx) audioCtx = new AC();
          if (audioCtx.state === 'suspended') audioCtx.resume();
          clearMelody();
          MELODY.forEach(([f, delay]) => {
            noteTimers.push(setTimeout(() => chimeNote(f), delay));
          });
        } catch (e) {}
      }

      muteBtn.addEventListener('click', () => {
        muted = !muted;
        if (muted) clearMelody();
        muteBtn.innerHTML = muted
          ? '<i class="fa-solid fa-volume-xmark"></i> <span>Silencio</span>'
          : '<i class="fa-solid fa-volume-high"></i> <span>Música</span>';
      });

      function tapGlobe() {
        boost = 1.1;
        wrap.classList.add('active');
        setTimeout(() => wrap.classList.remove('active'), 1600);
        playMusicBox();
        wishIdx = (wishIdx + 1) % wishes.length;
        state.esfera[item.dia] = wishIdx;
        save();
        wishEl.classList.remove('empty');
        hintEl.innerHTML = '<i class="fa-solid fa-hand-sparkles"></i> Toca otra vez para descubrir otro deseo ✨';
        const setWish = () => { wishEl.textContent = wishes[wishIdx]; };
        if (hasGsap && !reduceMotion) {
          gsap.to(wishEl, {
            opacity: 0, duration: .15,
            onComplete: () => {
              setWish();
              gsap.to(wishEl, { opacity: 1, duration: .25 });
            }
          });
        } else setWish();
      }

      wrap.addEventListener('click', tapGlobe);
      wrap.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tapGlobe(); } });

      modalCleanup = () => {
        active = false;
        if (rafOrb) cancelAnimationFrame(rafOrb);
        clearMelody();
        if (audioCtx && audioCtx.close) { try { audioCtx.close(); } catch (e) {} audioCtx = null; }
      };
    },

    tarjetas_flip(item, el) {
      el.innerHTML = `${textBlock(item.texto)}<div class="flips">${item.tarjetas.map(t =>
        `<button class="flip"><div class="f-front"><i class="fa-solid fa-star" style="color:var(--gold)"></i><span>${esc(t.frente)}</span></div><div class="f-back">${esc(t.dorso)}</div></button>`).join('')}</div>`;
      el.querySelectorAll('.flip').forEach(f => f.addEventListener('click', () => f.classList.toggle('on')));
    },

    flor(item, el) {
      el.innerHTML = `
        <div class="fl-track" id="fl-track">
          <div class="fl-sticky" id="fl-sticky">
            <div class="fl-aura"></div>
            <div class="fl-canvas-wrap"><canvas class="fl-cv" id="fl-cv" aria-hidden="true"></canvas></div>
            <div class="fl-vignette"></div>

            <div class="fl-top">
              <span class="fl-eyebrow"><span class="fl-dot"></span> ${esc(item.etiqueta || '16 DE DICIEMBRE · PARA KIARA')}</span>
              <span class="fl-serie">${esc(item.serie || 'NOCTURNA / 016')}</span>
            </div>

            <div class="fl-copy-wrap">
              <div class="fl-copy">
                <h3 class="fl-h2">${esc(item.tituloA || 'Hasta en la noche,')} <em>${esc(item.tituloCursiva || 'tú eres luz.')}</em></h3>
                <p class="fl-sub">${esc(item.subtitulo || '')}</p>
                ${item.firma ? `<p class="fl-sig">${esc(item.firma)}</p>` : ''}
              </div>
              <div class="fl-reveal">
                <h3 class="fl-h2">${esc(item.reveladoA || 'Y entre todas las flores…')} <em>${esc(item.reveladoCursiva || 'te elegiría a ti.')}</em></h3>
                <p class="fl-sub">${esc(item.mensajeFinal || '')}</p>
                ${item.firma ? `<p class="fl-sig">${esc(item.firma)}</p>` : ''}
              </div>
            </div>

            <div class="fl-bottom">
              <div class="fl-actions">
                <button type="button" class="fl-btn-bloom" id="fl-toggle">Hacerla florecer ✧</button>
                <button type="button" class="fl-btn-pause" id="fl-pause">${reduceMotion ? 'Activar movimiento' : 'Pausar movimiento'}</button>
              </div>
              <div class="fl-bar-row">
                <button type="button" class="fl-scroll-cue" id="fl-scroll-cue">
                  <span class="fl-arrow">↓</span>
                  <span class="fl-cue-txt">
                    <b>Desliza despacito</b>
                    <small>Lo bonito también crece en la oscuridad.</small>
                  </span>
                </button>
                <div class="fl-meter">
                  <div class="fl-meter-top"><span>Floreciendo</span><b id="fl-pct">20%</b></div>
                  <div class="fl-meter-track"><div class="fl-meter-fill" id="fl-fill"></div></div>
                </div>
              </div>
            </div>
          </div>
        </div>`;

      const scroller = $('.modal-card');
      const track = $('#fl-track', el);
      const sticky = $('#fl-sticky', el);
      const cv = $('#fl-cv', el);
      const pctEl = $('#fl-pct', el);
      const fillEl = $('#fl-fill', el);
      const toggleBtn = $('#fl-toggle', el);
      const pauseBtn = $('#fl-pause', el);
      const cueBtn = $('#fl-scroll-cue', el);

      if (typeof THREE === 'undefined') return;

      let renderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
      } catch (e) { return; }

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(39, 1, 0.1, 100);
      scene.add(new THREE.AmbientLight(0x9785cc, 1.05));
      const pLight = new THREE.PointLight(0xffc98b, 2.4, 14);
      pLight.position.set(1, 3.2, 3);
      scene.add(pLight);

      const flowerRoot = new THREE.Group();
      scene.add(flowerRoot);

      /* Superficie paramétrica exacta de cada pétalo */
      function petalPoint(t, across, length, width, curl) {
        const env = Math.pow(Math.max(0, Math.sin(Math.PI * t)), 0.72);
        const x = across * width * env * (0.62 + t * 0.6);
        const z = t * length;
        const y = 0.05 + curl * Math.pow(t, 1.65) + 0.29 * across * across * env - 0.19 * Math.sin(t * Math.PI);
        return [x, y, z];
      }

      function buildPetalGeo(length, width, curl) {
        const rows = 34, cols = 18;
        const positions = [], uvs = [], indices = [];
        for (let r = 0; r <= rows; r++) {
          const t = r / rows;
          for (let c = 0; c <= cols; c++) {
            const u = c / cols;
            const across = u * 2 - 1;
            const p = petalPoint(t, across, length, width, curl);
            positions.push(p[0], p[1], p[2]);
            uvs.push(u, t);
          }
        }
        const stride = cols + 1;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const a = r * stride + c, b = a + 1, d = a + stride, e = d + 1;
            indices.push(a, d, b, b, d, e);
          }
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
        geo.setIndex(indices);
        geo.computeVertexNormals();
        return geo;
      }

      function buildVeinGeo(length, width, curl) {
        const pts = [];
        const addCurve = (steps, fn) => {
          let prev = null;
          for (let s = 0; s <= steps; s++) {
            const cur = fn(s / steps);
            if (prev) pts.push(prev[0], prev[1] + 0.008, prev[2], cur[0], cur[1] + 0.008, cur[2]);
            prev = cur;
          }
        };
        addCurve(24, s => petalPoint(s, 0, length, width, curl));
        addCurve(24, s => petalPoint(s, 0.97, length, width, curl));
        addCurve(24, s => petalPoint(s, -0.97, length, width, curl));
        [-0.52, 0.52].forEach(ac => addCurve(20, s => petalPoint(0.08 + s * 0.86, ac, length, width, curl)));
        for (let k = 1; k <= 6; k++) {
          const t0 = 0.14 + k * 0.11;
          [-1, 1].forEach(dir => {
            addCurve(10, s => petalPoint(Math.min(0.97, t0 + s * 0.17), dir * s * 0.92, length, width, curl));
          });
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
        return geo;
      }

      function buildPetalStars(length, width, curl) {
        const pts = [];
        for (let i = 0; i < 24; i++) {
          const t = 0.12 + Math.random() * 0.8;
          const ac = (Math.random() * 2 - 1) * 0.85;
          const p = petalPoint(t, ac, length, width, curl);
          pts.push(p[0], p[1] + 0.018, p[2]);
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
        return geo;
      }

      /* Textura radial suave para destellos y halo central */
      const glowCv = document.createElement('canvas');
      glowCv.width = 64; glowCv.height = 64;
      const gctx = glowCv.getContext('2d');
      const grd = gctx.createRadialGradient(32, 32, 0, 32, 32, 31);
      grd.addColorStop(0, 'rgba(255,250,235,1)');
      grd.addColorStop(0.35, 'rgba(235,215,255,.55)');
      grd.addColorStop(1, 'rgba(180,150,255,0)');
      gctx.fillStyle = grd;
      gctx.fillRect(0, 0, 64, 64);
      const glowTex = new THREE.CanvasTexture(glowCv);

      const VERT = `
        varying vec2 vUv;
        varying vec3 vNormalW;
        varying vec3 vWorldPos;
        void main() {
          vUv = uv;
          vNormalW = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `;
      const FRAG = `
        precision highp float;
        uniform float uTime;
        uniform float uHue;
        uniform float uPulse;
        uniform float uBloom;
        varying vec2 vUv;
        varying vec3 vNormalW;
        varying vec3 vWorldPos;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
        }

        void main() {
          vec3 n = normalize(vNormalW);
          if (!gl_FrontFacing) n = -n;
          vec3 eye = normalize(cameraPosition - vWorldPos);

          float mixT = clamp(vUv.x * 0.4 + uHue + sin(vUv.y * 7.0) * 0.14, 0.0, 1.0);
          vec3 col = mix(vec3(0.13, 0.26, 0.74), vec3(0.44, 0.18, 0.62), mixT);

          float fresnel = pow(1.0 - abs(dot(n, eye)), 2.15);
          float edge = pow(abs(vUv.x * 2.0 - 1.0), 6.8);
          float tip = smoothstep(0.8, 1.0, vUv.y);
          float coreGlow = pow(1.0 - smoothstep(0.0, 0.62, vUv.y), 1.8) * (0.18 + uBloom * 0.25);

          vec3 h1 = normalize(normalize(vec3(0.3, 0.85, 0.45)) + eye);
          float spec1 = pow(max(dot(n, h1), 0.0), 35.0);
          vec3 h2 = normalize(normalize(vec3(-0.25, 0.65, -0.3)) + eye);
          float spec2 = pow(max(dot(n, h2), 0.0), 50.0);

          float wave = 0.5 + 0.5 * sin(vUv.y * 31.0 + sin(vUv.x * 23.0) * 2.0 + uTime * 0.35);

          col += vec3(0.30, 0.45, 0.92) * (fresnel * 1.1 + edge * 0.45 + tip * 0.2);
          col += vec3(0.62, 0.78, 0.98) * spec1 * 0.78;
          col += vec3(0.95, 0.48, 0.26) * spec2 * 0.55;
          col += vec3(0.85, 0.76, 0.96) * coreGlow;
          col += vec3(0.14, 0.10, 0.24) * wave * 0.14;

          if (hash(floor(vUv * vec2(76.0, 142.0))) > 0.989) {
            col += vec3(0.95, 0.66, 0.34) * 0.55;
          }
          col += uPulse * vec3(0.22, 0.14, 0.34);

          float alpha = clamp(0.20 + fresnel * 0.44 + edge * 0.20 + spec1 * 0.14, 0.18, 0.80);
          gl_FragColor = vec4(col, alpha);
        }
      `;

      const RINGS = [
        { count: 9, length: 2.72, width: 0.94, curl: 0.61, y: 0.02, angle: 0.05, yaw: 0 },
        { count: 7, length: 2.13, width: 0.78, curl: 0.81, y: 0.12, angle: -0.16, yaw: 0.35 },
        { count: 5, length: 1.39, width: 0.56, curl: 0.89, y: 0.22, angle: -0.35, yaw: 0.12 }
      ];

      const disposables = [glowTex];
      const petals = [];
      const veinMats = [];

      const speckMat = new THREE.PointsMaterial({
        size: 0.05, map: glowTex, color: 0xffcb8c, transparent: true, opacity: 0.58,
        depthWrite: false, blending: THREE.AdditiveBlending
      });
      disposables.push(speckMat);

      RINGS.forEach((ring, rIdx) => {
        const pGeo = buildPetalGeo(ring.length, ring.width, ring.curl);
        const vGeo = buildVeinGeo(ring.length, ring.width, ring.curl);
        const sGeo = buildPetalStars(ring.length, ring.width, ring.curl);
        const vMat = new THREE.LineBasicMaterial({
          color: rIdx === 1 ? 0x9aa4f8 : 0xa8bcff,
          transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending
        });
        veinMats.push(vMat);
        disposables.push(pGeo, vGeo, sGeo, vMat);

        for (let i = 0; i < ring.count; i++) {
          const yawGroup = new THREE.Group();
          yawGroup.rotation.y = ring.yaw + (i / ring.count) * Math.PI * 2;
          yawGroup.position.y = ring.y;

          const tiltGroup = new THREE.Group();
          const sMat = new THREE.ShaderMaterial({
            vertexShader: VERT,
            fragmentShader: FRAG,
            transparent: true,
            side: THREE.DoubleSide,
            depthWrite: false,
            uniforms: {
              uTime: { value: 0 },
              uHue: { value: rIdx * 0.13 + (i % 3) * 0.08 },
              uPulse: { value: 0 },
              uBloom: { value: 0.2 }
            }
          });
          disposables.push(sMat);

          const mesh = new THREE.Mesh(pGeo, sMat);
          mesh.renderOrder = 2;
          const veins = new THREE.LineSegments(vGeo, vMat);
          veins.renderOrder = 3;
          const specks = new THREE.Points(sGeo, speckMat);
          specks.renderOrder = 3;

          tiltGroup.add(mesh, veins, specks);
          yawGroup.add(tiltGroup);
          flowerRoot.add(yawGroup);

          petals.push({
            group: tiltGroup,
            mat: sMat,
            closed: -0.73 + rIdx * -0.11,
            open: ring.angle,
            idx: i + rIdx * 10
          });
        }
      });

      /* Núcleo dorado en espiral Phyllotaxis (125 semillas + 32 estambres + halo luminoso) */
      const coreGroup = new THREE.Group();
      flowerRoot.add(coreGroup);

      const seedGeo = new THREE.SphereGeometry(0.052, 8, 6);
      const seedMat = new THREE.MeshBasicMaterial({ color: 0xffe0a3 });
      const seeds = new THREE.InstancedMesh(seedGeo, seedMat, 125);
      const dummy = new THREE.Object3D();
      for (let i = 0; i < 125; i++) {
        const a = i * 2.399963;
        const r = Math.sqrt(i / 125) * 0.52;
        const y = 0.29 + Math.sqrt(Math.max(0, 0.3 - r * r)) * 0.65;
        dummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
        dummy.scale.setScalar(0.7 + (i % 5) * 0.13);
        dummy.updateMatrix();
        seeds.setMatrixAt(i, dummy.matrix);
      }
      seeds.instanceMatrix.needsUpdate = true;
      coreGroup.add(seeds);

      const stPositions = [];
      const beadGeo = new THREE.SphereGeometry(0.032, 6, 4);
      const beads = new THREE.InstancedMesh(beadGeo, seedMat, 32);
      for (let i = 0; i < 32; i++) {
        const a = (i / 32) * Math.PI * 2 + (i % 2) * 0.08;
        const r0 = 0.44, r1 = 0.68;
        const y0 = 0.35, y1 = 0.74 + (i % 3) * 0.08;
        stPositions.push(Math.cos(a) * r0, y0, Math.sin(a) * r0, Math.cos(a) * r1, y1, Math.sin(a) * r1);
        dummy.position.set(Math.cos(a) * r1, y1, Math.sin(a) * r1);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        beads.setMatrixAt(i, dummy.matrix);
      }
      beads.instanceMatrix.needsUpdate = true;
      const stGeo = new THREE.BufferGeometry();
      stGeo.setAttribute('position', new THREE.Float32BufferAttribute(stPositions, 3));
      const stMat = new THREE.LineBasicMaterial({ color: 0xebd0a7, transparent: true, opacity: 0.68 });
      coreGroup.add(new THREE.LineSegments(stGeo, stMat), beads);

      const coreSpriteMat = new THREE.SpriteMaterial({
        map: glowTex, color: 0xffcf88, transparent: true, opacity: 0.18,
        depthWrite: false, blending: THREE.AdditiveBlending
      });
      const coreSprite = new THREE.Sprite(coreSpriteMat);
      coreSprite.position.set(0, 0.52, 0);
      coreSprite.scale.set(1.7, 1.3, 1);
      coreGroup.add(coreSprite);
      disposables.push(seedGeo, seedMat, beadGeo, stGeo, stMat, coreSpriteMat);

      /* Polvo estelar flotando alrededor de la flor */
      const dustCount = 130;
      const dustPos = new Float32Array(dustCount * 3);
      for (let i = 0; i < dustCount; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = 2 + Math.random() * 3.8;
        dustPos[i * 3] = Math.cos(a) * r;
        dustPos[i * 3 + 1] = -1.6 + Math.random() * 4.2;
        dustPos[i * 3 + 2] = Math.sin(a) * r;
      }
      const dustGeo = new THREE.BufferGeometry();
      dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
      const dustMat = new THREE.PointsMaterial({
        size: 0.09, map: glowTex, color: 0xcab6ff, transparent: true, opacity: 0.62,
        depthWrite: false, blending: THREE.AdditiveBlending
      });
      const dustPoints = new THREE.Points(dustGeo, dustMat);
      scene.add(dustPoints);
      disposables.push(dustGeo, dustMat);

      /* Lógica de Scroll-to-Bloom (20% -> 100%) + Botones */
      let amount = 0.2, target = 0.2, manual = null, pulse = 0;
      let paused = reduceMotion, active = true, rafFl = null, time = 0, lastTs = 0;
      let autoScrolling = false, autoScrollT = null;

      function syncCamera() {
        const w = sticky.clientWidth || window.innerWidth;
        const h = sticky.clientHeight || window.innerHeight;
        const aspect = w / Math.max(1, h);
        const mobile = w < 768;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.35 : 1.65));
        renderer.setSize(w, h);
        camera.aspect = aspect;
        camera.updateProjectionMatrix();
        if (mobile) {
          camera.position.set(0, 5.3, Math.max(11.6, 8.8 / aspect));
          camera.lookAt(0, 0.48, 0);
          flowerRoot.position.set(0, 0, 0);
        } else {
          camera.position.set(0, 4.3, 9.8);
          camera.lookAt(0, 0.55, 0);
          flowerRoot.position.set(1.55, 0.05, 0);
        }
      }

      function getMaxScroll() {
        return Math.max(1, track.offsetHeight - scroller.clientHeight);
      }

      function updateTargetFromScroll() {
        const prog = Math.min(1, Math.max(0, scroller.scrollTop / getMaxScroll()));
        if (!autoScrolling) manual = null;
        if (manual === null) target = 0.2 + prog * 0.8;
      }

      function updateHUD(val) {
        const pct = Math.round(val * 100);
        pctEl.textContent = `${pct}%`;
        fillEl.style.width = `${pct}%`;
        toggleBtn.textContent = target > 0.92 ? 'Cerrar un poco ✧' : 'Hacerla florecer ✧';
        sticky.classList.toggle('bloomed', val > 0.8);
      }

      const onScroll = () => {
        updateTargetFromScroll();
        updateHUD(amount);
        if (paused) renderOnce();
      };
      scroller.addEventListener('scroll', onScroll, { passive: true });

      toggleBtn.addEventListener('click', () => {
        const openNow = !(target > 0.92);
        manual = openNow ? 1 : 0.2;
        target = manual;
        pulse = 1;
        autoScrolling = true;
        clearTimeout(autoScrollT);
        scroller.scrollTo({ top: openNow ? getMaxScroll() : 0, behavior: 'smooth' });
        autoScrollT = setTimeout(() => { autoScrolling = false; }, 750);
        updateHUD(target);
        if (paused) { amount = target; renderOnce(); }
      });

      cueBtn.addEventListener('click', () => {
        manual = null;
        pulse = 0.8;
        scroller.scrollTo({ top: getMaxScroll(), behavior: 'smooth' });
      });

      pauseBtn.addEventListener('click', () => {
        paused = !paused;
        pauseBtn.textContent = paused ? 'Activar movimiento' : 'Pausar movimiento';
        if (!paused && !rafFl) { lastTs = 0; rafFl = requestAnimationFrame(animate); }
      });

      function applyFlowerState(dt) {
        if (!paused) {
          time += dt;
          amount += (target - amount) * (1 - Math.exp(-dt * 5));
        } else {
          amount = target;
        }
        pulse = Math.max(0, pulse - dt * 0.65);

        const vOp = 0.13 + amount * 0.09 + pulse * 0.09;
        veinMats.forEach(m => { m.opacity = vOp; });
        coreSpriteMat.opacity = 0.12 + amount * 0.16 + pulse * 0.12;

        for (let i = 0; i < petals.length; i++) {
          const p = petals[i];
          const breath = paused ? 0 : Math.sin(time * 0.7 + p.idx) * 0.012;
          p.group.rotation.x = p.closed + (p.open - p.closed) * amount + breath;
          p.mat.uniforms.uTime.value = time;
          p.mat.uniforms.uPulse.value = pulse;
          p.mat.uniforms.uBloom.value = amount;
        }

        const idleYaw = paused ? 0 : time * 0.055;
        flowerRoot.rotation.y = -0.25 + amount * 0.75 + idleYaw;
        flowerRoot.rotation.z = -0.14 + (amount - 0.2) * 0.1;
        if (!paused) {
          coreGroup.rotation.y = time * 0.035;
          dustPoints.rotation.y = time * 0.012;
        }
        updateHUD(amount);
      }

      function renderOnce() {
        applyFlowerState(0.016);
        renderer.render(scene, camera);
      }

      let firstFrame = true;
      function animate(ts) {
        rafFl = null;
        if (!active) return;
        const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
        lastTs = ts;
        applyFlowerState(dt);
        renderer.render(scene, camera);
        if (firstFrame) {
          firstFrame = false;
          cv.classList.add('ready');
        }
        if (!paused || Math.abs(target - amount) > 0.002 || pulse > 0.01) {
          rafFl = requestAnimationFrame(animate);
        }
      }

      const onResize = () => { syncCamera(); renderOnce(); };
      window.addEventListener('resize', onResize);

      syncCamera();
      renderOnce();
      cv.classList.add('ready');
      if (!paused) rafFl = requestAnimationFrame(animate);

      modalCleanup = () => {
        active = false;
        if (rafFl) cancelAnimationFrame(rafFl);
        clearTimeout(autoScrollT);
        scroller.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onResize);
        disposables.forEach(d => { if (d && d.dispose) d.dispose(); });
        renderer.dispose();
      };
    },

    estrella(item, el) {
      el.innerHTML = `<div class="frame star-frame">${imgTag(item.imagen, item.titulo)}</div>
        <p class="star-quote">${esc(item.texto)}</p>`;
    },

    frasco(item, el) {
      const list = item.promesas && item.promesas.length ? item.promesas : ['Prometo seguir haciéndote sonreír siempre ✨'];
      const saved = state.frasco[item.dia] || { idx: -1, seen: [] };
      let idx = typeof saved.idx === 'number' ? saved.idx : -1;
      const seen = new Set(Array.isArray(saved.seen) ? saved.seen : []);
      if (idx >= list.length) idx = -1;

      const starColors = ['#F8DC82', '#FCEBC0', '#F4C58D', '#E8B8C8', '#FFE89E', '#F3D27A'];
      const innerStars = [
        { x: 52, y: 158, r: -14, s: 1.05 }, { x: 86, y: 162, r: 18, s: 1.1 }, { x: 120, y: 157, r: -8, s: 1.0 },
        { x: 64, y: 138, r: 22, s: 0.96 }, { x: 102, y: 136, r: -20, s: 1.02 }, { x: 130, y: 140, r: 12, s: 0.9 },
        { x: 50, y: 118, r: 10, s: 0.88 }, { x: 84, y: 116, r: -16, s: 0.95 }, { x: 116, y: 114, r: 25, s: 0.86 },
        { x: 70, y: 98, r: -12, s: 0.82 }, { x: 104, y: 96, r: 14, s: 0.84 }
      ].map((p, k) => `
        <g class="fj-star" data-k="${k}" transform="translate(${p.x} ${p.y}) rotate(${p.r}) scale(${p.s})">
          <path d="M0,-12 L3.4,-3.8 L12,-3 L5.4,2.8 L7.4,11.2 L0,6.6 L-7.4,11.2 L-5.4,2.8 L-12,-3 L-3.4,-3.8 Z"
                fill="${starColors[k % starColors.length]}" stroke="#8C6220" stroke-width="0.9" stroke-linejoin="round"/>
        </g>`).join('');

      const jarSvg = `<svg class="fj-svg" viewBox="0 0 180 205" width="176" height="200" aria-hidden="true">
        <defs>
          <linearGradient id="fjGlass" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="rgba(255,255,255,0.28)"/>
            <stop offset="22%" stop-color="rgba(200,220,255,0.08)"/>
            <stop offset="78%" stop-color="rgba(180,205,255,0.06)"/>
            <stop offset="100%" stop-color="rgba(255,255,255,0.24)"/>
          </linearGradient>
          <linearGradient id="fjCork" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#D7A772"/>
            <stop offset="100%" stop-color="#9A6B3E"/>
          </linearGradient>
          <radialGradient id="fjGlow" cx="50%" cy="68%" r="48%">
            <stop offset="0%" stop-color="rgba(250,214,115,0.42)"/>
            <stop offset="100%" stop-color="rgba(250,214,115,0)"/>
          </radialGradient>
        </defs>
        <!-- Resplandor cálido interior -->
        <ellipse cx="90" cy="136" rx="58" ry="52" fill="url(#fjGlow)"/>
        <!-- Corcho -->
        <g class="fj-cork">
          <rect x="61" y="18" width="58" height="24" rx="6" fill="url(#fjCork)" stroke="#6B4625" stroke-width="1.5"/>
          <ellipse cx="90" cy="20" rx="28" ry="4" fill="rgba(255,235,205,0.35)"/>
        </g>
        <!-- Cuello del frasco -->
        <rect x="54" y="39" width="72" height="14" rx="7" fill="rgba(220,235,255,0.22)" stroke="rgba(255,255,255,0.58)" stroke-width="1.6"/>
        <!-- Cuerpo del frasco -->
        <path d="M56 52 C42 62 32 76 32 98 L32 162 C32 180 46 190 66 190 L114 190 C134 190 148 180 148 162 L148 98 C148 76 138 62 124 52 Z"
              fill="url(#fjGlass)" stroke="rgba(255,255,255,0.62)" stroke-width="1.8"/>
        <!-- Estrellitas de papel dentro -->
        <g class="fj-stars">${innerStars}</g>
        <!-- Reflejo de vidrio -->
        <path d="M44 92 C44 78 52 68 62 61" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="4" stroke-linecap="round"/>
        <line x1="44" y1="106" x2="44" y2="152" stroke="rgba(255,255,255,0.32)" stroke-width="3.5" stroke-linecap="round"/>
        <!-- Cordón y etiqueta -->
        <path d="M52 54 Q90 63 128 54" fill="none" stroke="#E0B67E" stroke-width="2.6" stroke-linecap="round"/>
        <g transform="translate(122 57) rotate(10)">
          <line x1="0" y1="0" x2="0" y2="11" stroke="#E0B67E" stroke-width="1.6"/>
          <rect x="-24" y="10" width="48" height="20" rx="5" fill="#FBF2DA" stroke="#C79F5B" stroke-width="1.2"/>
          <text x="0" y="23" text-anchor="middle" font-size="7.2" font-weight="700" fill="#5A3C12" font-family="Quicksand, sans-serif">${esc(item.etiqueta || '20 Dic')}</text>
        </g>
        <!-- Estrella saliendo al tocar -->
        <g class="fj-pop-star" transform="translate(90 50) scale(0)">
          <path d="M0,-14 L4,-4.4 L14,-3.4 L6.4,3.2 L8.6,13 L0,7.6 L-8.6,13 L-6.4,3.2 L-14,-3.4 L-4,-4.4 Z"
                fill="#FFE99E" stroke="#B88628" stroke-width="1.1" stroke-linejoin="round"/>
        </g>
      </svg>`;

      const renderStatus = () => {
        const count = seen.size;
        return count >= list.length
          ? `¡Descubriste las ${list.length} promesas! ✨`
          : `${count} / ${list.length} promesas descubiertas`;
      };

      el.innerHTML = `
        ${textBlock(item.texto)}
        <div class="fj-stage">
          <button type="button" class="fj-btn" id="fj-btn" aria-label="Sacar una promesa del frasco">
            ${jarSvg}
          </button>
          <p class="fj-hint" id="fj-hint">${idx >= 0 ? 'Toca el frasco para sacar otra promesa ✨' : 'Toca el frasco para sacar una estrellita ✨'}</p>
          <div class="fj-count" id="fj-count">${renderStatus()}</div>
        </div>
        <div class="fj-note ${idx >= 0 ? '' : 'empty'}" id="fj-note">
          ${idx >= 0
            ? `<div class="fj-note-tag">Promesa ${idx + 1} de ${list.length} ✨</div><p class="fj-note-txt">${esc(list[idx])}</p>`
            : 'Tu primera promesa saldrá en cuanto toques el frasco… 💛'}
        </div>`;

      const jarBtn = $('#fj-btn', el);
      const noteEl = $('#fj-note', el);
      const hintEl = $('#fj-hint', el);
      const countEl = $('#fj-count', el);
      const cork = el.querySelector('.fj-cork');
      const popStar = el.querySelector('.fj-pop-star');
      let busy = false;

      jarBtn.addEventListener('click', () => {
        if (busy) return;
        busy = true;
        idx = (idx + 1) % list.length;
        seen.add(idx);
        state.frasco[item.dia] = { idx, seen: Array.from(seen) };
        save();

        if (hasGsap && !reduceMotion) {
          gsap.timeline({ onComplete: () => { busy = false; } })
            .to(cork, { y: -12, duration: .2, ease: 'power2.out' })
            .fromTo(popStar,
              { attr: { transform: 'translate(90 54) scale(0.3)' }, opacity: 1 },
              { attr: { transform: 'translate(90 4) scale(1.15)' }, opacity: 0, duration: .55, ease: 'power2.out' },
              0.08
            )
            .to(cork, { y: 0, duration: .28, ease: 'bounce.out' }, 0.35);
        } else {
          busy = false;
        }

        const updateNote = () => {
          noteEl.classList.remove('empty');
          noteEl.innerHTML = `<div class="fj-note-tag">Promesa ${idx + 1} de ${list.length} ✨</div><p class="fj-note-txt">${esc(list[idx])}</p>`;
          hintEl.textContent = 'Toca el frasco para sacar otra promesa ✨';
          countEl.textContent = renderStatus();
        };
        if (hasGsap && !reduceMotion) {
          gsap.to(noteEl, {
            opacity: 0, duration: .14,
            onComplete: () => {
              updateNote();
              gsap.to(noteEl, { opacity: 1, duration: .24 });
            }
          });
        } else {
          updateNote();
        }
        if (seen.size === list.length) stars();
      });
    },

    polaroid(item, el) {
      renderPolaroid(item, el);
    },

    constelacion(item, el) {
      const cfg = item.constelacion || {};
      const starPositions = cfg.estrellas || [
        { x: 38, y: 55 }, { x: 76, y: 79 }, { x: 116, y: 103 },
        { x: 160, y: 116 }, { x: 226, y: 73 }, { x: 224, y: 163 }, { x: 162, y: 158 }
      ];
      const N = starPositions.length;
      const order = cfg.orden || Array.from({ length: N }, (_, i) => i).concat(0);
      const star = item.estrella;

      const pts = starPositions.map((p, idx) => ({ ...p, idx }));
      let currentStep = -1; // índice de la última estrella tocada; -1 antes de empezar
      let completed = false;
      let lines = []; // {from, to, progress}
      let activeLine = null;
      let rafId = null;
      let revealTimer = null;
      let audioCtx = null;

      // Sonido "ding" suave
      function playDing(freq = 880) {
        if (reduceMotion) return;
        try {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          if (!audioCtx) audioCtx = new AC();
          if (audioCtx.state === 'suspended') audioCtx.resume();
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
          gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.12, audioCtx.currentTime + 0.01);
          gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.35);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start();
          osc.stop(audioCtx.currentTime + 0.4);
        } catch (e) {}
      }

      // Dibujar en canvas
      const canvas = document.createElement('canvas');
      canvas.width = 300; canvas.height = 300;
      canvas.className = 'constelacion-canvas';
      const ctx = canvas.getContext('2d');
      let spotifyController = null;
      let autoplayRequested = false;
      let spotifyApiFailed = false;
      let revealShown = false;
      let playerActive = true;
      const playerWrap = document.createElement('div');
      playerWrap.className = 'spotify constelacion-player-preload';
      playerWrap.setAttribute('aria-hidden', 'true');
      const playerMount = document.createElement('div');
      playerMount.id = `constelacion-player-${item.dia}`;
      playerWrap.appendChild(playerMount);

      function requestSongPlayback() {
        autoplayRequested = true;
        if (spotifyController) {
          try { spotifyController.play(); } catch (e) {}
        }
      }

      function showSpotifyFallback() {
        if (!spotifyApiFailed || !revealShown || playerWrap.querySelector('iframe')) return;
        const iframe = document.createElement('iframe');
        iframe.src = `https://open.spotify.com/embed/track/${encodeURIComponent(star.spotifyId)}?theme=0`;
        iframe.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
        iframe.loading = 'lazy';
        iframe.title = `Spotify: ${star.titulo}`;
        playerWrap.replaceChildren(iframe);
      }

      function prepareSpotifyPlayer() {
        getSpotifyIframeApi().then(api => {
          if (!api || !playerActive || !playerMount.isConnected) {
            spotifyApiFailed = true;
            showSpotifyFallback();
            return;
          }
          try {
            api.createController(playerMount, {
              uri: `spotify:track:${star.spotifyId}`,
              width: '100%',
              height: '152'
            }, controller => {
              if (!playerActive) { try { controller.destroy(); } catch (e) {} return; }
              spotifyController = controller;
              controller.addListener('ready', () => {
                if (autoplayRequested) requestSongPlayback();
              });
              if (autoplayRequested) requestSongPlayback();
            });
          } catch (e) {
            spotifyApiFailed = true;
            showSpotifyFallback();
          }
        }).catch(() => {
          spotifyApiFailed = true;
          showSpotifyFallback();
        });
      }

      function draw() {
        ctx.clearRect(0, 0, 300, 300);

        // Polvo de estrellas tenue alrededor de la figura.
        for (let i = 0; i < 28; i++) {
          const x = (i * 83 + 19) % 300;
          const y = (i * 137 + 41) % 300;
          const size = i % 5 === 0 ? 2 : 1.2;
          ctx.fillStyle = i % 3 === 0 ? 'rgba(196,235,255,.7)' : 'rgba(255,239,196,.48)';
          ctx.beginPath();
          ctx.arc(x, y, size, 0, Math.PI * 2);
          ctx.fill();
        }

        // Guía tenue de la Osa Mayor detrás de los tramos que ya conectó.
        ctx.beginPath();
        for (let i = 0; i < order.length - 1; i++) {
          const from = pts[order[i]], to = pts[order[i + 1]];
          ctx.moveTo(from.x, from.y);
          ctx.lineTo(to.x, to.y);
        }
        ctx.setLineDash([3, 7]);
        ctx.strokeStyle = 'rgba(183,220,255,.2)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.setLineDash([]);

        // Líneas completadas
        ctx.lineWidth = 3.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        lines.forEach(l => {
          const gradient = ctx.createLinearGradient(l.from.x, l.from.y, l.to.x, l.to.y);
          gradient.addColorStop(0, '#B5F1FF');
          gradient.addColorStop(.55, '#F5F2FF');
          gradient.addColorStop(1, '#C6B8FF');
          ctx.strokeStyle = gradient;
          ctx.globalAlpha = .96;
          ctx.shadowColor = 'rgba(139,211,255,.85)';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.moveTo(l.from.x, l.from.y);
          ctx.lineTo(l.to.x, l.to.y);
          ctx.stroke();
        });
        ctx.shadowBlur = 0;

        // Línea en progreso (animando)
        if (activeLine && !completed) {
          const from = activeLine.from;
          const to = activeLine.to;
          const prog = lineProgress; // 0..1
          const glow = ctx.createLinearGradient(from.x, from.y, to.x, to.y);
          glow.addColorStop(0, '#FFF4C9');
          glow.addColorStop(1, '#8BE4FF');
          ctx.strokeStyle = glow;
          ctx.globalAlpha = .95;
          ctx.shadowColor = 'rgba(156,226,255,.9)';
          ctx.shadowBlur = 12;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(from.x, from.y);
          ctx.lineTo(from.x + (to.x - from.x) * prog, from.y + (to.y - from.y) * prog);
          ctx.stroke();
          ctx.shadowBlur = 0;
        }

        // Estrellas de cristal numeradas.
        pts.forEach((p, i) => {
          const isNext = !completed && currentStep < N && i === order[currentStep + 1];
          const isConnected = lines.some(l => l.from.idx === i || l.to.idx === i);
          const isSelected = currentStep >= 0 && order[currentStep] === i;
          const r = isNext ? 15 : (isConnected || isSelected ? 13 : 11.5);

          // Halo frío y suave sobre el siguiente punto.
          if (isNext) {
            const halo = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 27);
            halo.addColorStop(0, 'rgba(194,240,255,.5)');
            halo.addColorStop(1, 'rgba(194,240,255,0)');
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 27, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.shadowColor = isNext ? 'rgba(139,223,255,.95)' : 'rgba(188,206,255,.55)';
          ctx.shadowBlur = isNext ? 16 : 8;
          const grad = ctx.createLinearGradient(-r, -r, r, r);
          grad.addColorStop(0, '#FFFFFF');
          grad.addColorStop(.35, '#C8F2FF');
          grad.addColorStop(.7, '#D7CCFF');
          grad.addColorStop(1, '#8EB8EE');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(0, -r);
          ctx.lineTo(r * .34, -r * .34);
          ctx.lineTo(r, 0);
          ctx.lineTo(r * .34, r * .34);
          ctx.lineTo(0, r);
          ctx.lineTo(-r * .34, r * .34);
          ctx.lineTo(-r, 0);
          ctx.lineTo(-r * .34, -r * .34);
          ctx.closePath();
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.strokeStyle = 'rgba(255,255,255,.92)';
          ctx.lineWidth = 1.4;
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(0, -r);
          ctx.lineTo(0, r);
          ctx.moveTo(-r, 0);
          ctx.lineTo(r, 0);
          ctx.moveTo(-r * .34, -r * .34);
          ctx.lineTo(r * .34, r * .34);
          ctx.moveTo(r * .34, -r * .34);
          ctx.lineTo(-r * .34, r * .34);
          ctx.strokeStyle = 'rgba(255,255,255,.48)';
          ctx.lineWidth = .8;
          ctx.stroke();

          // Número
          ctx.fillStyle = '#18254A';
          ctx.font = '700 10px Quicksand, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const num = i + 1;
          ctx.fillText(String(num), 0, 1);
          ctx.restore();

          if (p.nombre) {
            ctx.save();
            ctx.fillStyle = 'rgba(220,238,255,.8)';
            ctx.font = '9px Quicksand, sans-serif';
            ctx.textBaseline = 'middle';
            ctx.textAlign = p.x > 200 ? 'right' : 'left';
            ctx.fillText(p.nombre, p.x + (p.x > 200 ? -15 : 15), p.y + 14);
            ctx.restore();
          }
        });

        ctx.globalAlpha = 1;
      }

      let lineProgress = 0;
      let animatingLine = false;
      function animateLine() {
        animatingLine = true;
        const start = performance.now();
        const dur = 450;
        function frame(now) {
          const t = Math.min(1, (now - start) / dur);
          lineProgress = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; // easeInOutQuad
          draw();
          if (t < 1) rafId = requestAnimationFrame(frame);
          else {
            animatingLine = false;
            lineProgress = 0;
            completeStep();
          }
        }
        rafId = requestAnimationFrame(frame);
      }

      function completeStep() {
        lines.push({ from: activeLine.from, to: activeLine.to, progress: 1 });
        activeLine = null;
        currentStep++;
        playDing(660 + currentStep * 60);

        if (currentStep >= N) {
          // Deja la constelación completa a la vista cinco segundos.
          completed = true;
          hint.innerHTML = '<i class="fa-solid fa-sparkles"></i> ¡Osa Mayor completa! Mira cómo brillan sus estrellas ✨';
          draw();
          revealTimer = setTimeout(() => showReveal(), 5000);
        } else {
          // Espera a que la persona toque la siguiente estrella.
          draw();
        }
      }

      function showReveal() {
        revealShown = true;
        triggerCelebration();
        el.innerHTML = `
          <div class="constelacion-wrap">
            <div class="constelacion-reveal">
              <div class="polaroid">${imgTag(item.imagen, item.titulo)}<p>${esc(item.pie)}</p></div>
              <div class="constelacion-player-target"></div>
              <p class="m-note"><i class="fa-solid fa-star"></i> Tu constelación brilló. Ahora suena nuestra canción. <i class="fa-solid fa-star"></i></p>
            </div>
          </div>`;
        const playerTarget = $('.constelacion-player-target', el);
        playerWrap.classList.remove('constelacion-player-preload');
        playerWrap.setAttribute('aria-hidden', 'false');
        playerTarget.appendChild(playerWrap);
        showSpotifyFallback();
        const im = el.querySelector('.polaroid img'); if (im) im.style.aspectRatio = item.proporcion || '9/16';
      }

      // Hit test - radio 30px
      const HIT_R = 30;
      function getPointAt(x, y) {
        for (let i = 0; i < pts.length; i++) {
          const p = pts[i];
          const dx = x - p.x, dy = y - p.y;
          if (dx * dx + dy * dy < HIT_R * HIT_R) return i;
        }
        return -1;
      }

      function handleTap(clientX, clientY) {
        if (completed || animatingLine) return;
        const rect = canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        // Convierte coordenadas de pantalla al espacio interno 300x300 del canvas.
        const x = (clientX - rect.left) * (canvas.width / rect.width);
        const y = (clientY - rect.top) * (canvas.height / rect.height);
        const hit = getPointAt(x, y);
        const expected = order[currentStep + 1];
        if (hit === expected) {
          if (currentStep < 0) {
            // El primer toque selecciona la estrella inicial.
            currentStep = 0;
            playDing(720);
            draw();
          } else {
            // La última pulsación es un gesto del usuario: iniciar aquí permite
            // al navegador autorizar el audio cuando termine de trazarse la línea.
            if (currentStep === N - 1) requestSongPlayback();
            activeLine = { from: pts[order[currentStep]], to: pts[expected] };
            animateLine();
          }
        } else if (hit >= 0) {
          // Error: shake canvas
          canvas.style.animation = 'shake .3s ease';
          setTimeout(() => canvas.style.animation = '', 300);
          playDing(220);
        }
      }

      // Pointerdown sirve para mouse, lápiz y pantalla táctil con la misma coordenada.
      canvas.addEventListener('pointerdown', e => {
        if (e.button !== 0 || e.isPrimary === false) return;
        e.preventDefault();
        handleTap(e.clientX, e.clientY);
      });

      // Debug visual: dibuja círculos de hit-test
      if (false) { // cámbialo a true para ver zonas de toque
        const debugCanvas = document.createElement('canvas');
        debugCanvas.width = 300; debugCanvas.height = 300;
        debugCanvas.style.position = 'absolute'; debugCanvas.style.left = 0; debugCanvas.style.top = 0; debugCanvas.style.pointerEvents = 'none'; debugCanvas.style.zIndex = 10;
        const dctx = debugCanvas.getContext('2d');
        pts.forEach(p => {
          dctx.beginPath(); dctx.arc(p.x, p.y, HIT_R, 0, Math.PI * 2); dctx.strokeStyle = 'rgba(255,0,0,0.5)'; dctx.stroke();
        });
        canvas.parentElement.style.position = 'relative';
        canvas.parentElement.appendChild(debugCanvas);
      }

      // Hint texto
      const hint = document.createElement('p');
      hint.className = 'constelacion-hint';
      const sequence = order.map(i => i + 1).join(' → ');
      hint.innerHTML = `<i class="fa-solid fa-hand-sparkles"></i> Forma la Osa Mayor: <b>${sequence}</b> ✨`;

      el.innerHTML = '<div class="constelacion-wrap"><div class="constelacion-canvas-wrap"></div></div>';
      const wrap = el.querySelector('.constelacion-wrap');
      wrap.querySelector('.constelacion-canvas-wrap').appendChild(canvas);
      wrap.appendChild(hint);
      wrap.appendChild(playerWrap);
      prepareSpotifyPlayer();

      // Draw inicial
      draw();

      modalCleanup = () => {
        playerActive = false;
        if (rafId) cancelAnimationFrame(rafId);
        if (revealTimer) clearTimeout(revealTimer);
        if (audioCtx && audioCtx.close) { try { audioCtx.close(); } catch (e) {} }
        if (spotifyController) {
          try { spotifyController.pause(); spotifyController.destroy(); } catch (e) {}
          spotifyController = null;
        }
      };
    },

    descargable(item, el) {
      el.innerHTML = `<div class="wall">${imgTag(item.imagen, 'Fondo de pantalla')}</div>${textBlock(item.texto)}
        <div class="center"><a class="btn" href="${esc(item.imagen)}" download="${esc(item.archivo || 'fondo.png')}"><i class="fa-solid fa-download"></i> Descargar Fondo</a></div>
        <p class="m-note">Si no se descarga, mantén presionada la imagen y guárdala.</p>`;
    },

    generador(item, el) {
      el.innerHTML = `<div class="gen-out" id="gen-out"><i class="fa-solid fa-wand-magic-sparkles" style="color:var(--gold)"></i></div>
        <div class="center"><button class="btn" id="gen-btn"><i class="fa-solid fa-heart"></i> ${esc(item.boton)}</button></div>`;
      const out = $('#gen-out'); let last = -1;
      $('#gen-btn').addEventListener('click', () => {
        let k; do { k = Math.floor(Math.random() * item.frases.length); } while (k === last && item.frases.length > 1);
        last = k;
        const set = () => { out.textContent = item.frases[k]; };
        if (hasGsap && !reduceMotion) {
          gsap.to(out, { opacity: 0, duration: .14, onComplete: () => { set(); gsap.to(out, { opacity: 1, duration: .22 }); } });
        } else set();
      });
    },

    pista(item, el) {
      el.innerHTML = `<div class="pista">${esc(item.pista)}</div>${textBlock(item.texto).replace('m-text', 'm-text" style="margin-top:14px')}`;
    },

    gran_final(item, el) {
      el.innerHTML = `<div class="mid-final-video-slot"></div>
        <div class="carta">${esc(item.carta)}<span class="sig">${esc(item.firma)}</span></div>
        <div class="center" style="margin-top:18px"><button class="btn" id="fin-btn"><i class="fa-solid fa-star"></i> Lluvia de estrellas</button></div>`;
      if (typeof window.mountFinalVideo === 'function') {
        modalCleanup = window.mountFinalVideo($('.mid-final-video-slot', el), item.videoFinal);
      }
      $('#fin-btn').addEventListener('click', stars);
      setTimeout(stars, 600);
    }
  };

  /* ---------- Escena Three.js Ultra-Ligera (60fps reales, cero lag, cero mareo) ---------- */
  let triggerCelebration = () => {};

  function initSky() {
    const cv = $('#sky');
    if (typeof THREE === 'undefined') return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: false, powerPreference: 'low-power' });
    } catch (e) {
      return;
    }

    renderer.setPixelRatio(1);
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 80);
    camera.position.z = 22;

    const spCanvas = document.createElement('canvas');
    spCanvas.width = 32; spCanvas.height = 32;
    const sctx = spCanvas.getContext('2d');
    const grad = sctx.createRadialGradient(16, 16, 0, 16, 16, 15);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.3, 'rgba(255,244,210,.75)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 32, 32);
    const starTex = new THREE.CanvasTexture(spCanvas);

    /* Estrellas estáticas en el fondo */
    const isMobile = window.innerWidth < 600;
    const starCount = isMobile ? 65 : 105;
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(starCount * 3);
    const starCol = new Float32Array(starCount * 3);
    const palette = [
      new THREE.Color(0xFFF3C4),
      new THREE.Color(0xEEF4FF),
      new THREE.Color(0xFFD6DC),
      new THREE.Color(0xC9F2DE)
    ];
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 36;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 30;
      starPos[i * 3 + 2] = -6 - Math.random() * 12;
      const c = palette[i % palette.length];
      starCol[i * 3] = c.r; starCol[i * 3 + 1] = c.g; starCol[i * 3 + 2] = c.b;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.55, map: starTex, transparent: true, opacity: 0.85,
      vertexColors: true, depthWrite: false
    });
    scene.add(new THREE.Points(starGeo, starMat));

    /* Copos suaves cayendo con movimiento limpio */
    const snowCount = isMobile ? 20 : 34;
    const snowGeo = new THREE.BufferGeometry();
    const snowPos = new Float32Array(snowCount * 3);
    const snowVel = [];
    for (let i = 0; i < snowCount; i++) {
      snowPos[i * 3] = (Math.random() - 0.5) * 26;
      snowPos[i * 3 + 1] = (Math.random() - 0.5) * 24;
      snowPos[i * 3 + 2] = -2 - Math.random() * 6;
      snowVel.push(0.008 + Math.random() * 0.009);
    }
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
    const snowMat = new THREE.PointsMaterial({
      size: 0.44, map: starTex, transparent: true, opacity: 0.65,
      color: 0xFFF9EC, depthWrite: false
    });
    scene.add(new THREE.Points(snowGeo, snowMat));

    /* 4 Cristales 3D ligeros (Lambert sin costo PBR) */
    const amb = new THREE.AmbientLight(0xffffff, 0.85);
    const dir = new THREE.DirectionalLight(0xFFE6A3, 0.9);
    dir.position.set(4, 8, 10);
    scene.add(amb, dir);

    const gemGeo = new THREE.OctahedronGeometry(0.42, 0);
    const gemMatGold = new THREE.MeshLambertMaterial({ color: 0xF6D57A, emissive: 0x4A3308, transparent: true, opacity: 0.72 });
    const gemMatRed = new THREE.MeshLambertMaterial({ color: 0xE24A5B, emissive: 0x3D0E16, transparent: true, opacity: 0.65 });
    const gems = [];
    [[-8.2, 7, -5], [8.5, 6, -6], [-8, -6.6, -5], [8.3, -7.2, -6]].forEach(([gx, gy, gz], idx) => {
      const m = new THREE.Mesh(gemGeo, idx % 2 === 0 ? gemMatGold : gemMatRed);
      m.position.set(gx, gy, gz);
      m.scale.set(0.85, 1.25, 0.85);
      scene.add(m);
      gems.push(m);
    });

    const bursts = [];
    const burstGeo = new THREE.OctahedronGeometry(0.17, 0);
    const burstMat = new THREE.MeshBasicMaterial({ color: 0xFFF0B5, transparent: true, opacity: 1 });

    let modalPaused = false;
    let raf3d = null;

    triggerCelebration = () => {
      if (reduceMotion) return;
      for (let i = 0; i < 14; i++) {
        const p = new THREE.Mesh(burstGeo, burstMat.clone());
        p.position.set((Math.random() - 0.5) * 10, 6 + Math.random() * 4, 0);
        scene.add(p);
        bursts.push({
          mesh: p,
          vx: (Math.random() - 0.5) * 0.12 - 0.04,
          vy: -(0.09 + Math.random() * 0.07),
          life: 1
        });
      }
      startLoop();
    };

    setSkyModalPaused = paused => {
      modalPaused = paused;
      if (!paused) startLoop();
    };

    function renderFrame() {
      raf3d = null;
      if (document.hidden) return;
      if (modalPaused && bursts.length === 0) return;

      if (!reduceMotion && !modalPaused) {
        const pos = snowGeo.attributes.position.array;
        for (let i = 0; i < snowCount; i++) {
          pos[i * 3 + 1] -= snowVel[i];
          if (pos[i * 3 + 1] < -12) {
            pos[i * 3 + 1] = 12;
            pos[i * 3] = (Math.random() - 0.5) * 26;
          }
        }
        snowGeo.attributes.position.needsUpdate = true;

        for (let i = 0; i < gems.length; i++) {
          gems[i].rotation.y += i % 2 === 0 ? 0.004 : -0.004;
        }
      }

      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.mesh.position.x += b.vx;
        b.mesh.position.y += b.vy;
        b.mesh.rotation.y += 0.05;
        b.life -= 0.015;
        b.mesh.material.opacity = Math.max(0, b.life);
        if (b.life <= 0) {
          scene.remove(b.mesh);
          b.mesh.material.dispose();
          bursts.splice(i, 1);
        }
      }

      renderer.render(scene, camera);
      if (!reduceMotion || bursts.length > 0) {
        raf3d = requestAnimationFrame(renderFrame);
      }
    }

    function startLoop() {
      if (!raf3d && !document.hidden) raf3d = requestAnimationFrame(renderFrame);
    }

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.render(scene, camera);
    });

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) startLoop();
    });

    renderer.render(scene, camera);
    startLoop();
  }

  function stars() {
    triggerCelebration();
  }

  /* ---------- Atajo secreto: 5 toques a la luna ---------- */
  let taps = 0, tapT;
  $('#moon').addEventListener('click', () => {
    taps++; clearTimeout(tapT); tapT = setTimeout(() => taps = 0, 2000);
    if (taps >= 5) {
      taps = 0; state.dev = !state.dev; state.localDevExplicit = true; save();
      toast(state.dev ? '🛠️ Modo pruebas activado: todo desbloqueado' : 'Modo pruebas desactivado');
      renderGrid(); tick();
    }
  });

  /* ---------- Inicio ---------- */
  document.title = CALENDAR_TITLE + ' ✨';
  initSky();
  renderGrid(); tick();
  setInterval(tick, 1000);
  setInterval(() => { if (modal.hidden) renderGrid(); }, 60000);
})();

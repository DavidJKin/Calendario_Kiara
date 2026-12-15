/* app.js — lógica del calendario (versión confort visual, letras nítidas y animaciones suaves) */
const DEV_MODE = false; // true = desbloquea los 16 días. También: toca la luna 5 veces seguidas.

(() => {
  'use strict';
  const STORE_KEY = 'kiara-advent-2026';
  const $ = (s, r = document) => r.querySelector(s);
  const hasGsap = typeof gsap !== 'undefined';
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Estado persistente ---------- */
  let state = { opened: [], trivia: {}, minijuego: {}, esfera: {}, dev: false };
  try { Object.assign(state, JSON.parse(localStorage.getItem(STORE_KEY)) || {}); } catch (e) {}
  if (!state.minijuego) state.minijuego = {};
  if (!state.esfera) state.esfera = {};
  const save = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {} };

  const devOn = () => DEV_MODE || state.dev;
  const dayDate = d => new Date(CALENDAR_YEAR, CALENDAR_MONTH - 1, d, 0, 0, 0);
  const isUnlocked = d => devOn() || new Date() >= dayDate(d);
  const isToday = d => {
    const n = new Date();
    return n.getFullYear() === CALENDAR_YEAR && n.getMonth() === CALENDAR_MONTH - 1 && n.getDate() === d;
  };
  const MESES = 'diciembre';

  /* ---------- Cuadrícula ---------- */
  const grid = $('#grid');
  // Mosaico tipo "bento": día → [columna, fila, ancho, alto] en una cuadrícula de 4 columnas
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
    DAYS.forEach(item => {
      const unlocked = isUnlocked(item.dia);
      const opened = state.opened.includes(item.dia);
      const b = document.createElement('button');
      b.className = 'cell';
      b.dataset.dia = item.dia;
      const L = LAYOUT[item.dia];
      b.style.gridColumn = `${L[0]} / span ${L[2]}`;
      b.style.gridRow = `${L[1]} / span ${L[3]}`;
      if (L[2] * L[3] > 2) b.classList.add('big');
      if (!unlocked) b.classList.add('locked');
      else if (isToday(item.dia) && !opened) b.classList.add('today');
      if (unlocked && opened) b.classList.add('opened');
      const icon = !unlocked ? 'fa-lock' : 'fa-star';
      b.innerHTML = `<i class="star fa-solid ${icon}"></i><span class="num">${item.dia}</span>${b.classList.contains('today') ? '<span class="tag">ábreme ♡</span>' : ''}`;
      b.setAttribute('aria-label', `Día ${item.dia}${unlocked ? '' : ' bloqueado'}`);
      b.addEventListener('click', () => onCell(item, b));
      grid.appendChild(b);
    });
    $('#dev-badge').hidden = !devOn();
  }

  function onCell(item, el) {
    if (!isUnlocked(item.dia)) {
      el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
      toast(`Aún no es momento, ${RECIPIENT} ✨ Esta estrella brilla el ${item.dia} de ${MESES}`);
      return;
    }
    openModal(item);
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
    if (!next) { label.textContent = '¡Todas las estrellas ya están encendidas! 🌟'; box.innerHTML = ''; return; }
    let s = Math.floor((dayDate(next.dia) - now) / 1000);
    const dd = Math.floor(s / 86400); s %= 86400;
    const hh = Math.floor(s / 3600); s %= 3600;
    const mm = Math.floor(s / 60); const ss = s % 60;
    label.textContent = next.dia === 24 ? 'Falta para la gran final del 24 ✨' : `Falta para la estrella del ${next.dia} de ${MESES}`;
    const u = (v, l) => `<div class="cd-unit"><b>${String(v).padStart(2, '0')}</b><small>${l}</small></div>`;
    box.innerHTML = u(dd, 'días') + u(hh, 'hrs') + u(mm, 'min') + u(ss, 'seg');
  }

  /* ---------- Modal Suave y Estable ---------- */
  const modal = $('#modal'), body = $('#modal-body');
  let lastFocus = null, modalCleanup = null;

  function openModal(item) {
    if (modalCleanup) { modalCleanup(); modalCleanup = null; }
    lastFocus = document.activeElement;
    body.innerHTML = `<div class="m-day">Día ${item.dia} · ${MESES}</div><h2 id="modal-title" class="m-title">${item.titulo}</h2><div id="m-content"></div>`;
    const contentEl = $('#m-content');
    const fn = RENDERERS[item.tipo] || RENDERERS.imagen;
    fn(item, contentEl);
    if (!state.opened.includes(item.dia)) { state.opened.push(item.dia); save(); }
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    if (hasGsap && !reduceMotion) {
      gsap.fromTo('.modal-card',
        { opacity: 0, scale: .95, y: 10 },
        { opacity: 1, scale: 1, y: 0, duration: .26, ease: 'power2.out', clearProps: 'transform' }
      );
      gsap.fromTo('.modal-backdrop', { opacity: 0 }, { opacity: 1, duration: .22 });
    }
    $('.modal-card').scrollTop = 0;
    renderGridKeepScroll();
  }
  function closeModal() {
    if (modalCleanup) { modalCleanup(); modalCleanup = null; }
    const done = () => { modal.hidden = true; document.body.style.overflow = ''; body.innerHTML = ''; if (lastFocus && lastFocus.focus) lastFocus.focus(); };
    if (hasGsap && !reduceMotion) {
      gsap.to('.modal-card', { opacity: 0, scale: .97, duration: .18, ease: 'power1.out', onComplete: done });
      gsap.to('.modal-backdrop', { opacity: 0, duration: .18 });
    } else done();
  }
  modal.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });

  function renderGridKeepScroll() {
    document.querySelectorAll('.cell').forEach(c => {
      const d = +c.dataset.dia;
      const opened = state.opened.includes(d);
      if (opened && isUnlocked(d)) { c.classList.add('opened'); c.classList.remove('today'); const t = c.querySelector('.tag'); if (t) t.remove(); }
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

  /* ---------- Renderers por tipo ---------- */
  const RENDERERS = {
    vale(item, el) {
      const code = `VALE-${RECIPIENT.toUpperCase()}-${String(item.dia).padStart(2, '0')}`;
      const hero = item.imagen ? `<div class="sparkle-wrap"><div class="sticker-card">${imgTag(item.imagen, item.titulo)}</div>${[0,1,2,3,4,5,6,7].map(i => `<i class="fa-solid fa-star sp sp${i}"></i>`).join('')}</div>` : '';
      el.innerHTML = `${hero}${textBlock(item.texto)}
        <div class="vale"><div class="v-tag"><i class="fa-solid fa-star"></i> VALE ESPECIAL <i class="fa-solid fa-star"></i></div>
        <div class="v-main">${esc(item.vale)}</div><span class="v-code">${code}</span></div>
        <p class="m-note">Toma captura para canjearlo ✨</p>`;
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
      el.innerHTML = `<div class="frame"><video src="${esc(item.video)}" controls playsinline preload="metadata" style="width:100%;max-height:60vh;border-radius:10px;display:block;background:#000"></video></div>${textBlock(item.texto)}`;
    },

    imagen(item, el) {
      el.innerHTML = `<div class="frame">${imgTag(item.imagen, item.titulo)}</div>${textBlock(item.texto)}`;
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
            gsap.from('.mg-prize', { opacity: 0, y: 10, duration: .35, ease: 'power2.out', clearProps: 'transform' });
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
            setTimeout(() => pop.remove(), 500);
            node.classList.add('caught');
            setTimeout(() => node.remove(), 180);
            if (score >= goal) {
              active = false;
              state.minijuego[item.dia] = true;
              save();
              setTimeout(() => showPrize(true), 260);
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

      /* Nieve dorada suave y pausada dentro de la esfera (sin giro rápido que maree) */
      const flakes = Array.from({ length: 34 }, () => ({
        x: 20 + Math.random() * 164,
        y: Math.random() * 204,
        vy: 0.18 + Math.random() * 0.25,
        sway: Math.random() * 6.28,
        sz: Math.random() * 1.7 + 0.9,
        gold: Math.random() < 0.65
      }));

      function drawOrb(ts) {
        if (!active) return;
        octx.clearRect(0, 0, 204, 204);
        boost = Math.max(0, boost * 0.97);
        flakes.forEach(f => {
          f.y += f.vy + boost * 0.45;
          const px = f.x + Math.sin(ts / 1400 + f.sway) * (2.5 + boost * 4);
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

      /* Cajita Musical Suave */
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
        boost = 1.2;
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
            opacity: 0, duration: .16,
            onComplete: () => {
              setWish();
              gsap.to(wishEl, { opacity: 1, duration: .3 });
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

    trivia(item, el) {
      const qs = item.preguntas;
      const saved = state.trivia[item.dia] || { done: false };
      if (saved.done) return showSecret();
      let i = 0;
      function showSecret(animate) {
        el.innerHTML = `<div class="secret">${esc(item.secreto)}</div>`;
        if (animate && hasGsap && !reduceMotion) gsap.from('.secret', { opacity: 0, y: 8, duration: .35 });
      }
      function ask() {
        const q = qs[i];
        el.innerHTML = `${i === 0 ? textBlock(item.texto) : ''}<div class="t-prog">Pregunta ${i + 1} de ${qs.length}</div>
          <p class="t-q">${esc(q.q)}</p><div class="t-opts">${q.opciones.map((o, k) => `<button class="t-opt" data-k="${k}">${esc(o)}</button>`).join('')}</div>`;
        el.querySelectorAll('.t-opt').forEach(btn => btn.addEventListener('click', () => {
          const k = +btn.dataset.k;
          if (k === q.correcta) {
            btn.classList.add('ok');
            el.querySelectorAll('.t-opt').forEach(x => x.disabled = true);
            setTimeout(() => {
              i++;
              if (i >= qs.length) { state.trivia[item.dia] = { done: true }; save(); showSecret(true); }
              else ask();
            }, 600);
          } else { btn.classList.add('bad'); toast('Casi… ¡inténtalo otra vez! 💫'); setTimeout(() => btn.classList.remove('bad'), 400); }
        }));
      }
      ask();
    },

    tarjetas_flip(item, el) {
      el.innerHTML = `${textBlock(item.texto)}<div class="flips">${item.tarjetas.map(t =>
        `<button class="flip"><div class="f-front"><i class="fa-solid fa-star" style="color:var(--gold)"></i><span>${esc(t.frente)}</span></div><div class="f-back">${esc(t.dorso)}</div></button>`).join('')}</div>`;
      el.querySelectorAll('.flip').forEach(f => f.addEventListener('click', () => f.classList.toggle('on')));
    },

    estrella(item, el) {
      el.innerHTML = `<div class="frame star-frame">${imgTag(item.imagen, item.titulo)}</div>
        <p class="star-quote">${esc(item.texto)}</p>`;
    },

    polaroid(item, el) {
      el.innerHTML = `<div class="polaroid">${imgTag(item.imagen, item.titulo)}<p>${esc(item.pie)}</p></div>${textBlock(item.texto)}`;
      const im = el.querySelector('.polaroid img'); if (im) im.style.aspectRatio = item.proporcion || '1';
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
          gsap.to(out, { opacity: 0, duration: .15, onComplete: () => { set(); gsap.to(out, { opacity: 1, duration: .25 }); } });
        } else set();
      });
    },

    pista(item, el) {
      el.innerHTML = `<div class="pista">${esc(item.pista)}</div>${textBlock(item.texto).replace('m-text', 'm-text" style="margin-top:14px')}`;
    },

    gran_final(item, el) {
      el.innerHTML = `<div class="carta">${esc(item.carta)}<span class="sig">${esc(item.firma)}</span></div>
        <div class="center" style="margin-top:18px"><button class="btn" id="fin-btn"><i class="fa-solid fa-star"></i> Lluvia de estrellas</button></div>`;
      $('#fin-btn').addEventListener('click', stars);
      setTimeout(stars, 700);
    }
  };

  /* ---------- Cielo Nocturno Calmo (sin movimiento al hacer scroll para no marear) ---------- */
  const cv = $('#sky'), ctx = cv.getContext('2d');
  let W, H, DPR, bg = [], shooters = [], confetti = [];

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * DPR; cv.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const small = W < 600;
    bg = Array.from({ length: small ? 48 : 90 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.1 + 0.35,
      p: Math.random() * 6.28,
      s: Math.random() * 0.6 + 0.25
    }));
  }
  function stars() {
    if (reduceMotion) return;
    const n = 7;
    for (let i = 0; i < n; i++) setTimeout(() => {
      shooters.push({ x: Math.random() * W * 1.05, y: -20, vx: -(3.5 + Math.random() * 3), vy: 4 + Math.random() * 3, life: 1 });
    }, i * 180);
    const cols = ['#F2CF72', '#EAEEF7', '#CFA06E', '#ffffff'];
    for (let i = 0; i < (W < 600 ? 35 : 65); i++) confetti.push({ x: W / 2, y: H * .4, vx: (Math.random() - .5) * 7, vy: -Math.random() * 6 - 1.5, g: .15, s: Math.random() * 2.5 + 1.4, c: cols[i % 4], life: 1 });
    start();
  }
  let raf = null;
  function start() { if (!raf) raf = requestAnimationFrame(draw); }
  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    bg.forEach(s => {
      const a = .35 + .45 * Math.abs(Math.sin(t / 1600 * s.s + s.p));
      ctx.fillStyle = `rgba(255,248,225,${a})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.28); ctx.fill();
    });
    shooters = shooters.filter(s => s.life > 0 && s.y < H + 40);
    shooters.forEach(s => {
      s.x += s.vx; s.y += s.vy; s.life -= .006;
      const g = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 8, s.y - s.vy * 8);
      g.addColorStop(0, 'rgba(242,207,114,.9)'); g.addColorStop(1, 'rgba(242,207,114,0)');
      ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.beginPath();
      ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 8, s.y - s.vy * 8); ctx.stroke();
    });
    confetti = confetti.filter(c => c.life > 0);
    confetti.forEach(c => {
      c.vy += c.g; c.x += c.vx; c.y += c.vy; c.life -= .01;
      ctx.globalAlpha = Math.max(c.life, 0); ctx.fillStyle = c.c;
      ctx.beginPath(); ctx.arc(c.x, c.y, c.s, 0, 6.28); ctx.fill();
    });
    ctx.globalAlpha = 1;
    raf = reduceMotion && !shooters.length && !confetti.length ? null : requestAnimationFrame(draw);
  }
  addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(raf); raf = null; } else start();
  });

  /* ---------- Atajo secreto: 5 toques a la luna ---------- */
  let taps = 0, tapT;
  $('#moon').addEventListener('click', () => {
    taps++; clearTimeout(tapT); tapT = setTimeout(() => taps = 0, 2000);
    if (taps >= 5) {
      taps = 0; state.dev = !state.dev; save();
      toast(state.dev ? '🛠️ Modo pruebas activado: todo desbloqueado' : 'Modo pruebas desactivado');
      renderGrid(); tick();
    }
  });

  /* ---------- Inicio ---------- */
  document.title = CALENDAR_TITLE + ' ✨';
  resize(); start();
  renderGrid(); tick();
  setInterval(tick, 1000);
  setInterval(() => { if (modal.hidden) renderGrid(); }, 60000);
})();

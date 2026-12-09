/* app.js — lógica del calendario */
const DEV_MODE = false; // true = desbloquea los 16 días. También: toca la luna 5 veces seguidas.

(() => {
  'use strict';
  const STORE_KEY = 'kiara-advent-2026';
  const $ = (s, r = document) => r.querySelector(s);
  const hasGsap = typeof gsap !== 'undefined';
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Estado persistente ---------- */
  let state = { opened: [], trivia: {}, dev: false };
  try { Object.assign(state, JSON.parse(localStorage.getItem(STORE_KEY)) || {}); } catch (e) {}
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
    if (hasGsap && !reduceMotion) {
      gsap.from('.cell', { opacity: 0, y: 20, scale: .85, duration: .5, stagger: .04, ease: 'back.out(1.6)', clearProps: 'opacity,transform,scale,y' });
    }
  }

  function onCell(item, el) {
    if (!isUnlocked(item.dia)) {
      el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
      toast(`Aún no es momento, ${RECIPIENT} ✨ Esta estrella brilla el ${item.dia} de ${MESES}`);
      return;
    }
    if (hasGsap && !reduceMotion) {
      gsap.timeline()
        .to(el, { rotationY: 180, scale: 1.15, duration: .35, ease: 'power2.in' })
        .to(el, { rotationY: 360, scale: 1, duration: .3, ease: 'power2.out', clearProps: 'transform,scale,rotationY', onComplete: () => openModal(item) });
    } else openModal(item);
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

  /* ---------- Modal ---------- */
  const modal = $('#modal'), body = $('#modal-body');
  let lastFocus = null;

  function openModal(item) {
    lastFocus = document.activeElement;
    body.innerHTML = `<div class="m-day">Día ${item.dia} · ${MESES}</div><h2 id="modal-title" class="m-title">${item.titulo}</h2><div id="m-content"></div>`;
    const fn = RENDERERS[item.tipo] || RENDERERS.imagen;
    fn(item, $('#m-content'));
    if (!state.opened.includes(item.dia)) { state.opened.push(item.dia); save(); }
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    if (hasGsap && !reduceMotion) {
      gsap.fromTo('.modal-card', { opacity: 0, scale: .8, y: 30 }, { opacity: 1, scale: 1, y: 0, duration: .5, ease: 'back.out(1.5)' });
      gsap.fromTo('.modal-backdrop', { opacity: 0 }, { opacity: 1, duration: .3 });
      gsap.from('#modal-body > *:not(.m-day), #m-content > *', { opacity: 0, y: 12, duration: .5, stagger: .08, delay: .2 });
    }
    $('.modal-card').scrollTop = 0;
    flash();
    renderGridKeepScroll();
  }
  function closeModal() {
    const done = () => { modal.hidden = true; document.body.style.overflow = ''; body.innerHTML = ''; if (lastFocus && lastFocus.focus) lastFocus.focus(); };
    if (hasGsap && !reduceMotion) {
      gsap.to('.modal-card', { opacity: 0, scale: .9, y: 20, duration: .25, onComplete: done });
      gsap.to('.modal-backdrop', { opacity: 0, duration: .25 });
    } else done();
  }
  modal.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });

  function renderGridKeepScroll() {
    // actualiza solo clases de casillas (sin reanimar)
    document.querySelectorAll('.cell').forEach(c => {
      const d = +c.dataset.dia;
      const opened = state.opened.includes(d);
      if (opened && isUnlocked(d)) { c.classList.add('opened'); c.classList.remove('today'); const t = c.querySelector('.tag'); if (t) t.remove(); }
    });
    updateProgress();
  }
  function flash() {
    if (!hasGsap || reduceMotion) return;
    const f = document.createElement('div');
    f.style.cssText = 'position:fixed;inset:0;z-index:39;pointer-events:none;background:radial-gradient(circle,rgba(244,208,111,.55),transparent 70%)';
    document.body.appendChild(f);
    gsap.to(f, { opacity: 0, duration: .8, onComplete: () => f.remove() });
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
      if (item.imagen) setTimeout(stars, 600);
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
      el.innerHTML = `<div class="frame"><video src="${esc(item.video)}" controls playsinline preload="metadata" style="width:100%;max-height:60vh;border-radius:8px;display:block;background:#000"></video></div>${textBlock(item.texto)}`;
    },

    imagen(item, el) {
      el.innerHTML = `<div class="frame">${imgTag(item.imagen, item.titulo)}</div>${textBlock(item.texto)}`;
    },

    luna(item, el) {
      el.innerHTML = `<div class="moon-img">${imgTag(item.imagen, 'Fase lunar')}</div>
        <p class="m-date"><i class="fa-regular fa-moon"></i> ${esc(item.fecha)}</p>${textBlock(item.texto)}`;
    },

    trivia(item, el) {
      const qs = item.preguntas;
      const saved = state.trivia[item.dia] || { done: false };
      if (saved.done) return showSecret();
      let i = 0;
      function showSecret(animate) {
        el.innerHTML = `<div class="secret">${esc(item.secreto)}</div>`;
        if (animate) { stars(); if (hasGsap) gsap.from('.secret', { scale: .4, rotation: -8, opacity: 0, duration: .8, ease: 'elastic.out(1,.6)' }); }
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
            }, 700);
          } else { btn.classList.add('bad'); toast('Casi… ¡inténtalo otra vez! 💫'); setTimeout(() => btn.classList.remove('bad'), 450); }
        }));
      }
      ask();
    },

    tarjetas_flip(item, el) {
      el.innerHTML = `${textBlock(item.texto)}<div class="flips">${item.tarjetas.map(t =>
        `<button class="flip"><div class="f-front"><i class="fa-solid fa-star" style="color:var(--gold)"></i>${esc(t.frente)}</div><div class="f-back">${esc(t.dorso)}</div></button>`).join('')}</div>`;
      el.querySelectorAll('.flip').forEach(f => f.addEventListener('click', () => f.classList.toggle('on')));
    },

    estrella(item, el) {
      el.innerHTML = `<div class="frame star-frame">${imgTag(item.imagen, item.titulo)}</div>
        <p class="m-text" style="font-family:var(--font-hand);font-size:1.7rem;color:var(--gold);line-height:1.2">${esc(item.texto)}</p>`;
      if (hasGsap && !reduceMotion) gsap.fromTo('.star-frame', { boxShadow: '0 0 10px rgba(244,208,111,.2)' }, { boxShadow: '0 0 38px rgba(244,208,111,.8)', duration: 1.6, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    },

    polaroid(item, el) {
      el.innerHTML = `<div class="polaroid">${imgTag(item.imagen, item.titulo)}<p>${esc(item.pie)}</p></div>${textBlock(item.texto)}`;
      const im = el.querySelector('.polaroid img'); if (im) im.style.aspectRatio = item.proporcion || '1';
      if (hasGsap && !reduceMotion) gsap.from('.polaroid', { rotation: 14, y: -40, opacity: 0, duration: .8, ease: 'back.out(1.4)', delay: .3 });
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
          gsap.to(out, { opacity: 0, y: 10, duration: .2, onComplete: () => { set(); gsap.to(out, { opacity: 1, y: 0, duration: .4 }); } });
        } else set();
      });
    },

    pista(item, el) {
      el.innerHTML = `<div class="pista">${esc(item.pista)}</div>${textBlock(item.texto).replace('m-text', 'm-text" style="margin-top:14px')}`;
    },

    gran_final(item, el) {
      el.innerHTML = `<div class="carta">${esc(item.carta)}<span class="sig">${esc(item.firma)}</span></div>
        <div class="center" style="margin-top:16px"><button class="btn" id="fin-btn"><i class="fa-solid fa-star"></i> Lluvia de estrellas</button></div>`;
      $('#fin-btn').addEventListener('click', stars);
      setTimeout(stars, 700);
    }
  };

  /* ---------- Fondo animado (canvas) ---------- */
  const cv = $('#sky'), ctx = cv.getContext('2d');
  let W, H, DPR, bg = [], snow = [], shooters = [], confetti = [];
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * DPR; cv.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const small = W < 600;
    bg = Array.from({ length: small ? 70 : 140 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.3 + .3, p: Math.random() * 6.28, s: Math.random() * 1.5 + .5 }));
    snow = Array.from({ length: small ? 28 : 55 }, () => newFlake(true));
  }
  function newFlake(init) {
    return { x: Math.random() * W, y: init ? Math.random() * H : -5, r: Math.random() * 1.8 + .6, v: Math.random() * .5 + .25, d: Math.random() * 6.28, a: Math.random() * .5 + .3 };
  }
  function stars() {
    const n = 14;
    for (let i = 0; i < n; i++) setTimeout(() => {
      shooters.push({ x: Math.random() * W * 1.1, y: -20, vx: -(4 + Math.random() * 4), vy: 5 + Math.random() * 4, life: 1 });
    }, i * 140);
    const cols = ['#F4D06F', '#E2E8F0', '#C88A55', '#ffffff'];
    for (let i = 0; i < (W < 600 ? 60 : 110); i++) confetti.push({ x: W / 2, y: H * .4, vx: (Math.random() - .5) * 9, vy: -Math.random() * 8 - 2, g: .18, s: Math.random() * 3 + 1.5, c: cols[i % 4], life: 1 });
    start();
  }
  let raf = null;
  function start() { if (!raf) raf = requestAnimationFrame(draw); }
  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    bg.forEach(s => {
      const a = .35 + .65 * Math.abs(Math.sin(t / 1000 * s.s + s.p));
      ctx.fillStyle = `rgba(255,248,225,${a})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.28); ctx.fill();
    });
    snow.forEach(f => {
      f.y += f.v; f.x += Math.sin(t / 1500 + f.d) * .25;
      if (f.y > H + 5) Object.assign(f, newFlake(false));
      ctx.fillStyle = `rgba(226,232,240,${f.a})`;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.28); ctx.fill();
    });
    shooters = shooters.filter(s => s.life > 0 && s.y < H + 40);
    shooters.forEach(s => {
      s.x += s.vx; s.y += s.vy; s.life -= .004;
      const g = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 9, s.y - s.vy * 9);
      g.addColorStop(0, 'rgba(244,208,111,1)'); g.addColorStop(1, 'rgba(244,208,111,0)');
      ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.beginPath();
      ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 9, s.y - s.vy * 9); ctx.stroke();
    });
    confetti = confetti.filter(c => c.life > 0);
    confetti.forEach(c => {
      c.vy += c.g; c.x += c.vx; c.y += c.vy; c.life -= .008;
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
  // refresca bloqueos cada minuto (por si cambia el día con la página abierta)
  setInterval(() => { if (modal.hidden) renderGrid(); }, 60000);
  if (hasGsap && !reduceMotion) {
    gsap.from('.hero > *', { opacity: 0, y: -16, duration: .8, stagger: .12, ease: 'power2.out' });
  }
})();


/* Reloj de medianoche y cartas del calendario */
(() => {
  'use strict';

  const roman = ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
  const mod = (n, m) => ((n % m) + m) % m;
  const hourLabel = h => String(h).padStart(2, '0') + ':00';
  const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const envelopeArt = () => '<span class="mid-envelope-art" aria-hidden="true">' +
    '<i class="mid-envelope-bottom"></i><i class="mid-envelope-flap"></i><b class="mid-envelope-seal">✦</b></span>';

  function gearPath(radius, teeth) {
    const points = [];
    for (let i = 0; i < teeth * 4; i++) {
      const angle = i * Math.PI * 2 / (teeth * 4);
      const r = i % 4 === 0 || i % 4 === 3 ? radius * .87 : radius;
      points.push((Math.cos(angle) * r).toFixed(2) + ',' + (Math.sin(angle) * r).toFixed(2));
    }
    const hole = radius * .53;
    return 'M' + points.join('L') + 'Z M' + hole + ',0 A' + hole + ',' + hole + ' 0 1 0 ' +
      (-hole) + ',0 A' + hole + ',' + hole + ' 0 1 0 ' + hole + ',0Z';
  }

  function gear(x, y, radius, teeth, cls) {
    return '<g transform="translate(' + x + ' ' + y + ')"><g class="mid-gear-rotor ' + cls + '">' +
      '<path d="' + gearPath(radius, teeth) + '" fill="url(#mid-gold)" fill-rule="evenodd" stroke="#a77839" stroke-width="1"/>' +
      Array.from({length: 5}, (_, i) => {
        const a = i * Math.PI * 2 / 5;
        return '<path d="M0,0 L' + (Math.cos(a) * radius * .6).toFixed(2) + ',' +
          (Math.sin(a) * radius * .6).toFixed(2) + '" stroke="url(#mid-gold)" stroke-width="' + radius * .12 + '"/>';
      }).join('') +
      '<circle r="' + radius * .19 + '" fill="url(#mid-gold)" stroke="#69451f" stroke-width="2"/>' +
      '<circle r="' + radius * .07 + '" fill="#352331"/></g></g>';
  }

  function clockFace() {
    const ticks = Array.from({length: 12}, (_, i) =>
      '<line x1="300" y1="48" x2="300" y2="62" transform="rotate(' + i * 30 +
      ' 300 300)" stroke="url(#mid-gold)" stroke-width="2.5" stroke-linecap="round"/>').join('');
    const numbers = roman.map((n, i) => {
      const a = i * Math.PI / 6;
      return '<text x="' + (300 + Math.sin(a) * 212).toFixed(1) + '" y="' +
        (300 - Math.cos(a) * 212 + 8).toFixed(1) + '" text-anchor="middle" class="mid-numeral">' + n + '</text>';
    }).join('');
    return '<svg class="mid-clock-svg" viewBox="0 0 600 600" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="mid-gold" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="#a87932"/><stop offset=".3" stop-color="#f4d690"/>' +
          '<stop offset=".6" stop-color="#fff0b8"/><stop offset="1" stop-color="#8f6123"/>' +
        '</linearGradient>' +
        '<radialGradient id="mid-dial"><stop offset="0" stop-color="#203052"/>' +
          '<stop offset=".65" stop-color="#121c36"/><stop offset="1" stop-color="#090f22"/></radialGradient>' +
        '<linearGradient id="mid-glass" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="#ffe9bf" stop-opacity=".12"/><stop offset=".42" stop-color="#fff7df" stop-opacity="0"/>' +
          '<stop offset="1" stop-color="#d3b6ed" stop-opacity=".06"/>' +
        '</linearGradient>' +
        '<filter id="mid-shadow" x="-30%" y="-30%" width="160%" height="160%">' +
          '<feDropShadow dx="1" dy="4" stdDeviation="3" flood-color="#000" flood-opacity=".55"/>' +
        '</filter>' +
      '</defs>' +
      '<circle cx="300" cy="300" r="290" fill="url(#mid-gold)"/>' +
      '<circle cx="300" cy="300" r="276" fill="url(#mid-dial)" stroke="#6a471f" stroke-width="1.5"/>' +
      '<circle cx="300" cy="300" r="264" fill="none" stroke="#d8ac65" stroke-width=".8" opacity=".4"/>' +
      ticks +
      numbers +
      '<text x="300" y="218" text-anchor="middle" class="mid-dial-brand">DAVIDJ</text>' +
      '<circle cx="300" cy="300" r="274" fill="url(#mid-glass)" pointer-events="none"/>' +
      '<g class="mid-hand" data-hand="hour" filter="url(#mid-shadow)">' +
        '<path d="M300 322 L292 300 L295 224 L300 182 L305 224 L308 300 Z" fill="url(#mid-gold)" stroke="#f4d28c" stroke-width=".8"/>' +
        '<path d="M300 300 L300 180" stroke="transparent" stroke-width="24" fill="none"/>' +
      '</g>' +
      '<g class="mid-hand" data-hand="minute" filter="url(#mid-shadow)">' +
        '<path d="M300 328 L296 306 L298 156 L300 116 L302 156 L304 306 Z" fill="url(#mid-gold)" stroke="#fce0a4" stroke-width=".8"/>' +
        '<path d="M300 300 L300 115" stroke="transparent" stroke-width="20" fill="none"/>' +
      '</g>' +
      '<circle cx="300" cy="300" r="11" fill="url(#mid-gold)" stroke="#5e3a1e" stroke-width="1.5"/>' +
      '<circle cx="300" cy="300" r="4" fill="#f8d98f"/>' +
      '</svg>';
  }

  function skyMarkup() {
    let seed = 84621;
    const random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const stars = Array.from({length: 60}, () =>
      '<i class="mid-star" style="--x:' + (random() * 100).toFixed(2) + '%;--y:' +
      (random() * 100).toFixed(2) + '%;--s:' + (1 + random() * 2).toFixed(1) +
      'px;--d:' + (-random() * 6).toFixed(2) + 's"></i>').join('');
    const falling = Array.from({length: 12}, (_, i) =>
      '<i class="mid-fall" style="--x:' + ((i * 37 + 9) % 100) + '%;--s:' +
      (5 + i % 4 * 2) + 'px;--d:' + (-i * .65) + 's;--t:' + (9 + i % 4) + 's"></i>').join('');
    const meteors = Array.from({length: 3}, (_, i) =>
      '<i class="mid-meteor" style="--x:' + ((i * 31 + 18) % 90) + '%;--d:' +
      (-i * 3.5) + 's;--t:' + (12 + i * 2) + 's"></i>').join('');
    return '<div class="mid-sky" aria-hidden="true">' + stars + falling + meteors + '</div>';
  }

  function mountFinalVideo(container, source) {
    if (!container) return () => {};
    container.innerHTML = '<section class="mid-video-card"><div class="mid-video-heading">' +
      '<small>24 DE DICIEMBRE · ÚLTIMO REGALO</small><h2>Un video para ti</h2></div>' +
      '<div class="mid-video-content"><p class="mid-video-placeholder">El video todavía no está añadido.</p></div></section>';
    const content = container.querySelector('.mid-video-content');
    if (!source || !content) return () => {};
    const video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.hidden = true;
    const placeholder = content.querySelector('.mid-video-placeholder');
    const ready = () => { video.hidden = false; if (placeholder) placeholder.hidden = true; };
    const failed = () => { video.hidden = true; if (placeholder) placeholder.hidden = false; };
    video.addEventListener('loadedmetadata', ready);
    video.addEventListener('error', failed);
    content.appendChild(video);
    video.src = source;
    return () => {
      video.pause();
      video.removeEventListener('loadedmetadata', ready);
      video.removeEventListener('error', failed);
      video.removeAttribute('src');
      video.remove();
    };
  }

  function mountMidnight(container, options) {
    const { letters, moments, start, end, finalVideo, preview, surprise } = options;
    const audio = options.audio || null;
    const hasMoments = Array.isArray(moments) && moments.length > 0;
    const items = hasMoments
      ? moments.map((m, i) => ({
          hour: typeof m.hora === 'number' ? m.hora : Math.floor((24 / moments.length) * i),
          label: m.titulo || hourLabel(typeof m.hora === 'number' ? m.hora : i),
          text: m.texto || ''
        }))
      : (Array.isArray(letters) ? letters.slice(0, 24) : []).map((t, i) => ({
          hour: i,
          label: hourLabel(i),
          text: t
        }));
    const totalItems = items.length;
    const controller = new AbortController();
    const signal = controller.signal;
    const on = (el, name, fn) => el && el.addEventListener(name, fn, {signal});
    const reduced = reducedMotion();
    let hour = 10, minute = 10, spin = 0, burstTimer = 0, showerTimer = 0, fadeTimer = 0, videoCleanup = null;
    let dragging = null, orbit = null, celebrated = false, selected = -1, previousCount = -1, previousVideo = false;
    const now = Date.now();
    let simulated = preview && now < start ? 0 : null;
    const musicMarkup = audio ? '<div class="mid-music-player" role="group" aria-label="Reproductor de música">' +
      '<div class="mid-record" aria-hidden="true"><i></i></div>' +
      '<div class="mid-music-info"><small>MÚSICA DEL RELOJ</small><strong class="mid-track-title"></strong>' +
      '<span class="mid-track-artist"></span></div>' +
      '<button class="mid-music-toggle" type="button" aria-label="Reproducir canción">▶</button>' +
      '<div class="mid-music-progress"><input class="mid-music-seek" type="range" min="0" max="1" value="0" step="1" aria-label="Posición de la canción">' +
      '<span class="mid-music-time">0:00</span></div></div>' : '';

    container.innerHTML = '<main class="midnight-experience">' + skyMarkup() +
      '<div class="mid-content">' +
        '<section class="mid-hero" id="mid-inicio">' +
          '<header class="mid-header"><div class="mid-brand">DavidJ<span>.</span><small>PARA KIARA</small></div>' +
            '<button class="mid-back" type="button">↗ <span>Calendario</span></button></header>' +
          '<div class="mid-hero-grid">' +
            '<div class="mid-clock-stage">' +
              '<div class="mid-clock-shell"><div class="mid-crown" aria-hidden="true"></div>' + clockFace() + '</div>' +
            '</div>' +
            '<div class="mid-intro"><div class="mid-eyebrow">23 DIC · PARA KIARA</div>' +
              '<h1>Reloj de <em>medianoche</em></h1>' +
              '<p>' + (hasMoments
                ? (preview ? 'Gíralo hasta las doce.' : 'Esperando la medianoche contigo.')
                : 'Cada hora guarda una carta para ti.') + '</p>' +
              '<div class="mid-actions">' +
                (preview ? '<button class="mid-primary mid-spin" type="button">Girar a las 12 <span>↻</span></button>' : '') +
                '<button class="mid-secondary mid-to-letters" type="button">' + (hasMoments ? '3 momentos ↓' : 'Ver cartas ↓') + '</button>' +
                '<button class="mid-primary mid-video-jump" type="button" hidden>Ver el video del día 24 ↓</button></div>' +
              musicMarkup +
            '</div>' +
          '</div>' +
          '<div class="mid-surprise" hidden><small>✦ MEDIANOCHE ✦</small><p></p>' +
            '<button class="mid-secondary mid-to-letters" type="button">Ver momentos ↓</button></div>' +
        '</section>' +
        '<section class="mid-letters" id="mid-cartas">' +
          '<div class="mid-section-heading"><div class="mid-eyebrow">' + (hasMoments ? 'TRES MOMENTOS ESPECIALES' : 'UNA CARTA CADA HORA') + '</div>' +
            '<h2>' + (hasMoments ? 'Momentos para ' : 'Cartas para ') + '<em>Kiara</em></h2><p class="mid-countdown" aria-live="off"></p></div>' +
          (preview ? '<details class="mid-preview"><summary>Vista de prueba</summary>' +
            '<label>Momento simulado <select class="mid-preview-hour"><option value="real">Hora real</option>' +
            items.map(it => '<option value="' + it.hour + '">' + it.label + '</option>').join('') +
            '<option value="24">24 de diciembre</option></select></label></details>' : '') +
          '<div class="mid-letter-layout"><div class="mid-letter-grid' + (hasMoments && totalItems <= 3 ? ' is-three' : '') + '"></div>' +
            '<div class="mid-reader-pane">' +
              '<div class="mid-reader-empty">' + envelopeArt() +
                '<small>SELLO DE MEDIANOCHE</small><p>Elige una carta para abrirla.</p></div>' +
              '<article class="mid-reader" tabindex="-1" hidden><div class="mid-reader-seal" aria-hidden="true">✦</div>' +
                '<small class="mid-reader-label"></small><p class="mid-reader-text"></p><div class="mid-reader-sign">Con cariño, DavidJ</div>' +
                '<div class="mid-reader-actions"><button class="mid-secondary mid-prev" type="button">← Anterior</button>' +
                  '<button class="mid-secondary mid-next" type="button">Siguiente →</button></div></article>' +
            '</div>' +
          '</div>' +
        '</section>' +
        '<section class="mid-final" id="mid-final" hidden><div class="mid-video-slot"></div></section>' +
        '<footer class="mid-footer"><span>DavidJ · Para Kiara</span><button class="mid-back" type="button">Volver al calendario ↗</button></footer>' +
      '</div></main>';

    const root = container.querySelector('.midnight-experience');
    const q = s => root.querySelector(s);
    const qa = s => Array.from(root.querySelectorAll(s));
    const svg = q('.mid-clock-svg');
    const hourHand = q('[data-hand="hour"]'), minuteHand = q('[data-hand="minute"]');
    const hourInput = q('.mid-hour'), minuteInput = q('.mid-minute');
    const stage = q('.mid-clock-stage');
    const hero = q('.mid-hero');
    let scrollFrame = 0, observer = null;
    if (!reduced) {
      on(root, 'scroll', () => {
        if (scrollFrame) return;
        scrollFrame = requestAnimationFrame(() => {
          scrollFrame = 0;
          hero.style.setProperty('--mid-scroll', Math.min(1, root.scrollTop / Math.max(1, hero.offsetHeight)));
        });
      });
      if ('IntersectionObserver' in window) {
        observer = new IntersectionObserver(entries => {
          entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('mid-visible');
            observer.unobserve(entry.target);
          });
        }, {root, threshold: .01, rootMargin: '0px 0px -4% 0px'});
        qa('.mid-section-heading, .mid-letter-layout, .mid-video-slot').forEach(el => {
          el.classList.add('mid-reveal');
          observer.observe(el);
        });
      }
    }
    const surpriseEl = q('.mid-surprise');
    surpriseEl.querySelector('p').textContent = surprise || 'Cuando llegue la medianoche, te espera mi último regalo.';
    if (audio) {
      const player = q('.mid-music-player'), toggle = q('.mid-music-toggle'), seek = q('.mid-music-seek');
      const formatTime = seconds => {
        if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
        return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
      };
      q('.mid-track-title').textContent = options.trackTitle || 'Heavenly';
      q('.mid-track-artist').textContent = options.trackArtist || 'Cigarettes After Sex';
      const syncMusic = () => {
        const playing = !audio.paused && !audio.ended;
        player.classList.toggle('is-playing', playing);
        toggle.textContent = playing ? 'Ⅱ' : '▶';
        toggle.setAttribute('aria-label', playing ? 'Pausar canción' : 'Reproducir canción');
        const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
        seek.max = Math.max(1, Math.floor(duration));
        seek.value = Math.floor(audio.currentTime || 0);
        seek.style.setProperty('--music-progress', (duration ? audio.currentTime / duration * 100 : 0) + '%');
        q('.mid-music-time').textContent = formatTime(audio.currentTime) + ' / ' + formatTime(duration);
      };
      const fadeIn = () => {
        clearInterval(fadeTimer);
        let volume = Math.min(.72, Math.max(.05, audio.volume || .05));
        fadeTimer = setInterval(() => {
          volume = Math.min(.72, volume + .09);
          try { audio.volume = volume; } catch (_) {}
          if (volume >= .72) clearInterval(fadeTimer);
        }, 85);
      };
      on(audio, 'play', () => { fadeIn(); syncMusic(); });
      on(audio, 'pause', () => { clearInterval(fadeTimer); syncMusic(); });
      ['timeupdate', 'loadedmetadata', 'durationchange', 'ended'].forEach(event => on(audio, event, syncMusic));
      on(audio, 'error', () => {
        q('.mid-track-artist').textContent = 'No se pudo reproducir la canción.';
        syncMusic();
      });
      on(toggle, 'click', () => {
        if (!audio.paused) audio.pause();
        else {
          if (audio.ended) audio.currentTime = 0;
          try { audio.volume = .05; } catch (_) {}
          const play = audio.play();
          if (play && play.catch) play.catch(() => syncMusic());
        }
      });
      on(seek, 'input', () => {
        if (Number.isFinite(audio.duration) && audio.duration > 0) audio.currentTime = +seek.value;
        syncMusic();
      });
      syncMusic();
      if (!audio.paused) fadeIn();
    }
    const clockTime = () => (hour || 12) + ':' + String(minute).padStart(2, '0');
    const handAngles = () => [hour * 30 + minute * .5, minute * 6];
    const paintHands = (h, m) => {
      hourHand.setAttribute('transform', 'rotate(' + h + ' 300 300)');
      minuteHand.setAttribute('transform', 'rotate(' + m + ' 300 300)');
    };
    const sync = () => {
      paintHands(...handAngles());
      const readout = q('.mid-time-readout');
      if (readout) readout.textContent = clockTime();
      if (hourInput) hourInput.value = hour;
      if (minuteInput) minuteInput.value = minute;
      const hOut = q('.mid-hour-out'), mOut = q('.mid-minute-out');
      if (hOut) hOut.textContent = hour || 12;
      if (mOut) mOut.textContent = String(minute).padStart(2, '0');
    };
    const stopSpin = () => { if (spin) cancelAnimationFrame(spin); spin = 0; root.classList.remove('mid-spinning'); };
    const celebrate = () => {
      celebrated = true;
      surpriseEl.hidden = false;
      if (reduced) return;
      root.classList.add('mid-celebrating');
      clearTimeout(showerTimer);
      showerTimer = setTimeout(() => root.classList.remove('mid-celebrating'), 7500);
      stage.querySelectorAll('.mid-burst').forEach(el => el.remove());
      const burst = document.createElement('div');
      burst.className = 'mid-burst';
      burst.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < 70; i++) {
        const star = document.createElement('i'), a = i * 2.39996, r = 100 + (i % 13) * 19;
        star.style.setProperty('--dx', Math.cos(a) * r + 'px');
        star.style.setProperty('--dy', Math.sin(a) * r + 'px');
        star.style.setProperty('--turn', (i % 2 ? 1 : -1) * 220 + 'deg');
        star.style.setProperty('--delay', (i % 9) * .035 + 's');
        burst.appendChild(star);
      }
      stage.appendChild(burst);
      clearTimeout(burstTimer);
      burstTimer = setTimeout(() => burst.remove(), 5000);
    };
    const setTime = (h, m) => {
      hour = mod(h, 12); minute = mod(m, 60); sync();
      if (hour === 0 && minute === 0) {
        if (!celebrated) celebrate();
      } else {
        celebrated = false; surpriseEl.hidden = true;
      }
    };
    const syncRealClock = () => {
      const d = new Date();
      hour = d.getHours() % 12;
      minute = d.getMinutes();
      sync();
    };
    if (!preview) syncRealClock();
    else sync();

    if (preview) {
      on(hourInput, 'input', () => { stopSpin(); setTime(+hourInput.value, minute); });
      on(minuteInput, 'input', () => { stopSpin(); setTime(hour, +minuteInput.value); });
      on(svg, 'pointerdown', e => {
        const hand = e.target.closest('[data-hand]');
        if (!hand) return;
        e.preventDefault(); stopSpin(); dragging = hand.dataset.hand;
        svg.setPointerCapture(e.pointerId);
      });
      on(svg, 'pointermove', e => {
        if (!dragging) return;
        const r = svg.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        const angle = mod(Math.atan2(x, -y) * 180 / Math.PI, 360);
        if (dragging === 'minute') setTime(hour, Math.round(angle / 6) % 60);
        else setTime(Math.round((angle - minute * .5) / 30), minute);
      });
      const endDrag = () => { dragging = null; };
      on(svg, 'pointerup', endDrag);
      on(svg, 'pointercancel', endDrag);
      on(svg, 'lostpointercapture', endDrag);
      const tilt = (x, y) => {
        stage.style.setProperty('--tilt-x', Math.max(-18, Math.min(18, x)) + 'deg');
        stage.style.setProperty('--tilt-y', Math.max(-22, Math.min(22, y)) + 'deg');
      };
      on(stage, 'pointerdown', e => {
        if (reduced || e.target.closest('[data-hand]')) return;
        orbit = {x: e.clientX, y: e.clientY, id: e.pointerId};
        stage.setPointerCapture(e.pointerId);
      });
      on(stage, 'pointermove', e => {
        if (reduced || dragging) return;
        if (orbit) {
          tilt((orbit.y - e.clientY) * .18, (e.clientX - orbit.x) * .18);
          return;
        }
        if (e.pointerType !== 'mouse') return;
        const r = stage.getBoundingClientRect();
        tilt(((e.clientY - r.top) / r.height - .5) * -9, ((e.clientX - r.left) / r.width - .5) * 9);
      });
      const endOrbit = () => { orbit = null; tilt(0, 0); };
      on(stage, 'pointerup', endOrbit);
      on(stage, 'pointercancel', endOrbit);
      on(stage, 'lostpointercapture', endOrbit);
      on(stage, 'pointerleave', () => { if (!orbit) tilt(0, 0); });
      on(q('.mid-spin'), 'click', () => {
        stopSpin();
        if (hour === 0 && minute === 0) { celebrate(); return; }
        if (reduced) { setTime(0, 0); return; }
        const [h0, m0] = handAngles();
        const ht = Math.ceil((h0 + 180) / 360) * 360, mt = Math.ceil((m0 + 720) / 360) * 360;
        const begin = performance.now();
        root.classList.add('mid-spinning');
        const animate = t => {
          const p = Math.min(1, (t - begin) / 4200);
          const ease = 1 - Math.pow(1 - p, 3);
          paintHands(h0 + (ht - h0) * ease, m0 + (mt - m0) * ease);
          if (p < 1) spin = requestAnimationFrame(animate);
          else { spin = 0; root.classList.remove('mid-spinning'); setTime(0, 0); }
        };
        spin = requestAnimationFrame(animate);
      });
    } else {
      qa('[data-hand]').forEach(el => { el.style.cursor = 'default'; });
    }

    const scrollTo = el => el && el.scrollIntoView({behavior: reduced ? 'auto' : 'smooth', block: 'start'});
    qa('.mid-to-letters').forEach(b => on(b, 'click', () => scrollTo(q('.mid-letters'))));
    on(q('.mid-video-jump'), 'click', () => scrollTo(q('.mid-final')));
    qa('.mid-back').forEach(b => on(b, 'click', () => {
      if (typeof options.onClose === 'function') options.onClose();
    }));

    const reader = q('.mid-reader');
    const readerEmpty = q('.mid-reader-empty');
    const openLetter = (index, move = true) => {
      if (index < 0 || index >= previousCount || !items[index]) return;
      selected = index; reader.hidden = false; readerEmpty.hidden = true;
      q('.mid-reader-label').textContent = (hasMoments ? 'MOMENTO ' : 'CARTA ') + String(index + 1).padStart(2, '0') + ' · ' + items[index].label;
      q('.mid-reader-text').textContent = items[index].text;
      q('.mid-prev').disabled = index === 0;
      q('.mid-next').disabled = index + 1 >= previousCount;
      qa('.mid-letter').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.index === index)));
      if (!reduced && reader.animate) {
        reader.animate([{opacity: .45, transform: 'translateY(9px)'}, {opacity: 1, transform: 'translateY(0)'}],
          {duration: 450, easing: 'cubic-bezier(.2,.7,.2,1)'});
      }
      if (move) {
        if (matchMedia('(max-width: 760px)').matches) scrollTo(reader);
        reader.focus({preventScroll: true});
      }
    };
    on(q('.mid-letter-grid'), 'click', e => {
      const b = e.target.closest('.mid-letter');
      if (b && !b.disabled) openLetter(+b.dataset.index);
    });
    on(q('.mid-prev'), 'click', () => openLetter(selected - 1, false));
    on(q('.mid-next'), 'click', () => openLetter(selected + 1, false));
    const previewSelect = q('.mid-preview-hour');
    if (previewSelect) {
      previewSelect.value = simulated === null ? 'real' : String(simulated);
      on(previewSelect, 'change', () => {
        simulated = previewSelect.value === 'real' ? null : +previewSelect.value;
        updateLetters();
      });
    }
    const updateLetters = () => {
      if (!preview) syncRealClock();
      const time = Date.now();
      const simHour = simulated;
      const curHour = simHour !== null ? simHour : (time < start ? -1 : time >= end ? 24 : new Date(time).getHours());
      const count = items.filter(it => curHour >= it.hour).length;
      const videoOpen = simHour !== null ? simHour >= 24 : time >= end;
      if (simHour !== null) {
        const curItem = items.find(it => it.hour === simHour);
        q('.mid-countdown').textContent = 'Vista de prueba · ' +
          (videoOpen ? '24 de diciembre' : curItem ? curItem.label : hourLabel(simHour));
      } else if (videoOpen) q('.mid-countdown').textContent = 'Ya llegó el día 24. Tu último regalo está listo.';
      else if (time < start) q('.mid-countdown').textContent = 'El primer momento se abre el 23 de diciembre a las 00:00.';
      else if (count >= totalItems) {
        const seconds = Math.max(0, Math.ceil((end - time) / 1000));
        const hh = Math.floor(seconds / 3600), mm = Math.floor(seconds % 3600 / 60), ss = seconds % 60;
        q('.mid-countdown').textContent = 'Video del día 24 en ' +
          [hh, mm, ss].map(n => String(n).padStart(2, '0')).join(':');
      } else {
        const nextHour = new Date(start);
        nextHour.setHours(items[count].hour, 0, 0, 0);
        const next = Math.min(end, nextHour.getTime());
        const seconds = Math.max(0, Math.ceil((next - time) / 1000));
        const hh = Math.floor(seconds / 3600), mm = Math.floor(seconds % 3600 / 60), ss = seconds % 60;
        q('.mid-countdown').textContent = 'Próximo momento (' + items[count].label + ') en ' +
          [hh, mm, ss].map(n => String(n).padStart(2, '0')).join(':');
      }
      if (count !== previousCount) {
        previousCount = count;
        q('.mid-letter-grid').innerHTML = items.map((it, i) =>
          '<button type="button" class="mid-letter' + (i < count ? ' is-open' : '') + '" data-index="' + i +
          '" aria-pressed="' + (i === selected) + '"' + (i < count ? '' : ' disabled') + '>' +
          envelopeArt() + '<strong>' + it.label + '</strong><small>' +
          (i < count ? 'Abrir sobre' : hourLabel(it.hour)) + '</small></button>'
        ).join('');
        if (selected >= count) { selected = -1; reader.hidden = true; readerEmpty.hidden = false; }
        else if (selected >= 0) openLetter(selected, false);
      }
      if (videoOpen !== previousVideo) {
        previousVideo = videoOpen;
        q('.mid-final').hidden = !videoOpen;
        q('.mid-video-jump').hidden = !videoOpen;
        if (videoCleanup) { videoCleanup(); videoCleanup = null; }
        if (videoOpen) {
          videoCleanup = mountFinalVideo(q('.mid-video-slot'), finalVideo);
          const video = q('.mid-video-slot video');
          if (video && audio) on(video, 'play', () => audio.pause());
        }
      }
    };
    updateLetters();
    const timer = setInterval(updateLetters, 1000);
    return () => {
      controller.abort(); clearInterval(timer); stopSpin(); clearTimeout(burstTimer); clearTimeout(showerTimer);
      clearInterval(fadeTimer);
      if (audio) { audio.pause(); audio.removeAttribute('src'); audio.load(); }
      if (scrollFrame) cancelAnimationFrame(scrollFrame);
      if (observer) observer.disconnect();
      if (videoCleanup) videoCleanup();
      container.innerHTML = '';
    };
  }

  window.mountMidnight = mountMidnight;
  window.mountFinalVideo = mountFinalVideo;
})();

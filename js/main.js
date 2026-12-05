/* ============================================================
   ZARYA-7 // main.js
   Vanilla JS. No dependencies.
   ============================================================ */
(() => {
  'use strict';

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];

  /* ============================================================
     1. BOOT SEQUENCE
     ============================================================ */
  const boot    = $('#boot');
  const bootLog = $('#bootLog');
  const bootBar = $('#bootBar');
  const bootPct = $('#bootPct');

  const bootLines = [
    'NIGHT CITY OS v2.0.77 — cold start',
    'mounting <b>/dev/neuro</b> ..................... <i>OK</i>',
    'handshake with <b>Z7-SUBNET-09</b> ............... <i>OK</i>',
    'decrypting dossier packets ............. <i>4/4 OK</i>',
    'checking chrome licenses ................ <i>FAILED</i>',
    '  ↳ continuing anyway',
    'ping city grid · 21ms · 18.4M souls ..... <i>LIVE</i>',
    'warning: signal is being watched',
    'welcome to <b>ZARYA-7</b>.'
  ];

  function endBoot() {
    boot.classList.add('done');
    document.body.classList.remove('is-locked');
    setTimeout(() => { boot.style.display = 'none'; }, 700);
    startAmbientHint();
  }

  function runBoot() {
    if (reduced) { endBoot(); return; }
    document.body.classList.add('is-locked');
    let i = 0, pct = 0;
    const timer = setInterval(() => {
      pct = Math.min(100, pct + rand(7, 19));
      bootBar.style.width = pct + '%';
      bootPct.textContent = String(Math.floor(pct)).padStart(2, '0') + '%';
      if (i < bootLines.length) {
        const p = document.createElement('div');
        p.innerHTML = bootLines[i];
        bootLog.appendChild(p);
        bootLog.scrollTop = bootLog.scrollHeight;
        i++;
      }
      if (pct >= 100 && i >= bootLines.length) {
        clearInterval(timer);
        setTimeout(endBoot, 380);
      }
    }, 190);
    boot.addEventListener('click', () => { clearInterval(timer); endBoot(); }, { once: true });
  }
  runBoot();

  /* ============================================================
     2. CLOCK + NETSTAT
     ============================================================ */
  const clock = $('#clock');
  function tickClock() {
    const d = new Date();
    clock.textContent = [d.getHours(), d.getMinutes(), d.getSeconds()]
      .map(n => String(n).padStart(2, '0')).join(':');
  }
  tickClock();
  setInterval(tickClock, 1000);

  /* ============================================================
     3. SCROLL: header, progress, reveal, nav active
     ============================================================ */
  const head = $('#siteHead');
  const scrollBar = $('#scrollBar');
  const revealEls = $$('.reveal');
  const navLinks = $$('[data-nav]');
  const sections = navLinks.map(a => $(a.getAttribute('href'))).filter(Boolean);

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  revealEls.forEach(el => io.observe(el));

  function onScroll() {
    const y = scrollY;
    const h = document.documentElement.scrollHeight - innerHeight;
    scrollBar.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    head.classList.toggle('shrunk', y > 40);

    let current = null;
    sections.forEach(sec => {
      if (sec.getBoundingClientRect().top <= innerHeight * 0.35) current = sec.id;
    });
    navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + current));
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ============================================================
     4. MOBILE NAV
     ============================================================ */
  const burger = $('#burger'), nav = $('#nav');
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', String(open));
  });
  nav.addEventListener('click', e => {
    if (e.target.closest('a')) {
      nav.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
    }
  });

  /* ============================================================
     5. CUSTOM CURSOR HUD
     ============================================================ */
  const hud = $('#cursorHud');
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    let cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy;
    addEventListener('mousemove', e => {
      tx = e.clientX; ty = e.clientY;
      document.body.classList.add('cursor-on');
    }, { passive: true });
    (function loop() {
      cx += (tx - cx) * 0.22;
      cy += (ty - cy) * 0.22;
      hud.style.transform = `translate3d(${cx}px,${cy}px,0)`;
      requestAnimationFrame(loop);
    })();
    const hotSel = 'a,button,input,textarea,.d-card,.aug,.faction';
    addEventListener('mouseover', e => {
      document.body.classList.toggle('cursor-hot', !!e.target.closest(hotSel));
    }, { passive: true });
  }

  /* ============================================================
     6. HERO: typer + counters + random glitch
     ============================================================ */
  const typer = $('#typer');
  const phrases = [
    'THE CITY IS LISTENING',
    'EVERY STREET HAS A PRICE',
    'NO EXITS, ONLY TERMS',
    'BORROWED LIGHT, OWNED PEOPLE'
  ];
  let pi = 0, ci = 0, deleting = false;
  function typeLoop() {
    const word = phrases[pi];
    typer.textContent = word.slice(0, ci);
    if (!deleting) {
      ci++;
      if (ci > word.length) { deleting = true; return setTimeout(typeLoop, 1900); }
    } else {
      ci--;
      if (ci < 0) { deleting = false; ci = 0; pi = (pi + 1) % phrases.length; return setTimeout(typeLoop, 320); }
    }
    setTimeout(typeLoop, deleting ? 26 : 58);
  }
  if (!reduced) setTimeout(typeLoop, 900); else typer.textContent = phrases[0];

  // counters
  const fmtCompact = n => n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : String(n);
  const counterIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = Number(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      const compact = el.dataset.format === 'compact';
      const dur = 1500, t0 = performance.now();
      const step = now => {
        const p = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        const val = Math.round(target * eased);
        el.textContent = compact ? fmtCompact(val) : String(val).padStart(target < 10 ? 2 : 1, '0') + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      counterIO.unobserve(el);
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach(el => counterIO.observe(el));

  // periodic glitch flash
  const glitchBar = $('.fx-glitchbar');
  if (!reduced) {
    setInterval(() => {
      if (Math.random() > 0.55) {
        glitchBar.classList.remove('on');
        void glitchBar.offsetWidth;
        glitchBar.classList.add('on');
      }
    }, 5200);
  }

  /* ============================================================
     7. TICKER — duplicate content for seamless loop
     ============================================================ */
  const track = $('#tickerTrack');
  if (track) track.innerHTML += track.innerHTML;

  /* ============================================================
     8. DISTRICT DATA + MODAL
     ============================================================ */
  const districts = {
    'neon-tokmak': {
      code: 'SEC-04', threat: 3, img: 'assets/img/district-street.jpg',
      title: 'NEON TOKMAK',
      desc: 'A permanent night market built into the bones of a dead tram depot. Two hundred stalls, four hundred knife fights a week, and a rumour economy that runs faster than the corporate wire. If it exists, somebody here is selling it — usually twice, usually still warm.',
      stats: [['POPULATION', '2.4M'], ['CONTROLLED BY', 'THE KOLLEKTIV'], ['CURFEW', 'NONE'], ['AVG. RENT', '1,100 Ǝ/wk']],
      note: 'Recommendation: do not ask what the meat is. Do not film the meat.'
    },
    'kombinat': {
      code: 'SEC-09', threat: 5, img: 'assets/img/district-corp.jpg',
      title: 'KOMBINAT 9',
      desc: 'The Osnova Holdings stack: eleven towers fused into one continuous building, ringed by a private security cordon and the only air in the city that is filtered twice. Employees live, eat and die on company floors. Their badges keep working after they do.',
      stats: [['POPULATION', '310K'], ['CONTROLLED BY', 'OSNOVA HOLDINGS'], ['CURFEW', '24/7 INTERNAL'], ['AVG. RENT', 'COMPANY-SUBSIDISED']],
      note: 'Access requires a sponsor, a badge, or a very good lie. All three are for sale.'
    },
    'badlands': {
      code: 'SEC-00', threat: 2, img: 'assets/img/district-badlands.jpg',
      title: 'THE VOID',
      desc: 'Everything past the wall. Solar farms that no one guards, a highway that goes nowhere in both directions, and a horizon that still shows the sky colour it was before the reactors. Nomads run the convoys. The convoys run everything else.',
      stats: [['POPULATION', '48K'], ['CONTROLLED BY', 'NOMAD CONVOYS'], ['CURFEW', 'SUNSET (SELF-IMPOSED)'], ['AVG. RENT', 'ONE FAVOUR']],
      note: 'No corp signal past marker 12. Some people find that relaxing. Most find it fatal.'
    },
    'chrome-ward': {
      code: 'SEC-07', threat: 4, img: 'assets/img/ripperdoc.jpg',
      title: 'CHROME WARD',
      desc: 'Eight blocks of ripperdoc clinics, recovery beds and parts shops, built under the old hospital after it lost its license. The medicine is real. The anaesthetic is negotiable. Nobody leaves with the same body they walked in with.',
      stats: [['POPULATION', '920K'], ['CONTROLLED BY', 'UNION OF DOCS'], ['CURFEW', 'NONE'], ['AVG. OP COST', '3,200 Ǝ']],
      note: 'Ask for the second-hand tier. Ask to see it working first.'
    }
  };
  const spectre = {
    code: 'Z7-0X-0001', threat: 5, img: 'assets/img/character-cyberpsycho.jpg',
    title: 'SPECTRE',
    desc: 'Real name redacted by four separate courts and one bribe. Ex-Osnova counter-intel, walked out with the client list and a modified neural bridge. Forty-one confirmed jobs. Zero confirmed photographs. Takes work from the people the contracts forget.',
    stats: [['STATUS', 'ACTIVE'], ['CHROME', '71%'], ['BOUNTY', '40,000 Ǝ'], ['LAST SEEN', 'SEC-04']],
    note: 'If you are reading this file, she already knows you opened it.'
  };

  const modal = $('#modal');
  let lastFocus = null;

  function openModal(data) {
    lastFocus = document.activeElement;
    $('#modalMedia').style.backgroundImage = `url('${data.img}')`;
    $('#modalCode').textContent = data.code;
    const t = $('#modalThreat');
    t.textContent = 'THREAT ' + data.threat;
    t.className = 'lv lv--' + data.threat;
    $('#modalTitle').textContent = data.title;
    $('#modalDesc').textContent = data.desc;
    $('#modalStats').innerHTML = data.stats
      .map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('');
    $('#modalNote').textContent = '// ' + data.note;
    modal.hidden = false;
    document.body.classList.add('is-locked');
    $('.modal__close', modal).focus();
  }
  function closeModal() {
    modal.hidden = true;
    if ($('#feedModal').hidden) document.body.classList.remove('is-locked');
    if (lastFocus) lastFocus.focus();
  }

  $$('[data-district]').forEach(btn => {
    btn.addEventListener('click', () => {
      const d = districts[btn.dataset.district];
      if (d) openModal(d);
    });
  });
  $$('[data-open-file]').forEach(btn => {
    btn.addEventListener('click', () => openModal(spectre));
  });
  $$('[data-close]').forEach(el => el.addEventListener('click', closeModal));
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  }, true);

  /* ============================================================
     9. CYBERWARE LOADOUT BUILDER
     ============================================================ */
  const augList = $('#augList');
  const loadBar = $('#loadBar');
  const loadPct = $('#loadPct');
  const loadStatus = $('#loadStatus');
  const loadList = $('#loadList');
  const installed = new Map();

  const statusFor = p => {
    if (p === 0)  return ['STATUS: BASELINE HUMAN', ''];
    if (p < 40)   return ['STATUS: ENHANCED · STABLE', ''];
    if (p < 70)   return ['STATUS: HEAVILY CHROMED · MONITORED', ''];
    if (p < 85)   return ['STATUS: NEURAL DRIFT DETECTED', 'hot'];
    if (p < 101)  return ['STATUS: CYBERPSYCHOSIS RISK — CRITICAL', 'crit'];
    return ['STATUS: YOU ARE NOT THE PILOT ANYMORE', 'crit'];
  };

  function renderLoad() {
    let total = 0;
    installed.forEach((_, name) => {
      const aug = augList.querySelector(`[data-name="${CSS.escape(name)}"]`);
      if (aug) total += Number(aug.dataset.load);
    });
    const pct = Math.min(100, total);

    loadBar.style.width = pct + '%';
    loadBar.classList.toggle('hot', pct >= 70 && pct < 85);
    loadBar.classList.toggle('crit', pct >= 85);
    loadPct.textContent = total + '%';

    const [txt, cls] = statusFor(total);
    loadStatus.textContent = txt;
    loadStatus.className = 'loadout__status ' + cls;

    if (installed.size === 0) {
      loadList.innerHTML = '<span class="muted">No implants installed.</span>';
    } else {
      loadList.innerHTML = [...installed.keys()].map(k =>
        `<span class="chip"><b>${k.split(' \u2014 ')[0]}</b><button data-remove="${k}" aria-label="Remove ${k}">✕</button></span>`
      ).join('');
    }

    if (total >= 85 && !renderLoad.warned) {
      renderLoad.warned = true;
      toast('NEURAL LOAD CRITICAL — ripperdoc notified');
    }
    if (total < 85) renderLoad.warned = false;
  }

  augList.addEventListener('click', e => {
    const aug = e.target.closest('.aug');
    if (!aug) return;
    const key = aug.dataset.name;
    if (installed.has(key)) { installed.delete(key); aug.classList.remove('on'); }
    else { installed.set(key, true); aug.classList.add('on'); }
    renderLoad();
  });
  loadList.addEventListener('click', e => {
    const b = e.target.closest('[data-remove]');
    if (!b) return;
    const key = b.dataset.remove;
    installed.delete(key);
    const aug = $(`[data-name="${CSS.escape(key)}"]`);
    if (aug) aug.classList.remove('on');
    renderLoad();
  });

  // animate bars when dataslab enters
  const slab = $('.dataslab');
  if (slab) {
    new IntersectionObserver((en, ob) => {
      en.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); ob.disconnect(); } });
    }, { threshold: .3 }).observe(slab);
  }

  /* ============================================================
     10. TOAST
     ============================================================ */
  const toastEl = $('#toast'), toastMsg = $('#toastMsg');
  let toastTimer;
  function toast(msg) {
    toastMsg.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3600);
  }

  /* ============================================================
     11. TERMINAL FORM
     ============================================================ */
  const form = $('#transmitForm');
  const termBody = $('#termBody');
  const handle = $('#fHandle'), payload = $('#fPayload'), channel = $('#fChannel');

  function termLine(html, cls = '') {
    const p = document.createElement('p');
    p.className = 'term-line ' + cls;
    p.innerHTML = html;
    termBody.appendChild(p);
    termBody.scrollTop = termBody.scrollHeight;
    return p;
  }

  async function typeLine(text, cls = '') {
    const p = termLine('', cls);
    for (let i = 0; i < text.length; i++) {
      p.innerHTML = text.slice(0, i + 1);
      await new Promise(r => setTimeout(r, 11));
    }
  }

  form.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      form.reset();
      [handle, payload, channel].forEach(f => f.classList.remove('err'));
      termLine('<span class="c-dim"># buffer wiped · nothing sent</span>');
    }
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) form.requestSubmit();
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    [handle, payload].forEach(f => f.classList.toggle('err', !f.value.trim()));
    if (!handle.value.trim() || !payload.value.trim()) {
      termLine('<span class="c-m">ERR</span> missing handle or payload — aborted');
      toast('TRANSMISSION FAILED — FIELD EMPTY');
      return;
    }
    const btn = $('button[type="submit"]', form);
    btn.disabled = true;
    termLine(`<span class="c-dim"># packing payload from</span> <span class="c-y">${escapeHtml(handle.value.trim())}</span>`);
    await typeLine('encrypting ·· ████████████ 100%', 'c-c');
    await typeLine('routing via 7 hops · z7-subnet-09', 'c-c');
    await typeLine('<span class="c-ok">DELIVERED</span> · 12–48h response window · stay offline', '');
    toast('PAYLOAD DELIVERED — DO NOT REPLY FROM YOUR HOME NODE');
    form.reset();
    setTimeout(() => { btn.disabled = false; }, 1200);
  });

  const escapeHtml = s => s.replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // footer feed
  const feedForm = $('#feedForm'), feedMsg = $('#feedMsg');
  feedForm.addEventListener('submit', e => {
    e.preventDefault();
    const input = $('input', feedForm);
    if (!input.value.trim() || !input.checkValidity()) {
      feedMsg.style.color = 'var(--m)';
      feedMsg.textContent = 'INVALID NODE ADDRESS';
      return;
    }
    feedMsg.style.color = '#3ddc84';
    feedMsg.textContent = 'LINKED — FIRST TRANSMISSION AT 04:00';
    toast('WIRE LINK ESTABLISHED');
    feedForm.reset();
  });

  /* ============================================================
     12. FEED MODAL — procedural city cam on canvas
     ============================================================ */
  const feedModal = $('#feedModal');
  const canvas = $('#feedCanvas');
  const ctx = canvas.getContext('2d');
  const feedCaption = $('#feedCaption');
  const feedTime = $('#feedTime');
  let feedRAF = null, feedStart = 0;

  const captions = [
    'CAM 09 · SKYLINE GRID · SECTOR 09',
    'TRAFFIC PATTERN NOMINAL · 88% DENSITY',
    'UNREGISTERED TRANSPONDER DETECTED',
    'CORP-SEC PATROL · AVOID CAMERA',
    'RAIN ADVISORY · ACID CLASS 2',
    'SIGNAL INTERFERENCE · 87.7 FM'
  ];

  const buildings = [];
  const layers = [
    { count: 26, hMin: 0.22, hMax: 0.52, w: [60, 130], speed: 4,  shade: '#0a0f1a', win: 'rgba(252,238,10,.55)', alpha: 1 },
    { count: 20, hMin: 0.30, hMax: 0.78, w: [48, 110], speed: 12, shade: '#0b1220', win: 'rgba(0,240,255,.55)', alpha: .9 },
    { count: 14, hMin: 0.40, hMax: 0.95, w: [70, 150], speed: 26, shade: '#070a12', win: 'rgba(255,42,109,.5)',  alpha: .8 }
  ];

  function buildCity() {
    buildings.length = 0;
    const W = canvas.width, H = canvas.height;
    layers.forEach((L, li) => {
      let x = -260;
      while (x < W + 260) {
        const w = rand(L.w[0], L.w[1]);
        const h = rand(L.hMin, L.hMax) * H;
        const wins = [];
        const cols = Math.max(2, Math.floor(w / 16));
        const rows = Math.max(4, Math.floor(h / 22));
        for (let c = 0; c < cols; c++) {
          for (let r = 0; r < rows; r++) {
            if (Math.random() < 0.34) {
              wins.push([c, r, Math.random() < 0.1 ? 1 : 0, Math.random() * 6.28, 0.3 + Math.random() * 0.6]);
            }
          }
        }
        buildings.push({
          x, w, h, li, wins, cols, rows, L,
          seed: Math.random() * 100,
          antenna: Math.random() < 0.55 ? rand(14, 46) : 0,
          setback: Math.random() < 0.4 ? rand(0.12, 0.3) : 0
        });
        x += w + rand(3, 16);
      }
    });
    // ensure far-to-near ordering
    buildings.sort((a, b) => a.li - b.li);
  }

  const spinners = Array.from({ length: 7 }, () => ({
    x: rand(0, 1280), y: rand(60, 380), v: rand(0.4, 1.6), s: rand(.5, 1.1)
  }));

  function drawFeed(t) {
    const W = canvas.width, H = canvas.height;
    const time = (t - feedStart) / 1000;

    // --- sky
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#070d18');
    sky.addColorStop(.38, '#101827');
    sky.addColorStop(.58, '#2b1b31');
    sky.addColorStop(.74, '#11172a');
    sky.addColorStop(1, '#05070d');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

    // --- smog & city glow
    const g = ctx.createRadialGradient(W * .6, H * .66, 20, W * .6, H * .66, W * .7);
    g.addColorStop(0, 'rgba(255,60,120,.26)');
    g.addColorStop(.45, 'rgba(120,20,90,.10)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const g2 = ctx.createRadialGradient(W * .2, H * .5, 10, W * .2, H * .5, W * .4);
    g2.addColorStop(0, 'rgba(0,200,255,.12)');
    g2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);

    // --- buildings
    buildings.forEach(b => {
      const span = W + 520;
      let x = ((b.x - time * b.L.speed) % span + span) % span - 260;
      const hz = H * (b.li === 0 ? .80 : b.li === 1 ? .86 : .93);
      const y = hz - b.h;
      const shade = b.li === 0 ? '#0a1018' : b.li === 1 ? '#0b1220' : '#070a12';

      ctx.fillStyle = shade;
      ctx.fillRect(x, y, b.w, hz - y);

      // setback crown
      if (b.setback) {
        const sw = b.w * (1 - b.setback * 2);
        const sh = b.h * 0.16;
        ctx.fillRect(x + b.w * b.setback, y - sh, sw, sh);
      }

      // antenna + beacon
      if (b.antenna) {
        const ax = x + b.w * (b.li === 2 ? .7 : .35);
        ctx.fillStyle = shade;
        ctx.fillRect(ax, y - b.antenna - (b.setback ? b.h * .16 : 0), 2, b.antenna);
        const on = Math.sin(time * 2.6 + b.seed) > 0.2;
        ctx.fillStyle = on ? 'rgba(255,48,110,.95)' : 'rgba(255,48,110,.12)';
        ctx.fillRect(ax - 2, y - b.antenna - (b.setback ? b.h * .16 : 0) - 4, 6, 5);
        if (on) {
          const bg = ctx.createRadialGradient(ax + 1, y - b.antenna - 2, 1, ax + 1, y - b.antenna - 2, 22);
          bg.addColorStop(0, 'rgba(255,48,110,.45)');
          bg.addColorStop(1, 'rgba(255,48,110,0)');
          ctx.fillStyle = bg;
          ctx.beginPath(); ctx.arc(ax + 1, y - b.antenna - 2, 22, 0, 6.283); ctx.fill();
        }
      }

      // windows
      const cw = b.w / b.cols, rh = (hz - y) / b.rows;
      for (let i = 0; i < b.wins.length; i++) {
        const [c, r, special, ph, alpha] = b.wins[i];
        const flick = Math.sin(time * 1.7 + ph) > -0.9;
        if (!flick) continue;
        ctx.globalAlpha = alpha * (0.55 + 0.45 * Math.abs(Math.sin(ph + time)));
        ctx.fillStyle = special ? 'rgba(255,42,109,.85)' : b.L.win;
        ctx.fillRect(x + 5 + c * cw, y + 9 + r * rh, Math.max(2, cw * .26), Math.max(2.5, rh * .26));
      }
      ctx.globalAlpha = 1;

      // silhouette rim light
      ctx.fillStyle = b.li === 2 ? 'rgba(255,42,109,.10)' : 'rgba(0,240,255,.07)';
      ctx.fillRect(x, y, 1.5, hz - y);
    });

    // --- holographic billboards
    const boards = [[.10, 'rgba(252,238,10,.22)', 118, 66], [.40, 'rgba(0,240,255,.20)', 150, 80], [.72, 'rgba(255,42,109,.22)', 132, 74]];
    boards.forEach(([bx, col, bw, bh], i) => {
      const x = W * bx, y = H * (.14 + (i % 2) * .13);
      ctx.save();
      ctx.globalAlpha = .55 + .25 * Math.sin(time * 1.4 + i * 2);
      ctx.fillStyle = col;
      ctx.fillRect(x, y, bw, bh);
      ctx.strokeStyle = 'rgba(255,255,255,.5)';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(x, y, bw, bh);
      // fake glyph rows
      ctx.fillStyle = 'rgba(255,255,255,.62)';
      for (let k = 0; k < 4; k++) {
        ctx.fillRect(x + 12, y + 14 + k * 14, bw * (0.3 + ((i + k) % 3) * 0.2), 3.2);
      }
      // scanlines over board
      ctx.fillStyle = 'rgba(0,0,0,.28)';
      for (let yy = 0; yy < bh; yy += 4) ctx.fillRect(x, y + yy, bw, 1.4);
      ctx.restore();
    });

    // --- flying spinners w/ light trails
    spinners.forEach(s => {
      s.x += s.v * 2.6;
      if (s.x > W + 70) { s.x = -70; s.y = rand(50, 400); s.v = rand(.4, 1.6); }
      const trail = 110 * s.s;
      const grd = ctx.createLinearGradient(s.x - trail, s.y, s.x, s.y);
      grd.addColorStop(0, 'rgba(255,42,109,0)');
      grd.addColorStop(1, 'rgba(255,42,109,.85)');
      ctx.strokeStyle = grd; ctx.lineWidth = 2.2 * s.s;
      ctx.beginPath(); ctx.moveTo(s.x - trail, s.y); ctx.lineTo(s.x, s.y); ctx.stroke();
      const hull = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, 10 * s.s);
      hull.addColorStop(0, 'rgba(255,255,255,.95)');
      hull.addColorStop(.4, 'rgba(140,240,255,.55)');
      hull.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = hull;
      ctx.beginPath(); ctx.arc(s.x, s.y, 10 * s.s, 0, 6.283); ctx.fill();
      ctx.fillStyle = 'rgba(10,12,18,.95)';
      ctx.fillRect(s.x - 5 * s.s, s.y - 2.4 * s.s, 11 * s.s, 4.8 * s.s);
    });

    // --- wet street band
    const streetY = H * .82;
    const street = ctx.createLinearGradient(0, streetY, 0, H);
    street.addColorStop(0, 'rgba(14,16,26,0)');
    street.addColorStop(.35, 'rgba(20,22,34,.85)');
    street.addColorStop(1, 'rgba(4,5,10,.98)');
    ctx.fillStyle = street; ctx.fillRect(0, streetY - 40, W, H - streetY + 40);

    // reflected light pools
    [['rgba(252,238,10,.30)', .18], ['rgba(255,42,109,.34)', .5], ['rgba(0,240,255,.28)', .82]].forEach(([col, px]) => {
      const rg = ctx.createRadialGradient(W * px, H * .97, 4, W * px, H * .97, W * .22);
      rg.addColorStop(0, col);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.save();
      ctx.globalAlpha = .7;
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.ellipse(W * px, H * .97, W * .22, H * .10, 0, 0, 6.283); ctx.fill();
      ctx.restore();
    });

    // --- rain
    ctx.lineCap = 'round';
    for (let layer = 0; layer < 2; layer++) {
      const cnt = layer === 0 ? 120 : 90;
      ctx.strokeStyle = layer === 0 ? 'rgba(170,205,255,.16)' : 'rgba(200,225,255,.34)';
      ctx.lineWidth = layer === 0 ? 1 : 1.4;
      const spd = layer === 0 ? 520 : 820;
      for (let i = 0; i < cnt; i++) {
        const rx = ((i * 191.3 + time * spd * .32) % (W + 120)) - 60;
        const ry = ((i * 83.7 + time * spd) % (H + 60)) - 30;
        const len = layer === 0 ? 10 : 18;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - len * .2, ry + len);
        ctx.stroke();
      }
    }

    // --- signal tears
    if (Math.sin(time * .8) > .93) {
      const ty = rand(0, H);
      ctx.fillStyle = 'rgba(0,240,255,.12)';
      ctx.fillRect(0, ty, W, rand(2, 16));
      ctx.fillStyle = 'rgba(255,42,109,.09)';
      ctx.fillRect(0, ty + rand(8, 22), W, rand(1, 5));
    }
    // rolling bright scanline
    const sy = (time * 90) % (H + 40) - 20;
    const sg = ctx.createLinearGradient(0, sy, 0, sy + 40);
    sg.addColorStop(0, 'rgba(255,255,255,0)');
    sg.addColorStop(.5, 'rgba(210,235,255,.055)');
    sg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sg; ctx.fillRect(0, sy, W, 40);

    // --- vignette
    const v = ctx.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .95);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(0,0,0,.78)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);

    // --- corner HUD brackets
    ctx.strokeStyle = 'rgba(252,238,10,.5)';
    ctx.lineWidth = 2;
    const m = 26, L = 22;
    [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]].forEach(([x, y, dx, dy]) => {
      ctx.beginPath();
      ctx.moveTo(x + dx * L, y); ctx.lineTo(x, y); ctx.lineTo(x, y + dy * L);
      ctx.stroke();
    });

    feedRAF = requestAnimationFrame(drawFeed);
  }

  function startFeed() {
    feedModal.hidden = false;
    document.body.classList.add('is-locked');
    canvas.width = 1280; canvas.height = 720;
    buildCity();
    feedStart = performance.now();
    cancelAnimationFrame(feedRAF);
    feedRAF = requestAnimationFrame(drawFeed);

    let ci2 = 0;
    feedCaption.textContent = captions[0];
    clearInterval(startFeed.capTimer);
    startFeed.capTimer = setInterval(() => {
      ci2 = (ci2 + 1) % captions.length;
      feedCaption.textContent = captions[ci2];
    }, 3400);

    clearInterval(startFeed.clockTimer);
    startFeed.clockTimer = setInterval(() => {
      const d = new Date();
      feedTime.textContent = [d.getHours(), d.getMinutes(), d.getSeconds()]
        .map(n => String(n).padStart(2, '0')).join(':');
    }, 1000);
  }
  function stopFeed() {
    cancelAnimationFrame(feedRAF);
    clearInterval(startFeed.capTimer);
    clearInterval(startFeed.clockTimer);
    feedModal.hidden = true;
    document.body.classList.remove('is-locked');
  }

  ['#trailerBtn', '#trailerBtn2'].forEach(sel => {
    const b = $(sel);
    if (b) b.addEventListener('click', startFeed);
  });
  $('#feedStop').addEventListener('click', stopFeed);
  $$('[data-close]', feedModal).forEach(el => el.addEventListener('click', stopFeed));
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && !feedModal.hidden) stopFeed();
  }, true);

  /* ============================================================
     13. AMBIENT AUDIO — synthesized drone + rain (no assets)
     ============================================================ */
  const soundBtn = $('#soundBtn');
  let audioCtx = null, master = null, playing = false;

  function startAmbientHint() { /* available, but never autoplay */ }

  function buildAmbient() {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    master = audioCtx.createGain();
    master.gain.value = 0;
    master.connect(audioCtx.destination);

    // low drone: two detuned saws
    [55, 55.6, 82.4].forEach((f, i) => {
      const osc = audioCtx.createOscillator();
      osc.type = i === 2 ? 'triangle' : 'sawtooth';
      osc.frequency.value = f;
      const g = audioCtx.createGain();
      g.gain.value = i === 2 ? 0.035 : 0.055;
      const lp = audioCtx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 320; lp.Q.value = 2;
      const lfo = audioCtx.createOscillator();
      lfo.frequency.value = 0.045 + i * 0.02;
      const lfoG = audioCtx.createGain(); lfoG.gain.value = 70;
      lfo.connect(lfoG); lfoG.connect(lp.frequency);
      osc.connect(lp); lp.connect(g); g.connect(master);
      osc.start(); lfo.start();
    });

    // rain / city hiss
    const len = audioCtx.sampleRate * 3;
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * 0.5;
    const noise = audioCtx.createBufferSource();
    noise.buffer = buf; noise.loop = true;
    const nf = audioCtx.createBiquadFilter();
    nf.type = 'bandpass'; nf.frequency.value = 1400; nf.Q.value = 0.5;
    const ng = audioCtx.createGain(); ng.gain.value = 0.075;
    noise.connect(nf); nf.connect(ng); ng.connect(master);
    noise.start();

    // slow pad chord
    [220, 277.2, 329.6].forEach((f, i) => {
      const o = audioCtx.createOscillator();
      o.type = 'sine'; o.frequency.value = f;
      const g = audioCtx.createGain(); g.gain.value = 0.012;
      const trem = audioCtx.createOscillator();
      trem.frequency.value = 0.08 + i * 0.03;
      const tg = audioCtx.createGain(); tg.gain.value = 0.01;
      trem.connect(tg); tg.connect(g.gain);
      o.connect(g); g.connect(master);
      o.start(); trem.start();
    });
  }

  soundBtn.addEventListener('click', async () => {
    if (!audioCtx) buildAmbient();
    if (audioCtx.state === 'suspended') await audioCtx.resume();
    playing = !playing;
    soundBtn.setAttribute('aria-pressed', String(playing));
    const now = audioCtx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setTargetAtTime(playing ? 0.55 : 0, now, 1.2);
    toast(playing ? 'AMBIENT CHANNEL OPEN — 87.7 FM' : 'AMBIENT CHANNEL MUTED');
  });

  /* ============================================================
     14. EASTER EGG — type "zarya"
     ============================================================ */
  let keys = '';
  addEventListener('keydown', e => {
    if (!/^[a-z]$/i.test(e.key)) return;
    keys = (keys + e.key.toLowerCase()).slice(-8);
    if (keys.includes('zarya')) {
      document.documentElement.style.setProperty('--y', '#00f0ff');
      document.documentElement.style.setProperty('--c', '#fcee0a');
      toast('OVERRIDE ACCEPTED — CITY PALETTE INVERTED');
      keys = '';
    }
  });

  /* ============================================================
     15. MISC
     ============================================================ */
  // smooth anchor offset for fixed header
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const el = $(id);
      if (!el) return;
      e.preventDefault();
      const top = el.getBoundingClientRect().top + scrollY - (parseInt(getComputedStyle(document.documentElement).getPropertyValue('--head-h')) || 72) + 1;
      scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
    });
  });

  console.log('%c ZARYA-7 ', 'background:#fcee0a;color:#05060a;font-weight:bold;padding:2px 6px', '// you found the console. the city sees you.');
})();

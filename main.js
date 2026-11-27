/* Neha Pandey · desk portfolio
   Flow: loader → spotlight finds the desk → hover the objects → scroll (or press E) to walk into the monitor → desktop UI. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeIO = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const IMG = { w: 1672, h: 941 };
  // The monitor's screen, as four corners in image pixels (TL, TR, BR, BL).
  const QUAD = [[641, 122], [990, 108], [988, 310], [643, 300]];
  const FOCUS = { x: 815.5, y: 210 };
  const UI = { w: 1440, h: 900 };

  /* ---------------- content: featured work (from nehapandey.framer.website) ---------------- */
  const PROJECTS = [
    { id: 'adobe', title: 'Adobe Inc.', role: 'Design Internship', tags: ['Product Design', 'User Research', 'Figma'],
      desc: 'Developed feature modules to integrate font search and text styling decisions in Adobe’s leading Graphic Design tool.' },
    { id: 'tessell', title: 'Tessell', role: 'Interaction Designer', tags: ['Product Design', 'UX Research'],
      desc: 'Owned critical platform workflows at Tessell, including IAM modernization and end-to-end PDB lifecycle management, and helped establish a revamped design system.' },
    { id: 'trail', title: 'TRAIL', role: 'AI-based learning app', tags: ['UI-UX Design', 'Social Design', 'Research'],
      desc: 'Designed an AI-powered Edtech platform that creates a personalized learning environment in existing school systems.' },
    { id: 'wooqer', title: 'Wooqer', role: 'Lead UX Designer', tags: ['Product Design', 'UI & Interaction'],
      desc: 'Sole design lead for Otto, Wooqer’s AI decision-making companion, closely collaborating with product managers and engineers to develop an intuitive, scalable, enterprise-ready product.' },
    { id: 'antaran', title: 'TATA Antaran', role: 'Customize Handlooms', tags: ['Sustainability', 'Research', 'Social Design'],
      desc: 'Built a custom handloom ordering platform enabling direct, transparent artisan–consumer collaboration.' },
  ];
  const cover = p => `assets/covers/${p.id}.jpg`;

  /* ---------------- desk objects: polygons in image pixels ---------------- */
  // click behaviour comes later; for now every object reacts on hover (lift, sound, haptic).
  const SPOTS = [
    { id: 'window', name: 'The view', hint: 'Palms and afternoon light', snd: 'air', pts: [[0, 0], [362, 0], [392, 282], [0, 302]] },
    { id: 'piano', name: 'Keys', hint: 'Slide across to play', snd: 'piano', pts: [[0, 386], [386, 322], [432, 346], [426, 374], [300, 412], [0, 492]] },
    { id: 'shark', name: 'Shark plush', hint: 'Desk guardian', snd: 'squeak', tilt: -3, pts: [[46, 742], [100, 700], [180, 664], [214, 630], [246, 640], [252, 676], [320, 664], [352, 648], [378, 716], [302, 728], [282, 782], [180, 794], [68, 792]] },
    { id: 'chair', name: 'Take a seat', hint: 'It swivels', snd: 'creak', tilt: 1.5, pts: [[334, 432], [380, 400], [522, 410], [582, 446], [592, 580], [640, 586], [762, 558], [778, 592], [766, 700], [700, 762], [722, 872], [600, 941], [356, 932], [396, 800], [400, 620], [350, 560]] },
    { id: 'orchid', name: 'Orchids', hint: 'Watered on Sundays', snd: 'chime', tilt: 2, pts: [[428, 172], [470, 118], [522, 78], [582, 74], [628, 110], [622, 152], [600, 216], [602, 282], [566, 300], [562, 372], [480, 374], [474, 312], [444, 332], [408, 250]] },
    { id: 'monitor', name: 'Selected work', hint: 'Press E to walk up', snd: 'tick', pts: [[632, 112], [998, 100], [998, 322], [880, 330], [896, 374], [744, 376], [800, 330], [636, 312]] },
    { id: 'diary', name: 'Pressed-flower diary', hint: 'Overfilled, on purpose', snd: 'paper', tilt: -2, pts: [[500, 406], [630, 354], [656, 396], [642, 428], [520, 430]] },
    { id: 'keyboard', name: 'Keyboard', hint: 'Where the work gets typed', snd: 'click', pts: [[686, 384], [862, 370], [928, 386], [928, 414], [700, 410]] },
    { id: 'controller', name: 'Games', hint: 'After hours', snd: 'blip', tilt: 4, pts: [[666, 416], [690, 400], [762, 402], [774, 430], [762, 450], [730, 436], [700, 436], [680, 448]] },
    { id: 'ipad', name: 'Illustration', hint: 'Sketches in progress', snd: 'scribble', tilt: -1.5, pts: [[912, 442], [958, 354], [1112, 358], [1092, 456], [1150, 420], [1160, 430], [1130, 470], [940, 462]] },
    { id: 'laptop', name: 'Moodboards', hint: 'Orchids, interiors, type', snd: 'click', pts: [[1022, 330], [1134, 298], [1140, 184], [1264, 194], [1232, 330], [1238, 392], [1110, 406], [1030, 352]] },
    { id: 'books', name: 'Reading pile', hint: 'Fiction, mostly', snd: 'thud', tilt: 1.5, pts: [[1226, 400], [1262, 350], [1400, 338], [1412, 372], [1410, 462], [1230, 456]] },
    { id: 'kuromi', name: 'Kuromi', hint: 'Moral support', snd: 'pip', tilt: -5, pts: [[1404, 342], [1420, 308], [1446, 334], [1492, 328], [1502, 360], [1482, 400], [1484, 470], [1406, 470], [1400, 410]] },
  ];

  /* ---------------- sound + haptics (all synthesised, no audio files) ---------------- */
  let ac = null, soundOn = true;
  const audio = () => { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (ac && ac.state === 'suspended') ac.resume(); return ac; };
  function tone(f, dur = .18, type = 'sine', vol = .08, to = null, delay = 0) {
    if (!soundOn || !ac) return; const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + .03);
  }
  function noise(dur = .2, freq = 900, vol = .06, q = .8) {
    if (!soundOn || !ac) return; const n = Math.floor(ac.sampleRate * dur), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol;
    s.connect(f).connect(g).connect(ac.destination); s.start();
  }
  const PENTA = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3, 784, 880];
  const SND = {
    tick: () => tone(880, .07, 'square', .03), click: () => noise(.05, 2600, .08, 2), blip: () => { tone(520, .08, 'square', .04); tone(780, .1, 'square', .04, null, .08); },
    chime: () => { tone(1318, .5, 'sine', .05); tone(1976, .6, 'sine', .03, null, .06); }, squeak: () => tone(700, .16, 'sine', .07, 1500),
    creak: () => tone(120, .3, 'sawtooth', .03, 80), paper: () => noise(.22, 3200, .07, .5), thud: () => { tone(90, .16, 'sine', .12, 55); noise(.06, 500, .05); },
    pip: () => { tone(1568, .07, 'triangle', .06); tone(2093, .09, 'triangle', .05, null, .07); }, scribble: () => { noise(.09, 4200, .05, 3); setTimeout(() => noise(.12, 3600, .05, 3), 90); },
    air: () => noise(.7, 700, .04, .4), piano: i => tone(PENTA[clamp(i, 0, PENTA.length - 1)], .7, 'triangle', .09),
    whoosh: () => noise(1.6, 300, .08, .3), enter: () => { tone(196, .5, 'triangle', .08); tone(392, .7, 'triangle', .06, null, .12); },
    open: () => tone(660, .09, 'sine', .05, 990), close: () => tone(660, .09, 'sine', .04, 440),
  };
  const buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { } };

  /* ---------------- desktop UI ---------------- */
  const desktop = $('#desktop'), ui = $('.ui', desktop);
  let cur = 0;
  function renderFeatured(root = ui) {
    const p = PROJECTS[cur];
    $('.f-title', root).textContent = p.title; $('.f-role', root).textContent = p.role; $('.f-desc', root).textContent = p.desc;
    $('.f-tags', root).innerHTML = p.tags.map(t => `<span class="pill">${t}</span>`).join('');
    $('.f-pos', root).textContent = `${cur + 1} / ${PROJECTS.length}`;
    const im = $('.f-image img', root); im.src = cover(p); im.alt = `${p.title} cover`;
    $$('.row', root).forEach((r, i) => r.classList.toggle('sel', i === cur));
  }
  function go(d) { cur = (cur + d + PROJECTS.length) % PROJECTS.length; renderFeatured(); SND.tick(); mirror(); }
  $('.ww-rows', ui).innerHTML = PROJECTS.map((p, i) => `<button class="row" data-i="${i}"><img src="${cover(p)}" alt="" loading="lazy"><div><b>${p.title}</b><span>${p.role}</span></div><svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg></button>`).join('');
  renderFeatured();
  $('.f-prev', ui).addEventListener('click', e => { e.stopPropagation(); go(-1); });
  $('.f-next', ui).addEventListener('click', e => { e.stopPropagation(); go(1); });
  $('.featured', ui).addEventListener('click', () => openProject(cur));
  $('.featured', ui).addEventListener('keydown', e => { if (e.key === 'Enter') openProject(cur); });
  $('.ww-rows', ui).addEventListener('click', e => { const r = e.target.closest('.row'); if (!r) return; cur = +r.dataset.i; renderFeatured(); mirror(); openProject(cur); });

  const layer = $('.win-layer', ui), winTitle = $('.win-title', ui), winBody = $('.win-body', ui);
  function openWin(title, html) { winTitle.textContent = title; winBody.innerHTML = html; layer.hidden = false; SND.open(); $('.win-close', ui).focus(); }
  function closeWin() { if (layer.hidden) return false; layer.hidden = true; SND.close(); return true; }
  $('.win-close', ui).addEventListener('click', closeWin);
  layer.addEventListener('click', e => { if (e.target === layer) closeWin(); });
  function openProject(i) {
    const p = PROJECTS[i];
    openWin(p.title, `<img class="cover" src="${cover(p)}" alt=""><div><span class="eyebrow">${p.role}</span><h2>${p.title}</h2></div>
      <p class="big">${p.desc}</p><div class="f-tags">${p.tags.map(t => `<span class="pill">${t}</span>`).join('')}</div>
      <a class="btn" href="https://nehapandey.framer.website/" target="_blank" rel="noopener">See it on my current site ↗</a>
      <p class="note">The full case study will open here soon.</p>`);
  }
  const WINDOWS = {
    about: ['About me', `<p class="big">Hi, I’m Neha. A Product Designer who thinks beyond the obvious, designing products that scale thoughtfully and are built to last, not just launch.</p>
      <p>User experience designer and design researcher. Away from the screen: anime, crochet and crafts, cafe hunting, baking, psychology, theatrics, animation and illustration.</p>`],
    resume: ['Résumé', `<h2>Résumé</h2><p>Opens as a PDF in a new tab.</p><a class="btn" href="https://drive.google.com/file/d/1Jg3WO8DHdM2iLwJ_t5xKtauivsIsaB71/view" target="_blank" rel="noopener">Open résumé ↗</a>`],
    personal: ['Personal projects', `<h2>Sketchbook</h2><p>Personal projects are being moved onto this desk. Check back soon.</p>`],
    games: ['Games', `<h2>Library</h2><p>Games will live here. Nothing installed yet.</p>`],
    folder: ['Do not open', `<h2>You opened it.</h2><p>Curiosity noted. Something will live here soon.</p>`],
  };
  $$('.icon', ui).forEach(b => b.addEventListener('click', () => openWin(...WINDOWS[b.dataset.open])));
  $('.back', ui).addEventListener('click', () => travel(0));

  const tick = () => { const d = new Date(), t = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; $$('.clock').forEach(c => c.textContent = t); };
  tick(); setInterval(tick, 20000);

  /* The monitor in the illustration shows a live copy of the desktop, so the camera lands on the same picture. */
  const screen = $('#screen');
  function mirror() { const c = ui.cloneNode(true); $('.win-layer', c)?.remove(); $('.player', c).innerHTML = ''; c.inert = true; screen.replaceChildren(c); tick(); }
  function homography(w, h, q) {
    const s = [[0, 0], [w, 0], [w, h], [0, h]], A = [];
    for (let i = 0; i < 4; i++) { const [x, y] = s[i], [X, Y] = q[i]; A.push([x, y, 1, 0, 0, 0, -x * X, -y * X, X]); A.push([0, 0, 0, x, y, 1, -x * Y, -y * Y, Y]); }
    for (let c = 0; c < 8; c++) { let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]];
      for (let r = 0; r < 8; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k < 9; k++) A[r][k] -= f * A[c][k]; } }
    const [a, b, c2, d, e, f, g, hh] = A.map((r, i) => r[8] / r[i]);
    return `matrix3d(${a},${d},0,${g},${b},${e},0,${hh},0,0,1,0,${c2},${f},0,1)`;
  }
  screen.style.transform = homography(UI.w, UI.h, QUAD);
  mirror();

  /* ---------------- hotspots ---------------- */
  const spotsEl = $('#hotspots'), tag = $('#tag'), stage = $('#stage');
  let pianoKey = -1, tagTimer;
  SPOTS.forEach(s => {
    const xs = s.pts.map(p => p[0]), ys = s.pts.map(p => p[1]), pad = 14;
    const x0 = Math.max(0, Math.min(...xs) - pad), y0 = Math.max(0, Math.min(...ys) - pad), x1 = Math.min(IMG.w, Math.max(...xs) + pad), y1 = Math.min(IMG.h, Math.max(...ys) + pad);
    const poly = `polygon(${s.pts.map(([x, y]) => `${x - x0}px ${y - y0}px`).join(',')})`;
    const el = document.createElement('div'); el.className = 'spot'; el.dataset.id = s.id;
    el.style.cssText = `left:${x0}px;top:${y0}px;width:${x1 - x0}px;height:${y1 - y0}px;--tilt:${s.tilt || 0}deg`;
    el.innerHTML = `<div class="lift"><div class="piece" style="clip-path:${poly};background-position:${-x0}px ${-y0}px"></div></div><button class="hit" style="clip-path:${poly}" aria-label="${s.name}"></button>`;
    const hit = el.lastChild;
    const on = e => { el.classList.add('on'); showTag(s, e); if (s.snd !== 'piano') SND[s.snd](); buzz(8); };
    const off = () => { el.classList.remove('on', 'wiggle'); tag.classList.remove('show'); pianoKey = -1; };
    hit.addEventListener('pointerenter', on); hit.addEventListener('pointerleave', off); hit.addEventListener('focus', () => on()); hit.addEventListener('blur', off);
    hit.addEventListener('pointermove', e => { moveTag(e);
      if (s.snd === 'piano') { const r = hit.getBoundingClientRect(), k = Math.floor(clamp((e.clientX - r.left) / r.width, 0, .999) * PENTA.length); if (k !== pianoKey) { pianoKey = k; SND.piano(k); buzz(5); } } });
    hit.addEventListener('click', e => { if (s.id === 'monitor') return travel(1);
      el.classList.remove('wiggle'); void el.offsetWidth; el.classList.add('on', 'wiggle'); if (s.snd !== 'piano') SND[s.snd](); buzz([10, 30, 10]);
      showTag({ name: s.name, hint: 'More here soon' }, e); clearTimeout(tagTimer); if (e.pointerType !== 'mouse') tagTimer = setTimeout(off, 1400); });
    spotsEl.appendChild(el);
  });
  function showTag(s, e) { tag.firstChild.textContent = s.name; tag.lastChild.textContent = s.hint; tag.classList.add('show'); if (e && e.clientX != null) moveTag(e); }
  function moveTag(e) { tag.style.left = clamp(e.clientX, 110, innerWidth - 110) + 'px'; tag.style.top = Math.max(70, e.clientY) + 'px'; }
  stage.addEventListener('pointermove', e => { stage.style.setProperty('--mx', e.clientX + 'px'); stage.style.setProperty('--my', e.clientY + 'px'); });

  /* ---------------- camera ---------------- */
  const scene = $('#scene'), hud = $('#hud');
  let base = { s: 1, tx: 0, ty: 0 }, end = 1, prog = 0, playerLoaded = false, forced = null; // forced: fixed camera position for static previews (?fp=0.5)
  function measure() {
    const vw = innerWidth, vh = innerHeight, s = Math.max(vw / IMG.w, vh / IMG.h);
    base = { s, tx: clamp(vw / 2 - FOCUS.x * s, vw - IMG.w * s, 0), ty: clamp(vh * .42 - FOCUS.y * s, vh - IMG.h * s, 0) };
    end = Math.max(vw / 345, vh / 188);
    render();
  }
  const toView = (x, y) => [base.tx + x * base.s, base.ty + y * base.s];
  function render() {
    const vw = innerWidth, vh = innerHeight, max = document.documentElement.scrollHeight - vh;
    prog = forced != null ? forced : (max > 0 ? clamp(scrollY / max) : 0);
    const z = easeIO(clamp(prog / .86)), s = base.s * Math.pow(end / base.s, z);
    const [fx0, fy0] = toView(FOCUS.x, FOCUS.y), fx = lerp(fx0, vw / 2, z), fy = lerp(fy0, vh / 2, z);
    scene.style.transform = `translate3d(${fx - FOCUS.x * s}px,${fy - FOCUS.y * s}px,0) scale(${s})`;
    screen.style.setProperty('--shade', 1 - z);
    stage.style.setProperty('--hud', 1 - clamp(prog / .06));
    document.body.classList.toggle('zooming', prog > .015);
    const d = clamp((prog - .86) / .1);
    desktop.style.opacity = d; desktop.style.visibility = d > 0 ? 'visible' : 'hidden'; desktop.style.transform = `scale(${lerp(1.03, 1, d)})`;
    // a short focus pull hides the hand-over from the painted monitor to the real interface
    scene.style.filter = d > 0 && d < 1 ? `blur(${(d * 12).toFixed(1)}px)` : ''; desktop.style.filter = d > 0 && d < 1 ? `blur(${((1 - d) * 10).toFixed(1)}px)` : '';
    const live = prog > .975; desktop.classList.toggle('live', live); desktop.setAttribute('aria-hidden', !live);
    if (live && !playerLoaded) { playerLoaded = true; const p = $('.player', ui); p.innerHTML = `<iframe title="Spotify playlist" src="${p.dataset.src}" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>`; }
    if (!live) closeWinQuiet();
  }
  function closeWinQuiet() { layer.hidden = true; }
  let raf = 0; addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); }); }, { passive: true });
  addEventListener('resize', measure);

  let travelRaf = 0;
  function travel(to, instant) {
    cancelAnimationFrame(travelRaf); closeWinQuiet();
    const max = document.documentElement.scrollHeight - innerHeight, from = scrollY, target = to * max;
    if (instant || reduced) { scrollTo(0, target); return; }
    const dur = 400 + 1900 * Math.abs(target - from) / max, t0 = performance.now(); SND.whoosh();
    const step = now => { const t = clamp((now - t0) / dur); scrollTo(0, lerp(from, target, easeIO(t))); if (t < 1) travelRaf = requestAnimationFrame(step); };
    travelRaf = requestAnimationFrame(step);
  }
  ['wheel', 'touchstart'].forEach(ev => addEventListener(ev, () => cancelAnimationFrame(travelRaf), { passive: true }));
  $('#explore').addEventListener('click', () => travel(1));
  $('#skip').addEventListener('click', () => travel(1, true));
  $('#sound').addEventListener('click', e => { soundOn = !soundOn; e.currentTarget.textContent = soundOn ? 'Sound on' : 'Sound off'; e.currentTarget.setAttribute('aria-pressed', soundOn); if (soundOn) { audio(); SND.tick(); } });

  /* ---------------- intro: a spotlight looks around, finds the desk, the room lights up ---------------- */
  const dark = $('#dark');
  function intro() {
    const finish = () => { dark.classList.add('done'); hud.classList.add('show'); document.body.classList.remove('locked'); };
    if (reduced) return finish();
    const pts = [[190, 150], [520, 230], [FOCUS.x, FOCUS.y]].map(p => toView(...p)), full = Math.hypot(innerWidth, innerHeight) * 1.1, t0 = performance.now(), dur = 3600;
    setTimeout(() => SND.whoosh(), 1500);
    const step = now => {
      const t = clamp((now - t0) / dur); let x, y, r;
      if (t < .5) { const u = t / .5, seg = Math.min(1, Math.floor(u * 2)), k = easeIO(u * 2 - seg); x = lerp(pts[seg][0], pts[seg + 1][0], k); y = lerp(pts[seg][1], pts[seg + 1][1], k); r = 110 + 26 * Math.sin(u * 9); }
      else { const u = (t - .5) / .5; x = lerp(pts[2][0], innerWidth / 2, u); y = lerp(pts[2][1], innerHeight / 2, u); r = lerp(136, full, u * u * u); }
      dark.style.setProperty('--sx', x + 'px'); dark.style.setProperty('--sy', y + 'px'); dark.style.setProperty('--sr', r + 'px');
      if (t > .78) hud.classList.add('show');
      t < 1 ? requestAnimationFrame(step) : finish();
    };
    requestAnimationFrame(step);
  }

  /* ---------------- loader ---------------- */
  const loader = $('#loader'), barFill = $('#barFill'), pct = $('#pct'), tip = $('#tip'), enterBtn = $('#enter');
  const TIPS = ['Watering the orchids', 'Pressing flowers into the diary', 'Untangling the yarn', 'Tuning the keys', 'Charging the controller', 'Waking the shark', 'Stacking the reading pile', 'Sharpening the pencil'];
  const assets = ['assets/desk.jpg', 'assets/wallpaper.jpg', ...PROJECTS.map(cover), ...$$('.panel img').map(i => i.getAttribute('src'))];
  let loaded = 0, shown = 0, ready = false, entered = false; const tStart = performance.now(), MIN = reduced ? 300 : 3200;
  assets.forEach(src => { const im = new Image(); im.onload = im.onerror = () => loaded++; im.src = src; });
  let tipI = 0; const tipTimer = setInterval(() => { tip.textContent = TIPS[tipI++ % TIPS.length]; }, 850);
  (function pump() {
    const target = Math.min(loaded / assets.length, (performance.now() - tStart) / MIN);
    shown = Math.max(shown, target); barFill.style.width = shown * 100 + '%'; pct.textContent = Math.round(shown * 100) + '%';
    if (shown >= 1) { ready = true; clearInterval(tipTimer); tip.textContent = 'The desk is ready'; loader.classList.add('ready'); enterBtn.hidden = false; enterBtn.focus(); }
    else requestAnimationFrame(pump);
  })();
  function enter() {
    if (!ready || entered) return; entered = true; audio(); SND.enter(); buzz(15);
    scrollTo(0, 0); measure(); loader.classList.add('out'); setTimeout(intro, reduced ? 0 : 450); setTimeout(() => loader.remove(), 1600);
  }
  enterBtn.addEventListener('click', enter);

  addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (!entered) { if (k === 'e' || k === 'enter' || k === ' ') { e.preventDefault(); enter(); } return; }
    if (k === 'escape') { if (!closeWin()) travel(0); return; }
    if (desktop.classList.contains('live') && layer.hidden) { if (k === 'arrowright') go(1); if (k === 'arrowleft') go(-1); if (k === 'enter' && document.activeElement === document.body) openProject(cur); }
    else if (k === 'e' && prog < .5) travel(1);
  });

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  measure();

  // Direct links: ?stage=desk skips the loader and intro, ?stage=desktop lands on the desktop, ?p=0.5 sets the camera, ?hover=orchid shows a hover state.
  const qs = new URLSearchParams(location.search);
  if (qs.has('fp')) forced = parseFloat(qs.get('fp'));
  if (qs.has('stage') || qs.has('p') || qs.has('fp')) {
    entered = ready = true; clearInterval(tipTimer); loader.remove(); dark.classList.add('done'); hud.classList.add('show'); document.body.classList.remove('locked');
    const p = qs.get('stage') === 'desktop' ? 1 : parseFloat(qs.get('p') || 0);
    requestAnimationFrame(() => { measure(); scrollTo(0, p * (document.documentElement.scrollHeight - innerHeight)); render(); });
    if (qs.get('hover')) $(`.spot[data-id="${qs.get('hover')}"]`)?.classList.add('on');
    if (qs.get('open')) setTimeout(() => openProject(0), 50);
  }
})();

'use strict';

/* Drift — sleep sounds. Ten layered loops, one sleep timer, no accounts. */

const SOUNDS = [
  { id: 'rain',  name: 'Rain',        vol: 0.78 },
  { id: 'storm', name: 'Thunder',     vol: 0.62 },
  { id: 'ocean', name: 'Ocean',       vol: 0.82 },
  { id: 'brown', name: 'Brown noise', vol: 0.72 },
  { id: 'pink',  name: 'Pink noise',  vol: 0.68 },
  { id: 'white', name: 'White noise', vol: 0.58 },
  { id: 'fan',   name: 'Fan',         vol: 0.7 },
  { id: 'plane', name: 'Airplane',    vol: 0.66 },
  { id: 'fire',  name: 'Campfire',    vol: 0.7 },
  { id: 'night', name: 'Night',       vol: 0.72 },
  { id: 'wind',      name: 'Wind',            vol: 0.66 },
  { id: 'river',     name: 'River',           vol: 0.7 },
  { id: 'waterfall', name: 'Waterfall',       vol: 0.72 },
  { id: 'purr',      name: 'Cat purr',        vol: 0.74 },
  { id: 'heartbeat', name: 'Heartbeat',       vol: 0.72 },
  { id: 'train',     name: 'Train',           vol: 0.68 },
  { id: 'dryer',     name: 'Hair dryer',      vol: 0.6 },
  { id: 'laundry',   name: 'Washing machine', vol: 0.68 }
];


const STORIES = [
 {
  "id": "bidaya",
  "lang": "ar",
  "title": "البداية والنهاية",
  "author": "ابن كثير",
  "chapters": [
   {
    "t": "مقدمة المؤلف",
    "min": "19 min"
   },
   {
    "t": "خلق السماوات والأرض",
    "min": "15 min"
   },
   {
    "t": "تابع خلق السماوات والأرض",
    "min": "15 min"
   },
   {
    "t": "الجزء الرابع",
    "min": "15 min"
   },
   {
    "t": "الجزء الخامس",
    "min": "16 min"
   }
  ]
 },
 {
  "id": "tabari",
  "lang": "ar",
  "title": "تاريخ الرسل والملوك",
  "author": "الطبري",
  "chapters": [
   {
    "t": "مقدمة المؤلف",
    "min": "16 min"
   },
   {
    "t": "القول في الزمان",
    "min": "14 min"
   },
   {
    "t": "الجزء الثالث",
    "min": "15 min"
   },
   {
    "t": "الجزء الرابع",
    "min": "16 min"
   }
  ]
 },
 {
  "id": "kamil",
  "lang": "ar",
  "title": "الكامل في التاريخ",
  "author": "ابن الأثير",
  "chapters": [
   {
    "t": "مقدمة المؤلف",
    "min": "15 min"
   },
   {
    "t": "ذكر ابتداء عمل التاريخ",
    "min": "18 min"
   },
   {
    "t": "الجزء الثالث",
    "min": "17 min"
   },
   {
    "t": "الجزء الرابع",
    "min": "16 min"
   }
  ]
 },
 {
  "id": "en-wind",
  "lang": "en",
  "title": "The Wind in the Willows",
  "author": "Kenneth Grahame",
  "chapters": [
   {
    "t": "The River Bank, part 1",
    "min": "13 min"
   },
   {
    "t": "The River Bank, part 2",
    "min": "14 min"
   }
  ]
 },
 {
  "id": "en-med",
  "lang": "en",
  "title": "Meditations",
  "author": "Marcus Aurelius",
  "chapters": [
   {
    "t": "Book Two, part 1",
    "min": "13 min"
   },
   {
    "t": "Book Two, part 2",
    "min": "15 min"
   }
  ]
 },
 {
  "id": "en-alice",
  "lang": "en",
  "title": "Alice's Adventures in Wonderland",
  "author": "Lewis Carroll",
  "chapters": [
   {
    "t": "Down the Rabbit-Hole, part 1",
    "min": "13 min"
   },
   {
    "t": "Down the Rabbit-Hole, part 2",
    "min": "13 min"
   }
  ]
 }
];

const PRESETS = [
  { id: 'deep',   name: 'Deep Sleep',  mix: { brown: 0.8, rain: 0.42 } },
  { id: 'rainy',  name: 'Rainy Night', mix: { rain: 0.75, storm: 0.34 } },
  { id: 'calm',   name: 'Ocean Calm',  mix: { ocean: 0.85, night: 0.3 } },
  { id: 'focus',  name: 'Focus',       mix: { brown: 0.62, fan: 0.4 } },
  { id: 'nap',    name: 'Power Nap',   mix: { pink: 0.6, ocean: 0.32 } }
];

const TIMERS = [15, 30, 45, 60, 480];

const $ = (s, r = document) => r.querySelector(s);

const state = {
  layers: {},          // id -> volume
  master: 0.72,
  playing: false,
  presetId: null,
  timerMin: 0,
  endsAt: 0,
  fade: 1,
  started: false,
  story: null       // { book: 'bidaya', ch: 0 }
};

const audio = {};
const gainNodes = {};
let ctx = null;
let ticker = null;

/* iOS ignores HTMLMediaElement.volume, so those layers run through a Web Audio gain. */
const IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

function audioContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function layer(id) {
  if (audio[id]) return audio[id];
  const el = new Audio();
  el.src = `s-${id}.opus`;
  el.loop = true;
  el.preload = 'auto';
  el.crossOrigin = 'anonymous';
  audio[id] = el;
  if (IOS) {
    const c = audioContext();
    if (c) {
      try {
        const src = c.createMediaElementSource(el);
        const g = c.createGain();
        g.gain.value = 0;
        src.connect(g).connect(c.destination);
        gainNodes[id] = g;
      } catch (e) { /* fall back to element volume */ }
    }
  }
  return el;
}


/* ---------------------------------------------------------------- story */

let storyEl = null;
let storyGain = null;

function storyElGet() {
  if (storyEl) return storyEl;
  const el = new Audio();
  el.loop = false;
  el.preload = 'auto';
  el.crossOrigin = 'anonymous';
  el.addEventListener('ended', onStoryEnded);
  el.addEventListener('timeupdate', onStoryTime);
  storyEl = el;
  if (IOS) {
    const c = audioContext();
    if (c) {
      try {
        const src = c.createMediaElementSource(el);
        const g = c.createGain();
        g.gain.value = 0;
        src.connect(g).connect(c.destination);
        storyGain = g;
      } catch (e) { /* fall back to element volume */ }
    }
  }
  return el;
}

function storyBook() {
  return state.story ? STORIES.find(b => b.id === state.story.book) : null;
}

function storyChapter() {
  const b = storyBook();
  return b ? b.chapters[state.story.ch] : null;
}

const STORY_VOL = 0.9;

function storyEffective() {
  return Math.max(0, Math.min(1, STORY_VOL * state.master * state.fade));
}

function playStory(bookId, chIdx) {
  const el = storyElGet();
  el.src = `st-${bookId}-ch${chIdx + 1}.opus`;
  el.currentTime = 0;
  state.story = { book: bookId, ch: chIdx };
  applyVolumes();
  const p = el.play();
  if (p && p.catch) p.catch(() => {});
  activeIds().forEach(id => {
    const le = layer(id);
    const lp = le.play();
    if (lp && lp.catch) lp.catch(() => {});
  });
  state.playing = true;
  state.started = true;
  document.body.classList.add('playing');
  applyVolumes();
  startTicker();
  updateMediaSession();
  render();
}

function stopStory() {
  if (storyEl) {
    storyEl.pause();
    storyEl.currentTime = 0;
  }
  state.story = null;
}

function onStoryEnded() {
  if (!state.story) return;
  const b = storyBook();
  if (b && state.story.ch + 1 < b.chapters.length && state.playing) {
    playStory(b.id, state.story.ch + 1);
  } else {
    stopStory();
    if (!activeIds().length) pause();
    else render();
  }
}

function toggleStory(bookId, chIdx) {
  if (state.story && state.story.book === bookId && state.story.ch === chIdx) {
    stopStory();
    if (!activeIds().length && state.playing) pause();
    else render();
    return;
  }
  playStory(bookId, chIdx);
}

function effective(id) {
  const lv = state.layers[id] || 0;
  return Math.max(0, Math.min(1, lv * state.master * state.fade));
}

function applyVolumes() {
  for (const id of Object.keys(audio)) {
    const v = state.layers[id] ? effective(id) : 0;
    const g = gainNodes[id];
    if (g) g.gain.value = v;
    else audio[id].volume = v;
  }  if (storyEl) {
    const v = state.story ? storyEffective() : 0;
    if (storyGain) storyGain.gain.value = v;
    else storyEl.volume = v;
  }
}

function activeIds() {
  return Object.keys(state.layers).filter(id => state.layers[id] > 0);
}

function mixTitle() {
  const b = storyBook();
  if (b) return b.title;
  const ids = activeIds();
  if (!ids.length) return 'Pick your mix';
  const preset = PRESETS.find(p => p.id === state.presetId);
  if (preset) return preset.name;
  if (ids.length === 1) {
    return SOUNDS.find(s => s.id === ids[0]).name;
  }
  return 'Your mix';
}

function mixSubtitle() {
  const b = storyBook();
  const c = storyChapter();
  if (b && c) {
    const base = b.author + ' · ' + c.t;
    const ids2 = activeIds();
    return ids2.length ? base + ` · ${ids2.length} sound${ids2.length > 1 ? 's' : ''}` : base;
  }
  const ids = activeIds();
  if (!ids.length) return 'sleep sounds';
  if (ids.length === 1) return '1 sound layered';
  return `${ids.length} sounds layered`;
}

/* ---------------------------------------------------------------- audio */

function play() {
  const ids = activeIds();
  if (!ids.length && state.story) {
    const el = storyElGet();
    const p = el.play();
    if (p && p.catch) p.catch(() => {});
    state.playing = true;
    state.started = true;
    document.body.classList.add('playing');
    applyVolumes();
    updateMediaSession();
    startTicker();
    renderStatus();
    renderPlayBtn();
    return;
  }
  if (!ids.length) {
    state.layers[SOUNDS[0].id] = SOUNDS[0].vol;
    render();
    return play();
  }
  ids.forEach(id => {
    const el = layer(id);
    const p = el.play();
    if (p && p.catch) p.catch(() => {});
  });
  if (state.story) {
    const se = storyElGet();
    const sp = se.play();
    if (sp && sp.catch) sp.catch(() => {});
  }
  state.playing = true;
  state.started = true;
  document.body.classList.add('playing');
  applyVolumes();
  updateMediaSession();
  startTicker();
  renderStatus();
  renderPlayBtn();
}

function pause() {
  Object.values(audio).forEach(el => el.pause());
  if (storyEl) storyEl.pause();
  state.playing = false;
  document.body.classList.remove('playing');
  updateMediaSession();
  stopTicker();
  renderStatus();
  renderPlayBtn();
}

function toggle() {
  if (state.playing) pause(); else play();
}

function toggleSound(id) {
  if (state.layers[id]) {
    delete state.layers[id];
    if (audio[id]) {
      audio[id].pause();
      audio[id].currentTime = 0;
    }
  } else {
    state.layers[id] = SOUNDS.find(s => s.id === id).vol;
    state.presetId = null;
    if (state.playing) {
      const el = layer(id);
      const p = el.play();
      if (p && p.catch) p.catch(() => {});
    }
  }
  if (!activeIds().length && state.playing) pause();
  applyVolumes();
  save();
  render();
}

function applyPreset(preset) {
  Object.keys(audio).forEach(id => {
    if (!preset.mix[id]) {
      audio[id].pause();
      audio[id].currentTime = 0;
    }
  });
  state.layers = { ...preset.mix };
  state.presetId = preset.id;
  save();
  render();
  play();
}

/* ---------------------------------------------------------------- timer */

function setTimer(min) {
  if (state.timerMin === min) min = 0;
  state.timerMin = min;
  state.endsAt = min ? Date.now() + min * 60000 : 0;
  state.fade = 1;
  applyVolumes();
  render();
  if (min && !state.playing) play();
}

function remainingMs() {
  return state.timerMin ? Math.max(0, state.endsAt - Date.now()) : 0;
}

function fmt(ms) {
  const s = Math.round(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h) return `${h}h ${String(m).padStart(2, '0')}m`;
  return `${m}:${String(sec).padStart(2, '0')}`;
}

function startTicker() {
  stopTicker();
  ticker = setInterval(() => {
    if (!state.timerMin) return;
    const left = remainingMs();
    if (left <= 0) {
      state.fade = 1;
      applyVolumes();
      pause();
      state.timerMin = 0;
      state.endsAt = 0;
      render();
      return;
    }
    const fadeWindow = 45000;
    const next = left < fadeWindow ? Math.max(0.02, left / fadeWindow) : 1;
    if (Math.abs(next - state.fade) > 0.01) {
      state.fade = next;
      applyVolumes();
    }
    renderStatus();
  }, 400);
}

function stopTicker() {
  if (ticker) clearInterval(ticker);
  ticker = null;
}

/* ---------------------------------------------------------------- render */

function renderStatus() {
  const el = $('#statusText');
  if (!activeIds().length && !state.story) {
    el.textContent = 'Tap a sound or a story';
    return;
  }
  if (!state.playing) {
    el.textContent = state.timerMin
      ? `Paused · ${state.timerMin === 480 ? '8 h' : state.timerMin + ' min'} timer set`
      : 'Paused';
    return;
  }
  if (state.timerMin) {
    el.innerHTML = `<b>${fmt(remainingMs())}</b> left · fades out gently`;
  } else {
    el.textContent = 'Playing · tap more sounds to layer';
  }
}

function renderPlayBtn() {
  const b = $('#playBtn');
  b.setAttribute('aria-label', state.playing ? 'Pause' : 'Play');
}

function render() {
  $('#mixName').textContent = mixTitle();
  $('#mixSub').textContent = mixSubtitle();
  $('#count').textContent = `${activeIds().length} selected`;
  $('#timerHint').textContent = state.timerMin
    ? (state.timerMin === 480 ? '8 hours' : `${state.timerMin} min`)
    : 'Off';

  document.querySelectorAll('.card').forEach(card => {
    const id = card.dataset.id;
    const on = !!state.layers[id];
    card.classList.toggle('on', on);
    card.setAttribute('aria-pressed', String(on));
    const slider = card.querySelector('input');
    if (on) slider.value = Math.round(state.layers[id] * 100);
  });

  document.querySelectorAll('.chip').forEach(chip => {
    chip.classList.toggle('on', chip.dataset.preset === state.presetId && !!activeIds().length);
  });

  document.querySelectorAll('.pill').forEach(pill => {
    pill.classList.toggle('on', Number(pill.dataset.min) === state.timerMin);
  });

  if (reader.el && !reader.el.hidden) readerButtons();
  document.querySelectorAll('.chapter').forEach(row => {
    const on = !!(state.story && state.story.book === row.dataset.book &&
                  state.story.ch === Number(row.dataset.ch));
    row.classList.toggle('on', on);
    row.setAttribute('aria-pressed', String(on));
  });

  renderStatus();
  renderPlayBtn();
}


/* ---------------------------------------------------------------- reader */

const reader = { el: null, book: null, ch: 0, spans: [], cum: [], total: 0, follow: true, cur: -1, rfs: 0 };

function readerBuild() {
  if (reader.el) return;
  const el = document.createElement('div');
  el.id = 'reader';
  el.hidden = true;
  el.innerHTML = `
    <div class="rd-bar">
      <button class="rd-btn" id="rdClose" aria-label="Close reader">&#x2715;</button>
      <div class="rd-title"><b id="rdTitle"></b><span id="rdSub"></span></div>
      <button class="rd-btn" id="rdSmaller" aria-label="Smaller text">A&minus;</button>
      <button class="rd-btn" id="rdBigger" aria-label="Larger text">A+</button>
    </div>
    <div class="rd-body" id="rdBody"></div>
    <div class="rd-foot">
      <button class="rd-listen" id="rdListen">Listen</button>
      <button class="rd-follow" id="rdFollow" hidden>Follow voice</button>
    </div>`;
  document.body.appendChild(el);
  reader.el = el;
  $('#rdClose').addEventListener('click', closeReader);
  $('#rdSmaller').addEventListener('click', () => readerFont(-2));
  $('#rdBigger').addEventListener('click', () => readerFont(2));
  $('#rdListen').addEventListener('click', () => {
    if (reader.book) toggleStory(reader.book, reader.ch);
    readerButtons();
  });
  $('#rdFollow').addEventListener('click', () => { reader.follow = true; readerButtons(); reader.cur = -1; onStoryTime(); });
  const body = $('#rdBody');
  const off = () => { if (state.story) { reader.follow = false; readerButtons(); } };
  body.addEventListener('touchmove', off, { passive: true });
  body.addEventListener('wheel', off, { passive: true });
}

function readerFont(delta) {
  reader.rfs = Math.max(16, Math.min(46, reader.rfs + delta));
  $('#rdBody').style.setProperty('--rfs', reader.rfs + 'px');
  try { localStorage.setItem('drift.rfs', String(reader.rfs)); } catch (e) {}
}

function readerButtons() {
  const same = state.story && state.story.book === reader.book && state.story.ch === reader.ch && state.playing;
  const b = STORIES.find(x => x.id === reader.book);
  const ar = b && b.lang === 'ar';
  $('#rdListen').textContent = same ? (ar ? 'إيقاف' : 'Stop') : (ar ? 'استماع' : 'Listen');
  $('#rdFollow').hidden = !(same && !reader.follow);
  $('#rdFollow').textContent = ar ? 'تابع الصوت' : 'Follow voice';
}

function splitSentences(p) {
  const out = [];
  let cur = '';
  p.split(/(?<=[.!?؟:،;])\s+/).forEach(s => {
    if ((cur + ' ' + s).length > 260 && cur) { out.push(cur); cur = s; }
    else cur = cur ? cur + ' ' + s : s;
  });
  if (cur) out.push(cur);
  return out;
}

async function openReader(bookId, chIdx) {
  readerBuild();
  const b = STORIES.find(x => x.id === bookId);
  const c = b.chapters[chIdx];
  reader.book = bookId; reader.ch = chIdx; reader.cur = -1; reader.follow = true;
  const ar = b.lang === 'ar';
  const body = $('#rdBody');
  body.dir = ar ? 'rtl' : 'ltr';
  body.className = 'rd-body ' + b.lang;
  let saved = 0;
  try { saved = parseInt(localStorage.getItem('drift.rfs'), 10); } catch (e) {}
  reader.rfs = saved || (ar ? 28 : 21);
  body.style.setProperty('--rfs', reader.rfs + 'px');
  $('#rdTitle').textContent = b.title;
  $('#rdSub').textContent = c.t;
  body.innerHTML = '<p class="rd-load">…</p>';
  reader.el.hidden = false;
  document.body.classList.add('reading');
  readerButtons();
  let text = '';
  try {
    const res = await fetch(`tx-${bookId}-ch${chIdx + 1}.txt`);
    text = await res.text();
  } catch (e) {
    body.innerHTML = '<p class="rd-load">Text not available offline yet. Open the app online once.</p>';
    return;
  }
  const paras = text.split(/\n\s*\n/).map(s => s.trim()).filter(Boolean);
  reader.spans = [];
  body.innerHTML = '';
  paras.forEach(p => {
    const para = document.createElement('p');
    splitSentences(p).forEach(s => {
      const sp = document.createElement('span');
      sp.className = 'sn';
      sp.textContent = s + ' ';
      sp.addEventListener('click', () => seekTo(sp));
      para.appendChild(sp);
      reader.spans.push(sp);
    });
    body.appendChild(para);
  });
  let acc = 0;
  reader.cum = reader.spans.map(sp => (acc += sp.textContent.length));
  reader.total = acc;
  let pos = 0;
  try { pos = parseFloat(localStorage.getItem(`drift.pos.${bookId}.${chIdx}`)) || 0; } catch (e) {}
  const playingHere = state.story && state.story.book === bookId && state.story.ch === chIdx;
  if (!playingHere && pos > 0) body.scrollTop = pos * body.scrollHeight;
  else if (playingHere) onStoryTime();
}

function closeReader() {
  if (!reader.el) return;
  const body = $('#rdBody');
  try {
    if (body.scrollHeight) localStorage.setItem(`drift.pos.${reader.book}.${reader.ch}`, String(body.scrollTop / body.scrollHeight));
  } catch (e) {}
  reader.el.hidden = true;
  document.body.classList.remove('reading');
}

function seekTo(sp) {
  const same = state.story && state.story.book === reader.book && state.story.ch === reader.ch;
  if (!same || !storyEl || !storyEl.duration) return;
  const i = reader.spans.indexOf(sp);
  const before = i > 0 ? reader.cum[i - 1] : 0;
  storyEl.currentTime = (before / reader.total) * storyEl.duration;
  reader.follow = true;
  reader.cur = -1;
  readerButtons();
  onStoryTime();
}

function onStoryTime() {
  if (!reader.el || reader.el.hidden || !state.story) return;
  if (state.story.book !== reader.book || state.story.ch !== reader.ch) return;
  readerButtons();
  if (!storyEl || !storyEl.duration || !reader.spans.length) return;
  const target = (storyEl.currentTime / storyEl.duration) * reader.total;
  let i = reader.cum.findIndex(v => v >= target);
  if (i < 0) i = reader.spans.length - 1;
  if (i === reader.cur) return;
  if (reader.cur >= 0 && reader.spans[reader.cur]) reader.spans[reader.cur].classList.remove('now');
  reader.cur = i;
  const sp = reader.spans[i];
  sp.classList.add('now');
  if (reader.follow) {
    const body = $('#rdBody');
    const y = sp.offsetTop - body.clientHeight * 0.35;
    body.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
  }
}

function buildUI() {
  const grid = $('#grid');
  grid.innerHTML = SOUNDS.map(s => `
    <button class="card" data-id="${s.id}" aria-pressed="false">
      <span class="dot"></span>
      <svg class="ico"><use href="#i-${s.id}"/></svg>
      <span class="name">${s.name}</span>
      <input type="range" min="0" max="100" value="${Math.round(s.vol * 100)}" aria-label="${s.name} volume">
    </button>`).join('');

  const bookHtml = b => `
    <div class="book ${b.lang}">
      <div class="book-head" dir="${b.lang === 'ar' ? 'rtl' : 'ltr'}">
        <svg class="book-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15.5H6.5A2.5 2.5 0 0 0 4 21Z" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M4 18.5V5.5M20 18.5H6.5A2.5 2.5 0 0 0 4 21" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>
        <div class="book-t"><b>${b.title}</b><span>${b.author}</span></div>
      </div>
      ${b.chapters.map((c, i) => `
      <div class="ch-row" dir="${b.lang === 'ar' ? 'rtl' : 'ltr'}">
        <button class="chapter" data-book="${b.id}" data-ch="${i}" aria-pressed="false">
          <span class="ch-dot"></span>
          <span class="ch-name">${c.t}</span>
          <span class="ch-min">${c.min}</span>
        </button>
        <button class="read" data-book="${b.id}" data-ch="${i}" aria-label="Read">${b.lang === 'ar' ? 'قراءة' : 'Read'}</button>
      </div>`).join('')}
    </div>`;
  const arBooks = STORIES.filter(b => b.lang === 'ar');
  const enBooks = STORIES.filter(b => b.lang === 'en');
  $('#stories').innerHTML = arBooks.map(bookHtml).join('') +
    (enBooks.length ? '<h3 class="lang-h">English stories</h3>' + enBooks.map(bookHtml).join('') : '');

  document.querySelectorAll('.chapter').forEach(row => {
    row.addEventListener('click', () => toggleStory(row.dataset.book, Number(row.dataset.ch)));
  });
  document.querySelectorAll('.read').forEach(btn => {
    btn.addEventListener('click', () => openReader(btn.dataset.book, Number(btn.dataset.ch)));
  });

  $('#presets').innerHTML = PRESETS.map(p =>
    `<button class="chip" data-preset="${p.id}">${p.name}</button>`).join('');

  $('#timerPills').innerHTML = TIMERS.map(m =>
    `<button class="pill" data-min="${m}">${m === 480 ? '8h' : m + 'm'}</button>`).join('');
}

function bind() {
  $('#playBtn').addEventListener('click', toggle);

  $('#grid').addEventListener('click', e => {
    const card = e.target.closest('.card');
    if (!card || e.target.matches('input')) return;
    toggleSound(card.dataset.id);
  });

  $('#grid').addEventListener('input', e => {
    if (!e.target.matches('input[type=range]')) return;
    const card = e.target.closest('.card');
    const id = card.dataset.id;
    if (!state.layers[id]) {
      state.layers[id] = 0;
    }
    state.layers[id] = Number(e.target.value) / 100;
    if (state.layers[id] <= 0.01) {
      delete state.layers[id];
      if (audio[id]) audio[id].pause();
    } else if (state.playing && audio[id]) {
      const p = audio[id].play();
      if (p && p.catch) p.catch(() => {});
    }
    state.presetId = null;
    applyVolumes();
    save();
    render();
  });

  $('#presets').addEventListener('click', e => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    const preset = PRESETS.find(p => p.id === chip.dataset.preset);
    if (!preset) return;
    if (state.presetId === preset.id && activeIds().length) {
      state.presetId = null;
      state.layers = {};
      Object.values(audio).forEach(el => el.pause());
      pause();
      render();
      return;
    }
    applyPreset(preset);
  });

  $('#timerPills').addEventListener('click', e => {
    const pill = e.target.closest('.pill');
    if (!pill) return;
    setTimer(Number(pill.dataset.min));
  });

  $('#master').addEventListener('input', e => {
    state.master = Number(e.target.value) / 100;
    $('#masterVal').textContent = e.target.value;
    applyVolumes();
    save();
  });

  const info = $('#info');
  $('#infoBtn').addEventListener('click', () => {
    if (typeof info.showModal === 'function') info.showModal();
    else info.setAttribute('open', '');
  });

  document.addEventListener('keydown', e => {
    if (e.code === 'Space' && !e.target.matches('input')) {
      e.preventDefault();
      toggle();
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && state.playing && IOS && ctx && ctx.state === 'suspended') {
      ctx.resume();
    }
  });
}

/* ---------------------------------------------------------------- persist */

function save() {
  try {
    localStorage.setItem('drift.v1', JSON.stringify({
      layers: state.layers, master: state.master, presetId: state.presetId, timerMin: state.timerMin
    }));
  } catch (e) { /* private mode */ }
}

function load() {
  try {
    const raw = localStorage.getItem('drift.v1');
    if (!raw) return;
    const s = JSON.parse(raw);
    if (s.layers && typeof s.layers === 'object') state.layers = s.layers;
    if (typeof s.master === 'number') state.master = s.master;
    if (s.presetId) state.presetId = s.presetId;
    if (typeof s.timerMin === 'number') state.timerMin = s.timerMin;
  } catch (e) { /* ignore */ }
}

/* ---------------------------------------------------------------- media session */

function updateMediaSession() {
  if (!('mediaSession' in navigator)) return;
  try {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: mixTitle(),
      artist: 'Drift',
      album: 'Sleep sounds',
      artwork: [
        { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }
      ]
    });
    navigator.mediaSession.playbackState = state.playing ? 'playing' : 'paused';
    navigator.mediaSession.setActionHandler('play', play);
    navigator.mediaSession.setActionHandler('pause', pause);
    navigator.mediaSession.setActionHandler('stop', pause);
  } catch (e) { /* unsupported */ }
}

/* ---------------------------------------------------------------- boot */

buildUI();
bind();
load();
$('#master').value = Math.round(state.master * 100);
$('#masterVal').textContent = Math.round(state.master * 100);
if (state.timerMin) state.endsAt = Date.now() + state.timerMin * 60000;
render();
applyVolumes();
updateMediaSession();

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  const hadController = !!navigator.serviceWorker.controller;
  let refreshed = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || refreshed || state.playing) return;
    refreshed = true;
    location.reload();
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
    navigator.serviceWorker.ready.then(reg => {
      if (reg.active) reg.active.postMessage({ type: 'sync' });
    });
  });
  navigator.serviceWorker.addEventListener('message', ev => {
    const d = ev.data;
    if (!d || d.type !== 'offline') return;
    const el = document.getElementById('offline');
    if (!el) return;
    if (d.done >= d.total) {
      el.textContent = 'Everything is saved on this device. Works without internet.';
      el.className = 'offline ok';
    } else if (d.busy) {
      el.textContent = `Saving stories for offline: ${d.done} of ${d.total}`;
      el.className = 'offline';
    } else {
      el.textContent = `Saved ${d.done} of ${d.total} stories. Open the app online to finish.`;
      el.className = 'offline';
    }
  });
}

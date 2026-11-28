(() => {
  'use strict';

  const LISTS = {
    songs: { url: '/music/songs.json' },
    shizuku: {
      url: '/music/shizuku.json',
      title: '雫唱的歌',
      note: '这里是猫羽雫的 AI 翻唱，音色和原唱不一样，不一定合所有人的口味～',
    },
  };
  const KEY = 'lvdao-player';
  const RATES = [0.75, 1, 1.25, 1.5];

  const svg = (body, stroke = false) =>
    `<svg viewBox="0 0 24 24" aria-hidden="true"${stroke ? ' fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"' : ''}>${body}</svg>`;
  const ICON = {
    play: svg('<path d="M8 5.5v13a1 1 0 0 0 1.52.85l10.5-6.5a1 1 0 0 0 0-1.7L9.52 4.65A1 1 0 0 0 8 5.5z"/>'),
    pause: svg('<rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/>'),
    prev: svg('<path d="M6 5h2v14H6zM20 6.2v11.6a1 1 0 0 1-1.55.83L10 13.2a1.4 1.4 0 0 1 0-2.4l8.45-5.43A1 1 0 0 1 20 6.2z"/>'),
    next: svg('<path d="M16 5h2v14h-2zM4 6.2v11.6a1 1 0 0 0 1.55.83L14 13.2a1.4 1.4 0 0 0 0-2.4L5.55 5.37A1 1 0 0 0 4 6.2z"/>'),
    shuffle: svg('<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>', true),
    repeat: svg('<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>', true),
    repeatOne: svg('<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/><path d="M11 10h1v4"/>', true),
    heart: svg('<path d="M12 20.5s-7.5-4.6-9.3-9.2C1.5 8.2 3.6 4.5 7.2 4.5c2 0 3.5 1.1 4.8 2.8 1.3-1.7 2.8-2.8 4.8-2.8 3.6 0 5.7 3.7 4.5 6.8-1.8 4.6-9.3 9.2-9.3 9.2z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'),
    folder: svg('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>', true),
    chevron: svg('<path d="m9 6 6 6-6 6"/>', true),
    vol: svg('<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
    mute: svg('<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="m17 9 5 6M22 9l-5 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
  };

  const saved = (() => {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
  })();

  const state = {
    lists: { songs: [], shizuku: [] },
    tab: 'all',
    folder: null,
    query: '',
    queue: [],
    index: -1,
    history: [],
    favs: new Set(Array.isArray(saved.favs) ? saved.favs : []),
    shuffle: !!saved.shuffle,
    repeat: ['all', 'one', 'off'].includes(saved.repeat) ? saved.repeat : 'all',
    rate: RATES.includes(saved.rate) ? saved.rate : 1,
  };

  const $ = (id) => document.getElementById(id);
  const el = {
    cover: $('cover'), viz: $('viz'), title: $('title'), artist: $('artist'),
    cur: $('cur'), dur: $('dur'), seek: $('seek'),
    play: $('btn-play'), prev: $('btn-prev'), next: $('btn-next'),
    shuffle: $('btn-shuffle'), repeat: $('btn-repeat'), fav: $('btn-fav'),
    mute: $('btn-mute'), volume: $('volume'), rate: $('rate'),
    search: $('search'), crumb: $('crumb'), list: $('list'),
    tabs: document.querySelectorAll('[data-tab]'),
  };

  const audio = new Audio();
  audio.preload = 'metadata';
  audio.volume = typeof saved.volume === 'number' ? Math.min(1, Math.max(0, saved.volume)) : 0.8;
  audio.muted = !!saved.muted;

  const current = () => state.queue[state.index];
  const fmt = (s) => {
    if (!Number.isFinite(s) || s < 0) return '0:00';
    const m = Math.floor(s / 60);
    return `${m}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  };
  const setRange = (input, frac) => {
    const f = Math.min(1, Math.max(0, frac || 0));
    input.value = String(f * Number(input.max));
    input.style.setProperty('--p', `${f * 100}%`);
  };
  const mk = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  };

  let lastSave = 0;
  function save() {
    const t = current();
    try {
      localStorage.setItem(KEY, JSON.stringify({
        favs: [...state.favs], shuffle: state.shuffle, repeat: state.repeat, rate: state.rate,
        volume: audio.volume, muted: audio.muted,
        url: t ? t.url : null, time: Math.floor(audio.currentTime || 0),
      }));
    } catch { /* storage full or disabled */ }
  }

  // ---------- list ----------
  function viewItems() {
    let items;
    if (state.tab === 'fav') {
      items = [...state.lists.songs, ...state.lists.shizuku].filter((t) => state.favs.has(t.url));
    } else {
      items = state.lists[state.folder || 'songs'];
    }
    const q = state.query.trim().toLowerCase();
    return q ? items.filter((t) => `${t.name} ${t.artist}`.toLowerCase().includes(q)) : items;
  }

  function renderCrumb() {
    const show = state.tab === 'all' && !!state.folder;
    el.crumb.hidden = !show;
    el.crumb.textContent = '';
    if (!show) return;
    const back = mk('button', '', '‹ 返回全部歌曲');
    back.type = 'button';
    back.addEventListener('click', () => openFolder(null));
    el.crumb.append(back, mk('p', 'note', LISTS[state.folder].note));
  }

  let rendered = [];
  function render() {
    renderCrumb();
    rendered = viewItems();
    const frag = document.createDocumentFragment();
    const cur = current();

    if (state.tab === 'all' && !state.folder && !state.query.trim() && state.lists.shizuku.length) {
      const li = mk('li', 'row folder');
      li.dataset.action = 'open';
      li.tabIndex = 0;
      li.setAttribute('role', 'button');
      const no = mk('span', 'no'); no.innerHTML = ICON.folder;
      const txt = mk('span', 'txt');
      txt.append(mk('span', 'name ell', LISTS.shizuku.title), mk('span', 'artist ell', `猫羽雫 · AI 翻唱 · ${state.lists.shizuku.length} 首 · 点进去听`));
      const go = mk('span', 'time'); go.innerHTML = ICON.chevron;
      li.append(no, txt, go);
      frag.append(li);
    }

    rendered.forEach((t, i) => {
      const li = mk('li', 'row');
      li.dataset.i = String(i);
      li.tabIndex = 0;
      const active = cur && cur.url === t.url;
      if (active) li.classList.add('active');
      const no = mk('span', 'no');
      if (active) no.innerHTML = '<span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>';
      else no.textContent = String(i + 1).padStart(2, '0');
      const txt = mk('span', 'txt');
      txt.append(mk('span', 'name ell', t.name), mk('span', 'artist ell', t.artist));
      const fav = mk('button', 'fav');
      fav.type = 'button';
      fav.dataset.action = 'fav';
      fav.innerHTML = ICON.heart;
      fav.setAttribute('aria-pressed', String(state.favs.has(t.url)));
      fav.setAttribute('aria-label', state.favs.has(t.url) ? '取消收藏' : '收藏');
      li.append(no, txt, mk('span', 'time', fmt(t.duration)), fav);
      frag.append(li);
    });

    if (!rendered.length && !frag.childNodes.length) {
      frag.append(mk('li', 'empty', state.query.trim() ? '没有找到相关歌曲喵～' : '还没有收藏，点歌曲右边的 ♡ 吧'));
    }
    el.list.replaceChildren(frag);
  }

  function openFolder(name) {
    state.folder = name;
    state.query = '';
    el.search.value = '';
    render();
    el.list.scrollTop = 0;
  }

  function setTab(tab) {
    state.tab = tab;
    if (tab === 'fav') state.folder = null;
    el.tabs.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    render();
  }

  function toggleFav(t) {
    if (!t) return;
    if (state.favs.has(t.url)) state.favs.delete(t.url);
    else state.favs.add(t.url);
    updateFavBtn();
    render();
    save();
  }

  function updateFavBtn() {
    const t = current();
    const on = !!t && state.favs.has(t.url);
    el.fav.setAttribute('aria-pressed', String(on));
    el.fav.setAttribute('aria-label', on ? '取消收藏' : '收藏');
  }

  // ---------- playback ----------
  function load(t, at = 0) {
    audio.src = t.url;
    audio.defaultPlaybackRate = state.rate;
    audio.playbackRate = state.rate;
    if (at > 0) {
      audio.addEventListener('loadedmetadata', () => {
        if (at < audio.duration - 2) audio.currentTime = at;
      }, { once: true });
    }
    el.cover.src = t.pic;
    el.title.textContent = t.name;
    el.artist.textContent = t.artist;
    el.cur.textContent = fmt(at);
    el.dur.textContent = fmt(t.duration);
    setRange(el.seek, t.duration ? at / t.duration : 0);
    document.title = `${t.name} - ${t.artist} | 猫羽雫的歌单`;
    if ('mediaSession' in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: t.name, artist: t.artist, album: '猫羽雫的小窝',
        artwork: [{ src: new URL(t.pic, location.href).href, sizes: '512x512', type: 'image/webp' }],
      });
    }
    updateFavBtn();
    render();
    save();
  }

  function play() {
    ensureGraph();
    if (actx && actx.state === 'suspended') actx.resume();
    const p = audio.play();
    if (p) p.catch(() => {});
  }
  function togglePlay() {
    if (!current()) return;
    if (audio.paused) play(); else audio.pause();
  }

  function go(j) {
    const cur = current();
    if (cur) {
      state.history.push(cur.url);
      if (state.history.length > 50) state.history.shift();
    }
    state.index = j;
    load(state.queue[j]);
    play();
  }

  function playFrom(queue, i) {
    const t = queue[i];
    const cur = current();
    state.queue = queue;
    if (cur && cur.url === t.url) {
      state.index = i;
      togglePlay();
      return;
    }
    go(i);
  }

  function next(auto = false) {
    const n = state.queue.length;
    if (!n) return;
    let j;
    if (state.shuffle && n > 1) {
      do { j = Math.floor(Math.random() * n); } while (j === state.index);
    } else {
      j = state.index + 1;
      if (j >= n) {
        if (auto && state.repeat === 'off') { audio.currentTime = 0; return; }
        j = 0;
      }
    }
    go(j);
  }

  function prev() {
    if (audio.currentTime > 3) { audio.currentTime = 0; return; }
    const n = state.queue.length;
    if (!n) return;
    let j = -1;
    if (state.shuffle) {
      const url = state.history.pop();
      if (url) j = state.queue.findIndex((t) => t.url === url);
    }
    if (j < 0) j = (state.index - 1 + n) % n;
    state.index = j;
    load(state.queue[j]);
    play();
  }

  function setShuffle(on) {
    state.shuffle = on;
    el.shuffle.setAttribute('aria-pressed', String(on));
    el.shuffle.setAttribute('aria-label', on ? '随机播放：开' : '随机播放：关');
    save();
  }
  function setRepeat(mode) {
    state.repeat = mode;
    el.repeat.innerHTML = mode === 'one' ? ICON.repeatOne : ICON.repeat;
    el.repeat.setAttribute('aria-pressed', String(mode !== 'off'));
    const label = { all: '列表循环', one: '单曲循环', off: '不循环' }[mode];
    el.repeat.title = `${label} (L)`;
    el.repeat.setAttribute('aria-label', label);
    save();
  }
  function setVolume(v) {
    audio.volume = Math.min(1, Math.max(0, v));
    if (audio.volume > 0) audio.muted = false;
    syncVolume();
  }
  function syncVolume() {
    const v = audio.muted ? 0 : audio.volume;
    setRange(el.volume, v);
    el.mute.innerHTML = v === 0 ? ICON.mute : ICON.vol;
    el.mute.setAttribute('aria-label', audio.muted ? '取消静音' : '静音');
  }

  // ---------- visualizer (desktop only: WebAudio routing can pause background playback on phones) ----------
  const AC = window.AudioContext || window.webkitAudioContext;
  const canViz = !!AC && matchMedia('(pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let actx = null;
  let analyser = null;
  let bins = null;
  let raf = 0;

  function ensureGraph() {
    if (!canViz || actx) return;
    try {
      actx = new AC();
      const src = actx.createMediaElementSource(audio);
      analyser = actx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.82;
      src.connect(analyser);
      analyser.connect(actx.destination);
      bins = new Uint8Array(analyser.frequencyBinCount);
    } catch {
      actx = null;
      analyser = null;
    }
  }

  function draw() {
    const c = el.viz;
    const g = c.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = c.clientWidth;
    const h = c.clientHeight;
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    if (!analyser || audio.paused) { raf = 0; return; }
    analyser.getByteFrequencyData(bins);
    const count = 32;
    const gap = 3;
    const bw = (w - gap * (count + 1)) / count;
    const grad = g.createLinearGradient(0, h, 0, 0);
    grad.addColorStop(0, 'rgba(255,255,255,0.9)');
    grad.addColorStop(1, 'rgba(124,196,240,0.55)');
    g.fillStyle = grad;
    for (let i = 0; i < count; i++) {
      const v = bins[Math.floor((i * bins.length * 0.75) / count)] / 255;
      const bh = Math.max(2, v * h * 0.92);
      const x = gap + i * (bw + gap);
      g.beginPath();
      if (g.roundRect) g.roundRect(x, h - bh, bw, bh, Math.min(bw / 2, 4));
      else g.rect(x, h - bh, bw, bh);
      g.fill();
    }
    raf = requestAnimationFrame(draw);
  }

  // ---------- events ----------
  let seeking = false;
  audio.addEventListener('play', () => {
    el.play.innerHTML = ICON.pause;
    el.play.setAttribute('aria-label', '暂停');
    document.body.classList.add('is-playing');
    if (canViz && !raf) raf = requestAnimationFrame(draw);
  });
  audio.addEventListener('pause', () => {
    el.play.innerHTML = ICON.play;
    el.play.setAttribute('aria-label', '播放');
    document.body.classList.remove('is-playing');
    save();
  });
  audio.addEventListener('timeupdate', () => {
    if (seeking) return;
    const d = audio.duration || (current() && current().duration) || 0;
    el.cur.textContent = fmt(audio.currentTime);
    setRange(el.seek, d ? audio.currentTime / d : 0);
    const now = Date.now();
    if (now - lastSave > 5000) { lastSave = now; save(); }
  });
  audio.addEventListener('durationchange', () => {
    if (Number.isFinite(audio.duration)) el.dur.textContent = fmt(audio.duration);
  });
  audio.addEventListener('ended', () => {
    if (state.repeat === 'one') { audio.currentTime = 0; play(); } else next(true);
  });
  audio.addEventListener('error', () => {
    if (!audio.src) return;
    el.artist.textContent = '这首加载失败了，3 秒后跳到下一首…';
    setTimeout(() => next(true), 3000);
  });
  audio.addEventListener('volumechange', syncVolume);

  el.seek.addEventListener('input', () => {
    seeking = true;
    const d = audio.duration || (current() && current().duration) || 0;
    const f = Number(el.seek.value) / Number(el.seek.max);
    el.seek.style.setProperty('--p', `${f * 100}%`);
    el.cur.textContent = fmt(f * d);
  });
  el.seek.addEventListener('change', () => {
    const d = audio.duration || 0;
    if (d) audio.currentTime = (Number(el.seek.value) / Number(el.seek.max)) * d;
    seeking = false;
  });

  el.play.addEventListener('click', togglePlay);
  el.next.addEventListener('click', () => next());
  el.prev.addEventListener('click', prev);
  el.shuffle.addEventListener('click', () => setShuffle(!state.shuffle));
  el.repeat.addEventListener('click', () => setRepeat({ all: 'one', one: 'off', off: 'all' }[state.repeat]));
  el.fav.addEventListener('click', () => toggleFav(current()));
  el.mute.addEventListener('click', () => {
    if (audio.muted || audio.volume === 0) { audio.muted = false; if (audio.volume === 0) audio.volume = 0.6; }
    else audio.muted = true;
    save();
  });
  el.volume.addEventListener('input', () => setVolume(Number(el.volume.value)));
  el.volume.addEventListener('change', save);
  el.rate.addEventListener('change', () => {
    state.rate = Number(el.rate.value);
    audio.defaultPlaybackRate = state.rate;
    audio.playbackRate = state.rate;
    save();
  });
  el.tabs.forEach((b) => b.addEventListener('click', () => setTab(b.dataset.tab)));
  el.search.addEventListener('input', () => { state.query = el.search.value; render(); });

  el.list.addEventListener('click', (e) => {
    const row = e.target.closest('.row');
    if (!row) return;
    if (e.target.closest('[data-action="fav"]')) { toggleFav(rendered[Number(row.dataset.i)]); return; }
    if (row.dataset.action === 'open') { openFolder('shizuku'); return; }
    if (row.dataset.i != null) playFrom(rendered.slice(), Number(row.dataset.i));
  });
  el.list.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || !e.target.classList.contains('row')) return;
    e.preventDefault();
    e.target.click();
  });

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = e.target.tagName;
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') {
      if (e.key === 'Escape') e.target.blur();
      return;
    }
    switch (e.key) {
      case ' ':
        if (tag === 'BUTTON') return;
        e.preventDefault(); togglePlay(); break;
      case 'ArrowRight': e.preventDefault(); audio.currentTime = Math.min((audio.duration || 0), audio.currentTime + 5); break;
      case 'ArrowLeft': e.preventDefault(); audio.currentTime = Math.max(0, audio.currentTime - 5); break;
      case 'ArrowUp': e.preventDefault(); setVolume(audio.volume + 0.05); break;
      case 'ArrowDown': e.preventDefault(); setVolume(audio.volume - 0.05); break;
      case 'n': case 'N': next(); break;
      case 'p': case 'P': prev(); break;
      case 's': case 'S': setShuffle(!state.shuffle); break;
      case 'l': case 'L': el.repeat.click(); break;
      case 'f': case 'F': toggleFav(current()); break;
      case 'm': case 'M': el.mute.click(); break;
      case '/': e.preventDefault(); el.search.focus(); break;
      default: break;
    }
  });

  window.addEventListener('pagehide', save);

  if ('mediaSession' in navigator) {
    const ms = navigator.mediaSession;
    const set = (action, fn) => { try { ms.setActionHandler(action, fn); } catch { /* unsupported */ } };
    set('play', play);
    set('pause', () => audio.pause());
    set('previoustrack', prev);
    set('nexttrack', () => next());
    set('seekto', (d) => { if (d.seekTime != null) audio.currentTime = d.seekTime; });
  }

  // ---------- init ----------
  async function init() {
    el.play.innerHTML = ICON.play;
    el.prev.innerHTML = ICON.prev;
    el.next.innerHTML = ICON.next;
    el.shuffle.innerHTML = ICON.shuffle;
    el.fav.innerHTML = ICON.heart;
    el.rate.value = String(state.rate);
    setShuffle(state.shuffle);
    setRepeat(state.repeat);
    syncVolume();

    try {
      const fetchList = (url) => fetch(url).then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json();
      });
      const [songs, shizuku] = await Promise.all([fetchList(LISTS.songs.url), fetchList(LISTS.shizuku.url)]);
      state.lists.songs = Array.isArray(songs) ? songs : [];
      state.lists.shizuku = Array.isArray(shizuku) ? shizuku : [];
    } catch {
      el.title.textContent = '歌单加载失败';
      el.artist.textContent = '请刷新页面重试';
      el.list.replaceChildren(mk('li', 'empty', '歌单加载失败，请刷新重试'));
      return;
    }

    let name = 'songs';
    let i = 0;
    let at = 0;
    if (saved.url) {
      for (const key of ['songs', 'shizuku']) {
        const j = state.lists[key].findIndex((t) => t.url === saved.url);
        if (j >= 0) { name = key; i = j; at = Number(saved.time) || 0; break; }
      }
    }
    state.queue = state.lists[name];
    state.index = i;
    if (state.queue.length) load(state.queue[i], at);
    else render();
  }

  init();
})();

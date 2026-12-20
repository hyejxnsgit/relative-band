// Relative Band — view. Street Band's corner stage, band, crowd and synth are reused as they are;
// the lead sheet becomes a sentence ticket, chord pads become who / which / that (/ whose), and
// every solved sentence is one bar of a song. Fill every bar and the band plays the finished song
// with the player's sentences as its lyrics.
(async function () {
  window.__GA_READY__ = false;
  const params = new URLSearchParams(location.search);

  // ---------------------------------------------------------------- text (존댓말)
  const SONG = {
    warm: { name: 'Sound Check', tag: 'that 복습', tip: '지난 시간에 배운 that으로 몸을 풀어요. 겹치는 말을 지우고 that으로 이어요.' },
    thatS: { name: 'Corner Song', tag: 'that ① 맨 앞 자리', tip: '겹치는 말이 뒤 문장 맨 앞에 있어요. (He, She, It)' },
    thatO: { name: 'Hide and Seek', tag: 'that ② 숨은 자리', tip: '겹치는 말이 문장 중간에 숨어 있어요. (it, him)' },
    wh1: { name: "Who's There", tag: 'who · which ①', tip: '사람이면 who, 사물·동물이면 which를 골라 보세요.' },
    wh2: { name: 'Rainy Window', tag: 'who · which ②', tip: '중간에 숨은 it, him을 찾고, 사람인지 사물인지 따져요.' },
    mix: { name: 'Rush Hour', tag: '섞어서', tip: 'My family, Everyone처럼 맨 앞 단어가 함정일 수 있어요. 앞 문장의 파란 말을 다시 가리키는 말을 찾으세요.' },
    whose1: { name: 'Whose Song', tag: 'whose ①', tip: '명사 앞의 his · her · its("~의")를 지우면 그 자리는 whose예요.' },
    whose2: { name: 'Family Photo', tag: 'whose ②', tip: 'whose 바로 뒤에는 명사가 와요. (whose songs, whose mom)' },
    final: { name: 'Lamplight Encore', tag: '앙코르 · 다 섞어서', tip: '마지막 곡이에요! 지울 말 → 사람? 사물? ~의? → 고르기.' },
  };
  const DECK_YEBIN = [
    { who: 'otis-play', title: '오늘의 무대', body: '밴드가 여러분의 문장을 노래로 부르려면, <b>두 문장을 한 문장으로</b> 이어야 해요.<br>오늘은 두 문장을 잇는 연결 고리 <b>who · which · that</b>를 배워요.' },
    { who: 'mina-play', title: '① 겹치는 말 찾기', body: '두 문장에 <b>같은 대상</b>이 두 번 나와요.', ex: 'I have <u>a friend</u>. <u>She</u> plays the piano.<br><span class="ko">a friend = She → 같은 사람이에요</span>' },
    { who: 'lou-play', title: '② 지우고 잇기', body: '뒤 문장의 겹치는 말을 지우고, 그 자리에 연결 고리를 넣어 앞 문장 뒤에 붙여요.', ex: 'I have a friend. <s>She</s> plays the piano.<br>→ I have a friend <b>who</b> plays the piano.' },
    { who: 'pip-play', title: '③ 사람이면 who', body: '꾸며 주는 대상이 <b>사람</b>이면 who를 써요.', ex: 'a friend, a boy, the teacher → <b>who</b>' },
    { who: 'mina-joy', title: '④ 사물·동물이면 which', body: '꾸며 주는 대상이 <b>사물이나 동물</b>이면 which를 써요.', ex: 'a dog, the book, a movie → <b>which</b>' },
    { who: 'otis-joy', title: '⑤ that은 둘 다', body: 'that은 <b>사람에도, 사물에도</b> 쓸 수 있어요. 헷갈리면 that!', ex: 'a boy <b>that</b> lives next door<br>a dog <b>that</b> runs fast' },
    { who: 'lou-confused', title: '⑥ 숨은 말도 찾기', body: '겹치는 말이 문장 <b>중간</b>에 숨어 있을 때도 있어요. 그래도 지우고 이어요.', ex: 'This is the book. I read <s>it</s> last weekend.<br>→ This is the book <b>which</b> I read last weekend.' },
  ];
  const DECK_KANGHO_EXTRA = [
    { who: 'pip-joy', title: '⑦ "~의"면 whose', body: '지울 말이 명사 앞의 <b>his · her · its</b>("~의")이면 whose를 써요.', ex: 'I have a friend. <s>His</s> dad is a pilot.<br>→ I have a friend <b>whose</b> dad is a pilot.' },
    { who: 'otis-glare', title: '⑧ 함정 주의', body: '<b>My family, Everyone</b>처럼 맨 앞 단어가 겹치는 말이 아닐 수 있어요. 앞 문장의 파란 말을 다시 가리키는 말을 찾으세요.<br>한 문장에 <b>15초</b>예요!' },
  ];
  const HOWTO = { who: 'mina-joy', title: '게임 방법', body: '<b>1.</b> 뒤 문장에서 겹치는 말을 눌러 지워요.<br><b>2.</b> 아래에서 연결 고리를 골라요.<br><b>3.</b> 문장 하나 = 노래 한 마디. 마디를 다 채우면 <b>노래가 완성</b>되고, 여러분이 만든 문장이 가사가 돼요!<br><b>4.</b> 한 번에 맞힐수록 별 ★이 많아져요.' };
  const PAD_KO = { who: '사람', which: '사물·동물', that: '사람·사물', whose: '~의' };
  const KIND_KO = { person: '사람', thing: '사물·동물', poss: '"~의"' };

  // ---------------------------------------------------------------- kernel
  const R = window.GAME_RULES;
  let K = null;
  const S = () => K.S;
  const $ = (id) => document.getElementById(id);
  const sheet = $('sheet'), lineA = $('lineA'), lineB = $('lineB'), answerEl = $('answer'), tagEl = $('tag'), countEl = $('count');
  const padsEl = $('pads'), stepEl = $('step'), hintBtn = $('hint'), nextBtn = $('next'), cardEl = $('card'), bubbleEl = $('bubble');
  const timerEl = $('timer'), timerBar = timerEl.querySelector('i');
  const audio = window.BandAudio.create();
  addEventListener('pointermove', () => audio.prepare(), { once: true, passive: true });
  $('mute').addEventListener('click', () => { audio.unlock(); audio.setMuted(!audio.muted); $('mute').textContent = audio.muted ? '🔇' : '🔊'; });
  $('mute').textContent = audio.muted ? '🔇' : '🔊';

  // ---------------------------------------------------------------- art (Street Band assets)
  const frames = await fetch('assets/art/frames.json').then((r) => r.json()).catch(() => ({}));
  const img = {};
  await Promise.all(['bg-wide', 'bg-tall', ...Object.keys(frames)].map((name) => new Promise((res) => {
    const im = new Image(); im.onload = () => { img[name] = im; res(); }; im.onerror = () => res(); im.src = `assets/art/${name}.webp`;
  })));
  try { await document.fonts.load('20px Anton'); await document.fonts.load('20px Jua', '가'); } catch (e) { /* optional */ }

  const canvas = $('stage'), g = canvas.getContext('2d');
  const L = {};
  const lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  function layout() {
    const dpr = Math.min(2.5, devicePixelRatio || 1), W = innerWidth, H = innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const portrait = W / H < 0.8;
    const bg = portrait ? img['bg-tall'] : img['bg-wide'];
    const bw = bg ? bg.width : 1664, bh = bg ? bg.height : 936;
    const trayTop = $('tray').getBoundingClientRect().top || H * 0.78;
    const stageY = portrait ? 0.805 : 0.655, stageL = portrait ? 0.19 : 0.235, stageR = portrait ? 0.8 : 0.745;
    const s = portrait ? Math.max(W / bw * 1.3, H / bh) : Math.max(W / bw, H / bh);
    const feet = trayTop - (portrait ? 26 : 40);
    const ox = clamp(W / 2 - ((stageL + stageR) / 2) * bw * s, W - bw * s, 0);
    const oy = clamp(feet - stageY * bh * s, H - bh * s, 0);
    Object.assign(L, { W, H, portrait, bg, s, ox, oy, bw, bh, trayTop });
    const sheetBottom = sheet.hidden ? 60 : sheet.getBoundingClientRect().bottom;
    const room = Math.max(90, feet - sheetBottom - 10);
    L.charH = portrait ? clamp(room * 0.9, 90, 210) : clamp(room * 0.95, 120, 300);
    const span = portrait ? [W * 0.13, W * 0.87] : [lerp(ox + stageL * bw * s, ox + stageR * bw * s, 0.05), lerp(ox + stageL * bw * s, ox + stageR * bw * s, 0.95)];
    const xs = [0.02, 0.36, 0.66, 0.98].map((k) => lerp(span[0], span[1], k));
    L.band = {
      pip: { x: xs[0], y: feet, h: L.charH * 0.8 }, otis: { x: xs[1], y: feet + 6, h: L.charH * 1.02 },
      mina: { x: xs[2], y: feet + 6, h: L.charH * 0.96 }, lou: { x: xs[3], y: feet, h: L.charH * 0.98 },
    };
    L.fanH = L.charH * 0.55;
    L.fanX = (portrait ? [0.08, 0.26, 0.44, 0.6, 0.77, 0.93] : [0.05, 0.16, 0.27, 0.73, 0.84, 0.95]).map((k) => k * W);
    placeBubble();
  }
  const SPR = { pip: ['pip-play', 'pip-joy', 'pip-fumble'], otis: ['otis-play', 'otis-joy', 'otis-glare'], mina: ['mina-play', 'mina-joy', 'mina-wince'], lou: ['lou-play', 'lou-joy', 'lou-confused'] };
  const mood = { kind: 'play', until: 0 };
  function setMood(kind, ms) { mood.kind = kind; mood.until = performance.now() + ms; }
  function sprite(name, x, y, h, bob = 0, flip = false) {
    const im = img[name]; if (!im) return;
    const w = h * im.width / im.height;
    g.save(); g.translate(x, y + bob); if (flip) g.scale(-1, 1);
    g.fillStyle = 'rgba(46,42,79,.28)'; g.beginPath(); g.ellipse(0, -bob, w * 0.34, 7, 0, 0, Math.PI * 2); g.fill();
    g.drawImage(im, -w / 2, -h, w, h); g.restore();
  }
  function frame(now) {
    const { W, H } = L;
    g.clearRect(0, 0, W, H);
    if (L.bg) g.drawImage(L.bg, L.ox, L.oy, L.bw * L.s, L.bh * L.s);
    const m = now < mood.until ? mood.kind : 'play';
    const beat = (now / 600) % 1, bounce = Math.sin(beat * Math.PI * 2);
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    for (const [id, p] of Object.entries(L.band || {})) {
      const name = SPR[id][m === 'joy' ? 1 : m === 'bad' ? 2 : 0];
      const lift = still ? 0 : m === 'joy' ? -Math.abs(bounce) * 14 : m === 'bad' ? 0 : bounce * 2.5;
      sprite(name, p.x, p.y, p.h, lift);
    }
    const st = K && S();
    const hype = st ? st.hype : 6;
    (L.fanX || []).forEach((x, i) => {
      const cheer = i < Math.round(hype * 0.6) || m === 'joy';
      const lift = still ? 0 : cheer ? -Math.abs(Math.sin((beat + i * 0.17) * Math.PI * 2)) * 8 : 0;
      sprite(`fan${i}-${cheer ? 'cheer' : 'bored'}`, x, L.trayTop + L.fanH * 0.35, L.fanH, lift, i < 3);
    });
    tickTimer(now);
    requestAnimationFrame(frame);
  }

  // ---------------------------------------------------------------- bubble
  let bubbleTimer = 0;
  function say(text, tone = '') {
    bubbleEl.querySelector('span').innerHTML = text;
    bubbleEl.className = `bubble ${tone}`; bubbleEl.hidden = false; placeBubble();
    clearTimeout(bubbleTimer);
    if (tone === 'good') bubbleTimer = setTimeout(() => { bubbleEl.hidden = true; }, 2600);
  }
  function placeBubble() {
    if (bubbleEl.hidden || !L.band) return;
    const p = L.band.otis, r = bubbleEl.getBoundingClientRect();
    const top = clamp(p.y - p.h - r.height - 4, (sheet.hidden ? 60 : sheet.getBoundingClientRect().bottom) + 6, L.trayTop - r.height - 6);
    bubbleEl.style.left = `${clamp(p.x - 30, 10, L.W - r.width - 10)}px`;
    bubbleEl.style.top = `${top}px`;
  }


  // ---------------------------------------------------------------- sound: each bar is a chord of the song
  const PROG = [[0, 4, 7, 0, 4], [9, 0, 4, 5, 2], [5, 9, 0, 3, 5], [7, 11, 2, 4, 6], [0, 4, 7, 0, 7]];
  const KEYS = [0, 7, 5, 2, 0, 7, 5, 2, 0];
  const BAR_TEMPO = 116;
  function playBarOf(i, t, last) {
    if (!audio.ready()) return;
    const [a, b, c, bassStep, sop] = last ? PROG[4] : PROG[i % 4];
    audio.playBar(t ?? audio.now() + 0.03, { chordPcs: [a, b, c], bassStep, sopStep: sop, key: KEYS[S().u % KEYS.length], tempo: BAR_TEMPO, first: i === 0, cadence: last ? 'pac' : null });
  }
  const barSec = () => (4 * 60) / BAR_TEMPO;

  // ---------------------------------------------------------------- render
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function markAnte(a, ante) { const i = a.indexOf(ante); return i < 0 ? esc(a) : `${esc(a.slice(0, i))}<span class="ante">${esc(ante)}</span>${esc(a.slice(i + ante.length))}`; }
  let shownHint = false, badWord = -1, badLink = null;
  function bars(st) {
    const done = st.log.slice(st.log.length - st.lines.length);
    return st.queue.map((_, i) => {
      const cls = i < done.length ? (done[i].ok ? 'bar ok' : 'bar meh') : i === st.i ? 'bar now' : 'bar';
      return `<i class="${cls}">${i < done.length ? '♪' : ''}</i>`;
    }).join('');
  }
  function render() {
    const st = S(), un = R.unit(st), it = R.item(st);
    renderHud(st, un);
    cardEl.hidden = !(st.phase === 'card' || st.phase === 'song' || st.over);
    if (st.over) { showResult(st); return; }
    if (st.phase === 'card') showCard(st, un);
    if (st.phase === 'song') showSong(st, un);
    const playing = st.phase === 'cut' || st.phase === 'link' || st.phase === 'shown';
    sheet.hidden = !playing; $('tray').hidden = !playing;
    if (!playing) { bubbleEl.hidden = true; return; }
    const info = SONG[un.id];
    tagEl.textContent = `곡 ${st.u + 1} · ${info.tag}`;
    countEl.innerHTML = `<span class="bars" aria-label="마디 ${Math.min(st.i + 1, st.queue.length)} / ${st.queue.length}">${bars(st)}</span>`;
    lineA.innerHTML = markAnte(it.a, it.ante);
    const cut = R.cutIndex(it);
    lineB.replaceChildren(...R.words(it.b).map((w, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'chip'; b.textContent = w; b.dataset.gaAction = `cut-${i}`;
      if (st.phase !== 'cut') { b.disabled = true; if (i === cut) b.classList.add('cut'); }
      if (st.phase === 'cut' && i === badWord) b.classList.add('bad');
      if (st.phase === 'cut' && shownHint && i === cut) b.classList.add('hint');
      b.addEventListener('click', () => act(`cut-${i}`));
      return b;
    }));
    lineB.hidden = st.phase === 'shown';
    answerEl.hidden = st.phase !== 'shown';
    if (st.phase === 'shown') {
      const link = st.picked || R.answers(it)[0];
      const [pre, post] = R.joined(it, '§').split('§');
      const why = `${it.cut} → ${KIND_KO[it.kind]} → ${R.answers(it).filter((l) => st.links.includes(l)).join(' / ')}`;
      answerEl.innerHTML = `${esc(pre)}<span class="link">${link}</span>${esc(post)}<span class="ko">${esc(why)}</span>`;
    }
    timerEl.hidden = !(st.timer && st.phase !== 'shown');
    stepEl.textContent = st.phase === 'cut' ? '① 뒤 문장에서 겹치는 말을 눌러 지우세요' : st.phase === 'link' ? '② 그 자리에 들어갈 연결 고리를 고르세요' : `한 마디 완성! (${st.i + 1}/${st.queue.length}) 소리 내어 읽어 보세요`;
    padsEl.style.gridTemplateColumns = L.portrait && st.links.length === 4 ? '' : `repeat(${st.links.length}, minmax(0, 1fr))`;
    padsEl.replaceChildren(...st.links.map((l, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = `pad ${l}`; b.dataset.gaAction = `link-${l}`; b.setAttribute('aria-keyshortcuts', String(i + 1));
      b.innerHTML = `<span class="w">${l}</span><span class="k">${PAD_KO[l]}</span>`;
      if (st.phase !== 'link') b.classList.add('off');
      if (st.phase === 'shown' && l === st.picked) { b.classList.remove('off'); b.classList.add('right'); }
      if (l === badLink && st.phase === 'link') b.classList.add('bad');
      b.addEventListener('click', () => act(`link-${l}`));
      return b;
    }));
    hintBtn.hidden = st.who !== 'yebin' || st.phase === 'shown';
    nextBtn.hidden = st.phase !== 'shown';
    nextBtn.textContent = st.i + 1 >= st.queue.length ? '노래 완성하기 ♪' : '다음 마디 ▶';
    requestAnimationFrame(() => { layout(); });
  }
  function renderHud(st, un) {
    $('hype').querySelector('.val').textContent = `${st.hype}/10`;
    $('hype').querySelector('.dots').replaceChildren(...Array.from({ length: 10 }, (_, i) => { const d = document.createElement('i'); if (i < st.hype) d.className = 'on'; return d; }));
    $('tips').querySelector('.val').textContent = String(st.stars);
    $('song').textContent = un ? `Song ${Math.min(st.u + 1, st.units.length)}/${st.units.length} · ${SONG[un.id].name}` : 'ENCORE!';
  }

  // ---------------------------------------------------------------- overlay cards
  const slideArt = (name) => (img[name] ? `<img class="who" src="assets/art/${name}.webp" alt="">` : '');
  function showCard(st, un) {
    const info = SONG[un.id];
    cardEl.className = 'ticket overlay short';
    cardEl.innerHTML = `<p class="kicker">곡 ${st.u + 1} / ${st.units.length}</p><h1 class="en">${info.name}</h1>
      <p><span class="stamp">${info.tag}</span> · ${st.queue.length}마디</p><p>${info.tip}</p>
      <div class="row"><button type="button" class="go" data-ga-action="go">연주 시작 ▶</button></div>`;
    cardEl.querySelector('.go').addEventListener('click', () => { audio.unlock(); act('go'); });
  }
  let playback = [];
  function stopPlayback() { playback.forEach(clearTimeout); playback = []; }
  function showSong(st, un) {
    const song = st.songs[st.songs.length - 1], info = SONG[un.id];
    const starHtml = '★★★'.split('').map((c, i) => `<span class="${i < song.stars ? 'on' : ''}">${c}</span>`).join('');
    cardEl.className = 'ticket overlay songcard';
    cardEl.innerHTML = `<p class="kicker">곡 완성!</p><h1 class="en">${info.name}</h1><p class="stars" aria-label="별 ${song.stars}개">${starHtml}</p>
      <ol class="lyrics">${song.lines.map((l) => `<li class="en">${esc(l)}</li>`).join('')}</ol>
      <div class="row"><button type="button" class="go" id="song-next">${st.u + 1 >= st.units.length ? '결과 보기 ▶' : '다음 곡 ▶'}</button>
      ${song.stars < 3 ? '<button type="button" class="ghost" id="song-again">다시 해서 ★★★</button>' : ''}<button type="button" class="ghost" id="song-listen">다시 듣기 ♪</button></div>`;
    $('song-next').addEventListener('click', () => { stopPlayback(); act('next'); });
    const again = $('song-again'); if (again) again.addEventListener('click', () => { stopPlayback(); act('replay'); });
    $('song-listen').addEventListener('click', () => playSong(song));
    playSong(song);
  }
  function playSong(song) {
    stopPlayback(); audio.unlock();
    const items = [...cardEl.querySelectorAll('.lyrics li')];
    const t0 = audio.ready() ? audio.now() + 0.15 : 0, step = barSec() * 1000;
    setMood('joy', step * song.lines.length + 800);
    song.lines.forEach((_, i) => {
      const last = i === song.lines.length - 1;
      if (audio.ready()) playBarOf(i, t0 + i * barSec(), last);
      playback.push(setTimeout(() => { items.forEach((li, k) => li.classList.toggle('sing', k === i)); }, 150 + i * step));
    });
    playback.push(setTimeout(() => { items.forEach((li) => li.classList.remove('sing')); audio.cheer && audio.cheer(1.2); }, 150 + song.lines.length * step));
  }
  function showResult(st) {
    sheet.hidden = true; $('tray').hidden = true; bubbleEl.hidden = true;
    const ok = st.log.filter((l) => l.ok).length;
    const name = st.who === 'kangho' ? '도전 모드' : '기본 모드';
    const today = new Date(); const date = `${today.getMonth() + 1}월 ${today.getDate()}일`;
    const max = st.units.length * 3;
    const list = st.songs.map((s) => `<li><span class="en">${SONG[s.id].name}</span> <span class="small">${SONG[s.id].tag}</span> <b class="st">${'★'.repeat(s.stars)}${'☆'.repeat(3 - s.stars)}</b></li>`).join('');
    const missed = st.missed.map((id) => R.BY_ID[id]).map((it) => `<li><span class="en">${esc(R.joined(it, R.answers(it).find((l) => st.links.includes(l))))}</span><br><span class="small">${esc(it.cut)} → ${KIND_KO[it.kind]}</span></li>`).join('');
    cardEl.className = 'ticket overlay'; cardEl.hidden = false;
    cardEl.innerHTML = `<p class="kicker">공연 끝!</p><h1 class="en">ENCORE!</h1>
      <p><span class="stamp">${name} · ${date}</span></p>
      <p>모은 별 <b>★ ${st.stars} / ${max}</b> · 한 번에 맞힌 문장 ${ok} / ${st.log.length} · 최고 연속 ${st.best}</p>
      <p class="small">세트리스트</p><ul class="setlist">${list}</ul>
      ${missed ? `<p class="small">다시 볼 문장</p><ul>${missed}</ul>` : '<p>틀린 문장이 하나도 없어요. 완벽한 공연이었어요!</p>'}
      <p class="small">이 화면을 캡처해서 선생님께 보내 주세요.</p>
      <div class="row"><button type="button" class="ghost" id="again-home">처음부터</button></div>`;
    $('again-home').addEventListener('click', () => home(st.who));
  }

  // ---------------------------------------------------------------- input
  function act(id) {
    if (!K) return;
    const before = { phase: S().phase };
    if (!K.api.step(id)) return;
    react(before);
  }
  function react(before) {
    const st = S(), it = R.item(st), last = st.last || {};
    badWord = -1; badLink = null;
    const evs = st.events.map((e) => e.kind);
    if (before.phase === 'cut' || before.phase === 'link') {
      if (evs.includes('cutBad')) {
        badWord = R.words(it.b).indexOf(last.word);
        say(`"${esc(last.word)}" 말고, 앞 문장의 <b>${esc(it.ante)}</b>를 다시 가리키는 말을 찾아보세요.`, 'bad');
        setMood('bad', 900); audio.sour && audio.sour();
      } else if (evs.includes('cutOk')) {
        say('좋아요! 이제 그 자리에 들어갈 연결 고리를 고르세요.', 'good'); audio.tick && audio.tick(1.2);
      } else if (evs.includes('linkBad')) {
        badLink = last.link;
        const m = { K2: `<b>${esc(it.ante)}</b> → 사람이에요. which는 사물·동물에만 써요.`, K3: `<b>${esc(it.ante)}</b> → 사물·동물이에요. who는 사람에게만 써요.`, K4: `<b>${esc(it.cut)}</b> → "~의"라는 뜻이에요. 이 자리에는 whose가 들어가요.`, K4not: `<b>${esc(it.cut)}</b> → "~의"가 아니에요. whose는 명사 앞 his · her · its 자리에만 써요.` };
        say(m[last.rule], 'bad'); setMood('bad', 1000); audio.sour && audio.sour();
      } else if (evs.includes('timeout')) {
        say('시간이 지났어요. 완성 문장을 보고 소리 내어 읽어 보세요.', 'bad'); setMood('bad', 1000); audio.boo && audio.boo();
      } else if (evs.includes('clean') || evs.includes('messy')) {
        const m = { K2: '사람 → who 정답이에요!', K3: '사물·동물 → which 정답이에요!', K4: '"~의" → whose 정답이에요!' };
        const text = last.link === 'that' ? 'that도 정답이에요! 사람·사물 모두 됩니다.' : m[last.rule];
        say(`${text} 한 마디 완성 ♪`, 'good'); setMood('joy', 1300);
        const bar = st.events.find((e) => e.kind === 'clean' || e.kind === 'messy').bar;
        playBarOf(bar, null, bar === st.queue.length - 1);
        audio.cheer && audio.cheer(evs.includes('clean') ? 0.8 : 0.3);
      }
    }
    if (st.phase === 'cut' && before.phase !== 'cut') { shownHint = false; bubbleEl.hidden = true; timerStart = performance.now(); }
    if (evs.includes('won')) { audio.cheer && audio.cheer(1.5); setMood('joy', 2500); }
    render();
  }
  hintBtn.addEventListener('click', () => {
    const st = S(), it = R.item(st);
    shownHint = true;
    if (st.phase === 'cut') say(`앞 문장의 <b>${esc(it.ante)}</b>를 뒤 문장에서 다시 부르는 말은 he, she, it, him, her 중 하나예요. 점선으로 표시해 둘게요.`);
    else say(`지운 말은 <b>${esc(it.cut)}</b>예요. 이 말은 ${KIND_KO[it.kind]} 쪽이에요. 버튼 아래 한글 설명과 맞춰 보세요.`);
    render();
  });
  nextBtn.addEventListener('click', () => act('next'));
  addEventListener('keydown', (e) => {
    if (!cardEl.hidden) { if (e.key === 'Enter') { const b = cardEl.querySelector('.go'); if (b) b.click(); } return; }
    if (!K) return;
    const st = S();
    if (st.phase === 'link' && /^[1-4]$/.test(e.key) && st.links[Number(e.key) - 1]) act(`link-${st.links[Number(e.key) - 1]}`);
    if (st.phase === 'shown' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); act('next'); }
  });
  addEventListener('resize', () => { layout(); placeBubble(); });

  // ---------------------------------------------------------------- timer (도전 모드 15초)
  let timerStart = 0;
  function tickTimer(now) {
    if (!K) return;
    const st = S();
    if (!st.timer || (st.phase !== 'cut' && st.phase !== 'link') || !cardEl.hidden) return;
    const left = 1 - (now - timerStart) / (st.timer * 1000);
    timerBar.style.width = `${Math.max(0, left) * 100}%`;
    timerEl.classList.toggle('low', left < 0.33);
    if (left <= 0) act('timeout');
  }

  // ---------------------------------------------------------------- start: name → concept slides → game
  function home(who) {
    stopPlayback(); K = null; $('hud').hidden = true;
    sheet.hidden = true; $('tray').hidden = true; bubbleEl.hidden = true; cardEl.hidden = false; cardEl.className = 'ticket overlay';
    let pick = who || params.get('who') || '';
    const draw = () => {
      cardEl.innerHTML = `<h1 class="en">RELATIVE BAND</h1><h2>문장 잇기 밴드</h2>
        <p>두 문장을 하나로 이어 밴드의 노래를 완성해 주세요. 문장 하나가 노래 한 마디예요.</p>
        <p class="small" id="who-label">모드를 골라 주세요. 기본: 시간 제한 없음·힌트 / 도전: 15초 제한·whose 포함</p>
        <div class="row"><button type="button" class="pick ${pick === 'yebin' ? 'on' : ''}" data-who="yebin">기본 모드</button><button type="button" class="pick ${pick === 'kangho' ? 'on' : ''}" data-who="kangho">도전 모드</button></div>
        <div class="row"><button type="button" class="go" id="begin">오늘 배울 것 보기 ▶</button></div>
        <p class="small credit">무대·인물 그림과 사운드: Street Band, HKUDS Game-Anything (MIT)</p>`;
      cardEl.querySelectorAll('[data-who]').forEach((b) => b.addEventListener('click', () => { pick = b.dataset.who; draw(); }));
      $('begin').addEventListener('click', () => {
        if (!pick) { const p = $('who-label'); p.textContent = '먼저 모드를 골라 주세요.'; p.style.color = 'var(--c-coral)'; return; }
        audio.unlock(); deck(pick, 0);
      });
    };
    draw();
  }
  function deck(who, k) {
    const slides = [...DECK_YEBIN, ...(who === 'kangho' ? DECK_KANGHO_EXTRA : []), HOWTO];
    const s = slides[k], last = k === slides.length - 1;
    cardEl.className = 'ticket overlay slide';
    cardEl.innerHTML = `<div class="slide-art">${slideArt(s.who)}</div>
      <div class="slide-text"><p class="kicker">오늘 배울 것 ${k + 1} / ${slides.length}</p><h2>${s.title}</h2><p>${s.body}</p>${s.ex ? `<p class="ex">${s.ex}</p>` : ''}</div>
      <div class="dots-row">${slides.map((_, i) => `<i class="${i === k ? 'on' : ''}"></i>`).join('')}</div>
      <div class="row">${k ? '<button type="button" class="ghost" id="prev">◀ 이전</button>' : ''}<button type="button" class="go" id="fwd">${last ? '게임 시작 ♪' : '넘어가기 ▶'}</button></div>`;
    $('fwd').addEventListener('click', () => { audio.tick && audio.tick(1); if (last) start(who); else deck(who, k + 1); });
    const p = $('prev'); if (p) p.addEventListener('click', () => deck(who, k - 1));
  }
  function start(who) {
    window.RB_CONFIG = { who };
    K = window.GAKernel(R);
    window.__GA__ = K.api;
    K.api.reset(1);
    $('hud').hidden = false;
    render();
  }

  layout();
  requestAnimationFrame(frame);
  home();
  window.__GA_READY__ = true;
})();

// Relative Band — pure rules (Game-Anything rules contract, forked from Street Band).
// One step = one move on the current sentence pair. The player joins two sentences:
//   1) cut: tap the word in sentence B that points back to the word in sentence A,
//   2) link: pick the relative pronoun (who / which / that / whose) that replaces it.
// Every judgement comes from design/knowledge.json (K1..K4):
//   K1 the repeated word must be removed (it is replaced by the relative pronoun)
//   K2 a person takes who (or that)        K3 a thing or animal takes which (or that)
//   K4 a possessive (his / her / its / their) becomes whose
(() => {
  const POSS = ['his', 'its', 'their']; // 'her' can be either: possessive items pass kind 'poss'
  const P = (a, b, cut, ante, kind) => ({ a, b, cut, ante, kind: POSS.includes(cut.toLowerCase()) ? 'poss' : kind });
  const BANK = {
    warm: [
      P('I have a friend.', 'She plays the piano very well.', 'She', 'a friend', 'person'),
      P('This is the cake.', 'My mom made it last night.', 'it', 'the cake', 'thing'),
    ],
    thatS: [
      P('I met a boy.', 'He lives next to my school.', 'He', 'a boy', 'person'),
      P('She has a dog.', 'It runs fast in the park.', 'It', 'a dog', 'thing'),
      P('Look at the girl.', 'She is singing on the stage.', 'She', 'the girl', 'person'),
    ],
    thatO: [
      P('This is the book.', 'I read it last weekend.', 'it', 'the book', 'thing'),
      P('He is the teacher.', 'Everyone likes him at school.', 'him', 'the teacher', 'person'),
      P('I lost the pen.', 'My dad gave it to me.', 'it', 'the pen', 'thing'),
    ],
    wh1: [
      P('I have a cousin.', 'He lives in Seoul with his family.', 'He', 'a cousin', 'person'),
      P('I bought a bag.', 'It was on sale at the mall.', 'It', 'a bag', 'thing'),
      P('She is the doctor.', 'She helped my grandma last week.', 'She', 'the doctor', 'person'),
      P('We watched a movie.', 'It was about a brave dog.', 'It', 'a movie', 'thing'),
    ],
    wh2: [
      P('I like the song.', 'My sister sings it every morning.', 'it', 'the song', 'thing'),
      P('This is my friend.', 'I met him at the library.', 'him', 'my friend', 'person'),
      P('I miss the cat.', 'My aunt took it to her house.', 'it', 'the cat', 'thing'),
    ],
    mix: [
      P('I have a teacher.', 'Everyone respects her at our school.', 'her', 'a teacher', 'person'),
      P('My family has a dog.', 'It sleeps on my bed every night.', 'It', 'a dog', 'thing'),
      P('This is the phone.', 'I bought it two days ago.', 'it', 'the phone', 'thing'),
      P('Do you know the man?', 'He is wearing a blue cap.', 'He', 'the man', 'person'),
      P('We visited a museum.', 'It opened in Jeju last year.', 'It', 'a museum', 'thing'),
    ],
    whose1: [
      P('I have a friend.', 'His dad is a pilot.', 'His', 'a friend', 'person'),
      P('She has a cat.', 'Its eyes are very big and blue.', 'Its', 'a cat', 'thing'),
      P('I know a girl.', 'Her brother plays soccer very well.', 'Her', 'a girl', 'poss'),
    ],
    whose2: [
      P('We met a singer.', 'Her songs are popular in Korea.', 'Her', 'a singer', 'poss'),
      P('He is the boy.', 'His mom works at the hospital.', 'His', 'the boy', 'person'),
      P('This is the house.', 'Its roof is painted bright red.', 'Its', 'the house', 'thing'),
    ],
    final: [
      P('There is a cafe.', 'Its cakes are famous in Jeju.', 'Its', 'a cafe', 'thing'),
      P('I know a girl.', 'She can speak three languages.', 'She', 'a girl', 'person'),
      P('I read a story.', 'Its ending was very surprising.', 'Its', 'a story', 'thing'),
      P('My family has a car.', 'Everyone in my town knows it.', 'it', 'a car', 'thing'),
      P('I helped a boy.', 'His bike was broken on the road.', 'His', 'a boy', 'person'),
    ],
  };
  // Stable ids, used for the "wrong sentences again" homework.
  Object.entries(BANK).forEach(([u, list]) => list.forEach((it, i) => { it.id = `${u}${i}`; }));
  const BY_ID = Object.fromEntries(Object.values(BANK).flat().map((it) => [it.id, it]));
  const LINKS = ['who', 'which', 'that', 'whose'];

  const words = (s) => s.replace(/[.?!]$/, '').split(' ');
  const answers = (it) => (it.kind === 'poss' ? ['whose'] : it.kind === 'person' ? ['who', 'that'] : ['which', 'that']);
  const cutIndex = (it) => words(it.b).findIndex((w) => w === it.cut);
  function joined(it, link) {
    const a = it.a.replace(/[.?!]$/, ''), end = /\?$/.test(it.a) ? '?' : '.';
    const rest = words(it.b).filter((_, i) => i !== cutIndex(it));
    if (rest[0] && rest[0] !== 'I') rest[0] = rest[0][0].toLowerCase() + rest[0].slice(1);
    return `${a} ${link} ${rest.join(' ')}${end}`;
  }
  function judgeLink(it, link) {
    if (answers(it).includes(link)) return { ok: true, rule: it.kind === 'poss' ? 'K4' : it.kind === 'person' ? 'K2' : 'K3' };
    if (it.kind === 'poss') return { ok: false, rule: 'K4' };
    if (link === 'whose') return { ok: false, rule: 'K4not' };
    return { ok: false, rule: it.kind === 'person' ? 'K2' : 'K3' };
  }

  // ---- Songs (one small step per song; every solved sentence is one bar) -------------------
  const YEBIN = ['warm', 'thatS', 'thatO', 'wh1', 'wh2', 'mix'];
  const KANGHO = [...YEBIN, 'whose1', 'whose2', 'final'];
  function planFor(cfg) {
    const kangho = cfg.who === 'kangho';
    return { timer: kangho ? 15 : 0, links: kangho ? ['who', 'which', 'that', 'whose'] : ['who', 'which', 'that'], units: (kangho ? KANGHO : YEBIN).map((id) => ({ id })) };
  }
  const queueOf = (unit) => BANK[unit.id];
  const starsOf = (miss, n) => (miss === 0 ? 3 : miss <= 1 ? 2 : 1);

  // ---- State -------------------------------------------------------------------------------
  function fresh(cfg) {
    const plan = planFor(cfg);
    return {
      who: cfg.who === 'kangho' ? 'kangho' : 'yebin', timer: plan.timer, links: plan.links,
      units: plan.units, u: 0, queue: BANK[plan.units[0].id], i: 0, phase: 'card',
      hype: 6, stars: 0, streak: 0, best: 0,
      cutMiss: 0, linkMiss: 0, picked: null, unitMiss: 0, lines: [],
      songs: [], log: [], missed: [], last: null, over: null, events: [],
    };
  }
  const unit = (S) => S.units[S.u];
  const item = (S) => S.queue[S.i];
  function resetSentence(S) { S.cutMiss = 0; S.linkMiss = 0; S.picked = null; }
  function startUnit(S, k) {
    S.u = k; S.i = 0; S.unitMiss = 0; S.lines = [];
    if (k >= S.units.length) { S.phase = 'over'; S.over = 'won'; S.events.push({ kind: 'won' }); return; }
    S.queue = queueOf(S.units[k]); S.phase = 'card';
  }
  function finishSentence(S, clean) {
    const it = item(S);
    S.log.push({ id: it.id, unit: unit(S).id, ok: clean });
    S.lines.push(joined(it, S.picked || answers(it)[0]));
    if (clean) { S.streak += 1; S.best = Math.max(S.best, S.streak); S.hype = Math.min(10, S.hype + 1); }
    else { S.streak = 0; S.unitMiss += 1; if (!S.missed.includes(it.id)) S.missed.push(it.id); }
    S.phase = 'shown';
    S.events.push({ kind: clean ? 'clean' : 'messy', bar: S.i });
  }

  function apply(S, a) {
    S.events = [];
    const it = item(S);
    if (a.id === 'go') { S.phase = 'cut'; resetSentence(S); return; }
    if (a.id === 'replay') { // play the same song again for more stars
      const prev = S.songs.pop(); if (prev) S.stars -= prev.stars;
      startUnit(S, S.u); S.phase = 'cut'; resetSentence(S); return;
    }
    if (a.id === 'timeout') {
      S.hype = Math.max(1, S.hype - 2); S.last = { kind: 'timeout' }; S.events.push({ kind: 'timeout' });
      finishSentence(S, false); return;
    }
    if (a.type === 'cut') {
      if (a.index === cutIndex(it)) { S.phase = 'link'; S.last = { kind: 'cutOk' }; S.events.push({ kind: 'cutOk' }); }
      else { S.cutMiss += 1; S.hype = Math.max(1, S.hype - 1); S.last = { kind: 'cutBad', word: a.word }; S.events.push({ kind: 'cutBad' }); }
      return;
    }
    if (a.type === 'link') {
      const r = judgeLink(it, a.link);
      if (r.ok) { S.picked = a.link; S.last = { kind: 'linkOk', rule: r.rule, link: a.link }; finishSentence(S, S.cutMiss === 0 && S.linkMiss === 0); }
      else { S.linkMiss += 1; S.hype = Math.max(1, S.hype - 1); S.last = { kind: 'linkBad', rule: r.rule, link: a.link }; S.events.push({ kind: 'linkBad', rule: r.rule }); }
      return;
    }
    if (a.id === 'next') {
      if (S.phase === 'song') { startUnit(S, S.u + 1); return; }
      S.i += 1;
      if (S.i < S.queue.length) { S.phase = 'cut'; resetSentence(S); return; }
      const stars = starsOf(S.unitMiss, S.queue.length);
      S.songs.push({ id: unit(S).id, stars, lines: S.lines.slice() });
      S.stars += stars; S.phase = 'song';
      S.events.push({ kind: 'song', stars });
    }
  }

  const rules = {
    BANK, BY_ID, LINKS, words, answers, cutIndex, joined, judgeLink, unit, item,
    init() { return fresh(window.RB_CONFIG || {}); },
    actions(S) {
      if (S.over) return [];
      const it = item(S);
      if (S.phase === 'card') return [{ id: 'go' }];
      if (S.phase === 'shown') return [{ id: 'next' }];
      if (S.phase === 'song') return [{ id: 'next' }, { id: 'replay' }];
      const timeout = S.timer ? [{ id: 'timeout', idle: true }] : [];
      if (S.phase === 'cut') return [...words(it.b).map((w, i) => ({ id: `cut-${i}`, type: 'cut', index: i, word: w })), ...timeout];
      return [...S.links.map((l) => ({ id: `link-${l}`, type: 'link', link: l })), ...timeout];
    },
    apply,
    status(S) { return S.over || 'playing'; },
    progress(S) { return Math.min(1, (S.u + (S.i / Math.max(1, S.queue.length))) / S.units.length); },
    phase(S) { return unit(S) ? unit(S).id : 'done'; },
    tags(S, a) {
      const it = item(S);
      if (!it) return [];
      if (a.type === 'cut') return [a.index === cutIndex(it) ? 'K1:follow' : 'K1:violate'];
      if (a.type === 'link') { const r = judgeLink(it, a.link); return [`${r.rule.slice(0, 2)}:${r.ok ? 'follow' : 'violate'}`]; }
      return [];
    },
    env: {
      observe(S) { const it = item(S); return { phase: S.phase, unit: unit(S) ? unit(S).id : 'done', a: it ? it.a : '', b: it ? it.b : '', hype: S.hype, tips: S.tips }; },
      task({ difficulty }) { return { who: difficulty >= 2 ? 'kangho' : 'yebin' }; },
      setup(S, { spec }) { Object.assign(S, fresh({ who: spec.who })); },
      reward(S) { return S.over === 'won' ? 1 : 0; },
      verify(S) { if (!S.over) return null; const ok = S.log.filter((l) => l.ok).length; return { success: true, outcome: 'won', score: S.stars, metrics: { correct: ok, total: S.log.length } }; },
    },
  };
  window.GAME_RULES = rules;
})();

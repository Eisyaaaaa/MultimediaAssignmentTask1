// Run with node --test tests/game.cjs and jsdom installed for testing.
// This verifies the offline game's behaviour, not layout or real media playback.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, existsSync } = require('node:fs');
const { join } = require('node:path');
const { Script } = require('node:vm');
const { JSDOM, VirtualConsole } = require('jsdom');

const root = join(__dirname, '..');
const read = (file) => readFileSync(join(root, file), 'utf8');
const key = 'healthy-heroes-v1';

// By default each launch is isolated. Sharing storage simulates a second tab
// writing before the first tab's storage notification has been delivered.
function launch(t, { seed, denied = false, storage, rawSave } = {}) {
  const errors = [];
  const console = new VirtualConsole().on('jsdomError', (error) => errors.push(error.message));
  const dom = new JSDOM(read('index.html'), {
    url: 'https://game.invalid/',
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    virtualConsole: console,
  });
  const w = dom.window,
    d = w.document;
  t.after(() => {
    w.close();
    assert.deepEqual(errors, []);
  });
  w.scrollTo = () => {};
  w.matchMedia = () => ({ matches: false });
  if (denied)
    Object.defineProperty(w, 'localStorage', {
      get() {
        throw new w.DOMException('Disabled for this test', 'SecurityError');
      },
    });
  if (storage) Object.defineProperty(w, 'localStorage', { value: storage });
  if (seed) w.localStorage.setItem(key, JSON.stringify(seed));
  if (rawSave !== undefined) w.localStorage.setItem(key, rawSave);

  // Drive the actual timer handlers without waiting for wall-clock time.
  let now = 0,
    id = 0;
  const timers = new Map();
  w.performance.now = () => now;
  w.setInterval = (fn, ms) => {
    assert.ok(ms > 0);
    timers.set(++id, { fn, ms, next: now + ms });
    return id;
  };
  w.clearInterval = (n) => timers.delete(n);
  function tick(ms) {
    const end = now + ms;
    while (timers.size) {
      const next = Math.min(...Array.from(timers.values(), (t) => t.next));
      if (next > end) break;
      now = next;
      for (const timer of timers.values())
        if (timer.next === now) {
          timer.next += timer.ms;
          timer.fn();
        }
    }
    now = end;
  }
  function hide(hidden) {
    Object.defineProperty(d, 'hidden', { configurable: true, value: hidden });
    d.dispatchEvent(new w.Event('visibilitychange'));
  }

  const played = [],
    media = [];
  w.Audio = class extends w.EventTarget {
    constructor(src) {
      super();
      this.src = src;
      this.paused = true;
      media.push(this);
    }
    play() {
      assert.ok(existsSync(join(root, this.src)), 'Missing audio file ' + this.src);
      this.paused = false;
      played.push(this.src);
      this.dispatchEvent(new w.Event('play'));
      return Promise.resolve();
    }
    pause() {
      if (this.paused) return;
      this.paused = true;
      this.dispatchEvent(new w.Event('pause'));
    }
  };
  for (const tag of d.querySelectorAll('script[src]')) {
    const filename = tag.getAttribute('src');
    new Script(read(filename), { filename }).runInContext(dom.getInternalVMContext());
  }

  const find = (selector) => d.querySelector(selector);
  const btn = (action, index) =>
    find('[data-action="' + action + '"]' + (index == null ? '' : '[data-id="' + index + '"]'));
  function click(action, index) {
    const button = action === 'put' ? find('[data-zone="' + index + '"]') : btn(action, index);
    assert.ok(button && !button.hidden && !button.disabled, 'Unavailable ' + action + ' ' + index);
    button.click();
  }
  const screen = (name) =>
    assert.ok(d.body.classList.contains(name), 'Expected ' + name + ', got ' + d.body.className);
  const save = () => JSON.parse(w.localStorage.getItem(key));
  const escape = () =>
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  screen('home');
  return { find, btn, click, screen, save, tick, hide, timers, played, media, escape, d };
}

test('no autoplay, narration, separate music control, mute, visibility and restored settings', (t) => {
  const g = launch(t);
  assert.deepEqual(g.played, []);
  g.click('listen');
  assert.match(g.played.at(-1), /welcome\.mp3$/);
  g.click('music');
  const music = g.media.find((a) => a.src.endsWith('/music.mp3'));
  assert.ok(music.loop && !music.paused);
  const quiet = music.volume;
  g.click('sound');
  assert.ok(!music.paused && music.volume > quiet);
  g.hide(true);
  assert.ok(music.paused);
  g.hide(false);
  assert.ok(!music.paused);
  const again = launch(t, { seed: g.save() });
  assert.equal(again.btn('music').getAttribute('aria-pressed'), 'true');
  assert.equal(again.btn('sound').getAttribute('aria-pressed'), 'false');
  assert.deepEqual(again.played, []);
  again.click('listen');
  assert.ok(again.played.includes('assets/voice/welcome.mp3'));
});

test('story gives hints on mistakes, locks correct answers and continues to the next mission', (t) => {
  const g = launch(t);
  g.click('start');
  for (const [i, right] of [0, 1, 0].entries()) {
    g.screen('story');
    assert.equal(g.d.querySelectorAll('.option .answer-art > svg').length, 2);
    assert.doesNotMatch(g.find('.content').textContent, /obesity|body fat|guess who/i);
    g.click('answer', 1 - right);
    assert.match(g.find('.reply').textContent, /Try again/);
    assert.ok(!g.btn('next'));
    if (i === 1) assert.equal(g.find('.rolling-ball').getAttribute('visibility'), 'hidden');
    assert.ok(g.played.includes('assets/voice/hint' + i + '.mp3'));
    g.click('answer', right);
    assert.ok(g.btn('answer', right).disabled);
    if (i === 1) assert.equal(g.find('.rolling-ball').getAttribute('visibility'), 'visible');
    assert.equal(g.d.activeElement, g.btn('next'));
    g.click('next');
  }
  g.screen('reward');
  assert.deepEqual(g.save().badges, [0]);
  assert.match(g.find('.health-tip').textContent, /What is obesity/);
  g.click('listen');
  assert.match(g.played.at(-1), /storyDone.mp3$/);
  g.click('start');
  g.screen('plate');
  g.escape();
  g.screen('home');
  g.click('start');
  g.screen('plate');
});

function fillPlate(g) {
  for (const [id, zone] of [
    [1, 'plants'],
    [4, 'grain'],
    [6, 'protein'],
    [5, 'plants'],
  ]) {
    assert.ok(g.btn('finish').hidden);
    assert.ok(!g.btn('drink') || g.btn('drink').closest('[hidden]'));
    g.click('food', id);
    g.click('put', zone);
  }
  assert.equal(g.d.querySelectorAll('.plants img').length, 2);
  assert.equal(g.d.querySelectorAll('.dish img').length, 4);
  assert.ok(g.btn('finish').hidden);
  assert.equal(g.d.activeElement, g.btn('drink', 0));
}

test('plate supports tap, wrong-zone retry, clearing and both types of plant in one half', (t) => {
  const g = launch(t);
  g.click('mission', 1);
  g.click('put', 'plants');
  assert.match(g.find('.status').textContent, /food first/i);
  g.click('food', 0);
  g.click('put', 'grain');
  assert.match(g.find('.status').textContent, /Try again.*protein/i);
  assert.equal(g.btn('food', 0).getAttribute('aria-pressed'), 'true');
  g.click('put', 'protein');
  assert.ok(g.btn('food', 0).disabled && g.btn('food', 6).disabled);
  g.click('clear');
  assert.ok(!g.find('.zone img') && !g.find('.food:disabled'));
  fillPlate(g);
  g.click('drink', 1);
  assert.equal(g.d.activeElement, g.btn('finish'));
  g.click('finish');
  g.screen('reward');
  assert.deepEqual(g.save().badges, [1]);
  g.click('mission', 1);
  assert.ok(g.btn('finish').hidden && !g.find('.zone img'));
  fillPlate(g);
  g.btn('finish').click();
  g.screen('plate');
});

test('each drink gets its own spoken explanation and only water unlocks Plate Pro', (t) => {
  const g = launch(t);
  const voice = new Script(read('content.js') + ';voice').runInNewContext();
  g.click('mission', 1);
  fillPlate(g);
  assert.match(g.find('.prompt').textContent, /half.*quarter/i);
  const drinks = [...g.d.querySelectorAll('[data-action=drink]')];
  assert.equal(drinks.length, 3);
  const group = drinks[0].closest('[role="group"]');
  const question = g.d.getElementById(group.getAttribute('aria-labelledby'));
  assert.match(question.textContent, /drink.*meal/i);
  assert.equal(g.find('.status').getAttribute('role'), 'status');
  for (const [i, label] of ['Sweet tea', 'Plain water', 'Sugary cola'].entries()) {
    assert.equal(drinks[i], g.btn('drink', i));
    assert.ok(drinks[i].textContent.includes(label));
    assert.ok(drinks[i].querySelector('img,svg'));
  }
  const meal = () => [...g.d.querySelectorAll('.zone img')].map((img) => img.src);
  const foods = meal();
  function checkVoice(name) {
    const clip = 'assets/voice/' + name + '.mp3';
    if (name !== 'donePlate') assert.equal(g.find('.status').textContent, voice[name]);
    assert.equal(g.played.at(-1), clip);
    const before = g.played.length;
    g.click('listen');
    assert.deepEqual(
      g.played.slice(before).filter((src) => src.startsWith('assets/voice/')),
      [clip],
    );
  }
  checkVoice('donePlate');
  for (const id of [0, 0, 2, 0]) {
    g.btn('finish').click(); // Even a programmatic click on hidden Finish must not award a badge.
    g.screen('plate');
    g.click('drink', id);
    assert.equal(drinks[id].querySelectorAll('.icon').length, 1);
    const hint = g.find('.status').textContent;
    assert.match(hint, id === 0 ? /sweet tea/i : /cola/i);
    assert.match(hint, /added sugar/i);
    assert.match(hint, /teeth|cavit(?:y|ies)/i);
    assert.match(hint, /try again/i);
    assert.ok(g.btn('finish').hidden);
    assert.equal(g.find('.plate-count').textContent, '4 of 4 foods');
    assert.deepEqual(meal(), foods);
    checkVoice(id === 0 ? 'drinkTea' : 'drinkCola');
  }
  g.click('drink', 1);
  assert.match(g.find('.status').textContent, /water/i);
  assert.ok(drinks[1].querySelector('.icon'));
  assert.ok(drinks.every((drink) => drink.disabled));
  assert.match(g.find('.status').textContent, /no added sugar/i);
  assert.deepEqual(meal(), foods);
  assert.equal(g.d.activeElement, g.btn('finish'));
  checkVoice('drinkGood');
  assert.ok(!g.save()?.badges.includes(1));
  g.click('finish');
  g.screen('reward');
  assert.deepEqual(g.save().badges, [1]);
});

test('leaving before Finish resets the drink on re-entry and respects mute', (t) => {
  const g = launch(t, { seed: { badges: [], sound: false } });
  g.click('mission', 1);
  fillPlate(g);
  g.click('drink', 2);
  g.click('drink', 1);
  assert.ok(!g.btn('finish').hidden);
  g.escape();
  g.click('mission', 1);
  fillPlate(g);
  g.btn('finish').click();
  g.screen('plate');
  assert.deepEqual(g.save().badges, []);
  assert.deepEqual(g.played, []);
});

function quiz(g, answers, expected) {
  g.screen('quiz');
  assert.match(g.find('.points').textContent, /Score 0/);
  for (const [i, answer] of answers.entries()) {
    assert.equal(g.d.querySelectorAll('.answer-art').length, 3);
    assert.ok([...g.d.querySelectorAll('.answer-art')].every((a) => a.querySelector('img,svg')));
    g.click('answer', answer);
    assert.ok(g.find('.option.right'));
    assert.ok(!g.find('.option:not(:disabled)'));
    g.find('.option.right').click(); // A second click cannot gain another point.
    assert.match(g.find('.points').textContent, new RegExp('Score ' + expected[i]));
    g.click('next');
  }
  g.screen('reward');
  assert.ok(g.find('.panel > p').textContent.includes(expected.at(-1) + ' out of 5'));
}

test('quiz scores once, resets on replay, preserves best score across reload and confirms clearing', (t) => {
  const first = launch(t);
  first.click('mission', 3);
  quiz(first, [0, 0, 2, 2, 0], [0, 1, 2, 2, 3]);
  assert.equal(first.save().best, 3);
  first.click('mission', 3);
  quiz(first, [1, 0, 2, 1, 0], [1, 2, 3, 4, 5]);
  const g = launch(t, { seed: first.save() });
  g.click('badges');
  assert.match(g.find('#game').textContent, /Best quiz score 5\/5/);
  g.click('mission', 3);
  quiz(g, [0, 1, 0, 2, 2], [0, 0, 0, 0, 0]);
  assert.deepEqual(g.save().badges, [3]);
  assert.equal(g.save().best, 5);
  g.click('home');
  g.click('badges');
  g.click('reset');
  g.click('badges');
  assert.equal(g.save().best, 5);
  g.click('reset');
  g.click('confirm');
  g.screen('home');
  assert.deepEqual(g.save().badges, []);
  assert.equal(g.save().best, 0);
});

function startAfterCountdown(g, move) {
  assert.equal(g.find('.timer b').textContent, '10 s');
  assert.equal(g.played.at(-1), 'assets/voice/ready.mp3');
  const firstClip = g.played.length;
  const cue = 'assets/voice/' + move + '.mp3';
  let starts = 0;
  g.find('.tiger-coach').unpauseAnimations = () => starts++;
  g.click('run');
  assert.equal(g.played.at(-1), 'assets/voice/prepare.mp3');
  assert.equal(g.find('.move-cue').textContent, 'Get ready!');
  assert.equal(g.find('.content').textContent.match(/make space/gi)?.length, 1);
  assert.equal(g.find('.timer').getAttribute('aria-label'), 'Time to get ready');
  for (let seconds = 5; seconds > 0; seconds--) {
    assert.equal(g.find('.timer b').textContent, seconds + ' s');
    g.tick(seconds === 1 ? 999 : 1000);
  }
  assert.equal(starts, 0);
  assert.ok(!g.played.slice(firstClip).includes(cue));
  assert.ok(!g.btn('repeat'));
  g.tick(1);
  assert.equal(starts, 1);
  assert.ok(g.played.slice(firstClip).includes(cue));
  assert.equal(g.find('.timer b').textContent, '10 s');
  assert.equal(g.find('.timer').getAttribute('aria-label'), 'Exercise time');
}

test('preparation freezes on pause and tab hiding, then resumes without restarting', (t) => {
  const g = launch(t);
  g.click('mission', 2);
  let starts = 0;
  g.find('.tiger-coach').unpauseAnimations = () => starts++;
  g.click('run');
  g.tick(1200);
  g.click('run');
  g.tick(20000);
  assert.equal(g.find('.timer b').textContent, '4 s');
  assert.match(g.btn('run').textContent, /Resume/);
  g.click('run');
  g.tick(1850);
  g.hide(true);
  g.tick(20000);
  g.hide(false);
  assert.equal(g.find('.timer b').textContent, '2 s');
  assert.match(g.btn('run').textContent, /Resume/);
  g.click('run');
  g.tick(1949);
  assert.equal(starts, 0);
  assert.ok(!g.played.includes('assets/voice/march.mp3'));
  g.tick(1);
  assert.equal(starts, 1);
  assert.equal(g.find('.timer b').textContent, '10 s');
  g.tick(9999);
  assert.ok(!g.btn('repeat'));
  g.tick(1);
  assert.ok(g.btn('repeat'));
});

test('leaving a muted countdown cancels the pending move', (t) => {
  const g = launch(t, { seed: { badges: [], sound: false } });
  g.click('mission', 2);
  g.click('run');
  g.tick(4999);
  assert.equal(g.find('.timer b').textContent, '1 s');
  g.click('home');
  g.tick(30000);
  g.screen('home');
  assert.equal(g.timers.size, 0);
  assert.deepEqual(g.played, []);
  assert.deepEqual(g.save().badges, []);
});

test('movement counts only active time, supports repeat and cancels timers on exit', (t) => {
  const g = launch(t);
  g.click('mission', 2);
  startAfterCountdown(g, 'march');
  g.tick(3000);
  g.click('run');
  g.tick(60000);
  assert.equal(g.find('.timer b').textContent, '7 s');
  g.click('run');
  g.tick(2000);
  g.hide(true);
  g.tick(60000);
  g.hide(false);
  assert.equal(g.find('.timer b').textContent, '5 s');
  assert.match(g.btn('run').textContent, /Resume/);
  g.click('run');
  g.tick(4999);
  assert.ok(!g.btn('repeat'));
  g.tick(1);
  assert.equal(g.find('.timer b').textContent, '0 s');
  g.click('repeat');
  startAfterCountdown(g, 'march');
  g.tick(500);
  g.escape();
  assert.equal(g.timers.size, 0);
  g.tick(30000);
  g.screen('home');
  assert.ok(!g.save()?.badges.length);
});

test('finishing the last mission awards four badges and starts a fresh replay without erasing them', (t) => {
  const g = launch(t, { seed: { badges: [0, 1, 3], best: 4 } });
  g.click('start');
  for (const move of ['March', 'Reach', 'Wave']) {
    g.screen('move');
    assert.ok(g.find('h2').textContent.includes(move));
    startAfterCountdown(g, move.toLowerCase());
    g.tick(10000);
    assert.equal(g.timers.size, 0);
    g.click('run');
  }
  g.screen('reward');
  assert.match(g.find('#game').textContent, /all 4 badges/);
  g.click('badges');
  assert.equal(g.d.querySelectorAll('.tile.done').length, 4);
  g.click('home');
  g.click('start');
  g.screen('story');
  assert.equal(g.save().badges.length, 4);
});

test('denied storage still allows play and explains progress is temporary', (t) => {
  const g = launch(t, { denied: true });
  g.click('mission', 3);
  quiz(g, [1, 0, 2, 1, 0], [1, 2, 3, 4, 5]);
  g.click('home');
  g.click('badges');
  assert.match(g.find('#game').textContent, /1 of 4 badges earned/);
  assert.match(g.find('#game').textContent, /close or reload/);
});

test('invalid badges and out-of-range best scores are ignored on launch', (t) => {
  const g = launch(t, { seed: { badges: [0, 0, 1, 8, -1, '2'], best: 99 } });
  g.click('badges');
  assert.equal(g.d.querySelectorAll('.tile.done').length, 2);
  assert.match(g.find('#game').textContent, /Best quiz score 0\/5/);
});

test('a stale tab changing audio keeps the latest badges, score and other audio setting', (t) => {
  const a = launch(t);
  const b = launch(t, { storage: a.d.defaultView.localStorage });
  a.click('mission', 3);
  quiz(a, [1, 0, 2, 1, 0], [1, 2, 3, 4, 5]);
  a.click('sound');
  b.click('music');
  assert.deepEqual(b.save(), { badges: [3], best: 5, sound: false, music: true });
});

test('finishing a mission keeps progress and audio saved by another tab', (t) => {
  const a = launch(t);
  const b = launch(t, { storage: a.d.defaultView.localStorage });
  b.click('mission', 0);
  a.click('music');
  a.click('sound');
  a.click('mission', 3);
  quiz(a, [1, 0, 2, 1, 0], [1, 2, 3, 4, 5]);
  for (const right of [0, 1, 0]) {
    b.click('answer', right);
    b.click('next');
  }
  const state = b.save();
  assert.deepEqual(state.badges.sort(), [0, 3]);
  assert.equal(state.best, 5);
  assert.equal(state.music, true);
  assert.equal(state.sound, false);
});

test('reset keeps other audio settings and a stale tab cannot restore erased progress', (t) => {
  const a = launch(t, { seed: { badges: [0, 3], best: 5 } });
  const b = launch(t, { storage: a.d.defaultView.localStorage });
  b.click('music');
  a.click('badges');
  a.click('reset');
  a.click('confirm');
  assert.deepEqual(a.save(), { badges: [], best: 0, sound: true, music: true });
  b.click('sound');
  assert.deepEqual(b.save(), { badges: [], best: 0, sound: false, music: true });
});

test('unmuting at the reset prompt does not replay badge instructions', (t) => {
  const g = launch(t, { seed: { badges: [0], sound: false } });
  g.click('badges');
  g.click('reset');
  g.click('sound');
  g.screen('reset');
  assert.equal(g.save().sound, true);
  assert.deepEqual(
    g.played.filter((file) => file.includes('/voice/')),
    [],
  );
});

test('a successful save replaces malformed JSON and clears the temporary progress warning', (t) => {
  const g = launch(t, { rawSave: '{"badges":[' });
  g.click('music');
  assert.deepEqual(g.save(), { badges: [], best: 0, sound: true, music: true });
  g.click('badges');
  assert.match(g.find('.note').textContent, /saved here/i);
});

test('auto-pause preserves keyboard focus on Resume without stealing focus from Listen', (t) => {
  const g = launch(t);
  g.click('mission', 2);
  g.click('run');
  g.btn('run').focus();
  g.hide(true);
  g.hide(false);
  assert.match(g.btn('run').textContent, /Resume/);
  assert.equal(g.d.activeElement, g.btn('run'));
  g.click('run');
  g.tick(5000);
  g.btn('listen').focus();
  g.hide(true);
  g.hide(false);
  assert.equal(g.d.activeElement, g.btn('listen'));
});

test('pausing between timer ticks does not discard active time', (t) => {
  const g = launch(t);
  g.click('mission', 2);
  g.click('run');
  g.tick(5000);
  for (let i = 0; i < 3; i++) {
    g.tick(3049);
    g.click('run');
    g.tick(2000);
    g.click('run');
  }
  // 9147 ms active so far. There are 853 ms left, rounded up to a 50 ms tick.
  g.tick(850);
  assert.ok(!g.btn('repeat'));
  g.tick(50);
  assert.equal(g.find('.timer b').textContent, '0 s');
  assert.ok(g.btn('repeat'));
});

test('earned badges expose their visible names to assistive technology', (t) => {
  const g = launch(t, { seed: { badges: [0, 3], best: 4 } });
  g.click('badges');
  assert.match(g.btn('mission', 0).getAttribute('aria-label'), /Kind Friend/);
  assert.match(g.btn('mission', 3).getAttribute('aria-label'), /Quiz Explorer/);
});

test('clearing the plate returns keyboard focus to the first available food', (t) => {
  const g = launch(t);
  g.click('mission', 1);
  g.click('food', 0);
  g.click('put', 'protein');
  g.btn('clear').focus();
  g.click('clear');
  assert.ok(g.btn('clear').hidden);
  assert.equal(g.d.activeElement, g.find('.food:not(:disabled)'));
});

test('practice narrows to missed questions and keeps the original result', (t) => {
  const g = launch(t);
  g.click('mission', 3);
  quiz(g, [0, 0, 2, 2, 0], [0, 1, 2, 2, 3]);
  const original = g.save();
  g.click('practice');
  assert.match(g.find('h2').textContent, /half/);
  g.click('answer', 1);
  g.click('next');
  assert.match(g.find('h2').textContent, /drink/);
  g.click('answer', 0);
  g.click('next');
  assert.match(g.find('[data-action=practice]').textContent, /1 question again$/);
  g.click('practice');
  assert.match(g.find('h2').textContent, /drink/);
  g.click('answer', 1);
  g.click('next');
  assert.ok(!g.find('[data-action=practice]'));
  assert.deepEqual(g.save(), original);
  assert.equal(g.find('h1').textContent, 'You got them all!');
  assert.match(g.played.at(-1), /practiceDone.mp3$/);
  g.click('mission', 3);
  quiz(g, [1, 0, 2, 1, 0], [1, 2, 3, 4, 5]);
  assert.ok(!g.find('[data-action=practice]'));
});

test('each plate clue names the group, marks the correct spot and then clears', (t) => {
  const g = launch(t);
  g.click('mission', 1);
  const cases = [
    [2, 'rice', 'grain', 'grain'],
    [0, 'fish', 'protein', 'protein'],
    [3, 'carrot', 'veg', 'plants'],
    [1, 'banana', 'fruit', 'plants'],
  ];
  for (const [i, [id, food, group, spot]] of cases.entries()) {
    assert.equal(g.find('.plate-count').textContent, i + ' of 4 foods');
    g.click('food', id);
    assert.equal(g.played.at(-1), 'assets/voice/pick' + food + '.mp3');
    g.click('put', spot === 'grain' ? 'plants' : 'grain');
    assert.equal(g.find('.clue').dataset.zone, spot);
    g.click('listen');
    assert.equal(g.played.at(-1), 'assets/voice/help' + group + '.mp3');
    g.click('put', spot);
    assert.ok(!g.find('.clue'));
    assert.equal(
      g.played.at(-1),
      'assets/voice/' + ['more', 'more', 'lastfruit', 'donePlate'][i] + '.mp3',
    );
  }
  assert.equal(g.find('.plate-count').textContent, '4 of 4 foods');
});

test('the script matches the voice files and spoken choices follow the displayed order', () => {
  const { voice, story, quiz } = new Script(
    read('content.js') + ';({voice, story, quiz})',
  ).runInNewContext();
  const script = read('VOICE-SCRIPT.md');
  assert.match(voice.donePlate, /sweet tea.*plain water.*sugary cola/i);
  const { readdirSync } = require('node:fs');
  assert.deepEqual(
    readdirSync(join(root, 'assets/voice'))
      .filter((f) => f.endsWith('.mp3'))
      .sort(),
    Object.keys(voice)
      .map((k) => k + '.mp3')
      .sort(),
  );
  for (const [name, line] of Object.entries(voice)) {
    assert.ok(script.includes('**' + name + '.mp3**  \n' + line + '\n'), name);
  }
  for (const [name, items] of [
    ['story', story],
    ['hint', story],
    ['quiz', quiz],
  ]) {
    items.forEach((item, i) => {
      const line = voice[name + i];
      let last = -1;
      item.options.forEach((answer, j) => {
        const at = line.indexOf('Choice ' + String.fromCharCode(65 + j) + '. ' + answer);
        assert.ok(at > last, name + i);
        last = at;
      });
      assert.equal(item.options.length, item.pictures.length);
    });
  }
});

test('a reset from another tab closes the old reward and updates the home screen', (t) => {
  const a = launch(t);
  const w = a.d.defaultView;
  const b = launch(t, { storage: w.localStorage });
  a.click('mission', 0);
  for (const id of [0, 1, 0]) {
    a.click('answer', id);
    a.click('next');
  }
  a.screen('reward');
  w.localStorage.setItem(key, JSON.stringify({ ...a.save(), badges: [0, 1] }));
  w.dispatchEvent(new w.StorageEvent('storage', { key }));
  assert.match(a.find('.progress-note').textContent, /2 of 4/);
  assert.match(a.btn('start').textContent, /Move with Me/);
  b.click('badges');
  b.click('reset');
  b.click('confirm');
  w.dispatchEvent(new w.StorageEvent('storage', { key }));
  a.screen('home');
  assert.match(a.btn('badges').textContent, /0\/4/);
});

test('a music change in another tab preserves the selected plate zone', (t) => {
  const a = launch(t);
  const w = a.d.defaultView;
  const b = launch(t, { storage: w.localStorage });
  a.click('mission', 1);
  a.click('food', 2);
  const grains = a.find('.grain');
  grains.focus();
  b.click('music');
  w.dispatchEvent(new w.StorageEvent('storage', { key }));
  assert.equal(a.d.activeElement === grains, true);
  assert.equal(a.btn('music').getAttribute('aria-pressed'), 'true');
  a.click('put', 'grain');
  assert.equal(a.d.activeElement, a.find('.food:not(:disabled)'));
});

test('an unrelated touch cannot cancel the active food drag', (t) => {
  const g = launch(t);
  g.click('mission', 1);
  const w = g.d.defaultView;
  const food = g.btn('food', 2);
  food.setPointerCapture = () => {};
  g.d.elementFromPoint = () => g.find('.grain');
  function pointer(type, id, y) {
    food.dispatchEvent(
      new w.PointerEvent(type, {
        pointerId: id,
        isPrimary: id === 1,
        clientX: 100,
        clientY: y,
        button: 0,
        bubbles: true,
      }),
    );
  }
  pointer('pointerdown', 1, 100);
  pointer('pointermove', 1, 155);
  assert.ok(g.find('.ghost'));
  pointer('pointercancel', 2, 20);
  pointer('lostpointercapture', 2, 20);
  assert.ok(g.find('.ghost'));
  pointer('pointerup', 1, 240);
  assert.ok(!g.find('.ghost'));
  assert.match(g.find('.grain').getAttribute('aria-label'), /Rice/);
});

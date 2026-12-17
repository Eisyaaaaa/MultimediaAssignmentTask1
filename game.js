'use strict';
const $ = (selector) => document.querySelector(selector);
const game = $('#game');
const tools = $('#tools');
// The optional one-file export embeds the same assets as data URLs.
const asset = (path) => window.embeddedAssets?.[path] ?? path;
const key = 'healthy-heroes-v1';
const defaultSave = () => ({ badges: [], best: 0, sound: true, music: false });
let canSave = true;
function loadProgress(fallback) {
  try {
    const s = JSON.parse(localStorage.getItem(key));
    if (!s || !Array.isArray(s.badges)) return defaultSave();
    return {
      badges: missions.map((_, i) => i).filter((i) => s.badges.includes(i)),
      best: Number.isInteger(s.best) && s.best >= 0 && s.best <= quiz.length ? s.best : 0,
      sound: s.sound !== false,
      music: s.music === true,
    };
  } catch (error) {
    if (error.name !== 'SyntaxError') canSave = false;
    return fallback;
  }
}
let saved = loadProgress(defaultSave());
// A background tab may have old badges. Apply only this action to the latest save.
// If a write failed, keep using the in-memory copy until a write succeeds.
function save(change) {
  if (canSave) saved = loadProgress(saved);
  change(saved);
  try {
    localStorage.setItem(key, JSON.stringify(saved));
    canSave = true;
  } catch {
    canSave = false;
  }
}
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const music = new Audio(asset('assets/audio/music.mp3'));
music.loop = true;
const effects = Object.fromEntries(
  ['tap', 'correct', 'retry', 'victory'].map((name) => [
    name,
    new Audio(asset('assets/audio/' + name + '.mp3')),
  ]),
);
const speaker = new Audio();
const prepTime = 5000,
  moveTime = 10000;
let screen = 'home',
  mission = 0,
  step = 0,
  answered = false,
  score = 0,
  currentVoice = 'welcome';
let selection = null,
  placed = {},
  waterChosen = false,
  drag = null,
  activity = 'ready',
  preparing = false,
  clock = null,
  deadline = 0,
  remaining = moveTime;
let missed = [],
  practice = null;
let newBadge = false,
  started = false;
const count = () => saved.badges.length;
const nextMission = () => missions.findIndex((m, i) => !saved.badges.includes(i));
const action = (id, label, style = 'btn', attrs = '') =>
  `<button type="button" class="${style}" data-action="${id}" ${attrs}>${label}</button>`;
const labelIcon = (id, name, label, on) =>
  action(
    id,
    icon(name),
    'circle tool' + (on ? '' : ' off'),
    `aria-label="${label}" title="${label}" aria-pressed="${on}"`,
  );
const listen = () => action('listen', icon('sound') + ' Listen', 'listen');
const homeBtn = () => action('home', icon('home') + '<span>Home</span>', 'tool back');
function announce(text) {
  $('#announce').textContent = text;
}

function syncMusic() {
  music.volume = speaker.paused ? 0.4 : 0.13;
  if (saved.music && started && !document.hidden) {
    if (music.paused) music.play().catch(() => {});
  } else music.pause();
}
function voiceState() {
  for (const button of document.querySelectorAll('[data-action=listen]')) {
    button.classList.toggle('speaking', !speaker.paused);
  }
}
for (const event of ['playing', 'pause', 'ended']) speaker.addEventListener(event, voiceState);
speaker.addEventListener('play', syncMusic);
speaker.addEventListener('pause', syncMusic);
speaker.addEventListener('ended', syncMusic);
function sound(name) {
  if (!saved.sound) return;
  const audio = effects[name];
  audio.currentTime = 0;
  audio.volume = name === 'tap' ? 0.48 : 0.7;
  audio.play().catch(() => {});
}
function read(id, play = true) {
  currentVoice = id;
  speaker.pause();
  if (!id || !saved.sound || !play || document.hidden) return;
  speaker.src = asset('assets/voice/' + id + '.mp3');
  speaker.play().catch((e) => {
    if (e.name !== 'AbortError') announce('Voice could not play. Tap Listen to try again.');
  });
}
function header() {
  const badge = action(
    'badges',
    picture('cup') + '<span>My badges</span><b>' + count() + '/4</b>',
    'tool rewards',
  );
  tools.innerHTML =
    (screen === 'home' ? badge : homeBtn()) +
    '<div class="switches">' +
    labelIcon('music', 'music', 'Music', saved.music) +
    labelIcon('sound', saved.sound ? 'sound' : 'mute', 'Voice and sounds', saved.sound) +
    '</div>';
}
function show(where, markup, narration, auto = true) {
  stopClock();
  if (drag) endDrag();
  screen = where;
  document.body.className = where;
  game.innerHTML = markup;
  header();
  game.focus({ preventScroll: true });
  window.scrollTo(0, 0);
  announce('');
  read(narration, auto);
  const tiger = $('.tiger-coach');
  if (tiger && (where === 'move' || reduced.matches)) tiger.pauseAnimations?.();
}
function tile(m, i, collection = false) {
  const done = saved.badges.includes(i);
  const label = collection && done ? m.badge + ', play ' + m.name + ' again' : m.name;
  return action(
    'mission',
    `<span class="number">${done ? icon('check') : i + 1}</span>
    ${picture(m.icon)}<span class="tile-label">${collection && done ? m.badge : m.name}${collection ? '<small>' + (done ? 'Earned · Play again' : 'Play to earn') + '</small>' : ''}</span>`,
    'tile ' + m.color + (done ? ' done' : ''),
    `data-id="${i}" aria-label="${label}${done ? ', badge earned' : ''}"`,
  );
}
function home(narrate = started) {
  const label = count() === 4 ? 'Play again' : count() ? 'Continue' : 'Let’s play!';
  show(
    'home',
    `<section class="scene" aria-label="Timo the tiger leaps above the hills">
    <div class="intro">
      <h1 aria-label="Healthy Heroes Adventure">
        <span class="word first" aria-hidden="true" data-word="Healthy">Healthy</span>
        <span class="word second" aria-hidden="true" data-word="Heroes">Heroes</span>
        <span class="ribbon" aria-hidden="true"><span>${picture('star')} Adventure ${picture('star')}</span></span>
      </h1>
      ${action('start', icon('play') + label, 'start')}
    </div>
    ${action('listen', icon('sound') + ' Hear Timo', 'meet')}
  </section>
  <nav aria-label="Choose a mission" class="tiles">${missions.map((m, i) => tile(m, i)).join('')}</nav>`,
    'welcome',
    narrate,
  );
}
function badges(narrate = true) {
  show(
    'badges',
    `<section class="panel center">
    <div class="award">${picture('cup')}</div><h1>My badges</h1>
    <p>${count() === 4 ? 'You’re a Healthy Hero!' : count() + ' of 4 badges earned'} · Best quiz score ${saved.best}/${quiz.length}</p>
    <div class="collection">${missions.map((m, i) => tile(m, i, true)).join('')}</div>
    <p class="note">${canSave ? 'Your badges are saved here.' : 'Your badges last until you close or reload this page.'}</p>
    ${action('reset', 'Start over', 'link')}
  </section>`,
    count() === 4 ? 'all' : 'badges',
    narrate,
  );
}
// Reflect changes from another window without interrupting an active game.
window.addEventListener('storage', (event) => {
  if ((event.key !== key && event.key !== null) || !canSave) return;
  const previous = saved;
  saved = loadProgress(previous);
  const changed = previous.best !== saved.best || previous.badges.join() !== saved.badges.join();
  const focused = document.activeElement;
  const focus = focused?.dataset;
  if (!saved.sound) {
    speaker.pause();
    Object.values(effects).forEach((audio) => audio.pause());
  }
  if (changed && screen === 'reward' && !saved.badges.includes(mission)) {
    home(false);
    syncMusic();
    return;
  }
  if (changed && screen === 'home') home(false);
  else if (changed && screen === 'badges') badges(false);
  else {
    header();
    if (changed && screen === 'reward' && $('.progress-note')) {
      $('.progress-note').textContent = rewardProgress();
      $('.reward-next').innerHTML = nextButton();
    }
  }
  if (focus?.action && !focused.isConnected) {
    const id = focus.id === undefined ? '' : '[data-id="' + focus.id + '"]';
    $('[data-action="' + focus.action + '"]' + id)?.focus({ preventScroll: true });
  }
  syncMusic();
});
function resetPrompt() {
  show(
    'reset',
    `<section class="panel center small"><h1>Start fresh?</h1>
    <p>You’ll lose your badges and your best score.</p>
    <div class="actions">${action('badges', 'Keep my badges')}${action('confirm', 'Clear badges and score', 'btn secondary')}</div>
  </section>`,
    null,
    false,
  );
}
function titleRow(note) {
  const m = missions[mission];
  return `<div class="title-row ${m.color}"><div>${picture(m.icon)} <h1>${practice && mission === 3 ? 'Practice' : m.name}</h1></div>
     <span class="step">${note}</span>${listen()}</div>`;
}
function start(i) {
  mission = i;
  step = 0;
  score = 0;
  missed = [];
  practice = null;
  selection = null;
  placed = {};
  waterChosen = false;
  [question, plate, move, question][i]();
}
function answerButton(item, i) {
  const images = item.pictures[i]
    .map((id) => (typeof id === 'number' ? foodImage(id) : picture(id)))
    .join('');
  const letter = String.fromCharCode(65 + i);
  return action(
    'answer',
    `<b>${letter}</b><span class="answer-art" aria-hidden="true">${images}</span><span>${item.options[i]}</span>`,
    'option',
    'data-id="' + i + '"',
  );
}
function question() {
  const test = mission === 3;
  const list = test ? practice || quiz : story;
  const item = list[step];
  answered = false;
  const illustration = test ? picture(item.icon) : coachSVG(item.move);
  show(
    test ? 'quiz' : 'story',
    `<section class="panel">
    ${titleRow(step + 1 + ' of ' + list.length)}
    <div class="split">
      <div class="visual ${test ? 'test' : ''}">${illustration}${test ? '<div class="points">' + (practice ? 'Just for practice' : picture('star') + ' Score ' + score) + '</div>' : ''}</div>
      <div class="content">
        <h2>${item.title}</h2>${test ? '' : '<p>' + item.text + '</p>'}
        <div class="choices">${item.options.map((_, i) => answerButton(item, i)).join('')}</div>
        <div class="reply" role="status"></div>
      </div>
    </div></section>`,
    test ? 'quiz' + quiz.indexOf(item) : 'story' + step,
  );
}
function answer(index, button) {
  if (answered) return;
  const test = mission === 3,
    list = test ? practice || quiz : story,
    item = list[step];
  const good = index === item.answer;
  const reply = $('.reply');
  sound(good ? 'correct' : 'retry');
  if (!good && !test) {
    reply.innerHTML = '<p>' + item.hint + ' <strong>Try again.</strong></p>';
    button.classList.add('miss');
    ensureVisible(reply);
    read('hint' + step);
    return;
  }
  answered = true;
  if (good && !test && item.move === 'sit') {
    $('.rolling-ball').setAttribute('visibility', 'visible');
    // Begin at Timo's side, even if the child took time to answer.
    if (!reduced.matches) $('.tiger-coach').setCurrentTime?.(0);
  }
  if (test && !good) missed.push(item);
  if (test && good && !practice) score++;
  if (test && !practice) $('.points').innerHTML = picture('star') + ' Score ' + score;
  document.querySelectorAll('.option').forEach((b, i) => {
    b.disabled = true;
    b.classList.remove('miss');
    if (i === item.answer) {
      b.classList.add('right');
      b.innerHTML += icon('check');
    } else if (i === index) {
      b.classList.add('miss');
      b.innerHTML += icon('close');
    }
  });
  const next = step === list.length - 1 ? (test && !practice ? 'See score' : 'Finish') : 'Next';
  reply.innerHTML = `<p><strong>${good ? 'That’s right!' : 'Good try!'}</strong> ${item.why}</p>${action('next', next + icon('arrow'))}`;
  read(test ? 'explain' + quiz.indexOf(item) : 'why' + step);
  reply.querySelector('button').focus({ preventScroll: true });
  ensureVisible(reply);
}
function ensureVisible(element) {
  if (element.getBoundingClientRect().bottom > innerHeight - 12)
    element.scrollIntoView({ block: 'nearest', behavior: reduced.matches ? 'instant' : 'smooth' });
}

// A plate has two quarters and a single half. Both fruit and veg share that half.
function foodImage(i) {
  return (
    '<img draggable="false" alt="" src="' + asset('assets/food/' + foods[i][0] + '.svg') + '">'
  );
}
function plate() {
  show(
    'plate',
    `<section class="panel wide">
    ${titleRow('Suku-Suku Separuh')}
    <div class="plate-guide"><span class="plate-count"></span><p class="prompt">${plateIntro}</p></div>
    <div class="kitchen">
      <div class="pantry">${foods.map((f, i) => action('food', foodImage(i) + '<span>' + f[1] + '</span>', 'food', 'data-id="' + i + '" aria-pressed="false"')).join('')}</div>
      <div class="dish">
        ${['protein', 'grain', 'plants'].map((zone) => action('put', '', 'zone ' + zone, 'data-zone="' + zone + '"')).join('')}
      </div>
    </div>
    <div class="plate-foot"><p class="status" role="status"></p>${action('clear', icon('again') + ' Clear', 'listen', 'hidden')}${action('finish', 'Finish' + icon('arrow'), 'btn', 'hidden')}</div>
    </section>`,
    'plate',
  );
  refreshPlate('Choose any food to start.');
}
function refreshPlate(msg) {
  document.querySelectorAll('.food').forEach((b, i) => {
    b.disabled = placed[foods[i][2]] !== undefined;
    b.setAttribute('aria-pressed', String(selection === i));
  });
  document.querySelectorAll('.zone').forEach((b) => {
    b.classList.remove('clue');
    const name = b.dataset.zone;
    const plants = name === 'plants';
    const ids = plants ? ['veg', 'fruit'] : [name];
    const filled = ids.filter((k) => placed[k] !== undefined);
    const title = plants ? '½ Veg & fruit' : '¼ ' + groups[name];
    b.innerHTML =
      '<span>' +
      title +
      '</span><span class="fill">' +
      ids
        .map((k) =>
          placed[k] !== undefined
            ? foodImage(placed[k])
            : '<b>' + (plants ? (k === 'veg' ? 'Veg' : 'Fruit') : '＋') + '</b>',
        )
        .join('') +
      '</span>';
    b.setAttribute(
      'aria-label',
      title +
        '. ' +
        (filled.length ? filled.map((k) => foods[placed[k]][1]).join(' and ') : 'Empty'),
    );
  });
  const total = Object.keys(placed).length;
  const complete = total === 4;
  $('.plate-count').textContent = total + ' of 4 foods';
  $('.prompt').textContent = complete ? plateSummary : plateIntro;
  $('.status').textContent = msg;
  $('[data-action=clear]').hidden = complete || (!total && selection === null);
}
function selectFood(i, keyboard = false) {
  if (placed[foods[i][2]] !== undefined) return;
  selection = i;
  const [id, label] = foods[i];
  refreshPlate(label + '. Where does it go?');
  read('pick' + id);
  if (keyboard) $('.zone .fill b')?.closest('button').focus({ preventScroll: true });
  if (!drag) ensureVisible($('.dish'));
}
function place(zone, keyboard = false) {
  if (selection === null) {
    if (Object.keys(placed).length !== 4) {
      $('.status').textContent = voice.first;
      read('first');
    }
    return;
  }
  const kind = foods[selection][2];
  const target = kind === 'fruit' || kind === 'veg' ? 'plants' : kind;
  if (target !== zone) {
    sound('retry');
    read('help' + kind);
    $('.status').textContent = 'Try again. ' + plateHints[kind];
    $('[data-zone="' + target + '"]').classList.add('clue');
    ensureVisible($('.plate-foot'));
    return;
  }
  placed[kind] = selection;
  selection = null;
  sound('correct');
  const n = Object.keys(placed).length;
  const left = Object.keys(groups).filter((k) => placed[k] === undefined);
  if (n === 4) {
    refreshPlate('');
    showDrinks();
  } else {
    const prompt = n === 3 ? 'last' + left[0] : 'more';
    refreshPlate(voice[prompt]);
    read(prompt);
    if (keyboard) $('.food:not(:disabled)').focus({ preventScroll: true });
    if (!drag && $('.pantry').getBoundingClientRect().top < 0) {
      $('.pantry').scrollIntoView({ block: 'start' });
    }
  }
}
// Keep the finished plate visible. A drink goes beside it, outside the food groups.
function showDrinks() {
  const drinks = document.createElement('section');
  drinks.className = 'drinks';
  drinks.innerHTML = `<h2 id="drink-question">${drinkQuestion}</h2>
    <div class="drink-options" role="group" aria-labelledby="drink-question">
      ${drinkChoices.options
        .map((label, i) =>
          action(
            'drink',
            picture(drinkChoices.pictures[i][0]) + '<span>' + label + '</span>',
            'option drink',
            'data-id="' + i + '"',
          ),
        )
        .join('')}
    </div>`;
  $('.pantry').replaceWith(drinks);
  drinks.append($('.plate-foot'));
  document.querySelectorAll('.zone').forEach((zone) => {
    zone.disabled = true;
  });
  read('donePlate');
  $('.drink').focus({ preventScroll: true });
  if (drinks.getBoundingClientRect().top < 0) drinks.scrollIntoView({ block: 'start' });
  else ensureVisible(drinks);
}
function chooseDrink(index, button) {
  if (waterChosen || Object.keys(placed).length !== 4) return;
  waterChosen = index === drinkChoices.answer;
  const feedback = drinkChoices.feedback[index];
  button.classList.add(waterChosen ? 'right' : 'miss');
  if (!button.querySelector('.icon')) {
    button.insertAdjacentHTML('beforeend', icon(waterChosen ? 'check' : 'close'));
  }
  $('.status').textContent = voice[feedback];
  sound(waterChosen ? 'correct' : 'retry');
  read(feedback);
  if (waterChosen) {
    document.querySelectorAll('.drink').forEach((choice) => {
      choice.disabled = true;
    });
    const finishButton = $('[data-action=finish]');
    finishButton.hidden = false;
    finishButton.focus({ preventScroll: true });
  }
  ensureVisible($('.plate-foot'));
}
// Pointer capture works with a mouse, a pen or a finger. Native buttons also support keyboard play.
game.addEventListener('pointerdown', (e) => {
  const food = e.target.closest('.food');
  if (drag || !food || food.disabled || !e.isPrimary || e.button !== 0) return;
  drag = { food, i: Number(food.dataset.id), x: e.clientX, y: e.clientY, id: e.pointerId };
  food.setPointerCapture(e.pointerId);
});
function targetZone(e) {
  return document.elementFromPoint(e.clientX, e.clientY)?.closest('.zone');
}
// A captured touch cannot scroll the page. Move the plate into reach at either edge.
function scrollDrag() {
  if (!drag?.ghost) return;
  drag.frame = null;
  const { top, bottom } = $('.dish').getBoundingClientRect();
  const edge = Math.min(64, innerHeight * 0.16);
  const dy =
    drag.clientY > innerHeight - edge && bottom > innerHeight
      ? Math.min(10, Math.ceil(bottom - innerHeight) + 2)
      : drag.clientY < edge && top < 0
        ? Math.max(-10, Math.floor(top) - 2)
        : 0;
  if (!dy) return;
  const before = window.scrollY;
  window.scrollBy(0, dy);
  if (before === window.scrollY) return;
  $('.hovered')?.classList.remove('hovered');
  targetZone(drag)?.classList.add('hovered');
  drag.frame = requestAnimationFrame(scrollDrag);
}
game.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  if (!drag.ghost && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
  if (!drag.ghost) {
    drag.ghost = drag.food.querySelector('img').cloneNode();
    drag.ghost.className = 'ghost';
    document.body.append(drag.ghost);
    selectFood(drag.i);
  }
  drag.ghost.style.left = e.clientX + 'px';
  drag.ghost.style.top = e.clientY + 'px';
  drag.clientX = e.clientX;
  drag.clientY = e.clientY;
  if (!drag.frame) drag.frame = requestAnimationFrame(scrollDrag);
  $('.hovered')?.classList.remove('hovered');
  targetZone(e)?.classList.add('hovered');
});
function endDrag() {
  if (drag?.frame) cancelAnimationFrame(drag.frame);
  drag?.ghost?.remove();
  $('.hovered')?.classList.remove('hovered');
  drag = null;
}
game.addEventListener('pointerup', (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  if (drag.ghost) {
    const zone = targetZone(e);
    const source = drag.food;
    const ignoreClick = (ev) => ev.stopPropagation();
    source.addEventListener('click', ignoreClick, { once: true });
    setTimeout(() => source.removeEventListener('click', ignoreClick), 200);
    if (zone) place(zone.dataset.zone);
    else {
      $('.status').textContent = 'Now tap a spot on the plate.';
      ensureVisible($('.dish'));
    }
  }
  endDrag();
});
for (const event of ['pointercancel', 'lostpointercapture']) {
  game.addEventListener(event, (e) => {
    if (e.pointerId === drag?.id) endDrag();
  });
}

// Stop timers when navigating away. Count elapsed time only while actively playing.
function stopClock() {
  clearInterval(clock);
  clock = null;
}
function move() {
  const m = moves[step];
  activity = 'ready';
  preparing = false;
  remaining = moveTime;
  show(
    'move',
    `<section class="panel">
    ${titleRow(step + 1 + ' of ' + moves.length)}
    <div class="split">
      <div class="visual coach">${coachSVG(m.id)}</div>
      <div class="content">
        <h2>${m.title}</h2>
        <p class="move-cue">Tap Start for a 5-second countdown.</p>
        <p class="note">${safety}</p>
        <div class="timer" role="timer" aria-label="Exercise time"><div class="track"><i></i></div><b>10 s</b></div>
        <div class="run"></div>
        <p class="note">${m.tip}</p>
      </div>
    </div>
  </section>`,
    'ready',
  );
  controls();
}
function controls() {
  const keepFocus = $('.run').contains(document.activeElement);
  const running = activity === 'running',
    done = activity === 'done';
  const label = running
    ? 'Pause'
    : done
      ? step === moves.length - 1
        ? 'Finish'
        : 'Next move'
      : activity === 'paused'
        ? 'Resume'
        : 'Start';
  $('.run').innerHTML =
    action('run', icon(running ? 'pause' : done ? 'arrow' : 'play') + label) +
    (done ? action('repeat', icon('again') + ' Repeat', 'listen') : '');
  if (keepFocus) $('.run button').focus({ preventScroll: true });
}
function drawTime() {
  const label = Math.ceil(remaining / 1000) + ' s';
  if ($('.timer b').textContent !== label) $('.timer b').textContent = label;
  $('.track i').style.width = (100 * remaining) / (preparing ? prepTime : moveTime) + '%';
}
function beginPhase(getReady) {
  preparing = getReady;
  remaining = preparing ? prepTime : moveTime;
  const m = moves[step];
  $('.move-cue').textContent = preparing ? 'Get ready!' : m.cue;
  $('.timer').classList.toggle('preparing', preparing);
  $('.timer').setAttribute('aria-label', preparing ? 'Time to get ready' : 'Exercise time');
  drawTime();
  announce(preparing ? 'Five seconds to get ready.' : m.title + '. ' + m.cue);
  read(preparing ? 'prepare' : m.id);
  if (!preparing) $('.tiger-coach').unpauseAnimations?.();
  deadline = performance.now() + remaining;
}
function updateClock() {
  remaining = Math.max(0, deadline - performance.now());
  if (preparing && remaining === 0) {
    // The exercise gets a full ten seconds even if the countdown tick arrived late.
    beginPhase(false);
    return;
  }
  drawTime();
  if (remaining > 0) return;
  stopClock();
  activity = 'done';
  $('.tiger-coach').pauseAnimations?.();
  if (!document.hidden) sound('correct');
  read('finishMove');
  controls();
  announce('Move complete.');
}
function pause() {
  if (activity !== 'running') return;
  updateClock();
  if (activity === 'done') return;
  stopClock();
  $('.tiger-coach').pauseAnimations?.();
  speaker.pause();
  activity = 'paused';
  controls();
}
function run() {
  if (activity === 'done') {
    if (++step === moves.length) finish();
    else move();
    return;
  }
  if (activity === 'running') {
    pause();
    return;
  }
  if (activity === 'ready') beginPhase(true);
  else {
    if (!preparing) $('.tiger-coach').unpauseAnimations?.();
    if (saved.sound && speaker.paused && !speaker.ended) {
      if (speaker.getAttribute?.('src') === asset('assets/voice/' + currentVoice + '.mp3')) {
        speaker.play().catch(() => announce('Tap Listen to hear the move again.'));
      } else read(currentVoice);
    }
    deadline = performance.now() + remaining;
  }
  activity = 'running';
  controls();
  clock = setInterval(updateClock, 50);
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (drag) endDrag();
    Object.values(effects).forEach((a) => a.pause());
    speaker.pause();
    if (screen === 'move') pause();
  }
  syncMusic();
});
function practiceButton() {
  return missed.length
    ? action(
        'practice',
        'Try ' + missed.length + (missed.length === 1 ? ' question again' : ' questions again'),
      )
    : '';
}
function rewardProgress() {
  return (
    (count() === 4 ? 'You have all 4 badges!' : count() + ' of 4 badges') +
    (mission === 3 ? ' · Best score ' + saved.best + '/' + quiz.length : '')
  );
}
function nextButton() {
  const next = nextMission();
  return next === -1
    ? action('badges', 'See my badges' + icon('arrow'))
    : action('start', 'Next · ' + missions[next].name + icon('arrow'));
}
function finish() {
  if (practice) {
    practice = null;
    show(
      'reward',
      `<section class="panel center small">
      <div class="medal purple">${picture('quiz')}</div>
      <h1>${missed.length ? 'Thanks for trying!' : 'You got them all!'}</h1>
      <p>${missed.length ? 'Try again when you’re ready.' : 'Great work!'}</p>
      <div class="actions">${practiceButton()}
      ${action('mission', 'Play full quiz', 'btn secondary', 'data-id="3"')}
      ${action('badges', 'My badges')}</div></section>`,
      missed.length ? 'practiceMore' : 'practiceDone',
    );
    return;
  }
  save((progress) => {
    newBadge = !progress.badges.includes(mission);
    if (newBadge) progress.badges.push(mission);
    if (mission === 3) progress.best = Math.max(progress.best, score);
  });
  const m = missions[mission],
    all = count() === 4;
  const message =
    mission === 3
      ? 'Quiz complete!'
      : all
        ? 'Healthy Hero!'
        : newBadge
          ? 'You earned a badge!'
          : 'Great work!';
  show(
    'reward',
    `<section class="panel center small">
    <div class="medal ${m.color}">${picture(m.icon)}</div>
    <h1>${message}</h1>
    <p>${m.badge}${mission === 3 ? ' · ' + score + ' out of ' + quiz.length : ''}</p>
    <p class="note progress-note">${rewardProgress()}</p>
    ${mission === 0 ? `<section class="health-tip"><div><h2>${healthTip.title}</h2>${listen()}</div><p>${healthTip.text}</p></section>` : ''}
    ${mission === 3 ? practiceButton() : ''}
    <div class="actions"><span class="reward-next">${nextButton()}</span>
    ${action('mission', icon('again') + ' Play again', 'btn secondary', 'data-id="' + mission + '"')}</div>
  </section>`,
    mission === 0
      ? newBadge
        ? 'storyDone'
        : 'tip'
      : mission === 3 && missed.length
        ? 'retryQuiz'
        : all && newBadge
          ? 'all'
          : mission === 3
            ? 'result'
            : newBadge
              ? 'earned'
              : 'again',
  );
  sound('victory');
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-action]');
  if (!b || b.disabled) return;
  const id = Number(b.dataset.id),
    name = b.dataset.action;
  started = true;
  if (!['music', 'sound', 'answer', 'put', 'drink', 'finish'].includes(name)) sound('tap');
  switch (name) {
    case 'home':
      home();
      break;
    case 'start':
      start(Math.max(0, nextMission()));
      break;
    case 'mission':
      start(id);
      break;
    case 'badges':
      badges();
      break;
    case 'reset':
      resetPrompt();
      break;
    case 'confirm':
      save((progress) => {
        progress.badges = [];
        progress.best = 0;
      });
      home();
      break;
    case 'music':
    case 'sound':
      save((progress) => {
        progress[name] = !progress[name];
      });
      header();
      tools.querySelector('[data-action=' + name + ']').focus({ preventScroll: true });
      if (name === 'sound') {
        if (saved.sound) read(currentVoice);
        else {
          speaker.pause();
          Object.values(effects).forEach((a) => a.pause());
        }
      }
      break;
    case 'listen':
      if (!saved.sound) {
        save((progress) => {
          progress.sound = true;
        });
        header();
      }
      read(currentVoice);
      break;
    case 'answer':
      answer(id, b);
      break;
    case 'practice':
      practice = missed;
      missed = [];
      step = 0;
      question();
      break;
    case 'next':
      if (answered && ++step === (mission === 3 ? practice || quiz : story).length) finish();
      else question();
      break;
    case 'food':
      if (!drag) selectFood(id, e.detail === 0);
      break;
    case 'put':
      if (!drag) place(b.dataset.zone, e.detail === 0);
      break;
    case 'drink':
      chooseDrink(id, b);
      break;
    case 'clear':
      if (b.hidden) break;
      if (drag) endDrag();
      placed = {};
      selection = null;
      refreshPlate('Choose any food to start.');
      read('plate');
      $('.food:not(:disabled)').focus();
      break;
    case 'finish':
      if (waterChosen && Object.keys(placed).length === 4) finish();
      break;
    case 'run':
      run();
      $('.run button')?.focus({ preventScroll: true });
      break;
    case 'repeat':
      move();
      break;
  }
  syncMusic();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && screen !== 'home') home();
});
home();

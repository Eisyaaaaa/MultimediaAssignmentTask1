// Keep the spoken lines and on-screen text together. Answer numbers start at 0.
// A number in pictures points to the foods list. A word names an icon in icons.js.
const missions = [
  { name: 'Healthy Habits', icon: 'book', badge: 'Kind Friend', color: 'blue' },
  { name: 'Build a Plate', icon: 'plate', badge: 'Plate Pro', color: 'green' },
  { name: 'Move with Me', icon: 'shoe', badge: 'Move Star', color: 'orange' },
  { name: 'Hero Quiz', icon: 'quiz', badge: 'Quiz Explorer', color: 'purple' },
];

const story = [
  {
    title: 'A new friend',
    move: 'wave',
    text: 'Mia is new. How can I ask her to play?',
    options: ['Want to play ball?', 'What time is it?'],
    pictures: [['ball'], ['clock']],
    answer: 0,
    hint: 'Which question invites Mia to play?',
    why: 'Mia says yes! Now we can play together.',
  },
  {
    title: 'A game for two',
    move: 'sit',
    text: 'Mia and I are sitting down. What can we play?',
    options: ['Run a race', 'Roll a ball to each other'],
    pictures: [['shoe'], ['ball']],
    answer: 1,
    hint: 'Think about a game we can play with our hands.',
    why: 'We can sit and roll the ball back and forth!',
  },
  {
    title: 'Water break!',
    move: 'reach',
    text: 'I’m thirsty! What should I drink most often?',
    options: ['Plain water', 'Sugary cola'],
    pictures: [['water'], ['cola']],
    answer: 0,
    hint: 'Look for the clear drink.',
    why: 'Plain water helps when we’re thirsty.',
  },
];

// This is a shared learning moment. No child is asked to identify a condition.
const healthTip = {
  title: 'What is obesity?',
  text: 'Obesity is a health condition with many causes. Getting enough sleep is one way to care for our bodies.',
};
const foods = [
  ['fish', 'Fish', 'protein'],
  ['banana', 'Banana', 'fruit'],
  ['rice', 'Rice', 'grain'],
  ['carrot', 'Carrot', 'veg'],
  ['bread', 'Bread', 'grain'],
  ['broccoli', 'Broccoli', 'veg'],
  ['egg', 'Egg', 'protein'],
  ['watermelon', 'Melon', 'fruit'],
];
const groups = { protein: 'Protein', grain: 'Grains', veg: 'Vegetables', fruit: 'Fruit' };
const plateHints = {
  protein: 'Tap the top spot for protein.',
  grain: 'Tap the bottom spot for grains.',
  veg: 'Tap the big half for vegetables.',
  fruit: 'Tap the big half for fruit.',
};
const plateNext = {
  protein: 'Find a protein food, like an egg.',
  grain: 'Find a grain, like rice.',
  veg: 'Find a vegetable, like a carrot.',
  fruit: 'Find a fruit, like a banana.',
};
const plateIntro = 'Tap a food. Then tap its spot on the plate.';
const plateSummary = 'Half for vegetables and fruit. A quarter each for grains and protein.';
const drinkQuestion = 'Which drink is best with your meal?';
const drinkChoices = {
  options: ['Sweet tea', 'Plain water', 'Sugary cola'],
  pictures: [['tea'], ['water'], ['cola']],
  feedback: ['drinkTea', 'drinkGood', 'drinkCola'],
  answer: 1,
};
const safety = 'Make space. Sit or stand. Stop if it hurts.';
const moves = [
  {
    id: 'march',
    title: 'March with me',
    cue: 'Lift one knee. Now lift the other.',
    tip: 'Moving each day helps our muscles grow strong.',
  },
  {
    id: 'reach',
    title: 'Reach for the sky',
    cue: 'Slowly lift both hands. Bring them back down.',
    tip: 'Move at your own speed.',
  },
  {
    id: 'wave',
    title: 'Wave to a friend',
    cue: 'Wave one hand. Now try the other hand.',
    tip: 'You can take a break any time.',
  },
];
const quiz = [
  {
    title: 'What fills half the plate?',
    icon: 'plate',
    options: ['Just rice', 'Vegetables and fruit', 'Fish and eggs'],
    pictures: [[2], [3, 1], [0, 6]],
    answer: 1,
    why: 'Vegetables and fruit share half the plate.',
  },
  {
    title: 'Which food goes in the protein spot?',
    icon: 'plate',
    options: ['Egg', 'Carrot', 'Bread'],
    pictures: [[6], [3], [4]],
    answer: 0,
    why: 'Eggs go in the protein spot. Fish can go there too!',
  },
  {
    title: 'Which one gets your body moving?',
    icon: 'shoe',
    options: ['Watch a cartoon', 'Read a book', 'Dance to a song'],
    pictures: [['tv'], ['book'], ['musicNotes']],
    answer: 2,
    why: 'Dancing is a fun way to move every day.',
  },
  {
    title: 'Which drink has no added sugar?',
    icon: 'bottle',
    ...drinkChoices,
    why: 'Plain water is a good drink for every day.',
  },
  {
    title: 'It’s bedtime. What helps your body rest?',
    icon: 'moon',
    options: ['Go to sleep', 'Run a race', 'Have a dance party'],
    pictures: [['bed'], ['shoe'], ['musicNotes']],
    answer: 0,
    why: 'Sleep helps you feel ready for a new day.',
  },
];

const voice = {
  welcome: 'Hi, hero! I’m Timo. Let’s play and collect four badges!',
  plate: 'Let’s pick four foods! ' + plateIntro,
  storyDone: 'You earned the Kind Friend badge! ' + healthTip.title + ' ' + healthTip.text,
  first: 'Tap a food first.',
  more: 'Nice! Pick another food.',
  donePlate: plateSummary + ' ' + drinkQuestion + ' Sweet tea, plain water, or sugary cola?',
  drinkTea: 'Sweet tea has added sugar. Plain water is kinder to your teeth. Try again!',
  drinkCola: 'This cola has added sugar. Too much sugar can hurt your teeth. Try again!',
  drinkGood: 'Great choice! Plain water has no added sugar.',
  ready: 'Tap Start. You’ll have five seconds to make space.',
  prepare: 'Get ready! Make space. You can sit or stand.',
  finishMove: 'Well done! Take a breath.',
  result: 'You finished the quiz! You can play again to practise.',
  all: 'You collected all four badges! You’re a healthy hero!',
  earned: 'You earned a badge! Great work, hero!',
  badges: 'Here are your badges. Choose a game to play.',
  again: 'Great work! Choose another game to play.',
  tip: healthTip.title + ' ' + healthTip.text,
  retryQuiz: 'Nice work finishing the quiz! Let’s try again together.',
  practiceDone: 'You got them all! Great work!',
  practiceMore: 'Keep practising! Try again when you’re ready.',
};
function sayChoices(item) {
  return item.options
    .map(
      (text, i) =>
        'Choice ' + String.fromCharCode(65 + i) + '. ' + text + (/[?!]$/.test(text) ? '' : '.'),
    )
    .join(' ');
}
story.forEach((s, i) => {
  voice['story' + i] =
    s.title + (s.title.endsWith('!') ? ' ' : '. ') + s.text + ' ' + sayChoices(s);
  voice['hint' + i] = s.hint + ' Try again. ' + sayChoices(s);
  voice['why' + i] = s.why;
});
foods.forEach(([id, label]) => {
  voice['pick' + id] = label + '. Where does it go?';
});
Object.keys(groups).forEach((group) => {
  voice['help' + group] = plateHints[group];
  voice['last' + group] = plateNext[group];
});
moves.forEach((m) => {
  voice[m.id] = m.title + '. ' + m.cue + ' ' + m.tip;
});
quiz.forEach((q, i) => {
  voice['quiz' + i] = q.title + ' ' + sayChoices(q);
  voice['explain' + i] = q.why;
});

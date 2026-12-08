const colors = {
  navy: '#101d38', oxford: '#304e80', ivory: '#faf6ed', blue: '#c8ddf1',
  black: '#000000', yellow: '#f8e6a0', green: '#193f35', brown: '#51382d',
};
const reveal = (text, delay = 0, motion = 'snap') => `<span class="sr-reveal sr-motion-${motion}"><span style="--d:${delay}s">${text}</span></span>`;
const line = (text, delay = .3, className = '') => `<p class="sr-slide ${className}" style="--d:${delay}s">${text}</p>`;
const note = (text, delay) => line(text, delay, 'sr-note');
const script = (text, delay, motion) => `<h2 class="sr-script"><span class="sr-script-${motion}" style="--d:${delay}s">${text}</span></h2>`;
const sfx = (time, effect, gain = 1) => ({ time, effect, gain });
const opening = {
  keys: [.35, .47, .59],
  stomp: 1.16,
  pop: 1.43,
  wave: 1.59,
  cycle: .27,
  turns: 3,
  visitor: 2.49,
  unexpected: 2.97,
  notification: 3.28,
};

const wavingHand = () => `<span class="sr-wave" aria-hidden="true"
  style="--pop:${opening.pop}s;--wave:${opening.wave}s;--cycle:${opening.cycle}s;--turns:${opening.turns}">
  <svg class="sr-wave-palm" viewBox="0 0 160 160"><path d="M79 141c-1-9-6-16-12-22-7-7-13-15-18-25l-8-15c-5-10 4-16 11-9 4 4 8 9 12 14l-9-43c-2-9 7-13 11-5l13 34-4-49c-1-10 9-12 12-2l9 48 3-39c1-9 10-8 11 1l1 42 7-23c3-8 11-6 11 3l-4 43c-2 13-8 23-13 32-3 5-4 12-4 16M64 85c10-5 22 0 29 9m-13-18c7-3 13-3 20-2m-21 67c9 3 23 3 29 0"/>
    <path d="M80 150c8 2 18 2 26 0m-41-37c4 4 7 8 9 12" stroke-width="2.2"/></svg>
  <svg class="sr-wave-marks" viewBox="0 0 160 160"><path d="M30 56c-5-8-7-16-5-24m-5 32c-8-8-11-15-12-23m117-19c7 4 12 10 15 16m-10-26c9 3 17 10 20 17"/></svg>
</span>`;
const doodle = (name, delay = 0) => `<svg class="sr-doodle" style="--d:${delay}s" viewBox="0 0 64 52" aria-hidden="true"><use href="assets/doodles/intro.svg#${name}"></use></svg>`;
const folderData = [
  ['thinker', 'academic/', 'The Thinker', 'Academic'],
  ['builder', 'professional/', 'The Builder', 'Professional'],
  ['human', 'about/', 'The Human', 'Personal'],
];
const folders = interactive => folderData.map(([theme, url, title, category], i) => {
  const icon = `<span class="folder ${theme}" style="--arrival:${.48 + i * .31}s" aria-hidden="true"></span>`;
  return interactive ? `<a href="${url}">${icon}<strong>${title}</strong><small>${category}</small></a>` : icon;
}).join('');
const tabs = ['Research', 'Another Research Paper', 'GitHub', 'Documentation', 'Definitely Important',
  'A Recipe', 'Crochet Pattern', 'One More Book', 'Why Is This Not Working', 'Another Totally Necessary Tab'];

const hobbies = [
  ['I also bake.', 'bowl'], ['Crochet', 'yarn'], ['Paint', 'brush'], ['Read', 'book'],
  ['Sing', 'mic'], ['Dance', 'dance'], ['Doodle', 'pencil'], ['Design things', 'star'],
];

// Audio events use scene-relative seconds and a physical effect from the score library.
const mainScenes = [
  {
    at: 0, theme: ['navy', 'ivory', 'yellow'], name: 'visitor',
    html: `<div class="sr-visitor-title">
      <p class="sr-kicker sr-typed">${[...'Oh.'].map((char, i) => `<span style="--d:${opening.keys[i]}s">${char}</span>`).join('')}<span class="sr-cursor"></span></p>
      <div class="sr-greeting"><h2 class="sr-giant sr-stomp" style="--d:${opening.stomp}s">Hi.</h2>${wavingHand()}</div></div>
      <div class="sr-visitor-context">${note('A visitor.', opening.visitor)}${note('Well, this is unexpected.', opening.unexpected)}
      <div class="sr-visitor-alert">${doodle('arrow-right', opening.notification - .22)}${line('Visitor detected.', opening.notification, 'sr-notice')}</div></div>`,
    cues: [...opening.keys.map(at => sfx(at, 'key')), sfx(opening.stomp, 'stomp', 1.15), sfx(opening.pop, 'pop', .85),
      ...Array.from({ length: opening.turns }, (_, i) => sfx(opening.wave + opening.cycle * (i + .16), 'swish', 1 - i * .16)),
      sfx(opening.notification, 'notify', .72)],
  },
  {
    at: 4.25, theme: ['blue', 'navy', 'brown'], name: 'introvert',
    html: `${line('I made an', 0, 'sr-kicker')}<h2>${reveal('entire website', .19)}${reveal('<em>to talk about myself.</em>', .58, 'unfold')}</h2>
      <div class="sr-introvert-aside">${doodle('laptop', 1.3)}${note('As an introvert.', 1.3)}</div>${line('The irony is not lost on me.', 2.55)}`,
    cues: [sfx(0, 'key', .68), sfx(.19, 'impact', .74), sfx(.58, 'swish', .58), sfx(1.3, 'pencil', .53)],
  },
  {
    at: 8.5, theme: ['ivory', 'navy', 'brown'], name: 'name',
    html: `<div class="sr-name-crown">${line('Anyway. I’m', 0, 'sr-kicker')}${doodle('star', .75)}</div>
      ${script('Sumairah Rahman.', .48, 'stomp')}
      <div class="sr-name-tail">${doodle('star', 1.2)}${note('Yes, that was unnecessarily dramatic.', 1.78)}</div>
      ${line('My website. My rules.', 2.64)}`,
    cues: [sfx(.48, 'stomp', 1.24), sfx(.63, 'paper', .69), sfx(1.2, 'pencil', .48), sfx(2.64, 'click', .48)],
  },
  {
    at: 12.75, theme: ['green', 'ivory', 'yellow'], name: 'credentials',
    html: `<h2>${reveal('Computer scientist.')}${reveal('Software engineer.', .64, 'stomp')}${reveal('Aspiring researcher.', 1.28, 'drop')}
      ${reveal('<strong>Chronic overthinker.</strong>', 2.04, 'stomp')}</h2>${note('The fourth one is unpaid.', 2.54)}
      ${line('Overthinking.app <span>Running in background · CPU: concerning</span>', 2.93, 'sr-notice')}`,
    cues: [sfx(0, 'click'), sfx(.64, 'impact', .82), sfx(1.28, 'impact', 1), sfx(2.04, 'stomp'), sfx(2.93, 'notify', .75)],
  },
  {
    at: 17, theme: ['navy', 'ivory', 'blue'], name: 'problems',
    html: `${line('I like solving', 0, 'sr-kicker')}<div class="sr-problem-grid">${Array.from({length: 6}, (_, i) => reveal('PROBLEMS.', .12 + i * .10, 'pop')).join('')}</div>
      <h2 class="sr-problem-answer">${reveal('The complicated ones, <em>obviously.</em>', 1.25)}</h2>
      <p class="sr-flow">${['Problem', 'Research', 'More questions', 'Another problem'].map((step, i) => `${i ? doodle('flow-arrow', 1.86 + (i - 1) * .18) : ''}<span class="sr-slide" style="--d:${1.86 + i * .18}s">${step}</span>`).join('')}</p>
      ${note('Why make life easy? Excellent system. No notes.', 2.63)}`,
    cues: [...Array.from({ length: 6 }, (_, i) => sfx(.12 + i * .10, 'pop', .58 + i * .06)), sfx(1.25, 'impact', .75), ...[1.86, 2.04, 2.22].map(at => sfx(at, 'pencil', .73))],
  },
  {
    at: 21, theme: ['oxford', 'ivory', 'yellow'], name: 'montage',
    html: `${line('Does any actual work happen here?', 0, 'sr-kicker')}
      <div class="sr-credit-roll">${['George Washington University', 'Computer science', 'Tenstorrent', 'Software engineering', 'Machine learning', 'Human-computer interaction', 'Research-oriented projects'].map((text, i) => reveal(text, .27 + i * .31, i % 2 ? 'drop' : 'snap')).join('')}</div>
      <h2>${reveal('<em>Surprisingly, yes.</em>', 2.88)}</h2><div class="sr-receipt">${note('Receipts available.', 3.45)}${doodle('pdf', 3.45)}</div>`,
    cues: [...Array.from({ length: 7 }, (_, i) => sfx(.27 + i * .31, i % 2 ? 'impact' : 'click', .57)), sfx(2.88, 'impact', .87), sfx(3.45, 'paper')],
  },
  {
    at: 26, theme: ['yellow', 'brown', 'navy'], name: 'hobbies',
    html: `<div class="sr-hobby-grid">${hobbies.map(([text, icon], i) => `<div>${doodle(icon, .29 + i * .33)}${reveal(text, i * .33, 'pop')}</div>`).join('')}</div>
      <h2>${reveal('Apparently, one personality trait wasn’t enough.', 2.95)}</h2>${note('Neither were two degrees.', 3.75)}`,
    cues: [...hobbies.flatMap((_, i) => [sfx(i * .33, 'pop', .6), sfx(.29 + i * .33, 'pencil', .52)]), sfx(2.95, 'impact', .8), sfx(3.75, 'click', .48)],
  },
  {
    at: 31.5, theme: ['brown', 'ivory', 'yellow'], name: 'human',
    html: `${line('But underneath all that sarcasm…', 0, 'sr-kicker')}${script('I genuinely care.', .55, 'soft')}<div class="sr-heart-band">${doodle('heart', 1.13)}</div>
      ${line('About people. About what I make. About making things better.', 1.98)}${note('Disgustingly sincere. Moving on.', 2.87)}`,
    cues: [sfx(.55, 'swish', .48), sfx(1.13, 'pencil'), sfx(2.87, 'click', .55)],
  },
  {
    at: 36, theme: ['navy', 'ivory', 'blue'], name: 'tabs',
    html: `<h2>${reveal('One person.', 0, 'stomp')}${reveal('<em>Many interests.</em>', .34, 'unfold')}</h2>${line('An unreasonable number of open tabs.', .65)}
      <div class="sr-tab-pile">${tabs.map((text, i) => `<span style="--d:${.76 + i * .115}s">${text}</span>`).join('')}</div>
      ${line('Too many interests detected. Suggested solution: folders.', 2.36, 'sr-notice')}${note('Fine.', 2.85)}`,
    cues: [sfx(0, 'impact'), ...tabs.map((_, i) => sfx(.76 + i * .115, 'tab', .62 + i * .035)), sfx(2.36, 'notify')],
  },
  {
    at: 40, theme: ['ivory', 'navy', 'brown'], name: 'worlds',
    html: `<h2>${reveal('So I divided myself into folders.')}</h2>${note('Very healthy. Very normal.', .36)}
      <nav class="sr-folder-cast" aria-label="Go directly to a portfolio world">${folders(true)}</nav>
      ${line('Go ahead. Invade my privacy professionally.', 1.73)}`,
    cues: [sfx(.48, 'folder', .75), sfx(.79, 'folder', .89), sfx(1.1, 'folder', 1), sfx(1.73, 'click', .58)],
  },
  {
    at: 44, theme: ['navy', 'ivory', 'yellow'], name: 'signature',
    html: `<h2 class="sr-stomp">A work in<br>progress.</h2>
      <div class="sr-tagline-line">${line('With documentation.', .85, 'sr-expressive sr-unfold')}${doodle('star', 1.35)}</div>
      ${note('Version: ongoing.', 1.9)}<div class="sr-folder-cast sr-final-folders" aria-hidden="true">${folders(false)}</div>`,
    cues: [sfx(0, 'stomp', 1.13), sfx(.85, 'swish', .76), sfx(1.35, 'pencil', .62), sfx(3.34, 'folder', .84)],
  },
];

const scenes = [
  { at: 0, name: 'prelude', theme: ['black', 'ivory', 'yellow'], html: preludeMarkup, cues: preludeCues },
  ...mainScenes.map(scene => ({ ...scene, at: scene.at + preludeDuration })),
];

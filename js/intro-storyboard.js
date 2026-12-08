const colors = {
  navy: '#101d38', oxford: '#304e80', ivory: '#faf6ed', blue: '#c8ddf1',
  yellow: '#f8e6a0', green: '#193f35', brown: '#51382d',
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
  unexpected: 3.12,
  notification: 3.57,
};

const wavingHand = () => `<span class="sr-wave" aria-hidden="true"
  style="--pop:${opening.pop}s;--wave:${opening.wave}s;--cycle:${opening.cycle}s;--turns:${opening.turns}">
  <svg class="sr-wave-palm" viewBox="0 0 160 160"><use href="assets/doodles/intro.svg#waving-hand"></use></svg>
  <svg class="sr-wave-marks" viewBox="0 0 160 160"><use href="assets/doodles/intro.svg#wave-marks"></use></svg>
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
const scenes = [
  {
    at: 0, theme: ['navy', 'ivory', 'yellow'], name: 'visitor',
    html: `<div class="sr-black-lead"></div><div class="sr-visitor-title">
      <p class="sr-kicker sr-typed">${[...'Oh.'].map((char, i) => `<span style="--d:${opening.keys[i]}s">${char}</span>`).join('')}<span class="sr-cursor"></span></p>
      <div class="sr-greeting"><h2 class="sr-giant sr-stomp" style="--d:${opening.stomp}s">Hi.</h2>${wavingHand()}</div></div>
      <div class="sr-visitor-context">${note('A visitor.', opening.visitor)}${note('Well, this is unexpected.', opening.unexpected)}
      <div class="sr-visitor-alert">${doodle('arrow-right', opening.notification - .22)}${line('Visitor detected.', opening.notification, 'sr-notice')}</div></div>`,
    cues: [...opening.keys.map(at => sfx(at, 'key')), sfx(opening.stomp, 'stomp', 1.15), sfx(opening.pop, 'pop', .85),
      ...Array.from({ length: opening.turns }, (_, i) => sfx(opening.wave + opening.cycle * (i + .16), 'swish', 1 - i * .16)),
      sfx(opening.notification, 'notify', .72)],
  },
  {
    at: 5, theme: ['blue', 'navy', 'brown'], name: 'introvert',
    html: `${line('I made an', 0, 'sr-kicker')}<h2>${reveal('entire website', .19)}${reveal('<em>to talk about myself.</em>', .58, 'unfold')}</h2>
      <div class="sr-introvert-aside">${doodle('laptop', 1.3)}${note('As an introvert.', 1.3)}</div>${line('The irony is not lost on me.', 3.08)}`,
    cues: [sfx(0, 'key', .68), sfx(.19, 'impact', .74), sfx(.58, 'swish', .58), sfx(1.3, 'pencil', .53)],
  },
  {
    at: 11, theme: ['ivory', 'navy', 'brown'], name: 'name',
    html: `<div class="sr-name-crown">${line('Anyway. I’m', 0, 'sr-kicker')}${doodle('star', .75)}</div>
      ${script('Sumairah Rahman.', .48, 'stomp')}
      <div class="sr-name-tail">${doodle('star', 1.2)}${note('Yes, that was unnecessarily dramatic.', 2.62)}</div>
      ${line('My website. My rules.', 3.49)}`,
    cues: [sfx(.48, 'stomp', 1.24), sfx(.63, 'paper', .69), sfx(1.2, 'pencil', .48), sfx(3.49, 'click', .48)],
  },
  {
    at: 17, theme: ['green', 'ivory', 'yellow'], name: 'credentials',
    html: `<h2>${reveal('Computer scientist.')}${reveal('Software engineer.', .64, 'stomp')}${reveal('Aspiring researcher.', 1.28, 'drop')}
      ${reveal('<strong>Chronic overthinker.</strong>', 2.04, 'stomp')}</h2>${note('The fourth one is unpaid.', 3.02)}
      ${line('Overthinking.app <span>Running in background · CPU: concerning</span>', 3.66, 'sr-notice')}`,
    cues: [sfx(0, 'click'), sfx(.64, 'impact', .82), sfx(1.28, 'impact', 1), sfx(2.04, 'stomp'), sfx(3.66, 'notify', .75)],
  },
  {
    at: 23, theme: ['navy', 'ivory', 'blue'], name: 'problems',
    html: `${line('I like solving', 0, 'sr-kicker')}<div class="sr-problem-grid">${Array.from({length: 6}, (_, i) => reveal('PROBLEMS.', .16 + i * .11, 'pop')).join('')}</div>
      <h2 class="sr-problem-answer">${reveal('The complicated ones, <em>obviously.</em>', 1.46)}</h2>
      <p class="sr-flow">${['Problem', 'Research', 'More questions', 'Another problem'].map((step, i) => `${i ? doodle('flow-arrow', 2.14 + (i - 1) * .18) : ''}<span class="sr-slide" style="--d:${2.14 + i * .18}s">${step}</span>`).join('')}</p>
      ${note('Why make life easy? Excellent system. No notes.', 2.95)}`,
    cues: [...Array.from({ length: 6 }, (_, i) => sfx(.16 + i * .11, 'pop', .58 + i * .06)), sfx(1.46, 'impact', .75), ...[2.14, 2.32, 2.5].map(at => sfx(at, 'pencil', .73))],
  },
  {
    at: 28, theme: ['oxford', 'ivory', 'yellow'], name: 'montage',
    html: `${line('Does any actual work happen here?', 0, 'sr-kicker')}
      <div class="sr-credit-roll">${['George Washington University', 'Computer science', 'Tenstorrent', 'Software engineering', 'Machine learning', 'Human-computer interaction', 'Research-oriented projects'].map((text, i) => reveal(text, .35 + i * .34, i % 2 ? 'drop' : 'snap')).join('')}</div>
      <h2>${reveal('<em>Surprisingly, yes.</em>', 3.37)}</h2><div class="sr-receipt">${note('Receipts available.', 3.92)}${doodle('pdf', 3.92)}</div>`,
    cues: [...Array.from({ length: 7 }, (_, i) => sfx(.35 + i * .34, i % 2 ? 'impact' : 'click', .57)), sfx(3.37, 'impact', .87), sfx(3.92, 'paper')],
  },
  {
    at: 35, theme: ['yellow', 'brown', 'navy'], name: 'hobbies',
    html: `<div class="sr-hobby-grid">${hobbies.map(([text, icon], i) => `<div>${doodle(icon, .29 + i * .4)}${reveal(text, i * .4, 'pop')}</div>`).join('')}</div>
      <h2>${reveal('Apparently, one personality trait wasn’t enough.', 3.55)}</h2>${note('Neither was one degree.', 4.48)}`,
    cues: [...hobbies.flatMap((_, i) => [sfx(i * .4, 'pop', .6), sfx(.29 + i * .4, 'pencil', .52)]), sfx(3.55, 'impact', .8), sfx(4.48, 'click', .48)],
  },
  {
    at: 42, theme: ['brown', 'ivory', 'yellow'], name: 'human',
    html: `${line('But underneath all that sarcasm…', 0, 'sr-kicker')}${script('I genuinely care.', .55, 'soft')}<div class="sr-heart-band">${doodle('heart', 1.13)}</div>
      ${line('About people. About what I make. About making things better.', 2.38)}${note('Disgustingly sincere. Moving on.', 3.61)}`,
    cues: [sfx(.55, 'swish', .48), sfx(1.13, 'pencil'), sfx(3.61, 'click', .55)],
  },
  {
    at: 48, theme: ['navy', 'ivory', 'blue'], name: 'tabs',
    html: `<h2>${reveal('One person.', 0, 'stomp')}${reveal('<em>Many interests.</em>', .34, 'unfold')}</h2>${line('An unreasonable number of open tabs.', .65)}
      <div class="sr-tab-pile">${tabs.map((text, i) => `<span style="--d:${.76 + i * .115}s">${text}</span>`).join('')}</div>
      ${line('Too many interests detected. Suggested solution: folders.', 2.63, 'sr-notice')}${note('Fine.', 3.48)}`,
    cues: [sfx(0, 'impact'), ...tabs.map((_, i) => sfx(.76 + i * .115, 'tab', .62 + i * .035)), sfx(2.63, 'notify')],
  },
  {
    at: 54, theme: ['ivory', 'navy', 'brown'], name: 'worlds',
    html: `<h2>${reveal('So I divided myself into folders.')}</h2>${note('Very healthy. Very normal.', .36)}
      <nav class="sr-folder-cast" aria-label="Go directly to a portfolio world">${folders(true)}</nav>
      ${line('Go ahead. Invade my privacy professionally.', 2.17)}`,
    cues: [sfx(.48, 'folder', .75), sfx(.79, 'folder', .89), sfx(1.1, 'folder', 1), sfx(2.17, 'click', .58)],
  },
  {
    at: 59, theme: ['navy', 'ivory', 'yellow'], name: 'signature',
    html: `<h2 class="sr-stomp">A work in<br>progress.</h2>
      <div class="sr-tagline-line">${line('With documentation.', .85, 'sr-expressive sr-unfold')}${doodle('star', 1.35)}</div>
      ${note('Version: ongoing.', 1.9)}<div class="sr-folder-cast sr-final-folders" aria-hidden="true">${folders(false)}</div>`,
    cues: [sfx(0, 'stomp', 1.13), sfx(.85, 'swish', .76), sfx(1.35, 'pencil', .62), sfx(4.34, 'folder', .84)],
  },
];
